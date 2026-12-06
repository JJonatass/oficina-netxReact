import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1300,'height':900})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        for i,h in enumerate(sys.argv[1:]):
            await pg.goto('http://localhost:8765/index.html#'+h); await pg.wait_for_timeout(1200)
            await pg.screenshot(path=f'/home/claude/s{i}.png', full_page=False)
        print('ERRS', errs)
        await b.close()
asyncio.run(main())
