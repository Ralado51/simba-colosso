import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader'])
        pg=await b.new_page(viewport={'width':1280,'height':720})
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
        await pg.goto('file:///home/claude/colosso/simba_colosso_v7.html')
        for s in ['#btnPlay','#btnStorySkip','#btnSkipTutorial']:
            try: await pg.click(s,timeout=3000)
            except Exception as e: pass
        await pg.wait_for_timeout(8000)
        r=await pg.evaluate("(()=>{const e=window.__SIMBA_GAME__.engine;return {n:e.enemies.length,pr:e.projectiles.length,kills:e.kills,state:e.state,af:e.saveMgr.data.settings.autoFire}})()")
        print(r)
        await pg.keyboard.press('KeyF'); await pg.wait_for_timeout(300)
        print(await pg.evaluate("window.__SIMBA_GAME__.engine.saveMgr.data.settings.autoFire"))
        print(await pg.inner_text('#btnAutoFire'))
        print(errs)
        await b.close()
asyncio.run(main())
