import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':1200,'height':800})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and errs.append(m.text))
        await pg.goto('file:///home/claude/colosso/sala_proposta.html'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='pp_over.png')
        await pg.click('button[data-k=tl]'); await pg.wait_for_timeout(500); await pg.screenshot(path='pp_tl.png')
        print(errs); await b.close()
asyncio.run(main())
