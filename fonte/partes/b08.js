/* Aula 08 — Formulários e validação */
const SCHEMA_ALUNO = `import { z } from "zod";

export const alunoSchema = z.object({
  nome: z.string().trim().min(3, "Informe o nome completo (mínimo 3 letras)."),
  email: z.email("E-mail inválido."),
  matricula: z.string().regex(/^\\d{7}$/, "A matrícula tem 7 dígitos."),
});

// O tipo sai do schema: uma única fonte de verdade.
export type AlunoForm = z.infer<typeof alunoSchema>;
`;
const CADASTRO_INI = `"use client";

import { useState } from "react";

interface Aluno {
  id: string;
  nome: string;
  email: string;
  matricula: string;
}

const iniciais: Aluno[] = [
  { id: "1", nome: "Ana Beatriz", email: "ana@profjon.com.br", matricula: "2026001" },
  { id: "2", nome: "Bruno Costa", email: "bruno@profjon.com.br", matricula: "2026002" },
  { id: "3", nome: "Carla Dias", email: "carla@profjon.com.br", matricula: "2026003" },
];

export function CadastroAlunos() {
  const [alunos, setAlunos] = useState<Aluno[]>(iniciais);

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
        <h2 className="font-semibold">Novo aluno</h2>
        <div className="space-y-1">
          <label htmlFor="nome" className="text-sm font-medium">Nome</label>
          <input id="nome" className="w-full rounded-lg border px-3 py-2" />
        </div>
        <div className="space-y-1">
          <label htmlFor="email" className="text-sm font-medium">E-mail</label>
          <input id="email" className="w-full rounded-lg border px-3 py-2" />
        </div>
        <div className="space-y-1">
          <label htmlFor="matricula" className="text-sm font-medium">Matrícula</label>
          <input id="matricula" className="w-full rounded-lg border px-3 py-2" />
        </div>
        <button type="submit" className="w-full rounded-lg bg-blue-600 py-2 font-semibold text-white">Cadastrar</button>
      </form>

      <ul className="divide-y self-start rounded-xl bg-white shadow-sm">
        {alunos.map((a) => (
          <li key={a.id} className="px-4 py-2">
            <p className="font-medium">{a.nome}</p>
            <p className="text-sm text-slate-500">{a.matricula} · {a.email}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
`;
const CADASTRO_SOL = `"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { alunoSchema, type AlunoForm } from "@/schemas/aluno";

interface Aluno extends AlunoForm {
  id: string;
}

const iniciais: Aluno[] = [
  { id: "1", nome: "Ana Beatriz", email: "ana@profjon.com.br", matricula: "2026001" },
  { id: "2", nome: "Bruno Costa", email: "bruno@profjon.com.br", matricula: "2026002" },
  { id: "3", nome: "Carla Dias", email: "carla@profjon.com.br", matricula: "2026003" },
];

const vazio: AlunoForm = { nome: "", email: "", matricula: "" };

export function CadastroAlunos() {
  const [alunos, setAlunos] = useState<Aluno[]>(iniciais);
  const [editando, setEditando] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AlunoForm>({ resolver: zodResolver(alunoSchema), defaultValues: vazio });

  function salvar(dados: AlunoForm) {
    // Regra que depende da lista: fica fora do schema.
    const repetida = alunos.some((a) => a.matricula === dados.matricula && a.id !== editando);
    if (repetida) {
      setError("matricula", { message: "Matrícula já cadastrada." });
      return;
    }
    if (editando) {
      setAlunos((lista) => lista.map((a) => (a.id === editando ? { ...a, ...dados } : a)));
      setMensagem("Aluno atualizado.");
    } else {
      setAlunos((lista) => [...lista, { id: crypto.randomUUID(), ...dados }]);
      setMensagem("Aluno cadastrado.");
    }
    setEditando(null);
    reset(vazio);
  }

  function editar(aluno: Aluno) {
    setEditando(aluno.id);
    setMensagem("");
    reset({ nome: aluno.nome, email: aluno.email, matricula: aluno.matricula });
  }

  function excluir(id: string) {
    setAlunos((lista) => lista.filter((a) => a.id !== id));
    if (editando === id) {
      setEditando(null);
      reset(vazio);
    }
  }

  const campo = (erro?: boolean) =>
    "w-full rounded-lg border px-3 py-2 outline-none focus-visible:ring-2 " +
    (erro ? "border-red-500 focus-visible:ring-red-400" : "border-slate-300 focus-visible:ring-blue-500");

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form onSubmit={handleSubmit(salvar)} noValidate className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
        <h2 className="font-semibold">{editando ? "Editar aluno" : "Novo aluno"}</h2>

        <div className="space-y-1">
          <label htmlFor="nome" className="text-sm font-medium">Nome</label>
          <input id="nome" {...register("nome")} aria-invalid={!!errors.nome} aria-describedby="nome-erro" className={campo(!!errors.nome)} />
          {errors.nome && <p id="nome-erro" role="alert" className="text-sm text-red-600">{errors.nome.message}</p>}
        </div>

        <div className="space-y-1">
          <label htmlFor="email" className="text-sm font-medium">E-mail</label>
          <input id="email" type="email" {...register("email")} aria-invalid={!!errors.email} aria-describedby="email-erro" className={campo(!!errors.email)} />
          {errors.email && <p id="email-erro" role="alert" className="text-sm text-red-600">{errors.email.message}</p>}
        </div>

        <div className="space-y-1">
          <label htmlFor="matricula" className="text-sm font-medium">Matrícula</label>
          <input id="matricula" inputMode="numeric" {...register("matricula")} aria-invalid={!!errors.matricula} aria-describedby="matricula-erro" className={campo(!!errors.matricula)} />
          {errors.matricula && <p id="matricula-erro" role="alert" className="text-sm text-red-600">{errors.matricula.message}</p>}
        </div>

        <div className="flex gap-2">
          <button type="submit" disabled={isSubmitting} className="flex-1 rounded-lg bg-blue-600 py-2 font-semibold text-white disabled:opacity-50">
            {editando ? "Salvar alterações" : "Cadastrar"}
          </button>
          {editando && (
            <button type="button" onClick={() => { setEditando(null); reset(vazio); }} className="rounded-lg border px-3">
              Cancelar
            </button>
          )}
        </div>
        {mensagem && <p role="status" className="text-sm text-green-700">{mensagem}</p>}
      </form>

      <ul className="divide-y self-start rounded-xl bg-white shadow-sm">
        {alunos.map((a) => (
          <li key={a.id} className="flex items-center justify-between gap-2 px-4 py-2">
            <div>
              <p className="font-medium">{a.nome}</p>
              <p className="text-sm text-slate-500">{a.matricula} · {a.email}</p>
            </div>
            <div className="flex gap-1 text-sm">
              <button onClick={() => editar(a)} className="rounded px-2 py-1 text-blue-700 hover:bg-blue-50">Editar</button>
              <button onClick={() => excluir(a.id)} className="rounded px-2 py-1 text-red-700 hover:bg-red-50">Excluir</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
`;
const PAGINA_CADASTRO = `import { CadastroAlunos } from "@/components/CadastroAlunos";

export default function Alunos() {
  return (
    <main className="mx-auto max-w-4xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Alunos</h1>
      <CadastroAlunos />
    </main>
  );
}
`;
const NOTAS_INI = `const alunos = [
  { id: "1", nome: "Ana Beatriz" },
  { id: "2", nome: "Bruno Costa" },
  { id: "3", nome: "Carla Dias" },
  { id: "4", nome: "Diego Ramos" },
];

const avaliacoes = ["P1", "P2", "Trabalho"] as const;

export default function LancarNotas() {
  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Lançar notas · Algoritmos</h1>
    </main>
  );
}
`;

