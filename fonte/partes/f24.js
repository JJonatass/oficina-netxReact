/* Aula 24 — Deploy e publicação */
const ENV24 = ENV_SUPA_ADMIN + `# Endereço público do site (no Vercel: a URL de produção)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_APP_VERSION=8.0.0
`;
const LIB_ENV = `import "server-only";

// As variáveis sem as quais o Portal não funciona
const OBRIGATORIAS = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"] as const;

export type Ambiente = { supabaseUrl: string; supabaseChave: string; siteUrl: string; versao: string };

// Confere tudo de uma vez e diz o NOME do que falta: o erro aparece no build ou no primeiro acesso,
// e não como "Invalid URL" perdido no meio de uma página.
export function lerEnv(fonte: Record<string, string | undefined> = process.env): Ambiente {
  const faltando = OBRIGATORIAS.filter((nome) => !fonte[nome]);
  if (faltando.length > 0) throw new Error("Variável de ambiente ausente: " + faltando.join(", "));

  const url = fonte.NEXT_PUBLIC_SUPABASE_URL!;
  if (!/^https?:\\/\\//.test(url)) throw new Error("NEXT_PUBLIC_SUPABASE_URL precisa começar com http:// ou https://");

  return {
    supabaseUrl: url,
    supabaseChave: fonte.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    siteUrl: fonte.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
    versao: fonte.NEXT_PUBLIC_APP_VERSION ?? "dev",
  };
}
`;
const LIB_ENV_INI = `import "server-only";

export type Ambiente = { supabaseUrl: string; supabaseChave: string; siteUrl: string; versao: string };

// TODO (tarefa 1): confira NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.
// Se faltar alguma, lance "Variável de ambiente ausente: <nomes>".
export function lerEnv(fonte: Record<string, string | undefined> = process.env): Ambiente {
  return {
    supabaseUrl: fonte.NEXT_PUBLIC_SUPABASE_URL ?? "",
    supabaseChave: fonte.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "",
    siteUrl: "http://localhost:3000",
    versao: "dev",
  };
}
`;
const SUPA_SERVER24 = `import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";
import { lerEnv } from "@/lib/env";

// Cliente para Server Components, Server Actions e Route Handlers (com a sessão dos cookies)
export async function criarClienteServidor() {
  const { supabaseUrl, supabaseChave } = lerEnv();
  const loja = await cookies();
  return createServerClient<Database>(supabaseUrl, supabaseChave, {
    cookies: {
      getAll: () => loja.getAll(),
      setAll: (lista) => {
        try {
          lista.forEach(({ name, value, options }) => loja.set(name, value, options));
        } catch {
          // Chamado de um Server Component: o proxy.ts renova a sessão
        }
      },
    },
  });
}
`;
const ROTA_SAUDE = `import { criarClienteServidor } from "@/lib/supabase/server";
import { lerEnv } from "@/lib/env";

// GET /api/saude: para o monitoramento (e para você) saber se o Portal está de pé
export async function GET() {
  const { versao } = lerEnv();
  const supabase = await criarClienteServidor();
  const { error } = await supabase.from("cursos").select("id").limit(1);
  const cabecalhos = { "Cache-Control": "no-store" }; // nunca responder do cache

  if (error) {
    console.error("saude: banco indisponível", error.message); // aparece nos logs do Vercel
    return Response.json({ status: "erro", banco: "erro", versao }, { status: 503, headers: cabecalhos });
  }
  return Response.json({ status: "ok", banco: "ok", versao }, { headers: cabecalhos });
}
`;
const ERRO24 = `"use client";

import { useEffect } from "react";

// Erros de qualquer página caem aqui. Em produção, error.message vem genérico (só o digest),
// para não vazar detalhes internos: mostre uma mensagem amigável e registre o erro.
export default function Erro({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto max-w-md space-y-3 p-8 text-center">
      <h1 className="text-2xl font-bold">Algo deu errado</h1>
      <p className="text-slate-600">Tente de novo. Se continuar, avise a coordenação{error.digest ? \` (código \${error.digest})\` : ""}.</p>
      <button onClick={reset} className="rounded bg-blue-700 px-4 py-2 text-white">Tentar de novo</button>
    </main>
  );
}
`;
const NAO_ENCONTRADA24 = `import Link from "next/link";

export default function NaoEncontrada() {
  return (
    <main className="mx-auto max-w-md space-y-3 p-8 text-center">
      <h1 className="text-2xl font-bold">Página não encontrada</h1>
      <p className="text-slate-600">O endereço pode ter mudado ou estar errado.</p>
      <Link href="/" className="text-blue-700 underline">Voltar ao início</Link>
    </main>
  );
}
`;
const INSTAVEL24 = `// Página de teste: /instavel?falha=1 simula um erro no servidor
export default async function Instavel({ searchParams }: PageProps<"/instavel">) {
  const { falha } = await searchParams;
  if (falha === "1") throw new Error("falha simulada: conexão com o banco recusada em 10.0.0.12");
  return <main className="p-8">Tudo certo por aqui. Tente <a className="text-blue-700 underline" href="/instavel?falha=1">/instavel?falha=1</a>.</main>;
}
`;
const LAYOUT24 = `import type { Metadata } from "next";
import "./globals.css";
import { lerEnv } from "@/lib/env";

export const metadata: Metadata = {
  metadataBase: new URL(lerEnv().siteUrl),   // base das URLs absolutas (Open Graph, sitemap)
  title: { default: "Portal Acadêmico", template: "%s · Portal Acadêmico" },
  description: "Notas, frequência, materiais e avisos das turmas.",
  openGraph: { siteName: "Portal Acadêmico", locale: "pt_BR", type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-100 text-slate-900">{children}</body>
    </html>
  );
}
`;
const ROBOTS24 = `import type { MetadataRoute } from "next";
import { lerEnv } from "@/lib/env";

// /robots.txt: as áreas logadas e a API não interessam aos buscadores
export default function robots(): MetadataRoute.Robots {
  const { siteUrl } = lerEnv();
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/aluno", "/professor", "/coordenacao", "/api/"] },
    sitemap: siteUrl + "/sitemap.xml",
  };
}
`;
const SITEMAP24 = (extra) => `import type { MetadataRoute } from "next";
import { lerEnv } from "@/lib/env";

// /sitemap.xml: as páginas públicas
export default function sitemap(): MetadataRoute.Sitemap {
  const { siteUrl } = lerEnv();
  return [
    { url: siteUrl + "/", changeFrequency: "monthly", priority: 1 },
    { url: siteUrl + "/entrar", changeFrequency: "yearly", priority: 0.5 },${extra}
  ];
}
`;
const CI24 = `name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  qualidade:
    runs-on: ubuntu-latest
    env:
      # Valores de mentira: o build só precisa que existam (lib/env.ts confere)
      NEXT_PUBLIC_SUPABASE_URL: http://127.0.0.1:54321
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: sb_publishable_ci
      NEXT_PUBLIC_SITE_URL: http://localhost:3000
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run test:run
      - run: npm run build
`;
const CI24_INI = `# TODO (tarefa 7): a cada push na main e a cada pull request,
# instale (npm ci), rode o lint, os testes unitários e o build.
name: CI
`;
const README24 = `# Portal Acadêmico

Sistema acadêmico da disciplina de Desenvolvimento Full Stack (profjon): coordenação, professores e alunos
com notas, frequência, matrículas, materiais de aula e avisos em tempo real.

**Produção:** https://academico-web.vercel.app · **Versão:** 8.0.0

## Tecnologias

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS · Supabase (PostgreSQL, Auth, Storage, Realtime) · Recharts · Vitest · Playwright

## Como rodar no seu computador

\`\`\`bash
npm install
npx supabase start          # Supabase local (precisa do Docker)
npx supabase db reset       # migrations + seed
cp .env.example .env.local  # preencha com os valores do supabase start
npm run dev                 # http://localhost:3000
\`\`\`

Usuários de teste (senha \`portal123\`): coordenacao@, jonas@, carla.melo@, ana@ e carla@profjon.com.br.

## Variáveis de ambiente

| Nome | Onde | Para quê |
| --- | --- | --- |
| \`NEXT_PUBLIC_SUPABASE_URL\` | navegador e servidor | URL do projeto Supabase |
| \`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY\` | navegador e servidor | Chave publicável (o RLS protege os dados) |
| \`SUPABASE_SECRET_KEY\` | só servidor | Tarefas administrativas (promover professor) |
| \`NEXT_PUBLIC_SITE_URL\` | navegador e servidor | Endereço público (sitemap, links dos e-mails) |
| \`NEXT_PUBLIC_APP_VERSION\` | navegador e servidor | Versão exibida em /api/saude |

## Scripts

\`npm run dev\` · \`npm run build\` · \`npm run lint\` · \`npm run test:run\` · \`npm run test:e2e\` · \`npm run tipos\`

## Estrutura

\`\`\`
src/app/            rotas, páginas, Server Actions e Route Handlers
src/components/     interface
src/services/       regras de negócio (testadas com Vitest)
src/repositories/   acesso ao Supabase
src/lib/            clientes do Supabase, perfil, variáveis de ambiente
supabase/           migrations e seed
e2e/                testes de ponta a ponta (Playwright)
\`\`\`

## Deploy

A cada push na \`main\`, o GitHub Actions roda lint, testes e build, e o Vercel publica em produção.
Cada pull request ganha uma URL de preview. As migrations vão para o Supabase com \`npx supabase db push\`.
`;
const README24_INI = `# Portal Acadêmico

TODO (tarefa 7): descreva o projeto e acrescente as seções
"Como rodar", "Variáveis de ambiente" e "Deploy".
`;
const ENV_EXEMPLO = `# Copie para .env.local e preencha (npx supabase start mostra os valores locais)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_APP_VERSION=8.0.0
`;
const BOLETIM24 = PAG_BOLETIM23.replace(`import { formatarNota, ROTULO_SITUACAO } from "@/utils/notas";
`, `import { formatarNota, ROTULO_SITUACAO } from "@/utils/notas";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Boletim" };
`);
const OF24_BASE = Object.assign({}, OF23_SOL, {'.env.local':ENV24, 'app/instavel/page.tsx':INSTAVEL24, '.env.example':ENV_EXEMPLO});
const OF24_SOL = Object.assign({}, OF24_BASE, {'lib/env.ts':LIB_ENV, 'lib/supabase/server.ts':SUPA_SERVER24, 'app/api/saude/route.ts':ROTA_SAUDE, 'app/error.tsx':ERRO24, 'app/not-found.tsx':NAO_ENCONTRADA24, 'app/layout.tsx':LAYOUT24, 'app/(private)/aluno/boletim/page.tsx':BOLETIM24, 'app/robots.ts':ROBOTS24, 'app/sitemap.ts':SITEMAP24(''), '.github/workflows/ci.yml':CI24, 'README.md':README24});

