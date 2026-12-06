/* Oficina Next · React — profjon · Unidade 2: Interatividade e navegação */
window.MODS = window.MODS || [];
(function(){
/* Arquivos que se repetem nas oficinas e desafios da Unidade 2 */
const CSS = `@import "tailwindcss";

/* No Tailwind 4 a borda padrão usa a cor do texto. Aqui ela fica cinza-clara. */
@layer base {
  *, ::after, ::before, ::backdrop {
    border-color: var(--color-slate-200, currentColor);
  }
}
`;
const LAYOUT = `import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Portal Acadêmico",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-100 text-slate-900">{children}</body>
    </html>
  );
}
`;
const DADOS = `// Dados de exemplo. Na unidade 5 eles passam a vir do banco.
export interface Turma {
  id: number;
  disciplina: string;
  professor: string;
  semestre: string;
}

export interface Aluno {
  id: number;
  nome: string;
  matricula: string;
  turmaId: number;
}

export const turmas: Turma[] = [
  { id: 1, disciplina: "Algoritmos", professor: "Prof. Jonas Lima", semestre: "2026.1" },
  { id: 2, disciplina: "Banco de Dados", professor: "Prof.ª Carla Melo", semestre: "2026.1" },
  { id: 3, disciplina: "Desenvolvimento Web", professor: "Prof. Rui Alves", semestre: "2026.1" },
];

export const alunos: Aluno[] = [
  { id: 1, nome: "Ana Beatriz", matricula: "2026001", turmaId: 1 },
  { id: 2, nome: "Bruno Costa", matricula: "2026002", turmaId: 1 },
  { id: 3, nome: "Carla Dias", matricula: "2026003", turmaId: 2 },
  { id: 4, nome: "Diego Ramos", matricula: "2026004", turmaId: 2 },
  { id: 5, nome: "Elisa Martins", matricula: "2026005", turmaId: 2 },
  { id: 6, nome: "Fábio Nunes", matricula: "2026006", turmaId: 3 },
];

export function buscarTurma(id: number): Turma | undefined {
  return turmas.find((t) => t.id === id);
}

export function alunosDaTurma(turmaId: number): Aluno[] {
  return alunos.filter((a) => a.turmaId === turmaId);
}
`;
/* Aula 05 — Navegação e layouts */
const MENU = `"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const itens = [
  { href: "/painel", rotulo: "Painel" },
  { href: "/turmas", rotulo: "Turmas" },
];

export function MenuLateral() {
  const caminho = usePathname();

  return (
    <nav className="space-y-1">
      {itens.map((item) => {
        const ativo = caminho === item.href || caminho.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={ativo ? "page" : undefined}
            className={"block rounded-lg px-3 py-2 " + (ativo ? "bg-blue-600 text-white" : "hover:bg-slate-100")}
          >
            {item.rotulo}
          </Link>
        );
      })}
    </nav>
  );
}
`;
const LAYOUT_PRIVADO = `import type { Metadata } from "next";
import { GraduationCap } from "lucide-react";
import { MenuLateral } from "@/components/layout/MenuLateral";

export const metadata: Metadata = {
  title: { template: "%s · Portal Acadêmico", default: "Portal Acadêmico" },
};

export default function LayoutPrivado({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="w-56 shrink-0 border-r bg-white p-4">
        <p className="mb-4 flex items-center gap-2 font-semibold">
          <GraduationCap className="size-5 text-blue-600" /> Portal
        </p>
        <MenuLateral />
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
`;
const LOGIN_PUBLICO = `import Link from "next/link";

export default function Login() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="text-2xl font-bold">Entrar</h1>
        <p className="text-sm text-slate-500">O login de verdade chega na aula 20.</p>
        <Link href="/painel" className="block rounded-lg bg-blue-600 py-2 text-center font-semibold text-white">
          Entrar como coordenador
        </Link>
      </div>
    </main>
  );
}
`;
const PAINEL = `export const metadata = { title: "Painel" };

export default function Painel() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Painel do coordenador</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <section className="rounded-xl bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Turmas</p><p className="text-3xl font-bold">3</p></section>
        <section className="rounded-xl bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Alunos</p><p className="text-3xl font-bold">6</p></section>
        <section className="rounded-xl bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Frequência média</p><p className="text-3xl font-bold">87%</p></section>
      </div>
    </div>
  );
}
`;
const HOME = `import { redirect } from "next/navigation";

// A raiz do site manda direto para o login.
export default function Home() {
  redirect("/login");
}
`;
const TURMAS = `import Link from "next/link";
import { turmas } from "@/lib/dados";

export const metadata = { title: "Turmas" };

export default function Turmas() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Turmas</h1>
      <ul className="grid gap-3 sm:grid-cols-3">
        {turmas.map((t) => (
          <li key={t.id}>
            <Link href={\`/turmas/\${t.id}\`} className="block rounded-xl bg-white p-4 shadow-sm hover:ring-2 hover:ring-blue-500">
              <p className="font-semibold">{t.disciplina}</p>
              <p className="text-sm text-slate-500">{t.professor}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
`;
const TURMA_ID = `import Link from "next/link";
import { notFound } from "next/navigation";
import { alunosDaTurma, buscarTurma } from "@/lib/dados";

// No Next.js 15+, params é uma Promise: a página é async e usa await.
export default async function PaginaTurma({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const turma = buscarTurma(Number(id));
  if (!turma) notFound();

  const lista = alunosDaTurma(turma.id);

  return (
    <div className="space-y-4">
      <Link href="/turmas" className="text-sm text-blue-600">← Turmas</Link>
      <h1 className="text-2xl font-bold">{turma.disciplina}</h1>
      <p className="text-slate-500">{turma.professor} · {turma.semestre}</p>
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {lista.map((a) => (
          <li key={a.id} className="flex justify-between px-4 py-2">
            <span>{a.nome}</span>
            <span className="font-mono text-sm text-slate-500">{a.matricula}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
`;
const NAO_ENCONTRADA = `import Link from "next/link";

export default function NaoEncontrada() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-8 text-center">
      <p className="text-5xl font-bold text-slate-300">404</p>
      <h1 className="text-xl font-semibold">Página não encontrada</h1>
      <Link href="/painel" className="text-blue-600 underline">Voltar ao painel</Link>
    </main>
  );
}
`;

MODS.push({
id:'navegacao', n:5, u:2, curto:'Navegação e layouts',
titulo:'Navegação e layouts',
sub:'App Router, Link, layouts, rotas dinâmicas e Route Groups',
slides:[
{t:'Como conectar páginas?', h:`
<div class="problema"><b>O problema</b>O Portal tem login, painel, turmas, a página de cada turma e, em breve, as áreas do professor e do aluno. Se cada página trouxer o próprio menu lateral, mudar um item do menu vira caça ao tesouro. E não dá para criar uma página para cada uma das 300 turmas.</div>
<p class="lead">O <b>App Router</b> resolve isso com três ideias: <b>layouts</b> que envolvem um grupo de páginas, <b>rotas dinâmicas</b> que servem infinitos endereços com um arquivo, e <b>Route Groups</b> que organizam as pastas sem mudar a URL.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>navegar com <code>Link</code> e destacar o item ativo do menu;</li>
<li>aninhar layouts e separar a área pública da área privada;</li>
<li>criar a rota <code>/turmas/[id]</code> e tratar ids que não existem;</li>
<li>usar os arquivos especiais <code>not-found.tsx</code>, <code>loading.tsx</code> e <code>error.tsx</code>.</li></ul></div>`},
{t:'Link e navegação no cliente', h:`
<p class="lead"><code>&lt;Link&gt;</code> troca de página sem recarregar o site: o React troca só o que mudou e mantém o layout montado. Ele ainda faz <b>prefetch</b> das rotas que aparecem na tela.</p>
<table class="cmp"><tr><th>Forma</th><th>Quando usar</th></tr>
<tr><td><code>&lt;Link href="/turmas"&gt;</code></td><td>Navegação comum entre páginas do sistema</td></tr>
<tr><td><code>&lt;Link href={\`/turmas/\${t.id}\`}&gt;</code></td><td>Endereço montado com dados</td></tr>
<tr><td><code>useRouter().push("/painel")</code></td><td>Depois de uma ação, num Client Component (aula 08: depois de salvar)</td></tr>
<tr><td><code>redirect("/login")</code></td><td>No servidor, antes de desenhar a página</td></tr>
<tr><td><code>&lt;a href="https://..."&gt;</code></td><td>Sites externos</td></tr></table>
<div class="alerta"><b>Um &lt;a&gt; comum para uma rota interna</b> recarrega a aplicação inteira e perde o estado. No playground, o Console avisa quando isso acontece.</div>`},
{t:'Layouts aninhados', h:`
<p class="lead">Todo <code>layout.tsx</code> envolve as páginas da sua pasta e das subpastas. Eles se encaixam como bonecas russas: o layout raiz envolve o layout da área privada, que envolve a página.</p>
<div class="arvore">app/
├── layout.tsx                  <span style="color:var(--muted)">← &lt;html&gt;, &lt;body&gt;, fontes: vale para tudo</span>
├── (public)/
│   └── login/page.tsx          <span style="color:var(--muted)">← /login, sem menu</span>
└── (private)/
    ├── layout.tsx              <span style="color:var(--muted)">← menu lateral: vale para as páginas abaixo</span>
    ├── painel/page.tsx         <span style="color:var(--muted)">← /painel</span>
    └── turmas/
        ├── page.tsx            <span style="color:var(--muted)">← /turmas</span>
        └── [id]/page.tsx       <span style="color:var(--muted)">← /turmas/1, /turmas/2...</span></div>
<div class="cards">
<div class="card"><b>O layout não remonta</b>Ao ir de /painel para /turmas, o menu continua lá; só o miolo troca.</div>
<div class="card"><b>children</b>É o lugar onde a página (ou o layout de baixo) entra.</div>
<div class="card"><b>Só o raiz tem &lt;html&gt;</b>Os outros devolvem um elemento comum, como um &lt;div&gt;.</div>
</div>`},
{t:'Route Groups', h:`
<p class="lead">Uma pasta com nome entre parênteses, como <code>(private)</code>, é um <b>Route Group</b>: ela organiza os arquivos e pode ter o próprio layout, mas <b>não aparece na URL</b>. <code>app/(private)/painel/page.tsx</code> responde em <code>/painel</code>.</p>
<div class="cards">
<div class="card"><b>(public)</b>Login, cadastro e recuperação de senha: layout limpo, centralizado.</div>
<div class="card"><b>(private)</b>Tudo que exige login: menu lateral, cabeçalho com o usuário.</div>
<div class="card"><b>Por perfil</b>Dentro de (private), pastas <code>coordenacao/</code>, <code>professor/</code> e <code>aluno/</code>, cada uma com o seu layout e menu.</div>
</div>
<div class="alerta"><b>Route Groups não protegem rotas.</b> Qualquer pessoa que digitar <code>/painel</code> chega lá. Quem bloqueia o acesso é o <code>proxy.ts</code> (aula 20) e a verificação no servidor com RLS (aula 21).</div>`},
{t:'Destacando o item ativo', rota:'/painel', h:`
<p><code>usePathname()</code> devolve o caminho atual. Como ele depende do navegador, o menu vira um <b>Client Component</b> com <code>"use client"</code> no topo (a aula 06 explica a fundo). O layout continua sendo Server Component e só inclui o menu.</p>
<p>O atributo <code>aria-current="page"</code> avisa leitores de tela qual é a página atual, e serve de gancho para o estilo.</p>`,
arq:[{n:'components/layout/MenuLateral.tsx', c:MENU},{n:'app/(private)/layout.tsx', c:LAYOUT_PRIVADO},{n:'app/(private)/painel/page.tsx', c:PAINEL},{n:'app/(private)/turmas/page.tsx', c:TURMAS},{n:'lib/dados.ts', c:DADOS}]},
{t:'Rotas dinâmicas', rota:'/turmas/2', h:`
<p class="lead">Uma pasta com nome entre colchetes, como <code>[id]</code>, é um <b>segmento dinâmico</b>: <code>/turmas/1</code>, <code>/turmas/2</code> e <code>/turmas/300</code> usam o mesmo arquivo. O valor chega na prop <code>params</code>.</p>
<div class="cards">
<div class="card"><b>params é uma Promise</b>Desde o Next.js 15. A página vira <code>async</code> e faz <code>const { id } = await params</code>.</div>
<div class="card"><b>Sempre texto</b><code>id</code> chega como <code>"2"</code>. Converta com <code>Number(id)</code> antes de comparar com números.</div>
<div class="card"><b>notFound()</b>Interrompe a página e mostra o <code>not-found.tsx</code> mais próximo. O TypeScript entende que, depois dele, a turma existe.</div>
<div class="card"><b>Variações</b><code>[...slug]</code> pega vários segmentos (<code>/docs/a/b/c</code>). <code>searchParams</code> lê <code>?busca=ana</code>.</div>
</div>`,
arq:[{n:'app/(private)/turmas/[id]/page.tsx', c:TURMA_ID},{n:'lib/dados.ts', c:DADOS},{n:'app/(private)/turmas/page.tsx', c:TURMAS}]},
{t:'Filtros na URL: useSearchParams', rota:'/turmas', h:`
<p>Busca, filtro e página atual devem ficar na <b>URL</b> (<code>/turmas?busca=dados</code>): o link pode ser compartilhado, o voltar do navegador funciona e a página do servidor recebe o valor em <code>searchParams</code>.</p>
<pre class="t">"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const params = useSearchParams();             // lê: params.get("busca")
const router = useRouter(), caminho = usePathname();

function buscar(texto: string) {
  const novos = new URLSearchParams(params);   // copia os que já existem
  if (texto) novos.set("busca", texto); else novos.delete("busca");
  router.replace(caminho + "?" + novos.toString());   // replace: não enche o histórico
}</pre>
<table class="cmp"><tr><th>Onde</th><th>Como ler</th></tr>
<tr><td>Página (servidor)</td><td><code>const { busca } = await searchParams;</code></td></tr>
<tr><td>Client Component</td><td><code>useSearchParams().get("busca")</code></td></tr></table>
<div class="free">No build, um componente com <code>useSearchParams</code> precisa estar dentro de um <code>&lt;Suspense&gt;</code>: o valor só existe quando chega o pedido.</div>`,
arq:[{n:'app/(private)/turmas/page.tsx', c:`import { Suspense } from "react";
import Link from "next/link";
import { turmas } from "@/lib/dados";
import { Busca } from "@/components/Busca";

export default async function Turmas({ searchParams }: PageProps<"/turmas">) {
  const { busca = "" } = await searchParams;
  const termo = String(busca).toLowerCase();
  const lista = turmas.filter((t) => t.disciplina.toLowerCase().includes(termo));

  return (
    <main className="mx-auto max-w-md space-y-3 p-6">
      <h1 className="text-2xl font-bold">Turmas</h1>
      <Suspense fallback={null}><Busca /></Suspense>
      <ul className="space-y-1">
        {lista.map((t) => <li key={t.id}><Link className="text-blue-700" href={"/turmas/" + t.id}>{t.disciplina}</Link></li>)}
      </ul>
      {lista.length === 0 && <p className="text-slate-500">Nenhuma turma com “{String(busca)}”.</p>}
    </main>
  );
}
`},{n:'components/Busca.tsx', c:`"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function Busca() {
  const params = useSearchParams();
  const router = useRouter();
  const caminho = usePathname();

  function buscar(texto: string) {
    const novos = new URLSearchParams(params);
    if (texto) novos.set("busca", texto);
    else novos.delete("busca");
    router.replace(caminho + (novos.size ? "?" + novos.toString() : ""));
  }

  return (
    <input
      defaultValue={params.get("busca") ?? ""}
      onChange={(e) => buscar(e.target.value)}
      placeholder="Buscar disciplina"
      className="w-full rounded-lg border px-3 py-2"
    />
  );
}
`},{n:'lib/dados.ts', c:DADOS},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Arquivos especiais', h:`
<table class="cmp"><tr><th>Arquivo</th><th>O que faz</th><th>Detalhe</th></tr>
<tr><td><code>layout.tsx</code></td><td>Moldura que permanece entre navegações</td><td>Recebe <code>children</code></td></tr>
<tr><td><code>page.tsx</code></td><td>A página da rota</td><td>Sem ele a pasta não vira rota</td></tr>
<tr><td><code>not-found.tsx</code></td><td>Tela de "não encontrado"</td><td>Usada por <code>notFound()</code> e por URLs que não existem</td></tr>
<tr><td><code>loading.tsx</code></td><td>Tela de carregamento enquanto a página async espera dados</td><td>Volta com força na aula 13 (streaming)</td></tr>
<tr><td><code>error.tsx</code></td><td>Tela de erro com botão para tentar de novo</td><td>Precisa de <code>"use client"</code></td></tr>
<tr><td><code>route.ts</code></td><td>Um endpoint de API, sem tela</td><td>Aula 14</td></tr></table>`,
arq:[{n:'app/not-found.tsx', c:NAO_ENCONTRADA},{n:'app/(private)/loading.tsx', c:`export default function Carregando() {
  return <p className="animate-pulse text-slate-500">Carregando…</p>;
}
`},{n:'app/(private)/error.tsx', c:`"use client";

export default function Erro({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="space-y-2 rounded-xl bg-red-50 p-4 text-red-800">
      <p className="font-semibold">Algo deu errado: {error.message}</p>
      <button onClick={reset} className="rounded-lg bg-red-600 px-3 py-1 text-white">Tentar de novo</button>
    </div>
  );
}
`}]},
{t:'Títulos por página', h:`
<p>Cada <code>page.tsx</code> ou <code>layout.tsx</code> pode exportar <code>metadata</code>. Um <b>template</b> no layout evita repetir o nome do sistema em toda página.</p>
<pre class="t">// app/(private)/layout.tsx
export const metadata: Metadata = {
  title: { template: "%s · Portal Acadêmico", default: "Portal Acadêmico" },
};

// app/(private)/turmas/page.tsx
export const metadata = { title: "Turmas" };      // aba: "Turmas · Portal Acadêmico"</pre>
<div class="free">Para títulos que dependem de dados (o nome da disciplina na página da turma), o Next tem <code>generateMetadata</code>, uma função async que recebe os mesmos <code>params</code>.</div>`}
],
resumo:['Filtros na URL: <code>searchParams</code> na página e <code>useSearchParams</code> + <code>router.replace</code> no cliente (dentro de <code>Suspense</code>).','<code>Link</code> navega sem recarregar; <code>usePathname</code> diz onde você está.','Layouts aninham e permanecem montados entre navegações.','Route Groups <code>(public)</code> e <code>(private)</code> organizam sem mudar a URL, mas não protegem nada.','<code>[id]</code> cria rotas dinâmicas; <code>params</code> é uma Promise e <code>notFound()</code> trata ids inválidos.','<code>not-found.tsx</code>, <code>loading.tsx</code> e <code>error.tsx</code> dão telas próprias a cada situação.'],
oficinaIntro:`<p>O Portal já tem login e painel, cada um no seu Route Group. Agora ele ganha um menu lateral, a lista de turmas e a página de cada turma. Use a barra <b>Rotas</b> do preview para navegar.</p>`,
oficina:{rota:'/painel', abrir:'app/(private)/painel/page.tsx', arquivos:{
'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'lib/dados.ts':DADOS,
'app/page.tsx':HOME,
'app/(public)/login/page.tsx':LOGIN_PUBLICO,
'app/(private)/painel/page.tsx':PAINEL
},
sol:{
'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'lib/dados.ts':DADOS,
'app/page.tsx':HOME,
'app/(public)/login/page.tsx':LOGIN_PUBLICO,
'app/(private)/painel/page.tsx':PAINEL,
'app/(private)/layout.tsx':LAYOUT_PRIVADO,
'components/layout/MenuLateral.tsx':MENU,
'app/(private)/turmas/page.tsx':TURMAS,
'app/(private)/turmas/[id]/page.tsx':TURMA_ID,
'app/not-found.tsx':NAO_ENCONTRADA
}},
pratica:[
{t:'Crie o layout da área privada', d:'Crie <code>app/(private)/layout.tsx</code> com um <code>&lt;aside&gt;</code> à esquerda contendo links para <code>/painel</code> e <code>/turmas</code>, e o <code>{children}</code> à direita (<code>flex min-h-screen</code>).', obs:'Abra <code>/login</code>: ele está em <code>(public)</code>, então o menu não aparece. A URL de nenhuma das duas páginas mudou.',
check: async t => { if (!t.acharArquivo(/^app\/\(private\)\/layout\.tsx$/)) return t.ok(false, 'Crie app/(private)/layout.tsx.'); await t.ir('/painel'); const a = t.$('aside'); if (!a || !a.querySelector('a[href="/painel"]') || !a.querySelector('a[href="/turmas"]')) return t.ok(false, 'Em /painel, o <aside> precisa ter links para /painel e /turmas.'); await t.ir('/login'); return t.ok(!t.$('aside'), 'O menu não deve aparecer em /login.'); }},
{t:'Liste as turmas', d:'Crie <code>app/(private)/turmas/page.tsx</code> com o título <b>Turmas</b> e um <code>Link</code> para cada turma de <code>lib/dados.ts</code>, apontando para <code>/turmas/1</code>, <code>/turmas/2</code>...', obs:'Monte o endereço com template string: <code>href={`/turmas/${t.id}`}</code>.',
check: async t => { await t.ir('/turmas'); const h = t.$('h1'); if (!h || !/turmas/i.test(h.textContent)) return t.ok(false, 'Falta o h1 "Turmas" em /turmas.'); return t.ok(t.$$('a[href^="/turmas/"]').length >= 3, 'Cada turma precisa de um link para /turmas/{id}.'); }},
{t:'Crie a rota dinâmica /turmas/[id]', d:'Crie <code>app/(private)/turmas/[id]/page.tsx</code>. A página é <code>async</code>, lê <code>const { id } = await params</code>, busca a turma com <code>buscarTurma(Number(id))</code> e mostra a disciplina num <code>&lt;h1&gt;</code> e os alunos com <code>alunosDaTurma</code>.', obs:'Clique nas turmas da lista: um único arquivo serve todas.',
check: async t => { const a = t.acharArquivo(/^app\/(\(private\)\/)?turmas\/\[id\]\/page\.tsx$/); if (!a) return t.ok(false, 'Crie app/(private)/turmas/[id]/page.tsx.'); if (!/await\s+params|use\(\s*params\s*\)/.test(t.fonte(a))) return t.ok(false, 'Leia o id com const { id } = await params.'); await t.ir('/turmas/2'); const h = t.$('h1'); return t.ok(h && /banco de dados/i.test(h.textContent) && /Carla Dias/.test(t.texto()) && /Elisa Martins/.test(t.texto()), 'Em /turmas/2 devem aparecer Banco de Dados e os alunos Carla, Diego e Elisa.'); }},
{t:'Trate a turma que não existe', d:'Se <code>buscarTurma</code> devolver <code>undefined</code>, chame <code>notFound()</code> (de <code>next/navigation</code>). Teste digitando <code>/turmas/99</code> no endereço.', obs:'Sem o <code>notFound()</code>, a página quebraria ao ler <code>turma.disciplina</code>. Com ele, o TypeScript sabe que daí para baixo a turma existe.',
check: async t => { const a = t.acharArquivo(/turmas\/\[id\]\/page\.tsx$/); if (!a || !/notFound\(\)/.test(t.fonte(a))) return t.ok(false, 'Use notFound() quando a turma não existir.'); await t.ir('/turmas/99'); return t.ok(/404|não encontrad/i.test(t.texto()) && !t.temErroDeExecucao(), 'Em /turmas/99 deve aparecer a página de não encontrado.'); }},
{t:'Personalize a página 404', d:'Crie <code>app/not-found.tsx</code> com a mensagem <b>Página não encontrada</b> e um link para <code>/painel</code>.', obs:'Ela vale tanto para <code>notFound()</code> quanto para qualquer endereço que não existe, como <code>/abc</code>.',
check: async t => { if (!t.existe('app/not-found.tsx')) return t.ok(false, 'Crie app/not-found.tsx.'); await t.ir('/endereco-que-nao-existe'); return t.ok(/não encontrad/i.test(t.texto()) && !!t.$('a[href="/painel"]'), 'A 404 precisa do texto "Página não encontrada" e de um link para /painel.'); }},
{t:'Destaque o item ativo do menu', d:'Extraia o menu para <code>components/layout/MenuLateral.tsx</code> com <code>"use client"</code> no topo. Use <code>usePathname()</code> para pôr <code>aria-current="page"</code> e um fundo diferente no item da seção atual. Em <code>/turmas/2</code>, o item <b>Turmas</b> continua ativo.', obs:'Compare <code>caminho === href</code> ou <code>caminho.startsWith(href + "/")</code>, para as subpáginas contarem.',
check: async t => { const todo = t.todaFonte(); if (!/usePathname/.test(todo)) return t.ok(false, 'Use usePathname() no menu.'); await t.ir('/turmas/2'); const at = t.$('a[href="/turmas"]'), pa = t.$('a[href="/painel"]'); if (!at || at.getAttribute('aria-current') !== 'page') return t.ok(false, 'Em /turmas/2 o link Turmas precisa de aria-current="page".'); if (pa && pa.getAttribute('aria-current') === 'page') return t.ok(false, 'O link Painel não deveria estar ativo em /turmas/2.'); await t.ir('/painel'); const p2 = t.$('a[href="/painel"]'); return t.ok(p2 && p2.getAttribute('aria-current') === 'page' && getComputedStyle(p2).backgroundColor !== getComputedStyle(t.$('a[href="/turmas"]')).backgroundColor, 'Em /painel, o link Painel fica ativo e com fundo diferente.'); }},
{t:'Dê título a cada página', d:'No layout privado, exporte <code>metadata</code> com <code>title: { template: "%s · Portal Acadêmico", default: "Portal Acadêmico" }</code>. Na página de turmas, <code>export const metadata = { title: "Turmas" }</code>.', obs:'O título aparece ao lado do endereço do preview: "Turmas · Portal Acadêmico".',
check: async t => { const lay = t.fonte('app/(private)/layout.tsx'); const tur = t.fonte(t.acharArquivo(/^app\/(\(private\)\/)?turmas\/page\.tsx$/) || ''); return t.ok(/template\s*:\s*["'`]%s/.test(lay) && /export\s+const\s+metadata/.test(tur) && /title\s*:\s*["'`]Turmas/.test(tur), 'Use o template no layout privado e title "Turmas" na página.'); }}
],
quiz:[
{q:'Por que guardar o texto da busca na URL (<code>?busca=dados</code>) e não só num estado?', ops:['Porque o useState não aceita texto','O link pode ser compartilhado, o voltar funciona e o servidor recebe o filtro em searchParams','Porque fica mais rápido','Porque o Next proíbe estado'], ok:1, exp:'A URL é o estado que sobrevive a recarregar e a compartilhar.'},
{q:'Qual URL responde pelo arquivo <code>app/(private)/turmas/[id]/page.tsx</code>?', ops:['<code>/private/turmas/id</code>','<code>/(private)/turmas/1</code>','<code>/turmas/1</code>, <code>/turmas/2</code> etc.','<code>/turmas?id=1</code>'], ok:2, exp:'Route Groups (entre parênteses) não entram na URL e [id] aceita qualquer valor no segmento.'},
{q:'O que acontece com o layout ao navegar de <code>/painel</code> para <code>/turmas</code>, se os dois estão em <code>(private)</code>?', ops:['O layout é desmontado e montado de novo','O layout permanece; só o conteúdo de children troca','A página recarrega inteira','O layout some'], ok:1, exp:'Layouts permanecem montados entre navegações dentro deles: menus e estados do layout são preservados.'},
{q:'Por que a página de <code>/turmas/[id]</code> é <code>async</code>?', ops:['Para ficar mais rápida','Porque params é uma Promise no Next.js 15+ e precisa de await','Porque toda página precisa ser async','Para poder usar useState'], ok:1, exp:'params e searchParams chegam como Promise. Uma página async faz const { id } = await params.'},
{q:'Uma pessoa sem login digita <code>/painel</code>, que está em <code>app/(private)/</code>. O que acontece hoje?', ops:['É bloqueada pelo Route Group','Vê a página: Route Groups só organizam, não protegem','Recebe 404','É mandada para /login automaticamente'], ok:1, exp:'A proteção virá do proxy.ts (aula 20) e das verificações no servidor (aula 21).'},
{q:'Qual o tipo de <code>id</code> em <code>const { id } = await params</code> para a URL <code>/turmas/2</code>?', ops:['number','string','Turma','boolean'], ok:1, exp:'Segmentos de URL são sempre texto. Converta com Number(id) antes de comparar com ids numéricos.'},
{q:'Por que o menu com <code>usePathname</code> precisa de <code>"use client"</code>?', ops:['Porque usa Link','Porque hooks que dependem do navegador só rodam em Client Components','Porque está em components/','Não precisa'], ok:1, exp:'usePathname lê o estado de navegação do navegador. Server Components não têm hooks.'},
{q:'Quando o <code>not-found.tsx</code> é mostrado?', ops:['Só quando o servidor cai','Quando a página chama notFound() ou a URL não corresponde a nenhuma rota','Em todo erro de JavaScript','Quando o usuário não está logado'], ok:1, exp:'Erros de execução vão para error.tsx; ausência de rota ou notFound() vão para not-found.tsx.'},
{q:'Qual destes arquivos precisa obrigatoriamente de <code>"use client"</code>?', ops:['<code>layout.tsx</code>','<code>not-found.tsx</code>','<code>error.tsx</code>','<code>loading.tsx</code>'], ok:2, exp:'error.tsx recebe a função reset e reage a cliques; por isso é sempre um Client Component.'}
],
prog:[
{t:'Trilha de navegação (breadcrumb)', enun:'Crie <code>components/layout/Trilha.tsx</code> que lê o caminho atual e mostra cada parte como um link: em <code>/turmas/2</code>, "Início › turmas › 2". Use-o no layout privado.', dica:'<code>usePathname().split("/").filter(Boolean)</code> dá as partes. O href de cada uma junta as partes até ela: <code>"/" + partes.slice(0, i + 1).join("/")</code>.',
coment:'O componente não sabe nada das páginas que existem: ele deduz tudo da URL. Por depender do navegador, leva <code>"use client"</code>.',
arq:[{n:'components/layout/Trilha.tsx', c:`"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Trilha() {
  const partes = usePathname().split("/").filter(Boolean);

  return (
    <nav aria-label="Trilha" className="mb-4 flex flex-wrap gap-1 text-sm text-slate-500">
      <Link href="/painel" className="hover:text-blue-600">Início</Link>
      {partes.map((parte, i) => (
        <span key={i}>
          {" › "}
          <Link href={"/" + partes.slice(0, i + 1).join("/")} className="hover:text-blue-600">
            {decodeURIComponent(parte)}
          </Link>
        </span>
      ))}
    </nav>
  );
}
`},{n:'app/(private)/layout.tsx', c:`import { Trilha } from "@/components/layout/Trilha";

export default function LayoutPrivado({ children }: { children: React.ReactNode }) {
  return (
    <main className="p-6">
      <Trilha />
      {children}
    </main>
  );
}
`},{n:'app/(private)/turmas/[id]/page.tsx', c:`export default async function Turma({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <h1 className="text-2xl font-bold">Turma {id}</h1>;
}
`}]},
{t:'Perfil do aluno por matrícula', enun:'Crie a rota <code>/alunos/[matricula]</code>. Ela busca o aluno pela matrícula em <code>lib/dados.ts</code>, mostra nome, matrícula e o nome da turma, e chama <code>notFound()</code> para matrículas que não existem.', dica:'Use <code>alunos.find((a) =&gt; a.matricula === matricula)</code>. Aqui a matrícula é texto, então não converta para número.',
coment:'O nome da pasta define o nome do parâmetro: <code>[matricula]</code> gera <code>params.matricula</code>.',
arq:[{n:'app/alunos/[matricula]/page.tsx', c:`import { notFound } from "next/navigation";
import { alunos, buscarTurma } from "@/lib/dados";

export default async function PerfilAluno({ params }: { params: Promise<{ matricula: string }> }) {
  const { matricula } = await params;
  const aluno = alunos.find((a) => a.matricula === matricula);
  if (!aluno) notFound();

  const turma = buscarTurma(aluno.turmaId);

  return (
    <main className="space-y-1 p-8">
      <h1 className="text-2xl font-bold">{aluno.nome}</h1>
      <p className="font-mono text-slate-500">Matrícula {aluno.matricula}</p>
      <p>Turma: {turma ? turma.disciplina : "sem turma"}</p>
    </main>
  );
}
`},{n:'app/page.tsx', c:`import Link from "next/link";
import { alunos } from "@/lib/dados";

export default function Home() {
  return (
    <ul className="space-y-1 p-8">
      {alunos.map((a) => (
        <li key={a.id}><Link href={\`/alunos/\${a.matricula}\`} className="text-blue-600 underline">{a.nome}</Link></li>
      ))}
    </ul>
  );
}
`},{n:'lib/dados.ts', c:DADOS}]}
],
desafio:{titulo:'Área do aluno', rota:'/aluno/boletim', abrir:'app/(private)/aluno/layout.tsx',
enun:`<p>Monte a área do aluno dentro de <code>(private)</code>, com um <b>layout aninhado</b> só dela:</p>
<p><code>app/(private)/aluno/layout.tsx</code>: um título <b>Área do aluno</b> e abas com links para <code>/aluno/boletim</code> e <code>/aluno/frequencia</code>. A aba da página atual leva <code>aria-current="page"</code>.</p>
<p><code>/aluno/boletim</code>: as disciplinas de <code>lib/boletim.ts</code>, cada uma com link para <code>/aluno/disciplinas/[id]</code>. Essa rota mostra o nome da disciplina num <code>&lt;h1&gt;</code> e as avaliações (P1, P2...) com as notas, e responde com a página 404 para ids inexistentes.</p>
<p><code>/aluno/frequencia</code>: um <code>&lt;h1&gt;</code> <b>Frequência</b> e o percentual de cada disciplina.</p>`,
arquivos:{
'app/layout.tsx':LAYOUT, 'app/globals.css':CSS,
'app/(private)/layout.tsx':`export default function LayoutPrivado({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b bg-white px-6 py-3 font-semibold">Portal Acadêmico</header>
      <main className="mx-auto max-w-4xl p-6">{children}</main>
    </div>
  );
}
`,
'app/(private)/aluno/layout.tsx':`// Crie aqui o layout da área do aluno, com as abas.
export default function LayoutAluno({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
`,
'lib/boletim.ts':`export interface AvaliacaoBoletim {
  titulo: string;
  nota: number;
}

export interface DisciplinaBoletim {
  id: number;
  nome: string;
  professor: string;
  avaliacoes: AvaliacaoBoletim[];
  frequencia: number; // em %
}

export const boletim: DisciplinaBoletim[] = [
  { id: 1, nome: "Algoritmos", professor: "Prof. Jonas Lima", frequencia: 92,
    avaliacoes: [{ titulo: "P1", nota: 7 }, { titulo: "P2", nota: 8.5 }] },
  { id: 2, nome: "Banco de Dados", professor: "Prof.ª Carla Melo", frequencia: 78,
    avaliacoes: [{ titulo: "P1", nota: 6 }, { titulo: "Projeto", nota: 9 }] },
  { id: 3, nome: "Desenvolvimento Web", professor: "Prof. Rui Alves", frequencia: 100,
    avaliacoes: [{ titulo: "P1", nota: 9.5 }, { titulo: "P2", nota: 8 }] },
];
`},
sol:{
'app/layout.tsx':LAYOUT, 'app/globals.css':CSS,
'app/(private)/layout.tsx':`export default function LayoutPrivado({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b bg-white px-6 py-3 font-semibold">Portal Acadêmico</header>
      <main className="mx-auto max-w-4xl p-6">{children}</main>
    </div>
  );
}
`,
'components/aluno/AbasAluno.tsx':`"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const abas = [
  { href: "/aluno/boletim", rotulo: "Boletim" },
  { href: "/aluno/frequencia", rotulo: "Frequência" },
];

export function AbasAluno() {
  const caminho = usePathname();
  return (
    <nav className="flex gap-2 border-b">
      {abas.map((a) => {
        const ativa = caminho === a.href;
        return (
          <Link
            key={a.href}
            href={a.href}
            aria-current={ativa ? "page" : undefined}
            className={"-mb-px border-b-2 px-3 py-2 " + (ativa ? "border-blue-600 font-semibold text-blue-700" : "border-transparent text-slate-500")}
          >
            {a.rotulo}
          </Link>
        );
      })}
    </nav>
  );
}
`,
'app/(private)/aluno/layout.tsx':`import { AbasAluno } from "@/components/aluno/AbasAluno";

export default function LayoutAluno({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Área do aluno</h2>
      <AbasAluno />
      {children}
    </div>
  );
}
`,
'app/(private)/aluno/boletim/page.tsx':`import Link from "next/link";
import { boletim } from "@/lib/boletim";

export default function Boletim() {
  return (
    <ul className="grid gap-3 sm:grid-cols-3">
      {boletim.map((d) => (
        <li key={d.id}>
          <Link href={\`/aluno/disciplinas/\${d.id}\`} className="block rounded-xl bg-white p-4 shadow-sm hover:ring-2 hover:ring-blue-500">
            <p className="font-semibold">{d.nome}</p>
            <p className="text-sm text-slate-500">{d.professor}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
`,
'app/(private)/aluno/disciplinas/[id]/page.tsx':`import { notFound } from "next/navigation";
import { boletim } from "@/lib/boletim";

export default async function Disciplina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const disciplina = boletim.find((d) => d.id === Number(id));
  if (!disciplina) notFound();

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">{disciplina.nome}</h1>
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {disciplina.avaliacoes.map((a) => (
          <li key={a.titulo} className="flex justify-between px-4 py-2">
            <span>{a.titulo}</span>
            <span className="font-semibold">{a.nota.toLocaleString("pt-BR", { minimumFractionDigits: 1 })}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
`,
'app/(private)/aluno/frequencia/page.tsx':`import { boletim } from "@/lib/boletim";

export default function Frequencia() {
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">Frequência</h1>
      <ul className="space-y-2">
        {boletim.map((d) => (
          <li key={d.id} className="flex justify-between rounded-lg bg-white px-4 py-2 shadow-sm">
            <span>{d.nome}</span>
            <span className={d.frequencia < 75 ? "text-red-600" : "text-green-700"}>{d.frequencia}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
`,
'app/not-found.tsx':NAO_ENCONTRADA,
'lib/boletim.ts':`export interface AvaliacaoBoletim {
  titulo: string;
  nota: number;
}

export interface DisciplinaBoletim {
  id: number;
  nome: string;
  professor: string;
  avaliacoes: AvaliacaoBoletim[];
  frequencia: number; // em %
}

export const boletim: DisciplinaBoletim[] = [
  { id: 1, nome: "Algoritmos", professor: "Prof. Jonas Lima", frequencia: 92,
    avaliacoes: [{ titulo: "P1", nota: 7 }, { titulo: "P2", nota: 8.5 }] },
  { id: 2, nome: "Banco de Dados", professor: "Prof.ª Carla Melo", frequencia: 78,
    avaliacoes: [{ titulo: "P1", nota: 6 }, { titulo: "Projeto", nota: 9 }] },
  { id: 3, nome: "Desenvolvimento Web", professor: "Prof. Rui Alves", frequencia: 100,
    avaliacoes: [{ titulo: "P1", nota: 9.5 }, { titulo: "P2", nota: 8 }] },
];
`},
req:[
{t:'Layout da área do aluno aninhado no layout privado', check: async t => { await t.ir('/aluno/boletim'); const hdr = t.$('header'); const tit = t.$$('h1,h2').some(h => /área do aluno/i.test(h.textContent)); return t.ok(hdr && tit && t.$('a[href="/aluno/boletim"]') && t.$('a[href="/aluno/frequencia"]'), 'Em /aluno/boletim devem aparecer o cabeçalho do Portal, o título "Área do aluno" e as duas abas.'); }},
{t:'Boletim com link para cada disciplina', check: async t => { await t.ir('/aluno/boletim'); return t.ok(t.$$('a[href^="/aluno/disciplinas/"]').length === 3, 'Faça um link para /aluno/disciplinas/{id} em cada uma das 3 disciplinas.'); }},
{t:'Página dinâmica da disciplina com as avaliações', check: async t => { await t.ir('/aluno/disciplinas/2'); const h = t.$('h1'); return t.ok(h && /banco de dados/i.test(h.textContent) && /Projeto/.test(t.texto()) && /9,0|9\b/.test(t.texto()), 'Em /aluno/disciplinas/2 devem aparecer Banco de Dados, P1 e Projeto com as notas.'); }},
{t:'Disciplina inexistente mostra a 404', check: async t => { const a = t.acharArquivo(/disciplinas\/\[id\]\/page\.tsx$/); if (!a || !/notFound\(\)/.test(t.fonte(a))) return t.ok(false, 'Use notFound() para ids que não existem.'); await t.ir('/aluno/disciplinas/42'); return t.ok(/404|não encontrad/i.test(t.texto()), 'Em /aluno/disciplinas/42 deve aparecer a página de não encontrado.'); }},
{t:'Página de frequência e aba ativa', check: async t => { await t.ir('/aluno/frequencia'); const h = t.$('h1'); if (!h || !/frequ/i.test(h.textContent)) return t.ok(false, 'Falta o h1 "Frequência" em /aluno/frequencia.'); const f = t.$('a[href="/aluno/frequencia"]'), b = t.$('a[href="/aluno/boletim"]'); return t.ok(f && f.getAttribute('aria-current') === 'page' && (!b || b.getAttribute('aria-current') !== 'page') && /92%/.test(t.texto()), 'Na frequência, a aba Frequência fica com aria-current="page" e os percentuais aparecem.'); }},
{t:'Nenhum erro de TypeScript', check: async t => t.ok(t.erros().length === 0 && !t.temErroDeExecucao(), 'Ainda há erros na aba Problemas.')}
]},
projeto:{versao:'V2.0',
intro:`<p>O Portal ganha a estrutura de rotas definitiva: área pública, área privada com menu, turmas e a página de cada turma, além do esqueleto das áreas do professor e do aluno. Ao final você fecha a <b>V2.0</b>.</p>`,
passos:[
{t:'Separe as áreas pública e privada', d:'<p>Crie os Route Groups e mova as páginas que já existem. O <code>git mv</code> mantém o histórico dos arquivos.</p>', cmd:`mkdir -p "src/app/(public)" "src/app/(private)"
git mv src/app/login "src/app/(public)/login"
git mv src/app/painel "src/app/(private)/painel"`},
{t:'Dados de exemplo', d:'<p>Por enquanto os dados ficam num arquivo. Na unidade 3 eles passam a vir de uma API e na unidade 5, do banco.</p>', arq:[{n:'src/lib/dados.ts', c:DADOS}]},
{t:'Menu e layout da área privada', arq:[{n:'src/components/layout/MenuLateral.tsx', c:MENU.replace(`  { href: "/turmas", rotulo: "Turmas" },`, `  { href: "/turmas", rotulo: "Turmas" },
  { href: "/professor", rotulo: "Área do professor" },
  { href: "/aluno", rotulo: "Área do aluno" },`)},{n:'src/app/(private)/layout.tsx', c:LAYOUT_PRIVADO}]},
{t:'Turmas e página de cada turma', arq:[{n:'src/app/(private)/turmas/page.tsx', c:TURMAS},{n:'src/app/(private)/turmas/[id]/page.tsx', c:TURMA_ID}]},
{t:'Telas especiais', arq:[{n:'src/app/not-found.tsx', c:NAO_ENCONTRADA},{n:'src/app/(private)/loading.tsx', c:`export default function Carregando() {
  return <p className="animate-pulse text-slate-500">Carregando…</p>;
}
`},{n:'src/app/page.tsx', c:HOME}]},
{t:'Esqueleto das áreas por perfil', d:'<p>Crie páginas simples em <code>(private)/professor/page.tsx</code> e <code>(private)/aluno/page.tsx</code>, com um título cada. Na aula 20, o <code>proxy.ts</code> vai mandar cada perfil para a sua área depois do login.</p>', arq:[{n:'src/app/(private)/professor/page.tsx', c:`export const metadata = { title: "Área do professor" };

export default function AreaProfessor() {
  return <h1 className="text-2xl font-bold">Minhas turmas</h1>;
}
`},{n:'src/app/(private)/aluno/page.tsx', c:`export const metadata = { title: "Área do aluno" };

export default function AreaAluno() {
  return <h1 className="text-2xl font-bold">Meu boletim</h1>;
}
`}]},
{t:'Marque a V2.0', cmd:`git add .
git commit -m "Aula 05: rotas, layouts e áreas por perfil"
git tag v2.0
git push --follow-tags`}
],
checklist:['Login em <code>(public)</code> e painel em <code>(private)</code>, com as mesmas URLs de antes','Menu lateral com o item ativo destacado','<code>/turmas</code> lista as turmas e <code>/turmas/[id]</code> mostra cada uma','<code>/turmas/99</code> mostra a página 404 personalizada','Títulos das abas com o template "· Portal Acadêmico"','Tag <code>v2.0</code> enviada ao GitHub'],
commit:`git add .
git commit -m "Aula 05: navegação e layouts"
git push`}
});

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

/* Aula 08 — Formulários e validação */
const SCHEMA_ALUNO = `import { z } from "zod";

export const alunoSchema = z.object({
  nome: z.string().trim().min(3, "Informe o nome completo (mínimo 3 letras)."),
  email: z.email("E-mail inválido."),
  matricula: z.string().regex(/^\\d{7}$/, "A matrícula tem 7 dígitos."),
});

// O tipo sai do schema: uma única fonte de verdade.
export type AlunoForm = z.infer<typeof alunoSchema>;
`;
const CADASTRO_INI = `"use client";

import { useState } from "react";

interface Aluno {
  id: string;
  nome: string;
  email: string;
  matricula: string;
}

const iniciais: Aluno[] = [
  { id: "1", nome: "Ana Beatriz", email: "ana@profjon.com.br", matricula: "2026001" },
  { id: "2", nome: "Bruno Costa", email: "bruno@profjon.com.br", matricula: "2026002" },
  { id: "3", nome: "Carla Dias", email: "carla@profjon.com.br", matricula: "2026003" },
];

export function CadastroAlunos() {
  const [alunos, setAlunos] = useState<Aluno[]>(iniciais);

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
        <h2 className="font-semibold">Novo aluno</h2>
        <div className="space-y-1">
          <label htmlFor="nome" className="text-sm font-medium">Nome</label>
          <input id="nome" className="w-full rounded-lg border px-3 py-2" />
        </div>
        <div className="space-y-1">
          <label htmlFor="email" className="text-sm font-medium">E-mail</label>
          <input id="email" className="w-full rounded-lg border px-3 py-2" />
        </div>
        <div className="space-y-1">
          <label htmlFor="matricula" className="text-sm font-medium">Matrícula</label>
          <input id="matricula" className="w-full rounded-lg border px-3 py-2" />
        </div>
        <button type="submit" className="w-full rounded-lg bg-blue-600 py-2 font-semibold text-white">Cadastrar</button>
      </form>

      <ul className="divide-y self-start rounded-xl bg-white shadow-sm">
        {alunos.map((a) => (
          <li key={a.id} className="px-4 py-2">
            <p className="font-medium">{a.nome}</p>
            <p className="text-sm text-slate-500">{a.matricula} · {a.email}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
`;
const CADASTRO_SOL = `"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { alunoSchema, type AlunoForm } from "@/schemas/aluno";

interface Aluno extends AlunoForm {
  id: string;
}

const iniciais: Aluno[] = [
  { id: "1", nome: "Ana Beatriz", email: "ana@profjon.com.br", matricula: "2026001" },
  { id: "2", nome: "Bruno Costa", email: "bruno@profjon.com.br", matricula: "2026002" },
  { id: "3", nome: "Carla Dias", email: "carla@profjon.com.br", matricula: "2026003" },
];

const vazio: AlunoForm = { nome: "", email: "", matricula: "" };

export function CadastroAlunos() {
  const [alunos, setAlunos] = useState<Aluno[]>(iniciais);
  const [editando, setEditando] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AlunoForm>({ resolver: zodResolver(alunoSchema), defaultValues: vazio });

  function salvar(dados: AlunoForm) {
    // Regra que depende da lista: fica fora do schema.
    const repetida = alunos.some((a) => a.matricula === dados.matricula && a.id !== editando);
    if (repetida) {
      setError("matricula", { message: "Matrícula já cadastrada." });
      return;
    }
    if (editando) {
      setAlunos((lista) => lista.map((a) => (a.id === editando ? { ...a, ...dados } : a)));
      setMensagem("Aluno atualizado.");
    } else {
      setAlunos((lista) => [...lista, { id: crypto.randomUUID(), ...dados }]);
      setMensagem("Aluno cadastrado.");
    }
    setEditando(null);
    reset(vazio);
  }

  function editar(aluno: Aluno) {
    setEditando(aluno.id);
    setMensagem("");
    reset({ nome: aluno.nome, email: aluno.email, matricula: aluno.matricula });
  }

  function excluir(id: string) {
    setAlunos((lista) => lista.filter((a) => a.id !== id));
    if (editando === id) {
      setEditando(null);
      reset(vazio);
    }
  }

  const campo = (erro?: boolean) =>
    "w-full rounded-lg border px-3 py-2 outline-none focus-visible:ring-2 " +
    (erro ? "border-red-500 focus-visible:ring-red-400" : "border-slate-300 focus-visible:ring-blue-500");

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form onSubmit={handleSubmit(salvar)} noValidate className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
        <h2 className="font-semibold">{editando ? "Editar aluno" : "Novo aluno"}</h2>

        <div className="space-y-1">
          <label htmlFor="nome" className="text-sm font-medium">Nome</label>
          <input id="nome" {...register("nome")} aria-invalid={!!errors.nome} aria-describedby="nome-erro" className={campo(!!errors.nome)} />
          {errors.nome && <p id="nome-erro" role="alert" className="text-sm text-red-600">{errors.nome.message}</p>}
        </div>

        <div className="space-y-1">
          <label htmlFor="email" className="text-sm font-medium">E-mail</label>
          <input id="email" type="email" {...register("email")} aria-invalid={!!errors.email} aria-describedby="email-erro" className={campo(!!errors.email)} />
          {errors.email && <p id="email-erro" role="alert" className="text-sm text-red-600">{errors.email.message}</p>}
        </div>

        <div className="space-y-1">
          <label htmlFor="matricula" className="text-sm font-medium">Matrícula</label>
          <input id="matricula" inputMode="numeric" {...register("matricula")} aria-invalid={!!errors.matricula} aria-describedby="matricula-erro" className={campo(!!errors.matricula)} />
          {errors.matricula && <p id="matricula-erro" role="alert" className="text-sm text-red-600">{errors.matricula.message}</p>}
        </div>

        <div className="flex gap-2">
          <button type="submit" disabled={isSubmitting} className="flex-1 rounded-lg bg-blue-600 py-2 font-semibold text-white disabled:opacity-50">
            {editando ? "Salvar alterações" : "Cadastrar"}
          </button>
          {editando && (
            <button type="button" onClick={() => { setEditando(null); reset(vazio); }} className="rounded-lg border px-3">
              Cancelar
            </button>
          )}
        </div>
        {mensagem && <p role="status" className="text-sm text-green-700">{mensagem}</p>}
      </form>

      <ul className="divide-y self-start rounded-xl bg-white shadow-sm">
        {alunos.map((a) => (
          <li key={a.id} className="flex items-center justify-between gap-2 px-4 py-2">
            <div>
              <p className="font-medium">{a.nome}</p>
              <p className="text-sm text-slate-500">{a.matricula} · {a.email}</p>
            </div>
            <div className="flex gap-1 text-sm">
              <button onClick={() => editar(a)} className="rounded px-2 py-1 text-blue-700 hover:bg-blue-50">Editar</button>
              <button onClick={() => excluir(a.id)} className="rounded px-2 py-1 text-red-700 hover:bg-red-50">Excluir</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
`;
const PAGINA_CADASTRO = `import { CadastroAlunos } from "@/components/CadastroAlunos";

export default function Alunos() {
  return (
    <main className="mx-auto max-w-4xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Alunos</h1>
      <CadastroAlunos />
    </main>
  );
}
`;
const NOTAS_INI = `const alunos = [
  { id: "1", nome: "Ana Beatriz" },
  { id: "2", nome: "Bruno Costa" },
  { id: "3", nome: "Carla Dias" },
  { id: "4", nome: "Diego Ramos" },
];

const avaliacoes = ["P1", "P2", "Trabalho"] as const;

export default function LancarNotas() {
  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Lançar notas · Algoritmos</h1>
    </main>
  );
}
`;

MODS.push({
id:'formularios', n:8, u:2, curto:'Formulários e Zod',
titulo:'Formulários e validação',
sub:'Formulários controlados, React Hook Form, Zod e mensagens de erro',
slides:[
{t:'Como receber e validar informações?', h:`
<div class="problema"><b>O problema</b>A secretaria cadastrou um aluno com o e-mail "ana@" e a matrícula "12". Um professor lançou nota 11 na P1. O sistema aceitou tudo e o boletim saiu errado. Cada formulário precisa recusar dado inválido e explicar, em português claro, o que corrigir.</div>
<p class="lead">Um bom formulário tem três partes: <b>campos</b> que coletam, <b>regras</b> que validam e <b>mensagens</b> que orientam. O <b>React Hook Form</b> cuida dos campos e do envio; o <b>Zod</b> descreve as regras num schema, e desse mesmo schema sai o tipo TypeScript.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>escrever um formulário controlado com <code>useState</code> e entender seus limites;</li>
<li>usar <code>useForm</code>, <code>register</code>, <code>handleSubmit</code> e <code>formState</code>;</li>
<li>criar schemas Zod e derivar tipos com <code>z.infer</code>;</li>
<li>montar um CRUD local: cadastrar, listar, editar e excluir alunos.</li></ul></div>`},
{t:'O formulário na mão', rota:'/', h:`
<p>Dá para fazer só com <code>useState</code>: um estado por campo, <code>onSubmit</code> com <code>preventDefault</code> e um <code>if</code> por regra. Funciona, mas cada campo novo pede mais estado, mais <code>onChange</code> e mais <code>if</code>.</p>`,
arq:[{n:'app/page.tsx', c:`"use client";

import { useState } from "react";

export default function NovoAluno() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [erros, setErros] = useState<{ nome?: string; email?: string }>({});

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); // sem isso, o navegador recarrega a página
    const novos: typeof erros = {};
    if (nome.trim().length < 3) novos.nome = "Informe o nome completo.";
    if (!email.includes("@")) novos.email = "E-mail inválido.";
    setErros(novos);
    if (Object.keys(novos).length === 0) console.log("Enviando", { nome, email });
  }

  return (
    <form onSubmit={enviar} className="max-w-sm space-y-2 p-8">
      <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome" className="w-full rounded border px-3 py-2" />
      {erros.nome && <p className="text-sm text-red-600">{erros.nome}</p>}
      <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-mail" className="w-full rounded border px-3 py-2" />
      {erros.email && <p className="text-sm text-red-600">{erros.email}</p>}
      <button className="rounded bg-blue-600 px-4 py-2 text-white">Enviar</button>
    </form>
  );
}
`}]},
{t:'React Hook Form', h:`
<p class="lead">O <b>React Hook Form</b> registra os campos direto no DOM (não controlados), então digitar não redesenha o formulário inteiro. Você descreve o que quer e ele entrega valores, erros e estado do envio.</p>
<pre class="t">const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm&lt;AlunoForm&gt;();

&lt;form onSubmit={handleSubmit(salvar)}&gt;        // só chama salvar se tudo for válido
  &lt;input {...register("nome")} /&gt;              // liga o campo: name, onChange, onBlur, ref
  {errors.nome &amp;&amp; &lt;p&gt;{errors.nome.message}&lt;/p&gt;}
  &lt;input type="number" {...register("nota", { valueAsNumber: true })} /&gt;
  &lt;button disabled={isSubmitting}&gt;Salvar&lt;/button&gt;
&lt;/form&gt;</pre>
<div class="cards">
<div class="card"><b>handleSubmit</b>Já faz o <code>preventDefault</code>, valida e só então chama a sua função com os dados.</div>
<div class="card"><b>reset</b>Limpa o formulário ou preenche com valores, como ao clicar em Editar.</div>
<div class="card"><b>setError</b>Põe um erro num campo a partir de uma regra sua, como "matrícula já cadastrada".</div>
</div>`},
{t:'Zod: as regras num schema', h:`
<pre class="t">import { z } from "zod";

export const alunoSchema = z.object({
  nome: z.string().trim().min(3, "Informe o nome completo (mínimo 3 letras)."),
  email: z.email("E-mail inválido."),
  matricula: z.string().regex(/^\\d{7}$/, "A matrícula tem 7 dígitos."),
  telefone: z.string().optional(),
});

export type AlunoForm = z.infer&lt;typeof alunoSchema&gt;;   // o tipo sai do schema

const r = alunoSchema.safeParse({ nome: "Ana", email: "ana@", matricula: "12" });
r.success;                    // false
r.error?.issues[0].message;   // "E-mail inválido."</pre>
<table class="cmp"><tr><th>Regra</th><th>Zod</th></tr>
<tr><td>Texto com tamanho</td><td><code>z.string().min(3).max(100)</code></td></tr>
<tr><td>E-mail, URL</td><td><code>z.email()</code>, <code>z.url()</code></td></tr>
<tr><td>Número numa faixa</td><td><code>z.number().min(0).max(10)</code></td></tr>
<tr><td>Uma entre opções</td><td><code>z.enum(["P1", "P2", "Trabalho"])</code></td></tr>
<tr><td>Regra entre campos</td><td><code>.refine((d) =&gt; d.senha === d.confirmacao, { path: ["confirmacao"] })</code></td></tr></table>`},
{t:'Juntando os dois', rota:'/', h:`
<p><code>zodResolver(schema)</code> conecta o Zod ao React Hook Form: as mensagens do schema viram <code>errors.campo.message</code>, e o tipo do formulário é o mesmo do schema.</p>`,
arq:[{n:'components/FormAluno.tsx', c:`"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { alunoSchema, type AlunoForm } from "@/schemas/aluno";

export function FormAluno() {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<AlunoForm>({
    resolver: zodResolver(alunoSchema),
    defaultValues: { nome: "", email: "", matricula: "" },
  });

  async function salvar(dados: AlunoForm) {
    await new Promise((r) => setTimeout(r, 600)); // simula a ida ao servidor
    console.log("Aluno válido:", dados);
    reset();
  }

  return (
    <form onSubmit={handleSubmit(salvar)} noValidate className="max-w-sm space-y-3">
      {(["nome", "email", "matricula"] as const).map((campo) => (
        <div key={campo} className="space-y-1">
          <label htmlFor={campo} className="text-sm font-medium capitalize">{campo}</label>
          <input id={campo} {...register(campo)} aria-invalid={!!errors[campo]} className="w-full rounded-lg border px-3 py-2 aria-[invalid=true]:border-red-500" />
          {errors[campo] && <p role="alert" className="text-sm text-red-600">{errors[campo]?.message}</p>}
        </div>
      ))}
      <button disabled={isSubmitting} className="w-full rounded-lg bg-blue-600 py-2 font-semibold text-white disabled:opacity-50">
        {isSubmitting ? "Salvando…" : "Cadastrar"}
      </button>
    </form>
  );
}
`},{n:'schemas/aluno.ts', c:SCHEMA_ALUNO},{n:'app/page.tsx', c:`import { FormAluno } from "@/components/FormAluno";

export default function Novo() {
  return (
    <main className="p-8">
      <FormAluno />
    </main>
  );
}
`}]},
{t:'Erros que ajudam', h:`
<div class="cards">
<div class="card"><b>Diga como corrigir</b>"A matrícula tem 7 dígitos" ajuda; "Campo inválido" não.</div>
<div class="card"><b>Perto do campo</b>A mensagem logo abaixo, em vermelho e com texto: não dependa só da cor.</div>
<div class="card"><b>Para leitores de tela</b><code>aria-invalid</code> no campo, <code>aria-describedby</code> apontando para a mensagem, <code>role="alert"</code> nela.</div>
<div class="card"><b>Foco no primeiro erro</b>O React Hook Form já faz isso ao enviar com erro.</div>
<div class="card"><b>Sem clique duplo</b>Desative o botão com <code>isSubmitting</code> enquanto envia.</div>
<div class="card"><b>noValidate</b>Desliga os balões nativos do navegador para as mensagens do Zod aparecerem no lugar.</div>
</div>`},
{t:'CRUD local', h:`
<p class="lead">Com o formulário validado, o resto é estado imutável (aula 06): a lista de alunos vive num <code>useState</code> e cada operação cria uma lista nova.</p>
<table class="cmp"><tr><th>Operação</th><th>Código</th></tr>
<tr><td><b>C</b>riar</td><td><code>setAlunos((l) =&gt; [...l, { id: crypto.randomUUID(), ...dados }])</code></td></tr>
<tr><td><b>R</b>ead (listar)</td><td><code>alunos.map(...)</code> no JSX</td></tr>
<tr><td><b>U</b>pdate</td><td><code>setAlunos((l) =&gt; l.map((a) =&gt; a.id === id ? { ...a, ...dados } : a))</code></td></tr>
<tr><td><b>D</b>elete</td><td><code>setAlunos((l) =&gt; l.filter((a) =&gt; a.id !== id))</code></td></tr></table>
<div class="free"><b>Editar é reaproveitar o formulário:</b> guarde o id em edição e chame <code>reset(aluno)</code> para preencher os campos. No envio, se há id em edição, atualize; se não, crie.</div>`},
{t:'Validar no cliente não basta', h:`
<div class="fluxo"><div><b>Navegador</b>Zod valida para dar retorno rápido ao usuário</div><span>→</span><div><b>Rede</b>Qualquer um pode mandar dados direto, sem passar pelo formulário</div><span>→</span><div><b>Servidor</b>O <b>mesmo</b> schema valida de novo antes de gravar</div></div>
<p>A validação no navegador é conforto; a do servidor é segurança. Por isso o schema fica em <code>schemas/</code>, fora dos componentes: na aula 15, a Server Action que grava o aluno importa o mesmo <code>alunoSchema</code>.</p>
<div class="alerta"><b>Tipos não validam nada em tempo de execução.</b> <code>AlunoForm</code> some depois do build. Quem confere os dados que chegam de verdade é o <code>alunoSchema.parse(...)</code>.</div>`}
],
resumo:['Formulário na mão funciona, mas cresce rápido: um estado e um <code>if</code> por campo.','<code>useForm</code> registra campos com <code>register</code>, valida em <code>handleSubmit</code> e expõe <code>errors</code> e <code>isSubmitting</code>.','O schema Zod guarda as regras e as mensagens; <code>z.infer</code> gera o tipo.','Erros acessíveis: perto do campo, com <code>aria-invalid</code>, <code>aria-describedby</code> e <code>role="alert"</code>.','CRUD local com estado imutável; o mesmo schema vai validar no servidor na aula 15.'],
oficinaIntro:`<p>A tela de alunos já tem o formulário e a lista, mas o formulário não faz nada. Ligue React Hook Form e Zod e complete o CRUD. As verificações preenchem os campos <code>#nome</code>, <code>#email</code> e <code>#matricula</code> e enviam o formulário, então mantenha esses ids.</p>`,
oficina:{rota:'/', abrir:'components/CadastroAlunos.tsx', arquivos:{
'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'app/page.tsx':PAGINA_CADASTRO,
'schemas/aluno.ts':`// Crie aqui o alunoSchema com Zod e exporte o tipo AlunoForm.
import { z } from "zod";
`,
'components/CadastroAlunos.tsx':CADASTRO_INI},
sol:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'app/page.tsx':PAGINA_CADASTRO, 'schemas/aluno.ts':SCHEMA_ALUNO, 'components/CadastroAlunos.tsx':CADASTRO_SOL}},
pratica:[
{t:'Escreva o schema do aluno', d:'Em <code>schemas/aluno.ts</code>, exporte <code>alunoSchema = z.object({...})</code> com <b>nome</b> (mínimo 3 letras), <b>email</b> (<code>z.email(...)</code>) e <b>matricula</b> (<code>regex(/^\\d{7}$/, "A matrícula tem 7 dígitos.")</code>). Exporte também <code>type AlunoForm = z.infer&lt;typeof alunoSchema&gt;</code>.', obs:'Passe o mouse sobre <code>AlunoForm</code> no VS Code: o tipo foi gerado a partir das regras.',
check: async t => { const f = t.fonte('schemas/aluno.ts'); if (!/export\s+const\s+alunoSchema\s*=\s*z\.object/.test(f)) return t.ok(false, 'Exporte const alunoSchema = z.object({...}).'); if (!/z\.infer\s*<\s*typeof\s+alunoSchema\s*>/.test(f)) return t.ok(false, 'Exporte o tipo com z.infer<typeof alunoSchema>.'); return t.ok(/nome/.test(f) && /email/.test(f) && /matricula/.test(f) && /7 dígitos/.test(f), 'O schema precisa de nome, email e matricula (com a mensagem "7 dígitos").'); }},
{t:'Ligue o formulário ao Zod', d:'No componente, use <code>useForm&lt;AlunoForm&gt;({ resolver: zodResolver(alunoSchema) })</code>, <code>{...register("nome")}</code> em cada campo e <code>onSubmit={handleSubmit(salvar)}</code> no form. Mostre <code>errors.campo.message</code> abaixo de cada campo e ponha <code>aria-invalid={!!errors.campo}</code> nos inputs.', obs:'Clique em Cadastrar com tudo vazio: os três campos ficam vermelhos e o cursor vai para o primeiro erro.',
check: async t => { const f = t.fonte('components/CadastroAlunos.tsx'); if (!/useForm/.test(f) || !/zodResolver\(\s*alunoSchema\s*\)/.test(f)) return t.ok(false, 'Use useForm com resolver: zodResolver(alunoSchema).'); for (const id of ['nome','email','matricula']) await t.digitar('#' + id, ''); await t.enviar('form'); const inv = t.$$('[aria-invalid="true"]').length; return t.ok(inv >= 3 && /7 dígitos/.test(t.texto()), 'Enviando vazio, os 3 campos ficam com aria-invalid="true" e as mensagens aparecem.'); }},
{t:'Cadastre o aluno na lista', d:'Em <code>salvar(dados)</code>, acrescente o aluno à lista com <code>setAlunos((l) =&gt; [...l, { id: crypto.randomUUID(), ...dados }])</code>.', obs:'A função só é chamada com dados válidos: o <code>handleSubmit</code> barra o resto.',
check: async t => { const antes = t.$$('li').length; await t.digitar('#nome', 'Fábio Nunes'); await t.digitar('#email', 'fabio@profjon.com.br'); await t.digitar('#matricula', '2026006'); await t.enviar('form'); const ok = t.$$('li').length === antes + 1 && /Fábio Nunes/.test(t.texto()); return t.ok(ok, 'Com dados válidos, o aluno deve entrar na lista.'); }},
{t:'Limpe e confirme', d:'Depois de cadastrar, limpe os campos com <code>reset()</code> e mostre <b>Aluno cadastrado.</b> num parágrafo com <code>role="status"</code>.', obs:'Sem o reset, o próximo cadastro começaria com os dados do anterior.',
check: async t => { await t.digitar('#nome', 'Gabriela Lins'); await t.digitar('#email', 'gabi@profjon.com.br'); await t.digitar('#matricula', '2026007'); await t.enviar('form'); return t.ok(t.$('#nome').value === '' && /aluno cadastrado/i.test(t.texto()), 'Após cadastrar, #nome fica vazio e aparece "Aluno cadastrado.".'); }},
{t:'Exclua um aluno', d:'Cada aluno da lista ganha um botão <b>Excluir</b> que o remove com <code>filter</code>.', obs:'O id gerado no cadastro é o que diferencia dois alunos com o mesmo nome.',
check: async t => { const ex = () => t.$$('li button').filter(b => /excluir/i.test(b.textContent)); if (!ex().length) return t.ok(false, 'Cada aluno precisa de um botão "Excluir".'); const antes = t.$$('li').length; const alvo = t.$$('li')[antes - 1]; await t.clicar([...alvo.querySelectorAll('button')].find(b => /excluir/i.test(b.textContent))); const ok = t.$$('li').length === antes - 1; for (const li of t.$$('li').filter(l => /Fábio|Gabriela/.test(l.textContent))) { const b = [...li.querySelectorAll('button')].find(x => /excluir/i.test(x.textContent)); if (b) await t.clicar(b); } return t.ok(ok, 'Excluir deve tirar o aluno da lista.'); }},
{t:'Recuse matrícula repetida', d:'Antes de salvar, confira se a matrícula já existe na lista. Se existir, use <code>setError("matricula", { message: "Matrícula já cadastrada." })</code> e não cadastre.', obs:'Essa regra depende da lista, por isso não cabe no schema. No servidor, quem garante é uma constraint <code>unique</code> no banco (aula 17).',
check: async t => { const antes = t.$$('li').length; await t.digitar('#nome', 'Outra Pessoa'); await t.digitar('#email', 'outra@profjon.com.br'); await t.digitar('#matricula', '2026001'); await t.enviar('form'); const ok = /já cadastrada/i.test(t.texto()) && t.$$('li').length === antes; await t.digitar('#nome', ''); await t.digitar('#email', ''); await t.digitar('#matricula', ''); return t.ok(ok, 'Com a matrícula 2026001, mostre "Matrícula já cadastrada." e não acrescente ninguém.'); }},
{t:'Edite um aluno', d:'Um botão <b>Editar</b> em cada aluno guarda o id em edição e preenche o formulário com <code>reset(aluno)</code>. No envio, se há id em edição, atualize com <code>map</code> em vez de criar.', obs:'A checagem de matrícula repetida deve ignorar o próprio aluno em edição.',
check: async t => { const li0 = () => t.$$('li')[0]; const ed = () => [...li0().querySelectorAll('button')].find(b => /editar/i.test(b.textContent)); if (!ed()) return t.ok(false, 'Cada aluno precisa de um botão "Editar".'); const nomeOrig = li0().querySelector('p') ? li0().querySelector('p').textContent : 'Ana Beatriz'; const antes = t.$$('li').length; await t.clicar(ed()); if (t.$('#nome').value !== nomeOrig) return t.ok(false, 'Ao clicar em Editar, o formulário deve ser preenchido com o aluno.'); await t.digitar('#nome', 'Ana B. Souza'); await t.enviar('form'); const ok = /Ana B\. Souza/.test(li0().textContent) && t.$$('li').length === antes; await t.clicar(ed()); await t.digitar('#nome', nomeOrig); await t.enviar('form'); return t.ok(ok, 'Salvar a edição atualiza o mesmo aluno, sem criar outro.'); }}
],
quiz:[
{q:'O que <code>handleSubmit(salvar)</code> faz antes de chamar <code>salvar</code>?', ops:['Nada','Impede o recarregamento, coleta os valores e valida; só chama salvar se tudo estiver válido','Envia os dados para o servidor','Limpa o formulário'], ok:1, exp:'Com dados inválidos, salvar nem é chamada e os erros vão para formState.errors.'},
{q:'De onde vem o tipo em <code>type AlunoForm = z.infer&lt;typeof alunoSchema&gt;</code>?', ops:['Da interface Aluno','Do próprio schema: as regras definem o tipo','Do banco de dados','Do React Hook Form'], ok:1, exp:'O schema é a única fonte de verdade: mudou uma regra, o tipo acompanha.'},
{q:'Qual schema aceita notas de 0 a 10?', ops:['<code>z.string().min(0).max(10)</code>','<code>z.number().min(0).max(10)</code>','<code>z.number().length(10)</code>','<code>z.enum([0, 10])</code>'], ok:1, exp:'min e max em z.number limitam o valor. Em z.string limitam o tamanho do texto.'},
{q:'Um <code>&lt;input type="number"&gt;</code> registrado com <code>register("nota")</code> entrega:', ops:['Um number','Uma string, a não ser que use { valueAsNumber: true }','Um boolean','undefined'], ok:1, exp:'Campos HTML sempre entregam texto. valueAsNumber converte; campo vazio vira NaN, que o z.number recusa.'},
{q:'Por que a regra "matrícula já cadastrada" ficou fora do schema?', ops:['Zod não valida textos','Ela depende da lista atual de alunos, que o schema não conhece','Porque é opcional','Por desempenho'], ok:1, exp:'O schema valida o formato do dado. Regras que dependem de outros registros ficam no salvar (e no banco, com unique).'},
{q:'Qual destes ajuda um leitor de tela a anunciar o erro de um campo?', ops:['Deixar a borda vermelha','<code>aria-invalid</code> no campo e <code>aria-describedby</code> apontando para a mensagem','Um ícone de alerta','placeholder com o erro'], ok:1, exp:'Cor e ícone não são lidos. Os atributos ARIA ligam o campo à mensagem.'},
{q:'Para editar um aluno no mesmo formulário de cadastro, você:', ops:['Cria outro formulário','Guarda o id em edição e chama reset(aluno) para preencher os campos','Usa useEffect para copiar os valores','Recarrega a página'], ok:1, exp:'reset aceita valores. No envio, se há id em edição, use map para atualizar em vez de acrescentar.'},
{q:'A validação com Zod no navegador garante que o banco só receba dados válidos?', ops:['Sim','Não: qualquer um pode enviar dados direto ao servidor, que precisa validar de novo','Só com TypeScript','Só em produção'], ok:1, exp:'O navegador está nas mãos do usuário. Na aula 15 o mesmo schema roda na Server Action.'}
],
prog:[
{t:'Schema de turma com regra entre campos', enun:'Crie <code>schemas/turma.ts</code> com <code>turmaSchema</code>: disciplina (mínimo 3 letras), semestre no formato <code>2026.1</code> ou <code>2026.2</code>, vagas inteiras de 1 a 60 e <code>vagasReservadas</code> (0 ou mais), que não pode passar do total de vagas. Teste com <code>safeParse</code> e mostre as mensagens.', dica:'Semestre: <code>regex(/^\\d{4}\\.[12]$/)</code>. Inteiros: <code>z.number().int()</code>. A regra entre campos vai num <code>.refine(...)</code> com <code>path: ["vagasReservadas"]</code>.',
coment:'O <code>path</code> do refine diz em qual campo a mensagem aparece. Com React Hook Form, ela vira <code>errors.vagasReservadas.message</code>.',
arq:[{n:'schemas/turma.ts', c:`import { z } from "zod";

export const turmaSchema = z
  .object({
    disciplina: z.string().trim().min(3, "Informe a disciplina."),
    semestre: z.string().regex(/^\\d{4}\\.[12]$/, "Use o formato 2026.1 ou 2026.2."),
    vagas: z.number().int("Vagas é um número inteiro.").min(1, "Mínimo de 1 vaga.").max(60, "Máximo de 60 vagas."),
    vagasReservadas: z.number().int().min(0),
  })
  .refine((t) => t.vagasReservadas <= t.vagas, {
    message: "As vagas reservadas não podem passar do total.",
    path: ["vagasReservadas"],
  });

export type TurmaForm = z.infer<typeof turmaSchema>;
`},{n:'app/page.tsx', c:`import { turmaSchema } from "@/schemas/turma";

const tentativa = turmaSchema.safeParse({ disciplina: "BD", semestre: "2026-1", vagas: 40, vagasReservadas: 45 });

export default function Teste() {
  return (
    <main className="p-8">
      <p className="font-semibold">Válido? {tentativa.success ? "sim" : "não"}</p>
      <ul className="list-disc pl-6 text-red-700">
        {tentativa.error?.issues.map((i) => (
          <li key={i.path.join(".")}>{i.path.join(".")}: {i.message}</li>
        ))}
      </ul>
    </main>
  );
}
`}]},
{t:'Confirmação de senha', enun:'Crie um formulário de troca de senha com React Hook Form e Zod: nova senha com pelo menos 8 caracteres e um número, e a confirmação, que precisa ser igual. Mostre os erros abaixo dos campos.', dica:'Senha: <code>z.string().min(8, ...).regex(/\\d/, ...)</code>. Igualdade: <code>.refine((d) =&gt; d.senha === d.confirmacao, { path: ["confirmacao"] })</code>.',
coment:'O refine roda depois que cada campo passou nas próprias regras. Por isso a mensagem de "não confere" só aparece quando a senha já é válida.',
arq:[{n:'app/page.tsx', c:`"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const senhaSchema = z
  .object({
    senha: z.string().min(8, "Mínimo de 8 caracteres.").regex(/\\d/, "Inclua pelo menos um número."),
    confirmacao: z.string(),
  })
  .refine((d) => d.senha === d.confirmacao, { message: "As senhas não conferem.", path: ["confirmacao"] });

type SenhaForm = z.infer<typeof senhaSchema>;

export default function TrocarSenha() {
  const { register, handleSubmit, formState: { errors, isSubmitSuccessful } } = useForm<SenhaForm>({
    resolver: zodResolver(senhaSchema),
  });

  return (
    <form onSubmit={handleSubmit(() => {})} noValidate className="max-w-sm space-y-3 p-8">
      <input type="password" placeholder="Nova senha" {...register("senha")} className="w-full rounded-lg border px-3 py-2" />
      {errors.senha && <p role="alert" className="text-sm text-red-600">{errors.senha.message}</p>}
      <input type="password" placeholder="Confirme a senha" {...register("confirmacao")} className="w-full rounded-lg border px-3 py-2" />
      {errors.confirmacao && <p role="alert" className="text-sm text-red-600">{errors.confirmacao.message}</p>}
      <button className="w-full rounded-lg bg-blue-600 py-2 font-semibold text-white">Trocar senha</button>
      {isSubmitSuccessful && <p role="status" className="text-sm text-green-700">Senha alterada.</p>}
    </form>
  );
}
`}]}
],
desafio:{titulo:'Lançamento de notas', rota:'/', abrir:'app/page.tsx',
enun:`<p>Monte o formulário em que o professor lança notas, com React Hook Form e um schema Zod em <code>schemas/nota.ts</code>:</p>
<p>Um <code>&lt;select id="aluno"&gt;</code> (primeira opção vazia, valor <code>""</code>; as outras com o id de cada aluno), um <code>&lt;select id="avaliacao"&gt;</code> com P1, P2 e Trabalho, e um <code>&lt;input id="nota" type="number"&gt;</code>. O botão de envio diz <b>Lançar</b>.</p>
<p>Mensagens: sem aluno, <b>Escolha um aluno.</b>; nota fora da faixa, <b>A nota vai de 0 a 10.</b></p>
<p>As notas lançadas aparecem numa tabela (aluno, avaliação e nota com vírgula, como 8,5). Lançar de novo a mesma avaliação para o mesmo aluno <b>atualiza</b> a linha em vez de criar outra.</p>`,
arquivos:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'app/page.tsx':NOTAS_INI, 'schemas/nota.ts':`import { z } from "zod";

// Crie aqui o notaSchema e o tipo NotaForm.
`},
sol:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'schemas/nota.ts':`import { z } from "zod";

export const notaSchema = z.object({
  aluno: z.string().min(1, "Escolha um aluno."),
  avaliacao: z.enum(["P1", "P2", "Trabalho"], { error: "Escolha a avaliação." }),
  nota: z
    .number({ error: "Informe a nota." })
    .min(0, "A nota vai de 0 a 10.")
    .max(10, "A nota vai de 0 a 10."),
});

export type NotaForm = z.infer<typeof notaSchema>;
`, 'app/page.tsx':`"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { notaSchema, type NotaForm } from "@/schemas/nota";

const alunos = [
  { id: "1", nome: "Ana Beatriz" },
  { id: "2", nome: "Bruno Costa" },
  { id: "3", nome: "Carla Dias" },
  { id: "4", nome: "Diego Ramos" },
];

const avaliacoes = ["P1", "P2", "Trabalho"] as const;
const fmt = (n: number) => n.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export default function LancarNotas() {
  const [lancadas, setLancadas] = useState<NotaForm[]>([]);
  const { register, handleSubmit, formState: { errors } } = useForm<NotaForm>({ resolver: zodResolver(notaSchema) });

  function lancar(dados: NotaForm) {
    setLancadas((lista) => {
      const existe = lista.some((n) => n.aluno === dados.aluno && n.avaliacao === dados.avaliacao);
      return existe
        ? lista.map((n) => (n.aluno === dados.aluno && n.avaliacao === dados.avaliacao ? dados : n))
        : [...lista, dados];
    });
  }

  const nomeDo = (id: string) => alunos.find((a) => a.id === id)?.nome ?? "?";

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Lançar notas · Algoritmos</h1>

      <form onSubmit={handleSubmit(lancar)} noValidate className="grid gap-3 rounded-xl bg-white p-5 shadow-sm sm:grid-cols-4">
        <div className="space-y-1 sm:col-span-2">
          <label htmlFor="aluno" className="text-sm font-medium">Aluno</label>
          <select id="aluno" {...register("aluno")} aria-invalid={!!errors.aluno} className="w-full rounded-lg border px-3 py-2">
            <option value="">Selecione</option>
            {alunos.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
          </select>
          {errors.aluno && <p role="alert" className="text-sm text-red-600">{errors.aluno.message}</p>}
        </div>
        <div className="space-y-1">
          <label htmlFor="avaliacao" className="text-sm font-medium">Avaliação</label>
          <select id="avaliacao" {...register("avaliacao")} aria-invalid={!!errors.avaliacao} className="w-full rounded-lg border px-3 py-2">
            {avaliacoes.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
          {errors.avaliacao && <p role="alert" className="text-sm text-red-600">{errors.avaliacao.message}</p>}
        </div>
        <div className="space-y-1">
          <label htmlFor="nota" className="text-sm font-medium">Nota</label>
          <input id="nota" type="number" step="0.1" {...register("nota", { valueAsNumber: true })} aria-invalid={!!errors.nota} className="w-full rounded-lg border px-3 py-2" />
          {errors.nota && <p role="alert" className="text-sm text-red-600">{errors.nota.message}</p>}
        </div>
        <button className="rounded-lg bg-blue-600 py-2 font-semibold text-white sm:col-span-4">Lançar</button>
      </form>

      <table className="w-full overflow-hidden rounded-xl bg-white text-left text-sm shadow-sm">
        <thead className="bg-slate-50">
          <tr><th className="px-4 py-2">Aluno</th><th className="px-4 py-2">Avaliação</th><th className="px-4 py-2">Nota</th></tr>
        </thead>
        <tbody>
          {lancadas.map((n) => (
            <tr key={n.aluno + n.avaliacao} className="border-t">
              <td className="px-4 py-2">{nomeDo(n.aluno)}</td>
              <td className="px-4 py-2">{n.avaliacao}</td>
              <td className="px-4 py-2 font-semibold">{fmt(n.nota)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
`},
req:[
{t:'Schema em schemas/nota.ts com o tipo inferido', check: async t => { const f = t.fonte('schemas/nota.ts'); return t.ok(/export\s+const\s+notaSchema\s*=\s*z\.object/.test(f) && /z\.infer\s*<\s*typeof\s+notaSchema\s*>/.test(f), 'Exporte notaSchema = z.object({...}) e o tipo com z.infer.'); }},
{t:'Formulário com React Hook Form e zodResolver', check: async t => { const f = t.fonte('app/page.tsx'); return t.ok(/useForm/.test(f) && /zodResolver\(\s*notaSchema\s*\)/.test(f) && !!t.$('select#aluno') && !!t.$('select#avaliacao') && !!t.$('input#nota'), 'Use useForm com zodResolver(notaSchema) e os campos #aluno, #avaliacao e #nota.'); }},
{t:'Erros: sem aluno e nota fora da faixa', check: async t => { await t.digitar('#aluno', ''); await t.digitar('#avaliacao', 'P1'); await t.digitar('#nota', '11'); await t.enviar('form'); const x = t.texto(); return t.ok(/Escolha um aluno/i.test(x) && /0 a 10/.test(x) && t.$$('tbody tr').length === 0, 'Sem aluno e com nota 11, mostre "Escolha um aluno." e "A nota vai de 0 a 10." sem lançar.'); }},
{t:'Nota válida entra na tabela com vírgula', check: async t => { const antes = t.$$('tbody tr').length; await t.digitar('#aluno', '3'); await t.digitar('#avaliacao', 'P2'); await t.digitar('#nota', '8.5'); await t.enviar('form'); const linhas = t.$$('tbody tr'); const l = linhas.find(r => /Carla Dias/.test(r.textContent) && /P2/.test(r.textContent)); return t.ok(linhas.length === antes + 1 && l && /8,5/.test(l.textContent), 'Lançando 8.5 na P2 da Carla, aparece uma linha com Carla Dias, P2 e 8,5.'); }},
{t:'Relançar atualiza em vez de duplicar', check: async t => { await t.digitar('#aluno', '4'); await t.digitar('#avaliacao', 'P1'); await t.digitar('#nota', '7'); await t.enviar('form'); const n = t.$$('tbody tr').length; await t.digitar('#aluno', '4'); await t.digitar('#avaliacao', 'P1'); await t.digitar('#nota', '9'); await t.enviar('form'); const l = t.$$('tbody tr').filter(r => /Diego Ramos/.test(r.textContent) && /P1/.test(r.textContent)); return t.ok(t.$$('tbody tr').length === n && l.length === 1 && /9,0/.test(l[0].textContent), 'Lançar de novo a P1 do Diego troca 7,0 por 9,0 na mesma linha.'); }},
{t:'Nenhum erro de TypeScript', check: async t => t.ok(t.erros().length === 0 && !t.temErroDeExecucao(), 'Ainda há erros na aba Problemas.')}
]},
projeto:{versao:'V3.0',
intro:`<p>O Portal ganha o cadastro de alunos com validação, ainda guardado no navegador. Na unidade 5 a mesma tela passa a gravar no banco, e o schema vai junto para o servidor. Esta aula fecha a <b>V3.0</b> e a <b>AV2</b>.</p>`,
passos:[
{t:'Instale as bibliotecas', cmd:`npm install react-hook-form zod @hookform/resolvers`},
{t:'Schema do aluno', d:'<p>Fica em <code>src/schemas/</code> para ser importado pelo formulário agora e pela Server Action na aula 15.</p>', arq:[{n:'src/schemas/aluno.ts', c:SCHEMA_ALUNO}]},
{t:'Componente de cadastro', arq:[{n:'src/components/forms/CadastroAlunos.tsx', c:CADASTRO_SOL}]},
{t:'Rota /alunos na área privada', d:'<p>Crie a página e acrescente <b>Alunos</b> ao menu lateral.</p>', arq:[{n:'src/app/(private)/alunos/page.tsx', c:`import { CadastroAlunos } from "@/components/forms/CadastroAlunos";

export const metadata = { title: "Alunos" };

export default function Alunos() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Alunos</h1>
      <CadastroAlunos />
    </div>
  );
}
`}]},
{t:'Rubrica da AV2 (15%)', d:`<p>Avalia as aulas 05 a 08. Nota de 0 a 10, convertida no peso da AV2. Em cada critério: <b>completo</b> vale a pontuação inteira, <b>parcial</b> metade, <b>ausente</b> zero. A correção usa o repositório na tag <code>av2</code> e o projeto rodando.</p>
<table class="cmp"><tr><th>Critério</th><th>Pts</th><th>Completo</th><th>Parcial</th></tr>
<tr><td><b>1. Navegação</b></td><td>2,0</td><td>Áreas <code>(public)</code> e <code>(private)</code>, menu com item ativo, <code>/turmas</code> e <code>/turmas/[id]</code>, 404 personalizada e títulos com template</td><td>Rotas funcionando, mas sem 404 ou sem item ativo</td></tr>
<tr><td><b>2. Estado e interação</b></td><td>2,0</td><td>Chamada como Client Component, contador derivado (sem estado duplicado) e busca com campo controlado</td><td>Estado duplicado ou página inteira com <code>"use client"</code></td></tr>
<tr><td><b>3. Dados locais e contexto</b></td><td>1,5</td><td><code>useLocalStorage</code> em <code>hooks/</code>, <code>UsuarioProvider</code> no layout privado e filtro do diário lembrado</td><td>Um dos três faltando</td></tr>
<tr><td><b>4. Formulários e validação</b></td><td>3,0</td><td>React Hook Form + schema Zod em <code>schemas/</code> com mensagens em português, erros acessíveis (<code>aria-invalid</code>, <code>role="alert"</code>), CRUD completo e matrícula repetida recusada</td><td>Cadastro sem edição/exclusão ou validação só no HTML</td></tr>
<tr><td><b>5. Qualidade</b></td><td>1,5</td><td>Lint e build sem erros, nenhum <code>sort</code> mutando estado, tags <code>v3.0</code> e <code>av2</code></td><td>Avisos de lint ou sem as tags</td></tr>
<tr><td><b>Total</b></td><td><b>10</b></td><td colspan="2"></td></tr></table>
<div class="free"><b>Build quebrado na tag:</b> a nota máxima é 5. Na apresentação rápida (3 min), o aluno cadastra, edita e exclui um aluno ao vivo.</div>`},
{t:'Marque a V3.0 e entregue a AV2', d:'<p>A AV2 avalia interatividade, hooks e formulários (aulas 05–08). Confira com o professor o formato da entrega.</p>', cmd:`npm run lint
npm run build
git add .
git commit -m "Aula 08: cadastro de alunos com React Hook Form e Zod"
git tag v3.0
git tag av2
git push --follow-tags`}
],
checklist:['<code>react-hook-form</code>, <code>zod</code> e <code>@hookform/resolvers</code> instalados','<code>alunoSchema</code> em <code>src/schemas/</code> com mensagens em português','Erros abaixo dos campos, com <code>aria-invalid</code> e <code>role="alert"</code>','Cadastrar, editar e excluir funcionando, com matrícula repetida recusada','Rota <code>/alunos</code> no menu lateral','Tags <code>v3.0</code> e <code>av2</code> enviadas ao GitHub'],
commit:`git add .
git commit -m "Aula 08: formulários e validação"
git push`}
});

})();
