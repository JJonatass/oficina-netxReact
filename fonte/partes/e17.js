/* Aula 17 — PostgreSQL e modelagem de dados */
const MIG17_INI = `-- Banco acadêmico do Portal
-- cursos e disciplinas já estão prontas. Complete o resto seguindo as tarefas da oficina.

create table cursos (
  id bigint generated always as identity primary key,
  nome text not null unique,
  turno text not null check (turno in ('Manhã', 'Tarde', 'Noite'))
);

create table disciplinas (
  id bigint generated always as identity primary key,
  curso_id bigint not null references cursos (id) on delete restrict,
  nome text not null,
  carga_horaria int not null check (carga_horaria > 0)
);

-- Tarefa 1: matrícula obrigatória, única e com 7 dígitos; e-mail obrigatório e único
create table alunos (
  id bigint generated always as identity primary key,
  nome text not null,
  matricula text,
  email text
);

-- Tarefa 2: turmas (cada turma pertence a uma disciplina)

-- Tarefa 3: matriculas (um aluno numa turma, sem repetir)

-- Tarefa 4: notas (uma linha por matrícula)
`;
const MIG17_VIEWS_INI = `-- Tarefas 6 e 7: views com as consultas que o Portal usa o tempo todo
`;
const OF17_BASE = {'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'app/page.tsx':PAGINA_SEM_TELA, 'supabase/seed.sql':SEED};
const LAB17 = (extra) => [{n:'app/page.tsx', c:PAGINA_SEM_TELA}, {n:'supabase/migrations/0001_academico.sql', c:MIG_ACADEMICO}].concat(extra || []).concat([{n:'supabase/seed.sql', c:SEED}, {n:'app/layout.tsx', c:LAYOUT}, {n:'app/globals.css', c:CSS}]);

const SEED_FREQ = `
-- Aulas e presenças (desafio)
insert into aulas (turma_id, data, conteudo) values
  (1, '2026-03-02', 'Variáveis'), (1, '2026-03-09', 'Condicionais'),
  (1, '2026-03-16', 'Laços'), (1, '2026-03-23', 'Funções'),
  (2, '2026-03-03', 'Modelo relacional'), (2, '2026-03-10', 'SQL básico');

-- Matrículas da turma 1: 1 (Ana), 4 (Bruno), 10 (Heitor). Da turma 2: 2 (Ana), 5 (Carla)...
insert into presencas (aula_id, matricula_id, presente) values
  (1, 1, true), (2, 1, true), (3, 1, false), (4, 1, true),
  (1, 4, true), (2, 4, true), (3, 4, true), (4, 4, true),
  (1, 10, false), (2, 10, false), (3, 10, true), (4, 10, false),
  (5, 2, true), (6, 2, false);
`;
const MIG_FREQ = `-- Frequência: cada aula de uma turma e a presença de cada matrícula
create table aulas (
  id bigint generated always as identity primary key,
  turma_id bigint not null references turmas (id) on delete cascade,
  data date not null,
  conteudo text,
  unique (turma_id, data)
);

create table presencas (
  aula_id bigint not null references aulas (id) on delete cascade,
  matricula_id bigint not null references matriculas (id) on delete cascade,
  presente boolean not null default true,
  primary key (aula_id, matricula_id)
);

-- Percentual de presença por matrícula. Aula sem registro conta como falta.
create view frequencia as
select
  m.id as matricula_id,
  a.nome as aluno,
  d.nome as disciplina,
  (select count(*) from aulas au where au.turma_id = m.turma_id)::int as aulas,
  (select count(*) from presencas p join aulas au on au.id = p.aula_id
     where p.matricula_id = m.id and p.presente)::int as presencas,
  round(
    100.0 * (select count(*) from presencas p where p.matricula_id = m.id and p.presente)
    / nullif((select count(*) from aulas au where au.turma_id = m.turma_id), 0),
    1
  ) as percentual
from matriculas m
join alunos a on a.id = m.aluno_id
join turmas t on t.id = m.turma_id
join disciplinas d on d.id = t.disciplina_id;
`;

MODS.push({
id:'postgresql', n:17, u:5, curto:'PostgreSQL',
titulo:'PostgreSQL e modelagem de dados',
sub:'SQL, tabelas, chaves, relacionamentos, constraints, joins e migrations',
slides:[
{t:'Como estruturar dados relacionais?', h:`
<div class="problema"><b>O problema</b>O <code>db.json</code> aceita tudo: nota 15, matrícula repetida, turma de uma disciplina que não existe, aluno apagado deixando notas órfãs. Quem garante as regras é cada tela, e basta uma esquecer. E dois professores salvando ao mesmo tempo podem apagar o trabalho um do outro.</div>
<p class="lead">Um banco <b>relacional</b> como o PostgreSQL guarda os dados em tabelas com tipos e <b>regras que o próprio banco garante</b>: chaves, relacionamentos e restrições. Nenhuma tela, API ou pessoa com acesso direto consegue gravar um dado inválido.</p>
<div class="objetivos"><b>Ao final desta aula você vai</b><ul>
<li>modelar o domínio acadêmico em tabelas e relacionamentos;</li>
<li>criar tabelas com tipos, chaves primárias e estrangeiras;</li>
<li>proteger os dados com <code>not null</code>, <code>unique</code>, <code>check</code> e <code>default</code>;</li>
<li>consultar com <code>select</code>, <code>join</code> e agregações, guardar consultas em views e versionar tudo em migrations.</li></ul></div>`},
{t:'O modelo do Portal', h:`
<div class="fluxo"><div><b>cursos</b>ADS, CC</div><span>1 → N</span><div><b>disciplinas</b>Algoritmos, BD…</div><span>1 → N</span><div><b>turmas</b>Algoritmos 2026.1</div><span>1 → N</span><div><b>matriculas</b>aluno + turma</div><span>N → 1</span><div><b>alunos</b>Ana, Bruno…</div></div>
<table class="cmp"><tr><th>Relação</th><th>Como fica no banco</th></tr>
<tr><td>Um curso tem muitas disciplinas (1:N)</td><td><code>disciplinas.curso_id</code> aponta para <code>cursos.id</code></td></tr>
<tr><td>Alunos e turmas (N:N)</td><td>Uma tabela no meio: <code>matriculas (aluno_id, turma_id)</code></td></tr>
<tr><td>Cada matrícula tem um registro de notas (1:1)</td><td><code>notas.matricula_id</code> é ao mesmo tempo chave primária e estrangeira</td></tr></table>
<div class="free">Convenções do Portal: tabelas no plural e em <code>snake_case</code>; chave estrangeira com o nome no singular + <code>_id</code>. É o que o Supabase espera para montar as relações sozinho (aula 18).</div>`},
{t:'create table e tipos', rota:'/', h:`
<table class="cmp"><tr><th>Tipo</th><th>Para quê</th></tr>
<tr><td><code>bigint generated always as identity</code></td><td>Id numérico que o banco gera: 1, 2, 3…</td></tr>
<tr><td><code>uuid</code></td><td>Id aleatório (usado pelos usuários do Supabase Auth)</td></tr>
<tr><td><code>text</code></td><td>Texto de qualquer tamanho</td></tr>
<tr><td><code>int</code>, <code>numeric(3,1)</code></td><td>Inteiro; decimal exato com 3 dígitos, 1 depois da vírgula (nota 10,0)</td></tr>
<tr><td><code>boolean</code>, <code>date</code>, <code>timestamptz</code></td><td>Verdadeiro/falso; data; data e hora com fuso</td></tr>
<tr><td><code>jsonb</code></td><td>JSON indexável, para dados sem formato fixo</td></tr></table>
<p>O exemplo cria o banco inteiro. Abra a aba <b>Banco</b> embaixo do editor: clique numa tabela para ver as linhas e escreva consultas na caixa de SQL.</p>`,
arq:LAB17()},
{t:'Chaves', h:`
<pre class="t">create table turmas (
  id bigint generated always as identity primary key,           -- chave primária
  disciplina_id bigint not null references disciplinas (id),    -- chave estrangeira
  ...
);

create table matriculas (
  ...
  aluno_id bigint not null references alunos (id) on delete cascade,
  turma_id bigint not null references turmas (id) on delete cascade
);</pre>
<table class="cmp"><tr><th><code>on delete</code></th><th>Ao apagar o registro apontado…</th></tr>
<tr><td><code>restrict</code> (padrão)</td><td>O banco recusa enquanto houver quem aponte para ele (curso com disciplinas)</td></tr>
<tr><td><code>cascade</code></td><td>Apaga junto (aluno removido leva as matrículas)</td></tr>
<tr><td><code>set null</code></td><td>Deixa a coluna vazia (precisa aceitar <code>null</code>)</td></tr></table>`},
{t:'Restrições: o banco diz não', rota:'/', h:`
<table class="cmp"><tr><th>Restrição</th><th>Exemplo</th><th>Erro (código)</th></tr>
<tr><td><code>not null</code></td><td>Aluno sem nome</td><td><code>23502</code></td></tr>
<tr><td><code>unique</code></td><td>Duas matrículas 2026001; o mesmo aluno duas vezes na turma</td><td><code>23505</code></td></tr>
<tr><td><code>references</code></td><td>Turma de uma disciplina que não existe</td><td><code>23503</code></td></tr>
<tr><td><code>check</code></td><td>Nota 15; vagas 0; matrícula com letras</td><td><code>23514</code></td></tr>
<tr><td><code>default</code></td><td><code>faltas int not null default 0</code></td><td>(preenche sozinho)</td></tr></table>
<div class="free">Na aba Banco, tente <code>insert into notas (matricula_id, p1) values (1, 15);</code> e <code>insert into alunos (nome, matricula, email) values ('X', '2026001', 'x@x.com');</code>. Esses códigos voltam na aula 19 para virar mensagens na tela.</div>`,
arq:LAB17()},
{t:'Consultando', h:`
<pre class="t">select nome, matricula from alunos where nome ilike 'a%' order by nome limit 10;

select turma_id, count(*) as alunos
from matriculas
group by turma_id
having count(*) &gt;= 3;

select round(avg((p1 + p2) / 2), 2) as media_geral from notas;</pre>
<table class="cmp"><tr><th>Cláusula</th><th>Faz o quê</th></tr>
<tr><td><code>where</code></td><td>Filtra linhas (<code>=</code>, <code>&lt;&gt;</code>, <code>in</code>, <code>between</code>, <code>ilike</code>, <code>is null</code>)</td></tr>
<tr><td><code>order by</code> / <code>limit</code> / <code>offset</code></td><td>Ordena e pagina</td></tr>
<tr><td><code>count</code>, <code>avg</code>, <code>sum</code>, <code>min</code>, <code>max</code></td><td>Agregam muitas linhas em um valor</td></tr>
<tr><td><code>group by</code> / <code>having</code></td><td>Agregam por grupo / filtram os grupos</td></tr></table>`},
{t:'JOIN: juntando tabelas', rota:'/', h:`
<pre class="t">select a.nome as aluno, d.nome as disciplina, n.p1, n.p2
from notas n
join matriculas m on m.id = n.matricula_id
join alunos a     on a.id = m.aluno_id
join turmas t     on t.id = m.turma_id
join disciplinas d on d.id = t.disciplina_id
where a.nome = 'Ana Beatriz';</pre>
<table class="cmp"><tr><th></th><th>Resultado</th></tr>
<tr><td><code>join</code> (inner)</td><td>Só as linhas que têm par dos dois lados</td></tr>
<tr><td><code>left join</code></td><td>Todas as linhas da esquerda; do lado direito, <code>null</code> quando não há par. Use para "turmas e quantos alunos têm", incluindo as vazias</td></tr></table>
<div class="free">Rode as duas versões na aba Banco: com <code>join</code>, a turma de Estatística (sem alunos) some da contagem; com <code>left join</code>, aparece com 0.</div>`,
arq:LAB17()},
{t:'Views', rota:'/', h:`
<p class="lead">Uma <b>view</b> é uma consulta com nome. Ela não guarda dados: cada <code>select</code> nela roda a consulta de novo, sempre atualizada.</p>
<pre class="t">create view boletim as
select a.nome as aluno, d.nome as disciplina, round((n.p1 + n.p2) / 2, 1) as media, ...
from notas n join matriculas m ... ;

select * from boletim where aluno = 'Ana Beatriz';</pre>
<div class="free">No Supabase, views aparecem na API como se fossem tabelas: <code>supabase.from("boletim").select()</code> (aula 18).</div>`,
arq:LAB17([{n:'supabase/migrations/0002_views.sql', c:VIEWS_ACADEMICO}])},
{t:'Migrations e seed', h:`
<p class="lead">Uma <b>migration</b> é um arquivo SQL que leva o banco de uma versão para a próxima. Elas rodam em ordem, pelo nome, e vão para o Git: qualquer pessoa recria o mesmo banco.</p>
<pre class="t">supabase/
  migrations/
    20260310120000_academico.sql     ← npx supabase migration new academico
    20260317090000_views.sql
  seed.sql                           ← dados de exemplo, só no desenvolvimento

npx supabase db reset    # apaga o banco local, aplica as migrations e o seed</pre>
<div class="cards">
<div class="card"><b>Nunca edite uma migration já aplicada</b>em produção. Para mudar, crie outra (<code>alter table ...</code>).</div>
<div class="card"><b>No playground</b>As migrations e o seed rodam de novo a cada mudança nesses arquivos. O banco é um PostgreSQL de verdade, rodando no seu navegador.</div>
</div>`}
],
resumo:['Tabelas no plural, com tipos; ids <code>bigint generated always as identity</code>.','<code>primary key</code> identifica a linha; <code>references</code> liga tabelas e <code>on delete</code> decide o que acontece ao apagar.','<code>not null</code>, <code>unique</code>, <code>check</code> e <code>default</code>: o banco recusa dados inválidos, venham de onde vierem.','N:N vira uma tabela no meio (<code>matriculas</code>); 1:1 pode usar a mesma coluna como chave primária e estrangeira.','<code>join</code> só traz pares; <code>left join</code> mantém as linhas sem par; <code>group by</code> agrega.','Views guardam consultas; migrations versionam o banco; <code>seed.sql</code> traz dados de exemplo.'],
oficinaIntro:`<p>Complete o banco acadêmico em <code>supabase/migrations/0001_academico.sql</code>. O <code>seed.sql</code> já está pronto e só vai funcionar quando todas as tabelas existirem com os nomes certos. Acompanhe na aba <b>Banco</b>: lá você vê as tabelas, os dados e pode testar qualquer SQL.</p>`,
oficina:{rota:'/', abrir:'supabase/migrations/0001_academico.sql', arquivos:Object.assign({}, OF17_BASE, {'supabase/migrations/0001_academico.sql':MIG17_INI, 'supabase/migrations/0002_views.sql':MIG17_VIEWS_INI}),
sol:Object.assign({}, OF17_BASE, {'supabase/migrations/0001_academico.sql':MIG_ACADEMICO, 'supabase/migrations/0002_views.sql':VIEWS_ACADEMICO})},
pratica:[
{t:'Proteja os alunos', d:'Em <code>alunos</code>, deixe <code>matricula</code> como <code>text not null unique check (matricula ~ \'^[0-9]{7}$\')</code> e <code>email</code> como <code>text not null unique</code>.', obs:'<code>~</code> compara com uma expressão regular: exatamente 7 dígitos.',
check: async t => { const e1 = await t.sqlErro("insert into alunos (nome, matricula, email) values ('T1', '9990001', 't1@teste.com'); insert into alunos (nome, matricula, email) values ('T2', '9990001', 't2@teste.com')"); const e2 = await t.sqlErro("insert into alunos (nome, matricula, email) values ('T3', '12A', 't3@teste.com')"); const e3 = await t.sqlErro("insert into alunos (nome, matricula, email) values ('T4', '9990004', null)"); const e4 = await t.sqlErro("insert into alunos (nome, matricula, email) values ('T5', '9990005', 'ana@profjon.com.br'); insert into alunos (nome, matricula, email) values ('T6', '9990006', 'ana@profjon.com.br')"); await t.sql("delete from turmas where professor like 'Prof T%'; delete from alunos where matricula like '999%'; delete from disciplinas where nome like 'Disc T%'; delete from cursos where nome like 'Curso T%'").catch(() => {}); const n = []; if (!e1 || e1.code !== '23505') n.push('matrícula repetida precisa ser recusada (unique)'); if (!e2 || e2.code !== '23514') n.push('matrícula "12A" precisa ser recusada (check com 7 dígitos)'); if (!e3 || e3.code !== '23502') n.push('e-mail vazio precisa ser recusado (not null)'); if (!e4 || e4.code !== '23505') n.push('e-mail repetido precisa ser recusado (unique)'); return t.ok(!n.length, n.join('; ')); }},
{t:'Crie as turmas', d:'Crie <code>turmas</code> com <code>id</code> (identity), <code>disciplina_id bigint not null references disciplinas (id)</code>, <code>professor text not null</code>, <code>semestre text not null</code> e <code>vagas int not null check (vagas &gt; 0)</code>.', obs:'Ordem importa: <code>turmas</code> vem depois de <code>disciplinas</code>, porque aponta para ela.',
check: async t => { const ok = await t.sqlErro("insert into cursos (nome, turno) values ('Curso T2', 'Noite'); insert into disciplinas (curso_id, nome, carga_horaria) select id, 'Disc T2', 60 from cursos where nome = 'Curso T2'; insert into turmas (disciplina_id, professor, semestre, vagas) select id, 'Prof T', '2026.1', 10 from disciplinas where nome = 'Disc T2'"); if (ok) return t.ok(false, 'Não consegui criar uma turma válida: ' + ok.msg); const fk = await t.sqlErro("insert into turmas (disciplina_id, professor, semestre, vagas) values (99999, 'Prof', '2026.1', 10)"); const zero = await t.sqlErro("insert into turmas (disciplina_id, professor, semestre, vagas) select id, 'Prof', '2026.1', 0 from disciplinas where nome = 'Disc T2'"); await t.sql("delete from turmas where professor like 'Prof T%'; delete from alunos where matricula like '999%'; delete from disciplinas where nome like 'Disc T%'; delete from cursos where nome like 'Curso T%'").catch(() => {}); return t.ok(fk && fk.code === '23503' && zero && zero.code === '23514', 'Disciplina inexistente deve dar erro de chave estrangeira (23503) e vagas 0 deve ser recusado (23514).'); }},
{t:'Crie as matrículas', d:'Crie <code>matriculas</code> com <code>id</code>, <code>aluno_id</code> e <code>turma_id</code> (<code>not null</code>, <code>references</code> e <code>on delete cascade</code>), <code>criada_em timestamptz not null default now()</code> e <code>unique (aluno_id, turma_id)</code>.', obs:'Esta tabela resolve o N:N entre alunos e turmas.',
check: async t => { const prep = await t.sqlErro("insert into cursos (nome, turno) values ('Curso T3', 'Noite'); insert into disciplinas (curso_id, nome, carga_horaria) select id, 'Disc T3', 60 from cursos where nome = 'Curso T3'; insert into turmas (disciplina_id, professor, semestre, vagas) select id, 'Prof T3', '2026.1', 10 from disciplinas where nome = 'Disc T3'; insert into alunos (nome, matricula, email) values ('Aluno T3', '9990003', 'aluno3@teste.com'); insert into matriculas (aluno_id, turma_id) select a.id, t.id from alunos a, turmas t where a.matricula = '9990003' and t.professor = 'Prof T3'"); if (prep) return t.ok(false, 'Não consegui matricular: ' + prep.msg); const rep = await t.sqlErro("insert into matriculas (aluno_id, turma_id) select a.id, t.id from alunos a, turmas t where a.matricula = '9990003' and t.professor = 'Prof T3'"); const data = await t.sql("select criada_em from matriculas m join alunos a on a.id = m.aluno_id where a.matricula = '9990003'"); await t.sql("delete from alunos where matricula = '9990003'"); const sobra = await t.sql("select count(*)::int as n from matriculas m join turmas t on t.id = m.turma_id where t.professor = 'Prof T3'"); await t.sql("delete from turmas where professor like 'Prof T%'; delete from alunos where matricula like '999%'; delete from disciplinas where nome like 'Disc T%'; delete from cursos where nome like 'Curso T%'").catch(() => {}); return t.ok(rep && rep.code === '23505' && data[0] && data[0].criada_em && sobra[0].n === 0, 'Repetir aluno + turma dá 23505, criada_em é preenchida sozinha e apagar o aluno apaga as matrículas dele (cascade).'); }},
{t:'Crie as notas', d:'Crie <code>notas</code> com <code>matricula_id bigint primary key references matriculas (id) on delete cascade</code>, <code>p1</code> e <code>p2</code> como <code>numeric(3, 1) check (... between 0 and 10)</code> (podem ficar vazias) e <code>faltas int not null default 0 check (faltas &gt;= 0)</code>.', obs:'A mesma coluna é chave primária e estrangeira: no máximo um registro de notas por matrícula (1:1).',
check: async t => { const prep = await t.sqlErro("insert into cursos (nome, turno) values ('Curso T4', 'Noite'); insert into disciplinas (curso_id, nome, carga_horaria) select id, 'Disc T4', 60 from cursos where nome = 'Curso T4'; insert into turmas (disciplina_id, professor, semestre, vagas) select id, 'Prof T4', '2026.1', 10 from disciplinas where nome = 'Disc T4'; insert into alunos (nome, matricula, email) values ('Aluno T4', '9990004', 'aluno4@teste.com'); insert into matriculas (aluno_id, turma_id) select a.id, t.id from alunos a, turmas t where a.matricula = '9990004' and t.professor = 'Prof T4'; insert into notas (matricula_id) select m.id from matriculas m join alunos a on a.id = m.aluno_id where a.matricula = '9990004'"); if (prep) return t.ok(false, 'Não consegui criar o registro de notas: ' + prep.msg); const f = await t.sql("select n.faltas, n.p1 from notas n join matriculas m on m.id = n.matricula_id join alunos a on a.id = m.aluno_id where a.matricula = '9990004'"); const dup = await t.sqlErro("insert into notas (matricula_id) select m.id from matriculas m join alunos a on a.id = m.aluno_id where a.matricula = '9990004'"); const alta = await t.sqlErro("update notas set p1 = 10.5 where matricula_id = (select m.id from matriculas m join alunos a on a.id = m.aluno_id where a.matricula = '9990004')"); const neg = await t.sqlErro("update notas set faltas = -1 where matricula_id = (select m.id from matriculas m join alunos a on a.id = m.aluno_id where a.matricula = '9990004')"); await t.sql("delete from turmas where professor like 'Prof T%'; delete from alunos where matricula like '999%'; delete from disciplinas where nome like 'Disc T%'; delete from cursos where nome like 'Curso T%'").catch(() => {}); return t.ok(f[0] && f[0].faltas === 0 && f[0].p1 === null && dup && dup.code === '23505' && alta && alta.code === '23514' && neg && neg.code === '23514', 'faltas começa em 0 e p1 vazia; segundo registro para a mesma matrícula, nota 10,5 e faltas -1 devem ser recusados.'); }},
{t:'Rode o seed', d:'Com as quatro tabelas criadas, o <code>supabase/seed.sql</code> passa a rodar sem erro. Confira na aba Banco: 8 alunos, 4 turmas, 10 matrículas e 10 registros de notas.', obs:'Se aparecer erro no seed, a mensagem diz a linha e a coluna que ele não encontrou: compare os nomes.',
check: async t => { await t.sql("delete from turmas where professor like 'Prof T%'; delete from alunos where matricula like '999%'; delete from disciplinas where nome like 'Disc T%'; delete from cursos where nome like 'Curso T%'").catch(() => {}); const m = t.migracao(); if (m.erros && m.erros.length) return t.ok(false, 'Erro em ' + m.erros[0].arq + ': ' + m.erros[0].msg); const r = await t.sql("select (select count(*) from alunos)::int as a, (select count(*) from turmas)::int as t, (select count(*) from matriculas)::int as m, (select count(*) from notas)::int as n"); return t.ok(r[0].a === 8 && r[0].t === 4 && r[0].m === 10 && r[0].n === 10, 'Esperado: 8 alunos, 4 turmas, 10 matrículas e 10 notas (veio ' + JSON.stringify(r[0]) + ').'); }},
{t:'Crie a view boletim', d:'Em <code>0002_views.sql</code>, crie <code>boletim</code> juntando <code>notas</code>, <code>matriculas</code>, <code>alunos</code>, <code>turmas</code> e <code>disciplinas</code>, com as colunas <code>aluno_id</code>, <code>aluno</code>, <code>turma_id</code>, <code>disciplina</code>, <code>p1</code>, <code>p2</code>, <code>media</code> (<code>round((p1 + p2) / 2, 1)</code>) e <code>faltas</code>.', obs:'Teste na aba Banco: <code>select * from boletim where aluno = \'Ana Beatriz\';</code>',
check: async t => { let r; try { r = await t.sql("select disciplina, media::float as media from boletim where aluno = 'Ana Beatriz' order by disciplina"); } catch (e) { return t.ok(false, 'select em boletim falhou: ' + e.message); } return t.ok(r.length === 3 && r[0].disciplina === 'Algoritmos' && r[0].media === 7.8 && r[1].media === 5.8 && r[2].media === 9.3, 'Para a Ana: Algoritmos 7,8, Banco de Dados 5,8 e Desenvolvimento Web 9,3 (veio ' + JSON.stringify(r) + ').'); }},
{t:'Ocupação das turmas com left join', d:'Crie a view <code>ocupacao_turmas</code> com <code>turma_id</code>, <code>disciplina</code>, <code>vagas</code>, <code>matriculados</code> (<code>count(m.id)::int</code>) e <code>livres</code>. Use <code>left join matriculas</code> e <code>group by</code>.', obs:'A turma de Estatística ainda não tem alunos: com <code>join</code> ela sumiria; com <code>left join</code> aparece com 0.',
check: async t => { await t.sql("delete from turmas where professor like 'Prof T%'; delete from alunos where matricula like '999%'; delete from disciplinas where nome like 'Disc T%'; delete from cursos where nome like 'Curso T%'").catch(() => {}); let r; try { r = await t.sql("select disciplina, matriculados, livres from ocupacao_turmas order by turma_id"); } catch (e) { return t.ok(false, 'select em ocupacao_turmas falhou: ' + e.message); } const est = r.find(x => x.disciplina === 'Estatística'); const alg = r.find(x => x.disciplina === 'Algoritmos'); return t.ok(r.length === 4 && est && Number(est.matriculados) === 0 && Number(est.livres) === 3 && alg && Number(alg.matriculados) === 3 && Number(alg.livres) === 37, 'As 4 turmas aparecem; Estatística com 0 matriculados e 3 livres; Algoritmos com 3 e 37.'); }}
],
quiz:[
{q:'Como representar "um aluno pode estar em várias turmas e uma turma tem vários alunos"?', ops:['Uma coluna turmas text[] em alunos','Uma tabela matriculas com aluno_id e turma_id','Duplicar o aluno em cada turma','Um campo JSON'], ok:1, exp:'N:N vira uma tabela intermediária com duas chaves estrangeiras.'},
{q:'O que <code>references disciplinas (id)</code> garante?', ops:['Que o id é único','Que toda turma aponta para uma disciplina que existe','Que a disciplina tem nome','Nada, é só documentação'], ok:1, exp:'É uma chave estrangeira: o banco recusa (23503) valores que não existem na outra tabela.'},
{q:'Apagar um aluno deve apagar as matrículas dele. Use:', ops:['on delete restrict','on delete cascade','on delete set null','unique'], ok:1, exp:'cascade propaga a exclusão para as linhas que apontam para o aluno.'},
{q:'Qual restrição recusa a nota 15?', ops:['not null','unique','check (p1 between 0 and 10)','default 0'], ok:2, exp:'check avalia uma condição a cada insert e update (erro 23514).'},
{q:'<code>unique (aluno_id, turma_id)</code> impede:', ops:['Um aluno em duas turmas','Duas matrículas do mesmo aluno na mesma turma','Turmas com o mesmo professor','Alunos com o mesmo nome'], ok:1, exp:'A combinação das duas colunas não pode se repetir; cada uma sozinha pode.'},
{q:'"Todas as turmas e quantos alunos cada uma tem, inclusive as vazias" pede:', ops:['inner join','left join com count','where','order by'], ok:1, exp:'left join mantém as turmas sem matrícula; count(m.id) conta só os pares, dando 0.'},
{q:'Uma view:', ops:['Copia os dados para outra tabela','É uma consulta com nome, executada a cada uso','Só funciona no Supabase','Não pode ter join'], ok:1, exp:'Ela sempre mostra os dados atuais das tabelas por trás.'},
{q:'Uma migration já foi aplicada em produção e você precisa de uma coluna nova. O certo é:', ops:['Editar a migration antiga','Criar uma nova migration com alter table','Apagar o banco de produção','Mudar só no seed'], ok:1, exp:'Migrations são o histórico do banco: novas mudanças viram novos arquivos.'}
],
prog:[
{t:'Ranking de médias por turma', enun:'Escreva uma consulta que mostre, para cada disciplina, a média da turma (média de <code>(p1 + p2) / 2</code>) com uma casa decimal, só das turmas com pelo menos 3 alunos, da maior para a menor. Rode na aba Banco.', dica:'<code>join</code> de notas até disciplinas, <code>group by d.nome</code>, <code>having count(*) &gt;= 3</code> e <code>order by media desc</code>.',
coment:'Banco de Dados (4 alunos) e Algoritmos (3) aparecem; Desenvolvimento Web também tem 3. Estatística, sem alunos, não aparece.',
arq:LAB17([{n:'consultas/ranking.sql', c:`select d.nome as disciplina,
       count(*) as alunos,
       round(avg((n.p1 + n.p2) / 2), 1) as media
from notas n
join matriculas m on m.id = n.matricula_id
join turmas t on t.id = m.turma_id
join disciplinas d on d.id = t.disciplina_id
group by d.nome
having count(*) >= 3
order by media desc;
`}])},
{t:'Situação com case', enun:'Usando a view <code>boletim</code>, mostre aluno, disciplina, média e uma coluna <code>situacao</code>: "Aprovado" (média ≥ 7), "Recuperação" (≥ 4) ou "Reprovado". Conte quantos alunos há em cada situação.', dica:'<code>case when media &gt;= 7 then \'Aprovado\' when media &gt;= 4 then \'Recuperação\' else \'Reprovado\' end</code>. Para contar, use a consulta como subconsulta com <code>group by situacao</code>.',
coment:'A regra pode morar no banco (numa view) ou no código (<code>utils/notas.ts</code>). Aqui, a vantagem é que qualquer cliente da API recebe a situação pronta.',
arq:LAB17([{n:'supabase/migrations/0002_views.sql', c:VIEWS_ACADEMICO},{n:'consultas/situacao.sql', c:`select aluno, disciplina, media,
       case when media >= 7 then 'Aprovado'
            when media >= 4 then 'Recuperação'
            else 'Reprovado' end as situacao
from boletim
order by aluno, disciplina;

select situacao, count(*) as total
from (
  select case when media >= 7 then 'Aprovado'
              when media >= 4 then 'Recuperação'
              else 'Reprovado' end as situacao
  from boletim
) s
group by situacao;
`}])}
],
desafio:{titulo:'Modelar a frequência', rota:'/', abrir:'supabase/migrations/0003_frequencia.sql',
enun:`<p>A chamada (aula 06) precisa ir para o banco. Em <code>0003_frequencia.sql</code>, crie:</p>
<p><code>aulas</code>: <code>id</code> (identity), <code>turma_id</code> (obrigatória, apaga junto com a turma), <code>data date not null</code>, <code>conteudo text</code>; uma turma não tem duas aulas na mesma data.</p>
<p><code>presencas</code>: <code>aula_id</code> e <code>matricula_id</code> (obrigatórias, apagam junto), <code>presente boolean not null default true</code>; a chave primária é o par (<code>aula_id</code>, <code>matricula_id</code>).</p>
<p>A view <code>frequencia</code> com <code>matricula_id</code>, <code>aluno</code>, <code>disciplina</code>, <code>aulas</code> (aulas da turma), <code>presencas</code> (presenças confirmadas) e <code>percentual</code> (com uma casa; aula sem registro conta como falta). O seed já traz aulas e presenças das turmas 1 e 2.</p>`,
arquivos:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'app/page.tsx':PAGINA_SEM_TELA, 'supabase/migrations/0001_academico.sql':MIG_ACADEMICO, 'supabase/migrations/0002_views.sql':VIEWS_ACADEMICO, 'supabase/migrations/0003_frequencia.sql':`-- Desafio: aulas, presencas e a view frequencia
`, 'supabase/seed.sql':SEED + SEED_FREQ},
sol:{'app/layout.tsx':LAYOUT, 'app/globals.css':CSS, 'app/page.tsx':PAGINA_SEM_TELA, 'supabase/migrations/0001_academico.sql':MIG_ACADEMICO, 'supabase/migrations/0002_views.sql':VIEWS_ACADEMICO, 'supabase/migrations/0003_frequencia.sql':MIG_FREQ, 'supabase/seed.sql':SEED + SEED_FREQ},
req:[
{t:'Seed sem erros', check: async t => { const m = t.migracao(); return t.ok(!(m.erros && m.erros.length), m.erros && m.erros.length ? 'Erro em ' + m.erros[0].arq + ': ' + m.erros[0].msg : ''); }},
{t:'View frequencia com o percentual', check: async t => { let r; try { r = await t.sql("select aluno, disciplina, aulas, presencas, percentual::float as p from frequencia where matricula_id in (1, 10, 5, 8) order by matricula_id"); } catch (e) { return t.ok(false, 'select em frequencia falhou: ' + e.message); } const by = Object.fromEntries(r.map(x => [x.aluno + '|' + x.disciplina, x])); const ana = by['Ana Beatriz|Algoritmos'], heitor = by['Heitor Araújo|Algoritmos'], carla = by['Carla Dias|Banco de Dados'], fabio = by['Fábio Nunes|Desenvolvimento Web']; return t.ok(ana && ana.aulas === 4 && ana.presencas === 3 && ana.p === 75 && heitor && heitor.p === 25 && carla && carla.aulas === 2 && carla.p === 0 && fabio && fabio.aulas === 0 && fabio.p === null, 'Ana em Algoritmos: 4 aulas, 3 presenças, 75,0; Heitor 25,0; Carla em BD 0,0 (sem registro conta como falta); turma sem aulas: percentual null.'); }},
{t:'aulas: uma por data em cada turma', check: async t => { const e = await t.sqlErro("insert into aulas (turma_id, data) values (1, '2026-03-02')"); const ok = await t.sqlErro("insert into aulas (turma_id, data) values (3, '2026-03-02')"); const fk = await t.sqlErro("insert into aulas (turma_id, data) values (999, '2026-04-01')"); return t.ok(e && e.code === '23505' && !ok && fk && fk.code === '23503', 'Repetir turma 1 em 02/03 dá 23505; outra turma na mesma data é aceita; turma inexistente dá 23503.'); }},
{t:'presencas: chave do par e presente por padrão', check: async t => { const dup = await t.sqlErro('insert into presencas (aula_id, matricula_id) values (1, 1)'); await t.sql('insert into presencas (aula_id, matricula_id) values (5, 5)'); const r = await t.sql('select presente from presencas where aula_id = 5 and matricula_id = 5'); return t.ok(dup && dup.code === '23505' && r[0] && r[0].presente === true, 'O par (aula, matrícula) não se repete e presente começa como true.'); }},
{t:'Apagar a aula apaga as presenças', check: async t => { await t.sql('delete from aulas where id = 3'); const r = await t.sql('select count(*)::int as n from presencas where aula_id = 3'); return t.ok(r[0].n === 0, 'Com on delete cascade, as presenças da aula 3 somem junto.'); }}
]},
projeto:{versao:'V6.0 · parte 1',
intro:`<p>Começa a <b>V6.0</b>: o Portal sai do json-server e ganha um PostgreSQL de verdade, rodando no Supabase local. Nesta aula, só o banco; na próxima, o Next se conecta a ele.</p>`,
lab:{rota:'/', arquivos:[{n:'src/app/page.tsx', c:PAGINA_SEM_TELA}]},
passos:[
{t:'Instale o Docker e o Supabase CLI', d:'<p>O Supabase local roda em contêineres. Instale o <b>Docker Desktop</b> e deixe-o aberto. O CLI roda com <code>npx</code>, sem instalar nada global.</p>', cmd:`npx supabase init
npx supabase start`, depois:'<p>O <code>start</code> mostra os endereços e as chaves: <b>API URL</b> (http://127.0.0.1:54321), <b>Studio</b> (http://127.0.0.1:54323) e as chaves <b>publishable</b> e <b>secret</b>. Guarde-as para a aula 18.</p>'},
{t:'Primeira migration', d:'<p>O CLI cria o arquivo com data e hora no nome. Cole nele o modelo acadêmico.</p>', cmd:`npx supabase migration new academico`, arq:[{n:'supabase/migrations/<data>_academico.sql', c:MIG_ACADEMICO}]},
{t:'Views', cmd:`npx supabase migration new views`, arq:[{n:'supabase/migrations/<data>_views.sql', c:VIEWS_ACADEMICO}]},
{t:'Seed', arq:[{n:'supabase/seed.sql', c:SEED}]},
{t:'Aplique e confira', d:'<p>O <code>db reset</code> recria o banco local do zero com as migrations e o seed. Abra o Studio, vá em <b>Table Editor</b> e no <b>SQL Editor</b> rode <code>select * from boletim;</code>.</p>', cmd:`npx supabase db reset`},
{t:'Frequência', d:'<p>Acrescente as tabelas do desafio numa terceira migration e rode o <code>db reset</code> de novo.</p>', cmd:`npx supabase migration new frequencia`}
],
checklist:['Docker rodando e <code>npx supabase start</code> funcionando','Migration do modelo acadêmico com chaves e restrições','Views <code>boletim</code> e <code>ocupacao_turmas</code>','<code>supabase/seed.sql</code> com os dados de exemplo','<code>npx supabase db reset</code> sem erros','Pasta <code>supabase/</code> no Git (o <code>.env</code> e o <code>.temp</code> ficam fora)'],
commit:`git add supabase
git commit -m "Aula 17: modelo acadêmico no PostgreSQL"
git push`}
});
