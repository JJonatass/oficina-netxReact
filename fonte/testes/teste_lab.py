import asyncio, sys
from playwright.async_api import async_playwright
BASE='http://localhost:8765/index.html'
async def checa_lab(pg, rotulo):
    await pg.wait_for_selector('#play')
    fr = None
    for _ in range(40):
        await pg.wait_for_timeout(250)
        fr = pg.frame(url=lambda u: 'play/index.html' in u)
        if fr: break
    await pg.wait_for_timeout(int(__import__("os").environ.get("LABW","6500")))
    est = await fr.inner_text('#est')
    prob = await fr.inner_text('#pc')
    pv = fr.child_frames[0] if fr.child_frames else None
    err = await pv.evaluate("document.getElementById('__erro') ? document.getElementById('__erro').innerText : ''") if pv else 'sem preview'
    txt = await pv.evaluate("document.getElementById('root').innerText.slice(0,80)") if pv else ''
    ok = ('sem erros' in est) and not err and txt.strip()
    print(('OK  ' if ok else 'FAIL'), rotulo, '|', est, '|', txt.replace('\n',' ')[:60], '|', (prob[:300].replace('\n',' ') if not ok else ''), err[:200])
async def main():
    mods = sys.argv[1].split(',')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1300,'height':900})
        pg.on('pageerror', lambda e: print('PAGEERR', e))
        for mod in mods:
            await pg.goto(BASE+'#'+mod+'-teoria'); await pg.wait_for_timeout(400)
            n = await pg.evaluate("document.querySelectorAll('.trilho button').length")
            for i in range(n):
                await pg.goto(BASE+f'#{mod}-teoria-{i+1}'); await pg.wait_for_timeout(300)
                k = await pg.evaluate("document.querySelectorAll('[data-lab]').length")
                for j in range(k):
                    await pg.goto(BASE+f'#{mod}-teoria-{i+1}'); await pg.wait_for_timeout(300)
                    await pg.locator('[data-lab]').nth(j).click()
                    await checa_lab(pg, f'{mod} slide {i+1}')
            for vista in ['exercicios','projeto']:
                await pg.goto(BASE+f'#{mod}-{vista}'); await pg.wait_for_timeout(300)
                k = await pg.evaluate("document.querySelectorAll('[data-lab]').length")
                for j in range(k):
                    await pg.goto(BASE+f'#{mod}-{vista}'); await pg.wait_for_timeout(300)
                    await pg.evaluate(f"document.querySelectorAll('.sol').forEach(s=>s.hidden=false)")
                    await pg.locator('[data-lab]').nth(j).click()
                    await checa_lab(pg, f'{mod} {vista} {j+1}')
        await b.close()
asyncio.run(main())
