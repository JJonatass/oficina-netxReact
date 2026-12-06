/* Oficina Next · profjon — compilador TypeScript no navegador.
   Recebe os arquivos do aluno, devolve JS (CommonJS) para o preview e os erros de tipo. */
importScripts('vendor/typescript.js');

const LIBS = ['/lib/lib.es2022.d.ts', '/lib/lib.dom.d.ts', '/lib/lib.dom.iterable.d.ts'];
const EXTRA = ['/node_modules/next/types.d.ts'];
let tipos = null;          // conteúdo dos .d.ts
let arquivos = {};         // '/app/page.tsx' -> { v, texto }
let ls = null;

const opcoes = {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
  strict: true,
  noEmit: true,
  esModuleInterop: true,
  skipLibCheck: true,
  isolatedModules: true,
  allowJs: true,
  resolveJsonModule: true,
  baseUrl: '/',
  paths: { '@/*': ['/*'] },
  types: [],
  noLib: true
};

const tiposProntos = fetch('types.json').then(r => r.json()).then(j => {
  tipos = j;
  const versao = () => '1';
  ls = ts.createLanguageService({
    getScriptFileNames: () => [...Object.keys(tipos).filter(k => k.startsWith('/lib/')), ...EXTRA, ...Object.keys(arquivos).filter(k => /\.(tsx?|jsx?)$/.test(k))],
    getScriptVersion: f => arquivos[f] ? String(arquivos[f].v) : '1',
    getScriptSnapshot: f => {
      const t = arquivos[f] ? arquivos[f].texto : tipos[f];
      return t === undefined ? undefined : ts.ScriptSnapshot.fromString(t);
    },
    getCurrentDirectory: () => '/',
    getCompilationSettings: () => opcoes,
    getDefaultLibFileName: () => '/lib/lib.esnext.d.ts',
    fileExists: f => f in arquivos || f in tipos,
    readFile: f => arquivos[f] ? arquivos[f].texto : tipos[f],
    directoryExists: d => {
      const p = d.endsWith('/') ? d : d + '/';
      return Object.keys(tipos).some(k => k.startsWith(p)) || Object.keys(arquivos).some(k => k.startsWith(p));
    },
    getDirectories: () => []
  }, ts.createDocumentRegistry());
  void versao;
}).catch(e => { postMessage({ tipo: 'aviso', msg: 'Não foi possível carregar a checagem de tipos: ' + e.message }); });

/* Funções que começam com "use cache" ou "use server" viram chamadas ao servidor simulado:
   return globalThis.__next.diretiva("use cache", "arquivo#nome", [args], async () => { ...corpo }) */
function transformadorDiretivas(caminho) {
  return contexto => {
    const f = contexto.factory;
    const diretivaDe = corpo => {
      if (!corpo || !ts.isBlock(corpo) || !corpo.statements.length) return null;
      const s0 = corpo.statements[0];
      if (ts.isExpressionStatement(s0) && ts.isStringLiteral(s0.expression) && (s0.expression.text === 'use cache' || s0.expression.text === 'use server')) return s0.expression.text;
      return null;
    };
    const nomeDe = no => {
      if (no.name && ts.isIdentifier(no.name)) return no.name.text;
      const p = no.parent;
      if (p && ts.isVariableDeclaration(p) && ts.isIdentifier(p.name)) return p.name.text;
      if (p && ts.isPropertyAssignment(p) && ts.isIdentifier(p.name)) return p.name.text;
      return 'anonima';
    };
    const visitar = no => {
      no = ts.visitEachChild(no, visitar, contexto);
      if ((ts.isFunctionDeclaration(no) || ts.isFunctionExpression(no) || ts.isArrowFunction(no) || ts.isMethodDeclaration(no)) && no.body) {
        const d = diretivaDe(no.body);
        if (d) {
          const args = no.parameters.map(p => ts.isIdentifier(p.name) ? f.createIdentifier(p.name.text) : f.createIdentifier('undefined'));
          const interno = f.createArrowFunction([f.createModifier(ts.SyntaxKind.AsyncKeyword)], undefined, [], undefined, f.createToken(ts.SyntaxKind.EqualsGreaterThanToken), f.createBlock(no.body.statements.slice(1), true));
          const chamada = f.createCallExpression(
            f.createPropertyAccessExpression(f.createPropertyAccessExpression(f.createIdentifier('globalThis'), '__next'), 'diretiva'), undefined,
            [f.createStringLiteral(d), f.createStringLiteral(caminho + '#' + nomeDe(no)), f.createArrayLiteralExpression(args), interno]);
          const corpo = f.createBlock([f.createReturnStatement(chamada)], true);
          if (ts.isFunctionDeclaration(no)) return f.updateFunctionDeclaration(no, no.modifiers, no.asteriskToken, no.name, no.typeParameters, no.parameters, no.type, corpo);
          if (ts.isFunctionExpression(no)) return f.updateFunctionExpression(no, no.modifiers, no.asteriskToken, no.name, no.typeParameters, no.parameters, no.type, corpo);
          if (ts.isArrowFunction(no)) return f.updateArrowFunction(no, no.modifiers, no.typeParameters, no.parameters, no.type, no.equalsGreaterThanToken, corpo);
          return f.updateMethodDeclaration(no, no.modifiers, no.asteriskToken, no.name, no.questionToken, no.typeParameters, no.parameters, no.type, corpo);
        }
      }
      return no;
    };
    return arquivo => ts.visitNode(arquivo, visitar);
  };
}

