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