/* Desafio: página de status */
const SERV_SAUDE = `import "server-only";
import { criarClienteServidor } from "@/lib/supabase/server";
import { lerEnv } from "@/lib/env";

export type Saude = { status: "ok" | "erro"; banco: "ok" | "erro"; versao: string; ambiente: string };

// Uma verificação só, usada pela API e pela página /status
export async function verificarSaude(): Promise<Saude> {
  const { versao } = lerEnv();
  const ambiente = process.env.VERCEL_ENV ?? "local"; // production | preview | development no Vercel
  const supabase = await criarClienteServidor();
  const { error } = await supabase.from("cursos").select("id").limit(1);
  if (error) console.error("saude: banco indisponível", error.message);
  const banco = error ? "erro" : "ok";
  return { status: banco, banco, versao, ambiente };
}
`;
const ROTA_SAUDE_D = `import { verificarSaude } from "@/services/saude";

export async function GET() {
  const saude = await verificarSaude();
  return Response.json(saude, { status: saude.status === "ok" ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
`;
const PAG_STATUS = `import type { Metadata } from "next";
import { verificarSaude } from "@/services/saude";

export const metadata: Metadata = { title: "Status" };

export default async function Status() {
  const s = await verificarSaude();
  return (
    <main className="mx-auto max-w-md space-y-3 p-8">
      <h1 className="text-2xl font-bold">Status do Portal</h1>
      <dl className="grid grid-cols-2 gap-2 rounded-xl bg-white p-4 shadow-sm">
        <dt>Versão</dt><dd id="versao">{s.versao}</dd>
        <dt>Ambiente</dt><dd id="ambiente">{s.ambiente}</dd>
        <dt>Banco</dt><dd id="banco" className={s.banco === "ok" ? "text-green-700" : "text-red-700"}>{s.banco}</dd>
      </dl>
    </main>
  );
}
`;
const PAG_STATUS_INI = `// Desafio: mostre versão (#versao), ambiente (#ambiente) e banco (#banco), com o título "Status".
export default async function Status() {
  return <main className="p-8"><h1 className="text-2xl font-bold">Status do Portal</h1></main>;
}
`;
const D24_BASE = OF24_SOL;

/* Labs */
const LAB24_ENV_PAGE = `import { lerEnv } from "@/lib/env";

// Apague uma linha do .env.local e veja o erro com o nome da variável
export default function Pagina() {
  const env = lerEnv();
  return (
    <main className="max-w-md space-y-2 p-8 text-sm">
      <h1 className="text-xl font-bold">Ambiente conferido</h1>
      <p>Supabase: {env.supabaseUrl}</p>
      <p>Site: {env.siteUrl}</p>
      <p>Versão: {env.versao}</p>
      <p>Ambiente do Node: {process.env.NODE_ENV}</p>
    </main>
  );
}
`;

