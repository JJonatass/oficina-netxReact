/* Aula 14 — Desenvolvimento de APIs próprias (Route Handlers) */
const LIB_TURMAS_API = `import type { Matricula, Turma } from "@/types/api";

// Formato que a API do Portal devolve para uma turma.
export interface TurmaResumo {
  id: string;
  disciplina: string;
  professor: string;
  semestre: string;
  vagas: number;
  matriculados: number;
}

export function resumirTurma(turma: Turma, matriculas: Matricula[]): TurmaResumo {
  return {
    id: turma.id,
    disciplina: turma.disciplina?.nome ?? "?",
    professor: turma.professor,
    semestre: turma.semestre,
    vagas: turma.vagas,
    matriculados: matriculas.filter((m) => m.turmaId === turma.id).length,
  };
}
`;
const SCHEMA_MATRICULA = `import { z } from "zod";

export const matriculaSchema = z.object({
  alunoId: z.string({ error: "Informe o aluno." }).regex(/^\\d+$/, "alunoId deve ser o id de um aluno."),
});

export type NovaMatricula = z.infer<typeof matriculaSchema>;
`;
const ROTA_TURMAS_INI = `// GET /api/turmas: a primeira rota da API do Portal.
export async function GET() {
  return Response.json({ mensagem: "API do Portal no ar" });
}
`;
const ROTA_TURMAS = `import type { NextRequest } from "next/server";
import { portal } from "@/lib/portal";
import { resumirTurma } from "@/lib/turmas";
import type { Matricula, Turma } from "@/types/api";

// GET /api/turmas?busca=banco
export async function GET(request: NextRequest) {
  const busca = request.nextUrl.searchParams.get("busca")?.toLowerCase() ?? "";

  const [turmas, matriculas] = await Promise.all([
    portal<Turma[]>("/turmas?_embed=disciplina"),
    portal<Matricula[]>("/matriculas"),
  ]);

  const resumo = turmas
    .map((t) => resumirTurma(t, matriculas))
    .filter((t) => t.disciplina.toLowerCase().includes(busca));

  return Response.json(resumo);
}
`;
const ROTA_TURMA_ID = `import { ErroPortal, portal } from "@/lib/portal";
import { resumirTurma } from "@/lib/turmas";
import type { Matricula, Turma } from "@/types/api";

// GET /api/turmas/2
export async function GET(_request: Request, ctx: RouteContext<"/api/turmas/[id]">) {
  const { id } = await ctx.params;
  try {
    const [turma, matriculas] = await Promise.all([
      portal<Turma>(\`/turmas/\${id}?_embed=disciplina\`),
      portal<Matricula[]>(\`/matriculas?turmaId=\${id}\`),
    ]);
    return Response.json(resumirTurma(turma, matriculas));
  } catch (e) {
    if (e instanceof ErroPortal && e.status === 404) {
      return Response.json({ erro: "Turma não encontrada." }, { status: 404 });
    }
    throw e; // outro problema: o Next responde 500 e registra o erro no terminal
  }
}
`;
const ROTA_MATRICULAS = `import { z } from "zod";
import { ErroPortal, portal } from "@/lib/portal";
import { matriculaSchema } from "@/schemas/matricula";
import type { Aluno, Matricula } from "@/types/api";

type Contexto = RouteContext<"/api/turmas/[id]/matriculas">;

async function turmaExiste(id: string): Promise<boolean> {
  try {
    await portal(\`/turmas/\${id}\`);
    return true;
  } catch (e) {
    if (e instanceof ErroPortal && e.status === 404) return false;
    throw e;
  }
}

// GET /api/turmas/1/matriculas
export async function GET(_request: Request, ctx: Contexto) {
  const { id } = await ctx.params;
  if (!(await turmaExiste(id))) return Response.json({ erro: "Turma não encontrada." }, { status: 404 });

  const lista = await portal<Matricula[]>(\`/matriculas?turmaId=\${id}&_embed=aluno\`);
  const inscritos = lista
    .filter((m) => m.aluno)
    .map((m) => ({ id: m.id, alunoId: m.alunoId, nome: m.aluno!.nome, matricula: m.aluno!.matricula }))
    .sort((a, b) => a.nome.localeCompare(b.nome));

  return Response.json(inscritos);
}

// POST /api/turmas/1/matriculas   { "alunoId": "6" }
export async function POST(request: Request, ctx: Contexto) {
  const { id } = await ctx.params;

  let corpo: unknown;
  try {
    corpo = await request.json();
  } catch {
    return Response.json({ erro: "Envie um JSON válido." }, { status: 400 });
  }

  const r = matriculaSchema.safeParse(corpo);
  if (!r.success) {
    return Response.json({ erro: "Dados inválidos.", campos: z.flattenError(r.error).fieldErrors }, { status: 422 });
  }

  if (!(await turmaExiste(id))) return Response.json({ erro: "Turma não encontrada." }, { status: 404 });

  const { alunoId } = r.data;
  const [alunos, repetidas] = await Promise.all([
    portal<Aluno[]>(\`/alunos?id=\${alunoId}\`),
    portal<Matricula[]>(\`/matriculas?turmaId=\${id}&alunoId=\${alunoId}\`),
  ]);
  if (alunos.length === 0) return Response.json({ erro: "Aluno não encontrado." }, { status: 404 });
  if (repetidas.length > 0) return Response.json({ erro: "Aluno já matriculado nesta turma." }, { status: 409 });

  const nova = await portal<Matricula>("/matriculas", {
    method: "POST",
    body: JSON.stringify({ alunoId, turmaId: id }),
  });
  return Response.json(nova, { status: 201, headers: { Location: \`/api/matriculas/\${nova.id}\` } });
}
`;
const ROTA_MATRICULA_ID = `import { ErroPortal, portal } from "@/lib/portal";

// DELETE /api/matriculas/5
export async function DELETE(_request: Request, ctx: RouteContext<"/api/matriculas/[id]">) {
  const { id } = await ctx.params;
  try {
    await portal(\`/matriculas/\${id}\`, { method: "DELETE" });
  } catch (e) {
    if (e instanceof ErroPortal && e.status === 404) {
      return Response.json({ erro: "Matrícula não encontrada." }, { status: 404 });
    }
    throw e;
  }
  return new Response(null, { status: 204 }); // deu certo, nada a devolver
}
`;
const PAINEL_MATRICULAS = (comErroDaApi) => `"use client";

import { useEffect, useState } from "react";

interface TurmaResumo { id: string; disciplina: string; vagas: number; matriculados: number }
interface Inscrito { id: string; alunoId: string; nome: string; matricula: string }

const ALUNOS = [
  ["1", "Ana Beatriz"], ["2", "Bruno Costa"], ["3", "Carla Dias"], ["4", "Diego Ramos"],
  ["5", "Elisa Martins"], ["6", "Fábio Nunes"], ["7", "Gabriela Lins"], ["8", "Heitor Araújo"],
];

// A tela fala só com a API do próprio Next (/api/...). Ela não sabe que o json-server existe.
export function PainelMatriculas() {
  const [turmas, setTurmas] = useState<TurmaResumo[]>([]);
  const [turmaId, setTurmaId] = useState("1");
  const [inscritos, setInscritos] = useState<Inscrito[]>([]);
  const [alunoId, setAlunoId] = useState("");
  const [mensagem, setMensagem] = useState("");

  async function carregar(id: string) {
    const [t, i] = await Promise.all([
      fetch("/api/turmas").then((r) => (r.ok ? r.json() : [])),
      fetch(\`/api/turmas/\${id}/matriculas\`).then((r) => (r.ok ? r.json() : [])),
    ]);
    setTurmas(Array.isArray(t) ? t : []);
    setInscritos(Array.isArray(i) ? i : []);
  }

  useEffect(() => {
    carregar(turmaId);
  }, [turmaId]);

  async function matricular(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(\`/api/turmas/\${turmaId}/matriculas\`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ alunoId }),
    });
    if (res.ok) {
      setMensagem("Matrícula feita.");
      setAlunoId("");
      carregar(turmaId);
    } else {
${comErroDaApi ? `      const dados: { erro?: string } = await res.json().catch(() => ({}));
      setMensagem(dados.erro ?? "Erro ao matricular.");` : `      setMensagem("Erro ao matricular.");`}
    }
  }

  async function cancelar(id: string) {
    await fetch(\`/api/matriculas/\${id}\`, { method: "DELETE" });
    carregar(turmaId);
  }

  return (
    <section className="space-y-4">
      <select id="turma" value={turmaId} onChange={(e) => setTurmaId(e.target.value)} className="rounded-lg border px-3 py-2">
        {turmas.length === 0 && <option value="1">Turma 1</option>}
        {turmas.map((t) => (
          <option key={t.id} value={t.id}>{t.disciplina} ({t.matriculados}/{t.vagas})</option>
        ))}
      </select>

      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {inscritos.map((i) => (
          <li key={i.id} className="flex items-center justify-between px-4 py-2">
            <span>{i.nome} <span className="text-sm text-slate-500">{i.matricula}</span></span>
            <button onClick={() => cancelar(i.id)} className="text-sm text-red-700">Cancelar</button>
          </li>
        ))}
      </ul>

      <form onSubmit={matricular} className="flex gap-2">
        <select id="aluno" value={alunoId} onChange={(e) => setAlunoId(e.target.value)} className="flex-1 rounded-lg border px-3 py-2">
          <option value="">Escolha o aluno</option>
          {ALUNOS.map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
        </select>
        <button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">Matricular</button>
      </form>
      {mensagem && <p id="mensagem" role="status" className="text-sm">{mensagem}</p>}
    </section>
  );
}
`;
const PAGINA_MATRICULAS = `import { PainelMatriculas } from "@/components/matriculas/PainelMatriculas";

export default function Matriculas() {
  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Matrículas</h1>
      <PainelMatriculas />
    </main>
  );
}
`;
const OF14_BASE = {'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, '.env.local':ENV_LOCAL, 'types/api.ts':TIPOS_API, 'lib/portal.ts':PORTAL, 'lib/turmas.ts':LIB_TURMAS_API, 'schemas/matricula.ts':SCHEMA_MATRICULA, 'app/(private)/coordenacao/matriculas/page.tsx':PAGINA_MATRICULAS};

/* desafio: API de avisos */
const SCHEMA_AVISO = `import { z } from "zod";

export const avisoSchema = z.object({
  titulo: z.string({ error: "Informe o título." }).trim().min(5, "O título precisa de pelo menos 5 letras."),
  turmaId: z.string({ error: "Informe a turma." }).regex(/^\\d+$/, "Turma inválida."),
});

export type NovoAviso = z.infer<typeof avisoSchema>;
`;
const DESAFIO14_PAGINA = `export default function Inicio() {
  return (
    <main className="mx-auto max-w-2xl space-y-2 p-6">
      <h1 className="text-2xl font-bold">API de avisos</h1>
      <p>Teste a sua API pela aba Rede, ou com o painel de verificações. Exemplos:</p>
      <pre className="rounded-lg bg-slate-900 p-3 text-sm text-slate-100">{\`GET    /api/avisos?turmaId=1
POST   /api/avisos        { "titulo": "...", "turmaId": "2" }
PATCH  /api/avisos/3      { "titulo": "..." }
DELETE /api/avisos/3\`}</pre>
    </main>
  );
}
`;
const ROTA_AVISOS = `import { z } from "zod";
import { ErroPortal, portal } from "@/lib/portal";
import { avisoSchema } from "@/schemas/aviso";
import type { Aviso } from "@/types/api";

// GET /api/avisos?turmaId=1
export async function GET(request: Request) {
  const turmaId = new URL(request.url).searchParams.get("turmaId");
  const filtro = turmaId ? \`&turmaId=\${turmaId}\` : "";
  const avisos = await portal<Aviso[]>(\`/avisos?_sort=-data\${filtro}\`);
  return Response.json(avisos);
}

// POST /api/avisos
export async function POST(request: Request) {
  const corpo = await request.json().catch(() => null);
  const r = avisoSchema.safeParse(corpo);
  if (!r.success) {
    return Response.json({ erro: "Dados inválidos.", campos: z.flattenError(r.error).fieldErrors }, { status: 422 });
  }
  try {
    await portal(\`/turmas/\${r.data.turmaId}\`);
  } catch (e) {
    if (e instanceof ErroPortal && e.status === 404) return Response.json({ erro: "Turma não encontrada." }, { status: 404 });
    throw e;
  }
  // A data é decidida pelo servidor: o cliente não escolhe.
  const novo = await portal<Aviso>("/avisos", {
    method: "POST",
    body: JSON.stringify({ ...r.data, data: new Date().toISOString().slice(0, 10) }),
  });
  return Response.json(novo, { status: 201 });
}
`;
const ROTA_AVISO_ID = `import { z } from "zod";
import { ErroPortal, portal } from "@/lib/portal";
import { avisoSchema } from "@/schemas/aviso";
import type { Aviso } from "@/types/api";

type Contexto = RouteContext<"/api/avisos/[id]">;
const naoEncontrado = () => Response.json({ erro: "Aviso não encontrado." }, { status: 404 });

// PATCH /api/avisos/3   { "titulo": "..." }
export async function PATCH(request: Request, ctx: Contexto) {
  const { id } = await ctx.params;
  const r = avisoSchema.partial().safeParse(await request.json().catch(() => null));
  if (!r.success) {
    return Response.json({ erro: "Dados inválidos.", campos: z.flattenError(r.error).fieldErrors }, { status: 422 });
  }
  try {
    const atualizado = await portal<Aviso>(\`/avisos/\${id}\`, { method: "PATCH", body: JSON.stringify(r.data) });
    return Response.json(atualizado);
  } catch (e) {
    if (e instanceof ErroPortal && e.status === 404) return naoEncontrado();
    throw e;
  }
}

// DELETE /api/avisos/3
export async function DELETE(_request: Request, ctx: Contexto) {
  const { id } = await ctx.params;
  try {
    await portal(\`/avisos/\${id}\`, { method: "DELETE" });
  } catch (e) {
    if (e instanceof ErroPortal && e.status === 404) return naoEncontrado();
    throw e;
  }
  return new Response(null, { status: 204 });
}
`;


MODS.push({
id:'route-handlers', n:14, u:4, curto:'APIs próprias',
titulo:'Desenvolvimento de APIs próprias',
sub:'Route Handlers, request, response, métodos HTTP, validação e status codes',
slides:[
{t:'Como disponibilizar uma API?', h:`
<div class="problema"><b>O problema</b>O json-server aceita qualquer coisa: matrícula repetida, aluno que não existe, aviso sem título. Todas as regras estão na tela, e qualquer pessoa com o DevTools aberto passa por cima delas. E quando o Portal ganhar um app de celular, ele vai precisar de uma API com as mesmas regras.</div>
<p class="lead">Com <b>Route Handlers</b>, o próprio projeto Next publica endpoints HTTP: <code>/api/turmas</code>, <code>/api/matriculas</code>... É ali que ficam a validação e as regras de negócio, no servidor.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>criar rotas de API com <code>route.ts</code> e um método HTTP por função;</li>
<li>ler query string, parâmetros dinâmicos e corpo JSON;</li>
<li>validar a entrada com Zod e responder com o status code certo;</li>
<li>consumir a sua API num Client Component e testá-la com curl.</li></ul></div>`},
{t:'route.ts: uma função por método', rota:'/', h:`
<table class="cmp"><tr><th>Arquivo</th><th>URL</th></tr>
<tr><td><code>app/api/turmas/route.ts</code></td><td><code>/api/turmas</code></td></tr>
<tr><td><code>app/api/turmas/[id]/route.ts</code></td><td><code>/api/turmas/2</code></td></tr>
<tr><td><code>app/api/turmas/[id]/matriculas/route.ts</code></td><td><code>/api/turmas/2/matriculas</code></td></tr></table>
<pre class="t">export async function GET(request: Request) { ... }
export async function POST(request: Request) { ... }
// Método não exportado → 405 Method Not Allowed, automático</pre>
<div class="free">Uma pasta tem <code>page.tsx</code> <b>ou</b> <code>route.ts</code>, nunca os dois. Por isso a convenção é deixar a API em <code>app/api/</code>. No exemplo, o botão chama a rota e a resposta aparece na aba Rede.</div>`,
arq:[{n:'app/api/ola/route.ts', c:`export async function GET(request: Request) {
  const nome = new URL(request.url).searchParams.get("nome") ?? "visitante";
  console.log("GET /api/ola chamado por", nome); // sai no terminal do servidor
  return Response.json({ mensagem: \`Olá, \${nome}!\`, hora: new Date().toLocaleTimeString("pt-BR") });
}
`},{n:'app/page.tsx', c:`"use client";

import { useState } from "react";

export default function Pagina() {
  const [resposta, setResposta] = useState("");
  async function chamar() {
    const res = await fetch("/api/ola?nome=Ana");
    setResposta(JSON.stringify(await res.json()));
  }
  return (
    <main className="space-y-3 p-8">
      <button onClick={chamar} className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">Chamar /api/ola</button>
      <pre className="rounded-lg bg-white p-3">{resposta}</pre>
    </main>
  );
}
`},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Lendo a requisição', h:`
<table class="cmp"><tr><th>O que</th><th>Como</th></tr>
<tr><td>Query string <code>?busca=banco</code></td><td><code>request.nextUrl.searchParams.get("busca")</code> (com <code>NextRequest</code>) ou <code>new URL(request.url).searchParams</code></td></tr>
<tr><td>Corpo JSON</td><td><code>await request.json()</code> (lança erro se não for JSON)</td></tr>
<tr><td>Formulário</td><td><code>await request.formData()</code></td></tr>
<tr><td>Cabeçalhos</td><td><code>request.headers.get("authorization")</code></td></tr>
<tr><td>Cookies</td><td><code>request.cookies.get("perfil")</code> (com <code>NextRequest</code>) ou <code>await cookies()</code></td></tr>
<tr><td>Parâmetro <code>[id]</code></td><td>Segundo argumento: <code>const { id } = await ctx.params</code></td></tr></table>
<pre class="t">export async function GET(request: Request, ctx: RouteContext&lt;"/api/turmas/[id]"&gt;) {
  const { id } = await ctx.params;   // params é uma Promise no Next 15+
  ...
}</pre>`},
{t:'Respondendo', h:`
<pre class="t">return Response.json(turmas);                                     // 200
return Response.json(nova, { status: 201 });                       // criado
return Response.json({ erro: "Turma não encontrada." }, { status: 404 });
return new Response(null, { status: 204 });                        // sem corpo
return NextResponse.redirect(new URL("/entrar", request.url));     // next/server</pre>
<table class="cmp"><tr><th>Status</th><th>Quando usar na API do Portal</th></tr>
<tr><td><b>200</b> OK</td><td>Leitura ou alteração bem-sucedida</td></tr>
<tr><td><b>201</b> Created</td><td>Matrícula ou aviso criado (devolva o objeto criado)</td></tr>
<tr><td><b>204</b> No Content</td><td>Exclusão feita</td></tr>
<tr><td><b>400</b> Bad Request</td><td>O corpo nem é um JSON válido</td></tr>
<tr><td><b>401</b> / <b>403</b></td><td>Sem login / logado, mas sem permissão (aula 16)</td></tr>
<tr><td><b>404</b> Not Found</td><td>Turma, aluno ou matrícula não existe</td></tr>
<tr><td><b>405</b></td><td>Método não exportado (automático)</td></tr>
<tr><td><b>409</b> Conflict</td><td>Aluno já matriculado nesta turma</td></tr>
<tr><td><b>422</b> Unprocessable</td><td>JSON válido, mas os dados não passam na validação</td></tr>
<tr><td><b>500</b> / <b>502</b></td><td>Erro inesperado / a API do Portal (json-server) falhou</td></tr></table>`},
{t:'Validando com Zod', rota:'/', h:`
<p class="lead">Tudo que chega do cliente é suspeito. O schema da aula 08 volta, agora no servidor, onde ninguém consegue pular a validação.</p>
<pre class="t">const r = matriculaSchema.safeParse(await request.json());
if (!r.success) {
  return Response.json(
    { erro: "Dados inválidos.", campos: z.flattenError(r.error).fieldErrors },
    { status: 422 },
  );
}
const { alunoId } = r.data;   // daqui pra frente, tipado e confiável</pre>
<div class="free">No exemplo, envie os três corpos e compare as respostas na aba Rede.</div>`,
arq:[{n:'app/api/notas/route.ts', c:`import { z } from "zod";

const notaSchema = z.object({
  alunoId: z.string().min(1, "Informe o aluno."),
  valor: z.number().min(0, "A nota vai de 0 a 10.").max(10, "A nota vai de 0 a 10."),
});

export async function POST(request: Request) {
  let corpo: unknown;
  try {
    corpo = await request.json();
  } catch {
    return Response.json({ erro: "Envie um JSON válido." }, { status: 400 });
  }
  const r = notaSchema.safeParse(corpo);
  if (!r.success) {
    return Response.json({ erro: "Dados inválidos.", campos: z.flattenError(r.error).fieldErrors }, { status: 422 });
  }
  return Response.json({ ok: true, recebido: r.data }, { status: 201 });
}
`},{n:'app/page.tsx', c:`"use client";

import { useState } from "react";

const CORPOS = {
  "Nota válida": JSON.stringify({ alunoId: "1", valor: 8.5 }),
  "Nota 15": JSON.stringify({ alunoId: "1", valor: 15 }),
  "Não é JSON": "nota=8",
};

export default function Pagina() {
  const [saida, setSaida] = useState("");
  async function enviar(corpo: string) {
    const res = await fetch("/api/notas", { method: "POST", headers: { "Content-Type": "application/json" }, body: corpo });
    setSaida(res.status + "  " + (await res.text()));
  }
  return (
    <main className="space-y-3 p-8">
      <div className="flex gap-2">
        {Object.entries(CORPOS).map(([rotulo, corpo]) => (
          <button key={rotulo} onClick={() => enviar(corpo)} className="rounded-lg border bg-white px-3 py-2">{rotulo}</button>
        ))}
      </div>
      <pre className="whitespace-pre-wrap rounded-lg bg-white p-3 text-sm">{saida}</pre>
    </main>
  );
}
`},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'A API conversa com o backend', h:`
<div class="fluxo"><div><b>Navegador</b><code>fetch("/api/turmas")</code></div><span>→</span><div><b>Route Handler</b>valida, aplica regras</div><span>→</span><div><b>lib/portal.ts</b><code>server-only</code>, <code>API_URL</code></div><span>→</span><div><b>json-server</b> (hoje) · <b>Supabase</b> (aula 18)</div></div>
<pre class="t">// lib/portal.ts
export async function portal&lt;T&gt;(caminho: string, init?: RequestInit): Promise&lt;T&gt; {
  const res = await fetch(API + caminho, { ...init, headers: { "Content-Type": "application/json" } });
  if (!res.ok) throw new ErroPortal(res.status, caminho);
  return res.json();
}</pre>
<div class="free">Quando o banco trocar de json-server para Supabase, só o <code>lib/</code> muda. A tela e o contrato da API (<code>/api/turmas</code>, os status codes) continuam iguais.</div>`},
{t:'Erros sem vazamento', h:`
<div class="cards">
<div class="card"><b>Esperados</b>Turma inexistente, matrícula repetida: responda com o status certo e uma mensagem clara em <code>{ erro }</code>.</div>
<div class="card"><b>Inesperados</b>Deixe o erro subir (<code>throw e</code>): o Next responde 500 e registra a pilha no terminal. Nunca devolva <code>e.stack</code> ao cliente.</div>
<div class="card"><b>Formato único</b>Toda resposta de erro da API do Portal tem <code>erro</code> e, na validação, <code>campos</code>. A tela sabe sempre onde procurar a mensagem.</div>
</div>`},
{t:'Quem chama a sua API?', h:`
<table class="cmp"><tr><th>Quem</th><th>Como</th></tr>
<tr><td>Client Component</td><td><code>fetch("/api/turmas")</code>: endereço relativo, mesmo domínio, sem CORS</td></tr>
<tr><td>App de celular, outro sistema</td><td><code>https://portal.profjon.com.br/api/turmas</code></td></tr>
<tr><td>Server Component</td><td><b>Não chame a própria API.</b> Importe a função de <code>lib/</code> e chame direto: evita uma viagem HTTP inteira</td></tr>
<tr><td>Formulário do próprio Portal</td><td>Muitas vezes uma Server Action é mais simples (aula 15)</td></tr></table>
<div class="free">No servidor, <code>fetch("/api/turmas")</code> nem funciona: não existe "endereço atual". O playground mostra o erro <i>Failed to parse URL</i> se você tentar.</div>`},
{t:'Testando a API', h:`
<pre class="t">curl http://localhost:3000/api/turmas
curl "http://localhost:3000/api/turmas?busca=banco"
curl -i http://localhost:3000/api/turmas/99            # -i mostra o status

curl -i -X POST http://localhost:3000/api/turmas/3/matriculas \\
  -H "Content-Type: application/json" \\
  -d '{"alunoId":"2"}'

curl -i -X DELETE http://localhost:3000/api/matriculas/8</pre>
<div class="cards">
<div class="card"><b>No VS Code</b>A extensão <b>REST Client</b> roda requisições escritas num arquivo <code>api.http</code>, que pode ir para o Git como documentação.</div>
<div class="card"><b>Cache</b>Route Handlers são dinâmicos: rodam a cada requisição. Para guardar, use <code>"use cache"</code> nas funções de <code>lib/</code>, como na aula 13.</div>
</div>`}
],
resumo:['<code>app/api/.../route.ts</code> exporta uma função por método HTTP; método ausente responde 405.','<code>request.json()</code>, <code>searchParams</code>, <code>headers</code> e <code>await ctx.params</code> leem a requisição.','<code>Response.json(dados, { status })</code> responde; 201 para criado, 204 para excluído, 404, 409 e 422 para erros esperados.','Zod com <code>safeParse</code> valida no servidor; <code>z.flattenError</code> devolve as mensagens por campo.','O acesso ao backend fica em <code>lib/</code> com <code>server-only</code>; a tela só conhece <code>/api/...</code>.','Server Components chamam <code>lib/</code> direto, não a própria API.'],
oficinaIntro:`<p>O painel de matrículas da coordenação já está pronto e chama <code>/api/turmas</code> e companhia, mas a API ainda não existe. Construa-a rota por rota. <code>lib/portal.ts</code> (acesso ao json-server), <code>lib/turmas.ts</code> e <code>schemas/matricula.ts</code> já estão prontos. Veja as respostas na aba <b>Rede</b> e as linhas de log no <b>Console</b>.</p>`,
oficina:{rota:'/coordenacao/matriculas', abrir:'app/api/turmas/route.ts', arquivos:Object.assign({}, OF14_BASE, {'app/api/turmas/route.ts':ROTA_TURMAS_INI, 'components/matriculas/PainelMatriculas.tsx':PAINEL_MATRICULAS(false)}),
sol:Object.assign({}, OF14_BASE, {'app/api/turmas/route.ts':ROTA_TURMAS, 'app/api/turmas/[id]/route.ts':ROTA_TURMA_ID, 'app/api/turmas/[id]/matriculas/route.ts':ROTA_MATRICULAS, 'app/api/matriculas/[id]/route.ts':ROTA_MATRICULA_ID, 'components/matriculas/PainelMatriculas.tsx':PAINEL_MATRICULAS(true)})},
pratica:[
{t:'Liste as turmas', d:'Em <code>app/api/turmas/route.ts</code>, o <code>GET</code> busca <code>/turmas?_embed=disciplina</code> e <code>/matriculas</code> com <code>portal()</code>, em paralelo, e devolve <code>turmas.map((t) =&gt; resumirTurma(t, matriculas))</code>.', obs:'O select do painel passa a mostrar "Algoritmos (3/40)".',
check: async t => { const r = await t.pedir('/api/turmas'); if (r.status !== 200 || !Array.isArray(r.json)) return t.ok(false, 'GET /api/turmas deve responder 200 com um array de turmas (veio ' + r.status + ': ' + String(r.corpo).slice(0, 60) + ').'); const a = r.json.find(x => x.id === '1'); return t.ok(r.json.length === 3 && a && a.disciplina === 'Algoritmos' && a.matriculados === 3 && a.vagas === 40, 'Cada turma no formato de resumirTurma: a turma 1 é Algoritmos, 3 matriculados e 40 vagas.'); }},
{t:'Filtre pela query string', d:'Aceite <code>?busca=</code>: com <code>request.nextUrl.searchParams.get("busca")</code> (tipando o parâmetro como <code>NextRequest</code>), devolva só as turmas cuja disciplina contém o texto, sem diferenciar maiúsculas.', obs:'Sem <code>busca</code>, todas as turmas continuam vindo.',
check: async t => { const r = await t.pedir('/api/turmas?busca=BANCO'); const todas = await t.pedir('/api/turmas'); return t.ok(r.status === 200 && Array.isArray(r.json) && r.json.length === 1 && r.json[0].disciplina === 'Banco de Dados' && Array.isArray(todas.json) && todas.json.length === 3, '?busca=BANCO devolve só Banco de Dados; sem busca, as 3 turmas.'); }},
{t:'Crie a rota dinâmica', d:'Crie <code>app/api/turmas/[id]/route.ts</code>. O <code>GET</code> lê <code>const { id } = await ctx.params</code> e devolve o resumo da turma. Se o <code>portal()</code> lançar <code>ErroPortal</code> com status 404, responda <code>{ erro: "Turma não encontrada." }</code> com status 404.', obs:'Qualquer outro erro: <code>throw e</code>, e o Next responde 500.',
check: async t => { const ok = await t.pedir('/api/turmas/2'); const nao = await t.pedir('/api/turmas/99'); return t.ok(ok.status === 200 && ok.json && ok.json.disciplina === 'Banco de Dados' && ok.json.matriculados === 4 && nao.status === 404 && nao.json && /não encontrada/i.test(nao.json.erro || ''), '/api/turmas/2 → 200 com Banco de Dados (4 matriculados); /api/turmas/99 → 404 com { erro }.'); }},
{t:'Liste os matriculados', d:'Crie <code>app/api/turmas/[id]/matriculas/route.ts</code>. O <code>GET</code> busca <code>/matriculas?turmaId=...&amp;_embed=aluno</code> e devolve <code>{ id, alunoId, nome, matricula }</code> de cada um, em ordem alfabética. Turma inexistente: 404.', obs:'O painel agora mostra os alunos da turma escolhida.',
check: async t => { const r = await t.pedir('/api/turmas/1/matriculas'); const nao = await t.pedir('/api/turmas/99/matriculas'); const nomes = Array.isArray(r.json) ? r.json.map(x => x.nome).join(',') : ''; return t.ok(r.status === 200 && nomes === 'Ana Beatriz,Bruno Costa,Heitor Araújo' && r.json[0].matricula === '2026001' && r.json[0].id && nao.status === 404, 'GET /api/turmas/1/matriculas → Ana, Bruno e Heitor (com id e matrícula); turma 99 → 404.'); }},
{t:'Matricule com validação', d:'No mesmo arquivo, o <code>POST</code>: JSON inválido → <b>400</b>; não passa no <code>matriculaSchema</code> → <b>422</b> com <code>campos</code>; turma ou aluno inexistente → <b>404</b>; aluno já matriculado → <b>409</b> <code>{ erro: "Aluno já matriculado nesta turma." }</code>; tudo certo → cria em <code>/matriculas</code> e responde <b>201</b> com a matrícula.', obs:'Cada <code>return</code> antecipado deixa o caminho feliz no fim, sem <code>if</code> aninhado.',
check: async t => { const P = c => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: typeof c === 'string' ? c : JSON.stringify(c) }); const ruim = await t.pedir('/api/turmas/3/matriculas', P('alunoId=2')); const inv = await t.pedir('/api/turmas/3/matriculas', P({})); const semAluno = await t.pedir('/api/turmas/3/matriculas', P({ alunoId: '99' })); const ok = await t.pedir('/api/turmas/3/matriculas', P({ alunoId: '2' })); const rep = await t.pedir('/api/turmas/3/matriculas', P({ alunoId: '2' })); const notas = []; if (ruim.status !== 400) notas.push('JSON inválido → 400 (veio ' + ruim.status + ')'); if (inv.status !== 422 || !inv.json || !inv.json.campos) notas.push('{} → 422 com campos (veio ' + inv.status + ')'); if (semAluno.status !== 404) notas.push('aluno 99 → 404 (veio ' + semAluno.status + ')'); if (ok.status !== 201 || !ok.json || ok.json.alunoId !== '2') notas.push('aluno 2 na turma 3 → 201 com a matrícula (veio ' + ok.status + ')'); if (rep.status !== 409) notas.push('repetir → 409 (veio ' + rep.status + ')'); return t.ok(!notas.length, notas.join('; ')); }},
{t:'Cancele uma matrícula', d:'Crie <code>app/api/matriculas/[id]/route.ts</code> com <code>DELETE</code>: apaga em <code>/matriculas/{id}</code> e responde <b>204</b> sem corpo (<code>new Response(null, { status: 204 })</code>). Se não existir, <b>404</b>.', obs:'O botão "Cancelar" do painel já chama essa rota.',
check: async t => { const a = await t.pedir('/api/matriculas/8', { method: 'DELETE' }); const b = await t.pedir('/api/matriculas/8', { method: 'DELETE' }); const lista = await t.pedir('/api/turmas/3/matriculas'); return t.ok(a.status === 204 && a.corpo === '' && b.status === 404 && Array.isArray(lista.json) && !lista.json.some(x => x.id === '8'), 'DELETE /api/matriculas/8 → 204 sem corpo; de novo → 404.'); }},
{t:'Mostre o erro da API na tela', d:'No <code>PainelMatriculas</code>, quando a resposta não for <code>ok</code>, leia o JSON e mostre <code>dados.erro</code> no <code>#mensagem</code>. Tente matricular a Ana na turma 1.', obs:'A regra mora no servidor; a tela só repete a mensagem que a API mandou.',
check: async t => { await t.esperar(() => t.$$('li').length === 3, 4000); await t.digitar('#aluno', '6'); await t.enviar('form'); const entrou = await t.esperar(() => t.$$('li').length === 4 && /Fábio/.test(t.texto()), 3000); await t.digitar('#aluno', '1'); await t.enviar('form'); const msg = await t.esperar(() => /já matriculado/i.test((t.$('#mensagem') || {}).textContent || ''), 3000); return t.ok(entrou && msg, 'Matricular o Fábio na turma 1 funciona; matricular a Ana de novo mostra "Aluno já matriculado nesta turma.".'); }}
],
quiz:[
{q:'Qual arquivo responde a <code>GET /api/turmas/2</code>?', ops:['app/api/turmas/2.ts','app/api/turmas/[id]/route.ts','app/api/turmas/[id]/page.tsx','pages/api/turmas.ts'], ok:1, exp:'Pastas formam a URL; [id] é dinâmico; route.ts define a API.'},
{q:'O <code>route.ts</code> exporta só <code>GET</code>. Uma requisição <code>DELETE</code> recebe:', ops:['200','404','405','500'], ok:2, exp:'O Next responde 405 Method Not Allowed com o cabeçalho Allow: GET.'},
{q:'Como ler o <code>id</code> em <code>app/api/turmas/[id]/route.ts</code>?', ops:['request.params.id','const { id } = await ctx.params','useParams()','process.env.id'], ok:1, exp:'O segundo argumento traz params, que é uma Promise no Next 15+.'},
{q:'O corpo chegou como JSON, mas com <code>{ "alunoId": "" }</code>. O status mais adequado é:', ops:['400','404','409','422'], ok:3, exp:'O formato é válido (não é 400); os dados é que não passam na validação.'},
{q:'Tentar matricular um aluno que já está na turma deve responder:', ops:['200','201','409','500'], ok:2, exp:'409 Conflict: a requisição conflita com o estado atual do recurso.'},
{q:'Depois de excluir com sucesso, a resposta típica é:', ops:['200 com o objeto','204 sem corpo','201','302'], ok:1, exp:'204 No Content. 200 com o objeto removido também é aceitável, mas 204 é o mais comum.'},
{q:'Um Server Component precisa da lista de turmas. O melhor é:', ops:['fetch("/api/turmas")','fetch("http://localhost:3000/api/turmas")','Importar e chamar a função de lib/ diretamente','Usar useEffect'], ok:2, exp:'Chamar a própria API do servidor é uma viagem HTTP desnecessária. A função de lib/ é a mesma que a rota usa.'},
{q:'Onde a validação com Zod <b>precisa</b> estar para ser confiável?', ops:['Só no formulário','No servidor (Route Handler ou Server Action)','No CSS','No json-server'], ok:1, exp:'A validação na tela melhora a experiência; a do servidor é a que ninguém consegue pular.'}
],
prog:[
{t:'Endpoint de estatísticas', enun:'Crie <code>GET /api/estatisticas</code> que devolve <code>{ alunos, turmas, matriculas, mediaGeral }</code>, com a média de todas as notas (p1 e p2) com uma casa decimal.', dica:'Busque as quatro coleções com <code>Promise.all</code>. Para arredondar: <code>Math.round(x * 10) / 10</code>.',
coment:'Um endpoint de leitura agregada: o cliente recebe só os números, não as quatro listas inteiras.',
arq:[{n:'app/api/estatisticas/route.ts', c:`import { portal } from "@/lib/portal";
import type { Aluno, Matricula, Nota, Turma } from "@/types/api";

export async function GET() {
  const [alunos, turmas, matriculas, notas] = await Promise.all([
    portal<Aluno[]>("/alunos"),
    portal<Turma[]>("/turmas"),
    portal<Matricula[]>("/matriculas"),
    portal<Nota[]>("/notas"),
  ]);
  const valores = notas.flatMap((n) => [n.p1, n.p2]);
  const media = valores.reduce((s, v) => s + v, 0) / (valores.length || 1);

  return Response.json({
    alunos: alunos.length,
    turmas: turmas.length,
    matriculas: matriculas.length,
    mediaGeral: Math.round(media * 10) / 10,
  });
}
`},{n:'app/page.tsx', c:`"use client";

import { useEffect, useState } from "react";

export default function Pagina() {
  const [dados, setDados] = useState<Record<string, number> | null>(null);
  useEffect(() => {
    fetch("/api/estatisticas").then((r) => r.json()).then(setDados);
  }, []);
  return (
    <main className="grid grid-cols-2 gap-3 p-8">
      {dados && Object.entries(dados).map(([k, v]) => (
        <div key={k} className="rounded-xl bg-white p-4 shadow-sm"><div className="text-sm text-slate-500">{k}</div><div className="text-2xl font-bold">{v}</div></div>
      ))}
    </main>
  );
}
`},{n:'lib/portal.ts', c:PORTAL},{n:'.env.local', c:ENV_LOCAL},{n:'types/api.ts', c:TIPOS_API},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Exportar em CSV', enun:'Crie <code>GET /api/turmas/[id]/csv</code> que devolve a lista de alunos da turma como CSV (<code>nome;matricula;email</code>), com o cabeçalho <code>Content-Disposition</code> para o navegador baixar o arquivo.', dica:'<code>new Response(texto, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": \'attachment; filename="turma-1.csv"\' } })</code>.',
coment:'Route Handlers não precisam devolver JSON: CSV, PDF, imagem, qualquer coisa que o HTTP carregue.',
arq:[{n:'app/api/turmas/[id]/csv/route.ts', c:`import { portal } from "@/lib/portal";
import type { Matricula } from "@/types/api";

export async function GET(_request: Request, ctx: RouteContext<"/api/turmas/[id]/csv">) {
  const { id } = await ctx.params;
  const lista = await portal<Matricula[]>(\`/matriculas?turmaId=\${id}&_embed=aluno\`);
  const linhas = lista
    .filter((m) => m.aluno)
    .map((m) => [m.aluno!.nome, m.aluno!.matricula, m.aluno!.email].join(";"));
  const csv = ["nome;matricula;email", ...linhas].join("\\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": \`attachment; filename="turma-\${id}.csv"\`,
    },
  });
}
`},{n:'app/page.tsx', c:`"use client";

import { useState } from "react";

export default function Pagina() {
  const [csv, setCsv] = useState("");
  return (
    <main className="space-y-3 p-8">
      <button onClick={async () => setCsv(await (await fetch("/api/turmas/2/csv")).text())} className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">Ver CSV da turma 2</button>
      <pre className="rounded-lg bg-white p-3 text-sm">{csv}</pre>
    </main>
  );
}
`},{n:'lib/portal.ts', c:PORTAL},{n:'.env.local', c:ENV_LOCAL},{n:'types/api.ts', c:TIPOS_API},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]}
],
desafio:{titulo:'API de avisos', rota:'/', abrir:'schemas/aviso.ts',
enun:`<p>Construa a API REST de avisos, usando <code>portal()</code> e o <code>avisoSchema</code> (já pronto):</p>
<p><code>app/api/avisos/route.ts</code>: <b>GET</b> devolve os avisos do mais recente ao mais antigo, filtrando por <code>?turmaId=</code> quando houver. <b>POST</b> valida o corpo (422 com <code>campos</code>), confere se a turma existe (404) e cria o aviso com a <b>data de hoje decidida pelo servidor</b>, respondendo 201.</p>
<p><code>app/api/avisos/[id]/route.ts</code>: <b>PATCH</b> atualiza só os campos enviados (<code>avisoSchema.partial()</code>), 404 se não existir. <b>DELETE</b> responde 204, ou 404. Nenhum outro método é exportado.</p>`,
arquivos:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, '.env.local':ENV_LOCAL, 'types/api.ts':TIPOS_API, 'lib/portal.ts':PORTAL, 'schemas/aviso.ts':SCHEMA_AVISO, 'app/page.tsx':DESAFIO14_PAGINA},
sol:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, '.env.local':ENV_LOCAL, 'types/api.ts':TIPOS_API, 'lib/portal.ts':PORTAL, 'schemas/aviso.ts':SCHEMA_AVISO, 'app/page.tsx':DESAFIO14_PAGINA, 'app/api/avisos/route.ts':ROTA_AVISOS, 'app/api/avisos/[id]/route.ts':ROTA_AVISO_ID},
req:[
{t:'GET com ordem e filtro por turma', check: async t => { const todos = await t.pedir('/api/avisos'); const t1 = await t.pedir('/api/avisos?turmaId=1'); return t.ok(todos.status === 200 && Array.isArray(todos.json) && todos.json.length === 3 && todos.json[0].id === '2' && Array.isArray(t1.json) && t1.json.length === 2 && t1.json.every(a => a.turmaId === '1') && t1.json[0].id === '1', 'GET /api/avisos → 3, começando pelo id 2 (mais recente); ?turmaId=1 → 2 avisos, o id 1 primeiro.'); }},
{t:'POST valida e confere a turma', check: async t => { const P = c => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(c) }); const curto = await t.pedir('/api/avisos', P({ titulo: 'Oi', turmaId: '1' })); const semTurma = await t.pedir('/api/avisos', P({ titulo: 'Aula extra no sábado', turmaId: '99' })); return t.ok(curto.status === 422 && curto.json && curto.json.campos && curto.json.campos.titulo && semTurma.status === 404, 'Título curto → 422 com campos.titulo; turma 99 → 404.'); }},
{t:'POST cria com a data do servidor', check: async t => { const hoje = new Date().toISOString().slice(0, 10); const r = await t.pedir('/api/avisos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ titulo: 'Aula extra no sábado', turmaId: '2', data: '1999-01-01' }) }); return t.ok(r.status === 201 && r.json && r.json.id && r.json.data === hoje && r.json.titulo === 'Aula extra no sábado', 'Responda 201 com o aviso criado e data = hoje, mesmo que o cliente mande outra data.'); }},
{t:'PATCH atualiza só o que veio', check: async t => { const P = (c) => ({ method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(c) }); const r = await t.pedir('/api/avisos/3', P({ titulo: 'Monitoria às sextas, 18h' })); const ruim = await t.pedir('/api/avisos/3', P({ titulo: 'x' })); const nao = await t.pedir('/api/avisos/99', P({ titulo: 'Monitoria às sextas' })); return t.ok(r.status === 200 && r.json && r.json.titulo === 'Monitoria às sextas, 18h' && r.json.turmaId === '1' && ruim.status === 422 && nao.status === 404, 'PATCH /api/avisos/3 → 200 mantendo turmaId; título curto → 422; id 99 → 404.'); }},
{t:'DELETE responde 204 ou 404', check: async t => { const a = await t.pedir('/api/avisos/1', { method: 'DELETE' }); const b = await t.pedir('/api/avisos/1', { method: 'DELETE' }); return t.ok(a.status === 204 && b.status === 404, 'DELETE /api/avisos/1 → 204; de novo → 404.'); }},
{t:'Métodos não exportados respondem 405', check: async t => { const r = await t.pedir('/api/avisos', { method: 'PUT' }); return t.ok(r.status === 405 && /GET/.test(r.headers.allow || '') && /POST/.test(r.headers.allow || ''), 'PUT /api/avisos → 405 com Allow: GET, POST (não exporte PUT).'); }},
{t:'Nenhum erro de TypeScript', check: async t => t.ok(t.erros().length === 0 && !t.temErroDeExecucao(), 'Ainda há erros na aba Problemas.')}
]},
projeto:{versao:'V5.0 · parte 2',
lab:{rota:'/coordenacao/matriculas', arquivos:[{n:'src/types/api.ts', c:TIPOS_API},{n:'.env.local', c:ENV_LOCAL}]},
intro:`<p>O Portal ganha a sua própria API REST de turmas e matrículas. A partir daqui, a tela de matrículas não fala mais com o json-server: fala com <code>/api</code>, que valida tudo no servidor.</p>`,
passos:[
{t:'Acesso ao backend', d:'<p>Toda conversa com a API de dados passa por um arquivo só, que nunca vai para o navegador.</p>', arq:[{n:'src/lib/portal.ts', c:PORTAL},{n:'src/lib/turmas.ts', c:LIB_TURMAS_API},{n:'src/schemas/matricula.ts', c:SCHEMA_MATRICULA}]},
{t:'Rotas de turmas', arq:[{n:'src/app/api/turmas/route.ts', c:ROTA_TURMAS},{n:'src/app/api/turmas/[id]/route.ts', c:ROTA_TURMA_ID}]},
{t:'Rotas de matrículas', arq:[{n:'src/app/api/turmas/[id]/matriculas/route.ts', c:ROTA_MATRICULAS},{n:'src/app/api/matriculas/[id]/route.ts', c:ROTA_MATRICULA_ID}]},
{t:'Documente e teste', d:'<p>Instale a extensão <b>REST Client</b> no VS Code e crie <code>api.http</code> na raiz. Clique em <i>Send Request</i> acima de cada bloco.</p>', arq:[{n:'api.http', c:`@base = http://localhost:3000/api

### Turmas
GET {{base}}/turmas

### Busca
GET {{base}}/turmas?busca=banco

### Turma inexistente (404)
GET {{base}}/turmas/99

### Matricular
POST {{base}}/turmas/3/matriculas
Content-Type: application/json

{ "alunoId": "2" }

### Cancelar
DELETE {{base}}/matriculas/8
`}]},
{t:'Tela de matrículas', d:'<p>A página da coordenação usa o <code>PainelMatriculas</code> da oficina, já com a mensagem de erro vinda da API.</p>', arq:[{n:'src/app/(private)/coordenacao/matriculas/page.tsx', c:PAGINA_MATRICULAS},{n:'src/components/matriculas/PainelMatriculas.tsx', c:PAINEL_MATRICULAS(true)}]}
],
checklist:['<code>src/lib/portal.ts</code> com <code>server-only</code>, <code>API_URL</code> e <code>ErroPortal</code>','<code>GET /api/turmas</code> com <code>?busca=</code> e <code>GET /api/turmas/[id]</code> com 404','<code>GET</code> e <code>POST /api/turmas/[id]/matriculas</code> com 400, 422, 404, 409 e 201','<code>DELETE /api/matriculas/[id]</code> com 204 e 404','<code>api.http</code> documentando a API','Painel de matrículas usando só <code>/api/...</code>'],
commit:`git add .
git commit -m "Aula 14: API REST de turmas e matrículas"
git push`}
});
