import asyncio, json
from playwright.async_api import async_playwright
JS_SPAWN = r"""
(n)=>{
 const G=window.__SIMBA_GAME__.engine, p=G.player;
 const types=['poeira','roomba','carteiro','chinelo','secador','gato'];
 const base={poeira:15,roomba:19,carteiro:18,chinelo:19,secador:20,gato:23};
 G.enemies.length=0;
 for(let i=0;i<n;i++){
   const type=types[i%6]; const a=Math.random()*6.28, d=60+Math.random()*420, el=Math.random()<0.1;
   const hp=500;
   G.enemies.push({type,x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d*0.7,vx:Math.cos(a+3.14)*60,vy:Math.sin(a+3.14)*60,r:base[type]*(el?1.25:1),hp:hp*(Math.random()<0.4?0.5:1),maxHp:hp,speed:0,dmg:0,elite:el,flashTimer:Math.random()<0.08?0.1:0,shootCd:99,telegraph:type==='chinelo'&&i%12==3?0.4:0,dashAngle:a,dashTimer:0,orbCooldown:0,angle:a+3.14,dir:Math.cos(a)>0?-1:1});
 }
 return G.enemies.length;
}
"""
JS_BENCH = r"""
(frames)=>{
 const G=window.__SIMBA_GAME__.engine;
 // freeze simulation, time render only
 const t0=performance.now(); for(let i=0;i<frames;i++) G.render(); return (performance.now()-t0)/frames;
}
"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
        pg=await b.new_page(viewport={'width':1280,'height':720})
        logs=[]; pg.on('pageerror',lambda e:logs.append('ERR '+str(e))); pg.on('console',lambda m:logs.append(m.text) if m.type=='error' else None)
        await pg.goto('file:///home/claude/colosso/game_sprites.html'); await pg.wait_for_timeout(2000)
        await pg.click('#btnPlay'); await pg.wait_for_timeout(1200)
        await pg.click('#btnStorySkip'); await pg.wait_for_timeout(1000)
        await pg.click('#btnSkipTutorial'); await pg.wait_for_timeout(1200)
        print('baked',await pg.evaluate("EnemySprites.ready+' '+EnemySprites.state.bakeMs.toFixed(0)+'ms '+(EnemySprites.state.bytes/1e6).toFixed(1)+'MB scale '+EnemySprites.state.scale"))
        res={}
        for n in (50,150,300):
            await pg.evaluate(JS_SPAWN,n)
            # freeze enemy updates by making update a no-op temporarily
            await pg.evaluate("(()=>{window.__upd=window.__SIMBA_GAME__.engine.updateEnemies; window.__SIMBA_GAME__.engine.updateEnemies=()=>{}; return 1})()")
            await pg.evaluate("window.USE_ENEMY_SPRITES=false"); legacy=await pg.evaluate(JS_BENCH,30)
            await pg.evaluate("window.USE_ENEMY_SPRITES=true"); spr=await pg.evaluate(JS_BENCH,30)
            res[n]={'legacy_ms':round(legacy,2),'sprites_ms':round(spr,2)}
            if n==150:
                await pg.screenshot(path='g_sprites.png')
                await pg.evaluate("window.USE_ENEMY_SPRITES=false"); await pg.wait_for_timeout(300); await pg.screenshot(path='g_legacy.png')
                await pg.evaluate("window.USE_ENEMY_SPRITES=true")
            await pg.evaluate("(()=>{window.__SIMBA_GAME__.engine.updateEnemies=window.__upd;return 1})()")
        print(json.dumps(res)); print(logs[:10]); await b.close()
asyncio.run(main())
