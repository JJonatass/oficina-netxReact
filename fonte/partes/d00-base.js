/* Arquivos que se repetem na Unidade 4 */
const CSS = `@import "tailwindcss";

/* No Tailwind 4 a borda padrão usa a cor do texto. Aqui ela fica cinza-clara. */
@layer base {
  *, ::after, ::before, ::backdrop {
    border-color: var(--color-slate-200, currentColor);
  }
}
`;
const LAYOUT = `import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Portal Acadêmico",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-100 text-slate-900">{children}</body>
    </html>
  );
}
`;
const TIPOS_API = `// Formato dos dados da API do Portal (json-server). Os ids são texto.
export interface Curso {
  id: string;
  nome: string;
  turno: string;
}

export interface Disciplina {
  id: string;
  cursoId: string;
  nome: string;
  cargaHoraria: number;
}

export interface Turma {
  id: string;
  disciplinaId: string;
  professor: string;
  semestre: string;
  vagas: number;
  disciplina?: Disciplina; // quando a busca usa _embed=disciplina
}

export interface Aluno {
  id: string;
  nome: string;
  matricula: string;
  email: string;
  turmaId: string;
}

export interface Aviso {
  id: string;
  turmaId: string;
  titulo: string;
  data: string; // "2026-03-10"
}

export interface Matricula {
  id: string;
  alunoId: string;
  turmaId: string;
  aluno?: Aluno; // com _embed=aluno
}

export interface Nota {
  id: string;
  alunoId: string;
  turmaId: string;
  p1: number;
  p2: number;
  faltas: number;
}
`;

const UTIL_NOTAS = `export type Situacao = "aprovado" | "recuperacao" | "reprovado";

export const ROTULO_SITUACAO: Record<Situacao, string> = {
  aprovado: "Aprovado",
  recuperacao: "Recuperação",
  reprovado: "Reprovado",
};

export function formatarNota(valor: number): string {
  return valor.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function percentualFrequencia(presencas: number, aulas: number): number {
  return aulas === 0 ? 100 : Math.round((presencas / aulas) * 100);
}

// Reprova quem tem menos de 75% de presença, qualquer que seja a média.
export function situacaoFinal(media: number, frequencia: number): Situacao {
  if (frequencia < 75) return "reprovado";
  if (media >= 7) return "aprovado";
  if (media >= 4) return "recuperacao";
  return "reprovado";
}
`;
const ENV_LOCAL = `# Só o servidor enxerga variáveis sem o prefixo NEXT_PUBLIC_
API_URL=http://localhost:3001
`;
const NEXT_CONFIG = `import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Liga "use cache", cacheLife e cacheTag (Next 16).
  cacheComponents: true,
};

export default nextConfig;
`;
/* Coleções novas do db.json na Unidade 4 */
const DB_NOVAS = `  "matriculas": [
    { "id": "1", "alunoId": "1", "turmaId": "1" },
    { "id": "2", "alunoId": "1", "turmaId": "2" },
    { "id": "3", "alunoId": "1", "turmaId": "3" },
    { "id": "4", "alunoId": "2", "turmaId": "1" },
    { "id": "5", "alunoId": "3", "turmaId": "2" },
    { "id": "6", "alunoId": "4", "turmaId": "2" },
    { "id": "7", "alunoId": "5", "turmaId": "2" },
    { "id": "8", "alunoId": "6", "turmaId": "3" },
    { "id": "9", "alunoId": "7", "turmaId": "3" },
    { "id": "10", "alunoId": "8", "turmaId": "1" }
  ],
  "notas": [
    { "id": "1", "alunoId": "1", "turmaId": "1", "p1": 8.5, "p2": 7, "faltas": 2 },
    { "id": "2", "alunoId": "1", "turmaId": "2", "p1": 6, "p2": 5.5, "faltas": 6 },
    { "id": "3", "alunoId": "1", "turmaId": "3", "p1": 9, "p2": 9.5, "faltas": 0 },
    { "id": "4", "alunoId": "2", "turmaId": "1", "p1": 5, "p2": 6.5, "faltas": 4 },
    { "id": "5", "alunoId": "8", "turmaId": "1", "p1": 4, "p2": 5, "faltas": 9 },
    { "id": "6", "alunoId": "3", "turmaId": "2", "p1": 7.5, "p2": 8, "faltas": 1 },
    { "id": "7", "alunoId": "4", "turmaId": "2", "p1": 6.5, "p2": 7, "faltas": 3 },
    { "id": "8", "alunoId": "5", "turmaId": "2", "p1": 9, "p2": 8.5, "faltas": 0 },
    { "id": "9", "alunoId": "6", "turmaId": "3", "p1": 7, "p2": 6, "faltas": 2 },
    { "id": "10", "alunoId": "7", "turmaId": "3", "p1": 8, "p2": 9, "faltas": 1 }
  ]`;
/* Acesso à API do Portal pelo servidor (aparece a partir da aula 14) */
const PORTAL = `import "server-only";

// Só o servidor fala com a API do Portal. O endereço vem de uma variável sem NEXT_PUBLIC_.
const API = process.env.API_URL ?? "http://localhost:3001";

export class ErroPortal extends Error {
  constructor(public status: number, caminho: string) {
    super(\`API do Portal respondeu \${status} em \${caminho}\`);
  }
}

export async function portal<T>(caminho: string, init?: RequestInit): Promise<T> {
  const res = await fetch(API + caminho, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) throw new ErroPortal(res.status, caminho);
  return (await res.json()) as T;
}
`;
