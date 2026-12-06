/* Arquivos que se repetem nas oficinas e desafios da Unidade 2 */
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
const DADOS = `// Dados de exemplo. Na unidade 5 eles passam a vir do banco.
export interface Turma {
  id: number;
  disciplina: string;
  professor: string;
  semestre: string;
}

export interface Aluno {
  id: number;
  nome: string;
  matricula: string;
  turmaId: number;
}

export const turmas: Turma[] = [
  { id: 1, disciplina: "Algoritmos", professor: "Prof. Jonas Lima", semestre: "2026.1" },
  { id: 2, disciplina: "Banco de Dados", professor: "Prof.ª Carla Melo", semestre: "2026.1" },
  { id: 3, disciplina: "Desenvolvimento Web", professor: "Prof. Rui Alves", semestre: "2026.1" },
];

export const alunos: Aluno[] = [
  { id: 1, nome: "Ana Beatriz", matricula: "2026001", turmaId: 1 },
  { id: 2, nome: "Bruno Costa", matricula: "2026002", turmaId: 1 },
  { id: 3, nome: "Carla Dias", matricula: "2026003", turmaId: 2 },
  { id: 4, nome: "Diego Ramos", matricula: "2026004", turmaId: 2 },
  { id: 5, nome: "Elisa Martins", matricula: "2026005", turmaId: 2 },
  { id: 6, nome: "Fábio Nunes", matricula: "2026006", turmaId: 3 },
];

export function buscarTurma(id: number): Turma | undefined {
  return turmas.find((t) => t.id === id);
}

export function alunosDaTurma(turmaId: number): Aluno[] {
  return alunos.filter((a) => a.turmaId === turmaId);
}
`;
