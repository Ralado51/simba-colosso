import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':1300,'height':900})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file:///home/claude/colosso/armas_board.html'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='ab.png',full_page=True); print(errs); await b.close()
asyncio.run(main())
