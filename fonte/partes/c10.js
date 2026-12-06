/* Aula 10 — Programação assíncrona e Fetch API */
const LISTA_INI = `"use client";

import { useState } from "react";
import type { Aluno } from "@/types/api";

const API = "http://localhost:3001";

export function ListaAlunos() {
  const [alunos, setAlunos] = useState<Aluno[]>([]);

  // Tarefa 1: busque os alunos em \`\${API}/alunos\` quando o componente aparecer.

  return (
    <section className="space-y-2">
      <h2 className="font-semibold">Alunos</h2>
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
const LISTA_SOL = `"use client";

import { useEffect, useState } from "react";
import type { Aluno } from "@/types/api";

const API = "http://localhost:3001";

export function ListaAlunos() {
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    // Cancela a requisição se o componente sair da tela antes da resposta.
    const controle = new AbortController();

    async function carregar() {
      try {
        const res = await fetch(\`\${API}/alunos?_sort=nome\`, { signal: controle.signal });
        // fetch só rejeita em falha de rede: 404 e 503 chegam aqui com res.ok = false.
        if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
        const dados: Aluno[] = await res.json();
        setAlunos(dados);
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return; // saiu da tela: ignora
        setErro("Não foi possível carregar os alunos.");
      } finally {
        if (!controle.signal.aborted) setCarregando(false);
      }
    }

    carregar();
    return () => controle.abort();
  }, []);

  return (
    <section className="space-y-2">
      <h2 className="font-semibold">Alunos</h2>
      {carregando && <p className="animate-pulse text-slate-500">Carregando alunos…</p>}
      {erro && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-red-700">{erro}</p>}
      {!carregando && !erro && alunos.length === 0 && <p className="text-slate-500">Nenhum aluno cadastrado.</p>}
      {alunos.length > 0 && (
        <ul className="divide-y rounded-xl bg-white shadow-sm">
          {alunos.map((a) => (
            <li key={a.id} className="flex justify-between px-4 py-2">
              <span>{a.nome}</span>
              <span className="font-mono text-sm text-slate-500">{a.matricula}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
`;
const CEP_INI = `"use client";

import { useState } from "react";

export function BuscaCep() {
  const [cep, setCep] = useState("");

  return (
    <section className="space-y-2 rounded-xl bg-white p-4 shadow-sm">
      <h2 className="font-semibold">Endereço do aluno</h2>
      <div className="flex gap-2">
        <input
          id="cep"
          value={cep}
          onChange={(e) => setCep(e.target.value)}
          placeholder="00000-000"
          className="flex-1 rounded-lg border px-3 py-2"
        />
        <button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">Buscar CEP</button>
      </div>
    </section>
  );
}
`;
const CEP_SOL = `"use client";

import { useState } from "react";

interface Endereco {
  logradouro: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: string;
}

export function BuscaCep() {
  const [cep, setCep] = useState("");
  const [endereco, setEndereco] = useState<Endereco | null>(null);
  const [mensagem, setMensagem] = useState("");
  const [buscando, setBuscando] = useState(false);

  async function buscar() {
    const numeros = cep.replace(/\\D/g, "");
    setEndereco(null);
    // Valida antes de gastar uma requisição.
    if (numeros.length !== 8) {
      setMensagem("CEP inválido: digite 8 números.");
      return;
    }
    setBuscando(true);
    setMensagem("");
    try {
      const res = await fetch(\`https://viacep.com.br/ws/\${numeros}/json/\`);
      if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
      const dados: Endereco = await res.json();
      // O ViaCEP responde 200 com { erro: "true" } quando o CEP não existe.
      if (dados.erro) setMensagem("CEP não encontrado.");
      else setEndereco(dados);
    } catch {
      setMensagem("Não foi possível consultar o CEP agora.");
    } finally {
      setBuscando(false);
    }
  }

  return (
    <section className="space-y-2 rounded-xl bg-white p-4 shadow-sm">
      <h2 className="font-semibold">Endereço do aluno</h2>
      <div className="flex gap-2">
        <input
          id="cep"
          value={cep}
          onChange={(e) => setCep(e.target.value)}
          placeholder="00000-000"
          className="flex-1 rounded-lg border px-3 py-2"
        />
        <button onClick={buscar} disabled={buscando} className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50">
          {buscando ? "Buscando…" : "Buscar CEP"}
        </button>
      </div>
      {mensagem && <p role="alert" className="text-sm text-red-600">{mensagem}</p>}
      {endereco && (
        <p className="text-sm">
          {endereco.logradouro}, {endereco.bairro} · {endereco.localidade}/{endereco.uf}
        </p>
      )}
    </section>
  );
}
`;
const PAGINA_10 = `import { ListaAlunos } from "@/components/ListaAlunos";
import { BuscaCep } from "@/components/BuscaCep";

export default function Pagina() {
  return (
    <main className="mx-auto grid max-w-4xl gap-6 p-6 md:grid-cols-2">
      <ListaAlunos />
      <BuscaCep />
    </main>
  );
}
`;
const FERIADOS_INI = `"use client";

// API: https://brasilapi.com.br/api/feriados/v1/2026
// Cada feriado chega assim: { "date": "2026-04-21", "name": "Tiradentes", "type": "national" }

export default function Feriados() {
  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Feriados do semestre 2026.1</h1>
    </main>
  );
}
`;

MODS.push({
id:'fetch', n:10, u:3, curto:'Assincronismo e Fetch',
titulo:'Programação assíncrona e Fetch API',
sub:'Promises, async/await, try/catch, erros HTTP e AbortController',
slides:[
{t:'Como executar requisições assíncronas?', h:`
<div class="problema"><b>O problema</b>A lista de alunos agora está na API. Buscar demora: às vezes 100 ms, às vezes 3 segundos num 4G fraco, às vezes nunca chega. A tela não pode congelar esperando, e o professor precisa saber se está carregando, se deu erro ou se a turma está vazia.</div>
<p class="lead">JavaScript resolve espera com <b>Promises</b> e com a sintaxe <b>async/await</b>. A função <b>fetch</b>, nativa do navegador e do Node, faz requisições HTTP e devolve uma Promise.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>explicar o que é uma Promise e usar <code>async</code>/<code>await</code> com <code>try/catch</code>;</li>
<li>fazer GET e POST com <code>fetch</code> e ler a resposta em JSON;</li>
<li>diferenciar erro HTTP de erro de rede e tratar os dois;</li>
<li>mostrar carregando, erro, vazio e sucesso, e cancelar requisições com <code>AbortController</code>.</li></ul></div>`},
{t:'Síncrono e assíncrono', h:`
<div class="cards">
<div class="card"><b>Síncrono</b>Cada linha espera a anterior terminar. Se uma delas demora, tudo para, inclusive os cliques.</div>
<div class="card"><b>Assíncrono</b>Você dispara a tarefa demorada e segue. Quando ela termina, uma função sua é chamada com o resultado.</div>
</div>
<div class="analogia"><b>Analogia</b>Na lanchonete, você faz o pedido, recebe uma senha e vai sentar. Você não fica parado no balcão bloqueando a fila. A senha é a <b>Promise</b>: a garantia de que o lanche (ou um aviso de que acabou o pão) vai chegar.</div>
<pre class="t">console.log("1. pedindo");
fetch("http://localhost:3001/alunos").then(() =&gt; console.log("3. chegou"));
console.log("2. sigo trabalhando");
// Saída: 1, 2, 3</pre>`},
{t:'Promises', h:`
<p class="lead">Uma <b>Promise</b> é um valor que ainda vai existir. Ela começa <b>pendente</b> e termina <b>cumprida</b> (com o resultado) ou <b>rejeitada</b> (com um erro).</p>
<div class="fluxo"><div><b>pending</b>Esperando</div><span>→</span><div><b>fulfilled</b>Chegou o valor: <code>.then(valor =&gt; ...)</code></div><span>ou</span><div><b>rejected</b>Deu erro: <code>.catch(erro =&gt; ...)</code></div></div>
<pre class="t">function esperar(ms: number): Promise&lt;void&gt; {
  return new Promise((resolve) =&gt; setTimeout(resolve, ms));
}

esperar(1000)
  .then(() =&gt; fetch("http://localhost:3001/turmas"))
  .then((res) =&gt; res.json())
  .then((turmas) =&gt; console.log(turmas.length, "turmas"))
  .catch((erro) =&gt; console.error("Falhou:", erro))
  .finally(() =&gt; console.log("Acabou, com sucesso ou não"));</pre>`},
{t:'async e await', rota:'/', h:`
<p class="lead"><code>await</code> pausa a <b>função</b> até a Promise terminar, sem travar a página. Só pode ser usado dentro de uma função <code>async</code>, que por sua vez sempre devolve uma Promise.</p>
<div class="cards">
<div class="card"><b>try</b>O caminho feliz, escrito de cima para baixo.</div>
<div class="card"><b>catch</b>Qualquer <code>await</code> que rejeitar cai aqui.</div>
<div class="card"><b>finally</b>Roda sempre: ótimo para desligar o "carregando".</div>
</div>`,
arq:[{n:'app/page.tsx', c:`"use client";

import { useState } from "react";

export default function Turmas() {
  const [texto, setTexto] = useState("Clique para buscar");

  async function buscar() {
    setTexto("Buscando…");
    try {
      const res = await fetch("http://localhost:3001/turmas");
      const turmas: { professor: string }[] = await res.json();
      setTexto(turmas.length + " turmas: " + turmas.map((t) => t.professor).join(", "));
    } catch (erro) {
      setTexto("Falhou: " + String(erro));
    } finally {
      console.log("busca encerrada");
    }
  }

  return (
    <main className="space-y-3 p-8">
      <button onClick={buscar} className="rounded-lg bg-blue-600 px-4 py-2 text-white">Buscar turmas</button>
      <p>{texto}</p>
      <p className="text-sm text-slate-500">Na aba Rede, ative "Sem internet" e clique de novo.</p>
    </main>
  );
}
`}]},
{t:'fetch: lendo a resposta', h:`
<pre class="t">const res = await fetch("http://localhost:3001/alunos/3");

res.status;        // 200
res.ok;            // true se o status estiver entre 200 e 299
res.headers.get("content-type");   // "application/json; charset=utf-8"

const aluno: Aluno = await res.json();   // lê o corpo e converte o JSON (outra Promise!)</pre>
<div class="cards">
<div class="card"><b>Duas esperas</b>A primeira traz status e headers; o corpo pode ainda estar chegando. <code>res.json()</code> espera o corpo.</div>
<div class="card"><b>Corpo uma vez só</b>Depois de <code>res.json()</code> (ou <code>res.text()</code>), o corpo foi consumido.</div>
<div class="card"><b>Tipo</b><code>res.json()</code> devolve <code>any</code>. Diga o tipo esperado na variável: <code>const alunos: Aluno[] = ...</code>. Lembre: o TS confia, não confere (o Zod confere).</div>
</div>`},
{t:'Dois tipos de erro', h:`
<table class="cmp"><tr><th>Situação</th><th>O que o fetch faz</th><th>Como tratar</th></tr>
<tr><td>Servidor respondeu 404, 500, 503</td><td><b>Resolve</b> normalmente, com <code>res.ok === false</code></td><td><code>if (!res.ok) throw new Error(...)</code></td></tr>
<tr><td>Sem internet, servidor desligado, CORS bloqueado</td><td><b>Rejeita</b> com <code>TypeError: Failed to fetch</code></td><td><code>catch</code></td></tr>
<tr><td>Requisição cancelada</td><td><b>Rejeita</b> com <code>AbortError</code></td><td>Ignorar no <code>catch</code></td></tr></table>
<pre class="t">try {
  const res = await fetch(url);
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);   // transforma erro HTTP em exceção
  return await res.json();
} catch (e) {
  // aqui chegam os dois tipos
}</pre>
<div class="alerta"><b>O erro mais comum desta aula:</b> esquecer o <code>res.ok</code>. Sem ele, um 404 vira um <code>res.json()</code> de uma página de erro e a tela quebra mais adiante, longe da causa.</div>`},
{t:'Enviando dados', h:`
<pre class="t">const res = await fetch("http://localhost:3001/avisos", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ turmaId: "2", titulo: "Revisão na sexta", data: "2026-03-18" }),
});
if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
const criado: Aviso = await res.json();          // vem com o id gerado

await fetch(\`http://localhost:3001/avisos/\${criado.id}\`, { method: "DELETE" });</pre>
<div class="free">Sem o header <code>Content-Type</code>, muitas APIs não entendem o corpo. Sem <code>JSON.stringify</code>, o fetch envia <code>"[object Object]"</code>.</div>`},
{t:'Buscando dados num componente', h:`
<p class="lead">Num Client Component, a busca inicial vai num <code>useEffect</code>, e a tela tem quatro estados possíveis. Desenhe todos.</p>
<div class="cards">
<div class="card"><b>Carregando</b>Texto ou esqueleto. Nunca uma tela em branco.</div>
<div class="card"><b>Erro</b>Mensagem clara e, se fizer sentido, um botão "tentar de novo".</div>
<div class="card"><b>Vazio</b>"Nenhum aluno nesta turma" é diferente de erro.</div>
<div class="card"><b>Sucesso</b>A lista.</div>
</div>
<div class="free">Esse padrão com <code>useEffect</code> + três estados é o jeito "na mão". A <b>aula 12</b> mostra o TanStack Query, que faz isso (e cache) por você, e a <b>aula 13</b> mostra que, num Server Component, basta um <code>await</code> antes do <code>return</code>.</div>`},
{t:'Cancelando com AbortController', h:`
<pre class="t">useEffect(() =&gt; {
  const controle = new AbortController();
  fetch(url, { signal: controle.signal })
    .then(...)
    .catch((e) =&gt; { if (e.name !== "AbortError") setErro("Falhou"); });
  return () =&gt; controle.abort();         // saiu da tela ou a dependência mudou: cancela
}, [url]);

fetch(url, { signal: AbortSignal.timeout(5000) });   // desiste depois de 5 s</pre>
<div class="cards">
<div class="card"><b>Por que cancelar</b>O professor troca de turma rápido: a resposta da turma antiga pode chegar depois e sobrescrever a nova.</div>
<div class="card"><b>Busca enquanto digita</b>Cada tecla cancela a busca anterior.</div>
</div>`},
{t:'Em paralelo ou em sequência', h:`
<pre class="t">// ✕ em sequência sem necessidade: 2 × a latência
const turma = await (await fetch(\`\${API}/turmas/2\`)).json();
const alunos = await (await fetch(\`\${API}/alunos?turmaId=2\`)).json();

// ✓ em paralelo: as duas viajam juntas
const [turma, alunos] = await Promise.all([
  fetch(\`\${API}/turmas/2\`).then((r) =&gt; r.json()),
  fetch(\`\${API}/alunos?turmaId=2\`).then((r) =&gt; r.json()),
]);</pre>
<div class="cards">
<div class="card"><b>Promise.all</b>Falha se qualquer uma falhar.</div>
<div class="card"><b>Promise.allSettled</b>Espera todas e diz quais deram certo; bom para painéis com várias fontes.</div>
<div class="card"><b>Sequência obrigatória</b>Quando a segunda precisa do resultado da primeira (o id criado no POST).</div>
</div>`}
],
resumo:['Promise é um valor futuro: pendente, cumprida ou rejeitada.','<code>async</code>/<code>await</code> com <code>try/catch/finally</code> deixa o código assíncrono legível.','<code>fetch</code> resolve em erros HTTP: confira <code>res.ok</code>; ele só rejeita em falha de rede ou cancelamento.','Para enviar: <code>method</code>, header <code>Content-Type</code> e <code>body: JSON.stringify(...)</code>.','Desenhe carregando, erro, vazio e sucesso; cancele com <code>AbortController</code>; use <code>Promise.all</code> para o que é independente.'],
oficinaIntro:`<p>A página tem a lista de alunos e a busca de CEP, ainda sem nenhuma requisição. Use a aba <b>Rede</b> para deixar a rede lenta, derrubar a API ou tirar a internet e ver como a tela reage.</p>`,
oficina:{rota:'/', abrir:'components/ListaAlunos.tsx', arquivos:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'types/api.ts':TIPOS_API, 'app/page.tsx':PAGINA_10, 'components/ListaAlunos.tsx':LISTA_INI, 'components/BuscaCep.tsx':CEP_INI},
sol:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'types/api.ts':TIPOS_API, 'app/page.tsx':PAGINA_10, 'components/ListaAlunos.tsx':LISTA_SOL, 'components/BuscaCep.tsx':CEP_SOL}},
pratica:[
{t:'Carregue os alunos da API', d:'Em <code>ListaAlunos</code>, crie um <code>useEffect(..., [])</code> com uma função <code>async</code> que faz <code>fetch(`${API}/alunos?_sort=nome`)</code>, lê <code>await res.json()</code> e guarda no estado.', obs:'O <code>useEffect</code> não pode ser <code>async</code> direto: crie a função dentro dele e chame-a.',
check: async t => { const ok = await t.esperar(() => t.$$('li').length === 8, 3000); const e = t.rede.ultima(x => /localhost:3001\/alunos/.test(x.url)); return t.ok(ok && e && e.metodo === 'GET', 'A lista deve mostrar os 8 alunos vindos de GET http://localhost:3001/alunos.'); }},
{t:'Mostre que está carregando', d:'Crie um estado <code>carregando</code> (começa <code>true</code>) e mostre <b>Carregando alunos…</b> enquanto a resposta não chega. Desligue-o no <code>finally</code>.', obs:'Na aba Rede, escolha latência <b>lenta</b> e clique em recarregar no preview.',
check: async t => { t.rede.config({ latencia: 1500 }); await t.remontar(); const viu = /carregando/i.test(t.texto()); const chegou = await t.esperar(() => t.$$('li').length === 8, 4000); const _r = t.ok(viu && chegou && !/carregando/i.test(t.texto()), 'Com a rede lenta, "Carregando…" aparece e some quando os alunos chegam.'); t.rede.config({ latencia: 120 }); await t.remontar(); return _r; }},
{t:'Trate o erro HTTP com res.ok', d:'Logo depois do fetch: <code>if (!res.ok) throw new Error(`HTTP ${res.status}`)</code>. No <code>catch</code>, guarde a mensagem <b>Não foi possível carregar os alunos.</b> e mostre-a.', obs:'Marque "API do Portal fora do ar" na aba Rede: a API responde 503, e o fetch não rejeita sozinho. Sem o <code>res.ok</code>, o código tentaria listar um objeto de erro.',
check: async t => { t.rede.config({ fora: true }); await t.remontar(); const ok = await t.esperar(() => /não foi possível/i.test(t.texto()), 3000); const semLista = t.$$('li').length === 0; const _r = t.ok(ok && semLista && /res\.ok/.test(t.todaFonte()), 'Com a API respondendo 503, mostre "Não foi possível carregar os alunos." (confira res.ok).'); t.rede.config({ fora: false }); await t.remontar(); return _r; }},
{t:'Trate a falta de internet', d:'Confira que o mesmo <code>catch</code> cobre a falha de rede: com <b>Sem internet</b> marcado, a mensagem de erro aparece e o "Carregando" some.', obs:'Aqui o fetch rejeita com <code>TypeError: Failed to fetch</code>. É o outro tipo de erro.',
check: async t => { t.rede.config({ semInternet: true }); await t.remontar(); const ok = await t.esperar(() => /não foi possível/i.test(t.texto()) && !/carregando alunos/i.test(t.texto()), 3000); const _r = t.ok(ok, 'Sem internet, mostre a mensagem de erro e tire o "Carregando".'); t.rede.config({ semInternet: false }); await t.remontar(); return _r; }},
{t:'Busque o endereço pelo CEP', d:'Em <code>BuscaCep</code>, o botão <b>Buscar CEP</b> chama <code>fetch(`https://viacep.com.br/ws/${numeros}/json/`)</code>, com só os números do CEP, e mostra logradouro, bairro e cidade/UF.', obs:'Teste com <code>01310-100</code> e <code>50050-000</code>. O playground simula o ViaCEP com alguns CEPs de exemplo.',
check: async t => { await t.digitar('#cep', '01310-100'); const b = t.$$('button').find(x => /buscar cep|buscando/i.test(x.textContent)); if (!b) return t.ok(false, 'Falta o botão "Buscar CEP".'); await t.clicar(b); const ok = await t.esperar(() => /Avenida Paulista/.test(t.texto()) && /São Paulo/.test(t.texto()), 3000); const e = t.rede.ultima(x => /viacep/.test(x.url)); return t.ok(ok && e && /\/ws\/01310100\/json/.test(e.url), 'Com 01310-100, chame /ws/01310100/json/ e mostre Avenida Paulista, São Paulo.'); }},
{t:'CEP inválido e CEP inexistente', d:'Antes de buscar, confira se há 8 números; se não, mostre <b>CEP inválido</b> sem fazer requisição. Se o ViaCEP responder <code>{ erro: "true" }</code>, mostre <b>CEP não encontrado</b>.', obs:'O ViaCEP responde 200 mesmo quando o CEP não existe. O erro vem dentro do JSON.',
check: async t => { const b = () => t.$$('button').find(x => /buscar cep|buscando/i.test(x.textContent)); await t.digitar('#cep', '123'); const n = t.rede.log().filter(x => /viacep/.test(x.url)).length; await t.clicar(b()); await t.espera(200); const inval = /cep inválido/i.test(t.texto()) && t.rede.log().filter(x => /viacep/.test(x.url)).length === n; await t.digitar('#cep', '99999-999'); await t.clicar(b()); const nao = await t.esperar(() => /cep não encontrado/i.test(t.texto()), 3000); return t.ok(inval && nao, 'Com "123", mostre "CEP inválido" sem requisição; com 99999-999, "CEP não encontrado".'); }},
{t:'Cancele ao sair da tela', d:'No <code>useEffect</code> da lista, crie um <code>AbortController</code>, passe <code>signal: controle.signal</code> ao fetch e devolva <code>() =&gt; controle.abort()</code>. No <code>catch</code>, ignore o <code>AbortError</code>.', obs:'No Next.js em desenvolvimento, o React monta os componentes duas vezes de propósito (Strict Mode). Na aba Network você vê uma requisição cancelada e outra completa.',
check: async t => { const f = t.fonte('components/ListaAlunos.tsx'); return t.ok(/new\s+AbortController\(\)/.test(f) && /signal/.test(f) && /\.abort\(\)/.test(f) && /AbortError/.test(f), 'Use new AbortController(), signal no fetch, abort() na limpeza e ignore AbortError.'); }}
],
quiz:[
{q:'Qual a ordem das mensagens?<pre>console.log("A");\nsetTimeout(() =&gt; console.log("B"), 0);\nconsole.log("C");</pre>', ops:['A, B, C','A, C, B','B, A, C','C, A, B'], ok:1, exp:'O setTimeout agenda a função para depois que o código atual terminar, mesmo com 0 ms.'},
{q:'A API respondeu 404. O que <code>await fetch(url)</code> faz?', ops:['Rejeita com erro','Resolve normalmente, com res.ok === false','Devolve null','Tenta de novo'], ok:1, exp:'fetch só rejeita em falha de rede ou cancelamento. Erros HTTP você detecta com res.ok ou res.status.'},
{q:'Por que <code>res.json()</code> também precisa de <code>await</code>?', ops:['Não precisa','Porque ler o corpo da resposta é outra operação assíncrona','Porque converte para TypeScript','Por segurança'], ok:1, exp:'Os headers chegam primeiro; o corpo pode ainda estar a caminho. res.json() devolve uma Promise.'},
{q:'O que está faltando neste POST?<pre>fetch(url, { method: "POST", body: aviso })</pre>', ops:['Nada','JSON.stringify(aviso) no body e o header Content-Type: application/json','O await','O método GET'], ok:1, exp:'Sem stringify o corpo vira "[object Object]"; sem o header, a API pode não interpretar o JSON.'},
{q:'Onde desligar o estado <code>carregando</code> para valer tanto no sucesso quanto no erro?', ops:['No try','No catch','No finally','Antes do fetch'], ok:2, exp:'finally roda nos dois casos.'},
{q:'Para que serve o <code>AbortController</code> num <code>useEffect</code>?', ops:['Para acelerar o fetch','Para cancelar a requisição quando o componente sai da tela ou a dependência muda','Para tratar 404','Para repetir a requisição'], ok:1, exp:'Evita atualizar estado de um componente que já saiu e respostas antigas sobrescrevendo novas.'},
{q:'Três requisições independentes devem ser feitas:', ops:['Uma depois da outra, com await em cada','Em paralelo, com Promise.all','Dentro de um for com await','Com setTimeout'], ok:1, exp:'Em paralelo o tempo total é o da mais lenta, não a soma das três.'},
{q:'O ViaCEP respondeu <code>200</code> com <code>{ "erro": "true" }</code>. Como tratar?', ops:['É sucesso, mostre o endereço','Confira o campo erro no JSON e mostre "CEP não encontrado"','Recarregue a página','Use res.ok'], ok:1, exp:'Cada API tem seu jeito de sinalizar erro. O ViaCEP usa um campo no corpo, com status 200.'}
],
prog:[
{t:'Turma e alunos em paralelo', enun:'Crie um componente que, ao abrir, busca <b>ao mesmo tempo</b> a turma 2 (<code>/turmas/2?_embed=disciplina</code>) e os alunos dela (<code>/alunos?turmaId=2</code>) e mostra a disciplina, o professor e a lista. Confira na aba Rede que as duas saem juntas.', dica:'<code>const [turma, alunos] = await Promise.all([pegar(...), pegar(...)])</code>, com uma função <code>pegar</code> que faz o fetch, confere <code>res.ok</code> e devolve o JSON.',
coment:'A função <code>pegar&lt;T&gt;</code> genérica é o embrião da camada de serviços da aula 11.',
arq:[{n:'app/page.tsx', c:`"use client";

import { useEffect, useState } from "react";
import type { Aluno, Turma } from "@/types/api";

const API = "http://localhost:3001";

async function pegar<T>(caminho: string): Promise<T> {
  const res = await fetch(API + caminho);
  if (!res.ok) throw new Error(\`HTTP \${res.status} em \${caminho}\`);
  return res.json();
}

export default function PaginaTurma() {
  const [dados, setDados] = useState<{ turma: Turma; alunos: Aluno[] } | null>(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    Promise.all([pegar<Turma>("/turmas/2?_embed=disciplina"), pegar<Aluno[]>("/alunos?turmaId=2")])
      .then(([turma, alunos]) => setDados({ turma, alunos }))
      .catch(() => setErro("Não foi possível carregar a turma."));
  }, []);

  if (erro) return <p className="p-8 text-red-600">{erro}</p>;
  if (!dados) return <p className="p-8 text-slate-500">Carregando…</p>;

  return (
    <main className="space-y-2 p-8">
      <h1 className="text-2xl font-bold">{dados.turma.disciplina?.nome}</h1>
      <p className="text-slate-500">{dados.turma.professor}</p>
      <ul className="list-disc pl-6">{dados.alunos.map((a) => <li key={a.id}>{a.nome}</li>)}</ul>
    </main>
  );
}
`},{n:'types/api.ts', c:TIPOS_API}]},
{t:'Publicar aviso com POST', enun:'Um formulário simples com o título do aviso e um botão <b>Publicar</b> que faz <code>POST /avisos</code> para a turma 1 com a data de hoje, mostra "Aviso publicado (id …)" e trata erro.', dica:'A data de hoje no formato da API: <code>new Date().toISOString().slice(0, 10)</code>. Desative o botão enquanto envia.',
coment:'Com a aula 08, você trocaria o input solto por React Hook Form + Zod; o envio continua sendo este fetch.',
arq:[{n:'app/page.tsx', c:`"use client";

import { useState } from "react";
import type { Aviso } from "@/types/api";

export default function NovoAviso() {
  const [titulo, setTitulo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [mensagem, setMensagem] = useState("");

  async function publicar(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    try {
      const res = await fetch("http://localhost:3001/avisos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ turmaId: "1", titulo, data: new Date().toISOString().slice(0, 10) }),
      });
      if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
      const criado: Aviso = await res.json();
      setMensagem(\`Aviso publicado (id \${criado.id}).\`);
      setTitulo("");
    } catch {
      setMensagem("Não foi possível publicar o aviso.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={publicar} className="max-w-sm space-y-2 p-8">
      <input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Título do aviso" className="w-full rounded-lg border px-3 py-2" />
      <button disabled={enviando || titulo.trim().length < 3} className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50">
        {enviando ? "Publicando…" : "Publicar"}
      </button>
      {mensagem && <p className="text-sm">{mensagem}</p>}
    </form>
  );
}
`},{n:'types/api.ts', c:TIPOS_API}]}
],
desafio:{titulo:'Feriados do semestre', rota:'/', abrir:'app/page.tsx',
enun:`<p>A coordenação quer ver os feriados nacionais que caem no semestre <b>2026.1</b> (de 1º de fevereiro a 30 de junho).</p>
<p>Busque <code>https://brasilapi.com.br/api/feriados/v1/2026</code>, filtre o período e mostre cada feriado num <code>&lt;li&gt;</code> com a data no formato <b>21/04</b> e o nome. Mostre <b>Carregando…</b> enquanto espera e <b>Não foi possível carregar os feriados.</b> se der erro.</p>
<p>Cuidado com a data: <code>new Date("2026-04-21")</code> é meia-noite em Londres, que ainda é dia 20 no Brasil. Para só reformatar, separe o texto.</p>`,
arquivos:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'app/page.tsx':FERIADOS_INI},
sol:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'app/page.tsx':`"use client";

import { useEffect, useState } from "react";

interface Feriado {
  date: string; // "2026-04-21"
  name: string;
  type: string;
}

// Reformata sem criar Date: evita o feriado aparecer um dia antes por causa do fuso.
const diaMes = (iso: string) => iso.slice(8, 10) + "/" + iso.slice(5, 7);

export default function Feriados() {
  const [feriados, setFeriados] = useState<Feriado[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    const controle = new AbortController();
    (async () => {
      try {
        const res = await fetch("https://brasilapi.com.br/api/feriados/v1/2026", { signal: controle.signal });
        if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
        const todos: Feriado[] = await res.json();
        // Datas ISO no mesmo formato se comparam como texto.
        setFeriados(todos.filter((f) => f.date >= "2026-02-01" && f.date <= "2026-06-30"));
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
        setErro(true);
      } finally {
        if (!controle.signal.aborted) setCarregando(false);
      }
    })();
    return () => controle.abort();
  }, []);

  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Feriados do semestre 2026.1</h1>
      {carregando && <p className="text-slate-500">Carregando…</p>}
      {erro && <p role="alert" className="text-red-600">Não foi possível carregar os feriados.</p>}
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {feriados.map((f) => (
          <li key={f.date + f.name} className="flex gap-4 px-4 py-2">
            <span className="w-12 font-mono font-semibold">{diaMes(f.date)}</span>
            <span>{f.name}</span>
          </li>
        ))}
      </ul>
      {!carregando && !erro && <p className="text-sm text-slate-500">{feriados.length} feriados no semestre.</p>}
    </main>
  );
}
`},
req:[
{t:'Busca os feriados de 2026 na BrasilAPI', check: async t => { await t.esperar(() => t.rede.ultima(x => /brasilapi/.test(x.url)), 3000); const e = t.rede.ultima(x => /brasilapi/.test(x.url)); return t.ok(e && /\/api\/feriados\/v1\/2026$/.test(e.url) && e.metodo === 'GET', 'Faça GET em https://brasilapi.com.br/api/feriados/v1/2026.'); }},
{t:'Só os feriados de fevereiro a junho', check: async t => { const ok = await t.esperar(() => t.$$('li').length > 0, 3000); const n = t.$$('li').map(l => l.textContent); return t.ok(ok && n.length === 6 && n.some(x => /Tiradentes/.test(x)) && n.some(x => /Corpus Christi/.test(x)) && !n.some(x => /Natal|Confraterniza/.test(x)), 'Devem aparecer 6 feriados (de Carnaval a Corpus Christi), sem Natal nem Ano-Novo.'); }},
{t:'Datas no formato dia/mês, sem erro de fuso', check: async t => { await t.esperar(() => t.$$('li').length > 0, 3000); const x = t.texto(); return t.ok(/21\/04/.test(x) && /04\/06/.test(x) && /01\/05/.test(x), 'Tiradentes deve aparecer como 21/04, Dia do trabalho como 01/05 e Corpus Christi como 04/06.'); }},
{t:'Mostra Carregando enquanto espera', check: async t => { t.rede.config({ latencia: 1500 }); await t.remontar(); const viu = /carregando/i.test(t.texto()); await t.esperar(() => t.$$('li').length > 0, 4000); const _r = t.ok(viu && !/carregando/i.test(t.texto()), 'Mostre "Carregando…" até os feriados chegarem.'); t.rede.config({ latencia: 120 }); await t.remontar(); return _r; }},
{t:'Mostra o erro sem internet', check: async t => { t.rede.config({ semInternet: true }); await t.remontar(); const ok = await t.esperar(() => /não foi possível carregar os feriados/i.test(t.texto()), 3000); const _r = t.ok(ok && !/carregando/i.test(t.texto()), 'Sem internet, mostre "Não foi possível carregar os feriados." e tire o "Carregando".'); t.rede.config({ semInternet: false }); await t.remontar(); return _r; }},
{t:'Nenhum erro de TypeScript', check: async t => t.ok(t.erros().length === 0 && !t.temErroDeExecucao(), 'Ainda há erros na aba Problemas.')}
]},
projeto:{versao:'V4.0 · parte 2',
intro:`<p>O Portal passa a ler os alunos da API (json-server) e o cadastro ganha a busca de endereço pelo CEP. Deixe <code>npm run api</code> rodando num terminal e <code>npm run dev</code> no outro.</p>`,
passos:[
{t:'Tipos da API', d:'<p>Os ids do json-server são texto. Crie um arquivo de tipos só para o que vem da API.</p>', arq:[{n:'src/types/api.ts', c:TIPOS_API}]},
{t:'Lista de alunos vinda da API', d:'<p>O mesmo componente da oficina, lendo o endereço da variável de ambiente criada na aula 09.</p>', arq:[{n:'src/components/alunos/ListaAlunos.tsx', c:LISTA_SOL.replace('const API = "http://localhost:3001";', 'const API = process.env.NEXT_PUBLIC_API_URL;')}]},
{t:'Página da lista', arq:[{n:'src/app/(private)/alunos/lista/page.tsx', c:`import { ListaAlunos } from "@/components/alunos/ListaAlunos";

export const metadata = { title: "Lista de alunos" };

export default function Pagina() {
  return <ListaAlunos />;
}
`}]},
{t:'Endereço pelo CEP no cadastro', d:'<p>Crie o componente e coloque-o abaixo do formulário de alunos da aula 08. Na próxima aula ele passa a usar a camada de serviços.</p>', arq:[{n:'src/components/alunos/BuscaCep.tsx', c:CEP_SOL}]},
{t:'Teste os erros de verdade', d:'<p>Com o Portal aberto em <code>/alunos/lista</code>, pare o json-server (Ctrl + C no terminal dele) e recarregue: a mensagem de erro deve aparecer. No DevTools → Network, use o seletor <b>No throttling → Slow 4G</b> para ver o "Carregando".</p>'}
],
checklist:['<code>src/types/api.ts</code> com os tipos do json-server','Lista de alunos com carregando, erro, vazio e sucesso','<code>res.ok</code> conferido em todo fetch','<code>AbortController</code> na busca do <code>useEffect</code>','Busca de CEP com validação e "CEP não encontrado"','Testado com a API desligada e com rede lenta'],
commit:`git add .
git commit -m "Aula 10: lista de alunos da API e busca de CEP"
git push`}
});
