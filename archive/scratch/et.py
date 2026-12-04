import asyncio,sys
from playwright.async_api import async_playwright
F=sys.argv[1]; tag=sys.argv[2]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--no-sandbox']); pg=await b.new_page(viewport={'width':1280,'height':720})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file:///home/claude/colosso/'+F); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=tag+'_title.png')
        for k,win in (('lose',False),('win',True)):
            await pg.evaluate("""(w)=>{const sg=window.__SIMBA_GAME__;const run={wave:w?9:5,kills:w?1224:312,bossKills:w?3:1,maxCombo:w?96:21,propsBroken:14,coinsEarned:w?1840:260,newAchievements:w?[{icon:'🐾',name:'Primeiro Latido',reward:150},{icon:'🔥',name:'Frenesi Canino',reward:300},{icon:'👑',name:'Rei do Sofá',reward:500}]:[{icon:'🐾',name:'Primeiro Latido',reward:150}]};sg.ui.showEndScreen(w?'VICTORY':'GAMEOVER',run)}""",win)
            await pg.wait_for_timeout(700); await pg.screenshot(path=f'{tag}_{k}.png')
        print(errs); await b.close()
asyncio.run(main())
