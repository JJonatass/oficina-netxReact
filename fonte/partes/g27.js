/* Aula 27 (complementar) — Estado global */
const STORE27 = `import { create } from "zustand";
import { persist } from "zustand/middleware";
import { buscarTurma } from "@/lib/turmas";

export const LIMITE_CREDITOS = 20;

type Grade = {
  ids: number[];
  erro: string;
  adicionar: (id: number) => void;
  remover: (id: number) => void;
  limpar: () => void;
};

export const creditosDe = (ids: number[]) => ids.reduce((soma, id) => soma + (buscarTurma(id)?.creditos ?? 0), 0);

// A store vive no navegador e é compartilhada por todos os componentes que a usam
export const useGrade = create<Grade>()(
  persist(
    (set, get) => ({
      ids: [],
      erro: "",
      adicionar: (id) => {
        const { ids } = get();
        if (ids.includes(id)) return set({ erro: "Esta disciplina já está na grade." });
        if (creditosDe([...ids, id]) > LIMITE_CREDITOS) return set({ erro: \`Limite de \${LIMITE_CREDITOS} créditos.\` });
        set({ ids: [...ids, id], erro: "" });
      },
      remover: (id) => set((s) => ({ ids: s.ids.filter((x) => x !== id), erro: "" })),
      limpar: () => set({ ids: [], erro: "" }),
    }),
    { name: "grade-matricula", partialize: (s) => ({ ids: s.ids }) }, // guarda só os ids no localStorage
  ),
);
`;
const STORE27_INI = `// TODO (tarefa 1): crie a store da grade com Zustand.
// Estado: ids (number[]) e erro (string). Ações: adicionar(id), remover(id), limpar().
import { buscarTurma } from "@/lib/turmas";

export const LIMITE_CREDITOS = 20;

export const creditosDe = (ids: number[]) => ids.reduce((soma, id) => soma + (buscarTurma(id)?.creditos ?? 0), 0);
`;
const CAB27 = (pronto) => `"use client";

import Link from "next/link";
${pronto ? 'import { useGrade } from "@/lib/store/grade";\n' : ''}
export function Cabecalho() {
${pronto ? '  // Seletor: o cabeçalho só renderiza quando a quantidade muda\n  const quantidade = useGrade((s) => s.ids.length);\n' : '  const quantidade = 0; // TODO (tarefa 2): leia da store com um seletor\n'}  return (
    <header className="flex items-center justify-between border-b bg-white px-6 py-3">
      <Link href="/" className="font-bold">Matrícula 2026.2</Link>
      <Link href="/grade" className="rounded-full bg-blue-600 px-3 py-1 text-sm text-white">
        Minha grade (<span id="contador">{quantidade}</span>)
      </Link>
    </header>
  );
}
`;
const LAYOUT27 = `import type { Metadata } from "next";
import "./globals.css";
import { Cabecalho } from "@/components/Cabecalho";

export const metadata: Metadata = { title: "Matrícula" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-100 text-slate-900">
        <Cabecalho />
        {children}
      </body>
    </html>
  );
}
`;
const BOTAO27 = (pronto) => `"use client";
${pronto ? '\nimport { useGrade } from "@/lib/store/grade";\n' : ''}
export function BotaoAdicionar({ id }: { id: number }) {
${pronto ? `  const naGrade = useGrade((s) => s.ids.includes(id));
  const adicionar = useGrade((s) => s.adicionar);
  return (
    <button disabled={naGrade} onClick={() => adicionar(id)} className="adicionar rounded bg-blue-600 px-3 py-1 text-sm text-white disabled:bg-green-600">
      {naGrade ? "Na grade ✓" : "Adicionar"}
    </button>
  );` : `  // TODO (tarefa 1): chame adicionar(id) da store; mostre "Na grade ✓" quando já estiver
  return <button className="adicionar rounded bg-blue-600 px-3 py-1 text-sm text-white">Adicionar</button>;`}
}
`;
const DISC27 = `import { turmas } from "@/lib/turmas";
import { BotaoAdicionar } from "@/components/BotaoAdicionar";
import { ErroGrade } from "@/components/ErroGrade";

// Server Component: a lista vem do servidor; só o botão é cliente
export default function Disciplinas() {
  return (
    <main className="mx-auto max-w-xl space-y-3 p-6">
      <h1 className="text-2xl font-bold">Disciplinas oferecidas</h1>
      <ErroGrade />
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {turmas.map((t) => (
          <li key={t.id} className="disciplina flex items-center justify-between px-4 py-2">
            <span>{t.disciplina} <small className="text-slate-500">· {t.creditos} créditos</small></span>
            <BotaoAdicionar id={t.id} />
          </li>
        ))}
      </ul>
    </main>
  );
}
`;
const ERRO27 = (pronto) => `"use client";
${pronto ? '\nimport { useGrade } from "@/lib/store/grade";\n' : ''}
export function ErroGrade() {
  const erro = ${pronto ? 'useGrade((s) => s.erro)' : '"" // TODO (tarefa 4)'};
  if (!erro) return null;
  return <p id="erro" role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>;
}
`;
const GRADE27 = (pronto) => `"use client";

import Link from "next/link";
import { buscarTurma } from "@/lib/turmas";
${pronto ? 'import { creditosDe, LIMITE_CREDITOS, useGrade } from "@/lib/store/grade";\n' : 'import { LIMITE_CREDITOS } from "@/lib/store/grade";\n'}
export default function MinhaGrade() {
${pronto ? `  const ids = useGrade((s) => s.ids);
  const remover = useGrade((s) => s.remover);
  const limpar = useGrade((s) => s.limpar);
