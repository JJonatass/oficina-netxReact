/* Aula 21 — Autorização e segurança (RLS por perfil) */
const COLS21 = {perfis:[['id', 'string'], ['nome', 'string'], ['papel', 'string', 0, 1], ['aluno_id', 'number', 1]],
  turmas:[['id', 'number', 0, 2], ['disciplina_id', 'number'], ['professor', 'string'], ['semestre', 'string'], ['vagas', 'number'], ['professor_id', 'string', 1]],
  avisos:[['id', 'number', 0, 2], ['turma_id', 'number'], ['titulo', 'string'], ['criado_por', 'string', 0, 1], ['criado_em', 'string', 0, 1]]};
const FKS21 = {perfis:[['aluno_id', 'alunos', true]], turmas:[['disciplina_id', 'disciplinas'], ['professor_id', 'perfis']], avisos:[['turma_id', 'turmas'], ['criado_por', 'perfis']]};
const DB21 = tiposDb({cols:COLS21, fks:FKS21, funcoes:{matricular:{args:[['p_aluno', 'number'], ['p_turma', 'number']], ret:'number'}, papel_atual:{args:[], ret:'string'}, meu_aluno_id:{args:[], ret:'number'}, leciona:{args:[['p_turma', 'number']], ret:'boolean'}}});
const MIG21_BASE = `-- Cada turma ganha o professor responsável (um perfil)
alter table turmas add column professor_id uuid references perfis (id);
`;
const SEED21 = `
-- Professores responsáveis
update turmas set professor_id = 'b0000000-0000-4000-8000-000000000001' where id = 1;
update turmas set professor_id = 'b0000000-0000-4000-8000-000000000002' where id = 2;
`;
const MIG21_FUNCOES = `
-- Funções auxiliares. security definer: leem perfis/turmas sem passar pelo RLS
-- (evita que uma política dependa dela mesma). stable: o resultado não muda dentro da consulta.
create function public.papel_atual() returns text
language sql stable security definer set search_path = '' as $$
  select papel from public.perfis where id = auth.uid()
$$;

create function public.meu_aluno_id() returns bigint
language sql stable security definer set search_path = '' as $$
  select aluno_id from public.perfis where id = auth.uid()
$$;

create function public.leciona(p_turma bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.turmas where id = p_turma and professor_id = auth.uid())
$$;
`;
const MIG21_ALUNO = `
-- Aluno: só o que é dele
create policy "aluno vê o próprio cadastro" on alunos
  for select to authenticated using (id = (select public.meu_aluno_id()));
create policy "aluno vê as próprias matrículas" on matriculas
  for select to authenticated using (aluno_id = (select public.meu_aluno_id()));
create policy "aluno vê as próprias notas" on notas
  for select to authenticated using (
    exists (select 1 from matriculas m where m.id = notas.matricula_id and m.aluno_id = (select public.meu_aluno_id()))
  );
`;
const MIG21_VIEW = `
-- Sem isto a view roda com as permissões do dono e mostra tudo para todos
alter view boletim set (security_invoker = true);
`;
const MIG21_PROF = `
-- Professor: as turmas em que leciona
create policy "professor vê os alunos das suas turmas" on alunos
  for select to authenticated using (
    exists (select 1 from matriculas m where m.aluno_id = alunos.id and public.leciona(m.turma_id))
  );
create policy "professor vê as matrículas das suas turmas" on matriculas
  for select to authenticated using (public.leciona(turma_id));
create policy "professor vê as notas das suas turmas" on notas
  for select to authenticated using (
    exists (select 1 from matriculas m where m.id = notas.matricula_id and public.leciona(m.turma_id))
  );
create policy "professor lança notas das suas turmas" on notas
  for update to authenticated
  using (exists (select 1 from matriculas m where m.id = notas.matricula_id and public.leciona(m.turma_id)))
  with check (exists (select 1 from matriculas m where m.id = notas.matricula_id and public.leciona(m.turma_id)));
`;
const MIG21_COORD = `
-- Coordenação: tudo
create policy "coordenação gerencia alunos" on alunos
  for all to authenticated
  using ((select public.papel_atual()) = 'coordenador') with check ((select public.papel_atual()) = 'coordenador');
create policy "coordenação gerencia matrículas" on matriculas
  for all to authenticated
  using ((select public.papel_atual()) = 'coordenador') with check ((select public.papel_atual()) = 'coordenador');
create policy "coordenação gerencia notas" on notas
  for all to authenticated
  using ((select public.papel_atual()) = 'coordenador') with check ((select public.papel_atual()) = 'coordenador');
`;
const MIG21 = MIG21_FUNCOES + MIG21_ALUNO + MIG21_VIEW + MIG21_PROF + MIG21_COORD;
const MIG21_INI = `-- Políticas por perfil. Siga as tarefas da oficina.
-- Dica: teste na aba Banco "vestindo" um usuário:
--   begin;
--   set local role authenticated;
--   select set_config('request.jwt.claim.sub', 'a0000000-0000-4000-8000-000000000001', true); -- Ana
--   select * from notas;
--   rollback;
`;
const BOLETIM21_INI = `import { criarClienteAdmin } from "@/lib/supabase/admin";
import { exigirPerfil } from "@/lib/perfil";
import { formatarNota } from "@/utils/notas";

// Versão provisória da aula 18: chave secreta e aluno fixo.
export default async function Boletim() {
  const perfil = await exigirPerfil("aluno");
  const supabase = criarClienteAdmin();
  const { data: linhas } = await supabase.from("boletim").select("disciplina, media, faltas").eq("aluno_id", 1).order("disciplina");

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Boletim · {perfil.nome}</h1>
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {linhas?.map((l) => (
          <li key={l.disciplina} className="linha flex justify-between px-4 py-2">
            <span>{l.disciplina}</span><span>{formatarNota(l.media ?? 0)} · {l.faltas} faltas</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
`;
const BOLETIM21 = `import { criarClienteServidor } from "@/lib/supabase/server";
import { exigirPerfil } from "@/lib/perfil";
import { formatarNota } from "@/utils/notas";

export default async function Boletim() {
  const perfil = await exigirPerfil("aluno");
  const supabase = await criarClienteServidor(); // a sessão da Ana vai junto: o RLS filtra
  const { data: linhas } = await supabase.from("boletim").select("disciplina, media, faltas").order("disciplina");

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Boletim · {perfil.nome}</h1>
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {linhas?.map((l) => (
          <li key={l.disciplina} className="linha flex justify-between px-4 py-2">
            <span>{l.disciplina}</span><span>{formatarNota(l.media ?? 0)} · {l.faltas} faltas</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
`;
const NOTAS_PROF21 = `import { criarClienteServidor } from "@/lib/supabase/server";
import { exigirPerfil } from "@/lib/perfil";

// O professor vê só as notas das turmas em que leciona: quem filtra é o RLS.
export default async function NotasDoProfessor() {
  const perfil = await exigirPerfil("professor");
  const supabase = await criarClienteServidor();
  const { data: notas } = await supabase
    .from("notas")
    .select("matricula_id, p1, p2, matricula:matriculas(turma_id, aluno:alunos(nome))")
    .order("matricula_id");

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Notas · {perfil.nome}</h1>
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {notas?.map((n) => (
          <li key={n.matricula_id} className="nota px-4 py-2">Turma {n.matricula?.turma_id} · {n.matricula?.aluno?.nome} · {n.p1 ?? "—"} / {n.p2 ?? "—"}</li>
        ))}
      </ul>
    </main>
  );
}
`;
const OF21_BASE = {'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, '.env.local':ENV_SUPA_ADMIN, 'supabase/migrations/0001_academico.sql':MIG_ACADEMICO, 'supabase/migrations/0002_views.sql':VIEWS_ACADEMICO, 'supabase/migrations/0003_rls.sql':MIG18_RLS, 'supabase/migrations/0005_perfis.sql':MIG_PERFIS + MIG21_BASE, 'supabase/seed.sql':SEED + SEED_AUTH + SEED21, 'types/database.ts':DB21, 'utils/notas.ts':UTIL_NOTAS, 'lib/supabase/server.ts':SUPA_SERVER, 'lib/supabase/admin.ts':SUPA_ADMIN, 'lib/supabase/proxy.ts':SUPA_PROXY, 'proxy.ts':PROXY20, 'lib/perfil.ts':LIB_PERFIL(true), 'app/actions/auth.ts':ACOES_AUTH, 'components/FormAuth.tsx':FORM_AUTH, 'app/page.tsx':INICIO20, 'app/entrar/page.tsx':PAG_ENTRAR, 'app/(private)/aluno/page.tsx':AREA_PAGE('aluno', 'Área do aluno'), 'app/(private)/professor/page.tsx':NOTAS_PROF21, 'app/(private)/coordenacao/page.tsx':AREA_PAGE('coordenador', 'Área da coordenação')};

/* desafio: avisos com permissões */
const MIG21_AVISOS_BASE = `-- Avisos das turmas
create table avisos (
  id bigint generated always as identity primary key,
  turma_id bigint not null references turmas (id) on delete cascade,
  titulo text not null check (length(titulo) >= 5),
  criado_por uuid not null default auth.uid() references perfis (id),
  criado_em timestamptz not null default now()
);
`;
const MIG21_AVISOS = MIG21_AVISOS_BASE + `
alter table avisos enable row level security;

create policy "avisos visíveis para quem participa da turma" on avisos
  for select to authenticated using (
    (select public.papel_atual()) = 'coordenador'
    or public.leciona(turma_id)
    or exists (select 1 from matriculas m where m.turma_id = avisos.turma_id and m.aluno_id = (select public.meu_aluno_id()))
  );

create policy "professor publica nas suas turmas" on avisos
  for insert to authenticated
  with check (
    criado_por = (select auth.uid())
    and (public.leciona(turma_id) or (select public.papel_atual()) = 'coordenador')
  );

create policy "autor ou coordenação apaga" on avisos
  for delete to authenticated
  using (criado_por = (select auth.uid()) or (select public.papel_atual()) = 'coordenador');
`;
const SEED21_AVISOS = `
insert into avisos (turma_id, titulo, criado_por) values
  (1, 'P1 adiada para 19/03', 'b0000000-0000-4000-8000-000000000001'),
  (2, 'Projeto: entrega da etapa 1', 'b0000000-0000-4000-8000-000000000002'),
  (4, 'Lista 2 de exercícios publicada', 'c0000000-0000-4000-8000-000000000001');
`;
const PAG_AVISOS21 = `import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { obterPerfil } from "@/lib/perfil";

export default async function Avisos() {
  const perfil = await obterPerfil();
  if (!perfil) redirect("/entrar");
  const supabase = await criarClienteServidor();
  const { data: avisos } = await supabase.from("avisos").select("id, titulo, turma_id").order("id");

  return (
    <main className="mx-auto max-w-xl space-y-3 p-6">
      <h1 className="text-2xl font-bold">Avisos · {perfil.nome}</h1>
      <ul className="space-y-2">{avisos?.map((a) => <li key={a.id} className="aviso rounded-xl bg-white px-4 py-2 shadow-sm">Turma {a.turma_id} · {a.titulo}</li>)}</ul>
    </main>
  );
}
`;
const D21_BASE = Object.assign({}, OF21_BASE, {'supabase/migrations/0006_rls_perfis.sql':MIG21, 'app/(private)/aluno/boletim/page.tsx':BOLETIM21, 'app/(private)/avisos/page.tsx':PAG_AVISOS21, 'supabase/seed.sql':SEED + SEED_AUTH + SEED21 + SEED21_AVISOS});

MODS.push({
id:'rls', n:21, u:5, curto:'RLS e perfis',
titulo:'Autorização e segurança',
sub:'RLS, políticas SQL, perfis, permissões e verificações no servidor',
slides:[
{t:'Como controlar o acesso?', h:`
<div class="problema"><b>O problema</b>O login funciona, mas notas e matrículas ainda estão fechadas para todos (RLS sem políticas) e o boletim usa a chave secreta com o aluno fixo. Ana, Jonas e a coordenação precisam ver coisas diferentes nas <b>mesmas tabelas</b>: a Ana, as notas dela; o Jonas, as das turmas dele; a coordenação, todas.</div>
<p class="lead">Com <b>políticas de RLS</b>, o próprio PostgreSQL filtra cada consulta pelo usuário que está chamando. Mesmo que uma tela esqueça um filtro, ou alguém chame a API direto com o token dele, o banco só entrega e só aceita o que aquela pessoa pode.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>escrever políticas com <code>using</code> e <code>with check</code> usando <code>auth.uid()</code>;</li>
<li>criar funções auxiliares para o papel e o aluno de quem está logado;</li>
<li>dar a cada perfil o acesso certo e fazer as views respeitarem o RLS;</li>
<li>testar políticas "vestindo" cada usuário e manter as verificações no servidor.</li></ul></div>`},
{t:'Anatomia de uma política', h:`
<pre class="t">create policy "aluno vê as próprias matrículas"   -- nome livre, aparece nos logs
  on matriculas
  for select                                       -- select | insert | update | delete | all
  to authenticated                                 -- papéis
  using (aluno_id = (select public.meu_aluno_id())); -- quais linhas existem para ele</pre>
<table class="cmp"><tr><th></th><th><code>using</code></th><th><code>with check</code></th></tr>
<tr><td>Vale em</td><td>select, update, delete</td><td>insert, update</td></tr>
<tr><td>Pergunta</td><td>"Esta linha existente pode ser vista/alterada?"</td><td>"A linha como vai ficar pode ser gravada?"</td></tr>
<tr><td>Se falhar</td><td>A linha some (0 linhas, sem erro)</td><td>Erro <code>42501</code>: new row violates row-level security policy</td></tr></table>
<div class="free">Várias políticas para o mesmo comando se somam com <b>OU</b>: basta uma permitir.</div>`},
{t:'Quem está chamando: auth.uid()', h:`
<p>Cada requisição com sessão chega ao banco no papel <code>authenticated</code>, com o token. Dentro do SQL:</p>
<table class="cmp"><tr><th>Função</th><th>Devolve</th></tr>
<tr><td><code>auth.uid()</code></td><td>O <code>id</code> do usuário (o mesmo de <code>auth.users</code> e <code>perfis</code>)</td></tr>
<tr><td><code>auth.jwt()</code></td><td>O token inteiro em JSON (e-mail, metadados)</td></tr>
<tr><td><code>auth.role()</code></td><td><code>anon</code> ou <code>authenticated</code></td></tr></table>
<pre class="t">create policy "cada um lê o próprio perfil" on perfis
  for select to authenticated using (id = (select auth.uid()));</pre>
<div class="free"><code>(select auth.uid())</code> entre parênteses é recomendação do Supabase: o banco calcula uma vez por consulta, não uma vez por linha.</div>`},
{t:'Funções auxiliares', h:`
<pre class="t">create function public.papel_atual() returns text
language sql stable security definer set search_path = '' as $$
  select papel from public.perfis where id = auth.uid()
$$;

create function public.leciona(p_turma bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.turmas where id = p_turma and professor_id = auth.uid())
$$;</pre>
<div class="cards">
<div class="card"><b>Por que security definer</b>Uma política em <code>notas</code> que consulta <code>perfis</code>, que tem a sua própria política… A função lê direto, sem cadeia de RLS.</div>
<div class="card"><b>Por que stable</b>Diz ao PostgreSQL que o resultado não muda durante a consulta: ele pode reaproveitar.</div>
<div class="card"><b>Por que search_path vazio</b>Obriga <code>public.</code> em tudo: ninguém engana a função criando uma tabela com o mesmo nome em outro schema.</div>
</div>`},
{t:'Políticas por perfil', h:`
<table class="cmp"><tr><th>Tabela</th><th>Aluno</th><th>Professor</th><th>Coordenação</th></tr>
<tr><td><code>alunos</code></td><td>o próprio cadastro</td><td>alunos das suas turmas</td><td>tudo</td></tr>
<tr><td><code>matriculas</code></td><td>as próprias</td><td>das suas turmas</td><td>tudo</td></tr>
<tr><td><code>notas</code></td><td>ler as próprias</td><td>ler e <b>alterar</b> das suas turmas</td><td>tudo</td></tr>
<tr><td><code>turmas</code>, <code>disciplinas</code></td><td colspan="3">leitura pública (aula 18)</td></tr></table>
<pre class="t">create policy "professor lança notas das suas turmas" on notas
  for update to authenticated
  using (exists (select 1 from matriculas m where m.id = notas.matricula_id and public.leciona(m.turma_id)))
  with check (exists (select 1 from matriculas m where m.id = notas.matricula_id and public.leciona(m.turma_id)));</pre>`},
{t:'Views e RLS', h:`
<p class="lead">Por padrão, uma view roda com as permissões de quem a <b>criou</b> (o dono, que ignora o RLS). A view <code>boletim</code> mostraria as notas de todo mundo para qualquer usuário.</p>
<pre class="t">alter view boletim set (security_invoker = true);   -- PostgreSQL 15+
-- agora a view roda com as permissões de quem consulta: o RLS das tabelas vale</pre>
<div class="free">O painel do Supabase avisa "Security Definer View" no Security Advisor. Toda view exposta pela API deve ter <code>security_invoker</code>.</div>`},
{t:'Testando as políticas', rota:'/', h:`
<p>No SQL Editor (ou na aba Banco do playground), "vista" um usuário dentro de uma transação e desfaça no fim:</p>
<pre class="t">begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', 'a0000000-0000-4000-8000-000000000001', true); -- Ana
select * from notas;          -- só as 3 dela
update notas set p1 = 10;     -- 0 linhas: aluno não tem política de update
rollback;</pre>
<div class="cards">
<div class="card"><b>No Studio</b>O SQL Editor tem o seletor de papel (<i>role</i>) para rodar como um usuário.</div>
<div class="card"><b>Automatizado</b>pgTAP testa políticas em SQL; a aula 23 traz testes do código.</div>
</div>`,
arq:[{n:'app/page.tsx', c:`export default function Pagina() {
  return <main className="p-8"><p>Use a aba <b>Banco</b> com o SQL do slide. Ids: Ana a0000000-…-000000000001, Jonas b0000000-…-000000000001, coordenação c0000000-…-000000000001.</p></main>;
}
`},{n:'supabase/migrations/0001_academico.sql', c:MIG_ACADEMICO},{n:'supabase/migrations/0002_views.sql', c:VIEWS_ACADEMICO},{n:'supabase/migrations/0003_rls.sql', c:MIG18_RLS},{n:'supabase/migrations/0005_perfis.sql', c:MIG_PERFIS + MIG21_BASE},{n:'supabase/migrations/0006_rls_perfis.sql', c:MIG21},{n:'supabase/seed.sql', c:SEED + SEED_AUTH + SEED21},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'O servidor continua conferindo', h:`
<table class="cmp"><tr><th>Camada</th><th>Confere</th></tr>
<tr><td><code>proxy.ts</code></td><td>Tem sessão?</td></tr>
<tr><td>Página / Server Action</td><td><code>exigirPerfil("professor")</code>: é o papel certo? Mensagens claras na tela</td></tr>
<tr><td>Banco (RLS)</td><td>Esta pessoa pode ver ou alterar <b>esta linha</b>?</td></tr></table>
<div class="cards">
<div class="card"><b>Cliente da sessão</b>Páginas e actions usam <code>criarClienteServidor()</code>: o RLS vale para o usuário logado.</div>
<div class="card"><b>Chave secreta</b>Só onde não há usuário (tarefas agendadas) ou para ações administrativas já conferidas, como promover um professor.</div>
<div class="card"><b>Nunca confie no cliente</b>Ids vindos de formulário são conferidos pelo RLS (<code>with check</code>), não por esconder botões.</div>
</div>`}
],
resumo:['Políticas: <code>for</code> comando, <code>to</code> papel, <code>using</code> (linhas visíveis) e <code>with check</code> (linhas gravadas).','<code>auth.uid()</code> identifica o usuário; use <code>(select auth.uid())</code> por desempenho.','Funções <code>security definer stable set search_path = \'\'</code> dizem o papel e o aluno de quem chama.','Cada perfil com suas políticas: aluno as próprias, professor as das suas turmas, coordenação tudo.','Views expostas precisam de <code>security_invoker = true</code>.','RLS é a última camada: proxy e <code>exigirPerfil</code> continuam, e a chave secreta sai das páginas.'],
oficinaIntro:`<p>O login da aula 20 está pronto e cada turma tem agora um <code>professor_id</code> (Jonas na turma 1, Carla Melo na turma 2). Escreva as políticas em <code>0006_rls_perfis.sql</code> e troque a chave secreta pela sessão no boletim. Senha de todos: <code>portal123</code> (<code>ana@</code>, <code>jonas@</code>, <code>carla.melo@</code> e <code>coordenacao@profjon.com.br</code>).</p>`,
oficina:{rota:'/', abrir:'supabase/migrations/0006_rls_perfis.sql', arquivos:Object.assign({}, OF21_BASE, {'supabase/migrations/0006_rls_perfis.sql':MIG21_INI, 'app/(private)/aluno/boletim/page.tsx':BOLETIM21_INI}),
sol:Object.assign({}, OF21_BASE, {'supabase/migrations/0006_rls_perfis.sql':MIG21, 'app/(private)/aluno/boletim/page.tsx':BOLETIM21})},
pratica:[
{t:'Funções do usuário atual', d:'Crie <code>public.papel_atual()</code> (text), <code>public.meu_aluno_id()</code> (bigint) e <code>public.leciona(p_turma bigint)</code> (boolean), todas <code>language sql stable security definer set search_path = \'\'</code>, lendo <code>public.perfis</code> e <code>public.turmas</code> com <code>auth.uid()</code>.', obs:'Teste com o SQL do comentário no topo do arquivo.',
check: async t => { let a, j; try { a = (await t.sqlComo('ana@profjon.com.br', 'select public.papel_atual() as p, public.meu_aluno_id() as a, public.leciona(1) as l'))[0]; j = (await t.sqlComo('jonas@profjon.com.br', 'select public.papel_atual() as p, public.meu_aluno_id() as a, public.leciona(1) as l1, public.leciona(2) as l2'))[0]; } catch (e) { return t.ok(false, 'As funções ainda não funcionam: ' + e.message); } return t.ok(a.p === 'aluno' && Number(a.a) === 1 && a.l === false && j.p === 'professor' && j.a === null && j.l1 === true && j.l2 === false, 'Ana: aluno, aluno_id 1, não leciona; Jonas: professor, leciona a turma 1 e não a 2.'); }},
{t:'O aluno vê só o que é dele', d:'Crie políticas <code>for select to authenticated</code> em <code>alunos</code> (<code>id = (select public.meu_aluno_id())</code>), <code>matriculas</code> (<code>aluno_id = ...</code>) e <code>notas</code> (via <code>exists</code> na matrícula).', obs:'Cada política nova soma (OU) com as que vierem depois para os outros perfis.',
check: async t => { const r = (await t.sqlComo('ana@profjon.com.br', 'select (select count(*) from alunos)::int as a, (select count(*) from matriculas)::int as m, (select count(*) from notas)::int as n'))[0]; const c = (await t.sqlComo('carla@profjon.com.br', 'select (select count(*) from notas)::int as n'))[0]; return t.ok(r.a === 1 && r.m === 3 && r.n === 3 && c.n === 1, 'Ana vê 1 aluno (ela), 3 matrículas e 3 notas; Carla Dias vê 1 nota (veio ' + JSON.stringify([r, c]) + ').'); }},
{t:'Faça a view respeitar o RLS', d:'Acrescente <code>alter view boletim set (security_invoker = true);</code>.', obs:'Antes disso, a Ana via o boletim de todo mundo pela view, mesmo com as políticas nas tabelas.',
check: async t => { const a = await t.sqlComo('ana@profjon.com.br', 'select disciplina from boletim'); const anon = await t.sqlComo(null, 'select count(*)::int as n from boletim').catch(() => [{ n: 0 }]); return t.ok(a.length === 3 && anon[0].n === 0, 'Pela view, Ana vê 3 linhas e o visitante nenhuma (veio ' + a.length + ').'); }},
{t:'O professor vê as suas turmas', d:'Políticas de select para o professor em <code>alunos</code>, <code>matriculas</code> e <code>notas</code>, usando <code>public.leciona(turma_id)</code> (direto ou pela matrícula).', obs:'Jonas leciona a turma 1: Ana, Bruno e Heitor.',
check: async t => { const j = (await t.sqlComo('jonas@profjon.com.br', 'select (select count(*) from alunos)::int as a, (select count(*) from matriculas)::int as m, (select count(*) from notas)::int as n'))[0]; const c = (await t.sqlComo('carla.melo@profjon.com.br', 'select (select count(*) from notas)::int as n'))[0]; return t.ok(j.a === 3 && j.m === 3 && j.n === 3 && c.n === 4, 'Jonas vê 3 alunos, 3 matrículas e 3 notas (turma 1); Carla Melo vê as 4 notas da turma 2 (veio ' + JSON.stringify([j, c]) + ').'); }},
{t:'O professor lança notas só das suas turmas', d:'Política <code>for update</code> em <code>notas</code> com <code>using</code> e <code>with check</code> iguais: a matrícula precisa ser de uma turma que ele leciona.', obs:'Um update numa nota de outra turma não dá erro: afeta 0 linhas.',
check: async t => { const ok = await t.sqlComo('jonas@profjon.com.br', 'update notas set p1 = 10 where matricula_id = 1 returning matricula_id'); const fora = await t.sqlComo('jonas@profjon.com.br', 'update notas set p1 = 10 where matricula_id = 2 returning matricula_id'); const aluno = await t.sqlComo('ana@profjon.com.br', 'update notas set p1 = 10 where matricula_id = 2 returning matricula_id'); const p = await t.sql('select p1::float as p1 from notas where matricula_id = 2'); return t.ok(ok.length === 1 && fora.length === 0 && aluno.length === 0 && p[0].p1 === 6, 'Jonas altera a nota da matrícula 1 (turma 1), mas não a da 2 (turma 2); a Ana não altera nada.'); }},
{t:'A coordenação gerencia tudo', d:'Políticas <code>for all to authenticated</code> em <code>alunos</code>, <code>matriculas</code> e <code>notas</code> com <code>using</code> e <code>with check</code> <code>(select public.papel_atual()) = \'coordenador\'</code>.', obs:'O professor continua sem poder matricular: nenhuma política de insert vale para ele.',
check: async t => { const c = (await t.sqlComo('coordenacao@profjon.com.br', 'select (select count(*) from notas)::int as n, (select count(*) from alunos)::int as a'))[0]; const ins = await t.sqlComo('coordenacao@profjon.com.br', 'insert into matriculas (aluno_id, turma_id) values (2, 4) returning id').then(r => r.length, e => e.message); const prof = await t.sqlComo('jonas@profjon.com.br', 'insert into matriculas (aluno_id, turma_id) values (3, 1) returning id').then(() => 'entrou', e => e.code || e.message); return t.ok(c.n === 10 && c.a === 8 && ins === 1 && prof === '42501', 'A coordenação vê as 10 notas e os 8 alunos e matricula; o Jonas tenta matricular e recebe 42501.'); }},
{t:'Boletim com a sessão do aluno', d:'Na página do boletim, troque <code>criarClienteAdmin()</code> por <code>await criarClienteServidor()</code> e tire o <code>.eq("aluno_id", 1)</code>: o RLS já filtra pelo usuário logado.', obs:'Entre como Ana e depois como Carla Dias: cada uma vê o próprio boletim, com o mesmo código.',
check: async t => { const f = t.fonte('app/(private)/aluno/boletim/page.tsx'); if (/criarClienteAdmin|SECRET/.test(f)) return t.ok(false, 'O boletim não deve usar a chave secreta.'); const entra = async (email) => { t.limparCookies(); await t.ir('/'); await t.ir('/entrar'); await t.esperar(() => t.$('#email'), 6000); await t.digitar('#email', email); await t.digitar('#senha', 'portal123'); await t.enviar(t.$('#email').closest('form')); await t.esperar(() => t.rota() === '/aluno' && /Olá,/.test(t.texto()), 6000); await t.ir('/aluno/boletim'); await t.esperar(() => t.$$('li.linha').length > 0, 5000); return t.$$('li.linha').map(x => x.textContent); }; const ana = await entra('ana@profjon.com.br'); const carla = await entra('carla@profjon.com.br'); return t.ok(ana.length === 3 && carla.length === 1 && /Banco de Dados/.test(carla[0]), 'Ana vê as 3 disciplinas dela; Carla Dias, só Banco de Dados.'); }}
],
quiz:[
{q:'Uma política <code>for select ... using (aluno_id = (select public.meu_aluno_id()))</code> faz o quê?', ops:['Dá erro para outros alunos','Faz as linhas de outros alunos simplesmente não existirem para quem consulta','Apaga as linhas','Só funciona no navegador'], ok:1, exp:'using filtra: linhas que não passam somem do resultado, sem erro.'},
{q:'Qual a diferença entre <code>using</code> e <code>with check</code>?', ops:['Nenhuma','using decide quais linhas existentes podem ser vistas/alteradas; with check decide se a linha nova/alterada pode ser gravada','with check só vale para select','using só vale para insert'], ok:1, exp:'No update valem os dois: a linha antes (using) e depois (with check).'},
{q:'Duas políticas de select na mesma tabela, uma para aluno e outra para professor:', ops:['Só a primeira vale','Somam com OU: basta uma permitir','Somam com E','Dá erro'], ok:1, exp:'Políticas permissivas se combinam com OU.'},
{q:'Por que <code>papel_atual()</code> é <code>security definer</code>?', ops:['Para ficar pública','Para ler perfis sem passar pelo RLS, evitando políticas que dependem delas mesmas','Para criptografar','Por estilo'], ok:1, exp:'A função lê com as permissões do dono e devolve só o papel de quem chama.'},
{q:'O que <code>security_invoker = true</code> muda numa view?', ops:['Deixa mais rápida','Faz a view rodar com as permissões de quem consulta, aplicando o RLS das tabelas','Esconde a view da API','Nada'], ok:1, exp:'Sem isso, a view usa as permissões do dono e ignora o RLS.'},
{q:'O Jonas tenta <code>update notas set p1 = 10 where matricula_id = 2</code> (turma da Carla Melo). Resultado:', ops:['Erro 500','A nota muda','0 linhas afetadas, sem erro','Erro de sintaxe'], ok:2, exp:'A linha não passa no using da política de update: para ele, ela não existe.'},
{q:'O professor tenta inserir uma matrícula e não há política de insert para ele:', ops:['Insere','Erro 42501 (violates row-level security policy)','0 linhas sem erro','Insere sem notas'], ok:1, exp:'No insert, a falta de permissão aparece como erro.'},
{q:'Com o RLS pronto, a chave secreta deve:', ops:['Ser usada em todas as páginas','Sair das páginas e actions comuns; ficar só em tarefas administrativas já conferidas','Ir para o navegador','Ser apagada do Supabase'], ok:1, exp:'O cliente da sessão deixa o banco aplicar as regras de cada usuário.'}
],
prog:[
{t:'Tela do professor sem filtro no código', enun:'Mostre ao professor logado as notas das turmas dele, sem nenhum <code>.eq()</code> no código: só o RLS filtra. Entre como Jonas e depois como Carla Melo.', dica:'<code>.from("notas").select("matricula_id, p1, p2, matricula:matriculas(turma_id, aluno:alunos(nome))")</code>. A política do professor faz o resto.',
coment:'O mesmo código serve para qualquer professor. Se um dia alguém esquecer um filtro, o banco não deixa vazar.',
arq:[{n:'app/page.tsx', c:`import { entrarComo } from "./actions";

export default function Inicio() {
  return (
    <main className="flex gap-2 p-8">
      <form action={entrarComo.bind(null, "jonas@profjon.com.br")}><button className="rounded border px-3 py-1">Entrar como Jonas</button></form>
      <form action={entrarComo.bind(null, "carla.melo@profjon.com.br")}><button className="rounded border px-3 py-1">Entrar como Carla Melo</button></form>
    </main>
  );
}
`},{n:'app/actions.ts', c:`"use server";

import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";

export async function entrarComo(email: string) {
  const supabase = await criarClienteServidor();
  await supabase.auth.signInWithPassword({ email, password: "portal123" });
  redirect("/professor");
}
`},{n:'app/(private)/professor/page.tsx', c:NOTAS_PROF21},{n:'lib/perfil.ts', c:LIB_PERFIL(true)},{n:'lib/supabase/server.ts', c:SUPA_SERVER},{n:'types/database.ts', c:DB21},{n:'.env.local', c:ENV_SUPA},{n:'supabase/migrations/0001_academico.sql', c:MIG_ACADEMICO},{n:'supabase/migrations/0002_views.sql', c:VIEWS_ACADEMICO},{n:'supabase/migrations/0003_rls.sql', c:MIG18_RLS},{n:'supabase/migrations/0005_perfis.sql', c:MIG_PERFIS + MIG21_BASE},{n:'supabase/migrations/0006_rls_perfis.sql', c:MIG21},{n:'supabase/seed.sql', c:SEED + SEED_AUTH + SEED21},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Erro de permissão na Server Action', enun:'Numa action de lançar nota com o cliente da sessão, trate os dois jeitos de o RLS dizer não: <code>update</code> que afeta 0 linhas (use <code>.select()</code> e confira o tamanho) e erro <code>42501</code>.', dica:'<code>const { data, error } = await supabase.from("notas").update({ p1 }).eq("matricula_id", id).select("matricula_id");</code> Se <code>!error &amp;&amp; data.length === 0</code>: "Você não pode lançar notas nesta turma."',
coment:'Sem o <code>.select()</code>, o update recusado pelo RLS pareceria sucesso.',
arq:[{n:'app/actions/notas.ts', c:`"use server";

import { criarClienteServidor } from "@/lib/supabase/server";

export async function lancarP1(matriculaId: number, p1: number): Promise<string> {
  const supabase = await criarClienteServidor();
  const { data, error } = await supabase
    .from("notas")
    .update({ p1 })
    .eq("matricula_id", matriculaId)
    .select("matricula_id");

  if (error?.code === "42501") return "Você não tem permissão.";
  if (error) return "Não foi possível salvar.";
  if (data.length === 0) return "Você não pode lançar notas nesta turma.";
  return "Nota salva.";
}
`},{n:'app/page.tsx', c:`import { testar } from "./actions/teste";

export default async function Pagina({ searchParams }: PageProps<"/">) {
  const { r1, r2 } = await searchParams;
  return (
    <main className="space-y-2 p-8">
      <form action={testar}><button className="rounded border px-3 py-1">Entrar como Jonas e lançar P1 = 9</button></form>
      {r1 && <p>Matrícula 1 (turma 1, do Jonas): {r1}</p>}
      {r2 && <p>Matrícula 2 (turma 2, da Carla Melo): {r2}</p>}
    </main>
  );
}
`},{n:'app/actions/teste.ts', c:`"use server";

import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { lancarP1 } from "./notas";

export async function testar() {
  const supabase = await criarClienteServidor();
  await supabase.auth.signInWithPassword({ email: "jonas@profjon.com.br", password: "portal123" });
  const r1 = await lancarP1(1, 9);
  const r2 = await lancarP1(2, 9);
  redirect("/?" + new URLSearchParams({ r1, r2 }));
}
`},{n:'lib/supabase/server.ts', c:SUPA_SERVER},{n:'types/database.ts', c:DB21},{n:'.env.local', c:ENV_SUPA},{n:'supabase/migrations/0001_academico.sql', c:MIG_ACADEMICO},{n:'supabase/migrations/0003_rls.sql', c:MIG18_RLS},{n:'supabase/migrations/0005_perfis.sql', c:MIG_PERFIS + MIG21_BASE},{n:'supabase/migrations/0006_rls_perfis.sql', c:MIG21_FUNCOES + MIG21_PROF},{n:'supabase/seed.sql', c:SEED + SEED_AUTH + SEED21},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]}
],
desafio:{titulo:'Avisos com permissões', rota:'/avisos', abrir:'supabase/migrations/0007_avisos.sql',
enun:`<p>A tabela <code>avisos</code> já existe (com <code>criado_por default auth.uid()</code>) e a página <code>/avisos</code> lista os avisos com a sessão de quem está logado. Em <code>0007_avisos.sql</code>, ligue o RLS e crie as políticas:</p>
<p><b>Ler</b>: a coordenação vê todos; o professor, os das turmas que leciona; o aluno, os das turmas em que está matriculado.</p>
<p><b>Publicar</b>: o professor nas turmas que leciona (ou a coordenação em qualquer uma), e <code>criado_por</code> precisa ser o próprio usuário: ninguém publica em nome de outro.</p>
<p><b>Apagar</b>: só o autor ou a coordenação.</p>`,
arquivos:Object.assign({}, D21_BASE, {'supabase/migrations/0007_avisos.sql':MIG21_AVISOS_BASE + `\n-- Desafio: RLS e políticas de avisos\n`}),
sol:Object.assign({}, D21_BASE, {'supabase/migrations/0007_avisos.sql':MIG21_AVISOS}),
req:[
{t:'RLS ligado em avisos', check: async t => { const r = await t.sql("select relrowsecurity from pg_class where relname = 'avisos' and relkind = 'r'"); return t.ok(r[0] && r[0].relrowsecurity, 'Ligue o RLS em avisos.'); }},
{t:'Cada um lê os avisos das suas turmas', check: async t => { const n = async e => (await t.sqlComo(e, 'select count(*)::int as n from avisos'))[0].n; const ana = await n('ana@profjon.com.br'), carla = await n('carla@profjon.com.br'), jonas = await n('jonas@profjon.com.br'), coord = await n('coordenacao@profjon.com.br'), anon = (await t.sqlComo(null, 'select count(*)::int as n from avisos').catch(() => [{ n: 0 }]))[0].n; return t.ok(ana === 2 && carla === 1 && jonas === 1 && coord === 3 && anon === 0, 'Ana 2, Carla Dias 1, Jonas 1, coordenação 3, visitante 0 (veio ' + JSON.stringify({ ana, carla, jonas, coord, anon }) + ').'); }},
{t:'Professor publica só nas suas turmas', check: async t => { const ok = await t.sqlComo('jonas@profjon.com.br', "insert into avisos (turma_id, titulo) values (1, 'Revisão na quarta') returning criado_por").then(r => r[0].criado_por, e => 'erro: ' + e.message); const fora = await t.sqlComo('jonas@profjon.com.br', "insert into avisos (turma_id, titulo) values (2, 'Aviso intruso') returning id").then(() => 'entrou', e => e.code); const aluno = await t.sqlComo('ana@profjon.com.br', "insert into avisos (turma_id, titulo) values (1, 'Aviso de aluno') returning id").then(() => 'entrou', e => e.code); return t.ok(ok === 'b0000000-0000-4000-8000-000000000001' && fora === '42501' && aluno === '42501', 'Jonas publica na turma 1 (criado_por = ele); na turma 2 e como aluna, 42501.'); }},
{t:'Ninguém publica em nome de outro', check: async t => { const r = await t.sqlComo('jonas@profjon.com.br', "insert into avisos (turma_id, titulo, criado_por) values (1, 'Falsificado', 'b0000000-0000-4000-8000-000000000002') returning id").then(() => 'entrou', e => e.code); return t.ok(r === '42501', 'Inserir com criado_por de outra pessoa deve dar 42501.'); }},
{t:'Apagar: autor ou coordenação', check: async t => { await t.sqlComo('jonas@profjon.com.br', "insert into avisos (turma_id, titulo) values (1, 'Aviso para apagar')").catch(() => {}); const alheio = await t.sqlComo('carla.melo@profjon.com.br', "delete from avisos where titulo = 'Aviso para apagar' returning id"); const autor = await t.sqlComo('jonas@profjon.com.br', "delete from avisos where titulo = 'Aviso para apagar' returning id"); const coord = await t.sqlComo('coordenacao@profjon.com.br', "delete from avisos where titulo = 'Lista 2 de exercícios publicada' returning id"); const jonasOutro = await t.sqlComo('jonas@profjon.com.br', "delete from avisos where titulo = 'Projeto: entrega da etapa 1' returning id"); return t.ok(alheio.length === 0 && autor.length === 1 && coord.length === 1 && jonasOutro.length === 0, 'Carla Melo não apaga o aviso do Jonas; o autor apaga o dele; a coordenação apaga qualquer um; Jonas não apaga o da Carla Melo.'); }},
{t:'A página mostra só o que pode', check: async t => { t.limparCookies(); await t.ir('/'); await t.ir('/entrar'); await t.esperar(() => t.$('#email'), 6000); await t.digitar('#email', 'carla@profjon.com.br'); await t.digitar('#senha', 'portal123'); await t.enviar(t.$('#email').closest('form')); await t.esperar(() => t.rota() === '/aluno' && /Olá,/.test(t.texto()), 6000); await t.ir('/avisos'); await t.esperar(() => t.$$('li.aviso').length > 0, 5000); const l = t.$$('li.aviso').map(x => x.textContent); return t.ok(l.length === 1 && /Projeto: entrega da etapa 1/.test(l[0]), 'Logada como Carla Dias, /avisos mostra só o aviso da turma 2.'); }}
]},
projeto:{versao:'V7.0',
intro:`<p>Fecha a <b>V7.0</b> e a <b>AV5</b>: cada perfil vê e altera só o que pode, garantido pelo banco. As páginas trocam a chave secreta pela sessão do usuário.</p>`,
lab:{rota:'/', arquivos:[{n:'supabase/migrations/0001_academico.sql', c:MIG_ACADEMICO},{n:'supabase/migrations/0002_views.sql', c:VIEWS_ACADEMICO},{n:'supabase/migrations/0003_rls.sql', c:MIG18_RLS},{n:'supabase/migrations/0005_perfis.sql', c:MIG_PERFIS},{n:'supabase/seed.sql', c:SEED + SEED_AUTH + SEED21},{n:'src/types/database.ts', c:DB21},{n:'src/utils/notas.ts', c:UTIL_NOTAS},{n:'src/lib/supabase/server.ts', c:SUPA_SERVER},{n:'src/lib/supabase/proxy.ts', c:SUPA_PROXY},{n:'src/proxy.ts', c:PROXY20},{n:'src/lib/perfil.ts', c:LIB_PERFIL(true)},{n:'src/app/actions/auth.ts', c:ACOES_AUTH},{n:'src/components/FormAuth.tsx', c:FORM_AUTH},{n:'src/app/page.tsx', c:INICIO20},{n:'src/app/entrar/page.tsx', c:PAG_ENTRAR},{n:'src/app/(private)/aluno/page.tsx', c:AREA_PAGE('aluno', 'Área do aluno')},{n:'.env.local', c:ENV_SUPA}]},
passos:[
{t:'Professor responsável', cmd:`npx supabase migration new professor_responsavel`, arq:[{n:'supabase/migrations/<data>_professor_responsavel.sql', c:MIG21_BASE},{n:'supabase/seed.sql (acrescente no fim)', c:SEED21}]},
{t:'Políticas por perfil', cmd:`npx supabase migration new rls_perfis`, arq:[{n:'supabase/migrations/<data>_rls_perfis.sql', c:MIG21}], depois:'<p>Rode <code>npx supabase db reset</code> e <code>npm run tipos</code>. No Studio, abra <b>Advisors → Security</b>: nenhum aviso de "RLS disabled" ou "Security Definer View".</p>'},
{t:'Boletim com a sessão', arq:[{n:'src/app/(private)/aluno/boletim/page.tsx', c:BOLETIM21}]},
{t:'Notas do professor com a sessão', arq:[{n:'src/app/(private)/professor/notas/page.tsx', c:NOTAS_PROF21}], depois:'<p>As actions de notas da aula 15 e de matrículas da aula 19 trocam <code>criarClienteAdmin()</code> por <code>await criarClienteServidor()</code>. Confira o resultado do <code>update</code> com <code>.select()</code> (exercício de código).</p>'},
{t:'Onde a chave secreta ainda aparece?', d:'<p>Ela só deve sobrar na promoção de professores (aula 20), depois de <code>exigirPerfil("coordenador")</code>.</p>', cmd:`grep -rn "criarClienteAdmin" src`},
{t:'Rubrica da AV5 (20%)', d:`<p>Avalia as aulas 17 a 21. Nota de 0 a 10, convertida no peso da AV5. Em cada critério: <b>completo</b> vale a pontuação inteira, <b>parcial</b> metade, <b>ausente</b> zero. A correção usa o repositório na tag <code>av5</code> e o projeto rodando.</p>
<table class="cmp"><tr><th>Critério</th><th>Pts</th><th>Completo</th><th>Parcial</th></tr>
<tr><td><b>1. Banco de dados</b></td><td>2,0</td><td>Migrations versionadas com chaves e restrições, views, seed e <code>npx supabase db reset</code> sem erros</td><td>Tabelas criadas pelo painel, sem migration</td></tr>
<tr><td><b>2. Supabase no app</b></td><td>2,0</td><td>Clientes tipados com os tipos gerados; matrícula por <code>rpc</code>; busca, paginação e contagem; erros 23505/23514 traduzidos</td><td>CRUD funcionando com erros crus do banco</td></tr>
<tr><td><b>3. Autenticação</b></td><td>2,0</td><td>Cadastro, login e logout com Server Actions; sessão renovada no proxy; recuperação de senha; mensagens genéricas</td><td>Login sem recuperação de senha ou com mensagens que revelam se o e-mail existe</td></tr>
<tr><td><b>4. Autorização</b></td><td>3,0</td><td>Papel vindo do banco com <code>exigirPerfil</code>; políticas de RLS por perfil (aluno, professor, coordenação); <code>security_invoker</code> no boletim; funções <code>security definer</code> com <code>search_path</code></td><td>RLS ligado só com políticas genéricas ("logado vê tudo")</td></tr>
<tr><td><b>5. Qualidade</b></td><td>1,0</td><td>Chave secreta só na promoção de professores; lint e build sem erros; tags <code>v7.0</code> e <code>av5</code></td><td>Chave secreta em mais lugares do que o necessário</td></tr>
<tr><td><b>Total</b></td><td><b>10</b></td><td colspan="2"></td></tr></table>
<div class="free"><b>Zeram o critério 4:</b> uma tabela com dados de alunos sem RLS, ou a chave secreta no navegador ou no Git. A correção entra com cada um dos usuários de teste e tenta ler o que não deveria.</div>`},
{t:'Feche a V7.0 e entregue a AV5', cmd:`npm run lint
npm run build
git add .
git commit -m "Aula 21: RLS por perfil e sessão do usuário nas páginas"
git tag v7.0
git tag av5
git push --follow-tags`}
],
checklist:['Coluna <code>turmas.professor_id</code> e seed dos professores','Funções <code>papel_atual</code>, <code>meu_aluno_id</code> e <code>leciona</code> com <code>security definer</code>','Políticas de aluno, professor e coordenação em alunos, matrículas e notas','View <code>boletim</code> com <code>security_invoker = true</code>','Boletim e notas do professor com o cliente da sessão','Chave secreta só na promoção de professores; tags <code>v7.0</code> e <code>av5</code>'],
commit:`git add .
git commit -m "Aula 21: autorização por perfil"
git push`}
});
