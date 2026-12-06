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