` : `  const ids: number[] = []; // TODO (tarefa 3): leia ids, remover e limpar da store
`}
  return (
    <main className="mx-auto max-w-xl space-y-3 p-6">
      <h1 className="text-2xl font-bold">Minha grade</h1>
      {ids.length === 0 && <p className="text-slate-500">Nenhuma disciplina ainda. <Link href="/" className="text-blue-700">Escolher</Link></p>}
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {ids.map((id) => (
          <li key={id} className="item flex items-center justify-between px-4 py-2">
            <span>{buscarTurma(id)?.disciplina}</span>
${pronto ? '            <button onClick={() => remover(id)} className="remover text-sm text-red-700">Remover</button>\n' : ''}          </li>
        ))}
      </ul>
      <p>Créditos: <b id="creditos">${pronto ? '{creditosDe(ids)}' : '0'}</b> de {LIMITE_CREDITOS}</p>
${pronto ? '      {ids.length > 0 && <button id="limpar" onClick={limpar} className="rounded border px-3 py-1">Limpar a grade</button>}\n' : ''}      <Link href="/" className="block text-blue-700">← Disciplinas</Link>
    </main>
  );
}
`;
const OF27 = Object.assign({}, BASE7, {'lib/turmas.ts':TURMAS7, 'app/layout.tsx':LAYOUT27, 'app/page.tsx':DISC27});
const OF27_INI = Object.assign({}, OF27, {'lib/store/grade.ts':STORE27_INI, 'components/Cabecalho.tsx':CAB27(false), 'components/BotaoAdicionar.tsx':BOTAO27(false), 'components/ErroGrade.tsx':ERRO27(false), 'app/grade/page.tsx':GRADE27(false)});
const OF27_SOL = Object.assign({}, OF27, {'lib/store/grade.ts':STORE27, 'components/Cabecalho.tsx':CAB27(true), 'components/BotaoAdicionar.tsx':BOTAO27(true), 'components/ErroGrade.tsx':ERRO27(true), 'app/grade/page.tsx':GRADE27(true)});

/* Desafio: preferências com Context + useReducer */
const PREF27 = `"use client";

import { createContext, useContext, useEffect, useReducer } from "react";

type Preferencias = { compacto: boolean; fonte: 14 | 16 | 18; favoritas: number[] };
type Acao = { tipo: "alternarCompacto" } | { tipo: "fonte"; valor: 14 | 16 | 18 } | { tipo: "favoritar"; id: number } | { tipo: "carregar"; prefs: Preferencias };

const INICIAL: Preferencias = { compacto: false, fonte: 16, favoritas: [] };

function reducer(p: Preferencias, a: Acao): Preferencias {
  switch (a.tipo) {
    case "alternarCompacto": return { ...p, compacto: !p.compacto };
    case "fonte": return { ...p, fonte: a.valor };
    case "favoritar": return { ...p, favoritas: p.favoritas.includes(a.id) ? p.favoritas.filter((x) => x !== a.id) : [...p.favoritas, a.id] };
    case "carregar": return a.prefs;
  }
}

const Contexto = createContext<{ prefs: Preferencias; despachar: (a: Acao) => void } | null>(null);

export function PreferenciasProvider({ children }: { children: React.ReactNode }) {
  const [prefs, despachar] = useReducer(reducer, INICIAL);

  // Lê do localStorage depois de montar (no servidor não existe localStorage)
  useEffect(() => {
    try {
      const salvo = localStorage.getItem("preferencias");
      if (salvo) despachar({ tipo: "carregar", prefs: { ...INICIAL, ...JSON.parse(salvo) } });
    } catch {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem("preferencias", JSON.stringify(prefs)); } catch {}
  }, [prefs]);

  return (
    <Contexto.Provider value={{ prefs, despachar }}>
      <div data-compacto={prefs.compacto} style={{ fontSize: prefs.fonte }}>{children}</div>
    </Contexto.Provider>
  );
}

export function usePreferencias() {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error("usePreferencias precisa estar dentro do PreferenciasProvider");
  return ctx;
}
`;
const PREF27_INI = `"use client";

// Desafio: Context + useReducer com compacto, fonte (14 | 16 | 18) e favoritas (ids),
// salvos no localStorage ("preferencias"). Exporte PreferenciasProvider e usePreferencias.
export function PreferenciasProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
`;
const LAYOUT27D = (comProvider) => `import type { Metadata } from "next";
import "./globals.css";
${comProvider ? 'import { PreferenciasProvider } from "@/lib/preferencias";\nimport { BarraPreferencias } from "@/components/BarraPreferencias";\n' : ''}
export const metadata: Metadata = { title: "Turmas" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-100 text-slate-900">
${comProvider ? '        <PreferenciasProvider>\n          <BarraPreferencias />\n          {children}\n        </PreferenciasProvider>\n' : '        {children}\n'}      </body>
    </html>
  );
}
`;
const BARRA27 = `"use client";

import Link from "next/link";
import { usePreferencias } from "@/lib/preferencias";

export function BarraPreferencias() {
  const { prefs, despachar } = usePreferencias();
  return (
    <header className="flex flex-wrap items-center gap-3 border-b bg-white px-6 py-2 text-sm">
      <label><input id="compacto" type="checkbox" checked={prefs.compacto} onChange={() => despachar({ tipo: "alternarCompacto" })} /> Compacto</label>
      <span>Fonte: <b id="tamanho">{prefs.fonte}</b></span>
      {([14, 16, 18] as const).map((v) => (
        <button key={v} id={"fonte-" + v} onClick={() => despachar({ tipo: "fonte", valor: v })} className="rounded border px-2">{v}</button>
      ))}
      <Link href="/favoritas" className="ml-auto text-blue-700">Favoritas (<span id="favoritos">{prefs.favoritas.length}</span>)</Link>
    </header>
  );
}
`;
const LISTA27D = `"use client";

import Link from "next/link";
import { turmas } from "@/lib/turmas";
import { usePreferencias } from "@/lib/preferencias";

export default function Turmas() {
  const { prefs, despachar } = usePreferencias();
  return (
    <main className="mx-auto max-w-xl space-y-3 p-6">
      <h1 className="text-2xl font-bold">Turmas</h1>
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {turmas.map((t) => (
          <li key={t.id} className={"turma flex justify-between px-4 " + (prefs.compacto ? "py-0" : "py-2")}>
            <span>{t.disciplina}</span>
            <button className="estrela" aria-label={"Favoritar " + t.disciplina} onClick={() => despachar({ tipo: "favoritar", id: t.id })}>
              {prefs.favoritas.includes(t.id) ? "★" : "☆"}
            </button>
          </li>
        ))}
      </ul>
      <Link href="/favoritas" className="text-blue-700">Ver favoritas</Link>
    </main>
  );
}
`;
const FAV27D = `"use client";

import Link from "next/link";
import { buscarTurma } from "@/lib/turmas";
import { usePreferencias } from "@/lib/preferencias";

export default function Favoritas() {
  const { prefs } = usePreferencias();
  return (
    <main className="mx-auto max-w-xl space-y-3 p-6">
      <h1 className="text-2xl font-bold">Favoritas</h1>
      <ul>{prefs.favoritas.map((id) => <li key={id} className="favorita">{buscarTurma(id)?.disciplina}</li>)}</ul>
      <Link href="/" className="text-blue-700">← Turmas</Link>
    </main>
  );
}
`;
const D27 = Object.assign({}, BASE7, {'lib/turmas.ts':TURMAS7});
const D27_INI = Object.assign({}, D27, {'lib/preferencias.tsx':PREF27_INI, 'app/layout.tsx':LAYOUT27D(false), 'app/page.tsx':`import Link from "next/link";
import { turmas } from "@/lib/turmas";

// Desafio: lista com estrelas de favoritar (button.estrela) e linhas li.turma (py-0 no modo compacto)
export default function Turmas() {
  return (
    <main className="mx-auto max-w-xl space-y-3 p-6">
      <h1 className="text-2xl font-bold">Turmas</h1>
      <ul className="divide-y rounded-xl bg-white shadow-sm">{turmas.map((t) => <li key={t.id} className="turma px-4 py-2">{t.disciplina}</li>)}</ul>
      <Link href="/favoritas" className="text-blue-700">Ver favoritas</Link>
    </main>
  );
}
`});
const D27_SOL = Object.assign({}, D27, {'lib/preferencias.tsx':PREF27, 'app/layout.tsx':LAYOUT27D(true), 'components/BarraPreferencias.tsx':BARRA27, 'app/page.tsx':LISTA27D, 'app/favoritas/page.tsx':FAV27D});

