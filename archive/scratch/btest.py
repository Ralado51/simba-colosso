import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':1500,'height':900})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file:///home/claude/colosso/boss_test.html'); await pg.evaluate('go(1.3)'); await pg.screenshot(path='bt.png')
        print(errs, await pg.evaluate('BossSprites.state.bakeMs+" "+BossSprites.state.bytes/1e6')); await b.close()
asyncio.run(main())
