import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--no-sandbox']); pg=await b.new_page(viewport={'width':1280,'height':720})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and errs.append(m.text))
        await pg.goto('file:///home/claude/colosso/simba_colosso_sala.html'); await pg.wait_for_timeout(2000)
        print(await pg.evaluate("[!!window.ArenaSala&&ArenaSala.ready, ArenaSala.state.W, ArenaSala.state.S]"))
        await pg.screenshot(path='f0.png')
        print(await pg.evaluate("Object.keys(window).filter(k=>/game|start|SIMBA/i.test(k)).slice(0,10)"))
        print(errs); await b.close()
asyncio.run(main())
