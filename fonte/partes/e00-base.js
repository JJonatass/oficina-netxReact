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
