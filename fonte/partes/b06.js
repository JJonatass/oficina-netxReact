/* Aula 06 — Estados e eventos */
const CHAMADA_INI = `import type { Aluno } from "@/lib/dados";

export function Chamada({ alunos }: { alunos: Aluno[] }) {
  return (
    <div className="space-y-4">
      <p className="font-semibold">Presentes: {alunos.length} de {alunos.length}</p>

      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {alunos.map((a) => (
          <li key={a.id} className="flex items-center justify-between px-4 py-2">
            <span>{a.nome}</span>
            <button className="rounded-lg bg-green-100 px-3 py-1 text-sm font-medium text-green-800">
              Presente
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
`;
const CHAMADA_SOL = `"use client";

import { useState } from "react";
import type { Aluno } from "@/lib/dados";

export function Chamada({ alunos }: { alunos: Aluno[] }) {
  // Guardamos só quem faltou: o resto está presente.
  const [faltas, setFaltas] = useState<number[]>([]);
  const [busca, setBusca] = useState("");
  const [salvaEm, setSalvaEm] = useState<string | null>(null);

  function alternar(id: number) {
    setSalvaEm(null);
    setFaltas((atual) => (atual.includes(id) ? atual.filter((f) => f !== id) : [...atual, id]));
  }

  const presentes = alunos.length - faltas.length;
  const visiveis = alunos.filter((a) => a.nome.toLowerCase().includes(busca.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold">Presentes: {presentes} de {alunos.length}</p>
        <div className="flex gap-2">
          <button onClick={() => setFaltas([])} className="rounded-lg border bg-white px-3 py-1 text-sm">
            Todos presentes
          </button>
          <button
            onClick={() => setSalvaEm(new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }))}
            className="rounded-lg bg-blue-600 px-3 py-1 text-sm font-semibold text-white"
          >
            Salvar chamada
          </button>
        </div>
      </div>

      {faltas.length > 0 && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          {faltas.length} {faltas.length === 1 ? "falta registrada" : "faltas registradas"}
        </p>
      )}
      {salvaEm && <p className="text-sm text-green-700">Chamada salva às {salvaEm}.</p>}

      <input
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        placeholder="Buscar aluno"
        className="w-full rounded-lg border px-3 py-2"
      />

      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {visiveis.map((a) => {
          const faltou = faltas.includes(a.id);
          return (
            <li key={a.id} className="flex items-center justify-between px-4 py-2">
              <span>{a.nome}</span>
              <button
                onClick={() => alternar(a.id)}
                className={
                  "rounded-lg px-3 py-1 text-sm font-medium " +
                  (faltou ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800")
                }
              >
                {faltou ? "Falta" : "Presente"}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
`;
const PAGINA_CHAMADA = `import { Chamada } from "@/components/Chamada";
import { alunos } from "@/lib/dados";

// Esta página continua sendo um Server Component: ela só entrega os dados.
export default function PaginaChamada() {
  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Chamada · Algoritmos · 12/03</h1>
      <Chamada alunos={alunos} />
    </main>
  );
}
`;
const OPTATIVAS_INI = `const optativas = [
  { id: 1, nome: "Inteligência Artificial", vagas: 3 },
  { id: 2, nome: "Computação em Nuvem", vagas: 1 },
  { id: 3, nome: "Jogos Digitais", vagas: 0 },
  { id: 4, nome: "Segurança da Informação", vagas: 5 },
];

export default function Optativas() {
  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Optativas 2026.2</h1>
    </main>
  );
}
`;

