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
