/* Aula 28 (complementar) — Interface: tema, acessibilidade e shadcn/ui */
const CSS28 = `@import "tailwindcss";

/* dark: passa a valer quando houver a classe .dark no <html> (é o que o next-themes coloca) */
@custom-variant dark (&:where(.dark, .dark *));
`;
const PROVEDORES28 = `"use client";

import { ThemeProvider } from "next-themes";

// attribute="class": o next-themes põe class="dark" no <html> e guarda a escolha no localStorage
export function Provedores({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
      {children}
    </ThemeProvider>
  );
}
`;
const LAYOUT28 = `import type { Metadata } from "next";
import "./globals.css";
import { Provedores } from "./provedores";

export const metadata: Metadata = { title: "Configurações" };

// suppressHydrationWarning: o tema só é conhecido no navegador; o <html> muda depois de chegar
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className="bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Provedores>{children}</Provedores>
      </body>
    </html>
  );
}
`;
const UTILS28 = `import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Junta classes condicionais e resolve conflitos do Tailwind (a última ganha: "px-2 px-4" → "px-4")
export function cn(...entradas: ClassValue[]) {
  return twMerge(clsx(entradas));
}
`;
const BUTTON28 = `import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// Como o shadcn/ui gera: o código fica no seu projeto, para você editar
const variantes = cva(
  "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-blue-600 text-white hover:bg-blue-700",
        outline: "border border-slate-300 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800",
        ghost: "hover:bg-slate-100 dark:hover:bg-slate-800",
        destructive: "bg-red-600 text-white hover:bg-red-700",
      },
      size: { default: "h-9 px-4", sm: "h-8 px-3", icon: "size-9" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export function Button({
  className, variant, size, asChild = false, ...props
}: React.ComponentProps<"button"> & VariantProps<typeof variantes> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button"; // asChild: aplica o estilo no filho (um Link, por exemplo)
  return <Comp className={cn(variantes({ variant, size }), className)} {...props} />;
}
`;
const TEMA28_INI = `"use client";

// TODO (tarefas 1 e 2): alterne o tema com useTheme() do next-themes,
// e troque esta div por um <button> com aria-label.
export function BotaoTema() {
  return <div id="tema" className="cursor-pointer text-xl">🌙</div>;
}
`;
const TEMA28 = (comButton) => `"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
${comButton ? 'import { Button } from "@/components/ui/button";\n' : ''}
export function BotaoTema() {
  const { resolvedTheme, setTheme } = useTheme();
  const escuro = resolvedTheme === "dark";
  // Só ícone: o aria-label dá o nome que o leitor de tela anuncia
  return (
${comButton ? `    <Button id="tema" variant="ghost" size="icon" aria-label="Alternar tema" onClick={() => setTheme(escuro ? "light" : "dark")}>
      {escuro ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </Button>` : `    <button id="tema" aria-label="Alternar tema" onClick={() => setTheme(escuro ? "light" : "dark")} className="rounded-md p-2 hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-slate-800">
      {escuro ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </button>`}
  );
}
`;
const PAG28_INI = `"use client";

import { useState } from "react";
import { BotaoTema } from "@/components/BotaoTema";

export default function Configuracoes() {
  const [salvo, setSalvo] = useState(false);

  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <div className="flex items-center justify-between">
        <div className="text-2xl font-bold">Configurações</div>
        <BotaoTema />
      </div>
      <div className="cartao space-y-3 rounded-xl bg-white p-5 shadow-sm">
        <div>
          <span className="text-sm">Nome exibido</span>
          <input defaultValue="Ana Beatriz" className="w-full rounded border px-3 py-2 outline-none" />
        </div>
        <div>
          <span className="text-sm">E-mail para avisos</span>
          <input type="email" defaultValue="ana@profjon.com.br" className="w-full rounded border px-3 py-2 outline-none" />
        </div>
        <div onClick={() => setSalvo(true)} className="cursor-pointer rounded bg-blue-600 px-4 py-2 text-center text-white">Salvar</div>
        {salvo && <div className="text-sm text-green-700">Preferências salvas.</div>}
      </div>
    </main>
  );
}
`;
const PAG28 = `"use client";

import { useId, useState } from "react";
import { BotaoTema } from "@/components/BotaoTema";
import { Button } from "@/components/ui/button";

const campo = "w-full rounded-md border border-slate-300 bg-white px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-800";

export default function Configuracoes() {
  const [mensagem, setMensagem] = useState("");
  const idNome = useId(), idEmail = useId();

  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Configurações</h1>
        <BotaoTema />
      </div>
      <form
        onSubmit={(e) => { e.preventDefault(); setMensagem("Preferências salvas."); }}
        className="cartao space-y-3 rounded-xl bg-white p-5 shadow-sm dark:bg-slate-900"
      >
        <div className="space-y-1">
          <label htmlFor={idNome} className="text-sm font-medium">Nome exibido</label>
          <input id={idNome} defaultValue="Ana Beatriz" className={campo} />
        </div>
        <div className="space-y-1">
          <label htmlFor={idEmail} className="text-sm font-medium">E-mail para avisos</label>
          <input id={idEmail} type="email" defaultValue="ana@profjon.com.br" className={campo} />
        </div>
        <Button type="submit">Salvar</Button>
        {/* Sempre na página: quando o texto muda, o leitor de tela anuncia */}
        <p role="status" className="text-sm text-green-700 dark:text-green-400">{mensagem}</p>
      </form>
    </main>
  );
}
`;
const OF28 = Object.assign({}, BASE7);
const OF28_INI = Object.assign({}, OF28, {'components/BotaoTema.tsx':TEMA28_INI, 'app/page.tsx':PAG28_INI});
const OF28_SOL = Object.assign({}, OF28, {'app/globals.css':CSS28, 'app/provedores.tsx':PROVEDORES28, 'app/layout.tsx':LAYOUT28, 'components/BotaoTema.tsx':TEMA28(true), 'app/page.tsx':PAG28, 'lib/utils.ts':UTILS28, 'components/ui/button.tsx':BUTTON28});

/* Desafio: diálogo de confirmação */
const DIALOG28 = `"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

// Como o shadcn/ui: o Radix cuida do foco preso, do Esc, do aria-* e de devolver o foco ao fechar
export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogContent({ className, children, ...props }: React.ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50" />
      <DialogPrimitive.Content
        className={cn("fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 space-y-4 rounded-xl bg-white p-6 shadow-lg dark:bg-slate-900 dark:text-slate-100", className)}
        {...props}
      >
        {children}
        <DialogPrimitive.Close aria-label="Fechar" className="absolute right-3 top-3 rounded p-1 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-slate-800">
          <X className="size-4" aria-hidden="true" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title className={cn("text-lg font-semibold", className)} {...props} />;
}

export function DialogDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description className={cn("text-sm text-slate-600 dark:text-slate-400", className)} {...props} />;
}
`;
const MATRICULAS28 = `"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const INICIAIS = ["Algoritmos", "Banco de Dados", "Desenvolvimento Web"];

export default function Matriculas() {
  const [lista, setLista] = useState(INICIAIS);
  const [mensagem, setMensagem] = useState("");

  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <h1 className="text-2xl font-bold">Minhas matrículas</h1>
      <ul className="divide-y rounded-xl bg-white shadow-sm dark:bg-slate-900">
        {lista.map((d) => (
          <li key={d} className="matricula flex items-center justify-between px-4 py-2">
            <span>{d}</span>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="cancelar">Cancelar matrícula</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogTitle>Cancelar matrícula em {d}?</DialogTitle>
                <DialogDescription>Você perde a vaga e precisará pedir de novo à coordenação.</DialogDescription>
                <div className="flex justify-end gap-2">
                  <DialogClose asChild><Button variant="outline">Voltar</Button></DialogClose>
                  <DialogClose asChild>
                    <Button variant="destructive" className="confirmar" onClick={() => { setLista((l) => l.filter((x) => x !== d)); setMensagem("Matrícula em " + d + " cancelada."); }}>
                      Cancelar matrícula
                    </Button>
                  </DialogClose>
                </div>
              </DialogContent>
            </Dialog>
          </li>
        ))}
      </ul>
      <p role="status" className="text-sm text-green-700 dark:text-green-400">{mensagem}</p>
    </main>
  );
}
`;
const MATRICULAS28_INI = `"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

const INICIAIS = ["Algoritmos", "Banco de Dados", "Desenvolvimento Web"];

// Desafio: troque o confirm() do navegador por um diálogo acessível (components/ui/dialog.tsx, com Radix)
export default function Matriculas() {
  const [lista, setLista] = useState(INICIAIS);

  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <h1 className="text-2xl font-bold">Minhas matrículas</h1>
      <ul className="divide-y rounded-xl bg-white shadow-sm dark:bg-slate-900">
        {lista.map((d) => (
          <li key={d} className="matricula flex items-center justify-between px-4 py-2">
            <span>{d}</span>
            <Button variant="outline" size="sm" className="cancelar" onClick={() => { if (window.confirm("Cancelar " + d + "?")) setLista((l) => l.filter((x) => x !== d)); }}>
              Cancelar matrícula
            </Button>
          </li>
        ))}
      </ul>
    </main>
  );
}
`;
const D28 = Object.assign({}, OF28_SOL, {'app/layout.tsx':LAYOUT28.replace('title: "Configurações"', 'title: "Matrículas"')});

/* Labs */
const LAB28_TEMA = Object.assign({}, BASE7, {'app/globals.css':CSS28, 'app/provedores.tsx':PROVEDORES28, 'app/layout.tsx':LAYOUT28, 'components/BotaoTema.tsx':TEMA28(false), 'app/page.tsx':`import { BotaoTema } from "@/components/BotaoTema";

export default function Pagina() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Boletim</h1>
        <BotaoTema />
      </div>
      <section className="rounded-xl bg-white p-5 shadow-sm dark:bg-slate-900">
        <p className="text-slate-600 dark:text-slate-400">Algoritmos</p>
        <p className="text-3xl font-bold text-blue-700 dark:text-blue-400">7,8</p>
      </section>
    </main>
  );
}
`});
const LAB28_A11Y = Object.assign({}, BASE7, {'app/page.tsx':`"use client";

import { useState } from "react";
import { Bell } from "lucide-react";

export default function Pagina() {
  const [aviso, setAviso] = useState("");
  return (
    <>
      {/* Pular para o conteúdo: o primeiro Tab da página */}
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:rounded focus:bg-white focus:px-3 focus:py-2">Pular para o conteúdo</a>
      <header className="flex items-center justify-between border-b bg-white px-6 py-3">
        <nav aria-label="Principal" className="flex gap-4 text-sm">
          <a href="#" aria-current="page" className="font-semibold">Início</a>
          <a href="#">Turmas</a>
          <a href="#">Boletim</a>
        </nav>
        <button aria-label="Avisos (2 novos)" className="rounded-md p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
          <Bell aria-hidden="true" />
        </button>
      </header>
      <main id="conteudo" className="mx-auto max-w-md space-y-4 p-6">
        <h1 className="text-2xl font-bold">Lançar falta</h1>
        <form onSubmit={(e) => { e.preventDefault(); setAviso("Falta registrada para Ana Beatriz."); }} className="space-y-3">
          <div className="space-y-1">
            <label htmlFor="aluno" className="text-sm font-medium">Aluno</label>
            <select id="aluno" className="w-full rounded-md border px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
              <option>Ana Beatriz</option><option>Bruno Costa</option>
            </select>
          </div>
          <button className="rounded-md bg-blue-600 px-4 py-2 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2">Registrar</button>
          <p role="status" className="text-sm text-green-700">{aviso}</p>
        </form>
      </main>
    </>
  );
}
`});
const LAB28_SHADCN = Object.assign({}, BASE7, {'app/globals.css':CSS28, 'lib/utils.ts':UTILS28, 'components/ui/button.tsx':BUTTON28, 'components/ui/dialog.tsx':DIALOG28, 'app/page.tsx':`"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function Pagina() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <div className="flex flex-wrap gap-2">
        <Button>Padrão</Button>
        <Button variant="outline">Contorno</Button>
        <Button variant="ghost">Fantasma</Button>
        <Button variant="destructive">Excluir</Button>
        <Button size="icon" aria-label="Novo aviso"><Plus aria-hidden="true" /></Button>
        <Button asChild variant="outline"><Link href="/">Um Link com cara de botão</Link></Button>
      </div>
      <Dialog>
        <DialogTrigger asChild><Button>Abrir diálogo</Button></DialogTrigger>
        <DialogContent>
          <DialogTitle>Publicar aviso?</DialogTitle>
          <DialogDescription>Todos os alunos da turma serão avisados. Use Tab: o foco fica preso aqui dentro. Esc fecha.</DialogDescription>
          <div className="flex justify-end gap-2">
            <DialogClose asChild><Button variant="outline">Cancelar</Button></DialogClose>
            <DialogClose asChild><Button>Publicar</Button></DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
`});

MODS.push({
id:'interface', n:28, u:7, curto:'Tema, acessibilidade e shadcn',
titulo:'Interface: tema, acessibilidade e shadcn/ui',
sub:'Modo escuro com next-themes, HTML semântico, teclado, ARIA, shadcn/ui e Radix',
slides:[
{t:'Como fazer uma interface para todos?', h:`
<div class="problema"><b>O problema</b>A tela de configurações funciona com mouse, num monitor claro. Mas o "Salvar" é uma <code>div</code>: quem usa só o teclado não chega nele. Os campos não têm rótulo: o leitor de tela anuncia "editar texto" sem dizer qual. Não há modo escuro, e cada tela tem um botão de um jeito.</div>
<p class="lead">Uma interface profissional é <b>consistente</b> (os mesmos componentes em todo lugar), <b>acessível</b> (teclado, leitor de tela, contraste) e respeita a preferência de quem usa (tema claro ou escuro).</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>criar o modo escuro com Tailwind e <code>next-themes</code>;</li>
<li>usar HTML semântico, rótulos e foco visível;</li>
<li>aplicar ARIA só onde o HTML não resolve;</li>
<li>testar a acessibilidade com teclado e ferramentas;</li>
<li>usar o shadcn/ui: componentes copiados para o projeto, feitos com Radix, <code>cva</code> e <code>cn</code>.</li></ul></div>`},
{t:'Modo escuro com Tailwind', h:`
<pre class="t">/* app/globals.css: dark: vale quando o &lt;html&gt; tiver a classe .dark */
@import "tailwindcss";
@custom-variant dark (&amp;:where(.dark, .dark *));</pre>
<pre class="t">&lt;body className="bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100"&gt;
&lt;section className="bg-white dark:bg-slate-900"&gt;</pre>
<pre class="t">// app/provedores.tsx ("use client")
import { ThemeProvider } from "next-themes";
&lt;ThemeProvider attribute="class" defaultTheme="system" enableSystem&gt;{children}&lt;/ThemeProvider&gt;

// em qualquer Client Component
const { resolvedTheme, setTheme } = useTheme();
setTheme(resolvedTheme === "dark" ? "light" : "dark");</pre>
<div class="cards">
<div class="card"><b>Sem o next-themes</b>O padrão do Tailwind já segue o sistema (<code>prefers-color-scheme</code>). A classe serve para o usuário escolher.</div>
<div class="card"><b>suppressHydrationWarning</b>No <code>&lt;html&gt;</code>: o servidor não sabe o tema; o next-themes põe a classe antes de a página aparecer, sem "piscar" branco.</div>
<div class="card"><b>Ícone do botão</b>No servidor, <code>resolvedTheme</code> é <code>undefined</code>. Se o ícone "pular", mostre-o só depois de montar.</div>
</div>`},
{t:'Experimente: tema', rota:'/', h:`
<p>Clique na lua. Veja no inspetor a classe <code>dark</code> no <code>&lt;html&gt;</code> e o <code>localStorage</code> com a chave <code>theme</code>. Troque <code>defaultTheme="light"</code> por <code>"system"</code>.</p>`,
arq:ARQS7(LAB28_TEMA)},
{t:'Acessibilidade: por onde começar', h:`
<p>No Brasil, a Lei Brasileira de Inclusão (13.146/2015) exige sites acessíveis; a referência técnica é a WCAG. Quase tudo começa no <b>HTML certo</b>:</p>
<table class="cmp"><tr><th>Em vez de</th><th>Use</th><th>Por quê</th></tr>
<tr><td><code>&lt;div onClick&gt;</code></td><td><code>&lt;button&gt;</code></td><td>Recebe foco, funciona com Enter e Espaço, é anunciado como botão</td></tr>
<tr><td><code>&lt;div&gt;</code> com texto grande</td><td><code>&lt;h1&gt;</code>…<code>&lt;h3&gt;</code></td><td>Leitores de tela navegam pelos títulos</td></tr>
<tr><td>Texto acima do campo</td><td><code>&lt;label htmlFor&gt;</code></td><td>O campo ganha nome; clicar no rótulo foca o campo</td></tr>
<tr><td>Divs soltas</td><td><code>&lt;header&gt;</code>, <code>&lt;nav&gt;</code>, <code>&lt;main&gt;</code>, <code>&lt;form&gt;</code></td><td>Regiões que dá para pular direto</td></tr>
<tr><td><code>onClick</code> no Salvar</td><td><code>&lt;form onSubmit&gt;</code></td><td>Enter no campo também envia</td></tr></table>`},
{t:'Teclado, foco e ARIA', h:`
<div class="cards">
<div class="card"><b>Foco visível</b>Nunca <code>outline-none</code> sozinho. Troque por <code>focus-visible:ring-2</code>: o anel aparece no Tab, não no clique.</div>
<div class="card"><b>Ordem</b>A ordem do Tab é a do HTML. Evite <code>tabIndex</code> positivo.</div>
<div class="card"><b>Pular para o conteúdo</b>Um link escondido (<code>sr-only focus:not-sr-only</code>) como primeiro item da página.</div>
</div>
<p><b>ARIA</b>, a primeira regra: se o HTML resolve, não use ARIA. Os casos comuns:</p>
<table class="cmp"><tr><th>Atributo</th><th>Quando</th></tr>
<tr><td><code>aria-label="Alternar tema"</code></td><td>Botão só com ícone (e o ícone com <code>aria-hidden</code>)</td></tr>
<tr><td><code>role="status"</code> (ou <code>aria-live="polite"</code>)</td><td>Mensagem que aparece depois de uma ação: o leitor anuncia. O elemento já deve existir antes</td></tr>
<tr><td><code>aria-current="page"</code></td><td>Item ativo do menu (aula 05)</td></tr>
<tr><td><code>aria-expanded</code>, <code>aria-invalid</code>, <code>aria-describedby</code></td><td>Menus que abrem, campo com erro e o texto do erro</td></tr></table>`},
{t:'Experimente: navegue só com o teclado', rota:'/', h:`
<p>Clique no preview e use <b>Tab</b>: o primeiro foco é o "Pular para o conteúdo". Veja o anel de foco em cada controle, o nome do botão do sino (inspetor → Accessibility) e envie o formulário com Enter.</p>`,
arq:ARQS7(LAB28_A11Y)},
{t:'Testar a acessibilidade', h:`
<div class="cards">
<div class="card"><b>Só teclado</b>Desligue o mouse por 2 minutos: dá para fazer tudo? Dá para ver onde está o foco?</div>
<div class="card"><b>Leitor de tela</b>NVDA (Windows, gratuito), VoiceOver (Mac e iPhone), TalkBack (Android).</div>
<div class="card"><b>Ferramentas</b>Lighthouse (aba Acessibilidade), extensão axe DevTools, e o <code>eslint-plugin-jsx-a11y</code>, que já vem no <code>eslint-config-next</code>.</div>
<div class="card"><b>Nos testes</b>Playwright com <code>getByRole("button", { name: "Salvar" })</code> (aula 23) só acha o que é acessível. Um teste que passa já prova nome e papel corretos.</div>
</div>
<div class="free">Contraste: texto normal precisa de 4,5:1 com o fundo. <code>text-slate-400</code> sobre branco não passa; <code>text-slate-600</code> passa. O DevTools mostra a razão ao inspecionar uma cor.</div>`},
{t:'shadcn/ui: componentes que ficam no seu código', h:`
<pre class="t">npx shadcn@latest init           # cria components.json, lib/utils.ts e as variáveis de cor
npx shadcn@latest add button dialog input label</pre>
<div class="cards">
<div class="card"><b>Não é uma dependência</b>O comando <b>copia</b> o código para <code>components/ui/</code>. Você edita à vontade: é seu.</div>
<div class="card"><b>Radix por baixo</b>Dialog, Dropdown, Tabs… vêm do Radix: foco preso, Esc, setas e atributos ARIA já resolvidos.</div>
<div class="card"><b>cva e cn</b><code>cva</code> declara variantes (<code>variant</code>, <code>size</code>); <code>cn</code> junta classes resolvendo conflitos do Tailwind.</div>
</div>
<pre class="t">&lt;Button variant="outline" size="sm"&gt;Cancelar&lt;/Button&gt;
&lt;Button asChild&gt;&lt;Link href="/turmas"&gt;Turmas&lt;/Link&gt;&lt;/Button&gt;   // asChild: o estilo vai para o Link</pre>
<div class="free">É a mesma ideia da aula 03 (Botao com mapa de variantes), com ferramentas que escalam para dezenas de componentes.</div>`},
{t:'Experimente: Button e Dialog', rota:'/', h:`
<p>Os botões usam as variantes. Abra o diálogo e aperte Tab: o foco circula só dentro dele. Esc fecha e o foco volta para o botão que abriu. Ative o tema escuro no inspetor (classe <code>dark</code> no <code>html</code>) e veja o diálogo mudar.</p>`,
arq:ARQS7(LAB28_SHADCN)},
{t:'Tema e componentes juntos', h:`
<p>O <code>shadcn init</code> cria variáveis de cor no CSS (<code>--background</code>, <code>--primary</code>…), com valores para o claro e para o <code>.dark</code>. Os componentes usam <code>bg-background</code>, <code>text-primary</code>: trocar a identidade visual é mudar as variáveis num lugar só.</p>
<pre class="t">:root  { --primary: oklch(0.55 0.2 260); }
.dark  { --primary: oklch(0.7 0.15 260); }
@theme inline { --color-primary: var(--primary); }   /* vira bg-primary, text-primary… */</pre>
<div class="free">Nesta aula usamos as cores do Tailwind direto (<code>bg-blue-600 dark:…</code>) para ficar visível; num projeto grande, as variáveis evitam repetir <code>dark:</code> em cada classe.</div>`}
],
resumo:['Modo escuro: <code>@custom-variant dark</code> + classes <code>dark:</code> + <code>next-themes</code> com <code>attribute="class"</code>.','<code>suppressHydrationWarning</code> no <code>&lt;html&gt;</code>, porque o tema só é conhecido no navegador.','HTML semântico primeiro: <code>button</code>, títulos, <code>label</code>, <code>form</code>, regiões.','Foco visível com <code>focus-visible:</code>; nada de <code>outline-none</code> sozinho.','ARIA só onde o HTML não resolve: <code>aria-label</code> em botões de ícone, <code>role="status"</code> para mensagens.','shadcn/ui copia componentes (Radix + <code>cva</code> + <code>cn</code>) para o seu projeto.'],
oficinaIntro:`<p>A tela de configurações funciona com o mouse e só no tema claro. Deixe-a acessível, com modo escuro e com o <code>Button</code> do shadcn/ui. Os pacotes <code>next-themes</code>, <code>clsx</code>, <code>tailwind-merge</code>, <code>class-variance-authority</code> e <code>@radix-ui/react-slot</code> já estão disponíveis.</p>`,
oficina:{rota:'/', abrir:'app/page.tsx', arquivos:OF28_INI, sol:OF28_SOL},
pratica:[
{t:'Modo escuro', d:'Em <code>globals.css</code>, <code>@custom-variant dark (&amp;:where(.dark, .dark *));</code>. Crie <code>app/provedores.tsx</code> com o <code>ThemeProvider</code> do <code>next-themes</code> (<code>attribute="class"</code>, <code>defaultTheme="light"</code>) e use-o no layout (com <code>suppressHydrationWarning</code> no <code>&lt;html&gt;</code>). O <code>#tema</code> alterna com <code>useTheme()</code>, e o corpo e o cartão (<code>.cartao</code>) ganham classes <code>dark:</code>.', obs:'O next-themes guarda a escolha no localStorage (chave <code>theme</code>).',
check: async t => { if (!/@custom-variant\s+dark/.test(t.fonte('app/globals.css'))) return t.ok(false, 'Acrescente @custom-variant dark ao globals.css.'); try { localStorage.removeItem('theme'); document.documentElement.classList.remove('dark'); } catch (e) {} await t.remontar(); await t.esperar(() => t.$('#tema') && t.$('.cartao'), 4000); const antes = getComputedStyle(t.$('.cartao')).backgroundColor; t.$('#tema').click(); await t.espera(300); const escuro = document.documentElement.classList.contains('dark'); const depois = getComputedStyle(t.$('.cartao')).backgroundColor; t.$('#tema').click(); await t.espera(200); return t.ok(escuro && antes !== depois, !escuro ? 'Clicar em #tema deve pôr a classe dark no <html> (use o ThemeProvider com attribute="class").' : 'O cartão (.cartao) precisa de uma cor dark:bg-… diferente.'); }},
{t:'Botão de tema acessível', d:'Troque a <code>div</code> do <code>BotaoTema</code> por um <code>&lt;button id="tema" aria-label="Alternar tema"&gt;</code> com os ícones <code>Moon</code>/<code>Sun</code> do lucide-react (com <code>aria-hidden="true"</code>).', obs:'Sem o <code>aria-label</code>, o leitor de tela anunciaria só "botão".',
check: async t => { await t.esperar(() => t.$('#tema'), 3000); const b = t.$('#tema'); return t.ok(b && b.tagName === 'BUTTON' && /alternar tema/i.test(b.getAttribute('aria-label') || '') && !!b.querySelector('svg[aria-hidden="true"]'), 'O #tema deve ser um <button> com aria-label="Alternar tema" e o ícone com aria-hidden.'); }},
{t:'Título, formulário e botão de verdade', d:'O título vira <code>&lt;h1&gt;</code>. Os campos e o Salvar vão para um <code>&lt;form onSubmit&gt;</code> (com <code>e.preventDefault()</code>), e o Salvar vira <code>&lt;button type="submit"&gt;</code>.', obs:'Agora Enter dentro de um campo também salva.',
check: async t => { await t.esperar(() => t.$('input'), 3000); const h1 = t.$('h1'); const b = t.$$('button').find(x => /Salvar/.test(x.textContent)); if (!h1 || !/Configurações/.test(h1.textContent)) return t.ok(false, 'O título "Configurações" deve ser um <h1>.'); if (!b || !b.closest('form')) return t.ok(false, 'O Salvar deve ser um <button> dentro de um <form>.'); t.$('input').closest('form').requestSubmit(); await t.espera(200); return t.ok(/Preferências salvas/.test(t.texto()), 'Enviar o formulário deve mostrar "Preferências salvas."'); }},
{t:'Rótulos ligados aos campos', d:'Troque os <code>&lt;span&gt;</code> por <code>&lt;label htmlFor={id}&gt;</code> e dê o mesmo <code>id</code> a cada campo (use <code>useId()</code>).', obs:'Clique no rótulo: o campo recebe o foco.',
check: async t => { await t.esperar(() => t.$$('input').length === 2, 3000); const ins = t.$$('input'); const ok = ins.every(i => i.labels && i.labels.length > 0); return t.ok(ok && /Nome exibido/.test(ins[0].labels[0].textContent) && /E-mail/.test(ins[1].labels[0].textContent), 'Cada campo precisa de um <label htmlFor> com o texto certo.'); }},
{t:'Foco visível', d:'Tire o <code>outline-none</code> solto: campos e botões usam <code>focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500</code>.', obs:'Use Tab no preview e veja o anel.',
check: async t => { await t.esperar(() => t.$$('input').length === 2, 3000); const els = [...t.$$('input'), ...t.$$('button')]; const sem = els.filter(e => !/focus-visible:ring/.test(e.className) || (/(^|\s)outline-none/.test(e.className) && !/focus-visible:outline-none/.test(e.className))); return t.ok(sem.length === 0, sem.length + ' controle(s) sem foco visível: ' + sem.map(e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '')).join(', ') + '.'); }},
{t:'Mensagem anunciada', d:'A confirmação fica num <code>&lt;p role="status"&gt;</code> que existe <b>sempre</b> (vazio no começo) e recebe o texto "Preferências salvas." ao enviar.', obs:'Se o elemento só aparece junto com o texto, alguns leitores de tela não anunciam.',
check: async t => { await t.remontar(); await t.esperar(() => t.$('input'), 3000); const st = t.$('[role=status]'); if (!st) return t.ok(false, 'Antes de salvar já deve existir um elemento com role="status".'); const vazio = st.textContent.trim() === ''; t.$('input').closest('form').requestSubmit(); await t.espera(200); return t.ok(vazio && /Preferências salvas/.test(t.$('[role=status]').textContent), 'O role="status" começa vazio e mostra "Preferências salvas." depois de enviar.'); }},
{t:'Button do shadcn/ui', d:'Crie <code>lib/utils.ts</code> com <code>cn()</code> (<code>clsx</code> + <code>tailwind-merge</code>) e <code>components/ui/button.tsx</code> com <code>cva</code> (variantes <code>default</code>, <code>outline</code>, <code>ghost</code> e tamanhos <code>default</code>, <code>sm</code>, <code>icon</code>) e <code>asChild</code> com o <code>Slot</code> do Radix. Use-o no Salvar e no <code>BotaoTema</code> (<code>variant="ghost" size="icon"</code>).', obs:'No seu projeto, <code>npx shadcn@latest add button</code> gera um arquivo parecido.',
check: async t => { const u = t.fonte('lib/utils.ts'), b = t.fonte('components/ui/button.tsx'); if (!/twMerge/.test(u) || !/clsx/.test(u)) return t.ok(false, 'lib/utils.ts deve exportar cn() com clsx e twMerge.'); if (!/cva\(/.test(b) || !/ghost/.test(b) || !/Slot/.test(b)) return t.ok(false, 'O button.tsx precisa de cva com a variante ghost e do Slot (asChild).'); const usa = /<Button/.test(t.fonte('app/page.tsx')) && /<Button[^>]*variant="ghost"/.test(t.fonte('components/BotaoTema.tsx')); await t.esperar(() => t.$('#tema'), 3000); return t.ok(usa && /size-9/.test(t.$('#tema').className), 'Use <Button> no Salvar e <Button variant="ghost" size="icon"> no BotaoTema.'); }}
],
quiz:[
{q:'O que <code>@custom-variant dark (&amp;:where(.dark, .dark *))</code> muda?', ops:['Deixa tudo escuro','As classes dark: passam a depender da classe .dark no html, e não só da preferência do sistema','Instala o next-themes','Cria variáveis de cor'], ok:1, exp:'É o que permite ao usuário escolher o tema com um botão.'},
{q:'Por que <code>suppressHydrationWarning</code> no <code>&lt;html&gt;</code>?', ops:['Para esconder todos os erros','Porque o tema só é conhecido no navegador e a classe do html muda depois do HTML do servidor','Para o Tailwind funcionar','É obrigatório no Next'], ok:1, exp:'Vale só para os atributos daquele elemento: não esconde outros problemas.'},
{q:'Qual é o problema de <code>&lt;div onClick={salvar}&gt;Salvar&lt;/div&gt;</code>?', ops:['Nenhum','Não recebe foco pelo Tab, não funciona com Enter e não é anunciado como botão','Fica lento','O Tailwind não estiliza'], ok:1, exp:'Use button: teclado e leitor de tela já vêm prontos.'},
{q:'Um botão só com o ícone de sino precisa de:', ops:['Nada','aria-label com o que ele faz (e o ícone com aria-hidden)','role="img"','tabIndex={-1}'], ok:1, exp:'Sem texto visível, o aria-label dá o nome acessível.'},
{q:'O que <code>focus-visible:ring-2</code> faz de melhor que <code>focus:ring-2</code>?', ops:['Nada','Mostra o anel quando o foco vem do teclado, não ao clicar com o mouse','É mais rápido','Funciona no celular'], ok:1, exp:'Quem usa teclado vê onde está; quem clica não vê um anel "sobrando".'},
{q:'O que o shadcn/ui é?', ops:['Uma biblioteca instalada no node_modules','Uma coleção de componentes que o comando copia para o seu projeto, feitos com Radix e Tailwind','Um framework CSS','Um tema do VS Code'], ok:1, exp:'O código fica em components/ui e é seu para editar.'},
{q:'O Dialog do Radix (usado pelo shadcn) já cuida de:', ops:['Buscar dados','Prender o foco, fechar com Esc, devolver o foco e os atributos ARIA','Salvar no banco','Gerar o tema escuro'], ok:1, exp:'É o trabalho mais difícil de acertar à mão num modal.'}
],
prog:[
{t:'Erro de formulário acessível', enun:'No campo de e-mail, mostre o erro "Informe um e-mail válido." de forma acessível: o campo com <code>aria-invalid</code>, ligado à mensagem por <code>aria-describedby</code>, e o foco volta para ele quando o envio falhar.', dica:'<code>&lt;input aria-invalid={!!erro} aria-describedby={erro ? "erro-email" : undefined} ref={ref} /&gt;</code> e <code>&lt;p id="erro-email"&gt;{erro}&lt;/p&gt;</code>; no submit inválido, <code>ref.current?.focus()</code>.',
coment:'O leitor de tela, ao focar o campo, lê o rótulo, "inválido" e a mensagem ligada pelo aria-describedby.',
arq:ARQS7(Object.assign({}, BASE7, {'app/page.tsx':`"use client";

import { useRef, useState } from "react";

export default function Pagina() {
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState("");
  const ref = useRef<HTMLInputElement>(null);

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email"));
    if (!/^\\S+@\\S+\\.\\S+$/.test(email)) {
      setErro("Informe um e-mail válido.");
      setOk("");
      ref.current?.focus(); // leva quem usa teclado direto ao problema
      return;
    }
    setErro("");
    setOk("E-mail salvo.");
  }

  return (
    <main className="mx-auto max-w-sm p-6">
      <form onSubmit={enviar} noValidate className="space-y-2">
        <label htmlFor="email" className="text-sm font-medium">E-mail para avisos</label>
        <input
          ref={ref} id="email" name="email" defaultValue="ana@"
          aria-invalid={!!erro} aria-describedby={erro ? "erro-email" : undefined}
          className={"w-full rounded-md border px-3 py-2 focus-visible:outline-none focus-visible:ring-2 " + (erro ? "border-red-500 focus-visible:ring-red-500" : "focus-visible:ring-blue-500")}
        />
        {erro && <p id="erro-email" className="text-sm text-red-700">{erro}</p>}
        <button className="rounded-md bg-blue-600 px-4 py-2 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2">Salvar</button>
        <p role="status" className="text-sm text-green-700">{ok}</p>
      </form>
    </main>
  );
}
`}))},
{t:'Variante nova no Button', enun:'Acrescente ao <code>Button</code> a variante <code>success</code> (verde) e o tamanho <code>lg</code>, e mostre os dois juntos.', dica:'Dentro de <code>variants.variant</code>: <code>success: "bg-green-600 text-white hover:bg-green-700"</code>; em <code>size</code>: <code>lg: "h-11 px-6 text-base"</code>. O TypeScript passa a aceitar <code>variant="success"</code> sozinho, pelo <code>VariantProps</code>.',
coment:'Com <code>cva</code>, a variante nova vale para todos os botões do projeto, com autocompletar.',
arq:ARQS7(Object.assign({}, BASE7, {'lib/utils.ts':UTILS28, 'components/ui/button.tsx':BUTTON28.replace('destructive: "bg-red-600 text-white hover:bg-red-700",', 'destructive: "bg-red-600 text-white hover:bg-red-700",\n        success: "bg-green-600 text-white hover:bg-green-700",').replace('icon: "size-9" }', 'icon: "size-9", lg: "h-11 px-6 text-base" }'), 'app/page.tsx':`import { Button } from "@/components/ui/button";

export default function Pagina() {
  return (
    <main className="flex gap-2 p-8">
      <Button variant="success" size="lg">Matrícula confirmada</Button>
      <Button variant="outline" size="lg">Ver comprovante</Button>
    </main>
  );
}
`}))}
],
desafio:{titulo:'Diálogo de confirmação acessível', rota:'/', abrir:'components/ui/dialog.tsx',
enun:`<p>Cancelar uma matrícula hoje usa o <code>window.confirm()</code> do navegador: feio, sem tema escuro e sem explicação. Crie em <code>components/ui/dialog.tsx</code> os componentes do diálogo no estilo shadcn/ui, com <code>@radix-ui/react-dialog</code>: <code>Dialog</code>, <code>DialogTrigger</code>, <code>DialogContent</code> (com <code>Portal</code>, <code>Overlay</code>, botão de fechar e classes <code>dark:</code>), <code>DialogTitle</code>, <code>DialogDescription</code> e <code>DialogClose</code>.</p>
<p>Na página, cada "Cancelar matrícula" (<code>.cancelar</code>) abre um diálogo com o título "Cancelar matrícula em <i>Disciplina</i>?". O botão de confirmar (<code>.confirmar</code>) remove a matrícula e anuncia "Matrícula em <i>Disciplina</i> cancelada." num <code>role="status"</code>.</p>`,
arquivos:Object.assign({}, D28, {'components/ui/dialog.tsx':`"use client";\n\n// Desafio: componentes do diálogo com @radix-ui/react-dialog (veja o slide do shadcn/ui)\nexport {};\n`, 'app/page.tsx':MATRICULAS28_INI}),
sol:Object.assign({}, D28, {'components/ui/dialog.tsx':DIALOG28, 'app/page.tsx':MATRICULAS28}),
req:[
{t:'Abre um diálogo com título', check: async t => { await t.esperar(() => t.$$('.cancelar').length === 3, 4000); const orig = window.confirm; window.confirm = () => false; t.$$('.cancelar')[0].click(); await t.espera(300); window.confirm = orig; const d = t.doc.querySelector('[role=dialog]'); if (!d) return t.ok(false, 'Clicar em "Cancelar matrícula" deve abrir um [role=dialog] (não o confirm do navegador).'); const tit = d.getAttribute('aria-labelledby') && t.doc.getElementById(d.getAttribute('aria-labelledby')); return t.ok(tit && /Cancelar matrícula em Algoritmos\?/.test(tit.textContent), 'O diálogo precisa do título "Cancelar matrícula em Algoritmos?" (DialogTitle).'); }},
{t:'O foco vai para dentro do diálogo', check: async t => { let d = t.doc.querySelector('[role=dialog]'); if (!d) { t.$$('.cancelar')[0].click(); await t.espera(300); d = t.doc.querySelector('[role=dialog]'); } await t.espera(100); return t.ok(d && d.contains(document.activeElement), 'Com o diálogo aberto, o foco deve estar dentro dele.'); }},
{t:'Esc fecha e devolve o foco', check: async t => { const d = t.doc.querySelector('[role=dialog]'); if (!d) return t.ok(false, 'Abra o diálogo primeiro.'); (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await t.espera(400); return t.ok(!t.doc.querySelector('[role=dialog]') && document.activeElement && document.activeElement.classList.contains('cancelar'), 'Esc deve fechar o diálogo e o foco voltar para o botão que o abriu.'); }},
{t:'Confirmar cancela e anuncia', check: async t => { t.$$('.cancelar')[1].click(); await t.espera(300); const c = t.doc.querySelector('[role=dialog] .confirmar'); if (!c) return t.ok(false, 'Falta o botão .confirmar no diálogo.'); c.click(); await t.espera(300); const l = t.$$('li.matricula').map(x => x.textContent); return t.ok(l.length === 2 && !l.some(x => /Banco de Dados/.test(x)) && /Matrícula em Banco de Dados cancelada\./.test((t.$('[role=status]') || {}).textContent || '') && !t.doc.querySelector('[role=dialog]'), 'Confirmar deve remover Banco de Dados, fechar o diálogo e anunciar no role="status".'); }},
{t:'Diálogo no tema escuro', check: async t => { const f = t.fonte('components/ui/dialog.tsx'); if (!/@radix-ui\/react-dialog/.test(f) || !/Portal/.test(f) || !/Overlay/.test(f)) return t.ok(false, 'Use o Portal e o Overlay do @radix-ui/react-dialog.'); document.documentElement.classList.add('dark'); t.$$('.cancelar')[0].click(); await t.espera(300); const d = t.doc.querySelector('[role=dialog]'); const cor = d ? getComputedStyle(d).backgroundColor : ''; if (d) (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await t.espera(200); document.documentElement.classList.remove('dark'); return t.ok(d && cor && !/255, 255, 255/.test(cor), 'No tema escuro, o fundo do diálogo deve mudar (classe dark:bg-…).'); }}
]},
projeto:{versao:'Complementar · Interface',
intro:`<p>Padronize o Portal: shadcn/ui nos botões e diálogos, modo escuro em todas as telas e uma passada de acessibilidade com teclado e Lighthouse.</p>`,
lab:{rota:'/', arquivos:ARQS7(OF28_SOL)},
passos:[
{t:'Tema escuro', cmd:`npm install next-themes`, arq:[{n:'src/app/provedores.tsx', c:PROVEDORES28},{n:'src/app/globals.css (acrescente)', c:`@custom-variant dark (&:where(.dark, .dark *));`},{n:'src/components/BotaoTema.tsx', c:TEMA28(true)}], depois:'<p>Envolva o layout raiz com <code>&lt;Provedores&gt;</code> e ponha <code>suppressHydrationWarning</code> no <code>&lt;html&gt;</code>. Coloque o <code>BotaoTema</code> no cabeçalho (aula 20).</p>'},
{t:'shadcn/ui', cmd:`npx shadcn@latest init
npx shadcn@latest add button dialog input label`, depois:'<p>Troque o <code>Botao</code> da aula 03 pelo <code>Button</code> gerado (ou adapte as variantes dele no novo arquivo) e o <code>window.confirm</code> do cancelamento de matrícula pelo <code>Dialog</code>.</p>'},
{t:'Passada de acessibilidade', d:'<p>Em cada tela: navegue só com o teclado; confira <code>h1</code> único, rótulos em todos os campos, <code>aria-label</code> nos botões de ícone e <code>role="status"</code> nas mensagens das Server Actions. Rode o Lighthouse (aba Acessibilidade) e corrija até passar de 90.</p>', cmd:`npm run lint   # o jsx-a11y do eslint-config-next aponta parte dos problemas`}
],
checklist:['Modo escuro em todas as telas, com a escolha guardada','Button e Dialog do shadcn/ui no lugar dos componentes antigos e do window.confirm','Teclado: tudo alcançável, com foco visível e link "pular para o conteúdo"','Rótulos, aria-label em botões de ícone e role="status" nas mensagens','Lighthouse de acessibilidade acima de 90'],
commit:`git add .
git commit -m "Complementar: tema escuro, acessibilidade e shadcn/ui"
git push`}
});