MODS.push({
id:'deploy', n:24, u:6, curto:'Deploy e publicação',
titulo:'Deploy e publicação',
sub:'GitHub, Vercel, ambientes, variáveis, logs, build, documentação e CI/CD introdutório',
slides:[
{t:'Como disponibilizar a aplicação?', h:`
<div class="problema"><b>O problema</b>O Portal está pronto, mas só existe no <code>localhost</code>: o banco roda no Docker do seu computador, as chaves estão num <code>.env.local</code> que não vai para o Git, e ninguém mais consegue abrir. A banca da AV6 precisa de um endereço.</div>
<p class="lead">Publicar é levar três coisas para a nuvem, de um jeito que se repete sozinho a cada mudança: o <b>código</b> (GitHub → Vercel), o <b>banco</b> (migrations → Supabase) e a <b>configuração</b> (variáveis de ambiente).</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>entender build de produção, ambientes de preview e de produção;</li>
<li>configurar variáveis de ambiente com segurança e validá-las;</li>
<li>levar as migrations para o Supabase na nuvem e ajustar o Auth;</li>
<li>tratar erros em produção, ler logs e expor uma rota de saúde;</li>
<li>cuidar de metadata, robots e sitemap;</li>
<li>montar um CI no GitHub Actions e documentar o projeto no README.</li></ul></div>`},
{t:'Do push à URL', h:`
<pre class="t">git push ─► GitHub ─► GitHub Actions: lint, testes, build   (CI)
                  └─► Vercel: npm run build ─► deploy ─► https://…vercel.app   (CD)</pre>
<table class="cmp"><tr><th>Ambiente</th><th>Quando</th><th>Endereço</th><th>Banco</th></tr>
<tr><td><b>Development</b></td><td><code>npm run dev</code></td><td>localhost:3000</td><td>Supabase local</td></tr>
<tr><td><b>Preview</b></td><td>Push em outra branch ou pull request</td><td>Uma URL por deploy</td><td>Supabase de teste (ou o mesmo, com cuidado)</td></tr>
<tr><td><b>Production</b></td><td>Push (ou merge) na <code>main</code></td><td>Domínio principal</td><td>Supabase de produção</td></tr></table>
<div class="free">Cada deploy no Vercel é imutável: se a versão nova quebrar, <b>Instant Rollback</b> volta para a anterior em segundos.</div>`},
{t:'Build de produção', h:`
<pre class="t">npm run build      # compila, confere os tipos, pré-renderiza o que puder
npm run start      # serve o resultado, como no Vercel</pre>
<pre class="t">Route (app)
┌ ○ /                    ○ estática: gerada no build
├ ○ /entrar
├ ƒ /aluno/boletim       ƒ dinâmica: renderizada a cada pedido (usa cookies)
├ ƒ /api/saude
└ ○ /robots.txt</pre>
<table class="cmp"><tr><th></th><th><code>next dev</code></th><th><code>next build</code> + <code>start</code></th></tr>
<tr><td>Erros de tipo e de lint</td><td>Avisos na tela</td><td><b>Param o build</b></td></tr>
<tr><td>Mensagem de erro de Server Component</td><td>Completa, com a pilha</td><td>Genérica, com um <code>digest</code></td></tr>
<tr><td><code>process.env.NODE_ENV</code></td><td><code>development</code></td><td><code>production</code></td></tr></table>
<div class="free">Regra de ouro: <b>rode <code>npm run build</code> antes de cada push</b>. O que quebra no seu computador quebra no Vercel, só que mais longe.</div>`},
{t:'Variáveis de ambiente', h:`
<table class="cmp"><tr><th>Variável</th><th>Visível no navegador?</th><th>Quando o valor entra</th></tr>
<tr><td><code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>…_PUBLISHABLE_KEY</code>, <code>NEXT_PUBLIC_SITE_URL</code></td><td>Sim</td><td><b>No build</b>: o texto é colado no JavaScript. Mudou? Faça um novo deploy</td></tr>
<tr><td><code>SUPABASE_SECRET_KEY</code></td><td>Nunca</td><td>Em tempo de execução, só no servidor</td></tr></table>
<p>No Vercel: <b>Project → Settings → Environment Variables</b>, marcando em quais ambientes cada uma vale (Production, Preview, Development). Para baixar para o seu computador: <code>vercel env pull .env.local</code>.</p>
<pre class="t">// lib/env.ts: confira uma vez, com o nome do que falta
const faltando = OBRIGATORIAS.filter((nome) =&gt; !fonte[nome]);
if (faltando.length &gt; 0) throw new Error("Variável de ambiente ausente: " + faltando.join(", "));</pre>
<div class="free">No navegador, o Next só substitui <code>process.env.NEXT_PUBLIC_X</code> escrito <b>por extenso</b>. <code>process.env[nome]</code> dá <code>undefined</code> lá. Por isso <code>lerEnv</code> é do servidor (<code>import "server-only"</code>) e o cliente do navegador continua com o nome literal.</div>`},
{t:'Experimente a validação', rota:'/', h:`
<p>A página usa <code>lerEnv()</code>. Abra o <code>.env.local</code> e apague a linha da chave publicável: a mensagem diz exatamente o que falta. Depois troque a URL por <code>127.0.0.1:54321</code> (sem <code>http://</code>).</p>`,
arq:[{n:'app/page.tsx', c:LAB24_ENV_PAGE},{n:'lib/env.ts', c:LIB_ENV},{n:'.env.local', c:ENV24},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Supabase na nuvem', h:`
<pre class="t">npx supabase login
npx supabase link --project-ref &lt;id-do-projeto&gt;   # o id está na URL do painel
npx supabase db push                               # aplica as migrations que faltam (não roda o seed)</pre>
<div class="cards">
<div class="card"><b>Chaves</b><b>Project Settings → API Keys</b>: a publicável vai para <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>; a secreta só para <code>SUPABASE_SECRET_KEY</code>, sem <code>NEXT_PUBLIC_</code>.</div>
<div class="card"><b>Auth → URL Configuration</b><b>Site URL</b> = o domínio de produção. Em <b>Redirect URLs</b>, acrescente <code>https://*-&lt;seu-time&gt;.vercel.app/**</code> para os previews: senão os e-mails de confirmação voltam para o localhost.</div>
<div class="card"><b>Dados</b>O seed é para desenvolvimento. Em produção, crie a coordenação pelo painel (<b>Authentication → Add user</b>) e promova pelo SQL Editor.</div>
<div class="card"><b>Storage e Realtime</b>Buckets, políticas e a publicação vieram nas migrations da aula 22: o <code>db push</code> já leva.</div>
</div>`},
{t:'Erros em produção', h:`
<table class="cmp"><tr><th>Arquivo</th><th>Quando aparece</th></tr>
<tr><td><code>app/error.tsx</code> (cliente)</td><td>Uma página ou layout abaixo dele lançou um erro. Recebe <code>error</code> e <code>reset()</code></td></tr>
<tr><td><code>app/global-error.tsx</code></td><td>O erro foi no layout raiz (precisa ter <code>&lt;html&gt;</code> e <code>&lt;body&gt;</code>)</td></tr>
<tr><td><code>app/not-found.tsx</code></td><td>Rota que não existe, ou <code>notFound()</code> chamado numa página</td></tr></table>
<pre class="t">"use client";
export default function Erro({ error, reset }: { error: Error &amp; { digest?: string }; reset: () =&gt; void }) {
  useEffect(() =&gt; { console.error(error); }, [error]);
  return &lt;&gt;&lt;h1&gt;Algo deu errado&lt;/h1&gt;&lt;button onClick={reset}&gt;Tentar de novo&lt;/button&gt;&lt;/&gt;;
}</pre>
<div class="free">Não mostre <code>error.message</code> ao usuário: em produção ele vem genérico, e em desenvolvimento pode ter detalhes internos (IPs, SQL). O <code>digest</code> liga a tela ao registro no log do servidor.</div>`},
{t:'Experimente o error.tsx', rota:'/instavel?falha=1', h:`
<p>O preview abre <code>/instavel?falha=1</code>, que lança um erro com detalhes internos na mensagem. Veja que a tela não os mostra; o erro vai para a aba <b>Console</b>. Clique em "Tentar de novo", e abra <code>/qualquer-coisa</code> para ver o <code>not-found.tsx</code>.</p>`,
arq:[{n:'app/error.tsx', c:ERRO24},{n:'app/not-found.tsx', c:NAO_ENCONTRADA24},{n:'app/instavel/page.tsx', c:INSTAVEL24},{n:'app/page.tsx', c:`import Link from "next/link";

export default function Inicio() {
  return <main className="space-y-1 p-8"><p><Link className="text-blue-700 underline" href="/instavel?falha=1">Página que falha</Link></p><p><Link className="text-blue-700 underline" href="/nao-existe">Página que não existe</Link></p></main>;
}
`},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Logs e saúde', h:`
<div class="cards">
<div class="card"><b>Logs do Vercel</b><b>Project → Logs</b>: cada requisição, com status, duração e tudo o que o servidor escreveu com <code>console.log</code>/<code>console.error</code>. Filtre por rota, nível e período.</div>
<div class="card"><b>Logs do Supabase</b><b>Logs &amp; Analytics</b>: API, Auth (logins que falharam), Postgres (consultas com erro), Storage, Realtime.</div>
<div class="card"><b>Logue com contexto</b><code>console.error("matricular: vaga esgotada", { turmaId, alunoId })</code>. Nunca senhas, tokens ou chaves.</div>
</div>
<pre class="t">// app/api/saude/route.ts
export async function GET() {
  const { error } = await supabase.from("cursos").select("id").limit(1);
  const cabecalhos = { "Cache-Control": "no-store" };
  if (error) return Response.json({ status: "erro" }, { status: 503, headers: cabecalhos });
  return Response.json({ status: "ok", versao }, { headers: cabecalhos });
}</pre>
<div class="free">Um serviço de monitoramento (UptimeRobot, Better Stack) chama <code>/api/saude</code> a cada minuto e avisa por e-mail quando vier 503.</div>`},
{t:'Metadata, robots e sitemap', h:`
<pre class="t">// app/layout.tsx
export const metadata: Metadata = {
  metadataBase: new URL(lerEnv().siteUrl),
  title: { default: "Portal Acadêmico", template: "%s · Portal Acadêmico" },
  description: "Notas, frequência, materiais e avisos das turmas.",
};
// app/(private)/aluno/boletim/page.tsx
export const metadata: Metadata = { title: "Boletim" };   // → "Boletim · Portal Acadêmico"</pre>
<table class="cmp"><tr><th>Arquivo</th><th>Gera</th></tr>
<tr><td><code>app/robots.ts</code></td><td><code>/robots.txt</code>: o que os buscadores podem visitar</td></tr>
<tr><td><code>app/sitemap.ts</code></td><td><code>/sitemap.xml</code>: a lista das páginas públicas</td></tr>
<tr><td><code>app/icon.png</code>, <code>app/opengraph-image.png</code></td><td>Ícone da aba e imagem do link compartilhado</td></tr></table>
<div class="free"><code>robots.txt</code> não é segurança: é um pedido educado aos buscadores. Quem protege <code>/aluno</code> é o proxy e o RLS.</div>`},
{t:'Experimente robots e sitemap', rota:'/robots.txt', h:`
<p>O preview abre <code>/robots.txt</code>. Depois digite <code>/sitemap.xml</code> na barra de endereço e acrescente uma página pública ao sitemap.</p>`,
arq:[{n:'app/robots.ts', c:ROBOTS24},{n:'app/sitemap.ts', c:SITEMAP24('')},{n:'lib/env.ts', c:LIB_ENV},{n:'.env.local', c:ENV24},{n:'app/page.tsx', c:`export default function Inicio() {
  return <main className="p-8">Abra /robots.txt e /sitemap.xml.</main>;
}
`},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'CI com GitHub Actions', h:`
<pre class="t"># .github/workflows/ci.yml
name: CI
on:
  push: { branches: [main] }
  pull_request:
jobs:
  qualidade:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci             # instala exatamente o package-lock.json
      - run: npm run lint
      - run: npm run test:run
      - run: npm run build</pre>
<div class="cards">
<div class="card"><b>CI</b>Integração contínua: todo push é conferido por uma máquina limpa. O ✓ ou ✕ aparece no commit e no pull request.</div>
<div class="card"><b>CD</b>Entrega contínua: o Vercel publica sozinho. Em <b>Settings → Branches</b> do GitHub, exija o CI verde para fazer merge na <code>main</code>.</div>
<div class="card"><b>Fluxo do time</b>Branch → pull request → preview + CI → revisão → merge → produção.</div>
</div>`},
{t:'Documentação e apresentação', h:`
<div class="cards">
<div class="card"><b>README.md</b>O que é, link de produção, tecnologias, como rodar, variáveis de ambiente, scripts, estrutura e como é o deploy. Quem chega ao repositório decide em 1 minuto se consegue rodar.</div>
<div class="card"><b>.env.example</b>Os nomes das variáveis, sem os valores. Vai para o Git; o <code>.env.local</code> não.</div>
<div class="card"><b>Versões</b><code>git tag v8.0</code> marca o que foi apresentado; as tags das aulas contam a história do projeto.</div>
</div>
<table class="cmp"><tr><th>Roteiro da apresentação (AV6)</th><th>Tempo</th></tr>
<tr><td>Problema e perfis (coordenação, professor, aluno)</td><td>1 min</td></tr>
<tr><td>Demonstração na URL de produção, um perfil por vez</td><td>5 min</td></tr>
<tr><td>Arquitetura: camadas, Supabase, RLS e uma política</td><td>2 min</td></tr>
<tr><td>Qualidade: testes rodando e o CI verde</td><td>1 min</td></tr>
<tr><td>O que faria a seguir</td><td>1 min</td></tr></table>`},
{t:'Checklist de produção', h:`
<table class="cmp"><tr><th>Item</th><th>Como conferir</th></tr>
<tr><td>Build e testes verdes</td><td>✓ no último commit (GitHub Actions)</td></tr>
<tr><td>Variáveis em Production e Preview</td><td><code>/api/saude</code> responde <code>ok</code> com a versão certa</td></tr>
<tr><td>Chave secreta fora do navegador</td><td>Procure <code>sb_secret</code> no código-fonte da página: não pode aparecer</td></tr>
<tr><td>RLS em todas as tabelas</td><td>Supabase → <b>Advisors → Security</b> sem alertas</td></tr>
<tr><td>Auth com as URLs de produção</td><td>Cadastro novo recebe e-mail que abre no domínio certo</td></tr>
<tr><td>Erros amigáveis</td><td>Uma rota inexistente mostra o <code>not-found</code></td></tr>
<tr><td>Documentação</td><td>README com link, como rodar e variáveis</td></tr></table>`}
],
resumo:['Development, Preview e Production: cada push vira um deploy; a <code>main</code> vai para produção e cada PR ganha uma URL.','<code>npm run build</code> antes de cada push: erros de tipo e de lint param o build.','<code>NEXT_PUBLIC_</code> é colado no JavaScript no build; segredos ficam só no servidor. Valide as variáveis com uma função que diz o nome do que falta.','<code>supabase link</code> + <code>db push</code> levam as migrations; ajuste Site URL e Redirect URLs no Auth.','<code>error.tsx</code> mostra uma mensagem amigável e registra o erro; <code>not-found.tsx</code> cuida das rotas que não existem.','Logs do Vercel e do Supabase, e uma rota <code>/api/saude</code> sem cache para o monitoramento.','Metadata com template de título, <code>robots.ts</code> e <code>sitemap.ts</code>.','CI no GitHub Actions (lint, testes, build) e README com como rodar, variáveis e deploy.'],
oficinaIntro:`<p>O Portal está completo. Agora prepare-o para produção: valide as variáveis de ambiente, crie a rota de saúde, as páginas de erro, a metadata, o <code>robots</code> e o <code>sitemap</code>, o CI e o README. A página <code>/instavel?falha=1</code> já existe para testar os erros.</p>`,
oficina:{rota:'/', abrir:'lib/env.ts', arquivos:Object.assign({}, OF24_BASE, {'lib/env.ts':LIB_ENV_INI, '.github/workflows/ci.yml':CI24_INI, 'README.md':README24_INI}),
sol:OF24_SOL},
pratica:[
{t:'Valide as variáveis de ambiente', d:'Em <code>lib/env.ts</code>, <code>lerEnv(fonte = process.env)</code> lança <code>"Variável de ambiente ausente: "</code> + os nomes que faltam (<code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>), recusa URL sem <code>http://</code>/<code>https://</code> e devolve <code>siteUrl</code> e <code>versao</code> de <code>NEXT_PUBLIC_SITE_URL</code> e <code>NEXT_PUBLIC_APP_VERSION</code> (padrões <code>http://localhost:3000</code> e <code>dev</code>).', obs:'Recebe a fonte como parâmetro: fica fácil de testar.',
check: async t => { const ler = async f => { try { return await t.acao('lib/env.ts', 'lerEnv', f); } catch (e) { return 'erro: ' + e.message; } }; const vazio = await ler({}); const semChave = await ler({ NEXT_PUBLIC_SUPABASE_URL: 'https://x.supabase.co' }); const urlRuim = await ler({ NEXT_PUBLIC_SUPABASE_URL: 'x.supabase.co', NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'k' }); const ok = await ler({ NEXT_PUBLIC_SUPABASE_URL: 'https://x.supabase.co', NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'k' }); const cheio = await ler({ NEXT_PUBLIC_SUPABASE_URL: 'https://x.supabase.co', NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'k', NEXT_PUBLIC_SITE_URL: 'https://portal.app', NEXT_PUBLIC_APP_VERSION: '8.0.0' }); const r = typeof vazio === 'string' && /ausente/.test(vazio) && /NEXT_PUBLIC_SUPABASE_URL/.test(vazio) && /PUBLISHABLE_KEY/.test(vazio) && typeof semChave === 'string' && /PUBLISHABLE_KEY/.test(semChave) && !/SUPABASE_URL/.test(semChave.replace('erro: ', '').replace(/.*ausente: /, '')) && typeof urlRuim === 'string' && typeof ok === 'object' && ok.siteUrl === 'http://localhost:3000' && ok.versao === 'dev' && cheio.siteUrl === 'https://portal.app' && cheio.versao === '8.0.0' && cheio.supabaseChave === 'k'; return t.ok(r, 'Sem nada: ' + JSON.stringify(vazio) + ' · só a URL: ' + JSON.stringify(semChave) + ' · URL sem http: ' + JSON.stringify(urlRuim) + ' · completo: ' + JSON.stringify(cheio)); }},
{t:'O cliente do servidor usa lerEnv', d:'Em <code>lib/supabase/server.ts</code>, troque <code>process.env.NEXT_PUBLIC_SUPABASE_URL!</code> e a chave por <code>const { supabaseUrl, supabaseChave } = lerEnv();</code>.', obs:'O cliente do navegador (<code>client.ts</code>) continua com <code>process.env.NEXT_PUBLIC_...</code> por extenso: no navegador só esse formato funciona.',
check: async t => { const f = t.fonte('lib/supabase/server.ts'); if (!/lerEnv\(\)/.test(f) || /process\.env\.NEXT_PUBLIC_SUPABASE_URL/.test(f)) return t.ok(false, 'Use lerEnv() no lugar de process.env no server.ts.'); if (/lerEnv|@\/lib\/env/.test(t.fonte('lib/supabase/client.ts'))) return t.ok(false, 'O client.ts roda no navegador: deixe process.env.NEXT_PUBLIC_... por extenso.'); const ok = await t.entrar('ana@profjon.com.br'); return t.ok(ok, 'O login parou de funcionar depois da troca.'); }},
{t:'Rota de saúde', d:'Crie <code>app/api/saude/route.ts</code> com <code>GET</code>: consulta <code>cursos</code> (<code>.select("id").limit(1)</code>) e responde <code>{ status: "ok", banco: "ok", versao }</code>, ou <b>503</b> com <code>{ status: "erro", banco: "erro", versao }</code> se o banco falhar. Sempre com <code>Cache-Control: no-store</code>.', obs:'Registre a falha com <code>console.error</code>: é o que aparece nos logs do Vercel.',
check: async t => { const r = await t.pedir('/api/saude'); if (r.status !== 200 || !r.json) return t.ok(false, 'GET /api/saude respondeu ' + r.status + ': ' + r.corpo.slice(0, 120)); const okOk = r.json.status === 'ok' && r.json.banco === 'ok' && r.json.versao === '8.0.0' && /no-store/.test(r.headers['cache-control'] || ''); await t.sql('revoke select on cursos from anon, authenticated'); const f = await t.pedir('/api/saude'); await t.sql('grant select on cursos to anon, authenticated'); return t.ok(okOk && f.status === 503 && f.json && f.json.status === 'erro', 'Normal: ' + r.status + ' ' + r.corpo + ' (cache-control: ' + r.headers['cache-control'] + ') · banco fora: ' + f.status + ' ' + f.corpo); }},
{t:'Páginas de erro', d:'Crie <code>app/error.tsx</code> (cliente): título <b>Algo deu errado</b>, botão <b>Tentar de novo</b> chamando <code>reset</code> e <code>console.error(error)</code> num <code>useEffect</code>, <b>sem mostrar</b> <code>error.message</code>. E <code>app/not-found.tsx</code>: <b>Página não encontrada</b> com um link para <code>/</code>.', obs:'Teste com <code>/instavel?falha=1</code> e com <code>/nao-existe</code>.',
check: async t => { await t.ir('/instavel?falha=1'); await t.esperar(() => /Algo deu errado/.test(t.texto()), 4000); const tx = t.texto(); const botao = t.$$('button').some(b => /Tentar de novo/.test(b.textContent)); if (!/Algo deu errado/.test(tx) || !botao) return t.ok(false, 'Esperava "Algo deu errado" e o botão "Tentar de novo": ' + tx.slice(0, 120)); if (/10\.0\.0\.12|falha simulada/.test(tx)) return t.ok(false, 'A tela mostra a mensagem interna do erro. Não use error.message.'); await t.ir('/nao-existe'); await t.esperar(() => /Página não encontrada/.test(t.texto()), 3000); const link = t.$$('a').some(a => a.getAttribute('href') === '/'); return t.ok(/Página não encontrada/.test(t.texto()) && link, 'Em /nao-existe, esperava "Página não encontrada" e um link para /.'); }},
{t:'Metadata com template', d:'No layout raiz: <code>metadataBase: new URL(lerEnv().siteUrl)</code>, <code>title: { default: "Portal Acadêmico", template: "%s · Portal Acadêmico" }</code> e uma <code>description</code>. Na página do boletim, <code>export const metadata = { title: "Boletim" }</code>.', obs:'O título da aba do boletim fica "Boletim · Portal Acadêmico".',
check: async t => { if (!/metadataBase/.test(t.fonte('app/layout.tsx')) || !/description/.test(t.fonte('app/layout.tsx'))) return t.ok(false, 'Acrescente metadataBase e description ao layout.'); await t.ir('/'); const inicio = t.titulo(); await t.entrar('ana@profjon.com.br'); await t.ir('/aluno/boletim'); await t.esperar(() => t.$$('li.linha').length > 0, 5000); const b = t.titulo(); return t.ok(inicio === 'Portal Acadêmico' && b === 'Boletim · Portal Acadêmico', 'Títulos: início "' + inicio + '", boletim "' + b + '".'); }},
{t:'robots.txt e sitemap.xml', d:'<code>app/robots.ts</code>: permite <code>/</code>, bloqueia <code>/aluno</code>, <code>/professor</code>, <code>/coordenacao</code> e <code>/api/</code>, e aponta o sitemap em <code>siteUrl + "/sitemap.xml"</code>. <code>app/sitemap.ts</code>: as páginas públicas <code>/</code> e <code>/entrar</code> com a <code>siteUrl</code>.', obs:'Use <code>MetadataRoute.Robots</code> e <code>MetadataRoute.Sitemap</code> de "next".',
check: async t => { const r = await t.pedir('/robots.txt'); const s = await t.pedir('/sitemap.xml'); const okR = r.status === 200 && ['/aluno', '/professor', '/coordenacao', '/api/'].every(p => new RegExp('Disallow: ' + p.replace(/\//g, '\\/')).test(r.corpo)) && /Sitemap: http:\/\/localhost:3000\/sitemap\.xml/.test(r.corpo); const okS = s.status === 200 && /<loc>http:\/\/localhost:3000\/<\/loc>/.test(s.corpo) && /<loc>http:\/\/localhost:3000\/entrar<\/loc>/.test(s.corpo); return t.ok(okR && okS, 'robots.txt: ' + r.corpo.replace(/\n/g, ' ⏎ ').slice(0, 200) + ' · sitemap: ' + s.corpo.replace(/\s+/g, ' ').slice(0, 200)); }},
{t:'CI e README', d:'Complete <code>.github/workflows/ci.yml</code>: em <code>push</code> na <code>main</code> e em <code>pull_request</code>, com Node 22, rode <code>npm ci</code>, <code>npm run lint</code>, <code>npm run test:run</code> e <code>npm run build</code> (com as variáveis públicas de mentira em <code>env:</code>). No <code>README.md</code>, as seções <b>Como rodar</b>, <b>Variáveis de ambiente</b> e <b>Deploy</b>.', obs:'O playground não roda o GitHub Actions: a verificação confere o arquivo. No seu repositório, o ✓ aparece no próximo push.',
check: async t => { const c = t.fonte('.github/workflows/ci.yml'); const faltaCi = ['on:', 'push', 'pull_request', 'runs-on', 'actions/checkout', 'actions/setup-node', 'npm ci', 'npm run lint', 'npm run test:run', 'npm run build', 'NEXT_PUBLIC_SUPABASE_URL'].filter(x => !c.includes(x)); const r = t.fonte('README.md'); const faltaR = ['Como rodar', 'Variáveis de ambiente', 'Deploy'].filter(x => !new RegExp('^#{2,3} .*' + x, 'mi').test(r)); return t.ok(!faltaCi.length && !faltaR.length, (faltaCi.length ? 'No ci.yml falta: ' + faltaCi.join(', ') + '. ' : '') + (faltaR.length ? 'No README falta a seção: ' + faltaR.join(', ') + '.' : '')); }}
],
quiz:[
{q:'Você mudou <code>NEXT_PUBLIC_SITE_URL</code> no painel do Vercel e o site continua com o valor antigo. Por quê?', ops:['O Vercel está fora do ar','Variáveis NEXT_PUBLIC_ entram no JavaScript no build: precisa de um novo deploy','Faltou reiniciar o navegador','O Supabase guarda em cache'], ok:1, exp:'O valor é colado no código durante o build. Mudou a variável, refaça o deploy.'},
{q:'Onde a <code>SUPABASE_SECRET_KEY</code> pode aparecer?', ops:['Em NEXT_PUBLIC_SUPABASE_SECRET_KEY','Só em variáveis do servidor, no painel do Vercel e no .env.local','No README','No ci.yml, com o valor real'], ok:1, exp:'Ela ignora o RLS. Nunca com NEXT_PUBLIC_, nunca no Git.'},
{q:'O que <code>npx supabase db push</code> faz?', ops:['Apaga o banco da nuvem','Aplica no projeto ligado as migrations que ainda não rodaram lá','Roda o seed em produção','Publica o site'], ok:1, exp:'As mesmas migrations do desenvolvimento vão para a nuvem, em ordem. O seed não vai.'},
{q:'Um push numa branch <code>feature/materiais</code> com o Vercel ligado ao repositório gera:', ops:['Nada','Um deploy de preview com uma URL própria','Um deploy em produção','Um erro'], ok:1, exp:'Produção é só a branch principal; as outras viram previews.'},
{q:'Por que o <code>error.tsx</code> não deve mostrar <code>error.message</code>?', ops:['Porque não existe','Porque em produção vem genérico e em desenvolvimento pode expor detalhes internos; o digest liga a tela ao log','Porque é lento','Porque o Next proíbe'], ok:1, exp:'Mostre uma mensagem amigável e registre o erro; o detalhe fica no log do servidor.'},
{q:'O <code>robots.txt</code> com <code>Disallow: /aluno</code> protege a área do aluno?', ops:['Sim, bloqueia o acesso','Não: só pede aos buscadores que não indexem. Quem protege é o proxy e o RLS','Só no Chrome','Só em produção'], ok:1, exp:'É um aviso para robôs bem-comportados, não uma trava.'},
{q:'Por que <code>/api/saude</code> responde com <code>Cache-Control: no-store</code>?', ops:['Para ficar mais rápida','Para cada chamada do monitoramento conferir o banco de verdade, e não receber uma resposta guardada','Por causa do RLS','Não faz diferença'], ok:1, exp:'Uma resposta em cache diria "ok" mesmo com o banco fora.'},
{q:'No CI, por que <code>npm ci</code> e não <code>npm install</code>?', ops:['É mais bonito','Instala exatamente as versões do package-lock.json, numa pasta limpa, e falha se o lock estiver desatualizado','Instala menos pacotes','Não precisa de internet'], ok:1, exp:'Builds reproduzíveis: a máquina do CI usa as mesmas versões que você.'}
],
prog:[
{t:'Teste o lerEnv', enun:'Escreva testes Vitest para <code>lerEnv</code>: sem nada, só com a URL, URL sem protocolo, e completo (conferindo os valores padrão de <code>siteUrl</code> e <code>versao</code>).', dica:'Como <code>lerEnv</code> recebe a fonte, passe objetos: <code>expect(() =&gt; lerEnv({})).toThrow("NEXT_PUBLIC_SUPABASE_URL")</code>.',
coment:'Receber <code>process.env</code> como parâmetro padrão é uma pequena injeção de dependência: o teste não precisa mexer no ambiente real.',
arq:[{n:'lib/env.test.ts', c:`import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({})); // no teste não há "servidor": ignora a trava
import { lerEnv } from "@/lib/env";

const BASE = { NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_x" };

describe("lerEnv", () => {
  it("sem nada, diz os dois nomes", () => {
    expect(() => lerEnv({})).toThrow("NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  });

  it("só com a URL, falta a chave", () => {
    expect(() => lerEnv({ NEXT_PUBLIC_SUPABASE_URL: BASE.NEXT_PUBLIC_SUPABASE_URL })).toThrow("PUBLISHABLE_KEY");
  });

  it("recusa URL sem protocolo", () => {
    expect(() => lerEnv({ ...BASE, NEXT_PUBLIC_SUPABASE_URL: "abc.supabase.co" })).toThrow("http");
  });

  it("completo, com os padrões", () => {
    expect(lerEnv(BASE)).toEqual({
      supabaseUrl: "https://abc.supabase.co",
      supabaseChave: "sb_publishable_x",
      siteUrl: "http://localhost:3000",
      versao: "dev",
    });
  });
});
`},{n:'lib/env.ts', c:LIB_ENV},{n:'app/page.tsx', c:LAB_TESTES_PAGE},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Erro de uma área só', enun:'Crie um <code>error.tsx</code> só para a área do professor, com uma mensagem própria e um link para voltar às notas. O <code>error.tsx</code> raiz continua valendo para o resto.', dica:'Coloque o arquivo em <code>app/(private)/professor/error.tsx</code>: o erro sobe até o <code>error.tsx</code> mais próximo.',
coment:'Erros ficam contidos: o layout acima do <code>error.tsx</code> (cabeçalho, menu) continua na tela.',
arq:[{n:'app/(private)/professor/error.tsx', c:`"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErroProfessor({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("área do professor:", error); }, [error]);
  return (
    <main className="mx-auto max-w-md space-y-3 p-8">
      <h1 className="text-xl font-bold">Não foi possível carregar esta tela do professor</h1>
      <div className="flex gap-2">
        <button onClick={reset} className="rounded border px-3 py-1">Tentar de novo</button>
        <Link href="/professor" className="rounded border px-3 py-1">Voltar às notas</Link>
      </div>
    </main>
  );
}
`},{n:'app/(private)/professor/relatorio/page.tsx', c:`// Simula uma falha só nesta tela
export default async function Relatorio() {
  throw new Error("relatório: tempo esgotado");
}
`},{n:'app/(private)/professor/page.tsx', c:`import Link from "next/link";

export default function Professor() {
  return <main className="p-8"><Link className="text-blue-700 underline" href="/professor/relatorio">Abrir o relatório (falha)</Link></main>;
}
`},{n:'app/error.tsx', c:ERRO24},{n:'app/page.tsx', c:`import Link from "next/link";

export default function Inicio() {
  return <main className="p-8"><Link className="text-blue-700 underline" href="/professor">Área do professor</Link></main>;
}
`},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]}
],
desafio:{titulo:'Página de status', rota:'/status', abrir:'services/saude.ts',
enun:`<p>A coordenação quer uma página pública <code>/status</code> com a versão, o ambiente e o estado do banco, e a API de saúde deve dizer exatamente o mesmo.</p>
<p>Crie <code>services/saude.ts</code> com <code>verificarSaude()</code>, que devolve <code>{ status, banco, versao, ambiente }</code> (ambiente: <code>process.env.VERCEL_ENV ?? "local"</code>). A rota <code>/api/saude</code> e a página <code>/status</code> passam a usá-la. Na página: <code>#versao</code>, <code>#ambiente</code> e <code>#banco</code>, com o título <b>Status</b>. Acrescente <code>/status</code> ao sitemap.</p>`,
arquivos:Object.assign({}, D24_BASE, {'services/saude.ts':`// Desafio: verificarSaude() usada pela API e pela página /status\n`, 'app/status/page.tsx':PAG_STATUS_INI}),
sol:Object.assign({}, D24_BASE, {'services/saude.ts':SERV_SAUDE, 'app/api/saude/route.ts':ROTA_SAUDE_D, 'app/status/page.tsx':PAG_STATUS, 'app/sitemap.ts':SITEMAP24(`
    { url: siteUrl + "/status", changeFrequency: "daily", priority: 0.3 },`)}),
req:[
{t:'Uma verificação para os dois', check: async t => { let s; try { s = await t.acao('services/saude.ts', 'verificarSaude'); } catch (e) { return t.ok(false, 'services/saude.ts deve exportar verificarSaude(): ' + e.message); } const usa = /verificarSaude/.test(t.fonte('app/api/saude/route.ts')) && /verificarSaude/.test(t.fonte('app/status/page.tsx')); return t.ok(s && s.status === 'ok' && s.banco === 'ok' && s.versao === '8.0.0' && s.ambiente === 'local' && usa, 'verificarSaude() devolveu ' + JSON.stringify(s) + (usa ? '' : '; a rota e a página devem usá-la.')); }},
{t:'A API continua igual', check: async t => { const r = await t.pedir('/api/saude'); await t.sql('revoke select on cursos from anon, authenticated'); const f = await t.pedir('/api/saude'); await t.sql('grant select on cursos to anon, authenticated'); return t.ok(r.status === 200 && r.json && r.json.ambiente === 'local' && /no-store/.test(r.headers['cache-control'] || '') && f.status === 503, 'Normal: ' + r.status + ' ' + r.corpo + ' · banco fora: ' + f.status); }},
{t:'A página mostra o status', check: async t => { t.limparCookies(); await t.ir('/status'); await t.esperar(() => t.$('#versao'), 4000); const v = k => (t.$('#' + k) || {}).textContent; return t.ok(v('versao') === '8.0.0' && v('ambiente') === 'local' && v('banco') === 'ok', 'Sem login, /status deve mostrar 8.0.0, local e ok (veio ' + [v('versao'), v('ambiente'), v('banco')].join(', ') + ').'); }},
{t:'Título da aba', check: async t => { await t.ir('/status'); return t.ok(t.titulo() === 'Status · Portal Acadêmico', 'O título é "' + t.titulo() + '".'); }},
{t:'No sitemap', check: async t => { const s = await t.pedir('/sitemap.xml'); return t.ok(/<loc>http:\/\/localhost:3000\/status<\/loc>/.test(s.corpo) && /<loc>http:\/\/localhost:3000\/entrar<\/loc>/.test(s.corpo), 'O sitemap deve ter /status (e manter / e /entrar).'); }}
]},
projeto:{versao:'V8.0',
intro:`<p>Fecha a <b>V8.0</b> e o curso: o Portal Acadêmico no ar, com CI, documentação e pronto para a apresentação da <b>AV6</b> (projeto final, 25%).</p>`,
lab:{rota:'/api/saude', arquivos:ARQS({'src/repositories/notas.ts':REPO_NOTAS, 'src/services/boletim.ts':SERV_BOLETIM, 'src/utils/notas.ts':UTIL_NOTAS, 'src/lib/supabase/proxy.ts':SUPA_PROXY, 'src/proxy.ts':PROXY20, 'src/app/(private)/aluno/page.tsx':AREA_PAGE('aluno', 'Área do aluno'), 'src/lib/env.ts':LIB_ENV, 'src/lib/supabase/server.ts':SUPA_SERVER24, 'src/app/api/saude/route.ts':ROTA_SAUDE, 'src/app/error.tsx':ERRO24, 'src/app/not-found.tsx':NAO_ENCONTRADA24, 'src/app/layout.tsx':LAYOUT24, 'src/app/robots.ts':ROBOTS24, 'src/app/sitemap.ts':SITEMAP24(''), 'src/app/page.tsx':INICIO20, 'src/app/entrar/page.tsx':PAG_ENTRAR, 'src/components/FormAuth.tsx':FORM_AUTH, 'src/app/actions/auth.ts':ACOES_AUTH, 'src/lib/perfil.ts':LIB_PERFIL(true), 'src/types/database.ts':DB22, '.env.local':ENV24, 'README.md':README24, '.github/workflows/ci.yml':CI24}).concat(ARQS(MIGS_U6))},
passos:[
{t:'Prepare o código', arq:[{n:'src/app/(private)/aluno/boletim/page.tsx', c:BOLETIM24},{n:'src/lib/env.ts', c:LIB_ENV},{n:'src/lib/supabase/server.ts', c:SUPA_SERVER24},{n:'src/app/api/saude/route.ts', c:ROTA_SAUDE},{n:'src/app/error.tsx', c:ERRO24},{n:'src/app/not-found.tsx', c:NAO_ENCONTRADA24},{n:'src/app/layout.tsx', c:LAYOUT24},{n:'src/app/robots.ts', c:ROBOTS24},{n:'src/app/sitemap.ts', c:SITEMAP24('')},{n:'.env.example', c:ENV_EXEMPLO}], cmd:`npm run build
npm run start   # abra http://localhost:3000/api/saude`},
{t:'Supabase na nuvem', d:'<p>Em <a href="https://supabase.com/dashboard" target="_blank">supabase.com/dashboard</a>, <b>New project</b> (região São Paulo, guarde a senha do banco).</p>', cmd:`npx supabase login
npx supabase link --project-ref <id-do-projeto>
npx supabase db push`, depois:'<p>Em <b>Authentication → Users → Add user</b>, crie o usuário da coordenação; no <b>SQL Editor</b>, <code>update perfis set papel = \'coordenador\' where id = \'&lt;id&gt;\';</code>. Copie a URL e as chaves em <b>Project Settings → API Keys</b>.</p>'},
{t:'Projeto no Vercel', d:'<p>Em <a href="https://vercel.com/new" target="_blank">vercel.com/new</a>, importe o repositório <code>academico-web</code> do GitHub. O Vercel reconhece o Next.js. Antes de <b>Deploy</b>, em <b>Environment Variables</b>:</p>', arq:[{n:'Environment Variables (Production e Preview)', c:`NEXT_PUBLIC_SUPABASE_URL=https://<id-do-projeto>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
NEXT_PUBLIC_SITE_URL=https://academico-web.vercel.app
NEXT_PUBLIC_APP_VERSION=8.0.0`}], depois:'<p>Depois do primeiro deploy, abra <code>https://&lt;seu-projeto&gt;.vercel.app/api/saude</code>: <code>{"status":"ok"}</code>.</p>'},
{t:'Auth com as URLs de produção', d:'<p>No Supabase, <b>Authentication → URL Configuration</b>: <b>Site URL</b> = <code>https://academico-web.vercel.app</code>; em <b>Redirect URLs</b>, <code>https://academico-web.vercel.app/**</code> e <code>https://*-&lt;seu-time&gt;.vercel.app/**</code> (previews). Teste: cadastro novo, e-mail de confirmação, login com cada perfil.</p>'},
{t:'CI e README', arq:[{n:'.github/workflows/ci.yml', c:CI24},{n:'README.md', c:README24}], cmd:`git add .
git commit -m "Aula 24: CI, README e preparação para produção"
git push`, depois:'<p>No GitHub, aba <b>Actions</b>: o CI roda. Em <b>Settings → Branches → Add rule</b> para a <code>main</code>, marque <b>Require status checks to pass</b> com o job <code>qualidade</code>.</p>'},
{t:'Fluxo com preview', cmd:`git switch -c ajuste-rodape
# faça uma mudança pequena
git commit -am "Rodapé com a versão"
git push -u origin ajuste-rodape`, depois:'<p>Abra o pull request: o CI roda e o Vercel comenta com a URL de preview. Confira, faça o merge e veja a produção atualizar. Em <b>Deployments</b>, experimente o <b>Instant Rollback</b>.</p>'},
{t:'Rubrica da AV6 (projeto final · 25%)', d:`<p>Nota de 0 a 10, convertida no peso da AV6. Em cada critério: <b>completo</b> vale a pontuação inteira, <b>parcial</b> metade, <b>ausente</b> zero. A banca confere tudo na URL de produção e no repositório.</p>
<table class="cmp"><tr><th>Critério</th><th>Pts</th><th>Completo</th><th>Parcial</th></tr>
<tr><td><b>1. Funcionalidades por perfil</b></td><td>2,5</td><td>Coordenação (alunos, turmas, matrículas, promoção de professor), professor (notas, materiais, avisos, desempenho) e aluno (boletim, materiais, avisos ao vivo) funcionando ponta a ponta</td><td>Um perfil incompleto ou um fluxo quebrado</td></tr>
<tr><td><b>2. Segurança</b></td><td>2,0</td><td>RLS ligado em todas as tabelas com políticas por perfil; políticas no Storage; proxy e <code>exigirPerfil</code>; chave secreta só no servidor; Security Advisor sem alertas</td><td>Políticas genéricas (só "logado") ou alertas no Advisor</td></tr>
<tr><td><b>3. Arquitetura e código</b></td><td>1,5</td><td>Rotas, services e repositories separados; tipos gerados do banco; regras sem duplicação; <code>npm run lint</code> sem erros</td><td>Regras ainda espalhadas nas páginas ou avisos de lint em quantidade</td></tr>
<tr><td><b>4. Testes e CI</b></td><td>1,5</td><td>Vitest nos services (com dublê), pelo menos um teste Playwright do login e CI verde no último commit</td><td>Só testes unitários, ou CI vermelho</td></tr>
<tr><td><b>5. Produção</b></td><td>1,5</td><td>Deploy no Vercel no ar; variáveis validadas; <code>/api/saude</code> ok; <code>error.tsx</code> e <code>not-found.tsx</code>; e-mails do Auth abrindo no domínio de produção</td><td>No ar, mas com algum desses itens faltando</td></tr>
<tr><td><b>6. Documentação e apresentação</b></td><td>1,0</td><td>README completo, <code>.env.example</code>, tags das versões; apresentação em até 10 min, com respostas seguras às perguntas da banca</td><td>README incompleto ou apresentação sem a demonstração por perfil</td></tr>
<tr><td><b>Total</b></td><td><b>10</b></td><td colspan="2"></td></tr></table>
<div class="free"><b>Zeram o critério 2:</b> chave secreta no código do navegador ou no Git, ou uma tabela com dados de alunos sem RLS. <b>Site fora do ar na hora:</b> a demonstração pode ser local, com metade dos pontos do critério 5.</div>`},
{t:'Feche a V8.0 e entregue a AV6', cmd:`npm run lint
npm run test:run
npm run build
git tag v8.0
git tag av6
git push --follow-tags`, depois:'<p>Entregue o link de produção e o do repositório. Ensaie a apresentação com o roteiro dos slides (10 minutos).</p>'}
],
checklist:['<code>lerEnv</code> validando as variáveis e <code>.env.example</code> no Git','<code>/api/saude</code> com 200/503 e <code>no-store</code>','<code>error.tsx</code> e <code>not-found.tsx</code> sem expor detalhes internos','Metadata com template, <code>robots.ts</code> e <code>sitemap.ts</code>','Migrations aplicadas no Supabase da nuvem e Auth com as URLs de produção','Deploy no Vercel com as variáveis em Production e Preview','CI verde (lint, testes, build) e regra de proteção da <code>main</code>','README com link, como rodar, variáveis e deploy; tags <code>v8.0</code> e <code>av6</code>','Autoavaliação feita com a rubrica da AV6'],
commit:`git add .
git commit -m "Aula 24: Portal Acadêmico em produção"
git push`}
});
