/* Aula 11 — Axios e camada de serviços */
const LISTA_FETCH = `"use client";

import { useEffect, useState } from "react";
import type { Aluno } from "@/types/api";

export function ListaAlunos() {
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [erro, setErro] = useState("");

  async function carregar() {
    try {
      setErro("");
      const res = await fetch("http://localhost:3001/alunos?_sort=nome");
      if (!res.ok) throw new Error("HTTP " + res.status);
      setAlunos(await res.json());
    } catch {
      setErro("Erro ao carregar.");
    }
  }

  async function cadastrarTeste() {
    const res = await fetch("http://localhost:3001/alunos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome: "Aluno Teste", matricula: "2026099", email: "teste@profjon.com.br", turmaId: "1" }),
    });
    if (res.ok) carregar();
  }

  useEffect(() => {
    carregar();
  }, []);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Alunos</h1>
        <button onClick={cadastrarTeste} className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white">
          Cadastrar aluno de teste
        </button>
      </div>
      {erro && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-red-700">{erro}</p>}
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {alunos.map((a) => (
          <li key={a.id} className="flex justify-between px-4 py-2">
            <span>{a.nome}</span>
            <span className="font-mono text-sm text-slate-500">{a.matricula}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
`;
const API_TS = `import axios from "axios";

// Uma instância configurada para a API do Portal: endereço, tempo máximo e headers.
export const api = axios.create({
  baseURL: "http://localhost:3001",
  timeout: 2000,
});

// Toda requisição sai com este header (na aula 20, aqui entra o token do usuário).
api.interceptors.request.use((config) => {
  config.headers.set("X-Cliente", "portal-web");
  return config;
});

// Toda resposta com erro vira uma mensagem que a tela pode mostrar.
api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    if (axios.isAxiosError(erro)) {
      if (erro.code === "ECONNABORTED" || erro.code === "ETIMEDOUT") {
        return Promise.reject(new Error("O servidor demorou para responder."));
      }
      if (!erro.response || erro.response.status >= 500) {
        return Promise.reject(new Error("Servidor indisponível. Tente de novo em instantes."));
      }
      if (erro.response.status === 404) {
        return Promise.reject(new Error("Registro não encontrado."));
      }
    }
    return Promise.reject(erro);
  },
);
`;
const SERVICO_ALUNOS = `import { api } from "@/lib/http/api";
import type { Aluno } from "@/types/api";

export type NovoAluno = Omit<Aluno, "id">;

export async function listarAlunos(): Promise<Aluno[]> {
  const { data } = await api.get<Aluno[]>("/alunos", { params: { _sort: "nome" } });
  return data;
}

export async function buscarAluno(id: string): Promise<Aluno> {
  const { data } = await api.get<Aluno>(\`/alunos/\${id}\`);
  return data;
}

export async function criarAluno(dados: NovoAluno): Promise<Aluno> {
  const { data } = await api.post<Aluno>("/alunos", dados);
  return data;
}

export async function atualizarAluno(id: string, dados: Partial<NovoAluno>): Promise<Aluno> {
  const { data } = await api.patch<Aluno>(\`/alunos/\${id}\`, dados);
  return data;
}

export async function removerAluno(id: string): Promise<void> {
  await api.delete(\`/alunos/\${id}\`);
}
`;
const LISTA_SERVICO = `"use client";

import { useEffect, useState } from "react";
import type { Aluno } from "@/types/api";
import { criarAluno, listarAlunos } from "@/services/alunos";

export function ListaAlunos() {
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [erro, setErro] = useState("");

  async function carregar() {
    try {
      setErro("");
      setAlunos(await listarAlunos());
    } catch (e) {
      // O interceptador já transformou o erro numa mensagem legível.
      setErro(e instanceof Error ? e.message : "Erro inesperado.");
    }
  }

  async function cadastrarTeste() {
    try {
      await criarAluno({ nome: "Aluno Teste", matricula: "2026099", email: "teste@profjon.com.br", turmaId: "1" });
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro inesperado.");
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Alunos</h1>
        <button onClick={cadastrarTeste} className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white">
          Cadastrar aluno de teste
        </button>
      </div>
      {erro && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-red-700">{erro}</p>}
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {alunos.map((a) => (
          <li key={a.id} className="flex justify-between px-4 py-2">
            <span>{a.nome}</span>
            <span className="font-mono text-sm text-slate-500">{a.matricula}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
`;
const PAGINA_11 = `import { ListaAlunos } from "@/components/ListaAlunos";

export default function Pagina() {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <ListaAlunos />
    </main>
  );
}
`;
const API_SIMPLES = `import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:3001",
  timeout: 5000,
});
`;
const TURMAS_INI = `"use client";

// Use apenas funções de services/ nesta página: nada de fetch ou axios direto aqui.

export default function Turmas() {
  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Turmas</h1>
    </main>
  );
}
`;

