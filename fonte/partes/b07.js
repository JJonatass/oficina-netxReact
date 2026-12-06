/* Aula 07 — Manipulação e gerenciamento de dados locais */
const DIARIO = `export interface AlunoDiario {
  id: number;
  nome: string;
  notas: number[];
  faltas: number;
}

export const diario: AlunoDiario[] = [
  { id: 1, nome: "Ana Beatriz", notas: [8, 9, 8.5], faltas: 2 },
  { id: 2, nome: "Bruno Costa", notas: [3, 4, 2.6], faltas: 11 },
  { id: 3, nome: "Carla Dias", notas: [6, 5.5, 5.9], faltas: 6 },
  { id: 4, nome: "Diego Ramos", notas: [9, 9.5, 8.8], faltas: 0 },
  { id: 5, nome: "Elisa Martins", notas: [7, 7, 7], faltas: 4 },
];
`;
const DIARIO_INI = `"use client";

import type { AlunoDiario } from "@/lib/diario";

export function Diario({ alunos }: { alunos: AlunoDiario[] }) {
  return (
    <div className="space-y-4">
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {alunos.map((a) => (
          <li key={a.id} className="flex items-center justify-between px-4 py-2">
            <span>{a.nome}</span>
            <span className="text-sm text-slate-500">Notas: {a.notas.join(" · ")}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
`;
const PAGINA_DIARIO = `import { Diario } from "@/components/Diario";
import { diario } from "@/lib/diario";

export default function PaginaDiario() {
  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Diário · Algoritmos</h1>
      <Diario alunos={diario} />
    </main>
  );
}
`;
const HOOK_LS = `"use client";

import { useEffect, useState } from "react";

// Guarda um valor no estado e o espelha no localStorage do navegador.
export function useLocalStorage<T>(chave: string, inicial: T): [T, (valor: T) => void] {
  const [valor, setValor] = useState<T>(inicial);
  const [carregado, setCarregado] = useState(false);

  // 1) Lê o valor salvo só no navegador, depois da primeira renderização.
  //    No servidor não existe localStorage.
  useEffect(() => {
    try {
      const salvo = localStorage.getItem(chave);
      if (salvo !== null) setValor(JSON.parse(salvo) as T);
    } catch {
      // armazenamento indisponível ou valor corrompido: fica o inicial
    }
    setCarregado(true);
  }, [chave]);

  // 2) Toda vez que o valor muda (depois de carregar), salva.
  useEffect(() => {
    if (!carregado) return;
    try {
      localStorage.setItem(chave, JSON.stringify(valor));
    } catch {
      // sem espaço ou modo privado: segue sem salvar
    }
  }, [chave, valor, carregado]);

  return [valor, setValor];
}
`;
const PROVIDER = `"use client";

import { createContext, useContext, useState } from "react";

export type PerfilAcesso = "coordenador" | "professor" | "aluno";

export interface Usuario {
  nome: string;
  perfil: PerfilAcesso;
}

interface ContextoUsuario {
  usuario: Usuario;
  trocarPerfil: (perfil: PerfilAcesso) => void;
}

const Contexto = createContext<ContextoUsuario | null>(null);

// Por enquanto o usuário é fixo. Na aula 20 ele vem do Supabase Auth.
export function UsuarioProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario>({ nome: "Prof.ª Carla Melo", perfil: "professor" });

  function trocarPerfil(perfil: PerfilAcesso) {
    setUsuario((u) => ({ ...u, perfil }));
  }

  return <Contexto value={{ usuario, trocarPerfil }}>{children}</Contexto>;
}

export function useUsuario(): ContextoUsuario {
  const valor = useContext(Contexto);
  if (!valor) throw new Error("useUsuario precisa estar dentro de <UsuarioProvider>.");
  return valor;
}
`;
const CABECALHO_CTX = `"use client";

import { useUsuario, type PerfilAcesso } from "@/providers/UsuarioProvider";

export function Cabecalho() {
  const { usuario, trocarPerfil } = useUsuario();

  return (
    <header className="flex items-center justify-between border-b bg-white px-6 py-3">
      <strong>Portal Acadêmico</strong>
      <div className="flex items-center gap-3 text-sm">
        <span>{usuario.nome}</span>
        <select
          value={usuario.perfil}
          onChange={(e) => trocarPerfil(e.target.value as PerfilAcesso)}
          aria-label="Perfil"
          className="rounded border px-2 py-1"
        >
          <option value="coordenador">coordenador</option>
          <option value="professor">professor</option>
          <option value="aluno">aluno</option>
        </select>
      </div>
    </header>
  );
}
`;
const LAYOUT_CTX = `import type { Metadata } from "next";
import "./globals.css";
import { UsuarioProvider } from "@/providers/UsuarioProvider";
import { Cabecalho } from "@/components/Cabecalho";

export const metadata: Metadata = { title: "Portal Acadêmico" };

// O layout continua sendo Server Component: ele só envolve com o Provider (client).
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-100 text-slate-900">
        <UsuarioProvider>
          <Cabecalho />
          {children}
        </UsuarioProvider>
      </body>
    </html>
  );
}
`;
const DIARIO_SOL = `"use client";

import { useEffect, useRef, useState } from "react";
import type { AlunoDiario } from "@/lib/diario";
import { useLocalStorage } from "@/hooks/useLocalStorage";

type Situacao = "aprovado" | "recuperacao" | "reprovado";
type Filtro = "todos" | Situacao;

const media = (notas: number[]) => notas.reduce((soma, n) => soma + n, 0) / notas.length;
const fmt = (n: number) => n.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function situacao(m: number): Situacao {
  if (m >= 7) return "aprovado";
  if (m >= 4) return "recuperacao";
  return "reprovado";
}

export function Diario({ alunos }: { alunos: AlunoDiario[] }) {
  const [filtro, setFiltro] = useLocalStorage<Filtro>("diario-filtro", "todos");
  const [busca, setBusca] = useState("");
  const campoBusca = useRef<HTMLInputElement>(null);

  // Ao abrir o diário, o cursor já fica na busca.
  useEffect(() => {
    campoBusca.current?.focus();
  }, []);

  // Dados derivados: calculados a cada renderização, nunca guardados em estado.
  const comMedia = alunos.map((a) => ({ ...a, media: media(a.notas) }));
  const visiveis = comMedia
    .filter((a) => filtro === "todos" || situacao(a.media) === filtro)
    .filter((a) => a.nome.toLowerCase().includes(busca.toLowerCase()));
  const mediaTurma = comMedia.reduce((s, a) => s + a.media, 0) / comMedia.length;
  const melhor = comMedia.reduce((m, a) => (a.media > m.media ? a : m));

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <p className="rounded-xl bg-white p-4 shadow-sm">Média da turma: <b>{fmt(mediaTurma)}</b></p>
        <p className="rounded-xl bg-white p-4 shadow-sm">Maior média: <b>{melhor.nome}</b></p>
      </div>

      <div className="flex flex-wrap gap-2">
        <input
          ref={campoBusca}
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar aluno"
          className="flex-1 rounded-lg border px-3 py-2"
        />
        <select value={filtro} onChange={(e) => setFiltro(e.target.value as Filtro)} aria-label="Situação" className="rounded-lg border px-3 py-2">
          <option value="todos">Todos</option>
          <option value="aprovado">Aprovados</option>
          <option value="recuperacao">Recuperação</option>
          <option value="reprovado">Reprovados</option>
        </select>
      </div>

      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {visiveis.map((a) => (
          <li key={a.id} className="flex items-center justify-between px-4 py-2">
            <span>{a.nome}</span>
            <span className="text-sm">Média {fmt(a.media)}</span>
          </li>
        ))}
      </ul>
      {visiveis.length === 0 && <p className="text-slate-500">Nenhum aluno com esse filtro.</p>}
    </div>
  );
}
`;
const TURMA_LISTA = `const alunos = [
  { id: 1, nome: "Ana Beatriz", media: 8.5 },
  { id: 2, nome: "Bruno Costa", media: 3.2 },
  { id: 3, nome: "Carla Dias", media: 5.8 },
  { id: 4, nome: "Diego Ramos", media: 9.1 },
  { id: 5, nome: "Elisa Martins", media: 7 },
];

export default function Turma() {
  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Banco de Dados · Turma B</h1>
    </main>
  );
}
`;

