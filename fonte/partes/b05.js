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
