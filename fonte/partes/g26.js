/* Aula 26 (complementar) — Rotas avançadas */
const ALUNOS26 = `export type Aluno = { id: number; nome: string; matricula: string; turma: string };

export const alunos: Aluno[] = [
  { id: 1, nome: "Ana Beatriz", matricula: "2026001", turma: "Algoritmos" },
  { id: 2, nome: "Bruno Costa", matricula: "2026002", turma: "Algoritmos" },
  { id: 3, nome: "Carla Dias", matricula: "2026003", turma: "Banco de Dados" },
  { id: 4, nome: "Diego Ramos", matricula: "2026004", turma: "Banco de Dados" },
  { id: 5, nome: "Elisa Martins", matricula: "2026005", turma: "Banco de Dados" },
  { id: 6, nome: "Fábio Nunes", matricula: "2026006", turma: "Desenvolvimento Web" },
];

export const buscarAluno = (id: number) => alunos.find((a) => a.id === id);
`;
const FICHA26 = `import type { Aluno } from "@/lib/alunos";

// O conteúdo da ficha é o mesmo na página e no modal
export function Ficha({ aluno }: { aluno: Aluno }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
      <dt className="text-slate-500">Matrícula</dt><dd>{aluno.matricula}</dd>
      <dt className="text-slate-500">Turma</dt><dd>{aluno.turma}</dd>
    </dl>
  );
}
`;
const MODAL26 = (fechar) => `"use client";
${fechar ? `
import { useEffect } from "react";
import { useRouter } from "next/navigation";
` : ''}
// Um modal com URL própria: fechar é voltar no histórico
export function Modal({ titulo, children }: { titulo: string; children: React.ReactNode }) {
${fechar ? `  const router = useRouter();

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") router.back(); };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [router]);
` : `  // TODO (tarefa 3): botão Fechar e tecla Esc chamam router.back()
`}
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="titulo-modal" className="w-full max-w-sm space-y-3 rounded-xl bg-white p-5 shadow-xl">
        <h2 id="titulo-modal" className="text-lg font-bold">{titulo}</h2>
        {children}
${fechar ? '        <button onClick={() => router.back()} className="rounded border px-3 py-1">Fechar</button>\n' : ''}      </div>
    </div>
  );
}
`;
const LAYOUT26 = `import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Portal Acadêmico" };

// "modal" é o conteúdo do slot app/@modal: aparece por cima de qualquer página
export default function RootLayout({ children, modal }: { children: React.ReactNode; modal: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-100 text-slate-900">
        {children}
        {modal}
      </body>
    </html>
  );
}
`;
const INICIO26 = `import Link from "next/link";

export default function Inicio() {
  return (
    <main className="mx-auto max-w-md space-y-2 p-8">
      <h1 className="text-2xl font-bold">Portal Acadêmico</h1>
      <nav className="flex flex-col text-blue-700">
        <Link href="/alunos">Alunos</Link>
        <Link href="/painel">Painel</Link>
        <Link href="/docs/regulamento/frequencia">Regulamento: frequência</Link>
      </nav>
    </main>
  );
}
`;
const LISTA26 = `import Link from "next/link";
import { alunos } from "@/lib/alunos";

export default function Alunos() {
  return (
    <main className="mx-auto max-w-md space-y-3 p-6">
      <h1 className="text-2xl font-bold">Alunos</h1>
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {alunos.map((a) => (
          <li key={a.id} className="aluno px-4 py-2">
            <Link href={"/alunos/" + a.id} className="text-blue-700">{a.nome}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
`;
const PAG_ALUNO26 = `import { notFound } from "next/navigation";
import { buscarAluno } from "@/lib/alunos";
import { Ficha } from "@/components/Ficha";

// A página completa: aparece ao abrir a URL direto, recarregar ou compartilhar o link
export default async function PaginaAluno({ params }: PageProps<"/alunos/[id]">) {
  const { id } = await params;
  const aluno = buscarAluno(Number(id));
  if (!aluno) notFound();
  return (
    <main className="mx-auto max-w-md space-y-3 p-6">
      <h1 id="ficha-pagina" className="text-2xl font-bold">{aluno.nome}</h1>
      <Ficha aluno={aluno} />
    </main>
  );
}
`;
const MODAL_ALUNO26 = `import { notFound } from "next/navigation";
import { buscarAluno } from "@/lib/alunos";
import { Ficha } from "@/components/Ficha";
import { Modal } from "@/components/Modal";

// (.)alunos intercepta /alunos/[id] quando se chega por um Link: a lista continua atrás
export default async function ModalAluno({ params }: PageProps<"/alunos/[id]">) {
  const { id } = await params;
  const aluno = buscarAluno(Number(id));
  if (!aluno) notFound();
  return (
    <Modal titulo={aluno.nome}>
      <Ficha aluno={aluno} />
    </Modal>
  );
}
`;
const NULO26 = `// Nada por cima quando nenhuma rota do slot casa com a URL
export default function Padrao() {
  return null;
}
`;
const PAINEL_LAYOUT26 = (slots) => slots ? `// Cada slot (@notas, @avisos) é renderizado de forma independente e chega como prop
export default function LayoutPainel({ children, notas, avisos }: { children: React.ReactNode; notas: React.ReactNode; avisos: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      {children}
      <div className="grid gap-4 md:grid-cols-2">
        {notas}
        {avisos}
      </div>
    </main>
  );
}
` : `export default function LayoutPainel({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto max-w-3xl space-y-4 p-6">{children}</main>;
}
`;
const PAINEL_PAGE26 = `import Link from "next/link";

export default function Painel() {
  return (
    <header className="flex items-center justify-between">
      <h1 className="text-2xl font-bold">Painel</h1>
      <Link href="/painel/turmas" className="text-blue-700">Ver turmas</Link>
    </header>
  );
}
`;
const PAINEL_TURMAS26 = `import Link from "next/link";

export default function TurmasDoPainel() {
  return (
    <header className="flex items-center justify-between">
      <h1 id="painel-turmas" className="text-2xl font-bold">Painel · turmas</h1>
      <Link href="/painel" className="text-blue-700">Voltar</Link>
    </header>
  );
}
`;
const SLOT_NOTAS26 = `export default async function Notas() {
  await new Promise((r) => setTimeout(r, 300)); // cada slot busca os próprios dados
  return (
    <section id="notas" className="rounded-xl bg-white p-4 shadow-sm">
      <h2 className="font-semibold">Últimas notas lançadas</h2>
      <ul className="text-sm"><li>Algoritmos · P1 · 32 alunos</li><li>Banco de Dados · P1 · 28 alunos</li></ul>
    </section>
  );
}
`;
const SLOT_AVISOS26 = `export default function Avisos() {
  return (
    <section id="avisos" className="rounded-xl bg-white p-4 shadow-sm">
      <h2 className="font-semibold">Avisos</h2>
      <ul className="text-sm"><li>P1 adiada para 19/03</li><li>Rematrícula começa segunda</li></ul>
    </section>
  );
}
`;
const REEXPORTA26 = `// Ao recarregar uma subrota do painel (/painel/turmas), o slot mostra o mesmo conteúdo
export { default } from "./page";
`;
const DOCS26 = `import Link from "next/link";

// [...slug] casa com /docs/a, /docs/a/b, /docs/a/b/c…
export default async function Documento({ params }: PageProps<"/docs/[...slug]">) {
  const { slug } = await params;
  const partes = slug; // string[]
  return (
    <main className="mx-auto max-w-md space-y-2 p-6">
      <nav id="trilha" className="text-sm text-slate-500">
        <Link href="/" className="text-blue-700">Início</Link>
        {partes.map((p, i) => <span key={i}> › {decodeURIComponent(p)}</span>)}
      </nav>
      <h1 className="text-2xl font-bold capitalize">{decodeURIComponent(partes[partes.length - 1])}</h1>
    </main>
  );
}
`;
const OF26 = Object.assign({}, BASE7, {'lib/alunos.ts':ALUNOS26, 'components/Ficha.tsx':FICHA26, 'app/page.tsx':INICIO26, 'app/alunos/page.tsx':LISTA26, 'app/alunos/[id]/page.tsx':PAG_ALUNO26, 'app/painel/page.tsx':PAINEL_PAGE26, 'app/painel/turmas/page.tsx':PAINEL_TURMAS26});
const OF26_INI = Object.assign({}, OF26, {'components/Modal.tsx':MODAL26(false), 'app/painel/layout.tsx':PAINEL_LAYOUT26(false)});
const OF26_SOL = Object.assign({}, OF26, {'app/layout.tsx':LAYOUT26, 'app/@modal/default.tsx':NULO26, 'app/@modal/(.)alunos/[id]/page.tsx':MODAL_ALUNO26, 'components/Modal.tsx':MODAL26(true), 'app/painel/layout.tsx':PAINEL_LAYOUT26(true), 'app/painel/@notas/page.tsx':SLOT_NOTAS26, 'app/painel/@avisos/page.tsx':SLOT_AVISOS26, 'app/painel/@notas/default.tsx':REEXPORTA26, 'app/painel/@avisos/default.tsx':REEXPORTA26, 'app/docs/[...slug]/page.tsx':DOCS26});

