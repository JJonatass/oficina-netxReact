/* Oficina Next · React — profjon · Unidade 1: Fundamentos e interfaces */
window.MODS = window.MODS || [];
/* Aula 01 — Introdução ao desenvolvimento Web moderno */
MODS.push({
id:'web-moderno', n:1, u:1, curto:'Web moderno',
titulo:'Introdução ao desenvolvimento Web moderno',
sub:'Node.js, npm, VS Code, Git, create-next-app, JSX e TSX',
slides:[
{t:'Como construir uma aplicação?', h:`
<div class="problema"><b>O problema</b>Uma faculdade quer um portal acadêmico: o coordenador organiza cursos e turmas, o professor faz a chamada e lança notas, o aluno consulta o boletim. Com HTML, CSS e JavaScript soltos você copiaria o mesmo cabeçalho em cada página, recarregaria tudo a cada clique e não teria onde guardar notas e frequência com segurança.</div>
<p class="lead">O desenvolvimento web moderno resolve isso com <b>ferramentas</b> que organizam o trabalho e <b>frameworks</b> que dão estrutura ao código. Ao longo de 24 aulas você vai construir o <b>academico-web</b>, o Portal Acadêmico, do zero até a publicação.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>entender o papel do Node.js, do npm, do VS Code e do Git;</li>
<li>criar um projeto Next.js com TypeScript e Tailwind;</li>
<li>reconhecer as pastas e arquivos que o <code>create-next-app</code> gera;</li>
<li>escrever JSX e TSX e criar a sua primeira rota.</li></ul></div>`},
{t:'As ferramentas da bancada', h:`
<div class="cards">
<div class="card"><b>Node.js</b>Executa JavaScript fora do navegador. É ele que roda o servidor de desenvolvimento, o build e as ferramentas.</div>
<div class="card"><b>npm</b>O gerenciador de pacotes do Node. Instala bibliotecas na pasta <code>node_modules</code> e registra tudo no <code>package.json</code>.</div>
<div class="card"><b>VS Code</b>O editor. Instale as extensões <b>ESLint</b>, <b>Tailwind CSS IntelliSense</b> e, se quiser, <b>Prettier</b>.</div>
<div class="card"><b>Git e GitHub</b>Git guarda o histórico do código em <b>commits</b>. O GitHub hospeda o repositório e, na aula 24, conecta com a Vercel para publicar.</div>
</div>
<pre class="t">node -v        # precisa ser 20.9 ou mais novo
npm -v
git --version</pre>
<div class="analogia"><b>Analogia</b>O Node é a bancada elétrica da oficina: sem ele nenhuma ferramenta liga. O npm é o almoxarifado: você pede uma peça pelo nome e ele traz. O Git é o caderno de obra, com a data e a descrição de cada alteração.</div>`},
{t:'React e Next.js', h:`
<p class="lead"><b>React</b> é uma biblioteca para construir interfaces com <b>componentes</b>: funções que devolvem pedaços de tela. <b>Next.js</b> é um framework construído sobre o React que resolve o resto da aplicação.</p>
<table class="cmp"><tr><th>Necessidade</th><th>Só React</th><th>Next.js</th></tr>
<tr><td>Várias páginas</td><td>Instalar e configurar um roteador</td><td>Cada pasta em <code>app/</code> vira uma rota</td></tr>
<tr><td>Código no servidor</td><td>Criar outro projeto de back-end</td><td>Server Components, Route Handlers e Server Actions</td></tr>
<tr><td>Build e otimização</td><td>Configurar bundler</td><td>Pronto: <code>npm run build</code></td></tr>
<tr><td>Imagens, fontes e SEO</td><td>Manual</td><td><code>next/image</code>, <code>next/font</code> e <code>metadata</code></td></tr></table>
<div class="analogia"><b>Analogia</b>O React são os tijolos e as janelas. O Next.js é a planta da casa com a obra já organizada: onde ficam os cômodos, a parte elétrica e a porta de entrada.</div>`},
{t:'Criando o projeto', h:`
<p>O <code>create-next-app</code> monta um projeto pronto. As opções abaixo deixam o projeto igual ao do curso: TypeScript, ESLint, Tailwind, App Router, pasta <code>src/</code> e o atalho de importação <code>@/</code>.</p>
<pre class="t">npx create-next-app@latest academico-web --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
cd academico-web
npm run dev</pre>
<div class="cards">
<div class="card"><b>npx</b>Executa um pacote sem instalar de vez. Sempre baixa a versão mais recente do criador.</div>
<div class="card"><b>npm run dev</b>Liga o servidor de desenvolvimento em <code>http://localhost:3000</code>. Salvou o arquivo, a página atualiza sozinha.</div>
<div class="card"><b>Ctrl + C</b>Desliga o servidor no terminal.</div>
</div>
<div class="free">Sem as opções na linha de comando, o instalador pergunta se você quer os <b>padrões recomendados</b>. Eles também servem, mas não criam a pasta <code>src/</code>.</div>`},
{t:'Anatomia do projeto', h:`
<div class="arvore">academico-web/
├── src/
│   └── app/
│       ├── layout.tsx      <span style="color:var(--muted)">← moldura comum a todas as páginas</span>
│       ├── page.tsx        <span style="color:var(--muted)">← a página da rota /</span>
│       ├── globals.css     <span style="color:var(--muted)">← estilos globais e o Tailwind</span>
│       └── favicon.ico
├── public/                 <span style="color:var(--muted)">← arquivos servidos como estão (imagens, svg)</span>
├── package.json            <span style="color:var(--muted)">← nome, scripts e dependências</span>
├── tsconfig.json           <span style="color:var(--muted)">← regras do TypeScript e o atalho @/</span>
├── next.config.ts          <span style="color:var(--muted)">← configuração do Next.js</span>
├── eslint.config.mjs
├── node_modules/           <span style="color:var(--muted)">← pacotes instalados (não vai para o Git)</span>
└── .gitignore</div>
<h3>Os scripts do package.json</h3>
<table class="cmp"><tr><th>Comando</th><th>O que faz</th></tr>
<tr><td><code>npm run dev</code></td><td>Servidor de desenvolvimento com recarga automática</td></tr>
<tr><td><code>npm run build</code></td><td>Gera a versão otimizada e acusa erros de tipo</td></tr>
<tr><td><code>npm start</code></td><td>Roda a versão gerada pelo build</td></tr>
<tr><td><code>npm run lint</code></td><td>Procura problemas com o ESLint</td></tr></table>`},
{t:'Rotas são pastas', rota:'/', h:`
<p class="lead">No <b>App Router</b>, a estrutura de pastas dentro de <code>app/</code> é o mapa do site. Uma pasta vira um trecho da URL quando tem um arquivo <code>page.tsx</code>.</p>
<table class="cmp"><tr><th>Arquivo</th><th>Endereço</th></tr>
<tr><td><code>app/page.tsx</code></td><td><code>/</code></td></tr>
<tr><td><code>app/sobre/page.tsx</code></td><td><code>/sobre</code></td></tr>
<tr><td><code>app/turmas/nova/page.tsx</code></td><td><code>/turmas/nova</code></td></tr></table>
<p>Cada <code>page.tsx</code> exporta <b>por padrão</b> (<code>export default</code>) uma função que devolve JSX. O <code>layout.tsx</code> envolve as páginas: o que está nele aparece em todas, e a página entra no lugar de <code>children</code>.</p>`,
arq:[{n:'app/layout.tsx', c:`import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Portal Acadêmico",
  description: "Cursos, turmas, notas e frequência",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-50 text-slate-900">
        <header className="border-b bg-white p-4 font-semibold">Portal Acadêmico</header>
        {children}
      </body>
    </html>
  );
}
`},{n:'app/page.tsx', c:`import Link from "next/link";

export default function Home() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">Página inicial</h1>
      <Link href="/sobre" className="text-blue-600 underline">Sobre o sistema</Link>
    </main>
  );
}
`},{n:'app/sobre/page.tsx', c:`import Link from "next/link";

export default function Sobre() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">Sobre</h1>
      <p>Portal acadêmico feito em Next.js.</p>
      <Link href="/" className="text-blue-600 underline">Voltar</Link>
    </main>
  );
}
`},{n:'app/globals.css', c:`@import "tailwindcss";

/* No Tailwind 4 a borda padrão usa a cor do texto. Aqui ela fica cinza-clara. */
@layer base {
  *, ::after, ::before, ::backdrop {
    border-color: var(--color-slate-200, currentColor);
  }
}
`}]},
{t:'JSX: HTML dentro do JavaScript', h:`
<p class="lead"><b>JSX</b> é uma sintaxe que parece HTML, mas vira chamadas de função JavaScript. Por isso tem algumas regras a mais.</p>
<table class="cmp"><tr><th>Regra</th><th>HTML</th><th>JSX</th></tr>
<tr><td>Classe CSS</td><td><code>class="titulo"</code></td><td><code>className="titulo"</code></td></tr>
<tr><td>Rótulo de campo</td><td><code>for="email"</code></td><td><code>htmlFor="email"</code></td></tr>
<tr><td>Toda tag fecha</td><td><code>&lt;br&gt;</code> <code>&lt;img src="a.png"&gt;</code></td><td><code>&lt;br /&gt;</code> <code>&lt;img src="a.png" /&gt;</code></td></tr>
<tr><td>Um elemento raiz</td><td>Vários irmãos soltos</td><td>Um pai, ou um fragmento <code>&lt;&gt;...&lt;/&gt;</code></td></tr>
<tr><td>Estilo inline</td><td><code>style="color: red"</code></td><td><code>style={{ color: "red" }}</code></td></tr>
<tr><td>Eventos</td><td><code>onclick</code></td><td><code>onClick</code> (camelCase)</td></tr>
<tr><td>Comentário</td><td><code>&lt;!-- ... --&gt;</code></td><td><code>{/* ... */}</code></td></tr></table>
<div class="alerta"><b>Erro comum.</b> Esquecer de fechar uma tag como <code>&lt;input&gt;</code> ou <code>&lt;br&gt;</code> quebra o arquivo inteiro: o compilador para no primeiro erro de sintaxe.</div>`},
{t:'Chaves: JavaScript dentro do JSX', rota:'/', h:`
<p class="lead">Entre <code>{ }</code> você coloca qualquer <b>expressão</b> JavaScript: variável, conta, chamada de função, condição. O resultado aparece na tela.</p>
<div class="cards">
<div class="card"><b>Valor</b><code>{instituicao}</code>, <code>{2 + 3}</code>, <code>{nome.toUpperCase()}</code></div>
<div class="card"><b>Condição</b><code>{aprovado && &lt;p&gt;Aprovado&lt;/p&gt;}</code> ou <code>{a ? x : y}</code></div>
<div class="card"><b>Lista</b><code>{itens.map(i =&gt; &lt;li key={i}&gt;{i}&lt;/li&gt;)}</code></div>
<div class="card"><b>Não pode</b>Comandos como <code>if</code> e <code>for</code> direto no JSX. Use-os antes do <code>return</code>.</div>
</div>
<p>Um arquivo <code>.tsx</code> é JSX com <b>TypeScript</b>: o editor avisa quando você usa um valor do tipo errado. Por isso o projeto usa <code>.tsx</code> e não <code>.jsx</code>. A aula 04 aprofunda os tipos.</p>`,
arq:[{n:'app/page.tsx', c:`export default function Home() {
  const instituicao = "Instituto Horizonte";
  const disciplinas = ["Algoritmos", "Banco de Dados", "Desenvolvimento Web"];
  const matriculasAbertas = new Date().getMonth() < 2;

  return (
    <main className="p-8 space-y-3">
      <h1 className="text-2xl font-bold">{instituicao}</h1>
      <p>Hoje é {new Date().toLocaleDateString("pt-BR")}.</p>
      {matriculasAbertas ? <p className="text-green-700">Matrículas abertas</p> : <p className="text-red-700">Matrículas encerradas</p>}
      <ul className="list-disc pl-6">
        {disciplinas.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
      <p>{disciplinas.length} disciplinas no semestre.</p>
    </main>
  );
}
`}]},
{t:'Server Components: uma primeira olhada', h:`
<p class="lead">Os componentes dentro de <code>app/</code> são <b>Server Components</b> por padrão: o Next.js os executa no servidor e manda HTML pronto para o navegador.</p>
<div class="fluxo"><div><b>Servidor</b>Executa <code>page.tsx</code>, pode ler banco e segredos</div><span>→</span><div><b>HTML</b>Chega pronto, rápido e indexável</div><span>→</span><div><b>Navegador</b>Mostra a página; só o que é interativo leva JavaScript</div></div>
<div class="cards">
<div class="card"><b>Quando basta o padrão</b>Páginas que só mostram dados: listas, relatórios, a tela inicial.</div>
<div class="card"><b>Quando precisa de "use client"</b>Cliques, estado, campos que reagem ao digitar. Isso começa na aula 06.</div>
</div>
<div class="free"><b>No playground desta oficina</b> tudo roda no seu navegador, porque não há um servidor Node por trás. O resultado na tela é o mesmo; a diferença de onde o código executa volta com força na aula 13.</div>`},
{t:'Git no dia a dia', h:`
<p>O <code>create-next-app</code> já inicia um repositório Git. O ciclo de trabalho de cada aula é sempre o mesmo:</p>
<pre class="t">git status                       # o que mudou?
git add .                        # prepara tudo para o commit
git commit -m "Aula 01: primeira página"
git push                         # envia para o GitHub</pre>
<div class="cards">
<div class="card"><b>Commit pequeno</b>Um commit por passo que funciona. Fica fácil voltar atrás.</div>
<div class="card"><b>Mensagem clara</b>Diga o que mudou: "cria rota /sobre", não "ajustes".</div>
<div class="card"><b>.gitignore</b>Já ignora <code>node_modules</code>, <code>.next</code> e os arquivos <code>.env</code> com segredos.</div>
</div>`}
],
resumo:['Node.js executa as ferramentas; npm instala pacotes; Git versiona o código.','<code>create-next-app</code> cria o projeto com TypeScript, Tailwind e App Router.','Cada pasta com <code>page.tsx</code> dentro de <code>app/</code> é uma rota; <code>layout.tsx</code> envolve as páginas.','JSX usa <code>className</code>, fecha todas as tags e aceita expressões entre <code>{ }</code>.','Componentes em <code>app/</code> são Server Components por padrão.'],
oficinaIntro:`<p>O playground abriu um projeto parecido com o que o <code>create-next-app</code> gera, mas com o JSX quebrado de propósito. Conserte e transforme-o na primeira tela do Portal Acadêmico.</p>`,
oficina:{rota:'/', abrir:'app/page.tsx', arquivos:{
'app/layout.tsx':`import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Create Next App",
  description: "Generated by create next app",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-slate-900">{children}</body>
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
'app/page.tsx':`export default function Home() {
  return (
    <main class="p-8">
      <h1 className="text-3xl font-bold">Minha primeira página</h1>
      <p>Edite o arquivo app/page.tsx e salve.<br>
      O resultado aparece ao lado.</p>
    </main>
  );
}
`},
sol:{
'app/layout.tsx':`import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Portal Acadêmico",
  description: "Cursos, turmas, notas e frequência",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-white text-slate-900">{children}</body>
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
'app/page.tsx':`import Link from "next/link";

export default function Home() {
  const instituicao = "Instituto Horizonte";
  const hoje = new Date().toLocaleDateString("pt-BR");

  return (
    <main className="p-8 space-y-3">
      <h1 className="text-3xl font-bold">Portal Acadêmico</h1>
      <p>Notas, frequência e turmas do {instituicao}.</p>
      <p className="text-slate-500">Hoje é {hoje}.</p>
      <Link href="/sobre" className="text-blue-600 underline">
        Sobre o sistema
      </Link>
    </main>
  );
}
`,
'app/sobre/page.tsx':`import Link from "next/link";

export default function Sobre() {
  return (
    <main className="p-8 space-y-3">
      <h1 className="text-3xl font-bold">Sobre</h1>
      <p>O Portal reúne cursos, turmas, notas e frequência.</p>
      <Link href="/" className="text-blue-600 underline">
        Voltar para o início
      </Link>
    </main>
  );
}
`}},
pratica:[
{t:'Conserte o JSX', d:'A página tem dois erros clássicos de quem vem do HTML. Veja a aba <b>Problemas</b> e corrija até o preview aparecer.', obs:'Em JSX a classe é <code>className</code> e toda tag precisa fechar: <code>&lt;br /&gt;</code>. Repare que um único erro de sintaxe impede a página inteira de rodar.',
check: async t => { const f = t.fonte('app/page.tsx'); if (/\sclass=/.test(f)) return t.ok(false, 'Ainda há um atributo class= em app/page.tsx.'); if (/<br\s*>/i.test(f)) return t.ok(false, 'O <br> ainda não está fechado.'); return t.ok(t.erros().length === 0 && !t.temErroDeExecucao() && !!t.$('h1'), 'Ainda há erros na aba Problemas.'); }},
{t:'Dê nome à aplicação', d:'Em <code>app/layout.tsx</code>, troque o <code>title</code> do <code>metadata</code> para <b>Portal Acadêmico</b> e o <code>lang</code> do <code>&lt;html&gt;</code> para <code>pt-BR</code>.', obs:'O título aparece ao lado da barra de endereço do preview, como a aba do navegador. O <code>lang</code> ajuda leitores de tela e tradutores.',
check: async t => { const f = t.fonte('app/layout.tsx'); return t.ok(/title:\s*["'`]Portal Acad[eê]mico["'`]/.test(f) && /lang=["']pt-BR["']/.test(f), 'Confira o title "Portal Acadêmico" e lang="pt-BR".'); }},
{t:'Reescreva a página inicial', d:'Troque o conteúdo por um <code>&lt;h1&gt;</code> com o texto <b>Portal Acadêmico</b> e um parágrafo que apresente o sistema.', obs:'A página é uma função que devolve JSX. Tudo precisa estar dentro de um único elemento raiz, aqui o <code>&lt;main&gt;</code>.',
check: async t => { const h = t.$('h1'); return t.ok(h && /portal acad[eê]mico/i.test(h.textContent) && t.$$('p').length >= 1, 'Falta um h1 "Portal Acadêmico" e pelo menos um parágrafo.'); }},
{t:'Use uma expressão entre chaves', d:'Crie <code>const instituicao = "..."</code> com o nome de uma faculdade antes do <code>return</code> e mostre esse nome no parágrafo usando <code>{instituicao}</code>.', obs:'Mude o valor da constante e veja a tela mudar junto: o JSX está lendo a variável.',
check: async t => { const f = t.fonte('app/page.tsx'); const m = f.match(/const\s+instituicao\s*=\s*["'`]([^"'`]+)["'`]/); if (!m) return t.ok(false, 'Não achei const instituicao = "..." em app/page.tsx.'); return t.ok(/\{\s*instituicao\s*\}/.test(f) && t.texto().includes(m[1]), 'Mostre a constante na tela com {instituicao}.'); }},
{t:'Mostre a data de hoje', d:'Acrescente um parágrafo com a data atual usando <code>new Date().toLocaleDateString("pt-BR")</code>.', obs:'Qualquer expressão JavaScript cabe entre chaves, inclusive chamadas de função.',
check: async t => t.ok(t.texto().includes(new Date().toLocaleDateString('pt-BR')), 'A data de hoje no formato dd/mm/aaaa ainda não aparece.')},
{t:'Crie a rota /sobre', d:'Clique no <b>+</b> das abas e crie <code>app/sobre/page.tsx</code> com um <code>&lt;h1&gt;Sobre&lt;/h1&gt;</code> e uma frase sobre o sistema.', obs:'A nova rota aparece na barra <b>Rotas</b> do preview. Digite <code>/sobre</code> no endereço para abrir.',
check: async t => { if (!t.existe('app/sobre/page.tsx')) return t.ok(false, 'Crie o arquivo app/sobre/page.tsx.'); await t.ir('/sobre'); const h = t.$('h1'); return t.ok(h && /sobre/i.test(h.textContent), 'A página /sobre precisa de um h1 com "Sobre".'); }},
{t:'Ligue as páginas com Link', d:'Na página inicial, importe <code>Link</code> de <code>next/link</code> e crie um link para <code>/sobre</code>. Em <code>/sobre</code>, um link de volta para <code>/</code>.', obs:'Clique nos links do preview: a troca de página é instantânea, sem recarregar. Um <code>&lt;a&gt;</code> comum recarregaria tudo, e o Console avisa.',
check: async t => { const ok1 = /from\s+["']next\/link["']/.test(t.fonte('app/page.tsx')) && /from\s+["']next\/link["']/.test(t.fonte('app/sobre/page.tsx')); if (!ok1) return t.ok(false, 'Importe Link de "next/link" nas duas páginas.'); await t.ir('/'); const a = t.$('a[href="/sobre"]'); if (!a) return t.ok(false, 'Falta o link para /sobre na página inicial.'); await t.clicar(a); if (t.rota() !== '/sobre') return t.ok(false, 'O link não levou para /sobre.'); const v = t.$('a[href="/"]'); return t.ok(!!v, 'Falta o link de volta para / na página /sobre.'); }}
],
quiz:[
{q:'Qual é o papel do Node.js num projeto Next.js?', ops:['Desenhar a interface no navegador','Executar JavaScript fora do navegador: servidor de desenvolvimento, build e ferramentas','Guardar o histórico de versões','Substituir o HTML'], ok:1, exp:'O Node executa o servidor de desenvolvimento, o build e todas as ferramentas da linha de comando.'},
{q:'Qual arquivo responde pelo endereço <code>/turmas/nova</code>?', ops:['<code>app/turmas-nova.tsx</code>','<code>app/turmas/nova.tsx</code>','<code>app/turmas/nova/page.tsx</code>','<code>pages/nova.tsx</code>'], ok:2, exp:'No App Router a rota é a pasta, e a página da rota é o arquivo page.tsx dentro dela.'},
{q:'Qual destes trechos é JSX válido?', ops:['<code>&lt;img src="logo.png"&gt;</code>','<code>&lt;div class="card"&gt;Oi&lt;/div&gt;</code>','<code>&lt;label htmlFor="email"&gt;E-mail&lt;/label&gt;</code>','<code>&lt;p style="color: red"&gt;Erro&lt;/p&gt;</code>'], ok:2, exp:'Em JSX usa-se htmlFor e className, toda tag fecha (<img />) e style recebe um objeto: style={{ color: "red" }}.'},
{q:'Por que este componente dá erro?<pre>return (\n  &lt;h1&gt;Título&lt;/h1&gt;\n  &lt;p&gt;Texto&lt;/p&gt;\n);</pre>', ops:['Falta importar o React','JSX precisa de um único elemento raiz','O h1 não pode vir antes do p','Faltam aspas no texto'], ok:1, exp:'Um return devolve um valor só. Envolva os irmãos num elemento pai ou num fragmento <>...</>.'},
{q:'O que aparece na tela com <code>&lt;p&gt;{2 + 3} itens&lt;/p&gt;</code>?', ops:['2 + 3 itens','{2 + 3} itens','5 itens','Erro de compilação'], ok:2, exp:'O que está entre chaves é avaliado como JavaScript. 2 + 3 vale 5.'},
{q:'Qual comando liga o servidor de desenvolvimento em localhost:3000?', ops:['<code>npm run build</code>','<code>npm start</code>','<code>npm run dev</code>','<code>npx next</code>'], ok:2, exp:'npm run dev liga o servidor com recarga automática. build gera a versão de produção e start a executa.'},
{q:'Um componente em <code>app/page.tsx</code>, sem nenhuma diretiva no topo, é:', ops:['Um Client Component','Um Server Component','Um Route Handler','Um arquivo de configuração'], ok:1, exp:'No App Router os componentes são Server Components por padrão. "use client" marca os que rodam no navegador.'},
{q:'Qual pasta não deve ir para o GitHub?', ops:['<code>src/app</code>','<code>public</code>','<code>node_modules</code>','<code>components</code>'], ok:2, exp:'node_modules é recriada com npm install a partir do package.json. O .gitignore já a ignora.'}
],
prog:[
{t:'Do HTML para o JSX', enun:`Converta este trecho de HTML para um componente <code>Contato</code> em JSX válido:<pre class="t">&lt;div class="caixa"&gt;
  &lt;label for="email"&gt;E-mail&lt;/label&gt;
  &lt;input id="email" type="email"&gt;
  &lt;p style="color: gray; font-size: 12px"&gt;Não enviamos spam.&lt;br&gt;Prometemos.&lt;/p&gt;
  &lt;!-- botão --&gt;
  &lt;button onclick="enviar()"&gt;Enviar&lt;/button&gt;
&lt;/div&gt;</pre>`, dica:'São seis trocas: class, for, tags que não fecham (input e br), style como objeto com camelCase, comentário entre chaves e o evento. O onClick recebe uma função, não um texto.',
coment:'Repare em <code>fontSize: 12</code>: números em <code>style</code> viram pixels. O <code>onClick</code> recebe a função em si, sem parênteses; com parênteses ela rodaria na hora de desenhar.',
arq:[{n:'components/Contato.tsx', c:`export function Contato() {
  function enviar() {
    console.log("Enviado!");
  }

  return (
    <div className="caixa">
      <label htmlFor="email">E-mail</label>
      <input id="email" type="email" />
      <p style={{ color: "gray", fontSize: 12 }}>
        Não enviamos spam.<br />Prometemos.
      </p>
      {/* botão */}
      <button onClick={enviar}>Enviar</button>
    </div>
  );
}
`}]},
{t:'Página de ajuda', enun:'Crie a rota <code>/ajuda</code> com um título e a lista das três perguntas mais comuns do sistema. As perguntas devem estar num array e a lista deve ser gerada com <code>map</code>.', dica:'Declare <code>const perguntas = ["...", "...", "..."]</code> antes do return e use <code>{perguntas.map((p) =&gt; &lt;li key={p}&gt;{p}&lt;/li&gt;)}</code>.',
coment:'A <code>key</code> ajuda o React a saber qual item é qual quando a lista muda. Aqui o próprio texto serve, porque não se repete. A aula 03 volta a esse assunto.',
arq:[{n:'app/ajuda/page.tsx', c:`export default function Ajuda() {
  const perguntas = [
    "Como consulto minhas notas?",
    "Como justifico uma falta?",
    "Onde baixo o plano de ensino?",
  ];

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">Ajuda</h1>
      <ul className="mt-4 list-disc pl-6 space-y-1">
        {perguntas.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </main>
  );
}
`}]}
],
desafio:{titulo:'Boas-vindas do Portal', rota:'/', abrir:'app/page.tsx',
enun:`<p>Monte as duas primeiras páginas do sistema, sem olhar a oficina:</p>
<p><b>/</b> com o título <b>Portal Acadêmico</b>, a lista das áreas do sistema (Cursos, Turmas e Boletim) gerada a partir de um array, e um rodapé com o ano atual.</p>
<p><b>/contato</b> com o e-mail <code>contato@profjon.com.br</code>. As duas páginas se ligam com <code>Link</code>.</p>`,
arquivos:{
'app/layout.tsx':`import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Portal Acadêmico",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-slate-50 text-slate-900">{children}</body>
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
'app/page.tsx':`export default function Home() {
  return <main></main>;
}
`},
sol:{
'app/layout.tsx':`import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Portal Acadêmico",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-slate-50 text-slate-900">{children}</body>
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
'app/page.tsx':`import Link from "next/link";

// As áreas ficam num array: para incluir uma nova, basta acrescentar aqui.
const areas = ["Cursos", "Turmas", "Boletim"];

export default function Home() {
  return (
    <main className="mx-auto max-w-xl p-8 space-y-4">
      <h1 className="text-3xl font-bold">Portal Acadêmico</h1>
      <p>Escolha uma área para começar:</p>
      <ul className="list-disc pl-6">
        {areas.map((a) => (
          <li key={a}>{a}</li>
        ))}
      </ul>
      <Link href="/contato" className="text-blue-600 underline">
        Fale com a secretaria
      </Link>
      <footer className="border-t pt-4 text-sm text-slate-500">
        © {new Date().getFullYear()} Portal Acadêmico
      </footer>
    </main>
  );
}
`,
'app/contato/page.tsx':`import Link from "next/link";

export default function Contato() {
  return (
    <main className="mx-auto max-w-xl p-8 space-y-4">
      <h1 className="text-3xl font-bold">Contato</h1>
      <p>
        Escreva para <b>contato@profjon.com.br</b>.
      </p>
      <Link href="/" className="text-blue-600 underline">
        Voltar para o início
      </Link>
    </main>
  );
}
`},
req:[
{t:'Título Portal Acadêmico na página inicial', check: async t => { await t.ir('/'); const h = t.$('h1'); return t.ok(h && /portal acad[eê]mico/i.test(h.textContent), 'A rota / precisa de um h1 "Portal Acadêmico".'); }},
{t:'Lista com Cursos, Turmas e Boletim, gerada com map', check: async t => { await t.ir('/'); const li = t.$$('li').map(l => l.textContent); const ok = ['Cursos','Turmas','Boletim'].every(x => li.some(l => l.includes(x))); if (!ok) return t.ok(false, 'As três áreas precisam aparecer como itens <li>.'); return t.ok(/\.map\(/.test(t.fonte('app/page.tsx')), 'Gere a lista com .map() a partir de um array.'); }},
{t:'Rodapé com o ano atual calculado', check: async t => { await t.ir('/'); const f = t.$('footer'); return t.ok(f && f.textContent.includes(String(new Date().getFullYear())) && /getFullYear\(\)/.test(t.fonte('app/page.tsx')), 'Use um <footer> com new Date().getFullYear().'); }},
{t:'Rota /contato com o e-mail', check: async t => { if (!t.acharArquivo(/^app\/contato\/page\.tsx$/)) return t.ok(false, 'Crie app/contato/page.tsx.'); await t.ir('/contato'); return t.ok(t.texto().includes('contato@profjon.com.br'), 'O e-mail contato@profjon.com.br não aparece em /contato.'); }},
{t:'Links de ida e volta com next/link', check: async t => { await t.ir('/'); const a = t.$('a[href="/contato"]'); if (!a) return t.ok(false, 'Falta o link para /contato.'); await t.clicar(a); if (t.rota() !== '/contato') return t.ok(false, 'O link não abriu /contato.'); const v = t.$('a[href="/"]'); return t.ok(v && /next\/link/.test(t.todaFonte()), 'Falta o link de volta, feito com Link.'); }},
{t:'Nenhum erro de TypeScript', check: async t => t.ok(t.erros().length === 0 && !t.temErroDeExecucao(), 'Ainda há erros na aba Problemas.')}
]},
projeto:{versao:'V1.0 · parte 1',
intro:`<p>Agora você cria o projeto de verdade no seu computador. Ele vai acompanhar o curso inteiro, então capriche no nome e no primeiro commit.</p>`,
passos:[
{t:'Confira as ferramentas', d:'<p>Abra o terminal (no Windows, o terminal integrado do VS Code serve) e veja as versões. O Next.js 16 pede Node 20.9 ou mais novo.</p>', cmd:`node -v
npm -v
git --version
# na primeira vez, identifique-se no Git:
git config --global user.name "Seu Nome"
git config --global user.email "voce@exemplo.com"`},
{t:'Crie o academico-web', d:'<p>Entre na pasta onde guarda seus projetos e rode o criador com as opções do curso.</p>', cmd:`npx create-next-app@latest academico-web --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
cd academico-web
code .`},
{t:'Ligue o servidor', d:'<p>No terminal do VS Code, rode o servidor e abra <code>http://localhost:3000</code>. Deixe-o ligado enquanto trabalha.</p>', cmd:`npm run dev`},
{t:'Limpe a página inicial e o layout', d:'<p>Substitua o conteúdo gerado pelo modelo abaixo. O CSS global fica só com o Tailwind por enquanto.</p>', arq:[{n:'src/app/layout.tsx', c:`import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Portal Acadêmico",
  description: "Cursos, turmas, notas e frequência",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
`},{n:'src/app/page.tsx', c:`import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl p-8 space-y-4">
      <h1 className="text-3xl font-bold">Portal Acadêmico</h1>
      <p>Cursos, turmas, notas e frequência em um só lugar.</p>
      <Link href="/login" className="text-blue-600 underline">
        Entrar
      </Link>
    </main>
  );
}
`},{n:'src/app/globals.css', c:`@import "tailwindcss";

/* No Tailwind 4 a borda padrão usa a cor do texto. Aqui ela fica cinza-clara. */
@layer base {
  *, ::after, ::before, ::backdrop {
    border-color: var(--color-slate-200, currentColor);
  }
}
`}]},
{t:'Crie a rota /login', d:'<p>Por enquanto só a estrutura. Na próxima aula ela ganha o visual com Tailwind.</p>', arq:[{n:'src/app/login/page.tsx', c:`export default function Login() {
  return (
    <main>
      <h1>Entrar no Portal Acadêmico</h1>
      <form>
        <label htmlFor="email">E-mail</label>
        <input id="email" type="email" />
        <label htmlFor="senha">Senha</label>
        <input id="senha" type="password" />
        <button type="submit">Entrar</button>
      </form>
    </main>
  );
}
`}]},
{t:'Publique no GitHub', d:'<p>Crie um repositório vazio chamado <code>academico-web</code> no GitHub (sem README) e conecte o projeto. Troque <code>SEU-USUARIO</code> pelo seu usuário.</p>', cmd:`git add .
git commit -m "Aula 01: cria projeto academico-web"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/academico-web.git
git push -u origin main`}
],
checklist:['Node 20.9+ e Git instalados e configurados','Projeto criado com TypeScript, Tailwind, App Router e pasta <code>src/</code>','<code>npm run dev</code> rodando e a página em <code>localhost:3000</code>','Título da aba "Portal Acadêmico" e <code>lang="pt-BR"</code>','Rota <code>/login</code> criada e acessível pelo link da página inicial','Repositório no GitHub com o primeiro commit'],
commit:`git add .
git commit -m "Aula 01: primeira página e rota /login"
git push`}
});

/* Aula 02 — Interfaces com Tailwind CSS */
MODS.push({
id:'tailwind', n:2, u:1, curto:'Tailwind CSS',
titulo:'Interfaces com Tailwind CSS',
sub:'Classes utilitárias, tipografia, cores, Flexbox, Grid, responsividade e Lucide',
slides:[
{t:'Como construir uma interface profissional?', h:`
<div class="problema"><b>O problema</b>A tela de login da aula 01 funciona, mas parece um formulário de 1998. Escrever CSS do zero para cada tela leva tempo, e cada pessoa da equipe inventa um tom de azul e um espaçamento diferente.</div>
<p class="lead">O <b>Tailwind CSS</b> oferece um vocabulário pronto de classes pequenas, cada uma com uma função: <code>p-4</code> dá espaçamento interno, <code>text-xl</code> aumenta a fonte, <code>bg-blue-600</code> pinta o fundo. Você monta o visual direto no JSX, com medidas e cores que seguem uma escala única.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>estilizar com classes utilitárias de espaçamento, cor e tipografia;</li>
<li>alinhar elementos com Flexbox e montar grades com Grid;</li>
<li>adaptar a tela ao celular e ao desktop com prefixos responsivos;</li>
<li>usar ícones do Lucide e montar o login e o painel do academico-web.</li></ul></div>`},
{t:'CSS tradicional x utilitário', rota:'/', h:`
<div class="cards">
<div class="card"><b>CSS tradicional</b>Você inventa um nome (<code>.botao-primario</code>), escreve as regras num arquivo separado e alterna entre os dois arquivos.</div>
<div class="card"><b>Utility-first</b>Você aplica classes prontas no próprio elemento. O que você lê no JSX é exatamente o que aparece na tela.</div>
</div>
<pre class="t">/* CSS tradicional */
.botao { background: #2563eb; color: white; padding: 8px 16px; border-radius: 8px; font-weight: 600; }
.botao:hover { background: #1d4ed8; }

/* Tailwind: o mesmo botão */
&lt;button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"&gt;</pre>
<div class="alerta"><b>"Mas isso não polui o HTML?"</b> A lista de classes fica longa, sim. A resposta é a próxima aula: você guarda essa lista dentro de um componente <code>Botao</code> e escreve <code>&lt;Botao&gt;</code> no resto do projeto.</div>`},
{t:'Onde o Tailwind entra no Next.js', h:`
<p>O <code>create-next-app</code> já instala o <b>Tailwind 4</b>. Tudo começa numa linha do <code>globals.css</code>, que é importado no <code>layout.tsx</code>:</p>
<pre class="t">@import "tailwindcss";

@theme {
  --color-marca: #0f766e;        /* cria bg-marca, text-marca, border-marca... */
  --font-sans: "Inter", sans-serif;
}</pre>
<div class="cards">
<div class="card"><b>Sem configuração</b>O Tailwind 4 procura as classes nos seus arquivos sozinho e gera só o CSS que você usou.</div>
<div class="card"><b>@theme</b>Acrescenta cores, fontes e medidas da sua marca à escala. Uma variável <code>--color-marca</code> vira as classes <code>bg-marca</code>, <code>text-marca</code> e companhia.</div>
<div class="card"><b>Bordas</b>No Tailwind 4, <code>border</code> sem cor usa a cor do texto. O <code>globals.css</code> do curso define cinza-claro como padrão numa <code>@layer base</code>.</div>
<div class="card"><b>IntelliSense</b>A extensão do VS Code completa as classes e mostra o CSS de cada uma ao passar o mouse.</div>
</div>`},
{t:'Espaçamento, tamanho e bordas', h:`
<p class="lead">A escala de espaçamento anda de <b>0,25rem em 0,25rem</b>: o número da classe vezes 4 dá os pixels. <code>p-4</code> = 16px, <code>gap-6</code> = 24px.</p>
<table class="cmp"><tr><th>Classe</th><th>Significa</th><th>Variações</th></tr>
<tr><td><code>p-4</code></td><td>padding em todos os lados</td><td><code>px-4</code> horizontal, <code>py-2</code> vertical, <code>pt-2</code> só em cima</td></tr>
<tr><td><code>m-4</code></td><td>margin</td><td><code>mx-auto</code> centraliza um bloco com largura definida</td></tr>
<tr><td><code>space-y-4</code></td><td>espaço entre filhos empilhados</td><td><code>gap-4</code> faz o mesmo dentro de flex e grid</td></tr>
<tr><td><code>w-full</code> <code>max-w-sm</code></td><td>largura 100%; largura máxima de 24rem</td><td><code>max-w-md</code>, <code>max-w-xl</code>, <code>max-w-6xl</code></td></tr>
<tr><td><code>h-10</code> <code>min-h-screen</code></td><td>altura de 40px; no mínimo a tela toda</td><td><code>size-6</code> = largura e altura 24px</td></tr>
<tr><td><code>rounded-lg</code> <code>border</code></td><td>cantos arredondados; borda de 1px</td><td><code>rounded-full</code>, <code>border-2</code>, <code>border-slate-200</code></td></tr>
<tr><td><code>shadow-sm</code></td><td>sombra discreta</td><td><code>shadow</code>, <code>shadow-lg</code></td></tr></table>`},
{t:'Cores e tipografia', h:`
<p>Cada cor tem uma escala de <b>50</b> (quase branco) a <b>950</b> (quase preto). Combine o prefixo com a cor: <code>bg-</code> fundo, <code>text-</code> texto, <code>border-</code> borda, <code>ring-</code> contorno.</p>
<div class="cards">
<div class="card"><b>Fundo e texto</b><code>bg-slate-100</code> <code>text-slate-700</code> <code>bg-blue-600 text-white</code></div>
<div class="card"><b>Tamanho</b><code>text-sm</code> <code>text-base</code> <code>text-xl</code> <code>text-3xl</code></div>
<div class="card"><b>Peso</b><code>font-medium</code> <code>font-semibold</code> <code>font-bold</code></div>
<div class="card"><b>Ajustes</b><code>leading-tight</code> (altura da linha), <code>tracking-tight</code> (espaço entre letras), <code>truncate</code></div>
</div>
<div class="alerta"><b>Contraste.</b> Texto cinza claro sobre branco fica bonito na tela do designer e ilegível no sol. Para texto, use do 600 para cima sobre fundo claro.</div>`},
{t:'Fontes com next/font', rota:'/', h:`
<p>O <code>create-next-app</code> já vem com a fonte Geist ligada pelo <code>next/font</code>. Ele baixa a fonte no build e a serve do próprio site: nada de pedido ao Google no navegador do usuário, e o texto não "pisca" trocando de fonte.</p>
<pre class="t">// app/layout.tsx
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

&lt;body className={inter.variable}&gt;   // cria a variável CSS --font-inter</pre>
<pre class="t">/* app/globals.css: a variável vira a fonte padrão do Tailwind (font-sans) */
@theme inline {
  --font-sans: var(--font-inter);
}</pre>
<div class="cards">
<div class="card"><b>className</b><code>inter.className</code> aplica a fonte direto no elemento.</div>
<div class="card"><b>variable</b>Cria uma variável CSS para usar no Tailwind. Dá para ter duas: uma para textos e outra para código (<code>font-mono</code>).</div>
<div class="card"><b>Uma vez só</b>Chame a fonte no layout raiz e reaproveite pela classe: cada chamada gera um arquivo de fonte.</div>
</div>
<p>No laboratório, troque <code>Inter</code> por <code>Poppins</code> (com <code>weight: ["400", "600"]</code>) e veja o título mudar.</p>`,
arq:[{n:'app/layout.tsx', c:`import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono-codigo" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={inter.variable + " " + mono.variable + " bg-slate-100 font-sans text-slate-900"}>{children}</body>
    </html>
  );
}
`},{n:'app/globals.css', c:`@import "tailwindcss";

@theme inline {
  --font-sans: var(--font-inter);
  --font-mono: var(--font-mono-codigo);
}
`},{n:'app/page.tsx', c:`export default function Pagina() {
  return (
    <main className="mx-auto max-w-md space-y-3 p-8">
      <h1 className="text-3xl font-bold">Portal Acadêmico</h1>
      <p className="text-slate-600">Texto com a fonte padrão (font-sans).</p>
      <p className="font-mono text-sm">Matrícula: 2026001</p>
    </main>
  );
}
`}]},
{t:'Flexbox: alinhar em uma direção', rota:'/', h:`
<p class="lead"><code>flex</code> coloca os filhos lado a lado. Depois você decide como eles se distribuem.</p>
<table class="cmp"><tr><th>Classe</th><th>Efeito</th></tr>
<tr><td><code>flex</code> / <code>flex-col</code></td><td>Filhos em linha / em coluna</td></tr>
<tr><td><code>items-center</code></td><td>Centraliza no eixo cruzado (na linha, centraliza na vertical)</td></tr>
<tr><td><code>justify-between</code></td><td>Primeiro filho no início, último no fim, o resto distribuído</td></tr>
<tr><td><code>justify-center</code></td><td>Todos no centro do eixo principal</td></tr>
<tr><td><code>gap-3</code></td><td>Espaço entre os filhos</td></tr>
<tr><td><code>flex-1</code></td><td>O filho cresce e ocupa o espaço que sobrar</td></tr></table>`,
arq:[{n:'app/page.tsx', c:`import { GraduationCap, Bell } from "lucide-react";

export default function Home() {
  return (
    <header className="flex items-center justify-between border-b bg-white px-6 py-3">
      <div className="flex items-center gap-2 font-semibold">
        <GraduationCap className="size-5 text-blue-600" />
        Portal Acadêmico
      </div>
      <div className="flex items-center gap-4">
        <Bell className="size-5 text-slate-500" />
        <span className="rounded-full bg-slate-200 px-3 py-1 text-sm">Ana</span>
      </div>
    </header>
  );
}
`}]},
{t:'Grid: organizar em duas dimensões', rota:'/', h:`
<p class="lead"><code>grid</code> com <code>grid-cols-3</code> cria três colunas de mesma largura. É o jeito mais simples de montar painéis com cartões.</p>
<div class="cards">
<div class="card"><b>Colunas</b><code>grid-cols-2</code>, <code>grid-cols-4</code>, <code>grid-cols-12</code></div>
<div class="card"><b>Ocupar mais de uma</b><code>col-span-2</code> faz o item ocupar duas colunas</div>
<div class="card"><b>Espaço</b><code>gap-4</code>, ou <code>gap-x-6 gap-y-2</code></div>
</div>`,
arq:[{n:'app/page.tsx', c:`export default function Painel() {
  return (
    <main className="grid grid-cols-3 gap-4 bg-slate-100 p-6">
      <div className="rounded-xl bg-white p-4 shadow-sm">Cursos</div>
      <div className="rounded-xl bg-white p-4 shadow-sm">Turmas</div>
      <div className="rounded-xl bg-white p-4 shadow-sm">Alunos</div>
      <div className="col-span-2 rounded-xl bg-white p-4 shadow-sm">Desempenho por turma (ocupa 2 colunas)</div>
      <div className="rounded-xl bg-white p-4 shadow-sm">Avisos</div>
    </main>
  );
}
`}]},
{t:'Responsividade: mobile first', rota:'/', h:`
<p class="lead">No Tailwind, a classe sem prefixo vale para <b>todas as telas</b>, começando pelo celular. Um prefixo como <code>md:</code> aplica a classe <b>daquela largura para cima</b>.</p>
<table class="cmp"><tr><th>Prefixo</th><th>A partir de</th><th>Pense em</th></tr>
<tr><td>(nenhum)</td><td>0px</td><td>celular</td></tr>
<tr><td><code>sm:</code></td><td>640px</td><td>celular deitado</td></tr>
<tr><td><code>md:</code></td><td>768px</td><td>tablet</td></tr>
<tr><td><code>lg:</code></td><td>1024px</td><td>notebook</td></tr>
<tr><td><code>xl:</code></td><td>1280px</td><td>monitor</td></tr></table>
<p><code>grid-cols-1 md:grid-cols-2 lg:grid-cols-4</code> se lê assim: uma coluna no celular, duas no tablet, quatro no notebook. Teste mudando a largura do preview com os botões <b>375</b>, <b>768</b> e <b>100%</b>.</p>`,
arq:[{n:'app/page.tsx', c:`export default function Cards() {
  const nomes = ["Cursos", "Turmas", "Alunos", "Professores"];
  return (
    <main className="grid grid-cols-1 gap-4 p-6 md:grid-cols-2 lg:grid-cols-4">
      {nomes.map((n) => (
        <div key={n} className="rounded-xl border bg-white p-4">
          <p className="text-sm text-slate-500">{n}</p>
          <p className="text-2xl font-bold">0</p>
        </div>
      ))}
    </main>
  );
}
`}]},
{t:'Estados: hover, focus e disabled', h:`
<p>Prefixos de estado aplicam a classe só em certas situações. Eles combinam com os responsivos: <code>md:hover:bg-blue-700</code>.</p>
<div class="cards">
<div class="card"><b>hover:</b>Mouse em cima. <code>hover:bg-blue-700</code></div>
<div class="card"><b>focus-visible:</b>Foco pelo teclado. <code>focus-visible:ring-2 focus-visible:ring-blue-500</code></div>
<div class="card"><b>disabled:</b>Botão desativado. <code>disabled:opacity-50 disabled:cursor-not-allowed</code></div>
<div class="card"><b>dark:</b>Tema escuro do sistema. <code>bg-white dark:bg-slate-900</code></div>
</div>
<div class="alerta"><b>Nunca remova o contorno de foco sem pôr outro no lugar.</b> Quem navega pelo teclado depende dele para saber onde está. <code>outline-none</code> só com um <code>focus-visible:ring-*</code> junto.</div>`},
{t:'Ícones com Lucide', rota:'/', h:`
<p>O <b>Lucide</b> tem mais de mil ícones desenhados no mesmo estilo, cada um como um componente React. Instale uma vez e importe pelo nome.</p>
<pre class="t">npm install lucide-react</pre>
<div class="cards">
<div class="card"><b>Tamanho</b><code>className="size-5"</code> ou a prop <code>size={20}</code></div>
<div class="card"><b>Cor</b>O ícone usa a cor do texto: <code>text-blue-600</code></div>
<div class="card"><b>Acessível</b>Ícone decorativo ao lado de texto não precisa de rótulo. Botão só com ícone precisa de <code>aria-label</code>.</div>
</div>
<p>Procure os nomes em <a href="https://lucide.dev/icons">lucide.dev/icons</a>. Alguns úteis no Portal: <code>GraduationCap</code>, <code>BookOpen</code>, <code>CalendarCheck</code>, <code>ClipboardList</code>, <code>Users</code>, <code>LogIn</code>, <code>Search</code>, <code>Plus</code>, <code>TriangleAlert</code>.</p>`,
arq:[{n:'app/page.tsx', c:`import { Plus, Search, Trash2 } from "lucide-react";

export default function Icones() {
  return (
    <main className="flex flex-wrap items-center gap-3 p-8">
      <button className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">
        <Plus className="size-4" /> Nova turma
      </button>
      <label className="flex items-center gap-2 rounded-lg border bg-white px-3 py-2">
        <Search className="size-4 text-slate-400" />
        <input placeholder="Buscar" className="outline-none" />
      </label>
      <button aria-label="Excluir" className="rounded-lg p-2 text-red-600 hover:bg-red-50">
        <Trash2 className="size-5" />
      </button>
    </main>
  );
}
`}]},
{t:'Exemplo aplicado: a tela de login', rota:'/', h:`
<p>Juntando tudo: fundo ocupando a tela, cartão centralizado com Flexbox, campos com foco visível e botão com hover. Abra no laboratório e mude as classes para ver o efeito de cada uma.</p>`,
arq:[{n:'app/page.tsx', c:`import { GraduationCap } from "lucide-react";

export default function Login() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow-lg">
        <div className="flex flex-col items-center gap-2">
          <GraduationCap className="size-10 text-blue-600" />
          <h1 className="text-2xl font-bold">Portal Acadêmico</h1>
          <p className="text-sm text-slate-500">Entre com sua conta</p>
        </div>
        <div className="space-y-1">
          <label htmlFor="email" className="text-sm font-medium">E-mail</label>
          <input id="email" type="email" className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500" />
        </div>
        <div className="space-y-1">
          <label htmlFor="senha" className="text-sm font-medium">Senha</label>
          <input id="senha" type="password" className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500" />
        </div>
        <button className="w-full rounded-lg bg-blue-600 py-2 font-semibold text-white hover:bg-blue-700">
          Entrar
        </button>
      </form>
    </main>
  );
}
`}]}
],
resumo:['<code>next/font</code>: a fonte é baixada no build; <code>variable</code> + <code>@theme inline</code> ligam a fonte ao <code>font-sans</code> do Tailwind.','Classes utilitárias aplicam uma regra cada; a escala de espaçamento anda de 4 em 4 px.','<code>flex</code>, <code>items-center</code>, <code>justify-between</code> e <code>gap</code> alinham em uma direção.','<code>grid grid-cols-N</code> organiza cartões em colunas.','Sem prefixo vale para o celular; <code>sm:</code>, <code>md:</code>, <code>lg:</code> valem daquela largura para cima.','Estados com <code>hover:</code>, <code>focus-visible:</code> e <code>disabled:</code>; ícones com <code>lucide-react</code>.'],
oficinaIntro:`<p>O playground tem a tela de login (rota <code>/</code>) e o painel (rota <code>/painel</code>) sem nenhum estilo. Vá aplicando as classes e acompanhe a tela mudando.</p>`,
oficina:{rota:'/', abrir:'app/page.tsx', arquivos:{
'app/layout.tsx':`import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Portal Acadêmico" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="text-slate-900">{children}</body>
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
'app/page.tsx':`import Link from "next/link";

export default function Login() {
  return (
    <main>
      <form>
        <h1>Portal Acadêmico</h1>
        <p>Entre com sua conta</p>

        <label htmlFor="email">E-mail</label>
        <input id="email" type="email" />

        <label htmlFor="senha">Senha</label>
        <input id="senha" type="password" />

        <button type="submit">Entrar</button>
        <Link href="/painel">Ver o painel</Link>
      </form>
    </main>
  );
}
`,
'app/painel/page.tsx':`export default function Painel() {
  return (
    <div>
      <header>
        <strong>Portal Acadêmico</strong>
        <span>Ana</span>
      </header>

      <main>
        <section>
          <p>Alunos</p>
          <p>342</p>
        </section>
        <section>
          <p>Alunos em risco</p>
          <p>12</p>
        </section>
        <section>
          <p>Frequência média</p>
          <p>87%</p>
        </section>
      </main>
    </div>
  );
}
`},
sol:{
'app/layout.tsx':`import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Portal Acadêmico" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="text-slate-900">{children}</body>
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
'app/page.tsx':`import Link from "next/link";
import { GraduationCap } from "lucide-react";

export default function Login() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow-lg">
        <div className="flex flex-col items-center gap-1">
          <GraduationCap className="size-10 text-blue-600" />
          <h1 className="text-2xl font-bold">Portal Acadêmico</h1>
          <p className="text-sm text-slate-500">Entre com sua conta</p>
        </div>

        <label htmlFor="email" className="block text-sm font-medium">E-mail</label>
        <input
          id="email"
          type="email"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        />

        <label htmlFor="senha" className="block text-sm font-medium">Senha</label>
        <input
          id="senha"
          type="password"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        />

        <button
          type="submit"
          className="w-full rounded-lg bg-blue-600 py-2 font-semibold text-white hover:bg-blue-700"
        >
          Entrar
        </button>
        <Link href="/painel" className="block text-center text-sm text-blue-600 hover:underline">
          Ver o painel
        </Link>
      </form>
    </main>
  );
}
`,
'app/painel/page.tsx':`import { GraduationCap, TriangleAlert, CalendarCheck } from "lucide-react";

export default function Painel() {
  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between border-b bg-white px-6 py-3">
        <strong className="flex items-center gap-2">
          <GraduationCap className="size-5 text-blue-600" /> Portal Acadêmico
        </strong>
        <span className="rounded-full bg-slate-200 px-3 py-1 text-sm">Ana</span>
      </header>

      <main className="grid grid-cols-1 gap-4 p-6 md:grid-cols-3">
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm text-slate-500">
            <GraduationCap className="size-4" /> Alunos
          </p>
          <p className="mt-1 text-3xl font-bold">342</p>
        </section>
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm text-slate-500">
            <TriangleAlert className="size-4 text-amber-500" /> Alunos em risco
          </p>
          <p className="mt-1 text-3xl font-bold text-amber-600">12</p>
        </section>
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm text-slate-500">
            <CalendarCheck className="size-4" /> Frequência média
          </p>
          <p className="mt-1 text-3xl font-bold">87%</p>
        </section>
      </main>
    </div>
  );
}
`}},
pratica:[
{t:'Centralize o login na tela', d:'No <code>&lt;main&gt;</code>, use <code>flex</code>, <code>min-h-screen</code>, <code>items-center</code> e <code>justify-center</code>, com um fundo <code>bg-slate-100</code>.', obs:'Sem <code>min-h-screen</code> o main só tem a altura do formulário e não há o que centralizar na vertical.',
check: async t => { await t.ir('/'); const m = t.$('main'); if (!m) return t.ok(false, 'Não achei o <main>.'); const s = getComputedStyle(m); return t.ok(s.display === 'flex' && s.justifyContent === 'center' && s.alignItems === 'center' && m.offsetHeight >= window.innerHeight - 2, 'O main precisa ser flex, centralizado nos dois eixos e ter a altura da tela.'); }},
{t:'Transforme o formulário em um cartão', d:'No <code>&lt;form&gt;</code>: fundo branco, cantos arredondados, sombra, padding e largura máxima: <code>w-full max-w-sm rounded-2xl bg-white p-8 shadow-lg</code>.', obs:'<code>max-w-sm</code> limita a 24rem (384px). No celular o cartão encolhe junto com a tela por causa do <code>w-full</code>.',
check: async t => { await t.ir('/'); const f = t.$('form'); if (!f) return t.ok(false, 'Não achei o <form>.'); const s = getComputedStyle(f); const fundo = s.backgroundColor; return t.ok(/255,\s*255,\s*255|oklch\(1 0 0\)/.test(fundo) && parseFloat(s.borderTopLeftRadius) > 0 && s.boxShadow !== 'none' && parseFloat(s.paddingLeft) >= 16 && s.maxWidth !== 'none', 'Faltam fundo branco, cantos arredondados, sombra, padding ou largura máxima.'); }},
{t:'Estilize os campos', d:'Nos dois <code>&lt;input&gt;</code>: largura total, borda, cantos, espaçamento interno e um anel de foco: <code>w-full rounded-lg border px-3 py-2 focus-visible:ring-2</code>. Organize o espaço entre os itens com <code>space-y-4</code> no form.', obs:'Clique num campo do preview e aperte Tab: o anel de foco mostra onde você está.',
check: async t => { await t.ir('/'); const ins = t.$$('input'); if (ins.length < 2) return t.ok(false, 'Os dois campos sumiram.'); const ok = ins.every(i => { const s = getComputedStyle(i); return parseFloat(s.borderTopWidth) > 0 && parseFloat(s.paddingLeft) >= 8 && Math.abs(i.offsetWidth - i.parentElement.clientWidth + parseFloat(getComputedStyle(i.parentElement).paddingLeft) + parseFloat(getComputedStyle(i.parentElement).paddingRight)) < 4; }); if (!ok) return t.ok(false, 'Os campos precisam de borda, padding e largura total.'); return t.ok(/focus(-visible)?:/.test(t.fonte('app/page.tsx')), 'Falta um estilo de foco (focus-visible:ring-2, por exemplo).'); }},
{t:'Crie o botão principal', d:'Botão azul ocupando a largura: <code>w-full rounded-lg bg-blue-600 py-2 font-semibold text-white hover:bg-blue-700</code>.', obs:'Passe o mouse no botão do preview para ver o <code>hover:</code> funcionando.',
check: async t => { await t.ir('/'); const b = t.$('button'); if (!b) return t.ok(false, 'Não achei o botão.'); const s = getComputedStyle(b); const transp = /rgba\(0,\s*0,\s*0,\s*0\)|transparent/.test(s.backgroundColor); return t.ok(!transp && /255,\s*255,\s*255|oklch\(1 0 0\)|oklch\(0\.98/.test(s.color) && /hover:/.test(t.fonte('app/page.tsx')), 'O botão precisa de fundo colorido, texto branco e um hover:.'); }},
{t:'Ponha um ícone do Lucide', d:'Importe <code>GraduationCap</code> de <code>lucide-react</code> e coloque-o acima do título com <code>className="size-10 text-blue-600"</code>.', obs:'O ícone é um SVG e herda a cor do texto: troque <code>text-blue-600</code> por outra cor para ver.',
check: async t => { await t.ir('/'); return t.ok(/from\s+["']lucide-react["']/.test(t.fonte('app/page.tsx')) && !!t.$('form svg'), 'Importe um ícone de lucide-react e use-o dentro do formulário.'); }},
{t:'Monte o cabeçalho do painel', d:'Abra <code>app/painel/page.tsx</code>. No <code>&lt;header&gt;</code>, use <code>flex items-center justify-between</code>, fundo branco, borda inferior e padding.', obs:'Com <code>justify-between</code> o nome fica na esquerda e o usuário na direita, seja qual for a largura.',
check: async t => { await t.ir('/painel'); const h = t.$('header'); if (!h) return t.ok(false, 'Não achei o <header> em /painel.'); const s = getComputedStyle(h); return t.ok(s.display === 'flex' && s.justifyContent === 'space-between' && parseFloat(s.paddingLeft) >= 8, 'O header precisa de flex, justify-between e padding.'); }},
{t:'Organize os cartões numa grade responsiva', d:'No <code>&lt;main&gt;</code> do painel: <code>grid grid-cols-1 gap-4 p-6 md:grid-cols-3</code>. Em cada <code>&lt;section&gt;</code>: <code>rounded-xl bg-white p-5 shadow-sm</code>. O número fica grande com <code>text-3xl font-bold</code>.', obs:'Use os botões <b>375</b> e <b>100%</b> do preview: uma coluna no celular, três no desktop.',
check: async t => { await t.ir('/painel'); const m = t.$('main'); if (!m) return t.ok(false, 'Não achei o <main> do painel.'); const s = getComputedStyle(m); if (s.display !== 'grid') return t.ok(false, 'O main precisa ser grid.'); if (!/(sm|md|lg):grid-cols-/.test(t.fonte('app/painel/page.tsx'))) return t.ok(false, 'Use um prefixo responsivo, como md:grid-cols-3.'); const sec = t.$$('main section'); return t.ok(sec.length >= 3 && sec.every(x => parseFloat(getComputedStyle(x).borderTopLeftRadius) > 0 && parseFloat(getComputedStyle(x).paddingLeft) >= 12), 'Os cartões precisam de cantos arredondados e padding.'); }}
],
quiz:[
{q:'Por que usar <code>next/font</code> em vez de um <code>&lt;link&gt;</code> para o Google Fonts?', ops:['Porque o link não funciona no Next','O Next baixa a fonte no build e serve do próprio site: sem pedido extra ao Google e sem o texto trocar de fonte depois de aparecer','Porque deixa a fonte em negrito','Porque é obrigatório usar Inter'], ok:1, exp:'A fonte vem junto com o site, com tamanho reservado, sem "piscar".'},
{q:'Quantos pixels de padding a classe <code>p-6</code> aplica?', ops:['6px','12px','24px','60px'], ok:2, exp:'A escala anda de 0,25rem (4px) por unidade: 6 × 4 = 24px.'},
{q:'O que <code>grid-cols-1 md:grid-cols-3</code> faz?', ops:['Três colunas no celular e uma no desktop','Uma coluna abaixo de 768px e três colunas de 768px para cima','Uma coluna só em tablets','Três colunas sempre'], ok:1, exp:'Tailwind é mobile first: sem prefixo vale para todas as larguras; md: vale de 768px para cima.'},
{q:'Num <code>flex</code> em linha, qual classe centraliza os filhos na <b>vertical</b>?', ops:['<code>justify-center</code>','<code>items-center</code>','<code>text-center</code>','<code>content-center</code>'], ok:1, exp:'Na linha, o eixo principal é horizontal (justify-*) e o eixo cruzado é vertical (items-*).'},
{q:'Qual combinação pinta o fundo de azul e o texto de branco?', ops:['<code>text-blue-600 bg-white</code>','<code>bg-blue-600 text-white</code>','<code>color-blue-600 font-white</code>','<code>blue-600 white</code>'], ok:1, exp:'bg- é fundo, text- é cor do texto.'},
{q:'Por que remover o contorno de foco sem substituir é um problema?', ops:['Deixa a página mais lenta','Quem navega pelo teclado não vê onde está','O Tailwind não permite','Quebra o TypeScript'], ok:1, exp:'O foco visível é o cursor de quem usa teclado ou leitor de tela. Use focus-visible:ring-2 no lugar.'},
{q:'Como você usa o ícone de calendário do Lucide num componente?', ops:['<code>&lt;img src="lucide/calendar.svg" /&gt;</code>','<code>import { CalendarCheck } from "lucide-react"</code> e <code>&lt;CalendarCheck /&gt;</code>','<code>&lt;i class="lucide-calendar"&gt;&lt;/i&gt;</code>','Copiando o SVG no globals.css'], ok:1, exp:'Cada ícone é um componente React exportado pelo pacote lucide-react.'},
{q:'Onde se acrescenta uma cor própria da marca no Tailwind 4?', ops:['No package.json','Em <code>@theme</code> dentro do globals.css','No next.config.ts','No layout.tsx'], ok:1, exp:'Variáveis como --color-marca dentro de @theme criam as classes bg-marca, text-marca etc.'},
{q:'Qual classe faz um elemento ocupar duas colunas de uma grade?', ops:['<code>grid-cols-2</code>','<code>col-span-2</code>','<code>w-2</code>','<code>span-2</code>'], ok:1, exp:'grid-cols-N fica no pai e define as colunas; col-span-N fica no filho.'}
],
prog:[
{t:'Do CSS para as utilitárias', enun:`Reescreva este alerta usando só classes do Tailwind, num componente <code>Alerta</code>:<pre class="t">.alerta { display: flex; align-items: center; gap: 12px; padding: 12px 16px;
  background: #fef3c7; color: #92400e; border: 1px solid #fcd34d; border-radius: 8px; }
.alerta strong { font-weight: 600; }</pre>`, dica:'12px = 3 na escala (gap-3, py-3), 16px = 4 (px-4). As cores ficam próximas de amber-100, amber-800 e amber-300. Coloque um ícone TriangleAlert.',
coment:'As cores da escala do Tailwind não batem exatamente com o hexadecimal original, e tudo bem: o ganho é a consistência com o resto do sistema.',
arq:[{n:'components/Alerta.tsx', c:`import { TriangleAlert } from "lucide-react";

export function Alerta() {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-amber-300 bg-amber-100 px-4 py-3 text-amber-800">
      <TriangleAlert className="size-5" />
      <p>
        <strong className="font-semibold">Atenção:</strong> 12 alunos com frequência abaixo de 75%.
      </p>
    </div>
  );
}
`}]},
{t:'Barra de navegação responsiva', enun:'Crie um <code>&lt;nav&gt;</code> com a marca à esquerda e os links Turmas, Boletim e Sair à direita. No celular, a marca fica em cima e os links embaixo; do <code>md</code> para cima, tudo numa linha só.', dica:'Comece com <code>flex flex-col gap-2</code> (celular) e acrescente <code>md:flex-row md:items-center md:justify-between</code>.',
coment:'O mesmo elemento muda de direção só com prefixos. Nenhuma media query escrita à mão.',
arq:[{n:'components/Navegacao.tsx', c:`import Link from "next/link";
import { GraduationCap } from "lucide-react";

export function Navegacao() {
  return (
    <nav className="flex flex-col gap-2 border-b bg-white px-6 py-3 md:flex-row md:items-center md:justify-between">
      <span className="flex items-center gap-2 font-semibold">
        <GraduationCap className="size-5 text-blue-600" /> Portal Acadêmico
      </span>
      <div className="flex gap-4 text-sm">
        <Link href="/turmas" className="hover:text-blue-600">Turmas</Link>
        <Link href="/boletim" className="hover:text-blue-600">Boletim</Link>
        <Link href="/login" className="text-red-600 hover:underline">Sair</Link>
      </div>
    </nav>
  );
}
`}]}
],
desafio:{titulo:'Turmas do semestre', rota:'/turmas', abrir:'app/turmas/page.tsx',
enun:`<p>Monte a tela <code>/turmas</code> do Portal Acadêmico, só com Tailwind:</p>
<p>Um cabeçalho com o título <b>Turmas</b> e um botão <b>Nova turma</b> com o ícone <code>Plus</code>. Abaixo, um campo de busca com o ícone <code>Search</code> e o placeholder <b>Buscar</b>.</p>
<p>Uma grade com quatro cartões de turma (disciplina, professor e vagas): uma coluna no celular, duas no tablet e quatro no desktop. As vagas aparecem num selo colorido: verde quando ainda há vagas e vermelho quando a turma está lotada.</p>`,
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
'app/turmas/page.tsx':`export default function Turmas() {
  return (
    <main>
      {/* seu código aqui */}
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
'app/turmas/page.tsx':`import { Plus, Search } from "lucide-react";

const turmas = [
  { disciplina: "Algoritmos", professor: "Prof. Jonas Lima", vagas: 8 },
  { disciplina: "Banco de Dados", professor: "Prof.ª Carla Melo", vagas: 0 },
  { disciplina: "Desenvolvimento Web", professor: "Prof. Rui Alves", vagas: 3 },
  { disciplina: "Estatística", professor: "Prof.ª Lia Souza", vagas: 0 },
];

export default function Turmas() {
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Turmas</h1>
        <button className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">
          <Plus className="size-4" /> Nova turma
        </button>
      </div>

      <label className="flex items-center gap-2 rounded-lg border bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-blue-500">
        <Search className="size-4 text-slate-400" />
        <input placeholder="Buscar" className="w-full outline-none" />
      </label>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {turmas.map((t) => (
          <article key={t.disciplina} className="space-y-2 rounded-xl bg-white p-4 shadow-sm">
            <h2 className="font-semibold">{t.disciplina}</h2>
            <p className="text-sm text-slate-600">{t.professor}</p>
            <span
              className={
                t.vagas > 0
                  ? "inline-block rounded-full bg-green-100 px-2 py-0.5 text-sm text-green-800"
                  : "inline-block rounded-full bg-red-100 px-2 py-0.5 text-sm text-red-800"
              }
            >
              {t.vagas > 0 ? \`\${t.vagas} vagas\` : "Lotada"}
            </span>
          </article>
        ))}
      </div>
    </main>
  );
}
`},
req:[
{t:'Título Turmas e botão Nova turma com ícone', check: async t => { await t.ir('/turmas'); const h = t.$('h1'); if (!h || !/turmas/i.test(h.textContent)) return t.ok(false, 'Falta o h1 "Turmas".'); const b = t.$$('button').find(x => /nova turma/i.test(x.textContent)); return t.ok(b && b.querySelector('svg'), 'O botão "Nova turma" precisa ter um ícone.'); }},
{t:'Campo de busca com ícone e placeholder Buscar', check: async t => { await t.ir('/turmas'); const i = t.$('input[placeholder="Buscar"]'); if (!i) return t.ok(false, 'Falta o input com placeholder "Buscar".'); let p = i.parentElement, achou = false; for (let k = 0; k < 3 && p; k++, p = p.parentElement) if (p.querySelector('svg')) { achou = true; break; } return t.ok(achou, 'Coloque o ícone Search junto do campo.'); }},
{t:'Quatro cartões numa grade', check: async t => { await t.ir('/turmas'); const g = t.$$('*').find(e => getComputedStyle(e).display === 'grid' && e.children.length >= 4); return t.ok(!!g, 'Use um elemento grid com pelo menos quatro cartões.'); }},
{t:'Grade responsiva: 1, 2 e 4 colunas', check: async t => { const f = t.fonte('app/turmas/page.tsx'); return t.ok(/grid-cols-1/.test(f) && /(sm|md):grid-cols-2/.test(f) && /(md|lg|xl):grid-cols-4/.test(f), 'Use grid-cols-1, sm: ou md:grid-cols-2 e lg:grid-cols-4.'); }},
{t:'Selos verde (com vagas) e vermelho (lotada)', check: async t => { await t.ir('/turmas'); const cores = new Set(t.$$('span').filter(s => s.textContent.trim()).map(s => getComputedStyle(s).backgroundColor).filter(c => !/rgba\(0,\s*0,\s*0,\s*0\)|transparent/.test(c))); const f = t.fonte('app/turmas/page.tsx'); return t.ok(cores.size >= 2 && /green|emerald/.test(f) && /red|rose/.test(f), 'Os selos precisam de fundo verde (com vagas) e vermelho (lotada).'); }},
{t:'Nenhum erro de TypeScript', check: async t => t.ok(t.erros().length === 0 && !t.temErroDeExecucao(), 'Ainda há erros na aba Problemas.')}
]},
projeto:{versao:'V1.0',
intro:`<p>Leve o visual para o academico-web: login estilizado, painel com cabeçalho e cartões. Ao final você terá a <b>V1.0</b>, a interface estática do sistema.</p>`,
passos:[
{t:'Instale o Lucide', cmd:`npm install lucide-react`},
{t:'Estilize a tela de login', d:'<p>Substitua <code>src/app/login/page.tsx</code>. Repare que o botão leva ao painel por um <code>Link</code>: o login de verdade chega na aula 20.</p>', arq:[{n:'src/app/login/page.tsx', c:`import Link from "next/link";
import { GraduationCap } from "lucide-react";

export default function Login() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow-lg">
        <div className="flex flex-col items-center gap-1">
          <GraduationCap className="size-10 text-blue-600" />
          <h1 className="text-2xl font-bold">Portal Acadêmico</h1>
          <p className="text-sm text-slate-500">Entre com sua conta</p>
        </div>
        <div className="space-y-1">
          <label htmlFor="email" className="text-sm font-medium">E-mail</label>
          <input id="email" type="email" className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500" />
        </div>
        <div className="space-y-1">
          <label htmlFor="senha" className="text-sm font-medium">Senha</label>
          <input id="senha" type="password" className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500" />
        </div>
        <Link href="/painel" className="block w-full rounded-lg bg-blue-600 py-2 text-center font-semibold text-white hover:bg-blue-700">
          Entrar
        </Link>
      </form>
    </main>
  );
}
`}]},
{t:'Crie o painel do coordenador', d:'<p>Novo arquivo em <code>src/app/painel/page.tsx</code>. Os números ainda são fixos; eles passam a vir do banco na unidade 5.</p>', arq:[{n:'src/app/painel/page.tsx', c:`import { GraduationCap, TriangleAlert, CalendarCheck, BookOpen } from "lucide-react";

export default function Painel() {
  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between border-b bg-white px-6 py-3">
        <strong className="flex items-center gap-2">
          <GraduationCap className="size-5 text-blue-600" /> Portal Acadêmico
        </strong>
        <span className="rounded-full bg-slate-200 px-3 py-1 text-sm">Ana</span>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm text-slate-500"><GraduationCap className="size-4" /> Alunos</p>
          <p className="mt-1 text-3xl font-bold">342</p>
        </section>
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm text-slate-500"><BookOpen className="size-4" /> Turmas</p>
          <p className="mt-1 text-3xl font-bold">18</p>
        </section>
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm text-slate-500"><TriangleAlert className="size-4 text-amber-500" /> Alunos em risco</p>
          <p className="mt-1 text-3xl font-bold text-amber-600">12</p>
        </section>
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm text-slate-500"><CalendarCheck className="size-4" /> Frequência média</p>
          <p className="mt-1 text-3xl font-bold">87%</p>
        </section>
      </main>
    </div>
  );
}
`}]},
{t:'Defina a cor da marca', d:'<p>Acrescente ao <code>globals.css</code> uma cor própria. Depois, se quiser, troque <code>blue-600</code> por <code>marca</code> nas telas.</p>', arq:[{n:'src/app/globals.css', c:`@import "tailwindcss";

@theme {
  --color-marca: #2563eb;
  --color-marca-escura: #1d4ed8;
}
`}]},
{t:'Teste no celular', d:'<p>No navegador, abra as ferramentas do desenvolvedor (F12) e ative o modo dispositivo (Ctrl + Shift + M). Confira o login e o painel em 375px, 768px e 1280px.</p>'},
{t:'Marque a versão', d:'<p>A V1.0 está pronta. Uma <b>tag</b> no Git marca esse ponto da história para você voltar a ele quando quiser.</p>', cmd:`git add .
git commit -m "Aula 02: login e painel com Tailwind"
git tag v1.0
git push --follow-tags`}
],
checklist:['<code>lucide-react</code> instalado','Login centralizado, com cartão, campos com foco visível e botão com hover','Painel com cabeçalho em <code>justify-between</code> e quatro cartões','Grade com 1, 2 e 4 colunas conforme a largura','Testado em 375px, 768px e 1280px','Tag <code>v1.0</code> enviada ao GitHub'],
commit:`git add .
git commit -m "Aula 02: interface estática V1.0"
git push`}
});

/* Aula 03 — Componentização com React */
/* Imagens (SVG de exemplo, editáveis no playground) */
const SVG03_MARINA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <rect width="120" height="120" fill="#dbeafe"/>
  <circle cx="60" cy="50" r="24" fill="#f2c7a5"/>
  <path d="M34 48c0-18 12-28 26-28s26 10 26 28c-6-8-14-12-26-12s-20 4-26 12z" fill="#4b2e1e"/>
  <path d="M20 120c4-26 20-38 40-38s36 12 40 38z" fill="#1d4ed8"/>
  <circle cx="51" cy="52" r="2.5" fill="#1f2937"/><circle cx="69" cy="52" r="2.5" fill="#1f2937"/>
  <path d="M52 62q8 6 16 0" stroke="#1f2937" stroke-width="2.5" fill="none" stroke-linecap="round"/>
</svg>
`;
const SVG03_BANNER = (fundo, cor, desenho) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 240" width="600" height="240">
  <rect width="600" height="240" fill="${fundo}"/>
  <g fill="none" stroke="${cor}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".85">${desenho}</g>
</svg>
`;
const SVG03_ALGORITMOS = SVG03_BANNER('#ede9fe', '#6d28d9', '<circle cx="300" cy="60" r="22"/><circle cx="200" cy="140" r="22"/><circle cx="400" cy="140" r="22"/><circle cx="150" cy="210" r="16"/><circle cx="250" cy="210" r="16"/><path d="M286 78l-70 46M314 78l70 46M190 160l-30 34M210 160l30 34"/>');
const SVG03_BANCO = SVG03_BANNER('#dcfce7', '#15803d', '<ellipse cx="300" cy="60" rx="90" ry="24"/><path d="M210 60v120c0 13 40 24 90 24s90-11 90-24V60M210 100c0 13 40 24 90 24s90-11 90-24M210 140c0 13 40 24 90 24s90-11 90-24"/>');
const SVG03_WEB = SVG03_BANNER('#fef3c7', '#b45309', '<rect x="140" y="40" width="320" height="170" rx="14"/><path d="M140 80h320"/><circle cx="165" cy="60" r="5"/><circle cx="185" cy="60" r="5"/><path d="M250 120l-35 30 35 30M350 120l35 30-35 30M315 112l-30 76"/>');
const AVATAR03 = `import Image from "next/image";

function iniciais(nome: string) {
  const partes = nome.trim().split(/\\s+/);
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";
  return (partes[0][0] + ultima).toUpperCase();
}

// Com foto: next/image. Sem foto: um círculo com as iniciais. O tamanho vale para os dois.
export function Avatar({ nome, foto, tamanho = 48 }: { nome: string; foto?: string; tamanho?: number }) {
  if (foto) {
    return <Image src={foto} alt={nome} width={tamanho} height={tamanho} className="rounded-full object-cover" />;
  }
  return (
    <span
      aria-label={nome}
      className="inline-flex items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-800"
      style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.4 }}
    >
      {iniciais(nome)}
    </span>
  );
}
`;
const CARD_DISC03 = `import Image from "next/image";

export function CardDisciplina({ nome, professor, imagem }: { nome: string; professor: string; imagem: string }) {
  return (
    <article className="overflow-hidden rounded-xl bg-white shadow-sm">
      {/* fill: a imagem ocupa o pai, que precisa de position relative e de uma altura */}
      <div className="relative h-32">
        <Image src={imagem} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
      </div>
      <div className="p-4">
        <h2 className="font-semibold">{nome}</h2>
        <p className="text-sm text-slate-500">{professor}</p>
      </div>
    </article>
  );
}
`;
MODS.push({
id:'componentes', n:3, u:1, curto:'Componentes',
titulo:'Componentização com React',
sub:'Componentes funcionais, props, children, importação e exportação',
slides:[
{t:'Como evitar repetição?', h:`
<div class="problema"><b>O problema</b>O painel tem quatro cartões com as mesmas oito classes. O login e o cadastro de aluno têm botões idênticos. Quando o cliente pedir cantos menos arredondados, você vai editar trinta lugares e esquecer dois.</div>
<p class="lead">Um <b>componente</b> é uma função que devolve um pedaço de interface. Você escreve o cartão uma vez, dá um nome a ele e usa <code>&lt;Card&gt;</code> quantas vezes quiser. Mudou o componente, mudou em todo lugar.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>criar componentes funcionais e organizá-los em pastas;</li>
<li>passar dados com <b>props</b> e conteúdo com <b>children</b>;</li>
<li>diferenciar exportação nomeada e padrão, e importar com <code>@/</code>;</li>
<li>montar a biblioteca de botões, campos e cartões do Portal Acadêmico.</li></ul></div>`},
{t:'Anatomia de um componente', rota:'/', h:`
<div class="cards">
<div class="card"><b>É uma função</b>Recebe um objeto (as props) e devolve JSX.</div>
<div class="card"><b>Nome em PascalCase</b><code>Botao</code>, <code>CardAluno</code>. Com letra minúscula o React acha que é uma tag HTML.</div>
<div class="card"><b>Usado como tag</b><code>&lt;Botao /&gt;</code> ou <code>&lt;Botao&gt;...&lt;/Botao&gt;</code></div>
</div>`,
arq:[{n:'components/ui/Botao.tsx', c:`// 1. Uma função com nome em PascalCase
// 2. Exportada para outros arquivos usarem
export function Botao() {
  // 3. Devolve JSX
  return (
    <button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">
      Salvar
    </button>
  );
}
`},{n:'app/page.tsx', c:`import { Botao } from "@/components/ui/Botao";

export default function Home() {
  return (
    <main className="flex gap-3 p-8">
      <Botao />
      <Botao />
      <Botao />
    </main>
  );
}
`}]},
{t:'Props: os parâmetros do componente', rota:'/', h:`
<p class="lead">Três botões que dizem "Salvar" não ajudam. <b>Props</b> são os atributos que você passa na tag; o componente os recebe como um objeto.</p>
<div class="cards">
<div class="card"><b>Desestruturação</b><code>function Botao({ rotulo })</code> já tira o campo de dentro do objeto.</div>
<div class="card"><b>Valor padrão</b><code>{ cor = "azul" }</code> vale quando a prop não é passada.</div>
<div class="card"><b>Só leitura</b>O componente não altera as props que recebe. Os dados descem do pai para o filho.</div>
</div>
<div class="free">No TypeScript você diz o tipo de cada prop. Por enquanto, um tipo direto ao lado: <code>{ rotulo }: { rotulo: string }</code>. A aula 04 mostra como organizar isso com <code>interface</code>.</div>`,
arq:[{n:'components/ui/Etiqueta.tsx', c:`export function Etiqueta({ texto, cor = "slate" }: { texto: string; cor?: string }) {
  const estilos: Record<string, string> = {
    slate: "bg-slate-100 text-slate-700",
    verde: "bg-green-100 text-green-800",
    vermelho: "bg-red-100 text-red-800",
  };
  return <span className={"rounded-full px-2 py-0.5 text-sm " + estilos[cor]}>{texto}</span>;
}
`},{n:'app/page.tsx', c:`import { Etiqueta } from "@/components/ui/Etiqueta";

export default function Home() {
  return (
    <main className="flex gap-2 p-8">
      <Etiqueta texto="Rascunho" />
      <Etiqueta texto="Aprovado" cor="verde" />
      <Etiqueta texto="Reprovado" cor="vermelho" />
    </main>
  );
}
`}]},
{t:'children: o conteúdo entre as tags', rota:'/', h:`
<p class="lead">Tudo que você escreve entre <code>&lt;Card&gt;</code> e <code>&lt;/Card&gt;</code> chega ao componente numa prop especial chamada <b>children</b>. Assim o componente cuida da moldura e quem usa decide o recheio.</p>
<div class="analogia"><b>Analogia</b>O <code>Card</code> é uma moldura de quadro: tem borda, sombra e espaço para uma legenda (o título). Qual foto vai dentro é você que escolhe a cada uso.</div>`,
arq:[{n:'components/ui/Card.tsx', c:`export function Card({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="text-sm text-slate-500">{titulo}</h2>
      <div className="mt-2">{children}</div>
    </section>
  );
}
`},{n:'app/page.tsx', c:`import { Card } from "@/components/ui/Card";

export default function Home() {
  return (
    <main className="grid gap-4 bg-slate-100 p-6 md:grid-cols-2">
      <Card titulo="Alunos">
        <p className="text-3xl font-bold">342</p>
      </Card>
      <Card titulo="Próximas avaliações">
        <ul className="list-disc pl-5 text-sm">
          <li>Algoritmos · Prova 1 · 12/03</li>
          <li>Banco de Dados · Projeto · 19/03</li>
        </ul>
      </Card>
    </main>
  );
}
`}]},
{t:'Exportar e importar', h:`
<table class="cmp"><tr><th></th><th>Exportação nomeada</th><th>Exportação padrão</th></tr>
<tr><td>Escrita</td><td><code>export function Botao()</code></td><td><code>export default function Botao()</code></td></tr>
<tr><td>Importação</td><td><code>import { Botao } from "..."</code></td><td><code>import Botao from "..."</code> (qualquer nome)</td></tr>
<tr><td>Quantas por arquivo</td><td>Várias</td><td>Uma</td></tr>
<tr><td>Onde usar no projeto</td><td>Componentes em <code>components/</code></td><td><code>page.tsx</code> e <code>layout.tsx</code>: o Next.js exige</td></tr></table>
<h3>O atalho @/</h3>
<p>Em vez de <code>../../../components/ui/Botao</code>, o <code>tsconfig.json</code> define <code>@/</code> como a raiz do código (no projeto, a pasta <code>src/</code>). O caminho fica o mesmo de qualquer arquivo: <code>@/components/ui/Botao</code>.</p>
<div class="alerta"><b>Erro comum.</b> Exportar com <code>export function</code> e importar sem chaves (<code>import Botao from</code>). O TypeScript avisa: o módulo não tem exportação padrão.</div>`},
{t:'Pensando em árvore', h:`
<p class="lead">Uma tela é uma árvore de componentes. Desenhe a árvore antes de codificar: cada retângulo que se repete ou tem um nome claro vira um componente.</p>
<div class="arvore">PainelPage                    <span style="color:var(--muted)">app/painel/page.tsx</span>
├── Cabecalho                 <span style="color:var(--muted)">components/layout/Cabecalho.tsx</span>
│   └── Avatar
├── Card  ×4                  <span style="color:var(--muted)">components/ui/Card.tsx</span>
│   └── Indicador
└── Botao "Nova turma"        <span style="color:var(--muted)">components/ui/Botao.tsx</span></div>
<div class="cards">
<div class="card"><b>components/ui/</b>Peças genéricas, sem saber do negócio: Botao, Campo, Card, Badge.</div>
<div class="card"><b>components/&lt;área&gt;/</b>Peças do domínio: CardAluno, TabelaNotas, FormAvaliacao.</div>
<div class="card"><b>components/layout/</b>Estrutura da página: Cabecalho, MenuLateral, Rodape.</div>
</div>`},
{t:'Variantes com um mapa de classes', rota:'/', h:`
<p>Um mesmo botão em versões diferentes: em vez de vários componentes, uma prop <code>variante</code> escolhe as classes num objeto. As classes comuns ficam numa constante.</p>`,
arq:[{n:'components/ui/Botao.tsx', c:`const base = "inline-flex items-center gap-2 rounded-lg px-4 py-2 font-semibold";

const variantes: Record<string, string> = {
  primario: "bg-blue-600 text-white hover:bg-blue-700",
  secundario: "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50",
  perigo: "bg-red-600 text-white hover:bg-red-700",
};

export function Botao({ children, variante = "primario" }: { children: React.ReactNode; variante?: string }) {
  return <button className={base + " " + variantes[variante]}>{children}</button>;
}
`},{n:'app/page.tsx', c:`import { Botao } from "@/components/ui/Botao";
import { Plus, Trash2 } from "lucide-react";

export default function Home() {
  return (
    <main className="flex flex-wrap gap-3 p-8">
      <Botao><Plus className="size-4" /> Novo</Botao>
      <Botao variante="secundario">Cancelar</Botao>
      <Botao variante="perigo"><Trash2 className="size-4" /> Excluir</Botao>
    </main>
  );
}
`}]},
{t:'Listas de componentes', rota:'/', h:`
<p class="lead">Dados num array, componentes com <code>map</code>. Cada item precisa de uma <b>key</b> única e estável: o React a usa para saber qual elemento é qual quando a lista muda.</p>
<div class="alerta"><b>Evite usar o índice como key</b> quando a lista pode ser reordenada ou filtrada. Use o <code>id</code> do registro.</div>`,
arq:[{n:'app/page.tsx', c:`import { Card } from "@/components/ui/Card";

const indicadores = [
  { id: 1, titulo: "Alunos", valor: "342" },
  { id: 2, titulo: "Turmas", valor: "18" },
  { id: 3, titulo: "Frequência média", valor: "87%" },
];

export default function Home() {
  return (
    <main className="grid gap-4 bg-slate-100 p-6 md:grid-cols-3">
      {indicadores.map((i) => (
        <Card key={i.id} titulo={i.titulo}>
          <p className="text-3xl font-bold">{i.valor}</p>
        </Card>
      ))}
    </main>
  );
}
`},{n:'components/ui/Card.tsx', c:`export function Card({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="text-sm text-slate-500">{titulo}</h2>
      <div className="mt-2">{children}</div>
    </section>
  );
}
`}]},
{t:'Imagens com next/image', h:`
<p class="lead">Uma imagem também é um componente com props. No Next, use <code>&lt;Image&gt;</code> de <code>next/image</code> no lugar de <code>&lt;img&gt;</code>: ele entrega o tamanho certo para cada tela, converte para formatos leves (WebP/AVIF), só carrega quando a imagem vai aparecer e reserva o espaço dela, sem a página "pular".</p>
<pre class="t">import Image from "next/image";

&lt;Image src="/fotos/marina.svg" alt="Marina Duarte, coordenadora" width={56} height={56} /&gt;</pre>
<table class="cmp"><tr><th>Prop</th><th>Para quê</th></tr>
<tr><td><code>src</code></td><td>Arquivos da pasta <code>public/</code> são servidos a partir da raiz: <code>public/fotos/marina.svg</code> vira <code>"/fotos/marina.svg"</code></td></tr>
<tr><td><code>alt</code> (obrigatória)</td><td>O que a imagem mostra, para leitores de tela e quando ela não carrega. Imagem só decorativa: <code>alt=""</code></td></tr>
<tr><td><code>width</code> e <code>height</code> (obrigatórias)</td><td>A <b>proporção</b> da imagem, em pixels. O espaço fica reservado antes de ela chegar</td></tr>
<tr><td><code>fill</code> + <code>sizes</code></td><td>No lugar de width/height: a imagem preenche o pai (que precisa de <code>relative</code> e altura). <code>sizes</code> diz quanto da tela ela ocupa</td></tr>
<tr><td><code>preload</code></td><td>Para a imagem principal da página (a primeira que aparece): carrega já, sem esperar</td></tr></table>
<div class="cards">
<div class="card"><b>Importação estática</b><code>import foto from "@/public/fotos/marina.png"</code> e <code>&lt;Image src={foto} alt="…" /&gt;</code>: o Next lê a largura e a altura do arquivo sozinho.</div>
<div class="card"><b>Imagens de outro site</b>Endereços externos precisam ser liberados em <code>images.remotePatterns</code> no <code>next.config.ts</code>. Você faz isso na aula 22, com as fotos do Supabase.</div>
</div>`},
{t:'Experimente: imagens', rota:'/', h:`
<p>O avatar usa <code>width</code>/<code>height</code>; os cartões usam <code>fill</code> com <code>sizes</code>. Teste:</p>
<ul>
<li>apague o <code>alt</code> do avatar e leia o erro;</li>
<li>apague o <code>height</code>: o Next exige as duas medidas;</li>
<li>no <code>CardDisciplina</code>, troque <code>h-32</code> por <code>h-48</code> e <code>object-cover</code> por <code>object-contain</code>;</li>
<li>abra <code>public/disciplinas/web.svg</code> e mude as cores: é um arquivo de imagem em texto.</li></ul>`,
arq:[{n:'app/page.tsx', c:`import Image from "next/image";
import { CardDisciplina } from "@/components/CardDisciplina";

export default function Pagina() {
  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <div className="flex items-center gap-3">
        <Image src="/fotos/marina.svg" alt="Marina Duarte, coordenadora" width={56} height={56} className="rounded-full" />
        <div>
          <p className="font-semibold">Marina Duarte</p>
          <p className="text-sm text-slate-500">Coordenação</p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <CardDisciplina nome="Algoritmos" professor="Prof. Jonas Lima" imagem="/disciplinas/algoritmos.svg" />
        <CardDisciplina nome="Banco de Dados" professor="Prof.ª Carla Melo" imagem="/disciplinas/banco.svg" />
        <CardDisciplina nome="Desenvolvimento Web" professor="Prof. Rui Alves" imagem="/disciplinas/web.svg" />
      </div>
    </main>
  );
}
`},{n:'components/CardDisciplina.tsx', c:CARD_DISC03},{n:'public/fotos/marina.svg', c:SVG03_MARINA},{n:'public/disciplinas/algoritmos.svg', c:SVG03_ALGORITMOS},{n:'public/disciplinas/banco.svg', c:SVG03_BANCO},{n:'public/disciplinas/web.svg', c:SVG03_WEB},{n:'app/layout.tsx', c:`import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-100 text-slate-900">{children}</body>
    </html>
  );
}
`},{n:'app/globals.css', c:`@import "tailwindcss";
`}]},
{t:'Boas práticas', h:`
<div class="cards">
<div class="card"><b>Um componente por arquivo</b>O nome do arquivo é o nome do componente: <code>Botao.tsx</code> exporta <code>Botao</code>.</div>
<div class="card"><b>Pequeno e com uma função</b>Se precisa de "e" para descrever ("mostra o aluno <i>e</i> calcula a média"), divida.</div>
<div class="card"><b>Componentes de ui não buscam dados</b>Recebem tudo por props. Isso os deixa reutilizáveis e fáceis de testar (aula 23).</div>
<div class="card"><b>Acessibilidade de graça</b>Coloque o <code>label</code> com <code>htmlFor</code> dentro do componente Campo e nunca mais esqueça.</div>
</div>
<div class="free">Todos os componentes desta aula são <b>Server Components</b>: só desenham. Quando um deles precisar reagir a clique ou digitação, ganha <code>"use client"</code> no topo, na aula 06.</div>`}
],
resumo:['Componente é uma função em PascalCase que devolve JSX.','<code>next/image</code>: <code>src</code> (de <code>public/</code>, começando em /), <code>alt</code>, e <code>width</code>/<code>height</code> ou <code>fill</code> com <code>sizes</code>.','Props passam dados do pai para o filho e são só leitura.','<code>children</code> é o conteúdo entre as tags; ótimo para molduras como Card.','Exportação nomeada para componentes, padrão para <code>page.tsx</code> e <code>layout.tsx</code>; importe com <code>@/</code>.','Listas com <code>map</code> e uma <code>key</code> única por item.'],
oficinaIntro:`<p>O painel abaixo funciona, mas está cheio de repetição. Você vai extrair os componentes um por um sem mudar o que aparece na tela.</p>`,
oficina:{rota:'/', abrir:'app/page.tsx', arquivos:{
'public/fotos/marina.svg':SVG03_MARINA,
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
'app/page.tsx':`export default function Painel() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <div className="flex flex-wrap gap-3">
        <button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">Nova turma</button>
        <button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">Lançar notas</button>
        <button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">Relatório</button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-sm text-slate-500">Alunos</h2>
          <p className="mt-2 text-3xl font-bold">342</p>
        </section>
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-sm text-slate-500">Alunos em risco</h2>
          <p className="mt-2 text-3xl font-bold">12</p>
        </section>
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-sm text-slate-500">Frequência média</h2>
          <p className="mt-2 text-3xl font-bold">87%</p>
        </section>
      </div>

      <section className="rounded-xl bg-white p-5 shadow-sm">
        <h2 className="text-sm text-slate-500">Busca rápida</h2>
        <div className="mt-2 space-y-1">
          <label className="text-sm font-medium">Aluno</label>
          <input className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        </div>
      </section>
    </main>
  );
}
`},
sol:{
'public/fotos/marina.svg':SVG03_MARINA,
'components/ui/Avatar.tsx':AVATAR03,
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
'components/ui/Botao.tsx':`const variantes: Record<string, string> = {
  primario: "bg-blue-600 text-white hover:bg-blue-700",
  secundario: "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50",
};

export function Botao({ children, variante = "primario" }: { children: React.ReactNode; variante?: string }) {
  return (
    <button className={"rounded-lg px-4 py-2 font-semibold " + variantes[variante]}>
      {children}
    </button>
  );
}
`,
'components/ui/Card.tsx':`export function Card({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="text-sm text-slate-500">{titulo}</h2>
      <div className="mt-2">{children}</div>
    </section>
  );
}
`,
'components/ui/Campo.tsx':`export function Campo({ id, rotulo }: { id: string; rotulo: string }) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-sm font-medium">{rotulo}</label>
      <input id={id} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
    </div>
  );
}
`,
'app/page.tsx':`import { Botao } from "@/components/ui/Botao";
import { Card } from "@/components/ui/Card";
import { Campo } from "@/components/ui/Campo";
import { Avatar } from "@/components/ui/Avatar";

const indicadores = [
  { id: 1, titulo: "Alunos", valor: "342" },
  { id: 2, titulo: "Alunos em risco", valor: "12" },
  { id: 3, titulo: "Frequência média", valor: "87%" },
];

export default function Painel() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <div className="flex flex-wrap gap-3">
        <Botao>Nova turma</Botao>
        <Botao>Lançar notas</Botao>
        <Botao variante="secundario">Relatório</Botao>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {indicadores.map((i) => (
          <Card key={i.id} titulo={i.titulo}>
            <p className="text-3xl font-bold">{i.valor}</p>
          </Card>
        ))}
      </div>

      <Card titulo="Busca rápida">
        <Campo id="busca" rotulo="Aluno" />
      </Card>

      <Card titulo="Coordenação">
        <div className="flex items-center gap-4">
          <Avatar nome="Marina Duarte" foto="/fotos/marina.svg" />
          <Avatar nome="Jonas Lima" />
        </div>
      </Card>
    </main>
  );
}
`}},
pratica:[
{t:'Extraia o componente Botao', d:'Crie <code>components/ui/Botao.tsx</code> com <code>export function Botao()</code> devolvendo o botão. Na página, importe com <code>import { Botao } from "@/components/ui/Botao"</code> e use-o no lugar dos três <code>&lt;button&gt;</code>.', obs:'Por enquanto os três dizem a mesma coisa. Isso se resolve na próxima tarefa.',
check: async t => { const arq = t.acharArquivo(/^components\/(ui\/)?Botao\.tsx$/); if (!arq) return t.ok(false, 'Crie components/ui/Botao.tsx.'); const p = t.fonte('app/page.tsx'); if (!/import\s*\{\s*Botao\s*\}\s*from\s*["'](@\/|\.\.?\/)components\/(ui\/)?Botao["']/.test(p)) return t.ok(false, 'Importe { Botao } na página.'); return t.ok((p.match(/<Botao[\s>]/g) || []).length >= 3 && !/<button/.test(p) && t.$$('button').length >= 3, 'Use <Botao> no lugar dos três <button> da página.'); }},
{t:'Passe o texto por children', d:'Faça o Botao receber <code>{ children }: { children: React.ReactNode }</code> e mostrar <code>{children}</code>. Na página: <code>&lt;Botao&gt;Nova turma&lt;/Botao&gt;</code>.', obs:'Com <code>children</code> dá até para pôr um ícone dentro: <code>&lt;Botao&gt;&lt;Plus /&gt; Novo&lt;/Botao&gt;</code>.',
check: async t => { const arq = t.acharArquivo(/^components\/(ui\/)?Botao\.tsx$/); if (!arq || !/children/.test(t.fonte(arq))) return t.ok(false, 'O Botao precisa usar children.'); const txt = t.$$('button').map(b => b.textContent.trim()); return t.ok(['Nova turma','Lançar notas','Relatório'].every(x => txt.includes(x)), 'Os três botões devem mostrar Nova turma, Lançar notas e Relatório.'); }},
{t:'Crie a variante secundária', d:'Acrescente a prop opcional <code>variante</code> com padrão <code>"primario"</code> e um objeto de classes. Deixe o botão <b>Relatório</b> como <code>variante="secundario"</code> (fundo branco com borda).', obs:'Quem usa o componente escolhe a aparência por um nome; as classes ficam escondidas lá dentro.',
check: async t => { const arq = t.acharArquivo(/^components\/(ui\/)?Botao\.tsx$/); if (!arq || !/variante/.test(t.fonte(arq))) return t.ok(false, 'O Botao precisa de uma prop variante.'); const cores = new Set(t.$$('button').map(b => getComputedStyle(b).backgroundColor)); return t.ok(cores.size >= 2 && /variante=["']secundario["']/.test(t.fonte('app/page.tsx')), 'Use variante="secundario" no botão Relatório, com outro fundo.'); }},
{t:'Extraia o Card com título e children', d:'Crie <code>components/ui/Card.tsx</code> recebendo <code>titulo</code> e <code>children</code>. Troque as quatro <code>&lt;section&gt;</code> da página por <code>&lt;Card titulo="..."&gt;</code>.', obs:'O conteúdo de cada cartão é diferente (um número, um campo), mas a moldura é a mesma. É exatamente o caso do children.',
check: async t => { const arq = t.acharArquivo(/^components\/(ui\/)?Card\.tsx$/); if (!arq) return t.ok(false, 'Crie components/ui/Card.tsx.'); const f = t.fonte(arq); if (!/children/.test(f) || !/titulo/.test(f)) return t.ok(false, 'O Card precisa receber titulo e children.'); const p = t.fonte('app/page.tsx'); return t.ok(!/<section/.test(p) && t.$$('section').length >= 4, 'Troque todas as <section> da página por <Card>.'); }},
{t:'Crie o Campo com rótulo ligado', d:'Crie <code>components/ui/Campo.tsx</code> recebendo <code>id</code> e <code>rotulo</code>. Dentro dele, o <code>&lt;label htmlFor={id}&gt;</code> e o <code>&lt;input id={id}&gt;</code>. Use-o no cartão de busca.', obs:'Clique no texto "Aluno" do preview: o cursor vai para o campo. Isso só acontece quando label e input estão ligados.',
check: async t => { const arq = t.acharArquivo(/^components\/(ui\/)?Campo\.tsx$/); if (!arq) return t.ok(false, 'Crie components/ui/Campo.tsx.'); const labels = t.$$('label'); if (!labels.length) return t.ok(false, 'Nenhum label na tela.'); return t.ok(labels.every(l => l.htmlFor && t.doc.getElementById(l.htmlFor) && t.doc.getElementById(l.htmlFor).tagName === 'INPUT') && /<Campo[\s/>]/.test(t.fonte('app/page.tsx')), 'Cada label precisa de htmlFor apontando para o id do input.'); }},
{t:'Gere os indicadores com map', d:'Crie um array <code>indicadores</code> com <code>id</code>, <code>titulo</code> e <code>valor</code>. Desenhe os três cartões de indicador com <code>indicadores.map(...)</code>, usando <code>key={i.id}</code>.', obs:'Acrescente um quarto indicador ao array e veja o cartão aparecer sem tocar no JSX.',
check: async t => { const p = t.fonte('app/page.tsx'); if (!/\.map\(/.test(p)) return t.ok(false, 'Use .map() para desenhar os indicadores.'); if (!/key=\{/.test(p)) return t.ok(false, 'Cada item do map precisa de key.'); return t.ok(t.$$('section').length >= 4 && t.erros().length === 0, 'Ainda há erros ou faltam cartões.'); }},
{t:'Crie o Avatar com next/image', d:'Crie <code>components/ui/Avatar.tsx</code> com as props <code>nome</code>, <code>foto?</code> e <code>tamanho = 48</code>. Com foto, um <code>&lt;Image&gt;</code> de <code>next/image</code> com <code>alt={nome}</code> e <code>width</code>/<code>height</code> iguais ao tamanho; sem foto, um <code>&lt;span&gt;</code> redondo com as iniciais. Acrescente ao painel um <code>&lt;Card titulo="Coordenação"&gt;</code> com <code>&lt;Avatar nome="Marina Duarte" foto="/fotos/marina.svg" /&gt;</code> e <code>&lt;Avatar nome="Jonas Lima" /&gt;</code>.', obs:'A foto já está em <code>public/fotos/marina.svg</code>: no <code>src</code>, o caminho começa em <code>/</code>, sem "public".',
check: async t => { const arq = t.acharArquivo(/^components\/(ui\/)?Avatar\.tsx$/); if (!arq) return t.ok(false, 'Crie components/ui/Avatar.tsx.'); if (!/from\s*["']next\/image["']/.test(t.fonte(arq))) return t.ok(false, 'Use o Image de "next/image" no Avatar.'); if (!/<Avatar[\s\S]*<Avatar/.test(t.fonte('app/page.tsx'))) return t.ok(false, 'Use o Avatar duas vezes no painel.'); await t.esperar(() => t.$('img[alt="Marina Duarte"]') && t.$('img[alt="Marina Duarte"]').complete, 3000); const img = t.$('img[alt="Marina Duarte"]'); if (!img) return t.ok(false, 'Não achei a imagem com alt "Marina Duarte".' + (t.temErroDeExecucao() ? ' Há um erro na tela: leia a mensagem.' : '')); if (!(img.naturalWidth > 0) || img.getAttribute('width') !== '48') return t.ok(false, 'A foto não carregou ou não tem width 48. O src é "/fotos/marina.svg"?'); const ini = t.$$('span').some(e => e.textContent.trim() === 'JL'); return t.ok(ini, 'Sem foto, o Avatar do Jonas Lima deve mostrar "JL".'); }}
],
quiz:[
{q:'Qual destas linhas está correta com <code>next/image</code>?', ops:['<code>&lt;Image src="/fotos/ana.png" /&gt;</code>','<code>&lt;Image src="/fotos/ana.png" alt="Ana Beatriz" width={64} height={64} /&gt;</code>','<code>&lt;Image src="public/fotos/ana.png" alt="Ana" /&gt;</code>','<code>&lt;Image href="/fotos/ana.png" alt="Ana" /&gt;</code>'], ok:1, exp:'alt, width e height são obrigatórios (ou fill no lugar das medidas), e o caminho de public/ começa em /.'},
{q:'Para que serve <code>sizes</code> numa imagem com <code>fill</code>?', ops:['Define a cor de fundo','Diz ao navegador quanto da tela a imagem ocupa, para ele baixar o arquivo do tamanho certo','Corta a imagem','É obrigatório em toda imagem'], ok:1, exp:'Com sizes="(min-width: 768px) 33vw, 100vw", o celular baixa uma versão menor que o computador.'},
{q:'Por que <code>function botao()</code> usado como <code>&lt;botao /&gt;</code> não funciona como componente?', ops:['Falta o return','Com letra minúscula o React trata como tag HTML','Componentes precisam ser classes','Falta o export default'], ok:1, exp:'O JSX diferencia pela primeira letra: minúscula é elemento HTML, maiúscula é componente.'},
{q:'O que chega em <code>children</code> aqui?<pre>&lt;Card titulo="Frequência"&gt;\n  &lt;p&gt;87%&lt;/p&gt;\n&lt;/Card&gt;</pre>', ops:['O texto "Frequência"','O parágrafo &lt;p&gt;87%&lt;/p&gt;','Um array vazio','Nada: Card não tem children'], ok:1, exp:'children é o que está entre a tag de abertura e a de fechamento. titulo é outra prop.'},
{q:'Um arquivo tem <code>export function Botao()</code>. Qual importação está certa?', ops:['<code>import Botao from "@/components/ui/Botao"</code>','<code>import { Botao } from "@/components/ui/Botao"</code>','<code>import * from "@/components/ui/Botao"</code>','<code>require("Botao")</code>'], ok:1, exp:'Exportação nomeada se importa com chaves e com o mesmo nome.'},
{q:'Um componente filho pode alterar as props que recebeu?', ops:['Sim, à vontade','Não: props são só leitura e os dados descem do pai','Só se forem números','Só no TypeScript'], ok:1, exp:'O fluxo de dados no React é de cima para baixo. Para mudar algo, o filho avisa o pai (aula 06).'},
{q:'Para que serve a <code>key</code> num <code>map</code>?', ops:['Para estilizar o item','Para o React identificar cada item entre uma renderização e outra','Para ordenar a lista','É obrigatória só em tabelas'], ok:1, exp:'Com a key o React sabe qual item mudou, entrou ou saiu, e atualiza só o necessário.'},
{q:'Onde faz mais sentido colocar um componente <code>Badge</code> genérico?', ops:['<code>app/badge/page.tsx</code>','<code>components/ui/Badge.tsx</code>','<code>public/Badge.tsx</code>','Dentro do layout.tsx'], ok:1, exp:'components/ui guarda peças genéricas. Dentro de app/, uma pasta com page.tsx viraria uma rota.'},
{q:'Qual afirmação sobre <code>page.tsx</code> é verdadeira?', ops:['Pode usar só exportação nomeada','Precisa de <code>export default</code> com o componente da página','Não pode importar componentes','Precisa começar com "use client"'], ok:1, exp:'O Next.js procura a exportação padrão de page.tsx e layout.tsx para montar a rota.'}
],
prog:[
{t:'Componente Alerta', enun:'Crie <code>components/ui/Alerta.tsx</code> que recebe <code>tipo</code> ("info", "sucesso" ou "erro") e <code>children</code>, e muda as cores conforme o tipo. Mostre os três tipos numa página.', dica:'Use um objeto <code>Record&lt;string, string&gt;</code> com as classes de cada tipo e um valor padrão <code>tipo = "info"</code>.',
coment:'Juntar <code>children</code> e uma prop de variante é o padrão mais comum de componente de interface. Você vai vê-lo em quase toda biblioteca.',
arq:[{n:'components/ui/Alerta.tsx', c:`const cores: Record<string, string> = {
  info: "border-blue-300 bg-blue-50 text-blue-800",
  sucesso: "border-green-300 bg-green-50 text-green-800",
  erro: "border-red-300 bg-red-50 text-red-800",
};

export function Alerta({ tipo = "info", children }: { tipo?: string; children: React.ReactNode }) {
  return <div className={"rounded-lg border px-4 py-3 " + cores[tipo]}>{children}</div>;
}
`},{n:'app/page.tsx', c:`import { Alerta } from "@/components/ui/Alerta";

export default function Home() {
  return (
    <main className="space-y-3 p-8">
      <Alerta>O período de rematrícula começa na segunda.</Alerta>
      <Alerta tipo="sucesso">Notas salvas com sucesso.</Alerta>
      <Alerta tipo="erro">Não foi possível registrar a frequência.</Alerta>
    </main>
  );
}
`}]},
{t:'Menu a partir de um array', enun:'Crie <code>components/layout/Menu.tsx</code> que recebe uma prop <code>itens</code> (array de objetos com <code>rotulo</code> e <code>href</code>) e desenha um link para cada um. Use-o com quatro itens.', dica:'O tipo da prop pode ser escrito direto: <code>{ itens }: { itens: { rotulo: string; href: string }[] }</code>. No map, use <code>href</code> como key.',
coment:'O Menu não sabe quais páginas existem: quem usa decide. É isso que o deixa reutilizável.',
arq:[{n:'components/layout/Menu.tsx', c:`import Link from "next/link";

export function Menu({ itens }: { itens: { rotulo: string; href: string }[] }) {
  return (
    <nav className="flex gap-4 border-b bg-white px-6 py-3 text-sm">
      {itens.map((item) => (
        <Link key={item.href} href={item.href} className="hover:text-blue-600">
          {item.rotulo}
        </Link>
      ))}
    </nav>
  );
}
`},{n:'app/page.tsx', c:`import { Menu } from "@/components/layout/Menu";

export default function Home() {
  return (
    <Menu
      itens={[
        { rotulo: "Painel", href: "/painel" },
        { rotulo: "Cursos", href: "/cursos" },
        { rotulo: "Turmas", href: "/turmas" },
        { rotulo: "Boletim", href: "/boletim" },
      ]}
    />
  );
}
`}]}
],
desafio:{titulo:'Turma com componentes', rota:'/turma', abrir:'app/turma/page.tsx',
enun:`<p>Construa a lista de alunos de uma turma a partir de componentes:</p>
<p><code>components/ui/Badge.tsx</code>: um selo que recebe <code>tipo</code> ("ok", "alerta" ou "erro") e <code>children</code>, com uma cor para cada tipo.</p>
<p><code>components/alunos/CardAluno.tsx</code>: recebe <code>nome</code>, <code>matricula</code> (texto) e <code>media</code> (número). Desenha um <code>&lt;article&gt;</code> com o nome, a matrícula, a média com uma casa decimal (8,5) e um Badge: "ok" com <b>Aprovado</b> a partir de 7, "alerta" com <b>Recuperação</b> de 4 a 6,9 e "erro" com <b>Reprovado</b> abaixo de 4.</p>
<p>Em <code>/turma</code>, desenhe os alunos do array com <code>map</code>.</p>`,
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
'app/turma/page.tsx':`const alunos = [
  { id: 1, nome: "Ana Beatriz", matricula: "2026001", media: 8.5 },
  { id: 2, nome: "Bruno Costa", matricula: "2026002", media: 3.2 },
  { id: 3, nome: "Carla Dias", matricula: "2026003", media: 5.8 },
  { id: 4, nome: "Diego Ramos", matricula: "2026004", media: 9.1 },
];

// Dica: media.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export default function Turma() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Algoritmos · Turma A</h1>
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
'components/ui/Badge.tsx':`const cores: Record<string, string> = {
  ok: "bg-green-100 text-green-800",
  alerta: "bg-amber-100 text-amber-800",
  erro: "bg-red-100 text-red-800",
};

export function Badge({ tipo = "ok", children }: { tipo?: string; children: React.ReactNode }) {
  return <span className={"rounded-full px-2 py-0.5 text-sm font-medium " + cores[tipo]}>{children}</span>;
}
`,
'components/alunos/CardAluno.tsx':`import { Badge } from "@/components/ui/Badge";

export function CardAluno({ nome, matricula, media }: { nome: string; matricula: string; media: number }) {
  const tipo = media >= 7 ? "ok" : media >= 4 ? "alerta" : "erro";
  const situacao = media >= 7 ? "Aprovado" : media >= 4 ? "Recuperação" : "Reprovado";

  return (
    <article className="space-y-2 rounded-xl bg-white p-4 shadow-sm">
      <h2 className="font-semibold">{nome}</h2>
      <p className="text-sm text-slate-500">Matrícula {matricula}</p>
      <p className="text-2xl font-bold">
        {media.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
      </p>
      <Badge tipo={tipo}>{situacao}</Badge>
    </article>
  );
}
`,
'app/turma/page.tsx':`import { CardAluno } from "@/components/alunos/CardAluno";

const alunos = [
  { id: 1, nome: "Ana Beatriz", matricula: "2026001", media: 8.5 },
  { id: 2, nome: "Bruno Costa", matricula: "2026002", media: 3.2 },
  { id: 3, nome: "Carla Dias", matricula: "2026003", media: 5.8 },
  { id: 4, nome: "Diego Ramos", matricula: "2026004", media: 9.1 },
];

export default function Turma() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Algoritmos · Turma A</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {alunos.map((a) => (
          <CardAluno key={a.id} nome={a.nome} matricula={a.matricula} media={a.media} />
        ))}
      </div>
    </main>
  );
}
`},
req:[
{t:'Badge em components/ui com três tipos', check: async t => { const a = t.acharArquivo(/^components\/(ui\/)?Badge\.tsx$/); if (!a) return t.ok(false, 'Crie components/ui/Badge.tsx.'); const f = t.fonte(a); return t.ok(/ok/.test(f) && /alerta/.test(f) && /erro/.test(f) && /children/.test(f), 'O Badge precisa tratar ok, alerta e erro e usar children.'); }},
{t:'CardAluno desenha um article com nome, média e Badge', check: async t => { const a = t.acharArquivo(/^components\/(alunos\/)?CardAluno\.tsx$/); if (!a) return t.ok(false, 'Crie components/alunos/CardAluno.tsx.'); const f = t.fonte(a); return t.ok(/<article/.test(f) && /<Badge/.test(f) && /import\s*\{\s*Badge\s*\}/.test(f), 'O CardAluno precisa de <article> e de usar o Badge.'); }},
{t:'Quatro alunos na tela, gerados com map', check: async t => { await t.ir('/turma'); const p = t.fonte('app/turma/page.tsx'); return t.ok(t.$$('article').length === 4 && /\.map\(/.test(p) && /<CardAluno/.test(p), 'A página deve desenhar os 4 alunos com map e CardAluno.'); }},
{t:'Médias com uma casa decimal e vírgula', check: async t => { await t.ir('/turma'); const txt = t.texto(); return t.ok(/8,5/.test(txt) && /3,2/.test(txt) && /9,1/.test(txt), 'Mostre as médias como 8,5 (toLocaleString pt-BR com uma casa).'); }},
{t:'Situação e cor certas para cada média', check: async t => { await t.ir('/turma'); const arts = t.$$('article'); if (arts.length < 4) return t.ok(false, 'Faltam cartões.'); const txt = arts.map(a => a.textContent); if (!/Aprovado/.test(txt[0]) || !/Reprovado/.test(txt[1]) || !/Recupera/.test(txt[2]) || !/Aprovado/.test(txt[3])) return t.ok(false, 'Ana e Diego: Aprovado; Bruno: Reprovado; Carla: Recuperação.'); const cor = a => { const s = [...a.querySelectorAll('span')].find(x => !/rgba\(0,\s*0,\s*0,\s*0\)/.test(getComputedStyle(x).backgroundColor)); return s ? getComputedStyle(s).backgroundColor : null; }; const c = arts.map(cor); return t.ok(c.every(Boolean) && new Set(c).size === 3 && c[0] === c[3], 'Cada situação precisa de uma cor de selo diferente.'); }},
{t:'Nenhum erro de TypeScript', check: async t => t.ok(t.erros().length === 0 && !t.temErroDeExecucao(), 'Ainda há erros na aba Problemas.')}
]},
projeto:{versao:'V2.0 · parte 1',
intro:`<p>Hora de criar a biblioteca de componentes do Portal Acadêmico e refatorar as telas da V1.0 para usá-la. A tela não deve mudar nada visualmente: refatorar é melhorar o código sem mudar o comportamento.</p>`,
passos:[
{t:'Crie as pastas', d:'<p>Dentro de <code>src/</code>, crie <code>components/ui</code> e <code>components/layout</code>.</p>', cmd:`mkdir -p src/components/ui src/components/layout`},
{t:'Botão, campo e cartão', arq:[{n:'src/components/ui/Botao.tsx', c:`const variantes: Record<string, string> = {
  primario: "bg-blue-600 text-white hover:bg-blue-700",
  secundario: "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50",
  perigo: "bg-red-600 text-white hover:bg-red-700",
};

export function Botao({ children, variante = "primario" }: { children: React.ReactNode; variante?: string }) {
  return (
    <button className={"inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 font-semibold " + variantes[variante]}>
      {children}
    </button>
  );
}
`},{n:'src/components/ui/Campo.tsx', c:`export function Campo({ id, rotulo, tipo = "text" }: { id: string; rotulo: string; tipo?: string }) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-sm font-medium">{rotulo}</label>
      <input
        id={id}
        type={tipo}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      />
    </div>
  );
}
`},{n:'src/components/ui/Card.tsx', c:`export function Card({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="text-sm text-slate-500">{titulo}</h2>
      <div className="mt-1">{children}</div>
    </section>
  );
}
`}]},
{t:'Cabeçalho do sistema', arq:[{n:'src/components/layout/Cabecalho.tsx', c:`import { GraduationCap } from "lucide-react";

export function Cabecalho({ usuario }: { usuario: string }) {
  return (
    <header className="flex items-center justify-between border-b bg-white px-6 py-3">
      <strong className="flex items-center gap-2">
        <GraduationCap className="size-5 text-blue-600" /> Portal Acadêmico
      </strong>
      <span className="rounded-full bg-slate-200 px-3 py-1 text-sm">{usuario}</span>
    </header>
  );
}
`}]},
{t:'Avatar com foto', d:'<p>Crie a pasta <code>public/fotos</code> e salve nela uma foto quadrada (por exemplo <code>public/fotos/coordenacao.jpg</code>). No código, o caminho começa em <code>/</code>: <code>"/fotos/coordenacao.jpg"</code>. Use o Avatar no cabeçalho, ao lado do nome do usuário.</p>', arq:[{n:'src/components/ui/Avatar.tsx', c:AVATAR03}]},
{t:'Refatore o painel', d:'<p>O painel fica curto e fácil de ler. Compare com a versão da aula 02.</p>', arq:[{n:'src/app/painel/page.tsx', c:`import { Cabecalho } from "@/components/layout/Cabecalho";
import { Card } from "@/components/ui/Card";

const indicadores = [
  { id: "alunos", titulo: "Alunos", valor: "342" },
  { id: "turmas", titulo: "Turmas", valor: "18" },
  { id: "risco", titulo: "Alunos em risco", valor: "12" },
  { id: "frequencia", titulo: "Frequência média", valor: "87%" },
];

export default function Painel() {
  return (
    <div className="min-h-screen bg-slate-100">
      <Cabecalho usuario="Ana" />
      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
        {indicadores.map((i) => (
          <Card key={i.id} titulo={i.titulo}>
            <p className="text-3xl font-bold">{i.valor}</p>
          </Card>
        ))}
      </main>
    </div>
  );
}
`}]},
{t:'Refatore o login', d:'<p>Troque os dois blocos de label + input por <code>&lt;Campo id="email" rotulo="E-mail" tipo="email" /&gt;</code> e <code>&lt;Campo id="senha" rotulo="Senha" tipo="password" /&gt;</code>. Confira no navegador que nada mudou.</p>'}
],
checklist:['Pastas <code>components/ui</code> e <code>components/layout</code> criadas','Avatar com <code>next/image</code> (foto em <code>public/fotos</code>) e iniciais quando não há foto','Botao com variantes primário, secundário e perigo','Campo com <code>label</code> ligado ao <code>input</code>','Card com título e children','Painel desenhando os indicadores com <code>map</code> e <code>key</code>','Login e painel visualmente iguais aos da V1.0'],
commit:`git add .
git commit -m "Aula 03: biblioteca de componentes e refatoração"
git push`}
});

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