MODS.push({
id:'axios', n:11, u:3, curto:'Axios e serviços',
titulo:'Axios e camada de serviços',
sub:'Instâncias, interceptadores, timeout, configuração e comparação com Fetch',
slides:[
{t:'Como organizar requisições?', h:`
<div class="problema"><b>O problema</b>Depois da aula 10, o Portal tem <code>fetch("http://localhost:3001/...")</code> em doze componentes. Cada um repete o endereço, o <code>res.ok</code>, o <code>JSON.stringify</code> e uma mensagem de erro diferente. Na aula 20 todos vão precisar enviar o token do usuário. Mudar isso em doze lugares é pedir para esquecer um.</div>
<p class="lead">A solução é uma <b>camada de serviços</b>: funções como <code>listarAlunos()</code> e <code>criarAluno(dados)</code>, que escondem como a requisição é feita. Os componentes só chamam funções tipadas. O <b>Axios</b> ajuda a montar essa camada com instâncias e interceptadores.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>usar o Axios para GET, POST, PATCH e DELETE;</li>
<li>criar uma instância com <code>baseURL</code>, <code>timeout</code> e headers;</li>
<li>escrever interceptadores de requisição e de resposta;</li>
<li>organizar as chamadas em <code>services/</code> e comparar Axios com Fetch.</li></ul></div>`},
{t:'Axios em um minuto', h:`
<pre class="t">import axios from "axios";

const { data } = await axios.get&lt;Aluno[]&gt;("http://localhost:3001/alunos", {
  params: { turmaId: 2, _sort: "nome" },        // monta ?turmaId=2&amp;_sort=nome
});

const { data: novo } = await axios.post&lt;Aviso&gt;("http://localhost:3001/avisos", {
  turmaId: "2", titulo: "Revisão na sexta",     // objeto: vira JSON com Content-Type sozinho
});</pre>
<div class="cards">
<div class="card"><b>data</b>A resposta já vem convertida de JSON em <code>resposta.data</code>.</div>
<div class="card"><b>Rejeita em 4xx e 5xx</b>Diferente do fetch: um 404 cai direto no <code>catch</code>.</div>
<div class="card"><b>params</b>Monta a query string a partir de um objeto, com os escapes certos.</div>
<div class="card"><b>Tipado</b><code>axios.get&lt;Aluno[]&gt;</code> diz o tipo de <code>data</code>.</div>
</div>`},
{t:'Instâncias', h:`
<p class="lead">Em vez de repetir configurações, crie uma <b>instância</b> do Axios para cada API que o projeto usa. É ela que os serviços importam.</p>
<pre class="t">// lib/http/api.ts
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,   // http://localhost:3001
  timeout: 5000,                              // desiste depois de 5 s
  headers: { Accept: "application/json" },
});

api.get("/alunos");                           // http://localhost:3001/alunos
api.patch("/alunos/3", { email: "..." });

// outra API, outra instância
export const viaCep = axios.create({ baseURL: "https://viacep.com.br/ws" });</pre>`},
{t:'Interceptadores', h:`
<p class="lead">Interceptadores são funções que rodam <b>em toda requisição</b> antes de ela sair, ou <b>em toda resposta</b> antes de ela chegar ao seu código.</p>
<div class="fluxo"><div><b>Serviço</b><code>api.get("/alunos")</code></div><span>→</span><div><b>Interceptador de requisição</b>Põe o token, registra no log</div><span>→ API →</span><div><b>Interceptador de resposta</b>Transforma erros em mensagens</div><span>→</span><div><b>Serviço</b>Recebe <code>data</code> ou um erro legível</div></div>
<pre class="t">api.interceptors.request.use((config) =&gt; {
  config.headers.set("Authorization", \`Bearer \${token}\`);   // aula 20
  return config;
});

api.interceptors.response.use(
  (resposta) =&gt; resposta,                         // sucesso: deixa passar
  (erro) =&gt; Promise.reject(traduzir(erro)),        // erro: padroniza
);</pre>`},
{t:'Erros no Axios', h:`
<table class="cmp"><tr><th>Situação</th><th>Como reconhecer</th><th>Mensagem para o usuário</th></tr>
<tr><td>A API respondeu com erro</td><td><code>erro.response.status</code> (404, 422, 500...)</td><td>Depende do status: "não encontrado", "dados inválidos"</td></tr>
<tr><td>Passou do timeout</td><td><code>erro.code === "ECONNABORTED"</code></td><td>"O servidor demorou para responder."</td></tr>
<tr><td>Sem resposta (rede, CORS)</td><td><code>erro.response</code> é <code>undefined</code></td><td>"Servidor indisponível."</td></tr>
<tr><td>Não é do Axios</td><td><code>!axios.isAxiosError(erro)</code></td><td>Erro do seu código: deixe subir</td></tr></table>
<pre class="t">try {
  await criarAluno(dados);
} catch (e) {
  if (axios.isAxiosError(e) &amp;&amp; e.response?.status === 409) setErro("Matrícula já cadastrada.");
  else setErro("Não foi possível salvar.");
}</pre>`},
{t:'A camada de serviços', h:`
<div class="fluxo"><div><b>Componente</b>Desenha e reage a eventos</div><span>→</span><div><b>services/alunos.ts</b><code>listarAlunos()</code>, <code>criarAluno()</code></div><span>→</span><div><b>lib/http/api.ts</b>Instância Axios com interceptadores</div><span>→</span><div><b>API</b>json-server hoje; sua API na aula 14; Supabase na 18</div></div>
<div class="cards">
<div class="card"><b>Um lugar para mudar</b>Trocou a API? Muda o serviço; os componentes nem percebem.</div>
<div class="card"><b>Tipos nas fronteiras</b><code>listarAlunos(): Promise&lt;Aluno[]&gt;</code>. O componente nunca vê <code>any</code>.</div>
<div class="card"><b>Testável</b>Na aula 23 você testa o componente trocando o serviço por um falso.</div>
<div class="card"><b>Nomes de negócio</b><code>matricularAluno(turma, aluno)</code> diz mais que <code>api.post("/matriculas")</code>.</div>
</div>`},
{t:'Exemplo completo', rota:'/', h:`
<p>A instância, o serviço e o componente. Abra no laboratório, marque "API do Portal fora do ar" na aba Rede e veja a mensagem que o interceptador produz.</p>`,
arq:[{n:'services/alunos.ts', c:SERVICO_ALUNOS},{n:'lib/http/api.ts', c:API_TS},{n:'components/ListaAlunos.tsx', c:LISTA_SERVICO},{n:'app/page.tsx', c:PAGINA_11},{n:'types/api.ts', c:TIPOS_API}]},
{t:'Fetch ou Axios?', h:`
<table class="cmp"><tr><th></th><th>Fetch</th><th>Axios</th></tr>
<tr><td>Instalação</td><td>Nativo no navegador e no Node</td><td><code>npm install axios</code> (cerca de 14 KB)</td></tr>
<tr><td>JSON</td><td>Manual: <code>JSON.stringify</code> e <code>res.json()</code></td><td>Automático</td></tr>
<tr><td>Erros HTTP</td><td>Resolve; você confere <code>res.ok</code></td><td>Rejeita em 4xx e 5xx</td></tr>
<tr><td>Timeout</td><td><code>AbortSignal.timeout(ms)</code></td><td>Opção <code>timeout</code></td></tr>
<tr><td>Interceptadores</td><td>Não tem; você escreve uma função própria</td><td>Prontos</td></tr>
<tr><td>Cache do Next.js</td><td><b>Sim</b>: em Server Components o Next estende o fetch (aula 13)</td><td>Não participa</td></tr></table>
<div class="free"><b>Regra do curso:</b> Fetch é o padrão, principalmente no servidor. Axios entra quando os interceptadores, o timeout e o JSON automático compensam, como numa camada de serviços que roda no navegador.</div>`},
{t:'Variáveis de ambiente', h:`
<div class="arvore">.env.local          <span style="color:var(--muted)">← valores da sua máquina (fora do Git)</span>
.env.example        <span style="color:var(--muted)">← lista das variáveis, sem segredos (vai para o Git)</span></div>
<pre class="t">NEXT_PUBLIC_API_URL=http://localhost:3001     # visível no navegador
SUPABASE_SERVICE_ROLE_KEY=...                  # só no servidor (aula 18)</pre>
<div class="cards">
<div class="card"><b>NEXT_PUBLIC_</b>O valor é copiado para o JavaScript do navegador no build. Qualquer pessoa pode ler.</div>
<div class="card"><b>Sem o prefixo</b>Só existe no servidor: Server Components, Route Handlers, Server Actions.</div>
<div class="card"><b>Mudou o .env?</b>Reinicie o <code>npm run dev</code>.</div>
</div>
<div class="alerta"><b>Nunca</b> ponha senha, chave secreta ou token de serviço numa variável <code>NEXT_PUBLIC_</code>. Na aula 16, o BFF mostra como usar uma chave secreta sem expô-la.</div>`}
],
resumo:['A camada de serviços esconde como cada requisição é feita; componentes só chamam funções tipadas.','Axios converte JSON sozinho, rejeita em 4xx/5xx e monta a query com <code>params</code>.','Uma instância com <code>baseURL</code> e <code>timeout</code> por API; os serviços importam a instância.','Interceptadores de requisição põem headers; os de resposta padronizam erros.','Fetch é o padrão (e o único que entra no cache do Next); Axios quando os recursos dele compensam.'],
oficinaIntro:`<p>A lista de alunos funciona, mas com <code>fetch</code> e endereço fixo dentro do componente. Refatore para a camada de serviços com Axios sem mudar o que aparece na tela. As verificações olham a aba Rede: requisições do Axios saem com o header <code>Accept: application/json, text/plain, */*</code>.</p>`,
oficina:{rota:'/', abrir:'components/ListaAlunos.tsx', arquivos:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'types/api.ts':TIPOS_API, 'app/page.tsx':PAGINA_11, 'components/ListaAlunos.tsx':LISTA_FETCH},
sol:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'types/api.ts':TIPOS_API, 'app/page.tsx':PAGINA_11, 'components/ListaAlunos.tsx':LISTA_SERVICO, 'lib/http/api.ts':API_TS, 'services/alunos.ts':SERVICO_ALUNOS}},
pratica:[
{t:'Crie a instância da API', d:'Crie <code>lib/http/api.ts</code> exportando <code>api = axios.create({ baseURL: "http://localhost:3001", timeout: 2000 })</code>.', obs:'Na aula 10 o endereço estava repetido em cada fetch. Agora ele mora num lugar só.',
check: async t => { const a = t.acharArquivo(/^lib\/http\/api\.ts$/); if (!a) return t.ok(false, 'Crie lib/http/api.ts.'); const f = t.fonte(a); return t.ok(/import\s+axios\s+from\s+["']axios["']/.test(f) && /export\s+const\s+api\s*=\s*axios\.create\(/.test(f) && /baseURL\s*:\s*["']http:\/\/localhost:3001["']/.test(f) && /timeout\s*:/.test(f), 'Exporte api = axios.create({ baseURL: "http://localhost:3001", timeout }).'); }},
{t:'Liste os alunos pelo serviço', d:'Crie <code>services/alunos.ts</code> com <code>listarAlunos(): Promise&lt;Aluno[]&gt;</code> usando <code>api.get&lt;Aluno[]&gt;("/alunos", { params: { _sort: "nome" } })</code>. No componente, troque o fetch por <code>await listarAlunos()</code>.', obs:'Na aba Rede, compare os headers: o Axios envia <code>Accept: application/json, text/plain, */*</code>.',
check: async t => { const s = t.fonte('services/alunos.ts'); if (!/export\s+(async\s+)?function\s+listarAlunos\s*\(\s*\)\s*:\s*Promise<\s*Aluno\[\]\s*>/.test(s)) return t.ok(false, 'Exporte listarAlunos(): Promise<Aluno[]> em services/alunos.ts.'); const ok = await t.esperar(() => t.$$('li').length === 8, 3000); const e = t.rede.ultima(x => /localhost:3001\/alunos/.test(x.url) && x.metodo === 'GET'); if (!ok || !e) return t.ok(false, 'A lista deve continuar mostrando os 8 alunos.'); return t.ok(/text\/plain/.test(e.reqHeaders.accept || '') && /_sort=nome/.test(e.url), 'A busca deve sair pelo Axios (via serviço), com _sort=nome nos params.'); }},
{t:'Cadastre pelo serviço', d:'Acrescente <code>criarAluno(dados: NovoAluno): Promise&lt;Aluno&gt;</code>, com <code>type NovoAluno = Omit&lt;Aluno, "id"&gt;</code>, usando <code>api.post</code>. O botão <b>Cadastrar aluno de teste</b> passa a usá-lo e depois recarrega a lista.', obs:'Sem <code>JSON.stringify</code> nem <code>Content-Type</code>: o Axios faz os dois.',
check: async t => { await t.esperar(() => t.$$('li').length === 8, 3000); const b = t.$$('button').find(x => /cadastrar aluno de teste/i.test(x.textContent)); if (!b) return t.ok(false, 'Falta o botão "Cadastrar aluno de teste".'); await t.clicar(b); const ok = await t.esperar(() => t.$$('li').length === 9, 3000); const e = t.rede.ultima(x => x.metodo === 'POST'); return t.ok(ok && e && e.status === 201 && /text\/plain/.test(e.reqHeaders.accept || '') && /criarAluno/.test(t.fonte('services/alunos.ts')), 'O botão deve fazer POST /alunos pelo Axios (criarAluno) e a lista passa a ter 9 alunos.'); }},
{t:'Header em toda requisição', d:'Em <code>lib/http/api.ts</code>, um interceptador de requisição: <code>api.interceptors.request.use((config) =&gt; { config.headers.set("X-Cliente", "portal-web"); return config; })</code>.', obs:'Abra uma requisição na aba Rede: o header está lá, sem nenhuma mudança nos serviços. É assim que o token vai entrar na aula 20.',
check: async t => { await t.esperar(() => t.rede.ultima(x => /localhost:3001/.test(x.url)), 3000); const e = t.rede.ultima(x => /localhost:3001/.test(x.url)); return t.ok(e && e.reqHeaders['x-cliente'] === 'portal-web', 'As requisições devem sair com o header X-Cliente: portal-web.'); }},
{t:'Erros com mensagem legível', d:'Um interceptador de resposta: se não houver resposta ou o status for 500 ou mais, rejeite com <code>new Error("Servidor indisponível. Tente de novo em instantes.")</code>. O componente mostra <code>e.message</code>.', obs:'Teste com "API do Portal fora do ar" e com "Sem internet": a mesma mensagem, escrita num lugar só.',
check: async t => { t.rede.config({ fora: true }); await t.remontar(); const a = await t.esperar(() => /servidor indisponível/i.test(t.texto()), 3500); t.rede.config({ fora: false, semInternet: true }); await t.remontar(); const b = await t.esperar(() => /servidor indisponível/i.test(t.texto()), 3500); const _r = t.ok(a && b && /interceptors\.response/.test(t.todaFonte()), 'Com a API fora do ar (503) e sem internet, mostre "Servidor indisponível..." vindo do interceptador.'); t.rede.config({ semInternet: false }); await t.remontar(); return _r; }},
{t:'Trate o timeout', d:'No mesmo interceptador, se <code>erro.code</code> for <code>"ECONNABORTED"</code> ou <code>"ETIMEDOUT"</code>, rejeite com <b>O servidor demorou para responder.</b>', obs:'Com timeout de 2 s, escolha a latência "muito lenta (4 s)" na aba Rede.',
check: async t => { t.rede.config({ latencia: 3200 }); await t.remontar(); const ok = await t.esperar(() => /demorou/i.test(t.texto()), 4500); const _r = t.ok(ok, 'Com a rede mais lenta que o timeout, mostre "O servidor demorou para responder."'); t.rede.config({ latencia: 120 }); await t.remontar(); return _r; }},
{t:'Complete o serviço e zere os erros', d:'Acrescente <code>buscarAluno(id)</code>, <code>atualizarAluno(id, dados: Partial&lt;NovoAluno&gt;)</code> e <code>removerAluno(id)</code>, todos tipados. Nenhum componente deve chamar <code>fetch</code>.', obs:'<code>Partial&lt;T&gt;</code> deixa todos os campos opcionais: perfeito para PATCH.',
check: async t => { const s = t.fonte('services/alunos.ts'); const fns = ['buscarAluno','atualizarAluno','removerAluno'].every(n => new RegExp('export\\s+(async\\s+)?function\\s+' + n + '\\s*\\(').test(s)); if (!fns) return t.ok(false, 'Exporte buscarAluno, atualizarAluno e removerAluno.'); const comFetch = Object.entries(t.arquivos).some(([k, v]) => /^(app|components)\//.test(k) && /\bfetch\(/.test(v)); return t.ok(!comFetch && /Partial</.test(s) && t.erros().length === 0, 'Nenhum fetch em app/ ou components/, atualizarAluno com Partial e nenhum erro de TypeScript.'); }}
],
quiz:[
{q:'Com <code>const { data } = await api.get&lt;Aluno[]&gt;("/alunos")</code>, o que é <code>data</code>?', ops:['A resposta crua em texto','O array de alunos já convertido do JSON','Uma Promise','O status'], ok:1, exp:'O Axios converte o JSON e entrega em data, tipado pelo generic.'},
{q:'A API respondeu 404 numa chamada com Axios. O que acontece?', ops:['A Promise resolve com status 404','A Promise rejeita e cai no catch','Nada','O Axios tenta de novo'], ok:1, exp:'Diferente do fetch, o Axios rejeita em 4xx e 5xx (configurável com validateStatus).'},
{q:'Para que serve <code>axios.create({ baseURL, timeout })</code>?', ops:['Criar uma API no servidor','Criar uma instância configurada que os serviços reaproveitam','Instalar o Axios','Gerar tipos'], ok:1, exp:'A instância concentra endereço, tempo limite, headers e interceptadores.'},
{q:'Qual é o melhor lugar para colocar o token de autenticação em todas as requisições?', ops:['Em cada componente','Num interceptador de requisição da instância','No .env com NEXT_PUBLIC_','Na URL'], ok:1, exp:'O interceptador roda em toda requisição: um lugar só para mudar.'},
{q:'Como reconhecer, num erro do Axios, que não houve resposta do servidor?', ops:['erro.response.status === 0','erro.response é undefined','erro.data é null','erro.code === 200'], ok:1, exp:'Sem response, a requisição não chegou (rede, CORS, servidor desligado) ou foi cancelada.'},
{q:'Um componente pode chamar a API diretamente, sem serviço?', ops:['Não, o Next.js proíbe','Pode, mas a camada de serviços evita repetir endereço, tipos e tratamento de erro','Só com Fetch','Só em Server Components'], ok:1, exp:'É uma decisão de organização. O curso adota services/ para centralizar as chamadas.'},
{q:'Qual é a vantagem do Fetch sobre o Axios no Next.js?', ops:['É mais curto de escrever','Em Server Components, o Next.js estende o fetch com cache e revalidação','Converte JSON sozinho','Tem interceptadores'], ok:1, exp:'O cache de dados do Next funciona com fetch. Por isso o curso prefere fetch no servidor.'},
{q:'Onde guardar a chave secreta de uma API paga?', ops:['NEXT_PUBLIC_CHAVE no .env.local','Numa variável sem o prefixo NEXT_PUBLIC_, usada só no servidor','No código do componente','No localStorage'], ok:1, exp:'NEXT_PUBLIC_ vai para o navegador. Segredos ficam no servidor (aula 16, BFF).'}
],
prog:[
{t:'Fábrica de serviços CRUD', enun:'Escreva <code>services/crud.ts</code> com uma função genérica <code>criarServico&lt;T extends { id: string }&gt;(recurso: string)</code> que devolve <code>listar</code>, <code>buscar</code>, <code>criar</code>, <code>atualizar</code> e <code>remover</code> já tipados. Use-a para criar <code>servicoCursos</code> e listar os cursos.', dica:'Dentro da fábrica, use a instância <code>api</code> e monte o caminho com <code>`/${recurso}`</code>. O tipo do que se cria é <code>Omit&lt;T, "id"&gt;</code>.',
coment:'Com a fábrica, <code>/turmas</code>, <code>/disciplinas</code> e <code>/avisos</code> ganham serviço com uma linha cada. Funções específicas (como matricular) continuam escritas à mão.',
arq:[{n:'services/crud.ts', c:`import { api } from "@/lib/http/api";

export function criarServico<T extends { id: string }>(recurso: string) {
  const base = \`/\${recurso}\`;
  return {
    listar: async (params?: Record<string, string | number>) => (await api.get<T[]>(base, { params })).data,
    buscar: async (id: string) => (await api.get<T>(\`\${base}/\${id}\`)).data,
    criar: async (dados: Omit<T, "id">) => (await api.post<T>(base, dados)).data,
    atualizar: async (id: string, dados: Partial<Omit<T, "id">>) => (await api.patch<T>(\`\${base}/\${id}\`, dados)).data,
    remover: async (id: string) => {
      await api.delete(\`\${base}/\${id}\`);
    },
  };
}
`},{n:'services/cursos.ts', c:`import { criarServico } from "./crud";
import type { Curso } from "@/types/api";

export const servicoCursos = criarServico<Curso>("cursos");
`},{n:'app/page.tsx', c:`"use client";

import { useEffect, useState } from "react";
import { servicoCursos } from "@/services/cursos";
import type { Curso } from "@/types/api";

export default function Cursos() {
  const [cursos, setCursos] = useState<Curso[]>([]);
  useEffect(() => {
    servicoCursos.listar({ _sort: "nome" }).then(setCursos);
  }, []);
  return <ul className="list-disc p-8 pl-12">{cursos.map((c) => <li key={c.id}>{c.nome} · {c.turno}</li>)}</ul>;
}
`},{n:'lib/http/api.ts', c:API_SIMPLES},{n:'types/api.ts', c:TIPOS_API}]},
{t:'Serviço de CEP com outra instância', enun:'Crie <code>services/cep.ts</code> com uma instância do Axios para o ViaCEP e a função <code>buscarEndereco(cep: string): Promise&lt;Endereco&gt;</code>, que valida os 8 dígitos e lança <code>Error("CEP não encontrado")</code> quando a resposta trouxer <code>erro</code>.', dica:'<code>axios.create({ baseURL: "https://viacep.com.br/ws", timeout: 4000 })</code>. A chamada fica <code>viaCep.get(`/${numeros}/json/`)</code>.',
coment:'Cada API externa ganha a sua instância. A regra estranha do ViaCEP (200 com erro no corpo) fica escondida no serviço: quem usa só vê sucesso ou exceção.',
arq:[{n:'services/cep.ts', c:`import axios from "axios";

export interface Endereco {
  cep: string;
  logradouro: string;
  bairro: string;
  localidade: string;
  uf: string;
}

const viaCep = axios.create({ baseURL: "https://viacep.com.br/ws", timeout: 4000 });

export async function buscarEndereco(cep: string): Promise<Endereco> {
  const numeros = cep.replace(/\\D/g, "");
  if (numeros.length !== 8) throw new Error("CEP inválido");
  const { data } = await viaCep.get<Endereco & { erro?: string }>(\`/\${numeros}/json/\`);
  if (data.erro) throw new Error("CEP não encontrado");
  return data;
}
`},{n:'app/page.tsx', c:`"use client";

import { useState } from "react";
import { buscarEndereco, type Endereco } from "@/services/cep";

export default function Cep() {
  const [cep, setCep] = useState("50050-000");
  const [end, setEnd] = useState<Endereco | null>(null);
  const [erro, setErro] = useState("");

  async function buscar() {
    setErro(""); setEnd(null);
    try {
      setEnd(await buscarEndereco(cep));
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falhou");
    }
  }

  return (
    <main className="max-w-sm space-y-2 p-8">
      <div className="flex gap-2">
        <input value={cep} onChange={(e) => setCep(e.target.value)} className="flex-1 rounded-lg border px-3 py-2" />
        <button onClick={buscar} className="rounded-lg bg-blue-600 px-3 text-white">Buscar</button>
      </div>
      {erro && <p className="text-red-600">{erro}</p>}
      {end && <p>{end.logradouro}, {end.bairro} · {end.localidade}/{end.uf}</p>}
    </main>
  );
}
`}]}
],
desafio:{titulo:'Serviço de turmas', rota:'/', abrir:'app/page.tsx',
enun:`<p>A instância <code>lib/http/api.ts</code> já existe. Crie os serviços e a tela de turmas, sem nenhum <code>fetch</code> ou <code>axios</code> direto na página:</p>
<p><code>services/turmas.ts</code>: <code>listarTurmas()</code> (já com a disciplina embutida), <code>criarTurma(dados)</code> e <code>removerTurma(id)</code>. <code>services/disciplinas.ts</code>: <code>listarDisciplinas()</code>.</p>
<p>Na página: cada turma num <code>&lt;li&gt;</code> com o nome da disciplina, o professor e um botão <b>Remover</b>. Um formulário com <code>&lt;select id="disciplina"&gt;</code> (opções vindas da API), <code>&lt;input id="professor"&gt;</code>, <code>&lt;input id="vagas" type="number"&gt;</code> e o botão <b>Criar turma</b>. As vagas vão como número.</p>`,
arquivos:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'types/api.ts':TIPOS_API, 'lib/http/api.ts':API_SIMPLES, 'app/page.tsx':TURMAS_INI},
sol:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'types/api.ts':TIPOS_API, 'lib/http/api.ts':API_SIMPLES,
'services/turmas.ts':`import { api } from "@/lib/http/api";
import type { Turma } from "@/types/api";

export type NovaTurma = Omit<Turma, "id" | "disciplina">;

export async function listarTurmas(): Promise<Turma[]> {
  const { data } = await api.get<Turma[]>("/turmas", { params: { _embed: "disciplina" } });
  return data;
}

export async function criarTurma(dados: NovaTurma): Promise<Turma> {
  const { data } = await api.post<Turma>("/turmas", dados);
  return data;
}

export async function removerTurma(id: string): Promise<void> {
  await api.delete(\`/turmas/\${id}\`);
}
`,
'services/disciplinas.ts':`import { api } from "@/lib/http/api";
import type { Disciplina } from "@/types/api";

export async function listarDisciplinas(): Promise<Disciplina[]> {
  const { data } = await api.get<Disciplina[]>("/disciplinas", { params: { _sort: "nome" } });
  return data;
}
`,
'app/page.tsx':`"use client";

import { useEffect, useState } from "react";
import type { Disciplina, Turma } from "@/types/api";
import { criarTurma, listarTurmas, removerTurma } from "@/services/turmas";
import { listarDisciplinas } from "@/services/disciplinas";

export default function Turmas() {
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
  const [form, setForm] = useState({ disciplinaId: "", professor: "", vagas: "" });
  const [erro, setErro] = useState("");

  async function carregar() {
    try {
      setTurmas(await listarTurmas());
    } catch {
      setErro("Não foi possível carregar as turmas.");
    }
  }

  useEffect(() => {
    carregar();
    listarDisciplinas().then(setDisciplinas).catch(() => setErro("Não foi possível carregar as disciplinas."));
  }, []);

  async function criar(e: React.FormEvent) {
    e.preventDefault();
    try {
      await criarTurma({ disciplinaId: form.disciplinaId, professor: form.professor, semestre: "2026.1", vagas: Number(form.vagas) });
      setForm({ disciplinaId: "", professor: "", vagas: "" });
      await carregar();
    } catch {
      setErro("Não foi possível criar a turma.");
    }
  }

  async function remover(id: string) {
    await removerTurma(id);
    await carregar();
  }

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Turmas</h1>
      {erro && <p role="alert" className="text-red-600">{erro}</p>}

      <form onSubmit={criar} className="grid gap-2 rounded-xl bg-white p-4 shadow-sm sm:grid-cols-4">
        <select id="disciplina" value={form.disciplinaId} onChange={(e) => setForm({ ...form, disciplinaId: e.target.value })} className="rounded-lg border px-3 py-2" required>
          <option value="">Disciplina</option>
          {disciplinas.map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)}
        </select>
        <input id="professor" value={form.professor} onChange={(e) => setForm({ ...form, professor: e.target.value })} placeholder="Professor" className="rounded-lg border px-3 py-2" required />
        <input id="vagas" type="number" min={1} value={form.vagas} onChange={(e) => setForm({ ...form, vagas: e.target.value })} placeholder="Vagas" className="rounded-lg border px-3 py-2" required />
        <button className="rounded-lg bg-blue-600 px-3 py-2 font-semibold text-white">Criar turma</button>
      </form>

      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {turmas.map((t) => (
          <li key={t.id} className="flex items-center justify-between px-4 py-2">
            <span>
              <b>{t.disciplina?.nome}</b> · {t.professor} · {t.vagas} vagas
            </span>
            <button onClick={() => remover(t.id)} className="text-sm text-red-700">Remover</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
`},
req:[
{t:'Serviços usam a instância e a página não chama a API direto', check: async t => { const s = t.fonte('services/turmas.ts'), d = t.fonte('services/disciplinas.ts'); if (!s || !d) return t.ok(false, 'Crie services/turmas.ts e services/disciplinas.ts.'); const ok = ['listarTurmas','criarTurma','removerTurma'].every(n => new RegExp('export\\s+(async\\s+)?function\\s+' + n).test(s)) && /export\s+(async\s+)?function\s+listarDisciplinas/.test(d) && /from\s+["']@\/lib\/http\/api["']/.test(s); const p = t.fonte('app/page.tsx'); return t.ok(ok && !/\bfetch\(|from\s+["']axios["']/.test(p), 'Exporte as funções nos serviços (usando @/lib/http/api) e não use fetch/axios na página.'); }},
{t:'Turmas listadas com o nome da disciplina', check: async t => { const ok = await t.esperar(() => t.$$('li').length === 3, 3000); const e = t.rede.ultima(x => /\/turmas/.test(x.url) && x.metodo === 'GET'); return t.ok(ok && /Banco de Dados/.test(t.texto()) && e && /_embed=disciplina/.test(e.url), 'As 3 turmas aparecem com a disciplina (busque com _embed=disciplina).'); }},
{t:'Disciplinas da API no select', check: async t => { const ok = await t.esperar(() => t.$$('select#disciplina option').filter(o => o.value).length === 6, 3000); return t.ok(ok, 'O select #disciplina deve ter as 6 disciplinas vindas da API.'); }},
{t:'Criar turma com vagas numéricas', check: async t => { await t.esperar(() => t.$$('select#disciplina option').length > 6 && t.$$('li').length === 3, 3000); await t.digitar('#disciplina', '4'); await t.digitar('#professor', 'Prof.ª Lia Souza'); await t.digitar('#vagas', '25'); const b = t.$$('button').find(x => /criar turma/i.test(x.textContent)); if (!b) return t.ok(false, 'Falta o botão "Criar turma".'); await t.clicar(b); const ok = await t.esperar(() => t.$$('li').length === 4, 3000); const e = t.rede.ultima(x => x.metodo === 'POST'); const c = e ? t.rede.corpoEnviado(e) : null; return t.ok(ok && e && e.status === 201 && c && c.vagas === 25 && String(c.disciplinaId) === '4' && /Estatística/.test(t.texto()), 'Deve sair POST /turmas com vagas: 25 (número) e a turma de Estatística aparece na lista.'); }},
{t:'Remover turma', check: async t => { await t.esperar(() => t.$$('li').length >= 3, 3000); const antes = t.$$('li').length; const b = t.$$('li button').find(x => /remover/i.test(x.textContent)); if (!b) return t.ok(false, 'Cada turma precisa de um botão "Remover".'); await t.clicar(b); const ok = await t.esperar(() => t.$$('li').length === antes - 1, 3000); const e = t.rede.ultima(x => x.metodo === 'DELETE'); return t.ok(ok && e && /\/turmas\/\w+$/.test(e.url), 'Remover deve fazer DELETE /turmas/{id} e a lista diminui.'); }},
{t:'Nenhum erro de TypeScript', check: async t => t.ok(t.erros().length === 0 && !t.temErroDeExecucao(), 'Ainda há erros na aba Problemas.')}
]},
projeto:{versao:'V4.0 · parte 3',
intro:`<p>O Portal ganha a camada de serviços. A partir daqui, nenhum componente fala com a API diretamente: todos passam por <code>src/services/</code>.</p>`,
passos:[
{t:'Instale o Axios', cmd:`npm install axios`},
{t:'Instância da API', d:'<p>Usa a variável de ambiente da aula 09. Crie também o <code>.env.example</code>, que vai para o Git e documenta as variáveis necessárias.</p>', arq:[{n:'src/lib/http/api.ts', c:API_TS.replace('baseURL: "http://localhost:3001"', 'baseURL: process.env.NEXT_PUBLIC_API_URL')},{n:'.env.example', c:`NEXT_PUBLIC_API_URL=http://localhost:3001
`}]},
{t:'Serviços', arq:[{n:'src/services/alunos.ts', c:SERVICO_ALUNOS}]},
{t:'Refatore a lista de alunos', d:'<p>Troque o fetch de <code>ListaAlunos</code> por <code>listarAlunos()</code>, como na oficina. Faça o mesmo com o <code>BuscaCep</code>, criando <code>src/services/cep.ts</code> (exercício de código desta aula).</p>'},
{t:'Procure fetch esquecido', d:'<p>Nenhum componente deve chamar a API diretamente. Busque no projeto:</p>', cmd:`grep -rn "fetch(" src/components src/app`}
],
checklist:['<code>axios</code> instalado e <code>src/lib/http/api.ts</code> com <code>baseURL</code> vindo do <code>.env</code>','Interceptador de requisição (header) e de resposta (mensagens de erro)','<code>src/services/alunos.ts</code> com listar, buscar, criar, atualizar e remover tipados','Componentes sem <code>fetch</code> nem <code>axios</code> direto','<code>.env.example</code> no Git e <code>.env.local</code> fora dele'],
commit:`git add .
git commit -m "Aula 11: camada de serviços com Axios"
git push`}
});
