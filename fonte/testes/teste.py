import asyncio, sys, json
from playwright.async_api import async_playwright
BASE='http://localhost:8765/'
async def rodar(b, mod, modo, usar_sol, largura=1300):
    ctx = await b.new_context(viewport={'width':largura,'height':850})
    pg = await ctx.new_page()
    erros=[]
    pg.on('pageerror', lambda e: erros.append(str(e)))
    await pg.goto(BASE+'play/index.html#x')
    if usar_sol:
        await pg.evaluate("""([mod,modo])=>{ const m = MODS.find(x=>x.id===mod); const c = modo==='oficina'?m.oficina:m.desafio; localStorage.setItem('oficina-next-profjon-play-'+mod+'-'+modo, JSON.stringify({arquivos:c.sol, atual:Object.keys(c.sol)[0]})); }""", [mod,modo])
    else:
        await pg.evaluate("()=>localStorage.clear()")
    await pg.goto(BASE+'play/index.html#'+mod+'-'+modo)
    await pg.reload()
    await pg.wait_for_timeout(7000)
    await pg.click('#abaVer'); await pg.wait_for_timeout(int(__import__('os').environ.get('ESPERA','1500')))
    ver = await pg.inner_text('#pc')
    await pg.click('[data-p="prob"]'); await pg.wait_for_timeout(200)
    prob = await pg.inner_text('#pc')
    await pg.screenshot(path=f'/home/claude/shot-{mod}-{modo}-{"sol" if usar_sol else "ini"}.png')
    await ctx.close()
    return ver, prob, erros
async def main():
    mods = sys.argv[1].split(',')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for mod in mods:
            for modo in __import__('os').environ.get('MODOS','oficina,desafio').split(','):
                for sol in [x=='sol' for x in __import__('os').environ.get('SOLS','sol,ini').split(',')]:
                    ver, prob, erros = await rodar(b, mod, modo, sol)
                    v = ver.replace('\n',' | ')
                    print(f'== {mod} {modo} {"SOL" if sol else "INI"}: {v[:900]}')
                    if sol: print('   PROB:', prob.replace('\n',' | ')[:500])
                    if erros: print('   PAGEERR', erros[:3])
        await b.close()
asyncio.run(main())
