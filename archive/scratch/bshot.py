import asyncio
from playwright.async_api import async_playwright
JS="""()=>{const G=window.__SIMBA_GAME__.engine;G.enemies.length=0;
const c=document.createElement('canvas');c.width=1200;c.height=380;const x=c.getContext('2d');x.fillStyle='#4a3a2c';x.fillRect(0,0,1200,380);
const mk=(t,px)=>({x:px,y:190,r:t==='ciclone'?62:(t==='barao'?56:58),bossType:t,phase:1,flashTimer:0,state:'chase',vx:1,vy:0,hp:1000,maxHp:1000,stateTimer:1});
['ciclone','barao','doutor'].forEach((t,i)=>Renderer.drawBoss(x,mk(t,200+i*400),1.2));
Renderer.drawProjectile(x,{x:60,y:340,r:9,isEnemy:true,projKind:'boss',vx:1,vy:0},'',1);
Renderer.drawProjectile(x,{x:120,y:340,r:7,isEnemy:true,projKind:'boleto',vx:1,vy:0},'',1);
return c.toDataURL()}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--no-sandbox']); pg=await b.new_page(viewport={'width':1280,'height':720})
        await pg.goto('file:///home/claude/colosso/simba_colosso_sala.html'); await pg.wait_for_timeout(1500)
        await pg.click('#btnPlay'); await pg.wait_for_timeout(800); await pg.click('#btnStorySkip'); await pg.wait_for_timeout(800); await pg.click('#btnSkipTutorial'); await pg.wait_for_timeout(800)
        import base64; d=await pg.evaluate(JS); open('bosses.png','wb').write(base64.b64decode(d.split(',')[1])); await b.close()
asyncio.run(main())
