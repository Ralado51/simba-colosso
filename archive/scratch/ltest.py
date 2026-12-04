import asyncio,sys
from playwright.async_api import async_playwright
F=sys.argv[1] if len(sys.argv)>1 else 'simba_colosso_itens.html'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--no-sandbox']); pg=await b.new_page(viewport={'width':1280,'height':720})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and errs.append(m.text))
        await pg.goto('file:///home/claude/colosso/'+F); await pg.wait_for_timeout(1800)
        await pg.click('#btnPlay'); await pg.wait_for_timeout(800); await pg.click('#btnStorySkip'); await pg.wait_for_timeout(800); await pg.click('#btnSkipTutorial'); await pg.wait_for_timeout(1000)
        await pg.evaluate("""(()=>{const G=window.__SIMBA_GAME__.engine,p=G.player;['latido','pelos','bolinha','petiscos','tremor','olhar'].forEach(k=>p.weapons[k]=3);['eco','escova','mola','tempero','cafeina','ima'].forEach(k=>p.passives[k]=2);G.pushHud(true);return 1})()""")
        await pg.wait_for_timeout(2500); await pg.screenshot(path='l_play.png')
        await pg.evaluate("(()=>{const G=window.__SIMBA_GAME__.engine;G.player.weapons.latido=2;delete G.player.weapons.pelos;G.debugTriggerLevelUp();return 1})()")
        await pg.wait_for_timeout(600); await pg.screenshot(path='l_cards.png'); print(errs); await b.close()
asyncio.run(main())
