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