MODS.push({
id:'formularios', n:8, u:2, curto:'Formulários e Zod',
titulo:'Formulários e validação',
sub:'Formulários controlados, React Hook Form, Zod e mensagens de erro',
slides:[
{t:'Como receber e validar informações?', h:`
<div class="problema"><b>O problema</b>A secretaria cadastrou um aluno com o e-mail "ana@" e a matrícula "12". Um professor lançou nota 11 na P1. O sistema aceitou tudo e o boletim saiu errado. Cada formulário precisa recusar dado inválido e explicar, em português claro, o que corrigir.</div>
<p class="lead">Um bom formulário tem três partes: <b>campos</b> que coletam, <b>regras</b> que validam e <b>mensagens</b> que orientam. O <b>React Hook Form</b> cuida dos campos e do envio; o <b>Zod</b> descreve as regras num schema, e desse mesmo schema sai o tipo TypeScript.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>escrever um formulário controlado com <code>useState</code> e entender seus limites;</li>
<li>usar <code>useForm</code>, <code>register</code>, <code>handleSubmit</code> e <code>formState</code>;</li>
<li>criar schemas Zod e derivar tipos com <code>z.infer</code>;</li>
<li>montar um CRUD local: cadastrar, listar, editar e excluir alunos.</li></ul></div>`},
{t:'O formulário na mão', rota:'/', h:`
<p>Dá para fazer só com <code>useState</code>: um estado por campo, <code>onSubmit</code> com <code>preventDefault</code> e um <code>if</code> por regra. Funciona, mas cada campo novo pede mais estado, mais <code>onChange</code> e mais <code>if</code>.</p>`,
arq:[{n:'app/page.tsx', c:`"use client";

import { useState } from "react";

export default function NovoAluno() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [erros, setErros] = useState<{ nome?: string; email?: string }>({});

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); // sem isso, o navegador recarrega a página
    const novos: typeof erros = {};
    if (nome.trim().length < 3) novos.nome = "Informe o nome completo.";
    if (!email.includes("@")) novos.email = "E-mail inválido.";
    setErros(novos);
    if (Object.keys(novos).length === 0) console.log("Enviando", { nome, email });
  }

  return (
    <form onSubmit={enviar} className="max-w-sm space-y-2 p-8">
      <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome" className="w-full rounded border px-3 py-2" />
      {erros.nome && <p className="text-sm text-red-600">{erros.nome}</p>}
      <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-mail" className="w-full rounded border px-3 py-2" />
      {erros.email && <p className="text-sm text-red-600">{erros.email}</p>}
      <button className="rounded bg-blue-600 px-4 py-2 text-white">Enviar</button>
    </form>
  );
}
`}]},
{t:'React Hook Form', h:`
<p class="lead">O <b>React Hook Form</b> registra os campos direto no DOM (não controlados), então digitar não redesenha o formulário inteiro. Você descreve o que quer e ele entrega valores, erros e estado do envio.</p>
<pre class="t">const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm&lt;AlunoForm&gt;();

&lt;form onSubmit={handleSubmit(salvar)}&gt;        // só chama salvar se tudo for válido
  &lt;input {...register("nome")} /&gt;              // liga o campo: name, onChange, onBlur, ref
  {errors.nome &amp;&amp; &lt;p&gt;{errors.nome.message}&lt;/p&gt;}
  &lt;input type="number" {...register("nota", { valueAsNumber: true })} /&gt;
  &lt;button disabled={isSubmitting}&gt;Salvar&lt;/button&gt;
&lt;/form&gt;</pre>
<div class="cards">
<div class="card"><b>handleSubmit</b>Já faz o <code>preventDefault</code>, valida e só então chama a sua função com os dados.</div>
<div class="card"><b>reset</b>Limpa o formulário ou preenche com valores, como ao clicar em Editar.</div>
<div class="card"><b>setError</b>Põe um erro num campo a partir de uma regra sua, como "matrícula já cadastrada".</div>
</div>`},
{t:'Zod: as regras num schema', h:`
<pre class="t">import { z } from "zod";

export const alunoSchema = z.object({
  nome: z.string().trim().min(3, "Informe o nome completo (mínimo 3 letras)."),
  email: z.email("E-mail inválido."),
  matricula: z.string().regex(/^\\d{7}$/, "A matrícula tem 7 dígitos."),
  telefone: z.string().optional(),
});

export type AlunoForm = z.infer&lt;typeof alunoSchema&gt;;   // o tipo sai do schema

const r = alunoSchema.safeParse({ nome: "Ana", email: "ana@", matricula: "12" });
r.success;                    // false
r.error?.issues[0].message;   // "E-mail inválido."</pre>
<table class="cmp"><tr><th>Regra</th><th>Zod</th></tr>
<tr><td>Texto com tamanho</td><td><code>z.string().min(3).max(100)</code></td></tr>
<tr><td>E-mail, URL</td><td><code>z.email()</code>, <code>z.url()</code></td></tr>
<tr><td>Número numa faixa</td><td><code>z.number().min(0).max(10)</code></td></tr>
<tr><td>Uma entre opções</td><td><code>z.enum(["P1", "P2", "Trabalho"])</code></td></tr>
<tr><td>Regra entre campos</td><td><code>.refine((d) =&gt; d.senha === d.confirmacao, { path: ["confirmacao"] })</code></td></tr></table>`},
{t:'Juntando os dois', rota:'/', h:`
<p><code>zodResolver(schema)</code> conecta o Zod ao React Hook Form: as mensagens do schema viram <code>errors.campo.message</code>, e o tipo do formulário é o mesmo do schema.</p>`,
arq:[{n:'components/FormAluno.tsx', c:`"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { alunoSchema, type AlunoForm } from "@/schemas/aluno";

export function FormAluno() {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<AlunoForm>({
    resolver: zodResolver(alunoSchema),
    defaultValues: { nome: "", email: "", matricula: "" },
  });

  async function salvar(dados: AlunoForm) {
    await new Promise((r) => setTimeout(r, 600)); // simula a ida ao servidor
    console.log("Aluno válido:", dados);
    reset();
  }

  return (
    <form onSubmit={handleSubmit(salvar)} noValidate className="max-w-sm space-y-3">
      {(["nome", "email", "matricula"] as const).map((campo) => (
        <div key={campo} className="space-y-1">
          <label htmlFor={campo} className="text-sm font-medium capitalize">{campo}</label>
          <input id={campo} {...register(campo)} aria-invalid={!!errors[campo]} className="w-full rounded-lg border px-3 py-2 aria-[invalid=true]:border-red-500" />
          {errors[campo] && <p role="alert" className="text-sm text-red-600">{errors[campo]?.message}</p>}
        </div>
      ))}
      <button disabled={isSubmitting} className="w-full rounded-lg bg-blue-600 py-2 font-semibold text-white disabled:opacity-50">
        {isSubmitting ? "Salvando…" : "Cadastrar"}
      </button>
    </form>
  );
}
`},{n:'schemas/aluno.ts', c:SCHEMA_ALUNO},{n:'app/page.tsx', c:`import { FormAluno } from "@/components/FormAluno";

export default function Novo() {
  return (
    <main className="p-8">
      <FormAluno />
    </main>
  );
}
`}]},
{t:'Erros que ajudam', h:`
<div class="cards">
<div class="card"><b>Diga como corrigir</b>"A matrícula tem 7 dígitos" ajuda; "Campo inválido" não.</div>
<div class="card"><b>Perto do campo</b>A mensagem logo abaixo, em vermelho e com texto: não dependa só da cor.</div>
<div class="card"><b>Para leitores de tela</b><code>aria-invalid</code> no campo, <code>aria-describedby</code> apontando para a mensagem, <code>role="alert"</code> nela.</div>
<div class="card"><b>Foco no primeiro erro</b>O React Hook Form já faz isso ao enviar com erro.</div>
<div class="card"><b>Sem clique duplo</b>Desative o botão com <code>isSubmitting</code> enquanto envia.</div>
<div class="card"><b>noValidate</b>Desliga os balões nativos do navegador para as mensagens do Zod aparecerem no lugar.</div>
</div>`},
{t:'CRUD local', h:`
<p class="lead">Com o formulário validado, o resto é estado imutável (aula 06): a lista de alunos vive num <code>useState</code> e cada operação cria uma lista nova.</p>
<table class="cmp"><tr><th>Operação</th><th>Código</th></tr>
<tr><td><b>C</b>riar</td><td><code>setAlunos((l) =&gt; [...l, { id: crypto.randomUUID(), ...dados }])</code></td></tr>
<tr><td><b>R</b>ead (listar)</td><td><code>alunos.map(...)</code> no JSX</td></tr>
<tr><td><b>U</b>pdate</td><td><code>setAlunos((l) =&gt; l.map((a) =&gt; a.id === id ? { ...a, ...dados } : a))</code></td></tr>
<tr><td><b>D</b>elete</td><td><code>setAlunos((l) =&gt; l.filter((a) =&gt; a.id !== id))</code></td></tr></table>
<div class="free"><b>Editar é reaproveitar o formulário:</b> guarde o id em edição e chame <code>reset(aluno)</code> para preencher os campos. No envio, se há id em edição, atualize; se não, crie.</div>`},
{t:'Validar no cliente não basta', h:`
<div class="fluxo"><div><b>Navegador</b>Zod valida para dar retorno rápido ao usuário</div><span>→</span><div><b>Rede</b>Qualquer um pode mandar dados direto, sem passar pelo formulário</div><span>→</span><div><b>Servidor</b>O <b>mesmo</b> schema valida de novo antes de gravar</div></div>
<p>A validação no navegador é conforto; a do servidor é segurança. Por isso o schema fica em <code>schemas/</code>, fora dos componentes: na aula 15, a Server Action que grava o aluno importa o mesmo <code>alunoSchema</code>.</p>
<div class="alerta"><b>Tipos não validam nada em tempo de execução.</b> <code>AlunoForm</code> some depois do build. Quem confere os dados que chegam de verdade é o <code>alunoSchema.parse(...)</code>.</div>`}
],
resumo:['Formulário na mão funciona, mas cresce rápido: um estado e um <code>if</code> por campo.','<code>useForm</code> registra campos com <code>register</code>, valida em <code>handleSubmit</code> e expõe <code>errors</code> e <code>isSubmitting</code>.','O schema Zod guarda as regras e as mensagens; <code>z.infer</code> gera o tipo.','Erros acessíveis: perto do campo, com <code>aria-invalid</code>, <code>aria-describedby</code> e <code>role="alert"</code>.','CRUD local com estado imutável; o mesmo schema vai validar no servidor na aula 15.'],
oficinaIntro:`<p>A tela de alunos já tem o formulário e a lista, mas o formulário não faz nada. Ligue React Hook Form e Zod e complete o CRUD. As verificações preenchem os campos <code>#nome</code>, <code>#email</code> e <code>#matricula</code> e enviam o formulário, então mantenha esses ids.</p>`,
oficina:{rota:'/', abrir:'components/CadastroAlunos.tsx', arquivos:{
'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'app/page.tsx':PAGINA_CADASTRO,
'schemas/aluno.ts':`// Crie aqui o alunoSchema com Zod e exporte o tipo AlunoForm.
import { z } from "zod";
`,
'components/CadastroAlunos.tsx':CADASTRO_INI},
sol:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'app/page.tsx':PAGINA_CADASTRO, 'schemas/aluno.ts':SCHEMA_ALUNO, 'components/CadastroAlunos.tsx':CADASTRO_SOL}},
pratica:[
{t:'Escreva o schema do aluno', d:'Em <code>schemas/aluno.ts</code>, exporte <code>alunoSchema = z.object({...})</code> com <b>nome</b> (mínimo 3 letras), <b>email</b> (<code>z.email(...)</code>) e <b>matricula</b> (<code>regex(/^\\d{7}$/, "A matrícula tem 7 dígitos.")</code>). Exporte também <code>type AlunoForm = z.infer&lt;typeof alunoSchema&gt;</code>.', obs:'Passe o mouse sobre <code>AlunoForm</code> no VS Code: o tipo foi gerado a partir das regras.',
check: async t => { const f = t.fonte('schemas/aluno.ts'); if (!/export\s+const\s+alunoSchema\s*=\s*z\.object/.test(f)) return t.ok(false, 'Exporte const alunoSchema = z.object({...}).'); if (!/z\.infer\s*<\s*typeof\s+alunoSchema\s*>/.test(f)) return t.ok(false, 'Exporte o tipo com z.infer<typeof alunoSchema>.'); return t.ok(/nome/.test(f) && /email/.test(f) && /matricula/.test(f) && /7 dígitos/.test(f), 'O schema precisa de nome, email e matricula (com a mensagem "7 dígitos").'); }},
{t:'Ligue o formulário ao Zod', d:'No componente, use <code>useForm&lt;AlunoForm&gt;({ resolver: zodResolver(alunoSchema) })</code>, <code>{...register("nome")}</code> em cada campo e <code>onSubmit={handleSubmit(salvar)}</code> no form. Mostre <code>errors.campo.message</code> abaixo de cada campo e ponha <code>aria-invalid={!!errors.campo}</code> nos inputs.', obs:'Clique em Cadastrar com tudo vazio: os três campos ficam vermelhos e o cursor vai para o primeiro erro.',
check: async t => { const f = t.fonte('components/CadastroAlunos.tsx'); if (!/useForm/.test(f) || !/zodResolver\(\s*alunoSchema\s*\)/.test(f)) return t.ok(false, 'Use useForm com resolver: zodResolver(alunoSchema).'); for (const id of ['nome','email','matricula']) await t.digitar('#' + id, ''); await t.enviar('form'); const inv = t.$$('[aria-invalid="true"]').length; return t.ok(inv >= 3 && /7 dígitos/.test(t.texto()), 'Enviando vazio, os 3 campos ficam com aria-invalid="true" e as mensagens aparecem.'); }},
{t:'Cadastre o aluno na lista', d:'Em <code>salvar(dados)</code>, acrescente o aluno à lista com <code>setAlunos((l) =&gt; [...l, { id: crypto.randomUUID(), ...dados }])</code>.', obs:'A função só é chamada com dados válidos: o <code>handleSubmit</code> barra o resto.',
check: async t => { const antes = t.$$('li').length; await t.digitar('#nome', 'Fábio Nunes'); await t.digitar('#email', 'fabio@profjon.com.br'); await t.digitar('#matricula', '2026006'); await t.enviar('form'); const ok = t.$$('li').length === antes + 1 && /Fábio Nunes/.test(t.texto()); return t.ok(ok, 'Com dados válidos, o aluno deve entrar na lista.'); }},
{t:'Limpe e confirme', d:'Depois de cadastrar, limpe os campos com <code>reset()</code> e mostre <b>Aluno cadastrado.</b> num parágrafo com <code>role="status"</code>.', obs:'Sem o reset, o próximo cadastro começaria com os dados do anterior.',
check: async t => { await t.digitar('#nome', 'Gabriela Lins'); await t.digitar('#email', 'gabi@profjon.com.br'); await t.digitar('#matricula', '2026007'); await t.enviar('form'); return t.ok(t.$('#nome').value === '' && /aluno cadastrado/i.test(t.texto()), 'Após cadastrar, #nome fica vazio e aparece "Aluno cadastrado.".'); }},
{t:'Exclua um aluno', d:'Cada aluno da lista ganha um botão <b>Excluir</b> que o remove com <code>filter</code>.', obs:'O id gerado no cadastro é o que diferencia dois alunos com o mesmo nome.',
check: async t => { const ex = () => t.$$('li button').filter(b => /excluir/i.test(b.textContent)); if (!ex().length) return t.ok(false, 'Cada aluno precisa de um botão "Excluir".'); const antes = t.$$('li').length; const alvo = t.$$('li')[antes - 1]; await t.clicar([...alvo.querySelectorAll('button')].find(b => /excluir/i.test(b.textContent))); const ok = t.$$('li').length === antes - 1; for (const li of t.$$('li').filter(l => /Fábio|Gabriela/.test(l.textContent))) { const b = [...li.querySelectorAll('button')].find(x => /excluir/i.test(x.textContent)); if (b) await t.clicar(b); } return t.ok(ok, 'Excluir deve tirar o aluno da lista.'); }},
{t:'Recuse matrícula repetida', d:'Antes de salvar, confira se a matrícula já existe na lista. Se existir, use <code>setError("matricula", { message: "Matrícula já cadastrada." })</code> e não cadastre.', obs:'Essa regra depende da lista, por isso não cabe no schema. No servidor, quem garante é uma constraint <code>unique</code> no banco (aula 17).',
check: async t => { const antes = t.$$('li').length; await t.digitar('#nome', 'Outra Pessoa'); await t.digitar('#email', 'outra@profjon.com.br'); await t.digitar('#matricula', '2026001'); await t.enviar('form'); const ok = /já cadastrada/i.test(t.texto()) && t.$$('li').length === antes; await t.digitar('#nome', ''); await t.digitar('#email', ''); await t.digitar('#matricula', ''); return t.ok(ok, 'Com a matrícula 2026001, mostre "Matrícula já cadastrada." e não acrescente ninguém.'); }},
{t:'Edite um aluno', d:'Um botão <b>Editar</b> em cada aluno guarda o id em edição e preenche o formulário com <code>reset(aluno)</code>. No envio, se há id em edição, atualize com <code>map</code> em vez de criar.', obs:'A checagem de matrícula repetida deve ignorar o próprio aluno em edição.',
check: async t => { const li0 = () => t.$$('li')[0]; const ed = () => [...li0().querySelectorAll('button')].find(b => /editar/i.test(b.textContent)); if (!ed()) return t.ok(false, 'Cada aluno precisa de um botão "Editar".'); const nomeOrig = li0().querySelector('p') ? li0().querySelector('p').textContent : 'Ana Beatriz'; const antes = t.$$('li').length; await t.clicar(ed()); if (t.$('#nome').value !== nomeOrig) return t.ok(false, 'Ao clicar em Editar, o formulário deve ser preenchido com o aluno.'); await t.digitar('#nome', 'Ana B. Souza'); await t.enviar('form'); const ok = /Ana B\. Souza/.test(li0().textContent) && t.$$('li').length === antes; await t.clicar(ed()); await t.digitar('#nome', nomeOrig); await t.enviar('form'); return t.ok(ok, 'Salvar a edição atualiza o mesmo aluno, sem criar outro.'); }}
],
quiz:[
{q:'O que <code>handleSubmit(salvar)</code> faz antes de chamar <code>salvar</code>?', ops:['Nada','Impede o recarregamento, coleta os valores e valida; só chama salvar se tudo estiver válido','Envia os dados para o servidor','Limpa o formulário'], ok:1, exp:'Com dados inválidos, salvar nem é chamada e os erros vão para formState.errors.'},
{q:'De onde vem o tipo em <code>type AlunoForm = z.infer&lt;typeof alunoSchema&gt;</code>?', ops:['Da interface Aluno','Do próprio schema: as regras definem o tipo','Do banco de dados','Do React Hook Form'], ok:1, exp:'O schema é a única fonte de verdade: mudou uma regra, o tipo acompanha.'},
{q:'Qual schema aceita notas de 0 a 10?', ops:['<code>z.string().min(0).max(10)</code>','<code>z.number().min(0).max(10)</code>','<code>z.number().length(10)</code>','<code>z.enum([0, 10])</code>'], ok:1, exp:'min e max em z.number limitam o valor. Em z.string limitam o tamanho do texto.'},
{q:'Um <code>&lt;input type="number"&gt;</code> registrado com <code>register("nota")</code> entrega:', ops:['Um number','Uma string, a não ser que use { valueAsNumber: true }','Um boolean','undefined'], ok:1, exp:'Campos HTML sempre entregam texto. valueAsNumber converte; campo vazio vira NaN, que o z.number recusa.'},
{q:'Por que a regra "matrícula já cadastrada" ficou fora do schema?', ops:['Zod não valida textos','Ela depende da lista atual de alunos, que o schema não conhece','Porque é opcional','Por desempenho'], ok:1, exp:'O schema valida o formato do dado. Regras que dependem de outros registros ficam no salvar (e no banco, com unique).'},
{q:'Qual destes ajuda um leitor de tela a anunciar o erro de um campo?', ops:['Deixar a borda vermelha','<code>aria-invalid</code> no campo e <code>aria-describedby</code> apontando para a mensagem','Um ícone de alerta','placeholder com o erro'], ok:1, exp:'Cor e ícone não são lidos. Os atributos ARIA ligam o campo à mensagem.'},
{q:'Para editar um aluno no mesmo formulário de cadastro, você:', ops:['Cria outro formulário','Guarda o id em edição e chama reset(aluno) para preencher os campos','Usa useEffect para copiar os valores','Recarrega a página'], ok:1, exp:'reset aceita valores. No envio, se há id em edição, use map para atualizar em vez de acrescentar.'},
{q:'A validação com Zod no navegador garante que o banco só receba dados válidos?', ops:['Sim','Não: qualquer um pode enviar dados direto ao servidor, que precisa validar de novo','Só com TypeScript','Só em produção'], ok:1, exp:'O navegador está nas mãos do usuário. Na aula 15 o mesmo schema roda na Server Action.'}
],
prog:[
{t:'Schema de turma com regra entre campos', enun:'Crie <code>schemas/turma.ts</code> com <code>turmaSchema</code>: disciplina (mínimo 3 letras), semestre no formato <code>2026.1</code> ou <code>2026.2</code>, vagas inteiras de 1 a 60 e <code>vagasReservadas</code> (0 ou mais), que não pode passar do total de vagas. Teste com <code>safeParse</code> e mostre as mensagens.', dica:'Semestre: <code>regex(/^\\d{4}\\.[12]$/)</code>. Inteiros: <code>z.number().int()</code>. A regra entre campos vai num <code>.refine(...)</code> com <code>path: ["vagasReservadas"]</code>.',
coment:'O <code>path</code> do refine diz em qual campo a mensagem aparece. Com React Hook Form, ela vira <code>errors.vagasReservadas.message</code>.',
arq:[{n:'schemas/turma.ts', c:`import { z } from "zod";

export const turmaSchema = z
  .object({
    disciplina: z.string().trim().min(3, "Informe a disciplina."),
    semestre: z.string().regex(/^\\d{4}\\.[12]$/, "Use o formato 2026.1 ou 2026.2."),
    vagas: z.number().int("Vagas é um número inteiro.").min(1, "Mínimo de 1 vaga.").max(60, "Máximo de 60 vagas."),
    vagasReservadas: z.number().int().min(0),
  })
  .refine((t) => t.vagasReservadas <= t.vagas, {
    message: "As vagas reservadas não podem passar do total.",
    path: ["vagasReservadas"],
  });

export type TurmaForm = z.infer<typeof turmaSchema>;
`},{n:'app/page.tsx', c:`import { turmaSchema } from "@/schemas/turma";

const tentativa = turmaSchema.safeParse({ disciplina: "BD", semestre: "2026-1", vagas: 40, vagasReservadas: 45 });

export default function Teste() {
  return (
    <main className="p-8">
      <p className="font-semibold">Válido? {tentativa.success ? "sim" : "não"}</p>
      <ul className="list-disc pl-6 text-red-700">
        {tentativa.error?.issues.map((i) => (
          <li key={i.path.join(".")}>{i.path.join(".")}: {i.message}</li>
        ))}
      </ul>
    </main>
  );
}
`}]},
{t:'Confirmação de senha', enun:'Crie um formulário de troca de senha com React Hook Form e Zod: nova senha com pelo menos 8 caracteres e um número, e a confirmação, que precisa ser igual. Mostre os erros abaixo dos campos.', dica:'Senha: <code>z.string().min(8, ...).regex(/\\d/, ...)</code>. Igualdade: <code>.refine((d) =&gt; d.senha === d.confirmacao, { path: ["confirmacao"] })</code>.',
coment:'O refine roda depois que cada campo passou nas próprias regras. Por isso a mensagem de "não confere" só aparece quando a senha já é válida.',
arq:[{n:'app/page.tsx', c:`"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const senhaSchema = z
  .object({
    senha: z.string().min(8, "Mínimo de 8 caracteres.").regex(/\\d/, "Inclua pelo menos um número."),
    confirmacao: z.string(),
  })
  .refine((d) => d.senha === d.confirmacao, { message: "As senhas não conferem.", path: ["confirmacao"] });

type SenhaForm = z.infer<typeof senhaSchema>;

export default function TrocarSenha() {
  const { register, handleSubmit, formState: { errors, isSubmitSuccessful } } = useForm<SenhaForm>({
    resolver: zodResolver(senhaSchema),
  });

  return (
    <form onSubmit={handleSubmit(() => {})} noValidate className="max-w-sm space-y-3 p-8">
      <input type="password" placeholder="Nova senha" {...register("senha")} className="w-full rounded-lg border px-3 py-2" />
      {errors.senha && <p role="alert" className="text-sm text-red-600">{errors.senha.message}</p>}
      <input type="password" placeholder="Confirme a senha" {...register("confirmacao")} className="w-full rounded-lg border px-3 py-2" />
      {errors.confirmacao && <p role="alert" className="text-sm text-red-600">{errors.confirmacao.message}</p>}
      <button className="w-full rounded-lg bg-blue-600 py-2 font-semibold text-white">Trocar senha</button>
      {isSubmitSuccessful && <p role="status" className="text-sm text-green-700">Senha alterada.</p>}
    </form>
  );
}
`}]}
],
desafio:{titulo:'Lançamento de notas', rota:'/', abrir:'app/page.tsx',
enun:`<p>Monte o formulário em que o professor lança notas, com React Hook Form e um schema Zod em <code>schemas/nota.ts</code>:</p>
<p>Um <code>&lt;select id="aluno"&gt;</code> (primeira opção vazia, valor <code>""</code>; as outras com o id de cada aluno), um <code>&lt;select id="avaliacao"&gt;</code> com P1, P2 e Trabalho, e um <code>&lt;input id="nota" type="number"&gt;</code>. O botão de envio diz <b>Lançar</b>.</p>
<p>Mensagens: sem aluno, <b>Escolha um aluno.</b>; nota fora da faixa, <b>A nota vai de 0 a 10.</b></p>
<p>As notas lançadas aparecem numa tabela (aluno, avaliação e nota com vírgula, como 8,5). Lançar de novo a mesma avaliação para o mesmo aluno <b>atualiza</b> a linha em vez de criar outra.</p>`,
arquivos:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'app/page.tsx':NOTAS_INI, 'schemas/nota.ts':`import { z } from "zod";

// Crie aqui o notaSchema e o tipo NotaForm.
`},
sol:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'schemas/nota.ts':`import { z } from "zod";

export const notaSchema = z.object({
  aluno: z.string().min(1, "Escolha um aluno."),
  avaliacao: z.enum(["P1", "P2", "Trabalho"], { error: "Escolha a avaliação." }),
  nota: z
    .number({ error: "Informe a nota." })
    .min(0, "A nota vai de 0 a 10.")
    .max(10, "A nota vai de 0 a 10."),
});

export type NotaForm = z.infer<typeof notaSchema>;
`, 'app/page.tsx':`"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { notaSchema, type NotaForm } from "@/schemas/nota";

const alunos = [
  { id: "1", nome: "Ana Beatriz" },
  { id: "2", nome: "Bruno Costa" },
  { id: "3", nome: "Carla Dias" },
  { id: "4", nome: "Diego Ramos" },
];

const avaliacoes = ["P1", "P2", "Trabalho"] as const;
const fmt = (n: number) => n.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export default function LancarNotas() {
  const [lancadas, setLancadas] = useState<NotaForm[]>([]);
  const { register, handleSubmit, formState: { errors } } = useForm<NotaForm>({ resolver: zodResolver(notaSchema) });

  function lancar(dados: NotaForm) {
    setLancadas((lista) => {
      const existe = lista.some((n) => n.aluno === dados.aluno && n.avaliacao === dados.avaliacao);
      return existe
        ? lista.map((n) => (n.aluno === dados.aluno && n.avaliacao === dados.avaliacao ? dados : n))
        : [...lista, dados];
    });
  }

  const nomeDo = (id: string) => alunos.find((a) => a.id === id)?.nome ?? "?";

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Lançar notas · Algoritmos</h1>

      <form onSubmit={handleSubmit(lancar)} noValidate className="grid gap-3 rounded-xl bg-white p-5 shadow-sm sm:grid-cols-4">
        <div className="space-y-1 sm:col-span-2">
          <label htmlFor="aluno" className="text-sm font-medium">Aluno</label>
          <select id="aluno" {...register("aluno")} aria-invalid={!!errors.aluno} className="w-full rounded-lg border px-3 py-2">
            <option value="">Selecione</option>
            {alunos.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
          </select>
          {errors.aluno && <p role="alert" className="text-sm text-red-600">{errors.aluno.message}</p>}
        </div>
        <div className="space-y-1">
          <label htmlFor="avaliacao" className="text-sm font-medium">Avaliação</label>
          <select id="avaliacao" {...register("avaliacao")} aria-invalid={!!errors.avaliacao} className="w-full rounded-lg border px-3 py-2">
            {avaliacoes.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
          {errors.avaliacao && <p role="alert" className="text-sm text-red-600">{errors.avaliacao.message}</p>}
        </div>
        <div className="space-y-1">
          <label htmlFor="nota" className="text-sm font-medium">Nota</label>
          <input id="nota" type="number" step="0.1" {...register("nota", { valueAsNumber: true })} aria-invalid={!!errors.nota} className="w-full rounded-lg border px-3 py-2" />
          {errors.nota && <p role="alert" className="text-sm text-red-600">{errors.nota.message}</p>}
        </div>
        <button className="rounded-lg bg-blue-600 py-2 font-semibold text-white sm:col-span-4">Lançar</button>
      </form>

      <table className="w-full overflow-hidden rounded-xl bg-white text-left text-sm shadow-sm">
        <thead className="bg-slate-50">
          <tr><th className="px-4 py-2">Aluno</th><th className="px-4 py-2">Avaliação</th><th className="px-4 py-2">Nota</th></tr>
        </thead>
        <tbody>
          {lancadas.map((n) => (
            <tr key={n.aluno + n.avaliacao} className="border-t">
              <td className="px-4 py-2">{nomeDo(n.aluno)}</td>
              <td className="px-4 py-2">{n.avaliacao}</td>
              <td className="px-4 py-2 font-semibold">{fmt(n.nota)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
`},
req:[
{t:'Schema em schemas/nota.ts com o tipo inferido', check: async t => { const f = t.fonte('schemas/nota.ts'); return t.ok(/export\s+const\s+notaSchema\s*=\s*z\.object/.test(f) && /z\.infer\s*<\s*typeof\s+notaSchema\s*>/.test(f), 'Exporte notaSchema = z.object({...}) e o tipo com z.infer.'); }},
{t:'Formulário com React Hook Form e zodResolver', check: async t => { const f = t.fonte('app/page.tsx'); return t.ok(/useForm/.test(f) && /zodResolver\(\s*notaSchema\s*\)/.test(f) && !!t.$('select#aluno') && !!t.$('select#avaliacao') && !!t.$('input#nota'), 'Use useForm com zodResolver(notaSchema) e os campos #aluno, #avaliacao e #nota.'); }},
{t:'Erros: sem aluno e nota fora da faixa', check: async t => { await t.digitar('#aluno', ''); await t.digitar('#avaliacao', 'P1'); await t.digitar('#nota', '11'); await t.enviar('form'); const x = t.texto(); return t.ok(/Escolha um aluno/i.test(x) && /0 a 10/.test(x) && t.$$('tbody tr').length === 0, 'Sem aluno e com nota 11, mostre "Escolha um aluno." e "A nota vai de 0 a 10." sem lançar.'); }},
{t:'Nota válida entra na tabela com vírgula', check: async t => { const antes = t.$$('tbody tr').length; await t.digitar('#aluno', '3'); await t.digitar('#avaliacao', 'P2'); await t.digitar('#nota', '8.5'); await t.enviar('form'); const linhas = t.$$('tbody tr'); const l = linhas.find(r => /Carla Dias/.test(r.textContent) && /P2/.test(r.textContent)); return t.ok(linhas.length === antes + 1 && l && /8,5/.test(l.textContent), 'Lançando 8.5 na P2 da Carla, aparece uma linha com Carla Dias, P2 e 8,5.'); }},
{t:'Relançar atualiza em vez de duplicar', check: async t => { await t.digitar('#aluno', '4'); await t.digitar('#avaliacao', 'P1'); await t.digitar('#nota', '7'); await t.enviar('form'); const n = t.$$('tbody tr').length; await t.digitar('#aluno', '4'); await t.digitar('#avaliacao', 'P1'); await t.digitar('#nota', '9'); await t.enviar('form'); const l = t.$$('tbody tr').filter(r => /Diego Ramos/.test(r.textContent) && /P1/.test(r.textContent)); return t.ok(t.$$('tbody tr').length === n && l.length === 1 && /9,0/.test(l[0].textContent), 'Lançar de novo a P1 do Diego troca 7,0 por 9,0 na mesma linha.'); }},
{t:'Nenhum erro de TypeScript', check: async t => t.ok(t.erros().length === 0 && !t.temErroDeExecucao(), 'Ainda há erros na aba Problemas.')}
]},
projeto:{versao:'V3.0',
intro:`<p>O Portal ganha o cadastro de alunos com validação, ainda guardado no navegador. Na unidade 5 a mesma tela passa a gravar no banco, e o schema vai junto para o servidor. Esta aula fecha a <b>V3.0</b> e a <b>AV2</b>.</p>`,
passos:[
{t:'Instale as bibliotecas', cmd:`npm install react-hook-form zod @hookform/resolvers`},
{t:'Schema do aluno', d:'<p>Fica em <code>src/schemas/</code> para ser importado pelo formulário agora e pela Server Action na aula 15.</p>', arq:[{n:'src/schemas/aluno.ts', c:SCHEMA_ALUNO}]},
{t:'Componente de cadastro', arq:[{n:'src/components/forms/CadastroAlunos.tsx', c:CADASTRO_SOL}]},
{t:'Rota /alunos na área privada', d:'<p>Crie a página e acrescente <b>Alunos</b> ao menu lateral.</p>', arq:[{n:'src/app/(private)/alunos/page.tsx', c:`import { CadastroAlunos } from "@/components/forms/CadastroAlunos";

export const metadata = { title: "Alunos" };

export default function Alunos() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Alunos</h1>
      <CadastroAlunos />
    </div>
  );
}
`}]},
{t:'Rubrica da AV2 (15%)', d:`<p>Avalia as aulas 05 a 08. Nota de 0 a 10, convertida no peso da AV2. Em cada critério: <b>completo</b> vale a pontuação inteira, <b>parcial</b> metade, <b>ausente</b> zero. A correção usa o repositório na tag <code>av2</code> e o projeto rodando.</p>
<table class="cmp"><tr><th>Critério</th><th>Pts</th><th>Completo</th><th>Parcial</th></tr>
<tr><td><b>1. Navegação</b></td><td>2,0</td><td>Áreas <code>(public)</code> e <code>(private)</code>, menu com item ativo, <code>/turmas</code> e <code>/turmas/[id]</code>, 404 personalizada e títulos com template</td><td>Rotas funcionando, mas sem 404 ou sem item ativo</td></tr>
<tr><td><b>2. Estado e interação</b></td><td>2,0</td><td>Chamada como Client Component, contador derivado (sem estado duplicado) e busca com campo controlado</td><td>Estado duplicado ou página inteira com <code>"use client"</code></td></tr>
<tr><td><b>3. Dados locais e contexto</b></td><td>1,5</td><td><code>useLocalStorage</code> em <code>hooks/</code>, <code>UsuarioProvider</code> no layout privado e filtro do diário lembrado</td><td>Um dos três faltando</td></tr>
<tr><td><b>4. Formulários e validação</b></td><td>3,0</td><td>React Hook Form + schema Zod em <code>schemas/</code> com mensagens em português, erros acessíveis (<code>aria-invalid</code>, <code>role="alert"</code>), CRUD completo e matrícula repetida recusada</td><td>Cadastro sem edição/exclusão ou validação só no HTML</td></tr>
<tr><td><b>5. Qualidade</b></td><td>1,5</td><td>Lint e build sem erros, nenhum <code>sort</code> mutando estado, tags <code>v3.0</code> e <code>av2</code></td><td>Avisos de lint ou sem as tags</td></tr>
<tr><td><b>Total</b></td><td><b>10</b></td><td colspan="2"></td></tr></table>
<div class="free"><b>Build quebrado na tag:</b> a nota máxima é 5. Na apresentação rápida (3 min), o aluno cadastra, edita e exclui um aluno ao vivo.</div>`},
{t:'Marque a V3.0 e entregue a AV2', d:'<p>A AV2 avalia interatividade, hooks e formulários (aulas 05–08). Confira com o professor o formato da entrega.</p>', cmd:`npm run lint
npm run build
git add .
git commit -m "Aula 08: cadastro de alunos com React Hook Form e Zod"
git tag v3.0
git tag av2
git push --follow-tags`}
],
checklist:['<code>react-hook-form</code>, <code>zod</code> e <code>@hookform/resolvers</code> instalados','<code>alunoSchema</code> em <code>src/schemas/</code> com mensagens em português','Erros abaixo dos campos, com <code>aria-invalid</code> e <code>role="alert"</code>','Cadastrar, editar e excluir funcionando, com matrícula repetida recusada','Rota <code>/alunos</code> no menu lateral','Tags <code>v3.0</code> e <code>av2</code> enviadas ao GitHub'],
commit:`git add .
git commit -m "Aula 08: formulários e validação"
git push`}
});
