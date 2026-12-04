import asyncio,sys
from playwright.async_api import async_playwright
F,out=sys.argv[1],sys.argv[2]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--no-sandbox']); pg=await b.new_page(viewport={'width':1280,'height':720})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and errs.append(m.text))
        await pg.goto('file:///home/claude/colosso/'+F); await pg.wait_for_timeout(1800)
        await pg.click('#btnPlay'); await pg.wait_for_timeout(800); await pg.click('#btnStorySkip'); await pg.wait_for_timeout(800); await pg.click('#btnSkipTutorial'); await pg.wait_for_timeout(1000)
        await pg.evaluate("""(()=>{const G=window.__SIMBA_GAME__.engine,p=G.player;['latido','pelos','bolinha','petiscos'].forEach(k=>p.weapons[k]=3);['eco','escova','mola'].forEach(k=>p.passives[k]=2);p.hp=p.maxHp*0.7;p.xp=p.xpNeed*0.55;p.fury=64;G.pushHud&&G.pushHud(true);return 1})()""")
        await pg.wait_for_timeout(2500); await pg.screenshot(path=out+'_full.png')
        await pg.screenshot(path=out+'_top.png',clip={'x':0,'y':0,'width':1280,'height':150})
        await pg.screenshot(path=out+'_bot.png',clip={'x':200,'y':600,'width':880,'height':120})
        print(errs); await b.close()
asyncio.run(main())