function transpilar(caminho, texto) {
  if (!/\.(tsx?|jsx?)$/.test(caminho)) return null;
  const r = ts.transpileModule(texto, {
    fileName: caminho,
    reportDiagnostics: true,
    transformers: { before: [transformadorDiretivas(caminho)] },
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, isolatedModules: true }
  });
  return { js: r.outputText, diags: (r.diagnostics || []).map(d => fmt(d, caminho)) };
}

function fmt(d, caminhoPadrao) {
  let linha = 0, col = 0;
  const arq = d.file ? d.file.fileName : caminhoPadrao;
  if (d.file && d.start !== undefined) {
    const p = d.file.getLineAndCharacterOfPosition(d.start);
    linha = p.line + 1; col = p.character + 1;
  }
  return {
    arq: arq.replace(/^\//, ''), linha, col, codigo: d.code,
    msg: ts.flattenDiagnosticMessageText(d.messageText, '\n'),
    cat: d.category === ts.DiagnosticCategory.Error ? 'erro' : 'aviso'
  };
}

let geracao = 0;
onmessage = async ev => {
  const m = ev.data;
  if (m.tipo !== 'compilar') return;
  const g = ++geracao;
  const novos = {};
  for (const [c, t] of Object.entries(m.arquivos)) {
    const k = '/' + c;
    novos[k] = arquivos[k] && arquivos[k].texto === t ? arquivos[k] : { v: (arquivos[k] ? arquivos[k].v + 1 : 1), texto: t };
  }
  arquivos = novos;

  // 1) JS para executar: rápido, sem esperar os tipos
  const js = {}, sintaxe = [];
  for (const [c, t] of Object.entries(m.arquivos)) {
    const r = transpilar(c, t);
    if (r) { js[c] = r.js; sintaxe.push(...r.diags); }
  }
  postMessage({ tipo: 'js', id: m.id, js, sintaxe });

  // 2) Erros de tipo
  await tiposProntos;
  if (!ls || g !== geracao) return;
  const diags = [];
  try {
    for (const c of Object.keys(m.arquivos)) {
      if (!/\.(tsx?|jsx?)$/.test(c)) continue;
      const k = '/' + c;
      for (const d of ls.getSyntacticDiagnostics(k)) diags.push(fmt(d, k));
      for (const d of ls.getSemanticDiagnostics(k)) diags.push(fmt(d, k));
    }
  } catch (e) {
    diags.push({ arq: '', linha: 0, col: 0, codigo: 0, msg: 'Falha interna na checagem: ' + e.message, cat: 'aviso' });
  }
  if (g === geracao) postMessage({ tipo: 'diags', id: m.id, diags });
};
