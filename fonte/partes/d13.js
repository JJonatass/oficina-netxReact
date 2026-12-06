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
