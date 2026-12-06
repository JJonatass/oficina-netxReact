/* Base das aulas complementares (25–28): projeto leve, com dados locais, sem banco */
const CSS7 = `@import "tailwindcss";
`;
const LAYOUT7 = `import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Portal Acadêmico" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-100 text-slate-900">{children}</body>
    </html>
  );
}
`;
const MEDIR = `// Só para a oficina: conta renderizações e cálculos.
// No seu projeto, use o React DevTools (aba Profiler) para ver a mesma coisa.
declare global {
  interface Window { __contagem?: Record<string, number> }
}

export function contar(nome: string) {
  if (typeof window === "undefined") return;
  window.__contagem = window.__contagem ?? {};
  window.__contagem[nome] = (window.__contagem[nome] ?? 0) + 1;
}
`;
const ALUNOS7 = `export type Aluno = { id: number; nome: string; turma: number; p1: number; p2: number };

const NOMES = ["Ana", "Bruno", "Carla", "Diego", "Elisa", "Fábio", "Gabriela", "Heitor", "Iara", "João", "Karina", "Lucas", "Marina", "Nicolas", "Olívia", "Pedro", "Quésia", "Rafael", "Sofia", "Tiago"];
const SOBRENOMES = ["Lima", "Costa", "Dias", "Ramos", "Martins", "Nunes", "Lins", "Araújo", "Souza", "Melo", "Alves", "Rocha", "Barros", "Freitas", "Gomes", "Pereira", "Teixeira", "Moura", "Cardoso", "Pinto"];

// 2.000 alunos gerados (sempre os mesmos)
export const alunos: Aluno[] = Array.from({ length: 2000 }, (_, i) => ({
  id: i + 1,
  nome: NOMES[i % 20] + " " + SOBRENOMES[(i * 7) % 20],
  turma: (i % 4) + 1,
  p1: ((i * 37) % 101) / 10,
  p2: ((i * 53) % 101) / 10,
}));

export const media = (a: Aluno) => Math.round(((a.p1 + a.p2) / 2) * 10) / 10;
`;
const TURMAS7 = `export type Turma = { id: number; disciplina: string; professor: string; creditos: number };

export const turmas: Turma[] = [
  { id: 1, disciplina: "Algoritmos", professor: "Prof. Jonas Lima", creditos: 6 },
  { id: 2, disciplina: "Banco de Dados", professor: "Prof.ª Carla Melo", creditos: 6 },
  { id: 3, disciplina: "Desenvolvimento Web", professor: "Prof. Rui Alves", creditos: 6 },
  { id: 4, disciplina: "Estatística", professor: "Prof.ª Lia Souza", creditos: 4 },
  { id: 5, disciplina: "Estruturas de Dados", professor: "Prof. Jonas Lima", creditos: 6 },
  { id: 6, disciplina: "Engenharia de Software", professor: "Prof.ª Carla Melo", creditos: 4 },
];

export const buscarTurma = (id: number) => turmas.find((t) => t.id === id);
`;
const BASE7 = {'app/layout.tsx':LAYOUT7, 'app/globals.css':CSS7};
const ARQS7 = (o) => Object.entries(o).map(([n, c]) => ({n, c}));
