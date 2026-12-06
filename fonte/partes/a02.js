/* Aula 02 — Interfaces com Tailwind CSS */
MODS.push({
id:'tailwind', n:2, u:1, curto:'Tailwind CSS',
titulo:'Interfaces com Tailwind CSS',
sub:'Classes utilitárias, tipografia, cores, Flexbox, Grid, responsividade e Lucide',
slides:[
{t:'Como construir uma interface profissional?', h:`
<div class="problema"><b>O problema</b>A tela de login da aula 01 funciona, mas parece um formulário de 1998. Escrever CSS do zero para cada tela leva tempo, e cada pessoa da equipe inventa um tom de azul e um espaçamento diferente.</div>
<p class="lead">O <b>Tailwind CSS</b> oferece um vocabulário pronto de classes pequenas, cada uma com uma função: <code>p-4</code> dá espaçamento interno, <code>text-xl</code> aumenta a fonte, <code>bg-blue-600</code> pinta o fundo. Você monta o visual direto no JSX, com medidas e cores que seguem uma escala única.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>estilizar com classes utilitárias de espaçamento, cor e tipografia;</li>
<li>alinhar elementos com Flexbox e montar grades com Grid;</li>
<li>adaptar a tela ao celular e ao desktop com prefixos responsivos;</li>
<li>usar ícones do Lucide e montar o login e o painel do academico-web.</li></ul></div>`},
{t:'CSS tradicional x utilitário', rota:'/', h:`
<div class="cards">
<div class="card"><b>CSS tradicional</b>Você inventa um nome (<code>.botao-primario</code>), escreve as regras num arquivo separado e alterna entre os dois arquivos.</div>
<div class="card"><b>Utility-first</b>Você aplica classes prontas no próprio elemento. O que você lê no JSX é exatamente o que aparece na tela.</div>
</div>
<pre class="t">/* CSS tradicional */
.botao { background: #2563eb; color: white; padding: 8px 16px; border-radius: 8px; font-weight: 600; }
.botao:hover { background: #1d4ed8; }

/* Tailwind: o mesmo botão */
&lt;button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"&gt;</pre>
<div class="alerta"><b>"Mas isso não polui o HTML?"</b> A lista de classes fica longa, sim. A resposta é a próxima aula: você guarda essa lista dentro de um componente <code>Botao</code> e escreve <code>&lt;Botao&gt;</code> no resto do projeto.</div>`},
{t:'Onde o Tailwind entra no Next.js', h:`
<p>O <code>create-next-app</code> já instala o <b>Tailwind 4</b>. Tudo começa numa linha do <code>globals.css</code>, que é importado no <code>layout.tsx</code>:</p>
<pre class="t">@import "tailwindcss";

@theme {
  --color-marca: #0f766e;        /* cria bg-marca, text-marca, border-marca... */
  --font-sans: "Inter", sans-serif;
}</pre>
<div class="cards">
<div class="card"><b>Sem configuração</b>O Tailwind 4 procura as classes nos seus arquivos sozinho e gera só o CSS que você usou.</div>
<div class="card"><b>@theme</b>Acrescenta cores, fontes e medidas da sua marca à escala. Uma variável <code>--color-marca</code> vira as classes <code>bg-marca</code>, <code>text-marca</code> e companhia.</div>
<div class="card"><b>Bordas</b>No Tailwind 4, <code>border</code> sem cor usa a cor do texto. O <code>globals.css</code> do curso define cinza-claro como padrão numa <code>@layer base</code>.</div>
<div class="card"><b>IntelliSense</b>A extensão do VS Code completa as classes e mostra o CSS de cada uma ao passar o mouse.</div>
</div>`},
{t:'Espaçamento, tamanho e bordas', h:`
<p class="lead">A escala de espaçamento anda de <b>0,25rem em 0,25rem</b>: o número da classe vezes 4 dá os pixels. <code>p-4</code> = 16px, <code>gap-6</code> = 24px.</p>
<table class="cmp"><tr><th>Classe</th><th>Significa</th><th>Variações</th></tr>
<tr><td><code>p-4</code></td><td>padding em todos os lados</td><td><code>px-4</code> horizontal, <code>py-2</code> vertical, <code>pt-2</code> só em cima</td></tr>
<tr><td><code>m-4</code></td><td>margin</td><td><code>mx-auto</code> centraliza um bloco com largura definida</td></tr>
<tr><td><code>space-y-4</code></td><td>espaço entre filhos empilhados</td><td><code>gap-4</code> faz o mesmo dentro de flex e grid</td></tr>
<tr><td><code>w-full</code> <code>max-w-sm</code></td><td>largura 100%; largura máxima de 24rem</td><td><code>max-w-md</code>, <code>max-w-xl</code>, <code>max-w-6xl</code></td></tr>
<tr><td><code>h-10</code> <code>min-h-screen</code></td><td>altura de 40px; no mínimo a tela toda</td><td><code>size-6</code> = largura e altura 24px</td></tr>
<tr><td><code>rounded-lg</code> <code>border</code></td><td>cantos arredondados; borda de 1px</td><td><code>rounded-full</code>, <code>border-2</code>, <code>border-slate-200</code></td></tr>
<tr><td><code>shadow-sm</code></td><td>sombra discreta</td><td><code>shadow</code>, <code>shadow-lg</code></td></tr></table>`},
{t:'Cores e tipografia', h:`
<p>Cada cor tem uma escala de <b>50</b> (quase branco) a <b>950</b> (quase preto). Combine o prefixo com a cor: <code>bg-</code> fundo, <code>text-</code> texto, <code>border-</code> borda, <code>ring-</code> contorno.</p>
<div class="cards">
<div class="card"><b>Fundo e texto</b><code>bg-slate-100</code> <code>text-slate-700</code> <code>bg-blue-600 text-white</code></div>
<div class="card"><b>Tamanho</b><code>text-sm</code> <code>text-base</code> <code>text-xl</code> <code>text-3xl</code></div>
<div class="card"><b>Peso</b><code>font-medium</code> <code>font-semibold</code> <code>font-bold</code></div>
<div class="card"><b>Ajustes</b><code>leading-tight</code> (altura da linha), <code>tracking-tight</code> (espaço entre letras), <code>truncate</code></div>
</div>
<div class="alerta"><b>Contraste.</b> Texto cinza claro sobre branco fica bonito na tela do designer e ilegível no sol. Para texto, use do 600 para cima sobre fundo claro.</div>`},
{t:'Fontes com next/font', rota:'/', h:`
<p>O <code>create-next-app</code> já vem com a fonte Geist ligada pelo <code>next/font</code>. Ele baixa a fonte no build e a serve do próprio site: nada de pedido ao Google no navegador do usuário, e o texto não "pisca" trocando de fonte.</p>
<pre class="t">// app/layout.tsx
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

&lt;body className={inter.variable}&gt;   // cria a variável CSS --font-inter</pre>
<pre class="t">/* app/globals.css: a variável vira a fonte padrão do Tailwind (font-sans) */
@theme inline {
  --font-sans: var(--font-inter);
}</pre>
<div class="cards">
<div class="card"><b>className</b><code>inter.className</code> aplica a fonte direto no elemento.</div>
<div class="card"><b>variable</b>Cria uma variável CSS para usar no Tailwind. Dá para ter duas: uma para textos e outra para código (<code>font-mono</code>).</div>
<div class="card"><b>Uma vez só</b>Chame a fonte no layout raiz e reaproveite pela classe: cada chamada gera um arquivo de fonte.</div>
</div>
<p>No laboratório, troque <code>Inter</code> por <code>Poppins</code> (com <code>weight: ["400", "600"]</code>) e veja o título mudar.</p>`,
arq:[{n:'app/layout.tsx', c:`import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono-codigo" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={inter.variable + " " + mono.variable + " bg-slate-100 font-sans text-slate-900"}>{children}</body>
    </html>
  );
}
`},{n:'app/globals.css', c:`@import "tailwindcss";

@theme inline {
  --font-sans: var(--font-inter);
  --font-mono: var(--font-mono-codigo);
}
`},{n:'app/page.tsx', c:`export default function Pagina() {
  return (
    <main className="mx-auto max-w-md space-y-3 p-8">
      <h1 className="text-3xl font-bold">Portal Acadêmico</h1>
      <p className="text-slate-600">Texto com a fonte padrão (font-sans).</p>
      <p className="font-mono text-sm">Matrícula: 2026001</p>
    </main>
  );
}
`}]},
{t:'Flexbox: alinhar em uma direção', rota:'/', h:`
<p class="lead"><code>flex</code> coloca os filhos lado a lado. Depois você decide como eles se distribuem.</p>
<table class="cmp"><tr><th>Classe</th><th>Efeito</th></tr>
<tr><td><code>flex</code> / <code>flex-col</code></td><td>Filhos em linha / em coluna</td></tr>
<tr><td><code>items-center</code></td><td>Centraliza no eixo cruzado (na linha, centraliza na vertical)</td></tr>
<tr><td><code>justify-between</code></td><td>Primeiro filho no início, último no fim, o resto distribuído</td></tr>
<tr><td><code>justify-center</code></td><td>Todos no centro do eixo principal</td></tr>
<tr><td><code>gap-3</code></td><td>Espaço entre os filhos</td></tr>
<tr><td><code>flex-1</code></td><td>O filho cresce e ocupa o espaço que sobrar</td></tr></table>`,
arq:[{n:'app/page.tsx', c:`import { GraduationCap, Bell } from "lucide-react";

export default function Home() {
  return (
    <header className="flex items-center justify-between border-b bg-white px-6 py-3">
      <div className="flex items-center gap-2 font-semibold">
        <GraduationCap className="size-5 text-blue-600" />
        Portal Acadêmico
      </div>
      <div className="flex items-center gap-4">
        <Bell className="size-5 text-slate-500" />
        <span className="rounded-full bg-slate-200 px-3 py-1 text-sm">Ana</span>
      </div>
    </header>
  );
}
`}]},
{t:'Grid: organizar em duas dimensões', rota:'/', h:`
<p class="lead"><code>grid</code> com <code>grid-cols-3</code> cria três colunas de mesma largura. É o jeito mais simples de montar painéis com cartões.</p>
<div class="cards">
<div class="card"><b>Colunas</b><code>grid-cols-2</code>, <code>grid-cols-4</code>, <code>grid-cols-12</code></div>
<div class="card"><b>Ocupar mais de uma</b><code>col-span-2</code> faz o item ocupar duas colunas</div>
<div class="card"><b>Espaço</b><code>gap-4</code>, ou <code>gap-x-6 gap-y-2</code></div>
</div>`,
arq:[{n:'app/page.tsx', c:`export default function Painel() {
  return (
    <main className="grid grid-cols-3 gap-4 bg-slate-100 p-6">
      <div className="rounded-xl bg-white p-4 shadow-sm">Cursos</div>
      <div className="rounded-xl bg-white p-4 shadow-sm">Turmas</div>
      <div className="rounded-xl bg-white p-4 shadow-sm">Alunos</div>
      <div className="col-span-2 rounded-xl bg-white p-4 shadow-sm">Desempenho por turma (ocupa 2 colunas)</div>
      <div className="rounded-xl bg-white p-4 shadow-sm">Avisos</div>
    </main>
  );
}
`}]},
{t:'Responsividade: mobile first', rota:'/', h:`
<p class="lead">No Tailwind, a classe sem prefixo vale para <b>todas as telas</b>, começando pelo celular. Um prefixo como <code>md:</code> aplica a classe <b>daquela largura para cima</b>.</p>
<table class="cmp"><tr><th>Prefixo</th><th>A partir de</th><th>Pense em</th></tr>
<tr><td>(nenhum)</td><td>0px</td><td>celular</td></tr>
<tr><td><code>sm:</code></td><td>640px</td><td>celular deitado</td></tr>
<tr><td><code>md:</code></td><td>768px</td><td>tablet</td></tr>
<tr><td><code>lg:</code></td><td>1024px</td><td>notebook</td></tr>
<tr><td><code>xl:</code></td><td>1280px</td><td>monitor</td></tr></table>
<p><code>grid-cols-1 md:grid-cols-2 lg:grid-cols-4</code> se lê assim: uma coluna no celular, duas no tablet, quatro no notebook. Teste mudando a largura do preview com os botões <b>375</b>, <b>768</b> e <b>100%</b>.</p>`,
arq:[{n:'app/page.tsx', c:`export default function Cards() {
  const nomes = ["Cursos", "Turmas", "Alunos", "Professores"];
  return (
    <main className="grid grid-cols-1 gap-4 p-6 md:grid-cols-2 lg:grid-cols-4">
      {nomes.map((n) => (
        <div key={n} className="rounded-xl border bg-white p-4">
          <p className="text-sm text-slate-500">{n}</p>
          <p className="text-2xl font-bold">0</p>
        </div>
      ))}
    </main>
  );
}
`}]},
{t:'Estados: hover, focus e disabled', h:`
<p>Prefixos de estado aplicam a classe só em certas situações. Eles combinam com os responsivos: <code>md:hover:bg-blue-700</code>.</p>
<div class="cards">
<div class="card"><b>hover:</b>Mouse em cima. <code>hover:bg-blue-700</code></div>
<div class="card"><b>focus-visible:</b>Foco pelo teclado. <code>focus-visible:ring-2 focus-visible:ring-blue-500</code></div>
<div class="card"><b>disabled:</b>Botão desativado. <code>disabled:opacity-50 disabled:cursor-not-allowed</code></div>
<div class="card"><b>dark:</b>Tema escuro do sistema. <code>bg-white dark:bg-slate-900</code></div>
</div>
<div class="alerta"><b>Nunca remova o contorno de foco sem pôr outro no lugar.</b> Quem navega pelo teclado depende dele para saber onde está. <code>outline-none</code> só com um <code>focus-visible:ring-*</code> junto.</div>`},
{t:'Ícones com Lucide', rota:'/', h:`
<p>O <b>Lucide</b> tem mais de mil ícones desenhados no mesmo estilo, cada um como um componente React. Instale uma vez e importe pelo nome.</p>
<pre class="t">npm install lucide-react</pre>
<div class="cards">
<div class="card"><b>Tamanho</b><code>className="size-5"</code> ou a prop <code>size={20}</code></div>
<div class="card"><b>Cor</b>O ícone usa a cor do texto: <code>text-blue-600</code></div>
<div class="card"><b>Acessível</b>Ícone decorativo ao lado de texto não precisa de rótulo. Botão só com ícone precisa de <code>aria-label</code>.</div>
</div>
<p>Procure os nomes em <a href="https://lucide.dev/icons">lucide.dev/icons</a>. Alguns úteis no Portal: <code>GraduationCap</code>, <code>BookOpen</code>, <code>CalendarCheck</code>, <code>ClipboardList</code>, <code>Users</code>, <code>LogIn</code>, <code>Search</code>, <code>Plus</code>, <code>TriangleAlert</code>.</p>`,
arq:[{n:'app/page.tsx', c:`import { Plus, Search, Trash2 } from "lucide-react";

export default function Icones() {
  return (
    <main className="flex flex-wrap items-center gap-3 p-8">
      <button className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">
        <Plus className="size-4" /> Nova turma
      </button>
      <label className="flex items-center gap-2 rounded-lg border bg-white px-3 py-2">
        <Search className="size-4 text-slate-400" />
        <input placeholder="Buscar" className="outline-none" />
      </label>
      <button aria-label="Excluir" className="rounded-lg p-2 text-red-600 hover:bg-red-50">
        <Trash2 className="size-5" />
      </button>
    </main>
  );
}
`}]},
{t:'Exemplo aplicado: a tela de login', rota:'/', h:`
<p>Juntando tudo: fundo ocupando a tela, cartão centralizado com Flexbox, campos com foco visível e botão com hover. Abra no laboratório e mude as classes para ver o efeito de cada uma.</p>`,
arq:[{n:'app/page.tsx', c:`import { GraduationCap } from "lucide-react";

export default function Login() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow-lg">
        <div className="flex flex-col items-center gap-2">
          <GraduationCap className="size-10 text-blue-600" />
          <h1 className="text-2xl font-bold">Portal Acadêmico</h1>
          <p className="text-sm text-slate-500">Entre com sua conta</p>
        </div>
        <div className="space-y-1">
          <label htmlFor="email" className="text-sm font-medium">E-mail</label>
          <input id="email" type="email" className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500" />
        </div>
        <div className="space-y-1">
          <label htmlFor="senha" className="text-sm font-medium">Senha</label>
          <input id="senha" type="password" className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500" />
        </div>
        <button className="w-full rounded-lg bg-blue-600 py-2 font-semibold text-white hover:bg-blue-700">
          Entrar
        </button>
      </form>
    </main>
  );
}
`}]}
],
resumo:['<code>next/font</code>: a fonte é baixada no build; <code>variable</code> + <code>@theme inline</code> ligam a fonte ao <code>font-sans</code> do Tailwind.','Classes utilitárias aplicam uma regra cada; a escala de espaçamento anda de 4 em 4 px.','<code>flex</code>, <code>items-center</code>, <code>justify-between</code> e <code>gap</code> alinham em uma direção.','<code>grid grid-cols-N</code> organiza cartões em colunas.','Sem prefixo vale para o celular; <code>sm:</code>, <code>md:</code>, <code>lg:</code> valem daquela largura para cima.','Estados com <code>hover:</code>, <code>focus-visible:</code> e <code>disabled:</code>; ícones com <code>lucide-react</code>.'],
oficinaIntro:`<p>O playground tem a tela de login (rota <code>/</code>) e o painel (rota <code>/painel</code>) sem nenhum estilo. Vá aplicando as classes e acompanhe a tela mudando.</p>`,
oficina:{rota:'/', abrir:'app/page.tsx', arquivos:{
'app/layout.tsx':`import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Portal Acadêmico" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="text-slate-900">{children}</body>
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
'app/page.tsx':`import Link from "next/link";

export default function Login() {
  return (
    <main>
      <form>
        <h1>Portal Acadêmico</h1>
        <p>Entre com sua conta</p>

        <label htmlFor="email">E-mail</label>
        <input id="email" type="email" />

        <label htmlFor="senha">Senha</label>
        <input id="senha" type="password" />

        <button type="submit">Entrar</button>
        <Link href="/painel">Ver o painel</Link>
      </form>
    </main>
  );
}
`,
'app/painel/page.tsx':`export default function Painel() {
  return (
    <div>
      <header>
        <strong>Portal Acadêmico</strong>
        <span>Ana</span>
      </header>

      <main>
        <section>
          <p>Alunos</p>
          <p>342</p>
        </section>
        <section>
          <p>Alunos em risco</p>
          <p>12</p>
        </section>
        <section>
          <p>Frequência média</p>
          <p>87%</p>
        </section>
      </main>
    </div>
  );
}
`},
sol:{
'app/layout.tsx':`import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Portal Acadêmico" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="text-slate-900">{children}</body>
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
'app/page.tsx':`import Link from "next/link";
import { GraduationCap } from "lucide-react";

export default function Login() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow-lg">
        <div className="flex flex-col items-center gap-1">
          <GraduationCap className="size-10 text-blue-600" />
          <h1 className="text-2xl font-bold">Portal Acadêmico</h1>
          <p className="text-sm text-slate-500">Entre com sua conta</p>
        </div>

        <label htmlFor="email" className="block text-sm font-medium">E-mail</label>
        <input
          id="email"
          type="email"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        />

        <label htmlFor="senha" className="block text-sm font-medium">Senha</label>
        <input
          id="senha"
          type="password"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        />

        <button
          type="submit"
          className="w-full rounded-lg bg-blue-600 py-2 font-semibold text-white hover:bg-blue-700"
        >
          Entrar
        </button>
        <Link href="/painel" className="block text-center text-sm text-blue-600 hover:underline">
          Ver o painel
        </Link>
      </form>
    </main>
  );
}
`,
'app/painel/page.tsx':`import { GraduationCap, TriangleAlert, CalendarCheck } from "lucide-react";

export default function Painel() {
  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between border-b bg-white px-6 py-3">
        <strong className="flex items-center gap-2">
          <GraduationCap className="size-5 text-blue-600" /> Portal Acadêmico
        </strong>
        <span className="rounded-full bg-slate-200 px-3 py-1 text-sm">Ana</span>
      </header>

      <main className="grid grid-cols-1 gap-4 p-6 md:grid-cols-3">
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm text-slate-500">
            <GraduationCap className="size-4" /> Alunos
          </p>
          <p className="mt-1 text-3xl font-bold">342</p>
        </section>
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm text-slate-500">
            <TriangleAlert className="size-4 text-amber-500" /> Alunos em risco
          </p>
          <p className="mt-1 text-3xl font-bold text-amber-600">12</p>
        </section>
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm text-slate-500">
            <CalendarCheck className="size-4" /> Frequência média
          </p>
          <p className="mt-1 text-3xl font-bold">87%</p>
        </section>
      </main>
    </div>
  );
}
`}},
pratica:[
{t:'Centralize o login na tela', d:'No <code>&lt;main&gt;</code>, use <code>flex</code>, <code>min-h-screen</code>, <code>items-center</code> e <code>justify-center</code>, com um fundo <code>bg-slate-100</code>.', obs:'Sem <code>min-h-screen</code> o main só tem a altura do formulário e não há o que centralizar na vertical.',
check: async t => { await t.ir('/'); const m = t.$('main'); if (!m) return t.ok(false, 'Não achei o <main>.'); const s = getComputedStyle(m); return t.ok(s.display === 'flex' && s.justifyContent === 'center' && s.alignItems === 'center' && m.offsetHeight >= window.innerHeight - 2, 'O main precisa ser flex, centralizado nos dois eixos e ter a altura da tela.'); }},
{t:'Transforme o formulário em um cartão', d:'No <code>&lt;form&gt;</code>: fundo branco, cantos arredondados, sombra, padding e largura máxima: <code>w-full max-w-sm rounded-2xl bg-white p-8 shadow-lg</code>.', obs:'<code>max-w-sm</code> limita a 24rem (384px). No celular o cartão encolhe junto com a tela por causa do <code>w-full</code>.',
check: async t => { await t.ir('/'); const f = t.$('form'); if (!f) return t.ok(false, 'Não achei o <form>.'); const s = getComputedStyle(f); const fundo = s.backgroundColor; return t.ok(/255,\s*255,\s*255|oklch\(1 0 0\)/.test(fundo) && parseFloat(s.borderTopLeftRadius) > 0 && s.boxShadow !== 'none' && parseFloat(s.paddingLeft) >= 16 && s.maxWidth !== 'none', 'Faltam fundo branco, cantos arredondados, sombra, padding ou largura máxima.'); }},
{t:'Estilize os campos', d:'Nos dois <code>&lt;input&gt;</code>: largura total, borda, cantos, espaçamento interno e um anel de foco: <code>w-full rounded-lg border px-3 py-2 focus-visible:ring-2</code>. Organize o espaço entre os itens com <code>space-y-4</code> no form.', obs:'Clique num campo do preview e aperte Tab: o anel de foco mostra onde você está.',
check: async t => { await t.ir('/'); const ins = t.$$('input'); if (ins.length < 2) return t.ok(false, 'Os dois campos sumiram.'); const ok = ins.every(i => { const s = getComputedStyle(i); return parseFloat(s.borderTopWidth) > 0 && parseFloat(s.paddingLeft) >= 8 && Math.abs(i.offsetWidth - i.parentElement.clientWidth + parseFloat(getComputedStyle(i.parentElement).paddingLeft) + parseFloat(getComputedStyle(i.parentElement).paddingRight)) < 4; }); if (!ok) return t.ok(false, 'Os campos precisam de borda, padding e largura total.'); return t.ok(/focus(-visible)?:/.test(t.fonte('app/page.tsx')), 'Falta um estilo de foco (focus-visible:ring-2, por exemplo).'); }},
{t:'Crie o botão principal', d:'Botão azul ocupando a largura: <code>w-full rounded-lg bg-blue-600 py-2 font-semibold text-white hover:bg-blue-700</code>.', obs:'Passe o mouse no botão do preview para ver o <code>hover:</code> funcionando.',
check: async t => { await t.ir('/'); const b = t.$('button'); if (!b) return t.ok(false, 'Não achei o botão.'); const s = getComputedStyle(b); const transp = /rgba\(0,\s*0,\s*0,\s*0\)|transparent/.test(s.backgroundColor); return t.ok(!transp && /255,\s*255,\s*255|oklch\(1 0 0\)|oklch\(0\.98/.test(s.color) && /hover:/.test(t.fonte('app/page.tsx')), 'O botão precisa de fundo colorido, texto branco e um hover:.'); }},
{t:'Ponha um ícone do Lucide', d:'Importe <code>GraduationCap</code> de <code>lucide-react</code> e coloque-o acima do título com <code>className="size-10 text-blue-600"</code>.', obs:'O ícone é um SVG e herda a cor do texto: troque <code>text-blue-600</code> por outra cor para ver.',
check: async t => { await t.ir('/'); return t.ok(/from\s+["']lucide-react["']/.test(t.fonte('app/page.tsx')) && !!t.$('form svg'), 'Importe um ícone de lucide-react e use-o dentro do formulário.'); }},
{t:'Monte o cabeçalho do painel', d:'Abra <code>app/painel/page.tsx</code>. No <code>&lt;header&gt;</code>, use <code>flex items-center justify-between</code>, fundo branco, borda inferior e padding.', obs:'Com <code>justify-between</code> o nome fica na esquerda e o usuário na direita, seja qual for a largura.',
check: async t => { await t.ir('/painel'); const h = t.$('header'); if (!h) return t.ok(false, 'Não achei o <header> em /painel.'); const s = getComputedStyle(h); return t.ok(s.display === 'flex' && s.justifyContent === 'space-between' && parseFloat(s.paddingLeft) >= 8, 'O header precisa de flex, justify-between e padding.'); }},
{t:'Organize os cartões numa grade responsiva', d:'No <code>&lt;main&gt;</code> do painel: <code>grid grid-cols-1 gap-4 p-6 md:grid-cols-3</code>. Em cada <code>&lt;section&gt;</code>: <code>rounded-xl bg-white p-5 shadow-sm</code>. O número fica grande com <code>text-3xl font-bold</code>.', obs:'Use os botões <b>375</b> e <b>100%</b> do preview: uma coluna no celular, três no desktop.',
check: async t => { await t.ir('/painel'); const m = t.$('main'); if (!m) return t.ok(false, 'Não achei o <main> do painel.'); const s = getComputedStyle(m); if (s.display !== 'grid') return t.ok(false, 'O main precisa ser grid.'); if (!/(sm|md|lg):grid-cols-/.test(t.fonte('app/painel/page.tsx'))) return t.ok(false, 'Use um prefixo responsivo, como md:grid-cols-3.'); const sec = t.$$('main section'); return t.ok(sec.length >= 3 && sec.every(x => parseFloat(getComputedStyle(x).borderTopLeftRadius) > 0 && parseFloat(getComputedStyle(x).paddingLeft) >= 12), 'Os cartões precisam de cantos arredondados e padding.'); }}
],
quiz:[
{q:'Por que usar <code>next/font</code> em vez de um <code>&lt;link&gt;</code> para o Google Fonts?', ops:['Porque o link não funciona no Next','O Next baixa a fonte no build e serve do próprio site: sem pedido extra ao Google e sem o texto trocar de fonte depois de aparecer','Porque deixa a fonte em negrito','Porque é obrigatório usar Inter'], ok:1, exp:'A fonte vem junto com o site, com tamanho reservado, sem "piscar".'},
{q:'Quantos pixels de padding a classe <code>p-6</code> aplica?', ops:['6px','12px','24px','60px'], ok:2, exp:'A escala anda de 0,25rem (4px) por unidade: 6 × 4 = 24px.'},
{q:'O que <code>grid-cols-1 md:grid-cols-3</code> faz?', ops:['Três colunas no celular e uma no desktop','Uma coluna abaixo de 768px e três colunas de 768px para cima','Uma coluna só em tablets','Três colunas sempre'], ok:1, exp:'Tailwind é mobile first: sem prefixo vale para todas as larguras; md: vale de 768px para cima.'},
{q:'Num <code>flex</code> em linha, qual classe centraliza os filhos na <b>vertical</b>?', ops:['<code>justify-center</code>','<code>items-center</code>','<code>text-center</code>','<code>content-center</code>'], ok:1, exp:'Na linha, o eixo principal é horizontal (justify-*) e o eixo cruzado é vertical (items-*).'},
{q:'Qual combinação pinta o fundo de azul e o texto de branco?', ops:['<code>text-blue-600 bg-white</code>','<code>bg-blue-600 text-white</code>','<code>color-blue-600 font-white</code>','<code>blue-600 white</code>'], ok:1, exp:'bg- é fundo, text- é cor do texto.'},
{q:'Por que remover o contorno de foco sem substituir é um problema?', ops:['Deixa a página mais lenta','Quem navega pelo teclado não vê onde está','O Tailwind não permite','Quebra o TypeScript'], ok:1, exp:'O foco visível é o cursor de quem usa teclado ou leitor de tela. Use focus-visible:ring-2 no lugar.'},
{q:'Como você usa o ícone de calendário do Lucide num componente?', ops:['<code>&lt;img src="lucide/calendar.svg" /&gt;</code>','<code>import { CalendarCheck } from "lucide-react"</code> e <code>&lt;CalendarCheck /&gt;</code>','<code>&lt;i class="lucide-calendar"&gt;&lt;/i&gt;</code>','Copiando o SVG no globals.css'], ok:1, exp:'Cada ícone é um componente React exportado pelo pacote lucide-react.'},
{q:'Onde se acrescenta uma cor própria da marca no Tailwind 4?', ops:['No package.json','Em <code>@theme</code> dentro do globals.css','No next.config.ts','No layout.tsx'], ok:1, exp:'Variáveis como --color-marca dentro de @theme criam as classes bg-marca, text-marca etc.'},
{q:'Qual classe faz um elemento ocupar duas colunas de uma grade?', ops:['<code>grid-cols-2</code>','<code>col-span-2</code>','<code>w-2</code>','<code>span-2</code>'], ok:1, exp:'grid-cols-N fica no pai e define as colunas; col-span-N fica no filho.'}
],
prog:[
{t:'Do CSS para as utilitárias', enun:`Reescreva este alerta usando só classes do Tailwind, num componente <code>Alerta</code>:<pre class="t">.alerta { display: flex; align-items: center; gap: 12px; padding: 12px 16px;
  background: #fef3c7; color: #92400e; border: 1px solid #fcd34d; border-radius: 8px; }
.alerta strong { font-weight: 600; }</pre>`, dica:'12px = 3 na escala (gap-3, py-3), 16px = 4 (px-4). As cores ficam próximas de amber-100, amber-800 e amber-300. Coloque um ícone TriangleAlert.',
coment:'As cores da escala do Tailwind não batem exatamente com o hexadecimal original, e tudo bem: o ganho é a consistência com o resto do sistema.',
arq:[{n:'components/Alerta.tsx', c:`import { TriangleAlert } from "lucide-react";

export function Alerta() {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-amber-300 bg-amber-100 px-4 py-3 text-amber-800">
      <TriangleAlert className="size-5" />
      <p>
        <strong className="font-semibold">Atenção:</strong> 12 alunos com frequência abaixo de 75%.
      </p>
    </div>
  );
}
`}]},
{t:'Barra de navegação responsiva', enun:'Crie um <code>&lt;nav&gt;</code> com a marca à esquerda e os links Turmas, Boletim e Sair à direita. No celular, a marca fica em cima e os links embaixo; do <code>md</code> para cima, tudo numa linha só.', dica:'Comece com <code>flex flex-col gap-2</code> (celular) e acrescente <code>md:flex-row md:items-center md:justify-between</code>.',
coment:'O mesmo elemento muda de direção só com prefixos. Nenhuma media query escrita à mão.',
arq:[{n:'components/Navegacao.tsx', c:`import Link from "next/link";
import { GraduationCap } from "lucide-react";

export function Navegacao() {
  return (
    <nav className="flex flex-col gap-2 border-b bg-white px-6 py-3 md:flex-row md:items-center md:justify-between">
      <span className="flex items-center gap-2 font-semibold">
        <GraduationCap className="size-5 text-blue-600" /> Portal Acadêmico
      </span>
      <div className="flex gap-4 text-sm">
        <Link href="/turmas" className="hover:text-blue-600">Turmas</Link>
        <Link href="/boletim" className="hover:text-blue-600">Boletim</Link>
        <Link href="/login" className="text-red-600 hover:underline">Sair</Link>
      </div>
    </nav>
  );
}
`}]}
],
desafio:{titulo:'Turmas do semestre', rota:'/turmas', abrir:'app/turmas/page.tsx',
enun:`<p>Monte a tela <code>/turmas</code> do Portal Acadêmico, só com Tailwind:</p>
<p>Um cabeçalho com o título <b>Turmas</b> e um botão <b>Nova turma</b> com o ícone <code>Plus</code>. Abaixo, um campo de busca com o ícone <code>Search</code> e o placeholder <b>Buscar</b>.</p>
<p>Uma grade com quatro cartões de turma (disciplina, professor e vagas): uma coluna no celular, duas no tablet e quatro no desktop. As vagas aparecem num selo colorido: verde quando ainda há vagas e vermelho quando a turma está lotada.</p>`,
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
'app/turmas/page.tsx':`export default function Turmas() {
  return (
    <main>
      {/* seu código aqui */}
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
'app/turmas/page.tsx':`import { Plus, Search } from "lucide-react";

const turmas = [
  { disciplina: "Algoritmos", professor: "Prof. Jonas Lima", vagas: 8 },
  { disciplina: "Banco de Dados", professor: "Prof.ª Carla Melo", vagas: 0 },
  { disciplina: "Desenvolvimento Web", professor: "Prof. Rui Alves", vagas: 3 },
  { disciplina: "Estatística", professor: "Prof.ª Lia Souza", vagas: 0 },
];

export default function Turmas() {
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Turmas</h1>
        <button className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">
          <Plus className="size-4" /> Nova turma
        </button>
      </div>

      <label className="flex items-center gap-2 rounded-lg border bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-blue-500">
        <Search className="size-4 text-slate-400" />
        <input placeholder="Buscar" className="w-full outline-none" />
      </label>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {turmas.map((t) => (
          <article key={t.disciplina} className="space-y-2 rounded-xl bg-white p-4 shadow-sm">
            <h2 className="font-semibold">{t.disciplina}</h2>
            <p className="text-sm text-slate-600">{t.professor}</p>
            <span
              className={
                t.vagas > 0
                  ? "inline-block rounded-full bg-green-100 px-2 py-0.5 text-sm text-green-800"
                  : "inline-block rounded-full bg-red-100 px-2 py-0.5 text-sm text-red-800"
              }
            >
              {t.vagas > 0 ? \`\${t.vagas} vagas\` : "Lotada"}
            </span>
          </article>
        ))}
      </div>
    </main>
  );
}
`},
req:[
{t:'Título Turmas e botão Nova turma com ícone', check: async t => { await t.ir('/turmas'); const h = t.$('h1'); if (!h || !/turmas/i.test(h.textContent)) return t.ok(false, 'Falta o h1 "Turmas".'); const b = t.$$('button').find(x => /nova turma/i.test(x.textContent)); return t.ok(b && b.querySelector('svg'), 'O botão "Nova turma" precisa ter um ícone.'); }},
{t:'Campo de busca com ícone e placeholder Buscar', check: async t => { await t.ir('/turmas'); const i = t.$('input[placeholder="Buscar"]'); if (!i) return t.ok(false, 'Falta o input com placeholder "Buscar".'); let p = i.parentElement, achou = false; for (let k = 0; k < 3 && p; k++, p = p.parentElement) if (p.querySelector('svg')) { achou = true; break; } return t.ok(achou, 'Coloque o ícone Search junto do campo.'); }},
{t:'Quatro cartões numa grade', check: async t => { await t.ir('/turmas'); const g = t.$$('*').find(e => getComputedStyle(e).display === 'grid' && e.children.length >= 4); return t.ok(!!g, 'Use um elemento grid com pelo menos quatro cartões.'); }},
{t:'Grade responsiva: 1, 2 e 4 colunas', check: async t => { const f = t.fonte('app/turmas/page.tsx'); return t.ok(/grid-cols-1/.test(f) && /(sm|md):grid-cols-2/.test(f) && /(md|lg|xl):grid-cols-4/.test(f), 'Use grid-cols-1, sm: ou md:grid-cols-2 e lg:grid-cols-4.'); }},
{t:'Selos verde (com vagas) e vermelho (lotada)', check: async t => { await t.ir('/turmas'); const cores = new Set(t.$$('span').filter(s => s.textContent.trim()).map(s => getComputedStyle(s).backgroundColor).filter(c => !/rgba\(0,\s*0,\s*0,\s*0\)|transparent/.test(c))); const f = t.fonte('app/turmas/page.tsx'); return t.ok(cores.size >= 2 && /green|emerald/.test(f) && /red|rose/.test(f), 'Os selos precisam de fundo verde (com vagas) e vermelho (lotada).'); }},
{t:'Nenhum erro de TypeScript', check: async t => t.ok(t.erros().length === 0 && !t.temErroDeExecucao(), 'Ainda há erros na aba Problemas.')}
]},
projeto:{versao:'V1.0',
intro:`<p>Leve o visual para o academico-web: login estilizado, painel com cabeçalho e cartões. Ao final você terá a <b>V1.0</b>, a interface estática do sistema.</p>`,
passos:[
{t:'Instale o Lucide', cmd:`npm install lucide-react`},
{t:'Estilize a tela de login', d:'<p>Substitua <code>src/app/login/page.tsx</code>. Repare que o botão leva ao painel por um <code>Link</code>: o login de verdade chega na aula 20.</p>', arq:[{n:'src/app/login/page.tsx', c:`import Link from "next/link";
import { GraduationCap } from "lucide-react";

export default function Login() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow-lg">
        <div className="flex flex-col items-center gap-1">
          <GraduationCap className="size-10 text-blue-600" />
          <h1 className="text-2xl font-bold">Portal Acadêmico</h1>
          <p className="text-sm text-slate-500">Entre com sua conta</p>
        </div>
        <div className="space-y-1">
          <label htmlFor="email" className="text-sm font-medium">E-mail</label>
          <input id="email" type="email" className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500" />
        </div>
        <div className="space-y-1">
          <label htmlFor="senha" className="text-sm font-medium">Senha</label>
          <input id="senha" type="password" className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500" />
        </div>
        <Link href="/painel" className="block w-full rounded-lg bg-blue-600 py-2 text-center font-semibold text-white hover:bg-blue-700">
          Entrar
        </Link>
      </form>
    </main>
  );
}
`}]},
{t:'Crie o painel do coordenador', d:'<p>Novo arquivo em <code>src/app/painel/page.tsx</code>. Os números ainda são fixos; eles passam a vir do banco na unidade 5.</p>', arq:[{n:'src/app/painel/page.tsx', c:`import { GraduationCap, TriangleAlert, CalendarCheck, BookOpen } from "lucide-react";

export default function Painel() {
  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between border-b bg-white px-6 py-3">
        <strong className="flex items-center gap-2">
          <GraduationCap className="size-5 text-blue-600" /> Portal Acadêmico
        </strong>
        <span className="rounded-full bg-slate-200 px-3 py-1 text-sm">Ana</span>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm text-slate-500"><GraduationCap className="size-4" /> Alunos</p>
          <p className="mt-1 text-3xl font-bold">342</p>
        </section>
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm text-slate-500"><BookOpen className="size-4" /> Turmas</p>
          <p className="mt-1 text-3xl font-bold">18</p>
        </section>
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm text-slate-500"><TriangleAlert className="size-4 text-amber-500" /> Alunos em risco</p>
          <p className="mt-1 text-3xl font-bold text-amber-600">12</p>
        </section>
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm text-slate-500"><CalendarCheck className="size-4" /> Frequência média</p>
          <p className="mt-1 text-3xl font-bold">87%</p>
        </section>
      </main>
    </div>
  );
}
`}]},
{t:'Defina a cor da marca', d:'<p>Acrescente ao <code>globals.css</code> uma cor própria. Depois, se quiser, troque <code>blue-600</code> por <code>marca</code> nas telas.</p>', arq:[{n:'src/app/globals.css', c:`@import "tailwindcss";

@theme {
  --color-marca: #2563eb;
  --color-marca-escura: #1d4ed8;
}
`}]},
{t:'Teste no celular', d:'<p>No navegador, abra as ferramentas do desenvolvedor (F12) e ative o modo dispositivo (Ctrl + Shift + M). Confira o login e o painel em 375px, 768px e 1280px.</p>'},
{t:'Marque a versão', d:'<p>A V1.0 está pronta. Uma <b>tag</b> no Git marca esse ponto da história para você voltar a ele quando quiser.</p>', cmd:`git add .
git commit -m "Aula 02: login e painel com Tailwind"
git tag v1.0
git push --follow-tags`}
],
checklist:['<code>lucide-react</code> instalado','Login centralizado, com cartão, campos com foco visível e botão com hover','Painel com cabeçalho em <code>justify-between</code> e quatro cartões','Grade com 1, 2 e 4 colunas conforme a largura','Testado em 375px, 768px e 1280px','Tag <code>v1.0</code> enviada ao GitHub'],
commit:`git add .
git commit -m "Aula 02: interface estática V1.0"
git push`}
});
