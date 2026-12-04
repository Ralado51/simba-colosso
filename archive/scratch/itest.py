import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--no-sandbox']); pg=await b.new_page(viewport={'width':1280,'height':720})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and errs.append(m.text))
        await pg.goto('file:///home/claude/colosso/simba_colosso_itens.html'); await pg.wait_for_timeout(1800)
        await pg.click('#btnPlay'); await pg.wait_for_timeout(800); await pg.click('#btnStorySkip'); await pg.wait_for_timeout(800); await pg.click('#btnSkipTutorial'); await pg.wait_for_timeout(1000)
        print(await pg.evaluate("BossSprites.ready+' '+BossSprites.state.bakeMs.toFixed(0)+'ms '+(BossSprites.state.bytes/1e6).toFixed(1)+'MB'"))
        for i,(t,nm) in enumerate([('ciclone','Ciclone'),('barao','Barao'),('doutor','Doutor')]):
            await pg.evaluate("""(t)=>{const G=window.__SIMBA_GAME__.engine;G.enemies.length=0;G.boss=null;G.spawnBoss(t,'x','y',3000);const p=G.player;G.boss.x=p.x+220;G.boss.y=p.y;G.boss.state='windup';G.boss.nextAttack='charge';G.boss.stateTimer=9;G.boss.telegraphAngle=Math.PI;G.boss.phase=t==='doutor'?2:1;
              for(let i=0;i<3;i++)G.projectiles.push({x:p.x-80,y:p.y-60+i*60,vx:0,vy:0,r:i==1?9:7,dmg:0,life:9,isEnemy:true,projKind:i==1?'boss':'boleto'});
              const ty=['poeira','roomba','carteiro','chinelo','secador','gato'];ty.forEach((k,j)=>{const e={type:k,x:p.x-200+j*20,y:p.y+120,vx:0,vy:0,r:18,hp:1,maxHp:1,speed:0,dmg:0,elite:j==5,flashTimer:0,shootCd:99,telegraph:0,dashAngle:0,dashTimer:0,orbCooldown:0,angle:0,dir:1};G.enemies.push(e);});
              return 1}""",t)
            await pg.wait_for_timeout(500)
            if i==0:
                await pg.evaluate("(()=>{const G=window.__SIMBA_GAME__.engine;[...G.enemies].forEach(e=>G.killEnemy(e));return 1})()")
                await pg.wait_for_timeout(120)
            await pg.screenshot(path=f'i_{t}.png')
        print(errs); await b.close()
asyncio.run(main())