MODS.push({
id:'estado', n:6, u:2, curto:'Estados e eventos',
titulo:'Estados e eventos',
sub:'use client, useState, onClick, onChange e renderização condicional',
slides:[
{t:'Como tornar a aplicação interativa?', h:`
<div class="problema"><b>O problema</b>Na hora da chamada, o professor quer tocar no nome de cada aluno para marcar a falta, ver o contador de presentes mudar na hora e salvar. Até agora, nossas páginas só desenham: nada nelas reage a um clique.</div>
<p class="lead">Interatividade no React é <b>estado</b> mais <b>eventos</b>: o componente guarda um valor que pode mudar, o clique muda esse valor, e o React desenha a tela de novo com o valor novo. Esse código precisa rodar no navegador: é um <b>Client Component</b>.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>saber quando usar <code>"use client"</code> e onde colocá-lo;</li>
<li>tratar eventos como <code>onClick</code> e <code>onChange</code>;</li>
<li>guardar e atualizar estado com <code>useState</code>, sem mutar arrays e objetos;</li>
<li>mostrar partes da tela conforme condições e controlar campos de formulário.</li></ul></div>`},
{t:'Server e Client Components', h:`
<table class="cmp"><tr><th></th><th>Server Component (padrão)</th><th>Client Component (<code>"use client"</code>)</th></tr>
<tr><td>Onde roda</td><td>No servidor, uma vez por requisição</td><td>No servidor (HTML inicial) e no navegador</td></tr>
<tr><td>Pode usar</td><td>async/await, banco, segredos, arquivos</td><td><code>useState</code>, <code>useEffect</code>, eventos, <code>window</code>, <code>localStorage</code></td></tr>
<tr><td>Não pode usar</td><td>Hooks e eventos</td><td>Segredos e acesso direto ao banco</td></tr>
<tr><td>JavaScript enviado</td><td>Nenhum</td><td>O código do componente e dos que ele importa</td></tr></table>
<div class="cards">
<div class="card"><b>A diretiva marca uma fronteira</b><code>"use client"</code> na primeira linha vale para o arquivo e para tudo que ele importa.</div>
<div class="card"><b>Empurre para as folhas</b>A página continua Server Component e só a parte interativa (a lista da chamada) vira Client.</div>
<div class="card"><b>Props atravessam a fronteira</b>O servidor passa dados (texto, números, arrays, objetos simples). Funções não atravessam.</div>
</div>`},
{t:'Eventos', h:`
<p class="lead">Eventos são props que começam com <code>on</code> e recebem uma <b>função</b>. O React chama a função quando o evento acontece, passando um objeto com os detalhes.</p>
<pre class="t">&lt;button onClick={salvar}&gt;Salvar&lt;/button&gt;              // ✓ passa a função
&lt;button onClick={salvar()}&gt;Salvar&lt;/button&gt;            // ✕ chama na hora de desenhar
&lt;button onClick={() =&gt; alternar(aluno.id)}&gt;...      // ✓ arrow para passar argumento

&lt;input onChange={(e) =&gt; setBusca(e.target.value)} /&gt;  // e.target é o campo
&lt;form onSubmit={(e) =&gt; { e.preventDefault(); ... }}&gt;  // impede o recarregamento</pre>
<div class="cards">
<div class="card"><b>Mais usados</b><code>onClick</code>, <code>onChange</code>, <code>onSubmit</code>, <code>onKeyDown</code>, <code>onBlur</code>.</div>
<div class="card"><b>Tipos</b>O TS infere o tipo do evento quando a função é escrita direto no JSX. Fora dele: <code>React.ChangeEvent&lt;HTMLInputElement&gt;</code>.</div>
</div>`},
{t:'useState: a memória do componente', rota:'/', h:`
<p class="lead">Uma variável comum é recriada a cada renderização e mudá-la não redesenha nada. <code>useState</code> guarda um valor entre renderizações e devolve a função que o atualiza.</p>
<div class="fluxo"><div><b>1. Evento</b>O professor clica no aluno</div><span>→</span><div><b>2. set</b><code>setFaltas(...)</code> pede o valor novo</div><span>→</span><div><b>3. Renderização</b>O React chama o componente de novo</div><span>→</span><div><b>4. Tela</b>Só o que mudou é atualizado</div></div>`,
arq:[{n:'app/page.tsx', c:`"use client";

import { useState } from "react";

export default function Contador() {
  const [faltas, setFaltas] = useState(0);
  let comum = 0; // não sobrevive: volta a 0 a cada renderização

  return (
    <main className="space-y-3 p-8">
      <p className="text-2xl font-bold">{faltas} faltas</p>
      <div className="flex gap-2">
        <button onClick={() => setFaltas((f) => f + 1)} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
          Registrar falta
        </button>
        <button onClick={() => { comum++; console.log("comum =", comum); }} className="rounded-lg border px-4 py-2">
          Variável comum
        </button>
        <button onClick={() => setFaltas(0)} className="rounded-lg border px-4 py-2" disabled={faltas === 0}>
          Zerar
        </button>
      </div>
    </main>
  );
}
`}]},
{t:'Estado imutável', h:`
<p class="lead">O React compara o valor antigo com o novo para saber se redesenha. Se você <b>altera</b> o array ou objeto que já está no estado, para ele nada mudou. Sempre crie um <b>novo</b>.</p>
<pre class="t">// ✕ muta o array: a tela não atualiza
faltas.push(id); setFaltas(faltas);

// ✓ arrays: crie outro
setFaltas([...faltas, id]);                         // incluir
setFaltas(faltas.filter((f) =&gt; f !== id));          // remover
setAlunos(alunos.map((a) =&gt; a.id === id ? { ...a, nome } : a));   // alterar um

// ✓ objetos: copie com spread e troque o campo
setFiltro({ ...filtro, turma: 2 });</pre>
<div class="free"><b>Baseado no anterior?</b> Passe uma função: <code>setFaltas((atual) =&gt; [...atual, id])</code>. O React entrega o valor mais recente, mesmo com várias atualizações seguidas.</div>`},
{t:'Renderização condicional', h:`
<div class="cards">
<div class="card"><b>&amp;&amp;</b>Mostra ou nada: <code>{faltas.length &gt; 0 &amp;&amp; &lt;Alerta /&gt;}</code></div>
<div class="card"><b>Ternário</b>Um ou outro: <code>{faltou ? "Falta" : "Presente"}</code></div>
<div class="card"><b>return antecipado</b><code>if (alunos.length === 0) return &lt;p&gt;Turma vazia&lt;/p&gt;;</code></div>
<div class="card"><b>Classes condicionais</b><code>className={"px-3 " + (ativo ? "bg-blue-600" : "bg-white")}</code></div>
</div>
<div class="alerta"><b>Cuidado com o zero.</b> <code>{faltas.length &amp;&amp; &lt;p&gt;...&lt;/p&gt;}</code> mostra um <b>0</b> na tela quando a lista está vazia. Compare explicitamente: <code>faltas.length &gt; 0 &amp;&amp; ...</code>.</div>`},
{t:'Campos controlados', rota:'/', h:`
<p class="lead">Um campo é <b>controlado</b> quando o valor dele vem do estado (<code>value</code>) e cada tecla atualiza o estado (<code>onChange</code>). Assim o React sempre sabe o que está escrito e você pode filtrar, validar ou limpar o campo.</p>`,
arq:[{n:'app/page.tsx', c:`"use client";

import { useState } from "react";

const alunos = ["Ana Beatriz", "Bruno Costa", "Carla Dias", "Diego Ramos", "Elisa Martins"];

export default function Busca() {
  const [busca, setBusca] = useState("");
  const filtrados = alunos.filter((a) => a.toLowerCase().includes(busca.toLowerCase()));

  return (
    <main className="max-w-sm space-y-3 p-8">
      <input
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        placeholder="Buscar aluno"
        className="w-full rounded-lg border px-3 py-2"
      />
      {busca && <button onClick={() => setBusca("")} className="text-sm text-blue-600">Limpar busca</button>}
      <ul className="list-disc pl-6">
        {filtrados.map((a) => <li key={a}>{a}</li>)}
      </ul>
      {filtrados.length === 0 && <p className="text-slate-500">Nenhum aluno encontrado.</p>}
    </main>
  );
}
`}]},
{t:'Levantando o estado', rota:'/', h:`
<p class="lead">Quando dois componentes precisam do mesmo dado, o estado sobe para o <b>pai comum</b>. O pai passa o valor para baixo por props e passa também uma <b>função</b> para o filho avisar que algo mudou.</p>
<div class="cards">
<div class="card"><b>O pai decide</b><code>Chamada</code> guarda as faltas e conta os presentes.</div>
<div class="card"><b>O filho avisa</b><code>LinhaAluno</code> recebe <code>faltou</code> e <code>onAlternar</code>; não tem estado próprio.</div>
<div class="card"><b>Tipo da função</b><code>onAlternar: () =&gt; void</code></div>
</div>`,
arq:[{n:'components/LinhaAluno.tsx', c:`interface LinhaAlunoProps {
  nome: string;
  faltou: boolean;
  onAlternar: () => void;
}

export function LinhaAluno({ nome, faltou, onAlternar }: LinhaAlunoProps) {
  return (
    <li className="flex items-center justify-between px-4 py-2">
      <span>{nome}</span>
      <button onClick={onAlternar} className={faltou ? "text-red-600" : "text-green-700"}>
        {faltou ? "Falta" : "Presente"}
      </button>
    </li>
  );
}
`},{n:'app/page.tsx', c:`"use client";

import { useState } from "react";
import { LinhaAluno } from "@/components/LinhaAluno";

const alunos = [
  { id: 1, nome: "Ana Beatriz" },
  { id: 2, nome: "Bruno Costa" },
  { id: 3, nome: "Carla Dias" },
];

export default function Chamada() {
  const [faltas, setFaltas] = useState<number[]>([]);
  const alternar = (id: number) =>
    setFaltas((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  return (
    <main className="max-w-sm space-y-2 p-8">
      <p>Presentes: {alunos.length - faltas.length}</p>
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {alunos.map((a) => (
          <LinhaAluno key={a.id} nome={a.nome} faltou={faltas.includes(a.id)} onAlternar={() => alternar(a.id)} />
        ))}
      </ul>
    </main>
  );
}
`}]},
{t:'useReducer: várias ações, uma regra', rota:'/', h:`
<p>Quando o mesmo estado muda de vários jeitos (marcar, desmarcar, todos presentes, limpar), espalhar <code>setState</code> pelos botões fica confuso. Com <code>useReducer</code>, as mudanças viram <b>ações</b> e a regra fica numa função só.</p>
<pre class="t">type Acao = { tipo: "alternar"; id: number } | { tipo: "todos" } | { tipo: "limpar" };

function reducer(faltas: number[], acao: Acao): number[] {      // estado atual + ação → novo estado
  switch (acao.tipo) {
    case "alternar": return faltas.includes(acao.id) ? faltas.filter((x) =&gt; x !== acao.id) : [...faltas, acao.id];
    case "todos": return [];
    case "limpar": return alunos.map((a) =&gt; a.id);
  }
}

const [faltas, despachar] = useReducer(reducer, []);
&lt;button onClick={() =&gt; despachar({ tipo: "todos" })}&gt;Todos presentes&lt;/button&gt;</pre>
<div class="cards">
<div class="card"><b>useState</b>Um valor que muda de um ou dois jeitos: aberto/fechado, texto do campo.</div>
<div class="card"><b>useReducer</b>Várias ações sobre o mesmo estado, ou um estado com várias partes que mudam juntas. O reducer é uma função pura: fácil de testar (aula 23).</div>
</div>`,
arq:[{n:'app/page.tsx', c:`"use client";

import { useReducer } from "react";

const alunos = [
  { id: 1, nome: "Ana Beatriz" },
  { id: 2, nome: "Bruno Costa" },
  { id: 3, nome: "Heitor Araújo" },
];

type Acao = { tipo: "alternar"; id: number } | { tipo: "todos" } | { tipo: "ninguem" };

// Regra única: toda mudança na chamada passa por aqui
function reducer(faltas: number[], acao: Acao): number[] {
  switch (acao.tipo) {
    case "alternar":
      return faltas.includes(acao.id) ? faltas.filter((x) => x !== acao.id) : [...faltas, acao.id];
    case "todos":
      return [];
    case "ninguem":
      return alunos.map((a) => a.id);
  }
}

export default function Chamada() {
  const [faltas, despachar] = useReducer(reducer, []);

  return (
    <main className="mx-auto max-w-sm space-y-3 p-6">
      <p className="font-semibold">Presentes: {alunos.length - faltas.length} de {alunos.length}</p>
      <ul className="space-y-1">
        {alunos.map((a) => (
          <li key={a.id}>
            <button onClick={() => despachar({ tipo: "alternar", id: a.id })} className="w-full rounded border bg-white px-3 py-1 text-left">
              {a.nome}: {faltas.includes(a.id) ? "Falta" : "Presente"}
            </button>
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <button onClick={() => despachar({ tipo: "todos" })} className="rounded bg-blue-600 px-3 py-1 text-white">Todos presentes</button>
        <button onClick={() => despachar({ tipo: "ninguem" })} className="rounded border px-3 py-1">Ninguém veio</button>
      </div>
    </main>
  );
}
`},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'useId: ids que não se repetem', h:`
<p>O <code>htmlFor</code> do rótulo precisa apontar para o <code>id</code> do campo (aula 03). Num componente usado várias vezes na mesma tela, um id fixo se repetiria. <code>useId</code> gera um id único por instância, igual no servidor e no navegador:</p>
<pre class="t">import { useId } from "react";

export function CampoNota({ rotulo }: { rotulo: string }) {
  const id = useId();                      // ex.: «r1», «r2»…
  return (
    &lt;div&gt;
      &lt;label htmlFor={id}&gt;{rotulo}&lt;/label&gt;
      &lt;input id={id} type="number" /&gt;
    &lt;/div&gt;
  );
}</pre>
<div class="free">Não use <code>useId</code> para <code>key</code> de listas: a key vem do dado (o id do aluno).</div>`}
],
resumo:['<code>useReducer</code> junta várias ações numa regra; <code>useId</code> gera ids únicos para ligar <code>label</code> e campo.','<code>"use client"</code> marca a fronteira; deixe a página no servidor e só as partes interativas no cliente.','Eventos recebem funções: <code>onClick={salvar}</code>, nunca <code>onClick={salvar()}</code>.','<code>useState</code> guarda valores entre renderizações; o setter redesenha a tela.','Nunca mute arrays e objetos do estado: crie novos com spread, <code>filter</code> e <code>map</code>.','Campos controlados usam <code>value</code> + <code>onChange</code>; o estado sobe para o pai comum quando precisa ser compartilhado.'],
oficinaIntro:`<p>A página da chamada já mostra os alunos, mas nada responde ao clique. Transforme a lista num Client Component e faça a chamada funcionar. As verificações clicam nos botões do preview para conferir.</p>`,
oficina:{rota:'/', abrir:'components/Chamada.tsx', arquivos:{
'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'lib/dados.ts':DADOS,
'app/page.tsx':PAGINA_CHAMADA,
'components/Chamada.tsx':CHAMADA_INI},
sol:{
'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'lib/dados.ts':DADOS,
'app/page.tsx':PAGINA_CHAMADA,
'components/Chamada.tsx':CHAMADA_SOL}},
pratica:[
{t:'Transforme a lista em Client Component', d:'Ponha <code>"use client";</code> na primeira linha de <code>components/Chamada.tsx</code> e importe <code>useState</code> de <code>"react"</code>. A página continua sem a diretiva.', obs:'Sem <code>"use client"</code>, o Next.js recusaria o <code>useState</code> com um erro de build. A página não precisa mudar: ela só entrega os alunos.',
check: async t => { const f = t.fonte('components/Chamada.tsx'); if (!/^\s*["']use client["']/.test(f)) return t.ok(false, '"use client" precisa ser a primeira linha de Chamada.tsx.'); if (!/useState/.test(f)) return t.ok(false, 'Use useState em Chamada.tsx.'); return t.ok(!/^\s*["']use client["']/.test(t.fonte('app/page.tsx')), 'A página não precisa de "use client": deixe só no componente.'); }},
{t:'Alterne entre Presente e Falta', d:'Guarde no estado quem faltou (por exemplo, <code>useState&lt;number[]&gt;([])</code> com os ids). O botão de cada aluno alterna entre <b>Presente</b> e <b>Falta</b>, com cores diferentes.', obs:'Para alternar sem mutar: <code>atual.includes(id) ? atual.filter(...) : [...atual, id]</code>.',
check: async t => { const b = () => t.$('li button'); if (!b()) return t.ok(false, 'Cada aluno precisa de um botão dentro do <li>.'); if (!/presente/i.test(b().textContent)) return t.ok(false, 'No início, todos aparecem como Presente.'); const cor1 = getComputedStyle(b()).backgroundColor; await t.clicar(b()); const ok = /falta/i.test(b().textContent) && getComputedStyle(b()).backgroundColor !== cor1; await t.clicar(b()); return t.ok(ok && /presente/i.test(b().textContent), 'Ao clicar, o botão vira Falta (com outra cor); clicando de novo, volta a Presente.'); }},
{t:'Faça o contador acompanhar', d:'Calcule os presentes a partir do estado: <code>alunos.length - faltas.length</code>, e mostre <b>Presentes: X de Y</b>.', obs:'Não crie um segundo estado para o contador: ele é <b>derivado</b> das faltas. Dois estados que dizem a mesma coisa acabam discordando.',
check: async t => { if (!/Presentes:\s*6 de 6/.test(t.texto())) return t.ok(false, 'No início deve aparecer "Presentes: 6 de 6".'); await t.clicar(t.$('li button')); const ok = /Presentes:\s*5 de 6/.test(t.texto()); await t.clicar(t.$('li button')); return t.ok(ok, 'Depois de marcar uma falta, deve aparecer "Presentes: 5 de 6".'); }},
{t:'Botão Todos presentes', d:'Acrescente um botão <b>Todos presentes</b> que limpa as faltas de uma vez.', obs:'Um único <code>setFaltas([])</code> resolve: o React redesenha todos os botões.',
check: async t => { const bs = t.$$('li button'); if (bs.length < 2) return t.ok(false, 'Faltam os botões dos alunos.'); await t.clicar(bs[0]); await t.clicar(bs[1]); const todos = t.$$('button').find(b => /todos presentes/i.test(b.textContent)); if (!todos) return t.ok(false, 'Falta o botão "Todos presentes".'); await t.clicar(todos); return t.ok(/Presentes:\s*6 de 6/.test(t.texto()) && t.$$('li button').every(b => /presente/i.test(b.textContent)), 'Depois de "Todos presentes", todos voltam a Presente.'); }},
{t:'Avise quantas faltas há', d:'Só quando houver falta, mostre um aviso: <b>1 falta registrada</b> ou <b>2 faltas registradas</b>. Sem faltas, nada aparece.', obs:'Use <code>faltas.length &gt; 0 &amp;&amp; ...</code>. Com <code>faltas.length &amp;&amp;</code> apareceria um 0 solto na tela.',
check: async t => { if (/faltas? registradas?/i.test(t.texto())) return t.ok(false, 'Sem faltas, o aviso não deve aparecer.'); if (/(^|\s)0(\s|$)/.test(t.texto().replace(/\d+ de \d+/g, ''))) return t.ok(false, 'Apareceu um 0 solto na tela: compare com > 0.'); const bs = t.$$('li button'); await t.clicar(bs[0]); const um = /1 falta registrada/i.test(t.texto()); await t.clicar(bs[1]); const dois = /2 faltas registradas/i.test(t.texto()); await t.clicar(t.$$('li button')[0]); await t.clicar(t.$$('li button')[1]); return t.ok(um && dois, 'Mostre "1 falta registrada" e "2 faltas registradas" conforme o caso.'); }},
{t:'Busca com campo controlado', d:'Acrescente um <code>&lt;input placeholder="Buscar aluno"&gt;</code> controlado (<code>value</code> + <code>onChange</code>) que filtra a lista pelo nome, sem diferenciar maiúsculas.', obs:'O contador continua contando a turma inteira: a busca muda só o que aparece.',
check: async t => { const i = t.$('input[placeholder="Buscar aluno"]'); if (!i) return t.ok(false, 'Falta o input com placeholder "Buscar aluno".'); if (!/value=\{/.test(t.fonte('components/Chamada.tsx'))) return t.ok(false, 'O campo precisa ser controlado: value={...}.'); await t.digitar(i, 'car'); const lis = t.$$('li'); const ok = lis.length === 1 && /Carla/.test(lis[0].textContent); await t.digitar(t.$('input[placeholder="Buscar aluno"]'), ''); return t.ok(ok && t.$$('li').length === 6, 'Digitando "car" sobra só a Carla; apagando, os 6 voltam.'); }},
{t:'Salve a chamada', d:'Um botão <b>Salvar chamada</b> guarda o horário num estado e mostra <b>Chamada salva às HH:MM</b>. Ao marcar outra falta, a mensagem some.', obs:'Ainda não há servidor: na aula 15 o mesmo botão chama uma Server Action que grava no banco.',
check: async t => { const s = t.$$('button').find(b => /salvar chamada/i.test(b.textContent)); if (!s) return t.ok(false, 'Falta o botão "Salvar chamada".'); await t.clicar(s); if (!/chamada salva/i.test(t.texto())) return t.ok(false, 'Depois de salvar, mostre "Chamada salva às ...".'); await t.clicar(t.$('li button')); const sumiu = !/chamada salva/i.test(t.texto()); await t.clicar(t.$('li button')); return t.ok(sumiu, 'Ao marcar outra falta, a mensagem de salva deve sumir.'); }}
],
quiz:[
{q:'Quando <code>useReducer</code> é melhor que <code>useState</code>?', ops:['Sempre','Quando o mesmo estado muda por várias ações diferentes e a regra deve ficar num lugar só','Só em Server Components','Quando o estado é um número'], ok:1, exp:'As ações (alternar, todos, limpar) passam por um reducer: uma função pura, fácil de ler e testar.'},
{q:'Para que serve <code>useId</code>?', ops:['Gerar a key das listas','Gerar um id único por instância do componente, para ligar label e input','Buscar o id do usuário logado','Criar ids no banco'], ok:1, exp:'Duas instâncias do mesmo campo na tela recebem ids diferentes.'},
{q:'Onde colocar <code>"use client"</code> numa página com uma lista estática e um botão de curtir?', ops:['Na página, para tudo funcionar','Só no componente do botão','No layout raiz','Em todos os arquivos'], ok:1, exp:'Empurre a fronteira para as folhas: a página continua no servidor e só o botão leva JavaScript ao navegador.'},
{q:'Qual é o problema em <code>&lt;button onClick={registrar()}&gt;</code>?', ops:['Nenhum','registrar é chamada ao desenhar o botão, não no clique','Falta o e.preventDefault()','onClick não existe em botões'], ok:1, exp:'Com parênteses a função roda imediatamente. Passe a função (onClick={registrar}) ou uma arrow (onClick={() => registrar(id)}).'},
{q:'Por que <code>faltas.push(id); setFaltas(faltas)</code> não atualiza a tela?', ops:['push não existe','O array é o mesmo objeto; o React acha que nada mudou','setFaltas só aceita números','Falta await'], ok:1, exp:'O React compara referências. Crie um array novo: setFaltas([...faltas, id]).'},
{q:'O que aparece na tela com <code>{faltas.length &amp;&amp; &lt;p&gt;Há faltas&lt;/p&gt;}</code> quando não há faltas?', ops:['Nada','O número 0','false','Há faltas'], ok:1, exp:'0 && x vale 0, e o React desenha números. Use faltas.length > 0 && ...'},
{q:'Por que preferir <code>setN((n) =&gt; n + 1)</code> a <code>setN(n + 1)</code>?', ops:['É mais curto','Garante o valor mais recente mesmo com várias atualizações seguidas','Evita re-renderizar','É obrigatório em TypeScript'], ok:1, exp:'O React pode agrupar atualizações. A forma com função recebe o valor atualizado a cada chamada.'},
{q:'Um campo <code>&lt;input value={busca} /&gt;</code> sem <code>onChange</code>:', ops:['Funciona normalmente','Fica travado: o valor vem do estado e nada o altera','Vira não controlado','Dá erro de compilação'], ok:1, exp:'Campo controlado precisa das duas pontas: value e onChange atualizando o estado. O React ainda avisa no console.'},
{q:'O contador de presentes deveria ser um <code>useState</code> próprio?', ops:['Sim, sempre','Não: é derivado das faltas e pode ser calculado na renderização','Só se a turma for grande','Sim, com useEffect'], ok:1, exp:'Estado derivado se calcula. Guardar o mesmo dado duas vezes abre espaço para os dois divergirem.'},
{q:'Um Server Component pode passar para um Client Component:', ops:['Qualquer coisa, inclusive funções','Dados serializáveis como textos, números, arrays e objetos simples','Só strings','Nada: não podem se comunicar'], ok:1, exp:'As props cruzam a rede como dados. Funções e classes não atravessam (com exceção das Server Actions, aula 15).'}
],
prog:[
{t:'Componente de abas', enun:'Crie <code>components/ui/Abas.tsx</code>, um Client Component que recebe <code>abas: { rotulo: string; conteudo: React.ReactNode }[]</code>, mostra um botão por aba e só o conteúdo da aba ativa. A aba ativa tem <code>aria-selected="true"</code>.', dica:'Guarde o índice da aba ativa: <code>useState(0)</code>. Mostre <code>abas[ativa].conteudo</code>.',
coment:'A página que usa as Abas pode continuar sendo Server Component: o conteúdo de cada aba é JSX pronto, passado como prop.',
arq:[{n:'components/ui/Abas.tsx', c:`"use client";

import { useState } from "react";

interface Aba {
  rotulo: string;
  conteudo: React.ReactNode;
}

export function Abas({ abas }: { abas: Aba[] }) {
  const [ativa, setAtiva] = useState(0);

  return (
    <div>
      <div role="tablist" className="flex gap-1 border-b">
        {abas.map((aba, i) => (
          <button
            key={aba.rotulo}
            role="tab"
            aria-selected={i === ativa}
            onClick={() => setAtiva(i)}
            className={"-mb-px border-b-2 px-3 py-2 " + (i === ativa ? "border-blue-600 font-semibold" : "border-transparent text-slate-500")}
          >
            {aba.rotulo}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="py-4">{abas[ativa].conteudo}</div>
    </div>
  );
}
`},{n:'app/page.tsx', c:`import { Abas } from "@/components/ui/Abas";

export default function Turma() {
  return (
    <main className="max-w-xl p-8">
      <Abas
        abas={[
          { rotulo: "Alunos", conteudo: <p>6 alunos matriculados.</p> },
          { rotulo: "Avaliações", conteudo: <p>P1 em 12/03 · P2 em 30/04.</p> },
          { rotulo: "Materiais", conteudo: <p>Plano de ensino (PDF).</p> },
        ]}
      />
    </main>
  );
}
`}]},
{t:'Mostrar e ocultar a senha', enun:'Crie <code>components/forms/CampoSenha.tsx</code>: um campo de senha com um botão de olho que alterna o <code>type</code> entre <code>password</code> e <code>text</code>. O botão tem <code>aria-label</code> que muda conforme o estado.', dica:'Um <code>useState(false)</code> chamado <code>visivel</code>. Use os ícones <code>Eye</code> e <code>EyeOff</code> do Lucide.',
coment:'O <code>type="button"</code> impede que o botão do olho envie o formulário em que o campo estiver.',
arq:[{n:'components/forms/CampoSenha.tsx', c:`"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function CampoSenha({ id }: { id: string }) {
  const [visivel, setVisivel] = useState(false);

  return (
    <div className="flex items-center rounded-lg border focus-within:ring-2 focus-within:ring-blue-500">
      <input id={id} type={visivel ? "text" : "password"} className="flex-1 rounded-lg px-3 py-2 outline-none" />
      <button
        type="button"
        onClick={() => setVisivel((v) => !v)}
        aria-label={visivel ? "Ocultar senha" : "Mostrar senha"}
        className="px-3 text-slate-500"
      >
        {visivel ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}
`},{n:'app/page.tsx', c:`import { CampoSenha } from "@/components/forms/CampoSenha";

export default function Login() {
  return (
    <main className="max-w-sm space-y-1 p-8">
      <label htmlFor="senha" className="text-sm font-medium">Senha</label>
      <CampoSenha id="senha" />
    </main>
  );
}
`}]}
],
desafio:{titulo:'Inscrição em optativas', rota:'/', abrir:'app/page.tsx',
enun:`<p>O aluno escolhe até <b>duas</b> optativas para o próximo semestre. Construa a tela com estado e eventos:</p>
<p>Cada optativa é um <code>&lt;article&gt;</code> com o nome num <code>&lt;h2&gt;</code>, as vagas (<b>3 vagas</b>) e um botão. O botão mostra <b>Inscrever</b>; depois de inscrito, <b>Cancelar inscrição</b>, e a vaga é ocupada (3 vira 2). Sem vagas, o botão fica desativado e mostra <b>Lotada</b>.</p>
<p>No topo, <b>Inscrições: N de 2</b>. Quando chegar a 2, aparece <b>Limite de inscrições atingido</b> e os botões Inscrever das outras ficam desativados.</p>`,
arquivos:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'app/page.tsx':OPTATIVAS_INI},
sol:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'app/page.tsx':`"use client";

import { useState } from "react";

const optativas = [
  { id: 1, nome: "Inteligência Artificial", vagas: 3 },
  { id: 2, nome: "Computação em Nuvem", vagas: 1 },
  { id: 3, nome: "Jogos Digitais", vagas: 0 },
  { id: 4, nome: "Segurança da Informação", vagas: 5 },
];

const LIMITE = 2;

export default function Optativas() {
  const [inscritas, setInscritas] = useState<number[]>([]);
  const cheio = inscritas.length >= LIMITE;

  function alternar(id: number) {
    setInscritas((atual) => (atual.includes(id) ? atual.filter((i) => i !== id) : [...atual, id]));
  }

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Optativas 2026.2</h1>
      <p className="font-semibold">Inscrições: {inscritas.length} de {LIMITE}</p>
      {cheio && <p className="rounded-lg bg-amber-50 px-3 py-2 text-amber-800">Limite de inscrições atingido</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        {optativas.map((o) => {
          const inscrito = inscritas.includes(o.id);
          // A vaga ocupada pelo aluno sai do total.
          const vagas = o.vagas - (inscrito ? 1 : 0);
          const lotada = o.vagas === 0;
          return (
            <article key={o.id} className="space-y-2 rounded-xl bg-white p-4 shadow-sm">
              <h2 className="font-semibold">{o.nome}</h2>
              <p className="text-sm text-slate-500">{vagas} {vagas === 1 ? "vaga" : "vagas"}</p>
              <button
                onClick={() => alternar(o.id)}
                disabled={lotada || (!inscrito && cheio)}
                className={
                  "rounded-lg px-3 py-1 text-sm font-semibold disabled:opacity-40 " +
                  (inscrito ? "border border-red-300 text-red-700" : "bg-blue-600 text-white")
                }
              >
                {lotada ? "Lotada" : inscrito ? "Cancelar inscrição" : "Inscrever"}
              </button>
            </article>
          );
        })}
      </div>
    </main>
  );
}
`},
req:[
{t:'Client Component com estado', check: async t => { const f = t.fonte('app/page.tsx'); return t.ok(/^\s*["']use client["']/.test(f) && /useState/.test(f), 'Use "use client" e useState.'); }},
{t:'Contador inicial e optativa lotada desativada', check: async t => { if (!/Inscrições:\s*0 de 2/.test(t.texto())) return t.ok(false, 'No início deve aparecer "Inscrições: 0 de 2".'); const j = t.$$('article').find(a => /Jogos/.test(a.textContent)); const b = j && j.querySelector('button'); return t.ok(b && b.disabled && /lotada/i.test(b.textContent), 'Jogos Digitais (sem vagas) deve ter o botão desativado com "Lotada".'); }},
{t:'Inscrever ocupa a vaga e permite cancelar', check: async t => { const ia = () => t.$$('article').find(a => /Intelig/.test(a.textContent)); if (!ia()) return t.ok(false, 'Falta o article de Inteligência Artificial.'); await t.clicar(ia().querySelector('button')); const ok1 = /2 vagas/.test(ia().textContent) && /cancelar/i.test(ia().querySelector('button').textContent) && /1 de 2/.test(t.texto()); await t.clicar(ia().querySelector('button')); return t.ok(ok1 && /3 vagas/.test(ia().textContent) && /0 de 2/.test(t.texto()), 'Inscrevendo em IA: 2 vagas, botão "Cancelar inscrição" e 1 de 2. Cancelando, tudo volta.'); }},
{t:'Limite de duas inscrições', check: async t => { const art = n => t.$$('article').find(a => n.test(a.textContent)); await t.clicar(art(/Intelig/).querySelector('button')); await t.clicar(art(/Segurança/).querySelector('button')); const nb = art(/Nuvem/).querySelector('button'); const ok = /2 de 2/.test(t.texto()) && nb.disabled; await t.clicar(art(/Intelig/).querySelector('button')); await t.clicar(art(/Segurança/).querySelector('button')); return t.ok(ok && !art(/Nuvem/).querySelector('button').disabled, 'Com 2 inscrições, o botão de Computação em Nuvem fica desativado; cancelando, volta.'); }},
{t:'Aviso de limite só quando atingido', check: async t => { if (/limite de inscrições atingido/i.test(t.texto())) return t.ok(false, 'O aviso não deve aparecer antes do limite.'); const art = n => t.$$('article').find(a => n.test(a.textContent)); await t.clicar(art(/Intelig/).querySelector('button')); await t.clicar(art(/Segurança/).querySelector('button')); const ok = /limite de inscrições atingido/i.test(t.texto()); await t.clicar(art(/Intelig/).querySelector('button')); await t.clicar(art(/Segurança/).querySelector('button')); return t.ok(ok, 'Com 2 inscrições, mostre "Limite de inscrições atingido".'); }},
{t:'Nenhum erro de TypeScript', check: async t => t.ok(t.erros().length === 0 && !t.temErroDeExecucao(), 'Ainda há erros na aba Problemas.')}
]},
projeto:{versao:'V3.0 · parte 1',
intro:`<p>O professor ganha a chamada interativa na página de cada turma. A página continua no servidor; só a lista vira Client Component.</p>`,
passos:[
{t:'Crie o componente da chamada', arq:[{n:'src/components/turmas/Chamada.tsx', c:CHAMADA_SOL}]},
{t:'Crie a rota da chamada', d:'<p>Uma subpágina de cada turma: <code>/turmas/2/chamada</code>. Ela busca os alunos no servidor e entrega ao componente. O <code>lib/dados.ts</code> é o da aula 05, repetido aqui para consulta.</p>', arq:[{n:'src/app/(private)/turmas/[id]/chamada/page.tsx', c:`import { notFound } from "next/navigation";
import { Chamada } from "@/components/turmas/Chamada";
import { alunosDaTurma, buscarTurma } from "@/lib/dados";

export default async function PaginaChamada({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const turma = buscarTurma(Number(id));
  if (!turma) notFound();

  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-2xl font-bold">Chamada · {turma.disciplina}</h1>
      <Chamada alunos={alunosDaTurma(turma.id)} />
    </div>
  );
}
`},{n:'src/lib/dados.ts', c:DADOS}]},
{t:'Ligue a página da turma à chamada', d:'<p>Na página <code>turmas/[id]/page.tsx</code>, acrescente o link abaixo do título:</p>', arq:[{n:'turmas/[id]/page.tsx (trecho)', c:`<Link href={\`/turmas/\${turma.id}/chamada\`} className="inline-block rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">
  Fazer chamada
</Link>
`}]},
{t:'Confira o JavaScript enviado', d:'<p>Rode o build e veja a tabela de rotas no terminal: a página da turma continua sem JavaScript próprio, e a da chamada leva só o do componente.</p>', cmd:`npm run build`}
],
checklist:['<code>Chamada.tsx</code> com <code>"use client"</code> e a página sem a diretiva','Presente e Falta alternando com cores diferentes','Contador derivado das faltas, sem estado duplicado','Busca de alunos com campo controlado','Botão "Fazer chamada" na página da turma'],
commit:`git add .
git commit -m "Aula 06: chamada interativa"
git push`}
});
