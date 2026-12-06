/* Aula 03 — Componentização com React */
/* Imagens (SVG de exemplo, editáveis no playground) */
const SVG03_MARINA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <rect width="120" height="120" fill="#dbeafe"/>
  <circle cx="60" cy="50" r="24" fill="#f2c7a5"/>
  <path d="M34 48c0-18 12-28 26-28s26 10 26 28c-6-8-14-12-26-12s-20 4-26 12z" fill="#4b2e1e"/>
  <path d="M20 120c4-26 20-38 40-38s36 12 40 38z" fill="#1d4ed8"/>
  <circle cx="51" cy="52" r="2.5" fill="#1f2937"/><circle cx="69" cy="52" r="2.5" fill="#1f2937"/>
  <path d="M52 62q8 6 16 0" stroke="#1f2937" stroke-width="2.5" fill="none" stroke-linecap="round"/>
</svg>
`;
const SVG03_BANNER = (fundo, cor, desenho) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 240" width="600" height="240">
  <rect width="600" height="240" fill="${fundo}"/>
  <g fill="none" stroke="${cor}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".85">${desenho}</g>
</svg>
`;
const SVG03_ALGORITMOS = SVG03_BANNER('#ede9fe', '#6d28d9', '<circle cx="300" cy="60" r="22"/><circle cx="200" cy="140" r="22"/><circle cx="400" cy="140" r="22"/><circle cx="150" cy="210" r="16"/><circle cx="250" cy="210" r="16"/><path d="M286 78l-70 46M314 78l70 46M190 160l-30 34M210 160l30 34"/>');
const SVG03_BANCO = SVG03_BANNER('#dcfce7', '#15803d', '<ellipse cx="300" cy="60" rx="90" ry="24"/><path d="M210 60v120c0 13 40 24 90 24s90-11 90-24V60M210 100c0 13 40 24 90 24s90-11 90-24M210 140c0 13 40 24 90 24s90-11 90-24"/>');
const SVG03_WEB = SVG03_BANNER('#fef3c7', '#b45309', '<rect x="140" y="40" width="320" height="170" rx="14"/><path d="M140 80h320"/><circle cx="165" cy="60" r="5"/><circle cx="185" cy="60" r="5"/><path d="M250 120l-35 30 35 30M350 120l35 30-35 30M315 112l-30 76"/>');
const AVATAR03 = `import Image from "next/image";

function iniciais(nome: string) {
  const partes = nome.trim().split(/\\s+/);
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";
  return (partes[0][0] + ultima).toUpperCase();
}

// Com foto: next/image. Sem foto: um círculo com as iniciais. O tamanho vale para os dois.
export function Avatar({ nome, foto, tamanho = 48 }: { nome: string; foto?: string; tamanho?: number }) {
  if (foto) {
    return <Image src={foto} alt={nome} width={tamanho} height={tamanho} className="rounded-full object-cover" />;
  }
  return (
    <span
      aria-label={nome}
      className="inline-flex items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-800"
      style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.4 }}
    >
      {iniciais(nome)}
    </span>
  );
}
`;
const CARD_DISC03 = `import Image from "next/image";

export function CardDisciplina({ nome, professor, imagem }: { nome: string; professor: string; imagem: string }) {
  return (
    <article className="overflow-hidden rounded-xl bg-white shadow-sm">
      {/* fill: a imagem ocupa o pai, que precisa de position relative e de uma altura */}
      <div className="relative h-32">
        <Image src={imagem} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
      </div>
      <div className="p-4">
        <h2 className="font-semibold">{nome}</h2>
        <p className="text-sm text-slate-500">{professor}</p>
      </div>
    </article>
  );
}
`;
MODS.push({
id:'componentes', n:3, u:1, curto:'Componentes',
titulo:'Componentização com React',
sub:'Componentes funcionais, props, children, importação e exportação',
slides:[
{t:'Como evitar repetição?', h:`
<div class="problema"><b>O problema</b>O painel tem quatro cartões com as mesmas oito classes. O login e o cadastro de aluno têm botões idênticos. Quando o cliente pedir cantos menos arredondados, você vai editar trinta lugares e esquecer dois.</div>
<p class="lead">Um <b>componente</b> é uma função que devolve um pedaço de interface. Você escreve o cartão uma vez, dá um nome a ele e usa <code>&lt;Card&gt;</code> quantas vezes quiser. Mudou o componente, mudou em todo lugar.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>criar componentes funcionais e organizá-los em pastas;</li>
<li>passar dados com <b>props</b> e conteúdo com <b>children</b>;</li>
<li>diferenciar exportação nomeada e padrão, e importar com <code>@/</code>;</li>
<li>montar a biblioteca de botões, campos e cartões do Portal Acadêmico.</li></ul></div>`},
{t:'Anatomia de um componente', rota:'/', h:`
<div class="cards">
<div class="card"><b>É uma função</b>Recebe um objeto (as props) e devolve JSX.</div>
<div class="card"><b>Nome em PascalCase</b><code>Botao</code>, <code>CardAluno</code>. Com letra minúscula o React acha que é uma tag HTML.</div>
<div class="card"><b>Usado como tag</b><code>&lt;Botao /&gt;</code> ou <code>&lt;Botao&gt;...&lt;/Botao&gt;</code></div>
</div>`,
arq:[{n:'components/ui/Botao.tsx', c:`// 1. Uma função com nome em PascalCase
// 2. Exportada para outros arquivos usarem
export function Botao() {
  // 3. Devolve JSX
  return (
    <button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">
      Salvar
    </button>
  );
}
`},{n:'app/page.tsx', c:`import { Botao } from "@/components/ui/Botao";

export default function Home() {
  return (
    <main className="flex gap-3 p-8">
      <Botao />
      <Botao />
      <Botao />
    </main>
  );
}
`}]},
{t:'Props: os parâmetros do componente', rota:'/', h:`
<p class="lead">Três botões que dizem "Salvar" não ajudam. <b>Props</b> são os atributos que você passa na tag; o componente os recebe como um objeto.</p>
<div class="cards">
<div class="card"><b>Desestruturação</b><code>function Botao({ rotulo })</code> já tira o campo de dentro do objeto.</div>
<div class="card"><b>Valor padrão</b><code>{ cor = "azul" }</code> vale quando a prop não é passada.</div>
<div class="card"><b>Só leitura</b>O componente não altera as props que recebe. Os dados descem do pai para o filho.</div>
</div>
<div class="free">No TypeScript você diz o tipo de cada prop. Por enquanto, um tipo direto ao lado: <code>{ rotulo }: { rotulo: string }</code>. A aula 04 mostra como organizar isso com <code>interface</code>.</div>`,
arq:[{n:'components/ui/Etiqueta.tsx', c:`export function Etiqueta({ texto, cor = "slate" }: { texto: string; cor?: string }) {
  const estilos: Record<string, string> = {
    slate: "bg-slate-100 text-slate-700",
    verde: "bg-green-100 text-green-800",
    vermelho: "bg-red-100 text-red-800",
  };
  return <span className={"rounded-full px-2 py-0.5 text-sm " + estilos[cor]}>{texto}</span>;
}
`},{n:'app/page.tsx', c:`import { Etiqueta } from "@/components/ui/Etiqueta";

export default function Home() {
  return (
    <main className="flex gap-2 p-8">
      <Etiqueta texto="Rascunho" />
      <Etiqueta texto="Aprovado" cor="verde" />
      <Etiqueta texto="Reprovado" cor="vermelho" />
    </main>
  );
}
`}]},
{t:'children: o conteúdo entre as tags', rota:'/', h:`
<p class="lead">Tudo que você escreve entre <code>&lt;Card&gt;</code> e <code>&lt;/Card&gt;</code> chega ao componente numa prop especial chamada <b>children</b>. Assim o componente cuida da moldura e quem usa decide o recheio.</p>
<div class="analogia"><b>Analogia</b>O <code>Card</code> é uma moldura de quadro: tem borda, sombra e espaço para uma legenda (o título). Qual foto vai dentro é você que escolhe a cada uso.</div>`,
arq:[{n:'components/ui/Card.tsx', c:`export function Card({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="text-sm text-slate-500">{titulo}</h2>
      <div className="mt-2">{children}</div>
    </section>
  );
}
`},{n:'app/page.tsx', c:`import { Card } from "@/components/ui/Card";

export default function Home() {
  return (
    <main className="grid gap-4 bg-slate-100 p-6 md:grid-cols-2">
      <Card titulo="Alunos">
        <p className="text-3xl font-bold">342</p>
      </Card>
      <Card titulo="Próximas avaliações">
        <ul className="list-disc pl-5 text-sm">
          <li>Algoritmos · Prova 1 · 12/03</li>
          <li>Banco de Dados · Projeto · 19/03</li>
        </ul>
      </Card>
    </main>
  );
}
`}]},
{t:'Exportar e importar', h:`
<table class="cmp"><tr><th></th><th>Exportação nomeada</th><th>Exportação padrão</th></tr>
<tr><td>Escrita</td><td><code>export function Botao()</code></td><td><code>export default function Botao()</code></td></tr>
<tr><td>Importação</td><td><code>import { Botao } from "..."</code></td><td><code>import Botao from "..."</code> (qualquer nome)</td></tr>
<tr><td>Quantas por arquivo</td><td>Várias</td><td>Uma</td></tr>
<tr><td>Onde usar no projeto</td><td>Componentes em <code>components/</code></td><td><code>page.tsx</code> e <code>layout.tsx</code>: o Next.js exige</td></tr></table>
<h3>O atalho @/</h3>
<p>Em vez de <code>../../../components/ui/Botao</code>, o <code>tsconfig.json</code> define <code>@/</code> como a raiz do código (no projeto, a pasta <code>src/</code>). O caminho fica o mesmo de qualquer arquivo: <code>@/components/ui/Botao</code>.</p>
<div class="alerta"><b>Erro comum.</b> Exportar com <code>export function</code> e importar sem chaves (<code>import Botao from</code>). O TypeScript avisa: o módulo não tem exportação padrão.</div>`},
{t:'Pensando em árvore', h:`
<p class="lead">Uma tela é uma árvore de componentes. Desenhe a árvore antes de codificar: cada retângulo que se repete ou tem um nome claro vira um componente.</p>
<div class="arvore">PainelPage                    <span style="color:var(--muted)">app/painel/page.tsx</span>
├── Cabecalho                 <span style="color:var(--muted)">components/layout/Cabecalho.tsx</span>
│   └── Avatar
├── Card  ×4                  <span style="color:var(--muted)">components/ui/Card.tsx</span>
│   └── Indicador
└── Botao "Nova turma"        <span style="color:var(--muted)">components/ui/Botao.tsx</span></div>
<div class="cards">
<div class="card"><b>components/ui/</b>Peças genéricas, sem saber do negócio: Botao, Campo, Card, Badge.</div>
<div class="card"><b>components/&lt;área&gt;/</b>Peças do domínio: CardAluno, TabelaNotas, FormAvaliacao.</div>
<div class="card"><b>components/layout/</b>Estrutura da página: Cabecalho, MenuLateral, Rodape.</div>
</div>`},
{t:'Variantes com um mapa de classes', rota:'/', h:`
<p>Um mesmo botão em versões diferentes: em vez de vários componentes, uma prop <code>variante</code> escolhe as classes num objeto. As classes comuns ficam numa constante.</p>`,
arq:[{n:'components/ui/Botao.tsx', c:`const base = "inline-flex items-center gap-2 rounded-lg px-4 py-2 font-semibold";

const variantes: Record<string, string> = {
  primario: "bg-blue-600 text-white hover:bg-blue-700",
  secundario: "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50",
  perigo: "bg-red-600 text-white hover:bg-red-700",
};

export function Botao({ children, variante = "primario" }: { children: React.ReactNode; variante?: string }) {
  return <button className={base + " " + variantes[variante]}>{children}</button>;
}
`},{n:'app/page.tsx', c:`import { Botao } from "@/components/ui/Botao";
import { Plus, Trash2 } from "lucide-react";

export default function Home() {
  return (
    <main className="flex flex-wrap gap-3 p-8">
      <Botao><Plus className="size-4" /> Novo</Botao>
      <Botao variante="secundario">Cancelar</Botao>
      <Botao variante="perigo"><Trash2 className="size-4" /> Excluir</Botao>
    </main>
  );
}
`}]},
{t:'Listas de componentes', rota:'/', h:`
<p class="lead">Dados num array, componentes com <code>map</code>. Cada item precisa de uma <b>key</b> única e estável: o React a usa para saber qual elemento é qual quando a lista muda.</p>
<div class="alerta"><b>Evite usar o índice como key</b> quando a lista pode ser reordenada ou filtrada. Use o <code>id</code> do registro.</div>`,
arq:[{n:'app/page.tsx', c:`import { Card } from "@/components/ui/Card";

const indicadores = [
  { id: 1, titulo: "Alunos", valor: "342" },
  { id: 2, titulo: "Turmas", valor: "18" },
  { id: 3, titulo: "Frequência média", valor: "87%" },
];

export default function Home() {
  return (
    <main className="grid gap-4 bg-slate-100 p-6 md:grid-cols-3">
      {indicadores.map((i) => (
        <Card key={i.id} titulo={i.titulo}>
          <p className="text-3xl font-bold">{i.valor}</p>
        </Card>
      ))}
    </main>
  );
}
`},{n:'components/ui/Card.tsx', c:`export function Card({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="text-sm text-slate-500">{titulo}</h2>
      <div className="mt-2">{children}</div>
    </section>
  );
}
`}]},
{t:'Imagens com next/image', h:`
<p class="lead">Uma imagem também é um componente com props. No Next, use <code>&lt;Image&gt;</code> de <code>next/image</code> no lugar de <code>&lt;img&gt;</code>: ele entrega o tamanho certo para cada tela, converte para formatos leves (WebP/AVIF), só carrega quando a imagem vai aparecer e reserva o espaço dela, sem a página "pular".</p>
<pre class="t">import Image from "next/image";

&lt;Image src="/fotos/marina.svg" alt="Marina Duarte, coordenadora" width={56} height={56} /&gt;</pre>
<table class="cmp"><tr><th>Prop</th><th>Para quê</th></tr>
<tr><td><code>src</code></td><td>Arquivos da pasta <code>public/</code> são servidos a partir da raiz: <code>public/fotos/marina.svg</code> vira <code>"/fotos/marina.svg"</code></td></tr>
<tr><td><code>alt</code> (obrigatória)</td><td>O que a imagem mostra, para leitores de tela e quando ela não carrega. Imagem só decorativa: <code>alt=""</code></td></tr>
<tr><td><code>width</code> e <code>height</code> (obrigatórias)</td><td>A <b>proporção</b> da imagem, em pixels. O espaço fica reservado antes de ela chegar</td></tr>
<tr><td><code>fill</code> + <code>sizes</code></td><td>No lugar de width/height: a imagem preenche o pai (que precisa de <code>relative</code> e altura). <code>sizes</code> diz quanto da tela ela ocupa</td></tr>
<tr><td><code>preload</code></td><td>Para a imagem principal da página (a primeira que aparece): carrega já, sem esperar</td></tr></table>
<div class="cards">
<div class="card"><b>Importação estática</b><code>import foto from "@/public/fotos/marina.png"</code> e <code>&lt;Image src={foto} alt="…" /&gt;</code>: o Next lê a largura e a altura do arquivo sozinho.</div>
<div class="card"><b>Imagens de outro site</b>Endereços externos precisam ser liberados em <code>images.remotePatterns</code> no <code>next.config.ts</code>. Você faz isso na aula 22, com as fotos do Supabase.</div>
</div>`},
{t:'Experimente: imagens', rota:'/', h:`
<p>O avatar usa <code>width</code>/<code>height</code>; os cartões usam <code>fill</code> com <code>sizes</code>. Teste:</p>
<ul>
<li>apague o <code>alt</code> do avatar e leia o erro;</li>
<li>apague o <code>height</code>: o Next exige as duas medidas;</li>
<li>no <code>CardDisciplina</code>, troque <code>h-32</code> por <code>h-48</code> e <code>object-cover</code> por <code>object-contain</code>;</li>
<li>abra <code>public/disciplinas/web.svg</code> e mude as cores: é um arquivo de imagem em texto.</li></ul>`,
arq:[{n:'app/page.tsx', c:`import Image from "next/image";
import { CardDisciplina } from "@/components/CardDisciplina";

export default function Pagina() {
  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <div className="flex items-center gap-3">
        <Image src="/fotos/marina.svg" alt="Marina Duarte, coordenadora" width={56} height={56} className="rounded-full" />
        <div>
          <p className="font-semibold">Marina Duarte</p>
          <p className="text-sm text-slate-500">Coordenação</p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <CardDisciplina nome="Algoritmos" professor="Prof. Jonas Lima" imagem="/disciplinas/algoritmos.svg" />
        <CardDisciplina nome="Banco de Dados" professor="Prof.ª Carla Melo" imagem="/disciplinas/banco.svg" />
        <CardDisciplina nome="Desenvolvimento Web" professor="Prof. Rui Alves" imagem="/disciplinas/web.svg" />
      </div>
    </main>
  );
}
`},{n:'components/CardDisciplina.tsx', c:CARD_DISC03},{n:'public/fotos/marina.svg', c:SVG03_MARINA},{n:'public/disciplinas/algoritmos.svg', c:SVG03_ALGORITMOS},{n:'public/disciplinas/banco.svg', c:SVG03_BANCO},{n:'public/disciplinas/web.svg', c:SVG03_WEB},{n:'app/layout.tsx', c:`import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-100 text-slate-900">{children}</body>
    </html>
  );
}
`},{n:'app/globals.css', c:`@import "tailwindcss";
`}]},
{t:'Boas práticas', h:`
<div class="cards">
<div class="card"><b>Um componente por arquivo</b>O nome do arquivo é o nome do componente: <code>Botao.tsx</code> exporta <code>Botao</code>.</div>
<div class="card"><b>Pequeno e com uma função</b>Se precisa de "e" para descrever ("mostra o aluno <i>e</i> calcula a média"), divida.</div>
<div class="card"><b>Componentes de ui não buscam dados</b>Recebem tudo por props. Isso os deixa reutilizáveis e fáceis de testar (aula 23).</div>
<div class="card"><b>Acessibilidade de graça</b>Coloque o <code>label</code> com <code>htmlFor</code> dentro do componente Campo e nunca mais esqueça.</div>
</div>
<div class="free">Todos os componentes desta aula são <b>Server Components</b>: só desenham. Quando um deles precisar reagir a clique ou digitação, ganha <code>"use client"</code> no topo, na aula 06.</div>`}
],
resumo:['Componente é uma função em PascalCase que devolve JSX.','<code>next/image</code>: <code>src</code> (de <code>public/</code>, começando em /), <code>alt</code>, e <code>width</code>/<code>height</code> ou <code>fill</code> com <code>sizes</code>.','Props passam dados do pai para o filho e são só leitura.','<code>children</code> é o conteúdo entre as tags; ótimo para molduras como Card.','Exportação nomeada para componentes, padrão para <code>page.tsx</code> e <code>layout.tsx</code>; importe com <code>@/</code>.','Listas com <code>map</code> e uma <code>key</code> única por item.'],
oficinaIntro:`<p>O painel abaixo funciona, mas está cheio de repetição. Você vai extrair os componentes um por um sem mudar o que aparece na tela.</p>`,
oficina:{rota:'/', abrir:'app/page.tsx', arquivos:{
'public/fotos/marina.svg':SVG03_MARINA,
'app/layout.tsx':`import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-100 text-slate-900">{children}</body>
    </html>
  );
}
`,
'app/globals.css':`@import "tailwindcss";

/* No Tailwind 4 a borda padrão usa a cor do texto. Aqui ela fica cinza-clara. */
@layer base {
  *, ::after, ::before, ::backdrop {
    border-color: var(--color-slate-200, currentColor);
  }
}
`,
'app/page.tsx':`export default function Painel() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <div className="flex flex-wrap gap-3">
        <button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">Nova turma</button>
        <button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">Lançar notas</button>
        <button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">Relatório</button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-sm text-slate-500">Alunos</h2>
          <p className="mt-2 text-3xl font-bold">342</p>
        </section>
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-sm text-slate-500">Alunos em risco</h2>
          <p className="mt-2 text-3xl font-bold">12</p>
        </section>
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-sm text-slate-500">Frequência média</h2>
          <p className="mt-2 text-3xl font-bold">87%</p>
        </section>
      </div>

      <section className="rounded-xl bg-white p-5 shadow-sm">
        <h2 className="text-sm text-slate-500">Busca rápida</h2>
        <div className="mt-2 space-y-1">
          <label className="text-sm font-medium">Aluno</label>
          <input className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        </div>
      </section>
    </main>
  );
}
`},
sol:{
'public/fotos/marina.svg':SVG03_MARINA,
'components/ui/Avatar.tsx':AVATAR03,
'app/layout.tsx':`import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-100 text-slate-900">{children}</body>
    </html>
  );
}
`,
'app/globals.css':`@import "tailwindcss";

/* No Tailwind 4 a borda padrão usa a cor do texto. Aqui ela fica cinza-clara. */
@layer base {
  *, ::after, ::before, ::backdrop {
    border-color: var(--color-slate-200, currentColor);
  }
}
`,
'components/ui/Botao.tsx':`const variantes: Record<string, string> = {
  primario: "bg-blue-600 text-white hover:bg-blue-700",
  secundario: "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50",
};

export function Botao({ children, variante = "primario" }: { children: React.ReactNode; variante?: string }) {
  return (
    <button className={"rounded-lg px-4 py-2 font-semibold " + variantes[variante]}>
      {children}
    </button>
  );
}
`,
'components/ui/Card.tsx':`export function Card({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="text-sm text-slate-500">{titulo}</h2>
      <div className="mt-2">{children}</div>
    </section>
  );
}
`,
'components/ui/Campo.tsx':`export function Campo({ id, rotulo }: { id: string; rotulo: string }) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-sm font-medium">{rotulo}</label>
      <input id={id} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
    </div>
  );
}
`,
'app/page.tsx':`import { Botao } from "@/components/ui/Botao";
import { Card } from "@/components/ui/Card";
import { Campo } from "@/components/ui/Campo";
import { Avatar } from "@/components/ui/Avatar";

const indicadores = [
  { id: 1, titulo: "Alunos", valor: "342" },
  { id: 2, titulo: "Alunos em risco", valor: "12" },
  { id: 3, titulo: "Frequência média", valor: "87%" },
];

export default function Painel() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <div className="flex flex-wrap gap-3">
        <Botao>Nova turma</Botao>
        <Botao>Lançar notas</Botao>
        <Botao variante="secundario">Relatório</Botao>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {indicadores.map((i) => (
          <Card key={i.id} titulo={i.titulo}>
            <p className="text-3xl font-bold">{i.valor}</p>
          </Card>
        ))}
      </div>

      <Card titulo="Busca rápida">
        <Campo id="busca" rotulo="Aluno" />
      </Card>

      <Card titulo="Coordenação">
        <div className="flex items-center gap-4">
          <Avatar nome="Marina Duarte" foto="/fotos/marina.svg" />
          <Avatar nome="Jonas Lima" />
        </div>
      </Card>
    </main>
  );
}
`}},
pratica:[
{t:'Extraia o componente Botao', d:'Crie <code>components/ui/Botao.tsx</code> com <code>export function Botao()</code> devolvendo o botão. Na página, importe com <code>import { Botao } from "@/components/ui/Botao"</code> e use-o no lugar dos três <code>&lt;button&gt;</code>.', obs:'Por enquanto os três dizem a mesma coisa. Isso se resolve na próxima tarefa.',
check: async t => { const arq = t.acharArquivo(/^components\/(ui\/)?Botao\.tsx$/); if (!arq) return t.ok(false, 'Crie components/ui/Botao.tsx.'); const p = t.fonte('app/page.tsx'); if (!/import\s*\{\s*Botao\s*\}\s*from\s*["'](@\/|\.\.?\/)components\/(ui\/)?Botao["']/.test(p)) return t.ok(false, 'Importe { Botao } na página.'); return t.ok((p.match(/<Botao[\s>]/g) || []).length >= 3 && !/<button/.test(p) && t.$$('button').length >= 3, 'Use <Botao> no lugar dos três <button> da página.'); }},
{t:'Passe o texto por children', d:'Faça o Botao receber <code>{ children }: { children: React.ReactNode }</code> e mostrar <code>{children}</code>. Na página: <code>&lt;Botao&gt;Nova turma&lt;/Botao&gt;</code>.', obs:'Com <code>children</code> dá até para pôr um ícone dentro: <code>&lt;Botao&gt;&lt;Plus /&gt; Novo&lt;/Botao&gt;</code>.',
check: async t => { const arq = t.acharArquivo(/^components\/(ui\/)?Botao\.tsx$/); if (!arq || !/children/.test(t.fonte(arq))) return t.ok(false, 'O Botao precisa usar children.'); const txt = t.$$('button').map(b => b.textContent.trim()); return t.ok(['Nova turma','Lançar notas','Relatório'].every(x => txt.includes(x)), 'Os três botões devem mostrar Nova turma, Lançar notas e Relatório.'); }},
{t:'Crie a variante secundária', d:'Acrescente a prop opcional <code>variante</code> com padrão <code>"primario"</code> e um objeto de classes. Deixe o botão <b>Relatório</b> como <code>variante="secundario"</code> (fundo branco com borda).', obs:'Quem usa o componente escolhe a aparência por um nome; as classes ficam escondidas lá dentro.',
check: async t => { const arq = t.acharArquivo(/^components\/(ui\/)?Botao\.tsx$/); if (!arq || !/variante/.test(t.fonte(arq))) return t.ok(false, 'O Botao precisa de uma prop variante.'); const cores = new Set(t.$$('button').map(b => getComputedStyle(b).backgroundColor)); return t.ok(cores.size >= 2 && /variante=["']secundario["']/.test(t.fonte('app/page.tsx')), 'Use variante="secundario" no botão Relatório, com outro fundo.'); }},
{t:'Extraia o Card com título e children', d:'Crie <code>components/ui/Card.tsx</code> recebendo <code>titulo</code> e <code>children</code>. Troque as quatro <code>&lt;section&gt;</code> da página por <code>&lt;Card titulo="..."&gt;</code>.', obs:'O conteúdo de cada cartão é diferente (um número, um campo), mas a moldura é a mesma. É exatamente o caso do children.',
check: async t => { const arq = t.acharArquivo(/^components\/(ui\/)?Card\.tsx$/); if (!arq) return t.ok(false, 'Crie components/ui/Card.tsx.'); const f = t.fonte(arq); if (!/children/.test(f) || !/titulo/.test(f)) return t.ok(false, 'O Card precisa receber titulo e children.'); const p = t.fonte('app/page.tsx'); return t.ok(!/<section/.test(p) && t.$$('section').length >= 4, 'Troque todas as <section> da página por <Card>.'); }},
{t:'Crie o Campo com rótulo ligado', d:'Crie <code>components/ui/Campo.tsx</code> recebendo <code>id</code> e <code>rotulo</code>. Dentro dele, o <code>&lt;label htmlFor={id}&gt;</code> e o <code>&lt;input id={id}&gt;</code>. Use-o no cartão de busca.', obs:'Clique no texto "Aluno" do preview: o cursor vai para o campo. Isso só acontece quando label e input estão ligados.',
check: async t => { const arq = t.acharArquivo(/^components\/(ui\/)?Campo\.tsx$/); if (!arq) return t.ok(false, 'Crie components/ui/Campo.tsx.'); const labels = t.$$('label'); if (!labels.length) return t.ok(false, 'Nenhum label na tela.'); return t.ok(labels.every(l => l.htmlFor && t.doc.getElementById(l.htmlFor) && t.doc.getElementById(l.htmlFor).tagName === 'INPUT') && /<Campo[\s/>]/.test(t.fonte('app/page.tsx')), 'Cada label precisa de htmlFor apontando para o id do input.'); }},
{t:'Gere os indicadores com map', d:'Crie um array <code>indicadores</code> com <code>id</code>, <code>titulo</code> e <code>valor</code>. Desenhe os três cartões de indicador com <code>indicadores.map(...)</code>, usando <code>key={i.id}</code>.', obs:'Acrescente um quarto indicador ao array e veja o cartão aparecer sem tocar no JSX.',
check: async t => { const p = t.fonte('app/page.tsx'); if (!/\.map\(/.test(p)) return t.ok(false, 'Use .map() para desenhar os indicadores.'); if (!/key=\{/.test(p)) return t.ok(false, 'Cada item do map precisa de key.'); return t.ok(t.$$('section').length >= 4 && t.erros().length === 0, 'Ainda há erros ou faltam cartões.'); }},
{t:'Crie o Avatar com next/image', d:'Crie <code>components/ui/Avatar.tsx</code> com as props <code>nome</code>, <code>foto?</code> e <code>tamanho = 48</code>. Com foto, um <code>&lt;Image&gt;</code> de <code>next/image</code> com <code>alt={nome}</code> e <code>width</code>/<code>height</code> iguais ao tamanho; sem foto, um <code>&lt;span&gt;</code> redondo com as iniciais. Acrescente ao painel um <code>&lt;Card titulo="Coordenação"&gt;</code> com <code>&lt;Avatar nome="Marina Duarte" foto="/fotos/marina.svg" /&gt;</code> e <code>&lt;Avatar nome="Jonas Lima" /&gt;</code>.', obs:'A foto já está em <code>public/fotos/marina.svg</code>: no <code>src</code>, o caminho começa em <code>/</code>, sem "public".',
check: async t => { const arq = t.acharArquivo(/^components\/(ui\/)?Avatar\.tsx$/); if (!arq) return t.ok(false, 'Crie components/ui/Avatar.tsx.'); if (!/from\s*["']next\/image["']/.test(t.fonte(arq))) return t.ok(false, 'Use o Image de "next/image" no Avatar.'); if (!/<Avatar[\s\S]*<Avatar/.test(t.fonte('app/page.tsx'))) return t.ok(false, 'Use o Avatar duas vezes no painel.'); await t.esperar(() => t.$('img[alt="Marina Duarte"]') && t.$('img[alt="Marina Duarte"]').complete, 3000); const img = t.$('img[alt="Marina Duarte"]'); if (!img) return t.ok(false, 'Não achei a imagem com alt "Marina Duarte".' + (t.temErroDeExecucao() ? ' Há um erro na tela: leia a mensagem.' : '')); if (!(img.naturalWidth > 0) || img.getAttribute('width') !== '48') return t.ok(false, 'A foto não carregou ou não tem width 48. O src é "/fotos/marina.svg"?'); const ini = t.$$('span').some(e => e.textContent.trim() === 'JL'); return t.ok(ini, 'Sem foto, o Avatar do Jonas Lima deve mostrar "JL".'); }}
],
quiz:[
{q:'Qual destas linhas está correta com <code>next/image</code>?', ops:['<code>&lt;Image src="/fotos/ana.png" /&gt;</code>','<code>&lt;Image src="/fotos/ana.png" alt="Ana Beatriz" width={64} height={64} /&gt;</code>','<code>&lt;Image src="public/fotos/ana.png" alt="Ana" /&gt;</code>','<code>&lt;Image href="/fotos/ana.png" alt="Ana" /&gt;</code>'], ok:1, exp:'alt, width e height são obrigatórios (ou fill no lugar das medidas), e o caminho de public/ começa em /.'},
{q:'Para que serve <code>sizes</code> numa imagem com <code>fill</code>?', ops:['Define a cor de fundo','Diz ao navegador quanto da tela a imagem ocupa, para ele baixar o arquivo do tamanho certo','Corta a imagem','É obrigatório em toda imagem'], ok:1, exp:'Com sizes="(min-width: 768px) 33vw, 100vw", o celular baixa uma versão menor que o computador.'},
{q:'Por que <code>function botao()</code> usado como <code>&lt;botao /&gt;</code> não funciona como componente?', ops:['Falta o return','Com letra minúscula o React trata como tag HTML','Componentes precisam ser classes','Falta o export default'], ok:1, exp:'O JSX diferencia pela primeira letra: minúscula é elemento HTML, maiúscula é componente.'},
{q:'O que chega em <code>children</code> aqui?<pre>&lt;Card titulo="Frequência"&gt;\n  &lt;p&gt;87%&lt;/p&gt;\n&lt;/Card&gt;</pre>', ops:['O texto "Frequência"','O parágrafo &lt;p&gt;87%&lt;/p&gt;','Um array vazio','Nada: Card não tem children'], ok:1, exp:'children é o que está entre a tag de abertura e a de fechamento. titulo é outra prop.'},
{q:'Um arquivo tem <code>export function Botao()</code>. Qual importação está certa?', ops:['<code>import Botao from "@/components/ui/Botao"</code>','<code>import { Botao } from "@/components/ui/Botao"</code>','<code>import * from "@/components/ui/Botao"</code>','<code>require("Botao")</code>'], ok:1, exp:'Exportação nomeada se importa com chaves e com o mesmo nome.'},
{q:'Um componente filho pode alterar as props que recebeu?', ops:['Sim, à vontade','Não: props são só leitura e os dados descem do pai','Só se forem números','Só no TypeScript'], ok:1, exp:'O fluxo de dados no React é de cima para baixo. Para mudar algo, o filho avisa o pai (aula 06).'},
{q:'Para que serve a <code>key</code> num <code>map</code>?', ops:['Para estilizar o item','Para o React identificar cada item entre uma renderização e outra','Para ordenar a lista','É obrigatória só em tabelas'], ok:1, exp:'Com a key o React sabe qual item mudou, entrou ou saiu, e atualiza só o necessário.'},
{q:'Onde faz mais sentido colocar um componente <code>Badge</code> genérico?', ops:['<code>app/badge/page.tsx</code>','<code>components/ui/Badge.tsx</code>','<code>public/Badge.tsx</code>','Dentro do layout.tsx'], ok:1, exp:'components/ui guarda peças genéricas. Dentro de app/, uma pasta com page.tsx viraria uma rota.'},
{q:'Qual afirmação sobre <code>page.tsx</code> é verdadeira?', ops:['Pode usar só exportação nomeada','Precisa de <code>export default</code> com o componente da página','Não pode importar componentes','Precisa começar com "use client"'], ok:1, exp:'O Next.js procura a exportação padrão de page.tsx e layout.tsx para montar a rota.'}
],
prog:[
{t:'Componente Alerta', enun:'Crie <code>components/ui/Alerta.tsx</code> que recebe <code>tipo</code> ("info", "sucesso" ou "erro") e <code>children</code>, e muda as cores conforme o tipo. Mostre os três tipos numa página.', dica:'Use um objeto <code>Record&lt;string, string&gt;</code> com as classes de cada tipo e um valor padrão <code>tipo = "info"</code>.',
coment:'Juntar <code>children</code> e uma prop de variante é o padrão mais comum de componente de interface. Você vai vê-lo em quase toda biblioteca.',
arq:[{n:'components/ui/Alerta.tsx', c:`const cores: Record<string, string> = {
  info: "border-blue-300 bg-blue-50 text-blue-800",
  sucesso: "border-green-300 bg-green-50 text-green-800",
  erro: "border-red-300 bg-red-50 text-red-800",
};

export function Alerta({ tipo = "info", children }: { tipo?: string; children: React.ReactNode }) {
  return <div className={"rounded-lg border px-4 py-3 " + cores[tipo]}>{children}</div>;
}
`},{n:'app/page.tsx', c:`import { Alerta } from "@/components/ui/Alerta";

export default function Home() {
  return (
    <main className="space-y-3 p-8">
      <Alerta>O período de rematrícula começa na segunda.</Alerta>
      <Alerta tipo="sucesso">Notas salvas com sucesso.</Alerta>
      <Alerta tipo="erro">Não foi possível registrar a frequência.</Alerta>
    </main>
  );
}
`}]},
{t:'Menu a partir de um array', enun:'Crie <code>components/layout/Menu.tsx</code> que recebe uma prop <code>itens</code> (array de objetos com <code>rotulo</code> e <code>href</code>) e desenha um link para cada um. Use-o com quatro itens.', dica:'O tipo da prop pode ser escrito direto: <code>{ itens }: { itens: { rotulo: string; href: string }[] }</code>. No map, use <code>href</code> como key.',
coment:'O Menu não sabe quais páginas existem: quem usa decide. É isso que o deixa reutilizável.',
arq:[{n:'components/layout/Menu.tsx', c:`import Link from "next/link";

export function Menu({ itens }: { itens: { rotulo: string; href: string }[] }) {
  return (
    <nav className="flex gap-4 border-b bg-white px-6 py-3 text-sm">
      {itens.map((item) => (
        <Link key={item.href} href={item.href} className="hover:text-blue-600">
          {item.rotulo}
        </Link>
      ))}
    </nav>
  );
}
`},{n:'app/page.tsx', c:`import { Menu } from "@/components/layout/Menu";

export default function Home() {
  return (
    <Menu
      itens={[
        { rotulo: "Painel", href: "/painel" },
        { rotulo: "Cursos", href: "/cursos" },
        { rotulo: "Turmas", href: "/turmas" },
        { rotulo: "Boletim", href: "/boletim" },
      ]}
    />
  );
}
`}]}
],
desafio:{titulo:'Turma com componentes', rota:'/turma', abrir:'app/turma/page.tsx',
enun:`<p>Construa a lista de alunos de uma turma a partir de componentes:</p>
<p><code>components/ui/Badge.tsx</code>: um selo que recebe <code>tipo</code> ("ok", "alerta" ou "erro") e <code>children</code>, com uma cor para cada tipo.</p>
<p><code>components/alunos/CardAluno.tsx</code>: recebe <code>nome</code>, <code>matricula</code> (texto) e <code>media</code> (número). Desenha um <code>&lt;article&gt;</code> com o nome, a matrícula, a média com uma casa decimal (8,5) e um Badge: "ok" com <b>Aprovado</b> a partir de 7, "alerta" com <b>Recuperação</b> de 4 a 6,9 e "erro" com <b>Reprovado</b> abaixo de 4.</p>
<p>Em <code>/turma</code>, desenhe os alunos do array com <code>map</code>.</p>`,
arquivos:{
'app/layout.tsx':`import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-100 text-slate-900">{children}</body>
    </html>
  );
}
`,
'app/globals.css':`@import "tailwindcss";

/* No Tailwind 4 a borda padrão usa a cor do texto. Aqui ela fica cinza-clara. */
@layer base {
  *, ::after, ::before, ::backdrop {
    border-color: var(--color-slate-200, currentColor);
  }
}
`,
'app/turma/page.tsx':`const alunos = [
  { id: 1, nome: "Ana Beatriz", matricula: "2026001", media: 8.5 },
  { id: 2, nome: "Bruno Costa", matricula: "2026002", media: 3.2 },
  { id: 3, nome: "Carla Dias", matricula: "2026003", media: 5.8 },
  { id: 4, nome: "Diego Ramos", matricula: "2026004", media: 9.1 },
];

// Dica: media.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export default function Turma() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Algoritmos · Turma A</h1>
    </main>
  );
}
`},
sol:{
'app/layout.tsx':`import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-100 text-slate-900">{children}</body>
    </html>
  );
}
`,
'app/globals.css':`@import "tailwindcss";

/* No Tailwind 4 a borda padrão usa a cor do texto. Aqui ela fica cinza-clara. */
@layer base {
  *, ::after, ::before, ::backdrop {
    border-color: var(--color-slate-200, currentColor);
  }
}
`,
'components/ui/Badge.tsx':`const cores: Record<string, string> = {
  ok: "bg-green-100 text-green-800",
  alerta: "bg-amber-100 text-amber-800",
  erro: "bg-red-100 text-red-800",
};

export function Badge({ tipo = "ok", children }: { tipo?: string; children: React.ReactNode }) {
  return <span className={"rounded-full px-2 py-0.5 text-sm font-medium " + cores[tipo]}>{children}</span>;
}
`,
'components/alunos/CardAluno.tsx':`import { Badge } from "@/components/ui/Badge";

export function CardAluno({ nome, matricula, media }: { nome: string; matricula: string; media: number }) {
  const tipo = media >= 7 ? "ok" : media >= 4 ? "alerta" : "erro";
  const situacao = media >= 7 ? "Aprovado" : media >= 4 ? "Recuperação" : "Reprovado";

  return (
    <article className="space-y-2 rounded-xl bg-white p-4 shadow-sm">
      <h2 className="font-semibold">{nome}</h2>
      <p className="text-sm text-slate-500">Matrícula {matricula}</p>
      <p className="text-2xl font-bold">
        {media.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
      </p>
      <Badge tipo={tipo}>{situacao}</Badge>
    </article>
  );
}
`,
'app/turma/page.tsx':`import { CardAluno } from "@/components/alunos/CardAluno";

const alunos = [
  { id: 1, nome: "Ana Beatriz", matricula: "2026001", media: 8.5 },
  { id: 2, nome: "Bruno Costa", matricula: "2026002", media: 3.2 },
  { id: 3, nome: "Carla Dias", matricula: "2026003", media: 5.8 },
  { id: 4, nome: "Diego Ramos", matricula: "2026004", media: 9.1 },
];

export default function Turma() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Algoritmos · Turma A</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {alunos.map((a) => (
          <CardAluno key={a.id} nome={a.nome} matricula={a.matricula} media={a.media} />
        ))}
      </div>
    </main>
  );
}
`},
req:[
{t:'Badge em components/ui com três tipos', check: async t => { const a = t.acharArquivo(/^components\/(ui\/)?Badge\.tsx$/); if (!a) return t.ok(false, 'Crie components/ui/Badge.tsx.'); const f = t.fonte(a); return t.ok(/ok/.test(f) && /alerta/.test(f) && /erro/.test(f) && /children/.test(f), 'O Badge precisa tratar ok, alerta e erro e usar children.'); }},
{t:'CardAluno desenha um article com nome, média e Badge', check: async t => { const a = t.acharArquivo(/^components\/(alunos\/)?CardAluno\.tsx$/); if (!a) return t.ok(false, 'Crie components/alunos/CardAluno.tsx.'); const f = t.fonte(a); return t.ok(/<article/.test(f) && /<Badge/.test(f) && /import\s*\{\s*Badge\s*\}/.test(f), 'O CardAluno precisa de <article> e de usar o Badge.'); }},
{t:'Quatro alunos na tela, gerados com map', check: async t => { await t.ir('/turma'); const p = t.fonte('app/turma/page.tsx'); return t.ok(t.$$('article').length === 4 && /\.map\(/.test(p) && /<CardAluno/.test(p), 'A página deve desenhar os 4 alunos com map e CardAluno.'); }},
{t:'Médias com uma casa decimal e vírgula', check: async t => { await t.ir('/turma'); const txt = t.texto(); return t.ok(/8,5/.test(txt) && /3,2/.test(txt) && /9,1/.test(txt), 'Mostre as médias como 8,5 (toLocaleString pt-BR com uma casa).'); }},
{t:'Situação e cor certas para cada média', check: async t => { await t.ir('/turma'); const arts = t.$$('article'); if (arts.length < 4) return t.ok(false, 'Faltam cartões.'); const txt = arts.map(a => a.textContent); if (!/Aprovado/.test(txt[0]) || !/Reprovado/.test(txt[1]) || !/Recupera/.test(txt[2]) || !/Aprovado/.test(txt[3])) return t.ok(false, 'Ana e Diego: Aprovado; Bruno: Reprovado; Carla: Recuperação.'); const cor = a => { const s = [...a.querySelectorAll('span')].find(x => !/rgba\(0,\s*0,\s*0,\s*0\)/.test(getComputedStyle(x).backgroundColor)); return s ? getComputedStyle(s).backgroundColor : null; }; const c = arts.map(cor); return t.ok(c.every(Boolean) && new Set(c).size === 3 && c[0] === c[3], 'Cada situação precisa de uma cor de selo diferente.'); }},
{t:'Nenhum erro de TypeScript', check: async t => t.ok(t.erros().length === 0 && !t.temErroDeExecucao(), 'Ainda há erros na aba Problemas.')}
]},
projeto:{versao:'V2.0 · parte 1',
intro:`<p>Hora de criar a biblioteca de componentes do Portal Acadêmico e refatorar as telas da V1.0 para usá-la. A tela não deve mudar nada visualmente: refatorar é melhorar o código sem mudar o comportamento.</p>`,
passos:[
{t:'Crie as pastas', d:'<p>Dentro de <code>src/</code>, crie <code>components/ui</code> e <code>components/layout</code>.</p>', cmd:`mkdir -p src/components/ui src/components/layout`},
{t:'Botão, campo e cartão', arq:[{n:'src/components/ui/Botao.tsx', c:`const variantes: Record<string, string> = {
  primario: "bg-blue-600 text-white hover:bg-blue-700",
  secundario: "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50",
  perigo: "bg-red-600 text-white hover:bg-red-700",
};

export function Botao({ children, variante = "primario" }: { children: React.ReactNode; variante?: string }) {
  return (
    <button className={"inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 font-semibold " + variantes[variante]}>
      {children}
    </button>
  );
}
`},{n:'src/components/ui/Campo.tsx', c:`export function Campo({ id, rotulo, tipo = "text" }: { id: string; rotulo: string; tipo?: string }) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-sm font-medium">{rotulo}</label>
      <input
        id={id}
        type={tipo}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      />
    </div>
  );
}
`},{n:'src/components/ui/Card.tsx', c:`export function Card({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="text-sm text-slate-500">{titulo}</h2>
      <div className="mt-1">{children}</div>
    </section>
  );
}
`}]},
{t:'Cabeçalho do sistema', arq:[{n:'src/components/layout/Cabecalho.tsx', c:`import { GraduationCap } from "lucide-react";

export function Cabecalho({ usuario }: { usuario: string }) {
  return (
    <header className="flex items-center justify-between border-b bg-white px-6 py-3">
      <strong className="flex items-center gap-2">
        <GraduationCap className="size-5 text-blue-600" /> Portal Acadêmico
      </strong>
      <span className="rounded-full bg-slate-200 px-3 py-1 text-sm">{usuario}</span>
    </header>
  );
}
`}]},
{t:'Avatar com foto', d:'<p>Crie a pasta <code>public/fotos</code> e salve nela uma foto quadrada (por exemplo <code>public/fotos/coordenacao.jpg</code>). No código, o caminho começa em <code>/</code>: <code>"/fotos/coordenacao.jpg"</code>. Use o Avatar no cabeçalho, ao lado do nome do usuário.</p>', arq:[{n:'src/components/ui/Avatar.tsx', c:AVATAR03}]},
{t:'Refatore o painel', d:'<p>O painel fica curto e fácil de ler. Compare com a versão da aula 02.</p>', arq:[{n:'src/app/painel/page.tsx', c:`import { Cabecalho } from "@/components/layout/Cabecalho";
import { Card } from "@/components/ui/Card";

const indicadores = [
  { id: "alunos", titulo: "Alunos", valor: "342" },
  { id: "turmas", titulo: "Turmas", valor: "18" },
  { id: "risco", titulo: "Alunos em risco", valor: "12" },
  { id: "frequencia", titulo: "Frequência média", valor: "87%" },
];

export default function Painel() {
  return (
    <div className="min-h-screen bg-slate-100">
      <Cabecalho usuario="Ana" />
      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
        {indicadores.map((i) => (
          <Card key={i.id} titulo={i.titulo}>
            <p className="text-3xl font-bold">{i.valor}</p>
          </Card>
        ))}
      </main>
    </div>
  );
}
`}]},
{t:'Refatore o login', d:'<p>Troque os dois blocos de label + input por <code>&lt;Campo id="email" rotulo="E-mail" tipo="email" /&gt;</code> e <code>&lt;Campo id="senha" rotulo="Senha" tipo="password" /&gt;</code>. Confira no navegador que nada mudou.</p>'}
],
checklist:['Pastas <code>components/ui</code> e <code>components/layout</code> criadas','Avatar com <code>next/image</code> (foto em <code>public/fotos</code>) e iniciais quando não há foto','Botao com variantes primário, secundário e perigo','Campo com <code>label</code> ligado ao <code>input</code>','Card com título e children','Painel desenhando os indicadores com <code>map</code> e <code>key</code>','Login e painel visualmente iguais aos da V1.0'],
commit:`git add .
git commit -m "Aula 03: biblioteca de componentes e refatoração"
git push`}
});
