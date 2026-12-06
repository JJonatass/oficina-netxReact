/* Aula 18 — Integração Next.js e Supabase */
const DB_TIPOS = tiposDb();
const MIG18_RLS_INI = `-- Tarefas 5 a 7: Row Level Security
`;
const ENV18_INI = `# Ainda aponta para o json-server da Unidade 4
API_URL=http://localhost:3001
`;
const BUSCA_ALUNOS_18 = `"use client";

import { useEffect, useState } from "react";
import { criarClienteNavegador } from "@/lib/supabase/client";

// Roda no navegador, com a chave publicável: qualquer visitante faria esta mesma consulta.
export function BuscaAlunos() {
  const [alunos, setAlunos] = useState<{ nome: string; email: string }[] | null>(null);

  useEffect(() => {
    const supabase = criarClienteNavegador();
    supabase
      .from("alunos")
      .select("nome, email")
      .order("nome")
      .then(({ data }) => setAlunos(data ?? []));
  }, []);

  if (!alunos) return <p className="text-sm text-slate-500">Consultando alunos pelo navegador…</p>;
  return (
    <section id="alunos-publicos" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm">
      <b>{alunos.length === 0 ? "Nenhum aluno visível pelo navegador." : \`\${alunos.length} alunos visíveis para qualquer visitante:\`}</b>
      <ul className="mt-1">{alunos.map((a) => <li key={a.email}>{a.nome} · {a.email}</li>)}</ul>
    </section>
  );
}
`;
const TURMAS18_INI = `import { BuscaAlunos } from "@/components/BuscaAlunos";

// Tarefa 3: busque as turmas no Supabase com o cliente do servidor.
export default async function Turmas() {
  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Turmas de 2026.1</h1>
      <BuscaAlunos />
    </main>
  );
}
`;
const TURMAS18 = `import { criarClienteServidor } from "@/lib/supabase/server";
import { BuscaAlunos } from "@/components/BuscaAlunos";

export default async function Turmas() {
  const supabase = await criarClienteServidor();
  const { data: turmas, error } = await supabase
    .from("turmas")
    .select("id, professor, semestre, vagas, disciplina:disciplinas(nome)")
    .order("id");

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Turmas de 2026.1</h1>
      {error && <p role="alert" className="text-red-600">Não foi possível carregar as turmas: {error.message}</p>}
      <table className="w-full overflow-hidden rounded-xl bg-white text-left shadow-sm">
        <tbody className="divide-y">
          {turmas?.map((t) => (
            <tr key={t.id}>
              <td className="px-4 py-2">{t.disciplina?.nome}</td>
              <td>{t.professor}</td>
              <td className="text-sm text-slate-500">{t.vagas} vagas</td>
            </tr>
          ))}
        </tbody>
      </table>
      <BuscaAlunos />
    </main>
  );
}
`;
const OF18_BASE = {'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'supabase/migrations/0001_academico.sql':MIG_ACADEMICO, 'supabase/migrations/0002_views.sql':VIEWS_ACADEMICO, 'supabase/seed.sql':SEED, 'types/database.ts':DB_TIPOS, 'lib/supabase/client.ts':SUPA_CLIENT, 'components/BuscaAlunos.tsx':BUSCA_ALUNOS_18};

const CATALOGO18_INI = `import Link from "next/link";

// Desafio: catálogo de cursos e disciplinas vindo do Supabase, com filtro por turno.
export default async function Catalogo({ searchParams }: PageProps<"/catalogo">) {
  const { turno } = await searchParams;
  void turno;
  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Catálogo de disciplinas</h1>
      <nav className="flex gap-2 text-sm">
        <Link href="/catalogo" className="rounded border px-2 py-1">Todos</Link>
        <Link href="/catalogo?turno=Noite" className="rounded border px-2 py-1">Noite</Link>
        <Link href="/catalogo?turno=Manhã" className="rounded border px-2 py-1">Manhã</Link>
      </nav>
    </main>
  );
}
`;
const CATALOGO18 = `import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";

export default async function Catalogo({ searchParams }: PageProps<"/catalogo">) {
  const { turno } = await searchParams;
  const supabase = await criarClienteServidor();

  let consulta = supabase
    .from("cursos")
    .select("id, nome, turno, disciplinas(id, nome, carga_horaria)")
    .order("nome")
    .order("nome", { referencedTable: "disciplinas" });
  if (typeof turno === "string") consulta = consulta.eq("turno", turno);

  const { data: cursos, error } = await consulta;

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Catálogo de disciplinas</h1>
      <nav className="flex gap-2 text-sm">
        <Link href="/catalogo" className="rounded border px-2 py-1">Todos</Link>
        <Link href="/catalogo?turno=Noite" className="rounded border px-2 py-1">Noite</Link>
        <Link href="/catalogo?turno=Manhã" className="rounded border px-2 py-1">Manhã</Link>
      </nav>
      {error && <p role="alert" className="text-red-600">Não foi possível carregar o catálogo.</p>}
      {cursos?.map((c) => (
        <section key={c.id} className="curso rounded-xl bg-white p-4 shadow-sm">
          <h2 className="font-semibold">{c.nome} · {c.turno}</h2>
          <ul className="mt-2 list-disc pl-5 text-sm">
            {c.disciplinas.map((d) => <li key={d.id}>{d.nome} ({d.carga_horaria} h)</li>)}
          </ul>
        </section>
      ))}
    </main>
  );
}
`;
const MIG18_CATALOGO = `alter table cursos enable row level security;
alter table disciplinas enable row level security;

create policy "cursos visíveis para todos" on cursos
  for select to anon, authenticated using (true);
create policy "disciplinas visíveis para todos" on disciplinas
  for select to anon, authenticated using (true);
`;
const LAB18 = (pagina, extra) => [{n:'app/page.tsx', c:pagina}].concat([{n:'lib/supabase/server.ts', c:SUPA_SERVER}, {n:'types/database.ts', c:DB_TIPOS}, {n:'.env.local', c:ENV_SUPA}, {n:'supabase/migrations/0001_academico.sql', c:MIG_ACADEMICO}, {n:'supabase/migrations/0002_views.sql', c:VIEWS_ACADEMICO}, {n:'supabase/seed.sql', c:SEED}, {n:'app/layout.tsx', c:LAYOUT}, {n:'app/globals.css', c:CSS}]).concat(extra || []);

MODS.push({
id:'supabase', n:18, u:5, curto:'Next + Supabase',
titulo:'Integração Next.js e Supabase',
sub:'SDK, variáveis de ambiente, clientes browser/server, tipos gerados e RLS inicial',
slides:[
{t:'Como conectar a aplicação ao banco?', h:`
<div class="problema"><b>O problema</b>O banco da aula 17 está pronto, mas o Portal ainda lê o json-server. Conectar direto ao PostgreSQL pelo navegador seria entregar a senha do banco a qualquer visitante; escrever uma API para cada tabela daria um trabalho enorme.</div>
<p class="lead">O <b>Supabase</b> coloca na frente do PostgreSQL uma API pronta (e autenticação, arquivos, tempo real). O Next conversa com ela pelo SDK <code>@supabase/supabase-js</code>, e o próprio banco decide quem pode ver o quê, com <b>Row Level Security</b>.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>configurar as variáveis e as chaves do Supabase;</li>
<li>criar os clientes do servidor e do navegador com <code>@supabase/ssr</code>;</li>
<li>consultar tabelas e relações com <code>select</code>, tipadas pelos tipos gerados;</li>
<li>ligar o RLS e escrever as primeiras políticas de leitura.</li></ul></div>`},
{t:'O que é o Supabase', h:`
<div class="fluxo"><div><b>Next.js</b><code>supabase.from("turmas").select()</code></div><span>→</span><div><b>API REST</b> (PostgREST)<br><code>GET /rest/v1/turmas?select=...</code></div><span>→</span><div><b>PostgreSQL</b><br>roda o SQL no papel do usuário, com RLS</div></div>
<table class="cmp"><tr><th>Peça</th><th>Aula</th></tr>
<tr><td>Banco PostgreSQL + API automática</td><td>18 e 19</td></tr>
<tr><td>Auth (cadastro, login, sessões)</td><td>20</td></tr>
<tr><td>RLS e políticas por perfil</td><td>18 e 21</td></tr>
<tr><td>Storage (arquivos) e Realtime</td><td>22</td></tr></table>
<div class="free">No playground, a aba <b>Rede</b> mostra a chamada à API e, ao abrir a linha, o <b>SQL</b> que chegou ao PostgreSQL.</div>`},
{t:'Chaves e variáveis', h:`
<pre class="t"># .env.local (valores do npx supabase start)
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...          # só se precisar (aula 19)</pre>
<table class="cmp"><tr><th>Chave</th><th>Onde</th><th>Papel no banco</th></tr>
<tr><td><b>publishable</b> (<code>sb_publishable_…</code>)</td><td>Navegador e servidor. Pode ser pública</td><td><code>anon</code> sem login; <code>authenticated</code> com login. <b>RLS vale</b></td></tr>
<tr><td><b>secret</b> (<code>sb_secret_…</code>)</td><td>Só servidor, nunca com <code>NEXT_PUBLIC_</code></td><td><code>service_role</code>: <b>ignora o RLS</b></td></tr></table>
<div class="free">Projetos antigos usam <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> e <code>SUPABASE_SERVICE_ROLE_KEY</code> (chaves JWT). O papel de cada uma é o mesmo.</div>`},
{t:'Dois clientes', h:`
<pre class="t">npm install @supabase/supabase-js @supabase/ssr</pre>
<table class="cmp"><tr><th></th><th><code>lib/supabase/server.ts</code></th><th><code>lib/supabase/client.ts</code></th></tr>
<tr><td>Função</td><td><code>createServerClient</code></td><td><code>createBrowserClient</code></td></tr>
<tr><td>Usado em</td><td>Server Components, Server Actions, Route Handlers, <code>proxy.ts</code></td><td>Client Components</td></tr>
<tr><td>Sessão vem de</td><td>Cookies da requisição (<code>getAll</code>/<code>setAll</code>)</td><td>Cookies do navegador</td></tr>
<tr><td>Criar</td><td>A cada requisição (os cookies mudam)</td><td>Uma vez por componente</td></tr></table>
<div class="free">O <code>@supabase/ssr</code> guarda a sessão em <b>cookies</b>: assim o servidor sabe quem está logado (aula 20). O <code>createClient</code> puro do <code>supabase-js</code> guardaria no <code>localStorage</code>, que o servidor não vê.</div>`},
{t:'Consultando', rota:'/', h:`
<pre class="t">const supabase = await criarClienteServidor();
const { data, error } = await supabase
  .from("turmas")
  .select("id, professor, vagas")
  .eq("semestre", "2026.1")
  .gte("vagas", 30)
  .order("professor")
  .limit(10);</pre>
<div class="cards">
<div class="card"><b>Nunca lança erro</b>Sempre devolve <code>{ data, error }</code>. Confira o <code>error</code> antes de usar o <code>data</code>.</div>
<div class="card"><b>Filtros</b><code>eq</code>, <code>neq</code>, <code>gt</code>, <code>gte</code>, <code>lt</code>, <code>lte</code>, <code>like</code>, <code>ilike</code>, <code>in</code>, <code>is</code>, <code>or</code>.</div>
<div class="card"><b>Um só</b><code>.single()</code> devolve um objeto (erro se vier 0 ou mais de 1); <code>.maybeSingle()</code> aceita 0.</div>
</div>`,
arq:LAB18(`import { criarClienteServidor } from "@/lib/supabase/server";

export default async function Pagina() {
  const supabase = await criarClienteServidor();
  const { data: turmas, error } = await supabase
    .from("turmas")
    .select("id, professor, vagas")
    .gte("vagas", 30)
    .order("professor");

  if (error) return <p className="p-8 text-red-600">{error.message}</p>;
  return (
    <main className="p-8">
      <h1 className="mb-3 text-xl font-bold">Turmas com 30 vagas ou mais</h1>
      <ul>{turmas.map((t) => <li key={t.id}>{t.professor} · {t.vagas} vagas</li>)}</ul>
    </main>
  );
}
`)},
{t:'Relações no select', rota:'/', h:`
<p class="lead">As chaves estrangeiras da aula 17 viram relações na API: dentro do <code>select</code>, o nome de outra tabela entre parênteses traz os dados dela junto, numa só requisição.</p>
<pre class="t">// muitos-para-um: cada turma tem uma disciplina → objeto
.from("turmas").select("id, professor, disciplina:disciplinas(nome, carga_horaria)")

// um-para-muitos: cada curso tem várias disciplinas → array
.from("cursos").select("nome, disciplinas(nome)")

// só turmas que têm matrícula do aluno 1
.from("turmas").select("id, matriculas!inner(aluno_id)").eq("matriculas.aluno_id", 1)</pre>
<div class="free"><code>disciplina:</code> antes do nome é um apelido: o campo no resultado se chama <code>disciplina</code> em vez de <code>disciplinas</code>.</div>`,
arq:LAB18(`import { criarClienteServidor } from "@/lib/supabase/server";

export default async function Pagina() {
  const supabase = await criarClienteServidor();
  const { data: cursos } = await supabase
    .from("cursos")
    .select("nome, turno, disciplinas(nome, turmas(professor))")
    .order("nome");

  return (
    <main className="space-y-3 p-8">
      {cursos?.map((c) => (
        <section key={c.nome}>
          <h2 className="font-bold">{c.nome} ({c.turno})</h2>
          <ul className="list-disc pl-5">
            {c.disciplinas.map((d) => (
              <li key={d.nome}>{d.nome}{d.turmas.length ? " · " + d.turmas.map((t) => t.professor).join(", ") : " · sem turma"}</li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
`)},
{t:'Tipos gerados', h:`
<pre class="t">npx supabase gen types typescript --local &gt; types/database.ts

// o cliente passa a conhecer cada tabela, coluna e relação
createServerClient&lt;Database&gt;(url, chave, { cookies })

const { data } = await supabase.from("turmas").select("id, vagas, disciplina:disciplinas(nome)");
//      data: { id: number; vagas: number; disciplina: { nome: string } }[] | null

type Turma = Tables&lt;"turmas"&gt;;          // a linha da tabela
type NovaTurma = TablesInsert&lt;"turmas"&gt;; // o que o insert aceita</pre>
<div class="free">Com os tipos, o TypeScript acusa coluna com nome errado no <code>select</code> e no <code>insert</code>. Rode o comando de novo a cada migration.</div>`},
{t:'Row Level Security', rota:'/', h:`
<p class="lead">A chave publicável é pública: está no JavaScript do navegador. Se uma tabela não tem RLS, qualquer pessoa lê (e altera) tudo nela pela API.</p>
<pre class="t">alter table alunos enable row level security;   -- agora ninguém lê nada pela API…

create policy "turmas visíveis para todos" on turmas
  for select                  -- qual operação: select, insert, update, delete ou all
  to anon, authenticated      -- para quais papéis
  using (true);               -- quais linhas: aqui, todas</pre>
<div class="free">No exemplo, o componente do navegador lista os e-mails de todos os alunos. Ligue o RLS em <code>alunos</code> na migration e veja a lista sumir. A política <code>using (aluno = auth.uid())</code>, por usuário, vem na aula 21.</div>`,
arq:LAB18(`import { BuscaAlunos } from "@/components/BuscaAlunos";

export default function Pagina() {
  return <main className="p-8"><BuscaAlunos /></main>;
}
`, [{n:'components/BuscaAlunos.tsx', c:BUSCA_ALUNOS_18},{n:'lib/supabase/client.ts', c:SUPA_CLIENT},{n:'supabase/migrations/0003_rls.sql', c:`-- Tire o comentário e veja a lista sumir:
-- alter table alunos enable row level security;
`}])},
{t:'Onde consultar?', h:`
<table class="cmp"><tr><th>Situação</th><th>Onde</th></tr>
<tr><td>Página que mostra dados (boletim, turmas, catálogo)</td><td>Server Component com o cliente do servidor</td></tr>
<tr><td>Busca enquanto digita, atualização em tempo real</td><td>Client Component com o cliente do navegador (ou TanStack Query)</td></tr>
<tr><td>Gravar dados vindos de formulário</td><td>Server Action com o cliente do servidor (aula 19)</td></tr>
<tr><td>Tarefa administrativa que precisa passar por cima do RLS</td><td>Servidor, com a chave secreta, num arquivo <code>server-only</code></td></tr></table>
<div class="free">Mesmo no servidor, prefira a chave publicável com a sessão do usuário: assim o RLS continua valendo e um erro no código não vaza dados de outra pessoa.</div>`}
],
resumo:['O Supabase põe uma API, Auth e RLS na frente do PostgreSQL; o Next usa o SDK.','Chave publicável no navegador e no servidor (RLS vale); chave secreta só no servidor (ignora RLS).','<code>createServerClient</code> com <code>getAll</code>/<code>setAll</code> dos cookies no servidor; <code>createBrowserClient</code> nos Client Components.','<code>from().select()</code> com filtros, ordem e relações pelas chaves estrangeiras; sempre <code>{ data, error }</code>.','<code>supabase gen types</code> gera <code>Database</code>: o cliente tipado conhece colunas e relações.','Tabela sem RLS é pública pela API; com RLS e sem política, fechada; políticas abrem o que for preciso.'],
oficinaIntro:`<p>O banco acadêmico (migrations e seed da aula 17) já está no playground, assim como os tipos gerados e o cliente do navegador. Conecte a página de turmas ao Supabase e feche o que não deve ser público.</p><p>O <code>npx supabase start</code> mostrou: <b>API URL</b> <code>http://127.0.0.1:54321</code> e <b>Publishable key</b> <code>sb_publishable_portal-local</code>.</p>`,
oficina:{rota:'/turmas', abrir:'.env.local', arquivos:Object.assign({}, OF18_BASE, {'.env.local':ENV18_INI, 'supabase/migrations/0003_rls.sql':MIG18_RLS_INI, 'app/(private)/turmas/page.tsx':TURMAS18_INI}),
sol:Object.assign({}, OF18_BASE, {'.env.local':ENV_SUPA, 'supabase/migrations/0003_rls.sql':MIG18_RLS, 'lib/supabase/server.ts':SUPA_SERVER, 'app/(private)/turmas/page.tsx':TURMAS18})},
pratica:[
{t:'Configure as variáveis', d:'No <code>.env.local</code>, troque o <code>API_URL</code> por <code>NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321</code> e <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_portal-local</code>.', obs:'As duas podem ter <code>NEXT_PUBLIC_</code>: a URL e a chave publicável são feitas para ir ao navegador. Quem protege os dados é o RLS.',
check: async t => { const e = t.servidor.env(); return t.ok(/^http:\/\/(127\.0\.0\.1|localhost):54321\/?$/.test(e.NEXT_PUBLIC_SUPABASE_URL || '') && e.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY === 'sb_publishable_portal-local', 'Defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY com os valores do supabase start.'); }},
{t:'Crie o cliente do servidor', d:'Crie <code>lib/supabase/server.ts</code> exportando <code>async function criarClienteServidor()</code>: pegue <code>await cookies()</code> e devolva <code>createServerClient(url, chave, { cookies: { getAll: () =&gt; loja.getAll(), setAll: (lista) =&gt; { try { lista.forEach(...loja.set...) } catch {} } } })</code>.', obs:'O <code>try/catch</code> existe porque Server Components não podem gravar cookies: quem renova a sessão é o <code>proxy.ts</code> (aula 20).',
check: async t => { const f = t.fonte('lib/supabase/server.ts'); if (!f) return t.ok(false, 'Crie lib/supabase/server.ts.'); if (!/createServerClient/.test(f) || !/getAll/.test(f) || !/setAll/.test(f)) return t.ok(false, 'Use createServerClient com cookies: { getAll, setAll }.'); let r; try { const cli = await t.acao('lib/supabase/server.ts', 'criarClienteServidor'); r = await cli.from('cursos').select('nome'); } catch (e) { return t.ok(false, 'criarClienteServidor() falhou: ' + e.message); } return t.ok(r && !r.error && Array.isArray(r.data) && r.data.length === 2, 'Com o cliente, from("cursos").select("nome") deve trazer 2 cursos' + (r && r.error ? ' (erro: ' + r.error.message + ')' : '') + '.'); }},
{t:'Liste as turmas', d:'Na página de turmas, crie o cliente e busque <code>.from("turmas").select("id, professor, semestre, vagas, disciplina:disciplinas(nome)").order("id")</code>. Desenhe uma linha de tabela (<code>&lt;tr&gt;</code>) por turma com a disciplina, o professor e as vagas. Mostre <code>error.message</code> se houver erro.', obs:'Abra a linha da requisição na aba Rede: lá está o SQL que o PostgreSQL executou, com a subconsulta da disciplina.',
check: async t => { await t.ir('/turmas'); const ok = await t.esperar(() => t.$$('tbody tr').length === 4, 5000); const linhas = t.$$('tbody tr').map(r => r.textContent); const e = t.rede.ultima(x => /\/rest\/v1\/turmas/.test(x.url)); return t.ok(ok && /Algoritmos/.test(linhas[0]) && /Jonas Lima/.test(linhas[0]) && /Estatística/.test(linhas[3]) && e && e.servidor, 'A tabela mostra as 4 turmas (Algoritmos com o Prof. Jonas Lima primeiro), buscadas pelo servidor.'); }},
{t:'Use os tipos gerados', d:'Em <code>lib/supabase/server.ts</code>, importe <code>type Database</code> de <code>@/types/database</code> e crie o cliente com <code>createServerClient&lt;Database&gt;(...)</code>. Passe o mouse sobre <code>turmas</code> na página: o tipo de cada campo aparece.', obs:'Experimente escrever <code>"professr"</code> no select: o TypeScript acusa na hora. Desfaça antes de verificar.',
check: async t => { const f = t.fonte('lib/supabase/server.ts'); return t.ok(/createServerClient\s*<\s*Database\s*>/.test(f) && /from\s+["']@\/types\/database["']/.test(f) && t.erros().length === 0, 'Use createServerClient<Database> e deixe a aba Problemas vazia.'); }},
{t:'Ligue o RLS no catálogo', d:'Em <code>0003_rls.sql</code>, ligue o RLS em <code>cursos</code>, <code>disciplinas</code> e <code>turmas</code> (<code>alter table ... enable row level security;</code>). A página fica vazia: sem política, ninguém lê.', obs:'Isso não é erro: a consulta funciona e devolve 0 linhas. Veja na aba Rede.',
check: async t => { const r = await t.sql("select relname, relrowsecurity from pg_class where relname in ('cursos', 'disciplinas', 'turmas') and relkind = 'r'"); const ligado = r.length === 3 && r.every(x => x.relrowsecurity); return t.ok(ligado, 'Ligue o RLS nas três tabelas (' + r.filter(x => !x.relrowsecurity).map(x => x.relname).join(', ') + ' ainda sem).'); }},
{t:'Crie as políticas de leitura', d:'Para cada uma das três tabelas: <code>create policy "... visíveis para todos" on turmas for select to anon, authenticated using (true);</code>. As turmas voltam à página.', obs:'Só leitura: insert, update e delete continuam proibidos pela chave publicável.',
check: async t => { const p = await t.sql("select tablename, cmd from pg_policies where schemaname = 'public' and tablename in ('cursos', 'disciplinas', 'turmas')"); const tem = ['cursos', 'disciplinas', 'turmas'].every(n => p.some(x => x.tablename === n && (x.cmd === 'SELECT' || x.cmd === 'ALL'))); const anon = await t.sqlComo(null, 'select count(*)::int as n from turmas'); const ins = await t.sqlComo(null, "insert into cursos (nome, turno) values ('Invasor', 'Noite')").then(() => 'entrou', e => e.message); await t.ir('/turmas'); const ok = await t.esperar(() => t.$$('tbody tr').length === 4 && /Algoritmos/.test(t.texto()), 5000); return t.ok(tem && anon[0].n === 4 && ins !== 'entrou' && ok, 'Políticas de select nas 3 tabelas: o visitante lê as 4 turmas, mas não consegue inserir.'); }},
{t:'Feche os dados pessoais', d:'O quadro amarelo mostra que <b>qualquer visitante</b> lê nome e e-mail de todos os alunos. Ligue o RLS em <code>alunos</code>, <code>matriculas</code> e <code>notas</code>, sem políticas por enquanto.', obs:'A aula 21 cria políticas por perfil: o aluno vê só os próprios dados, o professor só as suas turmas.',
check: async t => { const r = await t.sql("select relname, relrowsecurity from pg_class where relname in ('alunos', 'matriculas', 'notas') and relkind = 'r'"); const ligado = r.length === 3 && r.every(x => x.relrowsecurity); const anon = await t.sqlComo(null, 'select count(*)::int as n from alunos'); await t.ir('/turmas'); const ok = await t.esperar(() => /Nenhum aluno visível/.test(t.texto()), 5000); return t.ok(ligado && anon[0].n === 0 && ok, 'Com RLS em alunos, matriculas e notas, o navegador não vê nenhum aluno.'); }}
],
quiz:[
{q:'O que o Supabase põe na frente do PostgreSQL?', ops:['Um banco NoSQL','Uma API REST automática, Auth, Storage e Realtime','Um ORM em TypeScript','Um servidor Next.js'], ok:1, exp:'As tabelas viram endpoints; o SDK monta as requisições.'},
{q:'A chave publicável pode ir para o navegador porque:', ops:['Ela é criptografada','O RLS decide o que cada papel pode ver; sem RLS, a tabela fica exposta','Ela expira em 1 minuto','Só funciona em localhost'], ok:1, exp:'A segurança está nas políticas do banco, não em esconder a chave publicável.'},
{q:'Qual cliente usar num Server Component?', ops:['createBrowserClient','createServerClient com os cookies da requisição','createClient com a chave secreta, sempre','fetch direto no PostgreSQL'], ok:1, exp:'Assim a sessão do usuário (aula 20) chega ao banco e o RLS vale.'},
{q:'Por que o <code>setAll</code> do cliente do servidor tem <code>try/catch</code>?', ops:['Por estilo','Server Components não podem gravar cookies; o proxy.ts cuida de renovar a sessão','Para esconder erros do banco','Porque cookies não existem no servidor'], ok:1, exp:'Em Server Actions e Route Handlers a gravação funciona; em Server Components ela lançaria erro.'},
{q:'<code>.select("id, disciplina:disciplinas(nome)")</code> em turmas devolve:', ops:['Um array de disciplinas por turma','Cada turma com um objeto disciplina { nome }','Erro, precisa de join','Só os ids'], ok:1, exp:'A FK turmas.disciplina_id liga cada turma a uma disciplina: muitos-para-um vira objeto.'},
{q:'Você ligou o RLS em turmas e não criou política. Uma consulta com a chave publicável:', ops:['Dá erro 500','Devolve todas as linhas','Devolve 0 linhas, sem erro','Desliga o RLS'], ok:2, exp:'RLS sem política nega tudo; para select, isso aparece como lista vazia.'},
{q:'Para que serve <code>npx supabase gen types typescript</code>?', ops:['Criar tabelas','Gerar o tipo Database para o cliente conhecer tabelas, colunas e relações','Testar as políticas','Fazer deploy'], ok:1, exp:'O cliente tipado pega erros de nome de coluna e dá autocompletar.'},
{q:'Qual destes nunca pode ter o prefixo <code>NEXT_PUBLIC_</code>?', ops:['A URL do Supabase','A chave publicável','A chave secreta','Nenhum, todos podem'], ok:2, exp:'A secreta ignora o RLS: no navegador, daria acesso total ao banco.'}
],
prog:[
{t:'Boletim pela view', enun:'Mostre o boletim da Ana Beatriz (aluno 1) lendo a view <code>boletim</code> com o cliente do servidor, ordenado pela disciplina, com a média formatada com vírgula. Use um cliente com a chave secreta só para este exemplo, porque o RLS ainda bloqueia as notas.', dica:'<code>.from("boletim").select("disciplina, media, faltas").eq("aluno_id", 1).order("disciplina")</code>. O cliente admin fica em <code>lib/supabase/admin.ts</code>, com <code>import "server-only"</code>.',
coment:'Na aula 21 este mesmo select roda com a sessão da Ana e uma política que só mostra as notas dela: sem chave secreta.',
arq:LAB18(`import { criarClienteAdmin } from "@/lib/supabase/admin";
import { formatarNota } from "@/utils/notas";

export default async function Boletim() {
  const supabase = criarClienteAdmin();
  const { data: linhas, error } = await supabase
    .from("boletim")
    .select("disciplina, media, faltas")
    .eq("aluno_id", 1)
    .order("disciplina");

  if (error) return <p className="p-8 text-red-600">{error.message}</p>;
  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="mb-3 text-xl font-bold">Boletim · Ana Beatriz</h1>
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {linhas.map((l) => (
          <li key={l.disciplina} className="flex justify-between px-4 py-2">
            <span>{l.disciplina}</span>
            <span>{formatarNota(l.media ?? 0)} · {l.faltas} faltas</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
`, [{n:'lib/supabase/admin.ts', c:SUPA_ADMIN},{n:'utils/notas.ts', c:UTIL_NOTAS},{n:'.env.local', c:ENV_SUPA_ADMIN},{n:'supabase/migrations/0003_rls.sql', c:MIG18_RLS}])},
{t:'Contagem sem baixar as linhas', enun:'Mostre quantas disciplinas tem cada curso sem trazer as disciplinas, usando <code>count</code> com <code>head: true</code>.', dica:'<code>supabase.from("disciplinas").select("*", { count: "exact", head: true }).eq("curso_id", id)</code> devolve só o <code>count</code>.',
coment:'Com <code>head: true</code>, a resposta não traz linhas: só o número, calculado pelo banco.',
arq:LAB18(`import { criarClienteServidor } from "@/lib/supabase/server";

export default async function Pagina() {
  const supabase = await criarClienteServidor();
  const { data: cursos } = await supabase.from("cursos").select("id, nome").order("nome");
  const contagens = await Promise.all(
    (cursos ?? []).map(async (c) => {
      const { count } = await supabase
        .from("disciplinas")
        .select("*", { count: "exact", head: true })
        .eq("curso_id", c.id);
      return { nome: c.nome, total: count ?? 0 };
    }),
  );
  return (
    <main className="p-8">
      <ul>{contagens.map((c) => <li key={c.nome}>{c.nome}: {c.total} disciplinas</li>)}</ul>
    </main>
  );
}
`, [{n:'supabase/migrations/0003_rls.sql', c:MIG18_RLS}])}
],
desafio:{titulo:'Catálogo no Supabase', rota:'/catalogo', abrir:'app/catalogo/page.tsx',
enun:`<p>Monte o catálogo público em <code>/catalogo</code> como Server Component, lendo o Supabase com o cliente do servidor (já pronto):</p>
<p>Em <code>0003_catalogo.sql</code>, ligue o RLS em <code>cursos</code> e <code>disciplinas</code> e crie políticas de leitura para <code>anon</code> e <code>authenticated</code>.</p>
<p>Na página, busque os cursos em ordem alfabética com as disciplinas de cada um (<code>id, nome, carga_horaria</code>), também em ordem alfabética (<code>order("nome", { referencedTable: "disciplinas" })</code>). Cada curso fica numa <code>&lt;section class="curso"&gt;</code> com o nome e o turno num <code>&lt;h2&gt;</code> e as disciplinas em <code>&lt;li&gt;</code>. Com <code>?turno=Noite</code> (ou Manhã), mostre só os cursos daquele turno, filtrando no banco. Se vier erro, mostre <b>Não foi possível carregar o catálogo.</b></p>`,
arquivos:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, '.env.local':ENV_SUPA, 'supabase/migrations/0001_academico.sql':MIG_ACADEMICO, 'supabase/migrations/0003_catalogo.sql':`-- Desafio: RLS e políticas de leitura do catálogo
`, 'supabase/seed.sql':SEED, 'types/database.ts':tiposDb({semViews:true}), 'lib/supabase/server.ts':SUPA_SERVER, 'app/catalogo/page.tsx':CATALOGO18_INI},
sol:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, '.env.local':ENV_SUPA, 'supabase/migrations/0001_academico.sql':MIG_ACADEMICO, 'supabase/migrations/0003_catalogo.sql':MIG18_CATALOGO, 'supabase/seed.sql':SEED, 'types/database.ts':tiposDb({semViews:true}), 'lib/supabase/server.ts':SUPA_SERVER, 'app/catalogo/page.tsx':CATALOGO18},
req:[
{t:'RLS e leitura pública em cursos e disciplinas', check: async t => { const r = await t.sql("select relname, relrowsecurity from pg_class where relname in ('cursos', 'disciplinas') and relkind = 'r'"); const anon = await t.sqlComo(null, 'select (select count(*) from cursos)::int as c, (select count(*) from disciplinas)::int as d'); return t.ok(r.length === 2 && r.every(x => x.relrowsecurity) && anon[0].c === 2 && anon[0].d === 6, 'RLS ligado nas duas tabelas e o visitante (anon) lê 2 cursos e 6 disciplinas.'); }},
{t:'Cursos e disciplinas em ordem', check: async t => { await t.ir('/catalogo'); const ok = await t.esperar(() => t.$$('section.curso').length === 2, 5000); const s = t.$$('section.curso'); const lis = s.length ? [...s[0].querySelectorAll('li')].map(l => l.textContent) : []; return t.ok(ok && /Análise e Desenvolvimento/.test(s[0].querySelector('h2').textContent) && /Noite/.test(s[0].querySelector('h2').textContent) && lis.length === 4 && /^Algoritmos/.test(lis[0]) && /^Estatística/.test(lis[3]), 'Dois cursos em ordem alfabética; ADS (Noite) primeiro, com Algoritmos, Banco de Dados, Desenvolvimento Web e Estatística.'); }},
{t:'Filtro por turno no banco', check: async t => { await t.ir('/catalogo?turno=Manh%C3%A3'); const ok = await t.esperar(() => t.$$('section.curso').length === 1, 5000); const e = t.rede.ultima(x => /\/rest\/v1\/cursos/.test(x.url)); return t.ok(ok && /Ciência da Computação/.test(t.texto()) && e && /turno=eq\./.test(e.url), 'Com ?turno=Manhã, só Ciência da Computação, filtrado na consulta (turno=eq.Manhã).'); }},
{t:'Consulta pelo servidor', check: async t => { await t.ir('/catalogo'); await t.esperar(() => t.$$('section.curso').length === 2, 5000); const e = t.rede.ultima(x => /\/rest\/v1\/cursos/.test(x.url)); return t.ok(e && e.servidor && /criarClienteServidor/.test(t.fonte('app/catalogo/page.tsx')) && !/^\s*["']use client["']/.test(t.fonte('app/catalogo/page.tsx')), 'A página é um Server Component que usa criarClienteServidor.'); }},
{t:'Mensagem de erro', check: async t => { const f = t.fonte('app/catalogo/page.tsx'); return t.ok(/error/.test(f) && /Não foi possível carregar o catálogo/.test(f), 'Confira o error e mostre "Não foi possível carregar o catálogo.".'); }},
{t:'Nenhum erro de TypeScript', check: async t => t.ok(t.erros().length === 0 && !t.temErroDeExecucao(), 'Ainda há erros na aba Problemas.')}
]},
projeto:{versao:'V6.0 · parte 2',
intro:`<p>O Portal deixa o json-server e passa a ler o PostgreSQL pelo Supabase. Os dados públicos (catálogo e turmas) ficam abertos; os pessoais, fechados por RLS até a aula 21.</p>`,
lab:{rota:'/aluno/boletim', arquivos:[{n:'supabase/migrations/0001_academico.sql', c:MIG_ACADEMICO},{n:'supabase/migrations/0002_views.sql', c:VIEWS_ACADEMICO},{n:'supabase/seed.sql', c:SEED},{n:'src/types/database.ts', c:DB_TIPOS},{n:'src/lib/supabase/admin.ts', c:SUPA_ADMIN},{n:'src/utils/notas.ts', c:UTIL_NOTAS},{n:'.env.local', c:ENV_SUPA_ADMIN}]},
passos:[
{t:'Instale os pacotes', cmd:`npm install @supabase/supabase-js @supabase/ssr`},
{t:'Variáveis', d:'<p>Copie a URL e a chave publicável do <code>npx supabase status</code>. O <code>API_URL</code> do json-server sai.</p>', arq:[{n:'.env.local', c:ENV_SUPA},{n:'.env.example', c:`NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
`}]},
{t:'Tipos do banco', d:'<p>Acrescente o script no <code>package.json</code> e rode sempre que criar uma migration.</p>', cmd:`npm pkg set scripts.tipos="supabase gen types typescript --local > src/types/database.ts"
npm run tipos`},
{t:'Clientes', arq:[{n:'src/lib/supabase/server.ts', c:SUPA_SERVER},{n:'src/lib/supabase/client.ts', c:SUPA_CLIENT}]},
{t:'RLS inicial', cmd:`npx supabase migration new rls_inicial`, arq:[{n:'supabase/migrations/<data>_rls_inicial.sql', c:MIG18_RLS}], depois:'<p>Rode <code>npx supabase db reset</code> e <code>npm run tipos</code>.</p>'},
{t:'Turmas e catálogo pelo Supabase', d:'<p>Troque o <code>portal()</code> da Unidade 4 pelo cliente do servidor nas páginas públicas.</p>', arq:[{n:'src/app/(private)/turmas/page.tsx', c:TURMAS18.replace(/import \{ BuscaAlunos \}[^\n]*\n/, '').replace('      <BuscaAlunos />\n', '')},{n:'src/app/catalogo/page.tsx', c:CATALOGO18}]},
{t:'Boletim provisório', d:'<p>Enquanto não há login, o boletim lê a view com a chave secreta, só no servidor. A aula 21 troca pela sessão do aluno.</p>', arq:[{n:'.env.local (acrescente)', c:'SUPABASE_SECRET_KEY=sb_secret_...\n'},{n:'src/lib/supabase/admin.ts', c:SUPA_ADMIN},{n:'src/app/(private)/aluno/boletim/page.tsx', c:`import { criarClienteAdmin } from "@/lib/supabase/admin";
import { formatarNota } from "@/utils/notas";

const ALUNO_ID = 1; // provisório: na aula 20 vem do login

export default async function Boletim() {
  const supabase = criarClienteAdmin();
  const { data: linhas, error } = await supabase
    .from("boletim")
    .select("disciplina, media, faltas")
    .eq("aluno_id", ALUNO_ID)
    .order("disciplina");

  if (error) return <p className="p-6 text-red-600">Não foi possível carregar o boletim.</p>;
  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Boletim</h1>
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {linhas.map((l) => (
          <li key={l.disciplina} className="flex justify-between px-4 py-2">
            <span>{l.disciplina}</span>
            <span>{formatarNota(l.media ?? 0)} · {l.faltas} faltas</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
`}]},
{t:'Aposente o json-server', cmd:`npm uninstall json-server
git rm db.json
npm pkg delete scripts.api`}
],
checklist:['<code>@supabase/supabase-js</code> e <code>@supabase/ssr</code> instalados','Variáveis no <code>.env.local</code> e nomes no <code>.env.example</code>','<code>src/lib/supabase/server.ts</code> e <code>client.ts</code> tipados com <code>Database</code>','<code>npm run tipos</code> gerando <code>src/types/database.ts</code>','RLS ligado em todas as tabelas; leitura pública só em cursos, disciplinas e turmas','Turmas e catálogo lendo do Supabase; json-server removido'],
commit:`git add .
git commit -m "Aula 18: Portal conectado ao Supabase"
git push`}
});
