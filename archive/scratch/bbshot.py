import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':1300,'height':900})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file:///home/claude/colosso/bosses_board.html'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='bb1.png',full_page=True)
        await pg.select_option('#st','windup'); await pg.wait_for_timeout(300); await pg.screenshot(path='bb2.png',clip={'x':0,'y':100,'width':1300,'height':420})
        print(errs); await b.close()
asyncio.run(main())
