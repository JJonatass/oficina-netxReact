/* Oficina Next · profjon — rede simulada do playground.
   Carregado antes de tudo no preview: substitui window.fetch por um servidor de mentira que responde
   - http://localhost:3001/...   API do Portal no estilo json-server v1 (o mesmo que o aluno roda no projeto)
   - https://viacep.com.br/ws/{cep}/json/
   - https://brasilapi.com.br/api/feriados/v1/{ano}
   Cada requisição vai para o log da aba Rede. */
(function () {
  const BANCO_INICIAL = {
    cursos: [
      { id: "1", nome: "Análise e Desenvolvimento de Sistemas", turno: "Noite" },
      { id: "2", nome: "Ciência da Computação", turno: "Manhã" }
    ],
    disciplinas: [
      { id: "1", cursoId: "1", nome: "Algoritmos", cargaHoraria: 80 },
      { id: "2", cursoId: "1", nome: "Banco de Dados", cargaHoraria: 60 },
      { id: "3", cursoId: "1", nome: "Desenvolvimento Web", cargaHoraria: 80 },
      { id: "4", cursoId: "1", nome: "Estatística", cargaHoraria: 60 },
      { id: "5", cursoId: "2", nome: "Estruturas de Dados", cargaHoraria: 80 },
      { id: "6", cursoId: "2", nome: "Engenharia de Software", cargaHoraria: 60 }
    ],
    turmas: [
      { id: "1", disciplinaId: "1", professor: "Prof. Jonas Lima", semestre: "2026.1", vagas: 40 },
      { id: "2", disciplinaId: "2", professor: "Prof.ª Carla Melo", semestre: "2026.1", vagas: 35 },
      { id: "3", disciplinaId: "3", professor: "Prof. Rui Alves", semestre: "2026.1", vagas: 30 }
    ],
    alunos: [
      { id: "1", nome: "Ana Beatriz", matricula: "2026001", email: "ana@profjon.com.br", turmaId: "1" },
      { id: "2", nome: "Bruno Costa", matricula: "2026002", email: "bruno@profjon.com.br", turmaId: "1" },
      { id: "3", nome: "Carla Dias", matricula: "2026003", email: "carla@profjon.com.br", turmaId: "2" },
      { id: "4", nome: "Diego Ramos", matricula: "2026004", email: "diego@profjon.com.br", turmaId: "2" },
      { id: "5", nome: "Elisa Martins", matricula: "2026005", email: "elisa@profjon.com.br", turmaId: "2" },
      { id: "6", nome: "Fábio Nunes", matricula: "2026006", email: "fabio@profjon.com.br", turmaId: "3" },
      { id: "7", nome: "Gabriela Lins", matricula: "2026007", email: "gabi@profjon.com.br", turmaId: "3" },
      { id: "8", nome: "Heitor Araújo", matricula: "2026008", email: "heitor@profjon.com.br", turmaId: "1" }
    ],
    avisos: [
      { id: "1", turmaId: "1", titulo: "P1 adiada para 19/03", data: "2026-03-10" },
      { id: "2", turmaId: "2", titulo: "Projeto: entrega da etapa 1", data: "2026-03-14" },
      { id: "3", turmaId: "1", titulo: "Monitoria às quintas, 18h", data: "2026-03-05" }
    ],
    matriculas: [
      { id: "1", alunoId: "1", turmaId: "1" }, { id: "2", alunoId: "1", turmaId: "2" }, { id: "3", alunoId: "1", turmaId: "3" },
      { id: "4", alunoId: "2", turmaId: "1" }, { id: "5", alunoId: "3", turmaId: "2" }, { id: "6", alunoId: "4", turmaId: "2" },
      { id: "7", alunoId: "5", turmaId: "2" }, { id: "8", alunoId: "6", turmaId: "3" }, { id: "9", alunoId: "7", turmaId: "3" },
      { id: "10", alunoId: "8", turmaId: "1" }
    ],
    notas: [
      { id: "1", alunoId: "1", turmaId: "1", p1: 8.5, p2: 7, faltas: 2 },
      { id: "2", alunoId: "1", turmaId: "2", p1: 6, p2: 5.5, faltas: 6 },
      { id: "3", alunoId: "1", turmaId: "3", p1: 9, p2: 9.5, faltas: 0 },
      { id: "4", alunoId: "2", turmaId: "1", p1: 5, p2: 6.5, faltas: 4 },
      { id: "5", alunoId: "8", turmaId: "1", p1: 4, p2: 5, faltas: 9 },
      { id: "6", alunoId: "3", turmaId: "2", p1: 7.5, p2: 8, faltas: 1 },
      { id: "7", alunoId: "4", turmaId: "2", p1: 6.5, p2: 7, faltas: 3 },
      { id: "8", alunoId: "5", turmaId: "2", p1: 9, p2: 8.5, faltas: 0 },
      { id: "9", alunoId: "6", turmaId: "3", p1: 7, p2: 6, faltas: 2 },
      { id: "10", alunoId: "7", turmaId: "3", p1: 8, p2: 9, faltas: 1 }
    ]
  };
  const copia = o => JSON.parse(JSON.stringify(o));
  let banco = copia(BANCO_INICIAL);
  const cfg = { latencia: 400, fora: false, semInternet: false };
  const log = [];
  let seq = 0;
  const avisar = e => { try { parent.postMessage({ origem: 'preview', tipo: 'rede', entrada: e }, '*'); } catch (x) {} };

  /* ---------- json-server ---------- */
  const singular = s => s.replace(/s$/, '');
  const plural = s => s.endsWith('s') ? s : s + 's';
  function valorCampo(o, caminho) { return caminho.split('.').reduce((v, k) => v == null ? v : v[k], o); }
  function compara(a, b) { return a === b ? 0 : (a > b ? 1 : -1); }
  function filtrar(lista, params) {
    let r = lista;
    for (const [chave, valor] of params) {
      if (chave.startsWith('_')) continue;
      const [campo, op = 'eq'] = chave.split(':');
      r = r.filter(item => {
        const v = valorCampo(item, campo);
        const num = typeof v === 'number' ? Number(valor) : valor;
        const s = String(v == null ? '' : v).toLowerCase(), q = String(valor).toLowerCase();
        switch (op) {
          case 'eq': return String(v) === String(valor);
          case 'ne': return String(v) !== String(valor);
          case 'lt': return v < num; case 'lte': return v <= num;
          case 'gt': return v > num; case 'gte': return v >= num;
          case 'in': return String(valor).split(',').includes(String(v));
          case 'contains': return s.includes(q);
          case 'startsWith': return s.startsWith(q);
          case 'endsWith': return s.endsWith(q);
          default: return true;
        }
      });
    }
    return r;
  }
  function embutir(item, nomeColecao, emb) {
    const o = Object.assign({}, item);
    for (const e of emb) {
      if ((e + 'Id') in item && banco[plural(e)]) o[e] = banco[plural(e)].find(x => String(x.id) === String(item[e + 'Id'])) || null;
      else if (banco[e]) { const fk = singular(nomeColecao) + 'Id'; o[e] = banco[e].filter(x => String(x[fk]) === String(item.id)); }
    }
    return o;
  }
  function jsonServer(metodo, caminho, params, corpo) {
    const partes = caminho.split('/').filter(Boolean);
    const [nome, id] = partes;
    if (!nome) return [200, Object.keys(banco)];
    const col = banco[nome];
    if (col === undefined) return [404, { erro: 'Recurso não encontrado: /' + nome }];
    const emb = params.getAll('_embed').flatMap(x => x.split(','));
    if (!id) {
      if (metodo === 'GET') {
        let r = filtrar(col, params);
        const sort = params.get('_sort');
        if (sort) {
          const campos = sort.split(',');
          r = r.slice().sort((a, b) => { for (const c of campos) { const desc = c.startsWith('-'); const k = desc ? c.slice(1) : c; const x = compara(valorCampo(a, k), valorCampo(b, k)); if (x) return desc ? -x : x; } return 0; });
        }
        if (emb.length) r = r.map(i => embutir(i, nome, emb));
        if (params.has('_page')) {
          const por = Math.max(1, parseInt(params.get('_per_page') || '10', 10) || 10);
          const paginas = Math.max(1, Math.ceil(r.length / por));
          const p = Math.min(paginas, Math.max(1, parseInt(params.get('_page'), 10) || 1));
          return [200, { first: 1, prev: p > 1 ? p - 1 : null, next: p < paginas ? p + 1 : null, last: paginas, pages: paginas, items: r.length, data: r.slice((p - 1) * por, p * por) }];
        }
        const ini = params.has('_start') ? +params.get('_start') : 0;
        const fim = params.has('_end') ? +params.get('_end') : (params.has('_limit') ? ini + +params.get('_limit') : undefined);
        return [200, r.slice(ini, fim)];
      }
      if (metodo === 'POST') {
        if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) return [400, { erro: 'Corpo JSON inválido' }];
        const novo = Object.assign({}, corpo, { id: corpo.id != null ? String(corpo.id) : Math.random().toString(16).slice(2, 6) });
        col.push(novo);
        return [201, novo];
      }
      return [404, { erro: 'Método não suportado nesta rota' }];
    }
    const i = col.findIndex(x => String(x.id) === String(id));
    if (i < 0) return [404, {}];
    if (metodo === 'GET') return [200, emb.length ? embutir(col[i], nome, emb) : col[i]];
    if (metodo === 'PUT') { if (!corpo || typeof corpo !== 'object') return [400, { erro: 'Corpo JSON inválido' }]; col[i] = Object.assign({}, corpo, { id: col[i].id }); return [200, col[i]]; }
    if (metodo === 'PATCH') { if (!corpo || typeof corpo !== 'object') return [400, { erro: 'Corpo JSON inválido' }]; col[i] = Object.assign({}, col[i], corpo, { id: col[i].id }); return [200, col[i]]; }
    if (metodo === 'DELETE') { const [rem] = col.splice(i, 1); const dep = params.get('_dependent'); if (dep && banco[dep]) { const fk = singular(nome) + 'Id'; banco[dep] = banco[dep].filter(x => String(x[fk]) !== String(id)); } return [200, rem]; }
    return [404, {}];
  }

  /* ---------- APIs públicas (dados de exemplo) ---------- */
  const CEPS = {
    '01310100': { cep: '01310-100', logradouro: 'Avenida Paulista', complemento: 'de 612 a 1510 - lado par', bairro: 'Bela Vista', localidade: 'São Paulo', uf: 'SP', estado: 'São Paulo', regiao: 'Sudeste', ibge: '3550308', ddd: '11' },
    '50050000': { cep: '50050-000', logradouro: 'Rua do Hospício', complemento: '', bairro: 'Boa Vista', localidade: 'Recife', uf: 'PE', estado: 'Pernambuco', regiao: 'Nordeste', ibge: '2611606', ddd: '81' },
    '50030230': { cep: '50030-230', logradouro: 'Rua da Guia', complemento: '', bairro: 'Recife', localidade: 'Recife', uf: 'PE', estado: 'Pernambuco', regiao: 'Nordeste', ibge: '2611606', ddd: '81' },
    '70040010': { cep: '70040-010', logradouro: 'Esplanada dos Ministérios', complemento: '', bairro: 'Zona Cívico-Administrativa', localidade: 'Brasília', uf: 'DF', estado: 'Distrito Federal', regiao: 'Centro-Oeste', ibge: '5300108', ddd: '61' }
  };
  function pascoa(ano) {
    const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(Date.UTC(ano, mes - 1, dia));
  }
  function feriados(ano) {
    const p = pascoa(ano), d = n => { const x = new Date(p); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
    const f = (m, dia) => ano + '-' + m + '-' + dia;
    return [
      [f('01', '01'), 'Confraternização mundial'], [d(-47), 'Carnaval'], [d(-2), 'Sexta-feira Santa'], [d(0), 'Páscoa'],
      [f('04', '21'), 'Tiradentes'], [f('05', '01'), 'Dia do trabalho'], [d(60), 'Corpus Christi'], [f('09', '07'), 'Independência do Brasil'],
      [f('10', '12'), 'Nossa Senhora Aparecida'], [f('11', '02'), 'Finados'], [f('11', '15'), 'Proclamação da República'],
      [f('11', '20'), 'Dia da consciência negra'], [f('12', '25'), 'Natal']
    ].sort((a, b) => a[0] < b[0] ? -1 : 1).map(([date, name]) => ({ date, name, type: 'national' }));
  }

  /* API externa fictícia de mensagens (SMS/e-mail): só aceita chamadas do servidor, com a chave secreta. */
  const CHAVE_MENSAGERIA = 'chave-secreta-portal';
  let mensagensEnviadas = [];
  function mensageria(metodo, url, corpo, headers) {
    const aut = headers['authorization'] || '';
    if (aut !== 'Bearer ' + CHAVE_MENSAGERIA) return [401, { erro: 'Chave de API ausente ou inválida. Envie Authorization: Bearer <MENSAGERIA_API_KEY>.' }];
    if (metodo === 'GET' && url.pathname === '/v1/saldo') return [200, { creditos: 100 - mensagensEnviadas.length, plano: 'educacional' }];
    if (metodo === 'GET' && url.pathname === '/v1/mensagens') return [200, mensagensEnviadas];
    if (metodo === 'POST' && url.pathname === '/v1/mensagens') {
      if (!corpo || !corpo.para || !corpo.texto) return [422, { erro: 'Campos obrigatórios: para, texto' }];
      const m = { id: 'msg_' + (1000 + mensagensEnviadas.length + 1), para: corpo.para, texto: String(corpo.texto).slice(0, 300), status: 'enviada', criadaEm: new Date().toISOString() };
      mensagensEnviadas.push(m); return [201, m];
    }
    return [404, { erro: 'Rota não encontrada na API de mensagens' }];
  }

  function responder(metodo, url, corpo, headers) {
    if (url.host === 'api.mensageria.dev') return mensageria(metodo, url, corpo, headers || {});
    if (url.host === 'localhost:3001') {
      if (cfg.fora) return [503, { erro: 'Serviço indisponível' }];
      return jsonServer(metodo, url.pathname, url.searchParams, corpo);
    }
    if (url.host === 'viacep.com.br') {
      const m = url.pathname.match(/^\/ws\/([^/]*)\/json\/?$/);
      if (!m) return [404, 'Not Found'];
      const cep = m[1].replace(/\D/g, '');
      if (!/^\d{8}$/.test(m[1])) return [400, 'Bad Request'];
      return [200, CEPS[cep] ? Object.assign({ unidade: '', gia: '', siafi: '' }, CEPS[cep]) : { erro: 'true' }];
    }
    if (url.host === 'brasilapi.com.br') {
      const m = url.pathname.match(/^\/api\/feriados\/v1\/(\d{4})$/);
      if (!m) return [404, { message: 'Rota não encontrada' }];
      const ano = +m[1];
      if (ano < 1900 || ano > 2199) return [404, { type: 'feriados_range_error', message: 'Ano fora do intervalo suportado entre 1900 e 2199.' }];
      return [200, feriados(ano)];
    }
    return null;
  }

  const fetchOriginal = window.fetch ? window.fetch.bind(window) : null;
  function lerHeaders(h) {
    const o = {};
    if (!h) return o;
    if (typeof Headers !== 'undefined' && h instanceof Headers) h.forEach((v, k) => { o[k.toLowerCase()] = v; });
    else if (Array.isArray(h)) h.forEach(([k, v]) => { o[String(k).toLowerCase()] = String(v); });
    else Object.keys(h).forEach(k => { o[k.toLowerCase()] = String(h[k]); });
    return o;
  }
  async function fetchSimulado(entrada, init) {
    init = init || {};
    let urlTexto, metodo, headers, corpoTexto, sinal;
    if (typeof Request !== 'undefined' && entrada instanceof Request) {
      urlTexto = entrada.url; metodo = (init.method || entrada.method || 'GET').toUpperCase();
      headers = Object.assign(lerHeaders(entrada.headers), lerHeaders(init.headers));
      corpoTexto = init.body !== undefined ? init.body : (metodo !== 'GET' && metodo !== 'HEAD' ? await entrada.clone().text() : undefined);
      sinal = init.signal || entrada.signal;
      if (entrada.__origem) init = Object.assign({}, init, { __origem: entrada.__origem });
    } else {
      urlTexto = String(entrada); metodo = (init.method || 'GET').toUpperCase();
      headers = lerHeaders(init.headers); corpoTexto = init.body; sinal = init.signal;
    }
    let url;
    try { url = new URL(urlTexto, 'http://localhost:3000'); } catch (e) { throw new TypeError('URL inválida: ' + urlTexto); }
    if (corpoTexto !== undefined && corpoTexto !== null && typeof corpoTexto !== 'string') {
      if (typeof FormData !== 'undefined' && corpoTexto instanceof FormData) corpoTexto = JSON.stringify(Object.fromEntries(corpoTexto));
      else if (typeof URLSearchParams !== 'undefined' && corpoTexto instanceof URLSearchParams) corpoTexto = corpoTexto.toString();
      else corpoTexto = String(corpoTexto);
    }
    const servidor = init.__origem === 'servidor';
    const e = { id: ++seq, verif: !!(window.__rede && window.__rede.verificando), servidor, metodo, url: url.href, inicio: Date.now(), reqHeaders: headers, reqCorpo: corpoTexto === undefined ? null : corpoTexto, status: null, resHeaders: {}, resCorpo: null, ms: null, erro: null };
    log.push(e); if (log.length > 300) log.shift();
    const terminar = () => { e.ms = Date.now() - e.inicio; avisar(e); };

    if (url.host === 'localhost:3000') {
      if (!window.__next || !window.__next.tratarRequisicao) { e.erro = 'Servidor Next não carregado'; terminar(); throw new TypeError('Failed to fetch'); }
      await espera(Math.max(30, cfg.latencia * 0.3), sinal, e);
      const r = await window.__next.tratarRequisicao({ metodo, url: url.href, headers, corpo: corpoTexto === undefined ? null : corpoTexto, servidor });
      e.status = r.status; e.resHeaders = r.headers; e.resCorpo = r.corpo; terminar();
      const loc = r.headers.location;
      if (r.status >= 300 && r.status < 400 && loc && init.redirect !== 'manual' && (init.__saltos || 0) < 5) {
        const m2 = r.status === 303 || ((r.status === 301 || r.status === 302) && metodo === 'POST') ? 'GET' : metodo;
        const resp = await fetchSimulado(new URL(loc, url).href, Object.assign({}, init, { method: m2, body: m2 === 'GET' ? undefined : init.body, __saltos: (init.__saltos || 0) + 1 }));
        return resp;
      }
      return new Response(r.status === 204 || r.status === 304 || metodo === 'HEAD' ? null : r.corpo, { status: r.status, headers: r.headers });
    }
    if (url.host === 'api.mensageria.dev' && !servidor) {
      await espera(60, sinal, e);
      e.erro = 'Bloqueado por CORS: a API de mensagens não aceita chamadas do navegador (sem Access-Control-Allow-Origin).';
      terminar();
      console.error("Access to fetch at '" + url.href + "' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (Chame essa API pelo servidor: Route Handler ou Server Action.)");
      throw new TypeError('Failed to fetch');
    }
    if (!/^(localhost:3001|viacep\.com\.br|brasilapi\.com\.br|api\.mensageria\.dev)$/.test(url.host)) {
      e.erro = 'Falha de rede: o playground só alcança localhost:3000 (o próprio Next), localhost:3001, viacep.com.br, brasilapi.com.br e api.mensageria.dev.';
      terminar();
      console.warn('fetch para ' + url.href + ' bloqueado. No playground só existem: http://localhost:3000 (seu Next), http://localhost:3001 (API do Portal), https://viacep.com.br, https://brasilapi.com.br e https://api.mensageria.dev (só pelo servidor).');
      throw new TypeError('Failed to fetch');
    }
    if (cfg.semInternet) { await espera(80, sinal, e); e.erro = 'Sem conexão (simulado)'; terminar(); throw new TypeError('Failed to fetch'); }
    await espera(cfg.latencia * (0.8 + Math.random() * 0.4), sinal, e);
    let corpo;
    const tipo = headers['content-type'] || '';
    if (corpoTexto) {
      if (/json/.test(tipo) || /^[\[{]/.test(corpoTexto.trim())) { try { corpo = JSON.parse(corpoTexto); } catch (x) { corpo = undefined; } }
    }
    const [status, dados] = responder(metodo, url, corpo, headers);
    e.status = status;
    const texto = typeof dados === 'string' ? dados : JSON.stringify(dados);
    e.resHeaders = { 'content-type': typeof dados === 'string' ? 'text/html; charset=utf-8' : 'application/json; charset=utf-8' };
    if (url.host !== 'localhost:3001' && url.host !== 'api.mensageria.dev') e.resHeaders['access-control-allow-origin'] = '*';
    e.resCorpo = texto;
    terminar();
    return new Response(status === 204 ? null : texto, { status, headers: e.resHeaders });
  }
  function espera(ms, sinal, e) {
    return new Promise((ok, falha) => {
      if (sinal && sinal.aborted) { e.erro = 'Cancelada'; e.ms = 0; avisar(e); return falha(sinal.reason || new DOMException('The operation was aborted.', 'AbortError')); }
      const t = setTimeout(ok, ms);
      if (sinal) sinal.addEventListener('abort', () => { clearTimeout(t); e.erro = 'Cancelada'; e.ms = Date.now() - e.inicio; avisar(e); falha(sinal.reason || new DOMException('The operation was aborted.', 'AbortError')); }, { once: true });
    });
  }
  window.fetch = fetchSimulado;
  window.__rede = {
    log, cfg,
    configurar: o => { Object.assign(cfg, o || {}); },
    resetarBanco: () => { banco = copia(BANCO_INICIAL); mensagensEnviadas = []; },
    mensagens: () => mensagensEnviadas,
    registrar: o => {
      const e = Object.assign({ id: ++seq, verif: !!(window.__rede && window.__rede.verificando), servidor: false, inicio: Date.now(), reqHeaders: {}, reqCorpo: null, status: null, resHeaders: {}, resCorpo: null, ms: null, erro: null }, o);
      log.push(e); if (log.length > 300) log.shift(); avisar(e);
      return { e, fim: (status, corpo, hs, erro) => { e.status = status; e.resCorpo = corpo; e.resHeaders = Object.assign({ 'content-type': 'text/x-component' }, hs || {}); if (erro) e.erro = erro; e.ms = Date.now() - e.inicio; avisar(e); } };
    },
    banco: () => banco,
    limpar: () => { log.length = 0; },
    original: fetchOriginal
  };
})();
