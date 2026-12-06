/* Oficina Next · profjon — Supabase simulado.
   Implementa o essencial de @supabase/supabase-js e @supabase/ssr sobre o PostgreSQL local (banco.js):
   from().select/insert/update/upsert/delete com filtros e relações, rpc(), e auth com sessão em cookie.
   As consultas viram SQL de verdade, executadas no papel certo (anon, authenticated ou service_role),
   então as políticas de RLS valem como no Supabase. */
(function () {
  const URLS = ['http://127.0.0.1:54321', 'http://localhost:54321'];
  const PUBLICA = 'sb_publishable_portal-local';
  const SECRETA = 'sb_secret_portal-local';
  const COOKIE = 'sb-portal-auth-token';
  const ID = /^[A-Za-z_][A-Za-z0-9_]*$/;
  const q = n => { if (!ID.test(n)) throw erroPg('PGRST100', `"${n}" não é um nome de coluna válido`, 400); return '"' + n + '"'; };
  function erroPg(code, message, status, details, hint) { const e = new Error(message); e.pg = { code, message, details: details || null, hint: hint || null }; e.status = status || 400; return e; }
  const b64 = s => btoa(unescape(encodeURIComponent(s))).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  const deB64 = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));

  /* ---------- select("id, nome, turma:turmas!inner(id, disciplina:disciplinas(nome))") ---------- */
  function partes(s) {
    const out = []; let nivel = 0, atual = '';
    for (const c of s) {
      if (c === '(') nivel++;
      if (c === ')') nivel--;
      if (c === ',' && nivel === 0) { out.push(atual); atual = ''; } else atual += c;
    }
    if (atual.trim()) out.push(atual);
    return out.map(x => x.trim()).filter(Boolean);
  }
  function lerSelect(s) {
    return partes((s || '*').replace(/\s+/g, ' ')).map(p => {
      const m = p.match(/^(?:([A-Za-z_]\w*)\s*:\s*)?([A-Za-z_][\w.]*)(?:!([A-Za-z_]\w*))?(?:!(inner|left))?\s*\(([\s\S]*)\)$/);
      if (m) {
        let dica = m[3], inner = m[4] === 'inner';
        if (dica === 'inner') { inner = true; dica = undefined; }
        return { tipo: 'rel', alias: m[1] || m[2], nome: m[2], dica, inner, itens: lerSelect(m[5]) };
      }
      if (p === '*') return { tipo: '*' };
      const c = p.match(/^(?:([A-Za-z_]\w*)\s*:\s*)?([A-Za-z_]\w*)(?:::([a-z0-9_ ]+))?$/i);
      if (!c) throw erroPg('PGRST100', `Não entendi "${p}" no select`, 400);
      return { tipo: 'col', alias: c[1] || c[2], nome: c[2], cast: c[3] };
    });
  }

  function criarModulos(amb) {
    const B = () => window.__banco;

    /* ---------- sessão ---------- */
    function gerarSessao(u) {
      const exp = Math.floor(Date.now() / 1000) + 3600;
      const claims = { sub: u.id, email: u.email, role: 'authenticated', aud: 'authenticated', exp, user_metadata: u.raw_user_meta_data || {}, app_metadata: u.raw_app_meta_data || {} };
      const token = b64(JSON.stringify({ alg: 'HS256', typ: 'JWT' })) + '.' + b64(JSON.stringify(claims)) + '.assinatura-simulada';
      return { access_token: token, token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token: Math.random().toString(36).slice(2), user: usuarioPublico(u) };
    }
    function usuarioPublico(u) {
      return { id: u.id, aud: 'authenticated', role: 'authenticated', email: u.email, email_confirmed_at: u.email_confirmed_at, last_sign_in_at: u.last_sign_in_at, app_metadata: u.raw_app_meta_data || {}, user_metadata: u.raw_user_meta_data || {}, created_at: u.created_at, updated_at: u.updated_at };
    }
    function claimsDe(token) {
      try { const c = JSON.parse(deB64(String(token).split('.')[1])); return c && c.sub ? c : null; } catch (e) { return null; }
    }

    class Armazem {
      constructor(tipo, cookiesSsr) { this.tipo = tipo; this.ssr = cookiesSsr; this.memoria = null; }
      async ler() {
        let bruto = null;
        if (this.tipo === 'ssr') {
          const todos = (await this.ssr.getAll()) || [];
          const c = todos.find(x => x.name === COOKIE); bruto = c ? c.value : null;
        } else if (this.tipo === 'cookie') { bruto = amb.cookies.get(COOKIE); }
        else if (this.tipo === 'local') { try { bruto = localStorage.getItem(COOKIE); } catch (e) {} }
        else bruto = this.memoria;
        if (!bruto) return null;
        try { return JSON.parse(deB64(String(bruto).replace(/^base64-/, ''))); } catch (e) { return null; }
      }
      async gravar(sessao) {
        const valor = sessao ? 'base64-' + b64(JSON.stringify(sessao)) : '';
        const opts = { path: '/', sameSite: 'lax', httpOnly: false, maxAge: sessao ? 400 * 24 * 3600 : 0 };
        if (this.tipo === 'ssr') {
          if (!this.ssr.setAll) { amb.consoleServidor.warn('@supabase/ssr: faltou setAll nos cookies do createServerClient; a sessão não foi gravada.'); return; }
          await this.ssr.setAll([{ name: COOKIE, value: valor, options: opts }]);
        } else if (this.tipo === 'cookie') { if (sessao) amb.cookies.set(COOKIE, valor, opts); else amb.cookies.del(COOKIE); }
        else if (this.tipo === 'local') { try { if (sessao) localStorage.setItem(COOKIE, valor); else localStorage.removeItem(COOKIE); } catch (e) {} }
        else this.memoria = sessao ? valor : null;
      }
    }

    class Cliente {
      constructor(url, chave, lado, armazem) {
        if (!url) throw new Error('supabaseUrl is required.');
        if (!chave) throw new Error('supabaseKey is required.');
        this.url = String(url).replace(/\/$/, ''); this.chave = chave; this.lado = lado; this.armazem = armazem;
        this.ouvintes = new Set();
        this.auth = criarAuth(this);
        this.storage = criarStorage(this);
        this.canais = new Set();
      }
      from(tabela) { return new Consulta(this, tabela); }
      schema() { return this; }
      rpc(fn, args, opcoes) { return new Rpc(this, fn, args || {}, opcoes || {}); }
      channel(nome) { const c = criarCanal(this, nome); this.canais.add(c); return c; }
      removeChannel(c) { this.canais.delete(c); return c.unsubscribe(); }
      removeAllChannels() { const l = [...this.canais]; this.canais.clear(); return Promise.all(l.map(c => c.unsubscribe())); }
      getChannels() { return [...this.canais]; }
      async contexto() {
        if (!URLS.includes(this.url)) throw erroRede(`fetch para ${this.url} falhou: o Supabase local do playground fica em http://127.0.0.1:54321`);
        if (this.chave === SECRETA) {
          if (this.lado === 'cliente') throw erroPg('401', 'Forbidden use of secret API key in browser', 401, null, 'Chaves secretas (sb_secret_...) só podem ser usadas no servidor.');
          return { papel: 'service_role', claims: { role: 'service_role' } };
        }
        if (this.chave !== PUBLICA) throw erroPg('401', 'Invalid API key', 401, null, 'Confira NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY no .env.local.');
        const s = await this.armazem.ler();
        const c = s && claimsDe(s.access_token);
        if (c && c.exp * 1000 > Date.now()) return { papel: 'authenticated', claims: c, token: s.access_token };
        return { papel: 'anon', claims: { role: 'anon' } };
      }
      emitir(evento, sessao) { for (const f of this.ouvintes) { try { f(evento, sessao); } catch (e) {} } }
    }
    function erroRede(msg) { const e = erroPg('', 'TypeError: fetch failed', 0, msg); e.rede = true; return e; }

    /* ---------- registro na aba Rede ---------- */
    async function viaRede(cli, metodo, caminho, corpo, executar) {
      const cfg = amb.cfg();
      const servidor = cli.lado === 'servidor';
      const reg = amb.registrar({ metodo, url: cli.url + caminho, servidor, reqHeaders: { apikey: String(cli.chave).slice(0, 18) + '…', 'content-type': 'application/json' }, reqCorpo: corpo == null ? null : JSON.stringify(corpo) });
      if (!servidor && cfg.semInternet) { await amb.espera(80); reg.fim(0, '', {}, 'Sem conexão (simulado)'); return { data: null, error: { message: 'TypeError: Failed to fetch', details: '', hint: '', code: '' }, status: 0 }; }
      await amb.espera(Math.max(30, (cfg.latencia || 0) * 0.5));
      try {
        const r = await executar();
        if (r.sql) reg.e.sql = r.sql;
        reg.fim(r.status, r.data === undefined || r.data === null ? '' : JSON.stringify(r.data), { 'content-type': 'application/json' });
        return r;
      } catch (e) {
        const er = e.pg || { message: e.message, code: e.code || '', details: e.detail || null, hint: e.hint || null };
        if (e.sql) reg.e.sql = e.sql;
        const status = e.status || statusDoCodigo(er.code);
        reg.fim(status, JSON.stringify(er), { 'content-type': 'application/json' }, e.rede ? e.pg.details : null);
        return { data: null, error: er, status, statusText: '', count: null };
      }
    }
    function statusDoCodigo(c) {
      if (c === '23505' || c === '23503') return 409;
      if (c === '42501') return 403;
      if (c === '42P01' || c === 'PGRST205') return 404;
      if (c === 'PGRST116') return 406;
      return 400;
    }
    function traduzErro(e, sql, aliases, tabela) {
      if (e.pg) { e.sql = sql; return e; }
      let msg = e.message || String(e);
      for (const [a, t] of Object.entries(aliases || {})) msg = msg.split(a + '.').join(t + '.');
      if (e.code === '42P01') { const x = erroPg('PGRST205', `Could not find the table 'public.${tabela}' in the schema cache`, 404); x.sql = sql; return x; }
      const x = erroPg(e.code || '', msg, statusDoCodigo(e.code), e.detail || null, e.hint || null); x.sql = sql; return x;
    }

    /* ---------- tradução para SQL ---------- */
    class Montador {
      constructor() { this.params = []; this.n = 0; this.aliases = {}; }
      p(v) { if (v !== null && typeof v === 'object' && !(v instanceof Date) && !Array.isArray(v)) v = JSON.stringify(v); this.params.push(v); return '$' + this.params.length; }
      alias(tabela) { const a = 't' + (this.n++); this.aliases[a] = tabela; return a; }
    }
    function nomeTabela(t) { if (t.includes('.')) { const [s, n] = t.split('.'); return q(s) + '.' + q(n); } return q(t); }

    async function exprLinha(m, tabela, alias, itens, filtrosRel, ordensRel, caminho) {
      const fks = await B().chavesEstrangeiras();
      const pares = []; let estrela = false; const exists = [];
      for (const it of itens) {
        if (it.tipo === '*') estrela = true;
        else if (it.tipo === 'col') pares.push(`'${it.alias}', ${alias}.${q(it.nome)}${it.cast ? '::' + it.cast : ''}`);
        else {
          const rel = acharRelacao(fks, tabela, it);
          const a1 = m.alias(rel.alvo);
          const cam = caminho ? caminho + '.' + it.alias : it.alias;
          const filtros = (filtrosRel[cam] || []).map(f => condicao(m, a1, f)).join(' and ');
          const sub = await exprLinha(m, rel.alvo, a1, it.itens, filtrosRel, ordensRel, cam);
          const onde = `${a1}.${q(rel.colAlvo)} = ${alias}.${q(rel.colOrigem)}${filtros ? ' and ' + filtros : ''}`;
          if (rel.muitos) {
            const ord = (ordensRel[cam] || []).map(o => `${a1}.${q(o.col)} ${o.asc ? 'asc' : 'desc'}`).join(', ');
            pares.push(`'${it.alias}', coalesce((select jsonb_agg(${sub}${ord ? ' order by ' + ord : ''}) from ${nomeTabela(rel.alvo)} ${a1} where ${onde}), '[]'::jsonb)`);
          } else pares.push(`'${it.alias}', (select ${sub} from ${nomeTabela(rel.alvo)} ${a1} where ${onde} limit 1)`);
          if (it.inner || filtros) { if (it.inner) exists.push(`exists (select 1 from ${nomeTabela(rel.alvo)} ${a1} where ${onde})`); }
        }
      }
      const base = estrela ? `to_jsonb(${alias})` : `'{}'::jsonb`;
      const expr = pares.length ? `(${base} || jsonb_build_object(${pares.join(', ')}))` : base;
      if (!caminho) m.exists = exists; else m.existsAninhados = (m.existsAninhados || []).concat(exists);
      return expr;
    }
    function acharRelacao(fks, tabela, it) {
      const t = tabela.replace(/^public\./, ''), alvo = it.nome.replace(/^public\./, '');
      const muitosParaUm = fks.filter(f => f.tabela === t && (f.ref === alvo || f.coluna === alvo) && (!it.dica || f.coluna === it.dica || f.nome === it.dica));
      const umParaMuitos = fks.filter(f => f.ref === t && f.tabela === alvo && (!it.dica || f.coluna === it.dica || f.nome === it.dica));
      const todos = muitosParaUm.map(f => ({ alvo: f.ref, colAlvo: f.refcol, colOrigem: f.coluna, muitos: false }))
        .concat(umParaMuitos.map(f => ({ alvo: f.tabela, colAlvo: f.coluna, colOrigem: f.refcol, muitos: !f.unico })));
      if (!todos.length) throw erroPg('PGRST200', `Could not find a relationship between '${t}' and '${alvo}' in the schema cache`, 400, null, `Crie uma foreign key entre ${t} e ${alvo}, ou confira o nome.`);
      if (todos.length > 1) throw erroPg('PGRST201', `Could not embed because more than one relationship was found for '${t}' and '${alvo}'`, 300, null, `Indique a coluna: ${alvo}!nome_da_coluna(...)`);
      return todos[0];
    }
    function condicao(m, alias, f) {
      const col = `${alias}.${q(f.col)}`;
      let s;
      switch (f.op) {
        case 'eq': s = `${col} = ${m.p(f.val)}`; break;
        case 'neq': s = `${col} <> ${m.p(f.val)}`; break;
        case 'gt': s = `${col} > ${m.p(f.val)}`; break;
        case 'gte': s = `${col} >= ${m.p(f.val)}`; break;
        case 'lt': s = `${col} < ${m.p(f.val)}`; break;
        case 'lte': s = `${col} <= ${m.p(f.val)}`; break;
        case 'like': s = `${col}::text like ${m.p(f.val)}`; break;
        case 'ilike': s = `${col}::text ilike ${m.p(f.val)}`; break;
        case 'is': s = `${col} is ${f.val === null || f.val === 'null' ? 'null' : f.val === true || f.val === 'true' ? 'true' : 'false'}`; break;
        case 'in': {
          const arr = (Array.isArray(f.val) ? f.val : String(f.val).replace(/^\(|\)$/g, '').split(',')).map(x => '"' + String(x).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"');
          s = `${col}::text = any(${m.p('{' + arr.join(',') + '}')}::text[])`; break;
        }
        case 'contains': s = `${col} @> ${m.p(Array.isArray(f.val) ? '{' + f.val.join(',') + '}' : f.val)}`; break;
        case 'or': s = '(' + f.val.map(g => condicao(m, alias, g)).join(' or ') + ')'; break;
        default: throw erroPg('PGRST100', `Operador "${f.op}" não existe no playground`, 400);
      }
      return f.negado ? `not (${s})` : s;
    }
    function lerOu(texto) {
      return partes(texto).map(p => {
        const neg = /^not\./.test(p); if (neg) p = p.slice(4);
        const m = p.match(/^([A-Za-z_]\w*)\.([a-z]+)\.([\s\S]*)$/);
        if (!m) throw erroPg('PGRST100', `Não entendi "${p}" no or()`, 400);
        let val = m[3]; if (m[2] === 'in') val = val.replace(/^\(|\)$/g, '').split(',');
        return { col: m[1], op: m[2], val, negado: neg };
      });
    }
    function qsDe(c) {
      const ps = [];
      if (c.colunas) ps.push('select=' + encodeURIComponent(c.colunas.replace(/\s+/g, '')));
      for (const f of c.filtros) ps.push(encodeURIComponent(f.col) + '=' + (f.negado ? 'not.' : '') + f.op + '.' + encodeURIComponent(Array.isArray(f.val) ? '(' + f.val.join(',') + ')' : (f.op === 'or' ? '' : String(f.val))));
      if (c.ordens.length) ps.push('order=' + c.ordens.map(o => o.col + '.' + (o.asc ? 'asc' : 'desc')).join(','));
      if (c.lim != null) ps.push('limit=' + c.lim);
      if (c.desloc) ps.push('offset=' + c.desloc);
      return ps.length ? '?' + ps.join('&') : '';
    }

    class Base {
      then(ok, falha) { return this.executar().then(ok, falha); }
      catch(f) { return this.executar().catch(f); }
      finally(f) { return this.executar().finally(f); }
    }
    class Consulta extends Base {
      constructor(cli, tabela) { super(); this.cli = cli; this.tabela = tabela; this.filtros = []; this.filtrosRel = {}; this.ordens = []; this.ordensRel = {}; this.lim = null; this.desloc = 0; this.modo = null; this.colunas = null; this.unico = null; this.contagem = null; this.cabeca = false; this.valores = null; this.opcoes = {}; this.retornar = false; }
      select(colunas, opcoes) {
        opcoes = opcoes || {};
        if (this.modo) { this.retornar = true; this.colunas = colunas || '*'; return this; }
        this.modo = 'select'; this.colunas = colunas || '*'; this.contagem = opcoes.count || null; this.cabeca = !!opcoes.head; return this;
      }
      insert(v, o) { this.modo = 'insert'; this.valores = Array.isArray(v) ? v : [v]; this.opcoes = o || {}; this.lote = Array.isArray(v); return this; }
      upsert(v, o) { this.modo = 'upsert'; this.valores = Array.isArray(v) ? v : [v]; this.opcoes = o || {}; this.lote = Array.isArray(v); return this; }
      update(v, o) { this.modo = 'update'; this.valores = v; this.opcoes = o || {}; return this; }
      delete(o) { this.modo = 'delete'; this.opcoes = o || {}; return this; }
      _f(col, op, val, neg) {
        const i = String(col).lastIndexOf('.');
        const f = { col: i >= 0 ? col.slice(i + 1) : col, op, val, negado: !!neg };
        if (i >= 0) { const cam = col.slice(0, i); (this.filtrosRel[cam] = this.filtrosRel[cam] || []).push(f); } else this.filtros.push(f);
        return this;
      }
      eq(c, v) { return this._f(c, 'eq', v); } neq(c, v) { return this._f(c, 'neq', v); }
      gt(c, v) { return this._f(c, 'gt', v); } gte(c, v) { return this._f(c, 'gte', v); }
      lt(c, v) { return this._f(c, 'lt', v); } lte(c, v) { return this._f(c, 'lte', v); }
      like(c, v) { return this._f(c, 'like', v); } ilike(c, v) { return this._f(c, 'ilike', v); }
      is(c, v) { return this._f(c, 'is', v); } in(c, v) { return this._f(c, 'in', v); }
      contains(c, v) { return this._f(c, 'contains', v); }
      match(o) { for (const k of Object.keys(o)) this.eq(k, o[k]); return this; }
      not(c, op, v) { return this._f(c, op, op === 'in' ? String(v).replace(/^\(|\)$/g, '').split(',') : v, true); }
      filter(c, op, v) { return this._f(c, op, op === 'in' ? String(v).replace(/^\(|\)$/g, '').split(',') : v); }
      or(texto, o) { const f = { col: 'or', op: 'or', val: lerOu(texto) }; if (o && (o.referencedTable || o.foreignTable)) { const cam = o.referencedTable || o.foreignTable; (this.filtrosRel[cam] = this.filtrosRel[cam] || []).push(f); } else this.filtros.push(f); return this; }
      order(col, o) { o = o || {}; const ord = { col, asc: o.ascending !== false, nullsFirst: o.nullsFirst }; const rel = o.referencedTable || o.foreignTable; if (rel) (this.ordensRel[rel] = this.ordensRel[rel] || []).push(ord); else this.ordens.push(ord); return this; }
      limit(n) { this.lim = n; return this; }
      range(a, b) { this.desloc = a; this.lim = b - a + 1; return this; }
      single() { this.unico = 'single'; return this; }
      maybeSingle() { this.unico = 'maybe'; return this; }
      abortSignal() { return this; }
      returns() { return this; }
      overrideTypes() { return this; }
      executar() {
        if (this._p) return this._p;
        const modo = this.modo || 'select';
        const metodo = { select: this.cabeca ? 'HEAD' : 'GET', insert: 'POST', upsert: 'POST', update: 'PATCH', delete: 'DELETE' }[modo];
        const corpo = modo === 'insert' || modo === 'upsert' ? (this.lote ? this.valores : this.valores[0]) : modo === 'update' ? this.valores : null;
        this._p = viaRede(this.cli, metodo, '/rest/v1/' + this.tabela + qsDe(this), corpo, () => this.rodar(modo));
        return this._p;
      }
      async rodar(modo) {
        const ctx = await this.cli.contexto();
        const m = new Montador();
        const a = m.alias(this.tabela);
        const T = nomeTabela(this.tabela);
        const precisaLinhas = modo === 'select' || this.retornar;
        const itens = lerSelect(this.colunas || '*');
        let expr = precisaLinhas ? await exprLinha(m, this.tabela, a, itens, this.filtrosRel, this.ordensRel, '') : null;
        const conds = this.filtros.map(f => condicao(m, a, f)).concat(m.exists || []);
        const onde = conds.length ? ' where ' + conds.join(' and ') : '';
        let sql, sqlContagem = null;
        if (modo === 'select') {
          const ord = this.ordens.map(o => `${a}.${q(o.col)} ${o.asc ? 'asc' : 'desc'}${o.nullsFirst === true ? ' nulls first' : o.nullsFirst === false ? ' nulls last' : ''}`).join(', ');
          sql = `select ${expr} as r from ${T} ${a}${onde}${ord ? ' order by ' + ord : ''}${this.lim != null ? ' limit ' + Number(this.lim) : ''}${this.desloc ? ' offset ' + Number(this.desloc) : ''}`;
          if (this.contagem) { const mc = new Montador(); const cc = this.filtros.map(f => condicao(mc, a, f)); sqlContagem = { sql: `select count(*)::int as n from ${T} ${a}${cc.length ? ' where ' + cc.join(' and ') : ''}`, params: mc.params }; }
        } else if (modo === 'insert' || modo === 'upsert') {
          const cols = [...new Set(this.valores.flatMap(v => Object.keys(v)))];
          if (!cols.length) throw erroPg('PGRST102', 'Empty or invalid json', 400);
          const linhas = this.valores.map(v => '(' + cols.map(c => v[c] === undefined ? 'default' : m.p(v[c])).join(', ') + ')').join(', ');
          let conflito = '';
          if (modo === 'upsert') {
            const alvo = this.opcoes.onConflict ? this.opcoes.onConflict.split(',').map(s => s.trim()) : await B().chavePrimaria(this.tabela);
            const resto = cols.filter(c => !alvo.includes(c));
            conflito = ` on conflict (${alvo.map(q).join(', ')}) ` + (this.opcoes.ignoreDuplicates || !resto.length ? 'do nothing' : 'do update set ' + resto.map(c => `${q(c)} = excluded.${q(c)}`).join(', '));
          }
          sql = `insert into ${T} as ${a} (${cols.map(q).join(', ')}) values ${linhas}${conflito}${expr ? ' returning ' + expr + ' as r' : ''}`;
        } else if (modo === 'update') {
          const cols = Object.keys(this.valores || {});
          if (!cols.length) throw erroPg('PGRST102', 'Empty or invalid json', 400);
          const sets = cols.map(c => `${q(c)} = ${m.p(this.valores[c])}`).join(', ');
          sql = `update ${T} as ${a} set ${sets}${onde}${expr ? ' returning ' + expr + ' as r' : ''}`;
        } else if (modo === 'delete') {
          sql = `delete from ${T} as ${a}${onde}${expr ? ' returning ' + expr + ' as r' : ''}`;
        }
        let linhas, total = null;
        try {
          const r = await B().como(ctx, async tx => {
            const res = await tx.query(sql, m.params);
            let n = null;
            if (sqlContagem) n = (await tx.query(sqlContagem.sql, sqlContagem.params)).rows[0].n;
            return { res, n };
          });
          linhas = r.res.rows.map(x => x.r); total = r.n;
          if (modo !== 'select' && !this.retornar) linhas = null;
        } catch (e) { throw traduzErro(e, sql, m.aliases, this.tabela); }
        const status = modo === 'insert' || modo === 'upsert' ? 201 : (modo !== 'select' && !this.retornar) ? 204 : 200;
        let data = this.cabeca ? null : linhas;
        if (this.unico && linhas) {
          if (linhas.length === 1) data = linhas[0];
          else if (linhas.length === 0 && this.unico === 'maybe') data = null;
          else { const e = erroPg('PGRST116', 'JSON object requested, multiple (or no) rows returned', 406, `The result contains ${linhas.length} rows`); e.sql = sql; throw e; }
        }
        return { data, error: null, count: total, status, statusText: status === 201 ? 'Created' : status === 204 ? 'No Content' : 'OK', sql };
      }
    }
    class Rpc extends Base {
      constructor(cli, fn, args, opcoes) { super(); this.cli = cli; this.fn = fn; this.args = args; this.opcoes = opcoes; this.unico = null; }
      single() { this.unico = 'single'; return this; }
      maybeSingle() { this.unico = 'maybe'; return this; }
      select() { return this; }
      executar() {
        if (this._p) return this._p;
        this._p = viaRede(this.cli, 'POST', '/rest/v1/rpc/' + this.fn, this.args, async () => {
          const ctx = await this.cli.contexto();
          if (!ID.test(this.fn)) throw erroPg('PGRST202', 'Nome de função inválido', 404);
          await window.__banco.esperar();
          const info = await window.__banco.infoFuncao(this.fn);
          if (!info) throw erroPg('PGRST202', `Could not find the function public.${this.fn}(${Object.keys(this.args).join(', ')}) in the schema cache`, 404);
          const m = new Montador();
          const lista = Object.keys(this.args).map(k => `${q(k)} => ${m.p(this.args[k])}`).join(', ');
          const conjunto = info.conjunto || info.tipo === 'c';
          const sql = conjunto ? `select to_jsonb(x) as r from public.${q(this.fn)}(${lista}) x` : `select to_jsonb(public.${q(this.fn)}(${lista})) as r`;
          let rows;
          try { rows = (await window.__banco.como(ctx, tx => tx.query(sql, m.params))).rows; }
          catch (e) { throw traduzErro(e, sql, {}, this.fn); }
          let data;
          if (info.conjunto) data = rows.map(x => x.r);
          else data = rows.length ? rows[0].r : null;
          if (info.tipo === 'p' && info.nome_tipo === 'void') data = null;
          if (this.unico && Array.isArray(data)) data = data[0] ?? null;
          return { data, error: null, status: 200, statusText: 'OK', count: null, sql };
        });
        return this._p;
      }
    }


    /* ---------- Realtime: postgres_changes ---------- */
    function casaFiltro(filtro, reg) {
      if (!filtro) return true;
      const m = String(filtro).match(/^([A-Za-z_]\w*)=(eq|neq|lt|lte|gt|gte|in)\.(.*)$/);
      if (!m || !reg) return true;
      const v = reg[m[1]], alvo = m[3];
      switch (m[2]) {
        case 'eq': return String(v) === alvo; case 'neq': return String(v) !== alvo;
        case 'lt': return Number(v) < Number(alvo); case 'lte': return Number(v) <= Number(alvo);
        case 'gt': return Number(v) > Number(alvo); case 'gte': return Number(v) >= Number(alvo);
        case 'in': return alvo.replace(/^\(|\)$/g, '').split(',').includes(String(v));
      }
      return true;
    }
    function criarCanal(cli, nome) {
      const ouvintes = []; let desligar = null; let estado = 'closed';
      const canal = {
        topic: 'realtime:' + nome,
        on(tipo, filtro, cb) { if (tipo === 'postgres_changes') ouvintes.push({ filtro: filtro || {}, cb }); return canal; },
        subscribe(cbStatus) {
          const reg = amb.registrar({ metodo: 'WS', url: cli.url.replace(/^http/, 'ws') + '/realtime/v1/websocket?topic=' + encodeURIComponent(nome), servidor: cli.lado === 'servidor' });
          window.__banco.esperar().then(() => {
            if (!window.__banco.ativo()) { reg.fim(0, '', {}, 'banco local inativo'); if (cbStatus) cbStatus('CHANNEL_ERROR', new Error('banco inativo')); return; }
            desligar = window.__banco.aoMudar(async ev => {
              for (const o of ouvintes) {
                const f = o.filtro;
                if (f.schema && f.schema !== '*' && f.schema !== ev.schema) continue;
                if (f.table && f.table !== '*' && f.table !== ev.table) continue;
                if (f.event && f.event !== '*' && f.event !== ev.type) continue;
                if (!casaFiltro(f.filter, ev.record || ev.old_record)) continue;
                // Como no Supabase: só entrega se quem assinou pode ver a linha (RLS)
                if (ev.record) {
                  try {
                    const ctx = await cli.contexto();
                    const pk = await window.__banco.chavePrimaria(ev.schema + '.' + ev.table);
                    if (pk.length && ctx.papel !== 'service_role') {
                      const onde = pk.map((c, i) => `"${c}"::text = $${i + 1}`).join(' and ');
                      const r = await window.__banco.como(ctx, tx => tx.query(`select 1 from "${ev.schema}"."${ev.table}" where ${onde}`, pk.map(c => String(ev.record[c]))));
                      if (!r.rows.length) continue;
                    }
                  } catch (e) { continue; }
                }
                try { o.cb({ schema: ev.schema, table: ev.table, commit_timestamp: new Date().toISOString(), eventType: ev.type, new: ev.record || {}, old: ev.old_record || {}, errors: null }); } catch (e) { console.error(e); }
              }
            });
            estado = 'joined';
            reg.fim(101, JSON.stringify({ evento: 'SUBSCRIBED', canal: nome }), {});
            if (cbStatus) cbStatus('SUBSCRIBED');
          });
          return canal;
        },
        unsubscribe() { if (desligar) desligar(); desligar = null; estado = 'closed'; return Promise.resolve('ok'); },
        send() { return Promise.resolve('ok'); },
        get state() { return estado; }
      };
      return canal;
    }

    /* ---------- Storage ---------- */
    function criarStorage(cli) {
      const B = () => window.__banco;
      const urlsBlob = new Map();
      async function porRede(metodo, caminho, corpo, fn) {
        const cfg = amb.cfg();
        const reg = amb.registrar({ metodo, url: cli.url + '/storage/v1/' + caminho, servidor: cli.lado === 'servidor', reqHeaders: { apikey: String(cli.chave).slice(0, 18) + '…' }, reqCorpo: corpo });
        await amb.espera(Math.max(40, (cfg.latencia || 0) * 0.5));
        try {
          await B().esperar();
          if (!B().ativo()) throw Object.assign(new Error('O banco local não está ativo.'), { statusCode: '500' });
          const r = await fn();
          reg.fim(200, JSON.stringify(r instanceof Blob ? { blob: r.size + ' bytes' } : r), {});
          return { data: r, error: null };
        } catch (e) {
          const er = { name: 'StorageApiError', message: e.message, statusCode: e.statusCode || (e.code === '42501' ? '403' : '400'), status: Number(e.statusCode || (e.code === '42501' ? 403 : 400)) };
          if (e.code === '42501') er.message = 'new row violates row-level security policy';
          reg.fim(er.status, JSON.stringify(er), {});
          return { data: null, error: er };
        }
      }
      const erroSt = (msg, st) => Object.assign(new Error(msg), { statusCode: String(st) });
      async function bucketDe(id) {
        const r = await B().consulta('select * from storage.buckets where id = $1', [id]);
        if (!r.rows.length) throw erroSt('Bucket not found', 404);
        return r.rows[0];
      }
      function limpa(p) { return String(p || '').replace(/^\/+/, ''); }
      async function paraBlob(corpo, tipo) {
        if (corpo instanceof Blob) return corpo;
        if (corpo instanceof ArrayBuffer || ArrayBuffer.isView(corpo)) return new Blob([corpo], { type: tipo || 'application/octet-stream' });
        if (typeof FormData !== 'undefined' && corpo instanceof FormData) { const f = [...corpo.values()].find(v => v instanceof Blob); return f || new Blob([]); }
        return new Blob([String(corpo)], { type: tipo || 'text/plain' });
      }
      return {
        from(bucket) {
          const chave = n => bucket + '/' + limpa(n);
          return {
            async upload(caminho, corpo, opcoes) {
              opcoes = opcoes || {}; caminho = limpa(caminho);
              const blob = await paraBlob(corpo, opcoes.contentType);
              const tipo = opcoes.contentType || blob.type || 'application/octet-stream';
              return porRede('POST', `object/${bucket}/${caminho}`, `[arquivo ${blob.size} bytes, ${tipo}]`, async () => {
                const b = await bucketDe(bucket);
                if (b.file_size_limit && blob.size > Number(b.file_size_limit)) throw erroSt('The object exceeded the maximum allowed size', 413);
                if (b.allowed_mime_types && b.allowed_mime_types.length && !b.allowed_mime_types.some(m => m === tipo || (m.endsWith('/*') && tipo.startsWith(m.slice(0, -1))))) throw erroSt(`mime type ${tipo} is not supported`, 415);
                const ctx = await cli.contexto();
                const meta = JSON.stringify({ size: blob.size, mimetype: tipo });
                const sql = `insert into storage.objects (bucket_id, name, metadata) values ($1, $2, $3::jsonb)` + (opcoes.upsert ? ` on conflict (bucket_id, name) do update set metadata = excluded.metadata, updated_at = now()` : '') + ` returning id`;
                let r;
                try { r = await B().como(ctx, tx => tx.query(sql, [bucket, caminho, meta])); }
                catch (e) { if (e.code === '23505') throw erroSt('The resource already exists', 409); throw e; }
                B().arquivos.set(chave(caminho), { blob, tipo });
                const u = urlsBlob.get(chave(caminho)); if (u) { URL.revokeObjectURL(u); urlsBlob.delete(chave(caminho)); }
                return { id: r.rows[0] && r.rows[0].id, path: caminho, fullPath: bucket + '/' + caminho };
              });
            },
            async download(caminho) {
              caminho = limpa(caminho);
              return porRede('GET', `object/${bucket}/${caminho}`, null, async () => {
                const ctx = await cli.contexto();
                const r = await B().como(ctx, tx => tx.query('select 1 from storage.objects where bucket_id = $1 and name = $2', [bucket, caminho]));
                const a = B().arquivos.get(chave(caminho));
                if (!r.rows.length || !a) throw erroSt('Object not found', 404);
                return a.blob;
              });
            },
            async list(prefixo, opcoes) {
              prefixo = limpa(prefixo).replace(/\/$/, ''); opcoes = opcoes || {};
              return porRede('POST', `object/list/${bucket}`, JSON.stringify({ prefix: prefixo }), async () => {
                await bucketDe(bucket);
                const ctx = await cli.contexto();
                const base = prefixo ? prefixo + '/' : '';
                const r = await B().como(ctx, tx => tx.query('select id, name, created_at, updated_at, metadata from storage.objects where bucket_id = $1 and name like $2 order by name', [bucket, base + '%']));
                const vistos = new Set(), out = [];
                for (const o of r.rows) {
                  const resto = o.name.slice(base.length);
                  if (resto.includes('/')) { const pasta = resto.split('/')[0]; if (!vistos.has(pasta)) { vistos.add(pasta); out.push({ name: pasta, id: null, updated_at: null, created_at: null, metadata: null }); } }
                  else if (!opcoes.search || resto.includes(opcoes.search)) out.push({ name: resto, id: o.id, created_at: o.created_at, updated_at: o.updated_at, metadata: o.metadata });
                }
                const ini = opcoes.offset || 0;
                return out.slice(ini, opcoes.limit ? ini + opcoes.limit : undefined);
              });
            },
            async remove(caminhos) {
              const lista = (caminhos || []).map(limpa);
              return porRede('DELETE', `object/${bucket}`, JSON.stringify({ prefixes: lista }), async () => {
                const ctx = await cli.contexto();
                const r = await B().como(ctx, tx => tx.query('delete from storage.objects where bucket_id = $1 and name = any($2::text[]) returning id, name', [bucket, '{' + lista.map(x => '"' + x.replace(/"/g, '\\"') + '"').join(',') + '}']));
                for (const o of r.rows) { B().arquivos.delete(chave(o.name)); const u = urlsBlob.get(chave(o.name)); if (u) { URL.revokeObjectURL(u); urlsBlob.delete(chave(o.name)); } }
                return r.rows.map(o => ({ name: o.name, id: o.id, bucket_id: bucket }));
              });
            },
            async createSignedUrl(caminho, segundos) {
              caminho = limpa(caminho);
              return porRede('POST', `object/sign/${bucket}/${caminho}`, JSON.stringify({ expiresIn: segundos }), async () => {
                const ctx = await cli.contexto();
                const r = await B().como(ctx, tx => tx.query('select 1 from storage.objects where bucket_id = $1 and name = $2', [bucket, caminho]));
                const a = B().arquivos.get(chave(caminho));
                if (!r.rows.length || !a) throw erroSt('Object not found', 404);
                // No Supabase seria http://127.0.0.1:54321/storage/v1/object/sign/...?token=...; aqui, um link temporário do navegador.
                const u = URL.createObjectURL(a.blob);
                setTimeout(() => URL.revokeObjectURL(u), Math.min(Number(segundos) || 60, 3600) * 1000);
                return { signedUrl: u, path: caminho };
              });
            },
            getPublicUrl(caminho) {
              caminho = limpa(caminho);
              const a = B() && B().arquivos.get(chave(caminho));
              let url = `${cli.url}/storage/v1/object/public/${bucket}/${caminho}`;
              if (a) { if (!urlsBlob.has(chave(caminho))) urlsBlob.set(chave(caminho), URL.createObjectURL(a.blob)); url = urlsBlob.get(chave(caminho)); }
              return { data: { publicUrl: url } };
            }
          };
        },
        async listBuckets() { return porRede('GET', 'bucket', null, async () => (await B().consulta('select * from storage.buckets order by id')).rows); }
      };
    }

    /* ---------- auth ---------- */
    function erroAuth(message, status, code) { const e = new Error(message); e.name = 'AuthApiError'; e.status = status; e.code = code; e.__isAuthError = true; return e; }
    function criarAuth(cli) {
      const sql = (s, p) => window.__banco.consulta(s, p);
      async function porRede(caminho, corpo, fn) {
        const cfg = amb.cfg();
        const reg = amb.registrar({ metodo: caminho.startsWith('GET ') ? 'GET' : 'POST', url: cli.url + '/auth/v1/' + caminho.replace(/^GET /, ''), servidor: cli.lado === 'servidor', reqHeaders: { apikey: String(cli.chave).slice(0, 18) + '…' }, reqCorpo: corpo ? JSON.stringify(Object.assign({}, corpo, corpo.password ? { password: '••••••' } : {})) : null });
        await amb.espera(Math.max(40, (cfg.latencia || 0) * 0.5));
        try {
          if (!URLS.includes(cli.url)) throw erroAuth('fetch failed', 0, 'network');
          if (cli.chave !== PUBLICA && cli.chave !== SECRETA) throw erroAuth('Invalid API key', 401, 'invalid_api_key');
          await window.__banco.esperar();
          if (!window.__banco.ativo()) throw erroAuth('O banco local não está ativo: crie as migrations em supabase/migrations.', 500, 'unexpected_failure');
          const r = await fn();
          reg.fim(200, JSON.stringify(r.data && r.data.session ? { ...r.data, session: { ...r.data.session, access_token: r.data.session.access_token.slice(0, 16) + '…' } } : r.data || {}), {});
          return Object.assign({ error: null }, r);
        } catch (e) {
          if (!e.__isAuthError) { amb.consoleServidor.error('Supabase Auth: ' + e.message); e = erroAuth('Database error saving new user', 500, 'unexpected_failure'); }
          reg.fim(e.status || 400, JSON.stringify({ code: e.code, msg: e.message }), {});
          return { data: { user: null, session: null }, error: e };
        }
      }
      async function definirSessao(s, evento) { await cli.armazem.gravar(s); cli.emitir(evento, s); }
      const auth = {
        async signUp({ email, password, options }) {
          return porRede('signup', { email, password, data: options && options.data }, async () => {
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || ''))) throw erroAuth('Unable to validate email address: invalid format', 400, 'email_address_invalid');
            if (!password || String(password).length < 6) throw erroAuth('Password should be at least 6 characters.', 422, 'weak_password');
            const ja = await sql('select 1 from auth.users where lower(email) = lower($1)', [email]);
            if (ja.rows.length) throw erroAuth('User already registered', 422, 'user_already_exists');
            const r = await sql(`insert into auth.users (email, encrypted_password, raw_user_meta_data) values (lower($1), extensions.crypt($2, extensions.gen_salt('bf')), $3::jsonb) returning *`, [email, password, JSON.stringify((options && options.data) || {})]);
            const u = r.rows[0];
            const s = gerarSessao(u);
            await definirSessao(s, 'SIGNED_IN');
            return { data: { user: usuarioPublico(u), session: s } };
          });
        },
        async signInWithPassword({ email, password }) {
          return porRede('token?grant_type=password', { email, password }, async () => {
            const r = await sql(`update auth.users set last_sign_in_at = now() where lower(email) = lower($1) and encrypted_password = extensions.crypt($2, encrypted_password) returning *`, [email || '', password || '']);
            if (!r.rows.length) throw erroAuth('Invalid login credentials', 400, 'invalid_credentials');
            const s = gerarSessao(r.rows[0]);
            await definirSessao(s, 'SIGNED_IN');
            return { data: { user: s.user, session: s } };
          });
        },
        async signOut() {
          const r = await porRede('logout', null, async () => { await definirSessao(null, 'SIGNED_OUT'); return { data: {} }; });
          return { error: r.error };
        },
        async getSession() {
          const s = await cli.armazem.ler();
          return { data: { session: s && claimsDe(s.access_token) ? s : null }, error: null };
        },
        async getUser(token) {
          const s = token ? { access_token: token } : await cli.armazem.ler();
          if (!s) return { data: { user: null }, error: Object.assign(erroAuth('Auth session missing!', 400, 'session_missing'), { name: 'AuthSessionMissingError' }) };
          return porRede('GET user', null, async () => {
            const c = claimsDe(s.access_token);
            if (!c || c.exp * 1000 < Date.now()) throw erroAuth('invalid JWT: token is expired', 403, 'bad_jwt');
            const r = await sql('select * from auth.users where id = $1', [c.sub]);
            if (!r.rows.length) throw erroAuth('User from sub claim in JWT does not exist', 403, 'user_not_found');
            return { data: { user: usuarioPublico(r.rows[0]) } };
          });
        },
        async getClaims() {
          const s = await cli.armazem.ler();
          const c = s && claimsDe(s.access_token);
          if (!c) return { data: null, error: null };
          if (c.exp * 1000 < Date.now()) return { data: null, error: erroAuth('JWT expired', 401, 'bad_jwt') };
          return { data: { claims: c, header: { alg: 'HS256', typ: 'JWT' }, signature: new Uint8Array() }, error: null };
        },
        async updateUser(atr) {
          const s = await cli.armazem.ler();
          const c = s && claimsDe(s.access_token);
          if (!c) return { data: { user: null }, error: Object.assign(erroAuth('Auth session missing!', 400, 'session_missing'), { name: 'AuthSessionMissingError' }) };
          return porRede('user', atr, async () => {
            if (atr.password !== undefined && String(atr.password).length < 6) throw erroAuth('Password should be at least 6 characters.', 422, 'weak_password');
            const r = await sql(`update auth.users set
                encrypted_password = case when $2::text is null then encrypted_password else extensions.crypt($2, extensions.gen_salt('bf')) end,
                raw_user_meta_data = raw_user_meta_data || coalesce($3::jsonb, '{}'::jsonb),
                updated_at = now()
              where id = $1 returning *`, [c.sub, atr.password === undefined ? null : String(atr.password), atr.data ? JSON.stringify(atr.data) : null]);
            const u = usuarioPublico(r.rows[0]);
            const nova = gerarSessao(r.rows[0]);
            await definirSessao(nova, 'USER_UPDATED');
            return { data: { user: u } };
          });
        },
        async resetPasswordForEmail(email, opcoes) {
          return porRede('recover', { email }, async () => {
            const tok = Math.random().toString(36).slice(2, 12);
            const r = await sql('update auth.users set recovery_token = $2 where lower(email) = lower($1) returning email', [email || '', tok]);
            if (r.rows.length) {
              const destino = (opcoes && opcoes.redirectTo) || 'http://localhost:3000/';
              const u = new URL(destino, 'http://localhost:3000');
              const link = `/auth/confirm?token_hash=${tok}&type=recovery&next=${encodeURIComponent(u.pathname)}`;
              amb.email({ para: r.rows[0].email, assunto: 'Redefina a sua senha', link });
            }
            return { data: {} };
          });
        },
        async verifyOtp({ type, token_hash }) {
          return porRede('verify', { type, token_hash }, async () => {
            const r = await sql('update auth.users set recovery_token = null where recovery_token = $1 and $1 is not null returning *', [token_hash || '']);
            if (!r.rows.length) throw erroAuth('Email link is invalid or has expired', 403, 'otp_expired');
            const s = gerarSessao(r.rows[0]);
            await definirSessao(s, type === 'recovery' ? 'PASSWORD_RECOVERY' : 'SIGNED_IN');
            return { data: { user: s.user, session: s } };
          });
        },
        async exchangeCodeForSession() { return { data: { session: null, user: null }, error: erroAuth('Use verifyOtp com token_hash no playground.', 400, 'validation_failed') }; },
        onAuthStateChange(cb) {
          cli.ouvintes.add(cb);
          setTimeout(async () => { const s = await cli.armazem.ler(); try { cb('INITIAL_SESSION', s); } catch (e) {} }, 0);
          return { data: { subscription: { id: String(Math.random()), unsubscribe: () => cli.ouvintes.delete(cb) } } };
        },
        async refreshSession() { const s = await cli.armazem.ler(); return { data: { session: s, user: s && s.user }, error: null }; },
        admin: {
          async createUser({ email, password, user_metadata, email_confirm }) {
            void email_confirm;
            if (cli.chave !== SECRETA) return { data: { user: null }, error: erroAuth('User not allowed', 403, 'not_admin') };
            return porRede('admin/users', { email, password }, async () => {
              const r = await sql(`insert into auth.users (email, encrypted_password, raw_user_meta_data) values (lower($1), extensions.crypt($2, extensions.gen_salt('bf')), $3::jsonb) returning *`, [email, password, JSON.stringify(user_metadata || {})]);
              return { data: { user: usuarioPublico(r.rows[0]) } };
            });
          },
          async listUsers() {
            if (cli.chave !== SECRETA) return { data: { users: [] }, error: erroAuth('User not allowed', 403, 'not_admin') };
            const r = await sql('select * from auth.users order by created_at');
            return { data: { users: r.rows.map(usuarioPublico) }, error: null };
          }
        }
      };
      return auth;
    }

    return function modulos(lado) {
      const supabaseJs = {
        __esModule: true,
        createClient: (url, chave, opcoes) => {
          const persist = !(opcoes && opcoes.auth && opcoes.auth.persistSession === false);
          return new Cliente(url, chave, lado, new Armazem(lado === 'cliente' && persist ? 'local' : 'memoria'));
        },
        AuthError: Error, AuthApiError: Error
      };
      const ssr = {
        __esModule: true,
        createServerClient: (url, chave, opcoes) => {
          const ck = opcoes && opcoes.cookies;
          if (!ck || typeof ck.getAll !== 'function') throw new Error('@supabase/ssr: createServerClient precisa de cookies: { getAll, setAll }.');
          return new Cliente(url, chave, lado, new Armazem('ssr', ck));
        },
        createBrowserClient: (url, chave) => {
          if (lado === 'servidor') amb.consoleServidor.warn('createBrowserClient foi chamado no servidor. No servidor use createServerClient com os cookies.');
          return new Cliente(url, chave, lado, new Armazem('cookie'));
        }
      };
      return { '@supabase/supabase-js': supabaseJs, '@supabase/ssr': ssr };
    };
  }
  window.__criarSupabase = criarModulos;
  window.__SUPABASE_LOCAL = { url: URLS[0], publica: PUBLICA, secreta: SECRETA, cookie: COOKIE };
})();