/* Labs */
const LAB27_CTX = Object.assign({}, BASE7, {'lib/tema.tsx':`"use client";

import { createContext, useContext, useState } from "react";

type Tema = "claro" | "escuro";
const TemaContexto = createContext<{ tema: Tema; alternar: () => void } | null>(null);

export function TemaProvider({ children }: { children: React.ReactNode }) {
  const [tema, setTema] = useState<Tema>("claro");
  return <TemaContexto.Provider value={{ tema, alternar: () => setTema((t) => (t === "claro" ? "escuro" : "claro")) }}>{children}</TemaContexto.Provider>;
}

export function useTema() {
  const ctx = useContext(TemaContexto);
  if (!ctx) throw new Error("useTema precisa estar dentro do TemaProvider");
  return ctx;
}
`, 'app/page.tsx':`"use client";

import { useRef } from "react";
import { TemaProvider, useTema } from "@/lib/tema";

function Vezes({ nome }: { nome: string }) {
  const n = useRef(0); n.current++;
  return <small className="text-slate-500"> ({nome} desenhou {n.current}×)</small>;
}
function Botao() {
  const { tema, alternar } = useTema();
  return <button onClick={alternar} className="rounded border px-3 py-1">Tema: {tema}<Vezes nome="botão" /></button>;
}
function Cartao() {
  const { tema } = useTema();
  return <div className={"rounded p-3 " + (tema === "escuro" ? "bg-slate-800 text-white" : "bg-white")}>Cartão<Vezes nome="cartão" /></div>;
}
function Rodape() {
  return <p>Rodapé, não usa o tema<Vezes nome="rodapé" /></p>;
}

export default function Pagina() {
  return (
    <TemaProvider>
      <main className="mx-auto max-w-sm space-y-2 p-6"><Botao /><Cartao /><Rodape /></main>
    </TemaProvider>
  );
}
`});
const LAB27_ZUS = Object.assign({}, BASE7, {'lib/store/contador.ts':`import { create } from "zustand";

type Contador = { presentes: number; faltas: number; presenca: () => void; falta: () => void; zerar: () => void };

export const useContador = create<Contador>()((set) => ({
  presentes: 0,
  faltas: 0,
  presenca: () => set((s) => ({ presentes: s.presentes + 1 })),
  falta: () => set((s) => ({ faltas: s.faltas + 1 })),
  zerar: () => set({ presentes: 0, faltas: 0 }),
}));
`, 'app/page.tsx':`"use client";

import { useRef } from "react";
import { useContador } from "@/lib/store/contador";

function Vezes() { const n = useRef(0); n.current++; return <small className="text-slate-500"> ({n.current}×)</small>; }

// Cada componente escolhe a fatia que usa: só renderiza quando ELA muda
function Presentes() { const n = useContador((s) => s.presentes); return <p>Presentes: {n}<Vezes /></p>; }
function Faltas() { const n = useContador((s) => s.faltas); return <p>Faltas: {n}<Vezes /></p>; }
function Botoes() {
  const presenca = useContador((s) => s.presenca);
  const falta = useContador((s) => s.falta);
  const zerar = useContador((s) => s.zerar);
  return (
    <div className="flex gap-2">
      <button onClick={presenca} className="rounded bg-green-600 px-3 py-1 text-white">Presente</button>
      <button onClick={falta} className="rounded bg-red-600 px-3 py-1 text-white">Falta</button>
      <button onClick={zerar} className="rounded border px-3 py-1">Zerar</button>
    </div>
  );
}

export default function Pagina() {
  return <main className="mx-auto max-w-sm space-y-2 p-6"><Botoes /><Presentes /><Faltas /></main>;
}
`});

