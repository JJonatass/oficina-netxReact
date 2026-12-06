/* Arquivos que se repetem na Unidade 3 */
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
const DB_JSON = `{
  "$schema": "./node_modules/json-server/schema.json",
  "cursos": [
    {
      "id": "1",
      "nome": "Análise e Desenvolvimento de Sistemas",
      "turno": "Noite"
    },
    {
      "id": "2",
      "nome": "Ciência da Computação",
      "turno": "Manhã"
    }
  ],
  "disciplinas": [
    {
      "id": "1",
      "cursoId": "1",
      "nome": "Algoritmos",
      "cargaHoraria": 80
    },
    {
      "id": "2",
      "cursoId": "1",
      "nome": "Banco de Dados",
      "cargaHoraria": 60
    },
    {
      "id": "3",
      "cursoId": "1",
      "nome": "Desenvolvimento Web",
      "cargaHoraria": 80
    },
    {
      "id": "4",
      "cursoId": "1",
      "nome": "Estatística",
      "cargaHoraria": 60
    },
    {
      "id": "5",
      "cursoId": "2",
      "nome": "Estruturas de Dados",
      "cargaHoraria": 80
    },
    {
      "id": "6",
      "cursoId": "2",
      "nome": "Engenharia de Software",
      "cargaHoraria": 60
    }
  ],
  "turmas": [
    {
      "id": "1",
      "disciplinaId": "1",
      "professor": "Prof. Jonas Lima",
      "semestre": "2026.1",
      "vagas": 40
    },
    {
      "id": "2",
      "disciplinaId": "2",
      "professor": "Prof.ª Carla Melo",
      "semestre": "2026.1",
      "vagas": 35
    },
    {
      "id": "3",
      "disciplinaId": "3",
      "professor": "Prof. Rui Alves",
      "semestre": "2026.1",
      "vagas": 30
    }
  ],
  "alunos": [
    {
      "id": "1",
      "nome": "Ana Beatriz",
      "matricula": "2026001",
      "email": "ana@profjon.com.br",
      "turmaId": "1"
    },
    {
      "id": "2",
      "nome": "Bruno Costa",
      "matricula": "2026002",
      "email": "bruno@profjon.com.br",
      "turmaId": "1"
    },
    {
      "id": "3",
      "nome": "Carla Dias",
      "matricula": "2026003",
      "email": "carla@profjon.com.br",
      "turmaId": "2"
    },
    {
      "id": "4",
      "nome": "Diego Ramos",
      "matricula": "2026004",
      "email": "diego@profjon.com.br",
      "turmaId": "2"
    },
    {
      "id": "5",
      "nome": "Elisa Martins",
      "matricula": "2026005",
      "email": "elisa@profjon.com.br",
      "turmaId": "2"
    },
    {
      "id": "6",
      "nome": "Fábio Nunes",
      "matricula": "2026006",
      "email": "fabio@profjon.com.br",
      "turmaId": "3"
    },
    {
      "id": "7",
      "nome": "Gabriela Lins",
      "matricula": "2026007",
      "email": "gabi@profjon.com.br",
      "turmaId": "3"
    },
    {
      "id": "8",
      "nome": "Heitor Araújo",
      "matricula": "2026008",
      "email": "heitor@profjon.com.br",
      "turmaId": "1"
    }
  ],
  "avisos": [
    {
      "id": "1",
      "turmaId": "1",
      "titulo": "P1 adiada para 19/03",
      "data": "2026-03-10"
    },
    {
      "id": "2",
      "turmaId": "2",
      "titulo": "Projeto: entrega da etapa 1",
      "data": "2026-03-14"
    },
    {
      "id": "3",
      "turmaId": "1",
      "titulo": "Monitoria às quintas, 18h",
      "data": "2026-03-05"
    }
  ]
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
`;
