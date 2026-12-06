/* Oficina Next · React — profjon · Unidade 3: Comunicação e dados remotos */
window.MODS = window.MODS || [];
(function(){
/* Arquivos que se repetem na Unidade 3 */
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
const DB_JSON = `{
  "$schema": "./node_modules/json-server/schema.json",
  "cursos": [
    {
      "id": "1",
      "nome": "Análise e Desenvolvimento de Sistemas",
      "turno": "Noite"
    },
    {
      "id": "2",
      "nome": "Ciência da Computação",
      "turno": "Manhã"
    }
  ],
  "disciplinas": [
    {
      "id": "1",
      "cursoId": "1",
      "nome": "Algoritmos",
      "cargaHoraria": 80
    },
    {
      "id": "2",
      "cursoId": "1",
      "nome": "Banco de Dados",
      "cargaHoraria": 60
    },
    {
      "id": "3",
      "cursoId": "1",
      "nome": "Desenvolvimento Web",
      "cargaHoraria": 80
    },
    {
      "id": "4",
      "cursoId": "1",
      "nome": "Estatística",
      "cargaHoraria": 60
    },
    {
      "id": "5",
      "cursoId": "2",
      "nome": "Estruturas de Dados",
      "cargaHoraria": 80
    },
    {
      "id": "6",
      "cursoId": "2",
      "nome": "Engenharia de Software",
      "cargaHoraria": 60
    }
  ],
  "turmas": [
    {
      "id": "1",
      "disciplinaId": "1",
      "professor": "Prof. Jonas Lima",
      "semestre": "2026.1",
      "vagas": 40
    },
    {
      "id": "2",
      "disciplinaId": "2",
      "professor": "Prof.ª Carla Melo",
      "semestre": "2026.1",
      "vagas": 35
    },
    {
      "id": "3",
      "disciplinaId": "3",
      "professor": "Prof. Rui Alves",
      "semestre": "2026.1",
      "vagas": 30
    }
  ],
  "alunos": [
    {
      "id": "1",
      "nome": "Ana Beatriz",
      "matricula": "2026001",
      "email": "ana@profjon.com.br",
      "turmaId": "1"
    },
    {
      "id": "2",
      "nome": "Bruno Costa",
      "matricula": "2026002",
      "email": "bruno@profjon.com.br",
      "turmaId": "1"
    },
    {
      "id": "3",
      "nome": "Carla Dias",
      "matricula": "2026003",
      "email": "carla@profjon.com.br",
      "turmaId": "2"
    },
    {
      "id": "4",
      "nome": "Diego Ramos",
      "matricula": "2026004",
      "email": "diego@profjon.com.br",
      "turmaId": "2"
    },
    {
      "id": "5",
      "nome": "Elisa Martins",
      "matricula": "2026005",
      "email": "elisa@profjon.com.br",
      "turmaId": "2"
    },
    {
      "id": "6",
      "nome": "Fábio Nunes",
      "matricula": "2026006",
      "email": "fabio@profjon.com.br",
      "turmaId": "3"
    },
    {
      "id": "7",
      "nome": "Gabriela Lins",
      "matricula": "2026007",
      "email": "gabi@profjon.com.br",
      "turmaId": "3"
    },
    {
      "id": "8",
      "nome": "Heitor Araújo",
      "matricula": "2026008",
      "email": "heitor@profjon.com.br",
      "turmaId": "1"
    }
  ],
  "avisos": [
    {
      "id": "1",
      "turmaId": "1",
      "titulo": "P1 adiada para 19/03",
      "data": "2026-03-10"
    },
    {
      "id": "2",
      "turmaId": "2",
      "titulo": "Projeto: entrega da etapa 1",
      "data": "2026-03-14"
    },
    {
      "id": "3",
      "turmaId": "1",
      "titulo": "Monitoria às quintas, 18h",
      "data": "2026-03-05"
    }
  ]
}
`;
const TIPOS_API = `// Formato dos dados da API do Portal (json-server). Os ids são texto.
export interface Curso {
  id: string;
  nome: string;
  turno: string;
}

export interface Disciplina {
  id: string;
  cursoId: string;
  nome: string;
  cargaHoraria: number;
}

export interface Turma {
  id: string;
  disciplinaId: string;
  professor: string;
  semestre: string;
  vagas: number;
  disciplina?: Disciplina; // quando a busca usa _embed=disciplina
}

export interface Aluno {
  id: string;
  nome: string;
  matricula: string;
  email: string;
  turmaId: string;
}

export interface Aviso {
  id: string;
  turmaId: string;
  titulo: string;
  data: string; // "2026-03-10"
}
`;
{
/* Aula 09 — Arquitetura cliente-servidor e HTTP */
const EXPLORADOR = (lista) => `"use client";

import { useState } from "react";

const API = "http://localhost:3001";

type Metodo = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface Requisicao {
  rotulo: string;
  metodo: Metodo;
  caminho: string;  // tudo depois de http://localhost:3001
  corpo?: unknown;  // objeto que vira JSON (POST, PUT, PATCH)
}

${lista}

interface Resposta {
  status: number;
  tempo: number;
  corpo: unknown;
}

export default function Explorador() {
  const [resposta, setResposta] = useState<Resposta | null>(null);
  const [enviando, setEnviando] = useState(false);

  // Não se preocupe com os detalhes desta função: a aula 10 explica cada linha.
  async function enviar(r: Requisicao) {
    setEnviando(true);
    const inicio = performance.now();
    const res = await fetch(API + r.caminho, {
      method: r.metodo,
      headers: r.corpo ? { "Content-Type": "application/json" } : undefined,
      body: r.corpo ? JSON.stringify(r.corpo) : undefined,
    });
    const texto = await res.text();
    setResposta({ status: res.status, tempo: Math.round(performance.now() - inicio), corpo: texto ? JSON.parse(texto) : null });
    setEnviando(false);
  }

  return (
    <main className="mx-auto grid max-w-5xl gap-4 p-6 md:grid-cols-[280px_1fr]">
      <div className="space-y-2">
        <h1 className="text-xl font-bold">Explorador da API</h1>
        {requisicoes.map((r) => (
          <button
            key={r.rotulo}
            onClick={() => enviar(r)}
            className="flex w-full items-center gap-2 rounded-lg border bg-white px-3 py-2 text-left text-sm hover:border-blue-500"
          >
            <span className="w-14 font-mono text-xs font-bold text-blue-700">{r.metodo}</span>
            {r.rotulo}
          </button>
        ))}
      </div>
      <section className="min-w-0 rounded-xl bg-slate-900 p-4 text-slate-100">
        {enviando && <p className="text-slate-400">Enviando…</p>}
        {!enviando && !resposta && <p className="text-slate-400">Clique numa requisição. Acompanhe também a aba Rede, ao lado do Console.</p>}
        {!enviando && resposta && (
          <>
            <p className="font-mono text-sm">
              Status <b className={resposta.status < 400 ? "text-green-400" : "text-red-400"}>{resposta.status}</b> · {resposta.tempo} ms
            </p>
            <pre className="mt-2 max-h-[60vh] overflow-auto text-xs">{JSON.stringify(resposta.corpo, null, 2)}</pre>
          </>
        )}
      </section>
    </main>
  );
}
`;
const LISTA_INI = `// ✏️ Edite as requisições conforme as tarefas da oficina.
const requisicoes: Requisicao[] = [
  { rotulo: "Listar alunos", metodo: "GET", caminho: "/aluno" },
  { rotulo: "Alunos da turma 2", metodo: "GET", caminho: "/alunos" },
  { rotulo: "Buscar aluno 3", metodo: "GET", caminho: "/alunos" },
  { rotulo: "Buscar aluno 999", metodo: "GET", caminho: "/alunos" },
  { rotulo: "Cadastrar aluno", metodo: "GET", caminho: "/alunos" },
  { rotulo: "Trocar e-mail da Ana", metodo: "GET", caminho: "/alunos/1" },
  { rotulo: "Excluir aluno 2", metodo: "GET", caminho: "/alunos/2" },
  { rotulo: "Primeira página por nome", metodo: "GET", caminho: "/alunos" },
];`;
const LISTA_SOL = `const requisicoes: Requisicao[] = [
  { rotulo: "Listar alunos", metodo: "GET", caminho: "/alunos" },
  { rotulo: "Alunos da turma 2", metodo: "GET", caminho: "/alunos?turmaId=2" },
  { rotulo: "Buscar aluno 3", metodo: "GET", caminho: "/alunos/3" },
  { rotulo: "Buscar aluno 999", metodo: "GET", caminho: "/alunos/999" },
  {
    rotulo: "Cadastrar aluno",
    metodo: "POST",
    caminho: "/alunos",
    corpo: { nome: "Igor Pessoa", matricula: "2026009", email: "igor@profjon.com.br", turmaId: "3" },
  },
  // PATCH muda só os campos enviados. Um PUT trocaria o aluno inteiro por { email }.
  { rotulo: "Trocar e-mail da Ana", metodo: "PATCH", caminho: "/alunos/1", corpo: { email: "ana.beatriz@profjon.com.br" } },
  { rotulo: "Excluir aluno 2", metodo: "DELETE", caminho: "/alunos/2" },
  { rotulo: "Primeira página por nome", metodo: "GET", caminho: "/alunos?_sort=nome&_page=1&_per_page=3" },
];`;
const LISTA_DES_INI = `// ✏️ Acrescente aqui as requisições do desafio, com os rótulos do enunciado.
const requisicoes: Requisicao[] = [];`;
const LISTA_DES_SOL = `const requisicoes: Requisicao[] = [
  { rotulo: "Turmas com disciplina", metodo: "GET", caminho: "/turmas?_embed=disciplina" },
  { rotulo: "Disciplinas de 80h ou mais", metodo: "GET", caminho: "/disciplinas?cargaHoraria:gte=80" },
  { rotulo: "Alunos com ar no nome", metodo: "GET", caminho: "/alunos?nome:contains=ar" },
  {
    rotulo: "Publicar aviso",
    metodo: "POST",
    caminho: "/avisos",
    corpo: { turmaId: "2", titulo: "Revisão para a P1 na sexta", data: "2026-03-18" },
  },
  { rotulo: "Excluir aviso inexistente", metodo: "DELETE", caminho: "/avisos/999" },
];`;
/* Clica no botão com o rótulo e devolve a última requisição registrada (usado pelas verificações) */
const CLICA = `const pedir = async (t, rotulo) => { const b = t.$$('button').find(x => x.textContent.replace(/^(GET|POST|PUT|PATCH|DELETE)/, '').trim() === rotulo); if (!b) return { erro: 'Não achei o botão "' + rotulo + '".' }; const n = t.rede.log().length; await t.clicar(b); await t.esperar(() => t.rede.log().length > n && t.rede.ultima().ms != null, 3000); await t.espera(80); const e = t.rede.ultima(); return e ? { e, json: t.rede.json(e) } : { erro: 'Nenhuma requisição saiu ao clicar em "' + rotulo + '".' }; };`;

MODS.push({
id:'http', n:9, u:3, curto:'Cliente-servidor e HTTP',
titulo:'Arquitetura cliente-servidor e HTTP',
sub:'REST, JSON, métodos HTTP, headers, parâmetros, status codes e inspeção',
slides:[
{t:'Como os sistemas se comunicam?', h:`
<div class="problema"><b>O problema</b>Até agora os alunos e as turmas do Portal moravam num arquivo dentro do projeto. Se a secretaria cadastra um aluno no computador dela, o professor não vê no dele. Os dados precisam morar num lugar central, o <b>servidor</b>, e as telas precisam conversar com ele.</div>
<p class="lead">Essa conversa segue o protocolo <b>HTTP</b>: o cliente (o navegador, um app de celular) faz um <b>pedido</b> e o servidor devolve uma <b>resposta</b>. Nesta unidade o Portal passa a buscar e enviar dados por HTTP.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>explicar o modelo cliente-servidor e o ciclo de requisição e resposta;</li>
<li>ler uma URL e escolher o método HTTP certo para cada operação REST;</li>
<li>escrever e ler JSON e interpretar os principais status codes;</li>
<li>inspecionar requisições na aba Rede e testar uma API com o json-server.</li></ul></div>`},
{t:'Cliente e servidor', h:`
<div class="fluxo"><div><b>Cliente</b>Navegador com o Portal: mostra a tela e faz pedidos</div><span>→ requisição →</span><div><b>Servidor</b>Recebe, consulta o banco, aplica regras</div><span>→ resposta →</span><div><b>Cliente</b>Recebe os dados e atualiza a tela</div></div>
<div class="cards">
<div class="card"><b>Sem estado</b>Cada requisição HTTP é independente: o servidor não lembra do pedido anterior. Quem você é vai junto em cada pedido (cookie, token).</div>
<div class="card"><b>Vários clientes</b>A mesma API atende o site, o app do aluno e a integração com outro sistema.</div>
<div class="card"><b>No Next.js</b>O mesmo projeto pode ser cliente e servidor: na unidade 4 você cria a sua própria API dentro dele.</div>
</div>
<div class="analogia"><b>Analogia</b>A secretaria acadêmica com um balcão: você preenche um formulário de pedido (a requisição), entrega no guichê certo (a URL), e recebe de volta um documento com um carimbo de situação (o status) e o conteúdo (o corpo).</div>`},
{t:'Anatomia de uma requisição', h:`
<pre class="t">PATCH http://localhost:3001/alunos/1?_embed=turma HTTP/1.1     ← método, URL, versão
Content-Type: application/json                                 ← headers
Accept: application/json

{ "email": "ana.beatriz@profjon.com.br" }                      ← corpo (opcional)</pre>
<table class="cmp"><tr><th>Parte da URL</th><th>No exemplo</th><th>Para que serve</th></tr>
<tr><td>Protocolo</td><td><code>http://</code></td><td>Como conversar (<code>https</code> = criptografado)</td></tr>
<tr><td>Host e porta</td><td><code>localhost:3001</code></td><td>Qual servidor</td></tr>
<tr><td>Caminho</td><td><code>/alunos/1</code></td><td>Qual recurso</td></tr>
<tr><td>Query string</td><td><code>?_embed=turma</code></td><td>Filtros e opções: <code>chave=valor</code> separados por <code>&amp;</code></td></tr></table>
<p>A <b>resposta</b> tem a mesma forma: uma linha com o <b>status</b> (<code>200 OK</code>), headers e o corpo com os dados.</p>`},
{t:'REST: recursos e métodos', h:`
<p class="lead">Numa API <b>REST</b>, a URL nomeia o <b>recurso</b> (sempre substantivo, no plural) e o <b>método</b> diz o que fazer com ele.</p>
<table class="cmp"><tr><th>Método</th><th>URL</th><th>Faz</th><th>Status de sucesso</th></tr>
<tr><td><code>GET</code></td><td><code>/alunos</code></td><td>Lista os alunos</td><td>200</td></tr>
<tr><td><code>GET</code></td><td><code>/alunos/3</code></td><td>Busca um aluno</td><td>200</td></tr>
<tr><td><code>POST</code></td><td><code>/alunos</code></td><td>Cria um aluno (dados no corpo)</td><td>201 Created</td></tr>
<tr><td><code>PUT</code></td><td><code>/alunos/3</code></td><td>Substitui o aluno inteiro</td><td>200</td></tr>
<tr><td><code>PATCH</code></td><td><code>/alunos/3</code></td><td>Altera só os campos enviados</td><td>200</td></tr>
<tr><td><code>DELETE</code></td><td><code>/alunos/3</code></td><td>Remove o aluno</td><td>200 ou 204</td></tr></table>
<div class="alerta"><b>Erros comuns de design:</b> verbos na URL (<code>/criarAluno</code>), GET que altera dados, e usar POST para tudo. O método já é o verbo.</div>`},
{t:'JSON', h:`
<p class="lead"><b>JSON</b> é o formato de texto mais usado para trocar dados em HTTP. Parece um objeto JavaScript, mas é <b>texto</b> e tem regras mais rígidas.</p>
<pre class="t">{
  "id": "3",
  "nome": "Carla Dias",
  "notas": [6, 5.5, 5.9],
  "ativa": true,
  "telefone": null
}</pre>
<div class="cards">
<div class="card"><b>Regras</b>Chaves sempre entre aspas duplas; sem vírgula sobrando; sem comentários, funções ou <code>undefined</code>.</div>
<div class="card"><b>Tipos</b>Texto, número, true/false, null, array e objeto. Datas viajam como texto: <code>"2026-03-10"</code>.</div>
<div class="card"><b>No JavaScript</b><code>JSON.stringify(objeto)</code> vira texto para enviar; <code>JSON.parse(texto)</code> volta a ser objeto.</div>
</div>`},
{t:'Status codes', h:`
<table class="cmp"><tr><th>Faixa</th><th>Significa</th><th>Os que você mais vai ver</th></tr>
<tr><td><b>2xx</b></td><td>Deu certo</td><td><code>200</code> OK · <code>201</code> Created · <code>204</code> No Content</td></tr>
<tr><td><b>3xx</b></td><td>Vá para outro lugar</td><td><code>301</code>/<code>308</code> mudou de endereço · <code>304</code> use o que já tem em cache</td></tr>
<tr><td><b>4xx</b></td><td>O cliente errou</td><td><code>400</code> pedido inválido · <code>401</code> não autenticado · <code>403</code> sem permissão · <code>404</code> não existe · <code>409</code> conflito · <code>422</code> dados inválidos</td></tr>
<tr><td><b>5xx</b></td><td>O servidor errou</td><td><code>500</code> erro interno · <code>503</code> fora do ar</td></tr></table>
<div class="free"><b>Regra prática:</b> 4xx é para mostrar ao usuário o que corrigir; 5xx é para pedir que tente de novo mais tarde e registrar o problema.</div>`},
{t:'Headers', h:`
<table class="cmp"><tr><th>Header</th><th>Direção</th><th>Exemplo</th></tr>
<tr><td><code>Content-Type</code></td><td>Os dois</td><td><code>application/json</code>: diz o formato do corpo</td></tr>
<tr><td><code>Accept</code></td><td>Requisição</td><td>Que formato o cliente aceita receber</td></tr>
<tr><td><code>Authorization</code></td><td>Requisição</td><td><code>Bearer eyJhbGci...</code>: quem está pedindo (aula 20)</td></tr>
<tr><td><code>Cookie</code> / <code>Set-Cookie</code></td><td>Req. / Resp.</td><td>Sessão do usuário logado</td></tr>
<tr><td><code>Cache-Control</code></td><td>Resposta</td><td>Por quanto tempo guardar a resposta</td></tr>
<tr><td><code>Access-Control-Allow-Origin</code></td><td>Resposta</td><td>Quais sites podem chamar a API pelo navegador (CORS, aula 16)</td></tr></table>`},
{t:'Inspecionando requisições', h:`
<div class="cards">
<div class="card"><b>No navegador</b>F12 → aba <b>Network</b> (Rede). Filtre por <b>Fetch/XHR</b>, clique numa linha e veja Headers, Payload e Response.</div>
<div class="card"><b>No playground</b>A aba <b>Rede</b>, ao lado do Console, mostra método, status, endereço e tempo. Clique numa linha para ver os detalhes. Dá para deixar a rede lenta, derrubar a API ou tirar a internet.</div>
<div class="card"><b>No terminal</b><code>curl</code> faz requisições sem navegador. Ótimo para testar a API antes da tela existir.</div>
<div class="card"><b>No VS Code</b>Extensões como REST Client ou Thunder Client guardam as requisições num arquivo.</div>
</div>
<pre class="t">curl http://localhost:3001/alunos/3
curl -X POST http://localhost:3001/avisos -H "Content-Type: application/json" -d '{"turmaId":"1","titulo":"Prova adiada"}'
curl -i http://localhost:3001/alunos/999          # -i mostra o status e os headers</pre>`},
{t:'Uma API para o Portal: json-server', h:`
<p class="lead">Para praticar sem escrever um back-end ainda, o curso usa o <b>json-server</b>: ele lê um arquivo <code>db.json</code> e cria uma API REST completa com ele. No playground, a mesma API está simulada em <code>http://localhost:3001</code>.</p>
<table class="cmp"><tr><th>Consulta</th><th>Exemplo</th></tr>
<tr><td>Filtrar por campo</td><td><code>/alunos?turmaId=2</code></td></tr>
<tr><td>Operadores</td><td><code>/disciplinas?cargaHoraria:gte=80</code> · <code>/alunos?nome:contains=ar</code></td></tr>
<tr><td>Ordenar</td><td><code>/alunos?_sort=nome</code> · <code>_sort=-cargaHoraria</code> (decrescente)</td></tr>
<tr><td>Paginar</td><td><code>/alunos?_page=1&amp;_per_page=3</code> devolve <code>{ data, pages, items, next... }</code></td></tr>
<tr><td>Incluir relacionado</td><td><code>/turmas?_embed=disciplina</code></td></tr></table>
<p>Recursos disponíveis: <code>/cursos</code>, <code>/disciplinas</code>, <code>/turmas</code>, <code>/alunos</code> e <code>/avisos</code>. Os ids são texto: <code>"3"</code>.</p>`}
],
resumo:['Cliente pede, servidor responde; cada requisição é independente.','Uma requisição tem método, URL (host, caminho, query), headers e, às vezes, corpo.','REST: substantivos na URL, verbos no método: GET, POST, PUT, PATCH e DELETE.','JSON é texto: <code>JSON.stringify</code> para enviar, <code>JSON.parse</code> para ler.','2xx deu certo, 4xx erro do cliente, 5xx erro do servidor; inspecione tudo na aba Rede.'],
oficinaIntro:`<p>O explorador já sabe enviar requisições para a API do Portal (<code>http://localhost:3001</code>). Só a lista <code>requisicoes</code>, no topo do arquivo, está errada ou incompleta. Corrija cada item, clique no botão e confira a resposta e a aba <b>Rede</b>.</p>`,
oficina:{rota:'/', abrir:'app/page.tsx', arquivos:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'app/page.tsx':EXPLORADOR(LISTA_INI)},
sol:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'app/page.tsx':EXPLORADOR(LISTA_SOL)}},
pratica:[
{t:'Corrija o recurso da listagem', d:'O botão <b>Listar alunos</b> devolve 404. Corrija o caminho: recursos REST ficam no plural, <code>/alunos</code>.', obs:'Na aba Rede, compare as duas tentativas: mesmo servidor, caminhos diferentes, status 404 e 200.',
check: async t => { const pedir = async (t, rotulo) => { const b = t.$$('button').find(x => x.textContent.replace(/^(GET|POST|PUT|PATCH|DELETE)/, '').trim() === rotulo); if (!b) return { erro: 'Não achei o botão "' + rotulo + '".' }; const n = t.rede.log().length; await t.clicar(b); await t.esperar(() => t.rede.log().length > n && t.rede.ultima().ms != null, 3000); await t.espera(80); const e = t.rede.ultima(); return e && t.rede.log().length > n ? { e, json: t.rede.json(e) } : { erro: 'Nenhuma requisição saiu ao clicar em "' + rotulo + '".' }; }; const r = await pedir(t, 'Listar alunos'); if (r.erro) return t.ok(false, r.erro); return t.ok(r.e.metodo === 'GET' && r.e.status === 200 && Array.isArray(r.json) && r.json.length === 8, 'Listar alunos deve fazer GET em /alunos e receber os 8 alunos (status 200).'); }},
{t:'Filtre com query string', d:'<b>Alunos da turma 2</b> deve trazer só os alunos com <code>turmaId</code> 2, usando a query string: <code>/alunos?turmaId=2</code>.', obs:'O caminho continua o mesmo recurso; o <code>?</code> só acrescenta um filtro.',
check: async t => { const pedir = async (t, rotulo) => { const b = t.$$('button').find(x => x.textContent.replace(/^(GET|POST|PUT|PATCH|DELETE)/, '').trim() === rotulo); if (!b) return { erro: 'Não achei o botão "' + rotulo + '".' }; const n = t.rede.log().length; await t.clicar(b); await t.esperar(() => t.rede.log().length > n && t.rede.ultima().ms != null, 3000); await t.espera(80); const e = t.rede.ultima(); return e && t.rede.log().length > n ? { e, json: t.rede.json(e) } : { erro: 'Nenhuma requisição saiu ao clicar em "' + rotulo + '".' }; }; const r = await pedir(t, 'Alunos da turma 2'); if (r.erro) return t.ok(false, r.erro); return t.ok(/turmaId=2/.test(r.e.url) && Array.isArray(r.json) && r.json.length === 3 && r.json.every(a => a.turmaId === '2'), 'Use /alunos?turmaId=2: devem vir 3 alunos.'); }},
{t:'Busque um aluno pelo id', d:'<b>Buscar aluno 3</b> deve pedir um único aluno: <code>/alunos/3</code>.', obs:'Repare na resposta: um objeto, não um array.',
check: async t => { const pedir = async (t, rotulo) => { const b = t.$$('button').find(x => x.textContent.replace(/^(GET|POST|PUT|PATCH|DELETE)/, '').trim() === rotulo); if (!b) return { erro: 'Não achei o botão "' + rotulo + '".' }; const n = t.rede.log().length; await t.clicar(b); await t.esperar(() => t.rede.log().length > n && t.rede.ultima().ms != null, 3000); await t.espera(80); const e = t.rede.ultima(); return e && t.rede.log().length > n ? { e, json: t.rede.json(e) } : { erro: 'Nenhuma requisição saiu ao clicar em "' + rotulo + '".' }; }; const r = await pedir(t, 'Buscar aluno 3'); if (r.erro) return t.ok(false, r.erro); return t.ok(/\/alunos\/3$/.test(r.e.url) && r.e.status === 200 && r.json && r.json.nome === 'Carla Dias', 'GET /alunos/3 deve trazer a Carla Dias.'); }},
{t:'Peça algo que não existe', d:'<b>Buscar aluno 999</b> deve pedir <code>/alunos/999</code>. Veja o status que volta.', obs:'404 não é um defeito da API: é a resposta correta para um recurso que não existe. Na aula 10 você trata esse caso na tela.',
check: async t => { const pedir = async (t, rotulo) => { const b = t.$$('button').find(x => x.textContent.replace(/^(GET|POST|PUT|PATCH|DELETE)/, '').trim() === rotulo); if (!b) return { erro: 'Não achei o botão "' + rotulo + '".' }; const n = t.rede.log().length; await t.clicar(b); await t.esperar(() => t.rede.log().length > n && t.rede.ultima().ms != null, 3000); await t.espera(80); const e = t.rede.ultima(); return e && t.rede.log().length > n ? { e, json: t.rede.json(e) } : { erro: 'Nenhuma requisição saiu ao clicar em "' + rotulo + '".' }; }; const r = await pedir(t, 'Buscar aluno 999'); if (r.erro) return t.ok(false, r.erro); return t.ok(/\/alunos\/999$/.test(r.e.url) && r.e.status === 404 && /404/.test(t.texto()), 'GET /alunos/999 deve responder 404, e o status aparece na tela.'); }},
{t:'Crie um aluno com POST', d:'<b>Cadastrar aluno</b>: método <code>POST</code> em <code>/alunos</code>, com <code>corpo</code> contendo <code>nome</code>, <code>matricula</code>, <code>email</code> e <code>turmaId</code>.', obs:'Na aba Rede, abra a requisição: o header <code>Content-Type: application/json</code> e o corpo em JSON foram enviados. A resposta traz o aluno com um <code>id</code> novo e status 201.',
check: async t => { const pedir = async (t, rotulo) => { const b = t.$$('button').find(x => x.textContent.replace(/^(GET|POST|PUT|PATCH|DELETE)/, '').trim() === rotulo); if (!b) return { erro: 'Não achei o botão "' + rotulo + '".' }; const n = t.rede.log().length; await t.clicar(b); await t.esperar(() => t.rede.log().length > n && t.rede.ultima().ms != null, 3000); await t.espera(80); const e = t.rede.ultima(); return e && t.rede.log().length > n ? { e, json: t.rede.json(e) } : { erro: 'Nenhuma requisição saiu ao clicar em "' + rotulo + '".' }; }; const r = await pedir(t, 'Cadastrar aluno'); if (r.erro) return t.ok(false, r.erro); const c = t.rede.corpoEnviado(r.e) || {}; if (r.e.metodo !== 'POST' || !/\/alunos$/.test(r.e.url)) return t.ok(false, 'Use POST em /alunos.'); if (!/json/.test(r.e.reqHeaders['content-type'] || '')) return t.ok(false, 'Envie um corpo (o explorador põe o Content-Type JSON).'); return t.ok(r.e.status === 201 && c.nome && c.matricula && c.email && c.turmaId && r.json && r.json.id, 'O corpo precisa de nome, matricula, email e turmaId; a resposta é 201 com id.'); }},
{t:'Altere só o e-mail com PATCH', d:'<b>Trocar e-mail da Ana</b>: <code>PATCH</code> em <code>/alunos/1</code> com <code>{ email: "ana.beatriz@profjon.com.br" }</code>.', obs:'Experimente trocar para <code>PUT</code> com o mesmo corpo: a Ana perde o nome e a matrícula, porque PUT substitui o registro inteiro. Depois volte para PATCH.',
check: async t => { const pedir = async (t, rotulo) => { const b = t.$$('button').find(x => x.textContent.replace(/^(GET|POST|PUT|PATCH|DELETE)/, '').trim() === rotulo); if (!b) return { erro: 'Não achei o botão "' + rotulo + '".' }; const n = t.rede.log().length; await t.clicar(b); await t.esperar(() => t.rede.log().length > n && t.rede.ultima().ms != null, 3000); await t.espera(80); const e = t.rede.ultima(); return e && t.rede.log().length > n ? { e, json: t.rede.json(e) } : { erro: 'Nenhuma requisição saiu ao clicar em "' + rotulo + '".' }; }; const r = await pedir(t, 'Trocar e-mail da Ana'); if (r.erro) return t.ok(false, r.erro); return t.ok(r.e.metodo === 'PATCH' && r.e.status === 200 && r.json && r.json.email === 'ana.beatriz@profjon.com.br' && r.json.nome === 'Ana Beatriz', 'Com PATCH, o e-mail muda e o nome "Ana Beatriz" continua lá.'); }},
{t:'Exclua com DELETE', d:'<b>Excluir aluno 2</b>: método <code>DELETE</code> em <code>/alunos/2</code>.', obs:'Clique em Listar alunos de novo: agora são 7. Use <b>Restaurar banco</b>, na aba Rede, para voltar ao início.',
check: async t => { const pedir = async (t, rotulo) => { const b = t.$$('button').find(x => x.textContent.replace(/^(GET|POST|PUT|PATCH|DELETE)/, '').trim() === rotulo); if (!b) return { erro: 'Não achei o botão "' + rotulo + '".' }; const n = t.rede.log().length; await t.clicar(b); await t.esperar(() => t.rede.log().length > n && t.rede.ultima().ms != null, 3000); await t.espera(80); const e = t.rede.ultima(); return e && t.rede.log().length > n ? { e, json: t.rede.json(e) } : { erro: 'Nenhuma requisição saiu ao clicar em "' + rotulo + '".' }; }; const r = await pedir(t, 'Excluir aluno 2'); if (r.erro) return t.ok(false, r.erro); return t.ok(r.e.metodo === 'DELETE' && /\/alunos\/2$/.test(r.e.url) && r.e.status === 200, 'DELETE /alunos/2 deve responder 200.'); }},
{t:'Ordene e pagine', d:'<b>Primeira página por nome</b>: <code>/alunos?_sort=nome&amp;_page=1&amp;_per_page=3</code>.', obs:'A resposta paginada é um objeto: os alunos ficam em <code>data</code>, e <code>pages</code> e <code>next</code> dizem quantas páginas existem.',
check: async t => { const pedir = async (t, rotulo) => { const b = t.$$('button').find(x => x.textContent.replace(/^(GET|POST|PUT|PATCH|DELETE)/, '').trim() === rotulo); if (!b) return { erro: 'Não achei o botão "' + rotulo + '".' }; const n = t.rede.log().length; await t.clicar(b); await t.esperar(() => t.rede.log().length > n && t.rede.ultima().ms != null, 3000); await t.espera(80); const e = t.rede.ultima(); return e && t.rede.log().length > n ? { e, json: t.rede.json(e) } : { erro: 'Nenhuma requisição saiu ao clicar em "' + rotulo + '".' }; }; const r = await pedir(t, 'Primeira página por nome'); if (r.erro) return t.ok(false, r.erro); const j = r.json || {}; return t.ok(Array.isArray(j.data) && j.data.length === 3 && j.data[0].nome === 'Ana Beatriz' && j.pages === 3, 'Devem vir 3 alunos em data, começando pela Ana, com pages = 3.'); }}
],
quiz:[
{q:'Na URL <code>http://localhost:3001/alunos?turmaId=2</code>, o que é <code>turmaId=2</code>?', ops:['O caminho','A query string: um filtro sobre o recurso','Um header','O corpo'], ok:1, exp:'Tudo depois do ? é a query string, com pares chave=valor separados por &.'},
{q:'Qual método cria um aviso novo?', ops:['GET /avisos','POST /avisos','PUT /avisos/novo','GET /criarAviso'], ok:1, exp:'POST na coleção cria um item. O servidor gera o id e responde 201.'},
{q:'Qual a diferença entre PUT e PATCH?', ops:['Nenhuma','PUT substitui o registro inteiro; PATCH altera só os campos enviados','PATCH cria e PUT apaga','PUT só funciona com texto'], ok:1, exp:'Um PUT com { email } deixa o registro só com email (e id). PATCH mantém o resto.'},
{q:'A API respondeu <code>404</code>. Isso significa:', ops:['O servidor caiu','O recurso pedido não existe','Falta permissão','Deu certo'], ok:1, exp:'404 é erro do cliente: pediu algo que não existe. Servidor fora do ar seria 5xx ou falha de rede.'},
{q:'Qual destes é JSON válido?', ops:['<code>{ nome: "Ana" }</code>','<code>{ "nome": \'Ana\' }</code>','<code>{ "nome": "Ana", "nota": 8.5 }</code>','<code>{ "nome": "Ana", }</code>'], ok:2, exp:'JSON exige aspas duplas nas chaves e nos textos, e não aceita vírgula sobrando.'},
{q:'Para enviar um objeto no corpo de um POST, você usa:', ops:['JSON.parse(objeto)','JSON.stringify(objeto) e o header Content-Type: application/json','toString()','Nada, o fetch converte sozinho'], ok:1, exp:'stringify transforma o objeto em texto JSON; o Content-Type avisa o servidor do formato.'},
{q:'Um usuário não logado tenta ver o boletim e a API responde:', ops:['200','401 Unauthorized','404','500'], ok:1, exp:'401 = não autenticado (não sabemos quem é). 403 = autenticado, mas sem permissão.'},
{q:'Onde você vê o status, os headers e o corpo de cada requisição feita pela página?', ops:['No terminal do Next','Na aba Network (Rede) das ferramentas do desenvolvedor','No package.json','No console do servidor'], ok:1, exp:'F12 → Network mostra cada requisição. No playground, a aba Rede faz o mesmo.'}
],
prog:[
{t:'Documente a API em requisições curl', enun:'Escreva os comandos <code>curl</code> para: listar as turmas com a disciplina embutida, buscar o curso 2, criar uma disciplina de 60h no curso 1, renomear a disciplina 4 para "Probabilidade e Estatística" e excluir o aviso 3.', dica:'<code>-X</code> escolhe o método, <code>-H</code> põe um header e <code>-d</code> envia o corpo. Sem <code>-X</code>, o curl usa GET (ou POST, se houver <code>-d</code>).',
coment:'Guarde esses comandos no README do projeto: são a documentação mais rápida de como a API funciona.',
arq:[{n:'api.sh', c:`# Turmas com a disciplina embutida
curl "http://localhost:3001/turmas?_embed=disciplina"

# Curso 2
curl http://localhost:3001/cursos/2

# Nova disciplina
curl -X POST http://localhost:3001/disciplinas \\
  -H "Content-Type: application/json" \\
  -d '{"cursoId":"1","nome":"Interação Humano-Computador","cargaHoraria":60}'

# Renomear a disciplina 4 (só o nome: PATCH)
curl -X PATCH http://localhost:3001/disciplinas/4 \\
  -H "Content-Type: application/json" \\
  -d '{"nome":"Probabilidade e Estatística"}'

# Excluir o aviso 3
curl -X DELETE http://localhost:3001/avisos/3
`}]},
{t:'Modele as rotas REST do boletim', enun:'Escreva a tabela de rotas REST (método, caminho, corpo e status de sucesso) para as <b>notas</b> de uma turma: listar as notas da turma, lançar uma nota, corrigir o valor de uma nota e apagar uma nota lançada por engano.', dica:'O recurso é <code>/notas</code>. Filtrar por turma é query string: <code>/notas?turmaId=2</code>. Corrigir só o valor é PATCH.',
coment:'Essa tabela vira, na aula 14, os Route Handlers da sua própria API: <code>app/api/notas/route.ts</code> e <code>app/api/notas/[id]/route.ts</code>.',
arq:[{n:'rotas-notas.md', c:`| Ação                        | Método | Caminho              | Corpo                                     | Sucesso |
|-----------------------------|--------|----------------------|-------------------------------------------|---------|
| Listar as notas da turma 2  | GET    | /notas?turmaId=2     | —                                         | 200     |
| Lançar uma nota             | POST   | /notas               | { turmaId, alunoId, avaliacao, valor }    | 201     |
| Corrigir o valor            | PATCH  | /notas/{id}          | { valor }                                 | 200     |
| Apagar nota lançada errada  | DELETE | /notas/{id}          | —                                         | 200/204 |

Erros esperados: 400/422 para valor fora de 0 a 10, 404 para id inexistente,
409 para nota repetida (mesmo aluno e avaliação).
`}]}
],
desafio:{titulo:'Consultas do coordenador', rota:'/', abrir:'app/page.tsx',
enun:`<p>No mesmo explorador, acrescente à lista <code>requisicoes</code> cinco itens, com exatamente estes rótulos:</p>
<p><b>Turmas com disciplina</b>: as turmas já com o objeto da disciplina dentro de cada uma.<br>
<b>Disciplinas de 80h ou mais</b>: filtro com operador de comparação.<br>
<b>Alunos com ar no nome</b>: busca parcial no nome, sem diferenciar maiúsculas.<br>
<b>Publicar aviso</b>: cria um aviso para a turma 2 com <code>titulo</code> e <code>data</code>.<br>
<b>Excluir aviso inexistente</b>: tenta excluir o aviso 999.</p>
<p>A tabela de consultas do json-server, no último slide da teoria, tem tudo que você precisa.</p>`,
arquivos:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'app/page.tsx':EXPLORADOR(LISTA_DES_INI)},
sol:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'app/page.tsx':EXPLORADOR(LISTA_DES_SOL)},
req:[
{t:'Turmas com a disciplina embutida', check: async t => { const pedir = async (t, rotulo) => { const b = t.$$('button').find(x => x.textContent.replace(/^(GET|POST|PUT|PATCH|DELETE)/, '').trim() === rotulo); if (!b) return { erro: 'Não achei o botão "' + rotulo + '".' }; const n = t.rede.log().length; await t.clicar(b); await t.esperar(() => t.rede.log().length > n && t.rede.ultima().ms != null, 3000); await t.espera(80); const e = t.rede.ultima(); return e && t.rede.log().length > n ? { e, json: t.rede.json(e) } : { erro: 'Nenhuma requisição saiu ao clicar em "' + rotulo + '".' }; }; const r = await pedir(t, 'Turmas com disciplina'); if (r.erro) return t.ok(false, r.erro); return t.ok(Array.isArray(r.json) && r.json.length === 3 && r.json.every(x => x.disciplina && x.disciplina.nome), 'Cada turma deve vir com o objeto disciplina (use _embed=disciplina).'); }},
{t:'Disciplinas com carga de 80h ou mais', check: async t => { const pedir = async (t, rotulo) => { const b = t.$$('button').find(x => x.textContent.replace(/^(GET|POST|PUT|PATCH|DELETE)/, '').trim() === rotulo); if (!b) return { erro: 'Não achei o botão "' + rotulo + '".' }; const n = t.rede.log().length; await t.clicar(b); await t.esperar(() => t.rede.log().length > n && t.rede.ultima().ms != null, 3000); await t.espera(80); const e = t.rede.ultima(); return e && t.rede.log().length > n ? { e, json: t.rede.json(e) } : { erro: 'Nenhuma requisição saiu ao clicar em "' + rotulo + '".' }; }; const r = await pedir(t, 'Disciplinas de 80h ou mais'); if (r.erro) return t.ok(false, r.erro); return t.ok(Array.isArray(r.json) && r.json.length === 3 && r.json.every(d => d.cargaHoraria >= 80), 'Use o operador :gte em cargaHoraria: devem vir 3 disciplinas.'); }},
{t:'Busca parcial no nome', check: async t => { const pedir = async (t, rotulo) => { const b = t.$$('button').find(x => x.textContent.replace(/^(GET|POST|PUT|PATCH|DELETE)/, '').trim() === rotulo); if (!b) return { erro: 'Não achei o botão "' + rotulo + '".' }; const n = t.rede.log().length; await t.clicar(b); await t.esperar(() => t.rede.log().length > n && t.rede.ultima().ms != null, 3000); await t.espera(80); const e = t.rede.ultima(); return e && t.rede.log().length > n ? { e, json: t.rede.json(e) } : { erro: 'Nenhuma requisição saiu ao clicar em "' + rotulo + '".' }; }; const r = await pedir(t, 'Alunos com ar no nome'); if (r.erro) return t.ok(false, r.erro); return t.ok(Array.isArray(r.json) && r.json.length === 3 && r.json.every(a => /ar/i.test(a.nome)), 'Use nome:contains=ar: devem vir Carla, Elisa e Heitor.'); }},
{t:'Aviso criado com 201', check: async t => { const pedir = async (t, rotulo) => { const b = t.$$('button').find(x => x.textContent.replace(/^(GET|POST|PUT|PATCH|DELETE)/, '').trim() === rotulo); if (!b) return { erro: 'Não achei o botão "' + rotulo + '".' }; const n = t.rede.log().length; await t.clicar(b); await t.esperar(() => t.rede.log().length > n && t.rede.ultima().ms != null, 3000); await t.espera(80); const e = t.rede.ultima(); return e && t.rede.log().length > n ? { e, json: t.rede.json(e) } : { erro: 'Nenhuma requisição saiu ao clicar em "' + rotulo + '".' }; }; const r = await pedir(t, 'Publicar aviso'); if (r.erro) return t.ok(false, r.erro); const c = t.rede.corpoEnviado(r.e) || {}; return t.ok(r.e.metodo === 'POST' && /\/avisos$/.test(r.e.url) && r.e.status === 201 && c.titulo && c.data && String(c.turmaId) === '2', 'POST /avisos com turmaId "2", titulo e data, respondendo 201.'); }},
{t:'Exclusão de aviso inexistente responde 404', check: async t => { const pedir = async (t, rotulo) => { const b = t.$$('button').find(x => x.textContent.replace(/^(GET|POST|PUT|PATCH|DELETE)/, '').trim() === rotulo); if (!b) return { erro: 'Não achei o botão "' + rotulo + '".' }; const n = t.rede.log().length; await t.clicar(b); await t.esperar(() => t.rede.log().length > n && t.rede.ultima().ms != null, 3000); await t.espera(80); const e = t.rede.ultima(); return e && t.rede.log().length > n ? { e, json: t.rede.json(e) } : { erro: 'Nenhuma requisição saiu ao clicar em "' + rotulo + '".' }; }; const r = await pedir(t, 'Excluir aviso inexistente'); if (r.erro) return t.ok(false, r.erro); return t.ok(r.e.metodo === 'DELETE' && /\/avisos\/999$/.test(r.e.url) && r.e.status === 404, 'DELETE /avisos/999 deve responder 404.'); }},
{t:'Nenhum erro de TypeScript', check: async t => t.ok(t.erros().length === 0 && !t.temErroDeExecucao(), 'Ainda há erros na aba Problemas.')}
]},
projeto:{versao:'V4.0 · parte 1',
intro:`<p>O Portal ganha uma API de verdade para conversar: o <b>json-server</b>, rodando ao lado do Next.js. Ela vai servir as aulas 10 a 12; na unidade 4 você troca por uma API própria e, na unidade 5, pelo banco.</p>`,
passos:[
{t:'Instale o json-server', d:'<p>Como dependência de desenvolvimento: ele só existe para estudo e testes.</p>', cmd:`npm install -D json-server`},
{t:'Crie o db.json na raiz do projeto', d:'<p>São os mesmos dados da API simulada do playground.</p>', arq:[{n:'db.json', c:DB_JSON}]},
{t:'Acrescente um script', d:'<p>No <code>package.json</code>, em <code>"scripts"</code>, inclua a linha abaixo. A porta 3001 evita conflito com o Next, que usa a 3000.</p>', arq:[{n:'package.json (trecho)', c:`"scripts": {
  "dev": "next dev",
  "api": "json-server db.json --port 3001",
  "build": "next build",
  "start": "next start",
  "lint": "eslint"
}
`}]},
{t:'Rode a API e teste', d:'<p>Num segundo terminal (o primeiro continua com <code>npm run dev</code>):</p>', cmd:`npm run api
# em outro terminal:
curl http://localhost:3001/alunos
curl -i http://localhost:3001/alunos/999
curl "http://localhost:3001/turmas?_embed=disciplina"`},
{t:'Inspecione no navegador', d:'<p>Abra <code>http://localhost:3001/alunos</code> no navegador. Depois abra o Portal com F12 → <b>Network</b> e recarregue a página: ainda não há chamadas à API. Elas começam na próxima aula.</p>'},
{t:'Variável de ambiente para o endereço', d:'<p>Para não espalhar <code>http://localhost:3001</code> pelo código, crie o <code>.env.local</code>. Variáveis com o prefixo <code>NEXT_PUBLIC_</code> ficam disponíveis no navegador.</p>', arq:[{n:'.env.local', c:`NEXT_PUBLIC_API_URL=http://localhost:3001
`}]}
],
checklist:['<code>json-server</code> instalado como dependência de desenvolvimento','<code>db.json</code> na raiz e o script <code>npm run api</code>','API respondendo em <code>http://localhost:3001/alunos</code>','Testados GET, POST, PATCH e DELETE com curl','<code>.env.local</code> com <code>NEXT_PUBLIC_API_URL</code> (e fora do Git)'],
commit:`git add .
git commit -m "Aula 09: API de estudo com json-server"
git push`}
});
}

