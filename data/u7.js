/* Oficina Next · React — profjon · Aulas complementares */
window.MODS = window.MODS || [];
(function(){
/* Base das aulas complementares (25–28): projeto leve, com dados locais, sem banco */
const CSS7 = `@import "tailwindcss";
`;
const LAYOUT7 = `import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Portal Acadêmico" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-100 text-slate-900">{children}</body>
    </html>
  );
}
`;
const MEDIR = `// Só para a oficina: conta renderizações e cálculos.
// No seu projeto, use o React DevTools (aba Profiler) para ver a mesma coisa.
declare global {
  interface Window { __contagem?: Record<string, number> }
}

export function contar(nome: string) {
  if (typeof window === "undefined") return;
  window.__contagem = window.__contagem ?? {};
  window.__contagem[nome] = (window.__contagem[nome] ?? 0) + 1;
}
`;
const ALUNOS7 = `export type Aluno = { id: number; nome: string; turma: number; p1: number; p2: number };

const NOMES = ["Ana", "Bruno", "Carla", "Diego", "Elisa", "Fábio", "Gabriela", "Heitor", "Iara", "João", "Karina", "Lucas", "Marina", "Nicolas", "Olívia", "Pedro", "Quésia", "Rafael", "Sofia", "Tiago"];
const SOBRENOMES = ["Lima", "Costa", "Dias", "Ramos", "Martins", "Nunes", "Lins", "Araújo", "Souza", "Melo", "Alves", "Rocha", "Barros", "Freitas", "Gomes", "Pereira", "Teixeira", "Moura", "Cardoso", "Pinto"];

// 2.000 alunos gerados (sempre os mesmos)
export const alunos: Aluno[] = Array.from({ length: 2000 }, (_, i) => ({
  id: i + 1,
  nome: NOMES[i % 20] + " " + SOBRENOMES[(i * 7) % 20],
  turma: (i % 4) + 1,
  p1: ((i * 37) % 101) / 10,
  p2: ((i * 53) % 101) / 10,
}));

export const media = (a: Aluno) => Math.round(((a.p1 + a.p2) / 2) * 10) / 10;
`;
const TURMAS7 = `export type Turma = { id: number; disciplina: string; professor: string; creditos: number };

export const turmas: Turma[] = [
  { id: 1, disciplina: "Algoritmos", professor: "Prof. Jonas Lima", creditos: 6 },
  { id: 2, disciplina: "Banco de Dados", professor: "Prof.ª Carla Melo", creditos: 6 },
  { id: 3, disciplina: "Desenvolvimento Web", professor: "Prof. Rui Alves", creditos: 6 },
  { id: 4, disciplina: "Estatística", professor: "Prof.ª Lia Souza", creditos: 4 },
  { id: 5, disciplina: "Estruturas de Dados", professor: "Prof. Jonas Lima", creditos: 6 },
  { id: 6, disciplina: "Engenharia de Software", professor: "Prof.ª Carla Melo", creditos: 4 },
];

export const buscarTurma = (id: number) => turmas.find((t) => t.id === id);
`;
const BASE7 = {'app/layout.tsx':LAYOUT7, 'app/globals.css':CSS7};
const ARQS7 = (o) => Object.entries(o).map(([n, c]) => ({n, c}));
{
/* Aula 25 (complementar) — Performance */
const FILTRAR25 = `import { contar } from "@/lib/medir";
import type { Aluno } from "@/lib/alunos";

// Filtra pelo nome (sem acento e sem diferença de maiúsculas)
const normal = (s: string) => s.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase();

export function filtrar(lista: Aluno[], busca: string): Aluno[] {
  contar("filtrar");
  const b = normal(busca.trim());
  return b ? lista.filter((a) => normal(a.nome).includes(b)) : lista;
}
`;
const ESTAT25 = (memo) => `${memo ? 'import { memo } from "react";\n' : ''}import { contar } from "@/lib/medir";
import { media, type Aluno } from "@/lib/alunos";

// Cálculo "caro" de propósito: percorre os 2.000 alunos várias vezes
function calcular(alunos: Aluno[]) {
  let soma = 0, aprovados = 0;
  for (let volta = 0; volta < 40; volta++) {
    soma = 0; aprovados = 0;
    for (const a of alunos) { const m = media(a); soma += m; if (m >= 7) aprovados++; }
  }
  return { media: soma / alunos.length, aprovados };
}

${memo ? 'export const Estatisticas = memo(function Estatisticas' : 'export function Estatisticas'}({ alunos }: { alunos: Aluno[] }) {
  contar("Estatisticas");
  const e = calcular(alunos);
  return (
    <section className="grid grid-cols-2 gap-3">
      <div className="rounded-xl bg-white p-4 shadow-sm"><p className="text-sm text-slate-500">Média geral</p><p className="text-2xl font-bold">{e.media.toFixed(1)}</p></div>
      <div className="rounded-xl bg-white p-4 shadow-sm"><p className="text-sm text-slate-500">Aprovados</p><p className="text-2xl font-bold">{e.aprovados}</p></div>
    </section>
  );
}${memo ? ');' : ''}
`;
const LINHA25 = `import { memo } from "react";
import { contar } from "@/lib/medir";
import { media, type Aluno } from "@/lib/alunos";

type Props = { aluno: Aluno; detalhes: boolean; selecionado: boolean; onSelecionar: (id: number) => void };

// memo: só renderiza de novo se alguma prop mudar (comparação por referência)
export const LinhaAluno = memo(function LinhaAluno({ aluno, detalhes, selecionado, onSelecionar }: Props) {
  contar("LinhaAluno");
  return (
    <li>
      <button onClick={() => onSelecionar(aluno.id)} className={"linha flex w-full justify-between px-3 py-1 text-left " + (selecionado ? "bg-blue-50 font-semibold" : "")}>
        <span>{aluno.nome}</span>
        {detalhes && <span>{aluno.p1} · {aluno.p2} · média {media(aluno)}</span>}
      </button>
    </li>
  );
});
`;
const RELATORIO25 = `import { contar } from "@/lib/medir";
import type { Aluno } from "@/lib/alunos";
import { media } from "@/lib/alunos";

// Imagine aqui uma biblioteca de gráficos de 300 KB: este arquivo só deveria ser baixado quando alguém abrir o relatório.
contar("modulo:Relatorio");

export default function Relatorio({ alunos }: { alunos: Aluno[] }) {
  const faixas = [0, 0, 0, 0, 0];
  for (const a of alunos) faixas[Math.min(4, Math.floor(media(a) / 2))]++;
  return (
    <section id="relatorio" className="rounded-xl bg-white p-4 shadow-sm">
      <h2 className="font-semibold">Distribuição das médias</h2>
      {faixas.map((n, i) => (
        <div key={i} className="flex items-center gap-2 text-sm">
          <span className="w-16">{i * 2}–{i * 2 + 2}</span>
          <span className="h-3 rounded bg-blue-600" style={{ width: (n / alunos.length) * 300 }} />
          <span>{n}</span>
        </div>
      ))}
    </section>
  );
}
`;
const PAG25 = (o) => `"use client";

import { ${o.useMemo ? 'useCallback, useMemo, useState' : 'useState'} } from "react";
${o.dynamic ? 'import dynamic from "next/dynamic";\n' : ''}import { alunos } from "@/lib/alunos";
import { filtrar } from "@/lib/filtrar";
import { Estatisticas } from "@/components/Estatisticas";
import { LinhaAluno } from "@/components/LinhaAluno";
${o.dynamic ? `
// Só baixa o código do relatório quando ele for aparecer
const Relatorio = dynamic(() => import("@/components/Relatorio"), {
  loading: () => <p id="carregando-relatorio">Carregando o relatório…</p>,
});
` : 'import Relatorio from "@/components/Relatorio";\n'}
export default function Alunos() {
  const [busca, setBusca] = useState("");
  const [detalhes, setDetalhes] = useState(false);
  const [selecionado, setSelecionado] = useState<number | null>(null);
  const [verRelatorio, setVerRelatorio] = useState(false);
${o.limite ? '  const [limite, setLimite] = useState(50);\n' : ''}${o.useMemo ? `
  // Refaz o filtro só quando a busca muda (marcar "Mostrar notas" não refaz)
  const filtrados = useMemo(() => filtrar(alunos, busca), [busca]);
  // A mesma função a cada renderização: as linhas com memo não renderizam à toa
  const selecionar = useCallback((id: number) => setSelecionado(id), []);
` : `  const filtrados = filtrar(alunos, busca);
`}
  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Alunos</h1>
      <Estatisticas alunos={alunos} />
      <div className="flex items-center gap-3">
        <input id="busca" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar aluno" className="flex-1 rounded-lg border px-3 py-2" />
        <label className="text-sm"><input id="detalhes" type="checkbox" checked={detalhes} onChange={(e) => setDetalhes(e.target.checked)} /> Mostrar notas</label>
      </div>
      <p id="total" className="text-sm text-slate-500">{filtrados.length} alunos</p>
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {filtrados${o.limite ? '.slice(0, limite)' : ''}.map((a) => (
          <LinhaAluno key={a.id} aluno={a} detalhes={detalhes} selecionado={a.id === selecionado} onSelecionar={${o.useMemo ? 'selecionar' : '(id) => setSelecionado(id)'}} />
        ))}
      </ul>
${o.limite ? `      {limite < filtrados.length && (
        <button id="mais" onClick={() => setLimite((l) => l + 50)} className="rounded border px-3 py-1">Mostrar mais</button>
      )}
` : ''}      <button id="ver-relatorio" onClick={() => setVerRelatorio(true)} className="rounded bg-blue-600 px-3 py-1 text-white">Ver relatório</button>
      {verRelatorio && <Relatorio alunos={filtrados} />}
    </main>
  );
}
`;
const NEXTCFG25 = `import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // O React Compiler aplica memo, useMemo e useCallback sozinho, no build
  reactCompiler: true,
};

export default nextConfig;
`;
const NEXTCFG25_INI = `import type { NextConfig } from "next";

const nextConfig: NextConfig = {};

export default nextConfig;
`;
const OF25 = Object.assign({}, BASE7, {'lib/medir.ts':MEDIR, 'lib/alunos.ts':ALUNOS7, 'lib/filtrar.ts':FILTRAR25, 'components/LinhaAluno.tsx':LINHA25, 'components/Relatorio.tsx':RELATORIO25});
const OF25_INI = Object.assign({}, OF25, {'components/Estatisticas.tsx':ESTAT25(false), 'app/page.tsx':PAG25({}), 'next.config.ts':NEXTCFG25_INI});
const OF25_SOL = Object.assign({}, OF25, {'components/Estatisticas.tsx':ESTAT25(true), 'app/page.tsx':PAG25({limite:true, useMemo:true, dynamic:true}), 'next.config.ts':NEXTCFG25});

/* Desafio: painel da coordenação */
const RELOGIO25 = `"use client";

import { useEffect, useState } from "react";

// O estado que muda toda hora fica no menor componente possível
export function Relogio() {
  const [agora, setAgora] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setAgora(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return <span id="relogio" className="font-mono text-sm">{agora.toLocaleTimeString("pt-BR")}</span>;
}
`;
const KPIS25 = (memo) => `${memo ? 'import { memo } from "react";\n' : ''}import { contar } from "@/lib/medir";
import { media, type Aluno } from "@/lib/alunos";

function calcular(lista: Aluno[]) {
  let soma = 0, aprovados = 0;
  for (let v = 0; v < 60; v++) { soma = 0; aprovados = 0; for (const a of lista) { const m = media(a); soma += m; if (m >= 7) aprovados++; } }
  return { media: lista.length ? soma / lista.length : 0, aprovados };
}

${memo ? 'export const Kpis = memo(function Kpis' : 'export function Kpis'}({ alunos }: { alunos: Aluno[] }) {
  contar("Kpis");
  const k = calcular(alunos);
  return (
    <section className="grid grid-cols-3 gap-3 text-center">
      <div className="rounded-xl bg-white p-3 shadow-sm"><p className="text-xs text-slate-500">Alunos</p><p id="kpi-alunos" className="text-xl font-bold">{alunos.length}</p></div>
      <div className="rounded-xl bg-white p-3 shadow-sm"><p className="text-xs text-slate-500">Média</p><p className="text-xl font-bold">{k.media.toFixed(1)}</p></div>
      <div className="rounded-xl bg-white p-3 shadow-sm"><p className="text-xs text-slate-500">Aprovados</p><p className="text-xl font-bold">{k.aprovados}</p></div>
    </section>
  );
}${memo ? ');' : ''}
`;
const HISTORICO25 = `import { contar } from "@/lib/medir";

contar("modulo:Historico"); // conta quando o arquivo é carregado

export default function Historico({ turma }: { turma: number }) {
  return (
    <section id="historico" className="rounded-xl bg-white p-4 shadow-sm">
      <h2 className="font-semibold">Histórico da turma {turma}</h2>
      <ol className="list-decimal pl-5 text-sm">
        <li>2025.1: média 6,8</li><li>2025.2: média 7,1</li><li>2026.1: em andamento</li>
      </ol>
    </section>
  );
}
`;
const PAINEL25_INI = `"use client";

import { useEffect, useState } from "react";
import { alunos } from "@/lib/alunos";
import { filtrar } from "@/lib/filtrar";
import { Kpis } from "@/components/Kpis";
import { LinhaAluno } from "@/components/LinhaAluno";
import Historico from "@/components/Historico";

// Desafio: deixe este painel rápido sem mudar o que ele mostra.
export default function Painel() {
  const [agora, setAgora] = useState(() => new Date());
  const [turma, setTurma] = useState(1);
  const [busca, setBusca] = useState("");
  const [selecionado, setSelecionado] = useState<number | null>(null);
  const [aba, setAba] = useState<"alunos" | "historico">("alunos");

  useEffect(() => {
    const t = setInterval(() => setAgora(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const daTurma = alunos.filter((a) => a.turma === turma);
  const lista = filtrar(daTurma, busca);

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Painel da coordenação</h1>
        <span id="relogio" className="font-mono text-sm">{agora.toLocaleTimeString("pt-BR")}</span>
      </header>
      <select id="turma" value={turma} onChange={(e) => setTurma(Number(e.target.value))} className="rounded border px-2 py-1">
        {[1, 2, 3, 4].map((t) => <option key={t} value={t}>Turma {t}</option>)}
      </select>
      <Kpis alunos={daTurma} />
      <nav className="flex gap-2">
        <button id="aba-alunos" onClick={() => setAba("alunos")} className="rounded border px-3 py-1">Alunos</button>
        <button id="aba-historico" onClick={() => setAba("historico")} className="rounded border px-3 py-1">Histórico</button>
      </nav>
      {aba === "alunos" ? (
        <>
          <input id="busca" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar aluno" className="w-full rounded-lg border px-3 py-2" />
          <p id="total" className="text-sm text-slate-500">{lista.length} alunos</p>
          <ul className="divide-y rounded-xl bg-white shadow-sm">
            {lista.slice(0, 50).map((a) => (
              <LinhaAluno key={a.id} aluno={a} detalhes={false} selecionado={a.id === selecionado} onSelecionar={(id) => setSelecionado(id)} />
            ))}
          </ul>
        </>
      ) : (
        <Historico turma={turma} />
      )}
    </main>
  );
}
`;
const PAINEL25 = `"use client";

import { useCallback, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { alunos } from "@/lib/alunos";
import { filtrar } from "@/lib/filtrar";
import { Kpis } from "@/components/Kpis";
import { LinhaAluno } from "@/components/LinhaAluno";
import { Relogio } from "@/components/Relogio";

const Historico = dynamic(() => import("@/components/Historico"), { loading: () => <p id="carregando-historico">Carregando…</p> });

export default function Painel() {
  const [turma, setTurma] = useState(1);
  const [busca, setBusca] = useState("");
  const [selecionado, setSelecionado] = useState<number | null>(null);
  const [aba, setAba] = useState<"alunos" | "historico">("alunos");

  const daTurma = useMemo(() => alunos.filter((a) => a.turma === turma), [turma]);
  const lista = useMemo(() => filtrar(daTurma, busca), [daTurma, busca]);
  const selecionar = useCallback((id: number) => setSelecionado(id), []);

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Painel da coordenação</h1>
        <Relogio />
      </header>
      <select id="turma" value={turma} onChange={(e) => setTurma(Number(e.target.value))} className="rounded border px-2 py-1">
        {[1, 2, 3, 4].map((t) => <option key={t} value={t}>Turma {t}</option>)}
      </select>
      <Kpis alunos={daTurma} />
      <nav className="flex gap-2">
        <button id="aba-alunos" onClick={() => setAba("alunos")} className="rounded border px-3 py-1">Alunos</button>
        <button id="aba-historico" onClick={() => setAba("historico")} className="rounded border px-3 py-1">Histórico</button>
      </nav>
      {aba === "alunos" ? (
        <>
          <input id="busca" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar aluno" className="w-full rounded-lg border px-3 py-2" />
          <p id="total" className="text-sm text-slate-500">{lista.length} alunos</p>
          <ul className="divide-y rounded-xl bg-white shadow-sm">
            {lista.slice(0, 50).map((a) => (
              <LinhaAluno key={a.id} aluno={a} detalhes={false} selecionado={a.id === selecionado} onSelecionar={selecionar} />
            ))}
          </ul>
        </>
      ) : (
        <Historico turma={turma} />
      )}
    </main>
  );
}
`;
const D25 = Object.assign({}, BASE7, {'lib/medir.ts':MEDIR, 'lib/alunos.ts':ALUNOS7, 'lib/filtrar.ts':FILTRAR25, 'components/LinhaAluno.tsx':LINHA25, 'components/Historico.tsx':HISTORICO25});

/* Labs */
const LAB25_RENDER = `"use client";

import { memo, useRef, useState } from "react";

// Mostra quantas vezes cada componente desenhou
function useVezes() {
  const n = useRef(0);
  n.current++;
  return n.current;
}

function Filho({ nome }: { nome: string }) {
  const vezes = useVezes();
  return <p className="rounded border bg-white px-3 py-1">Filho {nome}: desenhou {vezes}×</p>;
}
const FilhoMemo = memo(Filho);

export default function Pagina() {
  const [n, setN] = useState(0);
  const vezes = useVezes();
  return (
    <main className="mx-auto max-w-sm space-y-2 p-6">
      <button onClick={() => setN(n + 1)} className="rounded bg-blue-600 px-3 py-1 text-white">Somar ({n})</button>
      <p>Pai: desenhou {vezes}×</p>
      <Filho nome="comum" />
      <FilhoMemo nome="com memo" />
    </main>
  );
}
`;
const LAB25_DEFER = `"use client";

import { memo, useDeferredValue, useState } from "react";

// Uma lista lenta de propósito: cada item "gasta" um pouquinho para desenhar
const ListaLenta = memo(function ListaLenta({ texto }: { texto: string }) {
  const itens = [];
  for (let i = 0; i < 300; i++) {
    const fim = performance.now() + 0.3;
    while (performance.now() < fim) {} // simula um componente pesado
    itens.push(<li key={i}>{texto} #{i}</li>);
  }
  return <ul className="text-sm">{itens}</ul>;
});

export default function Pagina() {
  const [texto, setTexto] = useState("");
  const adiado = useDeferredValue(texto); // a lista usa a versão "atrasada"; o campo responde na hora
  return (
    <main className="mx-auto max-w-sm space-y-2 p-6">
      <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Digite rápido" className="w-full rounded border px-3 py-2" />
      <p className="text-sm text-slate-500">{texto !== adiado ? "Atualizando a lista…" : "Lista em dia"}</p>
      <ListaLenta texto={adiado} />
    </main>
  );
}
`;
const LAB25_DYN_PAGE = `"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

// O código do gráfico só é baixado quando o botão é clicado
const Grafico = dynamic(() => import("./Grafico"), {
  loading: () => <p className="text-slate-500">Carregando o gráfico…</p>,
});

export default function Pagina() {
  const [ver, setVer] = useState(false);
  return (
    <main className="mx-auto max-w-sm space-y-3 p-6">
      <button onClick={() => setVer(true)} className="rounded bg-blue-600 px-3 py-1 text-white">Mostrar gráfico</button>
      {ver && <Grafico />}
    </main>
  );
}
`;
const LAB25_DYN_GRAF = `export default function Grafico() {
  const barras = [7.8, 5.8, 4.5, 9.3];
  return (
    <div className="flex h-32 items-end gap-2 rounded-xl bg-white p-3 shadow-sm">
      {barras.map((b, i) => <div key={i} className="w-10 rounded-t bg-blue-600" style={{ height: b * 10 + "%" }} title={String(b)} />)}
    </div>
  );
}
`;

MODS.push({
id:'performance', n:25, u:7, curto:'Performance',
titulo:'Performance em React e Next',
sub:'Renderização, memo, useMemo, useCallback, React Compiler, carregamento sob demanda e Web Vitals',
slides:[
{t:'Por que a tela trava?', h:`
<div class="problema"><b>O problema</b>A lista da coordenação tem 2.000 alunos. Cada letra digitada na busca recalcula as estatísticas da escola inteira, redesenha todas as linhas e ainda baixa o código de um relatório que quase ninguém abre. No celular, digitar fica lento.</div>
<p class="lead">Performance em React é, quase sempre, <b>não fazer trabalho à toa</b>: não redesenhar o que não mudou, não recalcular o que já se sabe e não baixar o que ainda não vai aparecer.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>entender quando um componente renderiza de novo;</li>
<li>medir antes de otimizar (Profiler);</li>
<li>usar <code>memo</code>, <code>useMemo</code>, <code>useCallback</code> e <code>useDeferredValue</code> com critério;</li>
<li>ligar o React Compiler;</li>
<li>carregar componentes sob demanda com <code>next/dynamic</code>;</li>
<li>ler as métricas Web Vitals (LCP, CLS, INP).</li></ul></div>`},
{t:'Quando um componente renderiza', h:`
<table class="cmp"><tr><th>Um componente renderiza de novo quando…</th><th>Exemplo</th></tr>
<tr><td>o próprio estado muda</td><td><code>setBusca("a")</code></td></tr>
<tr><td>o <b>pai</b> renderiza</td><td>Mudou a busca na página: Estatísticas e todas as linhas renderizam também, mesmo sem mudar nada nelas</td></tr>
<tr><td>um Context que ele usa muda</td><td>O tema trocou</td></tr></table>
<div class="cards">
<div class="card"><b>Renderizar não é mexer na tela</b>Renderizar é rodar a função do componente. O React compara o resultado e só toca no DOM onde mudou. O custo está na função: cálculos e milhares de filhos.</div>
<div class="card"><b>Na maioria das vezes, tudo bem</b>Renderizar é rápido. Só vale otimizar o que você <b>mediu</b> e viu que pesa.</div>
</div>`},
{t:'Experimente: quem desenha de novo', rota:'/', h:`
<p>Clique em Somar: o pai e o filho comum desenham de novo a cada clique; o filho com <code>memo</code> não, porque a prop dele (<code>nome</code>) não mudou.</p>`,
arq:[{n:'app/page.tsx', c:LAB25_RENDER}].concat(ARQS7(BASE7))},
{t:'Meça antes de otimizar', h:`
<div class="cards">
<div class="card"><b>React DevTools → Profiler</b>Grave enquanto digita: aparece cada renderização, quanto tempo levou e <b>por que</b> aconteceu ("props changed", "parent rendered"). Ative "Highlight updates" para ver as áreas piscarem.</div>
<div class="card"><b>Chrome → Performance</b>Mostra tarefas longas (mais de 50 ms) que travam a página.</div>
<div class="card"><b>Build de produção</b>Meça com <code>npm run build &amp;&amp; npm run start</code>. O modo dev é mais lento de propósito.</div>
</div>
<div class="free">Na oficina desta aula, cada componente chama <code>contar("Nome")</code> para a verificação saber quantas vezes ele renderizou. É a mesma informação do Profiler.</div>`},
{t:'memo, useMemo e useCallback', h:`
<pre class="t">// memo: pula a renderização se as props forem as mesmas (comparação por referência)
export const Estatisticas = memo(function Estatisticas({ alunos }: Props) { … });

// useMemo: guarda o RESULTADO de um cálculo até as dependências mudarem
const filtrados = useMemo(() =&gt; filtrar(alunos, busca), [busca]);

// useCallback: guarda a mesma FUNÇÃO entre renderizações
const selecionar = useCallback((id: number) =&gt; setSelecionado(id), []);</pre>
<table class="cmp"><tr><th>A armadilha</th><th>Por quê</th></tr>
<tr><td><code>memo</code> com <code>onSelecionar={(id) =&gt; …}</code></td><td>A arrow é uma função nova a cada render: a prop "mudou" e o memo não adianta. Daí o <code>useCallback</code></td></tr>
<tr><td><code>useMemo</code> em tudo</td><td>Guardar também custa. Use em cálculos que você mediu ou em valores passados para filhos com memo</td></tr>
<tr><td>Dependência esquecida</td><td>O valor fica velho. O ESLint (<code>react-hooks/exhaustive-deps</code>) avisa</td></tr></table>`},
{t:'React Compiler', h:`
<p>O React Compiler analisa os componentes no build e aplica a memorização sozinho, onde é seguro. No Next 16 ele é estável:</p>
<pre class="t">npm install -D babel-plugin-react-compiler</pre>
<pre class="t">// next.config.ts
const nextConfig: NextConfig = { reactCompiler: true };</pre>
<div class="cards">
<div class="card"><b>O que muda</b>Na maior parte do código, você para de escrever <code>memo</code>, <code>useMemo</code> e <code>useCallback</code> à mão.</div>
<div class="card"><b>O que não muda</b>Ele não conserta arquitetura: estado no lugar errado, lista de 2.000 itens na tela e bibliotecas pesadas continuam sendo problemas seus.</div>
<div class="card"><b>Regras do React</b>Ele exige componentes puros: nada de mudar props, variáveis de fora ou ler <code>ref.current</code> durante a renderização. O ESLint aponta.</div>
</div>
<div class="free">O playground não roda o compilador; por isso a oficina pede os hooks à mão, para você entender o que ele faz por você.</div>`},
{t:'Arquitetura antes de hooks', h:`
<div class="cards">
<div class="card"><b>Estado perto de quem usa</b>Um relógio que muda a cada segundo no topo da página faz a página inteira renderizar a cada segundo. Num componente <code>&lt;Relogio /&gt;</code> próprio, só ele renderiza.</div>
<div class="card"><b>Mostre menos</b>2.000 linhas no DOM pesam mais que qualquer hook. Pagine, "mostrar mais" ou virtualize (TanStack Virtual).</div>
<div class="card"><b>Server Components</b>O que não precisa de interação fica no servidor: zero JavaScript no navegador para essa parte.</div>
<div class="card"><b>children como prop</b>Um componente cliente que recebe <code>children</code> não renderiza de novo esses filhos quando o próprio estado muda.</div>
</div>`},
{t:'useDeferredValue: o campo responde primeiro', rota:'/', h:`
<p>Quando um pedaço da tela é lento e depende do que se digita, <code>useDeferredValue</code> deixa o campo atualizar na hora e a parte lenta acompanhar logo depois, sem travar a digitação. Digite rápido no campo.</p>
<pre class="t">const adiado = useDeferredValue(texto);
&lt;ListaLenta texto={adiado} /&gt;   // com memo, para só redesenhar quando "adiado" mudar</pre>`,
arq:[{n:'app/page.tsx', c:LAB25_DEFER}].concat(ARQS7(BASE7))},
{t:'Carregar sob demanda: next/dynamic', rota:'/', h:`
<p>Um componente pesado (gráfico, editor, mapa) que não aparece de início não precisa ir no JavaScript da primeira carga:</p>
<pre class="t">import dynamic from "next/dynamic";

const Grafico = dynamic(() =&gt; import("./Grafico"), {
  loading: () =&gt; &lt;p&gt;Carregando o gráfico…&lt;/p&gt;,
  // ssr: false  → só no navegador (bibliotecas que usam window). Só vale em Client Components
});</pre>
<div class="free">No React puro, o equivalente é <code>React.lazy(() =&gt; import("./Grafico"))</code> dentro de um <code>&lt;Suspense&gt;</code>. Clique no botão: o "Carregando" aparece enquanto o arquivo chega.</div>`,
arq:[{n:'app/page.tsx', c:LAB25_DYN_PAGE},{n:'app/Grafico.tsx', c:LAB25_DYN_GRAF}].concat(ARQS7(BASE7))},
{t:'Web Vitals: o que o usuário sente', h:`
<table class="cmp"><tr><th>Métrica</th><th>Mede</th><th>Bom</th><th>Ajuda</th></tr>
<tr><td><b>LCP</b> (Largest Contentful Paint)</td><td>Quando o maior elemento aparece</td><td>até 2,5 s</td><td><code>next/image</code> com <code>preload</code> na imagem principal, Server Components, streaming</td></tr>
<tr><td><b>CLS</b> (Cumulative Layout Shift)</td><td>Quanto a página "pula"</td><td>até 0,1</td><td><code>width</code>/<code>height</code> nas imagens, <code>next/font</code>, espaço reservado nos loadings</td></tr>
<tr><td><b>INP</b> (Interaction to Next Paint)</td><td>Quanto demora a responder a um clique ou tecla</td><td>até 200 ms</td><td>Menos renderização, <code>useDeferredValue</code>/<code>useTransition</code>, menos JavaScript</td></tr></table>
<div class="cards">
<div class="card"><b>Onde ver</b>Lighthouse (Chrome DevTools), PageSpeed Insights e, no Vercel, a aba <b>Speed Insights</b> com dados de usuários reais.</div>
<div class="card"><b>Tamanho do JavaScript</b><code>npm run build</code> mostra o peso de cada rota. Para ver o que pesa: <code>npx next experimental-analyze</code>.</div>
</div>`}
],
resumo:['Um componente renderiza quando o estado dele, o pai ou um Context usado mudam; renderizar é rodar a função, não mexer no DOM.','Meça antes (Profiler) e otimize o que pesa.','<code>memo</code> pula renderização com props iguais; <code>useCallback</code> e <code>useMemo</code> mantêm as mesmas referências e resultados.','O React Compiler (<code>reactCompiler: true</code>) memoriza sozinho, mas não conserta arquitetura.','Estado perto de quem usa, listas menores e Server Components valem mais que hooks.','<code>useDeferredValue</code> mantém a digitação fluida; <code>next/dynamic</code> adia o código pesado.','Web Vitals: LCP, CLS e INP.'],
oficinaIntro:`<p>A lista de 2.000 alunos funciona, mas tudo renderiza o tempo todo. Cada componente chama <code>contar()</code> (em <code>lib/medir.ts</code>): é assim que as verificações sabem quantas vezes ele renderizou. Otimize sem mudar o que aparece na tela.</p>`,
oficina:{rota:'/', abrir:'app/page.tsx', arquivos:OF25_INI, sol:OF25_SOL},
pratica:[
{t:'Mostre 50 por vez', d:'A lista desenha os 2.000 alunos. Crie o estado <code>limite</code> (começa em 50), mostre <code>filtrados.slice(0, limite)</code> e um botão <code>#mais</code> ("Mostrar mais") que soma 50, só enquanto houver mais alunos.', obs:'O total (<code>#total</code>) continua contando todos.',
check: async t => { await t.esperar(() => t.$$('li').length > 0, 4000); const n0 = t.$$('li').length; if (n0 !== 50) return t.ok(false, 'Esperava 50 linhas; há ' + n0 + '.'); if (!t.$('#mais')) return t.ok(false, 'Falta o botão #mais.'); await t.clicar('#mais'); await t.espera(200); return t.ok(t.$$('li').length === 100 && /2000 alunos/.test(t.$('#total').textContent), 'Depois de "Mostrar mais", esperava 100 linhas e o total de 2000 (há ' + t.$$('li').length + ').'); }},
{t:'Estatísticas sem renderizar à toa', d:'Embrulhe <code>Estatisticas</code> com <code>memo</code> (<code>export const Estatisticas = memo(function Estatisticas(...) { ... })</code>). A prop <code>alunos</code> é sempre o mesmo array: digitar na busca não deve redesenhar as estatísticas.', obs:'Antes do memo, cada letra roda o cálculo pesado de novo.',
check: async t => { if (!/memo\(/.test(t.fonte('components/Estatisticas.tsx'))) return t.ok(false, 'Use memo em components/Estatisticas.tsx.'); window.__contagem = {}; for (const txt of ['a', 'an', 'ana']) { await t.digitar('#busca', txt); await t.espera(60); } const n = (window.__contagem || {}).Estatisticas || 0; await t.digitar('#busca', ''); return t.ok(n === 0, 'Digitar 3 letras redesenhou as Estatísticas ' + n + ' vez(es).'); }},
{t:'Filtre só quando a busca mudar', d:'Na página, troque <code>const filtrados = filtrar(alunos, busca)</code> por <code>useMemo(() =&gt; filtrar(alunos, busca), [busca])</code>. Marcar "Mostrar notas" não deve refazer o filtro.', obs:'<code>filtrar</code> chama <code>contar("filtrar")</code>.',
check: async t => { if (!/useMemo\(/.test(t.fonte('app/page.tsx'))) return t.ok(false, 'Use useMemo na página.'); await t.esperar(() => t.$('#detalhes'), 3000); window.__contagem = {}; await t.clicar('#detalhes'); await t.espera(150); await t.clicar('#detalhes'); await t.espera(150); const n = (window.__contagem || {}).filtrar || 0; window.__contagem = {}; await t.digitar('#busca', 'sofia'); await t.espera(150); const m = (window.__contagem || {}).filtrar || 0; await t.digitar('#busca', ''); return t.ok(n === 0 && m >= 1, 'Alternar "Mostrar notas" chamou filtrar ' + n + ' vez(es) (deve ser 0); mudar a busca chamou ' + m + ' (deve ser 1 ou mais).'); }},
{t:'Selecionar redesenha só duas linhas', d:'<code>LinhaAluno</code> já tem <code>memo</code>, mas recebe <code>onSelecionar={(id) =&gt; ...}</code>: uma função nova a cada renderização. Use <code>useCallback</code> (ou passe <code>setSelecionado</code>, que já é estável). Clicar num aluno deve redesenhar só a linha que perdeu e a que ganhou a seleção.', obs:'Antes: as 50 linhas renderizam a cada clique.',
check: async t => { await t.esperar(() => t.$$('button.linha').length > 3, 3000); window.__contagem = {}; t.$$('button.linha')[2].click(); await t.espera(150); const a = (window.__contagem || {}).LinhaAluno || 0; window.__contagem = {}; t.$$('button.linha')[3].click(); await t.espera(150); const b = (window.__contagem || {}).LinhaAluno || 0; return t.ok(a >= 1 && a <= 2 && b === 2, 'Selecionar um aluno redesenhou ' + a + ' e depois ' + b + ' linhas (esperado: 1 e 2).'); }},
{t:'Relatório sob demanda', d:'Troque <code>import Relatorio from "@/components/Relatorio"</code> por <code>const Relatorio = dynamic(() =&gt; import("@/components/Relatorio"), { loading: () =&gt; &lt;p id="carregando-relatorio"&gt;Carregando o relatório…&lt;/p&gt; })</code>. O arquivo só deve ser carregado quando alguém clicar em "Ver relatório".', obs:'O arquivo do relatório chama <code>contar("modulo:Relatorio")</code> quando é carregado.',
check: async t => { const f = t.fonte('app/page.tsx'); if (!/dynamic\(\s*\(\)\s*=>\s*import\(/.test(f) || /^import Relatorio/m.test(f)) return t.ok(false, 'Use dynamic(() => import("@/components/Relatorio")) e tire o import estático.'); window.__contagem = {}; await t.remontar(); await t.esperar(() => t.$('#ver-relatorio'), 4000); const antes = (window.__contagem || {})['modulo:Relatorio'] || 0; await t.clicar('#ver-relatorio'); const carregando = await t.esperar(() => t.$('#carregando-relatorio'), 1500); const ok = await t.esperar(() => t.$('#relatorio'), 4000); return t.ok(antes === 0 && carregando && ok, 'O relatório ' + (antes ? 'foi carregado antes do clique' : !carregando ? 'não mostrou #carregando-relatorio' : 'não apareceu') + '.'); }},
{t:'Ligue o React Compiler', d:'Em <code>next.config.ts</code>, acrescente <code>reactCompiler: true</code>.', obs:'No seu projeto, instale também <code>babel-plugin-react-compiler</code>. Com ele ligado, a maioria dos <code>memo</code>/<code>useMemo</code>/<code>useCallback</code> desta oficina seria feita sozinha.',
check: async t => t.ok(/reactCompiler\s*:\s*true/.test(t.fonte('next.config.ts')), 'Acrescente reactCompiler: true ao next.config.ts.')}
],
quiz:[
{q:'O pai renderiza de novo. O que acontece com um filho <b>sem</b> memo?', ops:['Nada','Renderiza também, mesmo com as mesmas props','Só renderiza se tiver estado','É desmontado'], ok:1, exp:'Por padrão, todos os filhos renderizam junto com o pai.'},
{q:'Por que <code>memo</code> não adianta com <code>onClick={() =&gt; selecionar(id)}</code> vindo do pai?', ops:['memo só funciona com números','A arrow function é nova a cada renderização: a prop sempre "muda"','Porque falta "use client"','memo não funciona com listas'], ok:1, exp:'useCallback mantém a mesma função; ou passe uma função que já é estável.'},
{q:'<code>useMemo(() =&gt; filtrar(alunos, busca), [busca])</code> refaz o filtro quando:', ops:['A cada renderização','Só quando busca muda','Nunca','Quando alunos é editado em outro arquivo'], ok:1, exp:'O resultado fica guardado até uma dependência mudar.'},
{q:'O que o React Compiler faz?', ops:['Transforma JavaScript em TypeScript','Aplica memorização automática no build, onde é seguro','Deixa o servidor mais rápido','Substitui o Next'], ok:1, exp:'Ele dispensa a maior parte dos memo/useMemo/useCallback manuais.'},
{q:'Um relógio no topo da página atualiza a cada segundo e a página inteira renderiza junto. A melhor correção:', ops:['useMemo em tudo','Mover o relógio para um componente próprio, com o estado dentro dele','Aumentar o intervalo para 10 s','Usar Context'], ok:1, exp:'Estado perto de quem usa: só o relógio renderiza.'},
{q:'<code>next/dynamic</code> serve para:', ops:['Criar rotas dinâmicas','Carregar o código de um componente só quando ele for aparecer','Buscar dados no servidor','Mudar o tema'], ok:1, exp:'O JavaScript desse componente sai da carga inicial.'},
{q:'Qual Web Vital mede o quanto a página "pula" enquanto carrega?', ops:['LCP','CLS','INP','TTFB'], ok:1, exp:'Cumulative Layout Shift. Imagens com medidas e next/font ajudam.'}
],
prog:[
{t:'Campo fluido com useDeferredValue', enun:'A busca filtra uma lista lenta e a digitação trava. Mantenha o campo respondendo na hora e deixe a lista acompanhar com <code>useDeferredValue</code>, mostrando "Atualizando…" enquanto a lista está atrasada.', dica:'<code>const adiado = useDeferredValue(texto)</code>; passe <code>adiado</code> à lista (com <code>memo</code>) e compare <code>texto !== adiado</code>.',
coment:'Sem o <code>memo</code> na lista, ela renderizaria junto com o campo e o ganho sumiria.',
arq:[{n:'app/page.tsx', c:LAB25_DEFER}].concat(ARQS7(BASE7))},
{t:'React.lazy sem o Next', enun:'Faça o mesmo carregamento sob demanda do slide com o React puro: <code>React.lazy</code> e <code>Suspense</code>.', dica:'<code>const Grafico = lazy(() =&gt; import("./Grafico"))</code> e <code>&lt;Suspense fallback={...}&gt;&lt;Grafico /&gt;&lt;/Suspense&gt;</code>.',
coment:'No Next, prefira <code>next/dynamic</code>: ele integra com o servidor e permite <code>ssr: false</code>.',
arq:[{n:'app/page.tsx', c:`"use client";

import { lazy, Suspense, useState } from "react";

const Grafico = lazy(() => import("./Grafico"));

export default function Pagina() {
  const [ver, setVer] = useState(false);
  return (
    <main className="mx-auto max-w-sm space-y-3 p-6">
      <button onClick={() => setVer(true)} className="rounded bg-blue-600 px-3 py-1 text-white">Mostrar gráfico</button>
      {ver && (
        <Suspense fallback={<p className="text-slate-500">Carregando…</p>}>
          <Grafico />
        </Suspense>
      )}
    </main>
  );
}
`},{n:'app/Grafico.tsx', c:LAB25_DYN_GRAF}].concat(ARQS7(BASE7))}
],
desafio:{titulo:'Painel da coordenação rápido', rota:'/', abrir:'app/page.tsx',
enun:`<p>O painel mostra um relógio, os indicadores da turma, a lista de alunos e uma aba de histórico. Ele funciona, mas o relógio faz <b>tudo</b> renderizar a cada segundo, e o código do histórico vem junto mesmo se ninguém abrir a aba. Deixe-o rápido sem mudar o que aparece:</p>
<p>o relógio não pode redesenhar indicadores nem linhas; digitar na busca não redesenha os indicadores (<code>Kpis</code>), mas trocar a turma sim; selecionar um aluno redesenha no máximo duas linhas; o histórico só é carregado ao abrir a aba, com um loading.</p>`,
arquivos:Object.assign({}, D25, {'components/Kpis.tsx':KPIS25(false), 'app/page.tsx':PAINEL25_INI}),
sol:Object.assign({}, D25, {'components/Kpis.tsx':KPIS25(true), 'components/Relogio.tsx':RELOGIO25, 'app/page.tsx':PAINEL25}),
req:[
{t:'O relógio só redesenha a si mesmo', check: async t => { await t.esperar(() => t.$('#relogio'), 4000); const r0 = t.$('#relogio').textContent; window.__contagem = {}; await t.espera(2300); const c = window.__contagem || {}; return t.ok(t.$('#relogio').textContent !== r0 && !c.Kpis && !c.LinhaAluno, 'Em 2 segundos parado, Kpis renderizou ' + (c.Kpis || 0) + ' e as linhas ' + (c.LinhaAluno || 0) + ' vez(es); o relógio ' + (t.$('#relogio').textContent !== r0 ? 'andou' : 'parou') + '.'); }},
{t:'Indicadores: busca não, turma sim', check: async t => { window.__contagem = {}; await t.digitar('#busca', 'ana'); await t.espera(100); await t.digitar('#busca', ''); await t.espera(100); const busca = (window.__contagem || {}).Kpis || 0; const sel = t.$('#turma'); const set = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set; set.call(sel, '2'); sel.dispatchEvent(new Event('change', { bubbles: true })); await t.espera(200); const turma = (window.__contagem || {}).Kpis || 0; set.call(sel, '1'); sel.dispatchEvent(new Event('change', { bubbles: true })); await t.espera(200); return t.ok(busca === 0 && turma >= 1, 'Digitar redesenhou Kpis ' + busca + ' vez(es) (deve ser 0); trocar a turma, ' + turma + ' (deve ser 1 ou mais).'); }},
{t:'Selecionar redesenha no máximo duas linhas', check: async t => { await t.esperar(() => t.$$('button.linha').length > 3, 3000); t.$$('button.linha')[1].click(); await t.espera(150); window.__contagem = {}; t.$$('button.linha')[2].click(); await t.espera(150); const n = (window.__contagem || {}).LinhaAluno || 0; return t.ok(n > 0 && n <= 2, 'Selecionar redesenhou ' + n + ' linhas.'); }},
{t:'Histórico sob demanda', check: async t => { window.__contagem = {}; await t.remontar(); await t.esperar(() => t.$('#aba-historico'), 4000); const antes = (window.__contagem || {})['modulo:Historico'] || 0; await t.clicar('#aba-historico'); const ok = await t.esperar(() => t.$('#historico'), 4000); await t.clicar('#aba-alunos'); return t.ok(antes === 0 && ok, antes ? 'O código do histórico foi carregado antes de abrir a aba.' : 'O histórico não apareceu.'); }},
{t:'A tela mostra o mesmo de antes', check: async t => { await t.esperar(() => t.$('#busca'), 3000); await t.digitar('#busca', 'Ana'); await t.espera(200); const total = t.$('#total').textContent; const kpi = t.$('#kpi-alunos').textContent; await t.digitar('#busca', ''); return t.ok(/^100 alunos/.test(total) && kpi === '500', 'Na turma 1, a busca "Ana" deve achar 100 alunos e o indicador mostrar 500 (veio "' + total + '" e "' + kpi + '").'); }}
]},
projeto:{versao:'Complementar · Performance',
intro:`<p>Aplique no Portal o que mediu aqui: Profiler nas telas com listas grandes, o React Compiler ligado e os gráficos da aula 22 carregados sob demanda.</p>`,
lab:{rota:'/', arquivos:ARQS7(OF25_SOL)},
passos:[
{t:'Meça o Portal', d:'<p>Instale a extensão <b>React Developer Tools</b> no Chrome. Rode <code>npm run build &amp;&amp; npm run start</code>, abra a aba <b>Profiler</b>, grave enquanto digita na busca de alunos e anote os componentes que mais renderizam.</p>'},
{t:'Ligue o React Compiler', cmd:`npm install -D babel-plugin-react-compiler`, arq:[{n:'next.config.ts (trecho)', c:`const nextConfig: NextConfig = {
  reactCompiler: true,
  // …o que já existia (images da aula 22)
};`}], depois:'<p>Rode <code>npm run lint</code>: avisos de "regras do React" mostram os componentes que o compilador não consegue otimizar.</p>'},
{t:'Gráficos sob demanda', d:'<p>Na página de desempenho (aula 22), carregue o gráfico com <code>next/dynamic</code>: o Recharts sai do JavaScript inicial da rota.</p>', arq:[{n:'src/components/GraficoMediasDinamico.tsx', c:`"use client";

import dynamic from "next/dynamic";

// O Recharts (pesado) só é baixado quando o gráfico aparece
export const GraficoMedias = dynamic(() => import("./GraficoMedias").then((m) => m.GraficoMedias), {
  loading: () => <div className="h-[300px] animate-pulse rounded-xl bg-slate-200" />,
});
`}]},
{t:'Compare o peso', cmd:`npm run build`, depois:'<p>Compare a coluna de tamanho da rota <code>/professor/desempenho</code> antes e depois. O espaço reservado no <code>loading</code> evita que a página pule (CLS).</p>'}
],
checklist:['Profiler usado em pelo menos uma tela, com anotações','React Compiler ligado e lint sem avisos de regras do React','Gráficos carregados com next/dynamic e loading com altura reservada','Listas longas paginadas ou com "mostrar mais"'],
commit:`git add .
git commit -m "Complementar: performance (React Compiler, carregamento sob demanda)"
git push`}
});
}

{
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
}

{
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
}

{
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
}

})();
