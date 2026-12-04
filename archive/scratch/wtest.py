import asyncio, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
        pg=await b.new_page(viewport={'width':1280,'height':720})
        logs=[]; pg.on('pageerror',lambda e:logs.append('ERR '+str(e))); pg.on('console',lambda m:logs.append(m.text) if m.type=='error' else None)
        await pg.goto('file:///home/claude/colosso/simba_colosso_sprites_vento.html'); await pg.wait_for_timeout(2000)
        await pg.click('#btnPlay'); await pg.wait_for_timeout(1200); await pg.click('#btnStorySkip'); await pg.wait_for_timeout(1000); await pg.click('#btnSkipTutorial'); await pg.wait_for_timeout(1500)
        await pg.keyboard.press('F3')
        # one fan to the left of Simba, shooting right
        r=await pg.evaluate("""()=>{
          const G=window.__SIMBA_GAME__.engine,p=G.player; G.enemies.length=0; G.projectiles.length=0;
          p.hp=100;p.maxHp=100;p.invuln=0;
          window.__p0={x:p.x,y:p.y};
          G.enemies.push({type:'secador',x:p.x-230,y:p.y,vx:0,vy:0,r:20,hp:999,maxHp:999,speed:0,dmg:12,elite:false,flashTimer:0,shootCd:0.01,telegraph:0,dashAngle:0,dashTimer:0,orbCooldown:0,angle:0,dir:1});
          return {x:p.x,y:p.y,hp:p.hp};}""")
        print('start',r)
        await pg.wait_for_timeout(900); await pg.screenshot(path='w_gust.png')
        samples=[]
        for i in range(14):
            s=await pg.evaluate("()=>{const p=window.__SIMBA_GAME__.engine.player;return {x:Math.round(p.x-window.__p0.x),push:Math.round(Math.hypot(p.pushVx||0,p.pushVy||0)),hp:p.hp}}")
            samples.append(s); await pg.wait_for_timeout(110)
        print('after hit (dx, push px/s, hp):',[ (s['x'],s['push'],s['hp']) for s in samples])
        await pg.screenshot(path='w_push.png')
        # weight scaling: 1.25kg skin -> expect 430*1.2/1.25=412.8 ; check formula directly
        w=await pg.evaluate("""()=>{const G=window.__SIMBA_GAME__.engine;G.enemies.length=0;G.projectiles.length=0;const p=G.player;p.invuln=0;p.pushVx=0;p.pushVy=0;
          const orig=G.saveMgr.getChar; G.saveMgr.getChar=()=>({...orig.call(G.saveMgr),weight:1.25}); G.windBlast({vx:300,vy:0,dmg:12}); const heavy=Math.hypot(p.pushVx,p.pushVy);
          p.pushVx=0;p.pushVy=0;p.invuln=0; G.saveMgr.getChar=()=>({...orig.call(G.saveMgr),weight:1.18}); G.windBlast({vx:300,vy:0,dmg:12}); const light=Math.hypot(p.pushVx,p.pushVy);
          G.saveMgr.getChar=orig; return {heavy:Math.round(heavy),light:Math.round(light)}}""")
        print('weight 1.25kg / 1.18kg ->',w)
        # dash cancels / immune
        d=await pg.evaluate("""()=>{const G=window.__SIMBA_GAME__.engine,p=G.player;p.invuln=0;p.pushVx=0;p.pushVy=0;p.dashActive=0.2;const hp=p.hp;G.windBlast({vx:300,vy:0,dmg:12});return {push:Math.hypot(p.pushVx,p.pushVy),hp_lost:hp-p.hp}}""")
        print('dash:',d)
        print('errors:',logs[:5]); await b.close()
asyncio.run(main())