MODS.push({
id:'estado-global', n:27, u:7, curto:'Estado global',
titulo:'Estado global',
sub:'Tipos de estado, Context + useReducer, Zustand, seletores e persistência',
slides:[
{t:'Como compartilhar estado entre páginas?', h:`
<div class="problema"><b>O problema</b>Na matrícula, o aluno escolhe disciplinas na lista, confere tudo na página "Minha grade" e o cabeçalho mostra quantas escolheu. Passar a grade por props de página em página é impossível (são rotas diferentes), e recarregar não pode perder a escolha.</div>
<p class="lead">Estado global de cliente é o que <b>vários componentes, em várias telas</b>, leem e alteram no navegador. Antes de criar um, vale perguntar se ele não é, na verdade, estado da URL ou do servidor.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>classificar o estado: local, URL, servidor, formulário ou global;</li>
<li>usar Context com <code>useReducer</code> e conhecer o custo dele;</li>
<li>criar uma store com Zustand, ler com seletores e agir com ações;</li>
<li>persistir no <code>localStorage</code> e lidar com a hidratação;</li>
<li>saber o que <b>não</b> pôr numa store.</li></ul></div>`},
{t:'Que tipo de estado é este?', h:`
<table class="cmp"><tr><th>Tipo</th><th>Exemplo no Portal</th><th>Ferramenta</th></tr>
<tr><td>Local</td><td>Modal aberto, texto digitado</td><td><code>useState</code>, <code>useReducer</code> (aula 06)</td></tr>
<tr><td>URL</td><td>Busca, filtro, página, aba</td><td><code>searchParams</code>, <code>useSearchParams</code> (aula 05)</td></tr>
<tr><td>Servidor</td><td>Turmas, notas, avisos</td><td>Server Components, TanStack Query (aulas 12–13)</td></tr>
<tr><td>Formulário</td><td>Cadastro de aluno</td><td>React Hook Form, <code>useActionState</code> (aulas 08 e 15)</td></tr>
<tr><td><b>Global de cliente</b></td><td>Grade sendo montada, preferências, tema</td><td>Context ou uma store (Zustand)</td></tr></table>
<div class="free">A maior parte do que parece "global" é dado do servidor. Copiar turmas e notas para uma store cria duas versões da verdade: deixe-os com quem busca (Server Components ou TanStack Query).</div>`},
{t:'Context: o recurso do próprio React', h:`
<pre class="t">const TemaContexto = createContext&lt;{ tema: Tema; alternar: () =&gt; void } | null&gt;(null);

export function TemaProvider({ children }: { children: React.ReactNode }) {
  const [tema, setTema] = useState&lt;Tema&gt;("claro");
  return &lt;TemaContexto.Provider value={{ tema, alternar }}&gt;{children}&lt;/TemaContexto.Provider&gt;;
}

export function useTema() {                     // um hook próprio esconde o useContext
  const ctx = useContext(TemaContexto);
  if (!ctx) throw new Error("useTema precisa estar dentro do TemaProvider");
  return ctx;
}</pre>
<div class="cards">
<div class="card"><b>Bom para</b>Valores que mudam pouco: tema, idioma, usuário logado (aula 07).</div>
<div class="card"><b>O custo</b>Quando o <code>value</code> muda, <b>todos</b> os componentes que usam o Context renderizam, mesmo os que só leem uma parte.</div>
<div class="card"><b>Com useReducer</b>Para várias ações: o Provider guarda <code>[estado, despachar]</code> e os componentes chamam <code>despachar({ tipo: … })</code>.</div>
</div>`},
{t:'Experimente: quem renderiza com Context', rota:'/', h:`
<p>Clique no botão de tema: botão e cartão usam o Context e renderizam; o rodapé não usa e fica parado. Num Context com muitos campos, mudar um deles redesenharia todo mundo que usa qualquer outro.</p>`,
arq:ARQS7(LAB27_CTX)},
{t:'Zustand: uma store pequena', h:`
<pre class="t">npm install zustand</pre>
<pre class="t">import { create } from "zustand";

type Grade = { ids: number[]; adicionar: (id: number) =&gt; void; remover: (id: number) =&gt; void };

export const useGrade = create&lt;Grade&gt;()((set, get) =&gt; ({
  ids: [],
  adicionar: (id) =&gt; set({ ids: [...get().ids, id] }),       // set junta com o estado atual
  remover: (id) =&gt; set((s) =&gt; ({ ids: s.ids.filter((x) =&gt; x !== id) })),
}));</pre>
<pre class="t">// Em qualquer Client Component, sem Provider:
const quantidade = useGrade((s) =&gt; s.ids.length);     // seletor: renderiza só quando isto muda
const adicionar = useGrade((s) =&gt; s.adicionar);</pre>
<div class="cards">
<div class="card"><b>Sem Provider</b>A store é um módulo: importou, usou.</div>
<div class="card"><b>Seletores</b>Cada componente assina a fatia que lê. Mudar <code>erro</code> não redesenha quem só lê <code>ids</code>.</div>
<div class="card"><b>Fora do React</b><code>useGrade.getState()</code> e <code>useGrade.setState()</code> servem para testes e funções comuns.</div>
</div>`},
{t:'Experimente: seletores', rota:'/', h:`
<p>Clique em Presente e Falta: cada linha só renderiza quando o próprio número muda. Os botões nunca renderizam de novo, porque as ações são sempre as mesmas funções.</p>`,
arq:ARQS7(LAB27_ZUS)},
{t:'Persistir e hidratar', h:`
<pre class="t">import { persist } from "zustand/middleware";

export const useGrade = create&lt;Grade&gt;()(
  persist((set, get) =&gt; ({ … }), {
    name: "grade-matricula",                  // chave no localStorage
    partialize: (s) =&gt; ({ ids: s.ids }),     // o que guardar (sem funções e sem erros)
  }),
);</pre>
<div class="cards">
<div class="card"><b>Hidratação</b>O servidor não tem <code>localStorage</code>: renderiza a grade vazia, e o navegador então lê o salvo. Se a diferença incomodar (aviso de hidratação, "piscada"), use <code>skipHydration: true</code> e chame <code>useGrade.persist.rehydrate()</code> num <code>useEffect</code>, mostrando um esqueleto até lá.</div>
<div class="card"><b>Nunca no servidor</b>Uma store de módulo, usada num Server Component, seria compartilhada entre <b>todos os usuários</b> do servidor. Store global é só em Client Components.</div>
</div>`},
{t:'Qual escolher?', h:`
<table class="cmp"><tr><th></th><th>Context</th><th>Zustand</th></tr>
<tr><td>Instalar</td><td>Nada (é do React)</td><td>Um pacote de ~1 KB</td></tr>
<tr><td>Provider</td><td>Precisa</td><td>Não precisa</td></tr>
<tr><td>Quem renderiza</td><td>Todos que usam o Context</td><td>Só quem lê a fatia que mudou</td></tr>
<tr><td>Persistência, devtools</td><td>À mão (useEffect)</td><td>Middlewares <code>persist</code>, <code>devtools</code></td></tr>
<tr><td>Use para</td><td>Tema, idioma, usuário: muda pouco</td><td>Estado de cliente que muda bastante e é lido em muitos lugares</td></tr></table>
<div class="free">Redux Toolkit e Jotai resolvem o mesmo problema; a ideia (store, ações, seletores) é a mesma.</div>`}
],
resumo:['Antes de criar estado global, veja se ele é local, da URL ou do servidor.','Context resolve valores que mudam pouco; todos os consumidores renderizam quando o value muda.','Context + <code>useReducer</code> organiza várias ações; um hook próprio avisa se faltar o Provider.','Zustand: <code>create</code> com estado e ações, leitura por seletores, sem Provider.','<code>persist</code> guarda no localStorage; cuidado com a hidratação.','Store global só em Client Components: no servidor ela seria compartilhada entre usuários.'],
oficinaIntro:`<p>A matrícula tem a lista de disciplinas, a página "Minha grade" e um cabeçalho com o contador. Crie a store da grade com Zustand e ligue os três. Limite: <b>20 créditos</b>.</p>`,
oficina:{rota:'/', abrir:'lib/store/grade.ts', arquivos:OF27_INI, sol:OF27_SOL},
pratica:[
{t:'Crie a store e o botão Adicionar', d:'Em <code>lib/store/grade.ts</code>, exporte <code>useGrade = create&lt;Grade&gt;()(...)</code> com <code>ids</code> (começa vazio), <code>erro</code> (""), <code>adicionar(id)</code>, <code>remover(id)</code> e <code>limpar()</code>. No <code>BotaoAdicionar</code>, chame <code>adicionar(id)</code> e mostre <b>Na grade ✓</b> (desativado) quando o id já estiver.', obs:'Leia a store com seletores: <code>useGrade((s) =&gt; s.ids.includes(id))</code>.',
check: async t => { if (!/create\s*<|create\(/.test(t.fonte('lib/store/grade.ts'))) return t.ok(false, 'Crie a store com create() do zustand.'); try { localStorage.removeItem('grade-matricula'); t.modulo('lib/store/grade.ts').useGrade.getState().limpar(); } catch (e) {} await t.ir('/'); await t.esperar(() => t.$$('button.adicionar').length === 6, 3000); t.$$('button.adicionar')[0].click(); await t.espera(100); t.$$('button.adicionar')[3].click(); await t.espera(150); const b = t.$$('button.adicionar'); return t.ok(/Na grade/.test(b[0].textContent) && b[0].disabled && /Na grade/.test(b[3].textContent) && /Adicionar/.test(b[1].textContent), 'Depois de adicionar Algoritmos e Estatística, os botões delas devem mostrar "Na grade ✓".'); }},
{t:'Contador no cabeçalho', d:'No <code>Cabecalho</code>, troque o 0 por <code>useGrade((s) =&gt; s.ids.length)</code>.', obs:'Com seletor, o cabeçalho só renderiza quando a quantidade muda.',
check: async t => { if (!/useGrade\(\s*\(\s*\w+\s*\)\s*=>/.test(t.fonte('components/Cabecalho.tsx'))) return t.ok(false, 'Use um seletor: useGrade((s) => s.ids.length).'); try { localStorage.removeItem('grade-matricula'); t.modulo('lib/store/grade.ts').useGrade.getState().limpar(); } catch (e) {} await t.ir('/'); await t.esperar(() => t.$$('button.adicionar').length === 6, 3000); t.$$('button.adicionar')[1].click(); await t.espera(150); return t.ok(t.$('#contador').textContent === '1', 'O contador deve mostrar 1 (mostra ' + t.$('#contador').textContent + ').'); }},
{t:'A página Minha grade', d:'Em <code>app/grade/page.tsx</code>, leia <code>ids</code>, <code>remover</code> e <code>limpar</code> da store. Cada item ganha um botão <b>Remover</b> (<code>.remover</code>), o total aparece em <code>#creditos</code> com <code>creditosDe(ids)</code> e um botão <code>#limpar</code> esvazia a grade.', obs:'Navegando pelo link do cabeçalho, a store continua com o que foi escolhido.',
check: async t => { try { localStorage.removeItem('grade-matricula'); t.modulo('lib/store/grade.ts').useGrade.getState().limpar(); } catch (e) {} await t.ir('/'); await t.esperar(() => t.$$('button.adicionar').length === 6, 3000); t.$$('button.adicionar')[0].click(); await t.espera(80); t.$$('button.adicionar')[3].click(); await t.espera(120); t.$$('a').find(a => a.getAttribute('href') === '/grade').click(); await t.esperar(() => /Minha grade/.test(t.texto()), 3000); await t.espera(200); const n = t.$$('li.item').length, cr = (t.$('#creditos') || {}).textContent; const rm = t.$$('button.remover')[0]; if (!rm) return t.ok(false, 'Faltam os botões .remover.'); rm.click(); await t.espera(150); const depois = t.$$('li.item').length, cont = t.$('#contador').textContent; return t.ok(n === 2 && cr === '10' && depois === 1 && cont === '1', 'Esperava 2 itens e 10 créditos; depois de remover, 1 item e contador 1 (veio ' + [n, cr, depois, cont].join(', ') + ').'); }},
{t:'As regras ficam na store', d:'Em <code>adicionar</code>: se o id já estiver na grade, <code>erro = "Esta disciplina já está na grade."</code>; se passar de <code>LIMITE_CREDITOS</code>, <code>erro = "Limite de 20 créditos."</code> e nada muda. Mostre o erro em <code>ErroGrade</code> (<code>useGrade((s) =&gt; s.erro)</code>).', obs:'A regra vale para qualquer tela que use a store.',
check: async t => { let st; try { st = t.modulo('lib/store/grade.ts').useGrade; } catch (e) { return t.ok(false, 'A store não carregou: ' + e.message); } if (!st) return t.ok(false, 'Crie e exporte useGrade (tarefa 1).'); st.getState().limpar(); st.getState().adicionar(1); st.getState().adicionar(1); const dup = st.getState().ids.length === 1 && /já está/.test(st.getState().erro); st.getState().adicionar(2); st.getState().adicionar(3); st.getState().adicionar(5); const lim = st.getState().ids.length === 3 && /Limite/.test(st.getState().erro); await t.ir('/'); await t.espera(200); const tela = /Limite/.test((t.$('#erro') || {}).textContent || ''); st.getState().limpar(); return t.ok(dup && lim && tela, !dup ? 'Adicionar a mesma disciplina duas vezes deve dar o erro de repetida.' : !lim ? 'Passar de 20 créditos deve dar "Limite de 20 créditos." sem adicionar.' : 'Mostre o erro em #erro na lista.'); }},
{t:'A grade sobrevive ao recarregar', d:'Embrulhe a store com <code>persist(..., { name: "grade-matricula", partialize: (s) =&gt; ({ ids: s.ids }) })</code> de <code>zustand/middleware</code>.', obs:'Confira na aba Application do navegador (ou com <code>localStorage.getItem("grade-matricula")</code>).',
check: async t => { if (!/persist\(/.test(t.fonte('lib/store/grade.ts'))) return t.ok(false, 'Use persist() de zustand/middleware.'); const st = t.modulo('lib/store/grade.ts').useGrade; st.getState().limpar(); st.getState().adicionar(2); st.getState().adicionar(6); const salvo = localStorage.getItem('grade-matricula') || ''; await t.remontar(); await t.ir('/grade'); await t.esperar(() => t.$$('li.item').length > 0, 3000); const ok = /"ids":\[2,6\]/.test(salvo) && !/erro|adicionar/.test(salvo) && t.$$('li.item').length === 2 && t.$('#contador').textContent === '2'; t.modulo('lib/store/grade.ts').useGrade.getState().limpar(); return t.ok(ok, 'Salvo: ' + salvo + '; depois de recarregar, itens: ' + t.$$('li.item').length + '.'); }}
],
quiz:[
{q:'A lista de turmas vem do banco. Onde ela deve ficar?', ops:['Numa store do Zustand','Com quem busca: Server Component ou TanStack Query','No localStorage','Num Context'], ok:1, exp:'Dado do servidor copiado numa store vira duas versões da verdade.'},
{q:'O <code>value</code> de um Context muda. Quem renderiza?', ops:['Ninguém','Todos os componentes que usam aquele Context','Só o Provider','Só quem lê o campo que mudou'], ok:1, exp:'Por isso Context é bom para o que muda pouco.'},
{q:'Em <code>useGrade((s) =&gt; s.ids.length)</code>, quando o componente renderiza de novo?', ops:['Sempre que qualquer coisa da store mudar','Quando a quantidade de ids mudar','Nunca','A cada segundo'], ok:1, exp:'O seletor compara o valor que ele devolve.'},
{q:'Por que não usar uma store de módulo num Server Component?', ops:['Porque é lento','Porque ela seria compartilhada entre todos os usuários do servidor','Porque o Zustand não roda no Node','Porque precisa de Provider'], ok:1, exp:'No servidor, um módulo é carregado uma vez para todas as requisições.'},
{q:'O que <code>partialize</code> faz no <code>persist</code>?', ops:['Divide a store em duas','Escolhe quais campos vão para o localStorage','Apaga o estado','Liga o devtools'], ok:1, exp:'Guarde só dados: funções e mensagens de erro não precisam ir.'},
{q:'Um hook <code>useTema()</code> lança erro quando não acha o Provider. Por quê?', ops:['Para travar a aplicação','Para avisar logo, com uma mensagem clara, que o componente está fora do Provider','Porque o React exige','Para ficar mais rápido'], ok:1, exp:'Sem isso, o erro seria um "cannot read properties of null" difícil de achar.'}
],
prog:[
{t:'Context + useReducer', enun:'Reescreva o contador de presença do slide com <b>Context + useReducer</b> em vez de Zustand: um Provider guarda <code>[estado, despachar]</code> e um hook <code>useChamada()</code> entrega os dois.', dica:'<code>const [estado, despachar] = useReducer(reducer, { presentes: 0, faltas: 0 })</code> e <code>&lt;Contexto.Provider value={{ estado, despachar }}&gt;</code>.',
coment:'Compare as contagens: com Context, as duas linhas renderizam a cada clique, porque o value muda inteiro.',
arq:ARQS7(Object.assign({}, BASE7, {'lib/chamada.tsx':`"use client";

import { createContext, useContext, useReducer } from "react";

type Estado = { presentes: number; faltas: number };
type Acao = { tipo: "presenca" } | { tipo: "falta" } | { tipo: "zerar" };

function reducer(e: Estado, a: Acao): Estado {
  switch (a.tipo) {
    case "presenca": return { ...e, presentes: e.presentes + 1 };
    case "falta": return { ...e, faltas: e.faltas + 1 };
    case "zerar": return { presentes: 0, faltas: 0 };
  }
}

const Contexto = createContext<{ estado: Estado; despachar: (a: Acao) => void } | null>(null);

export function ChamadaProvider({ children }: { children: React.ReactNode }) {
  const [estado, despachar] = useReducer(reducer, { presentes: 0, faltas: 0 });
  return <Contexto.Provider value={{ estado, despachar }}>{children}</Contexto.Provider>;
}

export function useChamada() {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error("useChamada precisa estar dentro do ChamadaProvider");
  return ctx;
}
`, 'app/page.tsx':`"use client";

import { useRef } from "react";
import { ChamadaProvider, useChamada } from "@/lib/chamada";

function Vezes() { const n = useRef(0); n.current++; return <small className="text-slate-500"> ({n.current}×)</small>; }
function Presentes() { const { estado } = useChamada(); return <p>Presentes: {estado.presentes}<Vezes /></p>; }
function Faltas() { const { estado } = useChamada(); return <p>Faltas: {estado.faltas}<Vezes /></p>; }
function Botoes() {
  const { despachar } = useChamada();
  return (
    <div className="flex gap-2">
      <button onClick={() => despachar({ tipo: "presenca" })} className="rounded bg-green-600 px-3 py-1 text-white">Presente</button>
      <button onClick={() => despachar({ tipo: "falta" })} className="rounded bg-red-600 px-3 py-1 text-white">Falta</button>
      <button onClick={() => despachar({ tipo: "zerar" })} className="rounded border px-3 py-1">Zerar</button>
    </div>
  );
}

export default function Pagina() {
  return <ChamadaProvider><main className="mx-auto max-w-sm space-y-2 p-6"><Botoes /><Presentes /><Faltas /></main></ChamadaProvider>;
}
`}))},
{t:'Teste a store sem React', enun:'Escreva testes Vitest para a store da grade usando <code>getState()</code>: adicionar, não repetir, limite de créditos e remover.', dica:'<code>beforeEach(() =&gt; useGrade.getState().limpar())</code>; depois <code>useGrade.getState().adicionar(1)</code> e <code>expect(useGrade.getState().ids).toEqual([1])</code>.',
coment:'As regras ficaram na store, longe dos componentes: dá para testá-las como funções comuns (aula 23).',
arq:ARQS7(Object.assign({}, BASE7, {'lib/turmas.ts':TURMAS7, 'lib/store/grade.ts':STORE27, 'lib/store/grade.test.ts':`import { beforeEach, describe, expect, it } from "vitest";
import { useGrade } from "@/lib/store/grade";

describe("store da grade", () => {
  beforeEach(() => useGrade.getState().limpar());

  it("adiciona uma disciplina", () => {
    useGrade.getState().adicionar(1);
    expect(useGrade.getState().ids).toEqual([1]);
  });

  it("não repete e avisa", () => {
    useGrade.getState().adicionar(1);
    useGrade.getState().adicionar(1);
    expect(useGrade.getState().ids).toEqual([1]);
    expect(useGrade.getState().erro).toContain("já está");
  });

  it("respeita o limite de 20 créditos", () => {
    [1, 2, 3, 5].forEach((id) => useGrade.getState().adicionar(id)); // 6 + 6 + 6 + 6
    expect(useGrade.getState().ids).toEqual([1, 2, 3]);
    expect(useGrade.getState().erro).toContain("Limite");
  });

  it("remove", () => {
    useGrade.getState().adicionar(4);
    useGrade.getState().remover(4);
    expect(useGrade.getState().ids).toEqual([]);
  });
});
`, 'app/page.tsx':`export default function Pagina() {
  return <main className="p-8 text-slate-600">Abra a aba <b>Testes</b> e clique em Rodar.</main>;
}
`}))}
],
desafio:{titulo:'Preferências com Context + useReducer', rota:'/', abrir:'lib/preferencias.tsx',
enun:`<p>Sem Zustand desta vez: crie em <code>lib/preferencias.tsx</code> um <code>PreferenciasProvider</code> com <b>Context + useReducer</b> guardando <code>compacto</code> (boolean), <code>fonte</code> (14, 16 ou 18) e <code>favoritas</code> (ids), salvo no <code>localStorage</code> na chave <code>"preferencias"</code>. O hook <code>usePreferencias()</code> lança um erro se usado fora do Provider.</p>
<p>No layout, o Provider envolve uma barra com <code>#compacto</code> (checkbox), <code>#tamanho</code>, os botões <code>#fonte-14</code>/<code>#fonte-16</code>/<code>#fonte-18</code> e o link de favoritas com <code>#favoritos</code> (quantidade). A lista marca favoritas com <code>button.estrela</code> e usa <code>py-0</code> nas linhas <code>li.turma</code> no modo compacto; <code>/favoritas</code> lista as escolhidas em <code>li.favorita</code>.</p>`,
arquivos:D27_INI, sol:D27_SOL,
req:[
{t:'Context + useReducer com erro fora do Provider', check: async t => { const f = t.fonte('lib/preferencias.tsx'); return t.ok(/createContext/.test(f) && /useReducer/.test(f) && /throw new Error/.test(f) && /export function usePreferencias|export const usePreferencias/.test(f), 'Use createContext, useReducer e faça usePreferencias lançar um erro sem Provider.'); }},
{t:'Modo compacto e tamanho da fonte', check: async t => { try { localStorage.removeItem('preferencias'); } catch (e) {} await t.remontar(); await t.ir('/'); await t.esperar(() => t.$('#compacto') && t.$$('li.turma').length, 3000); if (!t.$('#compacto')) return t.ok(false, 'Falta o checkbox #compacto.'); await t.clicar('#compacto'); await t.espera(100); const comp = t.$$('li.turma').every(l => l.classList.contains('py-0')); await t.clicar('#fonte-18'); await t.espera(100); const tam = (t.$('#tamanho') || {}).textContent === '18' && getComputedStyle(t.$('li.turma')).fontSize === '18px'; return t.ok(comp && tam, !comp ? 'No modo compacto, as linhas li.turma devem ter py-0.' : 'Com #fonte-18, #tamanho deve mostrar 18 e o texto ficar com 18px.'); }},
{t:'Favoritas entre páginas', check: async t => { await t.ir('/'); await t.esperar(() => t.$$('button.estrela').length === 6, 3000); if (t.$$('button.estrela').length !== 6) return t.ok(false, 'Cada turma precisa de um button.estrela.'); t.$$('button.estrela')[1].click(); await t.espera(80); t.$$('button.estrela')[4].click(); await t.espera(120); const n = (t.$('#favoritos') || {}).textContent; const link = t.$$('a').find(a => a.getAttribute('href') === '/favoritas'); link.click(); await t.esperar(() => t.$$('li.favorita').length, 3000); const l = t.$$('li.favorita').map(x => x.textContent); return t.ok(n === '2' && l.length === 2 && /Banco de Dados/.test(l.join()) && /Estruturas/.test(l.join()), 'Esperava 2 favoritas (Banco de Dados e Estruturas de Dados) no contador e em /favoritas (veio ' + n + ', ' + l.join(', ') + ').'); }},
{t:'Desfavoritar', check: async t => { await t.ir('/'); await t.esperar(() => t.$$('button.estrela').length === 6, 3000); const antes = Number((t.$('#favoritos') || {}).textContent); const i = t.$$('button.estrela').findIndex(b => /★/.test(b.textContent)); if (i < 0) return t.ok(false, 'Nenhuma favorita marcada com ★.'); t.$$('button.estrela')[i].click(); await t.espera(120); return t.ok(Number(t.$('#favoritos').textContent) === antes - 1 && /☆/.test(t.$$('button.estrela')[i].textContent), 'Clicar de novo na estrela deve desfavoritar.'); }},
{t:'Preferências salvas', check: async t => { const salvo = localStorage.getItem('preferencias') || ''; await t.remontar(); await t.ir('/'); await t.esperar(() => t.$('#tamanho'), 3000); await t.espera(300); return t.ok(/"fonte":18/.test(salvo) && /"compacto":true/.test(salvo) && t.$('#tamanho').textContent === '18' && t.$('#compacto').checked, 'Depois de recarregar, compacto e fonte 18 devem voltar do localStorage (salvo: ' + salvo + ').'); }}
]},
projeto:{versao:'Complementar · Estado global',
intro:`<p>No Portal, a rematrícula ganha uma grade montada no navegador com Zustand, persistida até o aluno confirmar (aí uma Server Action grava no banco).</p>`,
lab:{rota:'/', arquivos:ARQS7(OF27_SOL)},
passos:[
{t:'Instale e crie a store', cmd:`npm install zustand`, arq:[{n:'src/lib/store/grade.ts', c:STORE27}]},
{t:'Componentes cliente', arq:[{n:'src/components/BotaoAdicionar.tsx', c:BOTAO27(true)},{n:'src/components/ErroGrade.tsx', c:ERRO27(true)}], depois:'<p>A página de disciplinas continua Server Component (busca do Supabase); só o botão é cliente.</p>'},
{t:'Confirmar a matrícula', d:'<p>Na página da grade, um botão chama a Server Action <code>matricular</code> (aula 19) para cada id; deu certo, <code>limpar()</code>. A store guarda só a escolha provisória; a verdade fica no banco.</p>', arq:[{n:'src/app/(private)/aluno/grade/Confirmar.tsx', c:`"use client";

import { useTransition } from "react";
import { useGrade } from "@/lib/store/grade";
import { confirmarMatriculas } from "@/app/actions/matriculas";

export function Confirmar() {
  const ids = useGrade((s) => s.ids);
  const limpar = useGrade((s) => s.limpar);
  const [pendente, iniciar] = useTransition();
  return (
    <button disabled={pendente || ids.length === 0} onClick={() => iniciar(async () => { const r = await confirmarMatriculas(ids); if (r.ok) limpar(); })} className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
      {pendente ? "Confirmando…" : "Confirmar matrícula"}
    </button>
  );
}
`}]}
],
checklist:['Store da grade com Zustand, seletores e ações','Regras (repetida, limite de créditos) dentro da store, com testes','persist com partialize','Confirmação grava no banco com Server Action e limpa a store'],
commit:`git add .
git commit -m "Complementar: grade de matrícula com Zustand"
git push`}
});
