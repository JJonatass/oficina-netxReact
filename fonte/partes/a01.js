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
