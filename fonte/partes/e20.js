/* Aula 20 — Autenticação e sessões */
const COLS_PERFIS = {perfis:[['id', 'string'], ['nome', 'string'], ['papel', 'string', 0, 1], ['aluno_id', 'number', 1]]};
const FKS_PERFIS = {perfis:[['aluno_id', 'alunos', true]]};
const DB20 = tiposDb({cols:COLS_PERFIS, fks:FKS_PERFIS, funcoes:{matricular:{args:[['p_aluno', 'number'], ['p_turma', 'number']], ret:'number'}}});
const MIG_PERFIS_BASE = `-- Perfis: um por usuário do Supabase Auth
create table perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null,
  papel text not null default 'aluno' check (papel in ('coordenador', 'professor', 'aluno')),
  aluno_id bigint unique references alunos (id) on delete set null
);

alter table perfis enable row level security;
create policy "cada um lê o próprio perfil" on perfis
  for select to authenticated using (id = auth.uid());
`;
const MIG_PERFIS_TRIGGER = `
-- Toda conta nova ganha um perfil. A função roda como dona da tabela (security definer),
-- porque quem está se cadastrando ainda não tem permissão para inserir em perfis.
create function public.criar_perfil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.perfis (id, nome, aluno_id)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nome', split_part(new.email, '@', 1)),
    (select a.id from public.alunos a where lower(a.email) = lower(new.email))
  );
  return new;
end;
$$;

create trigger ao_criar_usuario
  after insert on auth.users
  for each row execute function public.criar_perfil();
`;
const MIG_PERFIS = MIG_PERFIS_BASE + MIG_PERFIS_TRIGGER;
const SEED_AUTH = `
-- Usuários de teste. Senha de todos: portal123
insert into auth.users (id, email, encrypted_password, raw_user_meta_data) values
  ('c0000000-0000-4000-8000-000000000001', 'coordenacao@profjon.com.br', crypt('portal123', gen_salt('bf')), '{"nome": "Marta Coordenadora"}'),
  ('b0000000-0000-4000-8000-000000000001', 'jonas@profjon.com.br', crypt('portal123', gen_salt('bf')), '{"nome": "Prof. Jonas Lima"}'),
  ('b0000000-0000-4000-8000-000000000002', 'carla.melo@profjon.com.br', crypt('portal123', gen_salt('bf')), '{"nome": "Prof.ª Carla Melo"}'),
  ('a0000000-0000-4000-8000-000000000001', 'ana@profjon.com.br', crypt('portal123', gen_salt('bf')), '{"nome": "Ana Beatriz"}'),
  ('a0000000-0000-4000-8000-000000000003', 'carla@profjon.com.br', crypt('portal123', gen_salt('bf')), '{"nome": "Carla Dias"}');

update perfis set papel = 'coordenador' where id = 'c0000000-0000-4000-8000-000000000001';
update perfis set papel = 'professor' where id in ('b0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000002');
`;
const SUPA_PROXY = `import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";

// Lê a sessão dos cookies da requisição e, se o token for renovado, devolve os cookies novos na resposta.
export async function atualizarSessao(request: NextRequest) {
  let resposta = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (lista) => {
          lista.forEach(({ name, value }) => request.cookies.set(name, value));
          resposta = NextResponse.next({ request });
          lista.forEach(({ name, value, options }) => resposta.cookies.set(name, value, options));
        },
      },
    },
  );

  // Não coloque nada entre o createServerClient e o getClaims: é aqui que a sessão é validada e renovada.
  const { data } = await supabase.auth.getClaims();
  return { resposta, claims: data?.claims ?? null };
}
`;
const PROXY20 = `import { NextResponse, type NextRequest } from "next/server";
import { atualizarSessao } from "@/lib/supabase/proxy";

const PRIVADAS = ["/coordenacao", "/professor", "/aluno"];

export async function proxy(request: NextRequest) {
  const { resposta, claims } = await atualizarSessao(request);
  const caminho = request.nextUrl.pathname;

  if (!claims && PRIVADAS.some((p) => caminho.startsWith(p))) {
    const entrar = new URL("/entrar", request.url);
    entrar.searchParams.set("de", caminho);
    return NextResponse.redirect(entrar);
  }

  return resposta; // sempre devolva esta resposta: ela carrega os cookies da sessão
}

// Roda em tudo, menos arquivos estáticos: assim a sessão é renovada em qualquer página.
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
`;
const LIB_PERFIL = (comPapel) => `import "server-only";
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";

export type Papel = "coordenador" | "professor" | "aluno";

export const AREA: Record<Papel, string> = {
  coordenador: "/coordenacao",
  professor: "/professor",
  aluno: "/aluno",
};

// Quem está logado e qual o perfil dele. null se ninguém.
export async function obterPerfil() {
  const supabase = await criarClienteServidor();
  const { data: { user } } = await supabase.auth.getUser(); // confere o token no Supabase Auth
  if (!user) return null;
  const { data: perfil } = await supabase.from("perfis").select("id, nome, papel, aluno_id").eq("id", user.id).single();
  if (!perfil) return null;
  return { ...perfil, papel: perfil.papel as Papel, email: user.email ?? "" };
}

// Usada no topo de cada área: sem login vai para /entrar${comPapel ? '; com outro papel, para a própria área' : ''}.
export async function exigirPerfil(papel: Papel) {
  const perfil = await obterPerfil();
  if (!perfil) redirect("/entrar");
${comPapel ? '  if (perfil.papel !== papel) redirect(AREA[perfil.papel]);\n' : '  void papel; // Tarefa 6: mande cada perfil para a própria área\n'}  return perfil;
}
`;
const ACOES_AUTH_INI = `"use server";

import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AREA, type Papel } from "@/lib/perfil";

export interface EstadoAuth {
  mensagem?: string;
}

// Tarefa 2
export async function cadastrar(_anterior: EstadoAuth, formData: FormData): Promise<EstadoAuth> {
  void formData;
  return { mensagem: "Cadastro ainda não implementado." };
}

// Tarefa 3
export async function entrar(_anterior: EstadoAuth, formData: FormData): Promise<EstadoAuth> {
  void formData;
  return { mensagem: "Login ainda não implementado." };
}

// Tarefa 4
export async function sair(): Promise<void> {}

// Tarefa 7
export async function pedirNovaSenha(_anterior: EstadoAuth, formData: FormData): Promise<EstadoAuth> {
  void formData;
  return { mensagem: "Ainda não implementado." };
}

// Tarefa 7
export async function redefinirSenha(_anterior: EstadoAuth, formData: FormData): Promise<EstadoAuth> {
  void formData;
  return { mensagem: "Ainda não implementado." };
}

void redirect;
void criarClienteServidor;
void AREA;
export type { Papel };
`;
const ACOES_AUTH = `"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AREA, type Papel } from "@/lib/perfil";

export interface EstadoAuth {
  mensagem?: string;
}

const cadastroSchema = z.object({
  nome: z.string().trim().min(3, "Digite o nome completo."),
  email: z.email("E-mail inválido."),
  senha: z.string().min(6, "A senha precisa de pelo menos 6 caracteres."),
});

export async function cadastrar(_anterior: EstadoAuth, formData: FormData): Promise<EstadoAuth> {
  const r = cadastroSchema.safeParse(Object.fromEntries(formData));
  if (!r.success) return { mensagem: r.error.issues[0].message };

  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.signUp({
    email: r.data.email,
    password: r.data.senha,
    options: { data: { nome: r.data.nome } }, // vai para raw_user_meta_data: o trigger usa no perfil
  });
  if (error) {
    if (error.code === "user_already_exists") return { mensagem: "E-mail já cadastrado." };
    if (error.code === "weak_password") return { mensagem: "A senha precisa de pelo menos 6 caracteres." };
    return { mensagem: "Não foi possível criar a conta." };
  }
  redirect("/aluno"); // contas novas são de aluno; a coordenação promove professores
}

async function areaDoUsuario(): Promise<string> {
  const supabase = await criarClienteServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return "/entrar";
  const { data: perfil } = await supabase.from("perfis").select("papel").eq("id", user.id).single();
  return AREA[(perfil?.papel ?? "aluno") as Papel];
}

export async function entrar(_anterior: EstadoAuth, formData: FormData): Promise<EstadoAuth> {
  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("senha") ?? ""),
  });
  // Mensagem genérica de propósito: não diga se foi o e-mail ou a senha que errou.
  if (error) return { mensagem: "E-mail ou senha incorretos." };

  const de = String(formData.get("de") ?? "");
  redirect(de.startsWith("/") && !de.startsWith("//") ? de : await areaDoUsuario());
}

export async function sair(): Promise<void> {
  const supabase = await criarClienteServidor();
  await supabase.auth.signOut();
  redirect("/entrar");
}

export async function pedirNovaSenha(_anterior: EstadoAuth, formData: FormData): Promise<EstadoAuth> {
  const supabase = await criarClienteServidor();
  await supabase.auth.resetPasswordForEmail(String(formData.get("email") ?? ""), {
    redirectTo: \`\${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/redefinir-senha\`,
  });
  // A mesma resposta exista ou não a conta: ninguém descobre quais e-mails estão cadastrados.
  return { mensagem: "Se o e-mail estiver cadastrado, enviamos um link para redefinir a senha." };
}

export async function redefinirSenha(_anterior: EstadoAuth, formData: FormData): Promise<EstadoAuth> {
  const senha = String(formData.get("senha") ?? "");
  if (senha.length < 6) return { mensagem: "A senha precisa de pelo menos 6 caracteres." };

  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.updateUser({ password: senha });
  if (error) return { mensagem: "O link expirou. Peça outro." };
  redirect(await areaDoUsuario());
}
`;
const FORM_AUTH = `"use client";

import { useActionState } from "react";
import type { EstadoAuth } from "@/app/actions/auth";

interface Campo { nome: string; rotulo: string; tipo?: string }

// Um formulário genérico para entrar, cadastrar, pedir e redefinir senha.
export function FormAuth({ acao, campos, botao, extras }: {
  acao: (anterior: EstadoAuth, formData: FormData) => Promise<EstadoAuth>;
  campos: Campo[];
  botao: string;
  extras?: Record<string, string>;
}) {
  const [estado, enviar, pendente] = useActionState(acao, {});
  return (
    <form action={enviar} className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
      {Object.entries(extras ?? {}).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {campos.map((c) => (
        <label key={c.nome} className="block text-sm">
          {c.rotulo}
          <input id={c.nome} name={c.nome} type={c.tipo ?? "text"} className="mt-1 w-full rounded-lg border px-3 py-2" />
        </label>
      ))}
      <button disabled={pendente} className="w-full rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50">
        {pendente ? "Aguarde…" : botao}
      </button>
      {estado.mensagem && <p id="mensagem" role="status" className="text-sm">{estado.mensagem}</p>}
    </form>
  );
}
`;
const PAG_ENTRAR = `import Link from "next/link";
import { FormAuth } from "@/components/FormAuth";
import { entrar } from "@/app/actions/auth";

export default async function Entrar({ searchParams }: PageProps<"/entrar">) {
  const { de } = await searchParams;
  return (
    <main className="mx-auto max-w-sm space-y-4 p-8">
      <h1 className="text-2xl font-bold">Entrar no Portal</h1>
      <FormAuth acao={entrar} botao="Entrar" extras={typeof de === "string" ? { de } : {}}
        campos={[{ nome: "email", rotulo: "E-mail", tipo: "email" }, { nome: "senha", rotulo: "Senha", tipo: "password" }]} />
      <p className="text-sm"><Link href="/cadastro" className="text-blue-700">Criar conta</Link> · <Link href="/esqueci" className="text-blue-700">Esqueci a senha</Link></p>
    </main>
  );
}
`;
const PAG_CADASTRO = `import { FormAuth } from "@/components/FormAuth";
import { cadastrar } from "@/app/actions/auth";

export default function Cadastro() {
  return (
    <main className="mx-auto max-w-sm space-y-4 p-8">
      <h1 className="text-2xl font-bold">Criar conta</h1>
      <FormAuth acao={cadastrar} botao="Criar conta"
        campos={[{ nome: "nome", rotulo: "Nome" }, { nome: "email", rotulo: "E-mail", tipo: "email" }, { nome: "senha", rotulo: "Senha", tipo: "password" }]} />
    </main>
  );
}
`;
const PAG_ESQUECI = `import { FormAuth } from "@/components/FormAuth";
import { pedirNovaSenha } from "@/app/actions/auth";

export default function Esqueci() {
  return (
    <main className="mx-auto max-w-sm space-y-4 p-8">
      <h1 className="text-2xl font-bold">Esqueci a senha</h1>
      <FormAuth acao={pedirNovaSenha} botao="Enviar link" campos={[{ nome: "email", rotulo: "E-mail", tipo: "email" }]} />
    </main>
  );
}
`;
const PAG_REDEFINIR = `import { FormAuth } from "@/components/FormAuth";
import { redefinirSenha } from "@/app/actions/auth";

export default function RedefinirSenha() {
  return (
    <main className="mx-auto max-w-sm space-y-4 p-8">
      <h1 className="text-2xl font-bold">Nova senha</h1>
      <FormAuth acao={redefinirSenha} botao="Salvar senha" campos={[{ nome: "senha", rotulo: "Nova senha", tipo: "password" }]} />
    </main>
  );
}
`;
const ROTA_CONFIRM = `import type { NextRequest } from "next/server";
import { redirect } from "next/navigation";
import type { EmailOtpType } from "@supabase/supabase-js";
import { criarClienteServidor } from "@/lib/supabase/server";

// O link do e-mail traz um token. Trocamos por uma sessão (cookie) e seguimos para "next".
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const token_hash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;
  const next = params.get("next") ?? "/";

  if (token_hash && type) {
    const supabase = await criarClienteServidor();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash });
    if (!error) redirect(next);
  }
  redirect("/entrar?erro=link-invalido");
}
`;
const AREA_PAGE = (papel, titulo) => `import { exigirPerfil } from "@/lib/perfil";
import { sair } from "@/app/actions/auth";

export default async function Area() {
  const perfil = await exigirPerfil("${papel}");
  return (
    <main className="mx-auto max-w-2xl space-y-3 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Olá, {perfil.nome}</h1>
        <form action={sair}><button className="rounded border px-3 py-1 text-sm">Sair</button></form>
      </header>
      <p id="area" className="text-slate-600">${titulo}</p>
    </main>
  );
}
`;
const INICIO20 = `import Link from "next/link";

export default function Inicio() {
  return (
    <main className="mx-auto max-w-md space-y-3 p-8">
      <h1 className="text-2xl font-bold">Portal Acadêmico</h1>
      <nav className="flex flex-col gap-1 text-blue-700">
        <Link href="/entrar">Entrar</Link>
        <Link href="/cadastro">Criar conta</Link>
        <Link href="/coordenacao">Coordenação</Link>
        <Link href="/professor">Professor</Link>
        <Link href="/aluno">Aluno</Link>
      </nav>
      <p className="text-sm text-slate-500">Usuários de teste (senha portal123): coordenacao@, jonas@ e ana@profjon.com.br</p>
    </main>
  );
}
`;
const OF20_BASE = {'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, '.env.local':ENV_SUPA, 'supabase/migrations/0001_academico.sql':MIG_ACADEMICO, 'supabase/migrations/0003_rls.sql':MIG18_RLS, 'supabase/seed.sql':SEED + SEED_AUTH, 'types/database.ts':DB20, 'lib/supabase/server.ts':SUPA_SERVER, 'lib/supabase/proxy.ts':SUPA_PROXY, 'components/FormAuth.tsx':FORM_AUTH, 'app/page.tsx':INICIO20, 'app/entrar/page.tsx':PAG_ENTRAR, 'app/cadastro/page.tsx':PAG_CADASTRO, 'app/esqueci/page.tsx':PAG_ESQUECI, 'app/redefinir-senha/page.tsx':PAG_REDEFINIR, 'app/auth/confirm/route.ts':ROTA_CONFIRM, 'app/(private)/coordenacao/page.tsx':AREA_PAGE('coordenador', 'Área da coordenação'), 'app/(private)/professor/page.tsx':AREA_PAGE('professor', 'Área do professor'), 'app/(private)/aluno/page.tsx':AREA_PAGE('aluno', 'Área do aluno')};

/* desafio: meu perfil */
const MIG_PERFIL_UPDATE = `-- Cada usuário pode alterar o próprio perfil (mas não o papel: ver o trigger abaixo)
create policy "cada um altera o próprio perfil" on perfis
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Ninguém se promove sozinho: só quem ignora o RLS (a coordenação, pelo servidor) muda o papel.
create function public.impedir_troca_de_papel() returns trigger language plpgsql as $$
begin
  if new.papel <> old.papel and current_user = 'authenticated' then
    raise exception 'Você não pode alterar o próprio papel';
  end if;
  return new;
end;
$$;
create trigger proteger_papel before update on perfis
  for each row execute function public.impedir_troca_de_papel();
`;
const ACOES_PERFIL = `"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";

export interface EstadoPerfil {
  ok: boolean;
  mensagem?: string;
}

export async function alterarNome(_anterior: EstadoPerfil, formData: FormData): Promise<EstadoPerfil> {
  const r = z.string().trim().min(3).safeParse(formData.get("nome"));
  if (!r.success) return { ok: false, mensagem: "Digite o nome completo." };

  const supabase = await criarClienteServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, mensagem: "Entre de novo." };

  const { error } = await supabase.from("perfis").update({ nome: r.data }).eq("id", user.id);
  if (error) return { ok: false, mensagem: "Não foi possível salvar." };
  revalidatePath("/", "layout");
  return { ok: true, mensagem: "Nome atualizado." };
}

export async function trocarSenha(_anterior: EstadoPerfil, formData: FormData): Promise<EstadoPerfil> {
  const atual = String(formData.get("atual") ?? "");
  const nova = String(formData.get("nova") ?? "");
  if (nova.length < 6) return { ok: false, mensagem: "A nova senha precisa de pelo menos 6 caracteres." };

  const supabase = await criarClienteServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) return { ok: false, mensagem: "Entre de novo." };

  // Confirma a senha atual antes de trocar: protege quem deixou o computador aberto.
  const { error: erroAtual } = await supabase.auth.signInWithPassword({ email: user.email, password: atual });
  if (erroAtual) return { ok: false, mensagem: "Senha atual incorreta." };

  const { error } = await supabase.auth.updateUser({ password: nova });
  if (error) return { ok: false, mensagem: "Não foi possível trocar a senha." };
  return { ok: true, mensagem: "Senha alterada." };
}
`;
const FORM_PERFIL = `"use client";

import { useActionState } from "react";
import { alterarNome, trocarSenha, type EstadoPerfil } from "@/app/actions/perfil";

export function FormsPerfil({ nome }: { nome: string }) {
  const [eNome, acaoNome] = useActionState(alterarNome, { ok: false } as EstadoPerfil);
  const [eSenha, acaoSenha] = useActionState(trocarSenha, { ok: false } as EstadoPerfil);
  return (
    <div className="space-y-4">
      <form action={acaoNome} className="space-y-2 rounded-xl bg-white p-4 shadow-sm">
        <input id="nome" name="nome" defaultValue={nome} className="w-full rounded-lg border px-3 py-2" />
        <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Salvar nome</button>
        {eNome.mensagem && <p id="msg-nome" className="text-sm">{eNome.mensagem}</p>}
      </form>
      <form action={acaoSenha} className="space-y-2 rounded-xl bg-white p-4 shadow-sm">
        <input id="atual" name="atual" type="password" placeholder="Senha atual" className="w-full rounded-lg border px-3 py-2" />
        <input id="nova" name="nova" type="password" placeholder="Nova senha" className="w-full rounded-lg border px-3 py-2" />
        <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Trocar senha</button>
        {eSenha.mensagem && <p id="msg-senha" className="text-sm">{eSenha.mensagem}</p>}
      </form>
    </div>
  );
}
`;
const PAG_PERFIL_INI = `// Desafio: mostre o e-mail e o nome de quem está logado e os formulários de FormsPerfil.
export default async function MeuPerfil() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <h1 className="text-2xl font-bold">Meu perfil</h1>
    </main>
  );
}
`;
const PAG_PERFIL = `import { redirect } from "next/navigation";
import { obterPerfil } from "@/lib/perfil";
import { FormsPerfil } from "@/components/FormsPerfil";

export default async function MeuPerfil() {
  const perfil = await obterPerfil();
  if (!perfil) redirect("/entrar");
  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <h1 className="text-2xl font-bold">Meu perfil</h1>
      <p id="email" className="text-slate-600">{perfil.email} · {perfil.papel}</p>
      <FormsPerfil nome={perfil.nome} />
    </main>
  );
}
`;
const CABECALHO = `import Link from "next/link";
import { obterPerfil } from "@/lib/perfil";
import { sair } from "@/app/actions/auth";

export async function Cabecalho() {
  const perfil = await obterPerfil();
  return (
    <header className="flex items-center justify-between border-b bg-white px-6 py-3">
      <Link href="/" className="font-bold">Portal Acadêmico</Link>
      {perfil ? (
        <div className="flex items-center gap-3 text-sm">
          <Link href="/perfil" id="usuario">{perfil.nome}</Link>
          <form action={sair}><button className="rounded border px-2 py-1">Sair</button></form>
        </div>
      ) : (
        <Link href="/entrar" className="text-sm text-blue-700">Entrar</Link>
      )}
    </header>
  );
}
`;
const LAYOUT_CABECALHO = `import type { Metadata } from "next";
import "./globals.css";
import { Cabecalho } from "@/components/Cabecalho";

export const metadata: Metadata = { title: "Portal Acadêmico" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-100 text-slate-900">
        <Cabecalho />
        {children}
      </body>
    </html>
  );
}
`;
const PROXY_D20 = PROXY20.replace('const PRIVADAS = ["/coordenacao", "/professor", "/aluno"];', 'const PRIVADAS = ["/coordenacao", "/professor", "/aluno", "/perfil"];');
const D20_BASE = Object.assign({}, OF20_BASE, {'supabase/migrations/0005_perfis.sql':MIG_PERFIS, 'lib/perfil.ts':LIB_PERFIL(true), 'app/actions/auth.ts':ACOES_AUTH, 'components/FormsPerfil.tsx':FORM_PERFIL});

MODS.push({
id:'auth', n:20, u:5, curto:'Autenticação',
titulo:'Autenticação e sessões',
sub:'Supabase Auth, cadastro, login, logout, recuperação de senha, cookies, tokens e proxy',
slides:[
{t:'Como identificar usuários?', h:`
<div class="problema"><b>O problema</b>Até aqui o "login" era um cookie <code>perfil=professor</code> que qualquer um escreve no DevTools, e a coordenação usa a chave secreta para tudo. O Portal precisa saber, com segurança, <b>quem</b> está do outro lado: para mostrar o boletim certo e para o banco aplicar as regras de cada um.</div>
<p class="lead">O <b>Supabase Auth</b> guarda os usuários (<code>auth.users</code>), confere senhas e emite um <b>token assinado</b> (JWT). O <code>@supabase/ssr</code> guarda esse token num cookie, e cada requisição ao banco vai com ele: <code>auth.uid()</code> passa a dizer quem é.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>cadastrar, autenticar e encerrar sessões com Server Actions;</li>
<li>criar o perfil de cada conta com um trigger no banco;</li>
<li>proteger rotas e renovar a sessão no <code>proxy.ts</code>;</li>
<li>levar cada perfil para a sua área e recuperar a senha por e-mail.</li></ul></div>`},
{t:'Como a sessão funciona', h:`
<div class="fluxo"><div><b>1. Login</b><code>signInWithPassword</code> numa Server Action</div><span>→</span><div><b>2. Token</b>O Auth devolve um JWT (vale 1 h) + refresh token</div><span>→</span><div><b>3. Cookie</b><code>sb-…-auth-token</code>, gravado pelo <code>setAll</code></div><span>→</span><div><b>4. Cada requisição</b>O cliente do servidor lê o cookie e manda o token ao banco: papel <code>authenticated</code>, <code>auth.uid()</code> = id do usuário</div></div>
<table class="cmp"><tr><th>Método</th><th>Para quê</th></tr>
<tr><td><code>auth.getUser()</code></td><td>Pergunta ao Auth se o token vale. Use para decidir acesso</td></tr>
<tr><td><code>auth.getClaims()</code></td><td>Lê e valida o JWT; usado no <code>proxy.ts</code></td></tr>
<tr><td><code>auth.getSession()</code></td><td>Lê o cookie sem conferir. No servidor, não confie nele para segurança</td></tr></table>
<div class="free">No playground, a aba Rede mostra o cookie da sessão; o token é simulado, mas o caminho é o mesmo do Supabase.</div>`},
{t:'Perfis: auth.users + public.perfis', h:`
<p class="lead"><code>auth.users</code> é do Supabase: e-mail, senha, metadados. O que é do Portal (nome, papel, ligação com <code>alunos</code>) fica em <code>public.perfis</code>, com a mesma chave.</p>
<pre class="t">create table perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null,
  papel text not null default 'aluno' check (papel in ('coordenador', 'professor', 'aluno')),
  aluno_id bigint unique references alunos (id)
);

create function public.criar_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (id, nome) values (new.id, new.raw_user_meta_data -&gt;&gt; 'nome');
  return new;
end $$;

create trigger ao_criar_usuario after insert on auth.users
  for each row execute function public.criar_perfil();</pre>
<div class="free"><code>security definer</code>: a função roda com as permissões de quem a criou. <code>set search_path = ''</code> obriga a escrever <code>public.</code> em tudo, para ninguém enganar a função com uma tabela de mesmo nome.</div>`},
{t:'Cadastro, login e logout', h:`
<pre class="t">"use server";
const supabase = await criarClienteServidor();

await supabase.auth.signUp({ email, password, options: { data: { nome } } });
await supabase.auth.signInWithPassword({ email, password });
await supabase.auth.signOut();</pre>
<table class="cmp"><tr><th><code>error.code</code></th><th>Mensagem</th></tr>
<tr><td><code>invalid_credentials</code></td><td>"E-mail ou senha incorretos." (nunca diga qual dos dois)</td></tr>
<tr><td><code>user_already_exists</code></td><td>"E-mail já cadastrado."</td></tr>
<tr><td><code>weak_password</code></td><td>"A senha precisa de pelo menos 6 caracteres."</td></tr></table>
<div class="free">No Supabase local a confirmação de e-mail vem desligada (<code>supabase/config.toml</code>): o <code>signUp</code> já devolve a sessão. Em produção, ligue e use o link de confirmação.</div>`},
{t:'proxy.ts com o Supabase', h:`
<pre class="t">export async function proxy(request: NextRequest) {
  const { resposta, claims } = await atualizarSessao(request);   // lê e renova o cookie
  if (!claims &amp;&amp; request.nextUrl.pathname.startsWith("/professor")) {
    return NextResponse.redirect(new URL("/entrar", request.url));
  }
  return resposta;   // devolva sempre esta: ela carrega o cookie renovado
}</pre>
<div class="cards">
<div class="card"><b>Renova a sessão</b>Server Components não gravam cookies; o proxy roda antes deles e atualiza o token que está para expirar.</div>
<div class="card"><b>Primeira barreira</b>Redireciona quem não tem sessão. A conferência de papel e o RLS vêm depois (aula 16: defesa em profundidade).</div>
<div class="card"><b>Matcher amplo</b>Roda em tudo, menos arquivos estáticos, para a sessão nunca expirar no meio da navegação.</div>
</div>`},
{t:'Cada perfil na sua área', h:`
<pre class="t">// lib/perfil.ts
export async function exigirPerfil(papel: Papel) {
  const perfil = await obterPerfil();          // getUser + select em perfis
  if (!perfil) redirect("/entrar");
  if (perfil.papel !== papel) redirect(AREA[perfil.papel]);
  return perfil;
}

// app/(private)/professor/page.tsx
const perfil = await exigirPerfil("professor");</pre>
<div class="free">O papel vem do banco, pela política "cada um lê o próprio perfil". Nada de cookie <code>perfil=professor</code>: o usuário não consegue escolher o próprio papel.</div>`},
{t:'Recuperação de senha', h:`
<div class="fluxo"><div><b>/esqueci</b><code>resetPasswordForEmail(email, { redirectTo })</code></div><span>→</span><div><b>E-mail</b>Link para <code>/auth/confirm?token_hash=…&amp;type=recovery</code></div><span>→</span><div><b>Route Handler</b><code>verifyOtp</code> troca o token por uma sessão</div><span>→</span><div><b>/redefinir-senha</b><code>updateUser({ password })</code></div></div>
<div class="cards">
<div class="card"><b>Resposta igual sempre</b>"Se o e-mail estiver cadastrado, enviamos um link": ninguém descobre quais contas existem.</div>
<div class="card"><b>E-mails no local</b>O Supabase local entrega os e-mails no Inbucket/Mailpit (<code>http://127.0.0.1:54324</code>). No playground, o link aparece no Console.</div>
<div class="card"><b>Templates</b>Em <code>supabase/config.toml</code> o template de recuperação usa <code>{{ .TokenHash }}</code> no link para <code>/auth/confirm</code>.</div>
</div>`}
],
resumo:['O Supabase Auth guarda usuários em <code>auth.users</code> e emite um JWT; o <code>@supabase/ssr</code> guarda o token em cookie.','<code>signUp</code>, <code>signInWithPassword</code> e <code>signOut</code> em Server Actions; mensagens de erro genéricas.','Um trigger <code>security definer</code> cria o perfil em <code>public.perfis</code> a cada conta nova.','<code>proxy.ts</code> renova a sessão e barra quem não está logado; <code>getUser</code> confere o token no servidor.','<code>exigirPerfil</code> manda cada papel para a sua área; o papel vem do banco.','Recuperação: e-mail com token → <code>verifyOtp</code> no Route Handler → <code>updateUser</code>.'],
oficinaIntro:`<p>As telas de entrar, cadastrar e recuperar senha, as áreas de cada perfil, o <code>lib/supabase/proxy.ts</code> e o Route Handler <code>/auth/confirm</code> já estão prontos. Falta o que faz tudo funcionar: o trigger dos perfis, as Server Actions de autenticação e o <code>proxy.ts</code>.</p><p>Usuários de teste (senha <code>portal123</code>): <code>coordenacao@profjon.com.br</code>, <code>jonas@profjon.com.br</code> e <code>ana@profjon.com.br</code>.</p>`,
oficina:{rota:'/', abrir:'supabase/migrations/0005_perfis.sql', arquivos:Object.assign({}, OF20_BASE, {'supabase/migrations/0005_perfis.sql':MIG_PERFIS_BASE + '\n-- Tarefa 1: a função criar_perfil e o trigger em auth.users\n', 'lib/perfil.ts':LIB_PERFIL(false), 'app/actions/auth.ts':ACOES_AUTH_INI}),
sol:Object.assign({}, OF20_BASE, {'supabase/migrations/0005_perfis.sql':MIG_PERFIS, 'lib/perfil.ts':LIB_PERFIL(true), 'app/actions/auth.ts':ACOES_AUTH, 'proxy.ts':PROXY20})},
pratica:[
{t:'Crie o perfil com um trigger', d:'Em <code>0005_perfis.sql</code>, crie <code>public.criar_perfil()</code> (<code>returns trigger</code>, <code>security definer</code>, <code>set search_path = \'\'</code>) que insere em <code>public.perfis</code> o <code>id</code>, o nome de <code>raw_user_meta_data -&gt;&gt; \'nome\'</code> e o <code>aluno_id</code> do aluno com o mesmo e-mail. Ligue com <code>create trigger ... after insert on auth.users for each row</code>.', obs:'Os usuários do seed passam a ganhar perfil: confira <code>select * from perfis;</code> na aba Banco.',
check: async t => { const r = await t.sql("select nome, papel, aluno_id from perfis order by nome"); const ana = r.find(x => x.nome === 'Ana Beatriz'); const marta = r.find(x => x.nome === 'Marta Coordenadora'); if (r.length !== 5) return t.ok(false, 'Os 5 usuários do seed devem ganhar perfil (há ' + r.length + ').'); await t.sql("insert into auth.users (email, encrypted_password, raw_user_meta_data) values ('teste.trigger@profjon.com.br', 'x', '{\"nome\": \"Teste Trigger\"}')"); const n = await t.sql("select nome, papel from perfis where nome = 'Teste Trigger'"); return t.ok(ana && Number(ana.aluno_id) === 1 && marta && marta.papel === 'coordenador' && n.length === 1 && n[0].papel === 'aluno', 'Cada conta nova ganha perfil (papel aluno); a Ana fica ligada ao aluno 1 e a Marta é coordenadora.'); }},
{t:'Cadastro com signUp', d:'Em <code>cadastrar</code>, valide nome (3+), e-mail e senha (6+) com Zod e chame <code>supabase.auth.signUp({ email, password: senha, options: { data: { nome } } })</code>. Erros: <code>user_already_exists</code> → <b>E-mail já cadastrado.</b>; <code>weak_password</code> → <b>A senha precisa de pelo menos 6 caracteres.</b> Deu certo: <code>redirect("/aluno")</code>.', obs:'O <code>data.nome</code> vai para <code>raw_user_meta_data</code>, que o trigger usa.',
check: async t => { const cad = async (nome, email, senha) => { await t.ir('/cadastro'); await t.esperar(() => t.$('#nome'), 4000); await t.digitar('#nome', nome); await t.digitar('#email', email); await t.digitar('#senha', senha); await t.enviar(t.$('#nome').closest('form')); await t.esperar(() => t.rota() !== '/cadastro' || (t.$('#mensagem') || {}).textContent, 4000); }; await cad('Ana Beatriz', 'ana@profjon.com.br', 'qualquer1'); const rep = /já cadastrado/i.test((t.$('#mensagem') || {}).textContent || ''); t.limparCookies(); await cad('Iara Melo', 'iara@profjon.com.br', 'senha123'); const foi = await t.esperar(() => t.rota() === '/aluno' && /Olá, Iara Melo/.test(t.texto()), 5000); const p = await t.sql("select p.papel from perfis p join auth.users u on u.id = p.id where u.email = 'iara@profjon.com.br'"); return t.ok(rep && foi && p[0] && p[0].papel === 'aluno', 'E-mail repetido mostra "E-mail já cadastrado."; Iara Melo se cadastra, ganha perfil de aluno e cai em /aluno ("Olá, Iara Melo").'); }},
{t:'Login com redirecionamento por perfil', d:'Em <code>entrar</code>, chame <code>signInWithPassword</code>. Com erro: <b>E-mail ou senha incorretos.</b> Deu certo: se veio um <code>de</code> (caminho interno), vá para ele; senão, leia o <code>papel</code> em <code>perfis</code> e vá para <code>AREA[papel]</code>.', obs:'A sessão nova já vale na mesma action: o select em <code>perfis</code> roda como o usuário recém-logado.',
check: async t => { const login = async (email, senha) => { t.limparCookies(); await t.ir('/'); await t.ir('/entrar'); await t.esperar(() => t.$('#email'), 6000); await t.digitar('#email', email); await t.digitar('#senha', senha); await t.enviar(t.$('#email').closest('form')); await t.esperar(() => (t.rota() !== '/entrar' && /Olá,/.test(t.texto())) || /incorretos/.test(t.texto()), 6000); }; await login('jonas@profjon.com.br', 'errada'); const erro = /E-mail ou senha incorretos/.test(t.texto()); await login('jonas@profjon.com.br', 'portal123'); const prof = t.rota() === '/professor' && /Olá, Prof. Jonas Lima/.test(t.texto()); await login('coordenacao@profjon.com.br', 'portal123'); const coord = t.rota() === '/coordenacao'; await login('ana@profjon.com.br', 'portal123'); const ana = t.rota() === '/aluno' && /Olá, Ana Beatriz/.test(t.texto()); return t.ok(erro && prof && coord && ana && !!t.sessao(), 'Senha errada mostra a mensagem genérica; Jonas cai em /professor, Marta em /coordenacao e Ana em /aluno.'); }},
{t:'Saia da conta', d:'Em <code>sair</code>, chame <code>supabase.auth.signOut()</code> e <code>redirect("/entrar")</code>.', obs:'O cookie da sessão some da aba Rede.',
check: async t => { t.limparCookies(); await t.ir('/'); await t.ir('/entrar'); await t.esperar(() => t.$('#email'), 6000); await t.digitar('#email', 'ana@profjon.com.br'); await t.digitar('#senha', 'portal123'); await t.enviar(t.$('#email').closest('form')); await t.esperar(() => t.rota() === '/aluno' && t.$$('button').some(x => /Sair/.test(x.textContent)), 6000); const b = t.$$('button').find(x => /Sair/.test(x.textContent)); if (!b) return t.ok(false, 'Entre como Ana primeiro (tarefa 3).'); await t.clicar(b); const ok = await t.esperar(() => t.rota() === '/entrar', 4000); return t.ok(ok && !t.sessao(), 'Sair encerra a sessão (cookie removido) e leva para /entrar.'); }},
{t:'Proteja as áreas no proxy.ts', d:'Crie <code>proxy.ts</code>: chame <code>atualizarSessao(request)</code> (pronto em <code>lib/supabase/proxy.ts</code>). Se não houver <code>claims</code> e o caminho começar com <code>/coordenacao</code>, <code>/professor</code> ou <code>/aluno</code>, redirecione para <code>/entrar?de={caminho}</code>. Senão, devolva a <code>resposta</code>. Use o matcher amplo (tudo menos estáticos).', obs:'Entrando depois, o <code>de</code> leva de volta para onde a pessoa queria ir.',
check: async t => { const f = t.fonte('proxy.ts'); if (!f) return t.ok(false, 'Crie proxy.ts na raiz.'); if (!/atualizarSessao/.test(f)) return t.ok(false, 'Use atualizarSessao(request) no proxy.'); t.limparCookies(); await t.ir('/professor'); const barrou = t.rota() === '/entrar'; await t.esperar(() => t.$('#email'), 4000); await t.digitar('#email', 'jonas@profjon.com.br'); await t.digitar('#senha', 'portal123'); await t.enviar(t.$('#email').closest('form')); const voltou = await t.esperar(() => t.rota() === '/professor', 5000); return t.ok(barrou && voltou, 'Sem sessão, /professor vai para /entrar; depois do login, o "de" traz de volta para /professor.'); }},
{t:'Cada perfil na sua área', d:'Em <code>lib/perfil.ts</code>, complete <code>exigirPerfil</code>: se o papel do usuário não for o pedido, <code>redirect(AREA[perfil.papel])</code>.', obs:'Sem isso, a Ana logada abre a área da coordenação, só porque está logada.',
check: async t => { t.limparCookies(); await t.ir('/'); await t.ir('/entrar'); await t.esperar(() => t.$('#email'), 6000); await t.digitar('#email', 'ana@profjon.com.br'); await t.digitar('#senha', 'portal123'); await t.enviar(t.$('#email').closest('form')); await t.esperar(() => t.rota() === '/aluno', 5000); await t.ir('/coordenacao'); await t.espera(400); const a = t.rota() === '/aluno'; await t.ir('/professor'); await t.espera(400); const b = t.rota() === '/aluno'; return t.ok(a && b, 'Logada como Ana, /coordenacao e /professor devolvem para /aluno.'); }},
{t:'Recupere a senha por e-mail', d:'Em <code>pedirNovaSenha</code>: <code>resetPasswordForEmail(email, { redirectTo: "http://localhost:3000/redefinir-senha" })</code> e sempre a mesma mensagem: <b>Se o e-mail estiver cadastrado, enviamos um link para redefinir a senha.</b> Em <code>redefinirSenha</code>: <code>updateUser({ password: senha })</code> e redirecione para a área do usuário.', obs:'O link do e-mail aparece no Console (botão "Abrir o link"): ele passa por <code>/auth/confirm</code>, que cria a sessão.',
check: async t => { t.limparCookies(); await t.ir('/esqueci'); await t.esperar(() => t.$('#email'), 4000); await t.digitar('#email', 'ana@profjon.com.br'); await t.enviar(t.$('#email').closest('form')); const msg = await t.esperar(() => /Se o e-mail estiver cadastrado/.test(t.texto()), 4000); const em = t.emails().pop(); if (!em) return t.ok(false, 'Nenhum e-mail foi enviado: use resetPasswordForEmail.'); await t.ir(em.link); await t.esperar(() => t.rota() === '/redefinir-senha', 4000); if (t.rota() !== '/redefinir-senha') return t.ok(false, 'O link deveria levar a /redefinir-senha (está em ' + t.rota() + ').'); await t.esperar(() => t.$('#senha'), 3000); await t.digitar('#senha', 'nova12345'); await t.enviar(t.$('#senha').closest('form')); const foi = await t.esperar(() => t.rota() === '/aluno', 5000); const r = await t.sql("select encrypted_password = extensions.crypt('nova12345', encrypted_password) as ok from auth.users where email = 'ana@profjon.com.br'"); return t.ok(msg && foi && r[0].ok, 'Pedir o link mostra a mensagem neutra; o link leva a /redefinir-senha; a nova senha é gravada e a Ana cai em /aluno.'); }}
],
quiz:[
{q:'Onde o Supabase guarda e-mail e senha dos usuários?', ops:['public.perfis','auth.users','No cookie','No localStorage'], ok:1, exp:'auth.users é gerenciada pelo Supabase Auth; o Portal guarda o resto em public.perfis.'},
{q:'Como o servidor sabe quem está logado?', ops:['Pelo IP','Pelo cookie da sessão, com o token que o @supabase/ssr grava','Por uma variável global','Pelo campo hidden do formulário'], ok:1, exp:'createServerClient lê o cookie com getAll e manda o token ao banco.'},
{q:'Por que a função do trigger é <code>security definer</code>?', ops:['Para ficar mais rápida','Para inserir em perfis com as permissões do dono, já que quem se cadastra ainda não pode','Para criptografar a senha','É obrigatório em todo trigger'], ok:1, exp:'Com RLS, o novo usuário não teria permissão de inserir; a função roda como quem a criou.'},
{q:'Qual a mensagem certa para login com senha errada?', ops:['"Senha incorreta."','"E-mail não cadastrado."','"E-mail ou senha incorretos."','O erro técnico do Supabase'], ok:2, exp:'Dizer qual dos dois errou ajuda quem tenta descobrir contas existentes.'},
{q:'No servidor, para decidir se alguém pode ver uma página, use:', ops:['auth.getSession()','auth.getUser() (ou getClaims)','localStorage','O cookie perfil'], ok:1, exp:'getSession só lê o cookie; getUser confere o token com o Auth.'},
{q:'Por que o <code>proxy.ts</code> chama o Supabase em toda requisição?', ops:['Para buscar dados','Para validar e renovar o token antes dos Server Components, que não podem gravar cookies','Para registrar acessos','Não precisa'], ok:1, exp:'Sem isso a sessão expiraria no meio da navegação.'},
{q:'A Ana (aluna) está logada e abre <code>/coordenacao</code>. O certo é:', ops:['Mostrar a página','Redirecionar para /aluno, porque o papel dela não é coordenador','Fazer logout','Mostrar 500'], ok:1, exp:'Estar logado não basta: o papel, vindo do banco, decide a área.'},
{q:'No "esqueci a senha", por que responder igual exista ou não o e-mail?', ops:['Por preguiça','Para não revelar quais e-mails têm conta','Porque o Supabase obriga','Para economizar e-mails'], ok:1, exp:'Respostas diferentes permitiriam testar uma lista de e-mails.'}
],
prog:[
{t:'Cliente que reage ao login', enun:'Faça um Client Component que mostra "Conectado como {e-mail}" ou "Visitante" e se atualiza sozinho quando a sessão muda, com <code>onAuthStateChange</code>.', dica:'Assine em um <code>useEffect</code> e cancele no retorno: <code>const { data } = supabase.auth.onAuthStateChange((evento, sessao) =&gt; ...); return () =&gt; data.subscription.unsubscribe();</code>',
coment:'Útil em componentes do navegador; a decisão de acesso continua no servidor.',
arq:[{n:'app/page.tsx', c:`import { StatusSessao } from "@/components/StatusSessao";
import { entrarComoAna, sair } from "./actions";

export default function Pagina() {
  return (
    <main className="space-y-3 p-8">
      <StatusSessao />
      <div className="flex gap-2">
        <form action={entrarComoAna}><button className="rounded border px-3 py-1">Entrar como Ana</button></form>
        <form action={sair}><button className="rounded border px-3 py-1">Sair</button></form>
      </div>
    </main>
  );
}
`},{n:'components/StatusSessao.tsx', c:`"use client";

import { useEffect, useState } from "react";
import { criarClienteNavegador } from "@/lib/supabase/client";

export function StatusSessao() {
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => {
    const supabase = criarClienteNavegador();
    const { data } = supabase.auth.onAuthStateChange((_evento, sessao) => setEmail(sessao?.user.email ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  return <p className="font-semibold">{email ? \`Conectado como \${email}\` : "Visitante"}</p>;
}
`},{n:'app/actions.ts', c:`"use server";

import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";

export async function entrarComoAna() {
  const supabase = await criarClienteServidor();
  await supabase.auth.signInWithPassword({ email: "ana@profjon.com.br", password: "portal123" });
  revalidatePath("/");
}

export async function sair() {
  const supabase = await criarClienteServidor();
  await supabase.auth.signOut();
  revalidatePath("/");
}
`},{n:'lib/supabase/client.ts', c:SUPA_CLIENT},{n:'lib/supabase/server.ts', c:SUPA_SERVER},{n:'types/database.ts', c:DB20},{n:'.env.local', c:ENV_SUPA},{n:'supabase/migrations/0001_academico.sql', c:MIG_ACADEMICO},{n:'supabase/migrations/0005_perfis.sql', c:MIG_PERFIS},{n:'supabase/seed.sql', c:SEED + SEED_AUTH},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Promover um professor', enun:'Crie uma action da coordenação que muda o papel de um perfil para <code>professor</code>. Ela confere que quem chama é coordenador e só então usa o cliente admin (o RLS não deixa ninguém mudar o perfil dos outros).', dica:'Primeiro <code>exigirPerfil("coordenador")</code>; depois <code>criarClienteAdmin().from("perfis").update({ papel: "professor" }).eq("id", id)</code>.',
coment:'A chave secreta continua útil para tarefas administrativas, mas sempre depois de conferir quem pediu.',
arq:[{n:'app/(private)/coordenacao/page.tsx', c:`import { exigirPerfil } from "@/lib/perfil";
import { criarClienteAdmin } from "@/lib/supabase/admin";
import { promover } from "./actions";

export default async function Coordenacao() {
  await exigirPerfil("coordenador");
  const { data: perfis } = await criarClienteAdmin().from("perfis").select("id, nome, papel").order("nome");
  return (
    <main className="mx-auto max-w-lg space-y-2 p-8">
      <h1 className="text-xl font-bold">Perfis</h1>
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {perfis?.map((p) => (
          <li key={p.id} className="flex items-center justify-between px-4 py-2">
            <span>{p.nome} · {p.papel}</span>
            {p.papel === "aluno" && <form action={promover.bind(null, p.id)}><button className="text-sm text-blue-700">Promover a professor</button></form>}
          </li>
        ))}
      </ul>
    </main>
  );
}
`},{n:'app/(private)/coordenacao/actions.ts', c:`"use server";

import { revalidatePath } from "next/cache";
import { exigirPerfil } from "@/lib/perfil";
import { criarClienteAdmin } from "@/lib/supabase/admin";

export async function promover(id: string) {
  await exigirPerfil("coordenador"); // confere quem pediu antes de usar a chave secreta
  await criarClienteAdmin().from("perfis").update({ papel: "professor" }).eq("id", id);
  revalidatePath("/coordenacao");
}
`},{n:'app/page.tsx', c:`import { entrarComoCoordenacao } from "./actions";

export default function Inicio() {
  return <main className="p-8"><form action={entrarComoCoordenacao}><button className="rounded border px-3 py-1">Entrar como coordenação</button></form></main>;
}
`},{n:'app/actions.ts', c:`"use server";

import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";

export async function entrarComoCoordenacao() {
  const supabase = await criarClienteServidor();
  await supabase.auth.signInWithPassword({ email: "coordenacao@profjon.com.br", password: "portal123" });
  redirect("/coordenacao");
}
`},{n:'lib/perfil.ts', c:LIB_PERFIL(true)},{n:'lib/supabase/admin.ts', c:SUPA_ADMIN},{n:'lib/supabase/server.ts', c:SUPA_SERVER},{n:'types/database.ts', c:DB20},{n:'.env.local', c:ENV_SUPA_ADMIN},{n:'supabase/migrations/0001_academico.sql', c:MIG_ACADEMICO},{n:'supabase/migrations/0005_perfis.sql', c:MIG_PERFIS},{n:'supabase/seed.sql', c:SEED + SEED_AUTH},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]}
],
desafio:{titulo:'Meu perfil', rota:'/perfil', abrir:'app/(private)/perfil/page.tsx',
enun:`<p>O login já funciona (solução da oficina). Crie a página <code>/perfil</code> e o cabeçalho:</p>
<p>Em <code>0006_perfil.sql</code>, uma política que deixa cada usuário <b>alterar</b> só o próprio perfil (<code>using</code> e <code>with check</code> com <code>id = auth.uid()</code>). O <code>proxy.ts</code> passa a proteger <code>/perfil</code> também.</p>
<p>A página mostra o e-mail em <code>#email</code> e usa os formulários prontos de <code>FormsPerfil</code>. Escreva as actions em <code>app/actions/perfil.ts</code>: <code>alterarNome</code> (3+ letras, <code>update</code> em <code>perfis</code>, <b>Nome atualizado.</b>) e <code>trocarSenha</code> (confere a senha atual com <code>signInWithPassword</code>, senão <b>Senha atual incorreta.</b>; troca com <code>updateUser</code> e responde <b>Senha alterada.</b>).</p>
<p>O layout raiz ganha um <code>Cabecalho</code> (Server Component): logado, mostra o nome em <code>#usuario</code> e o botão Sair; visitante, um link Entrar.</p>`,
arquivos:Object.assign({}, D20_BASE, {'proxy.ts':PROXY20, 'supabase/migrations/0006_perfil.sql':`-- Desafio: política de update no próprio perfil\n`, 'app/actions/perfil.ts':`"use server";

export interface EstadoPerfil {
  ok: boolean;
  mensagem?: string;
}

export async function alterarNome(_anterior: EstadoPerfil, formData: FormData): Promise<EstadoPerfil> {
  void formData;
  return { ok: false, mensagem: "Ainda não implementado." };
}

export async function trocarSenha(_anterior: EstadoPerfil, formData: FormData): Promise<EstadoPerfil> {
  void formData;
  return { ok: false, mensagem: "Ainda não implementado." };
}
`, 'app/(private)/perfil/page.tsx':PAG_PERFIL_INI}),
sol:Object.assign({}, D20_BASE, {'proxy.ts':PROXY_D20, 'supabase/migrations/0006_perfil.sql':MIG_PERFIL_UPDATE, 'app/actions/perfil.ts':ACOES_PERFIL, 'app/(private)/perfil/page.tsx':PAG_PERFIL, 'components/Cabecalho.tsx':CABECALHO, 'app/layout.tsx':LAYOUT_CABECALHO}),
req:[
{t:'Política: só o próprio perfil', check: async t => { const meu = await t.sqlComo('ana@profjon.com.br', "update perfis set nome = 'Ana B.' where id = 'a0000000-0000-4000-8000-000000000001' returning id"); const outro = await t.sqlComo('ana@profjon.com.br', "update perfis set nome = 'Hackeado' where id = 'b0000000-0000-4000-8000-000000000001' returning id"); return t.ok(meu.length === 1 && outro.length === 0, 'Como Ana, update no próprio perfil afeta 1 linha; no perfil do Jonas, 0.'); }},
{t:'/perfil exige login', check: async t => { t.limparCookies(); await t.ir('/perfil'); return t.ok(t.rota() === '/entrar', 'Sem sessão, /perfil leva para /entrar (está em ' + t.rota() + ').'); }},
{t:'Mostra e-mail e nome', check: async t => { t.limparCookies(); await t.ir('/'); await t.ir('/entrar'); await t.esperar(() => t.$('#email'), 6000); await t.digitar('#email', 'jonas@profjon.com.br'); await t.digitar('#senha', 'portal123'); await t.enviar(t.$('#email').closest('form')); await t.esperar(() => t.rota() === '/professor', 5000); await t.ir('/perfil'); const ok = await t.esperar(() => /jonas@profjon\.com\.br/.test((t.$('#email') || {}).textContent || '') && t.$('#nome') && t.$('#nome').value === 'Prof. Jonas Lima', 5000); return t.ok(ok, 'Logado como Jonas, /perfil mostra jonas@profjon.com.br em #email e o nome no campo.'); }},
{t:'Alterar o nome', check: async t => { t.limparCookies(); await t.ir('/'); await t.ir('/entrar'); await t.esperar(() => t.$('#email'), 6000); await t.digitar('#email', 'ana@profjon.com.br'); await t.digitar('#senha', 'portal123'); await t.enviar(t.$('#email').closest('form')); await t.esperar(() => t.rota() === '/aluno', 5000); await t.ir('/perfil'); await t.esperar(() => t.$('#nome'), 4000); await t.digitar('#nome', 'Ana Beatriz Souza'); await t.enviar(t.$('#nome').closest('form')); const msg = await t.esperar(() => /Nome atualizado/.test(t.texto()), 4000); const r = await t.sql("select nome from perfis where id = 'a0000000-0000-4000-8000-000000000001'"); return t.ok(msg && r[0].nome === 'Ana Beatriz Souza', 'Salvar o nome grava em perfis e mostra "Nome atualizado.".'); }},
{t:'Trocar a senha conferindo a atual', check: async t => { t.limparCookies(); await t.ir('/'); await t.ir('/entrar'); await t.esperar(() => t.$('#email'), 6000); await t.digitar('#email', 'ana@profjon.com.br'); await t.digitar('#senha', 'portal123'); await t.enviar(t.$('#email').closest('form')); await t.esperar(() => t.rota() === '/aluno', 5000); await t.ir('/perfil'); await t.esperar(() => t.$('#atual'), 4000); await t.digitar('#atual', 'errada'); await t.digitar('#nova', 'nova12345'); await t.enviar(t.$('#atual').closest('form')); const erro = await t.esperar(() => /Senha atual incorreta/.test(t.texto()), 4000); await t.digitar('#atual', 'portal123'); await t.digitar('#nova', 'nova12345'); await t.enviar(t.$('#atual').closest('form')); const ok = await t.esperar(() => /Senha alterada/.test(t.texto()), 4000); const r = await t.sql("select encrypted_password = extensions.crypt('nova12345', encrypted_password) as ok from auth.users where email = 'ana@profjon.com.br'"); return t.ok(erro && ok && r[0].ok, 'Senha atual errada: "Senha atual incorreta."; certa: "Senha alterada." e a nova senha vale.'); }},
{t:'Cabeçalho com o usuário', check: async t => { t.limparCookies(); await t.ir('/'); await t.esperar(() => /Entrar/.test(t.texto()), 4000); const visitante = !t.$('#usuario') && t.$$('header a').some(a => /Entrar/.test(a.textContent)); await t.ir('/entrar'); await t.esperar(() => t.$('#email'), 4000); await t.digitar('#email', 'jonas@profjon.com.br'); await t.digitar('#senha', 'portal123'); await t.enviar(t.$('#email').closest('form')); await t.esperar(() => t.rota() === '/professor', 5000); await t.ir('/'); const logado = await t.esperar(() => /Prof. Jonas Lima/.test((t.$('#usuario') || {}).textContent || ''), 4000); return t.ok(visitante && logado && /Cabecalho/.test(t.fonte('app/layout.tsx')), 'Visitante vê "Entrar" no cabeçalho; logado, vê o nome em #usuario.'); }}
]},
projeto:{versao:'V7.0 · parte 1',
intro:`<p>Começa a <b>V7.0</b>: login de verdade. Cada pessoa entra com e-mail e senha, o Portal sabe quem ela é e qual o seu papel, e o falso cookie <code>perfil</code> da Unidade 4 sai de cena.</p>`,
lab:{rota:'/', arquivos:[{n:'supabase/migrations/0001_academico.sql', c:MIG_ACADEMICO},{n:'supabase/migrations/0003_rls.sql', c:MIG18_RLS},{n:'supabase/seed.sql', c:SEED + SEED_AUTH},{n:'src/types/database.ts', c:DB20},{n:'src/lib/supabase/server.ts', c:SUPA_SERVER},{n:'src/components/FormAuth.tsx', c:FORM_AUTH},{n:'src/app/page.tsx', c:INICIO20},{n:'src/app/cadastro/page.tsx', c:PAG_CADASTRO},{n:'src/app/esqueci/page.tsx', c:PAG_ESQUECI},{n:'src/app/redefinir-senha/page.tsx', c:PAG_REDEFINIR},{n:'src/app/(private)/coordenacao/page.tsx', c:AREA_PAGE('coordenador', 'Área da coordenação')},{n:'src/app/(private)/professor/page.tsx', c:AREA_PAGE('professor', 'Área do professor')},{n:'src/app/(private)/aluno/page.tsx', c:AREA_PAGE('aluno', 'Área do aluno')},{n:'.env.local', c:ENV_SUPA}]},
passos:[
{t:'Perfis e trigger', cmd:`npx supabase migration new perfis`, arq:[{n:'supabase/migrations/<data>_perfis.sql', c:MIG_PERFIS},{n:'supabase/seed.sql (acrescente no fim)', c:SEED_AUTH}], depois:'<p>Rode <code>npx supabase db reset</code> e <code>npm run tipos</code>. Os e-mails do Supabase local chegam no Mailpit: <code>http://127.0.0.1:54324</code>.</p>'},
{t:'Sessão no proxy', d:'<p>O <code>proxy.ts</code> da aula 16 é substituído: agora a sessão vem do Supabase.</p>', arq:[{n:'src/lib/supabase/proxy.ts', c:SUPA_PROXY},{n:'src/proxy.ts', c:PROXY20}]},
{t:'Perfil e actions de autenticação', arq:[{n:'src/lib/perfil.ts', c:LIB_PERFIL(true)},{n:'src/app/actions/auth.ts', c:ACOES_AUTH}], depois:'<p>Apague a action <code>entrarComo</code> e o cookie <code>perfil</code> das aulas 15 e 16.</p>'},
{t:'Telas', arq:[{n:'src/components/FormAuth.tsx', c:FORM_AUTH},{n:'src/app/entrar/page.tsx', c:PAG_ENTRAR},{n:'src/app/cadastro/page.tsx', c:PAG_CADASTRO},{n:'src/app/esqueci/page.tsx', c:PAG_ESQUECI},{n:'src/app/redefinir-senha/page.tsx', c:PAG_REDEFINIR},{n:'src/app/auth/confirm/route.ts', c:ROTA_CONFIRM}]},
{t:'Template do e-mail de recuperação', d:'<p>Para o link chegar em <code>/auth/confirm</code> com o token, ajuste o template em <code>supabase/config.toml</code> e reinicie com <code>npx supabase stop</code> e <code>start</code>.</p>', arq:[{n:'supabase/templates/recovery.html', c:`<h2>Redefinir a senha do Portal Acadêmico</h2>
<p><a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/redefinir-senha">Escolher uma nova senha</a></p>
`},{n:'supabase/config.toml (trecho)', c:`[auth]
site_url = "http://localhost:3000"

[auth.email.template.recovery]
subject = "Redefinir a senha do Portal"
content_path = "./supabase/templates/recovery.html"
`}]},
{t:'Áreas por perfil', d:'<p>No topo das páginas de cada área (<code>coordenacao</code>, <code>professor</code>, <code>aluno</code>), chame <code>await exigirPerfil("...")</code>. O cabeçalho do desafio vai para o layout raiz.</p>'}
],
checklist:['Tabela <code>perfis</code> com trigger em <code>auth.users</code>','Cadastro, login e logout com Server Actions e mensagens genéricas','<code>proxy.ts</code> renovando a sessão e barrando quem não está logado','<code>exigirPerfil</code> em cada área, com o papel vindo do banco','Recuperação de senha com <code>/auth/confirm</code> e <code>updateUser</code>','Cookie <code>perfil</code> das aulas 15 e 16 removido'],
commit:`git add .
git commit -m "Aula 20: autenticação com Supabase Auth"
git push`}
});