/* Desafio: materiais em modal */
const MATERIAIS26 = `export type Material = { id: number; titulo: string; turma: string; paginas: number };

export const materiais: Material[] = [
  { id: 1, titulo: "Plano de ensino", turma: "Algoritmos", paginas: 4 },
  { id: 2, titulo: "Lista 1: vetores", turma: "Algoritmos", paginas: 3 },
  { id: 3, titulo: "Modelo relacional", turma: "Banco de Dados", paginas: 12 },
  { id: 4, titulo: "Guia do projeto", turma: "Desenvolvimento Web", paginas: 8 },
];

export const buscarMaterial = (id: number) => materiais.find((m) => m.id === id);
`;
const GALERIA26 = `import Link from "next/link";
import { materiais } from "@/lib/materiais";

export default function Materiais() {
  return (
    <main className="mx-auto max-w-2xl space-y-3 p-6">
      <h1 className="text-2xl font-bold">Materiais</h1>
      <div className="grid grid-cols-2 gap-3">
        {materiais.map((m) => (
          <Link key={m.id} href={"/materiais/" + m.id} className="cartao rounded-xl bg-white p-4 shadow-sm">
            <b>{m.titulo}</b><br /><small className="text-slate-500">{m.turma}</small>
          </Link>
        ))}
      </div>
    </main>
  );
}
`;
const PAG_MAT26 = `import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buscarMaterial } from "@/lib/materiais";

export async function generateMetadata({ params }: PageProps<"/materiais/[id]">): Promise<Metadata> {
  const { id } = await params;
  const m = buscarMaterial(Number(id));
  return { title: m ? m.titulo + " · Materiais" : "Material não encontrado" };
}

export default async function PaginaMaterial({ params }: PageProps<"/materiais/[id]">) {
  const { id } = await params;
  const m = buscarMaterial(Number(id));
  if (!m) notFound();
  return (
    <main className="mx-auto max-w-md space-y-2 p-6">
      <h1 id="material-pagina" className="text-2xl font-bold">{m.titulo}</h1>
      <p>{m.turma} · {m.paginas} páginas</p>
    </main>
  );
}
`;
const MODAL_MAT26 = `import { notFound } from "next/navigation";
import { buscarMaterial } from "@/lib/materiais";
import { Modal } from "@/components/Modal";

export default async function ModalMaterial({ params }: PageProps<"/materiais/[id]">) {
  const { id } = await params;
  const m = buscarMaterial(Number(id));
  if (!m) notFound();
  return (
    <Modal titulo={m.titulo}>
      <p>{m.turma} · {m.paginas} páginas</p>
    </Modal>
  );
}
`;
const NF26 = `export default function NaoEncontrada() {
  return <main className="p-8"><h1 className="text-xl font-bold">Página não encontrada</h1></main>;
}
`;
const D26 = Object.assign({}, OF26_SOL, {'lib/materiais.ts':MATERIAIS26, 'app/materiais/page.tsx':GALERIA26, 'app/not-found.tsx':NF26});

