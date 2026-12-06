/* Aula 04 — TypeScript aplicado ao React */
MODS.push({
id:'typescript', n:4, u:1, curto:'TypeScript',
titulo:'TypeScript aplicado ao React',
sub:'Tipos, interfaces, arrays, objetos, unions, funções tipadas e generics básicos',
slides:[
{t:'Como controlar os tipos?', h:`
<div class="problema"><b>O problema</b>A nota veio de um campo de texto: <code>"7" + 2</code> deu <code>"72"</code> e a média da turma saiu absurda. Alguém escreveu <code>&lt;Botao variante="primaria"&gt;</code> com um "a" a mais e o botão ficou sem cor. Em JavaScript puro, os dois erros só aparecem quando um aluno reclama do boletim.</div>
<p class="lead"><b>TypeScript</b> é JavaScript com tipos. Você descreve a forma dos dados e o editor aponta o erro <b>enquanto você digita</b>, antes de o código rodar. Na hora de executar, os tipos são apagados: o navegador recebe JavaScript comum.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>tipar variáveis, arrays, objetos e funções;</li>
<li>criar os tipos do domínio acadêmico com <code>interface</code> e <code>type</code>;</li>
<li>usar <b>unions</b> de literais para limitar valores, como a situação do aluno;</li>
<li>tipar props de componentes e escrever um <b>generic</b> simples;</li>
<li>ler e corrigir as mensagens de erro do compilador.</li></ul></div>`},
{t:'Tipos básicos e inferência', h:`
<pre class="t">let nome: string = "Ana Beatriz";
let media: number = 8.5;           // inteiros e decimais são number
let ativo: boolean = true;

let faltas = 4;                    // inferência: o TS já sabe que é number
faltas = "muitas";                 // ✕ Type 'string' is not assignable to type 'number'.

let qualquer: any = 1;             // desliga a checagem: evite
let desconhecido: unknown = 1;     // seguro: exige verificar antes de usar</pre>
<div class="cards">
<div class="card"><b>Deixe inferir</b>Se o valor inicial já diz o tipo, não precisa escrever. Escreva tipos nas <b>fronteiras</b>: parâmetros, props e retornos.</div>
<div class="card"><b>strict</b>O projeto usa <code>"strict": true</code> no tsconfig. Ele proíbe parâmetros sem tipo (<i>implicit any</i>) e obriga a tratar <code>null</code>.</div>
<div class="card"><b>any é uma saída de emergência</b>Ele cala o compilador e devolve os bugs que você queria evitar.</div>
</div>`},
{t:'Arrays e objetos', h:`
<pre class="t">const disciplinas: string[] = ["Algoritmos", "Banco de Dados"];
const notas: Array&lt;number&gt; = [7, 8.5, 6];          // mesma coisa, outra escrita

const aluno: { nome: string; media: number; telefone?: string } = {
  nome: "Carla Dias",
  media: 5.8,                                       // telefone é opcional (?)
};

aluno.media = "5,8";      // ✕ string não é number
aluno.turma = "A";        // ✕ Property 'turma' does not exist</pre>
<div class="free">O <code>?</code> marca um campo opcional: o tipo dele passa a ser <code>string | undefined</code>, e o TS obriga a checar antes de usar, como em <code>aluno.telefone?.replace(...)</code>.</div>`},
{t:'interface e type', rota:'/', h:`
<p class="lead">Escrever o formato do objeto toda vez cansa. Dê um nome a ele com <code>interface</code> ou <code>type</code> e reaproveite em todo o projeto, numa pasta <code>types/</code>.</p>
<table class="cmp"><tr><th></th><th><code>interface</code></th><th><code>type</code></th></tr>
<tr><td>Formato de objeto</td><td>Sim</td><td>Sim</td></tr>
<tr><td>Union, tuplas, primitivos</td><td>Não</td><td>Sim: <code>type Perfil = "professor" | "aluno"</code></td></tr>
<tr><td>Herança</td><td><code>extends</code></td><td><code>&amp;</code> (interseção)</td></tr>
<tr><td>Uso no curso</td><td>Entidades e props</td><td>Unions e combinações</td></tr></table>`,
arq:[{n:'types/academico.ts', c:`export interface Curso {
  id: number;
  nome: string;
}

export interface Aluno {
  id: number;
  nome: string;
  matricula: string;           // texto: "2026001" não é para fazer conta
  email: string;
  curso: Curso;
  telefone?: string;
  readonly criadoEm: string;   // readonly: não pode ser reatribuído
}
`},{n:'app/page.tsx', c:`import type { Aluno } from "@/types/academico";

const carla: Aluno = {
  id: 3,
  nome: "Carla Dias",
  matricula: "2026003",
  email: "carla@profjon.com.br",
  curso: { id: 1, nome: "Análise e Desenvolvimento de Sistemas" },
  criadoEm: "2026-02-10",
};

export default function Home() {
  return (
    <main className="p-8">
      <h1 className="text-xl font-bold">{carla.nome}</h1>
      <p>{carla.curso.nome} · matrícula {carla.matricula}</p>
    </main>
  );
}
`}]},
{t:'Unions e literais', rota:'/', h:`
<p class="lead">Uma <b>union</b> diz "é um destes". Com literais, você lista exatamente os valores aceitos: digitar <code>"aprovada"</code> no lugar de <code>"aprovado"</code> vira erro na hora.</p>
<pre class="t">type Situacao = "aprovado" | "recuperacao" | "reprovado";
type PerfilAcesso = "coordenador" | "professor" | "aluno";
type Id = number | string;</pre>
<p>Quando a variável pode ser de mais de um tipo, o TS exige que você <b>estreite</b> (narrowing) antes de usar algo específico de um deles: <code>typeof id === "string"</code>, <code>if (aluno)</code>, <code>switch</code> no campo.</p>`,
arq:[{n:'app/page.tsx', c:`type Situacao = "aprovado" | "recuperacao" | "reprovado";

function situacaoPorMedia(media: number): Situacao {
  if (media >= 7) return "aprovado";
  if (media >= 4) return "recuperacao";
  return "reprovado";
}

// Record<Chave, Valor>: um objeto com uma entrada para cada valor da union.
// Se faltar uma situação, o TypeScript reclama.
const rotulos: Record<Situacao, string> = {
  aprovado: "Aprovado",
  recuperacao: "Recuperação",
  reprovado: "Reprovado",
};

export default function Home() {
  return (
    <main className="space-y-1 p-8">
      {[3.2, 5.8, 8.5].map((m) => (
        <p key={m}>Média {m} → {rotulos[situacaoPorMedia(m)]}</p>
      ))}
    </main>
  );
}
`}]},
{t:'Funções tipadas', h:`
<pre class="t">function mediaSimples(notas: number[]): number {
  return notas.reduce((soma, n) =&gt; soma + n, 0) / notas.length;
}

const formatarNota = (valor: number): string =&gt;
  valor.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function arredondar(valor: number, casas = 1): number {     // padrão: number
  return Number(valor.toFixed(casas));
}

mediaSimples(["7", "8"]);   // ✕ Type 'string' is not assignable to type 'number'.</pre>
<div class="cards">
<div class="card"><b>Parâmetros</b>Sempre tipados (o <code>strict</code> exige).</div>
<div class="card"><b>Retorno</b>Pode ser inferido. Escrevê-lo documenta a intenção e pega um <code>return</code> esquecido.</div>
<div class="card"><b>Função como tipo</b><code>(aluno: Aluno) =&gt; void</code>, útil para props como <code>onSelecionar</code>.</div>
</div>`},
{t:'Tipando props de componentes', rota:'/', h:`
<p class="lead">Props são um objeto: descreva-o com uma <code>interface</code>. Para componentes que embrulham um elemento HTML, <b>estenda</b> as props nativas dele e repasse o resto com <code>...props</code>. Assim o seu Botao aceita <code>type</code>, <code>disabled</code>, <code>onClick</code> e tudo mais que um <code>&lt;button&gt;</code> aceita.</p>`,
arq:[{n:'components/ui/Botao.tsx', c:`import type { ComponentProps } from "react";

type Variante = "primario" | "secundario" | "perigo";

interface BotaoProps extends ComponentProps<"button"> {
  variante?: Variante;
}

const estilos: Record<Variante, string> = {
  primario: "bg-blue-600 text-white hover:bg-blue-700",
  secundario: "border border-slate-300 bg-white hover:bg-slate-50",
  perigo: "bg-red-600 text-white hover:bg-red-700",
};

export function Botao({ variante = "primario", className = "", ...props }: BotaoProps) {
  return (
    <button
      className={"rounded-lg px-4 py-2 font-semibold disabled:opacity-50 " + estilos[variante] + " " + className}
      {...props}
    />
  );
}
`},{n:'app/page.tsx', c:`import { Botao } from "@/components/ui/Botao";

export default function Home() {
  return (
    <main className="flex gap-3 p-8">
      <Botao type="submit">Salvar notas</Botao>
      <Botao variante="secundario">Cancelar</Botao>
      <Botao variante="perigo" disabled>Trancar matrícula</Botao>
      {/* Tire o comentário da linha abaixo e veja o erro: */}
      {/* <Botao variante="primaria">Erro</Botao> */}
    </main>
  );
}
`}]},
{t:'Generics: tipos com parâmetro', rota:'/', h:`
<p class="lead">Às vezes a função não liga para o tipo exato, mas quer <b>preservá-lo</b>. Um <b>generic</b> é um tipo-parâmetro, geralmente chamado <code>T</code>: "recebo uma lista de T e devolvo um T".</p>
<pre class="t">function primeiro&lt;T&gt;(lista: T[]): T | undefined {
  return lista[0];
}
const a = primeiro(alunos);       // a é Aluno | undefined
const n = primeiro([7, 8.5]);     // n é number | undefined</pre>
<p><code>keyof T</code> é a união dos nomes dos campos de T. Com ele dá para escrever funções que recebem o <b>nome de um campo</b> com segurança.</p>`,
arq:[{n:'app/page.tsx', c:`interface Aluno {
  nome: string;
  media: number;
  faltas: number;
}

// Ordena qualquer lista pelo campo escolhido. "chave" só aceita nomes de campos de T.
function ordenarPor<T>(lista: T[], chave: keyof T): T[] {
  return [...lista].sort((a, b) => (a[chave] > b[chave] ? 1 : a[chave] < b[chave] ? -1 : 0));
}

const alunos: Aluno[] = [
  { nome: "Carla Dias", media: 5.8, faltas: 6 },
  { nome: "Ana Beatriz", media: 8.5, faltas: 2 },
  { nome: "Bruno Costa", media: 3.2, faltas: 11 },
];

export default function Home() {
  const porNome = ordenarPor(alunos, "nome");
  const porFaltas = ordenarPor(alunos, "faltas");
  // ordenarPor(alunos, "idade");  ✕ "idade" não é campo de Aluno
  return (
    <main className="grid gap-6 p-8 sm:grid-cols-2">
      <ol className="list-decimal pl-6">{porNome.map((a) => <li key={a.nome}>{a.nome}</li>)}</ol>
      <ol className="list-decimal pl-6">{porFaltas.map((a) => <li key={a.nome}>{a.nome} · {a.faltas} faltas</li>)}</ol>
    </main>
  );
}
`}]},
{t:'Lendo um erro do TypeScript', h:`
<pre class="t">app/page.tsx:12:7
Type '{ nome: string; media: string; }' is not assignable to type 'Aluno'.
  Types of property 'media' are incompatible.
    Type 'string' is not assignable to type 'number'.  ts(2322)</pre>
<div class="cards">
<div class="card"><b>1. Onde</b>Arquivo, linha e coluna. No playground, clique no erro para ir até ele.</div>
<div class="card"><b>2. O resumo</b>A primeira linha diz o que não encaixa no quê.</div>
<div class="card"><b>3. O detalhe</b>As linhas recuadas descem até a causa: aqui, <code>media</code> é texto onde se esperava número.</div>
<div class="card"><b>4. O código</b><code>ts(2322)</code> identifica o tipo de erro. Útil para pesquisar.</div>
</div>
<table class="cmp"><tr><th>Código</th><th>Mensagem típica</th><th>Causa comum</th></tr>
<tr><td>2322</td><td>Type X is not assignable to type Y</td><td>Valor do tipo errado</td></tr>
<tr><td>2741</td><td>Property X is missing in type</td><td>Faltou um campo obrigatório</td></tr>
<tr><td>2339</td><td>Property X does not exist on type</td><td>Campo com nome errado</td></tr>
<tr><td>7006 / 7031</td><td>Parameter X implicitly has an 'any' type</td><td>Parâmetro ou prop sem tipo</td></tr></table>`}
],
resumo:['Tipos descrevem a forma dos dados e o TS aponta o erro antes de rodar; depois do build eles somem.','Deixe inferir variáveis; tipe as fronteiras: parâmetros, props e retornos.','<code>interface</code> para entidades e props; <code>type</code> para unions como <code>"aprovado" | "reprovado"</code>.','Props de componentes que embrulham HTML estendem <code>ComponentProps&lt;"button"&gt;</code>.','Generics (<code>&lt;T&gt;</code>) preservam o tipo; <code>keyof T</code> limita a nomes de campos.'],
oficinaIntro:`<p>A lista de alunos abaixo roda, mas a aba <b>Problemas</b> está cheia de erros: os componentes não têm tipos. Vá corrigindo e criando os tipos do domínio até zerar os erros.</p>`,
oficina:{rota:'/', abrir:'components/CardAluno.tsx', arquivos:{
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
'types/aluno.ts':`// Crie aqui o tipo Aluno e exporte-o.
`,
'components/CardAluno.tsx':`export function CardAluno({ aluno }) {
  return (
    <article className="space-y-1 rounded-xl bg-white p-4 shadow-sm">
      <h2 className="font-semibold">{aluno.nome}</h2>
      <p className="text-sm text-slate-500">Matrícula {aluno.matricula}</p>
      <p className="text-2xl font-bold">{formatarNota(aluno.media)}</p>
    </article>
  );
}

function formatarNota(valor) {
  return valor.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}
`,
'components/ui/Botao.tsx':`export function Botao({ children }: { children: React.ReactNode }) {
  return (
    <button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
      {children}
    </button>
  );
}
`,
'app/page.tsx':`import { CardAluno } from "@/components/CardAluno";
import { Botao } from "@/components/ui/Botao";

const alunos = [
  { id: 1, nome: "Ana Beatriz", matricula: "2026001", media: 8.5 },
  { id: 2, nome: "Bruno Costa", matricula: "2026002", media: 3.2 },
  { id: 3, nome: "Carla Dias", matricula: "2026003", media: 5.8 },
  { id: 4, nome: "Diego Ramos", matricula: "2026004", media: 9.1 },
];

export default function Turma() {
  return (
    <main className="mx-auto max-w-5xl space-y-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Algoritmos · Turma A</h1>
        <Botao>Lançar notas</Botao>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {alunos.map((a) => (
          <CardAluno key={a.id} aluno={a} />
        ))}
      </div>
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
'types/aluno.ts':`export interface Aluno {
  id: number;
  nome: string;
  matricula: string;
  media: number;
}

export type Situacao = "aprovado" | "recuperacao" | "reprovado";
`,
'components/CardAluno.tsx':`import type { Aluno, Situacao } from "@/types/aluno";

interface CardAlunoProps {
  aluno: Aluno;
}

function formatarNota(valor: number): string {
  return valor.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

function situacaoPorMedia(media: number): Situacao {
  if (media >= 7) return "aprovado";
  if (media >= 4) return "recuperacao";
  return "reprovado";
}

const rotulos: Record<Situacao, string> = {
  aprovado: "Aprovado",
  recuperacao: "Recuperação",
  reprovado: "Reprovado",
};

export function CardAluno({ aluno }: CardAlunoProps) {
  const situacao = situacaoPorMedia(aluno.media);
  return (
    <article className="space-y-1 rounded-xl bg-white p-4 shadow-sm">
      <h2 className="font-semibold">{aluno.nome}</h2>
      <p className="text-sm text-slate-500">Matrícula {aluno.matricula}</p>
      <p className="text-2xl font-bold">{formatarNota(aluno.media)}</p>
      <p className="text-sm">{rotulos[situacao]}</p>
    </article>
  );
}
`,
'components/ui/Botao.tsx':`import type { ComponentProps } from "react";

interface BotaoProps extends ComponentProps<"button"> {
  variante?: "primario" | "secundario";
}

export function Botao({ variante = "primario", ...props }: BotaoProps) {
  const cor = variante === "primario" ? "bg-blue-600 text-white hover:bg-blue-700" : "border bg-white hover:bg-slate-50";
  return <button className={"rounded-lg px-4 py-2 font-semibold disabled:opacity-50 " + cor} {...props} />;
}
`,
'app/page.tsx':`import { CardAluno } from "@/components/CardAluno";
import { Botao } from "@/components/ui/Botao";
import type { Aluno } from "@/types/aluno";

const alunos: Aluno[] = [
  { id: 1, nome: "Ana Beatriz", matricula: "2026001", media: 8.5 },
  { id: 2, nome: "Bruno Costa", matricula: "2026002", media: 3.2 },
  { id: 3, nome: "Carla Dias", matricula: "2026003", media: 5.8 },
  { id: 4, nome: "Diego Ramos", matricula: "2026004", media: 9.1 },
];

function ordenarPor<T>(lista: T[], chave: keyof T): T[] {
  return [...lista].sort((a, b) => (a[chave] > b[chave] ? 1 : a[chave] < b[chave] ? -1 : 0));
}

export default function Turma() {
  // Da menor para a maior média: quem precisa de atenção aparece primeiro.
  const ordenados = ordenarPor(alunos, "media");
  return (
    <main className="mx-auto max-w-5xl space-y-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Algoritmos · Turma A</h1>
        <div className="flex gap-2">
          <Botao variante="secundario" disabled>Exportar</Botao>
          <Botao type="button">Lançar notas</Botao>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ordenados.map((a) => (
          <CardAluno key={a.id} aluno={a} />
        ))}
      </div>
    </main>
  );
}
`}},
pratica:[
{t:'Crie o tipo Aluno', d:'Em <code>types/aluno.ts</code>, exporte <code>interface Aluno</code> com <code>id</code>, <code>nome</code>, <code>matricula</code> e <code>media</code>, cada um com o tipo certo.', obs:'A matrícula é texto, mesmo sendo feita de dígitos: ninguém soma matrículas, e um zero à esquerda não pode sumir.',
check: async t => { const f = t.fonte('types/aluno.ts'); if (!/export\s+(interface|type)\s+Aluno\b/.test(f)) return t.ok(false, 'Exporte interface Aluno em types/aluno.ts.'); return t.ok(/id\s*:\s*number/.test(f) && /nome\s*:\s*string/.test(f) && /matricula\s*:\s*string/.test(f) && /media\s*:\s*number/.test(f), 'Confira os campos: id e media são number; nome e matricula são string.'); }},
{t:'Tipe as props do CardAluno', d:'Em <code>components/CardAluno.tsx</code>, importe o tipo (<code>import type { Aluno } from "@/types/aluno"</code>), crie <code>interface CardAlunoProps { aluno: Aluno }</code> e use-a no parâmetro. Tipe também o <code>valor</code> de <code>formatarNota</code> e o retorno.', obs:'Antes, <code>aluno</code> era <code>any</code>: qualquer erro de digitação passava. Experimente escrever <code>aluno.média</code> com acento agora.',
check: async t => { const a = 'components/CardAluno.tsx'; const f = t.fonte(a); if (!/import\s+(type\s+)?\{[^}]*Aluno[^}]*\}\s+from\s+["']@\/types\/aluno["']/.test(f)) return t.ok(false, 'Importe Aluno de "@/types/aluno".'); if (!/:\s*CardAlunoProps|:\s*\{\s*aluno\s*:\s*Aluno\s*\}/.test(f)) return t.ok(false, 'Tipe o parâmetro do componente com as props.'); const e = t.erros().filter(d => d.arq === a); return t.ok(e.length === 0, 'Ainda há erros em CardAluno.tsx: ' + (e[0] ? e[0].msg.split('\n')[0] : '')); }},
{t:'Tipe o array da página', d:'Em <code>app/page.tsx</code>, declare <code>const alunos: Aluno[] = [...]</code>. Depois, troque uma média por texto (<code>"8,5"</code>) e veja o erro aparecer. Desfaça.', obs:'O erro aparece exatamente no aluno errado. Sem o tipo, ele só apareceria lá no componente, ou nunca.',
check: async t => { const f = t.fonte('app/page.tsx'); return t.ok(/alunos\s*:\s*(Aluno\[\]|Array<Aluno>)/.test(f) && /import\s+(type\s+)?\{[^}]*Aluno/.test(f) && t.erros().filter(d => d.arq === 'app/page.tsx').length === 0, 'Declare alunos: Aluno[] e importe o tipo.'); }},
{t:'Mostre a situação com uma union', d:'Em <code>types/aluno.ts</code>, crie <code>type Situacao = "aprovado" | "recuperacao" | "reprovado"</code>. No card, uma função <code>situacaoPorMedia(media: number): Situacao</code> (7 ou mais aprova, de 4 a 6,9 recuperação) e um <code>Record&lt;Situacao, string&gt;</code> com os rótulos <b>Aprovado</b>, <b>Recuperação</b> e <b>Reprovado</b>. Mostre o rótulo em cada card.', obs:'Apague uma das chaves do <code>Record</code>: o TS avisa qual situação ficou sem rótulo.',
check: async t => { const todo = t.todaFonte(); if (!/type\s+Situacao\s*=\s*["'][a-z]+["']\s*\|\s*["'][a-z]+["']\s*\|\s*["'][a-z]+["']/.test(todo)) return t.ok(false, 'Crie type Situacao com três literais.'); if (!/\)\s*:\s*Situacao/.test(todo)) return t.ok(false, 'A função precisa declarar o retorno : Situacao.'); const txt = t.texto(); return t.ok(/Reprovado/.test(txt) && /Recupera[cç][aã]o/.test(txt) && /Aprovado/.test(txt), 'Os três rótulos precisam aparecer nos cards.'); }},
{t:'Botão com as props nativas', d:'Faça <code>BotaoProps</code> estender <code>ComponentProps&lt;"button"&gt;</code> (importe de <code>"react"</code>) e repasse o resto com <code>{...props}</code>. Na página, crie um segundo botão <b>Exportar</b> com <code>disabled</code>.', obs:'Sem o <code>extends</code>, <code>disabled</code> seria erro: o seu componente não sabia que botões podem ser desativados.',
check: async t => { const a = t.acharArquivo(/Botao\.tsx$/); const f = t.fonte(a); if (!/ComponentProps\s*<\s*["']button["']\s*>|ButtonHTMLAttributes/.test(f)) return t.ok(false, 'BotaoProps precisa estender ComponentProps<"button">.'); if (!/\.\.\.\s*props/.test(f)) return t.ok(false, 'Repasse as props com {...props}.'); const d = t.$('button[disabled]'); return t.ok(d && /exportar/i.test(d.textContent), 'Falta o botão Exportar desativado.'); }},
{t:'Ordene com um generic', d:'Na página, escreva <code>function ordenarPor&lt;T&gt;(lista: T[], chave: keyof T): T[]</code> e mostre os alunos da menor para a maior média: quem precisa de atenção aparece primeiro.', obs:'Tente <code>ordenarPor(alunos, "idade")</code>: o <code>keyof T</code> só aceita nomes de campos que existem.',
check: async t => { const f = t.fonte('app/page.tsx'); if (!/<T>/.test(f) || !/keyof\s+T/.test(f)) return t.ok(false, 'Declare a função com <T> e keyof T.'); const nomes = t.$$('article h2').map(h => h.textContent); return t.ok(nomes[0] === 'Bruno Costa' && nomes[3] === 'Diego Ramos', 'Os cards devem ir do Bruno (menor média) ao Diego (maior).'); }},
{t:'Zere os erros', d:'Confira a aba <b>Problemas</b>: nenhum erro em nenhum arquivo.', obs:'É isso que o <code>npm run build</code> exige no projeto real: com erro de tipo, o build falha e o deploy não sai.',
check: async t => t.ok(t.erros().length === 0 && !t.temErroDeExecucao(), t.erros().length + ' erro(s) restante(s).')}
],
quiz:[
{q:'Qual é o tipo de <code>faltas</code> em <code>let faltas = 4</code>?', ops:['any','number (inferido)','string','unknown'], ok:1, exp:'O TypeScript infere o tipo pelo valor inicial. Tentar atribuir texto depois dá erro.'},
{q:'Com <code>type Situacao = "aprovado" | "reprovado"</code>, o que acontece em <code>const s: Situacao = "aprovada"</code>?', ops:['Funciona','Erro: "aprovada" não é um dos valores aceitos','Vira "aprovado" automaticamente','Só dá erro ao rodar'], ok:1, exp:'Union de literais aceita exatamente os valores listados. O erro aparece no editor.'},
{q:'O que significa <code>telefone?: string</code> numa interface?', ops:['telefone é obrigatório','telefone pode faltar; o tipo é string | undefined','telefone é readonly','telefone aceita qualquer tipo'], ok:1, exp:'O ? torna o campo opcional, e o TS lembra você de tratar o caso undefined.'},
{q:'Por que a <code>matricula</code> do aluno deve ser <code>string</code>, mesmo sendo só dígitos?', ops:['Porque number não aceita números grandes','Porque não se faz conta com matrícula e zeros à esquerda não podem sumir','Porque o TypeScript não tem inteiros','Tanto faz'], ok:1, exp:'Identificadores como matrícula, CPF e CEP são textos: "0042" como número viraria 42.'},
{q:'Por que <code>interface BotaoProps extends ComponentProps&lt;"button"&gt;</code>?', ops:['Para deixar o botão mais rápido','Para o componente aceitar todas as props de um &lt;button&gt; (type, disabled, onClick...)','Porque é obrigatório no Next.js','Para transformar em Client Component'], ok:1, exp:'Você herda o contrato do elemento nativo e só acrescenta o que é seu, como variante.'},
{q:'Leia o erro e diga a causa:<pre>Property \'matricula\' is missing in type \'{ id: number; nome: string; media: number; }\' but required in type \'Aluno\'. ts(2741)</pre>', ops:['O campo matricula tem tipo errado','Faltou informar o campo matricula no objeto','Aluno não foi importado','matricula está escrito errado na interface'], ok:1, exp:'2741 = falta um campo obrigatório. O objeto tem id, nome e media, mas não matricula.'},
{q:'Em <code>function primeiro&lt;T&gt;(lista: T[]): T | undefined</code>, qual é o retorno de <code>primeiro(["Ana", "Bruno"])</code>?', ops:['any','T','string | undefined','string[]'], ok:2, exp:'T é deduzido como string pela lista passada. O undefined cobre a lista vazia.'},
{q:'Os tipos do TypeScript chegam ao navegador do usuário?', ops:['Sim, e o navegador checa cada valor','Não: são apagados na compilação, o navegador recebe JavaScript','Só em modo de desenvolvimento','Só nos Server Components'], ok:1, exp:'A checagem acontece no editor e no build. Para validar dados que chegam em tempo de execução (formulários, APIs), o curso usa Zod na aula 08.'}
],
prog:[
{t:'Média ponderada tipada', enun:'Crie <code>types/avaliacao.ts</code> com <code>interface Avaliacao</code> (<code>titulo</code>, <code>nota</code>, <code>peso</code>) e uma função <code>mediaPonderada(avaliacoes: Avaliacao[]): number</code>. Mostre a média de P1 (7,0, peso 4), P2 (8,0, peso 4) e Trabalho (9,5, peso 2).', dica:'Some <code>nota × peso</code> com <code>reduce</code> começando de 0, some os pesos do mesmo jeito e divida. Proteja a divisão por zero.',
coment:'O valor inicial <code>0</code> no reduce também define o tipo do acumulador. Sem ele, uma lista vazia daria erro em tempo de execução. O resultado aqui é 7,9.',
arq:[{n:'types/avaliacao.ts', c:`export interface Avaliacao {
  titulo: string;
  nota: number;
  peso: number;
}

export function mediaPonderada(avaliacoes: Avaliacao[]): number {
  const pesos = avaliacoes.reduce((soma, a) => soma + a.peso, 0);
  if (pesos === 0) return 0;
  const pontos = avaliacoes.reduce((soma, a) => soma + a.nota * a.peso, 0);
  return pontos / pesos;
}
`},{n:'app/page.tsx', c:`import { mediaPonderada, type Avaliacao } from "@/types/avaliacao";

const avaliacoes: Avaliacao[] = [
  { titulo: "P1", nota: 7, peso: 4 },
  { titulo: "P2", nota: 8, peso: 4 },
  { titulo: "Trabalho", nota: 9.5, peso: 2 },
];

export default function Home() {
  const media = mediaPonderada(avaliacoes);
  return (
    <main className="p-8">
      <p className="text-2xl font-bold">
        Média: {media.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
      </p>
    </main>
  );
}
`}]},
{t:'Selo de matrícula com Record e union', enun:'Crie <code>components/ui/SeloMatricula.tsx</code> que recebe <code>status: "ativa" | "trancada" | "cancelada"</code> e mostra o texto e a cor certos. Use <code>Record</code> para que esquecer um status seja erro de compilação.', dica:'Declare <code>type StatusMatricula = ...</code> e dois objetos: <code>Record&lt;StatusMatricula, string&gt;</code> para as classes e outro para os textos.',
coment:'Se amanhã surgir o status "concluida", basta acrescentá-lo à union: o TypeScript aponta os dois Records que precisam da nova entrada.',
arq:[{n:'components/ui/SeloMatricula.tsx', c:`export type StatusMatricula = "ativa" | "trancada" | "cancelada";

const cores: Record<StatusMatricula, string> = {
  ativa: "bg-green-100 text-green-800",
  trancada: "bg-amber-100 text-amber-800",
  cancelada: "bg-slate-200 text-slate-600 line-through",
};

const textos: Record<StatusMatricula, string> = {
  ativa: "Ativa",
  trancada: "Trancada",
  cancelada: "Cancelada",
};

export function SeloMatricula({ status }: { status: StatusMatricula }) {
  return <span className={"rounded-full px-2 py-0.5 text-sm " + cores[status]}>{textos[status]}</span>;
}
`},{n:'app/page.tsx', c:`import { SeloMatricula } from "@/components/ui/SeloMatricula";

export default function Home() {
  return (
    <main className="flex gap-2 p-8">
      <SeloMatricula status="ativa" />
      <SeloMatricula status="trancada" />
      <SeloMatricula status="cancelada" />
    </main>
  );
}
`}]}
],
desafio:{titulo:'Tabela genérica', rota:'/', abrir:'components/ui/Tabela.tsx',
enun:`<p>Crie uma tabela que funcione para <b>qualquer</b> tipo de registro.</p>
<p>Em <code>components/ui/Tabela.tsx</code>, um componente genérico <code>Tabela&lt;T&gt;</code> que recebe <code>dados: T[]</code> e <code>colunas</code>, um array de <code>{ chave: keyof T; titulo: string }</code>. Ele desenha um <code>&lt;table&gt;</code> com um <code>&lt;th&gt;</code> por coluna e uma linha por registro.</p>
<p>Na página, use a mesma Tabela para os alunos (Nome, Matrícula, Média) e para as disciplinas (Nome, Carga horária), com os tipos em <code>types/</code>. Bônus: uma coluna pode ter <code>formatar</code> para mostrar a média com vírgula ou a carga com "h".</p>`,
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
'types/academico.ts':`// Crie aqui os tipos Aluno e Disciplina.
`,
'components/ui/Tabela.tsx':`// Crie aqui o componente genérico Tabela<T>.
`,
'app/page.tsx':`const alunos = [
  { id: 1, nome: "Ana Beatriz", matricula: "2026001", media: 8.5 },
  { id: 2, nome: "Bruno Costa", matricula: "2026002", media: 3.2 },
  { id: 3, nome: "Carla Dias", matricula: "2026003", media: 5.8 },
];

const disciplinas = [
  { id: 1, nome: "Algoritmos", cargaHoraria: 80 },
  { id: 2, nome: "Banco de Dados", cargaHoraria: 60 },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl space-y-8 p-6">
      <h1 className="text-2xl font-bold">Cadastros</h1>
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
'types/academico.ts':`export interface Aluno {
  id: number;
  nome: string;
  matricula: string;
  media: number;
}

export interface Disciplina {
  id: number;
  nome: string;
  cargaHoraria: number;
}
`,
'components/ui/Tabela.tsx':`export interface Coluna<T> {
  chave: keyof T;
  titulo: string;
  formatar?: (valor: T[keyof T]) => string;
}

interface TabelaProps<T> {
  dados: T[];
  colunas: Coluna<T>[];
}

// <T extends { id: number }> garante que todo registro tem id para usar como key.
export function Tabela<T extends { id: number }>({ dados, colunas }: TabelaProps<T>) {
  return (
    <table className="w-full overflow-hidden rounded-xl bg-white text-left text-sm shadow-sm">
      <thead className="bg-slate-50">
        <tr>
          {colunas.map((c) => (
            <th key={String(c.chave)} className="px-4 py-2 font-semibold">
              {c.titulo}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {dados.map((linha) => (
          <tr key={linha.id} className="border-t">
            {colunas.map((c) => (
              <td key={String(c.chave)} className="px-4 py-2">
                {c.formatar ? c.formatar(linha[c.chave]) : String(linha[c.chave])}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
`,
'app/page.tsx':`import { Tabela } from "@/components/ui/Tabela";
import type { Aluno, Disciplina } from "@/types/academico";

const alunos: Aluno[] = [
  { id: 1, nome: "Ana Beatriz", matricula: "2026001", media: 8.5 },
  { id: 2, nome: "Bruno Costa", matricula: "2026002", media: 3.2 },
  { id: 3, nome: "Carla Dias", matricula: "2026003", media: 5.8 },
];

const disciplinas: Disciplina[] = [
  { id: 1, nome: "Algoritmos", cargaHoraria: 80 },
  { id: 2, nome: "Banco de Dados", cargaHoraria: 60 },
];

const nota = (v: unknown) => Number(v).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl space-y-8 p-6">
      <h1 className="text-2xl font-bold">Cadastros</h1>

      <Tabela
        dados={alunos}
        colunas={[
          { chave: "nome", titulo: "Nome" },
          { chave: "matricula", titulo: "Matrícula" },
          { chave: "media", titulo: "Média", formatar: nota },
        ]}
      />

      <Tabela
        dados={disciplinas}
        colunas={[
          { chave: "nome", titulo: "Nome" },
          { chave: "cargaHoraria", titulo: "Carga horária", formatar: (v) => v + " h" },
        ]}
      />
    </main>
  );
}
`},
req:[
{t:'Tipos Aluno e Disciplina em types/', check: async t => { const todo = Object.entries(t.arquivos).filter(([k]) => k.startsWith('types/')).map(([,v]) => v).join('\n'); return t.ok(/export\s+(interface|type)\s+Aluno\b/.test(todo) && /export\s+(interface|type)\s+Disciplina\b/.test(todo), 'Exporte Aluno e Disciplina de um arquivo em types/.'); }},
{t:'Tabela genérica com keyof T', check: async t => { const f = t.fonte('components/ui/Tabela.tsx'); return t.ok(/function\s+Tabela\s*<\s*T/.test(f) && /keyof\s+T/.test(f) && /<table/.test(f), 'Declare function Tabela<T> usando keyof T e um <table>.'); }},
{t:'Duas tabelas na página, ambas com a Tabela', check: async t => { await t.ir('/'); const p = t.fonte('app/page.tsx'); return t.ok(t.$$('table').length === 2 && (p.match(/<Tabela[\s>]/g) || []).length === 2, 'A página precisa usar <Tabela> duas vezes.'); }},
{t:'Cabeçalhos certos nas duas tabelas', check: async t => { await t.ir('/'); const tb = t.$$('table'); if (tb.length < 2) return t.ok(false, 'Faltam tabelas.'); const th = tb.map(x => [...x.querySelectorAll('th')].map(h => h.textContent.trim())); const temA = th.some(h => h.includes('Nome') && h.includes('Matrícula') && h.includes('Média')); const temD = th.some(h => h.includes('Nome') && h.includes('Carga horária') && h.length === 2); return t.ok(temA && temD, 'Alunos: Nome, Matrícula, Média. Disciplinas: Nome, Carga horária.'); }},
{t:'Uma linha por registro (3 alunos, 2 disciplinas)', check: async t => { await t.ir('/'); const n = t.$$('table').map(x => x.querySelectorAll('tbody tr').length).sort(); return t.ok(n.join() === '2,3', 'As tabelas devem ter 3 e 2 linhas no corpo (tbody).'); }},
{t:'Dados tipados e nenhum erro de TypeScript', check: async t => { const p = t.fonte('app/page.tsx'); if (!/:\s*Aluno\[\]/.test(p) || !/:\s*Disciplina\[\]/.test(p)) return t.ok(false, 'Declare alunos: Aluno[] e disciplinas: Disciplina[].'); return t.ok(t.erros().length === 0 && !t.temErroDeExecucao(), 'Ainda há erros na aba Problemas.'); }}
]},
projeto:{versao:'V2.0 · parte 2',
intro:`<p>O Portal Acadêmico ganha os tipos do domínio, tirados do modelo relacional que o banco vai ter na unidade 5, e os componentes passam a ter props tipadas. Esta aula fecha a <b>AV1</b>: interfaces, React e TypeScript.</p>`,
passos:[
{t:'Crie os tipos do domínio', d:'<p>Os campos seguem as tabelas do banco (perfis, cursos, disciplinas, turmas, matrículas, avaliações, notas, aulas e frequências). Nomes em português e em <code>snake_case</code>, como as colunas no PostgreSQL.</p>', arq:[{n:'src/types/academico.ts', c:`export type PerfilAcesso = "coordenador" | "professor" | "aluno";
export type StatusMatricula = "ativa" | "trancada" | "cancelada";
export type Situacao = "aprovado" | "recuperacao" | "reprovado";

export interface Perfil {
  id: string;              // UUID vindo do Supabase Auth (aula 20)
  nome: string;
  email: string;
  perfil: PerfilAcesso;
  matricula?: string;      // só para alunos
}

export interface Curso {
  id: number;
  nome: string;
  coordenador_id: string;
}

export interface Disciplina {
  id: number;
  curso_id: number;
  nome: string;
  carga_horaria: number;
}

export interface Turma {
  id: number;
  disciplina_id: number;
  professor_id: string;
  semestre: string;        // "2026.1"
  vagas: number;
}

export interface Matricula {
  id: number;
  turma_id: number;
  aluno_id: string;
  status: StatusMatricula;
}

export interface Avaliacao {
  id: number;
  turma_id: number;
  titulo: string;          // "P1", "Trabalho"
  peso: number;
  data: string;            // ISO 8601: "2026-03-12"
}

export interface Nota {
  id: number;
  avaliacao_id: number;
  matricula_id: number;
  valor: number;           // de 0 a 10
}

export interface Aula {
  id: number;
  turma_id: number;
  data: string;
  conteudo: string;
}

export interface Frequencia {
  id: number;
  aula_id: number;
  matricula_id: number;
  presente: boolean;
}
`}]},
{t:'Regras acadêmicas tipadas', d:'<p>As regras de nota e frequência ficam em funções puras. Na aula 23 elas ganham testes automáticos.</p>', arq:[{n:'src/utils/notas.ts', c:`import type { Situacao } from "@/types/academico";

export function formatarNota(valor: number): string {
  return valor.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function mediaPonderada(notas: { valor: number; peso: number }[]): number {
  const pesos = notas.reduce((soma, n) => soma + n.peso, 0);
  if (pesos === 0) return 0;
  return notas.reduce((soma, n) => soma + n.valor * n.peso, 0) / pesos;
}

export function percentualFrequencia(presencas: number, aulas: number): number {
  return aulas === 0 ? 100 : (presencas / aulas) * 100;
}

// Reprova quem tem menos de 75% de presença, qualquer que seja a média.
export function situacaoFinal(media: number, frequencia: number): Situacao {
  if (frequencia < 75) return "reprovado";
  if (media >= 7) return "aprovado";
  if (media >= 4) return "recuperacao";
  return "reprovado";
}
`}]},
{t:'Tipe os componentes de ui', d:'<p>O Botao passa a aceitar tudo que um <code>&lt;button&gt;</code> aceita. Faça o mesmo com o Campo, estendendo <code>ComponentProps&lt;"input"&gt;</code>.</p>', arq:[{n:'src/components/ui/Botao.tsx', c:`import type { ComponentProps } from "react";

type Variante = "primario" | "secundario" | "perigo";

interface BotaoProps extends ComponentProps<"button"> {
  variante?: Variante;
}

const estilos: Record<Variante, string> = {
  primario: "bg-blue-600 text-white hover:bg-blue-700",
  secundario: "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50",
  perigo: "bg-red-600 text-white hover:bg-red-700",
};

export function Botao({ variante = "primario", className = "", ...props }: BotaoProps) {
  return (
    <button
      className={\`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-50 \${estilos[variante]} \${className}\`}
      {...props}
    />
  );
}
`},{n:'src/components/ui/Campo.tsx', c:`import type { ComponentProps } from "react";

interface CampoProps extends ComponentProps<"input"> {
  id: string;
  rotulo: string;
}

export function Campo({ id, rotulo, className = "", ...props }: CampoProps) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-sm font-medium">{rotulo}</label>
      <input
        id={id}
        className={\`w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500 \${className}\`}
        {...props}
      />
    </div>
  );
}
`}]},
{t:'Confira com o compilador', d:'<p>O build checa os tipos do projeto inteiro. O lint procura problemas de estilo e boas práticas.</p>', cmd:`npx tsc --noEmit
npm run lint
npm run build`},
{t:'Rubrica da AV1 (10%)', d:`<p>Avalia as aulas 01 a 04. Nota de 0 a 10, convertida no peso da AV1. Em cada critério: <b>completo</b> vale a pontuação inteira, <b>parcial</b> metade, <b>ausente</b> zero. A correção usa o repositório na tag <code>av1</code> e o projeto rodando.</p>
<table class="cmp"><tr><th>Critério</th><th>Pts</th><th>Completo</th><th>Parcial</th></tr>
<tr><td><b>1. Ambiente e repositório</b></td><td>1,5</td><td>Projeto com TypeScript, Tailwind, App Router e <code>src/</code>; commits pequenos com mensagens claras; tags <code>v1.0</code> e <code>av1</code></td><td>Projeto certo, mas um commit só ou sem as tags</td></tr>
<tr><td><b>2. Layout com Tailwind</b></td><td>2,0</td><td>Login e painel responsivos (375, 768 e 1280 px), foco visível, hover e a cor da marca</td><td>Quebra em alguma largura ou sem foco visível</td></tr>
<tr><td><b>3. Componentes e props</b></td><td>2,5</td><td><code>Botao</code> com variantes, <code>Campo</code> com label ligado, <code>Card</code> com children, <code>Cabecalho</code> e <code>Avatar</code> com <code>next/image</code>; painel com <code>map</code> e <code>key</code></td><td>Componentes criados, mas telas ainda repetindo marcação</td></tr>
<tr><td><b>4. Tipos do domínio</b></td><td>2,5</td><td><code>src/types/academico.ts</code> completo; <code>mediaPonderada</code> e <code>situacaoFinal</code> tipadas; props estendendo as nativas</td><td>Tipos incompletos ou regras sem tipos</td></tr>
<tr><td><b>5. Qualidade</b></td><td>1,5</td><td><code>npx tsc --noEmit</code>, <code>npm run lint</code> e <code>npm run build</code> sem erros; nenhum <code>any</code></td><td>Avisos de lint ou algum <code>any</code></td></tr>
<tr><td><b>Total</b></td><td><b>10</b></td><td colspan="2"></td></tr></table>
<div class="free"><b>Build quebrado na tag:</b> a nota máxima é 5. <b>Código copiado de colega:</b> os dois trabalhos ficam com zero no critério correspondente.</div>`},
{t:'Entrega da AV1', d:'<p>A AV1 avalia interfaces, React e TypeScript. Confira com o professor o formato da entrega: normalmente o link do repositório com a tag desta aula.</p>', cmd:`git add .
git commit -m "Aula 04: tipos do domínio acadêmico e componentes tipados"
git tag av1
git push --follow-tags`}
],
checklist:['<code>src/types/academico.ts</code> com perfis, cursos, disciplinas, turmas, matrículas, avaliações, notas, aulas e frequências','<code>mediaPonderada</code> e <code>situacaoFinal</code> em <code>src/utils/notas.ts</code>','Botao e Campo estendendo as props nativas','Nenhum <code>any</code> implícito no projeto','<code>npx tsc --noEmit</code> e <code>npm run build</code> sem erros','Tag <code>av1</code> enviada ao GitHub'],
commit:`git add .
git commit -m "Aula 04: TypeScript no Portal Acadêmico"
git push`}
});
