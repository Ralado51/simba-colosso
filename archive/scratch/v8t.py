import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--no-sandbox']); pg=await b.new_page(viewport={'width':1280,'height':720})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and errs.append(m.text))
        await pg.goto('file:///home/claude/colosso/simba_colosso_v12.html'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='v8_title.png')
        await pg.click('#btnPlay'); await pg.wait_for_timeout(1500); await pg.screenshot(path='v8_story.png')
        await pg.click('#btnStorySkip'); await pg.wait_for_timeout(600); await pg.click('#btnSkipTutorial'); await pg.wait_for_timeout(1500)
        r=await pg.evaluate("""(()=>{const G=window.__SIMBA_GAME__.engine;G.spawnBoss&&G.spawnBoss('ciclone','Ciclone MK-IV','Aspirador Supremo da Sala',1750);return {st:G.state,boss:!!G.enemies.find(e=>e.isBoss)}})()""")
        await pg.wait_for_timeout(2500)
        await pg.evaluate("window.__SIMBA_GAME__.engine.debugTriggerLevelUp()"); await pg.wait_for_timeout(600)
        await pg.screenshot(path='v8_lvl.png')
        await pg.keyboard.press('Digit1'); await pg.wait_for_timeout(800)
        await pg.keyboard.press('KeyQ'); await pg.keyboard.down('KeyD'); await pg.wait_for_timeout(1200); await pg.keyboard.up('KeyD')
        await pg.screenshot(path='v8_play.png')
        # perf
        fps=await pg.evaluate("""new Promise(res=>{let n=0,t0=performance.now();function f(){n++;if(performance.now()-t0>2000)res(n/2);else requestAnimationFrame(f)}requestAnimationFrame(f)})""")
        print(r,'fps',fps,errs); await b.close()
asyncio.run(main())
