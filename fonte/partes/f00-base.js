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

