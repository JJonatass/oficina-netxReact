/* Aula 15 — Server Actions e operações no servidor */
const LIB_DIARIO = `import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { ErroPortal, portal } from "@/lib/portal";
import type { Matricula, Nota, Turma } from "@/types/api";
import { percentualFrequencia } from "@/utils/notas";

export interface LinhaDiario {
  notaId: string;
  alunoId: string;
  nome: string;
  p1: number;
  p2: number;
  faltas: number;
  media: number;
  frequencia: number;
}

// Notas e frequência de uma turma, guardadas em cache com a tag notas-turma-{id}.
export async function buscarDiario(turmaId: string): Promise<{ disciplina: string; linhas: LinhaDiario[] } | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(\`notas-turma-\${turmaId}\`);

  try {
    const [turma, notas, matriculas] = await Promise.all([
      portal<Turma>(\`/turmas/\${turmaId}?_embed=disciplina\`),
      portal<Nota[]>(\`/notas?turmaId=\${turmaId}\`),
      portal<Matricula[]>(\`/matriculas?turmaId=\${turmaId}&_embed=aluno\`),
    ]);
    const aulas = (turma.disciplina?.cargaHoraria ?? 0) / 4;
    const linhas = notas
      .map((n) => ({
        notaId: n.id,
        alunoId: n.alunoId,
        nome: matriculas.find((m) => m.alunoId === n.alunoId)?.aluno?.nome ?? "?",
        p1: n.p1,
        p2: n.p2,
        faltas: n.faltas,
        media: (n.p1 + n.p2) / 2,
        frequencia: percentualFrequencia(aulas - n.faltas, aulas),
      }))
      .sort((a, b) => a.nome.localeCompare(b.nome));
    return { disciplina: turma.disciplina?.nome ?? "", linhas };
  } catch (e) {
    if (e instanceof ErroPortal && e.status === 404) return null;
    throw e;
  }
}
`;
const ACAO_SESSAO = `"use server";

import { cookies } from "next/headers";

// Simula o login até a aula 20. Mexer em cookies numa Server Action re-renderiza a página.
export async function entrarComo(perfil: "professor" | "aluno") {
  (await cookies()).set("perfil", perfil, { httpOnly: true, path: "/" });
}
`;
const SELETOR_PERFIL = `"use client";

import { entrarComo } from "@/app/actions/sessao";

export function SeletorPerfil({ perfil }: { perfil?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm shadow-sm">
      <span className="mr-auto">Perfil: <b id="perfil">{perfil ?? "ninguém"}</b></span>
      <button id="como-professor" onClick={() => entrarComo("professor")} className="rounded border px-2 py-1">Entrar como professor</button>
      <button id="como-aluno" onClick={() => entrarComo("aluno")} className="rounded border px-2 py-1">Entrar como aluno</button>
    </div>
  );
}
`;
const FORM_NOTA_INI = `"use client";

import { useState } from "react";

interface Props {
  notaId: string;
  turmaId: string;
  p1: number;
  p2: number;
}

// Por enquanto o formulário não salva nada: falta a Server Action.
export function FormNota({ notaId, turmaId, p1, p2 }: Props) {
  const [mensagem, setMensagem] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setMensagem("Ainda não salva: falta a Server Action.");
      }}
      className="flex flex-wrap items-center gap-2"
    >
      <input type="hidden" name="notaId" value={notaId} />
      <input type="hidden" name="turmaId" value={turmaId} />
      <input name="p1" defaultValue={p1} aria-label="P1" className="w-16 rounded border px-2 py-1" />
      <input name="p2" defaultValue={p2} aria-label="P2" className="w-16 rounded border px-2 py-1" />
      <button className="rounded bg-blue-600 px-3 py-1 text-sm font-semibold text-white">Salvar</button>
      {mensagem && <p className="mensagem w-full text-xs text-slate-500">{mensagem}</p>}
    </form>
  );
}
`;
const FORM_NOTA = `"use client";

import { useActionState } from "react";
import { salvarNota, type EstadoNota } from "@/app/actions/notas";

interface Props {
  notaId: string;
  turmaId: string;
  p1: number;
  p2: number;
}

const inicial: EstadoNota = { ok: false };

export function FormNota({ notaId, turmaId, p1, p2 }: Props) {
  // estado: o que a action devolveu da última vez; acao: vai no <form>; pendente: enquanto roda
  const [estado, acao, pendente] = useActionState(salvarNota, inicial);

  return (
    <form action={acao} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="notaId" value={notaId} />
      <input type="hidden" name="turmaId" value={turmaId} />
      <input name="p1" defaultValue={p1} required aria-label="P1" className="w-16 rounded border px-2 py-1" />
      <input name="p2" defaultValue={p2} required aria-label="P2" className="w-16 rounded border px-2 py-1" />
      <button disabled={pendente} className="rounded bg-blue-600 px-3 py-1 text-sm font-semibold text-white disabled:opacity-50">
        {pendente ? "Salvando…" : "Salvar"}
      </button>
      {estado.mensagem && (
        <p className={"mensagem w-full text-xs " + (estado.ok ? "text-emerald-700" : "text-red-600")}>{estado.mensagem}</p>
      )}
      {estado.erros?.p1 && <p className="mensagem w-full text-xs text-red-600">P1: {estado.erros.p1[0]}</p>}
      {estado.erros?.p2 && <p className="mensagem w-full text-xs text-red-600">P2: {estado.erros.p2[0]}</p>}
    </form>
  );
}
`;
const ACOES_NOTAS = `"use server";

import { z } from "zod";
import { cookies } from "next/headers";
import { updateTag } from "next/cache";
import { portal } from "@/lib/portal";
import type { Nota } from "@/types/api";

export interface EstadoNota {
  ok: boolean;
  mensagem?: string;
  erros?: { p1?: string[]; p2?: string[] };
}

const nota = z.coerce
  .number({ error: "Digite um número." })
  .min(0, "A nota vai de 0 a 10.")
  .max(10, "A nota vai de 0 a 10.");

const lancamentoSchema = z.object({
  notaId: z.string().min(1),
  turmaId: z.string().min(1),
  p1: nota,
  p2: nota,
});

// Toda Server Action é um endpoint público: confira quem está chamando.
async function ehProfessor() {
  return (await cookies()).get("perfil")?.value === "professor";
}

export async function salvarNota(_anterior: EstadoNota, formData: FormData): Promise<EstadoNota> {
  if (!(await ehProfessor())) return { ok: false, mensagem: "Apenas professores podem lançar notas." };

  const r = lancamentoSchema.safeParse(Object.fromEntries(formData));
  if (!r.success) return { ok: false, mensagem: "Confira as notas.", erros: z.flattenError(r.error).fieldErrors };

  const { notaId, turmaId, p1, p2 } = r.data;
  await portal<Nota>(\`/notas/\${notaId}\`, { method: "PATCH", body: JSON.stringify({ p1, p2 }) });

  // Apaga o cache do diário desta turma: a página é renderizada de novo com as médias novas.
  updateTag(\`notas-turma-\${turmaId}\`);
  return { ok: true, mensagem: "Notas salvas." };
}

export async function registrarFalta(notaId: string, turmaId: string): Promise<void> {
  if (!(await ehProfessor())) return;
  const atual = await portal<Nota>(\`/notas/\${notaId}\`);
  await portal(\`/notas/\${notaId}\`, { method: "PATCH", body: JSON.stringify({ faltas: atual.faltas + 1 }) });
  updateTag(\`notas-turma-\${turmaId}\`);
}
`;
const PAGINA_NOTAS = (sol) => `import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { buscarDiario } from "@/lib/notas";
import { FormNota } from "@/components/notas/FormNota";
import { SeletorPerfil } from "@/components/SeletorPerfil";
import { formatarNota } from "@/utils/notas";
${sol ? 'import { registrarFalta } from "@/app/actions/notas";\n' : ''}
export default async function LancamentoDeNotas({ params }: PageProps<"/professor/turmas/[id]/notas">) {
  const { id } = await params;
  const perfil = (await cookies()).get("perfil")?.value;
  const diario = await buscarDiario(id);
  if (!diario) notFound();

  return (
    <main className="mx-auto max-w-4xl space-y-4 p-6">
      <SeletorPerfil perfil={perfil} />
      <h1 className="text-2xl font-bold">Lançamento de notas · {diario.disciplina}</h1>
      <table className="w-full rounded-xl bg-white text-left shadow-sm">
        <thead className="text-sm text-slate-500">
          <tr><th className="px-4 py-2">Aluno</th><th>P1 e P2</th><th>Média</th><th>Frequência</th><th></th></tr>
        </thead>
        <tbody className="divide-y">
          {diario.linhas.map((n) => (
            <tr key={n.notaId} id={\`aluno-\${n.alunoId}\`}>
              <td className="px-4 py-2">{n.nome}</td>
              <td className="py-2">
                <FormNota notaId={n.notaId} turmaId={id} p1={n.p1} p2={n.p2} />
              </td>
              <td className="media">{formatarNota(n.media)}</td>
              <td className="frequencia">{n.frequencia}%</td>
              <td>
${sol ? `                <form action={registrarFalta.bind(null, n.notaId, id)}>
                  <button className="rounded border px-2 py-1 text-sm">+1 falta</button>
                </form>` : `                <button disabled className="rounded border px-2 py-1 text-sm opacity-40">+1 falta</button>`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
`;
const OF15_BASE = {'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, '.env.local':ENV_LOCAL, 'types/api.ts':TIPOS_API, 'utils/notas.ts':UTIL_NOTAS, 'lib/portal.ts':PORTAL, 'lib/notas.ts':LIB_DIARIO, 'app/actions/sessao.ts':ACAO_SESSAO, 'components/SeletorPerfil.tsx':SELETOR_PERFIL};

/* desafio: mural da turma */
const LIB_AVISOS = `import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { portal } from "@/lib/portal";
import type { Aviso } from "@/types/api";

export async function listarAvisos(turmaId: string): Promise<Aviso[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(\`avisos-turma-\${turmaId}\`);
  return portal<Aviso[]>(\`/avisos?turmaId=\${turmaId}&_sort=-data\`);
}
`;
const MURAL_PAGINA_INI = `import { listarAvisos } from "@/lib/avisos";

// Falta: o formulário de publicação (Client Component com useActionState) e o botão Excluir.
export default async function MuralDaTurma({ params }: PageProps<"/professor/turmas/[id]/avisos">) {
  const { id } = await params;
  const avisos = await listarAvisos(id);

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Mural da turma {id}</h1>
      <ul className="space-y-2">
        {avisos.map((a) => (
          <li key={a.id} className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm">
            <span><b>{a.titulo}</b> <span className="text-sm text-slate-500">{a.data.split("-").reverse().join("/")}</span></span>
          </li>
        ))}
      </ul>
    </main>
  );
}
`;
const ACOES_AVISOS = `"use server";

import { z } from "zod";
import { updateTag } from "next/cache";
import { portal } from "@/lib/portal";

export interface EstadoAviso {
  ok: boolean;
  mensagem?: string;
}

const avisoSchema = z.object({
  turmaId: z.string().regex(/^\\d+$/),
  titulo: z.string().trim().min(5, "O título precisa de pelo menos 5 letras."),
});

export async function publicarAviso(_anterior: EstadoAviso, formData: FormData): Promise<EstadoAviso> {
  const r = avisoSchema.safeParse(Object.fromEntries(formData));
  if (!r.success) return { ok: false, mensagem: z.flattenError(r.error).fieldErrors.titulo?.[0] ?? "Dados inválidos." };

  await portal("/avisos", {
    method: "POST",
    body: JSON.stringify({ ...r.data, data: new Date().toISOString().slice(0, 10) }),
  });
  updateTag(\`avisos-turma-\${r.data.turmaId}\`);
  return { ok: true, mensagem: "Aviso publicado." };
}

export async function excluirAviso(id: string, turmaId: string): Promise<void> {
  await portal(\`/avisos/\${id}\`, { method: "DELETE" });
  updateTag(\`avisos-turma-\${turmaId}\`);
}
`;
const FORM_AVISO = `"use client";

import { useActionState } from "react";
import { publicarAviso, type EstadoAviso } from "@/app/actions/avisos";

export function FormAviso({ turmaId }: { turmaId: string }) {
  const [estado, acao, pendente] = useActionState(publicarAviso, { ok: false } as EstadoAviso);

  return (
    <form action={acao} className="space-y-2 rounded-xl bg-white p-4 shadow-sm">
      <input type="hidden" name="turmaId" value={turmaId} />
      <div className="flex gap-2">
        <input id="titulo" name="titulo" placeholder="Título do aviso" className="flex-1 rounded-lg border px-3 py-2" />
        <button disabled={pendente} className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50">
          {pendente ? "Publicando…" : "Publicar"}
        </button>
      </div>
      {estado.mensagem && <p id="mensagem" className={estado.ok ? "text-sm text-emerald-700" : "text-sm text-red-600"}>{estado.mensagem}</p>}
    </form>
  );
}
`;
const MURAL_PAGINA_SOL = `import { listarAvisos } from "@/lib/avisos";
import { excluirAviso } from "@/app/actions/avisos";
import { FormAviso } from "@/components/avisos/FormAviso";

export default async function MuralDaTurma({ params }: PageProps<"/professor/turmas/[id]/avisos">) {
  const { id } = await params;
  const avisos = await listarAvisos(id);

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Mural da turma {id}</h1>
      <FormAviso turmaId={id} />
      <ul className="space-y-2">
        {avisos.map((a) => (
          <li key={a.id} className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm">
            <span><b>{a.titulo}</b> <span className="text-sm text-slate-500">{a.data.split("-").reverse().join("/")}</span></span>
            <form action={excluirAviso.bind(null, a.id, id)}>
              <button className="text-sm text-red-700">Excluir</button>
            </form>
          </li>
        ))}
      </ul>
    </main>
  );
}
`;

MODS.push({
id:'server-actions', n:15, u:4, curto:'Server Actions',
titulo:'Server Actions e operações no servidor',
sub:'Server Functions, formulários, mutations, revalidação e validação no servidor',
slides:[
{t:'Como executar alterações no servidor?', h:`
<div class="problema"><b>O problema</b>Para o professor lançar uma nota com o que vimos até aqui, são quatro peças: um Route Handler, um <code>fetch</code> no cliente, estados de carregando e erro, e algum jeito de avisar a página (que está em cache no servidor) de que a média mudou.</div>
<p class="lead">Uma <b>Server Action</b> é uma função que roda no servidor e que o formulário chama como se fosse local. O Next cuida da requisição, e a action pode invalidar o cache e re-renderizar a página na mesma resposta.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>criar Server Functions com <code>"use server"</code> e ligá-las a formulários;</li>
<li>mostrar erros e o estado "salvando" com <code>useActionState</code>;</li>
<li>validar e autorizar dentro da action, no servidor;</li>
<li>atualizar a tela com <code>updateTag</code>, <code>revalidatePath</code> e <code>redirect</code>.</li></ul></div>`},
{t:'"use server"', rota:'/', h:`
<table class="cmp"><tr><th>Onde</th><th>Efeito</th></tr>
<tr><td>No topo de um arquivo (<code>app/actions/notas.ts</code>)</td><td>Todas as funções exportadas viram Server Functions. Podem ser importadas por Client Components</td></tr>
<tr><td>Na primeira linha de uma função dentro de um Server Component</td><td>Só aquela função. Bom para algo curto e local</td></tr></table>
<div class="free">Por baixo: o navegador manda um <code>POST</code> para a própria página com um identificador da função (cabeçalho <code>Next-Action</code>) e os argumentos. Veja na aba <b>Rede</b> a linha marcada <span class="tag">action</span>. Chamada a partir de um formulário ou botão, ela se chama <b>Server Action</b>.</div>`,
arq:[{n:'app/page.tsx', c:`import { revalidatePath } from "next/cache";
import type { Aviso } from "@/types/api";

export default async function Mural() {
  const avisos: Aviso[] = await fetch(\`\${process.env.API_URL}/avisos?_sort=-data\`).then((r) => r.json());

  async function publicar(formData: FormData) {
    "use server"; // esta função roda no servidor, mesmo sendo chamada pelo formulário
    const titulo = String(formData.get("titulo") ?? "").trim();
    if (titulo.length < 5) return;
    await fetch(\`\${process.env.API_URL}/avisos\`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ titulo, turmaId: "1", data: new Date().toISOString().slice(0, 10) }),
    });
    revalidatePath("/"); // renderiza a página de novo com o aviso novo
  }

  return (
    <main className="mx-auto max-w-lg space-y-4 p-8">
      <form action={publicar} className="flex gap-2">
        <input name="titulo" placeholder="Novo aviso" className="flex-1 rounded-lg border px-3 py-2" />
        <button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">Publicar</button>
      </form>
      <ul className="space-y-1">{avisos.map((a) => <li key={a.id}>{a.titulo}</li>)}</ul>
    </main>
  );
}
`},{n:'.env.local', c:ENV_LOCAL},{n:'types/api.ts', c:TIPOS_API},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Formulários e FormData', h:`
<pre class="t">&lt;form action={salvarNota}&gt;
  &lt;input type="hidden" name="notaId" value={nota.id} /&gt;
  &lt;input name="p1" defaultValue={nota.p1} /&gt;
  &lt;button&gt;Salvar&lt;/button&gt;
&lt;/form&gt;

// app/actions/notas.ts
export async function salvarNota(formData: FormData) {
  const p1 = formData.get("p1");          // sempre texto (ou File)
  const dados = Object.fromEntries(formData); // { notaId: "1", p1: "8.5" }
}</pre>
<div class="cards">
<div class="card"><b>Sem JavaScript também</b>Com <code>action={...}</code> num Server Component, o formulário funciona antes mesmo de o JavaScript carregar (<i>progressive enhancement</i>).</div>
<div class="card"><b>Argumentos extras: <code>bind</code></b><code>registrarFalta.bind(null, nota.id, turmaId)</code> cria uma action com os dois primeiros argumentos já preenchidos.</div>
<div class="card"><b>Fora de formulário</b>Num Client Component, chame como função: <code>onClick={() =&gt; entrarComo("professor")}</code>.</div>
</div>`},
{t:'useActionState: resposta e "salvando"', rota:'/', h:`
<pre class="t">"use client";
const [estado, acao, pendente] = useActionState(salvarNota, { ok: false });
//      ↑ o que a action devolveu   ↑ vai no &lt;form action&gt;   ↑ true enquanto roda

// a action passa a receber o estado anterior como 1º argumento
export async function salvarNota(anterior: Estado, formData: FormData): Promise&lt;Estado&gt; { ... }</pre>
<p>No exemplo, tente um nome curto, um nome válido, e observe o botão enquanto a action roda (aumente a latência na aba Rede).</p>`,
arq:[{n:'app/page.tsx', c:`import { FormMonitor } from "@/components/FormMonitor";

export default function Pagina() {
  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="mb-3 text-xl font-bold">Inscrição na monitoria</h1>
      <FormMonitor />
    </main>
  );
}
`},{n:'components/FormMonitor.tsx', c:`"use client";

import { useActionState } from "react";
import { inscrever, type Estado } from "@/app/actions";

export function FormMonitor() {
  const [estado, acao, pendente] = useActionState(inscrever, { ok: false } as Estado);
  return (
    <form action={acao} className="space-y-2">
      <input name="nome" placeholder="Seu nome" className="w-full rounded-lg border px-3 py-2" />
      <button disabled={pendente} className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50">
        {pendente ? "Enviando…" : "Quero ser monitor"}
      </button>
      {estado.mensagem && <p className={estado.ok ? "text-emerald-700" : "text-red-600"}>{estado.mensagem}</p>}
    </form>
  );
}
`},{n:'app/actions.ts', c:`"use server";

export interface Estado {
  ok: boolean;
  mensagem?: string;
}

export async function inscrever(_anterior: Estado, formData: FormData): Promise<Estado> {
  const nome = String(formData.get("nome") ?? "").trim();
  console.log("Pedido de monitoria:", nome); // aparece no terminal do servidor
  if (nome.length < 3) return { ok: false, mensagem: "Digite o nome completo." };
  await new Promise((r) => setTimeout(r, 800)); // simula a gravação
  return { ok: true, mensagem: \`Inscrição de \${nome} recebida.\` };
}
`},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Valide e autorize na action', h:`
<p class="lead">Uma Server Action é um endpoint <code>POST</code> público. Qualquer um pode chamá-la com os argumentos que quiser, mesmo que o botão esteja escondido na tela.</p>
<pre class="t">export async function salvarNota(anterior: Estado, formData: FormData) {
  // 1. Quem é?        (aula 20: sessão do Supabase)
  if (!(await ehProfessor())) return { ok: false, mensagem: "Apenas professores..." };
  // 2. Os dados prestam?
  const r = lancamentoSchema.safeParse(Object.fromEntries(formData));
  if (!r.success) return { ok: false, erros: z.flattenError(r.error).fieldErrors };
  // 3. Pode mexer NESTA nota? (o notaId veio de um input hidden: dá para trocar)
  // 4. Grava e invalida o cache
}</pre>
<div class="free"><code>z.coerce.number()</code> transforma o texto do formulário em número antes de validar.</div>`},
{t:'Atualizando a tela depois', h:`
<table class="cmp"><tr><th>Função (<code>next/cache</code>)</th><th>O que faz</th><th>Onde</th></tr>
<tr><td><code>updateTag("notas-turma-1")</code></td><td>Apaga as entradas com a tag; a página é renderizada de novo já com os dados novos (o professor vê a própria alteração)</td><td>Só em Server Actions</td></tr>
<tr><td><code>revalidateTag("catalogo", "max")</code></td><td>Marca como velho: o próximo acesso recebe o antigo e dispara a atualização em segundo plano</td><td>Actions e Route Handlers</td></tr>
<tr><td><code>revalidatePath("/professor/turmas")</code></td><td>Invalida tudo o que aquela rota usou</td><td>Actions e Route Handlers</td></tr>
<tr><td><code>refresh()</code></td><td>Só re-renderiza a página atual (dados sem cache)</td><td>Só em Server Actions</td></tr>
<tr><td><code>redirect("/turmas")</code> (<code>next/navigation</code>)</td><td>Leva para outra página ao terminar</td><td>Chame fora de <code>try/catch</code>: ele funciona lançando um erro especial</td></tr></table>`},
{t:'Resposta imediata: useOptimistic e useTransition', rota:'/', h:`
<p>A action leva um tempo (rede, banco). Para a tela não parecer travada:</p>
<pre class="t">"use client";
const [avisos, adicionarOtimista] = useOptimistic(
  iniciais,                                          // o que veio do servidor
  (atual, novo: string) =&gt; [...atual, { titulo: novo, enviando: true }],
);

async function enviar(dados: FormData) {
  adicionarOtimista(String(dados.get("titulo")));    // aparece na hora, marcado "enviando"
  await publicarAviso(dados);                        // a action grava e revalida
}                                                    // quando a resposta chega, vale o que veio do servidor</pre>
<pre class="t">const [pendente, iniciar] = useTransition();
&lt;button disabled={pendente} onClick={() =&gt; iniciar(() =&gt; arquivarTodos())}&gt;
  {pendente ? "Arquivando…" : "Arquivar todos"}
&lt;/button&gt;</pre>
<table class="cmp"><tr><th>Hook</th><th>Use quando</th></tr>
<tr><td><code>useActionState</code></td><td>Formulário com resposta da action (erros, mensagem) e o "salvando"</td></tr>
<tr><td><code>useOptimistic</code></td><td>Mostrar o resultado esperado antes de a action terminar (lista, curtida, presença). Se der erro, volta sozinho</td></tr>
<tr><td><code>useTransition</code></td><td>Chamar uma action fora de formulário (um botão, um select) e saber se está pendente</td></tr></table>`,
arq:[{n:'app/page.tsx', c:`import { listarAvisos } from "./actions";
import { Mural } from "./Mural";

export default async function Pagina() {
  const avisos = await listarAvisos();
  return (
    <main className="mx-auto max-w-md space-y-3 p-6">
      <h1 className="text-2xl font-bold">Mural da turma</h1>
      <Mural iniciais={avisos} />
    </main>
  );
}
`},{n:'app/Mural.tsx', c:`"use client";

import { useOptimistic, useTransition } from "react";
import { publicarAviso, arquivarTodos } from "./actions";

type Aviso = { id: number; titulo: string; enviando?: boolean };

export function Mural({ iniciais }: { iniciais: Aviso[] }) {
  const [avisos, adicionarOtimista] = useOptimistic(iniciais, (atual: Aviso[], titulo: string) => [
    ...atual,
    { id: -Date.now(), titulo, enviando: true },
  ]);
  const [pendente, iniciar] = useTransition();

  async function enviar(dados: FormData) {
    adicionarOtimista(String(dados.get("titulo")));
    await publicarAviso(dados);
  }

  return (
    <div className="space-y-3">
      <form action={enviar} className="flex gap-2">
        <input name="titulo" required placeholder="Novo aviso" className="flex-1 rounded border px-3 py-1" />
        <button className="rounded bg-blue-600 px-3 py-1 text-white">Publicar</button>
      </form>
      <ul className="space-y-1">
        {avisos.map((a) => (
          <li key={a.id} className={"rounded bg-white px-3 py-2 shadow-sm " + (a.enviando ? "opacity-50" : "")}>
            {a.titulo} {a.enviando && <small>(enviando…)</small>}
          </li>
        ))}
      </ul>
      <button disabled={pendente} onClick={() => iniciar(() => arquivarTodos())} className="rounded border px-3 py-1 disabled:opacity-50">
        {pendente ? "Arquivando…" : "Arquivar todos"}
      </button>
    </div>
  );
}
`},{n:'app/actions.ts', c:`"use server";

import { revalidatePath } from "next/cache";

// Em memória só para o exemplo: na unidade 5, isto vira uma tabela
let avisos = [{ id: 1, titulo: "P1 adiada para 19/03" }];
const demora = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function listarAvisos() {
  return avisos;
}

export async function publicarAviso(dados: FormData) {
  await demora(1500); // simula a rede e o banco
  avisos = [...avisos, { id: Date.now(), titulo: String(dados.get("titulo")) }];
  revalidatePath("/");
}

export async function arquivarTodos() {
  await demora(1200);
  avisos = [];
  revalidatePath("/");
}
`},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Server Action ou Route Handler?', h:`
<table class="cmp"><tr><th></th><th>Server Action</th><th>Route Handler</th></tr>
<tr><td>Quem chama</td><td>A própria interface do Portal</td><td>Qualquer cliente HTTP: app, integrações, outra empresa</td></tr>
<tr><td>Formato</td><td>Função com argumentos; o Next escolhe o formato na rede</td><td>Você define URL, método, status e JSON</td></tr>
<tr><td>Atualizar a tela</td><td>Na mesma resposta (<code>updateTag</code>, <code>refresh</code>)</td><td>O cliente busca de novo</td></tr>
<tr><td>Uso típico</td><td>Formulários e botões de alterar dados</td><td>API pública, webhooks, arquivos (CSV, PDF)</td></tr></table>
<div class="free">As duas rodam no servidor e chamam o mesmo <code>lib/</code>. Não é uma ou outra para sempre: o Portal usa as duas.</div>`},
{t:'Erros e retorno', h:`
<div class="cards">
<div class="card"><b>Erro esperado</b>Validação, permissão: <b>retorne</b> um estado (<code>{ ok: false, mensagem }</code>). A tela mostra.</div>
<div class="card"><b>Erro inesperado</b>A API caiu: deixe lançar. O <code>error.tsx</code> mais próximo aparece; em produção a mensagem é escondida.</div>
<div class="card"><b>Retorno serializável</b>Objetos, textos, números, datas. Nada de funções ou instâncias de classes.</div>
<div class="card"><b>Atualização otimista</b><code>useOptimistic</code> mostra o resultado antes da resposta (marcar presença) e desfaz se der erro.</div>
</div>`}
],
resumo:['<code>useOptimistic</code> mostra o resultado antes de a action terminar; <code>useTransition</code> chama actions fora de formulário com o estado "pendente".','<code>"use server"</code> no arquivo ou na função cria Server Functions; num formulário ou botão, são Server Actions.','<code>&lt;form action={acao}&gt;</code> entrega um <code>FormData</code>; <code>bind</code> preenche argumentos extras.','<code>useActionState(acao, inicial)</code> devolve <code>[estado, acaoDoForm, pendente]</code>.','Toda action valida (Zod, <code>z.coerce</code>) e confere permissão: ela é um endpoint público.','<code>updateTag</code> (só em actions), <code>revalidateTag(tag, "max")</code>, <code>revalidatePath</code> e <code>refresh</code> atualizam o que está em cache.','Erro esperado volta como estado; inesperado vai para o <code>error.tsx</code>; <code>redirect</code> fica fora do <code>try</code>.'],
oficinaIntro:`<p>A página de lançamento de notas da turma 1 já lista os alunos a partir do servidor (com cache), mas o botão <b>Salvar</b> não faz nada e o <b>+1 falta</b> está desligado. Escreva as Server Actions. Use o seletor de perfil no topo para entrar como professor (ou como aluno, para testar a proteção).</p>`,
oficina:{rota:'/professor/turmas/1/notas', abrir:'components/notas/FormNota.tsx', arquivos:Object.assign({}, OF15_BASE, {'components/notas/FormNota.tsx':FORM_NOTA_INI, 'app/(private)/professor/turmas/[id]/notas/page.tsx':PAGINA_NOTAS(false)}),
sol:Object.assign({}, OF15_BASE, {'app/actions/notas.ts':ACOES_NOTAS, 'components/notas/FormNota.tsx':FORM_NOTA, 'app/(private)/professor/turmas/[id]/notas/page.tsx':PAGINA_NOTAS(true)})},
pratica:[
{t:'Crie a Server Action', d:'Crie <code>app/actions/notas.ts</code> com <code>"use server"</code> na primeira linha. Exporte <code>salvarNota(anterior: EstadoNota, formData: FormData): Promise&lt;EstadoNota&gt;</code>, que lê <code>notaId</code>, <code>p1</code> e <code>p2</code>, faz <code>PATCH /notas/{notaId}</code> com <code>portal()</code> e devolve <code>{ ok: true, mensagem: "Notas salvas." }</code>.', obs:'Exporte também a interface <code>EstadoNota</code> (<code>ok</code>, <code>mensagem?</code>, <code>erros?</code>). Tipos podem ser exportados de um arquivo <code>"use server"</code>.',
check: async t => { const f = t.fonte('app/actions/notas.ts'); if (!f) return t.ok(false, 'Crie app/actions/notas.ts.'); if (!/^\s*["']use server["']/.test(f)) return t.ok(false, 'A primeira linha precisa ser "use server".'); await t.esperar(() => t.$('#como-professor'), 4000); await t.clicar('#como-professor'); await t.esperar(() => /professor/.test((t.$('#perfil') || {}).textContent || ''), 3000); const fd = new FormData(); fd.set('notaId', '4'); fd.set('turmaId', '1'); fd.set('p1', '6'); fd.set('p2', '7'); let r; try { r = await t.acao('app/actions/notas.ts', 'salvarNota', { ok: false }, fd); } catch (e) { return t.ok(false, 'salvarNota falhou: ' + e.message); } const e = t.rede.ultima(x => x.metodo === 'PATCH' && /\/notas\/4$/.test(x.url)); const c = e ? t.rede.corpoEnviado(e) : null; return t.ok(r && r.ok === true && e && e.servidor && c && Number(c.p1) === 6 && Number(c.p2) === 7, 'salvarNota deve fazer PATCH /notas/4 (pelo servidor) com p1 e p2 e devolver { ok: true }.'); }},
{t:'Ligue o formulário com useActionState', d:'No <code>FormNota</code>, troque o <code>useState</code> e o <code>onSubmit</code> por <code>const [estado, acao, pendente] = useActionState(salvarNota, inicial)</code> e <code>&lt;form action={acao}&gt;</code>. Mostre <code>estado.mensagem</code> num <code>&lt;p className="mensagem"&gt;</code>.', obs:'Entre como professor e salve a P1 da Ana com 9. Na aba Rede aparecem a action e, marcado como servidor, o PATCH.',
check: async t => { if (!/useActionState\s*\(/.test(t.fonte('components/notas/FormNota.tsx'))) return t.ok(false, 'Use useActionState no FormNota.'); await t.esperar(() => t.$('#como-professor'), 4000); await t.clicar('#como-professor'); await t.esperar(() => /professor/.test((t.$('#perfil') || {}).textContent || ''), 3000); const linha = t.$('#aluno-1'); if (!linha) return t.ok(false, 'Não achei a linha da Ana.'); await t.digitar(linha.querySelector('input[name=p1]'), '9'); await t.enviar(linha.querySelector('form')); const ok = await t.esperar(() => /Notas salvas/i.test((t.$('#aluno-1 .mensagem') || {}).textContent || '') || /Notas salvas/i.test(t.texto()), 3000); const acao = t.rede.ultima(x => x.acao); const patch = t.rede.ultima(x => x.metodo === 'PATCH' && /\/notas\/1$/.test(x.url)); return t.ok(ok && acao && patch && Number(t.rede.corpoEnviado(patch).p1) === 9, 'Salvar a linha da Ana chama a action, faz PATCH /notas/1 com p1 9 e mostra "Notas salvas.".'); }},
{t:'Valide no servidor com Zod', d:'Na action, valide <code>Object.fromEntries(formData)</code> com um schema: <code>p1</code> e <code>p2</code> como <code>z.coerce.number().min(0, "A nota vai de 0 a 10.").max(10, "A nota vai de 0 a 10.")</code>. Se falhar, devolva <code>{ ok: false, erros: z.flattenError(r.error).fieldErrors }</code> sem gravar. No formulário, mostre <code>estado.erros?.p1?.[0]</code> (e o da P2).', obs:'A validação está no servidor: mesmo alguém chamando a action por fora não consegue gravar 11.',
check: async t => { await t.esperar(() => t.$('#como-professor'), 4000); await t.clicar('#como-professor'); await t.esperar(() => /professor/.test((t.$('#perfil') || {}).textContent || ''), 3000); const linha = t.$('#aluno-2'); const n = t.rede.log().filter(x => x.metodo === 'PATCH').length; await t.digitar(linha.querySelector('input[name=p1]'), '11'); await t.enviar(linha.querySelector('form')); const msg = await t.esperar(() => /0 a 10/.test((t.$('#aluno-2') || {}).textContent || ''), 3000); const gravou = t.rede.log().filter(x => x.metodo === 'PATCH').length > n; return t.ok(msg && !gravou && /safeParse|\.parse\(/.test(t.fonte('app/actions/notas.ts')), 'Com P1 = 11, aparece "A nota vai de 0 a 10." e nenhum PATCH é feito.'); }},
{t:'Atualize a média com updateTag', d:'Depois do PATCH, chame <code>updateTag(\`notas-turma-${turmaId}\`)</code> (de <code>next/cache</code>). O <code>turmaId</code> vem do input hidden e também passa pelo schema.', obs:'Sem isso a nota é gravada, mas a média continua a antiga: a página vem do cache de <code>buscarDiario</code>.',
check: async t => { await t.esperar(() => t.$('#como-professor'), 4000); await t.clicar('#como-professor'); await t.esperar(() => /professor/.test((t.$('#perfil') || {}).textContent || ''), 3000); const linha = t.$('#aluno-8'); await t.digitar(linha.querySelector('input[name=p1]'), '10'); await t.digitar(linha.querySelector('input[name=p2]'), '9'); await t.enviar(linha.querySelector('form')); const ok = await t.esperar(() => /9,5/.test(((t.$('#aluno-8 .media')) || {}).textContent || ''), 3500); return t.ok(ok && /updateTag\s*\(/.test(t.fonte('app/actions/notas.ts')), 'Depois de salvar 10 e 9 para o Heitor, a média dele vira 9,5 sem recarregar (updateTag).'); }},
{t:'Mostre que está salvando', d:'Use o terceiro valor do <code>useActionState</code>: enquanto <code>pendente</code>, o botão fica <code>disabled</code> com o texto <b>Salvando…</b>.', obs:'Aumente a latência na aba Rede para enxergar.',
check: async t => { await t.esperar(() => t.$('#como-professor'), 4000); await t.clicar('#como-professor'); await t.esperar(() => /professor/.test((t.$('#perfil') || {}).textContent || ''), 3000); t.rede.config({ latencia: 1500 }); const linha = t.$('#aluno-1'); await t.digitar(linha.querySelector('input[name=p2]'), '8'); linha.querySelector('form').requestSubmit(); await t.espera(300); const b = t.$('#aluno-1 button'); const viu = b && b.disabled && /Salvando/.test(b.textContent); await t.esperar(() => /Notas salvas/.test(t.texto()), 5000); t.rede.config({ latencia: 120 }); return t.ok(viu, 'Enquanto a action roda, o botão fica desativado com "Salvando…".'); }},
{t:'Registre falta com bind', d:'Exporte <code>registrarFalta(notaId: string, turmaId: string)</code> na mesma action: busca a nota, faz <code>PATCH</code> com <code>faltas + 1</code> e chama <code>updateTag</code>. Na página, troque o botão desligado por <code>&lt;form action={registrarFalta.bind(null, n.notaId, id)}&gt;&lt;button&gt;+1 falta&lt;/button&gt;&lt;/form&gt;</code>.', obs:'A página é um Server Component: o formulário funciona sem nenhum <code>"use client"</code>.',
check: async t => { await t.esperar(() => t.$('#como-professor'), 4000); await t.clicar('#como-professor'); await t.esperar(() => /professor/.test((t.$('#perfil') || {}).textContent || ''), 3000); const b = [...(t.$('#aluno-1') || { querySelectorAll: () => [] }).querySelectorAll('button')].find(x => /\+1 falta/.test(x.textContent)); if (!b || b.disabled) return t.ok(false, 'O botão "+1 falta" da Ana precisa estar num <form action={registrarFalta.bind(...)}>.'); await t.clicar(b); const ok = await t.esperar(() => /85%/.test(((t.$('#aluno-1 .frequencia')) || {}).textContent || ''), 3500); return t.ok(ok && /\.bind\s*\(/.test(t.fonte('app/(private)/professor/turmas/[id]/notas/page.tsx')), 'Um clique em "+1 falta" na Ana faz a frequência cair de 90% para 85%.'); }},
{t:'Só professor lança notas', d:'No começo de <code>salvarNota</code> e de <code>registrarFalta</code>, leia o cookie com <code>(await cookies()).get("perfil")?.value</code> (de <code>next/headers</code>). Se não for <code>"professor"</code>, <code>salvarNota</code> devolve <code>{ ok: false, mensagem: "Apenas professores podem lançar notas." }</code> e <code>registrarFalta</code> só retorna.', obs:'Esconder o botão não protege nada: a action pode ser chamada direto. A conferência precisa estar dentro dela.',
check: async t => { await t.esperar(() => t.$('#como-aluno'), 4000); await t.clicar('#como-aluno'); await t.esperar(() => /aluno/.test((t.$('#perfil') || {}).textContent || ''), 3000); const n = t.rede.log().filter(x => x.metodo === 'PATCH').length; const linha = t.$('#aluno-2'); await t.digitar(linha.querySelector('input[name=p1]'), '10'); await t.enviar(linha.querySelector('form')); const msg = await t.esperar(() => /Apenas professores/i.test(t.texto()), 3000); const fd = new FormData(); fd.set('notaId', '4'); fd.set('turmaId', '1'); fd.set('p1', '1'); fd.set('p2', '1'); const r = await t.acao('app/actions/notas.ts', 'salvarNota', { ok: false }, fd).catch(() => null); const gravou = t.rede.log().filter(x => x.metodo === 'PATCH').length > n; return t.ok(msg && r && r.ok === false && !gravou, 'Como aluno, salvar mostra "Apenas professores podem lançar notas." e nada é gravado.'); }}
],
quiz:[
{q:'O que <code>useOptimistic</code> faz?', ops:['Deixa a action mais rápida','Mostra na tela o resultado esperado enquanto a action roda; quando ela termina, vale o que veio do servidor','Guarda dados no navegador','Substitui o useActionState'], ok:1, exp:'A interface responde na hora; se a action falhar, o valor otimista some sozinho.'},
{q:'O que <code>"use server"</code> no topo de <code>app/actions/notas.ts</code> faz?', ops:['Transforma o arquivo em página','Torna as funções exportadas Server Functions, que podem ser chamadas pelo cliente','Liga o cache','Impede que o arquivo seja importado'], ok:1, exp:'Cada função exportada vira um endpoint que o Next chama por POST quando o cliente a usa.'},
{q:'Com <code>&lt;form action={salvarNota}&gt;</code>, o que a action recebe?', ops:['O evento de submit','Um FormData com os campos que têm name','Um objeto JSON','Nada'], ok:1, exp:'Os valores vêm como texto (ou File) no FormData, pelo atributo name.'},
{q:'Para passar o id da nota além do FormData:', ops:['Variável global','salvarNota.bind(null, nota.id)','useEffect','Cookie'], ok:1, exp:'bind cria uma nova action com os primeiros argumentos preenchidos. Um input hidden também funciona.'},
{q:'Em <code>const [estado, acao, pendente] = useActionState(salvarNota, inicial)</code>, <code>pendente</code> é:', ops:['O último erro','true enquanto a action está rodando','O FormData','A resposta HTTP'], ok:1, exp:'Use para desativar o botão e mostrar "Salvando…".'},
{q:'Por que validar dentro da action, se o formulário já tem <code>required</code>?', ops:['Não precisa','A action é um endpoint público: dá para chamá-la sem passar pelo formulário','Por causa do TypeScript','Para o CSS'], ok:1, exp:'Validação na tela é conforto; no servidor é segurança.'},
{q:'Depois de salvar, o professor precisa ver a média nova na hora. Use:', ops:['revalidateTag("notas", "max")','updateTag("notas-turma-1")','location.reload()','Nada, é automático'], ok:1, exp:'updateTag apaga a entrada e a página é renderizada com os dados novos na mesma resposta. revalidateTag com "max" entregaria o valor antigo uma vez.'},
{q:'Onde <b>não</b> dá para usar <code>updateTag</code>?', ops:['Numa Server Action de formulário','Numa Server Action chamada por onClick','Num Route Handler','Em nenhum desses'], ok:2, exp:'updateTag é exclusivo de Server Actions. Em Route Handlers, use revalidateTag(tag, "max").'},
{q:'Cadastrar uma matrícula a partir do app de celular de outra empresa pede:', ops:['Server Action','Route Handler','Server Component','Client Component'], ok:1, exp:'Clientes externos precisam de uma URL e um contrato HTTP estável: Route Handler.'},
{q:'Onde colocar o <code>redirect("/turmas")</code> numa action com <code>try/catch</code>?', ops:['Dentro do try','Dentro do catch','Depois do try/catch','Em qualquer lugar'], ok:2, exp:'redirect funciona lançando um erro especial; dentro do try, o catch o engoliria.'}
],
prog:[
{t:'Excluir com confirmação e redirect', enun:'Na página de um aviso (<code>/avisos/[id]</code>, Server Component), crie um botão <b>Excluir</b> que chama uma action com <code>bind</code>. A action apaga o aviso, chama <code>revalidatePath("/avisos")</code> e faz <code>redirect("/avisos")</code>.', dica:'O <code>redirect</code> vai no final, depois do <code>await</code>. Para confirmar, um Client Component pode chamar <code>confirm()</code> no <code>onSubmit</code> e cancelar com <code>e.preventDefault()</code>.',
coment:'A action termina levando o professor para a lista, que já vem atualizada.',
arq:[{n:'app/avisos/[id]/page.tsx', c:`import { notFound } from "next/navigation";
import { excluirAviso } from "@/app/actions";
import type { Aviso } from "@/types/api";

export default async function DetalheAviso({ params }: PageProps<"/avisos/[id]">) {
  const { id } = await params;
  const res = await fetch(\`\${process.env.API_URL}/avisos/\${id}\`);
  if (!res.ok) notFound();
  const aviso: Aviso = await res.json();

  return (
    <main className="mx-auto max-w-md space-y-3 p-8">
      <h1 className="text-xl font-bold">{aviso.titulo}</h1>
      <form action={excluirAviso.bind(null, id)}>
        <button className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white">Excluir</button>
      </form>
    </main>
  );
}
`},{n:'app/actions.ts', c:`"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function excluirAviso(id: string) {
  await fetch(\`\${process.env.API_URL}/avisos/\${id}\`, { method: "DELETE" });
  revalidatePath("/avisos");
  redirect("/avisos"); // fora de try/catch
}
`},{n:'app/avisos/page.tsx', c:`import Link from "next/link";
import type { Aviso } from "@/types/api";

export default async function Avisos() {
  const avisos: Aviso[] = await fetch(\`\${process.env.API_URL}/avisos\`).then((r) => r.json());
  return (
    <main className="mx-auto max-w-md p-8">
      <ul className="space-y-1">{avisos.map((a) => <li key={a.id}><Link href={\`/avisos/\${a.id}\`} className="text-blue-700 underline">{a.titulo}</Link></li>)}</ul>
    </main>
  );
}
`},{n:'app/page.tsx', c:`import Link from "next/link";

export default function Inicio() {
  return <main className="p-8"><Link href="/avisos" className="text-blue-700 underline">Avisos</Link></main>;
}
`},{n:'.env.local', c:ENV_LOCAL},{n:'types/api.ts', c:TIPOS_API},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Botão com useFormStatus', enun:'Crie um <code>BotaoEnviar</code> reaproveitável que lê o estado do formulário em que está com <code>useFormStatus()</code> (de <code>react-dom</code>) e mostra <b>Enviando…</b> enquanto a action roda.', dica:'<code>useFormStatus</code> só funciona num componente <b>dentro</b> do <code>&lt;form&gt;</code>, por isso o botão é um componente separado.',
coment:'O mesmo botão serve para todos os formulários do Portal, sem passar <code>pendente</code> por props.',
arq:[{n:'components/BotaoEnviar.tsx', c:`"use client";

import { useFormStatus } from "react-dom";

export function BotaoEnviar({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50">
      {pending ? "Enviando…" : children}
    </button>
  );
}
`},{n:'app/page.tsx', c:`import { BotaoEnviar } from "@/components/BotaoEnviar";

export default function Pagina() {
  async function enviar(formData: FormData) {
    "use server";
    await new Promise((r) => setTimeout(r, 1200));
    console.log("Sugestão recebida:", formData.get("texto"));
  }
  return (
    <main className="mx-auto max-w-md p-8">
      <form action={enviar} className="flex gap-2">
        <input name="texto" placeholder="Sugestão para a coordenação" className="flex-1 rounded-lg border px-3 py-2" />
        <BotaoEnviar>Enviar</BotaoEnviar>
      </form>
    </main>
  );
}
`},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]}
],
desafio:{titulo:'Mural da turma com Server Actions', rota:'/professor/turmas/1/avisos', abrir:'app/(private)/professor/turmas/[id]/avisos/page.tsx',
enun:`<p>O mural lista os avisos da turma pelo servidor, com cache (tag <code>avisos-turma-{id}</code>). Faça as alterações com Server Actions, sem nenhum <code>fetch</code> no navegador:</p>
<p><code>app/actions/avisos.ts</code> com <code>publicarAviso(anterior, formData)</code>: valida o título (pelo menos 5 letras, mensagem <b>O título precisa de pelo menos 5 letras.</b>), cria o aviso com a data de hoje, invalida a tag e devolve <code>{ ok: true, mensagem: "Aviso publicado." }</code>. E <code>excluirAviso(id, turmaId)</code>, que apaga e invalida.</p>
<p><code>components/avisos/FormAviso.tsx</code> (cliente) com <code>useActionState</code>, <code>&lt;input id="titulo" name="titulo"&gt;</code>, o botão <b>Publicar</b> (<b>Publicando…</b> enquanto roda) e a mensagem em <code>#mensagem</code>. Cada aviso ganha um botão <b>Excluir</b> num <code>&lt;form&gt;</code> com <code>bind</code>.</p>`,
arquivos:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, '.env.local':ENV_LOCAL, 'types/api.ts':TIPOS_API, 'lib/portal.ts':PORTAL, 'lib/avisos.ts':LIB_AVISOS, 'app/(private)/professor/turmas/[id]/avisos/page.tsx':MURAL_PAGINA_INI},
sol:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, '.env.local':ENV_LOCAL, 'types/api.ts':TIPOS_API, 'lib/portal.ts':PORTAL, 'lib/avisos.ts':LIB_AVISOS, 'app/actions/avisos.ts':ACOES_AVISOS, 'components/avisos/FormAviso.tsx':FORM_AVISO, 'app/(private)/professor/turmas/[id]/avisos/page.tsx':MURAL_PAGINA_SOL},
req:[
{t:'Actions em app/actions/avisos.ts', check: async t => { const f = t.fonte('app/actions/avisos.ts'); return t.ok(/^\s*["']use server["']/.test(f) && /export\s+async\s+function\s+publicarAviso/.test(f) && /export\s+async\s+function\s+excluirAviso/.test(f), 'Crie app/actions/avisos.ts com "use server", publicarAviso e excluirAviso.'); }},
{t:'Publicar aparece na lista, gravado pelo servidor', check: async t => { await t.esperar(() => t.$$('li').length === 2, 3000); if (!t.$('#titulo')) return t.ok(false, 'Falta o <input id="titulo">.'); await t.digitar('#titulo', 'Revisão para a P2 na quarta'); const b = t.$$('button').find(x => /publicar/i.test(x.textContent)); if (!b) return t.ok(false, 'Falta o botão "Publicar".'); await t.clicar(b); const ok = await t.esperar(() => t.$$('li').length === 3 && /Revisão para a P2/.test(t.texto()), 3500); const post = t.rede.ultima(x => x.metodo === 'POST' && /localhost:3001\/avisos$/.test(x.url)); const c = post ? t.rede.corpoEnviado(post) : null; return t.ok(ok && post && post.servidor && c && c.turmaId === '1' && /^\d{4}-\d{2}-\d{2}$/.test(c.data || '') && /Aviso publicado/.test(t.texto()), 'Publicar cria o aviso pelo servidor (turmaId "1", data de hoje), ele aparece na lista e a mensagem "Aviso publicado." é mostrada.'); }},
{t:'Título curto mostra o erro e não grava', check: async t => { await t.esperar(() => t.$$('li').length >= 2, 3000); const n = t.rede.log().filter(x => x.metodo === 'POST' && /localhost:3001\/avisos$/.test(x.url)).length; await t.digitar('#titulo', 'Oi'); const b = t.$$('button').find(x => /publicar/i.test(x.textContent)); await t.clicar(b); const msg = await t.esperar(() => /pelo menos 5 letras/i.test((t.$('#mensagem') || {}).textContent || ''), 3000); const gravou = t.rede.log().filter(x => x.metodo === 'POST' && /localhost:3001\/avisos$/.test(x.url)).length > n; return t.ok(msg && !gravou, 'Com "Oi", #mensagem mostra "O título precisa de pelo menos 5 letras." e nada é gravado.'); }},
{t:'Excluir com bind', check: async t => { await t.esperar(() => t.$$('li').length >= 2, 3000); const antes = t.$$('li').length; const b = t.$$('li button').find(x => /excluir/i.test(x.textContent)); if (!b) return t.ok(false, 'Cada aviso precisa de um botão "Excluir".'); await t.clicar(b); const ok = await t.esperar(() => t.$$('li').length === antes - 1, 3500); const del = t.rede.ultima(x => x.metodo === 'DELETE'); return t.ok(ok && del && del.servidor && /\.bind\s*\(/.test(t.fonte('app/(private)/professor/turmas/[id]/avisos/page.tsx')), 'Excluir apaga pelo servidor (DELETE /avisos/{id}) e a lista diminui.'); }},
{t:'Publicando… enquanto roda', check: async t => { await t.esperar(() => t.$$('li').length >= 2, 3000); t.rede.config({ latencia: 1500 }); if (!t.$('#titulo')) { t.rede.config({ latencia: 120 }); return t.ok(false, 'Falta o <input id="titulo">.'); } await t.digitar('#titulo', 'Laboratório aberto no sábado'); const f = t.$('#titulo').closest('form'); f.requestSubmit(); await t.espera(300); const b = f.querySelector('button'); const viu = b && b.disabled && /Publicando/.test(b.textContent); await t.esperar(() => /Aviso publicado/.test(t.texto()), 5000); t.rede.config({ latencia: 120 }); return t.ok(viu && /useActionState/.test(t.fonte('components/avisos/FormAviso.tsx')), 'Com useActionState, o botão fica desativado com "Publicando…" enquanto a action roda.'); }},
{t:'Nada de fetch no navegador', check: async t => { if (!/^\s*["']use server["']/.test(t.fonte('app/actions/avisos.ts'))) return t.ok(false, 'Primeiro crie as Server Actions em app/actions/avisos.ts.'); const doNavegador = t.rede.log().filter(x => !x.servidor && !x.acao && /localhost:3001/.test(x.url)); return t.ok(doNavegador.length === 0 && t.erros().length === 0 && !t.temErroDeExecucao(), 'Todas as chamadas à API do Portal devem sair do servidor, e a aba Problemas deve estar vazia.'); }}
]},
projeto:{versao:'V5.0 · parte 3',
lab:{rota:'/professor/turmas/1/notas', arquivos:[{n:'src/lib/portal.ts', c:PORTAL},{n:'src/types/api.ts', c:TIPOS_API},{n:'src/utils/notas.ts', c:UTIL_NOTAS},{n:'.env.local', c:ENV_LOCAL}]},
intro:`<p>O professor passa a lançar notas e faltas pelo Portal, com as alterações feitas no servidor por Server Actions. O login ainda é simulado por um cookie; na aula 20 ele vem do Supabase.</p>`,
passos:[
{t:'Diário da turma no servidor', arq:[{n:'src/lib/notas.ts', c:LIB_DIARIO}]},
{t:'Server Actions', d:'<p>Ações de alteração ficam em <code>src/app/actions/</code>, uma por assunto.</p>', arq:[{n:'src/app/actions/notas.ts', c:ACOES_NOTAS},{n:'src/app/actions/sessao.ts', c:ACAO_SESSAO}]},
{t:'Formulário e página', arq:[{n:'src/components/notas/FormNota.tsx', c:FORM_NOTA},{n:'src/components/SeletorPerfil.tsx', c:SELETOR_PERFIL},{n:'src/app/(private)/professor/turmas/[id]/notas/page.tsx', c:PAGINA_NOTAS(true)}]},
{t:'Link a partir da turma', d:'<p>Na página <code>/professor/turmas/[id]</code> da aula 13, acrescente um link <b>Lançar notas</b> para <code>/professor/turmas/{id}/notas</code>.</p>'},
{t:'Teste a segurança', d:'<p>Entre como aluno e tente salvar: a mensagem aparece e o <code>db.json</code> não muda. Confira também no terminal do <code>npm run dev</code> as linhas <code>POST /professor/turmas/1/notas</code> de cada action.</p>'}
],
checklist:['<code>src/app/actions/notas.ts</code> com <code>"use server"</code>, <code>salvarNota</code> e <code>registrarFalta</code>','Validação com Zod (<code>z.coerce.number()</code>) dentro da action','Conferência de perfil no início de cada action','<code>updateTag</code> da turma depois de gravar','<code>FormNota</code> com <code>useActionState</code> e "Salvando…"','"+1 falta" com <code>bind</code> num Server Component'],
commit:`git add .
git commit -m "Aula 15: lançamento de notas e faltas com Server Actions"
git push`}
});