/* Labs */
const LAB26_SLOTS = {'app/layout.tsx':LAYOUT7, 'app/globals.css':CSS7, 'app/page.tsx':`import { redirect } from "next/navigation";

export default function Inicio() {
  redirect("/painel");
}
`, 'app/painel/layout.tsx':PAINEL_LAYOUT26(true), 'app/painel/page.tsx':PAINEL_PAGE26, 'app/painel/turmas/page.tsx':PAINEL_TURMAS26, 'app/painel/@notas/page.tsx':SLOT_NOTAS26, 'app/painel/@avisos/page.tsx':SLOT_AVISOS26, 'app/painel/@notas/default.tsx':REEXPORTA26, 'app/painel/@avisos/default.tsx':`// Sem este arquivo, recarregar /painel/turmas daria 404 no Next
export default function Padrao() {
  return <section id="avisos" className="rounded-xl bg-white p-4 text-sm text-slate-500 shadow-sm">(avisos ocultos nesta tela)</section>;
}
`};
const LAB26_MODAL = Object.assign({}, BASE7, {'lib/turmas.ts':TURMAS7, 'app/layout.tsx':LAYOUT26, 'app/@modal/default.tsx':NULO26, 'components/Modal.tsx':MODAL26(true),
'app/page.tsx':`import Link from "next/link";
import { turmas } from "@/lib/turmas";

export default function Turmas() {
  return (
    <main className="mx-auto max-w-2xl space-y-3 p-6">
      <h1 className="text-2xl font-bold">Turmas</h1>
      <div className="grid grid-cols-2 gap-3">
        {turmas.map((t) => (
          <Link key={t.id} href={"/turmas/" + t.id} className="rounded-xl bg-white p-4 shadow-sm">
            <b>{t.disciplina}</b><br /><small className="text-slate-500">{t.professor}</small>
          </Link>
        ))}
      </div>
    </main>
  );
}
`,
'app/turmas/[id]/page.tsx':`import { notFound } from "next/navigation";
import { buscarTurma } from "@/lib/turmas";

// Página completa: digite /turmas/2 na barra de endereço do preview
export default async function Turma({ params }: PageProps<"/turmas/[id]">) {
  const { id } = await params;
  const t = buscarTurma(Number(id));
  if (!t) notFound();
  return <main className="mx-auto max-w-md p-6"><h1 className="text-2xl font-bold">{t.disciplina} (página completa)</h1><p>{t.professor} · {t.creditos} créditos</p></main>;
}
`,
'app/@modal/(.)turmas/[id]/page.tsx':`import { notFound } from "next/navigation";
import { buscarTurma } from "@/lib/turmas";
import { Modal } from "@/components/Modal";

// Intercepta /turmas/[id] vindo de um Link
export default async function ModalTurma({ params }: PageProps<"/turmas/[id]">) {
  const { id } = await params;
  const t = buscarTurma(Number(id));
  if (!t) notFound();
  return <Modal titulo={t.disciplina}><p>{t.professor} · {t.creditos} créditos</p></Modal>;
}
`});
const LAB26_DOCS = Object.assign({}, BASE7, {'app/page.tsx':INICIO26.replace('<Link href="/alunos">Alunos</Link>\n        <Link href="/painel">Painel</Link>\n        ', '').replace('Regulamento: frequência</Link>', 'Regulamento: frequência</Link>\n        <Link href="/docs/calendario/2026/feriados">Calendário 2026: feriados</Link>'), 'app/docs/[...slug]/page.tsx':DOCS26});

