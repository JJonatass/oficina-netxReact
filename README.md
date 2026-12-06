# Oficina Next · React

Oficina profjon do curso **Desenvolvimento Full Stack com React e Next.js**: 24 aulas em 6 unidades (72 horas) e 4 aulas complementares, construídas sobre um único projeto, o **Portal Acadêmico** (coordenação, professores e alunos).

Cada aula tem **Teoria** (slides com laboratórios), **Oficina** (playground no navegador com tarefas verificadas automaticamente), **Exercícios** (quiz e exercícios de código), **Desafio** e **Projeto** (passo a passo no VS Code). O **Guia do professor** traz o roteiro de cada encontro e as aulas 04, 08, 12, 16, 21 e 24 trazem as rubricas das avaliações.

## O playground

Tudo roda no navegador, sem instalar nada:

- Next.js 16 (App Router) simulado: Server e Client Components, Server Actions, Route Handlers, `proxy.ts`, cache, streaming, rotas paralelas e interceptadas;
- TypeScript com verificação de tipos;
- PostgreSQL de verdade (PGlite) com Auth, RLS, Storage e Realtime no estilo do Supabase;
- Vitest e Playwright simplificados para os testes;
- Recharts, Zustand, shadcn/ui (Radix, cva) e next-themes carregados sob demanda.

## Rodar no computador

É um site estático. Na raiz do repositório:

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

(Abrir o `index.html` direto pelo explorador de arquivos não funciona: o playground precisa de um servidor.)

## Publicar

No Vercel: **Add New → Project**, importe este repositório, framework **Other**, sem comando de build e com a raiz do projeto como diretório de saída. A pasta `fonte/` fica fora do deploy (`.vercelignore`).

## Estrutura

```
index.html            o site (mapa, aulas, guia do professor)
data/                 conteúdo das aulas (u1.js … u7.js), plano e guia
play/                 playground: editor, preview, banco (PGlite), shims
fonte/partes/         conteúdo de cada aula, antes de juntar
fonte/scripts/        junta.sh (gera data/u*.js), mktypes.js (tipos do editor), bundles
fonte/testes/         verificação automática das oficinas e laboratórios (Playwright)
```

Para editar uma aula: altere o arquivo em `fonte/partes/`, rode `fonte/scripts/junta.sh` (ajuste os caminhos no início do script) e publique os `data/u*.js` gerados.
