/* Oficina Next · React — profjon · Unidade 6: Recursos avançados, qualidade e produção */
window.MODS = window.MODS || [];
(function(){
/* Base da Unidade 6: reaproveita o projeto como ficou na aula 21 */
const {CSS, LAYOUT, UTIL_NOTAS, MIG_ACADEMICO, VIEWS_ACADEMICO, SEED, ENV_SUPA, ENV_SUPA_ADMIN, SUPA_SERVER, SUPA_CLIENT, SUPA_ADMIN, MIG18_RLS, tiposDb,
  MIG_PERFIS, SEED_AUTH, SUPA_PROXY, PROXY20, LIB_PERFIL, ACOES_AUTH, FORM_AUTH, PAG_ENTRAR, AREA_PAGE, INICIO20,
  MIG21_BASE, SEED21, MIG21, MIG21_AVISOS, SEED21_AVISOS, BOLETIM21, NOTAS_PROF21, PAG_AVISOS21, COLS21, FKS21} = window.__U5;

const DB22 = tiposDb({cols:COLS21, fks:FKS21, funcoes:{matricular:{args:[['p_aluno', 'number'], ['p_turma', 'number']], ret:'number'}, papel_atual:{args:[], ret:'string'}, meu_aluno_id:{args:[], ret:'number'}, leciona:{args:[['p_turma', 'number']], ret:'boolean'}, participa:{args:[['p_turma', 'string']], ret:'boolean'}}});
const SEED_U6 = SEED + SEED_AUTH + SEED21 + SEED21_AVISOS;
const MIGS_U6 = {'supabase/migrations/0001_academico.sql':MIG_ACADEMICO, 'supabase/migrations/0002_views.sql':VIEWS_ACADEMICO, 'supabase/migrations/0003_rls.sql':MIG18_RLS, 'supabase/migrations/0005_perfis.sql':MIG_PERFIS + MIG21_BASE, 'supabase/migrations/0006_rls_perfis.sql':MIG21, 'supabase/migrations/0007_avisos.sql':MIG21_AVISOS, 'supabase/seed.sql':SEED_U6};

// O projeto como terminou a Unidade 5 (V7.0)
const BASE_U6 = Object.assign({'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, '.env.local':ENV_SUPA_ADMIN}, MIGS_U6, {
  'types/database.ts':DB22, 'utils/notas.ts':UTIL_NOTAS,
  'lib/supabase/server.ts':SUPA_SERVER, 'lib/supabase/client.ts':SUPA_CLIENT, 'lib/supabase/admin.ts':SUPA_ADMIN, 'lib/supabase/proxy.ts':SUPA_PROXY, 'proxy.ts':PROXY20,
  'lib/perfil.ts':LIB_PERFIL(true), 'app/actions/auth.ts':ACOES_AUTH, 'components/FormAuth.tsx':FORM_AUTH,
  'app/page.tsx':INICIO20, 'app/entrar/page.tsx':PAG_ENTRAR,
  'app/(private)/aluno/page.tsx':AREA_PAGE('aluno', 'Área do aluno'), 'app/(private)/professor/page.tsx':NOTAS_PROF21, 'app/(private)/coordenacao/page.tsx':AREA_PAGE('coordenador', 'Área da coordenação'),
  'app/(private)/aluno/boletim/page.tsx':BOLETIM21, 'app/(private)/avisos/page.tsx':PAG_AVISOS21});

// Lista de arquivos [{n, c}] para os labs dos slides e exercícios
const ARQS = (o) => Object.entries(o).map(([n, c]) => ({n, c}));

/* Aula 22 — Storage, Realtime e visualização */
const MIG22_BUCKET = `-- Materiais de aula: arquivos privados, uma pasta por turma (1/plano.pdf, 2/lista-1.pdf…)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('materiais', 'materiais', false, 10485760, array['application/pdf']);
`;
const MIG22_LEITURA = `
-- Quem participa da turma da pasta: o professor dela, um aluno matriculado ou a coordenação.
-- Recebe text porque a pasta vem do nome do arquivo ("1/plano.pdf" → "1").
create function public.participa(p_turma text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.turmas t
    where t.id::text = p_turma
      and (t.professor_id = auth.uid()
        or public.papel_atual() = 'coordenador'
        or exists (select 1 from public.matriculas m where m.turma_id = t.id and m.aluno_id = public.meu_aluno_id()))
  )
$$;

create policy "participantes leem os materiais" on storage.objects
  for select to authenticated
  using (bucket_id = 'materiais' and public.participa((storage.foldername(name))[1]));
`;
const MIG22_ENVIO = `
create policy "professor envia materiais das suas turmas" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'materiais'
    and exists (select 1 from public.turmas t where t.id::text = (storage.foldername(name))[1] and t.professor_id = (select auth.uid()))
  );

create policy "professor apaga materiais das suas turmas" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'materiais'
    and exists (select 1 from public.turmas t where t.id::text = (storage.foldername(name))[1] and t.professor_id = (select auth.uid()))
  );
`;
const MIG22_RT = `
-- Avisos em tempo real: o Realtime só transmite as tabelas da publicação
alter publication supabase_realtime add table avisos;
`;
const MIG22 = MIG22_BUCKET + MIG22_LEITURA + MIG22_ENVIO + MIG22_RT;
const MIG22_INI = `-- Aula 22: bucket de materiais, políticas do Storage e Realtime dos avisos.
-- Siga as tarefas da oficina. Teste na aba Banco:
--   select * from storage.buckets;
--   select bucket_id, name, owner from storage.objects;
`;

const PAG_MAT_PROF = `import { criarClienteServidor } from "@/lib/supabase/server";
import { exigirPerfil } from "@/lib/perfil";
import { EnviarMaterial } from "@/components/EnviarMaterial";

export default async function MateriaisDoProfessor() {
  const perfil = await exigirPerfil("professor");
  const supabase = await criarClienteServidor();
  const { data: turmas } = await supabase
    .from("turmas")
    .select("id, disciplina:disciplinas(nome)")
    .eq("professor_id", perfil.id)
    .order("id");

  // Cada turma é uma pasta do bucket: list("1") devolve os arquivos de 1/
  const comArquivos = await Promise.all(
    (turmas ?? []).map(async (t) => {
      const { data: arquivos } = await supabase.storage.from("materiais").list(String(t.id));
      return { ...t, arquivos: arquivos ?? [] };
    }),
  );

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Materiais · {perfil.nome}</h1>
      {comArquivos.map((t) => (
        <section key={t.id} className="space-y-2 rounded-xl bg-white p-4 shadow-sm">
          <h2 className="font-semibold">Turma {t.id} · {t.disciplina?.nome}</h2>
          <ul className="text-sm">
            {t.arquivos.map((a) => <li key={a.name} className="material">{a.name}</li>)}
          </ul>
          <EnviarMaterial turmaId={t.id} />
        </section>
      ))}
    </main>
  );
}
`;
const ENVIAR_MAT = (corpo) => `"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { criarClienteNavegador } from "@/lib/supabase/client";

export function EnviarMaterial({ turmaId }: { turmaId: number }) {
  const router = useRouter();
  const [mensagem, setMensagem] = useState("");

  async function enviar(arquivo: File) {
${corpo}
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <input
        id={\`arquivo-\${turmaId}\`}
        type="file"
        accept="application/pdf"
        onChange={(e) => {
          const arquivo = e.target.files?.[0];
          if (arquivo) enviar(arquivo);
        }}
      />
      <span className="mensagem">{mensagem}</span>
    </div>
  );
}
`;
const ENVIAR_MAT_INI = ENVIAR_MAT(`    // TODO: envie para o bucket "materiais" no caminho \`\${turmaId}/\${arquivo.name}\`
    // e, se der certo, peça ao servidor a lista de novo (router.refresh()).
    setMensagem("Envio ainda não implementado: " + arquivo.name);`);
const ENVIAR_MAT_SOL = ENVIAR_MAT(`    setMensagem("Enviando…");
    const supabase = criarClienteNavegador(); // vai com a sessão: o RLS decide
    const { error } = await supabase.storage
      .from("materiais")
      .upload(\`\${turmaId}/\${arquivo.name}\`, arquivo, { contentType: arquivo.type });

    if (error) {
      setMensagem("Erro: " + error.message);
      return;
    }
    setMensagem("Enviado!");
    router.refresh(); // a página do servidor lista os arquivos de novo`);

const PAG_MAT_ALUNO = (links) => `import { criarClienteServidor } from "@/lib/supabase/server";
import { exigirPerfil } from "@/lib/perfil";

export default async function MateriaisDoAluno() {
  const perfil = await exigirPerfil("aluno");
  const supabase = await criarClienteServidor();
  const { data: matriculas } = await supabase
    .from("matriculas")
    .select("turma_id, turma:turmas(disciplina:disciplinas(nome))")
    .order("turma_id");

  const turmas = await Promise.all(
    (matriculas ?? []).map(async (m) => {
      const { data: arquivos } = await supabase.storage.from("materiais").list(String(m.turma_id));
${links}
      return { id: m.turma_id, disciplina: m.turma?.disciplina?.nome, links };
    }),
  );

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Materiais · {perfil.nome}</h1>
      {turmas.map((t) => (
        <section key={t.id} className="rounded-xl bg-white p-4 shadow-sm">
          <h2 className="font-semibold">{t.disciplina}</h2>
          {t.links.length === 0 && <p className="text-sm text-slate-500">Nenhum material ainda.</p>}
          <ul className="text-sm">
            {t.links.map((l) => (
              <li key={l.nome}><a className="material text-blue-700 underline" href={l.url} target="_blank">{l.nome}</a></li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
`;
const PAG_MAT_ALUNO_INI = PAG_MAT_ALUNO(`      // TODO: o bucket é privado. Troque "#" por uma URL assinada (createSignedUrl) válida por 10 minutos.
      const links = (arquivos ?? []).map((a) => ({ nome: a.name, url: "#" }));`);
const PAG_MAT_ALUNO_SOL = PAG_MAT_ALUNO(`      // Bucket privado: cada link é assinado e expira em 10 minutos
      const links = await Promise.all(
        (arquivos ?? []).map(async (a) => {
          const { data } = await supabase.storage
            .from("materiais")
            .createSignedUrl(\`\${m.turma_id}/\${a.name}\`, 60 * 10);
          return { nome: a.name, url: data?.signedUrl ?? "" };
        }),
      );`);

const AVISOS_VIVO = (efeito) => `"use client";

import { useEffect, useState } from "react";
import { criarClienteNavegador } from "@/lib/supabase/client";

export type Aviso = { id: number; turma_id: number; titulo: string };

export function AvisosAoVivo({ iniciais }: { iniciais: Aviso[] }) {
  const [avisos, setAvisos] = useState(iniciais);
${efeito}
  return (
    <ul className="space-y-2">
      {avisos.map((a) => (
        <li key={a.id} className="aviso rounded-xl bg-white px-4 py-2 shadow-sm">Turma {a.turma_id} · {a.titulo}</li>
      ))}
    </ul>
  );
}
`;
const AVISOS_VIVO_INI = AVISOS_VIVO(`
  // TODO: assine o canal de mudanças da tabela avisos (evento INSERT) e acrescente o aviso novo.
  // Não esqueça de sair do canal quando o componente desmontar.
  useEffect(() => {
    void criarClienteNavegador;
    void setAvisos;
  }, []);
`);
const AVISOS_VIVO_SOL = AVISOS_VIVO(`
  useEffect(() => {
    const supabase = criarClienteNavegador();
    const canal = supabase
      .channel("avisos-da-turma")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "avisos" }, (payload) => {
        // O Realtime respeita o RLS: só chegam avisos que este usuário pode ler
        setAvisos((atuais) => [...atuais, payload.new as Aviso]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(canal); // ao sair da página, fecha a assinatura
    };
  }, []);
`);
const PAG_AVISOS22 = `import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { obterPerfil } from "@/lib/perfil";
import { AvisosAoVivo } from "@/components/AvisosAoVivo";

export default async function Avisos() {
  const perfil = await obterPerfil();
  if (!perfil) redirect("/entrar");
  const supabase = await criarClienteServidor();
  const { data: avisos } = await supabase.from("avisos").select("id, titulo, turma_id").order("id");

  // O servidor entrega a lista inicial; o componente cliente acompanha as novidades
  return (
    <main className="mx-auto max-w-xl space-y-3 p-6">
      <h1 className="text-2xl font-bold">Avisos · {perfil.nome}</h1>
      <AvisosAoVivo iniciais={avisos ?? []} />
    </main>
  );
}
`;

const GRAFICO_INI = `"use client";

export type PontoMedia = { aluno: string; media: number };

// TODO: troque a lista por um gráfico de barras do Recharts (BarChart, XAxis, YAxis, Bar),
// dentro de um ResponsiveContainer, com uma ReferenceLine na média 7.
export function GraficoMedias({ dados }: { dados: PontoMedia[] }) {
  return (
    <ul className="rounded-xl bg-white p-4 text-sm shadow-sm">
      {dados.map((d) => <li key={d.aluno}>{d.aluno}: {d.media}</li>)}
    </ul>
  );
}
`;
const GRAFICO_SOL = `"use client";

import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export type PontoMedia = { aluno: string; media: number };

// Recharts desenha no navegador (SVG): o componente precisa ser cliente.
export function GraficoMedias({ dados }: { dados: PontoMedia[] }) {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm" style={{ height: 300 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={dados}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="aluno" />
          <YAxis domain={[0, 10]} />
          <Tooltip />
          <ReferenceLine y={7} stroke="#16a34a" strokeDasharray="4 4" label="Aprovação" />
          <Bar dataKey="media" name="Média" fill="#2563eb" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
`;
const PAG_DESEMPENHO = `import { criarClienteServidor } from "@/lib/supabase/server";
import { exigirPerfil } from "@/lib/perfil";
import { GraficoMedias, type PontoMedia } from "@/components/GraficoMedias";

export default async function Desempenho() {
  const perfil = await exigirPerfil("professor");
  const supabase = await criarClienteServidor();
  // A view boletim tem security_invoker: o RLS deixa só as turmas deste professor
  const { data: linhas } = await supabase.from("boletim").select("turma_id, disciplina, aluno, media").order("aluno");

  const turmas = new Map<number, { disciplina: string; dados: PontoMedia[] }>();
  for (const l of linhas ?? []) {
    if (l.turma_id == null) continue;
    const t = turmas.get(l.turma_id) ?? { disciplina: l.disciplina ?? "", dados: [] };
    t.dados.push({ aluno: (l.aluno ?? "").split(" ")[0], media: Number(l.media ?? 0) });
    turmas.set(l.turma_id, t);
  }

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Desempenho · {perfil.nome}</h1>
      {[...turmas].map(([id, t]) => (
        <section key={id} className="space-y-2">
          <h2 className="font-semibold">Turma {id} · {t.disciplina}</h2>
          <GraficoMedias dados={t.dados} />
        </section>
      ))}
    </main>
  );
}
`;

const OF22_BASE = Object.assign({}, BASE_U6, {'app/(private)/professor/materiais/page.tsx':PAG_MAT_PROF, 'app/(private)/avisos/page.tsx':PAG_AVISOS22, 'app/(private)/professor/desempenho/page.tsx':PAG_DESEMPENHO});
const OF22_SOL = Object.assign({}, OF22_BASE, {'supabase/migrations/0008_materiais.sql':MIG22, 'components/EnviarMaterial.tsx':ENVIAR_MAT_SOL, 'app/(private)/aluno/materiais/page.tsx':PAG_MAT_ALUNO_SOL, 'components/AvisosAoVivo.tsx':AVISOS_VIVO_SOL, 'components/GraficoMedias.tsx':GRAFICO_SOL});

const NEXT_CONFIG22 = `import type { NextConfig } from "next";

const supabase = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!);

const nextConfig: NextConfig = {
  images: {
    // Só as imagens públicas do nosso projeto Supabase, nada além
    remotePatterns: [new URL(\`\${supabase.origin}/storage/v1/object/public/**\`)],
    // O Supabase local roda em 127.0.0.1 e o Next 16 recusa otimizar imagens de IPs locais
    // (proteção contra SSRF). Liberado só em desenvolvimento: nunca em produção.
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
  },
};

export default nextConfig;
`;
/* Desafio: foto de perfil */
const MIG22_FOTOS = `-- Fotos de perfil: bucket público, até 1 MB, só PNG e JPEG. Pasta = id do usuário.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 1048576, array['image/png', 'image/jpeg']);

-- Público vale para baixar pela URL; listar continua passando pelo RLS
create policy "logados veem as fotos" on storage.objects
  for select to authenticated using (bucket_id = 'fotos');

create policy "cada um envia a própria foto" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- upsert: trocar a foto é um update
create policy "cada um troca a própria foto" on storage.objects
  for update to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
`;
const PAG_FOTO = `import Image from "next/image";
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { obterPerfil } from "@/lib/perfil";
import { EnviarFoto } from "@/components/EnviarFoto";

export default async function FotoDePerfil() {
  const perfil = await obterPerfil();
  if (!perfil) redirect("/entrar");
  const supabase = await criarClienteServidor();
  const { data: arquivos } = await supabase.storage.from("fotos").list(perfil.id);
  const tem = arquivos?.some((a) => a.name === "foto");
  const url = tem ? supabase.storage.from("fotos").getPublicUrl(\`\${perfil.id}/foto\`).data.publicUrl : null;

  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <h1 className="text-2xl font-bold">Foto de perfil · {perfil.nome}</h1>
      {url ? <Image id="foto" src={url} alt={"Foto de " + perfil.nome} width={128} height={128} className="h-32 w-32 rounded-full object-cover" /> : <p id="sem-foto">Você ainda não tem foto.</p>}
      <EnviarFoto pasta={perfil.id} />
    </main>
  );
}
`;
const ENVIAR_FOTO = `"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { criarClienteNavegador } from "@/lib/supabase/client";

export function EnviarFoto({ pasta }: { pasta: string }) {
  const router = useRouter();
  const [erro, setErro] = useState("");

  async function enviar(arquivo: File) {
    setErro("");
    const supabase = criarClienteNavegador();
    // upsert: a foto nova substitui a antiga no mesmo caminho
    const { error } = await supabase.storage
      .from("fotos")
      .upload(\`\${pasta}/foto\`, arquivo, { upsert: true, contentType: arquivo.type });
    if (error) {
      setErro("Não foi possível enviar: " + error.message);
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-1">
      <input id="foto-arquivo" type="file" accept="image/png,image/jpeg" onChange={(e) => { const f = e.target.files?.[0]; if (f) enviar(f); }} />
      <p id="erro-foto" className="text-sm text-red-600">{erro}</p>
    </div>
  );
}
`;
const PAG_FOTO_INI = `import { redirect } from "next/navigation";
import { obterPerfil } from "@/lib/perfil";

// Desafio: mostre a foto (img#foto) ou "Você ainda não tem foto." (p#sem-foto)
// e o componente de envio (input#foto-arquivo e p#erro-foto).
export default async function FotoDePerfil() {
  const perfil = await obterPerfil();
  if (!perfil) redirect("/entrar");
  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <h1 className="text-2xl font-bold">Foto de perfil · {perfil.nome}</h1>
    </main>
  );
}
`;
const D22_BASE = Object.assign({}, BASE_U6, {'supabase/migrations/0008_materiais.sql':MIG22, 'next.config.ts':NEXT_CONFIG22});

const ENTRAR_COMO = `"use server";

import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";

// Só para os exemplos: entra com um usuário de teste e volta para a página
export async function entrarComo(email: string) {
  const supabase = await criarClienteServidor();
  await supabase.auth.signInWithPassword({ email, password: "portal123" });
  redirect("/");
}
`;
const BOTAO_ENTRAR = (nome, email) => `if (!user) {
    return (
      <main className="p-8">
        <form action={entrarComo.bind(null, "${email}")}><button className="rounded border px-3 py-1">Entrar como ${nome}</button></form>
      </main>
    );
  }`;

/* Exercícios de código */
const ACOES_AVISOS22 = `"use server";

import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";

export async function publicar() {
  const supabase = await criarClienteServidor();
  await supabase.from("avisos").insert({ turma_id: 1, titulo: "Aviso das " + new Date().toLocaleTimeString("pt-BR") });
}

export async function apagarUltimo() {
  const supabase = await criarClienteServidor();
  const { data } = await supabase.from("avisos").select("id").eq("turma_id", 1).order("id", { ascending: false }).limit(1);
  if (data?.[0]) await supabase.from("avisos").delete().eq("id", data[0].id);
  revalidatePath("/");
}
`;
const AVISOS_VIVO_DEL = `"use client";

import { useEffect, useState } from "react";
import { criarClienteNavegador } from "@/lib/supabase/client";

type Aviso = { id: number; turma_id: number; titulo: string };

export function AvisosAoVivo({ iniciais }: { iniciais: Aviso[] }) {
  const [avisos, setAvisos] = useState(iniciais);

  useEffect(() => {
    const supabase = criarClienteNavegador();
    const canal = supabase
      .channel("avisos")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "avisos" }, (p) => {
        setAvisos((a) => [...a, p.new as Aviso]);
      })
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "avisos" }, (p) => {
        // No DELETE, payload.old traz a chave primária da linha apagada
        const id = (p.old as Partial<Aviso>).id;
        setAvisos((a) => a.filter((x) => x.id !== id));
      })
      .subscribe();
    return () => { supabase.removeChannel(canal); };
  }, []);

  return (
    <ul className="space-y-1">
      {avisos.map((a) => <li key={a.id} className="aviso rounded bg-white px-3 py-1 shadow-sm">{a.titulo}</li>)}
    </ul>
  );
}
`;
const PAG_EX22_A = `import { criarClienteServidor } from "@/lib/supabase/server";
import { AvisosAoVivo } from "@/components/AvisosAoVivo";
import { publicar, apagarUltimo } from "./actions";
import { entrarComo } from "./entrar-como";

export default async function Pagina() {
  const supabase = await criarClienteServidor();
  const { data: { user } } = await supabase.auth.getUser();
  ${BOTAO_ENTRAR('Jonas', 'jonas@profjon.com.br')}
  const { data } = await supabase.from("avisos").select("id, turma_id, titulo").order("id");

  return (
    <main className="max-w-md space-y-3 p-8">
      <div className="flex gap-2">
        <form action={publicar}><button className="rounded border px-3 py-1">Publicar aviso</button></form>
        <form action={apagarUltimo}><button className="rounded border px-3 py-1">Apagar o último</button></form>
      </div>
      <AvisosAoVivo iniciais={data ?? []} />
    </main>
  );
}
`;
const GRAF_SITUACAO = `"use client";

import { Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export type LinhaSituacao = { turma: string; aprovado: number; recuperacao: number; reprovado: number };

// Barras empilhadas: cada turma mostra quantos alunos em cada situação
export function GraficoSituacao({ dados }: { dados: LinhaSituacao[] }) {
  return (
    <div style={{ height: 320 }} className="rounded-xl bg-white p-4 shadow-sm">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={dados}>
          <XAxis dataKey="turma" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Legend />
          <Bar dataKey="aprovado" name="Aprovado" stackId="s" fill="#16a34a" />
          <Bar dataKey="recuperacao" name="Recuperação" stackId="s" fill="#f59e0b" />
          <Bar dataKey="reprovado" name="Reprovado" stackId="s" fill="#dc2626" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
`;
const PAG_EX22_B = `import { criarClienteAdmin } from "@/lib/supabase/admin";
import { percentualFrequencia, situacaoFinal } from "@/utils/notas";
import { GraficoSituacao, type LinhaSituacao } from "@/components/GraficoSituacao";

const AULAS = 20; // aulas no semestre (para a frequência)

// Painel da coordenação (aqui com a chave secreta só para o exemplo rodar sem login)
export default async function Painel() {
  const supabase = criarClienteAdmin();
  const { data } = await supabase.from("boletim").select("disciplina, media, faltas");

  const porTurma = new Map<string, LinhaSituacao>();
  for (const l of data ?? []) {
    const turma = l.disciplina ?? "?";
    const linha = porTurma.get(turma) ?? { turma, aprovado: 0, recuperacao: 0, reprovado: 0 };
    const freq = percentualFrequencia(AULAS - (l.faltas ?? 0), AULAS);
    linha[situacaoFinal(Number(l.media ?? 0), freq)]++;
    porTurma.set(turma, linha);
  }

  return (
    <main className="max-w-2xl space-y-3 p-8">
      <h1 className="text-xl font-bold">Situação por turma</h1>
      <GraficoSituacao dados={[...porTurma.values()]} />
    </main>
  );
}
`;

MODS.push({
id:'storage', n:22, u:6, curto:'Storage, Realtime e gráficos',
titulo:'Storage, Realtime e visualização',
sub:'Upload, buckets, políticas, URLs assinadas, eventos em tempo real e Recharts',
slides:[
{t:'Como ampliar funcionalidades?', h:`
<div class="problema"><b>O problema</b>O Portal guarda notas e avisos, mas o professor ainda manda o plano de ensino por e-mail, o aluno só vê um aviso novo se recarregar a página, e a coordenação lê médias numa lista sem enxergar a turma como um todo.</div>
<p class="lead">O Supabase traz mais dois serviços que conversam com o mesmo banco e o mesmo RLS: o <b>Storage</b>, para arquivos, e o <b>Realtime</b>, para avisar o navegador quando uma tabela muda. Para os números, um gráfico do <b>Recharts</b>.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>criar buckets e escrever políticas de acesso em <code>storage.objects</code>;</li>
<li>enviar arquivos do navegador e listar no servidor;</li>
<li>entregar arquivos privados com URLs assinadas;</li>
<li>assinar mudanças de uma tabela com o Realtime e limpar a assinatura;</li>
<li>desenhar gráficos com Recharts num Client Component.</li></ul></div>`},
{t:'Storage: buckets e objetos', h:`
<p>O Storage guarda os <b>bytes</b> num serviço de arquivos e os <b>metadados</b> numa tabela do PostgreSQL. Por isso as permissões são políticas de RLS como as da aula 21.</p>
<table class="cmp"><tr><th></th><th>O que é</th><th>No Portal</th></tr>
<tr><td><b>Bucket</b></td><td>Uma "gaveta" com regras próprias: público ou privado, tamanho máximo, tipos aceitos</td><td><code>materiais</code> (privado, PDF), <code>fotos</code> (público, imagens)</td></tr>
<tr><td><b>Objeto</b></td><td>Um arquivo. O nome tem o caminho inteiro, com "pastas"</td><td><code>1/plano-de-ensino.pdf</code></td></tr>
<tr><td><b>Pasta</b></td><td>Só uma parte do nome antes da <code>/</code>. Ótima para políticas</td><td>A pasta é o id da turma</td></tr></table>
<pre class="t">insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('materiais', 'materiais', false, 10485760, array['application/pdf']);  -- 10 MB, só PDF</pre>
<div class="free">Os buckets também podem ser criados no Studio (<b>Storage → New bucket</b>). Na migration, eles vão junto para o projeto na nuvem.</div>`},
{t:'Público ou privado?', h:`
<div class="cards">
<div class="card"><b>Bucket público</b>Qualquer pessoa com a URL baixa o arquivo: <code>getPublicUrl(caminho)</code>. Bom para fotos de perfil, logos, imagens do site. Enviar, trocar e apagar continuam passando pelas políticas.</div>
<div class="card"><b>Bucket privado</b>Só baixa quem passa na política de <code>select</code>. Para entregar um link, o servidor gera uma <b>URL assinada</b> que expira: <code>createSignedUrl(caminho, segundos)</code>.</div>
</div>
<pre class="t">const { data } = await supabase.storage
  .from("materiais")
  .createSignedUrl("1/plano-de-ensino.pdf", 60 * 10);   // vale 10 minutos
data?.signedUrl   // https://…/storage/v1/object/sign/materiais/1/plano-de-ensino.pdf?token=…</pre>
<div class="free">Material de aula, comprovantes e documentos de aluno vão em bucket <b>privado</b>. Quem copia um link assinado só o usa até ele expirar.</div>`},
{t:'Fotos do Storage com next/image', h:`
<p>A URL pública de um arquivo é de outro endereço (o do Supabase). Para o <code>&lt;Image&gt;</code> aceitar, libere esse endereço no <code>next.config.ts</code>, o mais estreito possível:</p>
<pre class="t">const supabase = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!);

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [new URL(\`\${supabase.origin}/storage/v1/object/public/**\`)],
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",   // Supabase local
  },
};</pre>
<pre class="t">const { data } = supabase.storage.from("fotos").getPublicUrl(\`\${perfil.id}/foto\`);
&lt;Image src={data.publicUrl} alt={"Foto de " + perfil.nome} width={128} height={128} /&gt;</pre>
<div class="cards">
<div class="card"><b>Sem remotePatterns</b>O Next recusa: <i>hostname "…" is not configured under images</i>. Nunca libere <code>hostname: "**"</code>: qualquer site poderia usar o seu servidor para baixar e converter imagens.</div>
<div class="card"><b>IP local</b>No Next 16, imagens de <code>127.0.0.1</code> são bloqueadas por segurança. A linha <code>dangerouslyAllowLocalIP</code> libera só no <code>npm run dev</code>; em produção o Supabase tem endereço público.</div>
<div class="card"><b>Arquivo privado</b>URL assinada muda a cada pedido e expira: para essas, use <code>&lt;a&gt;</code> (PDF) ou <code>unoptimized</code> na imagem.</div>
</div>`},
{t:'Políticas em storage.objects', h:`
<p>Cada operação do Storage vira um comando na tabela <code>storage.objects</code>:</p>
<table class="cmp"><tr><th>Operação</th><th>Comando</th><th>Precisa de</th></tr>
<tr><td><code>upload</code></td><td>insert</td><td>política de insert</td></tr>
<tr><td><code>upload</code> com <code>upsert: true</code></td><td>insert ou update</td><td>insert, select e update</td></tr>
<tr><td><code>list</code>, <code>download</code>, <code>createSignedUrl</code></td><td>select</td><td>política de select</td></tr>
<tr><td><code>remove</code></td><td>delete</td><td>política de delete</td></tr></table>
<pre class="t">create policy "professor envia materiais das suas turmas" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'materiais'
    and exists (select 1 from public.turmas t
                where t.id::text = (storage.foldername(name))[1]     -- "1/plano.pdf" → "1"
                  and t.professor_id = (select auth.uid()))
  );</pre>
<div class="free"><code>storage.foldername(name)</code> devolve as pastas como array (começa em 1). Também existem <code>storage.filename</code> e <code>storage.extension</code>.</div>`},
{t:'Enviar e listar', h:`
<p>O <b>upload</b> sai do navegador, direto para o Storage, com a sessão do usuário: o arquivo não passa pelo servidor do Next.</p>
<pre class="t">"use client";
const supabase = criarClienteNavegador();
const { error } = await supabase.storage
  .from("materiais")
  .upload(\`\${turmaId}/\${arquivo.name}\`, arquivo, { contentType: arquivo.type });
if (!error) router.refresh();      // a página do servidor lista de novo</pre>
<p>A <b>listagem</b> pode ficar no Server Component:</p>
<pre class="t">const { data: arquivos } = await supabase.storage.from("materiais").list("1");
// [{ name: "plano-de-ensino.pdf", id, created_at, metadata: { size, mimetype } }]</pre>
<table class="cmp"><tr><th>Erro</th><th>Quando</th></tr>
<tr><td><code>new row violates row-level security policy</code></td><td>Nenhuma política de insert aceitou</td></tr>
<tr><td><code>The resource already exists</code></td><td>Já há um arquivo com esse nome (use <code>upsert</code> para substituir)</td></tr>
<tr><td><code>mime type … is not supported</code> / <code>exceeded the maximum allowed size</code></td><td>O bucket recusou o tipo ou o tamanho</td></tr></table>`},
{t:'Experimente o Storage', rota:'/', h:`
<p>Um bucket de teste aceita só PNG até 200 KB e cada usuário escreve na pasta com o próprio id. Escolha arquivos e veja na aba <b>Rede</b> as chamadas a <code>/storage/v1</code> e na aba <b>Banco</b> a tabela <code>storage.objects</code>.</p>`,
arq:[{n:'app/page.tsx', c:`import { criarClienteServidor } from "@/lib/supabase/server";
import { entrarComo } from "./entrar-como";
import { Envio } from "./Envio";

export default async function Pagina() {
  const supabase = await criarClienteServidor();
  const { data: { user } } = await supabase.auth.getUser();
  ${BOTAO_ENTRAR('Ana', 'ana@profjon.com.br')}
  const { data: arquivos } = await supabase.storage.from("teste").list(user.id);
  return (
    <main className="max-w-md space-y-3 p-8">
      <h1 className="text-xl font-bold">Arquivos da Ana</h1>
      <ul className="text-sm">{arquivos?.map((a) => <li key={a.name}>{a.name} · {String(a.metadata?.size ?? "")} bytes</li>)}</ul>
      <Envio pasta={user.id} />
    </main>
  );
}
`},{n:'app/entrar-como.ts', c:ENTRAR_COMO},{n:'app/Envio.tsx', c:`"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { criarClienteNavegador } from "@/lib/supabase/client";

export function Envio({ pasta }: { pasta: string }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  async function enviar(f: File, outraPasta = false) {
    const destino = (outraPasta ? "b0000000-0000-4000-8000-000000000001" : pasta) + "/" + f.name;
    const { error } = await criarClienteNavegador().storage.from("teste").upload(destino, f, { contentType: f.type });
    setMsg(error ? "Erro: " + error.message : "Enviado para " + destino);
    router.refresh();
  }
  return (
    <div className="space-y-2 text-sm">
      <label className="block">Na minha pasta: <input type="file" onChange={(e) => e.target.files?.[0] && enviar(e.target.files[0])} /></label>
      <label className="block">Na pasta do Jonas: <input type="file" onChange={(e) => e.target.files?.[0] && enviar(e.target.files[0], true)} /></label>
      <p>{msg}</p>
    </div>
  );
}
`},{n:'supabase/migrations/0008_teste.sql', c:`insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('teste', 'teste', false, 204800, array['image/png']);

create policy "cada um na sua pasta" on storage.objects for all to authenticated
  using (bucket_id = 'teste' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'teste' and (storage.foldername(name))[1] = (select auth.uid())::text);
`}].concat(ARQS(Object.assign({}, MIGS_U6, {'lib/supabase/server.ts':SUPA_SERVER, 'lib/supabase/client.ts':SUPA_CLIENT, 'types/database.ts':DB22, '.env.local':ENV_SUPA, 'app/layout.tsx':LAYOUT, 'app/globals.css':CSS})))},
{t:'Realtime: o banco avisa o navegador', h:`
<p>O Realtime escuta as mudanças do PostgreSQL e as entrega por WebSocket a quem assinou. Dois passos:</p>
<pre class="t">-- 1. Na migration: a tabela entra na publicação do Realtime
alter publication supabase_realtime add table avisos;</pre>
<pre class="t">// 2. No Client Component: assine o canal
const canal = supabase
  .channel("avisos-da-turma")
  .on("postgres_changes",
      { event: "INSERT", schema: "public", table: "avisos" },   // INSERT | UPDATE | DELETE | *
      (payload) =&gt; setAvisos((a) =&gt; [...a, payload.new as Aviso]))
  .subscribe();</pre>
<div class="cards">
<div class="card"><b>Respeita o RLS</b>Cada assinante só recebe as linhas que poderia ler com um <code>select</code>. O aviso da turma 4 não chega para a Ana.</div>
<div class="card"><b>Filtro</b><code>filter: "turma_id=eq.1"</code> limita no servidor, antes de enviar.</div>
<div class="card"><b>payload</b><code>new</code> (insert/update), <code>old</code> (update/delete: com RLS, só a chave primária), <code>eventType</code>, <code>commit_timestamp</code>.</div>
</div>`},
{t:'Limpe a assinatura', h:`
<pre class="t">useEffect(() =&gt; {
  const supabase = criarClienteNavegador();
  const canal = supabase.channel("avisos-da-turma").on(/* … */).subscribe();
  return () =&gt; {
    supabase.removeChannel(canal);   // sem isto, cada visita abre mais uma assinatura
  };
}, []);</pre>
<div class="cards">
<div class="card"><b>Servidor entrega, cliente acompanha</b>A página (servidor) busca a lista inicial e passa por props; o componente cliente só acrescenta as novidades.</div>
<div class="card"><b>Quando não usar</b>Dados que mudam pouco ficam melhor com <code>revalidatePath</code> depois da action. Realtime é para o que outra pessoa muda enquanto você olha: mural, chat, presença, placar.</div>
</div>`},
{t:'Experimente o Realtime', rota:'/', h:`
<p>A página mostra os avisos da turma 1 e assina o canal. Na aba <b>Banco</b>, rode o insert abaixo: o aviso aparece sem recarregar. Na aba <b>Rede</b>, veja a conexão <code>ws</code> e cada evento.</p>
<pre class="t">insert into avisos (turma_id, titulo, criado_por)
values (1, 'Laboratório aberto amanhã', 'b0000000-0000-4000-8000-000000000001');</pre>`,
arq:[{n:'app/page.tsx', c:`import { criarClienteServidor } from "@/lib/supabase/server";
import { AvisosAoVivo } from "@/components/AvisosAoVivo";
import { entrarComo } from "./entrar-como";

export default async function Pagina() {
  const supabase = await criarClienteServidor();
  const { data: { user } } = await supabase.auth.getUser();
  ${BOTAO_ENTRAR('Ana', 'ana@profjon.com.br')}
  const { data } = await supabase.from("avisos").select("id, turma_id, titulo").order("id");
  return <main className="max-w-md space-y-3 p-8"><h1 className="text-xl font-bold">Avisos da Ana</h1><AvisosAoVivo iniciais={data ?? []} /></main>;
}
`},{n:'app/entrar-como.ts', c:ENTRAR_COMO},{n:'components/AvisosAoVivo.tsx', c:AVISOS_VIVO_SOL},{n:'supabase/migrations/0008_realtime.sql', c:MIG22_RT}].concat(ARQS(Object.assign({}, MIGS_U6, {'lib/supabase/server.ts':SUPA_SERVER, 'lib/supabase/client.ts':SUPA_CLIENT, 'types/database.ts':DB22, '.env.local':ENV_SUPA, 'app/layout.tsx':LAYOUT, 'app/globals.css':CSS})))},
{t:'Gráficos com Recharts', h:`
<p>O Recharts monta gráficos com componentes React que desenham SVG. Como mede o espaço e responde ao mouse, roda no navegador: o componente do gráfico leva <code>"use client"</code> e recebe os dados prontos do servidor.</p>
<pre class="t">npm install recharts</pre>
<pre class="t">&lt;ResponsiveContainer width="100%" height="100%"&gt;   {/* o pai precisa ter altura */}
  &lt;BarChart data={[{ aluno: "Ana", media: 7.8 }, { aluno: "Bruno", media: 5.8 }]}&gt;
    &lt;XAxis dataKey="aluno" /&gt;
    &lt;YAxis domain={[0, 10]} /&gt;
    &lt;Tooltip /&gt;
    &lt;ReferenceLine y={7} label="Aprovação" /&gt;
    &lt;Bar dataKey="media" fill="#2563eb" /&gt;
  &lt;/BarChart&gt;
&lt;/ResponsiveContainer&gt;</pre>
<table class="cmp"><tr><th>Para mostrar</th><th>Use</th></tr>
<tr><td>Comparar valores (média por aluno)</td><td><code>BarChart</code> + <code>Bar</code></td></tr>
<tr><td>Evolução no tempo (P1 → P2, frequência por semana)</td><td><code>LineChart</code> + <code>Line</code></td></tr>
<tr><td>Partes de um total (situação da turma)</td><td>Barras empilhadas (<code>stackId</code>) ou <code>PieChart</code></td></tr></table>`},
{t:'Experimente o Recharts', rota:'/', h:`
<p>Mude o <code>stackId</code>, troque <code>BarChart</code> por <code>LineChart</code> e <code>Bar</code> por <code>Line</code>, ou acrescente <code>&lt;Legend /&gt;</code>.</p>`,
arq:[{n:'app/page.tsx', c:`import { Grafico } from "./Grafico";

// Os dados vêm do servidor (aqui fixos); o gráfico é cliente
const dados = [
  { prova: "P1", Ana: 8.5, Bruno: 5, Heitor: 4 },
  { prova: "P2", Ana: 7, Bruno: 6.5, Heitor: 5 },
];

export default function Pagina() {
  return <main className="max-w-2xl space-y-3 p-8"><h1 className="text-xl font-bold">Turma 1 · Algoritmos</h1><Grafico dados={dados} /></main>;
}
`},{n:'app/Grafico.tsx', c:`"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function Grafico({ dados }: { dados: Record<string, string | number>[] }) {
  return (
    <div style={{ height: 300 }} className="rounded-xl bg-white p-4 shadow-sm">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={dados}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="prova" />
          <YAxis domain={[0, 10]} />
          <Tooltip />
          <Legend />
          <Bar dataKey="Ana" fill="#2563eb" />
          <Bar dataKey="Bruno" fill="#f59e0b" />
          <Bar dataKey="Heitor" fill="#dc2626" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
`},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Juntando as peças', h:`
<table class="cmp"><tr><th>Recurso</th><th>Servidor</th><th>Cliente</th><th>Banco</th></tr>
<tr><td>Materiais</td><td>Lista e assina URLs</td><td>Envia o arquivo</td><td>Bucket privado + políticas por turma</td></tr>
<tr><td>Avisos ao vivo</td><td>Lista inicial</td><td>Assina o canal</td><td>Publicação + RLS de avisos</td></tr>
<tr><td>Desempenho</td><td>Busca e agrupa as médias</td><td>Desenha o gráfico</td><td>View <code>boletim</code> com <code>security_invoker</code></td></tr></table>
<div class="free">Em todos, quem decide o que cada pessoa vê é o mesmo RLS da aula 21. Nenhuma tela usa a chave secreta.</div>`}
],
resumo:['Buckets agrupam arquivos com regras próprias (público/privado, tamanho, tipos); o nome do objeto inclui as pastas.','Permissões do Storage são políticas em <code>storage.objects</code>; <code>storage.foldername(name)</code> ajuda a amarrar pastas a turmas ou usuários.','Upload sai do navegador com a sessão; listagem e URLs assinadas ficam no servidor.','Bucket privado entrega arquivos por <code>createSignedUrl</code>, que expira; público usa <code>getPublicUrl</code>.','Realtime: a tabela entra na publicação <code>supabase_realtime</code> e o cliente assina <code>postgres_changes</code>, respeitando o RLS.','Sempre <code>removeChannel</code> na limpeza do <code>useEffect</code>.','Recharts desenha em Client Components; o servidor prepara os dados.'],
oficinaIntro:`<p>O projeto continua da aula 21, já com as páginas <code>/professor/materiais</code>, <code>/avisos</code> e <code>/professor/desempenho</code>. Escreva a migration <code>0008_materiais.sql</code> e complete os componentes. Senha de todos: <code>portal123</code> (<code>jonas@</code> leciona a turma 1, <code>carla.melo@</code> a turma 2; <code>ana@</code> está nas turmas 1, 2 e 3; <code>carla@</code> só na 2).</p>`,
oficina:{rota:'/', abrir:'supabase/migrations/0008_materiais.sql', arquivos:Object.assign({}, OF22_BASE, {'supabase/migrations/0008_materiais.sql':MIG22_INI, 'components/EnviarMaterial.tsx':ENVIAR_MAT_INI, 'app/(private)/aluno/materiais/page.tsx':PAG_MAT_ALUNO_INI, 'components/AvisosAoVivo.tsx':AVISOS_VIVO_INI, 'components/GraficoMedias.tsx':GRAFICO_INI}),
sol:OF22_SOL},
pratica:[
{t:'Crie o bucket de materiais', d:'Na migration, insira em <code>storage.buckets</code> o bucket <code>materiais</code>: <b>privado</b>, limite de 10 MB (<code>10485760</code>) e só <code>application/pdf</code>.', obs:'Confira na aba Banco: <code>select * from storage.buckets</code>.',
check: async t => { const b = await t.sql("select public, file_size_limit::int as lim, allowed_mime_types as tipos from storage.buckets where id = 'materiais'"); return t.ok(b[0] && b[0].public === false && b[0].lim === 10485760 && JSON.stringify(b[0].tipos) === '["application/pdf"]', b[0] ? 'O bucket existe, mas confira público/limite/tipos: ' + JSON.stringify(b[0]) : 'Ainda não há bucket materiais.'); }},
{t:'Quem participa da turma lê os materiais', d:'Crie <code>public.participa(p_turma text)</code> (<code>stable security definer set search_path = \'\'</code>): verdadeiro se a turma com aquele id tem o usuário como professor, se ele é coordenador ou se é aluno matriculado nela. Depois, a política de <code>select</code> em <code>storage.objects</code> para o bucket <code>materiais</code> usando <code>(storage.foldername(name))[1]</code>.', obs:'A pasta é texto: compare com <code>t.id::text</code>.',
check: async t => { const pre = await t.sqlComo('service_role', "insert into storage.objects (bucket_id, name) values ('materiais', '1/teste-a.pdf'), ('materiais', '2/teste-b.pdf') on conflict do nothing").then(() => true, () => false); if (!pre) return t.ok(false, 'Crie o bucket materiais primeiro (tarefa 1).'); const ve = async e => (await t.sqlComo(e, "select name from storage.objects where bucket_id = 'materiais' and name like '%/teste-%' order by name").catch(x => [{ name: 'erro: ' + x.message }])).map(r => r.name).join(','); const r = { carla: await ve('carla@profjon.com.br'), jonas: await ve('jonas@profjon.com.br'), coord: await ve('coordenacao@profjon.com.br'), anon: await ve(null) }; await t.sqlComo('service_role', "delete from storage.objects where bucket_id = 'materiais' and name like '%/teste-%'"); return t.ok(r.carla === '2/teste-b.pdf' && r.jonas === '1/teste-a.pdf' && r.coord === '1/teste-a.pdf,2/teste-b.pdf' && r.anon === '', 'Carla Dias vê só o da turma 2, Jonas só o da 1, coordenação os dois, visitante nenhum (veio ' + JSON.stringify(r) + ').'); }},
{t:'Só o professor da turma envia', d:'Políticas de <code>insert</code> e de <code>delete</code> em <code>storage.objects</code> para o bucket <code>materiais</code>: a pasta precisa ser de uma turma cujo <code>professor_id</code> é <code>(select auth.uid())</code>.', obs:'Um aluno, ou um professor em outra turma, recebe 42501.',
check: async t => { const ins = (e, n) => t.sqlComo(e, "insert into storage.objects (bucket_id, name) values ('materiais', $1)", [n]).then(() => 'ok', x => x.code || x.message); const r = { jonas1: await ins('jonas@profjon.com.br', '1/teste-envio.pdf'), jonas2: await ins('jonas@profjon.com.br', '2/teste-envio.pdf'), ana: await ins('ana@profjon.com.br', '1/teste-aluna.pdf') }; const apaga = await t.sqlComo('carla.melo@profjon.com.br', "delete from storage.objects where name = '1/teste-envio.pdf' returning name").catch(() => []); await t.sqlComo('service_role', "delete from storage.objects where bucket_id = 'materiais' and name like '%/teste-%'"); return t.ok(r.jonas1 === 'ok' && r.jonas2 === '42501' && r.ana === '42501' && apaga.length === 0, 'Jonas envia na pasta 1, mas não na 2; Ana não envia; Carla Melo não apaga o arquivo da turma 1 (veio ' + JSON.stringify(r) + ').'); }},
{t:'Envie o PDF pela tela', d:'Em <code>components/EnviarMaterial.tsx</code>, envie com <code>criarClienteNavegador().storage.from("materiais").upload(...)</code> no caminho <code>`${turmaId}/${arquivo.name}`</code>. Mostre o erro em <code>mensagem</code> ou chame <code>router.refresh()</code>.', obs:'Entre como Jonas, abra /professor/materiais e escolha um PDF. Tente também uma imagem: o bucket recusa.',
check: async t => { if (!/\.upload\(/.test(t.fonte('components/EnviarMaterial.tsx'))) return t.ok(false, 'Use .upload() no componente.'); await t.entrar('jonas@profjon.com.br'); await t.ir('/professor/materiais'); await t.esperar(() => t.$('#arquivo-1'), 5000); await t.arquivo('#arquivo-1', 'plano-de-ensino.pdf', '%PDF-1.4 plano', 'application/pdf'); const ok = await t.esperar(() => t.$$('li.material').some(l => /plano-de-ensino\.pdf/.test(l.textContent)), 5000); if (!ok) return t.ok(false, 'O arquivo não apareceu na lista da turma 1: ' + (t.$('.mensagem') || {}).textContent); await t.arquivo('#arquivo-1', 'foto.png', 'png', 'image/png'); const rec = await t.esperar(() => /mime|Erro/i.test(t.$('.mensagem').textContent), 4000); return t.ok(rec, 'Uma imagem deve ser recusada pelo bucket, com a mensagem de erro na tela.'); }},
{t:'Links assinados para o aluno', d:'Em <code>/aluno/materiais</code>, troque o <code>"#"</code> por <code>createSignedUrl(`${m.turma_id}/${a.name}`, 60 * 10)</code> e use <code>data?.signedUrl</code>.', obs:'O bucket é privado: sem a assinatura o link não abre.',
check: async t => { if (!/createSignedUrl/.test(t.fonte('app/(private)/aluno/materiais/page.tsx'))) return t.ok(false, 'Use createSignedUrl na página do aluno.'); await t.entrar('carla.melo@profjon.com.br'); await t.ir('/professor/materiais'); await t.esperar(() => t.$('#arquivo-2'), 5000); await t.arquivo('#arquivo-2', 'lista-1.pdf', '%PDF-1.4 lista', 'application/pdf'); await t.esperar(() => t.$$('li.material').some(l => /lista-1/.test(l.textContent)), 5000); await t.entrar('carla@profjon.com.br'); await t.ir('/aluno/materiais'); await t.esperar(() => t.$$('a.material').length > 0, 5000); const l = t.$$('a.material'); return t.ok(l.length === 1 && /lista-1\.pdf/.test(l[0].textContent) && /^blob:|token=/.test(l[0].getAttribute('href')), 'Carla Dias deve ver lista-1.pdf (turma 2) com um link assinado (veio ' + l.map(a => a.textContent + ' → ' + a.getAttribute('href')).join(', ') + ').'); }},
{t:'Avisos ao vivo', d:'Acrescente à migration <code>alter publication supabase_realtime add table avisos;</code>. Em <code>AvisosAoVivo</code>, assine <code>postgres_changes</code> com <code>event: "INSERT"</code> na tabela <code>avisos</code>, acrescente <code>payload.new</code> à lista e chame <code>removeChannel</code> na limpeza.', obs:'Entre como Ana, abra /avisos e, na aba Banco, insira um aviso na turma 1.',
check: async t => { const pub = await t.sql("select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'avisos'"); if (!pub.length) return t.ok(false, 'A tabela avisos não está na publicação supabase_realtime.'); if (!/removeChannel/.test(t.fonte('components/AvisosAoVivo.tsx'))) return t.ok(false, 'Saia do canal na limpeza do useEffect (removeChannel).'); await t.entrar('ana@profjon.com.br'); await t.ir('/avisos'); await t.esperar(() => t.$$('li.aviso').length > 0, 5000); const n0 = t.$$('li.aviso').length; await t.espera(400); await t.sqlComo('jonas@profjon.com.br', "insert into avisos (turma_id, titulo) values (1, 'Aula extra no sábado')"); await t.sqlComo('coordenacao@profjon.com.br', "insert into avisos (turma_id, titulo) values (4, 'Aviso só da turma 4')"); const chegou = await t.esperar(() => /Aula extra no sábado/.test(t.texto()), 4000); await t.espera(500); const vazou = /turma 4/.test(t.texto()); const n1 = t.$$('li.aviso').length; await t.sqlComo('service_role', "delete from avisos where titulo in ('Aula extra no sábado', 'Aviso só da turma 4')"); return t.ok(chegou && !vazou && n1 === n0 + 1, chegou ? 'O aviso da turma 4 não deveria chegar para a Ana (RLS).' : 'O aviso novo não apareceu sem recarregar a página.'); }},
{t:'Gráfico de desempenho', d:'Em <code>components/GraficoMedias.tsx</code>, desenhe um <code>BarChart</code> do Recharts com <code>XAxis dataKey="aluno"</code>, <code>YAxis domain={[0, 10]}</code>, uma <code>ReferenceLine y={7}</code> e <code>Bar dataKey="media"</code>, dentro de um <code>ResponsiveContainer</code> num <code>div</code> com altura.', obs:'Entre como Jonas e abra /professor/desempenho: três barras, uma por aluno da turma 1.',
check: async t => { if (!/from ["']recharts["']/.test(t.fonte('components/GraficoMedias.tsx'))) return t.ok(false, 'Importe os componentes de "recharts".'); await t.entrar('jonas@profjon.com.br'); await t.ir('/professor/desempenho'); const ok = await t.esperar(() => t.$('svg.recharts-surface') && t.$$('.recharts-bar-rectangle').length >= 3, 8000); const n = t.$$('.recharts-bar-rectangle').length; return t.ok(ok && n === 3 && !!t.$('.recharts-reference-line'), 'Esperava um gráfico com 3 barras (Ana, Bruno, Heitor) e a linha de referência (veio ' + n + ' barras).'); }}
],
quiz:[
{q:'Onde ficam as permissões dos arquivos do Supabase Storage?', ops:['No .env.local','Em políticas de RLS na tabela storage.objects','No next.config.ts','No navegador'], ok:1, exp:'Os metadados de cada arquivo são linhas de storage.objects; as políticas decidem quem lê, envia e apaga.'},
{q:'Para entregar um PDF de um bucket privado ao aluno, o servidor usa:', ops:['getPublicUrl','createSignedUrl, que gera um link que expira','A chave secreta no navegador','Um iframe'], ok:1, exp:'O link assinado só funciona por um tempo e foi gerado para quem passou na política de select.'},
{q:'O nome <code>2/lista-1.pdf</code>: o que <code>(storage.foldername(name))[1]</code> devolve?', ops:['lista-1.pdf','2','pdf','materiais'], ok:1, exp:'foldername devolve as pastas; a primeira é "2", o id da turma.'},
{q:'Um <code>upload</code> com <code>upsert: true</code> que substitui um arquivo existente precisa de quais políticas?', ops:['Só insert','insert, select e update','Só delete','Nenhuma'], ok:1, exp:'Substituir é um update; o Storage também precisa ler a linha existente.'},
{q:'O que falta se o componente assina <code>postgres_changes</code> e nada chega?', ops:['Instalar o Recharts','Pôr a tabela na publicação supabase_realtime','Usar a chave secreta','Trocar para Server Component'], ok:1, exp:'O Realtime só transmite tabelas da publicação.'},
{q:'A Ana assina os inserts de <code>avisos</code>. A coordenação publica um aviso numa turma em que ela não está. O que acontece?', ops:['Chega para ela','Não chega: o Realtime respeita o RLS de avisos','Dá erro na tela','A página recarrega'], ok:1, exp:'Cada evento só é entregue a quem poderia ler a linha.'},
{q:'Por que <code>return () =&gt; supabase.removeChannel(canal)</code> no useEffect?', ops:['Para o gráfico aparecer','Para fechar a assinatura ao sair da página e não acumular conexões','Para limpar os cookies','Não faz diferença'], ok:1, exp:'Sem a limpeza, cada visita deixa uma assinatura aberta.'},
{q:'Por que o componente do Recharts é <code>"use client"</code>?', ops:['Porque busca no banco','Porque mede o espaço, desenha no navegador e responde ao mouse','Porque usa cookies','Não precisa'], ok:1, exp:'O servidor busca e prepara os dados; o gráfico é interativo e precisa do navegador.'}
],
prog:[
{t:'Aviso apagado some ao vivo', enun:'Faça o mural também reagir a <code>DELETE</code>: quando um aviso for apagado, ele sai da lista sem recarregar. Teste com os dois botões.', dica:'Um segundo <code>.on("postgres_changes", { event: "DELETE", ... }, (p) =&gt; ...)</code> no mesmo canal. No delete, <code>p.old.id</code> traz a chave primária.',
coment:'Com RLS ligado, o <code>old</code> de um DELETE traz só a chave primária: o Realtime não manda o conteúdo de uma linha que já não pode ser conferida. Por isso o filtro usa só o <code>id</code>.',
arq:[{n:'components/AvisosAoVivo.tsx', c:AVISOS_VIVO_DEL},{n:'app/page.tsx', c:PAG_EX22_A},{n:'app/entrar-como.ts', c:ENTRAR_COMO},{n:'app/actions.ts', c:ACOES_AVISOS22},{n:'supabase/migrations/0008_realtime.sql', c:MIG22_RT}].concat(ARQS(Object.assign({}, MIGS_U6, {'lib/supabase/server.ts':SUPA_SERVER, 'lib/supabase/client.ts':SUPA_CLIENT, 'types/database.ts':DB22, '.env.local':ENV_SUPA, 'app/layout.tsx':LAYOUT, 'app/globals.css':CSS})))},
{t:'Situação de cada turma', enun:'Monte um gráfico de barras empilhadas com quantos alunos de cada turma estão aprovados, em recuperação e reprovados, usando <code>situacaoFinal</code> e <code>percentualFrequencia</code> de <code>utils/notas.ts</code> (20 aulas no semestre).', dica:'Agrupe num <code>Map</code> por disciplina, some <code>linha[situacaoFinal(media, freq)]++</code> e passe <code>[...mapa.values()]</code> ao gráfico. Três <code>&lt;Bar stackId="s"&gt;</code>.',
coment:'A regra de situação continua num lugar só (utils). Na aula 23 ela vai para um service com testes.',
arq:[{n:'app/page.tsx', c:PAG_EX22_B},{n:'components/GraficoSituacao.tsx', c:GRAF_SITUACAO},{n:'utils/notas.ts', c:UTIL_NOTAS},{n:'lib/supabase/admin.ts', c:SUPA_ADMIN},{n:'types/database.ts', c:DB22},{n:'.env.local', c:ENV_SUPA_ADMIN},{n:'supabase/migrations/0001_academico.sql', c:MIG_ACADEMICO},{n:'supabase/migrations/0002_views.sql', c:VIEWS_ACADEMICO},{n:'supabase/seed.sql', c:SEED},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]}
],
desafio:{titulo:'Foto de perfil', rota:'/perfil/foto', abrir:'supabase/migrations/0009_fotos.sql',
enun:`<p>Cada usuário pode ter uma foto de perfil. Em <code>0009_fotos.sql</code>, crie o bucket <code>fotos</code>: <b>público</b>, até 1 MB (<code>1048576</code>), só <code>image/png</code> e <code>image/jpeg</code>. A foto fica em <code>&lt;id do usuário&gt;/foto</code>.</p>
<p><b>Políticas</b>: logados listam as fotos; cada um envia e troca (<code>upsert</code>) só na própria pasta.</p>
<p><b>Tela</b> <code>/perfil/foto</code>: mostra a foto com <code>&lt;Image id="foto"&gt;</code> de <code>next/image</code> e a URL pública (ou <code>p#sem-foto</code>). O <code>next.config.ts</code> já libera o endereço do Storage em <code>remotePatterns</code>, um <code>input#foto-arquivo</code> que envia com <code>upsert: true</code> e o erro em <code>p#erro-foto</code>.</p>`,
arquivos:Object.assign({}, D22_BASE, {'supabase/migrations/0009_fotos.sql':`-- Desafio: bucket de fotos de perfil e políticas\n`, 'app/(private)/perfil/foto/page.tsx':PAG_FOTO_INI}),
sol:Object.assign({}, D22_BASE, {'supabase/migrations/0009_fotos.sql':MIG22_FOTOS, 'app/(private)/perfil/foto/page.tsx':PAG_FOTO, 'components/EnviarFoto.tsx':ENVIAR_FOTO}),
req:[
{t:'Bucket público com limites', check: async t => { const b = await t.sql("select public, file_size_limit::int as lim, allowed_mime_types as tipos from storage.buckets where id = 'fotos'"); return t.ok(b[0] && b[0].public === true && b[0].lim === 1048576 && [...(b[0].tipos || [])].sort().join(',') === 'image/jpeg,image/png', b[0] ? 'Confira público, limite e tipos: ' + JSON.stringify(b[0]) : 'Crie o bucket fotos.'); }},
{t:'Cada um envia só na própria pasta', check: async t => { const ins = (e, n) => t.sqlComo(e, "insert into storage.objects (bucket_id, name) values ('fotos', $1)", [n]).then(() => 'ok', x => x.code || x.message); const r = { propria: await ins('ana@profjon.com.br', 'a0000000-0000-4000-8000-000000000001' + '/teste-1'), alheia: await ins('ana@profjon.com.br', 'b0000000-0000-4000-8000-000000000001' + '/teste-1'), anon: await ins(null, 'a0000000-0000-4000-8000-000000000001' + '/teste-2') }; await t.sqlComo('service_role', "delete from storage.objects where bucket_id = 'fotos' and name like '%/teste-%'"); return t.ok(r.propria === 'ok' && r.alheia === '42501' && r.anon === '42501', 'Ana envia na pasta dela; na do Jonas e como visitante, 42501 (veio ' + JSON.stringify(r) + ').'); }},
{t:'Cada um troca só a própria foto', check: async t => { const pre = await t.sqlComo('service_role', "insert into storage.objects (bucket_id, name) values ('fotos', $1), ('fotos', $2) on conflict do nothing", ['a0000000-0000-4000-8000-000000000001' + '/teste-troca', 'b0000000-0000-4000-8000-000000000001' + '/teste-troca']).then(() => true, () => false); if (!pre) return t.ok(false, 'Crie o bucket fotos primeiro.'); const r = await t.sqlComo('ana@profjon.com.br', "update storage.objects set metadata = '{\"v\": 2}' where bucket_id = 'fotos' and name like '%/teste-troca' returning name").catch(e => [{ name: 'erro ' + e.message }]); await t.sqlComo('service_role', "delete from storage.objects where bucket_id = 'fotos' and name like '%/teste-%'"); return t.ok(r.length === 1 && r[0].name === 'a0000000-0000-4000-8000-000000000001' + '/teste-troca', 'O update da Ana deve alterar só a foto dela (veio ' + JSON.stringify(r) + ').'); }},
{t:'A tela envia e mostra a foto', check: async t => { await t.entrar('ana@profjon.com.br'); await t.ir('/perfil/foto'); await t.esperar(() => t.$('#foto-arquivo'), 5000); if (!t.$('#sem-foto') && !t.$('#foto')) return t.ok(false, 'Mostre img#foto ou p#sem-foto.'); await t.arquivo('#foto-arquivo', 'eu.png', 'png-1', 'image/png'); const a = await t.esperar(() => t.$('img#foto'), 5000); if (!a) return t.ok(false, 'Depois do envio, img#foto deve aparecer: ' + ((t.$('#erro-foto') || {}).textContent || '')); await t.arquivo('#foto-arquivo', 'eu2.jpg', 'jpg-2', 'image/jpeg'); await t.espera(1500); const erro = (t.$('#erro-foto') || {}).textContent || ''; return t.ok(!erro && /^blob:|\/fotos\//.test(t.$('img#foto').getAttribute('src')), 'Trocar a foto (upsert) não deve dar erro: ' + erro); }},
{t:'Arquivos errados são recusados', check: async t => { if (!t.$('#foto-arquivo')) { await t.entrar('ana@profjon.com.br'); await t.ir('/perfil/foto'); await t.esperar(() => t.$('#foto-arquivo'), 5000); } await t.arquivo('#foto-arquivo', 'notas.txt', 'texto', 'text/plain'); const tipo = await t.esperar(() => /mime|Não foi/i.test((t.$('#erro-foto') || {}).textContent || ''), 4000); await t.arquivo('#foto-arquivo', 'grande.png', 'x'.repeat(1100000), 'image/png'); await t.espera(300); const grande = await t.esperar(() => /maximum|tamanho|Não foi/i.test((t.$('#erro-foto') || {}).textContent || '') && !/mime/.test(t.$('#erro-foto').textContent), 4000); return t.ok(tipo && grande, 'Um .txt e uma imagem de mais de 1 MB devem mostrar o erro em #erro-foto.'); }}
]},
projeto:{versao:'V8.0 · etapa 1',
intro:`<p>Começa a <b>V8.0</b>: materiais de aula no Storage, mural de avisos ao vivo e gráficos de desempenho. Tudo com o RLS das aulas 18 a 21.</p>`,
lab:{rota:'/', arquivos:ARQS({'src/components/EnviarMaterial.tsx':ENVIAR_MAT_SOL, 'src/app/(private)/professor/materiais/page.tsx':PAG_MAT_PROF, 'src/app/(private)/aluno/materiais/page.tsx':PAG_MAT_ALUNO_SOL, 'src/components/AvisosAoVivo.tsx':AVISOS_VIVO_SOL, 'src/app/(private)/avisos/page.tsx':PAG_AVISOS22, 'src/components/GraficoMedias.tsx':GRAFICO_SOL, 'src/app/(private)/professor/desempenho/page.tsx':PAG_DESEMPENHO, 'src/types/database.ts':DB22, 'src/utils/notas.ts':UTIL_NOTAS, 'src/lib/supabase/server.ts':SUPA_SERVER, 'src/lib/supabase/client.ts':SUPA_CLIENT, 'src/lib/supabase/proxy.ts':SUPA_PROXY, 'src/proxy.ts':PROXY20, 'src/lib/perfil.ts':LIB_PERFIL(true), 'src/app/actions/auth.ts':ACOES_AUTH, 'src/components/FormAuth.tsx':FORM_AUTH, 'src/app/page.tsx':INICIO20, 'src/app/entrar/page.tsx':PAG_ENTRAR, 'src/app/(private)/aluno/page.tsx':AREA_PAGE('aluno', 'Área do aluno'), 'src/app/(private)/professor/page.tsx':NOTAS_PROF21, '.env.local':ENV_SUPA}).concat(ARQS(MIGS_U6))},
passos:[
{t:'Bucket, políticas e Realtime', cmd:`npx supabase migration new materiais`, arq:[{n:'supabase/migrations/<data>_materiais.sql', c:MIG22}], depois:'<p>Rode <code>npx supabase db reset</code> e <code>npm run tipos</code> (a função <code>participa</code> aparece nos tipos). No Studio, <b>Storage</b> mostra o bucket <code>materiais</code>.</p>'},
{t:'Envio de materiais (professor)', arq:[{n:'src/components/EnviarMaterial.tsx', c:ENVIAR_MAT_SOL},{n:'src/app/(private)/professor/materiais/page.tsx', c:PAG_MAT_PROF}]},
{t:'Materiais com link assinado (aluno)', arq:[{n:'src/app/(private)/aluno/materiais/page.tsx', c:PAG_MAT_ALUNO_SOL}], depois:'<p>Entre como Jonas, envie um PDF na turma 1; entre como Ana e abra <code>/aluno/materiais</code>. Copie o link, espere 10 minutos e tente de novo: o token expirou.</p>'},
{t:'Mural ao vivo', arq:[{n:'src/components/AvisosAoVivo.tsx', c:AVISOS_VIVO_SOL},{n:'src/app/(private)/avisos/page.tsx', c:PAG_AVISOS22}], depois:'<p>Abra <code>/avisos</code> em duas janelas (Ana numa, Jonas na outra, em aba anônima) e publique pelo SQL Editor do Studio.</p>'},
{t:'Gráficos de desempenho', cmd:`npm install recharts`, arq:[{n:'src/components/GraficoMedias.tsx', c:GRAFICO_SOL},{n:'src/app/(private)/professor/desempenho/page.tsx', c:PAG_DESEMPENHO}]},
{t:'Confira antes de subir', cmd:`npm run lint
npm run build`}
],
checklist:['Bucket <code>materiais</code> privado, 10 MB, só PDF','Função <code>participa</code> e políticas de select, insert e delete por turma','Upload no Client Component com tratamento de erro e <code>router.refresh()</code>','Página do aluno com <code>createSignedUrl</code>','<code>avisos</code> na publicação <code>supabase_realtime</code> e <code>removeChannel</code> na limpeza','Gráfico de médias com Recharts num Client Component','Nenhuma página usa a chave secreta'],
commit:`git add .
git commit -m "Aula 22: materiais no Storage, avisos ao vivo e gráficos de desempenho"
git push`}
});

/* Aula 23 — Arquitetura, refatoração e testes */
const REPO_NOTAS = `import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

export type LinhaNota = { disciplina: string; p1: number | null; p2: number | null; faltas: number };

// O repositório sabe COMO buscar: cliente, tabela, colunas. Nenhuma regra de negócio aqui.
export interface RepositorioNotas {
  notasDoAluno(): Promise<LinhaNota[]>;
}

const numero = (v: number | null) => (v === null ? null : Number(v));

export function criarRepositorioNotas(supabase: SupabaseClient<Database>): RepositorioNotas {
  return {
    async notasDoAluno() {
      // O RLS filtra pelo aluno da sessão (aula 21)
      const { data, error } = await supabase.from("boletim").select("disciplina, p1, p2, faltas").order("disciplina");
      if (error) throw new Error("Não foi possível ler as notas: " + error.message);
      return (data ?? []).map((l) => ({ disciplina: l.disciplina ?? "", p1: numero(l.p1), p2: numero(l.p2), faltas: l.faltas ?? 0 }));
    },
  };
}
`;
const REPO_NOTAS_INI = `import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

export type LinhaNota = { disciplina: string; p1: number | null; p2: number | null; faltas: number };

export interface RepositorioNotas {
  notasDoAluno(): Promise<LinhaNota[]>;
}

// TODO (tarefa 3): leve para cá a consulta que hoje está na página do boletim.
export function criarRepositorioNotas(supabase: SupabaseClient<Database>): RepositorioNotas {
  void supabase;
  return {
    async notasDoAluno() {
      throw new Error("criarRepositorioNotas ainda não foi implementado");
    },
  };
}
`;
const SERV_BOLETIM = `import { percentualFrequencia, situacaoFinal, type Situacao } from "@/utils/notas";
import type { LinhaNota, RepositorioNotas } from "@/repositories/notas";

export const AULAS_NO_SEMESTRE = 20;

export type ItemBoletim = {
  disciplina: string;
  media: number | null;
  frequencia: number;
  situacao: Situacao | "em-andamento";
};

// Média das duas provas com uma casa. Sem as duas notas, ainda não há média.
export function calcularMedia(p1: number | null, p2: number | null): number | null {
  if (p1 === null || p2 === null) return null;
  return Math.round(((p1 + p2) / 2) * 10) / 10;
}

// Regra de negócio pura: recebe dados, devolve dados. Não sabe de banco nem de tela.
export function montarBoletim(linhas: LinhaNota[], aulas = AULAS_NO_SEMESTRE): ItemBoletim[] {
  return linhas.map((l) => {
    const media = calcularMedia(l.p1, l.p2);
    const frequencia = percentualFrequencia(aulas - l.faltas, aulas);
    return {
      disciplina: l.disciplina,
      media,
      frequencia,
      situacao: media === null ? "em-andamento" : situacaoFinal(media, frequencia),
    };
  });
}

// O service recebe o repositório pronto (injeção de dependência): nos testes, um falso.
export function criarServicoBoletim(repo: RepositorioNotas) {
  return {
    async doAlunoLogado(): Promise<ItemBoletim[]> {
      return montarBoletim(await repo.notasDoAluno());
    },
  };
}
`;
const SERV_BOLETIM_INI = `import { percentualFrequencia, situacaoFinal, type Situacao } from "@/utils/notas";
import type { LinhaNota, RepositorioNotas } from "@/repositories/notas";

export const AULAS_NO_SEMESTRE = 20;

export type ItemBoletim = {
  disciplina: string;
  media: number | null;
  frequencia: number;
  situacao: Situacao | "em-andamento";
};

// TODO (tarefa 1)
export function calcularMedia(p1: number | null, p2: number | null): number | null {
  void p1; void p2;
  throw new Error("calcularMedia ainda não foi implementada");
}

// TODO (tarefa 2)
export function montarBoletim(linhas: LinhaNota[], aulas = AULAS_NO_SEMESTRE): ItemBoletim[] {
  void linhas; void aulas; void percentualFrequencia; void situacaoFinal;
  throw new Error("montarBoletim ainda não foi implementada");
}

// TODO (tarefa 3)
export function criarServicoBoletim(repo: RepositorioNotas) {
  void repo;
  return {
    async doAlunoLogado(): Promise<ItemBoletim[]> {
      throw new Error("criarServicoBoletim ainda não foi implementado");
    },
  };
}
`;
const PAG_BOLETIM23_INI = `import { criarClienteServidor } from "@/lib/supabase/server";
import { exigirPerfil } from "@/lib/perfil";
import { formatarNota } from "@/utils/notas";

// Funciona, mas a página faz tudo: busca, calcula a média, a frequência e a situação.
// A mesma conta aparece em /professor/desempenho e no painel da coordenação.
export default async function Boletim() {
  const perfil = await exigirPerfil("aluno");
  const supabase = await criarClienteServidor();
  const { data } = await supabase.from("boletim").select("disciplina, p1, p2, faltas").order("disciplina");

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Boletim · {perfil.nome}</h1>
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {data?.map((l) => {
          const m = l.p1 !== null && l.p2 !== null ? Math.round(((Number(l.p1) + Number(l.p2)) / 2) * 10) / 10 : null;
          const f = Math.round(((20 - (l.faltas ?? 0)) / 20) * 100);
          const s = m === null ? "Em andamento" : f < 75 ? "Reprovado" : m >= 7 ? "Aprovado" : m >= 4 ? "Recuperação" : "Reprovado";
          return (
            <li key={l.disciplina} className="linha flex justify-between px-4 py-2">
              <span>{l.disciplina}</span>
              <span>{m === null ? "—" : formatarNota(m)} · {f}% · {s}</span>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
`;
const PAG_BOLETIM23 = `import { criarClienteServidor } from "@/lib/supabase/server";
import { exigirPerfil } from "@/lib/perfil";
import { criarRepositorioNotas } from "@/repositories/notas";
import { criarServicoBoletim } from "@/services/boletim";
import { formatarNota, ROTULO_SITUACAO } from "@/utils/notas";

// A página só junta as peças e desenha
export default async function Boletim() {
  const perfil = await exigirPerfil("aluno");
  const servico = criarServicoBoletim(criarRepositorioNotas(await criarClienteServidor()));
  const itens = await servico.doAlunoLogado();

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Boletim · {perfil.nome}</h1>
      <ul className="divide-y rounded-xl bg-white shadow-sm">
        {itens.map((i) => (
          <li key={i.disciplina} className="linha flex justify-between px-4 py-2">
            <span>{i.disciplina}</span>
            <span>
              {i.media === null ? "—" : formatarNota(i.media)} · {i.frequencia}% ·{" "}
              {i.situacao === "em-andamento" ? "Em andamento" : ROTULO_SITUACAO[i.situacao]}
            </span>
          </li>
        ))}
      </ul>
    </main>
  );
}
`;
const TESTE_BOLETIM_INI = `import { describe, expect, it } from "vitest";
import { calcularMedia } from "@/services/boletim";

// Rode na aba Testes. Acrescente os casos das tarefas 5 e 6.
describe("calcularMedia", () => {
  it("faz a média das duas provas", () => {
    expect(calcularMedia(8, 6)).toBe(7);
  });
});
`;
const TESTE_BOLETIM = `import { describe, expect, it, test, vi } from "vitest";
import { calcularMedia, criarServicoBoletim, montarBoletim } from "@/services/boletim";
import type { RepositorioNotas } from "@/repositories/notas";

describe("calcularMedia", () => {
  it("faz a média das duas provas", () => {
    expect(calcularMedia(8, 6)).toBe(7);
  });

  // Uma tabela de casos: o mesmo teste com entradas diferentes
  test.each([
    [8.5, 7, 7.8],
    [6, 5.5, 5.8],
    [10, 10, 10],
    [0, 0, 0],
  ])("calcularMedia(%d, %d) = %d", (p1, p2, esperado) => {
    expect(calcularMedia(p1, p2)).toBe(esperado);
  });

  it("sem as duas notas ainda não há média", () => {
    expect(calcularMedia(9, null)).toBeNull();
    expect(calcularMedia(null, null)).toBeNull();
  });
});

describe("montarBoletim", () => {
  it("calcula frequência e situação de cada disciplina", () => {
    const itens = montarBoletim([
      { disciplina: "Algoritmos", p1: 8.5, p2: 7, faltas: 2 },
      { disciplina: "Banco de Dados", p1: 9, p2: 9, faltas: 6 },
    ]);
    expect(itens[0]).toEqual({ disciplina: "Algoritmos", media: 7.8, frequencia: 90, situacao: "aprovado" });
    // Média 9, mas 70% de frequência: reprova
    expect(itens[1].situacao).toBe("reprovado");
  });

  it("sem a P2 a disciplina fica em andamento", () => {
    const [item] = montarBoletim([{ disciplina: "Estatística", p1: 7, p2: null, faltas: 0 }]);
    expect(item.situacao).toBe("em-andamento");
  });
});

describe("criarServicoBoletim", () => {
  it("busca no repositório e monta o boletim", async () => {
    // Um repositório falso: nada de banco no teste unitário
    const repo: RepositorioNotas = {
      notasDoAluno: vi.fn().mockResolvedValue([{ disciplina: "Algoritmos", p1: 4, p2: 5, faltas: 0 }]),
    };
    const itens = await criarServicoBoletim(repo).doAlunoLogado();
    expect(repo.notasDoAluno).toHaveBeenCalledTimes(1);
    expect(itens).toEqual([{ disciplina: "Algoritmos", media: 4.5, frequencia: 100, situacao: "recuperacao" }]);
  });
});
`;
const E2E_BOLETIM_INI = `import { test, expect } from "@playwright/test";

// TODO (tarefa 7): entre como a Ana pela tela de login, abra o boletim
// e confira que há 3 disciplinas e que Banco de Dados está Reprovado.
test("a Ana vê o próprio boletim", async ({ page }) => {
  await page.goto("/entrar");
});
`;
const E2E_BOLETIM = `import { test, expect } from "@playwright/test";

// Teste de ponta a ponta: o navegador faz o que o usuário faria
test("a Ana vê o próprio boletim", async ({ page }) => {
  await page.goto("/entrar");
  await page.getByLabel("E-mail").fill("ana@profjon.com.br");
  await page.getByLabel("Senha").fill("portal123");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL("/aluno");

  await page.goto("/aluno/boletim");
  await expect(page.getByRole("heading", { name: "Boletim · Ana Beatriz" })).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveCount(3);
  await expect(page.getByRole("listitem").filter({ hasText: "Banco de Dados" })).toContainText("Reprovado");
});

test("visitante é mandado para o login", async ({ page }) => {
  await page.goto("/aluno/boletim");
  await expect(page).toHaveURL(/\\/entrar/);   // o proxy acrescenta ?de=/aluno/boletim
});
`;
const OF23_BASE = Object.assign({}, BASE_U6, {'app/(private)/aluno/boletim/page.tsx':PAG_BOLETIM23_INI});
const OF23_SOL = Object.assign({}, OF23_BASE, {'repositories/notas.ts':REPO_NOTAS, 'services/boletim.ts':SERV_BOLETIM, 'app/(private)/aluno/boletim/page.tsx':PAG_BOLETIM23, 'services/boletim.test.ts':TESTE_BOLETIM, 'e2e/boletim.spec.ts':E2E_BOLETIM});

/* Desafio: ranking da turma (TDD) */
const TESTE_RANKING = `import { describe, expect, it, vi } from "vitest";
import { classificar, criarServicoRanking } from "@/services/ranking";
import type { RepositorioRanking } from "@/repositories/ranking";

// Especificação pronta: faça estes testes passarem. Depois, acrescente 2 seus.
describe("classificar", () => {
  it("ordena da maior para a menor média", () => {
    const r = classificar([
      { aluno: "Bruno Costa", p1: 5, p2: 6.5 },
      { aluno: "Ana Beatriz", p1: 8.5, p2: 7 },
    ]);
    expect(r.map((x) => x.aluno)).toEqual(["Ana Beatriz", "Bruno Costa"]);
    expect(r[0]).toEqual({ posicao: 1, aluno: "Ana Beatriz", media: 7.8 });
  });

  it("deixa de fora quem ainda não tem as duas notas", () => {
    const r = classificar([
      { aluno: "Ana Beatriz", p1: 8, p2: null },
      { aluno: "Heitor Araújo", p1: 4, p2: 5 },
    ]);
    expect(r).toEqual([{ posicao: 1, aluno: "Heitor Araújo", media: 4.5 }]);
  });

  it("empate: mesma posição, ordem alfabética, e a seguinte pula", () => {
    const r = classificar([
      { aluno: "Diego Ramos", p1: 6, p2: 6 },
      { aluno: "Carla Dias", p1: 7, p2: 5 },
      { aluno: "Elisa Martins", p1: 9, p2: 9 },
      { aluno: "Bruno Costa", p1: 5, p2: 5 },
    ]);
    expect(r.map((x) => [x.posicao, x.aluno])).toEqual([
      [1, "Elisa Martins"],
      [2, "Carla Dias"],
      [2, "Diego Ramos"],
      [4, "Bruno Costa"],
    ]);
  });

  it("lista vazia, ranking vazio", () => {
    expect(classificar([])).toEqual([]);
  });
});

describe("criarServicoRanking", () => {
  it("busca as notas da turma pedida", async () => {
    const repo: RepositorioRanking = { notasDaTurma: vi.fn().mockResolvedValue([{ aluno: "Ana Beatriz", p1: 10, p2: 9 }]) };
    const r = await criarServicoRanking(repo).daTurma(1);
    expect(repo.notasDaTurma).toHaveBeenCalledWith(1);
    expect(r).toEqual([{ posicao: 1, aluno: "Ana Beatriz", media: 9.5 }]);
  });
});
`;
const SERV_RANKING = `import { calcularMedia } from "@/services/boletim";
import type { LinhaRanking, RepositorioRanking } from "@/repositories/ranking";

export type Colocacao = { posicao: number; aluno: string; media: number };

export function classificar(linhas: LinhaRanking[]): Colocacao[] {
  const comMedia = linhas
    .map((l) => ({ aluno: l.aluno, media: calcularMedia(l.p1, l.p2) }))
    .filter((l): l is { aluno: string; media: number } => l.media !== null)
    .sort((a, b) => b.media - a.media || a.aluno.localeCompare(b.aluno, "pt-BR"));

  // Empatados dividem a posição; a seguinte pula (1, 2, 2, 4)
  return comMedia.map((l, i) => {
    const primeiroIgual = comMedia.findIndex((x) => x.media === l.media);
    return { posicao: (i === primeiroIgual ? i : primeiroIgual) + 1, aluno: l.aluno, media: l.media };
  });
}

export function criarServicoRanking(repo: RepositorioRanking) {
  return {
    async daTurma(turmaId: number) {
      return classificar(await repo.notasDaTurma(turmaId));
    },
  };
}
`;
const REPO_RANKING = `import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

export type LinhaRanking = { aluno: string; p1: number | null; p2: number | null };

export interface RepositorioRanking {
  notasDaTurma(turmaId: number): Promise<LinhaRanking[]>;
}

export function criarRepositorioRanking(supabase: SupabaseClient<Database>): RepositorioRanking {
  return {
    async notasDaTurma(turmaId) {
      const { data, error } = await supabase.from("boletim").select("aluno, p1, p2").eq("turma_id", turmaId);
      if (error) throw new Error(error.message);
      return (data ?? []).map((l) => ({ aluno: l.aluno ?? "", p1: l.p1 === null ? null : Number(l.p1), p2: l.p2 === null ? null : Number(l.p2) }));
    },
  };
}
`;
const REPO_RANKING_INI = `import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

export type LinhaRanking = { aluno: string; p1: number | null; p2: number | null };

export interface RepositorioRanking {
  notasDaTurma(turmaId: number): Promise<LinhaRanking[]>;
}

// Desafio: busque aluno, p1 e p2 da view boletim para a turma pedida
export function criarRepositorioRanking(supabase: SupabaseClient<Database>): RepositorioRanking {
  void supabase;
  return { async notasDaTurma() { return []; } };
}
`;
const SERV_RANKING_INI = `import type { LinhaRanking, RepositorioRanking } from "@/repositories/ranking";

export type Colocacao = { posicao: number; aluno: string; media: number };

// Desafio: faça os testes de services/ranking.test.ts passarem
export function classificar(linhas: LinhaRanking[]): Colocacao[] {
  void linhas;
  return [];
}

export function criarServicoRanking(repo: RepositorioRanking) {
  return { async daTurma(turmaId: number): Promise<Colocacao[]> { void repo; void turmaId; return []; } };
}
`;
const PAG_RANKING = `import { criarClienteServidor } from "@/lib/supabase/server";
import { exigirPerfil } from "@/lib/perfil";
import { criarRepositorioRanking } from "@/repositories/ranking";
import { criarServicoRanking } from "@/services/ranking";
import { formatarNota } from "@/utils/notas";

export default async function Ranking({ searchParams }: PageProps<"/professor/ranking">) {
  const perfil = await exigirPerfil("professor");
  const { turma = "1" } = await searchParams;
  const servico = criarServicoRanking(criarRepositorioRanking(await criarClienteServidor()));
  const lista = await servico.daTurma(Number(turma));

  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <h1 className="text-2xl font-bold">Ranking da turma {String(turma)} · {perfil.nome}</h1>
      <ol className="divide-y rounded-xl bg-white shadow-sm">
        {lista.map((c) => (
          <li key={c.aluno} className="posicao flex justify-between px-4 py-2">
            <span>{c.posicao}º {c.aluno}</span><span>{formatarNota(c.media)}</span>
          </li>
        ))}
      </ol>
    </main>
  );
}
`;
const D23_BASE = Object.assign({}, OF23_SOL, {'services/ranking.test.ts':TESTE_RANKING, 'app/(private)/professor/ranking/page.tsx':PAG_RANKING});
const TESTES_EXTRA_RANKING = `
describe("meus testes", () => {
  it("um aluno só fica em primeiro", () => {
    expect(classificar([{ aluno: "Ana Beatriz", p1: 3, p2: 3 }])).toEqual([{ posicao: 1, aluno: "Ana Beatriz", media: 3 }]);
  });

  it("todos empatados ficam em primeiro", () => {
    const r = classificar([{ aluno: "B", p1: 7, p2: 7 }, { aluno: "A", p1: 7, p2: 7 }]);
    expect(r.map((x) => x.posicao)).toEqual([1, 1]);
    expect(r[0].aluno).toBe("A");
  });
});
`;

/* Labs dos slides e exercícios */
const LAB_FRAC = `// utils/frequencia.ts
export function percentual(presencas: number, aulas: number): number {
  if (aulas <= 0) return 100;
  return Math.round((presencas / aulas) * 100);
}
`;
const LAB_FRAC_TESTE = `import { describe, expect, it, test } from "vitest";
import { percentual } from "@/utils/frequencia";

describe("percentual", () => {
  it("18 de 20 aulas = 90%", () => {
    expect(percentual(18, 20)).toBe(90);
  });

  test.each([
    [20, 20, 100],
    [0, 20, 0],
    [15, 20, 75],
    [1, 3, 33],
  ])("percentual(%d, %d) = %d", (p, a, r) => {
    expect(percentual(p, a)).toBe(r);
  });

  it("sem aulas dadas, considera 100%", () => {
    expect(percentual(0, 0)).toBe(100);
  });

  // Este falha de propósito: veja a mensagem na aba Testes e corrija o esperado
  it("2 de 3 aulas", () => {
    expect(percentual(2, 3)).toBe(66);
  });
});
`;
const LAB_MOCK_SERV = `// services/avisos.ts
export type Aviso = { turma_id: number; titulo: string };

export interface RepositorioAvisos {
  publicar(aviso: Aviso): Promise<void>;
}

export interface Notificador {
  avisarTurma(turmaId: number, texto: string): Promise<void>;
}

// Regra: título com 5+ letras, sem espaços sobrando; depois de gravar, avisa a turma
export function criarServicoAvisos(repo: RepositorioAvisos, notificador: Notificador) {
  return {
    async publicar(turmaId: number, titulo: string) {
      const limpo = titulo.trim();
      if (limpo.length < 5) throw new Error("O título precisa de pelo menos 5 letras.");
      await repo.publicar({ turma_id: turmaId, titulo: limpo });
      await notificador.avisarTurma(turmaId, "Novo aviso: " + limpo);
    },
  };
}
`;
const LAB_MOCK_TESTE = `import { describe, expect, it, vi } from "vitest";
import { criarServicoAvisos } from "@/services/avisos";

// Dublês: funções falsas que gravam como foram chamadas
const montar = () => {
  const repo = { publicar: vi.fn().mockResolvedValue(undefined) };
  const notificador = { avisarTurma: vi.fn().mockResolvedValue(undefined) };
  return { repo, notificador, servico: criarServicoAvisos(repo, notificador) };
};

describe("publicar aviso", () => {
  it("grava o título sem espaços e avisa a turma", async () => {
    const { repo, notificador, servico } = montar();
    await servico.publicar(1, "  Prova adiada  ");
    expect(repo.publicar).toHaveBeenCalledWith({ turma_id: 1, titulo: "Prova adiada" });
    expect(notificador.avisarTurma).toHaveBeenCalledWith(1, "Novo aviso: Prova adiada");
  });

  it("recusa título curto e não grava nada", async () => {
    const { repo, notificador, servico } = montar();
    await expect(servico.publicar(1, "Oi")).rejects.toThrow("pelo menos 5");
    expect(repo.publicar).not.toHaveBeenCalled();
    expect(notificador.avisarTurma).not.toHaveBeenCalled();
  });

  it("se gravar falhar, não avisa ninguém", async () => {
    const { repo, notificador, servico } = montar();
    repo.publicar.mockRejectedValue(new Error("banco fora do ar"));
    await expect(servico.publicar(2, "Aula cancelada")).rejects.toThrow("banco fora do ar");
    expect(notificador.avisarTurma).not.toHaveBeenCalled();
  });
});
`;
const LAB_TESTES_PAGE = `export default function Pagina() {
  return <main className="p-8 text-slate-600">Este exemplo não tem tela: abra a aba <b>Testes</b> e clique em Rodar.</main>;
}
`;
const VITEST_CONFIG = `import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths(), react()],   // entende o @/ do tsconfig e o JSX
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
  },
});
`;
const PLAYWRIGHT_CONFIG = `import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: "http://localhost:3000", trace: "on-first-retry" },
  // Sobe o Next antes dos testes (e reaproveita o que já estiver rodando no seu computador)
  webServer: { command: "npm run build && npm run start", url: "http://localhost:3000", reuseExistingServer: !process.env.CI },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
`;
const ESLINT_CONFIG = `import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "no-console": ["warn", { allow: ["warn", "error"] }],
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "playwright-report/**", "test-results/**"]),
]);
`;
const SCRIPTS23 = `"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint",
  "tipos": "supabase gen types typescript --local > src/types/database.ts",
  "test": "vitest",
  "test:run": "vitest run",
  "test:e2e": "playwright test"
}`;

MODS.push({
id:'testes', n:23, u:6, curto:'Arquitetura e testes',
titulo:'Arquitetura, refatoração e testes',
sub:'Separação de responsabilidades, services, repositories, ESLint, Vitest e Playwright',
slides:[
{t:'Como garantir qualidade?', h:`
<div class="problema"><b>O problema</b>A média é calculada na página do boletim, de novo no gráfico do professor e outra vez no painel da coordenação. Cada cópia arredonda de um jeito. Mudar a regra de frequência é caçar contas espalhadas, e um erro só aparece quando um aluno reclama.</div>
<p class="lead">Qualidade aqui é duas coisas: <b>organizar</b> o código para cada regra morar num lugar só, e <b>provar</b> com testes automáticos que ela continua certa a cada mudança.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>separar rotas, regras de negócio (services) e acesso a dados (repositories);</li>
<li>refatorar em passos pequenos sem mudar o comportamento;</li>
<li>configurar e entender as regras do ESLint;</li>
<li>escrever testes unitários com Vitest, inclusive com dublês (<code>vi.fn</code>);</li>
<li>escrever testes de ponta a ponta com Playwright.</li></ul></div>`},
{t:'Separação de responsabilidades', h:`
<table class="cmp"><tr><th>Pasta</th><th>Responsabilidade</th><th>Sabe de</th></tr>
<tr><td><code>app/</code></td><td>Rotas, páginas, Server Actions: recebe o pedido e devolve a tela</td><td>Next, services</td></tr>
<tr><td><code>components/</code></td><td>Interface reutilizável</td><td>React</td></tr>
<tr><td><code>services/</code></td><td><b>Regras de negócio</b>: média, situação, ranking, quem pode matricular</td><td>Só dados (tipos)</td></tr>
<tr><td><code>repositories/</code></td><td><b>Acesso a dados</b>: qual tabela, quais colunas, como tratar o erro do banco</td><td>Supabase</td></tr>
<tr><td><code>lib/</code>, <code>utils/</code></td><td>Infraestrutura (clientes, perfil) e funções puras pequenas</td><td>—</td></tr></table>
<pre class="t">page.tsx  ──►  services/boletim.ts  ──►  repositories/notas.ts  ──►  Supabase
(tela)         (regra, testável)         (consulta)</pre>
<div class="free">As setas só vão para a direita: o service não importa <code>next/headers</code> nem o cliente do Supabase. É isso que o deixa fácil de testar.</div>`},
{t:'Repository: o acesso a dados', h:`
<pre class="t">export interface RepositorioNotas {          // o "contrato": o que o service pode pedir
  notasDoAluno(): Promise&lt;LinhaNota[]&gt;;
}

export function criarRepositorioNotas(supabase: SupabaseClient&lt;Database&gt;): RepositorioNotas {
  return {
    async notasDoAluno() {
      const { data, error } = await supabase.from("boletim").select("disciplina, p1, p2, faltas");
      if (error) throw new Error("Não foi possível ler as notas: " + error.message);
      return (data ?? []).map(paraLinhaNota);      // converte para o tipo do domínio
    },
  };
}</pre>
<div class="cards">
<div class="card"><b>Um lugar para o SQL</b>Trocar a view, renomear uma coluna ou mudar de fonte mexe só aqui.</div>
<div class="card"><b>Tipos do domínio</b>O resto do app recebe <code>LinhaNota</code>, não a linha crua do banco.</div>
<div class="card"><b>Recebe o cliente</b>Quem cria o cliente (com a sessão) é a página. O repositório só usa.</div>
</div>`},
{t:'Service: a regra de negócio', h:`
<pre class="t">export function calcularMedia(p1: number | null, p2: number | null): number | null {
  if (p1 === null || p2 === null) return null;
  return Math.round(((p1 + p2) / 2) * 10) / 10;
}

export function criarServicoBoletim(repo: RepositorioNotas) {     // injeção de dependência
  return {
    async doAlunoLogado() {
      return montarBoletim(await repo.notasDoAluno());
    },
  };
}</pre>
<p>Na página, as peças se juntam:</p>
<pre class="t">const servico = criarServicoBoletim(criarRepositorioNotas(await criarClienteServidor()));
const itens = await servico.doAlunoLogado();</pre>
<div class="free"><b>Injeção de dependência</b> é só isto: o service recebe o repositório em vez de criá-lo. No teste, você passa um repositório falso e testa a regra sem banco, sem rede e sem login.</div>`},
{t:'Refatorar com segurança', h:`
<p class="lead">Refatorar é mudar a <b>estrutura</b> sem mudar o <b>comportamento</b>. A tela do boletim deve mostrar exatamente o mesmo antes e depois.</p>
<div class="cards">
<div class="card"><b>1. Trave o comportamento</b>Escreva testes para o que já funciona (ou anote as saídas da tela).</div>
<div class="card"><b>2. Passos pequenos</b>Extraia uma função, rode os testes; mova a consulta, rode de novo. Um commit por passo.</div>
<div class="card"><b>3. Remova as cópias</b>Com a regra num service, as outras telas passam a usá-lo.</div>
</div>
<table class="cmp"><tr><th>Sinal de que algo precisa de refatoração</th><th>Exemplo no Portal</th></tr>
<tr><td>Duplicação</td><td>A conta da média em três arquivos</td></tr>
<tr><td>Número mágico</td><td><code>20</code> aulas escrito no meio do JSX → <code>AULAS_NO_SEMESTRE</code></td></tr>
<tr><td>Função que faz tudo</td><td>A página que busca, calcula e desenha</td></tr>
<tr><td>Condicionais em cascata</td><td>A situação num ternário de quatro níveis → <code>situacaoFinal</code></td></tr></table>`},
{t:'ESLint: o revisor automático', h:`
<p>O <code>create-next-app</code> já traz o ESLint. Ele lê o código sem rodar e aponta erros prováveis e más práticas.</p>
<pre class="t">// eslint.config.mjs
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals, ...nextTs,
  { rules: { "no-console": ["warn", { allow: ["warn", "error"] }] } },
  globalIgnores([".next/**", "next-env.d.ts", "playwright-report/**"]),
]);</pre>
<table class="cmp"><tr><th>Regra</th><th>Pega</th></tr>
<tr><td><code>react-hooks/rules-of-hooks</code></td><td>Hook dentro de <code>if</code> ou de loop</td></tr>
<tr><td><code>react-hooks/exhaustive-deps</code></td><td><code>useEffect</code> que usa uma variável fora da lista de dependências</td></tr>
<tr><td><code>@next/next/no-img-element</code></td><td><code>&lt;img&gt;</code> onde caberia o <code>&lt;Image&gt;</code> de <code>next/image</code> (aula 03)</td></tr>
<tr><td><code>@typescript-eslint/no-unused-vars</code></td><td>Imports e variáveis esquecidos</td></tr></table>
<pre class="t">npm run lint            # lista os problemas
npx eslint --fix src    # corrige o que dá para corrigir sozinho</pre>`},
{t:'Vitest: testes unitários', h:`
<pre class="t">npm install -D vitest @vitejs/plugin-react vite-tsconfig-paths</pre>
<pre class="t">import { describe, expect, it } from "vitest";
import { calcularMedia } from "@/services/boletim";

describe("calcularMedia", () =&gt; {                 // agrupa os casos
  it("faz a média das duas provas", () =&gt; {       // um comportamento
    expect(calcularMedia(8, 6)).toBe(7);           // a verificação
  });
});</pre>
<table class="cmp"><tr><th>Matcher</th><th>Use para</th></tr>
<tr><td><code>toBe(7)</code></td><td>Valores simples (compara com <code>Object.is</code>)</td></tr>
<tr><td><code>toEqual({...})</code></td><td>Objetos e arrays, campo a campo</td></tr>
<tr><td><code>toBeNull()</code>, <code>toBeCloseTo(0.3)</code></td><td>Ausência; números com casas decimais</td></tr>
<tr><td><code>toThrow("msg")</code>, <code>rejects.toThrow</code></td><td>Erros esperados (síncronos e em Promises)</td></tr>
<tr><td><code>not.</code></td><td>O contrário de qualquer um deles</td></tr></table>`},
{t:'Experimente o Vitest', rota:'/', h:`
<p>Abra a aba <b>Testes</b> do playground e clique em <b>Rodar</b>. Um teste falha de propósito: leia a mensagem (esperado × recebido) e corrija. Depois, quebre a função e veja quais testes acusam.</p>
<div class="free"><code>test.each</code> roda o mesmo teste com uma tabela de entradas. É a forma mais barata de cobrir os <b>casos de borda</b>: zero, limite (75%), divisão sem resto.</div>`,
arq:[{n:'utils/frequencia.test.ts', c:LAB_FRAC_TESTE},{n:'utils/frequencia.ts', c:LAB_FRAC},{n:'app/page.tsx', c:LAB_TESTES_PAGE},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Dublês com vi.fn', h:`
<p>Para testar o service sem banco, troque as dependências por <b>dublês</b>: funções falsas que devolvem o que você quiser e anotam como foram chamadas.</p>
<pre class="t">const repo = { notasDoAluno: vi.fn().mockResolvedValue([{ disciplina: "Algoritmos", p1: 4, p2: 5, faltas: 0 }]) };
const itens = await criarServicoBoletim(repo).doAlunoLogado();

expect(repo.notasDoAluno).toHaveBeenCalledTimes(1);
expect(itens[0].situacao).toBe("recuperacao");</pre>
<table class="cmp"><tr><th></th><th>Faz</th></tr>
<tr><td><code>vi.fn()</code></td><td>Cria a função falsa</td></tr>
<tr><td><code>.mockReturnValue(v)</code> / <code>.mockResolvedValue(v)</code> / <code>.mockRejectedValue(e)</code></td><td>O que ela devolve (direto, Promise ok, Promise com erro)</td></tr>
<tr><td><code>toHaveBeenCalledWith(...)</code></td><td>Confere os argumentos</td></tr>
<tr><td><code>not.toHaveBeenCalled()</code></td><td>Confere que algo <b>não</b> aconteceu</td></tr></table>`},
{t:'Experimente os dublês', rota:'/', h:`
<p>O service de avisos depende de um repositório e de um notificador. Os testes cobrem o caminho feliz, a validação e a falha do banco, sem nenhum dos dois de verdade. Rode na aba <b>Testes</b>; depois troque a ordem de <code>publicar</code> e <code>avisarTurma</code> no service e veja qual teste pega.</p>`,
arq:[{n:'services/avisos.test.ts', c:LAB_MOCK_TESTE},{n:'services/avisos.ts', c:LAB_MOCK_SERV},{n:'app/page.tsx', c:LAB_TESTES_PAGE},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Playwright: de ponta a ponta', h:`
<pre class="t">npm init playwright@latest      # instala, cria playwright.config.ts e a pasta e2e/</pre>
<pre class="t">test("a Ana vê o próprio boletim", async ({ page }) =&gt; {
  await page.goto("/entrar");
  await page.getByLabel("E-mail").fill("ana@profjon.com.br");
  await page.getByLabel("Senha").fill("portal123");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL("/aluno");

  await page.goto("/aluno/boletim");
  await expect(page.getByRole("listitem")).toHaveCount(3);
});</pre>
<div class="cards">
<div class="card"><b>Localize como o usuário</b><code>getByRole</code>, <code>getByLabel</code>, <code>getByText</code>. Evite seletores CSS: eles quebram quando o visual muda.</div>
<div class="card"><b>Espera sozinho</b><code>expect(...).toBeVisible()</code> tenta de novo até 5 s. Nada de <code>sleep</code>.</div>
<div class="card"><b>Ambiente real</b>Navegador de verdade, Next rodando e Supabase local com o seed. Rode <code>npx supabase db reset</code> antes.</div>
</div>`},
{t:'Experimente o Playwright', rota:'/entrar', h:`
<p>Na aba <b>Testes</b>, rode o arquivo <code>e2e/login.spec.ts</code>: o preview faz o papel do navegador e você vê cada passo acontecer. Troque a senha no teste e veja a falha.</p>`,
arq:[{n:'e2e/login.spec.ts', c:`import { test, expect } from "@playwright/test";

test("login certo leva à área do aluno", async ({ page }) => {
  await page.goto("/entrar");
  await page.getByLabel("E-mail").fill("ana@profjon.com.br");
  await page.getByLabel("Senha").fill("portal123");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL("/aluno");
  await expect(page.getByRole("heading", { name: "Olá, Ana Beatriz" })).toBeVisible();
});

test("senha errada mostra a mensagem", async ({ page }) => {
  await page.goto("/entrar");
  await page.getByLabel("E-mail").fill("ana@profjon.com.br");
  await page.getByLabel("Senha").fill("errada");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByText("E-mail ou senha incorretos.")).toBeVisible();
  await expect(page).toHaveURL("/entrar");
});
`}].concat(ARQS(Object.assign({}, BASE_U6)))},
{t:'O que testar, e quanto', h:`
<pre class="t">            ▲  poucos, lentos, pegam integração
     E2E    │  login, matrícula, lançar nota (Playwright)
  ──────────┤
 Integração │  repository contra o Supabase local, políticas (pgTAP)
  ──────────┤
  Unitários │  muitos, rápidos: services e utils (Vitest)
            ▼</pre>
<div class="cards">
<div class="card"><b>Teste comportamento</b>"Com 70% de frequência reprova", não "chama situacaoFinal".</div>
<div class="card"><b>Um motivo para falhar</b>Nome do teste diz o que quebrou. Um teste, uma ideia.</div>
<div class="card"><b>Bug virou teste</b>Corrigiu um bug? Escreva antes o teste que o reproduz.</div>
<div class="card"><b>Na aula 24</b>O GitHub Actions roda lint, testes e build a cada push.</div>
</div>`}
],
resumo:['Rotas desenham, services decidem, repositories buscam: as dependências seguem numa direção só.','Injeção de dependência (o service recebe o repositório) deixa a regra testável sem banco.','Refatorar é mudar a estrutura sem mudar o comportamento, em passos pequenos e com testes.','ESLint aponta erros prováveis (hooks, variáveis esquecidas) antes de rodar: <code>npm run lint</code>.','Vitest: <code>describe</code>, <code>it</code>, <code>expect</code>, <code>test.each</code> para casos de borda e <code>vi.fn</code> para dublês.','Playwright testa o fluxo como o usuário: <code>getByRole</code>, <code>getByLabel</code> e <code>expect</code> que espera sozinho.','Muitos testes unitários, alguns de integração, poucos de ponta a ponta.'],
oficinaIntro:`<p>A página do boletim funciona, mas faz tudo sozinha. Refatore: a regra vai para <code>services/boletim.ts</code>, a consulta para <code>repositories/notas.ts</code>, e a página só junta as peças. Depois escreva os testes em <code>services/boletim.test.ts</code> e <code>e2e/boletim.spec.ts</code>. A aba <b>Testes</b> roda os dois.</p>`,
oficina:{rota:'/', abrir:'services/boletim.ts', arquivos:Object.assign({}, OF23_BASE, {'repositories/notas.ts':REPO_NOTAS_INI, 'services/boletim.ts':SERV_BOLETIM_INI, 'services/boletim.test.ts':TESTE_BOLETIM_INI, 'e2e/boletim.spec.ts':E2E_BOLETIM_INI}),
sol:OF23_SOL},
pratica:[
{t:'Extraia calcularMedia', d:'Em <code>services/boletim.ts</code>, <code>calcularMedia(p1, p2)</code> devolve a média com uma casa decimal (<code>Math.round(x * 10) / 10</code>) ou <code>null</code> se faltar uma das notas.', obs:'É a mesma conta que hoje está dentro do JSX da página.',
check: async t => { const c = async (...a) => { try { return await t.acao('services/boletim.ts', 'calcularMedia', ...a); } catch (e) { return 'erro: ' + e.message; } }; const r = [await c(8.5, 7), await c(6, 5.5), await c(10, null), await c(null, null), await c(0, 0)]; if (typeof r[0] === 'string') return t.ok(false, r[0]); return t.ok(r[0] === 7.8 && r[1] === 5.8 && r[2] === null && r[3] === null && r[4] === 0, 'Esperava 7.8, 5.8, null, null, 0 (veio ' + JSON.stringify(r) + ').'); }},
{t:'Monte o boletim', d:'<code>montarBoletim(linhas, aulas = AULAS_NO_SEMESTRE)</code> devolve, para cada linha, <code>{ disciplina, media, frequencia, situacao }</code>: a frequência com <code>percentualFrequencia(aulas - faltas, aulas)</code> e a situação com <code>situacaoFinal</code>, ou <code>"em-andamento"</code> se não houver média.', obs:'Use as funções de <code>utils/notas.ts</code>: nada de copiar a regra.',
check: async t => { let r; try { r = await t.acao('services/boletim.ts', 'montarBoletim', [{ disciplina: 'A', p1: 8.5, p2: 7, faltas: 2 }, { disciplina: 'B', p1: 9, p2: 9, faltas: 6 }, { disciplina: 'C', p1: 9, p2: null, faltas: 0 }]); } catch (e) { return t.ok(false, e.message); } const esp = [{ disciplina: 'A', media: 7.8, frequencia: 90, situacao: 'aprovado' }, { disciplina: 'B', media: 9, frequencia: 70, situacao: 'reprovado' }, { disciplina: 'C', media: null, frequencia: 100, situacao: 'em-andamento' }]; return t.ok(JSON.stringify(r) === JSON.stringify(esp), 'Veio ' + JSON.stringify(r)); }},
{t:'Repository e service', d:'Leve a consulta para <code>criarRepositorioNotas(supabase).notasDoAluno()</code> (view <code>boletim</code>, colunas <code>disciplina, p1, p2, faltas</code>, convertendo p1/p2 com <code>Number</code>). <code>criarServicoBoletim(repo).doAlunoLogado()</code> chama o repositório e devolve <code>montarBoletim</code>.', obs:'O service não importa nada do Supabase: só o tipo <code>RepositorioNotas</code>.',
check: async t => { const s = t.fonte('services/boletim.ts'); if (/@supabase|lib\/supabase|criarCliente/.test(s)) return t.ok(false, 'O service não deve importar o Supabase.'); if (!/\.from\(["']boletim["']\)/.test(t.fonte('repositories/notas.ts'))) return t.ok(false, 'O repositório deve consultar a view boletim.'); let n = 0; const repo = { notasDoAluno: async () => { n++; return [{ disciplina: 'X', p1: 4, p2: 5, faltas: 0 }]; } }; let r; try { r = await (await t.acao('services/boletim.ts', 'criarServicoBoletim', repo)).doAlunoLogado(); } catch (e) { return t.ok(false, e.message); } return t.ok(n === 1 && JSON.stringify(r) === JSON.stringify([{ disciplina: 'X', media: 4.5, frequencia: 100, situacao: 'recuperacao' }]), 'Com um repositório falso, esperava 1 chamada e média 4.5 em recuperação (veio ' + JSON.stringify(r) + ').'); }},
{t:'A página só junta as peças', d:'Na página do boletim, troque a consulta e as contas por <code>criarServicoBoletim(criarRepositorioNotas(await criarClienteServidor())).doAlunoLogado()</code>. A situação usa <code>ROTULO_SITUACAO</code> (ou "Em andamento").', obs:'Refatoração: a tela da Ana deve ficar igual (7,8 · 90% · Aprovado em Algoritmos).',
check: async t => { const f = t.fonte('app/(private)/aluno/boletim/page.tsx'); if (/\.from\(|Math\.round/.test(f)) return t.ok(false, 'A página ainda consulta ou calcula sozinha.'); await t.entrar('ana@profjon.com.br'); await t.ir('/aluno/boletim'); await t.esperar(() => t.$$('li.linha').length === 3, 6000); const l = t.$$('li.linha').map(x => x.textContent.replace(/\s+/g, ' ')); return t.ok(l.length === 3 && /Algoritmos.*7,8 · 90% · Aprovado/.test(l[0]) && /Banco de Dados.*5,8 · 70% · Reprovado/.test(l[1]) && /Desenvolvimento Web.*9,3 · 100% · Aprovado/.test(l[2]), 'A tela mudou: ' + l.join(' | ')); }},
{t:'Testes unitários da regra', d:'Em <code>services/boletim.test.ts</code>, cubra <code>calcularMedia</code> com <code>test.each</code> (pelo menos 3 casos, um deles com arredondamento) e o caso sem nota (<code>toBeNull</code>), e <code>montarBoletim</code> com um aluno reprovado por falta.', obs:'Rode na aba Testes. Pelo menos 6 testes passando.',
check: async t => { const f = t.fonte('services/boletim.test.ts'); if (!/test\.each|it\.each/.test(f) || !/toBeNull/.test(f) || !/montarBoletim/.test(f)) return t.ok(false, 'Use test.each, toBeNull e teste montarBoletim.'); const r = await t.testes(/services\/boletim\.test/); const ok = r.filter(x => x.ok).length; return t.ok(r.length >= 6 && ok === r.length, ok + ' de ' + r.length + ' testes passaram' + (r.find(x => !x.ok) ? ': ' + r.find(x => !x.ok).nome + ' → ' + r.find(x => !x.ok).erro : '.')); }},
{t:'Teste o service com um dublê', d:'Teste <code>criarServicoBoletim</code> com um repositório falso: <code>notasDoAluno: vi.fn().mockResolvedValue([...])</code>. Confira o resultado e que o repositório foi chamado uma vez.', obs:'Sem banco, sem login: o teste roda em milissegundos.',
check: async t => { const f = t.fonte('services/boletim.test.ts'); if (!/vi\.fn\(\)/.test(f) || !/criarServicoBoletim/.test(f) || !/toHaveBeenCalled/.test(f)) return t.ok(false, 'Use vi.fn(), criarServicoBoletim e toHaveBeenCalled...'); const r = await t.testes(/services\/boletim\.test/); return t.ok(r.length > 0 && r.every(x => x.ok), (r.find(x => !x.ok) || {}).erro || 'Nenhum teste encontrado.'); }},
{t:'Teste de ponta a ponta', d:'Em <code>e2e/boletim.spec.ts</code>, entre como Ana pela tela (<code>getByLabel</code>, <code>getByRole("button", { name: "Entrar" })</code>), abra <code>/aluno/boletim</code> e confira 3 itens (<code>toHaveCount</code>) e que Banco de Dados está "Reprovado".', obs:'Dica: <code>page.getByRole("listitem").filter({ hasText: "Banco de Dados" })</code>.',
check: async t => { const f = t.fonte('e2e/boletim.spec.ts'); if (!/getByLabel/.test(f) || !/toHaveCount\(3\)/.test(f) || !/Reprovado/.test(f)) return t.ok(false, 'Use getByLabel no login, toHaveCount(3) e confira "Reprovado".'); const r = await t.testes(/e2e\/boletim/); return t.ok(r.length >= 1 && r.every(x => x.ok), r.length ? r.map(x => x.nome + (x.ok ? ' ✓' : ' → ' + x.erro)).join(' | ') : 'Nenhum teste em e2e/boletim.spec.ts.'); }}
],
quiz:[
{q:'Em qual camada mora a regra "reprova com menos de 75% de frequência"?', ops:['Na página','No repository','No service (ou em utils puros que ele usa)','No proxy.ts'], ok:2, exp:'Regra de negócio fica no service: um lugar só, testável sem banco.'},
{q:'O que o repository faz?', ops:['Desenha a tela','Sabe como buscar e gravar os dados (tabela, colunas, erros do banco)','Decide a situação do aluno','Faz o login'], ok:1, exp:'Ele isola o acesso a dados; o resto do app recebe tipos do domínio.'},
{q:'Por que <code>criarServicoBoletim(repo)</code> recebe o repositório em vez de criá-lo?', ops:['Por estilo','Para o teste poder passar um repositório falso (injeção de dependência)','Porque o Next exige','Para ficar mais rápido em produção'], ok:1, exp:'Recebendo a dependência, o service é testado sem banco e sem rede.'},
{q:'Refatorar significa:', ops:['Acrescentar funcionalidade','Mudar a estrutura sem mudar o comportamento','Reescrever do zero','Trocar de framework'], ok:1, exp:'A tela e os resultados continuam iguais; só a organização muda.'},
{q:'Qual matcher compara dois objetos campo a campo?', ops:['toBe','toEqual','toBeTruthy','toContain'], ok:1, exp:'toBe compara a referência (Object.is); toEqual compara o conteúdo.'},
{q:'<code>vi.fn().mockResolvedValue(x)</code> cria:', ops:['Um teste','Uma função falsa que devolve uma Promise resolvida com x e anota as chamadas','Um banco em memória','Um componente'], ok:1, exp:'É um dublê: você controla o retorno e confere como foi chamado.'},
{q:'No Playwright, qual é o melhor jeito de achar o botão de login?', ops:['page.locator(".btn-azul")','page.getByRole("button", { name: "Entrar" })','page.locator("div > form > button:nth-child(3)")','Esperar 3 segundos e clicar no meio da tela'], ok:1, exp:'Localizadores por papel e nome seguem o que o usuário vê e não quebram com mudanças de estilo.'},
{q:'O ESLint acusa <code>react-hooks/exhaustive-deps</code>. O que é?', ops:['Erro de tipo','Um useEffect usa um valor que não está na lista de dependências','Import duplicado','Falta de teste'], ok:1, exp:'O efeito poderia rodar com um valor velho; a regra pede para declarar a dependência.'}
],
prog:[
{t:'Teste a regra de frequência', enun:'Escreva testes para <code>percentual(presencas, aulas)</code> cobrindo os casos de borda: 100%, 0%, exatamente 75%, divisão com sobra e zero aulas. Um teste está errado de propósito: descubra qual e corrija.', dica:'<code>test.each([[20, 20, 100], [0, 20, 0], [15, 20, 75], [1, 3, 33]])</code>. 2 de 3 dá 66,67%, que arredonda para 67.',
coment:'Casos de borda são onde moram os bugs: o limite de 75% decide se o aluno reprova.',
arq:[{n:'utils/frequencia.test.ts', c:LAB_FRAC_TESTE.replace('// Este falha de propósito: veja a mensagem na aba Testes e corrija o esperado\n  it("2 de 3 aulas", () => {\n    expect(percentual(2, 3)).toBe(66);', '// Corrigido: 66,67% arredonda para 67\n  it("2 de 3 aulas", () => {\n    expect(percentual(2, 3)).toBe(67);')},{n:'utils/frequencia.ts', c:LAB_FRAC},{n:'app/page.tsx', c:LAB_TESTES_PAGE},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Service de avisos com dublês', enun:'O service de avisos valida o título, grava pelo repositório e avisa a turma pelo notificador. Teste os três caminhos (sucesso, título curto, falha ao gravar) sem banco, usando <code>vi.fn</code>.', dica:'<code>await expect(servico.publicar(1, "Oi")).rejects.toThrow("pelo menos 5")</code> e <code>expect(repo.publicar).not.toHaveBeenCalled()</code>.',
coment:'O teste "se gravar falhar, não avisa ninguém" garante a ordem certa das operações: um aviso nunca é anunciado antes de existir.',
arq:[{n:'services/avisos.test.ts', c:LAB_MOCK_TESTE},{n:'services/avisos.ts', c:LAB_MOCK_SERV},{n:'app/page.tsx', c:LAB_TESTES_PAGE},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]}
],
desafio:{titulo:'Ranking da turma (TDD)', rota:'/professor/ranking', abrir:'services/ranking.ts',
enun:`<p>Os testes vêm primeiro: <code>services/ranking.test.ts</code> já descreve o ranking. Implemente até tudo passar (<b>TDD</b>: vermelho → verde → refatorar).</p>
<p><code>classificar(linhas)</code> usa <code>calcularMedia</code> do boletim, deixa de fora quem não tem as duas notas, ordena pela média (maior primeiro; empate em ordem alfabética) e dá a mesma posição aos empatados (1, 2, 2, 4). <code>criarServicoRanking(repo).daTurma(id)</code> busca pelo repositório.</p>
<p>Em <code>repositories/ranking.ts</code>, <code>notasDaTurma(turmaId)</code> lê <code>aluno, p1, p2</code> da view <code>boletim</code>. A página <code>/professor/ranking</code> já está pronta. Por fim, acrescente <b>2 testes seus</b> ao arquivo.</p>`,
arquivos:Object.assign({}, D23_BASE, {'services/ranking.ts':SERV_RANKING_INI, 'repositories/ranking.ts':REPO_RANKING_INI}),
sol:Object.assign({}, D23_BASE, {'services/ranking.ts':SERV_RANKING, 'repositories/ranking.ts':REPO_RANKING, 'services/ranking.test.ts':TESTE_RANKING + TESTES_EXTRA_RANKING}),
req:[
{t:'A especificação passa', check: async t => { const r = await t.testes(/services\/ranking\.test/); const base = r.filter(x => !/meus testes/i.test(x.nome)); const falha = r.find(x => !x.ok); return t.ok(r.length >= 5 && r.every(x => x.ok), falha ? falha.nome + ' → ' + falha.erro : 'Nenhum teste rodou.'); }},
{t:'Dois testes seus', check: async t => { const r = await t.testes(/services\/ranking\.test/); return t.ok(r.length >= 7 && r.every(x => x.ok), 'O arquivo precisa de pelo menos 7 testes passando (há ' + r.filter(x => x.ok).length + ' de ' + r.length + ').'); }},
{t:'A regra não depende do banco', check: async t => { const s = t.fonte('services/ranking.ts'); return t.ok(!/@supabase|lib\/supabase|criarCliente/.test(s) && /calcularMedia/.test(s), 'services/ranking.ts deve reaproveitar calcularMedia e não importar o Supabase.'); }},
{t:'O repositório lê a view boletim', check: async t => { const f = t.fonte('repositories/ranking.ts'); return t.ok(/\.from\(["']boletim["']\)/.test(f) && /turma_id/.test(f), 'Consulte boletim filtrando por turma_id.'); }},
{t:'A página mostra o ranking', check: async t => { await t.entrar('jonas@profjon.com.br'); await t.ir('/professor/ranking?turma=1'); await t.esperar(() => t.$$('li.posicao').length > 0, 6000); const l = t.$$('li.posicao').map(x => x.textContent.replace(/\s+/g, ' ')); return t.ok(l.length === 3 && /1º Ana Beatriz.*7,8/.test(l[0]) && /2º Bruno Costa.*5,8/.test(l[1]) && /3º Heitor Araújo.*4,5/.test(l[2]), 'Turma 1 esperada: Ana 7,8, Bruno 5,8, Heitor 4,5 (veio ' + l.join(' | ') + ').'); }}
]},
projeto:{versao:'V8.0 · etapa 2',
intro:`<p>Segunda etapa da <b>V8.0</b>: o boletim refatorado em camadas, com testes unitários (Vitest), de ponta a ponta (Playwright) e o ESLint ajustado.</p>`,
lab:{rota:'/', arquivos:ARQS({'src/repositories/notas.ts':REPO_NOTAS, 'src/services/boletim.ts':SERV_BOLETIM, 'src/services/boletim.test.ts':TESTE_BOLETIM, 'src/app/(private)/aluno/boletim/page.tsx':PAG_BOLETIM23, 'e2e/boletim.spec.ts':E2E_BOLETIM, 'src/types/database.ts':DB22, 'src/utils/notas.ts':UTIL_NOTAS, 'src/lib/supabase/server.ts':SUPA_SERVER, 'src/lib/supabase/proxy.ts':SUPA_PROXY, 'src/proxy.ts':PROXY20, 'src/lib/perfil.ts':LIB_PERFIL(true), 'src/app/actions/auth.ts':ACOES_AUTH, 'src/components/FormAuth.tsx':FORM_AUTH, 'src/app/page.tsx':INICIO20, 'src/app/entrar/page.tsx':PAG_ENTRAR, 'src/app/(private)/aluno/page.tsx':AREA_PAGE('aluno', 'Área do aluno'), '.env.local':ENV_SUPA}).concat(ARQS(MIGS_U6))},
passos:[
{t:'Camadas: repository e service', d:'<p>Crie as pastas <code>src/repositories</code> e <code>src/services</code>.</p>', arq:[{n:'src/repositories/notas.ts', c:REPO_NOTAS},{n:'src/services/boletim.ts', c:SERV_BOLETIM}]},
{t:'A página usa o service', arq:[{n:'src/app/(private)/aluno/boletim/page.tsx', c:PAG_BOLETIM23}], depois:'<p>Abra o boletim como Ana e compare com o print de antes: tem que estar igual. Faça o mesmo em <code>/professor/desempenho</code> (aula 22), trocando a conta da média por <code>calcularMedia</code>.</p>'},
{t:'Vitest', cmd:`npm install -D vitest @vitejs/plugin-react vite-tsconfig-paths`, arq:[{n:'vitest.config.mts', c:VITEST_CONFIG},{n:'package.json (scripts)', c:SCRIPTS23},{n:'src/services/boletim.test.ts', c:TESTE_BOLETIM}], depois:'<p><code>npm test</code> fica observando e roda de novo a cada arquivo salvo; <code>npm run test:run</code> roda uma vez (é o que o CI usa).</p>'},
{t:'Playwright', cmd:`npm init playwright@latest
# TypeScript, pasta e2e, sem GitHub Actions por enquanto (aula 24), instalar navegadores: sim`, arq:[{n:'playwright.config.ts', c:PLAYWRIGHT_CONFIG},{n:'e2e/boletim.spec.ts', c:E2E_BOLETIM}], depois:'<p>Com o Supabase local no ar e o seed recém-aplicado (<code>npx supabase db reset</code>), rode <code>npm run test:e2e</code>. Para ver o navegador: <code>npx playwright test --ui</code>. Acrescente <code>playwright-report/</code> e <code>test-results/</code> ao <code>.gitignore</code>.</p>'},
{t:'ESLint', arq:[{n:'eslint.config.mjs', c:ESLINT_CONFIG}], cmd:`npm run lint
npx eslint --fix src`, depois:'<p>Corrija o que sobrar. No VS Code, a extensão <b>ESLint</b> mostra os problemas enquanto você digita.</p>'},
{t:'Tudo verde antes do commit', cmd:`npm run lint
npm run test:run
npm run test:e2e
npm run build`}
],
checklist:['<code>repositories/notas.ts</code> com a consulta e <code>services/boletim.ts</code> com a regra','Página do boletim só junta as peças; tela igual à de antes','Vitest configurado; testes de <code>calcularMedia</code>, <code>montarBoletim</code> e do service com dublê','Playwright configurado; teste do login e do boletim da Ana','ESLint sem erros','Scripts <code>test</code>, <code>test:run</code> e <code>test:e2e</code> no package.json'],
commit:`git add .
git commit -m "Aula 23: boletim em camadas, testes com Vitest e Playwright"
git push`}
});

/* Aula 24 — Deploy e publicação */
const ENV24 = ENV_SUPA_ADMIN + `# Endereço público do site (no Vercel: a URL de produção)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_APP_VERSION=8.0.0
`;
const LIB_ENV = `import "server-only";

// As variáveis sem as quais o Portal não funciona
const OBRIGATORIAS = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"] as const;

export type Ambiente = { supabaseUrl: string; supabaseChave: string; siteUrl: string; versao: string };

// Confere tudo de uma vez e diz o NOME do que falta: o erro aparece no build ou no primeiro acesso,
// e não como "Invalid URL" perdido no meio de uma página.
export function lerEnv(fonte: Record<string, string | undefined> = process.env): Ambiente {
  const faltando = OBRIGATORIAS.filter((nome) => !fonte[nome]);
  if (faltando.length > 0) throw new Error("Variável de ambiente ausente: " + faltando.join(", "));

  const url = fonte.NEXT_PUBLIC_SUPABASE_URL!;
  if (!/^https?:\\/\\//.test(url)) throw new Error("NEXT_PUBLIC_SUPABASE_URL precisa começar com http:// ou https://");

  return {
    supabaseUrl: url,
    supabaseChave: fonte.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    siteUrl: fonte.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
    versao: fonte.NEXT_PUBLIC_APP_VERSION ?? "dev",
  };
}
`;
const LIB_ENV_INI = `import "server-only";

export type Ambiente = { supabaseUrl: string; supabaseChave: string; siteUrl: string; versao: string };

// TODO (tarefa 1): confira NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.
// Se faltar alguma, lance "Variável de ambiente ausente: <nomes>".
export function lerEnv(fonte: Record<string, string | undefined> = process.env): Ambiente {
  return {
    supabaseUrl: fonte.NEXT_PUBLIC_SUPABASE_URL ?? "",
    supabaseChave: fonte.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "",
    siteUrl: "http://localhost:3000",
    versao: "dev",
  };
}
`;
const SUPA_SERVER24 = `import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";
import { lerEnv } from "@/lib/env";

// Cliente para Server Components, Server Actions e Route Handlers (com a sessão dos cookies)
export async function criarClienteServidor() {
  const { supabaseUrl, supabaseChave } = lerEnv();
  const loja = await cookies();
  return createServerClient<Database>(supabaseUrl, supabaseChave, {
    cookies: {
      getAll: () => loja.getAll(),
      setAll: (lista) => {
        try {
          lista.forEach(({ name, value, options }) => loja.set(name, value, options));
        } catch {
          // Chamado de um Server Component: o proxy.ts renova a sessão
        }
      },
    },
  });
}
`;
const ROTA_SAUDE = `import { criarClienteServidor } from "@/lib/supabase/server";
import { lerEnv } from "@/lib/env";

// GET /api/saude: para o monitoramento (e para você) saber se o Portal está de pé
export async function GET() {
  const { versao } = lerEnv();
  const supabase = await criarClienteServidor();
  const { error } = await supabase.from("cursos").select("id").limit(1);
  const cabecalhos = { "Cache-Control": "no-store" }; // nunca responder do cache

  if (error) {
    console.error("saude: banco indisponível", error.message); // aparece nos logs do Vercel
    return Response.json({ status: "erro", banco: "erro", versao }, { status: 503, headers: cabecalhos });
  }
  return Response.json({ status: "ok", banco: "ok", versao }, { headers: cabecalhos });
}
`;
const ERRO24 = `"use client";

import { useEffect } from "react";

// Erros de qualquer página caem aqui. Em produção, error.message vem genérico (só o digest),
// para não vazar detalhes internos: mostre uma mensagem amigável e registre o erro.
export default function Erro({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto max-w-md space-y-3 p-8 text-center">
      <h1 className="text-2xl font-bold">Algo deu errado</h1>
      <p className="text-slate-600">Tente de novo. Se continuar, avise a coordenação{error.digest ? \` (código \${error.digest})\` : ""}.</p>
      <button onClick={reset} className="rounded bg-blue-700 px-4 py-2 text-white">Tentar de novo</button>
    </main>
  );
}
`;
const NAO_ENCONTRADA24 = `import Link from "next/link";

export default function NaoEncontrada() {
  return (
    <main className="mx-auto max-w-md space-y-3 p-8 text-center">
      <h1 className="text-2xl font-bold">Página não encontrada</h1>
      <p className="text-slate-600">O endereço pode ter mudado ou estar errado.</p>
      <Link href="/" className="text-blue-700 underline">Voltar ao início</Link>
    </main>
  );
}
`;
const INSTAVEL24 = `// Página de teste: /instavel?falha=1 simula um erro no servidor
export default async function Instavel({ searchParams }: PageProps<"/instavel">) {
  const { falha } = await searchParams;
  if (falha === "1") throw new Error("falha simulada: conexão com o banco recusada em 10.0.0.12");
  return <main className="p-8">Tudo certo por aqui. Tente <a className="text-blue-700 underline" href="/instavel?falha=1">/instavel?falha=1</a>.</main>;
}
`;
const LAYOUT24 = `import type { Metadata } from "next";
import "./globals.css";
import { lerEnv } from "@/lib/env";

export const metadata: Metadata = {
  metadataBase: new URL(lerEnv().siteUrl),   // base das URLs absolutas (Open Graph, sitemap)
  title: { default: "Portal Acadêmico", template: "%s · Portal Acadêmico" },
  description: "Notas, frequência, materiais e avisos das turmas.",
  openGraph: { siteName: "Portal Acadêmico", locale: "pt_BR", type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-100 text-slate-900">{children}</body>
    </html>
  );
}
`;
const ROBOTS24 = `import type { MetadataRoute } from "next";
import { lerEnv } from "@/lib/env";

// /robots.txt: as áreas logadas e a API não interessam aos buscadores
export default function robots(): MetadataRoute.Robots {
  const { siteUrl } = lerEnv();
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/aluno", "/professor", "/coordenacao", "/api/"] },
    sitemap: siteUrl + "/sitemap.xml",
  };
}
`;
const SITEMAP24 = (extra) => `import type { MetadataRoute } from "next";
import { lerEnv } from "@/lib/env";

// /sitemap.xml: as páginas públicas
export default function sitemap(): MetadataRoute.Sitemap {
  const { siteUrl } = lerEnv();
  return [
    { url: siteUrl + "/", changeFrequency: "monthly", priority: 1 },
    { url: siteUrl + "/entrar", changeFrequency: "yearly", priority: 0.5 },${extra}
  ];
}
`;
const CI24 = `name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  qualidade:
    runs-on: ubuntu-latest
    env:
      # Valores de mentira: o build só precisa que existam (lib/env.ts confere)
      NEXT_PUBLIC_SUPABASE_URL: http://127.0.0.1:54321
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: sb_publishable_ci
      NEXT_PUBLIC_SITE_URL: http://localhost:3000
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run test:run
      - run: npm run build
`;
const CI24_INI = `# TODO (tarefa 7): a cada push na main e a cada pull request,
# instale (npm ci), rode o lint, os testes unitários e o build.
name: CI
`;
const README24 = `# Portal Acadêmico

Sistema acadêmico da disciplina de Desenvolvimento Full Stack (profjon): coordenação, professores e alunos
com notas, frequência, matrículas, materiais de aula e avisos em tempo real.

**Produção:** https://academico-web.vercel.app · **Versão:** 8.0.0

## Tecnologias

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS · Supabase (PostgreSQL, Auth, Storage, Realtime) · Recharts · Vitest · Playwright

## Como rodar no seu computador

\`\`\`bash
npm install
npx supabase start          # Supabase local (precisa do Docker)
npx supabase db reset       # migrations + seed
cp .env.example .env.local  # preencha com os valores do supabase start
npm run dev                 # http://localhost:3000
\`\`\`

Usuários de teste (senha \`portal123\`): coordenacao@, jonas@, carla.melo@, ana@ e carla@profjon.com.br.

## Variáveis de ambiente

| Nome | Onde | Para quê |
| --- | --- | --- |
| \`NEXT_PUBLIC_SUPABASE_URL\` | navegador e servidor | URL do projeto Supabase |
| \`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY\` | navegador e servidor | Chave publicável (o RLS protege os dados) |
| \`SUPABASE_SECRET_KEY\` | só servidor | Tarefas administrativas (promover professor) |
| \`NEXT_PUBLIC_SITE_URL\` | navegador e servidor | Endereço público (sitemap, links dos e-mails) |
| \`NEXT_PUBLIC_APP_VERSION\` | navegador e servidor | Versão exibida em /api/saude |

## Scripts

\`npm run dev\` · \`npm run build\` · \`npm run lint\` · \`npm run test:run\` · \`npm run test:e2e\` · \`npm run tipos\`

## Estrutura

\`\`\`
src/app/            rotas, páginas, Server Actions e Route Handlers
src/components/     interface
src/services/       regras de negócio (testadas com Vitest)
src/repositories/   acesso ao Supabase
src/lib/            clientes do Supabase, perfil, variáveis de ambiente
supabase/           migrations e seed
e2e/                testes de ponta a ponta (Playwright)
\`\`\`

## Deploy

A cada push na \`main\`, o GitHub Actions roda lint, testes e build, e o Vercel publica em produção.
Cada pull request ganha uma URL de preview. As migrations vão para o Supabase com \`npx supabase db push\`.
`;
const README24_INI = `# Portal Acadêmico

TODO (tarefa 7): descreva o projeto e acrescente as seções
"Como rodar", "Variáveis de ambiente" e "Deploy".
`;
const ENV_EXEMPLO = `# Copie para .env.local e preencha (npx supabase start mostra os valores locais)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_APP_VERSION=8.0.0
`;
const BOLETIM24 = PAG_BOLETIM23.replace(`import { formatarNota, ROTULO_SITUACAO } from "@/utils/notas";
`, `import { formatarNota, ROTULO_SITUACAO } from "@/utils/notas";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Boletim" };
`);
const OF24_BASE = Object.assign({}, OF23_SOL, {'.env.local':ENV24, 'app/instavel/page.tsx':INSTAVEL24, '.env.example':ENV_EXEMPLO});
const OF24_SOL = Object.assign({}, OF24_BASE, {'lib/env.ts':LIB_ENV, 'lib/supabase/server.ts':SUPA_SERVER24, 'app/api/saude/route.ts':ROTA_SAUDE, 'app/error.tsx':ERRO24, 'app/not-found.tsx':NAO_ENCONTRADA24, 'app/layout.tsx':LAYOUT24, 'app/(private)/aluno/boletim/page.tsx':BOLETIM24, 'app/robots.ts':ROBOTS24, 'app/sitemap.ts':SITEMAP24(''), '.github/workflows/ci.yml':CI24, 'README.md':README24});

/* Desafio: página de status */
const SERV_SAUDE = `import "server-only";
import { criarClienteServidor } from "@/lib/supabase/server";
import { lerEnv } from "@/lib/env";

export type Saude = { status: "ok" | "erro"; banco: "ok" | "erro"; versao: string; ambiente: string };

// Uma verificação só, usada pela API e pela página /status
export async function verificarSaude(): Promise<Saude> {
  const { versao } = lerEnv();
  const ambiente = process.env.VERCEL_ENV ?? "local"; // production | preview | development no Vercel
  const supabase = await criarClienteServidor();
  const { error } = await supabase.from("cursos").select("id").limit(1);
  if (error) console.error("saude: banco indisponível", error.message);
  const banco = error ? "erro" : "ok";
  return { status: banco, banco, versao, ambiente };
}
`;
const ROTA_SAUDE_D = `import { verificarSaude } from "@/services/saude";

export async function GET() {
  const saude = await verificarSaude();
  return Response.json(saude, { status: saude.status === "ok" ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
`;
const PAG_STATUS = `import type { Metadata } from "next";
import { verificarSaude } from "@/services/saude";

export const metadata: Metadata = { title: "Status" };

export default async function Status() {
  const s = await verificarSaude();
  return (
    <main className="mx-auto max-w-md space-y-3 p-8">
      <h1 className="text-2xl font-bold">Status do Portal</h1>
      <dl className="grid grid-cols-2 gap-2 rounded-xl bg-white p-4 shadow-sm">
        <dt>Versão</dt><dd id="versao">{s.versao}</dd>
        <dt>Ambiente</dt><dd id="ambiente">{s.ambiente}</dd>
        <dt>Banco</dt><dd id="banco" className={s.banco === "ok" ? "text-green-700" : "text-red-700"}>{s.banco}</dd>
      </dl>
    </main>
  );
}
`;
const PAG_STATUS_INI = `// Desafio: mostre versão (#versao), ambiente (#ambiente) e banco (#banco), com o título "Status".
export default async function Status() {
  return <main className="p-8"><h1 className="text-2xl font-bold">Status do Portal</h1></main>;
}
`;
const D24_BASE = OF24_SOL;

/* Labs */
const LAB24_ENV_PAGE = `import { lerEnv } from "@/lib/env";

// Apague uma linha do .env.local e veja o erro com o nome da variável
export default function Pagina() {
  const env = lerEnv();
  return (
    <main className="max-w-md space-y-2 p-8 text-sm">
      <h1 className="text-xl font-bold">Ambiente conferido</h1>
      <p>Supabase: {env.supabaseUrl}</p>
      <p>Site: {env.siteUrl}</p>
      <p>Versão: {env.versao}</p>
      <p>Ambiente do Node: {process.env.NODE_ENV}</p>
    </main>
  );
}
`;

MODS.push({
id:'deploy', n:24, u:6, curto:'Deploy e publicação',
titulo:'Deploy e publicação',
sub:'GitHub, Vercel, ambientes, variáveis, logs, build, documentação e CI/CD introdutório',
slides:[
{t:'Como disponibilizar a aplicação?', h:`
<div class="problema"><b>O problema</b>O Portal está pronto, mas só existe no <code>localhost</code>: o banco roda no Docker do seu computador, as chaves estão num <code>.env.local</code> que não vai para o Git, e ninguém mais consegue abrir. A banca da AV6 precisa de um endereço.</div>
<p class="lead">Publicar é levar três coisas para a nuvem, de um jeito que se repete sozinho a cada mudança: o <b>código</b> (GitHub → Vercel), o <b>banco</b> (migrations → Supabase) e a <b>configuração</b> (variáveis de ambiente).</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>entender build de produção, ambientes de preview e de produção;</li>
<li>configurar variáveis de ambiente com segurança e validá-las;</li>
<li>levar as migrations para o Supabase na nuvem e ajustar o Auth;</li>
<li>tratar erros em produção, ler logs e expor uma rota de saúde;</li>
<li>cuidar de metadata, robots e sitemap;</li>
<li>montar um CI no GitHub Actions e documentar o projeto no README.</li></ul></div>`},
{t:'Do push à URL', h:`
<pre class="t">git push ─► GitHub ─► GitHub Actions: lint, testes, build   (CI)
                  └─► Vercel: npm run build ─► deploy ─► https://…vercel.app   (CD)</pre>
<table class="cmp"><tr><th>Ambiente</th><th>Quando</th><th>Endereço</th><th>Banco</th></tr>
<tr><td><b>Development</b></td><td><code>npm run dev</code></td><td>localhost:3000</td><td>Supabase local</td></tr>
<tr><td><b>Preview</b></td><td>Push em outra branch ou pull request</td><td>Uma URL por deploy</td><td>Supabase de teste (ou o mesmo, com cuidado)</td></tr>
<tr><td><b>Production</b></td><td>Push (ou merge) na <code>main</code></td><td>Domínio principal</td><td>Supabase de produção</td></tr></table>
<div class="free">Cada deploy no Vercel é imutável: se a versão nova quebrar, <b>Instant Rollback</b> volta para a anterior em segundos.</div>`},
{t:'Build de produção', h:`
<pre class="t">npm run build      # compila, confere os tipos, pré-renderiza o que puder
npm run start      # serve o resultado, como no Vercel</pre>
<pre class="t">Route (app)
┌ ○ /                    ○ estática: gerada no build
├ ○ /entrar
├ ƒ /aluno/boletim       ƒ dinâmica: renderizada a cada pedido (usa cookies)
├ ƒ /api/saude
└ ○ /robots.txt</pre>
<table class="cmp"><tr><th></th><th><code>next dev</code></th><th><code>next build</code> + <code>start</code></th></tr>
<tr><td>Erros de tipo e de lint</td><td>Avisos na tela</td><td><b>Param o build</b></td></tr>
<tr><td>Mensagem de erro de Server Component</td><td>Completa, com a pilha</td><td>Genérica, com um <code>digest</code></td></tr>
<tr><td><code>process.env.NODE_ENV</code></td><td><code>development</code></td><td><code>production</code></td></tr></table>
<div class="free">Regra de ouro: <b>rode <code>npm run build</code> antes de cada push</b>. O que quebra no seu computador quebra no Vercel, só que mais longe.</div>`},
{t:'Variáveis de ambiente', h:`
<table class="cmp"><tr><th>Variável</th><th>Visível no navegador?</th><th>Quando o valor entra</th></tr>
<tr><td><code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>…_PUBLISHABLE_KEY</code>, <code>NEXT_PUBLIC_SITE_URL</code></td><td>Sim</td><td><b>No build</b>: o texto é colado no JavaScript. Mudou? Faça um novo deploy</td></tr>
<tr><td><code>SUPABASE_SECRET_KEY</code></td><td>Nunca</td><td>Em tempo de execução, só no servidor</td></tr></table>
<p>No Vercel: <b>Project → Settings → Environment Variables</b>, marcando em quais ambientes cada uma vale (Production, Preview, Development). Para baixar para o seu computador: <code>vercel env pull .env.local</code>.</p>
<pre class="t">// lib/env.ts: confira uma vez, com o nome do que falta
const faltando = OBRIGATORIAS.filter((nome) =&gt; !fonte[nome]);
if (faltando.length &gt; 0) throw new Error("Variável de ambiente ausente: " + faltando.join(", "));</pre>
<div class="free">No navegador, o Next só substitui <code>process.env.NEXT_PUBLIC_X</code> escrito <b>por extenso</b>. <code>process.env[nome]</code> dá <code>undefined</code> lá. Por isso <code>lerEnv</code> é do servidor (<code>import "server-only"</code>) e o cliente do navegador continua com o nome literal.</div>`},
{t:'Experimente a validação', rota:'/', h:`
<p>A página usa <code>lerEnv()</code>. Abra o <code>.env.local</code> e apague a linha da chave publicável: a mensagem diz exatamente o que falta. Depois troque a URL por <code>127.0.0.1:54321</code> (sem <code>http://</code>).</p>`,
arq:[{n:'app/page.tsx', c:LAB24_ENV_PAGE},{n:'lib/env.ts', c:LIB_ENV},{n:'.env.local', c:ENV24},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Supabase na nuvem', h:`
<pre class="t">npx supabase login
npx supabase link --project-ref &lt;id-do-projeto&gt;   # o id está na URL do painel
npx supabase db push                               # aplica as migrations que faltam (não roda o seed)</pre>
<div class="cards">
<div class="card"><b>Chaves</b><b>Project Settings → API Keys</b>: a publicável vai para <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>; a secreta só para <code>SUPABASE_SECRET_KEY</code>, sem <code>NEXT_PUBLIC_</code>.</div>
<div class="card"><b>Auth → URL Configuration</b><b>Site URL</b> = o domínio de produção. Em <b>Redirect URLs</b>, acrescente <code>https://*-&lt;seu-time&gt;.vercel.app/**</code> para os previews: senão os e-mails de confirmação voltam para o localhost.</div>
<div class="card"><b>Dados</b>O seed é para desenvolvimento. Em produção, crie a coordenação pelo painel (<b>Authentication → Add user</b>) e promova pelo SQL Editor.</div>
<div class="card"><b>Storage e Realtime</b>Buckets, políticas e a publicação vieram nas migrations da aula 22: o <code>db push</code> já leva.</div>
</div>`},
{t:'Erros em produção', h:`
<table class="cmp"><tr><th>Arquivo</th><th>Quando aparece</th></tr>
<tr><td><code>app/error.tsx</code> (cliente)</td><td>Uma página ou layout abaixo dele lançou um erro. Recebe <code>error</code> e <code>reset()</code></td></tr>
<tr><td><code>app/global-error.tsx</code></td><td>O erro foi no layout raiz (precisa ter <code>&lt;html&gt;</code> e <code>&lt;body&gt;</code>)</td></tr>
<tr><td><code>app/not-found.tsx</code></td><td>Rota que não existe, ou <code>notFound()</code> chamado numa página</td></tr></table>
<pre class="t">"use client";
export default function Erro({ error, reset }: { error: Error &amp; { digest?: string }; reset: () =&gt; void }) {
  useEffect(() =&gt; { console.error(error); }, [error]);
  return &lt;&gt;&lt;h1&gt;Algo deu errado&lt;/h1&gt;&lt;button onClick={reset}&gt;Tentar de novo&lt;/button&gt;&lt;/&gt;;
}</pre>
<div class="free">Não mostre <code>error.message</code> ao usuário: em produção ele vem genérico, e em desenvolvimento pode ter detalhes internos (IPs, SQL). O <code>digest</code> liga a tela ao registro no log do servidor.</div>`},
{t:'Experimente o error.tsx', rota:'/instavel?falha=1', h:`
<p>O preview abre <code>/instavel?falha=1</code>, que lança um erro com detalhes internos na mensagem. Veja que a tela não os mostra; o erro vai para a aba <b>Console</b>. Clique em "Tentar de novo", e abra <code>/qualquer-coisa</code> para ver o <code>not-found.tsx</code>.</p>`,
arq:[{n:'app/error.tsx', c:ERRO24},{n:'app/not-found.tsx', c:NAO_ENCONTRADA24},{n:'app/instavel/page.tsx', c:INSTAVEL24},{n:'app/page.tsx', c:`import Link from "next/link";

export default function Inicio() {
  return <main className="space-y-1 p-8"><p><Link className="text-blue-700 underline" href="/instavel?falha=1">Página que falha</Link></p><p><Link className="text-blue-700 underline" href="/nao-existe">Página que não existe</Link></p></main>;
}
`},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Logs e saúde', h:`
<div class="cards">
<div class="card"><b>Logs do Vercel</b><b>Project → Logs</b>: cada requisição, com status, duração e tudo o que o servidor escreveu com <code>console.log</code>/<code>console.error</code>. Filtre por rota, nível e período.</div>
<div class="card"><b>Logs do Supabase</b><b>Logs &amp; Analytics</b>: API, Auth (logins que falharam), Postgres (consultas com erro), Storage, Realtime.</div>
<div class="card"><b>Logue com contexto</b><code>console.error("matricular: vaga esgotada", { turmaId, alunoId })</code>. Nunca senhas, tokens ou chaves.</div>
</div>
<pre class="t">// app/api/saude/route.ts
export async function GET() {
  const { error } = await supabase.from("cursos").select("id").limit(1);
  const cabecalhos = { "Cache-Control": "no-store" };
  if (error) return Response.json({ status: "erro" }, { status: 503, headers: cabecalhos });
  return Response.json({ status: "ok", versao }, { headers: cabecalhos });
}</pre>
<div class="free">Um serviço de monitoramento (UptimeRobot, Better Stack) chama <code>/api/saude</code> a cada minuto e avisa por e-mail quando vier 503.</div>`},
{t:'Metadata, robots e sitemap', h:`
<pre class="t">// app/layout.tsx
export const metadata: Metadata = {
  metadataBase: new URL(lerEnv().siteUrl),
  title: { default: "Portal Acadêmico", template: "%s · Portal Acadêmico" },
  description: "Notas, frequência, materiais e avisos das turmas.",
};
// app/(private)/aluno/boletim/page.tsx
export const metadata: Metadata = { title: "Boletim" };   // → "Boletim · Portal Acadêmico"</pre>
<table class="cmp"><tr><th>Arquivo</th><th>Gera</th></tr>
<tr><td><code>app/robots.ts</code></td><td><code>/robots.txt</code>: o que os buscadores podem visitar</td></tr>
<tr><td><code>app/sitemap.ts</code></td><td><code>/sitemap.xml</code>: a lista das páginas públicas</td></tr>
<tr><td><code>app/icon.png</code>, <code>app/opengraph-image.png</code></td><td>Ícone da aba e imagem do link compartilhado</td></tr></table>
<div class="free"><code>robots.txt</code> não é segurança: é um pedido educado aos buscadores. Quem protege <code>/aluno</code> é o proxy e o RLS.</div>`},
{t:'Experimente robots e sitemap', rota:'/robots.txt', h:`
<p>O preview abre <code>/robots.txt</code>. Depois digite <code>/sitemap.xml</code> na barra de endereço e acrescente uma página pública ao sitemap.</p>`,
arq:[{n:'app/robots.ts', c:ROBOTS24},{n:'app/sitemap.ts', c:SITEMAP24('')},{n:'lib/env.ts', c:LIB_ENV},{n:'.env.local', c:ENV24},{n:'app/page.tsx', c:`export default function Inicio() {
  return <main className="p-8">Abra /robots.txt e /sitemap.xml.</main>;
}
`},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'CI com GitHub Actions', h:`
<pre class="t"># .github/workflows/ci.yml
name: CI
on:
  push: { branches: [main] }
  pull_request:
jobs:
  qualidade:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci             # instala exatamente o package-lock.json
      - run: npm run lint
      - run: npm run test:run
      - run: npm run build</pre>
<div class="cards">
<div class="card"><b>CI</b>Integração contínua: todo push é conferido por uma máquina limpa. O ✓ ou ✕ aparece no commit e no pull request.</div>
<div class="card"><b>CD</b>Entrega contínua: o Vercel publica sozinho. Em <b>Settings → Branches</b> do GitHub, exija o CI verde para fazer merge na <code>main</code>.</div>
<div class="card"><b>Fluxo do time</b>Branch → pull request → preview + CI → revisão → merge → produção.</div>
</div>`},
{t:'Documentação e apresentação', h:`
<div class="cards">
<div class="card"><b>README.md</b>O que é, link de produção, tecnologias, como rodar, variáveis de ambiente, scripts, estrutura e como é o deploy. Quem chega ao repositório decide em 1 minuto se consegue rodar.</div>
<div class="card"><b>.env.example</b>Os nomes das variáveis, sem os valores. Vai para o Git; o <code>.env.local</code> não.</div>
<div class="card"><b>Versões</b><code>git tag v8.0</code> marca o que foi apresentado; as tags das aulas contam a história do projeto.</div>
</div>
<table class="cmp"><tr><th>Roteiro da apresentação (AV6)</th><th>Tempo</th></tr>
<tr><td>Problema e perfis (coordenação, professor, aluno)</td><td>1 min</td></tr>
<tr><td>Demonstração na URL de produção, um perfil por vez</td><td>5 min</td></tr>
<tr><td>Arquitetura: camadas, Supabase, RLS e uma política</td><td>2 min</td></tr>
<tr><td>Qualidade: testes rodando e o CI verde</td><td>1 min</td></tr>
<tr><td>O que faria a seguir</td><td>1 min</td></tr></table>`},
{t:'Checklist de produção', h:`
<table class="cmp"><tr><th>Item</th><th>Como conferir</th></tr>
<tr><td>Build e testes verdes</td><td>✓ no último commit (GitHub Actions)</td></tr>
<tr><td>Variáveis em Production e Preview</td><td><code>/api/saude</code> responde <code>ok</code> com a versão certa</td></tr>
<tr><td>Chave secreta fora do navegador</td><td>Procure <code>sb_secret</code> no código-fonte da página: não pode aparecer</td></tr>
<tr><td>RLS em todas as tabelas</td><td>Supabase → <b>Advisors → Security</b> sem alertas</td></tr>
<tr><td>Auth com as URLs de produção</td><td>Cadastro novo recebe e-mail que abre no domínio certo</td></tr>
<tr><td>Erros amigáveis</td><td>Uma rota inexistente mostra o <code>not-found</code></td></tr>
<tr><td>Documentação</td><td>README com link, como rodar e variáveis</td></tr></table>`}
],
resumo:['Development, Preview e Production: cada push vira um deploy; a <code>main</code> vai para produção e cada PR ganha uma URL.','<code>npm run build</code> antes de cada push: erros de tipo e de lint param o build.','<code>NEXT_PUBLIC_</code> é colado no JavaScript no build; segredos ficam só no servidor. Valide as variáveis com uma função que diz o nome do que falta.','<code>supabase link</code> + <code>db push</code> levam as migrations; ajuste Site URL e Redirect URLs no Auth.','<code>error.tsx</code> mostra uma mensagem amigável e registra o erro; <code>not-found.tsx</code> cuida das rotas que não existem.','Logs do Vercel e do Supabase, e uma rota <code>/api/saude</code> sem cache para o monitoramento.','Metadata com template de título, <code>robots.ts</code> e <code>sitemap.ts</code>.','CI no GitHub Actions (lint, testes, build) e README com como rodar, variáveis e deploy.'],
oficinaIntro:`<p>O Portal está completo. Agora prepare-o para produção: valide as variáveis de ambiente, crie a rota de saúde, as páginas de erro, a metadata, o <code>robots</code> e o <code>sitemap</code>, o CI e o README. A página <code>/instavel?falha=1</code> já existe para testar os erros.</p>`,
oficina:{rota:'/', abrir:'lib/env.ts', arquivos:Object.assign({}, OF24_BASE, {'lib/env.ts':LIB_ENV_INI, '.github/workflows/ci.yml':CI24_INI, 'README.md':README24_INI}),
sol:OF24_SOL},
pratica:[
{t:'Valide as variáveis de ambiente', d:'Em <code>lib/env.ts</code>, <code>lerEnv(fonte = process.env)</code> lança <code>"Variável de ambiente ausente: "</code> + os nomes que faltam (<code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>), recusa URL sem <code>http://</code>/<code>https://</code> e devolve <code>siteUrl</code> e <code>versao</code> de <code>NEXT_PUBLIC_SITE_URL</code> e <code>NEXT_PUBLIC_APP_VERSION</code> (padrões <code>http://localhost:3000</code> e <code>dev</code>).', obs:'Recebe a fonte como parâmetro: fica fácil de testar.',
check: async t => { const ler = async f => { try { return await t.acao('lib/env.ts', 'lerEnv', f); } catch (e) { return 'erro: ' + e.message; } }; const vazio = await ler({}); const semChave = await ler({ NEXT_PUBLIC_SUPABASE_URL: 'https://x.supabase.co' }); const urlRuim = await ler({ NEXT_PUBLIC_SUPABASE_URL: 'x.supabase.co', NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'k' }); const ok = await ler({ NEXT_PUBLIC_SUPABASE_URL: 'https://x.supabase.co', NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'k' }); const cheio = await ler({ NEXT_PUBLIC_SUPABASE_URL: 'https://x.supabase.co', NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'k', NEXT_PUBLIC_SITE_URL: 'https://portal.app', NEXT_PUBLIC_APP_VERSION: '8.0.0' }); const r = typeof vazio === 'string' && /ausente/.test(vazio) && /NEXT_PUBLIC_SUPABASE_URL/.test(vazio) && /PUBLISHABLE_KEY/.test(vazio) && typeof semChave === 'string' && /PUBLISHABLE_KEY/.test(semChave) && !/SUPABASE_URL/.test(semChave.replace('erro: ', '').replace(/.*ausente: /, '')) && typeof urlRuim === 'string' && typeof ok === 'object' && ok.siteUrl === 'http://localhost:3000' && ok.versao === 'dev' && cheio.siteUrl === 'https://portal.app' && cheio.versao === '8.0.0' && cheio.supabaseChave === 'k'; return t.ok(r, 'Sem nada: ' + JSON.stringify(vazio) + ' · só a URL: ' + JSON.stringify(semChave) + ' · URL sem http: ' + JSON.stringify(urlRuim) + ' · completo: ' + JSON.stringify(cheio)); }},
{t:'O cliente do servidor usa lerEnv', d:'Em <code>lib/supabase/server.ts</code>, troque <code>process.env.NEXT_PUBLIC_SUPABASE_URL!</code> e a chave por <code>const { supabaseUrl, supabaseChave } = lerEnv();</code>.', obs:'O cliente do navegador (<code>client.ts</code>) continua com <code>process.env.NEXT_PUBLIC_...</code> por extenso: no navegador só esse formato funciona.',
check: async t => { const f = t.fonte('lib/supabase/server.ts'); if (!/lerEnv\(\)/.test(f) || /process\.env\.NEXT_PUBLIC_SUPABASE_URL/.test(f)) return t.ok(false, 'Use lerEnv() no lugar de process.env no server.ts.'); if (/lerEnv|@\/lib\/env/.test(t.fonte('lib/supabase/client.ts'))) return t.ok(false, 'O client.ts roda no navegador: deixe process.env.NEXT_PUBLIC_... por extenso.'); const ok = await t.entrar('ana@profjon.com.br'); return t.ok(ok, 'O login parou de funcionar depois da troca.'); }},
{t:'Rota de saúde', d:'Crie <code>app/api/saude/route.ts</code> com <code>GET</code>: consulta <code>cursos</code> (<code>.select("id").limit(1)</code>) e responde <code>{ status: "ok", banco: "ok", versao }</code>, ou <b>503</b> com <code>{ status: "erro", banco: "erro", versao }</code> se o banco falhar. Sempre com <code>Cache-Control: no-store</code>.', obs:'Registre a falha com <code>console.error</code>: é o que aparece nos logs do Vercel.',
check: async t => { const r = await t.pedir('/api/saude'); if (r.status !== 200 || !r.json) return t.ok(false, 'GET /api/saude respondeu ' + r.status + ': ' + r.corpo.slice(0, 120)); const okOk = r.json.status === 'ok' && r.json.banco === 'ok' && r.json.versao === '8.0.0' && /no-store/.test(r.headers['cache-control'] || ''); await t.sql('revoke select on cursos from anon, authenticated'); const f = await t.pedir('/api/saude'); await t.sql('grant select on cursos to anon, authenticated'); return t.ok(okOk && f.status === 503 && f.json && f.json.status === 'erro', 'Normal: ' + r.status + ' ' + r.corpo + ' (cache-control: ' + r.headers['cache-control'] + ') · banco fora: ' + f.status + ' ' + f.corpo); }},
{t:'Páginas de erro', d:'Crie <code>app/error.tsx</code> (cliente): título <b>Algo deu errado</b>, botão <b>Tentar de novo</b> chamando <code>reset</code> e <code>console.error(error)</code> num <code>useEffect</code>, <b>sem mostrar</b> <code>error.message</code>. E <code>app/not-found.tsx</code>: <b>Página não encontrada</b> com um link para <code>/</code>.', obs:'Teste com <code>/instavel?falha=1</code> e com <code>/nao-existe</code>.',
check: async t => { await t.ir('/instavel?falha=1'); await t.esperar(() => /Algo deu errado/.test(t.texto()), 4000); const tx = t.texto(); const botao = t.$$('button').some(b => /Tentar de novo/.test(b.textContent)); if (!/Algo deu errado/.test(tx) || !botao) return t.ok(false, 'Esperava "Algo deu errado" e o botão "Tentar de novo": ' + tx.slice(0, 120)); if (/10\.0\.0\.12|falha simulada/.test(tx)) return t.ok(false, 'A tela mostra a mensagem interna do erro. Não use error.message.'); await t.ir('/nao-existe'); await t.esperar(() => /Página não encontrada/.test(t.texto()), 3000); const link = t.$$('a').some(a => a.getAttribute('href') === '/'); return t.ok(/Página não encontrada/.test(t.texto()) && link, 'Em /nao-existe, esperava "Página não encontrada" e um link para /.'); }},
{t:'Metadata com template', d:'No layout raiz: <code>metadataBase: new URL(lerEnv().siteUrl)</code>, <code>title: { default: "Portal Acadêmico", template: "%s · Portal Acadêmico" }</code> e uma <code>description</code>. Na página do boletim, <code>export const metadata = { title: "Boletim" }</code>.', obs:'O título da aba do boletim fica "Boletim · Portal Acadêmico".',
check: async t => { if (!/metadataBase/.test(t.fonte('app/layout.tsx')) || !/description/.test(t.fonte('app/layout.tsx'))) return t.ok(false, 'Acrescente metadataBase e description ao layout.'); await t.ir('/'); const inicio = t.titulo(); await t.entrar('ana@profjon.com.br'); await t.ir('/aluno/boletim'); await t.esperar(() => t.$$('li.linha').length > 0, 5000); const b = t.titulo(); return t.ok(inicio === 'Portal Acadêmico' && b === 'Boletim · Portal Acadêmico', 'Títulos: início "' + inicio + '", boletim "' + b + '".'); }},
{t:'robots.txt e sitemap.xml', d:'<code>app/robots.ts</code>: permite <code>/</code>, bloqueia <code>/aluno</code>, <code>/professor</code>, <code>/coordenacao</code> e <code>/api/</code>, e aponta o sitemap em <code>siteUrl + "/sitemap.xml"</code>. <code>app/sitemap.ts</code>: as páginas públicas <code>/</code> e <code>/entrar</code> com a <code>siteUrl</code>.', obs:'Use <code>MetadataRoute.Robots</code> e <code>MetadataRoute.Sitemap</code> de "next".',
check: async t => { const r = await t.pedir('/robots.txt'); const s = await t.pedir('/sitemap.xml'); const okR = r.status === 200 && ['/aluno', '/professor', '/coordenacao', '/api/'].every(p => new RegExp('Disallow: ' + p.replace(/\//g, '\\/')).test(r.corpo)) && /Sitemap: http:\/\/localhost:3000\/sitemap\.xml/.test(r.corpo); const okS = s.status === 200 && /<loc>http:\/\/localhost:3000\/<\/loc>/.test(s.corpo) && /<loc>http:\/\/localhost:3000\/entrar<\/loc>/.test(s.corpo); return t.ok(okR && okS, 'robots.txt: ' + r.corpo.replace(/\n/g, ' ⏎ ').slice(0, 200) + ' · sitemap: ' + s.corpo.replace(/\s+/g, ' ').slice(0, 200)); }},
{t:'CI e README', d:'Complete <code>.github/workflows/ci.yml</code>: em <code>push</code> na <code>main</code> e em <code>pull_request</code>, com Node 22, rode <code>npm ci</code>, <code>npm run lint</code>, <code>npm run test:run</code> e <code>npm run build</code> (com as variáveis públicas de mentira em <code>env:</code>). No <code>README.md</code>, as seções <b>Como rodar</b>, <b>Variáveis de ambiente</b> e <b>Deploy</b>.', obs:'O playground não roda o GitHub Actions: a verificação confere o arquivo. No seu repositório, o ✓ aparece no próximo push.',
check: async t => { const c = t.fonte('.github/workflows/ci.yml'); const faltaCi = ['on:', 'push', 'pull_request', 'runs-on', 'actions/checkout', 'actions/setup-node', 'npm ci', 'npm run lint', 'npm run test:run', 'npm run build', 'NEXT_PUBLIC_SUPABASE_URL'].filter(x => !c.includes(x)); const r = t.fonte('README.md'); const faltaR = ['Como rodar', 'Variáveis de ambiente', 'Deploy'].filter(x => !new RegExp('^#{2,3} .*' + x, 'mi').test(r)); return t.ok(!faltaCi.length && !faltaR.length, (faltaCi.length ? 'No ci.yml falta: ' + faltaCi.join(', ') + '. ' : '') + (faltaR.length ? 'No README falta a seção: ' + faltaR.join(', ') + '.' : '')); }}
],
quiz:[
{q:'Você mudou <code>NEXT_PUBLIC_SITE_URL</code> no painel do Vercel e o site continua com o valor antigo. Por quê?', ops:['O Vercel está fora do ar','Variáveis NEXT_PUBLIC_ entram no JavaScript no build: precisa de um novo deploy','Faltou reiniciar o navegador','O Supabase guarda em cache'], ok:1, exp:'O valor é colado no código durante o build. Mudou a variável, refaça o deploy.'},
{q:'Onde a <code>SUPABASE_SECRET_KEY</code> pode aparecer?', ops:['Em NEXT_PUBLIC_SUPABASE_SECRET_KEY','Só em variáveis do servidor, no painel do Vercel e no .env.local','No README','No ci.yml, com o valor real'], ok:1, exp:'Ela ignora o RLS. Nunca com NEXT_PUBLIC_, nunca no Git.'},
{q:'O que <code>npx supabase db push</code> faz?', ops:['Apaga o banco da nuvem','Aplica no projeto ligado as migrations que ainda não rodaram lá','Roda o seed em produção','Publica o site'], ok:1, exp:'As mesmas migrations do desenvolvimento vão para a nuvem, em ordem. O seed não vai.'},
{q:'Um push numa branch <code>feature/materiais</code> com o Vercel ligado ao repositório gera:', ops:['Nada','Um deploy de preview com uma URL própria','Um deploy em produção','Um erro'], ok:1, exp:'Produção é só a branch principal; as outras viram previews.'},
{q:'Por que o <code>error.tsx</code> não deve mostrar <code>error.message</code>?', ops:['Porque não existe','Porque em produção vem genérico e em desenvolvimento pode expor detalhes internos; o digest liga a tela ao log','Porque é lento','Porque o Next proíbe'], ok:1, exp:'Mostre uma mensagem amigável e registre o erro; o detalhe fica no log do servidor.'},
{q:'O <code>robots.txt</code> com <code>Disallow: /aluno</code> protege a área do aluno?', ops:['Sim, bloqueia o acesso','Não: só pede aos buscadores que não indexem. Quem protege é o proxy e o RLS','Só no Chrome','Só em produção'], ok:1, exp:'É um aviso para robôs bem-comportados, não uma trava.'},
{q:'Por que <code>/api/saude</code> responde com <code>Cache-Control: no-store</code>?', ops:['Para ficar mais rápida','Para cada chamada do monitoramento conferir o banco de verdade, e não receber uma resposta guardada','Por causa do RLS','Não faz diferença'], ok:1, exp:'Uma resposta em cache diria "ok" mesmo com o banco fora.'},
{q:'No CI, por que <code>npm ci</code> e não <code>npm install</code>?', ops:['É mais bonito','Instala exatamente as versões do package-lock.json, numa pasta limpa, e falha se o lock estiver desatualizado','Instala menos pacotes','Não precisa de internet'], ok:1, exp:'Builds reproduzíveis: a máquina do CI usa as mesmas versões que você.'}
],
prog:[
{t:'Teste o lerEnv', enun:'Escreva testes Vitest para <code>lerEnv</code>: sem nada, só com a URL, URL sem protocolo, e completo (conferindo os valores padrão de <code>siteUrl</code> e <code>versao</code>).', dica:'Como <code>lerEnv</code> recebe a fonte, passe objetos: <code>expect(() =&gt; lerEnv({})).toThrow("NEXT_PUBLIC_SUPABASE_URL")</code>.',
coment:'Receber <code>process.env</code> como parâmetro padrão é uma pequena injeção de dependência: o teste não precisa mexer no ambiente real.',
arq:[{n:'lib/env.test.ts', c:`import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({})); // no teste não há "servidor": ignora a trava
import { lerEnv } from "@/lib/env";

const BASE = { NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_x" };

describe("lerEnv", () => {
  it("sem nada, diz os dois nomes", () => {
    expect(() => lerEnv({})).toThrow("NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  });

  it("só com a URL, falta a chave", () => {
    expect(() => lerEnv({ NEXT_PUBLIC_SUPABASE_URL: BASE.NEXT_PUBLIC_SUPABASE_URL })).toThrow("PUBLISHABLE_KEY");
  });

  it("recusa URL sem protocolo", () => {
    expect(() => lerEnv({ ...BASE, NEXT_PUBLIC_SUPABASE_URL: "abc.supabase.co" })).toThrow("http");
  });

  it("completo, com os padrões", () => {
    expect(lerEnv(BASE)).toEqual({
      supabaseUrl: "https://abc.supabase.co",
      supabaseChave: "sb_publishable_x",
      siteUrl: "http://localhost:3000",
      versao: "dev",
    });
  });
});
`},{n:'lib/env.ts', c:LIB_ENV},{n:'app/page.tsx', c:LAB_TESTES_PAGE},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]},
{t:'Erro de uma área só', enun:'Crie um <code>error.tsx</code> só para a área do professor, com uma mensagem própria e um link para voltar às notas. O <code>error.tsx</code> raiz continua valendo para o resto.', dica:'Coloque o arquivo em <code>app/(private)/professor/error.tsx</code>: o erro sobe até o <code>error.tsx</code> mais próximo.',
coment:'Erros ficam contidos: o layout acima do <code>error.tsx</code> (cabeçalho, menu) continua na tela.',
arq:[{n:'app/(private)/professor/error.tsx', c:`"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErroProfessor({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("área do professor:", error); }, [error]);
  return (
    <main className="mx-auto max-w-md space-y-3 p-8">
      <h1 className="text-xl font-bold">Não foi possível carregar esta tela do professor</h1>
      <div className="flex gap-2">
        <button onClick={reset} className="rounded border px-3 py-1">Tentar de novo</button>
        <Link href="/professor" className="rounded border px-3 py-1">Voltar às notas</Link>
      </div>
    </main>
  );
}
`},{n:'app/(private)/professor/relatorio/page.tsx', c:`// Simula uma falha só nesta tela
export default async function Relatorio() {
  throw new Error("relatório: tempo esgotado");
}
`},{n:'app/(private)/professor/page.tsx', c:`import Link from "next/link";

export default function Professor() {
  return <main className="p-8"><Link className="text-blue-700 underline" href="/professor/relatorio">Abrir o relatório (falha)</Link></main>;
}
`},{n:'app/error.tsx', c:ERRO24},{n:'app/page.tsx', c:`import Link from "next/link";

export default function Inicio() {
  return <main className="p-8"><Link className="text-blue-700 underline" href="/professor">Área do professor</Link></main>;
}
`},{n:'app/layout.tsx', c:LAYOUT},{n:'app/globals.css', c:CSS}]}
],
desafio:{titulo:'Página de status', rota:'/status', abrir:'services/saude.ts',
enun:`<p>A coordenação quer uma página pública <code>/status</code> com a versão, o ambiente e o estado do banco, e a API de saúde deve dizer exatamente o mesmo.</p>
<p>Crie <code>services/saude.ts</code> com <code>verificarSaude()</code>, que devolve <code>{ status, banco, versao, ambiente }</code> (ambiente: <code>process.env.VERCEL_ENV ?? "local"</code>). A rota <code>/api/saude</code> e a página <code>/status</code> passam a usá-la. Na página: <code>#versao</code>, <code>#ambiente</code> e <code>#banco</code>, com o título <b>Status</b>. Acrescente <code>/status</code> ao sitemap.</p>`,
arquivos:Object.assign({}, D24_BASE, {'services/saude.ts':`// Desafio: verificarSaude() usada pela API e pela página /status\n`, 'app/status/page.tsx':PAG_STATUS_INI}),
sol:Object.assign({}, D24_BASE, {'services/saude.ts':SERV_SAUDE, 'app/api/saude/route.ts':ROTA_SAUDE_D, 'app/status/page.tsx':PAG_STATUS, 'app/sitemap.ts':SITEMAP24(`
    { url: siteUrl + "/status", changeFrequency: "daily", priority: 0.3 },`)}),
req:[
{t:'Uma verificação para os dois', check: async t => { let s; try { s = await t.acao('services/saude.ts', 'verificarSaude'); } catch (e) { return t.ok(false, 'services/saude.ts deve exportar verificarSaude(): ' + e.message); } const usa = /verificarSaude/.test(t.fonte('app/api/saude/route.ts')) && /verificarSaude/.test(t.fonte('app/status/page.tsx')); return t.ok(s && s.status === 'ok' && s.banco === 'ok' && s.versao === '8.0.0' && s.ambiente === 'local' && usa, 'verificarSaude() devolveu ' + JSON.stringify(s) + (usa ? '' : '; a rota e a página devem usá-la.')); }},
{t:'A API continua igual', check: async t => { const r = await t.pedir('/api/saude'); await t.sql('revoke select on cursos from anon, authenticated'); const f = await t.pedir('/api/saude'); await t.sql('grant select on cursos to anon, authenticated'); return t.ok(r.status === 200 && r.json && r.json.ambiente === 'local' && /no-store/.test(r.headers['cache-control'] || '') && f.status === 503, 'Normal: ' + r.status + ' ' + r.corpo + ' · banco fora: ' + f.status); }},
{t:'A página mostra o status', check: async t => { t.limparCookies(); await t.ir('/status'); await t.esperar(() => t.$('#versao'), 4000); const v = k => (t.$('#' + k) || {}).textContent; return t.ok(v('versao') === '8.0.0' && v('ambiente') === 'local' && v('banco') === 'ok', 'Sem login, /status deve mostrar 8.0.0, local e ok (veio ' + [v('versao'), v('ambiente'), v('banco')].join(', ') + ').'); }},
{t:'Título da aba', check: async t => { await t.ir('/status'); return t.ok(t.titulo() === 'Status · Portal Acadêmico', 'O título é "' + t.titulo() + '".'); }},
{t:'No sitemap', check: async t => { const s = await t.pedir('/sitemap.xml'); return t.ok(/<loc>http:\/\/localhost:3000\/status<\/loc>/.test(s.corpo) && /<loc>http:\/\/localhost:3000\/entrar<\/loc>/.test(s.corpo), 'O sitemap deve ter /status (e manter / e /entrar).'); }}
]},
projeto:{versao:'V8.0',
intro:`<p>Fecha a <b>V8.0</b> e o curso: o Portal Acadêmico no ar, com CI, documentação e pronto para a apresentação da <b>AV6</b> (projeto final, 25%).</p>`,
lab:{rota:'/api/saude', arquivos:ARQS({'src/repositories/notas.ts':REPO_NOTAS, 'src/services/boletim.ts':SERV_BOLETIM, 'src/utils/notas.ts':UTIL_NOTAS, 'src/lib/supabase/proxy.ts':SUPA_PROXY, 'src/proxy.ts':PROXY20, 'src/app/(private)/aluno/page.tsx':AREA_PAGE('aluno', 'Área do aluno'), 'src/lib/env.ts':LIB_ENV, 'src/lib/supabase/server.ts':SUPA_SERVER24, 'src/app/api/saude/route.ts':ROTA_SAUDE, 'src/app/error.tsx':ERRO24, 'src/app/not-found.tsx':NAO_ENCONTRADA24, 'src/app/layout.tsx':LAYOUT24, 'src/app/robots.ts':ROBOTS24, 'src/app/sitemap.ts':SITEMAP24(''), 'src/app/page.tsx':INICIO20, 'src/app/entrar/page.tsx':PAG_ENTRAR, 'src/components/FormAuth.tsx':FORM_AUTH, 'src/app/actions/auth.ts':ACOES_AUTH, 'src/lib/perfil.ts':LIB_PERFIL(true), 'src/types/database.ts':DB22, '.env.local':ENV24, 'README.md':README24, '.github/workflows/ci.yml':CI24}).concat(ARQS(MIGS_U6))},
passos:[
{t:'Prepare o código', arq:[{n:'src/app/(private)/aluno/boletim/page.tsx', c:BOLETIM24},{n:'src/lib/env.ts', c:LIB_ENV},{n:'src/lib/supabase/server.ts', c:SUPA_SERVER24},{n:'src/app/api/saude/route.ts', c:ROTA_SAUDE},{n:'src/app/error.tsx', c:ERRO24},{n:'src/app/not-found.tsx', c:NAO_ENCONTRADA24},{n:'src/app/layout.tsx', c:LAYOUT24},{n:'src/app/robots.ts', c:ROBOTS24},{n:'src/app/sitemap.ts', c:SITEMAP24('')},{n:'.env.example', c:ENV_EXEMPLO}], cmd:`npm run build
npm run start   # abra http://localhost:3000/api/saude`},
{t:'Supabase na nuvem', d:'<p>Em <a href="https://supabase.com/dashboard" target="_blank">supabase.com/dashboard</a>, <b>New project</b> (região São Paulo, guarde a senha do banco).</p>', cmd:`npx supabase login
npx supabase link --project-ref <id-do-projeto>
npx supabase db push`, depois:'<p>Em <b>Authentication → Users → Add user</b>, crie o usuário da coordenação; no <b>SQL Editor</b>, <code>update perfis set papel = \'coordenador\' where id = \'&lt;id&gt;\';</code>. Copie a URL e as chaves em <b>Project Settings → API Keys</b>.</p>'},
{t:'Projeto no Vercel', d:'<p>Em <a href="https://vercel.com/new" target="_blank">vercel.com/new</a>, importe o repositório <code>academico-web</code> do GitHub. O Vercel reconhece o Next.js. Antes de <b>Deploy</b>, em <b>Environment Variables</b>:</p>', arq:[{n:'Environment Variables (Production e Preview)', c:`NEXT_PUBLIC_SUPABASE_URL=https://<id-do-projeto>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
NEXT_PUBLIC_SITE_URL=https://academico-web.vercel.app
NEXT_PUBLIC_APP_VERSION=8.0.0`}], depois:'<p>Depois do primeiro deploy, abra <code>https://&lt;seu-projeto&gt;.vercel.app/api/saude</code>: <code>{"status":"ok"}</code>.</p>'},
{t:'Auth com as URLs de produção', d:'<p>No Supabase, <b>Authentication → URL Configuration</b>: <b>Site URL</b> = <code>https://academico-web.vercel.app</code>; em <b>Redirect URLs</b>, <code>https://academico-web.vercel.app/**</code> e <code>https://*-&lt;seu-time&gt;.vercel.app/**</code> (previews). Teste: cadastro novo, e-mail de confirmação, login com cada perfil.</p>'},
{t:'CI e README', arq:[{n:'.github/workflows/ci.yml', c:CI24},{n:'README.md', c:README24}], cmd:`git add .
git commit -m "Aula 24: CI, README e preparação para produção"
git push`, depois:'<p>No GitHub, aba <b>Actions</b>: o CI roda. Em <b>Settings → Branches → Add rule</b> para a <code>main</code>, marque <b>Require status checks to pass</b> com o job <code>qualidade</code>.</p>'},
{t:'Fluxo com preview', cmd:`git switch -c ajuste-rodape
# faça uma mudança pequena
git commit -am "Rodapé com a versão"
git push -u origin ajuste-rodape`, depois:'<p>Abra o pull request: o CI roda e o Vercel comenta com a URL de preview. Confira, faça o merge e veja a produção atualizar. Em <b>Deployments</b>, experimente o <b>Instant Rollback</b>.</p>'},
{t:'Rubrica da AV6 (projeto final · 25%)', d:`<p>Nota de 0 a 10, convertida no peso da AV6. Em cada critério: <b>completo</b> vale a pontuação inteira, <b>parcial</b> metade, <b>ausente</b> zero. A banca confere tudo na URL de produção e no repositório.</p>
<table class="cmp"><tr><th>Critério</th><th>Pts</th><th>Completo</th><th>Parcial</th></tr>
<tr><td><b>1. Funcionalidades por perfil</b></td><td>2,5</td><td>Coordenação (alunos, turmas, matrículas, promoção de professor), professor (notas, materiais, avisos, desempenho) e aluno (boletim, materiais, avisos ao vivo) funcionando ponta a ponta</td><td>Um perfil incompleto ou um fluxo quebrado</td></tr>
<tr><td><b>2. Segurança</b></td><td>2,0</td><td>RLS ligado em todas as tabelas com políticas por perfil; políticas no Storage; proxy e <code>exigirPerfil</code>; chave secreta só no servidor; Security Advisor sem alertas</td><td>Políticas genéricas (só "logado") ou alertas no Advisor</td></tr>
<tr><td><b>3. Arquitetura e código</b></td><td>1,5</td><td>Rotas, services e repositories separados; tipos gerados do banco; regras sem duplicação; <code>npm run lint</code> sem erros</td><td>Regras ainda espalhadas nas páginas ou avisos de lint em quantidade</td></tr>
<tr><td><b>4. Testes e CI</b></td><td>1,5</td><td>Vitest nos services (com dublê), pelo menos um teste Playwright do login e CI verde no último commit</td><td>Só testes unitários, ou CI vermelho</td></tr>
<tr><td><b>5. Produção</b></td><td>1,5</td><td>Deploy no Vercel no ar; variáveis validadas; <code>/api/saude</code> ok; <code>error.tsx</code> e <code>not-found.tsx</code>; e-mails do Auth abrindo no domínio de produção</td><td>No ar, mas com algum desses itens faltando</td></tr>
<tr><td><b>6. Documentação e apresentação</b></td><td>1,0</td><td>README completo, <code>.env.example</code>, tags das versões; apresentação em até 10 min, com respostas seguras às perguntas da banca</td><td>README incompleto ou apresentação sem a demonstração por perfil</td></tr>
<tr><td><b>Total</b></td><td><b>10</b></td><td colspan="2"></td></tr></table>
<div class="free"><b>Zeram o critério 2:</b> chave secreta no código do navegador ou no Git, ou uma tabela com dados de alunos sem RLS. <b>Site fora do ar na hora:</b> a demonstração pode ser local, com metade dos pontos do critério 5.</div>`},
{t:'Feche a V8.0 e entregue a AV6', cmd:`npm run lint
npm run test:run
npm run build
git tag v8.0
git tag av6
git push --follow-tags`, depois:'<p>Entregue o link de produção e o do repositório. Ensaie a apresentação com o roteiro dos slides (10 minutos).</p>'}
],
checklist:['<code>lerEnv</code> validando as variáveis e <code>.env.example</code> no Git','<code>/api/saude</code> com 200/503 e <code>no-store</code>','<code>error.tsx</code> e <code>not-found.tsx</code> sem expor detalhes internos','Metadata com template, <code>robots.ts</code> e <code>sitemap.ts</code>','Migrations aplicadas no Supabase da nuvem e Auth com as URLs de produção','Deploy no Vercel com as variáveis em Production e Preview','CI verde (lint, testes, build) e regra de proteção da <code>main</code>','README com link, como rodar, variáveis e deploy; tags <code>v8.0</code> e <code>av6</code>','Autoavaliação feita com a rubrica da AV6'],
commit:`git add .
git commit -m "Aula 24: Portal Acadêmico em produção"
git push`}
});

})();
