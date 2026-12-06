/* Oficina Next · React — profjon
   Plano das 24 aulas (6 unidades). Projeto do curso: academico-web (Portal Acadêmico).
   As aulas com conteúdo completo ficam em data/uN.js (window.MODS). */
window.UNIDADES = [
  { n: 1, t: 'Fundamentos e interfaces', s: 'Next.js, React, Tailwind e TypeScript', v: 'V1.0–V2.0' },
  { n: 2, t: 'Interatividade e navegação', s: 'App Router, hooks, formulários e Zod', v: 'V2.0–V3.0' },
  { n: 3, t: 'Comunicação e dados remotos', s: 'HTTP, Fetch, Axios e TanStack Query', v: 'V4.0' },
  { n: 4, t: 'Arquitetura Full Stack', s: 'Server Components, APIs, Actions e proxies', v: 'V5.0' },
  { n: 5, t: 'Persistência, autenticação e segurança', s: 'PostgreSQL, Supabase, Auth e RLS', v: 'V6.0–V7.0' },
  { n: 6, t: 'Recursos avançados, qualidade e produção', s: 'Storage, Realtime, testes e deploy', v: 'V8.0' },
  { n: 7, t: 'Aulas complementares', s: 'Para aprofundar depois das 24 aulas: performance, rotas avançadas, estado global e interface', v: 'extras', extra: true }
];

