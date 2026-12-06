import asyncio, sys, json
from playwright.async_api import async_playwright
BASE='http://localhost:8765/'
async def main():
    caso = json.load(open(sys.argv[1]))
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1300,'height':850})
        pg.on('pageerror', lambda e: print('PAGEERR', e))
        await pg.goto(BASE+'play/index.html#lab')
        await pg.evaluate("(a)=>localStorage.setItem('oficina-next-profjon-play-lab', JSON.stringify({arquivos:a, atual:Object.keys(a)[0]}))", caso['arquivos'])
        await pg.reload(); await pg.wait_for_timeout(6000)
        if caso.get('rota'):
            await pg.evaluate("(r)=>document.getElementById('pv').contentWindow.postMessage({tipo:'navegar', rota:r}, '*')", caso['rota'])
            await pg.wait_for_timeout(1500)
        res = await pg.evaluate("""(c)=>new Promise(res => { addEventListener('message', ev => { const d = ev.data||{}; if (d.tipo==='verificado' && d.id==='T' && !d.parcial) res(d.res); }); document.getElementById('pv').contentWindow.postMessage({tipo:'verificar', id:'T', arquivos:c.arquivos, diags:[], checks:c.checks.map((s,i)=>({id:i, src:s}))}, '*'); setTimeout(()=>res('timeout'), 30000); })""", caso)
        print('RES', json.dumps(res, ensure_ascii=False))
        await pg.click('[data-p="prob"]'); await pg.wait_for_timeout(200); print('PROB', (await pg.inner_text('#pc'))[:800])
        await pg.click('[data-p="cons"]'); await pg.wait_for_timeout(200); print('CONS', (await pg.inner_text('#pc'))[:2500])
        pv = pg.frame_locator('#pv')
        print('TELA', (await pg.frames[1].evaluate("document.getElementById('root').innerText + (document.getElementById('__erro')? ' ERRO: '+document.getElementById('__erro').innerText:'')"))[:800])
        await pg.screenshot(path='/home/claude/srv.png')
        await b.close()
asyncio.run(main())
