import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':1400,'height':700})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file:///home/claude/colosso/item_test.html'); await pg.evaluate('go(0.7)'); await pg.screenshot(path='it.png')
        print(errs, await pg.evaluate('ItemSprites.state.bakeMs.toFixed(0)+" "+(ItemSprites.state.bytes/1e6).toFixed(1)')); await b.close()
asyncio.run(main())