{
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
}

{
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
}

{
/* Aula 12 — Gerenciamento de dados remotos (TanStack Query) */
const API_SIMPLES = `import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:3001",
  timeout: 5000,
});
`;
const SERV_DISC = `import { api } from "@/lib/http/api";
import type { Disciplina } from "@/types/api";

export async function listarDisciplinas(cursoId?: string): Promise<Disciplina[]> {
  const { data } = await api.get<Disciplina[]>("/disciplinas", {
    params: { _sort: "nome", ...(cursoId ? { cursoId } : {}) },
  });
  return data;
}

export async function criarDisciplina(dados: Omit<Disciplina, "id">): Promise<Disciplina> {
  const { data } = await api.post<Disciplina>("/disciplinas", dados);
  return data;
}
`;
const PROVIDER = `"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

export function QueryProvider({ children }: { children: React.ReactNode }) {
  // useState garante um único QueryClient por navegador, mesmo com re-renderizações.
  const [cliente] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60_000, // dados valem 1 minuto antes de serem buscados de novo
            retry: 1,          // uma nova tentativa em caso de erro (o padrão é 3)
          },
        },
      }),
  );
  return <QueryClientProvider client={cliente}>{children}</QueryClientProvider>;
}
`;
const LAYOUT_QUERY = `import type { Metadata } from "next";
import "./globals.css";
import { QueryProvider } from "@/providers/QueryProvider";

export const metadata: Metadata = { title: "Portal Acadêmico" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-100 text-slate-900">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
`;
const CATALOGO_INI = `"use client";

import { useEffect, useState } from "react";
import type { Disciplina } from "@/types/api";
import { listarDisciplinas } from "@/services/disciplinas";

// Versão "na mão" da aula 10: três estados, useEffect e nenhum cache.
export function CatalogoDisciplinas() {
  const [curso, setCurso] = useState("");
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [nova, setNova] = useState("");

  useEffect(() => {
    setCarregando(true);
    listarDisciplinas(curso || undefined)
      .then(setDisciplinas)
      .finally(() => setCarregando(false));
  }, [curso]);

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-2xl font-bold">Disciplinas</h1>
        <select id="curso" value={curso} onChange={(e) => setCurso(e.target.value)} className="rounded-lg border px-3 py-2">
          <option value="">Todos os cursos</option>
          <option value="1">ADS</option>
          <option value="2">Ciência da Computação</option>
        </select>
      </div>

      {carregando && <p className="text-slate-500">Carregando…</p>}
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {disciplinas.map((d) => (
          <li key={d.id} className="flex justify-between px-4 py-2">
            <span>{d.nome}</span>
            <span className="text-sm text-slate-500">{d.cargaHoraria} h</span>
          </li>
        ))}
      </ul>

      <form className="flex gap-2">
        <input id="nova-disciplina" value={nova} onChange={(e) => setNova(e.target.value)} placeholder="Nova disciplina (curso ADS, 60 h)" className="flex-1 rounded-lg border px-3 py-2" />
        <button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">Adicionar</button>
      </form>
    </section>
  );
}
`;
const CATALOGO_SOL = `"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { criarDisciplina, listarDisciplinas } from "@/services/disciplinas";

export function CatalogoDisciplinas() {
  const [curso, setCurso] = useState("");
  const [nova, setNova] = useState("");
  const queryClient = useQueryClient();

  // A chave inclui o filtro: cada curso tem o seu lugar no cache.
  const { data: disciplinas = [], isPending, isError, isFetching } = useQuery({
    queryKey: ["disciplinas", curso],
    queryFn: () => listarDisciplinas(curso || undefined),
  });

  const adicionar = useMutation({
    mutationFn: criarDisciplina,
    onSuccess: () => {
      setNova("");
      // Marca todas as listas de disciplinas como velhas: as que estão na tela são buscadas de novo.
      queryClient.invalidateQueries({ queryKey: ["disciplinas"] });
    },
  });

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-2xl font-bold">Disciplinas</h1>
        {isFetching && !isPending && <span className="text-sm text-slate-500">Atualizando…</span>}
        <select id="curso" value={curso} onChange={(e) => setCurso(e.target.value)} className="rounded-lg border px-3 py-2">
          <option value="">Todos os cursos</option>
          <option value="1">ADS</option>
          <option value="2">Ciência da Computação</option>
        </select>
      </div>

      {isPending && <p className="text-slate-500">Carregando disciplinas…</p>}
      {isError && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-red-700">Não foi possível carregar as disciplinas.</p>}
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {disciplinas.map((d) => (
          <li key={d.id} className="flex justify-between px-4 py-2">
            <span>{d.nome}</span>
            <span className="text-sm text-slate-500">{d.cargaHoraria} h</span>
          </li>
        ))}
      </ul>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (nova.trim().length >= 3) adicionar.mutate({ nome: nova.trim(), cursoId: "1", cargaHoraria: 60 });
        }}
        className="flex gap-2"
      >
        <input id="nova-disciplina" value={nova} onChange={(e) => setNova(e.target.value)} placeholder="Nova disciplina (curso ADS, 60 h)" className="flex-1 rounded-lg border px-3 py-2" />
        <button disabled={adicionar.isPending} className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50">
          {adicionar.isPending ? "Adicionando…" : "Adicionar"}
        </button>
      </form>
      {adicionar.isError && <p role="alert" className="text-sm text-red-600">Não foi possível adicionar.</p>}
    </section>
  );
}
`;
const PAGINA_12 = `import { CatalogoDisciplinas } from "@/components/CatalogoDisciplinas";

export default function Pagina() {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <CatalogoDisciplinas />
    </main>
  );
}
`;
const MURAL_INI = `"use client";

// Use TanStack Query (o QueryProvider já está no layout) e funções de services/avisos.ts.

export default function Mural() {
  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Mural de avisos</h1>
    </main>
  );
}
`;

MODS.push({
id:'tanstack', n:12, u:3, curto:'TanStack Query',
titulo:'Gerenciamento de dados remotos',
sub:'TanStack Query, useQuery, useMutation, cache, invalidação e loading',
slides:[
{t:'Como gerenciar dados remotos?', h:`
<div class="problema"><b>O problema</b>Cada tela do Portal repete o mesmo ritual da aula 10: <code>useEffect</code>, três estados, <code>AbortController</code>. O professor sai do catálogo e volta: tudo é buscado de novo. Cadastra uma disciplina: a lista não sabe que precisa atualizar. Duas telas mostram as mesmas turmas, cada uma com a sua cópia, uma delas desatualizada.</div>
<p class="lead">O <b>TanStack Query</b> (antigo React Query) cuida do <b>estado do servidor</b>: busca, guarda em cache, sabe quando os dados envelheceram, busca de novo na hora certa e atualiza todas as telas que usam o mesmo dado.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>diferenciar estado do servidor de estado do cliente;</li>
<li>configurar o <code>QueryClient</code> e buscar dados com <code>useQuery</code>;</li>
<li>usar chaves com parâmetros, <code>staleTime</code> e <code>retry</code>;</li>
<li>alterar dados com <code>useMutation</code> e atualizar a tela com <code>invalidateQueries</code>.</li></ul></div>`},
{t:'Dois tipos de estado', h:`
<table class="cmp"><tr><th></th><th>Estado do cliente</th><th>Estado do servidor</th></tr>
<tr><td>Exemplos</td><td>Aba aberta, texto da busca, modal visível</td><td>Alunos, turmas, notas, avisos</td></tr>
<tr><td>Dono</td><td>A tela</td><td>O servidor; a tela tem só uma cópia</td></tr>
<tr><td>Pode ficar desatualizado?</td><td>Não</td><td>Sim: alguém pode ter mudado no outro computador</td></tr>
<tr><td>Ferramenta</td><td><code>useState</code>, Context</td><td><b>TanStack Query</b> (no cliente) ou Server Components (aula 13)</td></tr></table>
<div class="free">Guardar dados da API em <code>useState</code> mistura os dois. O TanStack Query trata o que vem do servidor como um <b>cache</b> que precisa de cuidado: tem idade, pode ser compartilhado e pode ser invalidado.</div>`},
{t:'Configurando', rota:'/', h:`
<pre class="t">npm install @tanstack/react-query</pre>
<p>Um <code>QueryClient</code> guarda o cache. Ele é criado num Client Component, que envolve a aplicação no layout. As opções em <code>defaultOptions</code> valem para todas as consultas.</p>`,
arq:[{n:'providers/QueryProvider.tsx', c:PROVIDER},{n:'app/layout.tsx', c:LAYOUT_QUERY},{n:'app/page.tsx', c:`"use client";

import { useQuery } from "@tanstack/react-query";

export default function Contagem() {
  const { data, isPending } = useQuery({
    queryKey: ["alunos"],
    queryFn: async () => {
      const res = await fetch("http://localhost:3001/alunos");
      if (!res.ok) throw new Error("HTTP " + res.status);
      return (await res.json()) as { id: string }[];
    },
  });
  return <p className="p-8 text-xl">{isPending ? "Contando…" : data?.length + " alunos"}</p>;
}
`},{n:'app/globals.css', c:CSS}]},
{t:'useQuery', h:`
<pre class="t">const { data, isPending, isError, error, isFetching, refetch } = useQuery({
  queryKey: ["turmas", turmaId],           // identifica o dado no cache
  queryFn: () =&gt; buscarTurma(turmaId),      // uma função que devolve uma Promise
  enabled: Boolean(turmaId),               // só busca quando houver turma escolhida
});</pre>
<table class="cmp"><tr><th>Campo</th><th>Quando é verdadeiro</th></tr>
<tr><td><code>isPending</code></td><td>Ainda não há dado nenhum (primeira carga)</td></tr>
<tr><td><code>isError</code> / <code>error</code></td><td>A <code>queryFn</code> rejeitou (depois das novas tentativas)</td></tr>
<tr><td><code>isFetching</code></td><td>Há uma busca em andamento, mesmo já existindo dado na tela</td></tr>
<tr><td><code>data</code></td><td>O último resultado bom, tipado pelo retorno da <code>queryFn</code></td></tr></table>
<div class="free">A <code>queryFn</code> é o serviço da aula 11. Erro tem que <b>rejeitar</b>: com fetch, não esqueça o <code>res.ok</code>; com Axios, já é assim.</div>`},
{t:'Chaves de consulta', h:`
<p class="lead">A <code>queryKey</code> é o endereço do dado no cache. Ela é um array e deve conter <b>tudo de que a busca depende</b>.</p>
<table class="cmp"><tr><th>Chave</th><th>Dado</th></tr>
<tr><td><code>["disciplinas"]</code></td><td>Todas as disciplinas</td></tr>
<tr><td><code>["disciplinas", "2"]</code></td><td>Disciplinas do curso 2</td></tr>
<tr><td><code>["turmas", 3]</code></td><td>A turma 3</td></tr>
<tr><td><code>["alunos", { turmaId: 2, busca: "ana" }]</code></td><td>Uma busca filtrada</td></tr></table>
<div class="cards">
<div class="card"><b>Mudou a chave, nova busca</b>Trocar o curso no select muda a chave; o TanStack busca sozinho. Nada de <code>useEffect</code> com dependências.</div>
<div class="card"><b>Hierarquia</b><code>invalidateQueries({ queryKey: ["disciplinas"] })</code> atinge todas as chaves que começam com <code>"disciplinas"</code>.</div>
</div>`},
{t:'Cache e frescor', h:`
<div class="fluxo"><div><b>fresh</b>Dentro do <code>staleTime</code>: usa o cache, não busca</div><span>→</span><div><b>stale</b>Mostra o cache na hora e busca de novo em segundo plano</div><span>→</span><div><b>inativo</b>Nenhuma tela usa; some do cache depois do <code>gcTime</code> (5 min)</div></div>
<table class="cmp"><tr><th>Opção</th><th>Padrão</th><th>Sugestão no Portal</th></tr>
<tr><td><code>staleTime</code></td><td>0 (sempre velho)</td><td>30 s a 5 min, conforme o dado muda</td></tr>
<tr><td><code>gcTime</code></td><td>5 min</td><td>Manter</td></tr>
<tr><td><code>retry</code></td><td>3 novas tentativas</td><td>1 (a tela de erro aparece mais rápido)</td></tr>
<tr><td><code>refetchOnWindowFocus</code></td><td>true</td><td>Manter: volta da outra aba com dados atualizados</td></tr></table>`},
{t:'useMutation e invalidação', rota:'/', h:`
<p class="lead">Para criar, alterar ou excluir, use <code>useMutation</code>. Depois do sucesso, <b>invalide</b> as consultas afetadas: elas são marcadas como velhas e as que estão na tela são buscadas de novo.</p>
<pre class="t">const queryClient = useQueryClient();
const criar = useMutation({
  mutationFn: criarDisciplina,                          // (dados) =&gt; Promise
  onSuccess: () =&gt; queryClient.invalidateQueries({ queryKey: ["disciplinas"] }),
});

criar.mutate({ nome: "IHC", cursoId: "1", cargaHoraria: 60 });
criar.isPending;   // enquanto envia: desative o botão
criar.isError;     // deu erro</pre>`,
arq:[{n:'components/CatalogoDisciplinas.tsx', c:CATALOGO_SOL},{n:'services/disciplinas.ts', c:SERV_DISC},{n:'providers/QueryProvider.tsx', c:PROVIDER},{n:'app/layout.tsx', c:LAYOUT_QUERY},{n:'app/page.tsx', c:PAGINA_12},{n:'lib/http/api.ts', c:API_SIMPLES},{n:'types/api.ts', c:TIPOS_API},{n:'app/globals.css', c:CSS}]},
{t:'Atualização otimista', h:`
<p>Em ações rápidas e quase sempre bem-sucedidas (marcar presença, curtir um aviso), dá para atualizar a tela <b>antes</b> da resposta e desfazer se der erro.</p>
<pre class="t">useMutation({
  mutationFn: removerAviso,
  onMutate: async (id) =&gt; {
    await queryClient.cancelQueries({ queryKey: ["avisos"] });
    const anterior = queryClient.getQueryData&lt;Aviso[]&gt;(["avisos"]);
    queryClient.setQueryData&lt;Aviso[]&gt;(["avisos"], (lista) =&gt; lista?.filter((a) =&gt; a.id !== id));
    return { anterior };                                   // vai para o onError
  },
  onError: (_erro, _id, contexto) =&gt; queryClient.setQueryData(["avisos"], contexto?.anterior),
  onSettled: () =&gt; queryClient.invalidateQueries({ queryKey: ["avisos"] }),
});</pre>`},
{t:'Organizando: hooks de dados', h:`
<pre class="t">// hooks/useDisciplinas.ts
export function useDisciplinas(cursoId?: string) {
  return useQuery({ queryKey: ["disciplinas", cursoId ?? ""], queryFn: () =&gt; listarDisciplinas(cursoId) });
}

// no componente
const { data, isPending } = useDisciplinas(curso);</pre>
<div class="cards">
<div class="card"><b>Camadas</b>Componente → hook de dados → serviço → instância → API.</div>
<div class="card"><b>Devtools</b><code>@tanstack/react-query-devtools</code> mostra o cache, a idade de cada consulta e as buscas em andamento.</div>
<div class="card"><b>Quando não usar</b>Página que só mostra dados e não muda no navegador: um Server Component com <code>await</code> resolve com menos JavaScript (aula 13).</div>
</div>`}
],
resumo:['Estado do servidor é um cache: tem idade, é compartilhado e pode ser invalidado.','<code>QueryClientProvider</code> num Client Component envolve a aplicação; <code>defaultOptions</code> define <code>staleTime</code> e <code>retry</code>.','<code>useQuery({ queryKey, queryFn })</code> entrega <code>data</code>, <code>isPending</code>, <code>isError</code> e <code>isFetching</code>.','A chave contém tudo de que a busca depende; mudou a chave, nova busca.','<code>useMutation</code> altera dados; <code>invalidateQueries</code> atualiza as telas afetadas.'],
oficinaIntro:`<p>O catálogo de disciplinas busca os dados "na mão", com <code>useEffect</code>, e não tem cache. Troque por TanStack Query. Na aba Rede, conte as requisições: menos é melhor.</p>`,
oficina:{rota:'/', abrir:'components/CatalogoDisciplinas.tsx', arquivos:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'types/api.ts':TIPOS_API, 'lib/http/api.ts':API_SIMPLES, 'services/disciplinas.ts':SERV_DISC, 'app/page.tsx':PAGINA_12, 'components/CatalogoDisciplinas.tsx':CATALOGO_INI},
sol:{'app/layout.tsx':LAYOUT_QUERY, 'app/globals.css':CSS, 'types/api.ts':TIPOS_API, 'lib/http/api.ts':API_SIMPLES, 'services/disciplinas.ts':SERV_DISC, 'app/page.tsx':PAGINA_12, 'components/CatalogoDisciplinas.tsx':CATALOGO_SOL, 'providers/QueryProvider.tsx':PROVIDER}},
pratica:[
{t:'Configure o QueryClient', d:'Crie <code>providers/QueryProvider.tsx</code> (<code>"use client"</code>) com <code>useState(() =&gt; new QueryClient(...))</code> e <code>QueryClientProvider</code>. No <code>app/layout.tsx</code>, envolva o <code>{children}</code> com ele.', obs:'O layout continua Server Component: ele só renderiza o Provider, que é Client.',
check: async t => { const p = t.acharArquivo(/^providers\/QueryProvider\.tsx$/); if (!p) return t.ok(false, 'Crie providers/QueryProvider.tsx.'); const f = t.fonte(p); if (!/^\s*["']use client["']/.test(f) || !/new\s+QueryClient/.test(f) || !/QueryClientProvider/.test(f)) return t.ok(false, 'O provider precisa de "use client", new QueryClient e QueryClientProvider.'); return t.ok(/QueryProvider/.test(t.fonte('app/layout.tsx')), 'Envolva o children do layout com <QueryProvider>.'); }},
{t:'Busque com useQuery', d:'No catálogo, apague o <code>useEffect</code> e os estados de dados. Use <code>useQuery({ queryKey: ["disciplinas", curso], queryFn: () =&gt; listarDisciplinas(curso || undefined) })</code> e desenhe <code>data</code>.', obs:'O filtro de curso continua funcionando sem nenhum <code>useEffect</code>: mudar o <code>curso</code> muda a chave.',
check: async t => { const f = t.fonte('components/CatalogoDisciplinas.tsx'); if (!/useQuery\s*\(/.test(f) || !/queryKey\s*:/.test(f)) return t.ok(false, 'Use useQuery com queryKey e queryFn.'); const ok = await t.esperar(() => t.$$('li').length === 6, 3000); return t.ok(ok, 'As 6 disciplinas devem aparecer.'); }},
{t:'Carregando e erro', d:'Mostre <b>Carregando disciplinas…</b> quando <code>isPending</code> e <b>Não foi possível carregar as disciplinas.</b> quando <code>isError</code>. No provider, use <code>retry: 1</code>.', obs:'Com o padrão de 3 novas tentativas, a mensagem de erro demoraria uns 7 segundos para aparecer.',
check: async t => { t.rede.config({ latencia: 1200 }); await t.remontar(); const viu = /carregando disciplinas/i.test(t.texto()); await t.esperar(() => t.$$('li').length === 6, 4000); t.rede.config({ latencia: 120, fora: true }); await t.remontar(); const erro = await t.esperar(() => /não foi possível carregar as disciplinas/i.test(t.texto()), 4500); const _r = t.ok(viu && erro, 'Mostre "Carregando disciplinas…" na primeira carga e a mensagem de erro com a API fora do ar (use retry: 1).'); t.rede.config({ fora: false }); await t.remontar(); return _r; }},
{t:'Filtro pela chave', d:'Confira que a <code>queryKey</code> inclui o curso. Escolha <b>Ciência da Computação</b> no select: só as 2 disciplinas do curso 2 aparecem, buscadas com <code>?cursoId=2</code>.', obs:'Cada curso tem a sua entrada no cache.',
check: async t => { await t.esperar(() => t.$$('li').length === 6, 3000); await t.digitar('#curso', '2'); const ok = await t.esperar(() => t.$$('li').length === 2, 3000); const e = t.rede.ultima(x => /\/disciplinas/.test(x.url)); await t.digitar('#curso', ''); return t.ok(ok && e && /cursoId=2/.test(e.url) && /Estruturas de Dados/.test(t.texto() + ''), 'Com o curso 2, aparecem 2 disciplinas, buscadas com cursoId=2.'); }},
{t:'Use o cache', d:'No <code>QueryClient</code>, defina <code>staleTime: 60_000</code>. Troque para o curso 2 e volte para <b>Todos os cursos</b>: a lista aparece na hora e nenhuma requisição nova sai.', obs:'Sem <code>staleTime</code>, o cache aparece na hora mas uma nova busca sai em segundo plano. Veja a diferença na aba Rede.',
check: async t => { await t.esperar(() => t.$$('li').length === 6, 3000); await t.digitar('#curso', '2'); await t.esperar(() => t.$$('li').length === 2, 3000); const n = t.rede.log().length; await t.digitar('#curso', ''); const rapido = t.$$('li').length === 6; await t.espera(500); const novas = t.rede.log().slice(n).filter(x => /\/disciplinas/.test(x.url) && x.metodo === 'GET'); return t.ok(rapido && novas.length === 0, 'Ao voltar para "Todos", a lista aparece na hora e não sai outra requisição (staleTime).'); }},
{t:'Adicione com useMutation', d:'O formulário usa <code>useMutation({ mutationFn: criarDisciplina, onSuccess: () =&gt; queryClient.invalidateQueries({ queryKey: ["disciplinas"] }) })</code>. Ao enviar, crie a disciplina no curso 1 com 60 h e limpe o campo.', obs:'Na aba Rede: o POST e, logo depois, o GET que a invalidação disparou.',
check: async t => { await t.esperar(() => t.$$('li').length === 6, 3000); await t.digitar('#nova-disciplina', 'Computação Gráfica'); const b = t.$$('button').find(x => /adicionar/i.test(x.textContent)); if (!b) return t.ok(false, 'Falta o botão "Adicionar".'); await t.clicar(b); const ok = await t.esperar(() => /Computação Gráfica/.test(t.texto()) && t.$$('li').length === 7, 3500); const log = t.rede.log(); const iPost = log.findIndex(x => x.metodo === 'POST' && x.status === 201); const depois = iPost >= 0 && log.slice(iPost + 1).some(x => x.metodo === 'GET' && /\/disciplinas/.test(x.url)); return t.ok(ok && depois && /useMutation/.test(t.fonte('components/CatalogoDisciplinas.tsx')), 'Adicionar faz POST e, depois, um GET da lista (invalidateQueries); a nova disciplina aparece.'); }},
{t:'Sem useEffect e sem erros', d:'Confira que o catálogo não tem mais <code>useEffect</code> nem estado guardando a lista, e que a aba Problemas está vazia.', obs:'Compare o tamanho do componente com a versão inicial.',
check: async t => { const f = t.fonte('components/CatalogoDisciplinas.tsx'); return t.ok(!/useEffect/.test(f) && !/useState<\s*Disciplina\[\]\s*>/.test(f) && t.erros().length === 0, 'Remova o useEffect e o estado da lista; nenhum erro de TypeScript.'); }}
],
quiz:[
{q:'Qual destes é estado do servidor?', ops:['Se o menu está aberto','O texto digitado na busca','A lista de turmas vinda da API','A aba selecionada'], ok:2, exp:'O dono da lista de turmas é o servidor; a tela tem uma cópia que pode envelhecer.'},
{q:'O que faz a <code>queryKey</code>?', ops:['Autentica a requisição','Identifica o dado no cache e dispara nova busca quando muda','Define a URL','Define o tempo de cache'], ok:1, exp:'A chave deve conter tudo de que a busca depende, como filtros e ids.'},
{q:'Diferença entre <code>isPending</code> e <code>isFetching</code>:', ops:['São iguais','isPending: ainda não há dado; isFetching: há uma busca em andamento, mesmo com dado na tela','isFetching só existe em mutações','isPending indica erro'], ok:1, exp:'Na volta para uma tela já visitada, isPending é false (há cache) e isFetching pode ser true (atualizando).'},
{q:'Com <code>staleTime: 60_000</code>, voltar a uma lista buscada há 20 segundos:', ops:['Busca de novo','Usa o cache sem nova requisição','Mostra Carregando','Dá erro'], ok:1, exp:'Dentro do staleTime o dado é fresco: o TanStack usa o cache e não busca.'},
{q:'Depois de criar uma disciplina com <code>useMutation</code>, como atualizar a lista?', ops:['Recarregar a página','queryClient.invalidateQueries({ queryKey: ["disciplinas"] })','Chamar useQuery de novo','setState com a lista'], ok:1, exp:'A invalidação marca as consultas como velhas e busca de novo as que estão na tela.'},
{q:'Por que o <code>QueryClient</code> é criado dentro de <code>useState(() =&gt; new QueryClient())</code>?', ops:['Por estilo','Para existir um único cliente por navegador, sem recriar a cada renderização','Para funcionar no servidor','Porque é obrigatório no TypeScript'], ok:1, exp:'Criar no corpo do componente faria um cache novo (vazio) a cada renderização.'},
{q:'A <code>queryFn</code> usa fetch e a API devolveu 500. O TanStack mostra erro?', ops:['Sim, sempre','Só se a queryFn rejeitar: confira res.ok e lance um erro','Nunca','Só com Axios'], ok:1, exp:'Para o TanStack, erro é Promise rejeitada. fetch não rejeita em 500 sozinho.'},
{q:'Quando faz sentido uma atualização otimista?', ops:['Em toda mutação','Em ações rápidas que quase sempre dão certo, como marcar presença, com desfazer em caso de erro','Só em formulários longos','Nunca'], ok:1, exp:'A tela responde na hora; se a API falhar, o onError devolve o estado anterior.'}
],
prog:[
{t:'Hook de dados com detalhe da turma', enun:'Crie <code>hooks/useTurma.ts</code> com <code>useTurma(id?: string)</code>: busca <code>/turmas/{id}?_embed=disciplina</code> só quando houver id (<code>enabled</code>). Use-o numa página com um select de turmas.', dica:'A chave é <code>["turmas", id]</code> e a opção <code>enabled: Boolean(id)</code> impede a busca com id vazio.',
coment:'Volte para uma turma já vista: ela aparece na hora, vinda do cache.',
arq:[{n:'hooks/useTurma.ts', c:`"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/http/api";
import type { Turma } from "@/types/api";

export function useTurma(id?: string) {
  return useQuery({
    queryKey: ["turmas", id],
    queryFn: async () => (await api.get<Turma>(\`/turmas/\${id}\`, { params: { _embed: "disciplina" } })).data,
    enabled: Boolean(id),
  });
}
`},{n:'app/page.tsx', c:`"use client";

import { useState } from "react";
import { useTurma } from "@/hooks/useTurma";

export default function Turmas() {
  const [id, setId] = useState("");
  const { data, isFetching } = useTurma(id || undefined);

  return (
    <main className="max-w-sm space-y-3 p-8">
      <select value={id} onChange={(e) => setId(e.target.value)} className="w-full rounded-lg border px-3 py-2">
        <option value="">Escolha a turma</option>
        <option value="1">Turma 1</option>
        <option value="2">Turma 2</option>
        <option value="3">Turma 3</option>
      </select>
      {isFetching && <p className="text-slate-500">Buscando…</p>}
      {data && <p><b>{data.disciplina?.nome}</b> · {data.professor} · {data.vagas} vagas</p>}
    </main>
  );
}
`},{n:'providers/QueryProvider.tsx', c:PROVIDER},{n:'app/layout.tsx', c:LAYOUT_QUERY},{n:'lib/http/api.ts', c:API_SIMPLES},{n:'types/api.ts', c:TIPOS_API},{n:'app/globals.css', c:CSS}]},
{t:'Paginação com placeholderData', enun:'Liste os alunos de 3 em 3 com <code>/alunos?_sort=nome&amp;_page=N&amp;_per_page=3</code>, com botões Anterior e Próxima. Ao trocar de página, a lista antiga fica na tela até a nova chegar.', dica:'A chave é <code>["alunos", "pagina", pagina]</code>. Use <code>placeholderData: keepPreviousData</code> (importado do TanStack) e os campos <code>next</code> e <code>prev</code> da resposta.',
coment:'Sem <code>keepPreviousData</code>, cada página nova começaria em <code>isPending</code> e a lista piscaria.',
arq:[{n:'app/page.tsx', c:`"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/http/api";
import type { Aluno } from "@/types/api";

interface Pagina<T> {
  data: T[];
  pages: number;
  prev: number | null;
  next: number | null;
}

export default function Alunos() {
  const [pagina, setPagina] = useState(1);
  const { data, isFetching } = useQuery({
    queryKey: ["alunos", "pagina", pagina],
    queryFn: async () =>
      (await api.get<Pagina<Aluno>>("/alunos", { params: { _sort: "nome", _page: pagina, _per_page: 3 } })).data,
    placeholderData: keepPreviousData,
  });

  return (
    <main className="max-w-sm space-y-3 p-8">
      <ul className={"divide-y rounded-xl bg-white shadow-sm " + (isFetching ? "opacity-60" : "")}>
        {data?.data.map((a) => <li key={a.id} className="px-4 py-2">{a.nome}</li>)}
      </ul>
      <div className="flex items-center justify-between">
        <button disabled={!data?.prev} onClick={() => setPagina((p) => p - 1)} className="rounded border px-3 py-1 disabled:opacity-40">Anterior</button>
        <span className="text-sm">Página {pagina} de {data?.pages ?? "…"}</span>
        <button disabled={!data?.next} onClick={() => setPagina((p) => p + 1)} className="rounded border px-3 py-1 disabled:opacity-40">Próxima</button>
      </div>
    </main>
  );
}
`},{n:'providers/QueryProvider.tsx', c:PROVIDER},{n:'app/layout.tsx', c:LAYOUT_QUERY},{n:'lib/http/api.ts', c:API_SIMPLES},{n:'types/api.ts', c:TIPOS_API},{n:'app/globals.css', c:CSS}]}
],
desafio:{titulo:'Mural de avisos', rota:'/', abrir:'app/page.tsx',
enun:`<p>O <code>QueryProvider</code> já está no layout. Construa o mural de avisos das turmas com TanStack Query:</p>
<p><code>services/avisos.ts</code> com <code>listarAvisos()</code> (do mais recente para o mais antigo: <code>_sort=-data</code>), <code>criarAviso(dados)</code> e <code>removerAviso(id)</code>, usando a instância <code>api</code>.</p>
<p>Na página: <b>Carregando avisos…</b> na primeira carga; cada aviso num <code>&lt;li&gt;</code> com o título e um botão <b>Excluir</b>; um formulário com <code>&lt;input id="titulo"&gt;</code>, <code>&lt;select id="turma"&gt;</code> (turmas 1, 2 e 3) e o botão <b>Publicar</b>, que cria o aviso com a data de hoje. Depois de publicar ou excluir, a lista se atualiza por invalidação.</p>`,
arquivos:{'app/layout.tsx':LAYOUT_QUERY, 'app/globals.css':CSS, 'providers/QueryProvider.tsx':PROVIDER, 'types/api.ts':TIPOS_API, 'lib/http/api.ts':API_SIMPLES, 'app/page.tsx':MURAL_INI},
sol:{'app/layout.tsx':LAYOUT_QUERY, 'app/globals.css':CSS, 'providers/QueryProvider.tsx':PROVIDER, 'types/api.ts':TIPOS_API, 'lib/http/api.ts':API_SIMPLES,
'services/avisos.ts':`import { api } from "@/lib/http/api";
import type { Aviso } from "@/types/api";

export async function listarAvisos(): Promise<Aviso[]> {
  const { data } = await api.get<Aviso[]>("/avisos", { params: { _sort: "-data" } });
  return data;
}

export async function criarAviso(dados: Omit<Aviso, "id">): Promise<Aviso> {
  const { data } = await api.post<Aviso>("/avisos", dados);
  return data;
}

export async function removerAviso(id: string): Promise<void> {
  await api.delete(\`/avisos/\${id}\`);
}
`,
'app/page.tsx':`"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { criarAviso, listarAvisos, removerAviso } from "@/services/avisos";

const hoje = () => new Date().toISOString().slice(0, 10);

export default function Mural() {
  const queryClient = useQueryClient();
  const [titulo, setTitulo] = useState("");
  const [turma, setTurma] = useState("1");

  const { data: avisos = [], isPending, isError } = useQuery({ queryKey: ["avisos"], queryFn: listarAvisos });
  const atualizar = () => queryClient.invalidateQueries({ queryKey: ["avisos"] });

  const publicar = useMutation({
    mutationFn: criarAviso,
    onSuccess: () => {
      setTitulo("");
      atualizar();
    },
  });
  const excluir = useMutation({ mutationFn: removerAviso, onSuccess: atualizar });

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Mural de avisos</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (titulo.trim()) publicar.mutate({ titulo: titulo.trim(), turmaId: turma, data: hoje() });
        }}
        className="flex flex-wrap gap-2 rounded-xl bg-white p-4 shadow-sm"
      >
        <input id="titulo" value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Título do aviso" className="min-w-48 flex-1 rounded-lg border px-3 py-2" />
        <select id="turma" value={turma} onChange={(e) => setTurma(e.target.value)} className="rounded-lg border px-3 py-2">
          <option value="1">Turma 1</option>
          <option value="2">Turma 2</option>
          <option value="3">Turma 3</option>
        </select>
        <button disabled={publicar.isPending} className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50">Publicar</button>
      </form>

      {isPending && <p className="text-slate-500">Carregando avisos…</p>}
      {isError && <p role="alert" className="text-red-600">Não foi possível carregar os avisos.</p>}
      <ul className="space-y-2">
        {avisos.map((a) => (
          <li key={a.id} className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm">
            <span>
              <b>{a.titulo}</b>
              <span className="ml-2 text-sm text-slate-500">Turma {a.turmaId} · {a.data.split("-").reverse().join("/")}</span>
            </span>
            <button onClick={() => excluir.mutate(a.id)} className="text-sm text-red-700">Excluir</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
`},
req:[
{t:'Serviço de avisos com a instância api', check: async t => { const s = t.fonte('services/avisos.ts'); if (!s) return t.ok(false, 'Crie services/avisos.ts.'); return t.ok(['listarAvisos','criarAviso','removerAviso'].every(n => new RegExp('export\\s+(async\\s+)?function\\s+' + n).test(s)) && /from\s+["']@\/lib\/http\/api["']/.test(s), 'Exporte listarAvisos, criarAviso e removerAviso usando @/lib/http/api.'); }},
{t:'Avisos com useQuery, do mais recente ao mais antigo', check: async t => { if (!/useQuery\s*\(/.test(t.fonte('app/page.tsx'))) return t.ok(false, 'Use useQuery na página.'); const ok = await t.esperar(() => t.$$('li').length === 3, 3000); return t.ok(ok && /etapa 1/.test(t.$('li').textContent) && /Monitoria/.test(t.$$('li')[2].textContent), 'Os 3 avisos aparecem, começando por "Projeto: entrega da etapa 1" (o mais recente).'); }},
{t:'Carregando avisos na primeira carga', check: async t => { t.rede.config({ latencia: 1200 }); await t.remontar(); const viu = /carregando avisos/i.test(t.texto()); await t.esperar(() => t.$$('li').length === 3, 4000); const _r = t.ok(viu, 'Mostre "Carregando avisos…" enquanto a primeira busca não termina.'); t.rede.config({ latencia: 120 }); await t.remontar(); return _r; }},
{t:'Publicar com useMutation e invalidação', check: async t => { await t.esperar(() => t.$$('li').length >= 3, 3000); const antes = t.$$('li').length; await t.digitar('#titulo', 'Laboratório fechado na segunda'); await t.digitar('#turma', '3'); const b = t.$$('button').find(x => /publicar/i.test(x.textContent)); if (!b) return t.ok(false, 'Falta o botão "Publicar".'); await t.clicar(b); const ok = await t.esperar(() => t.$$('li').length === antes + 1 && /Laboratório fechado/.test(t.texto()), 3500); const e = t.rede.ultima(x => x.metodo === 'POST'); const c = e ? t.rede.corpoEnviado(e) : null; return t.ok(ok && e && e.status === 201 && c && String(c.turmaId) === '3' && /^\d{4}-\d{2}-\d{2}$/.test(c.data || '') && /useMutation/.test(t.fonte('app/page.tsx')), 'Publicar faz POST com turmaId "3" e a data de hoje (aaaa-mm-dd), e o aviso aparece na lista.'); }},
{t:'Excluir atualiza a lista', check: async t => { await t.esperar(() => t.$$('li').length >= 3, 3000); const antes = t.$$('li').length; const b = t.$$('li button').find(x => /excluir/i.test(x.textContent)); if (!b) return t.ok(false, 'Cada aviso precisa de um botão "Excluir".'); await t.clicar(b); const ok = await t.esperar(() => t.$$('li').length === antes - 1, 3500); const e = t.rede.ultima(x => x.metodo === 'DELETE'); return t.ok(ok && e && /\/avisos\/\w+$/.test(e.url), 'Excluir faz DELETE /avisos/{id} e o aviso some.'); }},
{t:'Nenhum erro de TypeScript', check: async t => t.ok(t.erros().length === 0 && !t.temErroDeExecucao(), 'Ainda há erros na aba Problemas.')}
]},
projeto:{versao:'V4.0',
intro:`<p>O Portal adota o TanStack Query para os dados que vêm da API no navegador. Esta aula fecha a <b>V4.0</b> e a <b>AV3</b>: HTTP, APIs e dados remotos.</p>`,
passos:[
{t:'Instale', cmd:`npm install @tanstack/react-query
npm install -D @tanstack/react-query-devtools`},
{t:'Provider', d:'<p>O provider ganha o painel de devtools, que só aparece em desenvolvimento.</p>', arq:[{n:'src/providers/QueryProvider.tsx', c:PROVIDER.replace('import { QueryClient, QueryClientProvider } from "@tanstack/react-query";', 'import { QueryClient, QueryClientProvider } from "@tanstack/react-query";\nimport { ReactQueryDevtools } from "@tanstack/react-query-devtools";').replace('return <QueryClientProvider client={cliente}>{children}</QueryClientProvider>;', 'return (\n    <QueryClientProvider client={cliente}>\n      {children}\n      <ReactQueryDevtools initialIsOpen={false} />\n    </QueryClientProvider>\n  );')}]},
{t:'Envolva a área privada', d:'<p>No <code>src/app/(private)/layout.tsx</code>, coloque o <code>&lt;QueryProvider&gt;</code> por fora do <code>&lt;UsuarioProvider&gt;</code> da aula 07.</p>'},
{t:'Hooks de dados', d:'<p>Os componentes passam a usar hooks, e os hooks usam os serviços da aula 11.</p>', arq:[{n:'src/hooks/useAlunos.ts', c:`"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { criarAluno, listarAlunos, removerAluno, type NovoAluno } from "@/services/alunos";

export function useAlunos() {
  return useQuery({ queryKey: ["alunos"], queryFn: listarAlunos });
}

export function useCriarAluno() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dados: NovoAluno) => criarAluno(dados),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["alunos"] }),
  });
}

export function useRemoverAluno() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removerAluno,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["alunos"] }),
  });
}
`}]},
{t:'Refatore a lista de alunos', d:'<p>Em <code>ListaAlunos</code>, troque o <code>useEffect</code> e os três estados por <code>const { data: alunos = [], isPending, isError } = useAlunos();</code>.</p>'},
{t:'Rubrica da AV3 (15%)', d:`<p>Avalia as aulas 09 a 12. Nota de 0 a 10, convertida no peso da AV3. Em cada critério: <b>completo</b> vale a pontuação inteira, <b>parcial</b> metade, <b>ausente</b> zero. A correção usa o repositório na tag <code>av3</code> e o projeto rodando.</p>
<table class="cmp"><tr><th>Critério</th><th>Pts</th><th>Completo</th><th>Parcial</th></tr>
<tr><td><b>1. API local</b></td><td>1,5</td><td><code>json-server</code> com <code>db.json</code> e script <code>npm run api</code>; endereço em <code>NEXT_PUBLIC_API_URL</code>; <code>.env.example</code> no Git</td><td>API funcionando, mas endereço escrito no código</td></tr>
<tr><td><b>2. Consumo HTTP</b></td><td>2,0</td><td>Estados de carregando, erro, vazio e sucesso; <code>res.ok</code> conferido; <code>AbortController</code>; busca de CEP com "não encontrado"</td><td>Só o caminho feliz</td></tr>
<tr><td><b>3. Camada de serviços</b></td><td>2,0</td><td>Instância do Axios com <code>baseURL</code> e interceptadores; <code>services/alunos.ts</code> tipado; componentes sem <code>fetch</code> nem <code>axios</code> direto</td><td>Serviços criados, mas ainda há chamadas diretas nos componentes</td></tr>
<tr><td><b>4. TanStack Query</b></td><td>3,0</td><td>Provider com <code>staleTime</code>/<code>retry</code>; <code>useAlunos</code>, <code>useCriarAluno</code> e <code>useRemoverAluno</code>; invalidação depois das mutações; nenhum <code>useEffect</code> para buscar</td><td>Leitura com useQuery, mas mutações sem invalidar o cache</td></tr>
<tr><td><b>5. Qualidade</b></td><td>1,5</td><td>Lint e build sem erros; testado com a API desligada; tags <code>v4.0</code> e <code>av3</code></td><td>Tela quebra com a API desligada</td></tr>
<tr><td><b>Total</b></td><td><b>10</b></td><td colspan="2"></td></tr></table>
<div class="free"><b>Build quebrado na tag:</b> a nota máxima é 5. A correção liga e desliga a API: a tela precisa mostrar o erro, não ficar em branco.</div>`},
{t:'Feche a V4.0 e entregue a AV3', cmd:`npm run lint
npm run build
git add .
git commit -m "Aula 12: TanStack Query no Portal"
git tag v4.0
git tag av3
git push --follow-tags`}
],
checklist:['<code>@tanstack/react-query</code> instalado e <code>QueryProvider</code> na área privada','<code>staleTime</code> e <code>retry</code> definidos no QueryClient','Hooks <code>useAlunos</code>, <code>useCriarAluno</code> e <code>useRemoverAluno</code>','Lista de alunos sem <code>useEffect</code>','Devtools abrindo em desenvolvimento','Tags <code>v4.0</code> e <code>av3</code> enviadas ao GitHub'],
commit:`git add .
git commit -m "Aula 12: dados remotos com TanStack Query"
git push`}
});
}

})();