MODS.push({
id:'rotas-avancadas', n:26, u:7, curto:'Rotas avançadas',
titulo:'Rotas avançadas',
sub:'Rotas paralelas, rotas interceptadas, modais com URL, default.tsx e catch-all',
slides:[
{t:'Como abrir detalhes sem sair da lista?', h:`
<div class="problema"><b>O problema</b>Na lista de alunos, abrir a ficha leva a outra página e o professor perde a rolagem e o filtro. Um modal comum resolve, mas aí a ficha não tem link: não dá para mandar "olha a ficha do Bruno" para a coordenação. E o painel tem áreas que carregam em tempos diferentes: uma lenta segura a tela inteira.</div>
<p class="lead">O App Router tem duas ferramentas para isso: <b>rotas paralelas</b> (várias páginas na mesma tela, cada uma independente) e <b>rotas interceptadas</b> (mostrar uma rota "por cima" da atual, como modal, sem perder a URL).</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>montar layouts com slots (<code>@notas</code>, <code>@avisos</code>) e <code>default.tsx</code>;</li>
<li>interceptar uma rota com <code>(.)</code> para abrir um modal com URL própria;</li>
<li>entender navegação suave × carregamento direto;</li>
<li>fechar o modal com <code>router.back()</code> e deixá-lo acessível;</li>
<li>usar rotas catch-all (<code>[...slug]</code>).</li></ul></div>`},
{t:'Pastas especiais do App Router', h:`
<table class="cmp"><tr><th>Pasta</th><th>Entra na URL?</th><th>Para quê</th><th>Aula</th></tr>
<tr><td><code>turmas/</code></td><td>sim</td><td>Segmento comum</td><td>05</td></tr>
<tr><td><code>[id]/</code></td><td>sim (valor)</td><td>Rota dinâmica</td><td>05</td></tr>
<tr><td><code>(private)/</code></td><td>não</td><td>Agrupar com layout próprio</td><td>05</td></tr>
<tr><td><code>[...slug]/</code> e <code>[[...slug]]/</code></td><td>sim (vários)</td><td>Catch-all; com colchete duplo, também casa sem nenhum segmento</td><td>26</td></tr>
<tr><td><code>@notas/</code></td><td>não</td><td><b>Slot</b> de rota paralela: vira prop do layout</td><td>26</td></tr>
<tr><td><code>(.)alunos/</code></td><td>—</td><td><b>Intercepta</b> a rota <code>alunos</code> do mesmo nível</td><td>26</td></tr></table>`},
{t:'Rotas paralelas: slots', h:`
<pre class="t">app/painel/
├── layout.tsx          ← recebe children, notas e avisos
├── page.tsx            ← children
├── @notas/page.tsx     ← prop "notas"
└── @avisos/page.tsx    ← prop "avisos"</pre>
<pre class="t">export default function LayoutPainel({ children, notas, avisos }: {
  children: React.ReactNode; notas: React.ReactNode; avisos: React.ReactNode;
}) {
  return &lt;main&gt;{children}&lt;div className="grid md:grid-cols-2"&gt;{notas}{avisos}&lt;/div&gt;&lt;/main&gt;;
}</pre>
<div class="cards">
<div class="card"><b>Independentes</b>Cada slot pode ter <code>loading.tsx</code> e <code>error.tsx</code> próprios: o de notas carregando não segura os avisos.</div>
<div class="card"><b>default.tsx</b>Ao abrir direto uma subrota (<code>/painel/turmas</code>) que o slot não tem, o Next usa o <code>default.tsx</code> do slot. Sem ele, dá 404.</div>
<div class="card"><b>Por perfil</b>O layout pode escolher: <code>{papel === "professor" ? notas : avisos}</code>.</div>
</div>`},
{t:'Experimente: painel com slots', rota:'/painel', h:`
<p>Os dois quadros são páginas de slots diferentes. Clique em "Ver turmas": o <code>children</code> muda; os slots não têm <code>/turmas</code> e usam o <code>default.tsx</code> (o de avisos mostra outro texto, para você ver). Apague o <code>@avisos/default.tsx</code> e veja o aviso no Console.</p>`,
arq:ARQS7(LAB26_SLOTS)},
{t:'Rotas interceptadas', h:`
<p>Uma pasta com <code>(.)</code> no começo intercepta a rota com aquele nome quando o usuário chega <b>navegando</b> (Link, <code>router.push</code>). Abrindo a URL direto, recarregando ou compartilhando, vale a página normal.</p>
<table class="cmp"><tr><th>Prefixo</th><th>Intercepta</th></tr>
<tr><td><code>(.)alunos</code></td><td>a rota <code>alunos</code> do <b>mesmo nível</b></td></tr>
<tr><td><code>(..)alunos</code></td><td>um nível acima</td></tr>
<tr><td><code>(..)(..)alunos</code></td><td>dois níveis acima</td></tr>
<tr><td><code>(...)alunos</code></td><td>a partir da raiz <code>app</code></td></tr></table>
<pre class="t">app/
├── layout.tsx                        ← recebe children e modal
├── @modal/default.tsx                ← null: nada por cima
├── @modal/(.)alunos/[id]/page.tsx    ← a ficha num modal
├── alunos/page.tsx                   ← a lista (continua atrás do modal)
└── alunos/[id]/page.tsx              ← a ficha em página inteira</pre>
<div class="free">Os níveis contam segmentos de rota, não pastas: o <code>@modal</code> não conta.</div>`},
{t:'Experimente: modal com URL', rota:'/', h:`
<p>Clique numa turma: abre o modal e a barra de endereço vira <code>/turmas/2</code>, com a grade atrás. Agora digite <code>/turmas/2</code> na barra do preview (carregamento direto): aparece a página completa. Feche com o botão ou Esc.</p>`,
arq:ARQS7(LAB26_MODAL)},
{t:'Fechar e acessibilidade do modal', h:`
<pre class="t">"use client";
const router = useRouter();

useEffect(() =&gt; {
  const tecla = (e: KeyboardEvent) =&gt; { if (e.key === "Escape") router.back(); };
  window.addEventListener("keydown", tecla);
  return () =&gt; window.removeEventListener("keydown", tecla);
}, [router]);

&lt;div role="dialog" aria-modal="true" aria-labelledby="titulo-modal"&gt;
  &lt;h2 id="titulo-modal"&gt;{titulo}&lt;/h2&gt; …
  &lt;button onClick={() =&gt; router.back()}&gt;Fechar&lt;/button&gt;
&lt;/div&gt;</pre>
<div class="cards">
<div class="card"><b>Fechar = voltar</b>A URL do modal entrou no histórico: <code>router.back()</code> volta para a lista e o slot volta ao <code>default.tsx</code>.</div>
<div class="card"><b>Para leitores de tela</b><code>role="dialog"</code>, <code>aria-modal</code> e o título ligado por <code>aria-labelledby</code>. Na aula 28, o Dialog do shadcn/Radix também prende o foco dentro do modal.</div>
</div>`},
{t:'Catch-all: [...slug]', rota:'/docs/regulamento/frequencia', h:`
<p>Uma pasta <code>[...slug]</code> casa com qualquer quantidade de segmentos e entrega um array:</p>
<pre class="t">// app/docs/[...slug]/page.tsx
/docs/regulamento             → slug = ["regulamento"]
/docs/regulamento/frequencia  → slug = ["regulamento", "frequencia"]
/docs                         → 404 (com [[...slug]], slug = undefined)</pre>
<p>Bom para documentação, categorias aninhadas e páginas vindas de um CMS. Clique nos links do início.</p>`,
arq:ARQS7(LAB26_DOCS)},
{t:'Juntando', h:`
<div class="cards">
<div class="card"><b>Modal com URL</b>Slot <code>@modal</code> no layout + <code>default.tsx</code> nulo + pasta <code>(.)rota</code> + página normal da rota.</div>
<div class="card"><b>Painel em quadros</b>Um slot por quadro, cada um com <code>loading.tsx</code>, <code>error.tsx</code> e <code>default.tsx</code>.</div>
<div class="card"><b>template.tsx</b>Parecido com layout, mas remonta a cada navegação: útil para animações de entrada ou para zerar estado.</div>
</div>`}
],
resumo:['Slots <code>@nome</code> viram props do layout e renderizam de forma independente (loading e erro próprios).','<code>default.tsx</code> diz o que um slot mostra quando a URL não tem página para ele; sem ele, carregar direto dá 404.','<code>(.)rota</code> intercepta a rota quando se chega navegando; carregando direto, vale a página normal.','Modal com URL: slot <code>@modal</code> + interceptação + <code>router.back()</code> para fechar.','<code>[...slug]</code> casa vários segmentos; <code>[[...slug]]</code> também casa sem nenhum.'],
oficinaIntro:`<p>O Portal tem a lista de alunos, a ficha em página inteira e um painel. Transforme a ficha num modal com URL própria, divida o painel em quadros independentes e crie a página de documentos com catch-all.</p>`,
oficina:{rota:'/alunos', abrir:'app/layout.tsx', arquivos:OF26_INI, sol:OF26_SOL},
pratica:[
{t:'Crie o slot @modal', d:'O layout raiz passa a receber a prop <code>modal</code> e a renderizar <code>{modal}</code> depois de <code>{children}</code>. Crie <code>app/@modal/default.tsx</code> devolvendo <code>null</code>.', obs:'Sem o <code>default.tsx</code>, nenhuma página teria o que mostrar no slot.',
check: async t => { const l = t.fonte('app/layout.tsx'); if (!/\bmodal\b/.test(l) || !/\{modal\}/.test(l)) return t.ok(false, 'O layout precisa receber modal e renderizar {modal}.'); if (!t.acharArquivo(/^app\/@modal\/default\.tsx$/)) return t.ok(false, 'Crie app/@modal/default.tsx.'); await t.ir('/alunos'); await t.esperar(() => t.$$('li.aluno').length > 0, 3000); return t.ok(t.$$('li.aluno').length === 6 && !t.temErroDeExecucao(), 'A lista de alunos deve continuar aparecendo.'); }},
{t:'Intercepte a ficha', d:'Crie <code>app/@modal/(.)alunos/[id]/page.tsx</code>: busca o aluno e devolve <code>&lt;Modal titulo={aluno.nome}&gt;&lt;Ficha aluno={aluno} /&gt;&lt;/Modal&gt;</code>. Clicando na lista, a ficha abre por cima; abrindo <code>/alunos/2</code> direto, aparece a página inteira.', obs:'Os componentes <code>Modal</code> e <code>Ficha</code> já existem.',
check: async t => { await t.ir('/alunos'); await t.esperar(() => t.$$('li.aluno a').length > 1, 3000); t.$$('li.aluno a')[1].click(); const abriu = await t.esperar(() => t.$('[role=dialog]'), 3000); if (!abriu) return t.ok(false, 'Clicar em Bruno Costa não abriu um [role=dialog].'); const ok = /Bruno Costa/.test(t.$('[role=dialog]').textContent) && t.$$('li.aluno').length === 6 && !t.$('#ficha-pagina'); await t.ir('/alunos/2'); await t.espera(300); const direto = !!t.$('#ficha-pagina') && !t.$('[role=dialog]'); return t.ok(ok && direto, ok ? 'Abrindo /alunos/2 direto, deve aparecer a página inteira, sem modal.' : 'O modal deve mostrar Bruno Costa com a lista atrás.'); }},
{t:'Feche com o botão e com Esc', d:'No <code>Modal</code> (cliente), um botão <b>Fechar</b> e a tecla <b>Esc</b> chamam <code>router.back()</code>. Registre a tecla num <code>useEffect</code> com <code>window.addEventListener("keydown", ...)</code> e remova na limpeza.', obs:'Fechar volta para <code>/alunos</code> e o slot mostra o <code>default.tsx</code> de novo.',
check: async t => { await t.ir('/'); await t.ir('/alunos'); await t.esperar(() => t.$$('li.aluno a').length > 2, 3000); t.$$('li.aluno a')[2].click(); await t.esperar(() => t.$('[role=dialog]'), 3000); const b = t.$$('[role=dialog] button').find(x => /Fechar/.test(x.textContent)); if (!b) return t.ok(false, 'Falta o botão Fechar no modal.'); b.click(); const fechou = await t.esperar(() => !t.$('[role=dialog]'), 2000); if (!fechou || t.rota() !== '/alunos') return t.ok(false, 'O botão Fechar deve voltar para /alunos (está em ' + t.rota() + ').'); t.$$('li.aluno a')[3].click(); await t.esperar(() => t.$('[role=dialog]'), 3000); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); const esc = await t.esperar(() => !t.$('[role=dialog]'), 2000); return t.ok(esc, 'A tecla Esc deve fechar o modal.'); }},
{t:'Painel com dois slots', d:'Crie <code>app/painel/@notas/page.tsx</code> (um <code>&lt;section id="notas"&gt;</code>) e <code>app/painel/@avisos/page.tsx</code> (<code>&lt;section id="avisos"&gt;</code>). O <code>app/painel/layout.tsx</code> recebe <code>notas</code> e <code>avisos</code> e os mostra lado a lado, abaixo de <code>children</code>.', obs:'Cada slot é uma página: pode ser async e buscar os próprios dados.',
check: async t => { await t.ir('/painel'); await t.esperar(() => t.$('#notas') && t.$('#avisos'), 4000); return t.ok(!!t.$('#notas') && !!t.$('#avisos') && /Painel/.test(t.texto()), 'Em /painel, esperava o título, #notas e #avisos.'); }},
{t:'default.tsx nos slots do painel', d:'Abra <code>/painel/turmas</code> direto: os slots não têm essa rota. Crie <code>default.tsx</code> em <code>@notas</code> e <code>@avisos</code> (pode ser <code>export { default } from "./page";</code>) para os quadros continuarem aparecendo.', obs:'No Next de verdade, sem o <code>default.tsx</code> essa URL daria 404 ao recarregar.',
check: async t => { if (!t.acharArquivo(/^app\/painel\/@notas\/default\.tsx$/) || !t.acharArquivo(/^app\/painel\/@avisos\/default\.tsx$/)) return t.ok(false, 'Crie default.tsx em @notas e em @avisos.'); await t.ir('/painel/turmas'); await t.esperar(() => t.$('#painel-turmas'), 3000); await t.esperar(() => t.$('#notas') && t.$('#avisos'), 3000); return t.ok(!!t.$('#notas') && !!t.$('#avisos'), 'Em /painel/turmas, os quadros #notas e #avisos devem continuar.'); }},
{t:'Documentos com catch-all', d:'Crie <code>app/docs/[...slug]/page.tsx</code>: <code>slug</code> é um array. Mostre a trilha num <code>&lt;nav id="trilha"&gt;</code> ("Início › regulamento › frequencia") e o último segmento como título.', obs:'Teste o link "Regulamento: frequência" do início.',
check: async t => { await t.ir('/docs/regulamento/frequencia'); await t.esperar(() => t.$('#trilha'), 3000); const tr = (t.$('#trilha') || {}).textContent || ''; await t.ir('/docs/calendario/2026/feriados'); await t.esperar(() => /feriados/.test(t.texto()), 2000); const tr2 = (t.$('#trilha') || {}).textContent || ''; return t.ok(/regulamento\s*›\s*frequencia/.test(tr) && /calendario\s*›\s*2026\s*›\s*feriados/.test(tr2), 'Trilhas: "' + tr + '" e "' + tr2 + '".'); }}
],
quiz:[
{q:'Uma pasta <code>app/painel/@avisos</code> faz o quê?', ops:['Cria a URL /painel/@avisos','Cria um slot: o layout de /painel recebe a prop avisos','Esconde a pasta','Cria uma API'], ok:1, exp:'Slots não entram na URL; viram props do layout.'},
{q:'Para que serve o <code>default.tsx</code> de um slot?', ops:['Define a cor padrão','Diz o que o slot mostra quando a URL atual não tem página para ele','É obrigatório em toda pasta','Substitui o layout'], ok:1, exp:'Sem ele, carregar direto uma subrota que o slot não tem dá 404.'},
{q:'A pasta <code>app/@modal/(.)alunos/[id]</code> intercepta:', ops:['Qualquer URL','/alunos/[id], quando se chega navegando (Link ou router.push)','Só /alunos','Só ao recarregar a página'], ok:1, exp:'(.) é o mesmo nível; o slot @modal não conta como nível.'},
{q:'O professor recarrega a página com o modal da ficha aberto. O que aparece?', ops:['O modal, com a lista atrás','A página inteira da ficha (app/alunos/[id]/page.tsx)','Erro 404','A lista sem modal'], ok:1, exp:'Carregamento direto não é interceptado.'},
{q:'Como fechar um modal de rota interceptada?', ops:['Apagar o componente do DOM','router.back(), porque a URL do modal entrou no histórico','window.close()','Recarregar a página'], ok:1, exp:'Voltar no histórico devolve a URL da lista e o slot volta ao default.'},
{q:'Em <code>app/docs/[...slug]</code>, a URL <code>/docs/a/b</code> entrega:', ops:['slug = "a/b"','slug = ["a", "b"]','slug = "b"','404'], ok:1, exp:'Catch-all entrega um array com cada segmento.'}
],
prog:[
{t:'Quadros por perfil', enun:'No layout do painel, mostre o slot <code>notas</code> só para professor e <code>avisos</code> para todos. Use um perfil fixo para testar (troque a constante).', dica:'<code>const papel: "professor" | "aluno" = "aluno";</code> e <code>{papel === "professor" &amp;&amp; notas}</code>.',
coment:'Esconder o quadro não é segurança: os dados do slot de notas continuam protegidos no servidor e no banco (aulas 20 e 21).',
arq:ARQS7(Object.assign({}, LAB26_SLOTS, {'app/painel/layout.tsx':`// Troque para "professor" e veja o quadro de notas aparecer
const papel: "professor" | "aluno" = "aluno";

export default function LayoutPainel({ children, notas, avisos }: { children: React.ReactNode; notas: React.ReactNode; avisos: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      {children}
      <div className="grid gap-4 md:grid-cols-2">
        {papel === "professor" && notas}
        {avisos}
      </div>
    </main>
  );
}
`}))},
{t:'Loading próprio de um slot', enun:'O quadro de notas demora. Crie um <code>loading.tsx</code> dentro de <code>@notas</code> com um esqueleto (um retângulo cinza da altura do quadro), para o resto do painel aparecer antes.', dica:'<code>app/painel/@notas/loading.tsx</code> com <code>&lt;div className="h-32 animate-pulse rounded-xl bg-slate-200" /&gt;</code>.',
coment:'Com loading por slot, cada quadro aparece quando fica pronto. A altura reservada evita que a página pule (CLS).',
arq:ARQS7(Object.assign({}, LAB26_SLOTS, {'app/painel/@notas/loading.tsx':`export default function Carregando() {
  return <div className="h-32 animate-pulse rounded-xl bg-slate-200" />;
}
`, 'app/painel/@notas/page.tsx':SLOT_NOTAS26.replace('300)); // cada slot', '1500)); // demora de propósito; cada slot')}))}
],
desafio:{titulo:'Materiais em modal', rota:'/materiais', abrir:'app/materiais/page.tsx',
enun:`<p>A galeria <code>/materiais</code> já existe (e o slot <code>@modal</code> da oficina também). Faça cada material abrir num modal com URL própria:</p>
<p>a página completa <code>app/materiais/[id]/page.tsx</code> (título em <code>#material-pagina</code>, <code>notFound()</code> para id inexistente e <code>generateMetadata</code> com o título "<i>Material</i> · Materiais"); a interceptação em <code>app/@modal/(.)materiais/[id]/page.tsx</code> usando o <code>Modal</code> (acessível e fechando com <code>router.back()</code>).</p>`,
arquivos:D26,
sol:Object.assign({}, D26, {'app/materiais/[id]/page.tsx':PAG_MAT26, 'app/@modal/(.)materiais/[id]/page.tsx':MODAL_MAT26}),
req:[
{t:'Página completa do material', check: async t => { await t.ir('/materiais/3'); await t.esperar(() => t.$('#material-pagina'), 3000); const ok = /Modelo relacional/.test((t.$('#material-pagina') || {}).textContent || ''); await t.ir('/materiais/99'); await t.espera(300); return t.ok(ok && /não encontrada/i.test(t.texto()), ok ? '/materiais/99 deve mostrar a página não encontrada.' : '/materiais/3 deve mostrar "Modelo relacional" em #material-pagina.'); }},
{t:'Título com generateMetadata', check: async t => { await t.ir('/materiais/2'); await t.espera(500); return t.ok(t.titulo() === 'Lista 1: vetores · Materiais', 'O título é "' + t.titulo() + '".'); }},
{t:'Clique abre o modal com a galeria atrás', check: async t => { await t.ir('/materiais'); await t.esperar(() => t.$$('a.cartao').length === 4, 3000); t.$$('a.cartao')[3].click(); const ok = await t.esperar(() => t.$('[role=dialog]'), 3000); return t.ok(ok && /Guia do projeto/.test(t.$('[role=dialog]').textContent) && t.$$('a.cartao').length === 4 && t.rota() === '/materiais/4', 'Clicar no 4º cartão deve abrir o modal (URL /materiais/4) com a galeria atrás.'); }},
{t:'Fechar volta para a galeria', check: async t => { if (!t.$('[role=dialog]')) { await t.ir('/materiais'); await t.esperar(() => t.$$('a.cartao').length, 3000); t.$$('a.cartao')[0].click(); await t.esperar(() => t.$('[role=dialog]'), 3000); } const b = t.$$('[role=dialog] button').find(x => /Fechar/.test(x.textContent)); if (b) b.click(); const ok = await t.esperar(() => !t.$('[role=dialog]'), 2000); return t.ok(ok && t.rota() === '/materiais', 'Fechar deve voltar para /materiais.'); }},
{t:'Modal acessível', check: async t => { await t.ir('/materiais'); await t.esperar(() => t.$$('a.cartao').length, 3000); t.$$('a.cartao')[1].click(); await t.esperar(() => t.$('[role=dialog]'), 3000); const d = t.$('[role=dialog]'); const tit = d && d.getAttribute('aria-labelledby') && t.doc.getElementById(d.getAttribute('aria-labelledby')); return t.ok(d && d.getAttribute('aria-modal') === 'true' && tit && /Lista 1/.test(tit.textContent), 'O modal precisa de aria-modal="true" e aria-labelledby apontando para o título.'); }}
]},
projeto:{versao:'Complementar · Rotas avançadas',
intro:`<p>Leve ao Portal a ficha do aluno em modal (a partir da lista do professor) e o painel da coordenação em quadros independentes.</p>`,
lab:{rota:'/alunos', arquivos:ARQS7(OF26_SOL)},
passos:[
{t:'Slot do modal no layout raiz', arq:[{n:'src/app/layout.tsx (trecho)', c:`export default function RootLayout({ children, modal }: { children: React.ReactNode; modal: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        {children}
        {modal}
      </body>
    </html>
  );
}`},{n:'src/app/@modal/default.tsx', c:NULO26}]},
{t:'Componente Modal', arq:[{n:'src/components/Modal.tsx', c:MODAL26(true)}]},
{t:'Interceptar a ficha', d:'<p>A rota da ficha no Portal fica dentro de <code>(private)</code>. Grupos não contam como nível: <code>(.)alunos</code> continua sendo o mesmo nível de <code>alunos</code>.</p>', arq:[{n:'src/app/@modal/(.)alunos/[id]/page.tsx', c:MODAL_ALUNO26}]},
{t:'Painel em quadros', arq:[{n:'src/app/(private)/coordenacao/layout.tsx', c:PAINEL_LAYOUT26(true)},{n:'src/app/(private)/coordenacao/@notas/loading.tsx', c:`export default function Carregando() {
  return <div className="h-32 animate-pulse rounded-xl bg-slate-200" />;
}
`}], depois:'<p>Mova as consultas de cada quadro para o slot correspondente e crie os <code>default.tsx</code>. Recarregue cada subrota da coordenação para conferir que nenhuma dá 404.</p>'}
],
checklist:['Slot @modal no layout raiz com default.tsx','Ficha do aluno abre em modal pela lista e em página inteira pelo link direto','Modal fecha com botão e Esc (router.back) e tem role="dialog", aria-modal e aria-labelledby','Painel com slots independentes, loading por slot e default.tsx'],
commit:`git add .
git commit -m "Complementar: ficha em modal (rota interceptada) e painel com rotas paralelas"
git push`}
});
