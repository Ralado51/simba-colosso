import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--no-sandbox']); pg=await b.new_page(viewport={'width':1100,'height':700})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.add_init_script("""(()=>{const o=CanvasRenderingContext2D.prototype.arc;window.__neg=[];CanvasRenderingContext2D.prototype.arc=function(x,y,r,...a){if(r<0&&window.__neg.length<3){window.__neg.push(r+' '+new Error().stack.split('\\n').slice(1,5).join(' | '))}return o.call(this,x,y,Math.abs(r),...a)}})()""")
        await pg.goto('file:///home/claude/colosso/simba_colosso_v10.html'); await pg.wait_for_timeout(1500)
        await pg.click('#btnPlay'); await pg.wait_for_timeout(600); await pg.click('#btnStorySkip'); await pg.wait_for_timeout(600); await pg.click('#btnSkipTutorial'); await pg.wait_for_timeout(800)
        await pg.evaluate("""(()=>{const G=window.__SIMBA_GAME__.engine;const p=G.player;p.maxHp=99999;p.hp=99999;['latido','pelos','bolinha','petiscos','tremor','olhar'].forEach(k=>p.weapons[k]=4);setInterval(()=>{p.hp=p.maxHp;G.player.furyActive<=0&&(p.fury=100);},200)})()""")
        for i in range(8):
            await pg.keyboard.down('KeyD'); await pg.keyboard.press('KeyQ'); await pg.wait_for_timeout(3500); await pg.keyboard.up('KeyD')
            await pg.keyboard.down('KeyA'); await pg.wait_for_timeout(3500); await pg.keyboard.up('KeyA')
            n=await pg.evaluate("window.__neg")
            if n: break
        print(n,errs); await b.close()
asyncio.run(main())