MODS.push({
id:'dados-locais', n:7, u:2, curto:'Dados locais',
titulo:'Manipulação e gerenciamento de dados locais',
sub:'map, filter, find, reduce, useEffect, useRef, Context, Custom Hooks e LocalStorage',
slides:[
{t:'Como manipular e compartilhar informações?', h:`
<div class="problema"><b>O problema</b>A turma tem 40 alunos. O professor quer ver a média de cada um, filtrar só quem está em recuperação, saber a média da turma e encontrar um nome rápido. E quer que o filtro continue escolhido amanhã. O nome dele aparece no cabeçalho e em várias telas.</div>
<p class="lead">Esta aula junta três ferramentas: os <b>métodos de array</b> para transformar dados, os hooks <b>useEffect</b> e <b>useRef</b> para conversar com o navegador, e o <b>Context</b> para compartilhar dados sem passar props por toda a árvore.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>calcular, filtrar e ordenar listas com <code>map</code>, <code>filter</code>, <code>find</code>, <code>reduce</code> e <code>toSorted</code>;</li>
<li>distinguir estado guardado de dado derivado;</li>
<li>sincronizar com o navegador usando <code>useEffect</code>, <code>useRef</code> e <code>localStorage</code>;</li>
<li>escrever um hook próprio e compartilhar o usuário com Context.</li></ul></div>`},
{t:'Métodos de array', h:`
<table class="cmp"><tr><th>Método</th><th>Devolve</th><th>Exemplo no diário</th></tr>
<tr><td><code>map</code></td><td>Novo array, mesmo tamanho</td><td><code>alunos.map(a =&gt; a.nome)</code></td></tr>
<tr><td><code>filter</code></td><td>Novo array, só os que passam</td><td><code>alunos.filter(a =&gt; a.faltas &gt; 10)</code></td></tr>
<tr><td><code>find</code></td><td>O primeiro que passa, ou <code>undefined</code></td><td><code>alunos.find(a =&gt; a.id === 3)</code></td></tr>
<tr><td><code>some</code> / <code>every</code></td><td>true ou false</td><td><code>notas.some(n =&gt; n &lt; 4)</code></td></tr>
<tr><td><code>reduce</code></td><td>Um valor acumulado</td><td><code>notas.reduce((s, n) =&gt; s + n, 0)</code></td></tr>
<tr><td><code>toSorted</code></td><td>Cópia ordenada (não muta)</td><td><code>alunos.toSorted((a, b) =&gt; b.media - a.media)</code></td></tr></table>
<pre class="t">const media = (notas: number[]) =&gt; notas.reduce((soma, n) =&gt; soma + n, 0) / notas.length;

const emRecuperacao = alunos
  .map((a) =&gt; ({ ...a, media: media(a.notas) }))     // acrescenta a média
  .filter((a) =&gt; a.media &gt;= 4 &amp;&amp; a.media &lt; 7)        // só recuperação
  .toSorted((a, b) =&gt; a.media - b.media);          // menor média primeiro</pre>
<div class="alerta"><b><code>sort</code> muta o array original</b>, inclusive props e estado. Use <code>toSorted</code> ou copie antes: <code>[...lista].sort(...)</code>.</div>`},
{t:'Guardado ou derivado?', h:`
<p class="lead">Antes de criar um <code>useState</code>, pergunte: <b>dá para calcular a partir do que já tenho?</b> Se dá, calcule durante a renderização.</p>
<table class="cmp"><tr><th>Dado</th><th>Tipo</th><th>Por quê</th></tr>
<tr><td>Texto da busca, filtro escolhido</td><td>Estado</td><td>Só o usuário sabe; não dá para calcular</td></tr>
<tr><td>Lista filtrada</td><td>Derivado</td><td><code>alunos.filter(...)</code> com a busca e o filtro</td></tr>
<tr><td>Média da turma, quantidade de reprovados</td><td>Derivado</td><td><code>reduce</code> e <code>filter</code> sobre a lista</td></tr>
<tr><td>Aluno selecionado</td><td>Estado (só o id)</td><td>Guarde o id e use <code>find</code>: o objeto sempre vem atualizado</td></tr></table>
<div class="free">Estado duplicado é a fonte mais comum de bugs em React: a lista filtrada guardada num estado esquece de atualizar quando um aluno é editado.</div>`},
{t:'useEffect: sincronizar com o mundo de fora', h:`
<p class="lead"><code>useEffect</code> roda <b>depois</b> que a tela foi desenhada. Serve para conversar com coisas que o React não controla: o <code>localStorage</code>, o título da aba, um timer, uma conexão.</p>
<pre class="t">useEffect(() =&gt; {
  document.title = \`\${faltas} faltas · Chamada\`;       // efeito
}, [faltas]);                                           // roda de novo quando faltas mudar

useEffect(() =&gt; {
  const id = setInterval(() =&gt; setAgora(new Date()), 1000);
  return () =&gt; clearInterval(id);                       // limpeza: ao sair da tela
}, []);                                                 // [] = só ao montar</pre>
<div class="cards">
<div class="card"><b>Dependências</b>Tudo que o efeito lê do componente entra no array. O ESLint do Next avisa quando falta algo.</div>
<div class="card"><b>Limpeza</b>Se o efeito liga algo (timer, ouvinte), devolva a função que desliga.</div>
<div class="card"><b>Não use para calcular</b>Média, filtro e totais não são efeitos: calcule direto na renderização.</div>
</div>`},
{t:'useRef: uma caixa que não redesenha', rota:'/', h:`
<p><code>useRef</code> guarda um valor que sobrevive às renderizações, mas mudar <code>.current</code> <b>não</b> redesenha a tela. Dois usos principais:</p>
<div class="cards">
<div class="card"><b>Acessar um elemento</b><code>ref={campo}</code> no JSX; depois <code>campo.current?.focus()</code>.</div>
<div class="card"><b>Guardar algo entre renderizações</b>O id de um timer, o valor anterior, um contador interno.</div>
</div>`,
arq:[{n:'app/page.tsx', c:`"use client";

import { useEffect, useRef, useState } from "react";

export default function Busca() {
  const campo = useRef<HTMLInputElement>(null);
  const renderizacoes = useRef(0);
  const [texto, setTexto] = useState("");

  renderizacoes.current++; // muda sem causar outra renderização

  useEffect(() => {
    campo.current?.focus(); // ao abrir, o cursor já está no campo
  }, []);

  return (
    <main className="max-w-sm space-y-2 p-8">
      <input ref={campo} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar aluno" className="w-full rounded-lg border px-3 py-2" />
      <button onClick={() => campo.current?.focus()} className="rounded-lg border px-3 py-1 text-sm">Focar a busca</button>
      <p className="text-sm text-slate-500">Renderizações: {renderizacoes.current}</p>
    </main>
  );
}
`}]},
{t:'Context: dados para a árvore inteira', h:`
<p class="lead">O usuário logado aparece no cabeçalho, no menu e em várias páginas. Passar <code>usuario</code> por props de componente em componente (<i>prop drilling</i>) cansa e acopla tudo. O <b>Context</b> deixa qualquer descendente ler o valor diretamente.</p>
<div class="fluxo"><div><b>createContext</b>Cria o canal, com um tipo</div><span>→</span><div><b>Provider</b><code>&lt;Contexto value={...}&gt;</code> envolve a árvore</div><span>→</span><div><b>useContext</b>Qualquer descendente lê o valor</div></div>
<div class="cards">
<div class="card"><b>Hook de acesso</b>Exporte <code>useUsuario()</code> que lança erro fora do Provider: o erro aponta o problema na hora.</div>
<div class="card"><b>Provider é Client</b>Ele usa estado. O layout (Server) pode envolver os filhos com ele normalmente.</div>
<div class="card"><b>Quando não usar</b>Dado de um componente só, ou de pai para filho direto: props bastam. Context é para o que é <b>global</b>: usuário, tema, idioma.</div>
</div>`,
arq:[{n:'providers/UsuarioProvider.tsx', c:PROVIDER},{n:'components/Cabecalho.tsx', c:CABECALHO_CTX},{n:'app/layout.tsx', c:LAYOUT_CTX},{n:'app/page.tsx', c:`"use client";

import { useUsuario } from "@/providers/UsuarioProvider";

export default function Inicio() {
  const { usuario } = useUsuario();
  return <p className="p-8">Olá, {usuario.nome}. Você está como <b>{usuario.perfil}</b>.</p>;
}
`},{n:'app/globals.css', c:CSS}]},
{t:'Hooks próprios', rota:'/', h:`
<p class="lead">Um <b>custom hook</b> é uma função que começa com <code>use</code> e usa outros hooks. Ele empacota uma lógica com estado para reaproveitar em vários componentes.</p>
<div class="cards">
<div class="card"><b>Regra 1</b>Hooks só no topo do componente ou de outro hook: nunca dentro de <code>if</code>, <code>for</code> ou funções internas.</div>
<div class="card"><b>Regra 2</b>Só em componentes e hooks; nunca em funções comuns.</div>
<div class="card"><b>Onde ficam</b>Na pasta <code>hooks/</code> do projeto: <code>useLocalStorage</code>, <code>useBusca</code>, <code>useDebounce</code>.</div>
</div>`,
arq:[{n:'hooks/useLocalStorage.ts', c:HOOK_LS},{n:'app/page.tsx', c:`"use client";

import { useLocalStorage } from "@/hooks/useLocalStorage";

export default function Preferencias() {
  const [compacto, setCompacto] = useLocalStorage("modo-compacto", false);
  return (
    <main className="space-y-2 p-8">
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={compacto} onChange={(e) => setCompacto(e.target.checked)} />
        Lista compacta
      </label>
      <p className="text-sm text-slate-500">Marque, recarregue o preview e veja a escolha voltar.</p>
    </main>
  );
}
`}]},
{t:'localStorage com cuidado', h:`
<table class="cmp"><tr><th>Pode</th><th>Não pode</th></tr>
<tr><td>Preferências: filtro, ordem, tema, lista compacta</td><td>Senha, token, nota oficial, qualquer dado que o servidor precisa confiar</td></tr>
<tr><td>Rascunho de um formulário</td><td>Dados de outros alunos</td></tr></table>
<div class="cards">
<div class="card"><b>Só no navegador</b>No servidor não existe <code>localStorage</code>. Leia dentro de <code>useEffect</code>.</div>
<div class="card"><b>Só texto</b>Guarde com <code>JSON.stringify</code> e leia com <code>JSON.parse</code>.</div>
<div class="card"><b>Pode falhar</b>Modo privado, cota cheia, valor corrompido: sempre com <code>try/catch</code>.</div>
<div class="card"><b>É do aparelho</b>Não acompanha o usuário em outro computador. Para isso, banco (unidade 5).</div>
</div>`}
],
resumo:['<code>map</code>, <code>filter</code>, <code>find</code>, <code>reduce</code> e <code>toSorted</code> transformam listas sem mutar.','Guarde em estado só o que o usuário escolheu; o resto é derivado e se calcula na renderização.','<code>useEffect</code> sincroniza com o navegador (com dependências e limpeza); <code>useRef</code> guarda sem redesenhar.','Context compartilha dados globais como o usuário; exporte um hook de acesso como <code>useUsuario</code>.','Hooks próprios empacotam lógica com estado; <code>localStorage</code> só para preferências, lido em <code>useEffect</code>.'],
oficinaIntro:`<p>O diário da turma mostra só os nomes e as notas. Você vai calcular médias, filtrar, resumir a turma, lembrar o filtro escolhido e colocar o professor no cabeçalho com Context.</p>`,
oficina:{rota:'/', abrir:'components/Diario.tsx', arquivos:{
'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'lib/diario.ts':DIARIO,
'app/page.tsx':PAGINA_DIARIO, 'components/Diario.tsx':DIARIO_INI},
sol:{
'app/layout.tsx':LAYOUT_CTX, 'app/globals.css':CSS, 'lib/diario.ts':DIARIO,
'app/page.tsx':PAGINA_DIARIO, 'components/Diario.tsx':DIARIO_SOL,
'hooks/useLocalStorage.ts':HOOK_LS, 'providers/UsuarioProvider.tsx':PROVIDER, 'components/Cabecalho.tsx':CABECALHO_CTX}},
pratica:[
{t:'Calcule a média com reduce', d:'Escreva <code>const media = (notas: number[]) =&gt; notas.reduce(...) / notas.length</code> e mostre <b>Média 8,5</b> ao lado de cada aluno, com uma casa decimal.', obs:'O <code>0</code> no fim do <code>reduce</code> é o valor inicial da soma. Sem ele, uma lista vazia quebraria.',
check: async t => { if (!/\.reduce\(/.test(t.todaFonte())) return t.ok(false, 'Use reduce para somar as notas.'); const x = t.texto(); return t.ok(['8,5','3,2','5,8','9,1','7,0'].every(m => x.includes(m)), 'As médias 8,5 · 3,2 · 5,8 · 9,1 · 7,0 precisam aparecer.'); }},
{t:'Filtre pela situação', d:'Acrescente um <code>&lt;select&gt;</code> com as opções de valor <code>todos</code>, <code>aprovado</code>, <code>recuperacao</code> e <code>reprovado</code>. Guarde a escolha num estado e use <code>filter</code> para mostrar só os alunos daquela situação (7 ou mais aprova, de 4 a 6,9 recuperação).', obs:'O filtro é estado; a lista filtrada é derivada. Não guarde a lista filtrada num <code>useState</code>.',
check: async t => { const s = t.$$('select').find(x => x.querySelector('option[value="reprovado"]')); if (!s) return t.ok(false, 'Falta o <select> de situação com a opção reprovado.'); await t.digitar(s, 'reprovado'); const lis = t.$$('li'); const ok = lis.length === 1 && /Bruno/.test(lis[0].textContent); await t.digitar(t.$$('select').find(x => x.querySelector('option[value="reprovado"]')), 'recuperacao'); const rec = t.$$('li').length === 1 && /Carla/.test(t.$('li').textContent); await t.digitar(t.$$('select').find(x => x.querySelector('option[value="reprovado"]')), 'todos'); return t.ok(ok && rec && t.$$('li').length === 5, 'reprovado mostra só o Bruno, recuperacao só a Carla e todos mostra os 5.'); }},
{t:'Resuma a turma', d:'Mostre <b>Média da turma: 6,7</b> (a média das médias, com <code>reduce</code>) e <b>Maior média: Diego Ramos</b>.', obs:'Para achar o maior, um <code>reduce</code> que guarda o melhor até agora, ou <code>toSorted</code> e pegar o primeiro.',
check: async t => { const x = t.texto(); if (!/Média da turma:?\s*6,7/i.test(x)) return t.ok(false, 'Mostre "Média da turma: 6,7".'); return t.ok(/Maior média:?\s*Diego Ramos/i.test(x), 'Mostre "Maior média: Diego Ramos".'); }},
{t:'Busca com foco automático', d:'Crie um <code>&lt;input placeholder="Buscar aluno"&gt;</code> que filtra pelo nome. Com <code>useRef</code> e <code>useEffect(..., [])</code>, coloque o cursor nele assim que o diário abrir.', obs:'O <code>[]</code> no fim do <code>useEffect</code> faz o efeito rodar uma vez, quando o componente aparece.',
check: async t => { const f = t.todaFonte(); if (!/useRef/.test(f) || !/useEffect/.test(f)) return t.ok(false, 'Use useRef e useEffect.'); const i = t.$('input[placeholder="Buscar aluno"]'); if (!i) return t.ok(false, 'Falta o input "Buscar aluno".'); if (t.doc.activeElement !== i) return t.ok(false, 'O campo de busca deve receber o foco ao abrir.'); await t.digitar(i, 'die'); const ok = t.$$('li').length === 1 && /Diego/.test(t.$('li').textContent); await t.digitar(t.$('input[placeholder="Buscar aluno"]'), ''); return t.ok(ok, 'Digitando "die" sobra só o Diego.'); }},
{t:'Lembre o filtro no localStorage', d:'Com <code>useEffect</code>, salve o filtro em <code>localStorage</code> na chave <code>"diario-filtro"</code> sempre que ele mudar, e leia o valor salvo quando o diário abrir. Use <code>try/catch</code>.', obs:'Escolha "Reprovados" e clique em recarregar no preview: o filtro volta.',
check: async t => { const s = t.$$('select').find(x => x.querySelector('option[value="reprovado"]')); if (!s) return t.ok(false, 'Falta o select de situação.'); await t.digitar(s, 'aprovado'); await t.espera(150); const ok = /aprovado/.test(t.guardado('diario-filtro') || ''); await t.digitar(t.$$('select').find(x => x.querySelector('option[value="reprovado"]')), 'todos'); await t.espera(150); return t.ok(ok && /localStorage/.test(t.todaFonte()), 'Ao escolher "aprovado", localStorage["diario-filtro"] deve guardar a escolha.'); }},
{t:'Extraia o hook useLocalStorage', d:'Mova a lógica para <code>hooks/useLocalStorage.ts</code>: <code>export function useLocalStorage&lt;T&gt;(chave: string, inicial: T): [T, (valor: T) =&gt; void]</code>. No diário, troque o <code>useState</code> do filtro por ele.', obs:'Agora qualquer preferência do Portal (ordem, modo compacto, aba aberta) se lembra com uma linha.',
check: async t => { const a = t.acharArquivo(/^hooks\/useLocalStorage\.tsx?$/); if (!a) return t.ok(false, 'Crie hooks/useLocalStorage.ts.'); const h = t.fonte(a); if (!/export\s+function\s+useLocalStorage\s*</.test(h) || !/localStorage/.test(h) || !/useEffect/.test(h)) return t.ok(false, 'O hook precisa ser genérico (<T>) e usar useEffect com localStorage.'); return t.ok(/useLocalStorage\s*(<[^>]*>)?\s*\(\s*["']diario-filtro["']/.test(t.fonte('components/Diario.tsx')), 'Use useLocalStorage("diario-filtro", ...) no Diario.'); }},
{t:'Professor no cabeçalho com Context', d:'Crie <code>providers/UsuarioProvider.tsx</code> com <code>createContext</code>, o usuário <b>Prof.ª Carla Melo</b> (perfil <b>professor</b>) e um hook <code>useUsuario()</code>. Envolva o <code>{children}</code> do layout raiz com o Provider e crie <code>components/Cabecalho.tsx</code> mostrando nome e perfil.', obs:'O layout continua sendo Server Component: ele só renderiza o Provider, que é Client.',
check: async t => { const f = t.todaFonte(); if (!/createContext/.test(f) || !/useContext/.test(f)) return t.ok(false, 'Use createContext e useContext.'); if (!/UsuarioProvider/.test(t.fonte('app/layout.tsx'))) return t.ok(false, 'Envolva o layout raiz com <UsuarioProvider>.'); const h = t.$('header'); return t.ok(h && /Carla Melo/.test(h.textContent) && /professor/.test(h.textContent), 'O cabeçalho deve mostrar "Prof.ª Carla Melo" e o perfil "professor".'); }}
],
quiz:[
{q:'O que <code>[7, 8, 9].reduce((s, n) =&gt; s + n, 0) / 3</code> devolve?', ops:['24','8','[7, 8, 9]','NaN'], ok:1, exp:'O reduce soma (24) e a divisão por 3 dá a média 8.'},
{q:'Qual método devolve o primeiro aluno com <code>id === 3</code>, ou <code>undefined</code>?', ops:['filter','find','map','some'], ok:1, exp:'find para no primeiro que passa. filter devolveria um array.'},
{q:'A lista filtrada pela busca deve ficar num <code>useState</code>?', ops:['Sim, para não recalcular','Não: é derivada da lista e da busca, calcula-se na renderização','Só com useEffect','Só se for grande'], ok:1, exp:'Guardar dado derivado cria duas fontes de verdade que podem divergir.'},
{q:'Quando roda <code>useEffect(() =&gt; {...}, [])</code>?', ops:['A cada renderização','Uma vez, depois que o componente aparece na tela','Antes de renderizar','Nunca'], ok:1, exp:'O array vazio diz que o efeito não depende de nada: roda ao montar (e a limpeza ao desmontar).'},
{q:'Por que ler o <code>localStorage</code> dentro de <code>useEffect</code>?', ops:['Porque é mais rápido','Porque no servidor não existe localStorage, e o efeito só roda no navegador','Porque o React exige','Para não precisar de JSON'], ok:1, exp:'Client Components também são renderizados no servidor para o HTML inicial. useEffect só roda no navegador.'},
{q:'Mudar <code>ref.current</code> redesenha a tela?', ops:['Sim','Não; useRef guarda valores sem causar renderização','Só se for um número','Só dentro de useEffect'], ok:1, exp:'Para algo aparecer na tela ao mudar, use estado. Ref é para o que a tela não mostra.'},
{q:'Qual é um bom uso de Context no Portal?', ops:['A nota de um aluno num card','O usuário logado e o perfil dele','O texto de um campo de busca','A lista de turmas de uma página'], ok:1, exp:'Context é para dados globais lidos em muitos lugares. O resto se passa por props.'},
{q:'O que está errado neste hook?<pre>function Diario() {\n  if (aberto) {\n    const [busca, setBusca] = useState("");\n  }\n}</pre>', ops:['Nada','Hooks não podem ficar dentro de if: a ordem das chamadas precisa ser sempre a mesma','useState precisa de número','Falta "use client" dentro do if'], ok:1, exp:'O React identifica cada hook pela ordem de chamada. Condicionais quebram essa ordem.'}
],
prog:[
{t:'Cronômetro da prova', enun:'Crie <code>components/Cronometro.tsx</code>, que recebe <code>minutos</code> e mostra o tempo restante no formato <b>mm:ss</b>, diminuindo a cada segundo. Ao chegar a zero, mostra <b>Tempo esgotado</b>. O timer precisa ser desligado quando o componente sair da tela.', dica:'Guarde os segundos restantes em estado. Um <code>useEffect</code> com <code>setInterval</code> e, no <code>return</code>, <code>clearInterval</code>. Use a forma com função no setter.',
coment:'Sem o <code>clearInterval</code> na limpeza, cada vez que o componente montasse um timer novo seria criado, e eles se acumulariam.',
arq:[{n:'components/Cronometro.tsx', c:`"use client";

import { useEffect, useState } from "react";

export function Cronometro({ minutos }: { minutos: number }) {
  const [restante, setRestante] = useState(minutos * 60);

  useEffect(() => {
    const id = setInterval(() => {
      setRestante((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id); // limpeza
  }, []);

  if (restante === 0) return <p className="text-xl font-bold text-red-600">Tempo esgotado</p>;

  const mm = String(Math.floor(restante / 60)).padStart(2, "0");
  const ss = String(restante % 60).padStart(2, "0");
  return <p className="font-mono text-4xl font-bold">{mm}:{ss}</p>;
}
`},{n:'app/page.tsx', c:`import { Cronometro } from "@/components/Cronometro";

export default function Prova() {
  return (
    <main className="space-y-2 p-8">
      <h1 className="text-xl font-semibold">P1 · Algoritmos</h1>
      <Cronometro minutos={1} />
    </main>
  );
}
`}]},
{t:'Hook genérico de busca', enun:'Escreva <code>hooks/useBusca.ts</code>: <code>useBusca&lt;T&gt;(lista: T[], campo: keyof T)</code> devolve <code>{ busca, setBusca, resultados }</code>, filtrando sem diferenciar maiúsculas nem acentos. Use-o para buscar turmas pela disciplina.', dica:'Para ignorar acentos: <code>texto.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase()</code>.',
coment:'O mesmo hook busca alunos por nome, turmas por disciplina e professores por e-mail. O <code>keyof T</code> impede passar um campo que não existe.',
arq:[{n:'hooks/useBusca.ts', c:`"use client";

import { useState } from "react";

const normalizar = (t: string) => t.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase();

export function useBusca<T>(lista: T[], campo: keyof T) {
  const [busca, setBusca] = useState("");
  const termo = normalizar(busca);
  const resultados = lista.filter((item) => normalizar(String(item[campo])).includes(termo));
  return { busca, setBusca, resultados };
}
`},{n:'app/page.tsx', c:`"use client";

import { useBusca } from "@/hooks/useBusca";

const turmas = [
  { id: 1, disciplina: "Algoritmos" },
  { id: 2, disciplina: "Banco de Dados" },
  { id: 3, disciplina: "Introdução à Programação" },
];

export default function Turmas() {
  const { busca, setBusca, resultados } = useBusca(turmas, "disciplina");
  return (
    <main className="max-w-sm space-y-2 p-8">
      <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Ex.: introducao" className="w-full rounded-lg border px-3 py-2" />
      <ul className="list-disc pl-6">{resultados.map((t) => <li key={t.id}>{t.disciplina}</li>)}</ul>
    </main>
  );
}
`}]}
],
desafio:{titulo:'Lista da turma com preferências', rota:'/', abrir:'app/page.tsx',
enun:`<p>Transforme a lista da turma numa tela útil para o professor:</p>
<p>Um campo <code>placeholder="Buscar aluno"</code> que filtra pelo nome; dois botões de ordem, <b>Nome</b> (A→Z) e <b>Maior média</b>; o total visível (<b>5 alunos</b>) e a média dos alunos visíveis (<b>Média: 6,7</b>). Cada aluno é um <code>&lt;li&gt;</code>.</p>
<p>A ordem escolhida fica salva no <code>localStorage</code>, na chave <code>"turma-ordem"</code>, por meio de um <b>hook próprio</b> na pasta <code>hooks/</code>.</p>`,
arquivos:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'app/page.tsx':TURMA_LISTA},
sol:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'hooks/useLocalStorage.ts':HOOK_LS, 'app/page.tsx':`"use client";

import { useState } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";

const alunos = [
  { id: 1, nome: "Ana Beatriz", media: 8.5 },
  { id: 2, nome: "Bruno Costa", media: 3.2 },
  { id: 3, nome: "Carla Dias", media: 5.8 },
  { id: 4, nome: "Diego Ramos", media: 9.1 },
  { id: 5, nome: "Elisa Martins", media: 7 },
];

type Ordem = "nome" | "media";
const fmt = (n: number) => n.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export default function Turma() {
  const [busca, setBusca] = useState("");
  const [ordem, setOrdem] = useLocalStorage<Ordem>("turma-ordem", "nome");

  const visiveis = alunos
    .filter((a) => a.nome.toLowerCase().includes(busca.toLowerCase()))
    .toSorted((a, b) => (ordem === "nome" ? a.nome.localeCompare(b.nome) : b.media - a.media));
  const media = visiveis.length ? visiveis.reduce((s, a) => s + a.media, 0) / visiveis.length : 0;

  const botao = (valor: Ordem) =>
    "rounded-lg px-3 py-1 text-sm " + (ordem === valor ? "bg-blue-600 text-white" : "border bg-white");

  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Banco de Dados · Turma B</h1>
      <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar aluno" className="w-full rounded-lg border px-3 py-2" />
      <div className="flex items-center gap-2">
        <span className="text-sm text-slate-500">Ordenar por</span>
        <button onClick={() => setOrdem("nome")} className={botao("nome")} aria-pressed={ordem === "nome"}>Nome</button>
        <button onClick={() => setOrdem("media")} className={botao("media")} aria-pressed={ordem === "media"}>Maior média</button>
      </div>
      <p className="text-sm">{visiveis.length} alunos · Média: {fmt(media)}</p>
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {visiveis.map((a) => (
          <li key={a.id} className="flex justify-between px-4 py-2">
            <span>{a.nome}</span>
            <span>{fmt(a.media)}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
`},
req:[
{t:'Busca pelo nome com o total visível', check: async t => { const i = t.$('input[placeholder="Buscar aluno"]'); if (!i) return t.ok(false, 'Falta o input "Buscar aluno".'); if (!/5 alunos/.test(t.texto())) return t.ok(false, 'Mostre o total: "5 alunos".'); await t.digitar(i, 'ar'); const n = t.$$('li').map(l => l.textContent); const ok = n.length === 2 && n.some(x => /Carla/.test(x)) && n.some(x => /Elisa/.test(x)) && /2 alunos/.test(t.texto()); await t.digitar(t.$('input[placeholder="Buscar aluno"]'), ''); return t.ok(ok, 'Buscando "ar" sobram Carla e Elisa, e aparece "2 alunos".'); }},
{t:'Ordenar por nome e por maior média', check: async t => { const b = r => t.$$('button').find(x => r.test(x.textContent)); if (!b(/maior média/i) || !b(/^\s*nome\s*$/i)) return t.ok(false, 'Faltam os botões "Nome" e "Maior média".'); await t.clicar(b(/maior média/i)); const m = /Diego/.test(t.$('li').textContent); await t.clicar(b(/^\s*nome\s*$/i)); return t.ok(m && /Ana/.test(t.$('li').textContent), 'Maior média começa pelo Diego; Nome começa pela Ana.'); }},
{t:'Média dos alunos visíveis', check: async t => { if (!/Média:?\s*6,7/.test(t.texto())) return t.ok(false, 'Com todos visíveis, mostre "Média: 6,7".'); await t.digitar(t.$('input[placeholder="Buscar aluno"]'), 'ar'); const ok = /Média:?\s*6,4/.test(t.texto()); await t.digitar(t.$('input[placeholder="Buscar aluno"]'), ''); return t.ok(ok, 'Buscando "ar", a média muda para 6,4.'); }},
{t:'Ordem lembrada no localStorage', check: async t => { const b = r => t.$$('button').find(x => r.test(x.textContent)); if (!b(/maior média/i)) return t.ok(false, 'Falta o botão "Maior média".'); await t.clicar(b(/maior média/i)); await t.espera(150); const g1 = t.guardado('turma-ordem') || ''; await t.clicar(b(/^\s*nome\s*$/i)); await t.espera(150); const g2 = t.guardado('turma-ordem') || ''; return t.ok(g1 && g2 && g1 !== g2, 'A chave "turma-ordem" deve mudar conforme o botão escolhido.'); }},
{t:'Hook próprio na pasta hooks/', check: async t => { const a = Object.keys(t.arquivos).find(p => /^hooks\/use[A-Z]\w*\.tsx?$/.test(p)); if (!a) return t.ok(false, 'Crie um hook em hooks/, como hooks/useLocalStorage.ts.'); const nome = a.split('/').pop().replace(/\.tsx?$/, ''); return t.ok(new RegExp(nome + '\\s*(<[^>]*>)?\\s*\\(').test(t.fonte('app/page.tsx')), 'Use o seu hook na página.'); }},
{t:'Nenhum erro de TypeScript', check: async t => t.ok(t.erros().length === 0 && !t.temErroDeExecucao(), 'Ainda há erros na aba Problemas.')}
]},
projeto:{versao:'V3.0 · parte 2',
intro:`<p>O Portal ganha o usuário compartilhado por Context, o hook de preferências e a busca de alunos na turma.</p>`,
passos:[
{t:'Hook de preferências', arq:[{n:'src/hooks/useLocalStorage.ts', c:HOOK_LS}]},
{t:'Usuário compartilhado', d:'<p>Crie o Provider e envolva a área privada com ele. O cabeçalho passa a ler o usuário do Context.</p>', arq:[{n:'src/providers/UsuarioProvider.tsx', c:PROVIDER},{n:'src/app/(private)/layout.tsx', c:LAYOUT_PRIVADO.replace(`import { MenuLateral } from "@/components/layout/MenuLateral";`, `import { MenuLateral } from "@/components/layout/MenuLateral";
import { UsuarioProvider } from "@/providers/UsuarioProvider";`).replace(`    <div className="flex min-h-screen">`, `    <UsuarioProvider>
    <div className="flex min-h-screen">`).replace(`      <main className="flex-1 p-6">{children}</main>
    </div>`, `      <main className="flex-1 p-6">{children}</main>
    </div>
    </UsuarioProvider>`)}]},
{t:'Regras de média reaproveitáveis', d:'<p>Acrescente ao <code>src/utils/notas.ts</code> da aula 04 uma média simples, usada pelo diário.</p>', arq:[{n:'src/utils/notas.ts', c:`export function mediaSimples(notas: number[]): number {
  return notas.length ? notas.reduce((soma, n) => soma + n, 0) / notas.length : 0;
}
`}]},
{t:'Diário da turma', d:'<p>Crie <code>src/components/turmas/Diario.tsx</code> a partir da oficina (média, filtro de situação, busca com foco e filtro lembrado) e use-o numa nova rota <code>/turmas/[id]/diario</code>.</p>', arq:[{n:'src/components/turmas/Diario.tsx', c:DIARIO_SOL},{n:'src/lib/diario.ts', c:DIARIO}]}
],
checklist:['<code>useLocalStorage</code> em <code>src/hooks/</code>','<code>UsuarioProvider</code> envolvendo a área privada e <code>useUsuario()</code> no cabeçalho','Diário com médias, filtro por situação e resumo da turma','Filtro lembrado entre visitas','Nenhum <code>sort</code> mutando props ou estado'],
commit:`git add .
git commit -m "Aula 07: diário, Context e preferências locais"
git push`}
});
