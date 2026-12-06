/* Oficina Next · React — profjon · Unidade 4: Arquitetura Full Stack */
window.MODS = window.MODS || [];
(function(){
/* Arquivos que se repetem na Unidade 4 */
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
const TIPOS_API = `// Formato dos dados da API do Portal (json-server). Os ids são texto.
export interface Curso {
  id: string;
  nome: string;
  turno: string;
}

export interface Disciplina {
  id: string;
  cursoId: string;
  nome: string;
  cargaHoraria: number;
}

export interface Turma {
  id: string;
  disciplinaId: string;
  professor: string;
  semestre: string;
  vagas: number;
  disciplina?: Disciplina; // quando a busca usa _embed=disciplina
}

export interface Aluno {
  id: string;
  nome: string;
  matricula: string;
  email: string;
  turmaId: string;
}

export interface Aviso {
  id: string;
  turmaId: string;
  titulo: string;
  data: string; // "2026-03-10"
}

export interface Matricula {
  id: string;
  alunoId: string;
  turmaId: string;
  aluno?: Aluno; // com _embed=aluno
}

export interface Nota {
  id: string;
  alunoId: string;
  turmaId: string;
  p1: number;
  p2: number;
  faltas: number;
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
const ENV_LOCAL = `# Só o servidor enxerga variáveis sem o prefixo NEXT_PUBLIC_
API_URL=http://localhost:3001
`;
const NEXT_CONFIG = `import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Liga "use cache", cacheLife e cacheTag (Next 16).
  cacheComponents: true,
};

export default nextConfig;
`;
/* Coleções novas do db.json na Unidade 4 */
const DB_NOVAS = `  "matriculas": [
    { "id": "1", "alunoId": "1", "turmaId": "1" },
    { "id": "2", "alunoId": "1", "turmaId": "2" },
    { "id": "3", "alunoId": "1", "turmaId": "3" },
    { "id": "4", "alunoId": "2", "turmaId": "1" },
    { "id": "5", "alunoId": "3", "turmaId": "2" },
    { "id": "6", "alunoId": "4", "turmaId": "2" },
    { "id": "7", "alunoId": "5", "turmaId": "2" },
    { "id": "8", "alunoId": "6", "turmaId": "3" },
    { "id": "9", "alunoId": "7", "turmaId": "3" },
    { "id": "10", "alunoId": "8", "turmaId": "1" }
  ],
  "notas": [
    { "id": "1", "alunoId": "1", "turmaId": "1", "p1": 8.5, "p2": 7, "faltas": 2 },
    { "id": "2", "alunoId": "1", "turmaId": "2", "p1": 6, "p2": 5.5, "faltas": 6 },
    { "id": "3", "alunoId": "1", "turmaId": "3", "p1": 9, "p2": 9.5, "faltas": 0 },
    { "id": "4", "alunoId": "2", "turmaId": "1", "p1": 5, "p2": 6.5, "faltas": 4 },
    { "id": "5", "alunoId": "8", "turmaId": "1", "p1": 4, "p2": 5, "faltas": 9 },
    { "id": "6", "alunoId": "3", "turmaId": "2", "p1": 7.5, "p2": 8, "faltas": 1 },
    { "id": "7", "alunoId": "4", "turmaId": "2", "p1": 6.5, "p2": 7, "faltas": 3 },
    { "id": "8", "alunoId": "5", "turmaId": "2", "p1": 9, "p2": 8.5, "faltas": 0 },
    { "id": "9", "alunoId": "6", "turmaId": "3", "p1": 7, "p2": 6, "faltas": 2 },
    { "id": "10", "alunoId": "7", "turmaId": "3", "p1": 8, "p2": 9, "faltas": 1 }
  ]`;
/* Acesso à API do Portal pelo servidor (aparece a partir da aula 14) */
const PORTAL = `import "server-only";

// Só o servidor fala com a API do Portal. O endereço vem de uma variável sem NEXT_PUBLIC_.
const API = process.env.API_URL ?? "http://localhost:3001";

export class ErroPortal extends Error {
  constructor(public status: number, caminho: string) {
    super(\`API do Portal respondeu \${status} em \${caminho}\`);
  }
}

export async function portal<T>(caminho: string, init?: RequestInit): Promise<T> {
  const res = await fetch(API + caminho, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) throw new ErroPortal(res.status, caminho);
  return (await res.json()) as T;
}
`;
{
/* Aula 13 — Arquitetura de renderização */
const BOLETIM_CLIENTE = `"use client";

import { useEffect, useState } from "react";
import type { Nota, Turma } from "@/types/api";
import { formatarNota, percentualFrequencia, ROTULO_SITUACAO, situacaoFinal } from "@/utils/notas";

const API = process.env.NEXT_PUBLIC_API_URL;
const ALUNO_ID = "1"; // Ana Beatriz. Na aula 20 o id vem do login.

// Versão da Unidade 3: tudo roda no navegador.
export default function Boletim() {
  const [notas, setNotas] = useState<Nota[]>([]);
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [soPendencias, setSoPendencias] = useState(false);

  useEffect(() => {
    // Cascata: a busca das turmas só começa depois que as notas chegam.
    fetch(\`\${API}/notas?alunoId=\${ALUNO_ID}\`)
      .then((r) => r.json())
      .then(async (n: Nota[]) => {
        setNotas(n);
        const t: Turma[] = await fetch(\`\${API}/turmas?_embed=disciplina\`).then((r) => r.json());
        setTurmas(t);
      })
      .finally(() => setCarregando(false));
  }, []);

  const linhas = notas.map((n) => {
    const turma = turmas.find((t) => t.id === n.turmaId);
    const aulas = (turma?.disciplina?.cargaHoraria ?? 0) / 4;
    const media = (n.p1 + n.p2) / 2;
    const frequencia = percentualFrequencia(aulas - n.faltas, aulas);
    return { turmaId: n.turmaId, disciplina: turma?.disciplina?.nome ?? "…", media, frequencia, situacao: situacaoFinal(media, frequencia) };
  });
  const visiveis = soPendencias ? linhas.filter((l) => l.situacao !== "aprovado") : linhas;

  if (carregando) return <p className="p-6 text-slate-500">Carregando boletim…</p>;

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Boletim · Ana Beatriz</h1>
      <label className="flex items-center gap-2 text-sm">
        <input id="pendencias" type="checkbox" checked={soPendencias} onChange={(e) => setSoPendencias(e.target.checked)} />
        Mostrar só pendências
      </label>
      <table className="w-full overflow-hidden rounded-xl bg-white text-left shadow-sm">
        <thead className="bg-slate-50 text-sm text-slate-500">
          <tr><th className="px-4 py-2">Disciplina</th><th>Média</th><th>Frequência</th><th>Situação</th></tr>
        </thead>
        <tbody className="divide-y">
          {visiveis.map((l) => (
            <tr key={l.turmaId}>
              <td className="px-4 py-2">{l.disciplina}</td>
              <td>{formatarNota(l.media)}</td>
              <td>{l.frequencia}%</td>
              <td>{ROTULO_SITUACAO[l.situacao]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
`;
const AVISOS_LENTOS = `import type { Aviso } from "@/types/api";

const API = process.env.API_URL ?? "http://localhost:3001";

// Server Component async. O mural é um serviço lento: aqui ele demora 1,5 s de propósito.
export async function Avisos({ turmas }: { turmas: string[] }) {
  await new Promise((r) => setTimeout(r, 1500));
  const avisos: Aviso[] = await fetch(\`\${API}/avisos?_sort=-data\`).then((r) => r.json());
  const meus = avisos.filter((a) => turmas.includes(a.turmaId));

  return (
    <section className="rounded-xl bg-white p-4 shadow-sm">
      <h2 className="mb-2 font-semibold">Avisos das minhas turmas</h2>
      <ul className="space-y-1 text-sm">
        {meus.map((a) => (
          <li key={a.id}>{a.data.split("-").reverse().join("/")} · {a.titulo}</li>
        ))}
      </ul>
    </section>
  );
}
`;
const AREA_ALUNO = `import Link from "next/link";

export default function AreaDoAluno() {
  return (
    <main className="mx-auto max-w-3xl space-y-3 p-6">
      <h1 className="text-2xl font-bold">Área do aluno</h1>
      <Link href="/aluno/boletim" className="inline-block rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">
        Ver boletim
      </Link>
    </main>
  );
}
`;
const LIB_BOLETIM = `import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Nota, Turma } from "@/types/api";
import { percentualFrequencia, situacaoFinal, type Situacao } from "@/utils/notas";

// Variável sem NEXT_PUBLIC_: o navegador nunca vê este endereço.
const API = process.env.API_URL ?? "http://localhost:3001";

export interface LinhaBoletim {
  turmaId: string;
  disciplina: string;
  professor: string;
  media: number;
  frequencia: number;
  situacao: Situacao;
}

async function obter<T>(caminho: string): Promise<T> {
  const res = await fetch(API + caminho);
  if (!res.ok) throw new Error(\`API do Portal respondeu \${res.status} em \${caminho}\`);
  return (await res.json()) as T;
}

export async function buscarBoletim(alunoId: string): Promise<LinhaBoletim[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("boletim", \`boletim-\${alunoId}\`);

  // As duas buscas saem juntas: o tempo total é o da mais lenta, não a soma.
  const [notas, turmas] = await Promise.all([
    obter<Nota[]>(\`/notas?alunoId=\${alunoId}\`),
    obter<Turma[]>("/turmas?_embed=disciplina"),
  ]);

  return notas.map((n) => {
    const turma = turmas.find((t) => t.id === n.turmaId);
    const aulas = (turma?.disciplina?.cargaHoraria ?? 0) / 4;
    const media = (n.p1 + n.p2) / 2;
    const frequencia = percentualFrequencia(aulas - n.faltas, aulas);
    return {
      turmaId: n.turmaId,
      disciplina: turma?.disciplina?.nome ?? "?",
      professor: turma?.professor ?? "",
      media,
      frequencia,
      situacao: situacaoFinal(media, frequencia),
    };
  });
}
`;
const TABELA_BOLETIM = `"use client";

import { useState } from "react";
import type { LinhaBoletim } from "@/lib/boletim";
import { formatarNota, ROTULO_SITUACAO } from "@/utils/notas";

// Só esta parte precisa de JavaScript no navegador: o filtro.
export function TabelaBoletim({ linhas }: { linhas: LinhaBoletim[] }) {
  const [soPendencias, setSoPendencias] = useState(false);
  const visiveis = soPendencias ? linhas.filter((l) => l.situacao !== "aprovado") : linhas;

  return (
    <div className="space-y-3">
      <label className="flex items-center gap-2 text-sm">
        <input id="pendencias" type="checkbox" checked={soPendencias} onChange={(e) => setSoPendencias(e.target.checked)} />
        Mostrar só pendências
      </label>
      <table className="w-full overflow-hidden rounded-xl bg-white text-left shadow-sm">
        <thead className="bg-slate-50 text-sm text-slate-500">
          <tr><th className="px-4 py-2">Disciplina</th><th>Média</th><th>Frequência</th><th>Situação</th></tr>
        </thead>
        <tbody className="divide-y">
          {visiveis.map((l) => (
            <tr key={l.turmaId}>
              <td className="px-4 py-2">{l.disciplina}<div className="text-xs text-slate-500">{l.professor}</div></td>
              <td>{formatarNota(l.media)}</td>
              <td>{l.frequencia}%</td>
              <td>{ROTULO_SITUACAO[l.situacao]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
`;
const BOLETIM_SERVIDOR = `import type { Metadata } from "next";
import { Suspense } from "react";
import { buscarBoletim } from "@/lib/boletim";
import { TabelaBoletim } from "@/components/boletim/TabelaBoletim";
import { Avisos } from "@/components/boletim/Avisos";

export const metadata: Metadata = { title: "Boletim" };

const ALUNO_ID = "1"; // Ana Beatriz. Na aula 20 o id vem do login.

// Server Component: roda no servidor, busca os dados com await e manda HTML pronto.
export default async function Boletim() {
  const linhas = await buscarBoletim(ALUNO_ID);

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">Boletim · Ana Beatriz</h1>
      <TabelaBoletim linhas={linhas} />
      {/* O boletim aparece já; os avisos chegam depois, em streaming. */}
      <Suspense fallback={<p className="text-slate-500">Carregando avisos…</p>}>
        <Avisos turmas={linhas.map((l) => l.turmaId)} />
      </Suspense>
    </main>
  );
}
`;
const LOADING_BOLETIM = `export default function Carregando() {
  return <p className="mx-auto max-w-3xl p-6 text-slate-500">Carregando boletim…</p>;
}
`;
const OF13_BASE = {'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, '.env.local':ENV_LOCAL, 'types/api.ts':TIPOS_API, 'utils/notas.ts':UTIL_NOTAS, 'components/boletim/Avisos.tsx':AVISOS_LENTOS, 'app/(private)/aluno/page.tsx':AREA_ALUNO};

/* desafio: painel da turma */
const PAINEL_INI = `// Transforme em um Server Component que busca a turma, os alunos matriculados e as notas.
export default function PainelTurma() {
  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Turma</h1>
    </main>
  );
}
`;
const AVISOS_TURMA = `import type { Aviso } from "@/types/api";

const API = process.env.API_URL ?? "http://localhost:3001";

export async function AvisosDaTurma({ turmaId }: { turmaId: string }) {
  await new Promise((r) => setTimeout(r, 1500)); // serviço lento de propósito
  const avisos: Aviso[] = await fetch(\`\${API}/avisos?turmaId=\${turmaId}&_sort=-data\`).then((r) => r.json());
  return (
    <section className="rounded-xl bg-white p-4 shadow-sm">
      <h2 className="mb-2 font-semibold">Avisos da turma</h2>
      {avisos.length === 0 ? <p className="text-sm text-slate-500">Nenhum aviso.</p> : (
        <ul className="space-y-1 text-sm">{avisos.map((a) => <li key={a.id} className="aviso">{a.titulo}</li>)}</ul>
      )}
    </section>
  );
}
`;
const LISTA_TURMAS_PROF = `import Link from "next/link";

export default function TurmasDoProfessor() {
  return (
    <main className="mx-auto max-w-3xl space-y-3 p-6">
      <h1 className="text-2xl font-bold">Minhas turmas</h1>
      <nav className="flex gap-2">
        {["1", "2", "3"].map((id) => (
          <Link key={id} href={\`/professor/turmas/\${id}\`} className="rounded-lg border bg-white px-3 py-2">Turma {id}</Link>
        ))}
      </nav>
    </main>
  );
}
`;
const LIB_TURMA = `import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Matricula, Nota, Turma } from "@/types/api";

const API = process.env.API_URL ?? "http://localhost:3001";

export interface AlunoDaTurma {
  id: string;
  nome: string;
  matricula: string;
  media: number | null;
}

export async function buscarTurma(id: string): Promise<{ turma: Turma; alunos: AlunoDaTurma[] } | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(\`turma-\${id}\`);

  const resTurma = await fetch(\`\${API}/turmas/\${id}?_embed=disciplina\`);
  if (resTurma.status === 404) return null;
  if (!resTurma.ok) throw new Error("API do Portal respondeu " + resTurma.status);

  const [turma, matriculas, notas] = await Promise.all([
    resTurma.json() as Promise<Turma>,
    fetch(\`\${API}/matriculas?turmaId=\${id}&_embed=aluno\`).then((r) => r.json() as Promise<Matricula[]>),
    fetch(\`\${API}/notas?turmaId=\${id}\`).then((r) => r.json() as Promise<Nota[]>),
  ]);

  const alunos = matriculas
    .filter((m) => m.aluno)
    .map((m) => {
      const n = notas.find((x) => x.alunoId === m.alunoId);
      return { id: m.alunoId, nome: m.aluno!.nome, matricula: m.aluno!.matricula, media: n ? (n.p1 + n.p2) / 2 : null };
    })
    .sort((a, b) => a.nome.localeCompare(b.nome));

  return { turma, alunos };
}
`;
const BUSCA_ALUNOS = `"use client";

import { useState } from "react";
import type { AlunoDaTurma } from "@/lib/turmas";
import { formatarNota } from "@/utils/notas";

export function TabelaAlunos({ alunos }: { alunos: AlunoDaTurma[] }) {
  const [busca, setBusca] = useState("");
  const visiveis = alunos.filter((a) => a.nome.toLowerCase().includes(busca.toLowerCase()));

  return (
    <div className="space-y-2">
      <input id="busca" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar aluno" className="w-full rounded-lg border px-3 py-2" />
      <table className="w-full overflow-hidden rounded-xl bg-white text-left shadow-sm">
        <tbody className="divide-y">
          {visiveis.map((a) => (
            <tr key={a.id}>
              <td className="px-4 py-2">{a.nome}</td>
              <td className="text-sm text-slate-500">{a.matricula}</td>
              <td>{a.media === null ? "—" : formatarNota(a.media)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
`;
const PAINEL_SOL = `import { Suspense } from "react";
import { notFound } from "next/navigation";
import { buscarTurma } from "@/lib/turmas";
import { TabelaAlunos } from "@/components/turmas/TabelaAlunos";
import { AvisosDaTurma } from "@/components/turmas/AvisosDaTurma";

export default async function PainelTurma({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const dados = await buscarTurma(id);
  if (!dados) notFound();
  const { turma, alunos } = dados;

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">{turma.disciplina?.nome}</h1>
      <p className="text-slate-600">{turma.professor} · {turma.semestre} · {alunos.length} alunos</p>
      <TabelaAlunos alunos={alunos} />
      <Suspense fallback={<p className="text-slate-500">Carregando avisos…</p>}>
        <AvisosDaTurma turmaId={id} />
      </Suspense>
    </main>
  );
}
`;

MODS.push({
id:'renderizacao', n:13, u:4, curto:'Renderização',
titulo:'Arquitetura de renderização',
sub:'Server e Client Components, SSR, SSG, streaming, cache e loading',
slides:[
{t:'Onde executar o código?', h:`
<div class="problema"><b>O problema</b>O boletim da Unidade 3 roda inteiro no navegador: baixa o JavaScript, monta a tela vazia, só então busca as notas, e só depois das notas busca as turmas. O aluno vê "Carregando…" por um bom tempo, o endereço da API fica exposto no código do navegador e qualquer chave que estivesse ali iria junto.</div>
<p class="lead">No App Router cada componente roda <b>no servidor</b> ou <b>no navegador</b>. Escolher bem o lugar deixa a página mais rápida, mais segura e com menos JavaScript.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>diferenciar Server Components de Client Components e saber quando usar cada um;</li>
<li>buscar dados no servidor com <code>async</code>/<code>await</code>, em paralelo;</li>
<li>escolher entre renderização estática, dinâmica e em cache (<code>"use cache"</code>);</li>
<li>mostrar partes da página aos poucos com <code>loading.tsx</code> e <code>&lt;Suspense&gt;</code>.</li></ul></div>`},
{t:'O caminho de uma página', h:`
<div class="fluxo"><div><b>1. Requisição</b>O navegador pede <code>/aluno/boletim</code></div><span>→</span><div><b>2. Servidor</b>Roda os Server Components: busca dados, monta o resultado</div><span>→</span><div><b>3. Resposta</b>HTML pronto + o "payload" do React, enviados aos pedaços (streaming)</div><span>→</span><div><b>4. Navegador</b>Mostra o HTML e <b>hidrata</b> só os Client Components</div></div>
<table class="cmp"><tr><th></th><th>Server Component</th><th>Client Component</th></tr>
<tr><td>Como declarar</td><td>Padrão: todo arquivo do <code>app/</code></td><td><code>"use client"</code> na primeira linha</td></tr>
<tr><td>Roda em</td><td>Só no servidor</td><td>No servidor (HTML inicial) e no navegador</td></tr>
<tr><td>Pode</td><td><code>async</code>/<code>await</code>, ler banco e variáveis secretas, usar bibliotecas pesadas sem custo para o navegador</td><td><code>useState</code>, <code>useEffect</code>, eventos (<code>onClick</code>), <code>localStorage</code>, APIs do navegador</td></tr>
<tr><td>Não pode</td><td>Hooks de estado e efeito, eventos</td><td>Ser <code>async</code>, ler segredos</td></tr>
<tr><td>JavaScript no navegador</td><td>Nenhum</td><td>O do componente e de tudo que ele importa</td></tr></table>`},
{t:'Server Components buscam dados', rota:'/', h:`
<p class="lead">Um Server Component pode ser uma função <code>async</code>. Ele espera os dados e devolve o JSX já preenchido: sem <code>useEffect</code>, sem estado de carregamento, sem endereço de API no navegador.</p>
<p>No playground, abra a aba <b>Console</b>: as mensagens marcadas <span class="tag">servidor</span> saíram do "terminal do <code>npm run dev</code>". Na aba <b>Rede</b>, a busca aparece marcada como do servidor: no DevTools de um navegador de verdade ela nem aparece.</p>`,
arq:[{n:'app/page.tsx', c:`import type { Turma } from "@/types/api";

export default async function Turmas() {
  // Este console.log sai no terminal do servidor, não no navegador.
  console.log("Renderizando a lista de turmas no servidor");
  const res = await fetch(\`\${process.env.API_URL}/turmas?_embed=disciplina\`);
  const turmas: Turma[] = await res.json();

  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="mb-4 text-2xl font-bold">Turmas de 2026.1</h1>
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {turmas.map((t) => (
          <li key={t.id} className="px-4 py-2">
            <b>{t.disciplina?.nome}</b> · {t.professor}
          </li>
        ))}
      </ul>
    </main>
  );
}
`},{n:'.env.local', c:ENV_LOCAL},{n:'types/api.ts', c:TIPOS_API},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Client Components e a fronteira', rota:'/', h:`
<p class="lead"><code>"use client"</code> marca uma <b>fronteira</b>: aquele arquivo e tudo que ele importa vão para o navegador. Coloque a fronteira o mais baixo possível na árvore, só onde há interação.</p>
<div class="cards">
<div class="card"><b>Servidor passa dados por props</b>A página busca as notas e entrega ao componente interativo. As props precisam ser <b>serializáveis</b>: texto, número, objetos, arrays, datas. Funções não atravessam (exceto Server Actions, aula 15).</div>
<div class="card"><b>Servidor dentro do cliente</b>Um Client Component pode receber Server Components como <code>children</code>. Ele não os importa: só os encaixa.</div>
<div class="card"><b>Tente no exemplo</b>Tire o <code>"use client"</code> do <code>Contador</code> e veja o erro: <code>useState</code> não existe no servidor.</div>
</div>`,
arq:[{n:'app/page.tsx', c:`import { Contador } from "@/components/Contador";

export default async function Pagina() {
  const res = await fetch(\`\${process.env.API_URL}/alunos\`);
  const alunos: { id: string }[] = await res.json();

  return (
    <main className="space-y-4 p-8">
      <h1 className="text-2xl font-bold">{alunos.length} alunos no Portal</h1>
      {/* O número veio do servidor; o botão precisa do navegador. */}
      <Contador inicio={alunos.length} />
    </main>
  );
}
`},{n:'components/Contador.tsx', c:`"use client";

import { useState } from "react";

export function Contador({ inicio }: { inicio: number }) {
  const [n, setN] = useState(inicio);
  return (
    <button onClick={() => setN(n + 1)} className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">
      Vagas reservadas: {n}
    </button>
  );
}
`},{n:'.env.local', c:ENV_LOCAL},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Segredos ficam no servidor', h:`
<table class="cmp"><tr><th>Variável no <code>.env.local</code></th><th>No servidor</th><th>No navegador</th></tr>
<tr><td><code>API_URL=http://localhost:3001</code></td><td>Disponível</td><td><code>undefined</code></td></tr>
<tr><td><code>NEXT_PUBLIC_API_URL=...</code></td><td>Disponível</td><td>Copiada para dentro do JavaScript enviado</td></tr></table>
<div class="cards">
<div class="card"><b>Regra</b>Só use <code>NEXT_PUBLIC_</code> no que pode ser público. Chave de API, senha de banco e tokens <b>nunca</b>.</div>
<div class="card"><b>Trava extra: <code>server-only</code></b><code>import "server-only"</code> no topo de um arquivo faz o build falhar se um Client Component tentar importá-lo. Instale com <code>npm install server-only</code>.</div>
</div>`},
{t:'Estático, dinâmico e em cache', h:`
<table class="cmp"><tr><th>Estratégia</th><th>Quando o HTML é gerado</th><th>Exemplo no Portal</th></tr>
<tr><td><b>Estático</b> (SSG)</td><td>No <code>npm run build</code>, uma vez</td><td>Página "Sobre", regulamento</td></tr>
<tr><td><b>Dinâmico</b> (SSR)</td><td>A cada requisição</td><td>Boletim, que depende de quem está logado (cookies)</td></tr>
<tr><td><b>Em cache</b> (ISR, <code>"use cache"</code>)</td><td>Na primeira vez; reaproveitado até expirar ou ser invalidado</td><td>Catálogo de disciplinas, lista de turmas</td></tr>
<tr><td><b>No cliente</b> (CSR)</td><td>No navegador, depois de carregar</td><td>Busca com filtro digitado, TanStack Query (aula 12)</td></tr></table>
<div class="free">No Next 16 com <code>cacheComponents: true</code>, tudo é dinâmico por padrão e você marca o que pode ser guardado. A página pode misturar: uma casca estática, pedaços em cache e pedaços dinâmicos que chegam por streaming (<b>Partial Prerendering</b>).</div>`},
{t:'Rotas dinâmicas no build e títulos por página', rota:'/turmas/2', h:`
<p>Uma rota <code>[id]</code> é dinâmica: a página é montada a cada pedido. Se os ids são conhecidos (as turmas do semestre), dá para gerar todas no build com <code>generateStaticParams</code>, e o título de cada uma com <code>generateMetadata</code>.</p>
<pre class="t">// app/turmas/[id]/page.tsx
export async function generateStaticParams() {
  const turmas = await buscarTurmas();
  return turmas.map((t) =&gt; ({ id: String(t.id) }));     // um objeto por página a gerar
}

export async function generateMetadata({ params }: PageProps&lt;"/turmas/[id]"&gt;): Promise&lt;Metadata&gt; {
  const { id } = await params;
  const turma = await buscarTurma(Number(id));
  return { title: turma ? turma.disciplina : "Turma não encontrada" };
}</pre>
<div class="cards">
<div class="card"><b>No build</b><code>npm run build</code> lista <code>● /turmas/[id]</code> com os ids gerados. Um id novo é gerado no primeiro acesso e guardado.</div>
<div class="card"><b>Mesma busca, uma vez</b>Página e <code>generateMetadata</code> chamam <code>buscarTurma</code>; com <code>"use cache"</code> (ou <code>cache()</code> do React) a consulta não se repete.</div>
<div class="card"><b>No laboratório</b>O título aparece na barra do preview. Navegue entre as turmas pelos links.</div>
</div>`,
arq:[{n:'app/turmas/[id]/page.tsx', c:`import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

const turmas = [
  { id: 1, disciplina: "Algoritmos", professor: "Prof. Jonas Lima" },
  { id: 2, disciplina: "Banco de Dados", professor: "Prof.ª Carla Melo" },
  { id: 3, disciplina: "Desenvolvimento Web", professor: "Prof. Rui Alves" },
];
async function buscarTurma(id: number) {
  return turmas.find((t) => t.id === id);
}

// Gera /turmas/1, /turmas/2 e /turmas/3 no build
export async function generateStaticParams() {
  return turmas.map((t) => ({ id: String(t.id) }));
}

export async function generateMetadata({ params }: PageProps<"/turmas/[id]">): Promise<Metadata> {
  const { id } = await params;
  const turma = await buscarTurma(Number(id));
  return { title: turma ? turma.disciplina + " · Turmas" : "Turma não encontrada" };
}

export default async function Turma({ params }: PageProps<"/turmas/[id]">) {
  const { id } = await params;
  const turma = await buscarTurma(Number(id));
  if (!turma) notFound();

  return (
    <main className="mx-auto max-w-md space-y-3 p-6">
      <h1 className="text-2xl font-bold">{turma.disciplina}</h1>
      <p className="text-slate-600">{turma.professor}</p>
      <nav className="flex gap-3 text-blue-700">
        {turmas.map((t) => <Link key={t.id} href={"/turmas/" + t.id}>{t.disciplina}</Link>)}
      </nav>
    </main>
  );
}
`},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'"use cache", cacheLife e cacheTag', rota:'/', h:`
<pre class="t">// next.config.ts
const nextConfig: NextConfig = { cacheComponents: true };

// lib/turmas.ts
export async function listarTurmas() {
  "use cache";              // o resultado fica guardado no servidor
  cacheLife("hours");       // por quanto tempo vale
  cacheTag("turmas");       // nome para invalidar depois (aula 15)
  ...
}</pre>
<p>O cache usa os <b>argumentos</b> como parte da chave: <code>buscarBoletim("1")</code> e <code>buscarBoletim("2")</code> são entradas diferentes. No exemplo, clique em <b>Recarregar</b> e veja no Console: a segunda visita diz "reaproveitou" e não sai requisição nova.</p>`,
arq:[{n:'app/page.tsx', c:`import Link from "next/link";
import { listarTurmas } from "@/lib/turmas";

export default async function Pagina() {
  const turmas = await listarTurmas();
  return (
    <main className="space-y-3 p-8">
      <h1 className="text-2xl font-bold">{turmas.length} turmas</h1>
      <Link href="/sobre" className="text-blue-700 underline">Ir para Sobre e voltar</Link>
    </main>
  );
}
`},{n:'app/sobre/page.tsx', c:`import Link from "next/link";

export default function Sobre() {
  return (
    <main className="p-8">
      <Link href="/" className="text-blue-700 underline">Voltar</Link>
    </main>
  );
}
`},{n:'lib/turmas.ts', c:`import { cacheLife, cacheTag } from "next/cache";
import type { Turma } from "@/types/api";

export async function listarTurmas(): Promise<Turma[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("turmas");
  const res = await fetch(\`\${process.env.API_URL}/turmas\`);
  return res.json();
}
`},{n:'next.config.ts', c:NEXT_CONFIG},{n:'.env.local', c:ENV_LOCAL},{n:'types/api.ts', c:TIPOS_API},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Streaming: loading.tsx e Suspense', rota:'/', h:`
<p class="lead">Enquanto um Server Component espera dados, o Next pode mandar o que já está pronto e completar depois. Quem decide onde a tela "espera" é o <code>&lt;Suspense&gt;</code>.</p>
<div class="cards">
<div class="card"><b><code>loading.tsx</code></b>Um Suspense em volta da página inteira daquela pasta. Aparece na hora ao navegar.</div>
<div class="card"><b><code>&lt;Suspense fallback={...}&gt;</code></b>Em volta de um pedaço lento. O resto da página não espera por ele.</div>
<div class="card"><b>Sem Suspense</b>A página espera o componente mais lento. No exemplo, apague o <code>&lt;Suspense&gt;</code> e compare.</div>
</div>`,
arq:[{n:'app/page.tsx', c:`import { Suspense } from "react";

async function Lento() {
  await new Promise((r) => setTimeout(r, 2000));
  return <p className="rounded-lg bg-emerald-50 p-3">Ranking de frequência pronto (levou 2 s).</p>;
}

export default function Pagina() {
  return (
    <main className="space-y-3 p-8">
      <h1 className="text-2xl font-bold">Painel do coordenador</h1>
      <p>Esta parte aparece na hora.</p>
      <Suspense fallback={<p className="text-slate-500">Calculando ranking…</p>}>
        <Lento />
      </Suspense>
    </main>
  );
}
`},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Buscas em paralelo', h:`
<pre class="t">// Cascata: 300 ms + 300 ms = 600 ms
const notas = await obter("/notas?alunoId=1");
const turmas = await obter("/turmas?_embed=disciplina");

// Paralelo: as duas saem juntas, ~300 ms
const [notas, turmas] = await Promise.all([
  obter("/notas?alunoId=1"),
  obter("/turmas?_embed=disciplina"),
]);</pre>
<div class="free">Só faça em sequência quando a segunda busca <b>depende</b> do resultado da primeira (por exemplo, buscar a turma para depois buscar a disciplina dela).</div>`},
{t:'Erros que o Next aponta', h:`
<table class="cmp"><tr><th>Mensagem</th><th>Causa</th><th>Conserto</th></tr>
<tr><td><code>useState</code> só funciona em Client Components</td><td>Hook num arquivo sem <code>"use client"</code></td><td>Mova a parte interativa para um componente cliente</td></tr>
<tr><td>Event handlers cannot be passed to Client Component props</td><td><code>onClick</code> num Server Component</td><td>Idem</td></tr>
<tr><td>Functions cannot be passed directly to Client Components</td><td>Prop com função saindo do servidor</td><td>Passe dados; ou uma Server Action</td></tr>
<tr><td>async/await is not yet supported in Client Components</td><td><code>async function</code> com <code>"use client"</code></td><td>Busque no servidor e passe por props</td></tr>
<tr><td>"server-only" cannot be imported from a Client Component</td><td>Código de servidor importado no cliente</td><td>Separe o que é de servidor do que é de tela</td></tr></table>
<div class="free">O playground mostra versões em português dessas mensagens. Provoque cada uma no exemplo dos slides anteriores para reconhecê-las depois.</div>`}
],
resumo:['<code>generateStaticParams</code> gera as páginas de uma rota <code>[id]</code> no build; <code>generateMetadata</code> monta o título de cada uma.','No App Router todo componente é de servidor, até que um <code>"use client"</code> marque a fronteira.','Server Components podem ser <code>async</code>, ler dados e segredos e não mandam JavaScript ao navegador.','Client Components cuidam de estado, efeitos e eventos; recebem dados serializáveis por props.','Variáveis sem <code>NEXT_PUBLIC_</code> e arquivos com <code>import "server-only"</code> nunca chegam ao navegador.','<code>"use cache"</code> + <code>cacheLife</code> + <code>cacheTag</code> guardam resultados no servidor.','<code>loading.tsx</code> e <code>&lt;Suspense&gt;</code> mostram a página aos poucos (streaming); <code>Promise.all</code> evita cascatas.'],
oficinaIntro:`<p>O boletim da Ana roda inteiro no navegador, com <code>useEffect</code> e buscas em cascata. Leve a busca para o servidor, deixe no cliente só o filtro e faça a página aparecer aos poucos. Acompanhe pelas abas <b>Rede</b> e <b>Console</b> o que roda em cada lado.</p>`,
oficina:{rota:'/aluno/boletim', abrir:'app/(private)/aluno/boletim/page.tsx', arquivos:Object.assign({}, OF13_BASE, {'app/(private)/aluno/boletim/page.tsx':BOLETIM_CLIENTE}),
sol:Object.assign({}, OF13_BASE, {'lib/boletim.ts':LIB_BOLETIM, 'components/boletim/TabelaBoletim.tsx':TABELA_BOLETIM, 'app/(private)/aluno/boletim/page.tsx':BOLETIM_SERVIDOR, 'app/(private)/aluno/boletim/loading.tsx':LOADING_BOLETIM})},
pratica:[
{t:'Crie a busca do servidor', d:'Crie <code>lib/boletim.ts</code> começando com <code>import "server-only";</code>. Exporte <code>buscarBoletim(alunoId)</code>, que busca <code>/notas?alunoId=...</code> e <code>/turmas?_embed=disciplina</code> <b>em paralelo</b> (<code>Promise.all</code>) e devolve uma linha por disciplina com <code>disciplina</code>, <code>media</code>, <code>frequencia</code> e <code>situacao</code>.', obs:'Reaproveite as contas que estão hoje na página e as funções de <code>utils/notas.ts</code>.',
check: async t => { const f = t.fonte('lib/boletim.ts'); if (!f) return t.ok(false, 'Crie lib/boletim.ts.'); if (!/^\s*import\s+["']server-only["']/m.test(f)) return t.ok(false, 'Comece o arquivo com import "server-only";'); if (!/Promise\.all/.test(f)) return t.ok(false, 'Busque notas e turmas juntas com Promise.all.'); let r; try { r = await t.acao('lib/boletim.ts', 'buscarBoletim', '1'); } catch (e) { return t.ok(false, 'buscarBoletim("1") falhou: ' + e.message); } return t.ok(Array.isArray(r) && r.length === 3 && r.some(l => l.disciplina === 'Banco de Dados' && l.situacao === 'reprovado' && l.frequencia === 60), 'buscarBoletim("1") deve devolver 3 linhas; Banco de Dados com frequência 60 e situação "reprovado".'); }},
{t:'Use a variável do servidor', d:'Em <code>lib/boletim.ts</code>, monte o endereço com <code>process.env.API_URL</code> (já está no <code>.env.local</code>), e não com <code>NEXT_PUBLIC_API_URL</code>.', obs:'Sem o prefixo <code>NEXT_PUBLIC_</code>, a variável não é copiada para o JavaScript do navegador.',
check: async t => { const f = t.fonte('lib/boletim.ts'); return t.ok(/process\.env\.API_URL/.test(f) && !/process\.env\.NEXT_PUBLIC/.test(f), 'Use process.env.API_URL em lib/boletim.ts (sem NEXT_PUBLIC_).'); }},
{t:'Transforme a página em Server Component', d:'Na página do boletim, apague o <code>"use client"</code>, o <code>useEffect</code> e os estados de dados. Faça <code>export default async function Boletim()</code> com <code>const linhas = await buscarBoletim(ALUNO_ID)</code>.', obs:'Confira na aba Rede: as buscas a <code>/notas</code> agora aparecem marcadas como do servidor.',
check: async t => { const p = t.fonte('app/(private)/aluno/boletim/page.tsx'); if (/^\s*["']use client["']/.test(p)) return t.ok(false, 'Tire o "use client" da página.'); if (!/export\s+default\s+async\s+function/.test(p) || !/buscarBoletim/.test(p)) return t.ok(false, 'A página precisa ser async e chamar buscarBoletim.'); await t.ir('/aluno/boletim'); const ok = await t.esperar(() => t.$$('tbody tr').length === 3, 4000); const log = t.rede.log().filter(e => /\/notas/.test(e.url)); return t.ok(ok && log.length > 0 && log.every(e => e.servidor), 'As 3 disciplinas devem aparecer e as buscas a /notas devem sair do servidor.'); }},
{t:'Isole o filtro num Client Component', d:'Crie <code>components/boletim/TabelaBoletim.tsx</code> com <code>"use client"</code>. Ele recebe <code>linhas</code> por props e cuida do checkbox <code>#pendencias</code>. A página só busca e passa os dados.', obs:'Só a tabela vai para o navegador; a busca e as contas ficam no servidor.',
check: async t => { const c = t.acharArquivo(/^components\/boletim\/TabelaBoletim\.tsx$/); if (!c || !/^\s*["']use client["']/.test(t.fonte(c))) return t.ok(false, 'Crie components/boletim/TabelaBoletim.tsx com "use client".'); if (/useState/.test(t.fonte('app/(private)/aluno/boletim/page.tsx'))) return t.ok(false, 'A página não deve ter useState.'); await t.ir('/aluno/boletim'); await t.esperar(() => t.$$('tbody tr').length === 3, 4000); await t.clicar('#pendencias'); const ok = t.$$('tbody tr').length === 1 && /Banco de Dados/.test(t.$('tbody').textContent); await t.clicar('#pendencias'); return t.ok(ok && t.servidor.cliente(c), 'Marcando #pendencias, só Banco de Dados fica na tabela.'); }},
{t:'Mostre o carregamento da rota', d:'Crie <code>app/(private)/aluno/boletim/loading.tsx</code> mostrando <b>Carregando boletim…</b>.', obs:'O <code>loading.tsx</code> aparece na hora em que o aluno clica no link, enquanto o servidor busca os dados.',
check: async t => { if (!t.acharArquivo(/^app\/\(private\)\/aluno\/boletim\/loading\.tsx$/)) return t.ok(false, 'Crie app/(private)/aluno/boletim/loading.tsx.'); t.rede.config({ latencia: 1500 }); t.servidor.limparCache(); await t.ir('/aluno'); const a = t.$('a[href="/aluno/boletim"]'); if (!a) return t.ok(false, 'Falta o link "Ver boletim" em /aluno.'); a.click(); await t.espera(500); const viu = /Carregando boletim/i.test(t.texto()) && t.$$('tbody tr').length === 0; await t.esperar(() => t.$$('tbody tr').length === 3, 6000); t.rede.config({ latencia: 120 }); return t.ok(viu, 'Ao abrir o boletim com a rede lenta, "Carregando boletim…" deve aparecer antes da tabela.'); }},
{t:'Faça os avisos chegarem depois', d:'Mostre o <code>&lt;Avisos turmas={...} /&gt;</code> (já pronto em <code>components/boletim/Avisos.tsx</code>) abaixo da tabela, dentro de <code>&lt;Suspense fallback={&lt;p&gt;Carregando avisos…&lt;/p&gt;}&gt;</code>.', obs:'Sem o Suspense, o boletim inteiro esperaria os 1,5 s do mural.',
check: async t => { const p = t.fonte('app/(private)/aluno/boletim/page.tsx'); if (!/<Suspense/.test(p) || !/<Avisos/.test(p)) return t.ok(false, 'Use <Avisos> dentro de <Suspense> na página.'); t.servidor.limparCache(); await t.ir('/aluno'); t.$('a[href="/aluno/boletim"]').click(); const tabela = await t.esperar(() => t.$$('tbody tr').length === 3, 4000); const junto = /Carregando avisos/i.test(t.texto()) && t.$$('li').length === 0; const avisos = await t.esperar(() => t.$$('li').length === 3, 4000); return t.ok(tabela && junto && avisos, 'A tabela deve aparecer com "Carregando avisos…" e, depois, os 3 avisos.'); }},
{t:'Guarde o boletim em cache', d:'Em <code>buscarBoletim</code>, comece com <code>"use cache";</code>, <code>cacheLife("minutes");</code> e <code>cacheTag("boletim", \`boletim-${alunoId}\`);</code>. Vá para <b>/aluno</b> e volte ao boletim.', obs:'No Console aparece "reaproveitou buscarBoletim" e a aba Rede não mostra nova busca a <code>/notas</code>. Os avisos continuam sendo buscados: eles não estão em cache.',
check: async t => { const f = t.fonte('lib/boletim.ts'); if (!/["']use cache["']/.test(f) || !/cacheLife\s*\(/.test(f) || !/cacheTag\s*\(/.test(f)) return t.ok(false, 'Use "use cache", cacheLife e cacheTag em buscarBoletim.'); const conta = () => t.rede.log().filter(e => /\/notas/.test(e.url)).length; await t.ir('/aluno'); await t.espera(400); t.servidor.limparCache(); const n0 = conta(); await t.ir('/aluno/boletim'); await t.esperar(() => t.$$('tbody tr').length === 3, 4000); const n1 = conta(); await t.ir('/aluno'); await t.ir('/aluno/boletim'); await t.esperar(() => t.$$('tbody tr').length === 3, 4000); const n2 = conta(); return t.ok(n1 - n0 === 1 && n2 === n1 && t.servidor.tem(/reaproveitou buscarBoletim/), 'Na segunda visita o boletim vem do cache: nenhuma nova busca a /notas.'); }}
],
quiz:[
{q:'O que <code>generateStaticParams</code> faz numa rota <code>[id]</code>?', ops:['Valida o id','Diz quais ids gerar no build, para essas páginas já estarem prontas','Cria a tabela no banco','Gera o título da página'], ok:1, exp:'Ele devolve a lista de params ({ id: "1" }, …) que o build transforma em páginas.'},
{q:'Um arquivo em <code>app/</code> sem nenhuma diretiva é:', ops:['Client Component','Server Component','Route Handler','Erro de build'], ok:1, exp:'No App Router o padrão é servidor. "use client" marca a exceção.'},
{q:'Qual componente precisa de <code>"use client"</code>?', ops:['Uma página que busca turmas com await','Um botão que conta cliques com useState','Um layout com o cabeçalho fixo','Um rodapé com o ano atual'], ok:1, exp:'useState e onClick só existem no navegador.'},
{q:'<code>"use client"</code> no topo de <code>Filtro.tsx</code> faz o quê com os arquivos que ele importa?', ops:['Nada','Eles também vão para o navegador','Eles passam a rodar só no servidor','Eles são ignorados'], ok:1, exp:'A diretiva marca uma fronteira: tudo abaixo dela no grafo de imports vira código de cliente.'},
{q:'Qual destas props <b>não</b> pode ir de um Server Component para um Client Component?', ops:['{ media: 7.5 }','"Banco de Dados"','() =&gt; alert("oi")','[1, 2, 3]'], ok:2, exp:'Funções não são serializáveis. A exceção são Server Actions (aula 15).'},
{q:'No <code>.env.local</code> há <code>API_KEY=abc</code>. Num Client Component, <code>process.env.API_KEY</code> vale:', ops:['"abc"','undefined','Erro de build','"API_KEY"'], ok:1, exp:'Só variáveis com NEXT_PUBLIC_ são copiadas para o navegador.'},
{q:'Para que serve <code>import "server-only"</code>?', ops:['Acelera o servidor','Faz o build falhar se um Client Component importar o arquivo','Liga o cache','Esconde o console.log'], ok:1, exp:'É uma trava: protege segredos e código pesado de irem parar no navegador.'},
{q:'O boletim busca notas (300 ms) e turmas (300 ms) com dois <code>await</code> seguidos. Com <code>Promise.all</code>, o tempo fica em torno de:', ops:['600 ms','300 ms','150 ms','900 ms'], ok:1, exp:'As duas buscas saem juntas; o total é o da mais lenta.'},
{q:'Qual a diferença entre <code>loading.tsx</code> e <code>&lt;Suspense&gt;</code>?', ops:['Nenhuma','loading.tsx envolve a página inteira da pasta; Suspense envolve só o pedaço que você escolher','Suspense só funciona no cliente','loading.tsx só funciona em produção'], ok:1, exp:'loading.tsx é um Suspense automático em volta da página. Para um pedaço lento, use Suspense ali.'},
{q:'O que faz <code>cacheTag("boletim-1")</code> dentro de uma função <code>"use cache"</code>?', ops:['Apaga o cache','Dá um nome à entrada para invalidá-la depois','Define o tempo de vida','Liga o cache no navegador'], ok:1, exp:'Na aula 15, depois de lançar uma nota, updateTag("boletim-1") faz a próxima leitura buscar dados novos.'}
],
prog:[
{t:'Página estática com dados em cache', enun:'Crie a página <b>/catalogo</b> que lista as disciplinas agrupadas por curso, buscando no servidor com uma função <code>"use cache"</code> que dura horas (<code>cacheLife("hours")</code>) e tem a tag <code>"catalogo"</code>.', dica:'Busque <code>/cursos?_embed=disciplinas</code>: cada curso vem com o array <code>disciplinas</code>.',
coment:'O catálogo muda pouco: cache longo e invalidação por tag quando a coordenação cadastrar uma disciplina.',
arq:[{n:'app/catalogo/page.tsx', c:`import { cacheLife, cacheTag } from "next/cache";
import type { Curso, Disciplina } from "@/types/api";

type CursoComDisciplinas = Curso & { disciplinas: Disciplina[] };

async function buscarCatalogo(): Promise<CursoComDisciplinas[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalogo");
  const res = await fetch(\`\${process.env.API_URL}/cursos?_embed=disciplinas\`);
  return res.json();
}

export default async function Catalogo() {
  const cursos = await buscarCatalogo();
  return (
    <main className="mx-auto max-w-2xl space-y-4 p-8">
      <h1 className="text-2xl font-bold">Catálogo de disciplinas</h1>
      {cursos.map((c) => (
        <section key={c.id} className="rounded-xl bg-white p-4 shadow-sm">
          <h2 className="font-semibold">{c.nome} · {c.turno}</h2>
          <ul className="mt-2 list-disc pl-5 text-sm">
            {c.disciplinas.map((d) => <li key={d.id}>{d.nome} ({d.cargaHoraria} h)</li>)}
          </ul>
        </section>
      ))}
    </main>
  );
}
`},{n:'app/page.tsx', c:`import Link from "next/link";

export default function Inicio() {
  return <main className="p-8"><Link href="/catalogo" className="text-blue-700 underline">Abrir o catálogo</Link></main>;
}
`},{n:'next.config.ts', c:NEXT_CONFIG},{n:'.env.local', c:ENV_LOCAL},{n:'types/api.ts', c:TIPOS_API},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Server Component dentro de Client Component', enun:'Crie um <code>Sanfona</code> cliente (abre e fecha com um botão) que recebe <code>children</code>. Use-o numa página de servidor para esconder a lista de alunos, buscada no servidor.', dica:'O Client Component não importa o Server Component: a página monta <code>&lt;Sanfona&gt;&lt;ListaAlunos /&gt;&lt;/Sanfona&gt;</code>.',
coment:'A lista continua sendo renderizada no servidor; a Sanfona só decide se mostra ou não o que recebeu.',
arq:[{n:'components/Sanfona.tsx', c:`"use client";

import { useState } from "react";

export function Sanfona({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  const [aberta, setAberta] = useState(false);
  return (
    <section className="rounded-xl bg-white shadow-sm">
      <button onClick={() => setAberta(!aberta)} className="w-full px-4 py-3 text-left font-semibold">
        {aberta ? "▾" : "▸"} {titulo}
      </button>
      {aberta && <div className="border-t px-4 py-3">{children}</div>}
    </section>
  );
}
`},{n:'app/page.tsx', c:`import { Sanfona } from "@/components/Sanfona";
import type { Aluno } from "@/types/api";

async function ListaAlunos() {
  const alunos: Aluno[] = await fetch(\`\${process.env.API_URL}/alunos?_sort=nome\`).then((r) => r.json());
  return <ul className="text-sm">{alunos.map((a) => <li key={a.id}>{a.nome}</li>)}</ul>;
}

export default function Pagina() {
  return (
    <main className="mx-auto max-w-md p-8">
      <Sanfona titulo="Alunos do Portal">
        <ListaAlunos />
      </Sanfona>
    </main>
  );
}
`},{n:'.env.local', c:ENV_LOCAL},{n:'types/api.ts', c:TIPOS_API},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]}
],
desafio:{titulo:'Painel da turma no servidor', rota:'/professor/turmas/2', abrir:'app/(private)/professor/turmas/[id]/page.tsx',
enun:`<p>Monte a página do professor <code>/professor/turmas/[id]</code> como Server Component:</p>
<p><code>lib/turmas.ts</code> (<code>import "server-only"</code>) com <code>buscarTurma(id)</code> em <code>"use cache"</code> com a tag <code>turma-{id}</code>. Ela busca a turma com <code>_embed=disciplina</code> (devolva <code>null</code> se a API responder 404) e, em paralelo, as matrículas (<code>/matriculas?turmaId=...&amp;_embed=aluno</code>) e as notas (<code>/notas?turmaId=...</code>).</p>
<p>A página mostra o nome da disciplina num <code>&lt;h1&gt;</code> e uma tabela com nome, matrícula e média (com vírgula) de cada aluno, em ordem alfabética. Turma inexistente mostra a 404 (<code>notFound()</code>). Um <code>&lt;input id="busca"&gt;</code> num Client Component filtra os alunos pelo nome. Os avisos da turma (componente pronto, lento) chegam depois, dentro de <code>&lt;Suspense&gt;</code>.</p>`,
arquivos:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, '.env.local':ENV_LOCAL, 'types/api.ts':TIPOS_API, 'utils/notas.ts':UTIL_NOTAS, 'components/turmas/AvisosDaTurma.tsx':AVISOS_TURMA, 'app/(private)/professor/turmas/page.tsx':LISTA_TURMAS_PROF, 'app/(private)/professor/turmas/[id]/page.tsx':PAINEL_INI},
sol:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, '.env.local':ENV_LOCAL, 'types/api.ts':TIPOS_API, 'utils/notas.ts':UTIL_NOTAS, 'components/turmas/AvisosDaTurma.tsx':AVISOS_TURMA, 'app/(private)/professor/turmas/page.tsx':LISTA_TURMAS_PROF, 'lib/turmas.ts':LIB_TURMA, 'components/turmas/TabelaAlunos.tsx':BUSCA_ALUNOS, 'app/(private)/professor/turmas/[id]/page.tsx':PAINEL_SOL},
req:[
{t:'Página async no servidor, sem "use client"', check: async t => { const p = t.fonte('app/(private)/professor/turmas/[id]/page.tsx'); if (/^\s*["']use client["']/.test(p) || !/export\s+default\s+async\s+function/.test(p)) return t.ok(false, 'A página deve ser um Server Component async.'); const l = t.fonte('lib/turmas.ts'); return t.ok(/^\s*import\s+["']server-only["']/m.test(l) && /["']use cache["']/.test(l) && /cacheTag\s*\(/.test(l) && /Promise\.all/.test(l), 'lib/turmas.ts precisa de import "server-only", "use cache", cacheTag e Promise.all.'); }},
{t:'Turma 2 com os alunos e as médias', check: async t => { await t.ir('/professor/turmas/2'); const ok = await t.esperar(() => t.$$('tbody tr').length === 4, 4000); const linhas = t.$$('tbody tr').map(r => r.textContent); return t.ok(ok && /Banco de Dados/.test((t.$('h1') || {}).textContent || '') && /Ana Beatriz/.test(linhas[0]) && /5,8/.test(linhas[0]) && /Carla Dias/.test(linhas[1]) && /7,8/.test(linhas[1]) && /Diego/.test(linhas[2]) && /6,8/.test(linhas[2]) && /Elisa/.test(linhas[3]) && /8,8/.test(linhas[3]), 'Em /professor/turmas/2: h1 "Banco de Dados" e Ana (5,8), Carla (7,8), Diego (6,8) e Elisa (8,8), nessa ordem.'); }},
{t:'Busca feita pelo servidor', check: async t => { t.servidor.limparCache(); await t.ir('/professor/turmas/1'); await t.esperar(() => t.$$('tbody tr').length === 3, 4000); const log = t.rede.log().filter(e => /\/(matriculas|notas)/.test(e.url)); return t.ok(log.length >= 2 && log.every(e => e.servidor), 'Matrículas e notas devem ser buscadas no servidor.'); }},
{t:'Turma inexistente mostra a 404', check: async t => { await t.ir('/professor/turmas/99'); await t.espera(300); return t.ok(/404|não existe|não encontrad/i.test(t.texto()) && !t.temErroDeExecucao(), 'Em /professor/turmas/99, chame notFound().'); }},
{t:'Busca por nome num Client Component', check: async t => { await t.ir('/professor/turmas/2'); await t.esperar(() => t.$$('tbody tr').length === 4, 4000); if (!t.$('#busca')) return t.ok(false, 'Falta o <input id="busca">.'); await t.digitar('#busca', 'die'); const ok = t.$$('tbody tr').length === 1 && /Diego/.test(t.$('tbody').textContent); await t.digitar('#busca', ''); return t.ok(ok && !/useState/.test(t.fonte('app/(private)/professor/turmas/[id]/page.tsx')), 'Digitando "die", só Diego fica; o estado da busca fica num Client Component.'); }},
{t:'Avisos em streaming', check: async t => { const p = t.fonte('app/(private)/professor/turmas/[id]/page.tsx'); if (!/<Suspense/.test(p) || !/<AvisosDaTurma/.test(p)) return t.ok(false, 'Use <AvisosDaTurma> dentro de <Suspense>.'); await t.ir('/professor/turmas'); const a = t.$('a[href="/professor/turmas/1"]'); if (a) a.click(); const tabela = await t.esperar(() => t.$$('tbody tr').length === 3, 4000); const junto = t.$$('li.aviso').length === 0; const depois = await t.esperar(() => t.$$('li.aviso').length === 2, 4000); return t.ok(tabela && junto && depois, 'A tabela aparece antes; os 2 avisos da turma 1 chegam depois.'); }},
{t:'Nenhum erro de TypeScript', check: async t => t.ok(t.erros().length === 0 && !t.temErroDeExecucao(), 'Ainda há erros na aba Problemas.')}
]},
projeto:{versao:'V5.0 · parte 1',
lab:{rota:'/aluno/boletim', arquivos:[{n:'src/types/api.ts', c:TIPOS_API},{n:'src/utils/notas.ts', c:UTIL_NOTAS},{n:'src/components/boletim/Avisos.tsx', c:AVISOS_LENTOS},{n:'.env.local', c:ENV_LOCAL}]},
intro:`<p>Começa a <b>V5.0</b>: o Portal passa a renderizar no servidor o que não precisa de interação. Nesta aula, o boletim do aluno.</p>`,
passos:[
{t:'Novas coleções no db.json', d:'<p>Acrescente ao <code>db.json</code> da aula 09 as coleções <code>matriculas</code> e <code>notas</code> (antes do <code>}</code> final, separadas por vírgula). Reinicie o <code>npm run api</code>.</p>', arq:[{n:'db.json (trecho)', c:DB_NOVAS + '\n'}]},
{t:'Instale e configure', d:'<p>Ligue o Cache Components e crie a variável do servidor.</p>', cmd:`npm install server-only`, arq:[{n:'next.config.ts', c:NEXT_CONFIG},{n:'.env.local (acrescente)', c:'API_URL=http://localhost:3001\n'},{n:'.env.example (acrescente)', c:'API_URL=http://localhost:3001\n'}]},
{t:'Tipos novos', d:'<p>Em <code>src/types/api.ts</code>, acrescente <code>Matricula</code> e <code>Nota</code>.</p>', arq:[{n:'src/types/api.ts (acrescente)', c:TIPOS_API.slice(TIPOS_API.indexOf('export interface Matricula'))}]},
{t:'Busca do boletim', arq:[{n:'src/lib/boletim.ts', c:LIB_BOLETIM}]},
{t:'Página e tabela', d:'<p>A página fica no servidor; só a tabela com o filtro vai para o navegador. Use o <code>Avisos</code> da oficina em <code>src/components/boletim/Avisos.tsx</code>, sem o <code>setTimeout</code>.</p>', arq:[{n:'src/app/(private)/aluno/boletim/page.tsx', c:BOLETIM_SERVIDOR},{n:'src/components/boletim/TabelaBoletim.tsx', c:TABELA_BOLETIM},{n:'src/app/(private)/aluno/boletim/loading.tsx', c:LOADING_BOLETIM}]},
{t:'Confira o que vai para o navegador', d:'<p>Rode o build: na tabela de rotas, <b>◐</b> indica rota com partes estáticas e dinâmicas (Partial Prerendering). Abra o DevTools no boletim: na aba Network não aparece nenhuma chamada a <code>localhost:3001</code>.</p>', cmd:`npm run build
npm run start`}
],
checklist:['Coleções <code>matriculas</code> e <code>notas</code> no <code>db.json</code>','<code>cacheComponents: true</code> no <code>next.config.ts</code>','<code>API_URL</code> no <code>.env.local</code> e no <code>.env.example</code>','<code>src/lib/boletim.ts</code> com <code>server-only</code>, <code>Promise.all</code> e <code>"use cache"</code>','Página do boletim sem <code>"use client"</code>; filtro em <code>TabelaBoletim</code>','<code>loading.tsx</code> e avisos dentro de <code>&lt;Suspense&gt;</code>'],
commit:`git add .
git commit -m "Aula 13: boletim renderizado no servidor"
git push`}
});
}

{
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
}

{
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
}

{
/* Aula 16 — Proxies e integração de serviços */
const ENV_INSEGURO = `API_URL=http://localhost:3001
# ⚠ Com NEXT_PUBLIC_, esta chave vai parar no JavaScript do navegador.
NEXT_PUBLIC_MENSAGERIA_API_KEY=chave-secreta-portal
`;
const ENV_SEGURO = `API_URL=http://localhost:3001
# Sem NEXT_PUBLIC_: só o servidor enxerga.
MENSAGERIA_API_KEY=chave-secreta-portal
`;
const ACAO_ENTRAR = `"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Login simulado até a aula 20: guarda o perfil num cookie httpOnly.
export async function entrar(formData: FormData) {
  const perfil = String(formData.get("perfil") ?? "aluno");
  const de = String(formData.get("de") || "/");
  (await cookies()).set("perfil", perfil, { httpOnly: true, path: "/" });
  // Só aceita caminhos internos: evita mandar o usuário para outro site (open redirect).
  redirect(de.startsWith("/") && !de.startsWith("//") ? de : "/");
}

export async function sair() {
  (await cookies()).delete("perfil");
  redirect("/");
}
`;
const PAGINA_ENTRAR = `import { entrar } from "@/app/actions/sessao";

export default async function Entrar({ searchParams }: PageProps<"/entrar">) {
  const { de } = await searchParams;
  return (
    <main className="mx-auto max-w-sm space-y-4 p-8">
      <h1 className="text-2xl font-bold">Entrar no Portal</h1>
      {typeof de === "string" && <p className="text-sm text-slate-600">Entre para acessar <code>{de}</code>.</p>}
      <form action={entrar} className="space-y-3 rounded-xl bg-white p-4 shadow-sm">
        <input type="hidden" name="de" value={typeof de === "string" ? de : "/"} />
        <select id="perfil-login" name="perfil" className="w-full rounded-lg border px-3 py-2">
          <option value="aluno">Aluno</option>
          <option value="professor">Professor</option>
          <option value="coordenador">Coordenador</option>
        </select>
        <button className="w-full rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">Entrar</button>
      </form>
    </main>
  );
}
`;
const PAGINA_INICIO_16 = `import Link from "next/link";

export default function Inicio() {
  return (
    <main className="mx-auto max-w-md space-y-3 p-8">
      <h1 className="text-2xl font-bold">Portal Acadêmico</h1>
      <nav className="flex flex-col gap-2">
        <Link href="/professor/turmas" className="text-blue-700 underline">Área do professor</Link>
        <Link href="/aluno/boletim" className="text-blue-700 underline">Boletim</Link>
        <Link href="/entrar" className="text-blue-700 underline">Entrar</Link>
      </nav>
    </main>
  );
}
`;
const BOLETIM_SIMPLES = `export default function Boletim() {
  return <main className="p-8"><h1 className="text-2xl font-bold">Boletim</h1></main>;
}
`;
const MURAL_RAPIDO = `"use client";

import { useEffect, useState } from "react";
import type { Aviso } from "@/types/api";

export function MuralRapido() {
  const [avisos, setAvisos] = useState<Aviso[] | null>(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    // Endereço do próprio Portal: o next.config.ts repassa /portal-api/... para a API de dados.
    fetch("/portal-api/avisos?_sort=-data&_limit=3")
      .then((r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(setAvisos)
      .catch((e: Error) => setErro(\`Mural indisponível (\${e.message}).\`));
  }, []);

  return (
    <section className="rounded-xl bg-white p-4 shadow-sm">
      <h2 className="mb-2 font-semibold">Últimos avisos</h2>
      {erro && <p className="text-sm text-red-600">{erro}</p>}
      {!avisos && !erro && <p className="text-sm text-slate-500">Carregando…</p>}
      <ul className="space-y-1 text-sm">{avisos?.map((a) => <li key={a.id} className="aviso">{a.titulo}</li>)}</ul>
    </section>
  );
}
`;
const ENVIAR_SMS = (bff) => `"use client";

import { useState } from "react";

export function EnviarSms() {
  const [para, setPara] = useState("81999990000");
  const [texto, setTexto] = useState("");
  const [status, setStatus] = useState("");

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setStatus("Enviando…");
    try {
${bff ? `      // O navegador só conhece o Portal. A chave e o endereço da API externa ficam no servidor (BFF).
      const res = await fetch("/api/mensagens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ para, texto }),
      });` : `      // ⚠ Chama a API externa direto do navegador, com a chave exposta.
      const res = await fetch("https://api.mensageria.dev/v1/mensagens", {
        method: "POST",
        headers: {
          Authorization: \`Bearer \${process.env.NEXT_PUBLIC_MENSAGERIA_API_KEY}\`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ para, texto }),
      });`}
      const dados: { id?: string; erro?: string } = await res.json();
      setStatus(res.ok ? \`Mensagem enviada (\${dados.id})\` : (dados.erro ?? "Não foi possível enviar."));
    } catch {
      setStatus("Falha de rede: veja o Console.");
    }
  }

  return (
    <form onSubmit={enviar} className="space-y-2 rounded-xl bg-white p-4 shadow-sm">
      <h2 className="font-semibold">Avisar a turma por SMS</h2>
      <div className="flex gap-2">
        <input id="para" value={para} onChange={(e) => setPara(e.target.value)} className="w-40 rounded-lg border px-3 py-2" />
        <input id="texto" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Mensagem" className="flex-1 rounded-lg border px-3 py-2" />
        <button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">Enviar SMS</button>
      </div>
      {status && <p id="status" className="text-sm">{status}</p>}
    </form>
  );
}
`;
const PAGINA_PROF_16 = `import { cookies } from "next/headers";
import { sair } from "@/app/actions/sessao";
import { MuralRapido } from "@/components/MuralRapido";
import { EnviarSms } from "@/components/EnviarSms";

export default async function MinhasTurmas() {
  const perfil = (await cookies()).get("perfil")?.value ?? "visitante";

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <header className="flex items-center gap-3">
        <h1 className="mr-auto text-2xl font-bold">Minhas turmas</h1>
        <span className="text-sm">Perfil: <b id="perfil">{perfil}</b></span>
        <form action={sair}><button className="rounded border px-2 py-1 text-sm">Sair</button></form>
      </header>
      <MuralRapido />
      <EnviarSms />
    </main>
  );
}
`;
const NEXT_CONFIG_16 = `import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,

  // Endereços antigos: o navegador é mandado para o novo (a URL muda).
  async redirects() {
    return [
      { source: "/boletim", destination: "/aluno/boletim", permanent: false },
      { source: "/prof/:caminho*", destination: "/professor/:caminho*", permanent: true },
    ];
  },

  // Proxy reverso: o navegador fala com /portal-api e o Next repassa para a API de dados (a URL não muda).
  async rewrites() {
    return [{ source: "/portal-api/:caminho*", destination: \`\${process.env.API_URL}/:caminho*\` }];
  },
};

export default nextConfig;
`;
const PROXY_16 = `import { NextResponse, type NextRequest } from "next/server";

// Roda antes das rotas que o matcher indicar, no servidor.
export function proxy(request: NextRequest) {
  const perfil = request.cookies.get("perfil")?.value;

  if (perfil !== "professor") {
    const entrar = new URL("/entrar", request.url);
    entrar.searchParams.set("de", request.nextUrl.pathname);
    return NextResponse.redirect(entrar);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/professor/:path*"],
};
`;
const LIB_MENSAGERIA = `import "server-only";

const BASE = "https://api.mensageria.dev/v1";

// Único lugar do projeto que conhece a chave. Nunca vai para o navegador.
function cabecalhos() {
  const chave = process.env.MENSAGERIA_API_KEY;
  if (!chave) throw new Error("Defina MENSAGERIA_API_KEY no .env.local");
  return { Authorization: \`Bearer \${chave}\`, "Content-Type": "application/json" };
}

export async function enviarSms(para: string, texto: string) {
  const res = await fetch(\`\${BASE}/mensagens\`, { method: "POST", headers: cabecalhos(), body: JSON.stringify({ para, texto }) });
  if (!res.ok) throw new Error(\`Mensageria respondeu \${res.status}\`);
  return (await res.json()) as { id: string; status: string };
}

export async function consultarSaldo() {
  const res = await fetch(\`\${BASE}/saldo\`, { headers: cabecalhos() });
  if (!res.ok) throw new Error(\`Mensageria respondeu \${res.status}\`);
  return (await res.json()) as { creditos: number; plano: string };
}

export async function listarEnviadas() {
  const res = await fetch(\`\${BASE}/mensagens\`, { headers: cabecalhos() });
  if (!res.ok) throw new Error(\`Mensageria respondeu \${res.status}\`);
  return (await res.json()) as { id: string; para: string; texto: string; status: string }[];
}
`;
const ROTA_MENSAGENS = `import { z } from "zod";
import type { NextRequest } from "next/server";
import { enviarSms } from "@/lib/mensageria";

const smsSchema = z.object({
  para: z.string().regex(/^\\d{10,11}$/, "Telefone com DDD, só números."),
  texto: z.string().trim().min(3, "Escreva a mensagem.").max(160, "Até 160 caracteres."),
});

// BFF: o navegador chama o Portal; o Portal chama a API externa com a chave.
export async function POST(request: NextRequest) {
  if (request.cookies.get("perfil")?.value !== "professor") {
    return Response.json({ erro: "Apenas professores enviam mensagens." }, { status: 403 });
  }

  const r = smsSchema.safeParse(await request.json().catch(() => null));
  if (!r.success) {
    return Response.json({ erro: "Dados inválidos.", campos: z.flattenError(r.error).fieldErrors }, { status: 422 });
  }

  try {
    const msg = await enviarSms(r.data.para, r.data.texto);
    return Response.json({ id: msg.id, status: msg.status }, { status: 201 });
  } catch (e) {
    console.error(e); // o detalhe fica no log do servidor
    return Response.json({ erro: "O serviço de mensagens falhou." }, { status: 502 });
  }
}
`;
const OF16_BASE = {'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'types/api.ts':TIPOS_API, 'app/page.tsx':PAGINA_INICIO_16, 'app/entrar/page.tsx':PAGINA_ENTRAR, 'app/actions/sessao.ts':ACAO_ENTRAR, 'app/(private)/aluno/boletim/page.tsx':BOLETIM_SIMPLES, 'app/(private)/professor/turmas/page.tsx':PAGINA_PROF_16, 'components/MuralRapido.tsx':MURAL_RAPIDO};

/* desafio */
const PAGINA_MENSAGENS_INI = `// Mostre o saldo e as mensagens enviadas, buscando pelo servidor (lib/mensageria.ts).
export default function Mensagens() {
  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Mensagens</h1>
    </main>
  );
}
`;
const PAGINA_MENSAGENS_SOL = `import { consultarSaldo, listarEnviadas } from "@/lib/mensageria";

export default async function Mensagens() {
  // Server Component: chama a lib direto, sem passar pela própria API.
  const [saldo, enviadas] = await Promise.all([consultarSaldo(), listarEnviadas()]);

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Mensagens</h1>
      <p id="saldo" className="rounded-xl bg-white p-4 shadow-sm">{saldo.creditos} créditos · plano {saldo.plano}</p>
      {enviadas.length === 0 ? <p className="text-slate-500">Nenhuma mensagem enviada.</p> : (
        <ul className="space-y-1">{enviadas.map((m) => <li key={m.id}>{m.para}: {m.texto}</li>)}</ul>
      )}
    </main>
  );
}
`;
const ROTA_SALDO = `import { consultarSaldo } from "@/lib/mensageria";

// GET /api/mensagens/saldo — o proxy.ts já barrou quem não é professor.
export async function GET() {
  try {
    const { creditos } = await consultarSaldo();
    return Response.json({ creditos });
  } catch (e) {
    console.error(e);
    return Response.json({ erro: "O serviço de mensagens falhou." }, { status: 502 });
  }
}
`;
const PROXY_DESAFIO = `import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const professor = request.cookies.get("perfil")?.value === "professor";
  if (professor) return NextResponse.next();

  // API: responde 401 em JSON. Página: manda para o login.
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ erro: "Faça login como professor." }, { status: 401 });
  }
  const entrar = new URL("/entrar", request.url);
  entrar.searchParams.set("de", request.nextUrl.pathname);
  return NextResponse.redirect(entrar);
}

export const config = {
  matcher: ["/professor/:path*", "/api/mensagens/:path*"],
};
`;

MODS.push({
id:'proxies', n:16, u:4, curto:'Proxies e BFF',
titulo:'Proxies e integração de serviços',
sub:'proxy.ts, rewrites, redirects, CORS, BFF, proxy reverso e proteção de credenciais',
slides:[
{t:'Como intermediar requisições?', h:`
<div class="problema"><b>O problema</b>A coordenação quer avisar as turmas por SMS. O serviço de mensagens exige uma chave secreta e <b>não aceita chamadas do navegador</b>. Ao mesmo tempo, as páginas do professor abrem para qualquer um que digite o endereço, e o endereço da API de dados está espalhado pelo código do cliente.</div>
<p class="lead">O Next pode ficar <b>no meio do caminho</b>: barrar ou desviar requisições antes de qualquer página (<code>proxy.ts</code>), repassar endereços (<i>rewrites</i> e <i>redirects</i>) e falar com serviços externos em nome do navegador (<b>BFF</b>).</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>proteger rotas com <code>proxy.ts</code> e um <code>matcher</code>;</li>
<li>configurar <code>redirects</code> e <code>rewrites</code> (proxy reverso) no <code>next.config.ts</code>;</li>
<li>entender por que o navegador bloqueia com CORS e como resolver sem expor nada;</li>
<li>montar um BFF que guarda a chave da API externa no servidor.</li></ul></div>`},
{t:'proxy.ts: antes de tudo', rota:'/painel', h:`
<p class="lead">O arquivo <code>proxy.ts</code> na raiz (ou em <code>src/</code>) roda no servidor <b>antes</b> de cada requisição que casar com o <code>matcher</code>: páginas, APIs, tudo. No Next 16 ele substitui o antigo <code>middleware.ts</code>.</p>
<table class="cmp"><tr><th>Ele pode</th><th>Com</th></tr>
<tr><td>Deixar passar</td><td><code>NextResponse.next()</code></td></tr>
<tr><td>Mandar para outra URL</td><td><code>NextResponse.redirect(new URL("/entrar", request.url))</code></td></tr>
<tr><td>Servir outra rota sem mudar a URL</td><td><code>NextResponse.rewrite(new URL("/manutencao", request.url))</code></td></tr>
<tr><td>Responder direto</td><td><code>NextResponse.json({ erro }, { status: 401 })</code></td></tr>
<tr><td>Ler e gravar cookies e cabeçalhos</td><td><code>request.cookies</code>, <code>resposta.cookies.set(...)</code></td></tr></table>
<div class="free">No exemplo, tente abrir <b>/painel</b>: o Console mostra a linha do <code>proxy.ts</code> e você vai parar em <b>/entrar</b>.</div>`,
arq:[{n:'proxy.ts', c:`import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  if (!request.cookies.get("perfil")) {
    return NextResponse.redirect(new URL("/entrar", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/painel/:path*"] };
`},{n:'app/painel/page.tsx', c:`import { cookies } from "next/headers";

export default async function Painel() {
  const perfil = (await cookies()).get("perfil")?.value;
  return <main className="p-8"><h1 className="text-2xl font-bold">Painel ({perfil})</h1></main>;
}
`},{n:'app/entrar/page.tsx', c:`import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default function Entrar() {
  async function entrar() {
    "use server";
    (await cookies()).set("perfil", "coordenador", { httpOnly: true });
    redirect("/painel");
  }
  return (
    <main className="p-8">
      <form action={entrar}><button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">Entrar como coordenador</button></form>
    </main>
  );
}
`},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'O matcher', h:`
<pre class="t">export const config = {
  matcher: [
    "/professor/:path*",        // /professor e tudo abaixo
    "/api/mensagens/:path*",
    // ou: tudo, menos arquivos estáticos
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};</pre>
<div class="cards">
<div class="card"><b>Por que limitar</b>O proxy roda em <b>toda</b> requisição que casar, inclusive imagens e scripts. Quanto menos, mais rápido.</div>
<div class="card"><b>Seja rápido</b>Leia cookie, decida, siga. Nada de buscar no banco a cada requisição.</div>
<div class="card"><b><code>:path*</code></b>Zero ou mais segmentos. <code>:path+</code> exige pelo menos um.</div>
</div>`},
{t:'Redirects e rewrites', rota:'/', h:`
<table class="cmp"><tr><th></th><th>redirect</th><th>rewrite</th></tr>
<tr><td>A URL na barra</td><td>Muda</td><td>Continua a mesma</td></tr>
<tr><td>Quem busca o novo endereço</td><td>O navegador, numa segunda requisição (307/308)</td><td>O servidor, por trás</td></tr>
<tr><td>Uso típico</td><td>Endereço antigo → novo; <code>/boletim</code> → <code>/aluno/boletim</code></td><td><b>Proxy reverso</b>: <code>/portal-api/*</code> → API de dados</td></tr>
<tr><td>Onde</td><td><code>redirects()</code> no <code>next.config.ts</code> ou <code>NextResponse.redirect</code></td><td><code>rewrites()</code> ou <code>NextResponse.rewrite</code></td></tr></table>
<div class="free"><code>permanent: true</code> (308) fica guardado no navegador e nos buscadores: use só quando a mudança for definitiva.</div>`,
arq:[{n:'next.config.ts', c:`import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/sobre-nos", destination: "/sobre", permanent: true }];
  },
  async rewrites() {
    return [{ source: "/dados/:caminho*", destination: \`\${process.env.API_URL}/:caminho*\` }];
  },
};

export default nextConfig;
`},{n:'app/page.tsx', c:`"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function Pagina() {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    // O navegador só vê /dados/cursos, no mesmo domínio. Quem fala com a API é o Next.
    fetch("/dados/cursos").then((r) => r.json()).then((c: unknown[]) => setN(c.length));
  }, []);
  return (
    <main className="space-y-2 p-8">
      <p>{n === null ? "Buscando…" : \`\${n} cursos\`}</p>
      <Link href="/sobre-nos" className="text-blue-700 underline">/sobre-nos (endereço antigo)</Link>
    </main>
  );
}
`},{n:'app/sobre/page.tsx', c:`export default function Sobre() {
  return <main className="p-8"><h1 className="text-2xl font-bold">Sobre o Portal</h1></main>;
}
`},{n:'.env.local', c:ENV_LOCAL},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'CORS: por que o navegador bloqueia', rota:'/', h:`
<p class="lead">Por segurança, um script de <code>http://localhost:3000</code> só lê respostas de <b>outra origem</b> (outro domínio, porta ou protocolo) se o servidor de lá permitir, com o cabeçalho <code>Access-Control-Allow-Origin</code>. Isso é a política de mesma origem; o mecanismo de liberação se chama <b>CORS</b>.</p>
<div class="cards">
<div class="card"><b>É coisa do navegador</b>Servidor chamando servidor não tem CORS. Por isso o mesmo <code>fetch</code> funciona num Route Handler e falha num Client Component.</div>
<div class="card"><b>Preflight</b>Com cabeçalhos como <code>Authorization</code>, o navegador pergunta antes com um <code>OPTIONS</code>. Sem resposta permitindo, o pedido de verdade nem sai.</div>
<div class="card"><b>Não é a solução certa aqui</b>Mesmo se a API liberasse CORS, a chave teria de estar no navegador. O caminho é o servidor fazer a chamada.</div>
</div>
<div class="free">No exemplo, clique no botão e veja o erro no Console e a linha "falhou" na aba Rede.</div>`,
arq:[{n:'app/page.tsx', c:`"use client";

import { useState } from "react";

export default function Pagina() {
  const [saida, setSaida] = useState("");
  async function tentar() {
    try {
      const res = await fetch("https://api.mensageria.dev/v1/saldo", { headers: { Authorization: "Bearer qualquer" } });
      setSaida("Status " + res.status);
    } catch (e) {
      setSaida("O navegador bloqueou: " + (e as Error).message);
    }
  }
  return (
    <main className="space-y-3 p-8">
      <button onClick={tentar} className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">Chamar a API de mensagens pelo navegador</button>
      <p>{saida}</p>
    </main>
  );
}
`},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'BFF: Backend for Frontend', h:`
<div class="fluxo"><div><b>Navegador</b><code>POST /api/mensagens</code><br>sem chave, mesma origem</div><span>→</span><div><b>Route Handler</b>confere o perfil, valida com Zod</div><span>→</span><div><b>lib/mensageria.ts</b><code>server-only</code> + <code>MENSAGERIA_API_KEY</code></div><span>→</span><div><b>API externa</b><code>api.mensageria.dev</code></div></div>
<table class="cmp"><tr><th>Ganho</th><th>Como</th></tr>
<tr><td>Segredo protegido</td><td>A chave só existe no servidor</td></tr>
<tr><td>Sem CORS</td><td>O navegador só fala com o próprio Portal</td></tr>
<tr><td>Contrato próprio</td><td>A tela recebe <code>{ id, status }</code>; se trocar de fornecedor, só o <code>lib/</code> muda</td></tr>
<tr><td>Regras e limites</td><td>Quem pode enviar, tamanho da mensagem, quantas por minuto</td></tr></table>
<div class="free">O BFF pode ser um Route Handler (a tela faz <code>fetch</code>) ou uma Server Action (a tela chama a função). Os dois guardam o segredo do mesmo jeito.</div>`},
{t:'Credenciais: regras de ouro', h:`
<div class="cards">
<div class="card"><b>1. <code>.env.local</code> fora do Git</b>Já está no <code>.gitignore</code> do create-next-app. Documente os nomes no <code>.env.example</code>, sem os valores.</div>
<div class="card"><b>2. Sem <code>NEXT_PUBLIC_</code></b>Tudo que tem o prefixo é copiado para o JavaScript do navegador, que qualquer um baixa.</div>
<div class="card"><b>3. Um lugar só</b>A chave é lida em um arquivo com <code>import "server-only"</code>.</div>
<div class="card"><b>4. Nunca no log nem na resposta</b>Erros do fornecedor ficam no <code>console.error</code> do servidor; o cliente recebe uma mensagem genérica (502).</div>
<div class="card"><b>5. Vazou? Troque</b>Gere uma chave nova no fornecedor e revogue a antiga. Apagar do Git não basta: o histórico guarda.</div>
<div class="card"><b>6. Em produção</b>As variáveis são cadastradas no painel da hospedagem (Vercel, aula 24).</div>
</div>`},
{t:'O proxy não é a única tranca', h:`
<p class="lead">Em março de 2025 uma falha no Next.js (CVE-2025-29927) permitia pular o <code>middleware</code> com um cabeçalho forjado. Quem conferia permissão <b>só</b> ali ficou exposto.</p>
<table class="cmp"><tr><th>Camada</th><th>O que confere</th></tr>
<tr><td><code>proxy.ts</code></td><td>Primeira barreira, rápida: tem cookie de sessão? Senão, <code>/entrar</code></td></tr>
<tr><td>Route Handler / Server Action</td><td>De novo: este usuário pode fazer esta operação?</td></tr>
<tr><td>Banco (aula 21)</td><td>Row Level Security: o banco recusa linhas que não são do usuário</td></tr></table>
<div class="free">Defesa em profundidade: cada camada assume que a anterior pode falhar. Por isso o BFF de mensagens confere o perfil mesmo com o <code>proxy.ts</code> na frente.</div>`},
{t:'Quando a sua API é chamada por outro site', h:`
<p>Se um sistema parceiro, num domínio próprio, precisar chamar <code>/api/turmas</code> pelo navegador, a <b>sua</b> API é que libera o CORS, só para a origem conhecida:</p>
<pre class="t">const ORIGEM = "https://parceiro.profjon.com.br";
const cors = {
  "Access-Control-Allow-Origin": ORIGEM,
  "Access-Control-Allow-Methods": "GET, POST",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {           // responde o preflight
  return new Response(null, { status: 204, headers: cors });
}

export async function GET() {
  return Response.json(await listarTurmas(), { headers: cors });
}</pre>
<div class="free"><code>Access-Control-Allow-Origin: *</code> só faz sentido em API pública, sem login e sem dados pessoais.</div>`}
],
resumo:['<code>proxy.ts</code> (ex-middleware) roda antes das rotas do <code>matcher</code> e pode seguir, redirecionar, reescrever ou responder.','<code>redirect</code> muda a URL (307/308); <code>rewrite</code> mantém a URL e busca por trás (proxy reverso).','CORS é uma proteção do navegador: servidor chamando servidor não é afetado.','BFF: o navegador fala com o Portal; o Portal fala com a API externa usando a chave guardada no servidor.','Chaves ficam no <code>.env.local</code>, sem <code>NEXT_PUBLIC_</code>, lidas num arquivo <code>server-only</code>.','Defesa em profundidade: o proxy é a primeira barreira, não a única.'],
oficinaIntro:`<p>A área do professor está aberta para qualquer um, o mural não carrega e o envio de SMS falha com erro de CORS (abra o Console), expondo a chave. Coloque o Next no meio: proxy de autenticação, redirects, proxy reverso e um BFF. A tela <b>/entrar</b> e a action de login já estão prontas.</p>`,
oficina:{rota:'/professor/turmas', abrir:'.env.local', arquivos:Object.assign({}, OF16_BASE, {'.env.local':ENV_INSEGURO, 'next.config.ts':NEXT_CONFIG, 'components/EnviarSms.tsx':ENVIAR_SMS(false)}),
sol:Object.assign({}, OF16_BASE, {'.env.local':ENV_SEGURO, 'next.config.ts':NEXT_CONFIG_16, 'proxy.ts':PROXY_16, 'lib/mensageria.ts':LIB_MENSAGERIA, 'app/api/mensagens/route.ts':ROTA_MENSAGENS, 'components/EnviarSms.tsx':ENVIAR_SMS(true)})},
pratica:[
{t:'Proteja a área do professor', d:'Crie <code>proxy.ts</code> na raiz exportando <code>function proxy(request: NextRequest)</code>: se <code>request.cookies.get("perfil")?.value</code> não for <code>"professor"</code>, devolva <code>NextResponse.redirect(new URL("/entrar", request.url))</code>; senão, <code>NextResponse.next()</code>. Exporte também <code>config = { matcher: ["/professor/:path*"] }</code>.', obs:'Sem o matcher, o proxy rodaria em toda requisição, inclusive no próprio <code>/entrar</code>: um laço de redirecionamentos. Clique em <b>Sair</b> e tente abrir /professor/turmas.',
check: async t => { const f = t.fonte('proxy.ts'); if (!f) return t.ok(false, 'Crie proxy.ts na raiz do projeto.'); if (!/matcher/.test(f)) return t.ok(false, 'Exporte config com matcher no proxy.ts.'); t.limparCookies(); await t.ir('/professor/turmas'); const barrou = t.rota() === '/entrar' && /Entrar no Portal/.test(t.texto()); await t.ir('/'); await t.ir('/aluno/boletim'); const passou = t.servidor.tem(/proxy\.ts GET \/(aluno|\?| →)/); return t.ok(barrou && !passou && t.rota() === '/aluno/boletim', 'Sem cookie, /professor/turmas vai para /entrar; / e /aluno/boletim abrem sem passar pelo proxy.'); }},
{t:'Volte para a página pedida', d:'No redirect, guarde de onde o usuário veio: <code>const entrar = new URL("/entrar", request.url); entrar.searchParams.set("de", request.nextUrl.pathname);</code>. A action de login (já pronta) usa esse <code>de</code>.', obs:'Leia a action <code>entrar</code>: ela só aceita caminhos que começam com <code>/</code>, para ninguém montar um link que leve a outro site.',
check: async t => { t.limparCookies(); await t.ir('/professor/turmas'); if (t.rota() !== '/entrar') return t.ok(false, 'Primeiro faça o proxy redirecionar para /entrar.'); if (!/Entre para acessar/.test(t.texto())) return t.ok(false, 'O redirect precisa levar ?de=/professor/turmas.'); await t.digitar('#perfil-login', 'professor'); await t.enviar('form'); const voltou = await t.esperar(() => t.rota() === '/professor/turmas' && /professor/.test((t.$('#perfil') || {}).textContent || ''), 3000); return t.ok(voltou, 'Depois de entrar como professor, a action leva de volta para /professor/turmas.'); }},
{t:'Redirecione endereços antigos', d:'No <code>next.config.ts</code>, acrescente <code>async redirects()</code> com <code>/boletim</code> → <code>/aluno/boletim</code> (<code>permanent: false</code>) e <code>/prof/:caminho*</code> → <code>/professor/:caminho*</code> (<code>permanent: true</code>).', obs:'O Console mostra o redirect com o status 307 ou 308.',
check: async t => { await t.ir('/boletim'); const a = t.rota() === '/aluno/boletim'; t.definirCookie('perfil', 'professor'); await t.ir('/prof/turmas'); const b = t.rota() === '/professor/turmas'; return t.ok(a && b, '/boletim deve ir para /aluno/boletim e /prof/turmas para /professor/turmas.'); }},
{t:'Monte o proxy reverso', d:'Ainda no <code>next.config.ts</code>, crie <code>async rewrites()</code> com <code>{ source: "/portal-api/:caminho*", destination: \`${process.env.API_URL}/:caminho*\` }</code>.', obs:'O mural passa a carregar. Na aba Rede: o navegador chama <code>/portal-api/avisos</code> e o servidor repassa para <code>localhost:3001</code>.',
check: async t => { t.definirCookie('perfil', 'professor'); await t.ir('/professor/turmas'); const ok = await t.esperar(() => t.$$('li.aviso').length === 3, 4000); const nav = t.rede.ultima(e => !e.servidor && /localhost:3000\/portal-api\/avisos/.test(e.url)); const srv = t.rede.ultima(e => e.servidor && /localhost:3001\/avisos/.test(e.url)); return t.ok(ok && nav && nav.status === 200 && srv, 'O mural mostra 3 avisos: o navegador chama /portal-api/avisos e o servidor busca em localhost:3001.'); }},
{t:'Guarde a chave e crie o BFF', d:'No <code>.env.local</code>, renomeie para <code>MENSAGERIA_API_KEY</code> (sem <code>NEXT_PUBLIC_</code>). Crie <code>lib/mensageria.ts</code> (<code>import "server-only"</code>) com <code>enviarSms(para, texto)</code> e a rota <code>app/api/mensagens/route.ts</code>: o <code>POST</code> valida <code>para</code> (10 ou 11 dígitos) e <code>texto</code> (3 a 160) com Zod (422), chama <code>enviarSms</code> e responde <b>201</b> com <code>{ id, status }</code>.', obs:'A API externa espera <code>Authorization: Bearer &lt;chave&gt;</code> em <code>POST https://api.mensageria.dev/v1/mensagens</code> com <code>{ para, texto }</code>.',
check: async t => { const env = t.fonte('.env.local'); if (/NEXT_PUBLIC_MENSAGERIA/.test(env) || !/^\s*MENSAGERIA_API_KEY\s*=/m.test(env)) return t.ok(false, 'No .env.local, use MENSAGERIA_API_KEY (sem NEXT_PUBLIC_).'); const lib = t.fonte('lib/mensageria.ts'); if (!/^\s*import\s+["']server-only["']/m.test(lib) || !/process\.env\.MENSAGERIA_API_KEY/.test(lib)) return t.ok(false, 'lib/mensageria.ts precisa de import "server-only" e de process.env.MENSAGERIA_API_KEY.'); t.definirCookie('perfil', 'professor'); const P = c => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(c) }); const ok = await t.pedir('/api/mensagens', P({ para: '81999990000', texto: 'Aula de amanhã no laboratório 3' })); const ruim = await t.pedir('/api/mensagens', P({ para: '123', texto: 'oi' })); return t.ok(ok.status === 201 && ok.json && /^msg_/.test(ok.json.id || '') && ruim.status === 422, 'POST /api/mensagens válido → 201 com { id: "msg_..." }; telefone inválido → 422.'); }},
{t:'Troque a tela para o BFF', d:'No <code>EnviarSms</code>, chame <code>fetch("/api/mensagens", ...)</code> só com <code>{ para, texto }</code>: nada de chave, nada de endereço externo.', obs:'Confira na aba Rede: o navegador não chama mais <code>api.mensageria.dev</code>; quem chama é o servidor.',
check: async t => { const f = t.fonte('components/EnviarSms.tsx'); if (/mensageria\.dev/.test(f) || /NEXT_PUBLIC/.test(f)) return t.ok(false, 'O EnviarSms não pode conhecer o endereço externo nem a chave.'); t.definirCookie('perfil', 'professor'); await t.ir('/professor/turmas'); await t.digitar('#texto', 'Prova adiada para sexta'); await t.enviar(t.$('#texto').closest('form')); const ok = await t.esperar(() => /Mensagem enviada \(msg_/.test((t.$('#status') || {}).textContent || ''), 3500); const doNavegador = t.rede.log().some(e => !e.servidor && /mensageria\.dev/.test(e.url)); const doServidor = t.rede.log().some(e => e.servidor && /mensageria\.dev\/v1\/mensagens/.test(e.url)); return t.ok(ok && !doNavegador && doServidor, 'Enviar mostra "Mensagem enviada (msg_...)"; a API externa é chamada só pelo servidor.'); }},
{t:'Confira o perfil no BFF também', d:'No começo do <code>POST</code>, se <code>request.cookies.get("perfil")?.value</code> não for <code>"professor"</code>, responda <b>403</b> com <code>{ erro: "Apenas professores enviam mensagens." }</code>.', obs:'O <code>/api/mensagens</code> não passa pelo matcher do proxy. E mesmo que passasse: defesa em profundidade.',
check: async t => { t.limparCookies(); const r = await t.pedir('/api/mensagens', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ para: '81999990000', texto: 'Mensagem sem login' }) }); const enviadas = window.__rede.mensagens ? window.__rede.mensagens().filter(m => m.texto === 'Mensagem sem login').length : 0; return t.ok((r.status === 403 || r.status === 401) && enviadas === 0, 'Sem perfil de professor, POST /api/mensagens responde 403 e nada é enviado.'); }}
],
quiz:[
{q:'Quando o <code>proxy.ts</code> roda?', ops:['Só no build','No navegador, depois da página carregar','No servidor, antes das rotas que casam com o matcher','Só em Route Handlers'], ok:2, exp:'Ele intercepta a requisição antes de qualquer página ou API ser executada.'},
{q:'No Next 16, o antigo <code>middleware.ts</code>:', ops:['Continua igual','Foi renomeado para proxy.ts, com a função proxy','Foi removido sem substituto','Virou um Route Handler'], ok:1, exp:'O nome mudou para deixar claro o papel: um proxy na frente da aplicação.'},
{q:'O usuário acessa <code>/portal-api/avisos</code> e recebe os dados de <code>localhost:3001/avisos</code>, com a URL inalterada. Isso é:', ops:['redirect','rewrite (proxy reverso)','CORS','notFound'], ok:1, exp:'rewrite busca no destino por trás; a barra de endereço não muda.'},
{q:'Diferença entre <code>permanent: true</code> e <code>false</code> num redirect:', ops:['Nenhuma','308 (guardado por navegadores e buscadores) e 307 (temporário)','Um funciona só em produção','Um muda o método HTTP'], ok:1, exp:'Use o permanente só quando a troca de endereço for definitiva.'},
{q:'O mesmo <code>fetch</code> para a API de mensagens funciona num Route Handler e falha num Client Component. Por quê?', ops:['O servidor tem internet mais rápida','CORS é aplicado pelo navegador; entre servidores não existe','O Route Handler ignora erros','Falta await'], ok:1, exp:'A política de mesma origem é do navegador.'},
{q:'Qual o problema de <code>NEXT_PUBLIC_MENSAGERIA_API_KEY</code>?', ops:['Nenhum','A chave é copiada para o JavaScript do navegador e qualquer um pode ver','Não funciona no servidor','Fica mais lenta'], ok:1, exp:'Variáveis com NEXT_PUBLIC_ são embutidas no código enviado ao cliente.'},
{q:'O que é um BFF?', ops:['Um banco de dados','Uma camada no servidor feita para a sua interface, que fala com os serviços externos por ela','Uma biblioteca de CSS','Um tipo de cookie'], ok:1, exp:'Backend for Frontend: o navegador fala só com o seu servidor, que guarda segredos e adapta os dados.'},
{q:'O <code>proxy.ts</code> já barra quem não é professor. O Route Handler precisa conferir de novo?', ops:['Não, seria repetido','Sim: o proxy pode ter falhas ou não cobrir a rota; cada camada confere','Só em produção','Só se usar Zod'], ok:1, exp:'Defesa em profundidade. Em 2025 uma falha permitiu pular o middleware com um cabeçalho forjado.'},
{q:'Uma API do Portal será chamada pelo navegador a partir de <code>https://parceiro.profjon.com.br</code>. O que fazer?', ops:['Nada','Responder com Access-Control-Allow-Origin para essa origem e tratar o OPTIONS','Usar NEXT_PUBLIC_','Trocar para Server Action'], ok:1, exp:'Quem libera CORS é o servidor da API, de preferência só para as origens conhecidas.'}
],
prog:[
{t:'Modo manutenção', enun:'Faça o <code>proxy.ts</code> reescrever (rewrite, sem mudar a URL) todas as páginas para <code>/manutencao</code> quando a variável <code>MANUTENCAO=1</code> estiver no <code>.env.local</code>, menos a própria <code>/manutencao</code>.', dica:'Use <code>NextResponse.rewrite(new URL("/manutencao", request.url))</code> e um matcher que exclua arquivos estáticos.',
coment:'Com rewrite, quem tinha /turmas aberto continua vendo /turmas na barra; quando a manutenção acabar, basta recarregar.',
arq:[{n:'proxy.ts', c:`import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  if (process.env.MANUTENCAO === "1" && request.nextUrl.pathname !== "/manutencao") {
    return NextResponse.rewrite(new URL("/manutencao", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
`},{n:'app/manutencao/page.tsx', c:`export default function Manutencao() {
  return (
    <main className="grid min-h-screen place-items-center p-8 text-center">
      <div><h1 className="text-2xl font-bold">Portal em manutenção</h1><p className="text-slate-600">Voltamos em alguns minutos.</p></div>
    </main>
  );
}
`},{n:'app/page.tsx', c:`export default function Inicio() {
  return <main className="p-8"><h1 className="text-2xl font-bold">Portal Acadêmico</h1></main>;
}
`},{n:'.env.local', c:`MANUTENCAO=1
`},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'BFF com Server Action', enun:'Faça o envio de SMS por uma Server Action em vez de um Route Handler: <code>enviarAviso(anterior, formData)</code> confere o perfil, valida e chama <code>enviarSms</code> de <code>lib/mensageria.ts</code>.', dica:'O formulário usa <code>useActionState</code>. A chave continua só em <code>lib/mensageria.ts</code>.',
coment:'Mesmo segredo protegido, menos código: sem rota, sem <code>fetch</code> no cliente. O Route Handler continua útil se outro sistema precisar enviar.',
arq:[{n:'app/actions/sms.ts', c:`"use server";

import { cookies } from "next/headers";
import { enviarSms } from "@/lib/mensageria";

export async function enviarAviso(_anterior: string, formData: FormData): Promise<string> {
  if ((await cookies()).get("perfil")?.value !== "professor") return "Apenas professores enviam mensagens.";
  const texto = String(formData.get("texto") ?? "").trim();
  if (texto.length < 3) return "Escreva a mensagem.";
  const msg = await enviarSms("81999990000", texto);
  return \`Mensagem enviada (\${msg.id})\`;
}

export async function virarProfessor() {
  (await cookies()).set("perfil", "professor", { httpOnly: true });
}
`},{n:'components/FormSms.tsx', c:`"use client";

import { useActionState } from "react";
import { enviarAviso, virarProfessor } from "@/app/actions/sms";

export function FormSms() {
  const [mensagem, acao, pendente] = useActionState(enviarAviso, "");
  return (
    <form action={acao} className="space-y-2">
      <input name="texto" placeholder="Mensagem para a turma" className="w-full rounded-lg border px-3 py-2" />
      <div className="flex gap-2">
        <button disabled={pendente} className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">{pendente ? "Enviando…" : "Enviar"}</button>
        <button type="button" onClick={() => virarProfessor()} className="rounded-lg border px-3 py-2">Entrar como professor</button>
      </div>
      <p>{mensagem}</p>
    </form>
  );
}
`},{n:'app/page.tsx', c:`import { FormSms } from "@/components/FormSms";

export default function Pagina() {
  return <main className="mx-auto max-w-md p-8"><FormSms /></main>;
}
`},{n:'lib/mensageria.ts', c:LIB_MENSAGERIA},{n:'.env.local', c:ENV_SEGURO},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]}
],
desafio:{titulo:'Central de mensagens protegida', rota:'/professor/mensagens', abrir:'proxy.ts',
enun:`<p>A chave já está no <code>.env.local</code> como <code>MENSAGERIA_API_KEY</code>. Complete a central de mensagens:</p>
<p><code>lib/mensageria.ts</code> (<code>server-only</code>) com <code>consultarSaldo()</code> (<code>GET /v1/saldo</code>) e <code>listarEnviadas()</code> (<code>GET /v1/mensagens</code>), usando a chave do servidor.</p>
<p><code>GET /api/mensagens/saldo</code> devolve <code>{ creditos }</code>. O <code>proxy.ts</code> protege <code>/professor/:path*</code> e <code>/api/mensagens/:path*</code>: sem perfil de professor, páginas vão para <code>/entrar?de=...</code> e APIs recebem <b>401</b> em JSON (sem redirecionar).</p>
<p>A página <code>/professor/mensagens</code> é um Server Component que mostra o saldo em <code>#saldo</code> (ex.: <b>100 créditos</b>) chamando <code>lib/mensageria.ts</code> direto, sem passar pela própria API.</p>`,
arquivos:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'types/api.ts':TIPOS_API, '.env.local':ENV_SEGURO, 'app/page.tsx':PAGINA_INICIO_16, 'app/entrar/page.tsx':PAGINA_ENTRAR, 'app/actions/sessao.ts':ACAO_ENTRAR, 'app/(private)/professor/mensagens/page.tsx':PAGINA_MENSAGENS_INI, 'proxy.ts':`import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  return NextResponse.next();
}
`},
sol:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'types/api.ts':TIPOS_API, '.env.local':ENV_SEGURO, 'app/page.tsx':PAGINA_INICIO_16, 'app/entrar/page.tsx':PAGINA_ENTRAR, 'app/actions/sessao.ts':ACAO_ENTRAR, 'lib/mensageria.ts':LIB_MENSAGERIA, 'app/api/mensagens/saldo/route.ts':ROTA_SALDO, 'app/(private)/professor/mensagens/page.tsx':PAGINA_MENSAGENS_SOL, 'proxy.ts':PROXY_DESAFIO},
req:[
{t:'lib/mensageria.ts protegida', check: async t => { const f = t.fonte('lib/mensageria.ts'); return t.ok(/^\s*import\s+["']server-only["']/m.test(f) && /process\.env\.MENSAGERIA_API_KEY/.test(f) && !/NEXT_PUBLIC/.test(f) && /export\s+async\s+function\s+consultarSaldo/.test(f) && /export\s+async\s+function\s+listarEnviadas/.test(f), 'lib/mensageria.ts: import "server-only", process.env.MENSAGERIA_API_KEY, consultarSaldo e listarEnviadas.'); }},
{t:'GET /api/mensagens/saldo para o professor', check: async t => { t.definirCookie('perfil', 'professor'); const r = await t.pedir('/api/mensagens/saldo'); return t.ok(r.status === 200 && r.json && r.json.creditos === 100, 'Com perfil de professor, /api/mensagens/saldo → 200 { creditos: 100 }.'); }},
{t:'API sem login recebe 401 em JSON', check: async t => { t.limparCookies(); const r = await t.pedir('/api/mensagens/saldo'); return t.ok(r.status === 401 && r.json && r.json.erro && !/entrar/.test(r.url || ''), 'Sem cookie, /api/mensagens/saldo → 401 com { erro } (o proxy responde, sem redirecionar).'); }},
{t:'Página sem login vai para /entrar', check: async t => { t.limparCookies(); await t.ir('/professor/mensagens'); return t.ok(t.rota() === '/entrar', 'Sem cookie, /professor/mensagens leva para /entrar (está em ' + t.rota() + ').'); }},
{t:'Saldo no servidor, sem chamar a própria API', check: async t => { t.definirCookie('perfil', 'professor'); await t.ir('/professor/mensagens'); const ok = await t.esperar(() => /100 créditos/.test((t.$('#saldo') || {}).textContent || ''), 3000); const propria = t.rede.log().some(e => e.servidor && /localhost:3000\/api/.test(e.url)); const externa = t.rede.log().some(e => e.servidor && /mensageria\.dev\/v1\/saldo/.test(e.url)); return t.ok(ok && !propria && externa && !/^\s*["']use client["']/.test(t.fonte('app/(private)/professor/mensagens/page.tsx')), '#saldo mostra "100 créditos", buscado pelo servidor direto na mensageria (sem fetch para /api).'); }},
{t:'Nenhum erro de TypeScript', check: async t => t.ok(t.erros().length === 0 && !t.temErroDeExecucao(), 'Ainda há erros na aba Problemas.')}
]},
projeto:{versao:'V5.0',
lab:{rota:'/professor/turmas', arquivos:[{n:'src/app/page.tsx', c:PAGINA_INICIO_16},{n:'src/app/(private)/professor/turmas/page.tsx', c:PAGINA_PROF_16.replace('@/components/EnviarSms', '@/components/turmas/EnviarSms')},{n:'src/app/(private)/aluno/boletim/page.tsx', c:BOLETIM_SIMPLES},{n:'src/components/MuralRapido.tsx', c:MURAL_RAPIDO},{n:'src/types/api.ts', c:TIPOS_API},{n:'.env.local', c:ENV_SEGURO}]},
intro:`<p>Fecha a <b>V5.0</b> e a <b>AV4</b>: o Portal tem API própria, boletim no servidor, Server Actions e agora um proxy de autenticação e um BFF para o serviço de mensagens.</p>`,
passos:[
{t:'Variáveis', d:'<p>No serviço de mensagens real que a instituição contratar, gere uma chave e coloque no <code>.env.local</code>. Documente o nome no <code>.env.example</code>, sem o valor.</p>', arq:[{n:'.env.local (acrescente)', c:'MENSAGERIA_API_KEY=coloque-a-chave-aqui\n'},{n:'.env.example (acrescente)', c:'MENSAGERIA_API_KEY=\n'}]},
{t:'Proxy de autenticação', d:'<p>Por enquanto o perfil vem do cookie da aula 15. Na aula 20 o proxy passa a conferir a sessão do Supabase.</p>', arq:[{n:'src/proxy.ts', c:PROXY_16.replace('matcher: ["/professor/:path*"]', 'matcher: ["/professor/:path*", "/coordenacao/:path*"]')}]},
{t:'Login simulado', arq:[{n:'src/app/actions/sessao.ts', c:ACAO_ENTRAR},{n:'src/app/entrar/page.tsx', c:PAGINA_ENTRAR}]},
{t:'Redirects e proxy reverso', arq:[{n:'next.config.ts', c:NEXT_CONFIG_16}]},
{t:'BFF de mensagens', arq:[{n:'src/lib/mensageria.ts', c:LIB_MENSAGERIA},{n:'src/app/api/mensagens/route.ts', c:ROTA_MENSAGENS},{n:'src/components/turmas/EnviarSms.tsx', c:ENVIAR_SMS(true)}]},
{t:'Procure segredos expostos', d:'<p>Nenhum <code>NEXT_PUBLIC_</code> pode guardar chave. Depois do build, procure a chave no JavaScript gerado: não pode aparecer.</p>', cmd:`grep -rn "NEXT_PUBLIC_" src .env.example
npm run build
grep -rl "MENSAGERIA_API_KEY\\|coloque-a-chave" .next/static || echo "Nenhum segredo no navegador"`},
{t:'Rubrica da AV4 (15%)', d:`<p>Avalia as aulas 13 a 16. Nota de 0 a 10, convertida no peso da AV4. Em cada critério: <b>completo</b> vale a pontuação inteira, <b>parcial</b> metade, <b>ausente</b> zero. A correção usa o repositório na tag <code>av4</code> e o projeto rodando.</p>
<table class="cmp"><tr><th>Critério</th><th>Pts</th><th>Completo</th><th>Parcial</th></tr>
<tr><td><b>1. Server Components e cache</b></td><td>2,0</td><td>Boletim sem <code>"use client"</code>, buscas em paralelo, <code>"use cache"</code> com tag, <code>loading.tsx</code> e avisos em <code>&lt;Suspense&gt;</code></td><td>Renderiza no servidor, mas sem cache ou sem streaming</td></tr>
<tr><td><b>2. Route Handlers</b></td><td>2,0</td><td><code>/api/turmas</code> e matrículas com os status certos (400, 404, 409, 422, 201, 204) e <code>api.http</code> documentando</td><td>Rotas funcionando com status genéricos (tudo 200 ou 500)</td></tr>
<tr><td><b>3. Server Actions</b></td><td>2,0</td><td>Validação com Zod e conferência de perfil dentro da action, <code>updateTag</code> depois de gravar e <code>useActionState</code> com "Salvando…"</td><td>Action sem validação no servidor ou sem atualizar a tela</td></tr>
<tr><td><b>4. Proxy e BFF</b></td><td>2,5</td><td><code>proxy.ts</code> com redirect sem open redirect, <code>redirects</code>/<code>rewrites</code> no <code>next.config.ts</code> e BFF de mensagens com 201/403/422/502</td><td>Proxy funcionando, mas BFF sem tratar os erros da API externa</td></tr>
<tr><td><b>5. Qualidade</b></td><td>1,5</td><td>Lint e build sem erros; tags <code>v5.0</code> e <code>av4</code></td><td>Avisos de lint ou sem as tags</td></tr>
<tr><td><b>Total</b></td><td><b>10</b></td><td colspan="2"></td></tr></table>
<div class="free"><b>Zera o critério 4:</b> a chave da API de mensagens com <code>NEXT_PUBLIC_</code>, no código do navegador ou no Git. <b>Build quebrado na tag:</b> a nota máxima é 5.</div>`},
{t:'Feche a V5.0 e entregue a AV4', cmd:`npm run lint
npm run build
git add .
git commit -m "Aula 16: proxy, redirects, rewrites e BFF de mensagens"
git tag v5.0
git tag av4
git push --follow-tags`}
],
checklist:['<code>src/proxy.ts</code> com redirect para <code>/entrar?de=...</code> e <code>matcher</code>','Login simulado que volta para a página pedida (sem open redirect)','<code>redirects()</code> e <code>rewrites()</code> no <code>next.config.ts</code>','<code>MENSAGERIA_API_KEY</code> sem <code>NEXT_PUBLIC_</code>, lida só em <code>src/lib/mensageria.ts</code>','<code>POST /api/mensagens</code> com perfil, Zod, 201/403/422/502','Tags <code>v5.0</code> e <code>av4</code> enviadas ao GitHub'],
commit:`git add .
git commit -m "Aula 16: integração de serviços com BFF"
git push`}
});
}

})();
