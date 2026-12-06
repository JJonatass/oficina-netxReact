global.window={};global.MODS=[];window.MODS=MODS;
for (const u of ['u1','u2','u3','u4','u5','u6','u7']) require('./out/data/'+u+'.js');
const [id, modo, ...extra] = process.argv.slice(2);
const m = MODS.find(x=>x.id===id); const c = modo==='oficina'?m.oficina:m.desafio;
const checks = (modo==='oficina'?m.pratica:m.desafio.req).map(x=>x.check.toString());
const sel = extra.length ? extra.map(Number).map(i=>checks[i]) : checks;
console.log(JSON.stringify({arquivos:c.sol, rota:c.rota, checks: sel}));
