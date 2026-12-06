/* Aula 16 — Proxies e integração de serviços */
const ENV_INSEGURO = `API_URL=http://localhost:3001
# ⚠ Com NEXT_PUBLIC_, esta chave vai parar no JavaScript do navegador.
NEXT_PUBLIC_MENSAGERIA_API_KEY=chave-secreta-portal
`;
const ENV_SEGURO = `API_URL=http://localhost:3001
# Sem NEXT_PUBLIC_: só o servidor enxerga.
MENSAGERIA_API_KEY=chave-secreta-portal
`;
const ACAO_ENTRAR = `"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Login simulado até a aula 20: guarda o perfil num cookie httpOnly.
export async function entrar(formData: FormData) {
  const perfil = String(formData.get("perfil") ?? "aluno");
  const de = String(formData.get("de") || "/");
  (await cookies()).set("perfil", perfil, { httpOnly: true, path: "/" });
  // Só aceita caminhos internos: evita mandar o usuário para outro site (open redirect).
  redirect(de.startsWith("/") && !de.startsWith("//") ? de : "/");
}

export async function sair() {
  (await cookies()).delete("perfil");
  redirect("/");
}
`;
const PAGINA_ENTRAR = `import { entrar } from "@/app/actions/sessao";

export default async function Entrar({ searchParams }: PageProps<"/entrar">) {
  const { de } = await searchParams;
  return (
    <main className="mx-auto max-w-sm space-y-4 p-8">
      <h1 className="text-2xl font-bold">Entrar no Portal</h1>
      {typeof de === "string" && <p className="text-sm text-slate-600">Entre para acessar <code>{de}</code>.</p>}
      <form action={entrar} className="space-y-3 rounded-xl bg-white p-4 shadow-sm">
        <input type="hidden" name="de" value={typeof de === "string" ? de : "/"} />
        <select id="perfil-login" name="perfil" className="w-full rounded-lg border px-3 py-2">
          <option value="aluno">Aluno</option>
          <option value="professor">Professor</option>
          <option value="coordenador">Coordenador</option>
        </select>
        <button className="w-full rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">Entrar</button>
      </form>
    </main>
  );
}
`;
const PAGINA_INICIO_16 = `import Link from "next/link";

export default function Inicio() {
  return (
    <main className="mx-auto max-w-md space-y-3 p-8">
      <h1 className="text-2xl font-bold">Portal Acadêmico</h1>
      <nav className="flex flex-col gap-2">
        <Link href="/professor/turmas" className="text-blue-700 underline">Área do professor</Link>
        <Link href="/aluno/boletim" className="text-blue-700 underline">Boletim</Link>
        <Link href="/entrar" className="text-blue-700 underline">Entrar</Link>
      </nav>
    </main>
  );
}
`;
const BOLETIM_SIMPLES = `export default function Boletim() {
  return <main className="p-8"><h1 className="text-2xl font-bold">Boletim</h1></main>;
}
`;
const MURAL_RAPIDO = `"use client";

import { useEffect, useState } from "react";
import type { Aviso } from "@/types/api";

export function MuralRapido() {
  const [avisos, setAvisos] = useState<Aviso[] | null>(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    // Endereço do próprio Portal: o next.config.ts repassa /portal-api/... para a API de dados.
    fetch("/portal-api/avisos?_sort=-data&_limit=3")
      .then((r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(setAvisos)
      .catch((e: Error) => setErro(\`Mural indisponível (\${e.message}).\`));
  }, []);

  return (
    <section className="rounded-xl bg-white p-4 shadow-sm">
      <h2 className="mb-2 font-semibold">Últimos avisos</h2>
      {erro && <p className="text-sm text-red-600">{erro}</p>}
      {!avisos && !erro && <p className="text-sm text-slate-500">Carregando…</p>}
      <ul className="space-y-1 text-sm">{avisos?.map((a) => <li key={a.id} className="aviso">{a.titulo}</li>)}</ul>
    </section>
  );
}
`;
const ENVIAR_SMS = (bff) => `"use client";

import { useState } from "react";

export function EnviarSms() {
  const [para, setPara] = useState("81999990000");
  const [texto, setTexto] = useState("");
  const [status, setStatus] = useState("");

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setStatus("Enviando…");
    try {
${bff ? `      // O navegador só conhece o Portal. A chave e o endereço da API externa ficam no servidor (BFF).
      const res = await fetch("/api/mensagens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ para, texto }),
      });` : `      // ⚠ Chama a API externa direto do navegador, com a chave exposta.
      const res = await fetch("https://api.mensageria.dev/v1/mensagens", {
        method: "POST",
        headers: {
          Authorization: \`Bearer \${process.env.NEXT_PUBLIC_MENSAGERIA_API_KEY}\`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ para, texto }),
      });`}
      const dados: { id?: string; erro?: string } = await res.json();
      setStatus(res.ok ? \`Mensagem enviada (\${dados.id})\` : (dados.erro ?? "Não foi possível enviar."));
    } catch {
      setStatus("Falha de rede: veja o Console.");
    }
  }

  return (
    <form onSubmit={enviar} className="space-y-2 rounded-xl bg-white p-4 shadow-sm">
      <h2 className="font-semibold">Avisar a turma por SMS</h2>
      <div className="flex gap-2">
        <input id="para" value={para} onChange={(e) => setPara(e.target.value)} className="w-40 rounded-lg border px-3 py-2" />
        <input id="texto" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Mensagem" className="flex-1 rounded-lg border px-3 py-2" />
        <button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">Enviar SMS</button>
      </div>
      {status && <p id="status" className="text-sm">{status}</p>}
    </form>
  );
}
`;
const PAGINA_PROF_16 = `import { cookies } from "next/headers";
import { sair } from "@/app/actions/sessao";
import { MuralRapido } from "@/components/MuralRapido";
import { EnviarSms } from "@/components/EnviarSms";

export default async function MinhasTurmas() {
  const perfil = (await cookies()).get("perfil")?.value ?? "visitante";

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <header className="flex items-center gap-3">
        <h1 className="mr-auto text-2xl font-bold">Minhas turmas</h1>
        <span className="text-sm">Perfil: <b id="perfil">{perfil}</b></span>
        <form action={sair}><button className="rounded border px-2 py-1 text-sm">Sair</button></form>
      </header>
      <MuralRapido />
      <EnviarSms />
    </main>
  );
}
`;
const NEXT_CONFIG_16 = `import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,

  // Endereços antigos: o navegador é mandado para o novo (a URL muda).
  async redirects() {
    return [
      { source: "/boletim", destination: "/aluno/boletim", permanent: false },
      { source: "/prof/:caminho*", destination: "/professor/:caminho*", permanent: true },
    ];
  },

  // Proxy reverso: o navegador fala com /portal-api e o Next repassa para a API de dados (a URL não muda).
  async rewrites() {
    return [{ source: "/portal-api/:caminho*", destination: \`\${process.env.API_URL}/:caminho*\` }];
  },
};

export default nextConfig;
`;
const PROXY_16 = `import { NextResponse, type NextRequest } from "next/server";

// Roda antes das rotas que o matcher indicar, no servidor.
export function proxy(request: NextRequest) {
  const perfil = request.cookies.get("perfil")?.value;

  if (perfil !== "professor") {
    const entrar = new URL("/entrar", request.url);
    entrar.searchParams.set("de", request.nextUrl.pathname);
    return NextResponse.redirect(entrar);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/professor/:path*"],
};
`;
const LIB_MENSAGERIA = `import "server-only";

const BASE = "https://api.mensageria.dev/v1";

// Único lugar do projeto que conhece a chave. Nunca vai para o navegador.
function cabecalhos() {
  const chave = process.env.MENSAGERIA_API_KEY;
  if (!chave) throw new Error("Defina MENSAGERIA_API_KEY no .env.local");
  return { Authorization: \`Bearer \${chave}\`, "Content-Type": "application/json" };
}

export async function enviarSms(para: string, texto: string) {
  const res = await fetch(\`\${BASE}/mensagens\`, { method: "POST", headers: cabecalhos(), body: JSON.stringify({ para, texto }) });
  if (!res.ok) throw new Error(\`Mensageria respondeu \${res.status}\`);
  return (await res.json()) as { id: string; status: string };
}

export async function consultarSaldo() {
  const res = await fetch(\`\${BASE}/saldo\`, { headers: cabecalhos() });
  if (!res.ok) throw new Error(\`Mensageria respondeu \${res.status}\`);
  return (await res.json()) as { creditos: number; plano: string };
}

export async function listarEnviadas() {
  const res = await fetch(\`\${BASE}/mensagens\`, { headers: cabecalhos() });
  if (!res.ok) throw new Error(\`Mensageria respondeu \${res.status}\`);
  return (await res.json()) as { id: string; para: string; texto: string; status: string }[];
}
`;
const ROTA_MENSAGENS = `import { z } from "zod";
import type { NextRequest } from "next/server";
import { enviarSms } from "@/lib/mensageria";

const smsSchema = z.object({
  para: z.string().regex(/^\\d{10,11}$/, "Telefone com DDD, só números."),
  texto: z.string().trim().min(3, "Escreva a mensagem.").max(160, "Até 160 caracteres."),
});

// BFF: o navegador chama o Portal; o Portal chama a API externa com a chave.
export async function POST(request: NextRequest) {
  if (request.cookies.get("perfil")?.value !== "professor") {
    return Response.json({ erro: "Apenas professores enviam mensagens." }, { status: 403 });
  }

  const r = smsSchema.safeParse(await request.json().catch(() => null));
  if (!r.success) {
    return Response.json({ erro: "Dados inválidos.", campos: z.flattenError(r.error).fieldErrors }, { status: 422 });
  }

  try {
    const msg = await enviarSms(r.data.para, r.data.texto);
    return Response.json({ id: msg.id, status: msg.status }, { status: 201 });
  } catch (e) {
    console.error(e); // o detalhe fica no log do servidor
    return Response.json({ erro: "O serviço de mensagens falhou." }, { status: 502 });
  }
}
`;
const OF16_BASE = {'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'types/api.ts':TIPOS_API, 'app/page.tsx':PAGINA_INICIO_16, 'app/entrar/page.tsx':PAGINA_ENTRAR, 'app/actions/sessao.ts':ACAO_ENTRAR, 'app/(private)/aluno/boletim/page.tsx':BOLETIM_SIMPLES, 'app/(private)/professor/turmas/page.tsx':PAGINA_PROF_16, 'components/MuralRapido.tsx':MURAL_RAPIDO};

/* desafio */
const PAGINA_MENSAGENS_INI = `// Mostre o saldo e as mensagens enviadas, buscando pelo servidor (lib/mensageria.ts).
export default function Mensagens() {
  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Mensagens</h1>
    </main>
  );
}
`;
const PAGINA_MENSAGENS_SOL = `import { consultarSaldo, listarEnviadas } from "@/lib/mensageria";

export default async function Mensagens() {
  // Server Component: chama a lib direto, sem passar pela própria API.
  const [saldo, enviadas] = await Promise.all([consultarSaldo(), listarEnviadas()]);

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Mensagens</h1>
      <p id="saldo" className="rounded-xl bg-white p-4 shadow-sm">{saldo.creditos} créditos · plano {saldo.plano}</p>
      {enviadas.length === 0 ? <p className="text-slate-500">Nenhuma mensagem enviada.</p> : (
        <ul className="space-y-1">{enviadas.map((m) => <li key={m.id}>{m.para}: {m.texto}</li>)}</ul>
      )}
    </main>
  );
}
`;
const ROTA_SALDO = `import { consultarSaldo } from "@/lib/mensageria";

// GET /api/mensagens/saldo — o proxy.ts já barrou quem não é professor.
export async function GET() {
  try {
    const { creditos } = await consultarSaldo();
    return Response.json({ creditos });
  } catch (e) {
    console.error(e);
    return Response.json({ erro: "O serviço de mensagens falhou." }, { status: 502 });
  }
}
`;
const PROXY_DESAFIO = `import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const professor = request.cookies.get("perfil")?.value === "professor";
  if (professor) return NextResponse.next();

  // API: responde 401 em JSON. Página: manda para o login.
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ erro: "Faça login como professor." }, { status: 401 });
  }
  const entrar = new URL("/entrar", request.url);
  entrar.searchParams.set("de", request.nextUrl.pathname);
  return NextResponse.redirect(entrar);
}

export const config = {
  matcher: ["/professor/:path*", "/api/mensagens/:path*"],
};
`;

MODS.push({
id:'proxies', n:16, u:4, curto:'Proxies e BFF',
titulo:'Proxies e integração de serviços',
sub:'proxy.ts, rewrites, redirects, CORS, BFF, proxy reverso e proteção de credenciais',
slides:[
{t:'Como intermediar requisições?', h:`
<div class="problema"><b>O problema</b>A coordenação quer avisar as turmas por SMS. O serviço de mensagens exige uma chave secreta e <b>não aceita chamadas do navegador</b>. Ao mesmo tempo, as páginas do professor abrem para qualquer um que digite o endereço, e o endereço da API de dados está espalhado pelo código do cliente.</div>
<p class="lead">O Next pode ficar <b>no meio do caminho</b>: barrar ou desviar requisições antes de qualquer página (<code>proxy.ts</code>), repassar endereços (<i>rewrites</i> e <i>redirects</i>) e falar com serviços externos em nome do navegador (<b>BFF</b>).</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>proteger rotas com <code>proxy.ts</code> e um <code>matcher</code>;</li>
<li>configurar <code>redirects</code> e <code>rewrites</code> (proxy reverso) no <code>next.config.ts</code>;</li>
<li>entender por que o navegador bloqueia com CORS e como resolver sem expor nada;</li>
<li>montar um BFF que guarda a chave da API externa no servidor.</li></ul></div>`},
{t:'proxy.ts: antes de tudo', rota:'/painel', h:`
<p class="lead">O arquivo <code>proxy.ts</code> na raiz (ou em <code>src/</code>) roda no servidor <b>antes</b> de cada requisição que casar com o <code>matcher</code>: páginas, APIs, tudo. No Next 16 ele substitui o antigo <code>middleware.ts</code>.</p>
<table class="cmp"><tr><th>Ele pode</th><th>Com</th></tr>
<tr><td>Deixar passar</td><td><code>NextResponse.next()</code></td></tr>
<tr><td>Mandar para outra URL</td><td><code>NextResponse.redirect(new URL("/entrar", request.url))</code></td></tr>
<tr><td>Servir outra rota sem mudar a URL</td><td><code>NextResponse.rewrite(new URL("/manutencao", request.url))</code></td></tr>
<tr><td>Responder direto</td><td><code>NextResponse.json({ erro }, { status: 401 })</code></td></tr>
<tr><td>Ler e gravar cookies e cabeçalhos</td><td><code>request.cookies</code>, <code>resposta.cookies.set(...)</code></td></tr></table>
<div class="free">No exemplo, tente abrir <b>/painel</b>: o Console mostra a linha do <code>proxy.ts</code> e você vai parar em <b>/entrar</b>.</div>`,
arq:[{n:'proxy.ts', c:`import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  if (!request.cookies.get("perfil")) {
    return NextResponse.redirect(new URL("/entrar", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/painel/:path*"] };
`},{n:'app/painel/page.tsx', c:`import { cookies } from "next/headers";

export default async function Painel() {
  const perfil = (await cookies()).get("perfil")?.value;
  return <main className="p-8"><h1 className="text-2xl font-bold">Painel ({perfil})</h1></main>;
}
`},{n:'app/entrar/page.tsx', c:`import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default function Entrar() {
  async function entrar() {
    "use server";
    (await cookies()).set("perfil", "coordenador", { httpOnly: true });
    redirect("/painel");
  }
  return (
    <main className="p-8">
      <form action={entrar}><button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">Entrar como coordenador</button></form>
    </main>
  );
}
`},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'O matcher', h:`
<pre class="t">export const config = {
  matcher: [
    "/professor/:path*",        // /professor e tudo abaixo
    "/api/mensagens/:path*",
    // ou: tudo, menos arquivos estáticos
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};</pre>
<div class="cards">
<div class="card"><b>Por que limitar</b>O proxy roda em <b>toda</b> requisição que casar, inclusive imagens e scripts. Quanto menos, mais rápido.</div>
<div class="card"><b>Seja rápido</b>Leia cookie, decida, siga. Nada de buscar no banco a cada requisição.</div>
<div class="card"><b><code>:path*</code></b>Zero ou mais segmentos. <code>:path+</code> exige pelo menos um.</div>
</div>`},
{t:'Redirects e rewrites', rota:'/', h:`
<table class="cmp"><tr><th></th><th>redirect</th><th>rewrite</th></tr>
<tr><td>A URL na barra</td><td>Muda</td><td>Continua a mesma</td></tr>
<tr><td>Quem busca o novo endereço</td><td>O navegador, numa segunda requisição (307/308)</td><td>O servidor, por trás</td></tr>
<tr><td>Uso típico</td><td>Endereço antigo → novo; <code>/boletim</code> → <code>/aluno/boletim</code></td><td><b>Proxy reverso</b>: <code>/portal-api/*</code> → API de dados</td></tr>
<tr><td>Onde</td><td><code>redirects()</code> no <code>next.config.ts</code> ou <code>NextResponse.redirect</code></td><td><code>rewrites()</code> ou <code>NextResponse.rewrite</code></td></tr></table>
<div class="free"><code>permanent: true</code> (308) fica guardado no navegador e nos buscadores: use só quando a mudança for definitiva.</div>`,
arq:[{n:'next.config.ts', c:`import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/sobre-nos", destination: "/sobre", permanent: true }];
  },
  async rewrites() {
    return [{ source: "/dados/:caminho*", destination: \`\${process.env.API_URL}/:caminho*\` }];
  },
};

export default nextConfig;
`},{n:'app/page.tsx', c:`"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function Pagina() {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    // O navegador só vê /dados/cursos, no mesmo domínio. Quem fala com a API é o Next.
    fetch("/dados/cursos").then((r) => r.json()).then((c: unknown[]) => setN(c.length));
  }, []);
  return (
    <main className="space-y-2 p-8">
      <p>{n === null ? "Buscando…" : \`\${n} cursos\`}</p>
      <Link href="/sobre-nos" className="text-blue-700 underline">/sobre-nos (endereço antigo)</Link>
    </main>
  );
}
`},{n:'app/sobre/page.tsx', c:`export default function Sobre() {
  return <main className="p-8"><h1 className="text-2xl font-bold">Sobre o Portal</h1></main>;
}
`},{n:'.env.local', c:ENV_LOCAL},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'CORS: por que o navegador bloqueia', rota:'/', h:`
<p class="lead">Por segurança, um script de <code>http://localhost:3000</code> só lê respostas de <b>outra origem</b> (outro domínio, porta ou protocolo) se o servidor de lá permitir, com o cabeçalho <code>Access-Control-Allow-Origin</code>. Isso é a política de mesma origem; o mecanismo de liberação se chama <b>CORS</b>.</p>
<div class="cards">
<div class="card"><b>É coisa do navegador</b>Servidor chamando servidor não tem CORS. Por isso o mesmo <code>fetch</code> funciona num Route Handler e falha num Client Component.</div>
<div class="card"><b>Preflight</b>Com cabeçalhos como <code>Authorization</code>, o navegador pergunta antes com um <code>OPTIONS</code>. Sem resposta permitindo, o pedido de verdade nem sai.</div>
<div class="card"><b>Não é a solução certa aqui</b>Mesmo se a API liberasse CORS, a chave teria de estar no navegador. O caminho é o servidor fazer a chamada.</div>
</div>
<div class="free">No exemplo, clique no botão e veja o erro no Console e a linha "falhou" na aba Rede.</div>`,
arq:[{n:'app/page.tsx', c:`"use client";

import { useState } from "react";

export default function Pagina() {
  const [saida, setSaida] = useState("");
  async function tentar() {
    try {
      const res = await fetch("https://api.mensageria.dev/v1/saldo", { headers: { Authorization: "Bearer qualquer" } });
      setSaida("Status " + res.status);
    } catch (e) {
      setSaida("O navegador bloqueou: " + (e as Error).message);
    }
  }
  return (
    <main className="space-y-3 p-8">
      <button onClick={tentar} className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">Chamar a API de mensagens pelo navegador</button>
      <p>{saida}</p>
    </main>
  );
}
`},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'BFF: Backend for Frontend', h:`
<div class="fluxo"><div><b>Navegador</b><code>POST /api/mensagens</code><br>sem chave, mesma origem</div><span>→</span><div><b>Route Handler</b>confere o perfil, valida com Zod</div><span>→</span><div><b>lib/mensageria.ts</b><code>server-only</code> + <code>MENSAGERIA_API_KEY</code></div><span>→</span><div><b>API externa</b><code>api.mensageria.dev</code></div></div>
<table class="cmp"><tr><th>Ganho</th><th>Como</th></tr>
<tr><td>Segredo protegido</td><td>A chave só existe no servidor</td></tr>
<tr><td>Sem CORS</td><td>O navegador só fala com o próprio Portal</td></tr>
<tr><td>Contrato próprio</td><td>A tela recebe <code>{ id, status }</code>; se trocar de fornecedor, só o <code>lib/</code> muda</td></tr>
<tr><td>Regras e limites</td><td>Quem pode enviar, tamanho da mensagem, quantas por minuto</td></tr></table>
<div class="free">O BFF pode ser um Route Handler (a tela faz <code>fetch</code>) ou uma Server Action (a tela chama a função). Os dois guardam o segredo do mesmo jeito.</div>`},
{t:'Credenciais: regras de ouro', h:`
<div class="cards">
<div class="card"><b>1. <code>.env.local</code> fora do Git</b>Já está no <code>.gitignore</code> do create-next-app. Documente os nomes no <code>.env.example</code>, sem os valores.</div>
<div class="card"><b>2. Sem <code>NEXT_PUBLIC_</code></b>Tudo que tem o prefixo é copiado para o JavaScript do navegador, que qualquer um baixa.</div>
<div class="card"><b>3. Um lugar só</b>A chave é lida em um arquivo com <code>import "server-only"</code>.</div>
<div class="card"><b>4. Nunca no log nem na resposta</b>Erros do fornecedor ficam no <code>console.error</code> do servidor; o cliente recebe uma mensagem genérica (502).</div>
<div class="card"><b>5. Vazou? Troque</b>Gere uma chave nova no fornecedor e revogue a antiga. Apagar do Git não basta: o histórico guarda.</div>
<div class="card"><b>6. Em produção</b>As variáveis são cadastradas no painel da hospedagem (Vercel, aula 24).</div>
</div>`},
{t:'O proxy não é a única tranca', h:`
<p class="lead">Em março de 2025 uma falha no Next.js (CVE-2025-29927) permitia pular o <code>middleware</code> com um cabeçalho forjado. Quem conferia permissão <b>só</b> ali ficou exposto.</p>
<table class="cmp"><tr><th>Camada</th><th>O que confere</th></tr>
<tr><td><code>proxy.ts</code></td><td>Primeira barreira, rápida: tem cookie de sessão? Senão, <code>/entrar</code></td></tr>
<tr><td>Route Handler / Server Action</td><td>De novo: este usuário pode fazer esta operação?</td></tr>
<tr><td>Banco (aula 21)</td><td>Row Level Security: o banco recusa linhas que não são do usuário</td></tr></table>
<div class="free">Defesa em profundidade: cada camada assume que a anterior pode falhar. Por isso o BFF de mensagens confere o perfil mesmo com o <code>proxy.ts</code> na frente.</div>`},
{t:'Quando a sua API é chamada por outro site', h:`
<p>Se um sistema parceiro, num domínio próprio, precisar chamar <code>/api/turmas</code> pelo navegador, a <b>sua</b> API é que libera o CORS, só para a origem conhecida:</p>
<pre class="t">const ORIGEM = "https://parceiro.profjon.com.br";
const cors = {
  "Access-Control-Allow-Origin": ORIGEM,
  "Access-Control-Allow-Methods": "GET, POST",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {           // responde o preflight
  return new Response(null, { status: 204, headers: cors });
}

export async function GET() {
  return Response.json(await listarTurmas(), { headers: cors });
}</pre>
<div class="free"><code>Access-Control-Allow-Origin: *</code> só faz sentido em API pública, sem login e sem dados pessoais.</div>`}
],
resumo:['<code>proxy.ts</code> (ex-middleware) roda antes das rotas do <code>matcher</code> e pode seguir, redirecionar, reescrever ou responder.','<code>redirect</code> muda a URL (307/308); <code>rewrite</code> mantém a URL e busca por trás (proxy reverso).','CORS é uma proteção do navegador: servidor chamando servidor não é afetado.','BFF: o navegador fala com o Portal; o Portal fala com a API externa usando a chave guardada no servidor.','Chaves ficam no <code>.env.local</code>, sem <code>NEXT_PUBLIC_</code>, lidas num arquivo <code>server-only</code>.','Defesa em profundidade: o proxy é a primeira barreira, não a única.'],
oficinaIntro:`<p>A área do professor está aberta para qualquer um, o mural não carrega e o envio de SMS falha com erro de CORS (abra o Console), expondo a chave. Coloque o Next no meio: proxy de autenticação, redirects, proxy reverso e um BFF. A tela <b>/entrar</b> e a action de login já estão prontas.</p>`,
oficina:{rota:'/professor/turmas', abrir:'.env.local', arquivos:Object.assign({}, OF16_BASE, {'.env.local':ENV_INSEGURO, 'next.config.ts':NEXT_CONFIG, 'components/EnviarSms.tsx':ENVIAR_SMS(false)}),
sol:Object.assign({}, OF16_BASE, {'.env.local':ENV_SEGURO, 'next.config.ts':NEXT_CONFIG_16, 'proxy.ts':PROXY_16, 'lib/mensageria.ts':LIB_MENSAGERIA, 'app/api/mensagens/route.ts':ROTA_MENSAGENS, 'components/EnviarSms.tsx':ENVIAR_SMS(true)})},
pratica:[
{t:'Proteja a área do professor', d:'Crie <code>proxy.ts</code> na raiz exportando <code>function proxy(request: NextRequest)</code>: se <code>request.cookies.get("perfil")?.value</code> não for <code>"professor"</code>, devolva <code>NextResponse.redirect(new URL("/entrar", request.url))</code>; senão, <code>NextResponse.next()</code>. Exporte também <code>config = { matcher: ["/professor/:path*"] }</code>.', obs:'Sem o matcher, o proxy rodaria em toda requisição, inclusive no próprio <code>/entrar</code>: um laço de redirecionamentos. Clique em <b>Sair</b> e tente abrir /professor/turmas.',
check: async t => { const f = t.fonte('proxy.ts'); if (!f) return t.ok(false, 'Crie proxy.ts na raiz do projeto.'); if (!/matcher/.test(f)) return t.ok(false, 'Exporte config com matcher no proxy.ts.'); t.limparCookies(); await t.ir('/professor/turmas'); const barrou = t.rota() === '/entrar' && /Entrar no Portal/.test(t.texto()); await t.ir('/'); await t.ir('/aluno/boletim'); const passou = t.servidor.tem(/proxy\.ts GET \/(aluno|\?| →)/); return t.ok(barrou && !passou && t.rota() === '/aluno/boletim', 'Sem cookie, /professor/turmas vai para /entrar; / e /aluno/boletim abrem sem passar pelo proxy.'); }},
{t:'Volte para a página pedida', d:'No redirect, guarde de onde o usuário veio: <code>const entrar = new URL("/entrar", request.url); entrar.searchParams.set("de", request.nextUrl.pathname);</code>. A action de login (já pronta) usa esse <code>de</code>.', obs:'Leia a action <code>entrar</code>: ela só aceita caminhos que começam com <code>/</code>, para ninguém montar um link que leve a outro site.',
check: async t => { t.limparCookies(); await t.ir('/professor/turmas'); if (t.rota() !== '/entrar') return t.ok(false, 'Primeiro faça o proxy redirecionar para /entrar.'); if (!/Entre para acessar/.test(t.texto())) return t.ok(false, 'O redirect precisa levar ?de=/professor/turmas.'); await t.digitar('#perfil-login', 'professor'); await t.enviar('form'); const voltou = await t.esperar(() => t.rota() === '/professor/turmas' && /professor/.test((t.$('#perfil') || {}).textContent || ''), 3000); return t.ok(voltou, 'Depois de entrar como professor, a action leva de volta para /professor/turmas.'); }},
{t:'Redirecione endereços antigos', d:'No <code>next.config.ts</code>, acrescente <code>async redirects()</code> com <code>/boletim</code> → <code>/aluno/boletim</code> (<code>permanent: false</code>) e <code>/prof/:caminho*</code> → <code>/professor/:caminho*</code> (<code>permanent: true</code>).', obs:'O Console mostra o redirect com o status 307 ou 308.',
check: async t => { await t.ir('/boletim'); const a = t.rota() === '/aluno/boletim'; t.definirCookie('perfil', 'professor'); await t.ir('/prof/turmas'); const b = t.rota() === '/professor/turmas'; return t.ok(a && b, '/boletim deve ir para /aluno/boletim e /prof/turmas para /professor/turmas.'); }},
{t:'Monte o proxy reverso', d:'Ainda no <code>next.config.ts</code>, crie <code>async rewrites()</code> com <code>{ source: "/portal-api/:caminho*", destination: \`${process.env.API_URL}/:caminho*\` }</code>.', obs:'O mural passa a carregar. Na aba Rede: o navegador chama <code>/portal-api/avisos</code> e o servidor repassa para <code>localhost:3001</code>.',
check: async t => { t.definirCookie('perfil', 'professor'); await t.ir('/professor/turmas'); const ok = await t.esperar(() => t.$$('li.aviso').length === 3, 4000); const nav = t.rede.ultima(e => !e.servidor && /localhost:3000\/portal-api\/avisos/.test(e.url)); const srv = t.rede.ultima(e => e.servidor && /localhost:3001\/avisos/.test(e.url)); return t.ok(ok && nav && nav.status === 200 && srv, 'O mural mostra 3 avisos: o navegador chama /portal-api/avisos e o servidor busca em localhost:3001.'); }},
{t:'Guarde a chave e crie o BFF', d:'No <code>.env.local</code>, renomeie para <code>MENSAGERIA_API_KEY</code> (sem <code>NEXT_PUBLIC_</code>). Crie <code>lib/mensageria.ts</code> (<code>import "server-only"</code>) com <code>enviarSms(para, texto)</code> e a rota <code>app/api/mensagens/route.ts</code>: o <code>POST</code> valida <code>para</code> (10 ou 11 dígitos) e <code>texto</code> (3 a 160) com Zod (422), chama <code>enviarSms</code> e responde <b>201</b> com <code>{ id, status }</code>.', obs:'A API externa espera <code>Authorization: Bearer &lt;chave&gt;</code> em <code>POST https://api.mensageria.dev/v1/mensagens</code> com <code>{ para, texto }</code>.',
check: async t => { const env = t.fonte('.env.local'); if (/NEXT_PUBLIC_MENSAGERIA/.test(env) || !/^\s*MENSAGERIA_API_KEY\s*=/m.test(env)) return t.ok(false, 'No .env.local, use MENSAGERIA_API_KEY (sem NEXT_PUBLIC_).'); const lib = t.fonte('lib/mensageria.ts'); if (!/^\s*import\s+["']server-only["']/m.test(lib) || !/process\.env\.MENSAGERIA_API_KEY/.test(lib)) return t.ok(false, 'lib/mensageria.ts precisa de import "server-only" e de process.env.MENSAGERIA_API_KEY.'); t.definirCookie('perfil', 'professor'); const P = c => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(c) }); const ok = await t.pedir('/api/mensagens', P({ para: '81999990000', texto: 'Aula de amanhã no laboratório 3' })); const ruim = await t.pedir('/api/mensagens', P({ para: '123', texto: 'oi' })); return t.ok(ok.status === 201 && ok.json && /^msg_/.test(ok.json.id || '') && ruim.status === 422, 'POST /api/mensagens válido → 201 com { id: "msg_..." }; telefone inválido → 422.'); }},
{t:'Troque a tela para o BFF', d:'No <code>EnviarSms</code>, chame <code>fetch("/api/mensagens", ...)</code> só com <code>{ para, texto }</code>: nada de chave, nada de endereço externo.', obs:'Confira na aba Rede: o navegador não chama mais <code>api.mensageria.dev</code>; quem chama é o servidor.',
check: async t => { const f = t.fonte('components/EnviarSms.tsx'); if (/mensageria\.dev/.test(f) || /NEXT_PUBLIC/.test(f)) return t.ok(false, 'O EnviarSms não pode conhecer o endereço externo nem a chave.'); t.definirCookie('perfil', 'professor'); await t.ir('/professor/turmas'); await t.digitar('#texto', 'Prova adiada para sexta'); await t.enviar(t.$('#texto').closest('form')); const ok = await t.esperar(() => /Mensagem enviada \(msg_/.test((t.$('#status') || {}).textContent || ''), 3500); const doNavegador = t.rede.log().some(e => !e.servidor && /mensageria\.dev/.test(e.url)); const doServidor = t.rede.log().some(e => e.servidor && /mensageria\.dev\/v1\/mensagens/.test(e.url)); return t.ok(ok && !doNavegador && doServidor, 'Enviar mostra "Mensagem enviada (msg_...)"; a API externa é chamada só pelo servidor.'); }},
{t:'Confira o perfil no BFF também', d:'No começo do <code>POST</code>, se <code>request.cookies.get("perfil")?.value</code> não for <code>"professor"</code>, responda <b>403</b> com <code>{ erro: "Apenas professores enviam mensagens." }</code>.', obs:'O <code>/api/mensagens</code> não passa pelo matcher do proxy. E mesmo que passasse: defesa em profundidade.',
check: async t => { t.limparCookies(); const r = await t.pedir('/api/mensagens', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ para: '81999990000', texto: 'Mensagem sem login' }) }); const enviadas = window.__rede.mensagens ? window.__rede.mensagens().filter(m => m.texto === 'Mensagem sem login').length : 0; return t.ok((r.status === 403 || r.status === 401) && enviadas === 0, 'Sem perfil de professor, POST /api/mensagens responde 403 e nada é enviado.'); }}
],
quiz:[
{q:'Quando o <code>proxy.ts</code> roda?', ops:['Só no build','No navegador, depois da página carregar','No servidor, antes das rotas que casam com o matcher','Só em Route Handlers'], ok:2, exp:'Ele intercepta a requisição antes de qualquer página ou API ser executada.'},
{q:'No Next 16, o antigo <code>middleware.ts</code>:', ops:['Continua igual','Foi renomeado para proxy.ts, com a função proxy','Foi removido sem substituto','Virou um Route Handler'], ok:1, exp:'O nome mudou para deixar claro o papel: um proxy na frente da aplicação.'},
{q:'O usuário acessa <code>/portal-api/avisos</code> e recebe os dados de <code>localhost:3001/avisos</code>, com a URL inalterada. Isso é:', ops:['redirect','rewrite (proxy reverso)','CORS','notFound'], ok:1, exp:'rewrite busca no destino por trás; a barra de endereço não muda.'},
{q:'Diferença entre <code>permanent: true</code> e <code>false</code> num redirect:', ops:['Nenhuma','308 (guardado por navegadores e buscadores) e 307 (temporário)','Um funciona só em produção','Um muda o método HTTP'], ok:1, exp:'Use o permanente só quando a troca de endereço for definitiva.'},
{q:'O mesmo <code>fetch</code> para a API de mensagens funciona num Route Handler e falha num Client Component. Por quê?', ops:['O servidor tem internet mais rápida','CORS é aplicado pelo navegador; entre servidores não existe','O Route Handler ignora erros','Falta await'], ok:1, exp:'A política de mesma origem é do navegador.'},
{q:'Qual o problema de <code>NEXT_PUBLIC_MENSAGERIA_API_KEY</code>?', ops:['Nenhum','A chave é copiada para o JavaScript do navegador e qualquer um pode ver','Não funciona no servidor','Fica mais lenta'], ok:1, exp:'Variáveis com NEXT_PUBLIC_ são embutidas no código enviado ao cliente.'},
{q:'O que é um BFF?', ops:['Um banco de dados','Uma camada no servidor feita para a sua interface, que fala com os serviços externos por ela','Uma biblioteca de CSS','Um tipo de cookie'], ok:1, exp:'Backend for Frontend: o navegador fala só com o seu servidor, que guarda segredos e adapta os dados.'},
{q:'O <code>proxy.ts</code> já barra quem não é professor. O Route Handler precisa conferir de novo?', ops:['Não, seria repetido','Sim: o proxy pode ter falhas ou não cobrir a rota; cada camada confere','Só em produção','Só se usar Zod'], ok:1, exp:'Defesa em profundidade. Em 2025 uma falha permitiu pular o middleware com um cabeçalho forjado.'},
{q:'Uma API do Portal será chamada pelo navegador a partir de <code>https://parceiro.profjon.com.br</code>. O que fazer?', ops:['Nada','Responder com Access-Control-Allow-Origin para essa origem e tratar o OPTIONS','Usar NEXT_PUBLIC_','Trocar para Server Action'], ok:1, exp:'Quem libera CORS é o servidor da API, de preferência só para as origens conhecidas.'}
],
prog:[
{t:'Modo manutenção', enun:'Faça o <code>proxy.ts</code> reescrever (rewrite, sem mudar a URL) todas as páginas para <code>/manutencao</code> quando a variável <code>MANUTENCAO=1</code> estiver no <code>.env.local</code>, menos a própria <code>/manutencao</code>.', dica:'Use <code>NextResponse.rewrite(new URL("/manutencao", request.url))</code> e um matcher que exclua arquivos estáticos.',
coment:'Com rewrite, quem tinha /turmas aberto continua vendo /turmas na barra; quando a manutenção acabar, basta recarregar.',
arq:[{n:'proxy.ts', c:`import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  if (process.env.MANUTENCAO === "1" && request.nextUrl.pathname !== "/manutencao") {
    return NextResponse.rewrite(new URL("/manutencao", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
`},{n:'app/manutencao/page.tsx', c:`export default function Manutencao() {
  return (
    <main className="grid min-h-screen place-items-center p-8 text-center">
      <div><h1 className="text-2xl font-bold">Portal em manutenção</h1><p className="text-slate-600">Voltamos em alguns minutos.</p></div>
    </main>
  );
}
`},{n:'app/page.tsx', c:`export default function Inicio() {
  return <main className="p-8"><h1 className="text-2xl font-bold">Portal Acadêmico</h1></main>;
}
`},{n:'.env.local', c:`MANUTENCAO=1
`},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'BFF com Server Action', enun:'Faça o envio de SMS por uma Server Action em vez de um Route Handler: <code>enviarAviso(anterior, formData)</code> confere o perfil, valida e chama <code>enviarSms</code> de <code>lib/mensageria.ts</code>.', dica:'O formulário usa <code>useActionState</code>. A chave continua só em <code>lib/mensageria.ts</code>.',
coment:'Mesmo segredo protegido, menos código: sem rota, sem <code>fetch</code> no cliente. O Route Handler continua útil se outro sistema precisar enviar.',
arq:[{n:'app/actions/sms.ts', c:`"use server";

import { cookies } from "next/headers";
import { enviarSms } from "@/lib/mensageria";

export async function enviarAviso(_anterior: string, formData: FormData): Promise<string> {
  if ((await cookies()).get("perfil")?.value !== "professor") return "Apenas professores enviam mensagens.";
  const texto = String(formData.get("texto") ?? "").trim();
  if (texto.length < 3) return "Escreva a mensagem.";
  const msg = await enviarSms("81999990000", texto);
  return \`Mensagem enviada (\${msg.id})\`;
}

export async function virarProfessor() {
  (await cookies()).set("perfil", "professor", { httpOnly: true });
}
`},{n:'components/FormSms.tsx', c:`"use client";

import { useActionState } from "react";
import { enviarAviso, virarProfessor } from "@/app/actions/sms";

export function FormSms() {
  const [mensagem, acao, pendente] = useActionState(enviarAviso, "");
  return (
    <form action={acao} className="space-y-2">
      <input name="texto" placeholder="Mensagem para a turma" className="w-full rounded-lg border px-3 py-2" />
      <div className="flex gap-2">
        <button disabled={pendente} className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">{pendente ? "Enviando…" : "Enviar"}</button>
        <button type="button" onClick={() => virarProfessor()} className="rounded-lg border px-3 py-2">Entrar como professor</button>
      </div>
      <p>{mensagem}</p>
    </form>
  );
}
`},{n:'app/page.tsx', c:`import { FormSms } from "@/components/FormSms";

export default function Pagina() {
  return <main className="mx-auto max-w-md p-8"><FormSms /></main>;
}
`},{n:'lib/mensageria.ts', c:LIB_MENSAGERIA},{n:'.env.local', c:ENV_SEGURO},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]}
],
desafio:{titulo:'Central de mensagens protegida', rota:'/professor/mensagens', abrir:'proxy.ts',
enun:`<p>A chave já está no <code>.env.local</code> como <code>MENSAGERIA_API_KEY</code>. Complete a central de mensagens:</p>
<p><code>lib/mensageria.ts</code> (<code>server-only</code>) com <code>consultarSaldo()</code> (<code>GET /v1/saldo</code>) e <code>listarEnviadas()</code> (<code>GET /v1/mensagens</code>), usando a chave do servidor.</p>
<p><code>GET /api/mensagens/saldo</code> devolve <code>{ creditos }</code>. O <code>proxy.ts</code> protege <code>/professor/:path*</code> e <code>/api/mensagens/:path*</code>: sem perfil de professor, páginas vão para <code>/entrar?de=...</code> e APIs recebem <b>401</b> em JSON (sem redirecionar).</p>
<p>A página <code>/professor/mensagens</code> é um Server Component que mostra o saldo em <code>#saldo</code> (ex.: <b>100 créditos</b>) chamando <code>lib/mensageria.ts</code> direto, sem passar pela própria API.</p>`,
arquivos:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'types/api.ts':TIPOS_API, '.env.local':ENV_SEGURO, 'app/page.tsx':PAGINA_INICIO_16, 'app/entrar/page.tsx':PAGINA_ENTRAR, 'app/actions/sessao.ts':ACAO_ENTRAR, 'app/(private)/professor/mensagens/page.tsx':PAGINA_MENSAGENS_INI, 'proxy.ts':`import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  return NextResponse.next();
}
`},
sol:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'types/api.ts':TIPOS_API, '.env.local':ENV_SEGURO, 'app/page.tsx':PAGINA_INICIO_16, 'app/entrar/page.tsx':PAGINA_ENTRAR, 'app/actions/sessao.ts':ACAO_ENTRAR, 'lib/mensageria.ts':LIB_MENSAGERIA, 'app/api/mensagens/saldo/route.ts':ROTA_SALDO, 'app/(private)/professor/mensagens/page.tsx':PAGINA_MENSAGENS_SOL, 'proxy.ts':PROXY_DESAFIO},
req:[
{t:'lib/mensageria.ts protegida', check: async t => { const f = t.fonte('lib/mensageria.ts'); return t.ok(/^\s*import\s+["']server-only["']/m.test(f) && /process\.env\.MENSAGERIA_API_KEY/.test(f) && !/NEXT_PUBLIC/.test(f) && /export\s+async\s+function\s+consultarSaldo/.test(f) && /export\s+async\s+function\s+listarEnviadas/.test(f), 'lib/mensageria.ts: import "server-only", process.env.MENSAGERIA_API_KEY, consultarSaldo e listarEnviadas.'); }},
{t:'GET /api/mensagens/saldo para o professor', check: async t => { t.definirCookie('perfil', 'professor'); const r = await t.pedir('/api/mensagens/saldo'); return t.ok(r.status === 200 && r.json && r.json.creditos === 100, 'Com perfil de professor, /api/mensagens/saldo → 200 { creditos: 100 }.'); }},
{t:'API sem login recebe 401 em JSON', check: async t => { t.limparCookies(); const r = await t.pedir('/api/mensagens/saldo'); return t.ok(r.status === 401 && r.json && r.json.erro && !/entrar/.test(r.url || ''), 'Sem cookie, /api/mensagens/saldo → 401 com { erro } (o proxy responde, sem redirecionar).'); }},
{t:'Página sem login vai para /entrar', check: async t => { t.limparCookies(); await t.ir('/professor/mensagens'); return t.ok(t.rota() === '/entrar', 'Sem cookie, /professor/mensagens leva para /entrar (está em ' + t.rota() + ').'); }},
{t:'Saldo no servidor, sem chamar a própria API', check: async t => { t.definirCookie('perfil', 'professor'); await t.ir('/professor/mensagens'); const ok = await t.esperar(() => /100 créditos/.test((t.$('#saldo') || {}).textContent || ''), 3000); const propria = t.rede.log().some(e => e.servidor && /localhost:3000\/api/.test(e.url)); const externa = t.rede.log().some(e => e.servidor && /mensageria\.dev\/v1\/saldo/.test(e.url)); return t.ok(ok && !propria && externa && !/^\s*["']use client["']/.test(t.fonte('app/(private)/professor/mensagens/page.tsx')), '#saldo mostra "100 créditos", buscado pelo servidor direto na mensageria (sem fetch para /api).'); }},
{t:'Nenhum erro de TypeScript', check: async t => t.ok(t.erros().length === 0 && !t.temErroDeExecucao(), 'Ainda há erros na aba Problemas.')}
]},
projeto:{versao:'V5.0',
lab:{rota:'/professor/turmas', arquivos:[{n:'src/app/page.tsx', c:PAGINA_INICIO_16},{n:'src/app/(private)/professor/turmas/page.tsx', c:PAGINA_PROF_16.replace('@/components/EnviarSms', '@/components/turmas/EnviarSms')},{n:'src/app/(private)/aluno/boletim/page.tsx', c:BOLETIM_SIMPLES},{n:'src/components/MuralRapido.tsx', c:MURAL_RAPIDO},{n:'src/types/api.ts', c:TIPOS_API},{n:'.env.local', c:ENV_SEGURO}]},
intro:`<p>Fecha a <b>V5.0</b> e a <b>AV4</b>: o Portal tem API própria, boletim no servidor, Server Actions e agora um proxy de autenticação e um BFF para o serviço de mensagens.</p>`,
passos:[
{t:'Variáveis', d:'<p>No serviço de mensagens real que a instituição contratar, gere uma chave e coloque no <code>.env.local</code>. Documente o nome no <code>.env.example</code>, sem o valor.</p>', arq:[{n:'.env.local (acrescente)', c:'MENSAGERIA_API_KEY=coloque-a-chave-aqui\n'},{n:'.env.example (acrescente)', c:'MENSAGERIA_API_KEY=\n'}]},
{t:'Proxy de autenticação', d:'<p>Por enquanto o perfil vem do cookie da aula 15. Na aula 20 o proxy passa a conferir a sessão do Supabase.</p>', arq:[{n:'src/proxy.ts', c:PROXY_16.replace('matcher: ["/professor/:path*"]', 'matcher: ["/professor/:path*", "/coordenacao/:path*"]')}]},
{t:'Login simulado', arq:[{n:'src/app/actions/sessao.ts', c:ACAO_ENTRAR},{n:'src/app/entrar/page.tsx', c:PAGINA_ENTRAR}]},
{t:'Redirects e proxy reverso', arq:[{n:'next.config.ts', c:NEXT_CONFIG_16}]},
{t:'BFF de mensagens', arq:[{n:'src/lib/mensageria.ts', c:LIB_MENSAGERIA},{n:'src/app/api/mensagens/route.ts', c:ROTA_MENSAGENS},{n:'src/components/turmas/EnviarSms.tsx', c:ENVIAR_SMS(true)}]},
{t:'Procure segredos expostos', d:'<p>Nenhum <code>NEXT_PUBLIC_</code> pode guardar chave. Depois do build, procure a chave no JavaScript gerado: não pode aparecer.</p>', cmd:`grep -rn "NEXT_PUBLIC_" src .env.example
npm run build
grep -rl "MENSAGERIA_API_KEY\\|coloque-a-chave" .next/static || echo "Nenhum segredo no navegador"`},
{t:'Rubrica da AV4 (15%)', d:`<p>Avalia as aulas 13 a 16. Nota de 0 a 10, convertida no peso da AV4. Em cada critério: <b>completo</b> vale a pontuação inteira, <b>parcial</b> metade, <b>ausente</b> zero. A correção usa o repositório na tag <code>av4</code> e o projeto rodando.</p>
<table class="cmp"><tr><th>Critério</th><th>Pts</th><th>Completo</th><th>Parcial</th></tr>
<tr><td><b>1. Server Components e cache</b></td><td>2,0</td><td>Boletim sem <code>"use client"</code>, buscas em paralelo, <code>"use cache"</code> com tag, <code>loading.tsx</code> e avisos em <code>&lt;Suspense&gt;</code></td><td>Renderiza no servidor, mas sem cache ou sem streaming</td></tr>
<tr><td><b>2. Route Handlers</b></td><td>2,0</td><td><code>/api/turmas</code> e matrículas com os status certos (400, 404, 409, 422, 201, 204) e <code>api.http</code> documentando</td><td>Rotas funcionando com status genéricos (tudo 200 ou 500)</td></tr>
<tr><td><b>3. Server Actions</b></td><td>2,0</td><td>Validação com Zod e conferência de perfil dentro da action, <code>updateTag</code> depois de gravar e <code>useActionState</code> com "Salvando…"</td><td>Action sem validação no servidor ou sem atualizar a tela</td></tr>
<tr><td><b>4. Proxy e BFF</b></td><td>2,5</td><td><code>proxy.ts</code> com redirect sem open redirect, <code>redirects</code>/<code>rewrites</code> no <code>next.config.ts</code> e BFF de mensagens com 201/403/422/502</td><td>Proxy funcionando, mas BFF sem tratar os erros da API externa</td></tr>
<tr><td><b>5. Qualidade</b></td><td>1,5</td><td>Lint e build sem erros; tags <code>v5.0</code> e <code>av4</code></td><td>Avisos de lint ou sem as tags</td></tr>
<tr><td><b>Total</b></td><td><b>10</b></td><td colspan="2"></td></tr></table>
<div class="free"><b>Zera o critério 4:</b> a chave da API de mensagens com <code>NEXT_PUBLIC_</code>, no código do navegador ou no Git. <b>Build quebrado na tag:</b> a nota máxima é 5.</div>`},
{t:'Feche a V5.0 e entregue a AV4', cmd:`npm run lint
npm run build
git add .
git commit -m "Aula 16: proxy, redirects, rewrites e BFF de mensagens"
git tag v5.0
git tag av4
git push --follow-tags`}
],
checklist:['<code>src/proxy.ts</code> com redirect para <code>/entrar?de=...</code> e <code>matcher</code>','Login simulado que volta para a página pedida (sem open redirect)','<code>redirects()</code> e <code>rewrites()</code> no <code>next.config.ts</code>','<code>MENSAGERIA_API_KEY</code> sem <code>NEXT_PUBLIC_</code>, lida só em <code>src/lib/mensageria.ts</code>','<code>POST /api/mensagens</code> com perfil, Zod, 201/403/422/502','Tags <code>v5.0</code> e <code>av4</code> enviadas ao GitHub'],
commit:`git add .
git commit -m "Aula 16: integração de serviços com BFF"
git push`}
});
