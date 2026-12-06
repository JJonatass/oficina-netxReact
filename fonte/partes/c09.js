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
check: async t => { CLICA_INLINE; const r = await pedir(t, 'Listar alunos'); if (r.erro) return t.ok(false, r.erro); return t.ok(r.e.metodo === 'GET' && r.e.status === 200 && Array.isArray(r.json) && r.json.length === 8, 'Listar alunos deve fazer GET em /alunos e receber os 8 alunos (status 200).'); }},
{t:'Filtre com query string', d:'<b>Alunos da turma 2</b> deve trazer só os alunos com <code>turmaId</code> 2, usando a query string: <code>/alunos?turmaId=2</code>.', obs:'O caminho continua o mesmo recurso; o <code>?</code> só acrescenta um filtro.',
check: async t => { CLICA_INLINE; const r = await pedir(t, 'Alunos da turma 2'); if (r.erro) return t.ok(false, r.erro); return t.ok(/turmaId=2/.test(r.e.url) && Array.isArray(r.json) && r.json.length === 3 && r.json.every(a => a.turmaId === '2'), 'Use /alunos?turmaId=2: devem vir 3 alunos.'); }},
{t:'Busque um aluno pelo id', d:'<b>Buscar aluno 3</b> deve pedir um único aluno: <code>/alunos/3</code>.', obs:'Repare na resposta: um objeto, não um array.',
check: async t => { CLICA_INLINE; const r = await pedir(t, 'Buscar aluno 3'); if (r.erro) return t.ok(false, r.erro); return t.ok(/\/alunos\/3$/.test(r.e.url) && r.e.status === 200 && r.json && r.json.nome === 'Carla Dias', 'GET /alunos/3 deve trazer a Carla Dias.'); }},
{t:'Peça algo que não existe', d:'<b>Buscar aluno 999</b> deve pedir <code>/alunos/999</code>. Veja o status que volta.', obs:'404 não é um defeito da API: é a resposta correta para um recurso que não existe. Na aula 10 você trata esse caso na tela.',
check: async t => { CLICA_INLINE; const r = await pedir(t, 'Buscar aluno 999'); if (r.erro) return t.ok(false, r.erro); return t.ok(/\/alunos\/999$/.test(r.e.url) && r.e.status === 404 && /404/.test(t.texto()), 'GET /alunos/999 deve responder 404, e o status aparece na tela.'); }},
{t:'Crie um aluno com POST', d:'<b>Cadastrar aluno</b>: método <code>POST</code> em <code>/alunos</code>, com <code>corpo</code> contendo <code>nome</code>, <code>matricula</code>, <code>email</code> e <code>turmaId</code>.', obs:'Na aba Rede, abra a requisição: o header <code>Content-Type: application/json</code> e o corpo em JSON foram enviados. A resposta traz o aluno com um <code>id</code> novo e status 201.',
check: async t => { CLICA_INLINE; const r = await pedir(t, 'Cadastrar aluno'); if (r.erro) return t.ok(false, r.erro); const c = t.rede.corpoEnviado(r.e) || {}; if (r.e.metodo !== 'POST' || !/\/alunos$/.test(r.e.url)) return t.ok(false, 'Use POST em /alunos.'); if (!/json/.test(r.e.reqHeaders['content-type'] || '')) return t.ok(false, 'Envie um corpo (o explorador põe o Content-Type JSON).'); return t.ok(r.e.status === 201 && c.nome && c.matricula && c.email && c.turmaId && r.json && r.json.id, 'O corpo precisa de nome, matricula, email e turmaId; a resposta é 201 com id.'); }},
{t:'Altere só o e-mail com PATCH', d:'<b>Trocar e-mail da Ana</b>: <code>PATCH</code> em <code>/alunos/1</code> com <code>{ email: "ana.beatriz@profjon.com.br" }</code>.', obs:'Experimente trocar para <code>PUT</code> com o mesmo corpo: a Ana perde o nome e a matrícula, porque PUT substitui o registro inteiro. Depois volte para PATCH.',
check: async t => { CLICA_INLINE; const r = await pedir(t, 'Trocar e-mail da Ana'); if (r.erro) return t.ok(false, r.erro); return t.ok(r.e.metodo === 'PATCH' && r.e.status === 200 && r.json && r.json.email === 'ana.beatriz@profjon.com.br' && r.json.nome === 'Ana Beatriz', 'Com PATCH, o e-mail muda e o nome "Ana Beatriz" continua lá.'); }},
{t:'Exclua com DELETE', d:'<b>Excluir aluno 2</b>: método <code>DELETE</code> em <code>/alunos/2</code>.', obs:'Clique em Listar alunos de novo: agora são 7. Use <b>Restaurar banco</b>, na aba Rede, para voltar ao início.',
check: async t => { CLICA_INLINE; const r = await pedir(t, 'Excluir aluno 2'); if (r.erro) return t.ok(false, r.erro); return t.ok(r.e.metodo === 'DELETE' && /\/alunos\/2$/.test(r.e.url) && r.e.status === 200, 'DELETE /alunos/2 deve responder 200.'); }},
{t:'Ordene e pagine', d:'<b>Primeira página por nome</b>: <code>/alunos?_sort=nome&amp;_page=1&amp;_per_page=3</code>.', obs:'A resposta paginada é um objeto: os alunos ficam em <code>data</code>, e <code>pages</code> e <code>next</code> dizem quantas páginas existem.',
check: async t => { CLICA_INLINE; const r = await pedir(t, 'Primeira página por nome'); if (r.erro) return t.ok(false, r.erro); const j = r.json || {}; return t.ok(Array.isArray(j.data) && j.data.length === 3 && j.data[0].nome === 'Ana Beatriz' && j.pages === 3, 'Devem vir 3 alunos em data, começando pela Ana, com pages = 3.'); }}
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
{t:'Turmas com a disciplina embutida', check: async t => { CLICA_INLINE; const r = await pedir(t, 'Turmas com disciplina'); if (r.erro) return t.ok(false, r.erro); return t.ok(Array.isArray(r.json) && r.json.length === 3 && r.json.every(x => x.disciplina && x.disciplina.nome), 'Cada turma deve vir com o objeto disciplina (use _embed=disciplina).'); }},
{t:'Disciplinas com carga de 80h ou mais', check: async t => { CLICA_INLINE; const r = await pedir(t, 'Disciplinas de 80h ou mais'); if (r.erro) return t.ok(false, r.erro); return t.ok(Array.isArray(r.json) && r.json.length === 3 && r.json.every(d => d.cargaHoraria >= 80), 'Use o operador :gte em cargaHoraria: devem vir 3 disciplinas.'); }},
{t:'Busca parcial no nome', check: async t => { CLICA_INLINE; const r = await pedir(t, 'Alunos com ar no nome'); if (r.erro) return t.ok(false, r.erro); return t.ok(Array.isArray(r.json) && r.json.length === 3 && r.json.every(a => /ar/i.test(a.nome)), 'Use nome:contains=ar: devem vir Carla, Elisa e Heitor.'); }},
{t:'Aviso criado com 201', check: async t => { CLICA_INLINE; const r = await pedir(t, 'Publicar aviso'); if (r.erro) return t.ok(false, r.erro); const c = t.rede.corpoEnviado(r.e) || {}; return t.ok(r.e.metodo === 'POST' && /\/avisos$/.test(r.e.url) && r.e.status === 201 && c.titulo && c.data && String(c.turmaId) === '2', 'POST /avisos com turmaId "2", titulo e data, respondendo 201.'); }},
{t:'Exclusão de aviso inexistente responde 404', check: async t => { CLICA_INLINE; const r = await pedir(t, 'Excluir aviso inexistente'); if (r.erro) return t.ok(false, r.erro); return t.ok(r.e.metodo === 'DELETE' && /\/avisos\/999$/.test(r.e.url) && r.e.status === 404, 'DELETE /avisos/999 deve responder 404.'); }},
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
