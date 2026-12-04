import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--no-sandbox']); pg=await b.new_page(viewport={'width':1280,'height':720})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file:///home/claude/colosso/simba_colosso_v10.html'); await pg.wait_for_timeout(1800)
        await pg.screenshot(path='n_title.png')
        await pg.click('#btnPlay'); await pg.wait_for_timeout(600); await pg.click('#btnStorySkip'); await pg.wait_for_timeout(600); await pg.click('#btnSkipTutorial'); await pg.wait_for_timeout(800)
        await pg.evaluate("""(()=>{const G=window.__SIMBA_GAME__.engine;G.run&&(G.run.kills=1224,G.run.score=112243,G.run.wave=9);G.player.hp=0;return 1})()""")
        await pg.wait_for_timeout(2500); await pg.screenshot(path='n_over.png')
        print(errs); await b.close()
asyncio.run(main())
