import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--no-sandbox']); pg=await b.new_page(viewport={'width':1240,'height':900})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and errs.append(m.text))
        await pg.goto('file:///home/claude/colosso/simba_hud_board.html'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='board_a.png')
        await pg.click('#ctlState button:nth-child(2)'); await pg.wait_for_timeout(1200); await pg.screenshot(path='board_b.png')
        await pg.screenshot(path='board_full.png',full_page=True)
        print(errs); await b.close()
asyncio.run(main())
