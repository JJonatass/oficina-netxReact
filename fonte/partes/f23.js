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