window.PLANO = [
  { n: 1, u: 1, t: 'Introdução ao desenvolvimento Web moderno', c: 'Node.js, NPM, VS Code, Git, create-next-app, JSX e TSX', p: 'Como construir uma aplicação?', pr: 'Primeira página do Portal Acadêmico' },
  { n: 2, u: 1, t: 'Interfaces com Tailwind CSS', c: 'Classes utilitárias, tipografia, cores, Flexbox, Grid, responsividade e Lucide', p: 'Como construir uma interface profissional?', pr: 'Login e painel do coordenador' },
  { n: 3, u: 1, t: 'Componentização com React', c: 'Componentes funcionais, props, children, importação e exportação', p: 'Como evitar repetição?', pr: 'Biblioteca de botões, campos e cards' },
  { n: 4, u: 1, t: 'TypeScript aplicado ao React', c: 'Tipos, interfaces, arrays, objetos, unions, funções tipadas e generics básicos', p: 'Como controlar os tipos?', pr: 'Tipos do domínio acadêmico e componentes tipados', av: 'AV1 · 10%' },
  { n: 5, u: 2, t: 'Navegação e layouts', c: 'App Router, Link, layouts, rotas dinâmicas e Route Groups', p: 'Como conectar páginas?', pr: 'Áreas do coordenador, do professor e do aluno; página /turmas/[id]' },
  { n: 6, u: 2, t: 'Estados e eventos', c: 'use client, useState, onClick, onChange e renderização condicional', p: 'Como tornar a aplicação interativa?', pr: 'Chamada interativa da turma' },
  { n: 7, u: 2, t: 'Manipulação e gerenciamento de dados locais', c: 'map, filter, find, reduce, useEffect, useRef, Context, Custom Hooks e LocalStorage', p: 'Como manipular e compartilhar informações?', pr: 'Busca de alunos, média da turma e preferências salvas' },
  { n: 8, u: 2, t: 'Formulários e validação', c: 'Formulários controlados, React Hook Form, Zod e mensagens de erro', p: 'Como receber e validar informações?', pr: 'Cadastro de alunos e lançamento de notas (CRUD local)', av: 'AV2 · 15%' },
  { n: 9, u: 3, t: 'Arquitetura cliente-servidor e HTTP', c: 'REST, JSON, métodos HTTP, headers, parâmetros, status codes e inspeção', p: 'Como os sistemas se comunicam?', pr: 'Explorar APIs públicas (CEP, feriados nacionais)' },
  { n: 10, u: 3, t: 'Programação assíncrona e Fetch API', c: 'Promises, async/await, try/catch, erros HTTP e AbortController', p: 'Como executar requisições assíncronas?', pr: 'Endereço do aluno pelo CEP e calendário de feriados' },
  { n: 11, u: 3, t: 'Axios e camada de serviços', c: 'Instâncias, interceptadores, timeout, configuração e comparação com Fetch', p: 'Como organizar requisições?', pr: 'Serviços reutilizáveis de alunos e turmas' },
  { n: 12, u: 3, t: 'Gerenciamento de dados remotos', c: 'TanStack Query, useQuery, useMutation, cache, invalidação e loading', p: 'Como gerenciar dados remotos?', pr: 'Catálogo de disciplinas conectado', av: 'AV3 · 15%' },
  { n: 13, u: 4, t: 'Arquitetura de renderização', c: 'Server e Client Components, SSR, SSG, streaming, cache e loading', p: 'Onde executar o código?', pr: 'Boletim do aluno renderizado no servidor' },
  { n: 14, u: 4, t: 'Desenvolvimento de APIs próprias', c: 'Route Handlers, request, response, métodos HTTP, validação e status codes', p: 'Como disponibilizar uma API?', pr: 'API REST de turmas e matrículas' },
  { n: 15, u: 4, t: 'Server Actions e operações no servidor', c: 'Server Functions, formulários, mutations, revalidação e validação no servidor', p: 'Como executar alterações no servidor?', pr: 'Lançamento de notas e frequência no servidor' },
  { n: 16, u: 4, t: 'Proxies e integração de serviços', c: 'proxy.ts, rewrites, redirects, CORS, BFF, proxy reverso e proteção de credenciais', p: 'Como intermediar requisições?', pr: 'BFF para uma API externa com chave protegida', av: 'AV4 · 15%' },
  { n: 17, u: 5, t: 'PostgreSQL e modelagem de dados', c: 'SQL, tabelas, chaves, relacionamentos, constraints, joins e migrations', p: 'Como estruturar dados relacionais?', pr: 'Modelar o banco acadêmico' },
  { n: 18, u: 5, t: 'Integração Next.js e Supabase', c: 'SDK, variáveis de ambiente, clientes browser/server, tipos gerados e RLS inicial', p: 'Como conectar a aplicação ao banco?', pr: 'Conectar o Portal ao banco' },
  { n: 19, u: 5, t: 'CRUD e persistência', c: 'Insert, select, update, delete, filtros, paginação, transações e funções SQL', p: 'Como armazenar e recuperar dados?', pr: 'Matrículas, notas e frequência reais' },
  { n: 20, u: 5, t: 'Autenticação e sessões', c: 'Supabase Auth, cadastro, login, logout, recuperação de senha, cookies, tokens e proxy', p: 'Como identificar usuários?', pr: 'Login funcional com redirecionamento por perfil' },
  { n: 21, u: 5, t: 'Autorização e segurança', c: 'RLS, políticas SQL, perfis, permissões e verificações no servidor', p: 'Como controlar o acesso?', pr: 'Perfis coordenador, professor e aluno', av: 'AV5 · 20%' },
  { n: 22, u: 6, t: 'Storage, Realtime e visualização', c: 'Upload, buckets, políticas, URLs assinadas, eventos em tempo real e Recharts', p: 'Como ampliar funcionalidades?', pr: 'Materiais de aula, avisos em tempo real e gráficos de desempenho' },
  { n: 23, u: 6, t: 'Arquitetura, refatoração e testes', c: 'Separação de responsabilidades, services, repositories, ESLint, Vitest e Playwright', p: 'Como garantir qualidade?', pr: 'Refatorar o cálculo de médias e testar' },
  { n: 24, u: 6, t: 'Deploy e publicação', c: 'GitHub, Vercel, ambientes, variáveis, logs, build, documentação e CI/CD introdutório', p: 'Como disponibilizar a aplicação?', pr: 'Publicar e apresentar o Portal Acadêmico', av: 'AV6 · 25% (projeto final)' },
  { n: 25, u: 7, t: 'Performance em React e Next', c: 'Renderização, memo, useMemo, useCallback, React Compiler, next/dynamic e Web Vitals', p: 'Por que a tela trava?', pr: 'Lista de 2.000 alunos e painel rápidos' },
  { n: 26, u: 7, t: 'Rotas avançadas', c: 'Rotas paralelas, rotas interceptadas, modais com URL, default.tsx e catch-all', p: 'Como abrir detalhes sem sair da lista?', pr: 'Ficha do aluno em modal e painel com áreas independentes' },
  { n: 27, u: 7, t: 'Estado global', c: 'Tipos de estado, Context + useReducer, Zustand, seletores e persist', p: 'Como compartilhar estado entre páginas?', pr: 'Grade de matrícula com carrinho' },
  { n: 28, u: 7, t: 'Interface: tema, acessibilidade e shadcn/ui', c: 'Modo escuro, next-themes, HTML semântico, teclado, ARIA, shadcn/ui e Radix', p: 'Como fazer uma interface para todos?', pr: 'Configurações acessíveis com modo escuro' }
];

