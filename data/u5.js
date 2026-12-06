/* Oficina Next · React — profjon · Unidade 5: Persistência, autenticação e segurança */
window.MODS = window.MODS || [];
(function(){
/* Arquivos que se repetem na Unidade 5 */
const CSS = `@import "tailwindcss";

/* No Tailwind 4 a borda padrão usa a cor do texto. Aqui ela fica cinza-clara. */
@layer base {
  *, ::after, ::before, ::backdrop {
    border-color: var(--color-slate-200, currentColor);
  }
}
`;
const LAYOUT = `import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Portal Acadêmico",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-100 text-slate-900">{children}</body>
    </html>
  );
}
`;
const UTIL_NOTAS = `export type Situacao = "aprovado" | "recuperacao" | "reprovado";

export const ROTULO_SITUACAO: Record<Situacao, string> = {
  aprovado: "Aprovado",
  recuperacao: "Recuperação",
  reprovado: "Reprovado",
};

export function formatarNota(valor: number): string {
  return valor.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function percentualFrequencia(presencas: number, aulas: number): number {
  return aulas === 0 ? 100 : Math.round((presencas / aulas) * 100);
}

// Reprova quem tem menos de 75% de presença, qualquer que seja a média.
export function situacaoFinal(media: number, frequencia: number): Situacao {
  if (frequencia < 75) return "reprovado";
  if (media >= 7) return "aprovado";
  if (media >= 4) return "recuperacao";
  return "reprovado";
}
`;

/* Migration da aula 17: o banco acadêmico */
const MIG_ACADEMICO = `-- Banco acadêmico do Portal (aula 17)
create table cursos (
  id bigint generated always as identity primary key,
  nome text not null unique,
  turno text not null check (turno in ('Manhã', 'Tarde', 'Noite'))
);

create table disciplinas (
  id bigint generated always as identity primary key,
  curso_id bigint not null references cursos (id) on delete restrict,
  nome text not null,
  carga_horaria int not null check (carga_horaria > 0)
);

create table alunos (
  id bigint generated always as identity primary key,
  nome text not null,
  matricula text not null unique check (matricula ~ '^[0-9]{7}$'),
  email text not null unique
);

create table turmas (
  id bigint generated always as identity primary key,
  disciplina_id bigint not null references disciplinas (id),
  professor text not null,
  semestre text not null,
  vagas int not null check (vagas > 0)
);

create table matriculas (
  id bigint generated always as identity primary key,
  aluno_id bigint not null references alunos (id) on delete cascade,
  turma_id bigint not null references turmas (id) on delete cascade,
  criada_em timestamptz not null default now(),
  unique (aluno_id, turma_id)
);

create table notas (
  matricula_id bigint primary key references matriculas (id) on delete cascade,
  p1 numeric(3, 1) check (p1 between 0 and 10),
  p2 numeric(3, 1) check (p2 between 0 and 10),
  faltas int not null default 0 check (faltas >= 0)
);
`;
const VIEWS_ACADEMICO = `-- Consultas que o Portal usa o tempo todo viram views
create view boletim as
select
  a.id as aluno_id,
  a.nome as aluno,
  t.id as turma_id,
  d.nome as disciplina,
  n.p1,
  n.p2,
  round((n.p1 + n.p2) / 2, 1) as media,
  n.faltas
from notas n
join matriculas m on m.id = n.matricula_id
join alunos a on a.id = m.aluno_id
join turmas t on t.id = m.turma_id
join disciplinas d on d.id = t.disciplina_id;

create view ocupacao_turmas as
select
  t.id as turma_id,
  d.nome as disciplina,
  t.vagas,
  count(m.id)::int as matriculados,
  t.vagas - count(m.id)::int as livres
from turmas t
join disciplinas d on d.id = t.disciplina_id
left join matriculas m on m.turma_id = t.id
group by t.id, d.nome, t.vagas;
`;
const SEED = `-- Dados de exemplo (rodam depois das migrations)
insert into cursos (nome, turno) values
  ('Análise e Desenvolvimento de Sistemas', 'Noite'),
  ('Ciência da Computação', 'Manhã');

insert into disciplinas (curso_id, nome, carga_horaria) values
  (1, 'Algoritmos', 80), (1, 'Banco de Dados', 60), (1, 'Desenvolvimento Web', 80),
  (1, 'Estatística', 60), (2, 'Estruturas de Dados', 80), (2, 'Engenharia de Software', 60);

insert into turmas (disciplina_id, professor, semestre, vagas) values
  (1, 'Prof. Jonas Lima', '2026.1', 40),
  (2, 'Prof.ª Carla Melo', '2026.1', 35),
  (3, 'Prof. Rui Alves', '2026.1', 30),
  (4, 'Prof.ª Lia Souza', '2026.1', 3);

insert into alunos (nome, matricula, email) values
  ('Ana Beatriz', '2026001', 'ana@profjon.com.br'),
  ('Bruno Costa', '2026002', 'bruno@profjon.com.br'),
  ('Carla Dias', '2026003', 'carla@profjon.com.br'),
  ('Diego Ramos', '2026004', 'diego@profjon.com.br'),
  ('Elisa Martins', '2026005', 'elisa@profjon.com.br'),
  ('Fábio Nunes', '2026006', 'fabio@profjon.com.br'),
  ('Gabriela Lins', '2026007', 'gabi@profjon.com.br'),
  ('Heitor Araújo', '2026008', 'heitor@profjon.com.br');

insert into matriculas (aluno_id, turma_id) values
  (1, 1), (1, 2), (1, 3), (2, 1), (3, 2), (4, 2), (5, 2), (6, 3), (7, 3), (8, 1);

insert into notas (matricula_id, p1, p2, faltas) values
  (1, 8.5, 7, 2), (2, 6, 5.5, 6), (3, 9, 9.5, 0), (4, 5, 6.5, 4), (5, 7.5, 8, 1),
  (6, 6.5, 7, 3), (7, 9, 8.5, 0), (8, 7, 6, 2), (9, 8, 9, 1), (10, 4, 5, 9);
`;
const ENV_SUPA = `# Supabase local (npx supabase start mostra estes valores)
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_portal-local
`;
const ENV_SUPA_ADMIN = ENV_SUPA + `# Chave secreta: só no servidor, ignora RLS
SUPABASE_SECRET_KEY=sb_secret_portal-local
`;
const SUPA_SERVER = `import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";

// Cliente para Server Components, Server Actions e Route Handlers.
// A sessão do usuário vem dos cookies da requisição.
export async function criarClienteServidor() {
  const loja = await cookies();
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => loja.getAll(),
        setAll: (lista) => {
          try {
            lista.forEach(({ name, value, options }) => loja.set(name, value, options));
          } catch {
            // Em Server Components os cookies são somente leitura: o proxy.ts renova a sessão.
          }
        },
      },
    },
  );
}
`;
const SUPA_CLIENT = `import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database";

// Cliente para Client Components ("use client"). Só usa a chave publicável.
export function criarClienteNavegador() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
`;
const SUPA_ADMIN = `import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

// Cliente com a chave secreta: ignora RLS. Só para tarefas administrativas no servidor.
export function criarClienteAdmin() {
  return createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false },
  });
}
`;

/* ---------- gerador do types/database.ts (formato do "supabase gen types") ---------- */
const COLS = {
  cursos: [['id', 'number', 0, 2], ['nome', 'string'], ['turno', 'string']],
  disciplinas: [['id', 'number', 0, 2], ['curso_id', 'number'], ['nome', 'string'], ['carga_horaria', 'number']],
  alunos: [['id', 'number', 0, 2], ['nome', 'string'], ['matricula', 'string'], ['email', 'string']],
  turmas: [['id', 'number', 0, 2], ['disciplina_id', 'number'], ['professor', 'string'], ['semestre', 'string'], ['vagas', 'number']],
  matriculas: [['id', 'number', 0, 2], ['aluno_id', 'number'], ['turma_id', 'number'], ['criada_em', 'string', 0, 1]],
  notas: [['matricula_id', 'number'], ['p1', 'number', 1], ['p2', 'number', 1], ['faltas', 'number', 0, 1]],
};
const FKS = {
  disciplinas: [['curso_id', 'cursos']],
  turmas: [['disciplina_id', 'disciplinas']],
  matriculas: [['aluno_id', 'alunos'], ['turma_id', 'turmas']],
  notas: [['matricula_id', 'matriculas', true]],
};
const VIEWS = {
  boletim: [['aluno_id', 'number'], ['aluno', 'string'], ['turma_id', 'number'], ['disciplina', 'string'], ['p1', 'number'], ['p2', 'number'], ['media', 'number'], ['faltas', 'number']],
  ocupacao_turmas: [['turma_id', 'number'], ['disciplina', 'string'], ['vagas', 'number'], ['matriculados', 'number'], ['livres', 'number']],
};
function tiposDb(opc) {
  opc = opc || {};
  const cols = Object.assign({}, COLS, opc.cols || {});
  const fks = Object.assign({}, FKS, opc.fks || {});
  const views = opc.semViews ? {} : Object.assign({}, VIEWS, opc.views || {});
  const funcoes = opc.funcoes || {};
  const ind = (n) => ' '.repeat(n);
  const linha = (c, modo) => {
    const [nome, tipo, nulo, padrao] = c;
    const t = tipo + (nulo ? ' | null' : '');
    if (modo === 'Row') return `${nome}: ${t}`;
    if (padrao === 2) return `${nome}?: never`;
    if (modo === 'Insert') return `${nome}${nulo || padrao ? '?' : ''}: ${t}`;
    return `${nome}?: ${t}`;
  };
  const rel = (tab) => (fks[tab] || []).map(([col, ref, um]) => `${ind(10)}{\n${ind(12)}foreignKeyName: "${tab}_${col}_fkey"\n${ind(12)}columns: ["${col}"]\n${ind(12)}isOneToOne: ${um ? 'true' : 'false'}\n${ind(12)}referencedRelation: "${ref}"\n${ind(12)}referencedColumns: ["id"]\n${ind(10)}},`).join('\n');
  const tabela = (tab) => {
    const cs = cols[tab];
    const bloco = (modo) => `${ind(8)}${modo}: {\n${cs.map(c => ind(10) + linha(c, modo)).join('\n')}\n${ind(8)}}`;
    const r = rel(tab);
    return `${ind(6)}${tab}: {\n${bloco('Row')}\n${bloco('Insert')}\n${bloco('Update')}\n${ind(8)}Relationships: [${r ? '\n' + r + '\n' + ind(8) : ''}]\n${ind(6)}}`;
  };
  const visao = (v) => `${ind(6)}${v}: {\n${ind(8)}Row: {\n${views[v].map(c => `${ind(10)}${c[0]}: ${c[1]} | null`).join('\n')}\n${ind(8)}}\n${ind(8)}Relationships: []\n${ind(6)}}`;
  const funcao = (f) => `${ind(6)}${f}: {\n${ind(8)}Args: { ${funcoes[f].args.map(([n, t]) => `${n}: ${t}`).join('; ')} }\n${ind(8)}Returns: ${funcoes[f].ret}\n${ind(6)}}`;
  const vazio = (o, f) => Object.keys(o).length ? '{\n' + Object.keys(o).map(f).join('\n') + '\n    }' : '{\n      [_ in never]: never\n    }';
  return `// Gerado com: npx supabase gen types typescript --local > types/database.ts
// Não edite à mão: rode o comando de novo depois de cada migration.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "13.0.5";
  };
  public: {
    Tables: {
${Object.keys(cols).map(tabela).join('\n')}
    };
    Views: ${vazio(views, visao)};
    Functions: ${vazio(funcoes, funcao)};
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type Publico = Database["public"];
export type Tables<T extends keyof Publico["Tables"]> = Publico["Tables"][T]["Row"];
export type TablesInsert<T extends keyof Publico["Tables"]> = Publico["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof Publico["Tables"]> = Publico["Tables"][T]["Update"];
export type Views<T extends keyof Publico["Views"]> = Publico["Views"][T]["Row"];
`;
}
const PAGINA_SEM_TELA = `export default function Inicio() {
  return (
    <main className="mx-auto max-w-xl space-y-2 p-8">
      <h1 className="text-2xl font-bold">Banco acadêmico</h1>
      <p className="text-slate-600">Esta aula ainda não tem telas. Escreva o SQL em <code>supabase/migrations/</code> e veja as tabelas e os dados na aba <b>Banco</b>, logo abaixo do editor.</p>
    </main>
  );
}
`;

const MIG18_RLS = `-- Toda tabela em public é exposta pela API do Supabase.
-- Com RLS ligado e nenhuma política, ninguém lê nada pela chave publicável.
alter table cursos enable row level security;
alter table disciplinas enable row level security;
alter table turmas enable row level security;

-- Catálogo e turmas são públicos: qualquer visitante pode ler.
create policy "cursos visíveis para todos" on cursos
  for select to anon, authenticated using (true);
create policy "disciplinas visíveis para todos" on disciplinas
  for select to anon, authenticated using (true);
create policy "turmas visíveis para todos" on turmas
  for select to anon, authenticated using (true);

-- Dados pessoais: fechados até a aula 21 criar políticas por perfil.
alter table alunos enable row level security;
alter table matriculas enable row level security;
alter table notas enable row level security;
`;
/* Aula 17 — PostgreSQL e modelagem de dados */
const MIG17_INI = `-- Banco acadêmico do Portal
-- cursos e disciplinas já estão prontas. Complete o resto seguindo as tarefas da oficina.

create table cursos (
  id bigint generated always as identity primary key,
  nome text not null unique,
  turno text not null check (turno in ('Manhã', 'Tarde', 'Noite'))
);

create table disciplinas (
  id bigint generated always as identity primary key,
  curso_id bigint not null references cursos (id) on delete restrict,
  nome text not null,
  carga_horaria int not null check (carga_horaria > 0)
);

-- Tarefa 1: matrícula obrigatória, única e com 7 dígitos; e-mail obrigatório e único
create table alunos (
  id bigint generated always as identity primary key,
  nome text not null,
  matricula text,
  email text
);

-- Tarefa 2: turmas (cada turma pertence a uma disciplina)

-- Tarefa 3: matriculas (um aluno numa turma, sem repetir)

-- Tarefa 4: notas (uma linha por matrícula)
`;
const MIG17_VIEWS_INI = `-- Tarefas 6 e 7: views com as consultas que o Portal usa o tempo todo
`;
const OF17_BASE = {'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'app/page.tsx':PAGINA_SEM_TELA, 'supabase/seed.sql':SEED};
const LAB17 = (extra) => [{n:'app/page.tsx', c:PAGINA_SEM_TELA}, {n:'supabase/migrations/0001_academico.sql', c:MIG_ACADEMICO}].concat(extra || []).concat([{n:'supabase/seed.sql', c:SEED}, {n:'app/layout.tsx', c:LAYOUT}, {n:'app/globals.css', c:CSS}]);

const SEED_FREQ = `
-- Aulas e presenças (desafio)
insert into aulas (turma_id, data, conteudo) values
  (1, '2026-03-02', 'Variáveis'), (1, '2026-03-09', 'Condicionais'),
  (1, '2026-03-16', 'Laços'), (1, '2026-03-23', 'Funções'),
  (2, '2026-03-03', 'Modelo relacional'), (2, '2026-03-10', 'SQL básico');

-- Matrículas da turma 1: 1 (Ana), 4 (Bruno), 10 (Heitor). Da turma 2: 2 (Ana), 5 (Carla)...
insert into presencas (aula_id, matricula_id, presente) values
  (1, 1, true), (2, 1, true), (3, 1, false), (4, 1, true),
  (1, 4, true), (2, 4, true), (3, 4, true), (4, 4, true),
  (1, 10, false), (2, 10, false), (3, 10, true), (4, 10, false),
  (5, 2, true), (6, 2, false);
`;
const MIG_FREQ = `-- Frequência: cada aula de uma turma e a presença de cada matrícula
create table aulas (
  id bigint generated always as identity primary key,
  turma_id bigint not null references turmas (id) on delete cascade,
  data date not null,
  conteudo text,
  unique (turma_id, data)
);

create table presencas (
  aula_id bigint not null references aulas (id) on delete cascade,
  matricula_id bigint not null references matriculas (id) on delete cascade,
  presente boolean not null default true,
  primary key (aula_id, matricula_id)
);

-- Percentual de presença por matrícula. Aula sem registro conta como falta.
create view frequencia as
select
  m.id as matricula_id,
  a.nome as aluno,
  d.nome as disciplina,
  (select count(*) from aulas au where au.turma_id = m.turma_id)::int as aulas,
  (select count(*) from presencas p join aulas au on au.id = p.aula_id
     where p.matricula_id = m.id and p.presente)::int as presencas,
  round(
    100.0 * (select count(*) from presencas p where p.matricula_id = m.id and p.presente)
    / nullif((select count(*) from aulas au where au.turma_id = m.turma_id), 0),
    1
  ) as percentual
from matriculas m
join alunos a on a.id = m.aluno_id
join turmas t on t.id = m.turma_id
join disciplinas d on d.id = t.disciplina_id;
`;

MODS.push({
id:'postgresql', n:17, u:5, curto:'PostgreSQL',
titulo:'PostgreSQL e modelagem de dados',
sub:'SQL, tabelas, chaves, relacionamentos, constraints, joins e migrations',
slides:[
{t:'Como estruturar dados relacionais?', h:`
<div class="problema"><b>O problema</b>O <code>db.json</code> aceita tudo: nota 15, matrícula repetida, turma de uma disciplina que não existe, aluno apagado deixando notas órfãs. Quem garante as regras é cada tela, e basta uma esquecer. E dois professores salvando ao mesmo tempo podem apagar o trabalho um do outro.</div>
<p class="lead">Um banco <b>relacional</b> como o PostgreSQL guarda os dados em tabelas com tipos e <b>regras que o próprio banco garante</b>: chaves, relacionamentos e restrições. Nenhuma tela, API ou pessoa com acesso direto consegue gravar um dado inválido.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>modelar o domínio acadêmico em tabelas e relacionamentos;</li>
<li>criar tabelas com tipos, chaves primárias e estrangeiras;</li>
<li>proteger os dados com <code>not null</code>, <code>unique</code>, <code>check</code> e <code>default</code>;</li>
<li>consultar com <code>select</code>, <code>join</code> e agregações, guardar consultas em views e versionar tudo em migrations.</li></ul></div>`},
{t:'O modelo do Portal', h:`
<div class="fluxo"><div><b>cursos</b>ADS, CC</div><span>1 → N</span><div><b>disciplinas</b>Algoritmos, BD…</div><span>1 → N</span><div><b>turmas</b>Algoritmos 2026.1</div><span>1 → N</span><div><b>matriculas</b>aluno + turma</div><span>N → 1</span><div><b>alunos</b>Ana, Bruno…</div></div>
<table class="cmp"><tr><th>Relação</th><th>Como fica no banco</th></tr>
<tr><td>Um curso tem muitas disciplinas (1:N)</td><td><code>disciplinas.curso_id</code> aponta para <code>cursos.id</code></td></tr>
<tr><td>Alunos e turmas (N:N)</td><td>Uma tabela no meio: <code>matriculas (aluno_id, turma_id)</code></td></tr>
<tr><td>Cada matrícula tem um registro de notas (1:1)</td><td><code>notas.matricula_id</code> é ao mesmo tempo chave primária e estrangeira</td></tr></table>
<div class="free">Convenções do Portal: tabelas no plural e em <code>snake_case</code>; chave estrangeira com o nome no singular + <code>_id</code>. É o que o Supabase espera para montar as relações sozinho (aula 18).</div>`},
{t:'create table e tipos', rota:'/', h:`
<table class="cmp"><tr><th>Tipo</th><th>Para quê</th></tr>
<tr><td><code>bigint generated always as identity</code></td><td>Id numérico que o banco gera: 1, 2, 3…</td></tr>
<tr><td><code>uuid</code></td><td>Id aleatório (usado pelos usuários do Supabase Auth)</td></tr>
<tr><td><code>text</code></td><td>Texto de qualquer tamanho</td></tr>
<tr><td><code>int</code>, <code>numeric(3,1)</code></td><td>Inteiro; decimal exato com 3 dígitos, 1 depois da vírgula (nota 10,0)</td></tr>
<tr><td><code>boolean</code>, <code>date</code>, <code>timestamptz</code></td><td>Verdadeiro/falso; data; data e hora com fuso</td></tr>
<tr><td><code>jsonb</code></td><td>JSON indexável, para dados sem formato fixo</td></tr></table>
<p>O exemplo cria o banco inteiro. Abra a aba <b>Banco</b> embaixo do editor: clique numa tabela para ver as linhas e escreva consultas na caixa de SQL.</p>`,
arq:LAB17()},
{t:'Chaves', h:`
<pre class="t">create table turmas (
  id bigint generated always as identity primary key,           -- chave primária
  disciplina_id bigint not null references disciplinas (id),    -- chave estrangeira
  ...
);

create table matriculas (
  ...
  aluno_id bigint not null references alunos (id) on delete cascade,
  turma_id bigint not null references turmas (id) on delete cascade
);</pre>
<table class="cmp"><tr><th><code>on delete</code></th><th>Ao apagar o registro apontado…</th></tr>
<tr><td><code>restrict</code> (padrão)</td><td>O banco recusa enquanto houver quem aponte para ele (curso com disciplinas)</td></tr>
<tr><td><code>cascade</code></td><td>Apaga junto (aluno removido leva as matrículas)</td></tr>
<tr><td><code>set null</code></td><td>Deixa a coluna vazia (precisa aceitar <code>null</code>)</td></tr></table>`},
{t:'Restrições: o banco diz não', rota:'/', h:`
<table class="cmp"><tr><th>Restrição</th><th>Exemplo</th><th>Erro (código)</th></tr>
<tr><td><code>not null</code></td><td>Aluno sem nome</td><td><code>23502</code></td></tr>
<tr><td><code>unique</code></td><td>Duas matrículas 2026001; o mesmo aluno duas vezes na turma</td><td><code>23505</code></td></tr>
<tr><td><code>references</code></td><td>Turma de uma disciplina que não existe</td><td><code>23503</code></td></tr>
<tr><td><code>check</code></td><td>Nota 15; vagas 0; matrícula com letras</td><td><code>23514</code></td></tr>
<tr><td><code>default</code></td><td><code>faltas int not null default 0</code></td><td>(preenche sozinho)</td></tr></table>
<div class="free">Na aba Banco, tente <code>insert into notas (matricula_id, p1) values (1, 15);</code> e <code>insert into alunos (nome, matricula, email) values ('X', '2026001', 'x@x.com');</code>. Esses códigos voltam na aula 19 para virar mensagens na tela.</div>`,
arq:LAB17()},
{t:'Consultando', h:`
<pre class="t">select nome, matricula from alunos where nome ilike 'a%' order by nome limit 10;

select turma_id, count(*) as alunos
from matriculas
group by turma_id
having count(*) &gt;= 3;

select round(avg((p1 + p2) / 2), 2) as media_geral from notas;</pre>
<table class="cmp"><tr><th>Cláusula</th><th>Faz o quê</th></tr>
<tr><td><code>where</code></td><td>Filtra linhas (<code>=</code>, <code>&lt;&gt;</code>, <code>in</code>, <code>between</code>, <code>ilike</code>, <code>is null</code>)</td></tr>
<tr><td><code>order by</code> / <code>limit</code> / <code>offset</code></td><td>Ordena e pagina</td></tr>
<tr><td><code>count</code>, <code>avg</code>, <code>sum</code>, <code>min</code>, <code>max</code></td><td>Agregam muitas linhas em um valor</td></tr>
<tr><td><code>group by</code> / <code>having</code></td><td>Agregam por grupo / filtram os grupos</td></tr></table>`},
{t:'JOIN: juntando tabelas', rota:'/', h:`
<pre class="t">select a.nome as aluno, d.nome as disciplina, n.p1, n.p2
from notas n
join matriculas m on m.id = n.matricula_id
join alunos a     on a.id = m.aluno_id
join turmas t     on t.id = m.turma_id
join disciplinas d on d.id = t.disciplina_id
where a.nome = 'Ana Beatriz';</pre>
<table class="cmp"><tr><th></th><th>Resultado</th></tr>
<tr><td><code>join</code> (inner)</td><td>Só as linhas que têm par dos dois lados</td></tr>
<tr><td><code>left join</code></td><td>Todas as linhas da esquerda; do lado direito, <code>null</code> quando não há par. Use para "turmas e quantos alunos têm", incluindo as vazias</td></tr></table>
<div class="free">Rode as duas versões na aba Banco: com <code>join</code>, a turma de Estatística (sem alunos) some da contagem; com <code>left join</code>, aparece com 0.</div>`,
arq:LAB17()},
{t:'Views', rota:'/', h:`
<p class="lead">Uma <b>view</b> é uma consulta com nome. Ela não guarda dados: cada <code>select</code> nela roda a consulta de novo, sempre atualizada.</p>
<pre class="t">create view boletim as
select a.nome as aluno, d.nome as disciplina, round((n.p1 + n.p2) / 2, 1) as media, ...
from notas n join matriculas m ... ;

select * from boletim where aluno = 'Ana Beatriz';</pre>
<div class="free">No Supabase, views aparecem na API como se fossem tabelas: <code>supabase.from("boletim").select()</code> (aula 18).</div>`,
arq:LAB17([{n:'supabase/migrations/0002_views.sql', c:VIEWS_ACADEMICO}])},
{t:'Migrations e seed', h:`
<p class="lead">Uma <b>migration</b> é um arquivo SQL que leva o banco de uma versão para a próxima. Elas rodam em ordem, pelo nome, e vão para o Git: qualquer pessoa recria o mesmo banco.</p>
<pre class="t">supabase/
  migrations/
    20260310120000_academico.sql     ← npx supabase migration new academico
    20260317090000_views.sql
  seed.sql                           ← dados de exemplo, só no desenvolvimento

npx supabase db reset    # apaga o banco local, aplica as migrations e o seed</pre>
<div class="cards">
<div class="card"><b>Nunca edite uma migration já aplicada</b>em produção. Para mudar, crie outra (<code>alter table ...</code>).</div>
<div class="card"><b>No playground</b>As migrations e o seed rodam de novo a cada mudança nesses arquivos. O banco é um PostgreSQL de verdade, rodando no seu navegador.</div>
</div>`}
],
resumo:['Tabelas no plural, com tipos; ids <code>bigint generated always as identity</code>.','<code>primary key</code> identifica a linha; <code>references</code> liga tabelas e <code>on delete</code> decide o que acontece ao apagar.','<code>not null</code>, <code>unique</code>, <code>check</code> e <code>default</code>: o banco recusa dados inválidos, venham de onde vierem.','N:N vira uma tabela no meio (<code>matriculas</code>); 1:1 pode usar a mesma coluna como chave primária e estrangeira.','<code>join</code> só traz pares; <code>left join</code> mantém as linhas sem par; <code>group by</code> agrega.','Views guardam consultas; migrations versionam o banco; <code>seed.sql</code> traz dados de exemplo.'],
oficinaIntro:`<p>Complete o banco acadêmico em <code>supabase/migrations/0001_academico.sql</code>. O <code>seed.sql</code> já está pronto e só vai funcionar quando todas as tabelas existirem com os nomes certos. Acompanhe na aba <b>Banco</b>: lá você vê as tabelas, os dados e pode testar qualquer SQL.</p>`,
oficina:{rota:'/', abrir:'supabase/migrations/0001_academico.sql', arquivos:Object.assign({}, OF17_BASE, {'supabase/migrations/0001_academico.sql':MIG17_INI, 'supabase/migrations/0002_views.sql':MIG17_VIEWS_INI}),
sol:Object.assign({}, OF17_BASE, {'supabase/migrations/0001_academico.sql':MIG_ACADEMICO, 'supabase/migrations/0002_views.sql':VIEWS_ACADEMICO})},
pratica:[
{t:'Proteja os alunos', d:'Em <code>alunos</code>, deixe <code>matricula</code> como <code>text not null unique check (matricula ~ \'^[0-9]{7}$\')</code> e <code>email</code> como <code>text not null unique</code>.', obs:'<code>~</code> compara com uma expressão regular: exatamente 7 dígitos.',
check: async t => { const e1 = await t.sqlErro("insert into alunos (nome, matricula, email) values ('T1', '9990001', 't1@teste.com'); insert into alunos (nome, matricula, email) values ('T2', '9990001', 't2@teste.com')"); const e2 = await t.sqlErro("insert into alunos (nome, matricula, email) values ('T3', '12A', 't3@teste.com')"); const e3 = await t.sqlErro("insert into alunos (nome, matricula, email) values ('T4', '9990004', null)"); const e4 = await t.sqlErro("insert into alunos (nome, matricula, email) values ('T5', '9990005', 'ana@profjon.com.br'); insert into alunos (nome, matricula, email) values ('T6', '9990006', 'ana@profjon.com.br')"); await t.sql("delete from turmas where professor like 'Prof T%'; delete from alunos where matricula like '999%'; delete from disciplinas where nome like 'Disc T%'; delete from cursos where nome like 'Curso T%'").catch(() => {}); const n = []; if (!e1 || e1.code !== '23505') n.push('matrícula repetida precisa ser recusada (unique)'); if (!e2 || e2.code !== '23514') n.push('matrícula "12A" precisa ser recusada (check com 7 dígitos)'); if (!e3 || e3.code !== '23502') n.push('e-mail vazio precisa ser recusado (not null)'); if (!e4 || e4.code !== '23505') n.push('e-mail repetido precisa ser recusado (unique)'); return t.ok(!n.length, n.join('; ')); }},
{t:'Crie as turmas', d:'Crie <code>turmas</code> com <code>id</code> (identity), <code>disciplina_id bigint not null references disciplinas (id)</code>, <code>professor text not null</code>, <code>semestre text not null</code> e <code>vagas int not null check (vagas &gt; 0)</code>.', obs:'Ordem importa: <code>turmas</code> vem depois de <code>disciplinas</code>, porque aponta para ela.',
check: async t => { const ok = await t.sqlErro("insert into cursos (nome, turno) values ('Curso T2', 'Noite'); insert into disciplinas (curso_id, nome, carga_horaria) select id, 'Disc T2', 60 from cursos where nome = 'Curso T2'; insert into turmas (disciplina_id, professor, semestre, vagas) select id, 'Prof T', '2026.1', 10 from disciplinas where nome = 'Disc T2'"); if (ok) return t.ok(false, 'Não consegui criar uma turma válida: ' + ok.msg); const fk = await t.sqlErro("insert into turmas (disciplina_id, professor, semestre, vagas) values (99999, 'Prof', '2026.1', 10)"); const zero = await t.sqlErro("insert into turmas (disciplina_id, professor, semestre, vagas) select id, 'Prof', '2026.1', 0 from disciplinas where nome = 'Disc T2'"); await t.sql("delete from turmas where professor like 'Prof T%'; delete from alunos where matricula like '999%'; delete from disciplinas where nome like 'Disc T%'; delete from cursos where nome like 'Curso T%'").catch(() => {}); return t.ok(fk && fk.code === '23503' && zero && zero.code === '23514', 'Disciplina inexistente deve dar erro de chave estrangeira (23503) e vagas 0 deve ser recusado (23514).'); }},
{t:'Crie as matrículas', d:'Crie <code>matriculas</code> com <code>id</code>, <code>aluno_id</code> e <code>turma_id</code> (<code>not null</code>, <code>references</code> e <code>on delete cascade</code>), <code>criada_em timestamptz not null default now()</code> e <code>unique (aluno_id, turma_id)</code>.', obs:'Esta tabela resolve o N:N entre alunos e turmas.',
check: async t => { const prep = await t.sqlErro("insert into cursos (nome, turno) values ('Curso T3', 'Noite'); insert into disciplinas (curso_id, nome, carga_horaria) select id, 'Disc T3', 60 from cursos where nome = 'Curso T3'; insert into turmas (disciplina_id, professor, semestre, vagas) select id, 'Prof T3', '2026.1', 10 from disciplinas where nome = 'Disc T3'; insert into alunos (nome, matricula, email) values ('Aluno T3', '9990003', 'aluno3@teste.com'); insert into matriculas (aluno_id, turma_id) select a.id, t.id from alunos a, turmas t where a.matricula = '9990003' and t.professor = 'Prof T3'"); if (prep) return t.ok(false, 'Não consegui matricular: ' + prep.msg); const rep = await t.sqlErro("insert into matriculas (aluno_id, turma_id) select a.id, t.id from alunos a, turmas t where a.matricula = '9990003' and t.professor = 'Prof T3'"); const data = await t.sql("select criada_em from matriculas m join alunos a on a.id = m.aluno_id where a.matricula = '9990003'"); await t.sql("delete from alunos where matricula = '9990003'"); const sobra = await t.sql("select count(*)::int as n from matriculas m join turmas t on t.id = m.turma_id where t.professor = 'Prof T3'"); await t.sql("delete from turmas where professor like 'Prof T%'; delete from alunos where matricula like '999%'; delete from disciplinas where nome like 'Disc T%'; delete from cursos where nome like 'Curso T%'").catch(() => {}); return t.ok(rep && rep.code === '23505' && data[0] && data[0].criada_em && sobra[0].n === 0, 'Repetir aluno + turma dá 23505, criada_em é preenchida sozinha e apagar o aluno apaga as matrículas dele (cascade).'); }},
{t:'Crie as notas', d:'Crie <code>notas</code> com <code>matricula_id bigint primary key references matriculas (id) on delete cascade</code>, <code>p1</code> e <code>p2</code> como <code>numeric(3, 1) check (... between 0 and 10)</code> (podem ficar vazias) e <code>faltas int not null default 0 check (faltas &gt;= 0)</code>.', obs:'A mesma coluna é chave primária e estrangeira: no máximo um registro de notas por matrícula (1:1).',
check: async t => { const prep = await t.sqlErro("insert into cursos (nome, turno) values ('Curso T4', 'Noite'); insert into disciplinas (curso_id, nome, carga_horaria) select id, 'Disc T4', 60 from cursos where nome = 'Curso T4'; insert into turmas (disciplina_id, professor, semestre, vagas) select id, 'Prof T4', '2026.1', 10 from disciplinas where nome = 'Disc T4'; insert into alunos (nome, matricula, email) values ('Aluno T4', '9990004', 'aluno4@teste.com'); insert into matriculas (aluno_id, turma_id) select a.id, t.id from alunos a, turmas t where a.matricula = '9990004' and t.professor = 'Prof T4'; insert into notas (matricula_id) select m.id from matriculas m join alunos a on a.id = m.aluno_id where a.matricula = '9990004'"); if (prep) return t.ok(false, 'Não consegui criar o registro de notas: ' + prep.msg); const f = await t.sql("select n.faltas, n.p1 from notas n join matriculas m on m.id = n.matricula_id join alunos a on a.id = m.aluno_id where a.matricula = '9990004'"); const dup = await t.sqlErro("insert into notas (matricula_id) select m.id from matriculas m join alunos a on a.id = m.aluno_id where a.matricula = '9990004'"); const alta = await t.sqlErro("update notas set p1 = 10.5 where matricula_id = (select m.id from matriculas m join alunos a on a.id = m.aluno_id where a.matricula = '9990004')"); const neg = await t.sqlErro("update notas set faltas = -1 where matricula_id = (select m.id from matriculas m join alunos a on a.id = m.aluno_id where a.matricula = '9990004')"); await t.sql("delete from turmas where professor like 'Prof T%'; delete from alunos where matricula like '999%'; delete from disciplinas where nome like 'Disc T%'; delete from cursos where nome like 'Curso T%'").catch(() => {}); return t.ok(f[0] && f[0].faltas === 0 && f[0].p1 === null && dup && dup.code === '23505' && alta && alta.code === '23514' && neg && neg.code === '23514', 'faltas começa em 0 e p1 vazia; segundo registro para a mesma matrícula, nota 10,5 e faltas -1 devem ser recusados.'); }},
{t:'Rode o seed', d:'Com as quatro tabelas criadas, o <code>supabase/seed.sql</code> passa a rodar sem erro. Confira na aba Banco: 8 alunos, 4 turmas, 10 matrículas e 10 registros de notas.', obs:'Se aparecer erro no seed, a mensagem diz a linha e a coluna que ele não encontrou: compare os nomes.',
check: async t => { await t.sql("delete from turmas where professor like 'Prof T%'; delete from alunos where matricula like '999%'; delete from disciplinas where nome like 'Disc T%'; delete from cursos where nome like 'Curso T%'").catch(() => {}); const m = t.migracao(); if (m.erros && m.erros.length) return t.ok(false, 'Erro em ' + m.erros[0].arq + ': ' + m.erros[0].msg); const r = await t.sql("select (select count(*) from alunos)::int as a, (select count(*) from turmas)::int as t, (select count(*) from matriculas)::int as m, (select count(*) from notas)::int as n"); return t.ok(r[0].a === 8 && r[0].t === 4 && r[0].m === 10 && r[0].n === 10, 'Esperado: 8 alunos, 4 turmas, 10 matrículas e 10 notas (veio ' + JSON.stringify(r[0]) + ').'); }},
{t:'Crie a view boletim', d:'Em <code>0002_views.sql</code>, crie <code>boletim</code> juntando <code>notas</code>, <code>matriculas</code>, <code>alunos</code>, <code>turmas</code> e <code>disciplinas</code>, com as colunas <code>aluno_id</code>, <code>aluno</code>, <code>turma_id</code>, <code>disciplina</code>, <code>p1</code>, <code>p2</code>, <code>media</code> (<code>round((p1 + p2) / 2, 1)</code>) e <code>faltas</code>.', obs:'Teste na aba Banco: <code>select * from boletim where aluno = \'Ana Beatriz\';</code>',
check: async t => { let r; try { r = await t.sql("select disciplina, media::float as media from boletim where aluno = 'Ana Beatriz' order by disciplina"); } catch (e) { return t.ok(false, 'select em boletim falhou: ' + e.message); } return t.ok(r.length === 3 && r[0].disciplina === 'Algoritmos' && r[0].media === 7.8 && r[1].media === 5.8 && r[2].media === 9.3, 'Para a Ana: Algoritmos 7,8, Banco de Dados 5,8 e Desenvolvimento Web 9,3 (veio ' + JSON.stringify(r) + ').'); }},
{t:'Ocupação das turmas com left join', d:'Crie a view <code>ocupacao_turmas</code> com <code>turma_id</code>, <code>disciplina</code>, <code>vagas</code>, <code>matriculados</code> (<code>count(m.id)::int</code>) e <code>livres</code>. Use <code>left join matriculas</code> e <code>group by</code>.', obs:'A turma de Estatística ainda não tem alunos: com <code>join</code> ela sumiria; com <code>left join</code> aparece com 0.',
check: async t => { await t.sql("delete from turmas where professor like 'Prof T%'; delete from alunos where matricula like '999%'; delete from disciplinas where nome like 'Disc T%'; delete from cursos where nome like 'Curso T%'").catch(() => {}); let r; try { r = await t.sql("select disciplina, matriculados, livres from ocupacao_turmas order by turma_id"); } catch (e) { return t.ok(false, 'select em ocupacao_turmas falhou: ' + e.message); } const est = r.find(x => x.disciplina === 'Estatística'); const alg = r.find(x => x.disciplina === 'Algoritmos'); return t.ok(r.length === 4 && est && Number(est.matriculados) === 0 && Number(est.livres) === 3 && alg && Number(alg.matriculados) === 3 && Number(alg.livres) === 37, 'As 4 turmas aparecem; Estatística com 0 matriculados e 3 livres; Algoritmos com 3 e 37.'); }}
],
quiz:[
{q:'Como representar "um aluno pode estar em várias turmas e uma turma tem vários alunos"?', ops:['Uma coluna turmas text[] em alunos','Uma tabela matriculas com aluno_id e turma_id','Duplicar o aluno em cada turma','Um campo JSON'], ok:1, exp:'N:N vira uma tabela intermediária com duas chaves estrangeiras.'},
{q:'O que <code>references disciplinas (id)</code> garante?', ops:['Que o id é único','Que toda turma aponta para uma disciplina que existe','Que a disciplina tem nome','Nada, é só documentação'], ok:1, exp:'É uma chave estrangeira: o banco recusa (23503) valores que não existem na outra tabela.'},
{q:'Apagar um aluno deve apagar as matrículas dele. Use:', ops:['on delete restrict','on delete cascade','on delete set null','unique'], ok:1, exp:'cascade propaga a exclusão para as linhas que apontam para o aluno.'},
{q:'Qual restrição recusa a nota 15?', ops:['not null','unique','check (p1 between 0 and 10)','default 0'], ok:2, exp:'check avalia uma condição a cada insert e update (erro 23514).'},
{q:'<code>unique (aluno_id, turma_id)</code> impede:', ops:['Um aluno em duas turmas','Duas matrículas do mesmo aluno na mesma turma','Turmas com o mesmo professor','Alunos com o mesmo nome'], ok:1, exp:'A combinação das duas colunas não pode se repetir; cada uma sozinha pode.'},
{q:'"Todas as turmas e quantos alunos cada uma tem, inclusive as vazias" pede:', ops:['inner join','left join com count','where','order by'], ok:1, exp:'left join mantém as turmas sem matrícula; count(m.id) conta só os pares, dando 0.'},
{q:'Uma view:', ops:['Copia os dados para outra tabela','É uma consulta com nome, executada a cada uso','Só funciona no Supabase','Não pode ter join'], ok:1, exp:'Ela sempre mostra os dados atuais das tabelas por trás.'},
{q:'Uma migration já foi aplicada em produção e você precisa de uma coluna nova. O certo é:', ops:['Editar a migration antiga','Criar uma nova migration com alter table','Apagar o banco de produção','Mudar só no seed'], ok:1, exp:'Migrations são o histórico do banco: novas mudanças viram novos arquivos.'}
],
prog:[
{t:'Ranking de médias por turma', enun:'Escreva uma consulta que mostre, para cada disciplina, a média da turma (média de <code>(p1 + p2) / 2</code>) com uma casa decimal, só das turmas com pelo menos 3 alunos, da maior para a menor. Rode na aba Banco.', dica:'<code>join</code> de notas até disciplinas, <code>group by d.nome</code>, <code>having count(*) &gt;= 3</code> e <code>order by media desc</code>.',
coment:'Banco de Dados (4 alunos) e Algoritmos (3) aparecem; Desenvolvimento Web também tem 3. Estatística, sem alunos, não aparece.',
arq:LAB17([{n:'consultas/ranking.sql', c:`select d.nome as disciplina,
       count(*) as alunos,
       round(avg((n.p1 + n.p2) / 2), 1) as media
from notas n
join matriculas m on m.id = n.matricula_id
join turmas t on t.id = m.turma_id
join disciplinas d on d.id = t.disciplina_id
group by d.nome
having count(*) >= 3
order by media desc;
`}])},
{t:'Situação com case', enun:'Usando a view <code>boletim</code>, mostre aluno, disciplina, média e uma coluna <code>situacao</code>: "Aprovado" (média ≥ 7), "Recuperação" (≥ 4) ou "Reprovado". Conte quantos alunos há em cada situação.', dica:'<code>case when media &gt;= 7 then \'Aprovado\' when media &gt;= 4 then \'Recuperação\' else \'Reprovado\' end</code>. Para contar, use a consulta como subconsulta com <code>group by situacao</code>.',
coment:'A regra pode morar no banco (numa view) ou no código (<code>utils/notas.ts</code>). Aqui, a vantagem é que qualquer cliente da API recebe a situação pronta.',
arq:LAB17([{n:'supabase/migrations/0002_views.sql', c:VIEWS_ACADEMICO},{n:'consultas/situacao.sql', c:`select aluno, disciplina, media,
       case when media >= 7 then 'Aprovado'
            when media >= 4 then 'Recuperação'
            else 'Reprovado' end as situacao
from boletim
order by aluno, disciplina;

select situacao, count(*) as total
from (
  select case when media >= 7 then 'Aprovado'
              when media >= 4 then 'Recuperação'
              else 'Reprovado' end as situacao
  from boletim
) s
group by situacao;
`}])}
],
desafio:{titulo:'Modelar a frequência', rota:'/', abrir:'supabase/migrations/0003_frequencia.sql',
enun:`<p>A chamada (aula 06) precisa ir para o banco. Em <code>0003_frequencia.sql</code>, crie:</p>
<p><code>aulas</code>: <code>id</code> (identity), <code>turma_id</code> (obrigatória, apaga junto com a turma), <code>data date not null</code>, <code>conteudo text</code>; uma turma não tem duas aulas na mesma data.</p>
<p><code>presencas</code>: <code>aula_id</code> e <code>matricula_id</code> (obrigatórias, apagam junto), <code>presente boolean not null default true</code>; a chave primária é o par (<code>aula_id</code>, <code>matricula_id</code>).</p>
<p>A view <code>frequencia</code> com <code>matricula_id</code>, <code>aluno</code>, <code>disciplina</code>, <code>aulas</code> (aulas da turma), <code>presencas</code> (presenças confirmadas) e <code>percentual</code> (com uma casa; aula sem registro conta como falta). O seed já traz aulas e presenças das turmas 1 e 2.</p>`,
arquivos:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'app/page.tsx':PAGINA_SEM_TELA, 'supabase/migrations/0001_academico.sql':MIG_ACADEMICO, 'supabase/migrations/0002_views.sql':VIEWS_ACADEMICO, 'supabase/migrations/0003_frequencia.sql':`-- Desafio: aulas, presencas e a view frequencia
`, 'supabase/seed.sql':SEED + SEED_FREQ},
sol:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'app/page.tsx':PAGINA_SEM_TELA, 'supabase/migrations/0001_academico.sql':MIG_ACADEMICO, 'supabase/migrations/0002_views.sql':VIEWS_ACADEMICO, 'supabase/migrations/0003_frequencia.sql':MIG_FREQ, 'supabase/seed.sql':SEED + SEED_FREQ},
req:[
{t:'Seed sem erros', check: async t => { const m = t.migracao(); return t.ok(!(m.erros && m.erros.length), m.erros && m.erros.length ? 'Erro em ' + m.erros[0].arq + ': ' + m.erros[0].msg : ''); }},
{t:'View frequencia com o percentual', check: async t => { let r; try { r = await t.sql("select aluno, disciplina, aulas, presencas, percentual::float as p from frequencia where matricula_id in (1, 10, 5, 8) order by matricula_id"); } catch (e) { return t.ok(false, 'select em frequencia falhou: ' + e.message); } const by = Object.fromEntries(r.map(x => [x.aluno + '|' + x.disciplina, x])); const ana = by['Ana Beatriz|Algoritmos'], heitor = by['Heitor Araújo|Algoritmos'], carla = by['Carla Dias|Banco de Dados'], fabio = by['Fábio Nunes|Desenvolvimento Web']; return t.ok(ana && ana.aulas === 4 && ana.presencas === 3 && ana.p === 75 && heitor && heitor.p === 25 && carla && carla.aulas === 2 && carla.p === 0 && fabio && fabio.aulas === 0 && fabio.p === null, 'Ana em Algoritmos: 4 aulas, 3 presenças, 75,0; Heitor 25,0; Carla em BD 0,0 (sem registro conta como falta); turma sem aulas: percentual null.'); }},
{t:'aulas: uma por data em cada turma', check: async t => { const e = await t.sqlErro("insert into aulas (turma_id, data) values (1, '2026-03-02')"); const ok = await t.sqlErro("insert into aulas (turma_id, data) values (3, '2026-03-02')"); const fk = await t.sqlErro("insert into aulas (turma_id, data) values (999, '2026-04-01')"); return t.ok(e && e.code === '23505' && !ok && fk && fk.code === '23503', 'Repetir turma 1 em 02/03 dá 23505; outra turma na mesma data é aceita; turma inexistente dá 23503.'); }},
{t:'presencas: chave do par e presente por padrão', check: async t => { const dup = await t.sqlErro('insert into presencas (aula_id, matricula_id) values (1, 1)'); await t.sql('insert into presencas (aula_id, matricula_id) values (5, 5)'); const r = await t.sql('select presente from presencas where aula_id = 5 and matricula_id = 5'); return t.ok(dup && dup.code === '23505' && r[0] && r[0].presente === true, 'O par (aula, matrícula) não se repete e presente começa como true.'); }},
{t:'Apagar a aula apaga as presenças', check: async t => { await t.sql('delete from aulas where id = 3'); const r = await t.sql('select count(*)::int as n from presencas where aula_id = 3'); return t.ok(r[0].n === 0, 'Com on delete cascade, as presenças da aula 3 somem junto.'); }}
]},
projeto:{versao:'V6.0 · parte 1',
intro:`<p>Começa a <b>V6.0</b>: o Portal sai do json-server e ganha um PostgreSQL de verdade, rodando no Supabase local. Nesta aula, só o banco; na próxima, o Next se conecta a ele.</p>`,
lab:{rota:'/', arquivos:[{n:'src/app/page.tsx', c:PAGINA_SEM_TELA}]},
passos:[
{t:'Instale o Docker e o Supabase CLI', d:'<p>O Supabase local roda em contêineres. Instale o <b>Docker Desktop</b> e deixe-o aberto. O CLI roda com <code>npx</code>, sem instalar nada global.</p>', cmd:`npx supabase init
npx supabase start`, depois:'<p>O <code>start</code> mostra os endereços e as chaves: <b>API URL</b> (http://127.0.0.1:54321), <b>Studio</b> (http://127.0.0.1:54323) e as chaves <b>publishable</b> e <b>secret</b>. Guarde-as para a aula 18.</p>'},
{t:'Primeira migration', d:'<p>O CLI cria o arquivo com data e hora no nome. Cole nele o modelo acadêmico.</p>', cmd:`npx supabase migration new academico`, arq:[{n:'supabase/migrations/<data>_academico.sql', c:MIG_ACADEMICO}]},
{t:'Views', cmd:`npx supabase migration new views`, arq:[{n:'supabase/migrations/<data>_views.sql', c:VIEWS_ACADEMICO}]},
{t:'Seed', arq:[{n:'supabase/seed.sql', c:SEED}]},
{t:'Aplique e confira', d:'<p>O <code>db reset</code> recria o banco local do zero com as migrations e o seed. Abra o Studio, vá em <b>Table Editor</b> e no <b>SQL Editor</b> rode <code>select * from boletim;</code>.</p>', cmd:`npx supabase db reset`},
{t:'Frequência', d:'<p>Acrescente as tabelas do desafio numa terceira migration e rode o <code>db reset</code> de novo.</p>', cmd:`npx supabase migration new frequencia`}
],
checklist:['Docker rodando e <code>npx supabase start</code> funcionando','Migration do modelo acadêmico com chaves e restrições','Views <code>boletim</code> e <code>ocupacao_turmas</code>','<code>supabase/seed.sql</code> com os dados de exemplo','<code>npx supabase db reset</code> sem erros','Pasta <code>supabase/</code> no Git (o <code>.env</code> e o <code>.temp</code> ficam fora)'],
commit:`git add supabase
git commit -m "Aula 17: modelo acadêmico no PostgreSQL"
git push`}
});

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

/* Aula 19 — CRUD e persistência */
const FUNC_MATRICULAR = {matricular:{args:[['p_aluno', 'number'], ['p_turma', 'number']], ret:'number'}};
const DB19 = tiposDb({funcoes:FUNC_MATRICULAR});
const MIG_FUNCOES = `-- Matricular é "ler as vagas, contar e inserir": precisa ser uma operação só.
-- Dentro de uma função, tudo roda numa transação; o "for update" trava a turma
-- até o fim, então duas matrículas ao mesmo tempo não passam do limite.
create function matricular(p_aluno bigint, p_turma bigint)
returns bigint
language plpgsql
as $$
declare
  v_vagas int;
  v_id bigint;
begin
  select vagas into v_vagas from turmas where id = p_turma for update;
  if not found then
    raise exception 'Turma não encontrada';
  end if;

  if (select count(*) from matriculas where turma_id = p_turma) >= v_vagas then
    raise exception 'Turma lotada';
  end if;

  insert into matriculas (aluno_id, turma_id) values (p_aluno, p_turma) returning id into v_id;
  insert into notas (matricula_id) values (v_id);
  return v_id;
end;
$$;
`;
const ACOES19_INI = `"use server";

import { revalidatePath } from "next/cache";
import { criarClienteAdmin } from "@/lib/supabase/admin";

export interface Estado {
  ok: boolean;
  mensagem?: string;
}

// Tarefa 5: matricular com supabase.rpc("matricular", ...)
export async function matricular(turmaId: number, _anterior: Estado, formData: FormData): Promise<Estado> {
  void formData;
  return { ok: false, mensagem: "Ainda não implementado." };
}

// Tarefa 6: apagar a matrícula
export async function cancelarMatricula(matriculaId: number, turmaId: number): Promise<void> {
  void matriculaId;
  void turmaId;
}

// Tarefa 7: gravar p1 e p2 em notas
export async function lancarNotas(matriculaId: number, turmaId: number, formData: FormData): Promise<void> {
  void matriculaId;
  void turmaId;
  void formData;
}

void revalidatePath;
void criarClienteAdmin;
`;
const ACOES19 = `"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { criarClienteAdmin } from "@/lib/supabase/admin";

export interface Estado {
  ok: boolean;
  mensagem?: string;
}

const nota = z.union([z.literal(""), z.coerce.number().min(0).max(10)]);

export async function matricular(turmaId: number, _anterior: Estado, formData: FormData): Promise<Estado> {
  const alunoId = Number(formData.get("aluno_id"));
  if (!alunoId) return { ok: false, mensagem: "Escolha um aluno." };

  const supabase = criarClienteAdmin();
  const { error } = await supabase.rpc("matricular", { p_aluno: alunoId, p_turma: turmaId });
  if (error) {
    if (error.code === "23505") return { ok: false, mensagem: "Aluno já matriculado nesta turma." };
    return { ok: false, mensagem: error.message }; // "Turma lotada", vindo do raise exception
  }

  revalidatePath(\`/coordenacao/turmas/\${turmaId}\`);
  return { ok: true, mensagem: "Matrícula feita." };
}

export async function cancelarMatricula(matriculaId: number, turmaId: number): Promise<void> {
  const supabase = criarClienteAdmin();
  const { error } = await supabase.from("matriculas").delete().eq("id", matriculaId);
  if (error) throw new Error(error.message);
  revalidatePath(\`/coordenacao/turmas/\${turmaId}\`);
}

export async function lancarNotas(matriculaId: number, turmaId: number, formData: FormData): Promise<void> {
  const r = z.object({ p1: nota, p2: nota }).safeParse(Object.fromEntries(formData));
  if (!r.success) return;
  const vazio = (v: number | "") => (v === "" ? null : v);

  const supabase = criarClienteAdmin();
  const { error } = await supabase
    .from("notas")
    .update({ p1: vazio(r.data.p1), p2: vazio(r.data.p2) })
    .eq("matricula_id", matriculaId);
  if (error) throw new Error(error.message);
  revalidatePath(\`/coordenacao/turmas/\${turmaId}\`);
}
`;
const FORM_MATRICULA = `"use client";

import { useActionState } from "react";
import { matricular, type Estado } from "@/app/actions/matriculas";

export function FormMatricula({ turmaId, alunos }: { turmaId: number; alunos: { id: number; nome: string }[] }) {
  const [estado, acao, pendente] = useActionState(matricular.bind(null, turmaId), { ok: false } as Estado);
  return (
    <form action={acao} className="flex flex-wrap items-center gap-2 rounded-xl bg-white p-4 shadow-sm">
      <select id="aluno" name="aluno_id" className="flex-1 rounded-lg border px-3 py-2">
        <option value="">Escolha o aluno</option>
        {alunos.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
      </select>
      <button disabled={pendente} className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50">
        {pendente ? "Matriculando…" : "Matricular"}
      </button>
      {estado.mensagem && <p id="mensagem" className={"w-full text-sm " + (estado.ok ? "text-emerald-700" : "text-red-600")}>{estado.mensagem}</p>}
    </form>
  );
}
`;
const TURMA19_INI = `import { notFound } from "next/navigation";
import { criarClienteAdmin } from "@/lib/supabase/admin";
import { FormMatricula } from "@/components/FormMatricula";
import { cancelarMatricula, lancarNotas } from "@/app/actions/matriculas";

export default async function TurmaCoordenacao({ params }: PageProps<"/coordenacao/turmas/[id]">) {
  const id = Number((await params).id);
  const supabase = criarClienteAdmin();

  // Tarefa 1: buscar a turma (com o nome da disciplina) e chamar notFound() se não existir
  const turma = { disciplina: { nome: "?" }, professor: "?", vagas: 0 };

  // Tarefa 2: buscar as matrículas da turma com o aluno e as notas
  const matriculas: { id: number; aluno: { nome: string; matricula: string } | null; notas: { p1: number | null; p2: number | null } | null }[] = [];

  const { data: alunos } = await supabase.from("alunos").select("id, nome").order("nome");
  void notFound;

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">{turma.disciplina?.nome}</h1>
      <p className="text-slate-600">{turma.professor} · {matriculas.length} de {turma.vagas} vagas</p>
      <FormMatricula turmaId={id} alunos={alunos ?? []} />
      <table className="w-full rounded-xl bg-white text-left shadow-sm">
        <tbody className="divide-y">
          {matriculas.map((m) => (
            <tr key={m.id} id={\`matricula-\${m.id}\`}>
              <td className="px-4 py-2">{m.aluno?.nome}<div className="text-xs text-slate-500">{m.aluno?.matricula}</div></td>
              <td>
                <form action={lancarNotas.bind(null, m.id, id)} className="flex gap-1">
                  <input name="p1" defaultValue={m.notas?.p1 ?? ""} aria-label="P1" className="w-14 rounded border px-1" />
                  <input name="p2" defaultValue={m.notas?.p2 ?? ""} aria-label="P2" className="w-14 rounded border px-1" />
                  <button className="rounded border px-2 text-sm">Salvar</button>
                </form>
              </td>
              <td>
                <form action={cancelarMatricula.bind(null, m.id, id)}>
                  <button className="text-sm text-red-700">Cancelar</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
`;
const TURMA19 = `import { notFound } from "next/navigation";
import { criarClienteAdmin } from "@/lib/supabase/admin";
import { FormMatricula } from "@/components/FormMatricula";
import { cancelarMatricula, lancarNotas } from "@/app/actions/matriculas";

export default async function TurmaCoordenacao({ params }: PageProps<"/coordenacao/turmas/[id]">) {
  const id = Number((await params).id);
  const supabase = criarClienteAdmin();

  const { data: turma } = await supabase
    .from("turmas")
    .select("professor, vagas, disciplina:disciplinas(nome)")
    .eq("id", id)
    .maybeSingle();
  if (!turma) notFound();

  const { data: matriculas } = await supabase
    .from("matriculas")
    .select("id, aluno:alunos(nome, matricula), notas(p1, p2)")
    .eq("turma_id", id)
    .order("id");

  const { data: alunos } = await supabase.from("alunos").select("id, nome").order("nome");

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">{turma.disciplina?.nome}</h1>
      <p className="text-slate-600">{turma.professor} · {matriculas?.length ?? 0} de {turma.vagas} vagas</p>
      <FormMatricula turmaId={id} alunos={alunos ?? []} />
      <table className="w-full rounded-xl bg-white text-left shadow-sm">
        <tbody className="divide-y">
          {matriculas?.map((m) => (
            <tr key={m.id} id={\`matricula-\${m.id}\`}>
              <td className="px-4 py-2">{m.aluno?.nome}<div className="text-xs text-slate-500">{m.aluno?.matricula}</div></td>
              <td>
                <form action={lancarNotas.bind(null, m.id, id)} className="flex gap-1">
                  <input name="p1" defaultValue={m.notas?.p1 ?? ""} aria-label="P1" className="w-14 rounded border px-1" />
                  <input name="p2" defaultValue={m.notas?.p2 ?? ""} aria-label="P2" className="w-14 rounded border px-1" />
                  <button className="rounded border px-2 text-sm">Salvar</button>
                </form>
              </td>
              <td>
                <form action={cancelarMatricula.bind(null, m.id, id)}>
                  <button className="text-sm text-red-700">Cancelar</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
`;
const ALUNOS19_INI = `import Link from "next/link";
import { criarClienteAdmin } from "@/lib/supabase/admin";

const POR_PAGINA = 3;

// Tarefa 3: busca por nome (ilike), paginação (range) e total (count: "exact")
export default async function Alunos({ searchParams }: PageProps<"/coordenacao/alunos">) {
  const sp = await searchParams;
  const busca = typeof sp.busca === "string" ? sp.busca : "";
  const pagina = Math.max(1, Number(sp.pagina) || 1);
  const supabase = criarClienteAdmin();

  const { data: alunos } = await supabase.from("alunos").select("id, nome, matricula").order("nome");
  const total = alunos?.length ?? 0;
  const paginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  const link = (p: number) => \`/coordenacao/alunos?pagina=\${p}\${busca ? "&busca=" + encodeURIComponent(busca) : ""}\`;

  return (
    <main className="mx-auto max-w-xl space-y-3 p-6">
      <h1 className="text-2xl font-bold">Alunos</h1>
      <form className="flex gap-2">
        <input id="busca" name="busca" defaultValue={busca} placeholder="Buscar pelo nome" className="flex-1 rounded-lg border px-3 py-2" />
        <button className="rounded-lg border px-3">Buscar</button>
      </form>
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {alunos?.map((a) => <li key={a.id} className="aluno px-4 py-2">{a.nome} <span className="text-sm text-slate-500">{a.matricula}</span></li>)}
      </ul>
      <nav className="flex items-center justify-between text-sm">
        {pagina > 1 ? <Link href={link(pagina - 1)} id="anterior">Anterior</Link> : <span />}
        <span id="pagina">Página {pagina} de {paginas}</span>
        {pagina < paginas ? <Link href={link(pagina + 1)} id="proxima">Próxima</Link> : <span />}
      </nav>
    </main>
  );
}
`;
const ALUNOS19 = `import Link from "next/link";
import { criarClienteAdmin } from "@/lib/supabase/admin";

const POR_PAGINA = 3;

export default async function Alunos({ searchParams }: PageProps<"/coordenacao/alunos">) {
  const sp = await searchParams;
  const busca = typeof sp.busca === "string" ? sp.busca : "";
  const pagina = Math.max(1, Number(sp.pagina) || 1);
  const inicio = (pagina - 1) * POR_PAGINA;
  const supabase = criarClienteAdmin();

  let consulta = supabase
    .from("alunos")
    .select("id, nome, matricula", { count: "exact" })
    .order("nome")
    .range(inicio, inicio + POR_PAGINA - 1);
  if (busca) consulta = consulta.ilike("nome", \`%\${busca}%\`);
  const { data: alunos, count } = await consulta;

  const paginas = Math.max(1, Math.ceil((count ?? 0) / POR_PAGINA));
  const link = (p: number) => \`/coordenacao/alunos?pagina=\${p}\${busca ? "&busca=" + encodeURIComponent(busca) : ""}\`;

  return (
    <main className="mx-auto max-w-xl space-y-3 p-6">
      <h1 className="text-2xl font-bold">Alunos</h1>
      <form className="flex gap-2">
        <input id="busca" name="busca" defaultValue={busca} placeholder="Buscar pelo nome" className="flex-1 rounded-lg border px-3 py-2" />
        <button className="rounded-lg border px-3">Buscar</button>
      </form>
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {alunos?.map((a) => <li key={a.id} className="aluno px-4 py-2">{a.nome} <span className="text-sm text-slate-500">{a.matricula}</span></li>)}
      </ul>
      <nav className="flex items-center justify-between text-sm">
        {pagina > 1 ? <Link href={link(pagina - 1)} id="anterior">Anterior</Link> : <span />}
        <span id="pagina">Página {pagina} de {paginas}</span>
        {pagina < paginas ? <Link href={link(pagina + 1)} id="proxima">Próxima</Link> : <span />}
      </nav>
    </main>
  );
}
`;
const OF19_BASE = {'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, '.env.local':ENV_SUPA_ADMIN, 'supabase/migrations/0001_academico.sql':MIG_ACADEMICO, 'supabase/migrations/0002_views.sql':VIEWS_ACADEMICO, 'supabase/migrations/0003_rls.sql':MIG18_RLS, 'supabase/seed.sql':SEED, 'types/database.ts':DB19, 'lib/supabase/admin.ts':SUPA_ADMIN, 'components/FormMatricula.tsx':FORM_MATRICULA};

/* desafio: cadastro de alunos */
const ACOES_ALUNOS = `"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { criarClienteAdmin } from "@/lib/supabase/admin";

export interface EstadoAluno {
  ok: boolean;
  mensagem?: string;
}

const alunoSchema = z.object({
  nome: z.string().trim().min(3, "Digite o nome completo."),
  matricula: z.string().trim(),
  email: z.email("E-mail inválido."),
});

// Traduz o erro do banco para uma mensagem de gente.
function mensagemDoBanco(erro: { code: string; message: string }): string {
  if (erro.code === "23505" && erro.message.includes("matricula")) return "Matrícula já cadastrada.";
  if (erro.code === "23505" && erro.message.includes("email")) return "E-mail já cadastrado.";
  if (erro.code === "23514") return "A matrícula precisa ter 7 dígitos.";
  return "Não foi possível salvar o aluno.";
}

export async function criarAluno(_anterior: EstadoAluno, formData: FormData): Promise<EstadoAluno> {
  const r = alunoSchema.safeParse(Object.fromEntries(formData));
  if (!r.success) return { ok: false, mensagem: r.error.issues[0].message };

  const supabase = criarClienteAdmin();
  const { error } = await supabase.from("alunos").insert(r.data);
  if (error) return { ok: false, mensagem: mensagemDoBanco(error) };

  revalidatePath("/coordenacao/alunos");
  redirect("/coordenacao/alunos");
}

export async function atualizarAluno(id: number, _anterior: EstadoAluno, formData: FormData): Promise<EstadoAluno> {
  const r = alunoSchema.safeParse(Object.fromEntries(formData));
  if (!r.success) return { ok: false, mensagem: r.error.issues[0].message };

  const supabase = criarClienteAdmin();
  const { error } = await supabase.from("alunos").update(r.data).eq("id", id);
  if (error) return { ok: false, mensagem: mensagemDoBanco(error) };

  revalidatePath("/coordenacao/alunos");
  redirect("/coordenacao/alunos");
}

export async function excluirAluno(id: number): Promise<void> {
  const supabase = criarClienteAdmin();
  const { error } = await supabase.from("alunos").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/coordenacao/alunos");
}
`;
const FORM_ALUNO = `"use client";

import { useActionState } from "react";
import type { EstadoAluno } from "@/app/actions/alunos";

interface Props {
  acao: (anterior: EstadoAluno, formData: FormData) => Promise<EstadoAluno>;
  aluno?: { nome: string; matricula: string; email: string };
}

export function FormAluno({ acao, aluno }: Props) {
  const [estado, enviar, pendente] = useActionState(acao, { ok: false });
  return (
    <form action={enviar} className="space-y-2 rounded-xl bg-white p-4 shadow-sm">
      <input id="nome" name="nome" defaultValue={aluno?.nome} placeholder="Nome" className="w-full rounded-lg border px-3 py-2" />
      <input id="matricula" name="matricula" defaultValue={aluno?.matricula} placeholder="Matrícula (7 dígitos)" className="w-full rounded-lg border px-3 py-2" />
      <input id="email" name="email" defaultValue={aluno?.email} placeholder="E-mail" className="w-full rounded-lg border px-3 py-2" />
      <button disabled={pendente} className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">{pendente ? "Salvando…" : "Salvar"}</button>
      {estado.mensagem && <p id="mensagem" className="text-sm text-red-600">{estado.mensagem}</p>}
    </form>
  );
}
`;
const LISTA_ALUNOS_D19 = `import Link from "next/link";
import { criarClienteAdmin } from "@/lib/supabase/admin";
import { excluirAluno } from "@/app/actions/alunos";

export default async function Alunos() {
  const supabase = criarClienteAdmin();
  const { data: alunos, count } = await supabase
    .from("alunos")
    .select("id, nome, matricula, email", { count: "exact" })
    .order("nome");

  return (
    <main className="mx-auto max-w-2xl space-y-3 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Alunos <span id="total" className="text-base text-slate-500">({count ?? 0})</span></h1>
        <Link href="/coordenacao/alunos/novo" className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white">Novo aluno</Link>
      </div>
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {alunos?.map((a) => (
          <li key={a.id} className="aluno flex items-center gap-3 px-4 py-2">
            <span className="mr-auto">{a.nome} <span className="text-sm text-slate-500">{a.matricula} · {a.email}</span></span>
            <Link href={\`/coordenacao/alunos/\${a.id}\`} className="text-sm text-blue-700">Editar</Link>
            <form action={excluirAluno.bind(null, a.id)}><button className="text-sm text-red-700">Excluir</button></form>
          </li>
        ))}
      </ul>
    </main>
  );
}
`;
const NOVO_ALUNO = `import { FormAluno } from "@/components/FormAluno";
import { criarAluno } from "@/app/actions/alunos";

export default function NovoAluno() {
  return (
    <main className="mx-auto max-w-md space-y-3 p-6">
      <h1 className="text-2xl font-bold">Novo aluno</h1>
      <FormAluno acao={criarAluno} />
    </main>
  );
}
`;
const EDITAR_ALUNO = `import { notFound } from "next/navigation";
import { criarClienteAdmin } from "@/lib/supabase/admin";
import { FormAluno } from "@/components/FormAluno";
import { atualizarAluno } from "@/app/actions/alunos";

export default async function EditarAluno({ params }: PageProps<"/coordenacao/alunos/[id]">) {
  const id = Number((await params).id);
  const supabase = criarClienteAdmin();
  const { data: aluno } = await supabase.from("alunos").select("nome, matricula, email").eq("id", id).maybeSingle();
  if (!aluno) notFound();

  return (
    <main className="mx-auto max-w-md space-y-3 p-6">
      <h1 className="text-2xl font-bold">Editar aluno</h1>
      <FormAluno acao={atualizarAluno.bind(null, id)} aluno={aluno} />
    </main>
  );
}
`;
const ACOES_ALUNOS_INI = `"use server";

// Desafio: criarAluno, atualizarAluno e excluirAluno com o cliente admin.
export interface EstadoAluno {
  ok: boolean;
  mensagem?: string;
}

export async function criarAluno(_anterior: EstadoAluno, formData: FormData): Promise<EstadoAluno> {
  void formData;
  return { ok: false, mensagem: "Ainda não implementado." };
}

export async function atualizarAluno(id: number, _anterior: EstadoAluno, formData: FormData): Promise<EstadoAluno> {
  void id;
  void formData;
  return { ok: false, mensagem: "Ainda não implementado." };
}

export async function excluirAluno(id: number): Promise<void> {
  void id;
}
`;
const D19_BASE = {'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, '.env.local':ENV_SUPA_ADMIN, 'supabase/migrations/0001_academico.sql':MIG_ACADEMICO, 'supabase/migrations/0003_rls.sql':MIG18_RLS, 'supabase/seed.sql':SEED, 'types/database.ts':tiposDb({semViews:true}), 'lib/supabase/admin.ts':SUPA_ADMIN, 'components/FormAluno.tsx':FORM_ALUNO, 'app/(private)/coordenacao/alunos/page.tsx':LISTA_ALUNOS_D19, 'app/(private)/coordenacao/alunos/novo/page.tsx':NOVO_ALUNO, 'app/(private)/coordenacao/alunos/[id]/page.tsx':EDITAR_ALUNO};
const LAB19 = (pagina, extra) => [{n:'app/page.tsx', c:pagina}].concat(extra || []).concat([{n:'lib/supabase/admin.ts', c:SUPA_ADMIN}, {n:'types/database.ts', c:DB19}, {n:'.env.local', c:ENV_SUPA_ADMIN}, {n:'supabase/migrations/0001_academico.sql', c:MIG_ACADEMICO}, {n:'supabase/migrations/0002_views.sql', c:VIEWS_ACADEMICO}, {n:'supabase/migrations/0004_funcoes.sql', c:MIG_FUNCOES}, {n:'supabase/seed.sql', c:SEED}, {n:'app/layout.tsx', c:LAYOUT}, {n:'app/globals.css', c:CSS}]);

MODS.push({
id:'crud', n:19, u:5, curto:'CRUD',
titulo:'CRUD e persistência',
sub:'Insert, select, update, delete, filtros, paginação, transações e funções SQL',
slides:[
{t:'Como armazenar e recuperar dados?', h:`
<div class="problema"><b>O problema</b>A coordenação precisa matricular, cancelar, corrigir notas e encontrar alunos numa lista que só cresce. Cada operação pode falhar de um jeito diferente: aluno repetido, turma cheia, nota fora da faixa. E duas pessoas matriculando ao mesmo tempo não podem passar do limite de vagas.</div>
<p class="lead">O cliente do Supabase faz as quatro operações (<b>C</b>reate, <b>R</b>ead, <b>U</b>pdate, <b>D</b>elete) com filtros e paginação. O que precisa ser atômico vai para uma <b>função SQL</b>, chamada com <code>rpc</code>.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>inserir, atualizar e apagar com <code>insert</code>, <code>update</code>, <code>upsert</code> e <code>delete</code>;</li>
<li>filtrar e paginar com <code>ilike</code>, <code>range</code> e <code>count</code>;</li>
<li>transformar códigos de erro do PostgreSQL em mensagens claras;</li>
<li>garantir operações atômicas com funções SQL e <code>rpc</code>.</li></ul></div>`},
{t:'Insert', h:`
<pre class="t">const { data, error } = await supabase
  .from("alunos")
  .insert({ nome: "Iara Melo", matricula: "2026009", email: "iara@profjon.com.br" })
  .select()       // sem select(), data vem null
  .single();      // um objeto em vez de um array

await supabase.from("matriculas").insert([{ aluno_id: 9, turma_id: 1 }, { aluno_id: 9, turma_id: 2 }]);</pre>
<div class="free">O <code>id</code> e o <code>criada_em</code> não vão no objeto: o banco gera. Com os tipos gerados, <code>TablesInsert&lt;"alunos"&gt;</code> diz exatamente o que é obrigatório.</div>`},
{t:'Update, upsert e delete', h:`
<pre class="t">// update: sempre com filtro!
await supabase.from("notas").update({ p1: 9 }).eq("matricula_id", 4);

// upsert: insere ou, se já existir (pela chave), atualiza
await supabase.from("notas").upsert({ matricula_id: 4, p1: 9, p2: 8 }, { onConflict: "matricula_id" });

// delete
await supabase.from("matriculas").delete().eq("id", 8);

// quer de volta o que mudou? encadeie .select()
const { data } = await supabase.from("turmas").update({ vagas: 45 }).eq("id", 1).select().single();</pre>
<div class="free">Com RLS, um <code>update</code> ou <code>delete</code> que não enxerga a linha não dá erro: afeta 0 linhas. Use <code>.select()</code> para conferir quando importar.</div>`},
{t:'Filtros e paginação', rota:'/', h:`
<pre class="t">const POR_PAGINA = 3;
const inicio = (pagina - 1) * POR_PAGINA;

const { data, count } = await supabase
  .from("alunos")
  .select("id, nome", { count: "exact" })   // total, sem contar só a página
  .ilike("nome", \`%\${busca}%\`)            // contém, sem diferenciar maiúsculas
  .order("nome")
  .range(inicio, inicio + POR_PAGINA - 1);  // linhas 0–2, 3–5…

const paginas = Math.ceil((count ?? 0) / POR_PAGINA);</pre>
<div class="free">Mais filtros: <code>.in("turma_id", [1, 2])</code>, <code>.or("nome.ilike.%ana%,email.ilike.%ana%")</code>, <code>.not("p1", "is", null)</code>.</div>`,
arq:LAB19(`import { criarClienteAdmin } from "@/lib/supabase/admin";

export default async function Pagina({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  const pagina = Math.max(1, Number(sp.pagina) || 1);
  const supabase = criarClienteAdmin();
  const { data, count } = await supabase
    .from("alunos")
    .select("nome, matricula", { count: "exact" })
    .order("nome")
    .range((pagina - 1) * 3, pagina * 3 - 1);

  return (
    <main className="space-y-2 p-8">
      <ul>{data?.map((a) => <li key={a.matricula}>{a.nome}</li>)}</ul>
      <p>Página {pagina} de {Math.ceil((count ?? 0) / 3)} · <a href={\`/?pagina=\${pagina + 1}\`} className="text-blue-700 underline">próxima</a></p>
    </main>
  );
}
`)},
{t:'Erros do banco em mensagens', h:`
<table class="cmp"><tr><th><code>error.code</code></th><th>Significa</th><th>Mensagem na tela</th></tr>
<tr><td><code>23505</code></td><td>Violou <code>unique</code> (veja <code>error.message</code> para saber qual)</td><td>"Matrícula já cadastrada."</td></tr>
<tr><td><code>23503</code></td><td>Violou chave estrangeira</td><td>"Turma não encontrada." / "Há matrículas ligadas a este curso."</td></tr>
<tr><td><code>23514</code></td><td>Violou <code>check</code></td><td>"A nota vai de 0 a 10."</td></tr>
<tr><td><code>P0001</code></td><td><code>raise exception</code> de uma função</td><td>A própria mensagem: "Turma lotada"</td></tr>
<tr><td><code>42501</code></td><td>RLS recusou (aula 21)</td><td>"Você não tem permissão."</td></tr>
<tr><td><code>PGRST116</code></td><td><code>.single()</code> com 0 ou várias linhas</td><td>Trate como "não encontrado"</td></tr></table>
<div class="free">Valide com Zod antes (mensagens melhores, menos idas ao banco) e trate o erro do banco depois: ele é a última palavra.</div>`},
{t:'Transações com funções SQL', rota:'/', h:`
<p class="lead">"Ver se há vaga e, se houver, matricular" em duas chamadas tem uma brecha: entre a contagem e o insert, outra pessoa pode pegar a última vaga. No banco, numa função, as duas coisas viram uma operação só.</p>
<pre class="t">create function matricular(p_aluno bigint, p_turma bigint) returns bigint
language plpgsql as $$
declare v_vagas int; v_id bigint;
begin
  select vagas into v_vagas from turmas where id = p_turma for update;  -- trava a turma
  if (select count(*) from matriculas where turma_id = p_turma) &gt;= v_vagas then
    raise exception 'Turma lotada';                                       -- desfaz tudo
  end if;
  insert into matriculas ... returning id into v_id;
  insert into notas (matricula_id) values (v_id);
  return v_id;
end $$;

const { data: id, error } = await supabase.rpc("matricular", { p_aluno: 2, p_turma: 4 });</pre>`,
arq:LAB19(`import { criarClienteAdmin } from "@/lib/supabase/admin";

export default async function Pagina() {
  const supabase = criarClienteAdmin();
  // Estatística tem 3 vagas: a quarta matrícula falha e nada é gravado.
  const tentativas = [];
  for (const aluno of [2, 3, 4, 5]) {
    const { data, error } = await supabase.rpc("matricular", { p_aluno: aluno, p_turma: 4 });
    tentativas.push(\`Aluno \${aluno}: \${error ? "erro: " + error.message : "matrícula " + data}\`);
  }
  return <main className="p-8"><ul>{tentativas.map((t) => <li key={t}>{t}</li>)}</ul></main>;
}
`)},
{t:'Server Actions com o Supabase', h:`
<pre class="t">export async function matricular(turmaId: number, anterior: Estado, formData: FormData) {
  // 1. valida a entrada
  const alunoId = Number(formData.get("aluno_id"));
  if (!alunoId) return { ok: false, mensagem: "Escolha um aluno." };
  // 2. grava
  const { error } = await supabase.rpc("matricular", { p_aluno: alunoId, p_turma: turmaId });
  // 3. traduz o erro
  if (error?.code === "23505") return { ok: false, mensagem: "Aluno já matriculado nesta turma." };
  if (error) return { ok: false, mensagem: error.message };
  // 4. atualiza a tela
  revalidatePath(\`/coordenacao/turmas/\${turmaId}\`);
  return { ok: true, mensagem: "Matrícula feita." };
}</pre>`},
{t:'Por enquanto, a chave secreta', h:`
<p class="lead">Matrículas e notas estão com RLS ligado e sem políticas (aula 18). Até existir login, a coordenação usa um cliente com a <b>chave secreta</b>, que ignora o RLS.</p>
<div class="cards">
<div class="card"><b>Só no servidor</b><code>lib/supabase/admin.ts</code> com <code>import "server-only"</code> e <code>SUPABASE_SECRET_KEY</code> sem <code>NEXT_PUBLIC_</code>.</div>
<div class="card"><b>Por que é provisório</b>Com ela, nenhuma regra do banco protege os dados: um bug numa action pode alterar qualquer linha.</div>
<div class="card"><b>Aulas 20 e 21</b>As actions passam a usar o cliente com a sessão do usuário, e políticas decidem o que a coordenadora, o professor e o aluno podem fazer.</div>
</div>`}
],
resumo:['<code>insert</code>, <code>update</code>, <code>upsert</code> e <code>delete</code>; encadeie <code>.select()</code> para receber o resultado.','<code>update</code> e <code>delete</code> sempre com filtro; com RLS, linha invisível vira "0 linhas afetadas".','<code>ilike</code> para busca, <code>range</code> para página e <code>count: "exact"</code> para o total.','Códigos 23505, 23503, 23514 e P0001 viram mensagens claras na tela.','Operações que leem e gravam juntas vão para uma função SQL (transação, <code>for update</code>) chamada com <code>rpc</code>.','A chave secreta ignora o RLS: só no servidor e só até existir login.'],
oficinaIntro:`<p>A coordenação gerencia as turmas pelo Portal. O banco, os tipos e o cliente admin (chave secreta, só no servidor) já estão prontos. Faça a página da turma ler, matricular, cancelar e lançar notas, e a lista de alunos buscar e paginar.</p>`,
oficina:{rota:'/coordenacao/turmas/2', abrir:'app/(private)/coordenacao/turmas/[id]/page.tsx', arquivos:Object.assign({}, OF19_BASE, {'supabase/migrations/0004_funcoes.sql':`-- Tarefa 4: a função matricular\n`, 'app/actions/matriculas.ts':ACOES19_INI, 'app/(private)/coordenacao/turmas/[id]/page.tsx':TURMA19_INI, 'app/(private)/coordenacao/alunos/page.tsx':ALUNOS19_INI}),
sol:Object.assign({}, OF19_BASE, {'supabase/migrations/0004_funcoes.sql':MIG_FUNCOES, 'app/actions/matriculas.ts':ACOES19, 'app/(private)/coordenacao/turmas/[id]/page.tsx':TURMA19, 'app/(private)/coordenacao/alunos/page.tsx':ALUNOS19})},
pratica:[
{t:'Leia a turma', d:'Troque o objeto fixo por <code>.from("turmas").select("professor, vagas, disciplina:disciplinas(nome)").eq("id", id).maybeSingle()</code>. Se vier <code>null</code>, chame <code>notFound()</code>.', obs:'<code>maybeSingle()</code> devolve <code>null</code> sem erro quando não há linha; <code>single()</code> daria erro PGRST116.',
check: async t => { await t.ir('/coordenacao/turmas/2'); const ok = await t.esperar(() => /Banco de Dados/.test((t.$('h1') || {}).textContent || ''), 5000); const prof = /Carla Melo/.test(t.texto()) && /35 vagas/.test(t.texto()); await t.ir('/coordenacao/turmas/99'); await t.espera(300); const nf = /404|não existe|não encontrad/i.test(t.texto()); return t.ok(ok && prof && nf, 'Turma 2: h1 "Banco de Dados", Prof.ª Carla Melo e 35 vagas; turma 99 mostra a 404.'); }},
{t:'Liste as matrículas com aluno e notas', d:'Busque <code>.from("matriculas").select("id, aluno:alunos(nome, matricula), notas(p1, p2)").eq("turma_id", id).order("id")</code>.', obs:'<code>notas</code> vem como objeto, não como array: a chave de <code>notas</code> é a própria <code>matricula_id</code> (1:1).',
check: async t => { await t.ir('/coordenacao/turmas/2'); const ok = await t.esperar(() => t.$$('tbody tr').length === 4, 5000); const l = t.$$('tbody tr'); const ana = l[0] ? l[0].querySelector('input[name=p1]') : null; return t.ok(ok && /Ana Beatriz/.test(l[0].textContent) && /2026001/.test(l[0].textContent) && ana && ana.value === '6' && /4 de 35 vagas/.test(t.texto()), 'Turma 2 com 4 matrículas: Ana Beatriz (2026001) primeiro, com P1 = 6; "4 de 35 vagas".'); }},
{t:'Busque e pagine os alunos', d:'Em <code>/coordenacao/alunos</code>, use <code>.select("id, nome, matricula", { count: "exact" })</code>, <code>.range(inicio, inicio + POR_PAGINA - 1)</code> e, se houver busca, <code>.ilike("nome", \`%${busca}%\`)</code>. O total de páginas vem do <code>count</code>.', obs:'O banco devolve só 3 linhas por vez; o <code>count</code> traz o total sem baixar todos.',
check: async t => { await t.ir('/coordenacao/alunos'); await t.esperar(() => t.$$('li.aluno').length > 0, 5000); const p1 = t.$$('li.aluno').length === 3 && /Página 1 de 3/.test(t.texto()) && /Ana Beatriz/.test(t.$('li.aluno').textContent); await t.ir('/coordenacao/alunos?pagina=3'); await t.esperar(() => /Página 3 de 3/.test(t.texto()), 4000); const p3 = t.$$('li.aluno').length === 2 && /Heitor/.test(t.texto()); await t.ir('/coordenacao/alunos?busca=ar'); await t.esperar(() => t.$$('li.aluno').length > 0, 4000); const b = t.$$('li.aluno').map(x => x.textContent); const e = t.rede.ultima(x => /\/rest\/v1\/alunos/.test(x.url) && /ilike/.test(x.url)); return t.ok(p1 && p3 && b.length === 3 && /Página 1 de 1/.test(t.texto()) && e && /limit=3/.test(e.url), 'Página 1: 3 alunos de 3 páginas; página 3: Gabriela e Heitor; busca "ar": Carla, Elisa Martins e Heitor Araújo, com ilike e range na consulta.'); }},
{t:'Escreva a função matricular', d:'Em <code>0004_funcoes.sql</code>, crie <code>matricular(p_aluno bigint, p_turma bigint) returns bigint</code> em <code>plpgsql</code>: trava a turma com <code>select vagas ... for update</code>, dá <code>raise exception \'Turma lotada\'</code> se já estiver cheia, insere a matrícula e a linha de <code>notas</code>, e devolve o id da matrícula.', obs:'Teste na aba Banco: <code>select matricular(2, 4);</code> três vezes com alunos diferentes. Na quarta, Estatística (3 vagas) recusa.',
check: async t => { let id; try { id = (await t.sql('select matricular(2, 4) as id'))[0].id; } catch (e) { return t.ok(false, 'select matricular(2, 4) falhou: ' + e.message); } const notas = await t.sql('select count(*)::int as n from notas where matricula_id = $1', [id]); await t.sql('select matricular(3, 4); select matricular(4, 4)'); const cheia = await t.sqlErro('select matricular(5, 4)'); const total = await t.sql('select count(*)::int as n from matriculas where turma_id = 4'); return t.ok(notas[0].n === 1 && cheia && /Turma lotada/.test(cheia.msg) && total[0].n === 3, 'matricular cria a matrícula e a linha de notas; a 4ª matrícula em Estatística dá "Turma lotada" e não grava nada.'); }},
{t:'Matricule pela Server Action', d:'Em <code>matricular</code> (<code>app/actions/matriculas.ts</code>), chame <code>supabase.rpc("matricular", { p_aluno, p_turma })</code>. Se <code>error.code === "23505"</code>, devolva <b>Aluno já matriculado nesta turma.</b>; outro erro, <code>error.message</code>. Deu certo: <code>revalidatePath</code> da turma e <b>Matrícula feita.</b>', obs:'O formulário já usa <code>useActionState(matricular.bind(null, turmaId), ...)</code>.',
check: async t => { await t.ir('/coordenacao/turmas/2'); await t.esperar(() => t.$$('tbody tr').length === 4, 5000); await t.digitar('#aluno', '2'); await t.enviar(t.$('#aluno').closest('form')); const entrou = await t.esperar(() => t.$$('tbody tr').length === 5 && /Bruno Costa/.test(t.$('tbody').textContent), 4000); await t.digitar('#aluno', '1'); await t.enviar(t.$('#aluno').closest('form')); const rep = await t.esperar(() => /já matriculado/i.test((t.$('#mensagem') || {}).textContent || ''), 4000); const rpc = t.rede.ultima(x => /\/rest\/v1\/rpc\/matricular/.test(x.url)); return t.ok(entrou && rep && rpc && rpc.servidor, 'Matricular o Bruno na turma 2 funciona pelo rpc; a Ana de novo mostra "Aluno já matriculado nesta turma.".'); }},
{t:'Cancele uma matrícula', d:'Em <code>cancelarMatricula</code>, apague com <code>.from("matriculas").delete().eq("id", matriculaId)</code> e chame <code>revalidatePath</code>. A linha de <code>notas</code> vai junto (<code>on delete cascade</code>).', obs:'O botão já usa <code>cancelarMatricula.bind(null, m.id, id)</code>.',
check: async t => { await t.ir('/coordenacao/turmas/2'); await t.esperar(() => t.$('#matricula-7'), 5000); if (!t.$('#matricula-7')) return t.ok(false, 'Não achei a matrícula 7 (Elisa) na turma 2.'); const antes = t.$$('tbody tr').length; const b = [...t.$('#matricula-7').querySelectorAll('button')].find(x => /Cancelar/.test(x.textContent)); await t.clicar(b); const ok = await t.esperar(() => t.$$('tbody tr').length === antes - 1 && !t.$('#matricula-7'), 4000); const n = await t.sql('select (select count(*) from matriculas where id = 7)::int as m, (select count(*) from notas where matricula_id = 7)::int as n'); return t.ok(ok && n[0].m === 0 && n[0].n === 0, 'Cancelar a matrícula 7 (Elisa) apaga a matrícula e as notas dela.'); }},
{t:'Lance as notas', d:'Em <code>lancarNotas</code>, valide <code>p1</code> e <code>p2</code> (0 a 10, ou vazio) e grave com <code>.from("notas").update({ p1, p2 }).eq("matricula_id", matriculaId)</code>. Campo vazio vira <code>null</code>.', obs:'Erro de banco aqui é inesperado: <code>throw new Error(error.message)</code> leva para o <code>error.tsx</code>.',
check: async t => { await t.ir('/coordenacao/turmas/2'); await t.esperar(() => t.$('#matricula-5'), 5000); const l = t.$('#matricula-5'); if (!l) return t.ok(false, 'Não achei a matrícula 5 (Carla) na turma 2.'); await t.digitar(l.querySelector('input[name=p1]'), '9.5'); await t.digitar(l.querySelector('input[name=p2]'), ''); await t.enviar(l.querySelector('form')); await t.espera(1500); const r = await t.sql('select p1::float as p1, p2 from notas where matricula_id = 5'); return t.ok(r[0] && r[0].p1 === 9.5 && r[0].p2 === null, 'Salvar 9,5 e vazio na Carla grava p1 = 9.5 e p2 = null (veio ' + JSON.stringify(r[0]) + ').'); }}
],
quiz:[
{q:'O que <code>.insert({...}).select().single()</code> devolve em <code>data</code>?', ops:['null','O objeto inserido, com o id gerado','Um array vazio','O número de linhas'], ok:1, exp:'Sem select(), o insert não devolve as linhas; com single(), vem um objeto em vez de array.'},
{q:'Por que <code>update</code> e <code>delete</code> precisam de filtro?', ops:['Senão dão erro de sintaxe','Senão afetam todas as linhas que o papel enxerga','Por causa do TypeScript','Não precisam'], ok:1, exp:'Um update sem eq() muda a tabela inteira (dentro do que o RLS permitir).'},
{q:'Qual a diferença entre <code>upsert</code> e <code>insert</code>?', ops:['Nenhuma','upsert atualiza quando a chave já existe; insert daria erro 23505','upsert é mais rápido','insert não aceita arrays'], ok:1, exp:'Com onConflict, você escolhe qual coluna única decide se é atualização.'},
{q:'Para a página 2 com 10 itens por página, use:', ops:['.limit(20)','.range(10, 19)','.range(2, 10)','.offset(2)'], ok:1, exp:'range(início, fim) é inclusivo nos dois lados e começa em 0.'},
{q:'<code>{ count: "exact" }</code> no select serve para:', ops:['Contar as colunas','Trazer o total de linhas que casam com o filtro, mesmo com range','Limitar a 1 linha','Ordenar'], ok:1, exp:'Com o total, dá para calcular quantas páginas existem.'},
{q:'O insert falhou com <code>error.code === "23505"</code>. Significa:', ops:['Erro de rede','Violou um unique (ex.: matrícula repetida)','Tabela não existe','Sem permissão'], ok:1, exp:'error.message traz o nome da restrição, como alunos_matricula_key.'},
{q:'Por que a matrícula com limite de vagas vai para uma função SQL?', ops:['Para ficar mais curta','Para contar e inserir na mesma transação, com a turma travada, sem brecha entre as duas','Porque o Supabase não tem insert','Para esconder a tabela'], ok:1, exp:'Duas chamadas separadas permitem que outra pessoa pegue a vaga entre a contagem e o insert.'},
{q:'Como chamar a função <code>matricular</code> pelo cliente?', ops:['supabase.from("matricular")','supabase.rpc("matricular", { p_aluno, p_turma })','fetch("/matricular")','supabase.sql("matricular")'], ok:1, exp:'rpc chama funções do schema public com argumentos nomeados.'}
],
prog:[
{t:'Notas com upsert', enun:'Escreva uma action <code>salvarNotas(matriculaId, p1, p2)</code> que grava com <code>upsert</code>: cria a linha de notas se ainda não existir e atualiza se já existir.', dica:'<code>.upsert({ matricula_id, p1, p2 }, { onConflict: "matricula_id" })</code>. Para testar, apague a linha de notas da matrícula 1 na aba Banco e rode de novo.',
coment:'Útil quando a linha pode ou não existir: uma chamada só, sem "buscar para ver se existe".',
arq:LAB19(`import { criarClienteAdmin } from "@/lib/supabase/admin";

export default async function Pagina() {
  const supabase = criarClienteAdmin();
  await supabase.from("notas").delete().eq("matricula_id", 1);           // some com a linha
  const a = await supabase.from("notas").upsert({ matricula_id: 1, p1: 7, p2: 8 }, { onConflict: "matricula_id" }).select().single();
  const b = await supabase.from("notas").upsert({ matricula_id: 1, p1: 10, p2: 8 }, { onConflict: "matricula_id" }).select().single();
  return (
    <main className="space-y-2 p-8 font-mono text-sm">
      <p>1º upsert (criou): {JSON.stringify(a.data)}</p>
      <p>2º upsert (atualizou): {JSON.stringify(b.data)}</p>
    </main>
  );
}
`)},
{t:'Busca em dois campos com or', enun:'Faça uma busca que encontre o texto no nome <b>ou</b> no e-mail do aluno, ignorando maiúsculas.', dica:'<code>.or(\`nome.ilike.%${t}%,email.ilike.%${t}%\`)</code>. Cuidado com vírgulas no texto digitado: elas separam as condições.',
coment:'"gabi" acha a Gabriela pelo e-mail (gabi@...), mesmo que o nome não contenha "gabi".',
arq:LAB19(`import { criarClienteAdmin } from "@/lib/supabase/admin";

export default async function Pagina({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  const texto = (typeof sp.q === "string" ? sp.q : "gabi").replace(/[,()]/g, "");
  const supabase = criarClienteAdmin();
  const { data } = await supabase
    .from("alunos")
    .select("nome, email")
    .or(\`nome.ilike.%\${texto}%,email.ilike.%\${texto}%\`)
    .order("nome");
  return (
    <main className="p-8">
      <form><input name="q" defaultValue={texto} className="rounded border px-2" /></form>
      <ul>{data?.map((a) => <li key={a.email}>{a.nome} · {a.email}</li>)}</ul>
    </main>
  );
}
`)}
],
desafio:{titulo:'Cadastro de alunos completo', rota:'/coordenacao/alunos', abrir:'app/actions/alunos.ts',
enun:`<p>As páginas de lista, novo e editar já estão prontas. Escreva as Server Actions em <code>app/actions/alunos.ts</code>, usando o cliente admin:</p>
<p><code>criarAluno(anterior, formData)</code>: valida com Zod (nome com 3+ letras, e-mail válido), insere e, deu certo, <code>revalidatePath</code> e <code>redirect("/coordenacao/alunos")</code>. Erros do banco viram mensagens: matrícula repetida → <b>Matrícula já cadastrada.</b>; e-mail repetido → <b>E-mail já cadastrado.</b>; matrícula fora do formato (check) → <b>A matrícula precisa ter 7 dígitos.</b></p>
<p><code>atualizarAluno(id, anterior, formData)</code>: mesma validação e mensagens, com <code>update().eq("id", id)</code>. <code>excluirAluno(id)</code>: apaga (as matrículas vão junto).</p>`,
arquivos:Object.assign({}, D19_BASE, {'app/actions/alunos.ts':ACOES_ALUNOS_INI}),
sol:Object.assign({}, D19_BASE, {'app/actions/alunos.ts':ACOES_ALUNOS}),
req:[
{t:'Criar aluno e voltar para a lista', check: async t => { await t.ir('/coordenacao/alunos/novo'); await t.esperar(() => t.$('#nome'), 4000); await t.digitar('#nome', 'Iara Melo'); await t.digitar('#matricula', '2026009'); await t.digitar('#email', 'iara@profjon.com.br'); await t.enviar(t.$('#nome').closest('form')); const ok = await t.esperar(() => t.rota() === '/coordenacao/alunos' && /Iara Melo/.test(t.texto()), 5000); const r = await t.sql("select count(*)::int as n from alunos where matricula = '2026009'"); return t.ok(ok && r[0].n === 1 && /\(9\)/.test((t.$('#total') || {}).textContent || ''), 'Salvar Iara Melo (2026009) grava no banco e volta para a lista, agora com 9 alunos.'); }},
{t:'Validação com Zod', check: async t => { await t.ir('/coordenacao/alunos/novo'); await t.esperar(() => t.$('#nome'), 4000); const n0 = t.rede.log().length; await t.digitar('#nome', 'Iara Melo'); await t.digitar('#matricula', '2026019'); await t.digitar('#email', 'iara-sem-arroba'); await t.enviar(t.$('#nome').closest('form')); const msg = await t.esperar(() => /E-mail inválido/i.test((t.$('#mensagem') || {}).textContent || ''), 4000); const ins = t.rede.log().slice(n0).some(x => x.metodo === 'POST' && /\/rest\/v1\/alunos/.test(x.url)); return t.ok(msg && !ins, 'E-mail sem @ mostra "E-mail inválido." e nada é enviado ao banco.'); }},
{t:'Erros do banco viram mensagens', check: async t => { const tenta = async (m, e) => { await t.ir('/coordenacao/alunos/novo'); await t.esperar(() => t.$('#nome'), 4000); await t.digitar('#nome', 'Teste Silva'); await t.digitar('#matricula', m); await t.digitar('#email', e); await t.enviar(t.$('#nome').closest('form')); await t.esperar(() => (t.$('#mensagem') || {}).textContent, 4000); return (t.$('#mensagem') || {}).textContent || ''; }; const a = await tenta('2026001', 'novo1@profjon.com.br'); const b = await tenta('2026091', 'ana@profjon.com.br'); const c = await tenta('12', 'novo2@profjon.com.br'); const n = []; if (!/Matrícula já cadastrada/.test(a)) n.push('matrícula repetida'); if (!/E-mail já cadastrado/.test(b)) n.push('e-mail repetido'); if (!/7 dígitos/.test(c)) n.push('matrícula "12"'); return t.ok(!n.length, 'Mensagem errada para: ' + n.join(', ')); }},
{t:'Editar aluno', check: async t => { await t.ir('/coordenacao/alunos/2'); await t.esperar(() => t.$('#nome') && t.$('#nome').value, 4000); await t.digitar('#nome', 'Bruno Costa Lima'); await t.enviar(t.$('#nome').closest('form')); const ok = await t.esperar(() => t.rota() === '/coordenacao/alunos' && /Bruno Costa Lima/.test(t.texto()), 5000); const r = await t.sql('select nome from alunos where id = 2'); return t.ok(ok && r[0].nome === 'Bruno Costa Lima', 'Editar o aluno 2 para "Bruno Costa Lima" grava e volta para a lista.'); }},
{t:'Excluir aluno leva as matrículas', check: async t => { await t.ir('/coordenacao/alunos'); await t.esperar(() => t.$$('li.aluno').length >= 8, 5000); const li = t.$$('li.aluno').find(x => /Heitor/.test(x.textContent)); if (!li) return t.ok(false, 'Não achei o Heitor na lista.'); await t.clicar([...li.querySelectorAll('button')].find(b => /Excluir/.test(b.textContent))); const ok = await t.esperar(() => !/Heitor/.test(t.texto()), 4000); const r = await t.sql('select (select count(*) from alunos where id = 8)::int as a, (select count(*) from matriculas where aluno_id = 8)::int as m'); return t.ok(ok && r[0].a === 0 && r[0].m === 0, 'Excluir o Heitor apaga o aluno e as matrículas dele.'); }},
{t:'Nenhum erro de TypeScript', check: async t => t.ok(t.erros().length === 0 && !t.temErroDeExecucao(), 'Ainda há erros na aba Problemas.')}
]},
projeto:{versao:'V6.0',
intro:`<p>Fecha a <b>V6.0</b>: matrículas, notas e frequência gravadas de verdade no PostgreSQL. Por enquanto pelo cliente admin; nas aulas 20 e 21, com login e permissões.</p>`,
lab:{rota:'/coordenacao/turmas/2', arquivos:[{n:'supabase/migrations/0001_academico.sql', c:MIG_ACADEMICO},{n:'supabase/migrations/0003_rls.sql', c:MIG18_RLS},{n:'supabase/seed.sql', c:SEED},{n:'src/types/database.ts', c:DB19},{n:'src/lib/supabase/admin.ts', c:SUPA_ADMIN},{n:'.env.local', c:ENV_SUPA_ADMIN}]},
passos:[
{t:'Função de matrícula', cmd:`npx supabase migration new funcoes
npx supabase db reset
npm run tipos`, arq:[{n:'supabase/migrations/<data>_funcoes.sql', c:MIG_FUNCOES}]},
{t:'Cliente admin provisório', arq:[{n:'src/lib/supabase/admin.ts', c:SUPA_ADMIN}]},
{t:'Actions de matrícula', arq:[{n:'src/app/actions/matriculas.ts', c:ACOES19},{n:'src/components/turmas/FormMatricula.tsx', c:FORM_MATRICULA}]},
{t:'Página da turma na coordenação', arq:[{n:'src/app/(private)/coordenacao/turmas/[id]/page.tsx', c:TURMA19.replace('@/components/FormMatricula', '@/components/turmas/FormMatricula')}]},
{t:'Alunos: busca, paginação e cadastro', arq:[{n:'src/app/(private)/coordenacao/alunos/page.tsx', c:ALUNOS19},{n:'src/app/actions/alunos.ts', c:ACOES_ALUNOS},{n:'src/components/forms/FormAluno.tsx', c:FORM_ALUNO}], depois:'<p>As páginas <code>novo</code> e <code>[id]</code> do desafio completam o CRUD. O <code>CadastroAlunos</code> local da aula 08 pode ser apagado.</p>'},
{t:'Feche a V6.0', cmd:`npm run lint
npm run build
git add .
git commit -m "Aula 19: CRUD de matrículas, notas e alunos no Supabase"
git tag v6.0
git push --follow-tags`}
],
checklist:['Função <code>matricular</code> numa migration, com <code>for update</code> e "Turma lotada"','Página da turma lendo com <code>maybeSingle</code> e relações','Matricular por <code>rpc</code>, cancelar com <code>delete</code> e lançar notas com <code>update</code>','Lista de alunos com <code>ilike</code>, <code>range</code> e <code>count</code>','Erros 23505 e 23514 traduzidos na tela','Tag <code>v6.0</code> no GitHub'],
commit:`git add .
git commit -m "Aula 19: persistência real"
git push`}
});

/* Aula 20 — Autenticação e sessões */
const COLS_PERFIS = {perfis:[['id', 'string'], ['nome', 'string'], ['papel', 'string', 0, 1], ['aluno_id', 'number', 1]]};
const FKS_PERFIS = {perfis:[['aluno_id', 'alunos', true]]};
const DB20 = tiposDb({cols:COLS_PERFIS, fks:FKS_PERFIS, funcoes:{matricular:{args:[['p_aluno', 'number'], ['p_turma', 'number']], ret:'number'}}});
const MIG_PERFIS_BASE = `-- Perfis: um por usuário do Supabase Auth
create table perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null,
  papel text not null default 'aluno' check (papel in ('coordenador', 'professor', 'aluno')),
  aluno_id bigint unique references alunos (id) on delete set null
);

alter table perfis enable row level security;
create policy "cada um lê o próprio perfil" on perfis
  for select to authenticated using (id = auth.uid());
`;
const MIG_PERFIS_TRIGGER = `
-- Toda conta nova ganha um perfil. A função roda como dona da tabela (security definer),
-- porque quem está se cadastrando ainda não tem permissão para inserir em perfis.
create function public.criar_perfil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.perfis (id, nome, aluno_id)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nome', split_part(new.email, '@', 1)),
    (select a.id from public.alunos a where lower(a.email) = lower(new.email))
  );
  return new;
end;
$$;

create trigger ao_criar_usuario
  after insert on auth.users
  for each row execute function public.criar_perfil();
`;
const MIG_PERFIS = MIG_PERFIS_BASE + MIG_PERFIS_TRIGGER;
const SEED_AUTH = `
-- Usuários de teste. Senha de todos: portal123
insert into auth.users (id, email, encrypted_password, raw_user_meta_data) values
  ('c0000000-0000-4000-8000-000000000001', 'coordenacao@profjon.com.br', crypt('portal123', gen_salt('bf')), '{"nome": "Marta Coordenadora"}'),
  ('b0000000-0000-4000-8000-000000000001', 'jonas@profjon.com.br', crypt('portal123', gen_salt('bf')), '{"nome": "Prof. Jonas Lima"}'),
  ('b0000000-0000-4000-8000-000000000002', 'carla.melo@profjon.com.br', crypt('portal123', gen_salt('bf')), '{"nome": "Prof.ª Carla Melo"}'),
  ('a0000000-0000-4000-8000-000000000001', 'ana@profjon.com.br', crypt('portal123', gen_salt('bf')), '{"nome": "Ana Beatriz"}'),
  ('a0000000-0000-4000-8000-000000000003', 'carla@profjon.com.br', crypt('portal123', gen_salt('bf')), '{"nome": "Carla Dias"}');

update perfis set papel = 'coordenador' where id = 'c0000000-0000-4000-8000-000000000001';
update perfis set papel = 'professor' where id in ('b0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000002');
`;
const SUPA_PROXY = `import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";

// Lê a sessão dos cookies da requisição e, se o token for renovado, devolve os cookies novos na resposta.
export async function atualizarSessao(request: NextRequest) {
  let resposta = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (lista) => {
          lista.forEach(({ name, value }) => request.cookies.set(name, value));
          resposta = NextResponse.next({ request });
          lista.forEach(({ name, value, options }) => resposta.cookies.set(name, value, options));
        },
      },
    },
  );

  // Não coloque nada entre o createServerClient e o getClaims: é aqui que a sessão é validada e renovada.
  const { data } = await supabase.auth.getClaims();
  return { resposta, claims: data?.claims ?? null };
}
`;
const PROXY20 = `import { NextResponse, type NextRequest } from "next/server";
import { atualizarSessao } from "@/lib/supabase/proxy";

const PRIVADAS = ["/coordenacao", "/professor", "/aluno"];

export async function proxy(request: NextRequest) {
  const { resposta, claims } = await atualizarSessao(request);
  const caminho = request.nextUrl.pathname;

  if (!claims && PRIVADAS.some((p) => caminho.startsWith(p))) {
    const entrar = new URL("/entrar", request.url);
    entrar.searchParams.set("de", caminho);
    return NextResponse.redirect(entrar);
  }

  return resposta; // sempre devolva esta resposta: ela carrega os cookies da sessão
}

// Roda em tudo, menos arquivos estáticos: assim a sessão é renovada em qualquer página.
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
`;
const LIB_PERFIL = (comPapel) => `import "server-only";
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";

export type Papel = "coordenador" | "professor" | "aluno";

export const AREA: Record<Papel, string> = {
  coordenador: "/coordenacao",
  professor: "/professor",
  aluno: "/aluno",
};

// Quem está logado e qual o perfil dele. null se ninguém.
export async function obterPerfil() {
  const supabase = await criarClienteServidor();
  const { data: { user } } = await supabase.auth.getUser(); // confere o token no Supabase Auth
  if (!user) return null;
  const { data: perfil } = await supabase.from("perfis").select("id, nome, papel, aluno_id").eq("id", user.id).single();
  if (!perfil) return null;
  return { ...perfil, papel: perfil.papel as Papel, email: user.email ?? "" };
}

// Usada no topo de cada área: sem login vai para /entrar${comPapel ? '; com outro papel, para a própria área' : ''}.
export async function exigirPerfil(papel: Papel) {
  const perfil = await obterPerfil();
  if (!perfil) redirect("/entrar");
${comPapel ? '  if (perfil.papel !== papel) redirect(AREA[perfil.papel]);\n' : '  void papel; // Tarefa 6: mande cada perfil para a própria área\n'}  return perfil;
}
`;
const ACOES_AUTH_INI = `"use server";

import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AREA, type Papel } from "@/lib/perfil";

export interface EstadoAuth {
  mensagem?: string;
}

// Tarefa 2
export async function cadastrar(_anterior: EstadoAuth, formData: FormData): Promise<EstadoAuth> {
  void formData;
  return { mensagem: "Cadastro ainda não implementado." };
}

// Tarefa 3
export async function entrar(_anterior: EstadoAuth, formData: FormData): Promise<EstadoAuth> {
  void formData;
  return { mensagem: "Login ainda não implementado." };
}

// Tarefa 4
export async function sair(): Promise<void> {}

// Tarefa 7
export async function pedirNovaSenha(_anterior: EstadoAuth, formData: FormData): Promise<EstadoAuth> {
  void formData;
  return { mensagem: "Ainda não implementado." };
}

// Tarefa 7
export async function redefinirSenha(_anterior: EstadoAuth, formData: FormData): Promise<EstadoAuth> {
  void formData;
  return { mensagem: "Ainda não implementado." };
}

void redirect;
void criarClienteServidor;
void AREA;
export type { Papel };
`;
const ACOES_AUTH = `"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AREA, type Papel } from "@/lib/perfil";

export interface EstadoAuth {
  mensagem?: string;
}

const cadastroSchema = z.object({
  nome: z.string().trim().min(3, "Digite o nome completo."),
  email: z.email("E-mail inválido."),
  senha: z.string().min(6, "A senha precisa de pelo menos 6 caracteres."),
});

export async function cadastrar(_anterior: EstadoAuth, formData: FormData): Promise<EstadoAuth> {
  const r = cadastroSchema.safeParse(Object.fromEntries(formData));
  if (!r.success) return { mensagem: r.error.issues[0].message };

  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.signUp({
    email: r.data.email,
    password: r.data.senha,
    options: { data: { nome: r.data.nome } }, // vai para raw_user_meta_data: o trigger usa no perfil
  });
  if (error) {
    if (error.code === "user_already_exists") return { mensagem: "E-mail já cadastrado." };
    if (error.code === "weak_password") return { mensagem: "A senha precisa de pelo menos 6 caracteres." };
    return { mensagem: "Não foi possível criar a conta." };
  }
  redirect("/aluno"); // contas novas são de aluno; a coordenação promove professores
}

async function areaDoUsuario(): Promise<string> {
  const supabase = await criarClienteServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return "/entrar";
  const { data: perfil } = await supabase.from("perfis").select("papel").eq("id", user.id).single();
  return AREA[(perfil?.papel ?? "aluno") as Papel];
}

export async function entrar(_anterior: EstadoAuth, formData: FormData): Promise<EstadoAuth> {
  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("senha") ?? ""),
  });
  // Mensagem genérica de propósito: não diga se foi o e-mail ou a senha que errou.
  if (error) return { mensagem: "E-mail ou senha incorretos." };

  const de = String(formData.get("de") ?? "");
  redirect(de.startsWith("/") && !de.startsWith("//") ? de : await areaDoUsuario());
}

export async function sair(): Promise<void> {
  const supabase = await criarClienteServidor();
  await supabase.auth.signOut();
  redirect("/entrar");
}

export async function pedirNovaSenha(_anterior: EstadoAuth, formData: FormData): Promise<EstadoAuth> {
  const supabase = await criarClienteServidor();
  await supabase.auth.resetPasswordForEmail(String(formData.get("email") ?? ""), {
    redirectTo: \`\${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/redefinir-senha\`,
  });
  // A mesma resposta exista ou não a conta: ninguém descobre quais e-mails estão cadastrados.
  return { mensagem: "Se o e-mail estiver cadastrado, enviamos um link para redefinir a senha." };
}

export async function redefinirSenha(_anterior: EstadoAuth, formData: FormData): Promise<EstadoAuth> {
  const senha = String(formData.get("senha") ?? "");
  if (senha.length < 6) return { mensagem: "A senha precisa de pelo menos 6 caracteres." };

  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.updateUser({ password: senha });
  if (error) return { mensagem: "O link expirou. Peça outro." };
  redirect(await areaDoUsuario());
}
`;
const FORM_AUTH = `"use client";

import { useActionState } from "react";
import type { EstadoAuth } from "@/app/actions/auth";

interface Campo { nome: string; rotulo: string; tipo?: string }

// Um formulário genérico para entrar, cadastrar, pedir e redefinir senha.
export function FormAuth({ acao, campos, botao, extras }: {
  acao: (anterior: EstadoAuth, formData: FormData) => Promise<EstadoAuth>;
  campos: Campo[];
  botao: string;
  extras?: Record<string, string>;
}) {
  const [estado, enviar, pendente] = useActionState(acao, {});
  return (
    <form action={enviar} className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
      {Object.entries(extras ?? {}).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {campos.map((c) => (
        <label key={c.nome} className="block text-sm">
          {c.rotulo}
          <input id={c.nome} name={c.nome} type={c.tipo ?? "text"} className="mt-1 w-full rounded-lg border px-3 py-2" />
        </label>
      ))}
      <button disabled={pendente} className="w-full rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50">
        {pendente ? "Aguarde…" : botao}
      </button>
      {estado.mensagem && <p id="mensagem" role="status" className="text-sm">{estado.mensagem}</p>}
    </form>
  );
}
`;
const PAG_ENTRAR = `import Link from "next/link";
import { FormAuth } from "@/components/FormAuth";
import { entrar } from "@/app/actions/auth";

export default async function Entrar({ searchParams }: PageProps<"/entrar">) {
  const { de } = await searchParams;
  return (
    <main className="mx-auto max-w-sm space-y-4 p-8">
      <h1 className="text-2xl font-bold">Entrar no Portal</h1>
      <FormAuth acao={entrar} botao="Entrar" extras={typeof de === "string" ? { de } : {}}
        campos={[{ nome: "email", rotulo: "E-mail", tipo: "email" }, { nome: "senha", rotulo: "Senha", tipo: "password" }]} />
      <p className="text-sm"><Link href="/cadastro" className="text-blue-700">Criar conta</Link> · <Link href="/esqueci" className="text-blue-700">Esqueci a senha</Link></p>
    </main>
  );
}
`;
const PAG_CADASTRO = `import { FormAuth } from "@/components/FormAuth";
import { cadastrar } from "@/app/actions/auth";

export default function Cadastro() {
  return (
    <main className="mx-auto max-w-sm space-y-4 p-8">
      <h1 className="text-2xl font-bold">Criar conta</h1>
      <FormAuth acao={cadastrar} botao="Criar conta"
        campos={[{ nome: "nome", rotulo: "Nome" }, { nome: "email", rotulo: "E-mail", tipo: "email" }, { nome: "senha", rotulo: "Senha", tipo: "password" }]} />
    </main>
  );
}
`;
const PAG_ESQUECI = `import { FormAuth } from "@/components/FormAuth";
import { pedirNovaSenha } from "@/app/actions/auth";

export default function Esqueci() {
  return (
    <main className="mx-auto max-w-sm space-y-4 p-8">
      <h1 className="text-2xl font-bold">Esqueci a senha</h1>
      <FormAuth acao={pedirNovaSenha} botao="Enviar link" campos={[{ nome: "email", rotulo: "E-mail", tipo: "email" }]} />
    </main>
  );
}
`;
const PAG_REDEFINIR = `import { FormAuth } from "@/components/FormAuth";
import { redefinirSenha } from "@/app/actions/auth";

export default function RedefinirSenha() {
  return (
    <main className="mx-auto max-w-sm space-y-4 p-8">
      <h1 className="text-2xl font-bold">Nova senha</h1>
      <FormAuth acao={redefinirSenha} botao="Salvar senha" campos={[{ nome: "senha", rotulo: "Nova senha", tipo: "password" }]} />
    </main>
  );
}
`;
const ROTA_CONFIRM = `import type { NextRequest } from "next/server";
import { redirect } from "next/navigation";
import type { EmailOtpType } from "@supabase/supabase-js";
import { criarClienteServidor } from "@/lib/supabase/server";

// O link do e-mail traz um token. Trocamos por uma sessão (cookie) e seguimos para "next".
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const token_hash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;
  const next = params.get("next") ?? "/";

  if (token_hash && type) {
    const supabase = await criarClienteServidor();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash });
    if (!error) redirect(next);
  }
  redirect("/entrar?erro=link-invalido");
}
`;
const AREA_PAGE = (papel, titulo) => `import { exigirPerfil } from "@/lib/perfil";
import { sair } from "@/app/actions/auth";

export default async function Area() {
  const perfil = await exigirPerfil("${papel}");
  return (
    <main className="mx-auto max-w-2xl space-y-3 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Olá, {perfil.nome}</h1>
        <form action={sair}><button className="rounded border px-3 py-1 text-sm">Sair</button></form>
      </header>
      <p id="area" className="text-slate-600">${titulo}</p>
    </main>
  );
}
`;
const INICIO20 = `import Link from "next/link";

export default function Inicio() {
  return (
    <main className="mx-auto max-w-md space-y-3 p-8">
      <h1 className="text-2xl font-bold">Portal Acadêmico</h1>
      <nav className="flex flex-col gap-1 text-blue-700">
        <Link href="/entrar">Entrar</Link>
        <Link href="/cadastro">Criar conta</Link>
        <Link href="/coordenacao">Coordenação</Link>
        <Link href="/professor">Professor</Link>
        <Link href="/aluno">Aluno</Link>
      </nav>
      <p className="text-sm text-slate-500">Usuários de teste (senha portal123): coordenacao@, jonas@ e ana@profjon.com.br</p>
    </main>
  );
}
`;
const OF20_BASE = {'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, '.env.local':ENV_SUPA, 'supabase/migrations/0001_academico.sql':MIG_ACADEMICO, 'supabase/migrations/0003_rls.sql':MIG18_RLS, 'supabase/seed.sql':SEED + SEED_AUTH, 'types/database.ts':DB20, 'lib/supabase/server.ts':SUPA_SERVER, 'lib/supabase/proxy.ts':SUPA_PROXY, 'components/FormAuth.tsx':FORM_AUTH, 'app/page.tsx':INICIO20, 'app/entrar/page.tsx':PAG_ENTRAR, 'app/cadastro/page.tsx':PAG_CADASTRO, 'app/esqueci/page.tsx':PAG_ESQUECI, 'app/redefinir-senha/page.tsx':PAG_REDEFINIR, 'app/auth/confirm/route.ts':ROTA_CONFIRM, 'app/(private)/coordenacao/page.tsx':AREA_PAGE('coordenador', 'Área da coordenação'), 'app/(private)/professor/page.tsx':AREA_PAGE('professor', 'Área do professor'), 'app/(private)/aluno/page.tsx':AREA_PAGE('aluno', 'Área do aluno')};

/* desafio: meu perfil */
const MIG_PERFIL_UPDATE = `-- Cada usuário pode alterar o próprio perfil (mas não o papel: ver o trigger abaixo)
create policy "cada um altera o próprio perfil" on perfis
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Ninguém se promove sozinho: só quem ignora o RLS (a coordenação, pelo servidor) muda o papel.
create function public.impedir_troca_de_papel() returns trigger language plpgsql as $$
begin
  if new.papel <> old.papel and current_user = 'authenticated' then
    raise exception 'Você não pode alterar o próprio papel';
  end if;
  return new;
end;
$$;
create trigger proteger_papel before update on perfis
  for each row execute function public.impedir_troca_de_papel();
`;
const ACOES_PERFIL = `"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";

export interface EstadoPerfil {
  ok: boolean;
  mensagem?: string;
}

export async function alterarNome(_anterior: EstadoPerfil, formData: FormData): Promise<EstadoPerfil> {
  const r = z.string().trim().min(3).safeParse(formData.get("nome"));
  if (!r.success) return { ok: false, mensagem: "Digite o nome completo." };

  const supabase = await criarClienteServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, mensagem: "Entre de novo." };

  const { error } = await supabase.from("perfis").update({ nome: r.data }).eq("id", user.id);
  if (error) return { ok: false, mensagem: "Não foi possível salvar." };
  revalidatePath("/", "layout");
  return { ok: true, mensagem: "Nome atualizado." };
}

export async function trocarSenha(_anterior: EstadoPerfil, formData: FormData): Promise<EstadoPerfil> {
  const atual = String(formData.get("atual") ?? "");
  const nova = String(formData.get("nova") ?? "");
  if (nova.length < 6) return { ok: false, mensagem: "A nova senha precisa de pelo menos 6 caracteres." };

  const supabase = await criarClienteServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) return { ok: false, mensagem: "Entre de novo." };

  // Confirma a senha atual antes de trocar: protege quem deixou o computador aberto.
  const { error: erroAtual } = await supabase.auth.signInWithPassword({ email: user.email, password: atual });
  if (erroAtual) return { ok: false, mensagem: "Senha atual incorreta." };

  const { error } = await supabase.auth.updateUser({ password: nova });
  if (error) return { ok: false, mensagem: "Não foi possível trocar a senha." };
  return { ok: true, mensagem: "Senha alterada." };
}
`;
const FORM_PERFIL = `"use client";

import { useActionState } from "react";
import { alterarNome, trocarSenha, type EstadoPerfil } from "@/app/actions/perfil";

export function FormsPerfil({ nome }: { nome: string }) {
  const [eNome, acaoNome] = useActionState(alterarNome, { ok: false } as EstadoPerfil);
  const [eSenha, acaoSenha] = useActionState(trocarSenha, { ok: false } as EstadoPerfil);
  return (
    <div className="space-y-4">
      <form action={acaoNome} className="space-y-2 rounded-xl bg-white p-4 shadow-sm">
        <input id="nome" name="nome" defaultValue={nome} className="w-full rounded-lg border px-3 py-2" />
        <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Salvar nome</button>
        {eNome.mensagem && <p id="msg-nome" className="text-sm">{eNome.mensagem}</p>}
      </form>
      <form action={acaoSenha} className="space-y-2 rounded-xl bg-white p-4 shadow-sm">
        <input id="atual" name="atual" type="password" placeholder="Senha atual" className="w-full rounded-lg border px-3 py-2" />
        <input id="nova" name="nova" type="password" placeholder="Nova senha" className="w-full rounded-lg border px-3 py-2" />
        <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Trocar senha</button>
        {eSenha.mensagem && <p id="msg-senha" className="text-sm">{eSenha.mensagem}</p>}
      </form>
    </div>
  );
}
`;
const PAG_PERFIL_INI = `// Desafio: mostre o e-mail e o nome de quem está logado e os formulários de FormsPerfil.
export default async function MeuPerfil() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <h1 className="text-2xl font-bold">Meu perfil</h1>
    </main>
  );
}
`;
const PAG_PERFIL = `import { redirect } from "next/navigation";
import { obterPerfil } from "@/lib/perfil";
import { FormsPerfil } from "@/components/FormsPerfil";

export default async function MeuPerfil() {
  const perfil = await obterPerfil();
  if (!perfil) redirect("/entrar");
  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <h1 className="text-2xl font-bold">Meu perfil</h1>
      <p id="email" className="text-slate-600">{perfil.email} · {perfil.papel}</p>
      <FormsPerfil nome={perfil.nome} />
    </main>
  );
}
`;
const CABECALHO = `import Link from "next/link";
import { obterPerfil } from "@/lib/perfil";
import { sair } from "@/app/actions/auth";

export async function Cabecalho() {
  const perfil = await obterPerfil();
  return (
    <header className="flex items-center justify-between border-b bg-white px-6 py-3">
      <Link href="/" className="font-bold">Portal Acadêmico</Link>
      {perfil ? (
        <div className="flex items-center gap-3 text-sm">
          <Link href="/perfil" id="usuario">{perfil.nome}</Link>
          <form action={sair}><button className="rounded border px-2 py-1">Sair</button></form>
        </div>
      ) : (
        <Link href="/entrar" className="text-sm text-blue-700">Entrar</Link>
      )}
    </header>
  );
}
`;
const LAYOUT_CABECALHO = `import type { Metadata } from "next";
import "./globals.css";
import { Cabecalho } from "@/components/Cabecalho";

export const metadata: Metadata = { title: "Portal Acadêmico" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-100 text-slate-900">
        <Cabecalho />
        {children}
      </body>
    </html>
  );
}
`;
const PROXY_D20 = PROXY20.replace('const PRIVADAS = ["/coordenacao", "/professor", "/aluno"];', 'const PRIVADAS = ["/coordenacao", "/professor", "/aluno", "/perfil"];');
const D20_BASE = Object.assign({}, OF20_BASE, {'supabase/migrations/0005_perfis.sql':MIG_PERFIS, 'lib/perfil.ts':LIB_PERFIL(true), 'app/actions/auth.ts':ACOES_AUTH, 'components/FormsPerfil.tsx':FORM_PERFIL});

MODS.push({
id:'auth', n:20, u:5, curto:'Autenticação',
titulo:'Autenticação e sessões',
sub:'Supabase Auth, cadastro, login, logout, recuperação de senha, cookies, tokens e proxy',
slides:[
{t:'Como identificar usuários?', h:`
<div class="problema"><b>O problema</b>Até aqui o "login" era um cookie <code>perfil=professor</code> que qualquer um escreve no DevTools, e a coordenação usa a chave secreta para tudo. O Portal precisa saber, com segurança, <b>quem</b> está do outro lado: para mostrar o boletim certo e para o banco aplicar as regras de cada um.</div>
<p class="lead">O <b>Supabase Auth</b> guarda os usuários (<code>auth.users</code>), confere senhas e emite um <b>token assinado</b> (JWT). O <code>@supabase/ssr</code> guarda esse token num cookie, e cada requisição ao banco vai com ele: <code>auth.uid()</code> passa a dizer quem é.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>cadastrar, autenticar e encerrar sessões com Server Actions;</li>
<li>criar o perfil de cada conta com um trigger no banco;</li>
<li>proteger rotas e renovar a sessão no <code>proxy.ts</code>;</li>
<li>levar cada perfil para a sua área e recuperar a senha por e-mail.</li></ul></div>`},
{t:'Como a sessão funciona', h:`
<div class="fluxo"><div><b>1. Login</b><code>signInWithPassword</code> numa Server Action</div><span>→</span><div><b>2. Token</b>O Auth devolve um JWT (vale 1 h) + refresh token</div><span>→</span><div><b>3. Cookie</b><code>sb-…-auth-token</code>, gravado pelo <code>setAll</code></div><span>→</span><div><b>4. Cada requisição</b>O cliente do servidor lê o cookie e manda o token ao banco: papel <code>authenticated</code>, <code>auth.uid()</code> = id do usuário</div></div>
<table class="cmp"><tr><th>Método</th><th>Para quê</th></tr>
<tr><td><code>auth.getUser()</code></td><td>Pergunta ao Auth se o token vale. Use para decidir acesso</td></tr>
<tr><td><code>auth.getClaims()</code></td><td>Lê e valida o JWT; usado no <code>proxy.ts</code></td></tr>
<tr><td><code>auth.getSession()</code></td><td>Lê o cookie sem conferir. No servidor, não confie nele para segurança</td></tr></table>
<div class="free">No playground, a aba Rede mostra o cookie da sessão; o token é simulado, mas o caminho é o mesmo do Supabase.</div>`},
{t:'Perfis: auth.users + public.perfis', h:`
<p class="lead"><code>auth.users</code> é do Supabase: e-mail, senha, metadados. O que é do Portal (nome, papel, ligação com <code>alunos</code>) fica em <code>public.perfis</code>, com a mesma chave.</p>
<pre class="t">create table perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null,
  papel text not null default 'aluno' check (papel in ('coordenador', 'professor', 'aluno')),
  aluno_id bigint unique references alunos (id)
);

create function public.criar_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (id, nome) values (new.id, new.raw_user_meta_data -&gt;&gt; 'nome');
  return new;
end $$;

create trigger ao_criar_usuario after insert on auth.users
  for each row execute function public.criar_perfil();</pre>
<div class="free"><code>security definer</code>: a função roda com as permissões de quem a criou. <code>set search_path = ''</code> obriga a escrever <code>public.</code> em tudo, para ninguém enganar a função com uma tabela de mesmo nome.</div>`},
{t:'Cadastro, login e logout', h:`
<pre class="t">"use server";
const supabase = await criarClienteServidor();

await supabase.auth.signUp({ email, password, options: { data: { nome } } });
await supabase.auth.signInWithPassword({ email, password });
await supabase.auth.signOut();</pre>
<table class="cmp"><tr><th><code>error.code</code></th><th>Mensagem</th></tr>
<tr><td><code>invalid_credentials</code></td><td>"E-mail ou senha incorretos." (nunca diga qual dos dois)</td></tr>
<tr><td><code>user_already_exists</code></td><td>"E-mail já cadastrado."</td></tr>
<tr><td><code>weak_password</code></td><td>"A senha precisa de pelo menos 6 caracteres."</td></tr></table>
<div class="free">No Supabase local a confirmação de e-mail vem desligada (<code>supabase/config.toml</code>): o <code>signUp</code> já devolve a sessão. Em produção, ligue e use o link de confirmação.</div>`},
{t:'proxy.ts com o Supabase', h:`
<pre class="t">export async function proxy(request: NextRequest) {
  const { resposta, claims } = await atualizarSessao(request);   // lê e renova o cookie
  if (!claims &amp;&amp; request.nextUrl.pathname.startsWith("/professor")) {
    return NextResponse.redirect(new URL("/entrar", request.url));
  }
  return resposta;   // devolva sempre esta: ela carrega o cookie renovado
}</pre>
<div class="cards">
<div class="card"><b>Renova a sessão</b>Server Components não gravam cookies; o proxy roda antes deles e atualiza o token que está para expirar.</div>
<div class="card"><b>Primeira barreira</b>Redireciona quem não tem sessão. A conferência de papel e o RLS vêm depois (aula 16: defesa em profundidade).</div>
<div class="card"><b>Matcher amplo</b>Roda em tudo, menos arquivos estáticos, para a sessão nunca expirar no meio da navegação.</div>
</div>`},
{t:'Cada perfil na sua área', h:`
<pre class="t">// lib/perfil.ts
export async function exigirPerfil(papel: Papel) {
  const perfil = await obterPerfil();          // getUser + select em perfis
  if (!perfil) redirect("/entrar");
  if (perfil.papel !== papel) redirect(AREA[perfil.papel]);
  return perfil;
}

// app/(private)/professor/page.tsx
const perfil = await exigirPerfil("professor");</pre>
<div class="free">O papel vem do banco, pela política "cada um lê o próprio perfil". Nada de cookie <code>perfil=professor</code>: o usuário não consegue escolher o próprio papel.</div>`},
{t:'Recuperação de senha', h:`
<div class="fluxo"><div><b>/esqueci</b><code>resetPasswordForEmail(email, { redirectTo })</code></div><span>→</span><div><b>E-mail</b>Link para <code>/auth/confirm?token_hash=…&amp;type=recovery</code></div><span>→</span><div><b>Route Handler</b><code>verifyOtp</code> troca o token por uma sessão</div><span>→</span><div><b>/redefinir-senha</b><code>updateUser({ password })</code></div></div>
<div class="cards">
<div class="card"><b>Resposta igual sempre</b>"Se o e-mail estiver cadastrado, enviamos um link": ninguém descobre quais contas existem.</div>
<div class="card"><b>E-mails no local</b>O Supabase local entrega os e-mails no Inbucket/Mailpit (<code>http://127.0.0.1:54324</code>). No playground, o link aparece no Console.</div>
<div class="card"><b>Templates</b>Em <code>supabase/config.toml</code> o template de recuperação usa <code>{{ .TokenHash }}</code> no link para <code>/auth/confirm</code>.</div>
</div>`}
],
resumo:['O Supabase Auth guarda usuários em <code>auth.users</code> e emite um JWT; o <code>@supabase/ssr</code> guarda o token em cookie.','<code>signUp</code>, <code>signInWithPassword</code> e <code>signOut</code> em Server Actions; mensagens de erro genéricas.','Um trigger <code>security definer</code> cria o perfil em <code>public.perfis</code> a cada conta nova.','<code>proxy.ts</code> renova a sessão e barra quem não está logado; <code>getUser</code> confere o token no servidor.','<code>exigirPerfil</code> manda cada papel para a sua área; o papel vem do banco.','Recuperação: e-mail com token → <code>verifyOtp</code> no Route Handler → <code>updateUser</code>.'],
oficinaIntro:`<p>As telas de entrar, cadastrar e recuperar senha, as áreas de cada perfil, o <code>lib/supabase/proxy.ts</code> e o Route Handler <code>/auth/confirm</code> já estão prontos. Falta o que faz tudo funcionar: o trigger dos perfis, as Server Actions de autenticação e o <code>proxy.ts</code>.</p><p>Usuários de teste (senha <code>portal123</code>): <code>coordenacao@profjon.com.br</code>, <code>jonas@profjon.com.br</code> e <code>ana@profjon.com.br</code>.</p>`,
oficina:{rota:'/', abrir:'supabase/migrations/0005_perfis.sql', arquivos:Object.assign({}, OF20_BASE, {'supabase/migrations/0005_perfis.sql':MIG_PERFIS_BASE + '\n-- Tarefa 1: a função criar_perfil e o trigger em auth.users\n', 'lib/perfil.ts':LIB_PERFIL(false), 'app/actions/auth.ts':ACOES_AUTH_INI}),
sol:Object.assign({}, OF20_BASE, {'supabase/migrations/0005_perfis.sql':MIG_PERFIS, 'lib/perfil.ts':LIB_PERFIL(true), 'app/actions/auth.ts':ACOES_AUTH, 'proxy.ts':PROXY20})},
pratica:[
{t:'Crie o perfil com um trigger', d:'Em <code>0005_perfis.sql</code>, crie <code>public.criar_perfil()</code> (<code>returns trigger</code>, <code>security definer</code>, <code>set search_path = \'\'</code>) que insere em <code>public.perfis</code> o <code>id</code>, o nome de <code>raw_user_meta_data -&gt;&gt; \'nome\'</code> e o <code>aluno_id</code> do aluno com o mesmo e-mail. Ligue com <code>create trigger ... after insert on auth.users for each row</code>.', obs:'Os usuários do seed passam a ganhar perfil: confira <code>select * from perfis;</code> na aba Banco.',
check: async t => { const r = await t.sql("select nome, papel, aluno_id from perfis order by nome"); const ana = r.find(x => x.nome === 'Ana Beatriz'); const marta = r.find(x => x.nome === 'Marta Coordenadora'); if (r.length !== 5) return t.ok(false, 'Os 5 usuários do seed devem ganhar perfil (há ' + r.length + ').'); await t.sql("insert into auth.users (email, encrypted_password, raw_user_meta_data) values ('teste.trigger@profjon.com.br', 'x', '{\"nome\": \"Teste Trigger\"}')"); const n = await t.sql("select nome, papel from perfis where nome = 'Teste Trigger'"); return t.ok(ana && Number(ana.aluno_id) === 1 && marta && marta.papel === 'coordenador' && n.length === 1 && n[0].papel === 'aluno', 'Cada conta nova ganha perfil (papel aluno); a Ana fica ligada ao aluno 1 e a Marta é coordenadora.'); }},
{t:'Cadastro com signUp', d:'Em <code>cadastrar</code>, valide nome (3+), e-mail e senha (6+) com Zod e chame <code>supabase.auth.signUp({ email, password: senha, options: { data: { nome } } })</code>. Erros: <code>user_already_exists</code> → <b>E-mail já cadastrado.</b>; <code>weak_password</code> → <b>A senha precisa de pelo menos 6 caracteres.</b> Deu certo: <code>redirect("/aluno")</code>.', obs:'O <code>data.nome</code> vai para <code>raw_user_meta_data</code>, que o trigger usa.',
check: async t => { const cad = async (nome, email, senha) => { await t.ir('/cadastro'); await t.esperar(() => t.$('#nome'), 4000); await t.digitar('#nome', nome); await t.digitar('#email', email); await t.digitar('#senha', senha); await t.enviar(t.$('#nome').closest('form')); await t.esperar(() => t.rota() !== '/cadastro' || (t.$('#mensagem') || {}).textContent, 4000); }; await cad('Ana Beatriz', 'ana@profjon.com.br', 'qualquer1'); const rep = /já cadastrado/i.test((t.$('#mensagem') || {}).textContent || ''); t.limparCookies(); await cad('Iara Melo', 'iara@profjon.com.br', 'senha123'); const foi = await t.esperar(() => t.rota() === '/aluno' && /Olá, Iara Melo/.test(t.texto()), 5000); const p = await t.sql("select p.papel from perfis p join auth.users u on u.id = p.id where u.email = 'iara@profjon.com.br'"); return t.ok(rep && foi && p[0] && p[0].papel === 'aluno', 'E-mail repetido mostra "E-mail já cadastrado."; Iara Melo se cadastra, ganha perfil de aluno e cai em /aluno ("Olá, Iara Melo").'); }},
{t:'Login com redirecionamento por perfil', d:'Em <code>entrar</code>, chame <code>signInWithPassword</code>. Com erro: <b>E-mail ou senha incorretos.</b> Deu certo: se veio um <code>de</code> (caminho interno), vá para ele; senão, leia o <code>papel</code> em <code>perfis</code> e vá para <code>AREA[papel]</code>.', obs:'A sessão nova já vale na mesma action: o select em <code>perfis</code> roda como o usuário recém-logado.',
check: async t => { const login = async (email, senha) => { t.limparCookies(); await t.ir('/'); await t.ir('/entrar'); await t.esperar(() => t.$('#email'), 6000); await t.digitar('#email', email); await t.digitar('#senha', senha); await t.enviar(t.$('#email').closest('form')); await t.esperar(() => (t.rota() !== '/entrar' && /Olá,/.test(t.texto())) || /incorretos/.test(t.texto()), 6000); }; await login('jonas@profjon.com.br', 'errada'); const erro = /E-mail ou senha incorretos/.test(t.texto()); await login('jonas@profjon.com.br', 'portal123'); const prof = t.rota() === '/professor' && /Olá, Prof. Jonas Lima/.test(t.texto()); await login('coordenacao@profjon.com.br', 'portal123'); const coord = t.rota() === '/coordenacao'; await login('ana@profjon.com.br', 'portal123'); const ana = t.rota() === '/aluno' && /Olá, Ana Beatriz/.test(t.texto()); return t.ok(erro && prof && coord && ana && !!t.sessao(), 'Senha errada mostra a mensagem genérica; Jonas cai em /professor, Marta em /coordenacao e Ana em /aluno.'); }},
{t:'Saia da conta', d:'Em <code>sair</code>, chame <code>supabase.auth.signOut()</code> e <code>redirect("/entrar")</code>.', obs:'O cookie da sessão some da aba Rede.',
check: async t => { t.limparCookies(); await t.ir('/'); await t.ir('/entrar'); await t.esperar(() => t.$('#email'), 6000); await t.digitar('#email', 'ana@profjon.com.br'); await t.digitar('#senha', 'portal123'); await t.enviar(t.$('#email').closest('form')); await t.esperar(() => t.rota() === '/aluno' && t.$$('button').some(x => /Sair/.test(x.textContent)), 6000); const b = t.$$('button').find(x => /Sair/.test(x.textContent)); if (!b) return t.ok(false, 'Entre como Ana primeiro (tarefa 3).'); await t.clicar(b); const ok = await t.esperar(() => t.rota() === '/entrar', 4000); return t.ok(ok && !t.sessao(), 'Sair encerra a sessão (cookie removido) e leva para /entrar.'); }},
{t:'Proteja as áreas no proxy.ts', d:'Crie <code>proxy.ts</code>: chame <code>atualizarSessao(request)</code> (pronto em <code>lib/supabase/proxy.ts</code>). Se não houver <code>claims</code> e o caminho começar com <code>/coordenacao</code>, <code>/professor</code> ou <code>/aluno</code>, redirecione para <code>/entrar?de={caminho}</code>. Senão, devolva a <code>resposta</code>. Use o matcher amplo (tudo menos estáticos).', obs:'Entrando depois, o <code>de</code> leva de volta para onde a pessoa queria ir.',
check: async t => { const f = t.fonte('proxy.ts'); if (!f) return t.ok(false, 'Crie proxy.ts na raiz.'); if (!/atualizarSessao/.test(f)) return t.ok(false, 'Use atualizarSessao(request) no proxy.'); t.limparCookies(); await t.ir('/professor'); const barrou = t.rota() === '/entrar'; await t.esperar(() => t.$('#email'), 4000); await t.digitar('#email', 'jonas@profjon.com.br'); await t.digitar('#senha', 'portal123'); await t.enviar(t.$('#email').closest('form')); const voltou = await t.esperar(() => t.rota() === '/professor', 5000); return t.ok(barrou && voltou, 'Sem sessão, /professor vai para /entrar; depois do login, o "de" traz de volta para /professor.'); }},
{t:'Cada perfil na sua área', d:'Em <code>lib/perfil.ts</code>, complete <code>exigirPerfil</code>: se o papel do usuário não for o pedido, <code>redirect(AREA[perfil.papel])</code>.', obs:'Sem isso, a Ana logada abre a área da coordenação, só porque está logada.',
check: async t => { t.limparCookies(); await t.ir('/'); await t.ir('/entrar'); await t.esperar(() => t.$('#email'), 6000); await t.digitar('#email', 'ana@profjon.com.br'); await t.digitar('#senha', 'portal123'); await t.enviar(t.$('#email').closest('form')); await t.esperar(() => t.rota() === '/aluno', 5000); await t.ir('/coordenacao'); await t.espera(400); const a = t.rota() === '/aluno'; await t.ir('/professor'); await t.espera(400); const b = t.rota() === '/aluno'; return t.ok(a && b, 'Logada como Ana, /coordenacao e /professor devolvem para /aluno.'); }},
{t:'Recupere a senha por e-mail', d:'Em <code>pedirNovaSenha</code>: <code>resetPasswordForEmail(email, { redirectTo: "http://localhost:3000/redefinir-senha" })</code> e sempre a mesma mensagem: <b>Se o e-mail estiver cadastrado, enviamos um link para redefinir a senha.</b> Em <code>redefinirSenha</code>: <code>updateUser({ password: senha })</code> e redirecione para a área do usuário.', obs:'O link do e-mail aparece no Console (botão "Abrir o link"): ele passa por <code>/auth/confirm</code>, que cria a sessão.',
check: async t => { t.limparCookies(); await t.ir('/esqueci'); await t.esperar(() => t.$('#email'), 4000); await t.digitar('#email', 'ana@profjon.com.br'); await t.enviar(t.$('#email').closest('form')); const msg = await t.esperar(() => /Se o e-mail estiver cadastrado/.test(t.texto()), 4000); const em = t.emails().pop(); if (!em) return t.ok(false, 'Nenhum e-mail foi enviado: use resetPasswordForEmail.'); await t.ir(em.link); await t.esperar(() => t.rota() === '/redefinir-senha', 4000); if (t.rota() !== '/redefinir-senha') return t.ok(false, 'O link deveria levar a /redefinir-senha (está em ' + t.rota() + ').'); await t.esperar(() => t.$('#senha'), 3000); await t.digitar('#senha', 'nova12345'); await t.enviar(t.$('#senha').closest('form')); const foi = await t.esperar(() => t.rota() === '/aluno', 5000); const r = await t.sql("select encrypted_password = extensions.crypt('nova12345', encrypted_password) as ok from auth.users where email = 'ana@profjon.com.br'"); return t.ok(msg && foi && r[0].ok, 'Pedir o link mostra a mensagem neutra; o link leva a /redefinir-senha; a nova senha é gravada e a Ana cai em /aluno.'); }}
],
quiz:[
{q:'Onde o Supabase guarda e-mail e senha dos usuários?', ops:['public.perfis','auth.users','No cookie','No localStorage'], ok:1, exp:'auth.users é gerenciada pelo Supabase Auth; o Portal guarda o resto em public.perfis.'},
{q:'Como o servidor sabe quem está logado?', ops:['Pelo IP','Pelo cookie da sessão, com o token que o @supabase/ssr grava','Por uma variável global','Pelo campo hidden do formulário'], ok:1, exp:'createServerClient lê o cookie com getAll e manda o token ao banco.'},
{q:'Por que a função do trigger é <code>security definer</code>?', ops:['Para ficar mais rápida','Para inserir em perfis com as permissões do dono, já que quem se cadastra ainda não pode','Para criptografar a senha','É obrigatório em todo trigger'], ok:1, exp:'Com RLS, o novo usuário não teria permissão de inserir; a função roda como quem a criou.'},
{q:'Qual a mensagem certa para login com senha errada?', ops:['"Senha incorreta."','"E-mail não cadastrado."','"E-mail ou senha incorretos."','O erro técnico do Supabase'], ok:2, exp:'Dizer qual dos dois errou ajuda quem tenta descobrir contas existentes.'},
{q:'No servidor, para decidir se alguém pode ver uma página, use:', ops:['auth.getSession()','auth.getUser() (ou getClaims)','localStorage','O cookie perfil'], ok:1, exp:'getSession só lê o cookie; getUser confere o token com o Auth.'},
{q:'Por que o <code>proxy.ts</code> chama o Supabase em toda requisição?', ops:['Para buscar dados','Para validar e renovar o token antes dos Server Components, que não podem gravar cookies','Para registrar acessos','Não precisa'], ok:1, exp:'Sem isso a sessão expiraria no meio da navegação.'},
{q:'A Ana (aluna) está logada e abre <code>/coordenacao</code>. O certo é:', ops:['Mostrar a página','Redirecionar para /aluno, porque o papel dela não é coordenador','Fazer logout','Mostrar 500'], ok:1, exp:'Estar logado não basta: o papel, vindo do banco, decide a área.'},
{q:'No "esqueci a senha", por que responder igual exista ou não o e-mail?', ops:['Por preguiça','Para não revelar quais e-mails têm conta','Porque o Supabase obriga','Para economizar e-mails'], ok:1, exp:'Respostas diferentes permitiriam testar uma lista de e-mails.'}
],
prog:[
{t:'Cliente que reage ao login', enun:'Faça um Client Component que mostra "Conectado como {e-mail}" ou "Visitante" e se atualiza sozinho quando a sessão muda, com <code>onAuthStateChange</code>.', dica:'Assine em um <code>useEffect</code> e cancele no retorno: <code>const { data } = supabase.auth.onAuthStateChange((evento, sessao) =&gt; ...); return () =&gt; data.subscription.unsubscribe();</code>',
coment:'Útil em componentes do navegador; a decisão de acesso continua no servidor.',
arq:[{n:'app/page.tsx', c:`import { StatusSessao } from "@/components/StatusSessao";
import { entrarComoAna, sair } from "./actions";

export default function Pagina() {
  return (
    <main className="space-y-3 p-8">
      <StatusSessao />
      <div className="flex gap-2">
        <form action={entrarComoAna}><button className="rounded border px-3 py-1">Entrar como Ana</button></form>
        <form action={sair}><button className="rounded border px-3 py-1">Sair</button></form>
      </div>
    </main>
  );
}
`},{n:'components/StatusSessao.tsx', c:`"use client";

import { useEffect, useState } from "react";
import { criarClienteNavegador } from "@/lib/supabase/client";

export function StatusSessao() {
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => {
    const supabase = criarClienteNavegador();
    const { data } = supabase.auth.onAuthStateChange((_evento, sessao) => setEmail(sessao?.user.email ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  return <p className="font-semibold">{email ? \`Conectado como \${email}\` : "Visitante"}</p>;
}
`},{n:'app/actions.ts', c:`"use server";

import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";

export async function entrarComoAna() {
  const supabase = await criarClienteServidor();
  await supabase.auth.signInWithPassword({ email: "ana@profjon.com.br", password: "portal123" });
  revalidatePath("/");
}

export async function sair() {
  const supabase = await criarClienteServidor();
  await supabase.auth.signOut();
  revalidatePath("/");
}
`},{n:'lib/supabase/client.ts', c:SUPA_CLIENT},{n:'lib/supabase/server.ts', c:SUPA_SERVER},{n:'types/database.ts', c:DB20},{n:'.env.local', c:ENV_SUPA},{n:'supabase/migrations/0001_academico.sql', c:MIG_ACADEMICO},{n:'supabase/migrations/0005_perfis.sql', c:MIG_PERFIS},{n:'supabase/seed.sql', c:SEED + SEED_AUTH},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Promover um professor', enun:'Crie uma action da coordenação que muda o papel de um perfil para <code>professor</code>. Ela confere que quem chama é coordenador e só então usa o cliente admin (o RLS não deixa ninguém mudar o perfil dos outros).', dica:'Primeiro <code>exigirPerfil("coordenador")</code>; depois <code>criarClienteAdmin().from("perfis").update({ papel: "professor" }).eq("id", id)</code>.',
coment:'A chave secreta continua útil para tarefas administrativas, mas sempre depois de conferir quem pediu.',
arq:[{n:'app/(private)/coordenacao/page.tsx', c:`import { exigirPerfil } from "@/lib/perfil";
import { criarClienteAdmin } from "@/lib/supabase/admin";
import { promover } from "./actions";

export default async function Coordenacao() {
  await exigirPerfil("coordenador");
  const { data: perfis } = await criarClienteAdmin().from("perfis").select("id, nome, papel").order("nome");
  return (
    <main className="mx-auto max-w-lg space-y-2 p-8">
      <h1 className="text-xl font-bold">Perfis</h1>
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {perfis?.map((p) => (
          <li key={p.id} className="flex items-center justify-between px-4 py-2">
            <span>{p.nome} · {p.papel}</span>
            {p.papel === "aluno" && <form action={promover.bind(null, p.id)}><button className="text-sm text-blue-700">Promover a professor</button></form>}
          </li>
        ))}
      </ul>
    </main>
  );
}
`},{n:'app/(private)/coordenacao/actions.ts', c:`"use server";

import { revalidatePath } from "next/cache";
import { exigirPerfil } from "@/lib/perfil";
import { criarClienteAdmin } from "@/lib/supabase/admin";

export async function promover(id: string) {
  await exigirPerfil("coordenador"); // confere quem pediu antes de usar a chave secreta
  await criarClienteAdmin().from("perfis").update({ papel: "professor" }).eq("id", id);
  revalidatePath("/coordenacao");
}
`},{n:'app/page.tsx', c:`import { entrarComoCoordenacao } from "./actions";

export default function Inicio() {
  return <main className="p-8"><form action={entrarComoCoordenacao}><button className="rounded border px-3 py-1">Entrar como coordenação</button></form></main>;
}
`},{n:'app/actions.ts', c:`"use server";

import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";

export async function entrarComoCoordenacao() {
  const supabase = await criarClienteServidor();
  await supabase.auth.signInWithPassword({ email: "coordenacao@profjon.com.br", password: "portal123" });
  redirect("/coordenacao");
}
`},{n:'lib/perfil.ts', c:LIB_PERFIL(true)},{n:'lib/supabase/admin.ts', c:SUPA_ADMIN},{n:'lib/supabase/server.ts', c:SUPA_SERVER},{n:'types/database.ts', c:DB20},{n:'.env.local', c:ENV_SUPA_ADMIN},{n:'supabase/migrations/0001_academico.sql', c:MIG_ACADEMICO},{n:'supabase/migrations/0005_perfis.sql', c:MIG_PERFIS},{n:'supabase/seed.sql', c:SEED + SEED_AUTH},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]}
],
desafio:{titulo:'Meu perfil', rota:'/perfil', abrir:'app/(private)/perfil/page.tsx',
enun:`<p>O login já funciona (solução da oficina). Crie a página <code>/perfil</code> e o cabeçalho:</p>
<p>Em <code>0006_perfil.sql</code>, uma política que deixa cada usuário <b>alterar</b> só o próprio perfil (<code>using</code> e <code>with check</code> com <code>id = auth.uid()</code>). O <code>proxy.ts</code> passa a proteger <code>/perfil</code> também.</p>
<p>A página mostra o e-mail em <code>#email</code> e usa os formulários prontos de <code>FormsPerfil</code>. Escreva as actions em <code>app/actions/perfil.ts</code>: <code>alterarNome</code> (3+ letras, <code>update</code> em <code>perfis</code>, <b>Nome atualizado.</b>) e <code>trocarSenha</code> (confere a senha atual com <code>signInWithPassword</code>, senão <b>Senha atual incorreta.</b>; troca com <code>updateUser</code> e responde <b>Senha alterada.</b>).</p>
<p>O layout raiz ganha um <code>Cabecalho</code> (Server Component): logado, mostra o nome em <code>#usuario</code> e o botão Sair; visitante, um link Entrar.</p>`,
arquivos:Object.assign({}, D20_BASE, {'proxy.ts':PROXY20, 'supabase/migrations/0006_perfil.sql':`-- Desafio: política de update no próprio perfil\n`, 'app/actions/perfil.ts':`"use server";

export interface EstadoPerfil {
  ok: boolean;
  mensagem?: string;
}

export async function alterarNome(_anterior: EstadoPerfil, formData: FormData): Promise<EstadoPerfil> {
  void formData;
  return { ok: false, mensagem: "Ainda não implementado." };
}

export async function trocarSenha(_anterior: EstadoPerfil, formData: FormData): Promise<EstadoPerfil> {
  void formData;
  return { ok: false, mensagem: "Ainda não implementado." };
}
`, 'app/(private)/perfil/page.tsx':PAG_PERFIL_INI}),
sol:Object.assign({}, D20_BASE, {'proxy.ts':PROXY_D20, 'supabase/migrations/0006_perfil.sql':MIG_PERFIL_UPDATE, 'app/actions/perfil.ts':ACOES_PERFIL, 'app/(private)/perfil/page.tsx':PAG_PERFIL, 'components/Cabecalho.tsx':CABECALHO, 'app/layout.tsx':LAYOUT_CABECALHO}),
req:[
{t:'Política: só o próprio perfil', check: async t => { const meu = await t.sqlComo('ana@profjon.com.br', "update perfis set nome = 'Ana B.' where id = 'a0000000-0000-4000-8000-000000000001' returning id"); const outro = await t.sqlComo('ana@profjon.com.br', "update perfis set nome = 'Hackeado' where id = 'b0000000-0000-4000-8000-000000000001' returning id"); return t.ok(meu.length === 1 && outro.length === 0, 'Como Ana, update no próprio perfil afeta 1 linha; no perfil do Jonas, 0.'); }},
{t:'/perfil exige login', check: async t => { t.limparCookies(); await t.ir('/perfil'); return t.ok(t.rota() === '/entrar', 'Sem sessão, /perfil leva para /entrar (está em ' + t.rota() + ').'); }},
{t:'Mostra e-mail e nome', check: async t => { t.limparCookies(); await t.ir('/'); await t.ir('/entrar'); await t.esperar(() => t.$('#email'), 6000); await t.digitar('#email', 'jonas@profjon.com.br'); await t.digitar('#senha', 'portal123'); await t.enviar(t.$('#email').closest('form')); await t.esperar(() => t.rota() === '/professor', 5000); await t.ir('/perfil'); const ok = await t.esperar(() => /jonas@profjon\.com\.br/.test((t.$('#email') || {}).textContent || '') && t.$('#nome') && t.$('#nome').value === 'Prof. Jonas Lima', 5000); return t.ok(ok, 'Logado como Jonas, /perfil mostra jonas@profjon.com.br em #email e o nome no campo.'); }},
{t:'Alterar o nome', check: async t => { t.limparCookies(); await t.ir('/'); await t.ir('/entrar'); await t.esperar(() => t.$('#email'), 6000); await t.digitar('#email', 'ana@profjon.com.br'); await t.digitar('#senha', 'portal123'); await t.enviar(t.$('#email').closest('form')); await t.esperar(() => t.rota() === '/aluno', 5000); await t.ir('/perfil'); await t.esperar(() => t.$('#nome'), 4000); await t.digitar('#nome', 'Ana Beatriz Souza'); await t.enviar(t.$('#nome').closest('form')); const msg = await t.esperar(() => /Nome atualizado/.test(t.texto()), 4000); const r = await t.sql("select nome from perfis where id = 'a0000000-0000-4000-8000-000000000001'"); return t.ok(msg && r[0].nome === 'Ana Beatriz Souza', 'Salvar o nome grava em perfis e mostra "Nome atualizado.".'); }},
{t:'Trocar a senha conferindo a atual', check: async t => { t.limparCookies(); await t.ir('/'); await t.ir('/entrar'); await t.esperar(() => t.$('#email'), 6000); await t.digitar('#email', 'ana@profjon.com.br'); await t.digitar('#senha', 'portal123'); await t.enviar(t.$('#email').closest('form')); await t.esperar(() => t.rota() === '/aluno', 5000); await t.ir('/perfil'); await t.esperar(() => t.$('#atual'), 4000); await t.digitar('#atual', 'errada'); await t.digitar('#nova', 'nova12345'); await t.enviar(t.$('#atual').closest('form')); const erro = await t.esperar(() => /Senha atual incorreta/.test(t.texto()), 4000); await t.digitar('#atual', 'portal123'); await t.digitar('#nova', 'nova12345'); await t.enviar(t.$('#atual').closest('form')); const ok = await t.esperar(() => /Senha alterada/.test(t.texto()), 4000); const r = await t.sql("select encrypted_password = extensions.crypt('nova12345', encrypted_password) as ok from auth.users where email = 'ana@profjon.com.br'"); return t.ok(erro && ok && r[0].ok, 'Senha atual errada: "Senha atual incorreta."; certa: "Senha alterada." e a nova senha vale.'); }},
{t:'Cabeçalho com o usuário', check: async t => { t.limparCookies(); await t.ir('/'); await t.esperar(() => /Entrar/.test(t.texto()), 4000); const visitante = !t.$('#usuario') && t.$$('header a').some(a => /Entrar/.test(a.textContent)); await t.ir('/entrar'); await t.esperar(() => t.$('#email'), 4000); await t.digitar('#email', 'jonas@profjon.com.br'); await t.digitar('#senha', 'portal123'); await t.enviar(t.$('#email').closest('form')); await t.esperar(() => t.rota() === '/professor', 5000); await t.ir('/'); const logado = await t.esperar(() => /Prof. Jonas Lima/.test((t.$('#usuario') || {}).textContent || ''), 4000); return t.ok(visitante && logado && /Cabecalho/.test(t.fonte('app/layout.tsx')), 'Visitante vê "Entrar" no cabeçalho; logado, vê o nome em #usuario.'); }}
]},
projeto:{versao:'V7.0 · parte 1',
intro:`<p>Começa a <b>V7.0</b>: login de verdade. Cada pessoa entra com e-mail e senha, o Portal sabe quem ela é e qual o seu papel, e o falso cookie <code>perfil</code> da Unidade 4 sai de cena.</p>`,
lab:{rota:'/', arquivos:[{n:'supabase/migrations/0001_academico.sql', c:MIG_ACADEMICO},{n:'supabase/migrations/0003_rls.sql', c:MIG18_RLS},{n:'supabase/seed.sql', c:SEED + SEED_AUTH},{n:'src/types/database.ts', c:DB20},{n:'src/lib/supabase/server.ts', c:SUPA_SERVER},{n:'src/components/FormAuth.tsx', c:FORM_AUTH},{n:'src/app/page.tsx', c:INICIO20},{n:'src/app/cadastro/page.tsx', c:PAG_CADASTRO},{n:'src/app/esqueci/page.tsx', c:PAG_ESQUECI},{n:'src/app/redefinir-senha/page.tsx', c:PAG_REDEFINIR},{n:'src/app/(private)/coordenacao/page.tsx', c:AREA_PAGE('coordenador', 'Área da coordenação')},{n:'src/app/(private)/professor/page.tsx', c:AREA_PAGE('professor', 'Área do professor')},{n:'src/app/(private)/aluno/page.tsx', c:AREA_PAGE('aluno', 'Área do aluno')},{n:'.env.local', c:ENV_SUPA}]},
passos:[
{t:'Perfis e trigger', cmd:`npx supabase migration new perfis`, arq:[{n:'supabase/migrations/<data>_perfis.sql', c:MIG_PERFIS},{n:'supabase/seed.sql (acrescente no fim)', c:SEED_AUTH}], depois:'<p>Rode <code>npx supabase db reset</code> e <code>npm run tipos</code>. Os e-mails do Supabase local chegam no Mailpit: <code>http://127.0.0.1:54324</code>.</p>'},
{t:'Sessão no proxy', d:'<p>O <code>proxy.ts</code> da aula 16 é substituído: agora a sessão vem do Supabase.</p>', arq:[{n:'src/lib/supabase/proxy.ts', c:SUPA_PROXY},{n:'src/proxy.ts', c:PROXY20}]},
{t:'Perfil e actions de autenticação', arq:[{n:'src/lib/perfil.ts', c:LIB_PERFIL(true)},{n:'src/app/actions/auth.ts', c:ACOES_AUTH}], depois:'<p>Apague a action <code>entrarComo</code> e o cookie <code>perfil</code> das aulas 15 e 16.</p>'},
{t:'Telas', arq:[{n:'src/components/FormAuth.tsx', c:FORM_AUTH},{n:'src/app/entrar/page.tsx', c:PAG_ENTRAR},{n:'src/app/cadastro/page.tsx', c:PAG_CADASTRO},{n:'src/app/esqueci/page.tsx', c:PAG_ESQUECI},{n:'src/app/redefinir-senha/page.tsx', c:PAG_REDEFINIR},{n:'src/app/auth/confirm/route.ts', c:ROTA_CONFIRM}]},
{t:'Template do e-mail de recuperação', d:'<p>Para o link chegar em <code>/auth/confirm</code> com o token, ajuste o template em <code>supabase/config.toml</code> e reinicie com <code>npx supabase stop</code> e <code>start</code>.</p>', arq:[{n:'supabase/templates/recovery.html', c:`<h2>Redefinir a senha do Portal Acadêmico</h2>
<p><a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/redefinir-senha">Escolher uma nova senha</a></p>
`},{n:'supabase/config.toml (trecho)', c:`[auth]
site_url = "http://localhost:3000"

[auth.email.template.recovery]
subject = "Redefinir a senha do Portal"
content_path = "./supabase/templates/recovery.html"
`}]},
{t:'Áreas por perfil', d:'<p>No topo das páginas de cada área (<code>coordenacao</code>, <code>professor</code>, <code>aluno</code>), chame <code>await exigirPerfil("...")</code>. O cabeçalho do desafio vai para o layout raiz.</p>'}
],
checklist:['Tabela <code>perfis</code> com trigger em <code>auth.users</code>','Cadastro, login e logout com Server Actions e mensagens genéricas','<code>proxy.ts</code> renovando a sessão e barrando quem não está logado','<code>exigirPerfil</code> em cada área, com o papel vindo do banco','Recuperação de senha com <code>/auth/confirm</code> e <code>updateUser</code>','Cookie <code>perfil</code> das aulas 15 e 16 removido'],
commit:`git add .
git commit -m "Aula 20: autenticação com Supabase Auth"
git push`}
});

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

window.__U5 = {CSS, LAYOUT, UTIL_NOTAS, MIG_ACADEMICO, VIEWS_ACADEMICO, SEED, ENV_SUPA, ENV_SUPA_ADMIN, SUPA_SERVER, SUPA_CLIENT, SUPA_ADMIN, MIG18_RLS, tiposDb, MIG_PERFIS, SEED_AUTH, SUPA_PROXY, PROXY20, LIB_PERFIL, ACOES_AUTH, FORM_AUTH, PAG_ENTRAR, AREA_PAGE, INICIO20, MIG21_BASE, SEED21, MIG21, MIG21_AVISOS, SEED21_AVISOS, BOLETIM21, NOTAS_PROF21, PAG_AVISOS21, COLS21, FKS21};
})();
