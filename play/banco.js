/* Oficina Next · profjon — banco local do playground.
   PostgreSQL de verdade (PGlite, compilado para WebAssembly) com o "jeitão" do Supabase local:
   papéis anon/authenticated/service_role, schema auth com auth.users, auth.uid() e auth.jwt(),
   crypt()/gen_salt() para senhas e privilégios padrão como no Supabase.
   Só é carregado quando o projeto tem arquivos .sql ou usa @supabase/... */
(function () {
  const BASE_SQL = `
create role anon nologin noinherit;
create role authenticated nologin noinherit;
create role service_role nologin noinherit bypassrls;

create schema extensions;
create function extensions.gen_salt(tipo text) returns text language sql volatile as $$
  select 'sim$' || substr(md5(random()::text), 1, 8)
$$;
create function extensions.crypt(senha text, sal text) returns text language sql immutable as $$
  select 'sim$' || split_part(sal, '$', 2) || '$' || encode(sha256(convert_to(split_part(sal, '$', 2) || senha, 'UTF8')), 'hex')
$$;
alter database postgres set search_path to "$user", public, extensions;

create schema auth;
create table auth.users (
  id uuid primary key default gen_random_uuid(),
  aud text default 'authenticated',
  role text default 'authenticated',
  email text unique,
  encrypted_password text,
  email_confirmed_at timestamptz default now(),
  recovery_token text,
  last_sign_in_at timestamptz,
  raw_app_meta_data jsonb not null default '{"provider":"email"}',
  raw_user_meta_data jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create function auth.uid() returns uuid language sql stable as $$
  select coalesce(
    nullif(current_setting('request.jwt.claim.sub', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')
  )::uuid
$$;
create function auth.jwt() returns jsonb language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb
$$;
create function auth.role() returns text language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claim.role', true), ''), auth.jwt() ->> 'role')
$$;
create function auth.email() returns text language sql stable as $$ select auth.jwt() ->> 'email' $$;

-- Realtime: tabelas adicionadas a esta publicação avisam os inscritos
create publication supabase_realtime;
create schema realtime;
create function realtime.notificar() returns trigger language plpgsql security definer as $$
begin
  perform pg_notify('supabase_realtime', json_build_object(
    'schema', TG_TABLE_SCHEMA, 'table', TG_TABLE_NAME, 'type', TG_OP,
    'record', case when TG_OP = 'DELETE' then null else row_to_json(new) end,
    'old_record', case when TG_OP = 'INSERT' then null else row_to_json(old) end
  )::text);
  return null;
end;
$$;

-- Storage: os arquivos ficam fora do banco; aqui ficam os metadados e as políticas
create schema storage;
create table storage.buckets (
  id text primary key,
  name text not null,
  public boolean not null default false,
  file_size_limit bigint,
  allowed_mime_types text[],
  created_at timestamptz not null default now()
);
create table storage.objects (
  id uuid primary key default gen_random_uuid(),
  bucket_id text not null references storage.buckets (id),
  name text not null,
  owner uuid default auth.uid(),
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (bucket_id, name)
);
alter table storage.objects enable row level security;
create function storage.foldername(name text) returns text[] language sql immutable as $$
  select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1]
$$;
create function storage.filename(name text) returns text language sql immutable as $$
  select (string_to_array(name, '/'))[array_length(string_to_array(name, '/'), 1)]
$$;
create function storage.extension(name text) returns text language sql immutable as $$
  select reverse(split_part(reverse(storage.filename(name)), '.', 1))
$$;
grant usage on schema storage to anon, authenticated, service_role;
grant all on storage.objects to anon, authenticated, service_role;
grant select on storage.buckets to anon, authenticated, service_role;
grant all on storage.buckets to service_role;
grant execute on all functions in schema storage to anon, authenticated, service_role;

grant usage on schema auth, extensions to anon, authenticated, service_role;
grant execute on all functions in schema auth, extensions to anon, authenticated, service_role;
grant all on auth.users to service_role;
grant usage, create on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
`;
  let PG = null, wasm = null, dados = null, base = null, carregando = null;
  const ouvintesRt = new Set(), arquivos = new Map();
  let db = null, assinatura = null, pronto = Promise.resolve(), versao = 0, fks = null, funcoes = null;

  function aviso(txt) { try { parent.postMessage({ origem: 'preview', tipo: 'banco-estado', txt }, '*'); } catch (e) {} }

  async function motor() {
    if (carregando) return carregando;
    carregando = (async () => {
      aviso('Carregando o PostgreSQL local…');
      const m = await import('./vendor/pglite.mjs');
      PG = m.PGlite;
      const buscar = (window.__rede && window.__rede.original) || window.fetch.bind(window);
      const abs = a => new URL(a, location.href).href;
      [wasm, dados] = await Promise.all([
        buscar(abs('vendor/pglite.wasm')).then(r => r.arrayBuffer()).then(b => WebAssembly.compile(b)),
        // O pacote de arquivos do PostgreSQL vem compactado (gzip) e em base64.
        buscar(abs('vendor/pglite-data.b64.txt')).then(r => r.text()).then(t => {
          const bin = atob(t.trim()); const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).blob();
        })
      ]);
      const d = await PG.create({ wasmModule: wasm, fsBundle: dados });
      await d.exec(BASE_SQL);
      base = await d.dumpDataDir('none');
      await d.close();
    })();
    return carregando;
  }
  async function novo() {
    await motor();
    const d = await PG.create({ wasmModule: wasm, fsBundle: dados, loadDataDir: base });
    await d.exec('set search_path to "$user", public, extensions');
    return d;
  }
  function linhaDe(sql, pos) {
    if (!pos) return 0;
    return sql.slice(0, Number(pos)).split('\n').length;
  }

  /* Recria o banco com as migrations e o seed, se mudaram (ou se forcar). */
  function preparar(lista, forcar) {
    const chave = JSON.stringify(lista);
    if (!forcar && db && chave === assinatura) return pronto.then(() => ({ erros: [], reaproveitado: true }));
    assinatura = chave;
    const anterior = pronto;
    let resultado;
    pronto = (async () => {
      await anterior.catch(() => {});
      aviso('Aplicando migrations…');
      const d = await novo();
      const erros = [];
      for (const a of lista) {
        try { await d.exec(a.sql); }
        catch (e) { erros.push({ arq: a.arq, msg: e.message, linha: linhaDe(a.sql, e.position), codigo: e.code }); break; }
      }
      if (!erros.length) {
        // liga o aviso de tempo real nas tabelas da publicação supabase_realtime (depois do seed)
        try {
          const pubs = (await d.query(`select schemaname, tablename from pg_publication_tables where pubname = 'supabase_realtime'`)).rows;
          for (const t of pubs) await d.exec(`create trigger supabase_realtime_tr after insert or update or delete on "${t.schemaname}"."${t.tablename}" for each row execute function realtime.notificar()`);
        } catch (e) { erros.push({ arq: 'realtime', msg: e.message }); }
      }
      await d.listen('supabase_realtime', p => { let ev; try { ev = JSON.parse(p); } catch (e) { return; } for (const f of ouvintesRt) { try { f(ev); } catch (x) {} } });
      arquivos.clear();
      const velho = db; db = d; versao++; fks = null; funcoes = null;
      if (velho) velho.close().catch(() => {});
      aviso('');
      resultado = { erros };
    })();
    return pronto.then(() => resultado);
  }

  /* Executa fn(tx) no papel indicado. papel: postgres | anon | authenticated | service_role */
  async function como(ctx, fn) {
    await pronto;
    if (!db) throw new Error('O banco local não está ativo neste projeto.');
    const papel = (ctx && ctx.papel) || 'postgres';
    if (papel === 'postgres') return fn(db);
    return db.transaction(async tx => {
      const claims = Object.assign({ role: papel }, (ctx && ctx.claims) || {});
      await tx.query(`select set_config('request.jwt.claims', $1, true), set_config('request.jwt.claim.sub', $2, true), set_config('request.jwt.claim.role', $3, true)`, [JSON.stringify(claims), claims.sub || '', papel]);
      await tx.exec(`set local role ${papel}`);
      return fn(tx);
    });
  }

  async function chavesEstrangeiras() {
    if (fks) return fks;
    const r = await db.query(`
      select c.conname as nome, c.conrelid::regclass::text as tabela, a.attname as coluna,
             c.confrelid::regclass::text as ref, af.attname as refcol,
             exists (select 1 from pg_index i where i.indrelid = c.conrelid and i.indisunique and i.indnatts = 1 and i.indkey[0] = c.conkey[1]) as unico
      from pg_constraint c
      join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
      join pg_attribute af on af.attrelid = c.confrelid and af.attnum = c.confkey[1]
      where c.contype = 'f'`);
    fks = r.rows;
    return fks;
  }
  async function infoFuncao(nome) {
    if (!funcoes) funcoes = {};
    if (nome in funcoes) return funcoes[nome];
    const r = await db.query(`select p.proretset as conjunto, t.typtype as tipo, t.typname as nome_tipo
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace join pg_type t on t.oid = p.prorettype
      where n.nspname = 'public' and p.proname = $1 limit 1`, [nome]);
    funcoes[nome] = r.rows[0] || null;
    return funcoes[nome];
  }
  async function chavePrimaria(tabela) {
    const r = await db.query(`select a.attname from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any(i.indkey)
      where i.indrelid = $1::regclass and i.indisprimary`, [tabela]);
    return r.rows.map(x => x.attname);
  }

  /* Para a aba Banco e para as verificações: SQL livre como superusuário (ou num papel). */
  async function livre(sql, ctx) {
    return como(ctx, async tx => {
      const rs = await tx.exec(sql);
      const ult = rs.length ? rs[rs.length - 1] : { rows: [], fields: [] };
      return { linhas: ult.rows, campos: (ult.fields || []).map(f => f.name), afetadas: ult.affectedRows };
    });
  }
  async function consulta(sql, params, ctx) {
    return como(ctx, tx => tx.query(sql, params || []));
  }
  async function tabelas() {
    await pronto;
    if (!db) return [];
    const r = await db.query(`select table_schema as esquema, table_name as nome, table_type as tipo from information_schema.tables
      where table_schema in ('public', 'auth') order by table_schema = 'auth', table_name`);
    const out = [];
    for (const t of r.rows) {
      let n = null;
      try { n = (await db.query(`select count(*)::int as n from "${t.esquema}"."${t.nome}"`)).rows[0].n; } catch (e) {}
      const rls = (await db.query(`select relrowsecurity as rls from pg_class where oid = $1::regclass`, [t.esquema + '.' + t.nome])).rows[0];
      out.push({ esquema: t.esquema, nome: t.nome, visao: t.tipo === 'VIEW', linhas: n, rls: rls ? rls.rls : false });
    }
    return out;
  }

  window.__banco = {
    preparar, como, livre, consulta, tabelas, chavesEstrangeiras, infoFuncao, chavePrimaria,
    ativo: () => !!db, versao: () => versao, esperar: () => pronto,
    aoMudar: f => { ouvintesRt.add(f); return () => ouvintesRt.delete(f); },
    arquivos
  };
})();