window.VERSOES = [
  ['V1.0', '01–02', 'Interface estática: login e painel'],
  ['V2.0', '03–05', 'Componentes tipados, navegação e áreas por perfil'],
  ['V3.0', '06–08', 'Chamada, busca, formulários e CRUD local'],
  ['V4.0', '09–12', 'APIs externas e estado remoto'],
  ['V5.0', '13–16', 'API própria, boletim no servidor, Actions e proxies'],
  ['V6.0', '17–19', 'Banco acadêmico e CRUD real'],
  ['V7.0', '20–21', 'Login e permissões por perfil com RLS'],
  ['V8.0', '22–24', 'Materiais, avisos, gráficos, testes e publicação']
];

/* Recursos do Next/React que o Portal usa, e em que aula cada um entra. */
window.RECURSOS = [
  ['Páginas e layouts aninhados', 'Áreas /coordenacao, /professor e /aluno com menus próprios', 5],
  ['Rotas dinâmicas e Route Groups', '/turmas/[id], /alunos/[matricula]; (public) e (private)', 5],
  ['Estado e eventos', 'Chamada: marcar presença aluno a aluno', 6],
  ['Context e hooks próprios', 'Usuário logado, tema e filtros lembrados', 7],
  ['Formulários com Zod', 'Cadastro de aluno e lançamento de notas com validação', 8],
  ['Fetch e Axios', 'CEP do aluno e feriados do calendário', 10],
  ['TanStack Query', 'Catálogo de disciplinas com cache e atualização', 12],
  ['Server Components e streaming', 'Boletim e painel carregados no servidor, com loading.tsx', 13],
  ['Route Handlers', 'API /api/turmas e /api/matriculas', 14],
  ['Server Actions', 'Salvar notas e frequência, revalidar o boletim', 15],
  ['proxy.ts e BFF', 'Barrar rotas do professor e enviar SMS sem expor a chave da API', 16],
  ['Supabase Auth + RLS', 'Aluno vê só as próprias notas; professor só as próprias turmas', 21],
  ['Storage', 'Planos de ensino e materiais de aula em PDF', 22],
  ['Realtime', 'Mural de avisos da turma ao vivo', 22],
  ['Gráficos', 'Desempenho e frequência por turma (Recharts)', 22],
  ['Testes', 'Vitest no cálculo de médias; Playwright no fluxo de login', 23],
  ['Performance', 'Lista de 2.000 alunos com memo, useMemo, React Compiler e next/dynamic', 25],
  ['Rotas paralelas e interceptadas', 'Ficha do aluno em modal com URL própria; painel em quadros', 26],
  ['Estado global (Zustand)', 'Grade de matrícula montada no navegador e persistida', 27],
  ['Tema, acessibilidade e shadcn/ui', 'Modo escuro, navegação por teclado e diálogos acessíveis', 28]
];
