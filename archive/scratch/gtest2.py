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
        await pg.goto('file:///home/claude/colosso/simba_colosso_sala.html'); await pg.wait_for_timeout(2000)
        await pg.click('#btnPlay'); await pg.wait_for_timeout(1200)
        await pg.click('#btnStorySkip'); await pg.wait_for_timeout(1000)
        await pg.click('#btnSkipTutorial'); await pg.wait_for_timeout(1200)
        print('sala',await pg.evaluate("ArenaSala.ready+' '+ArenaSala.state.bakeMs.toFixed(0)+'ms '+(ArenaSala.state.bytes/1e6).toFixed(1)+'MB S='+ArenaSala.state.S"))
        await pg.evaluate("(()=>{const G=window.__SIMBA_GAME__.engine;G.enemies.length=0;return 1})()")
        await pg.evaluate("window.USE_NEW_SALA=true"); await pg.wait_for_timeout(400); await pg.screenshot(path='g_sala_new.png')
        await pg.evaluate("window.USE_NEW_SALA=false"); await pg.wait_for_timeout(300); await pg.screenshot(path='g_sala_old.png')
        await pg.evaluate("window.USE_NEW_SALA=true")
        for n in (0,300):
            if n: await pg.evaluate(JS_SPAWN,n)
            await pg.evaluate("(()=>{window.__SIMBA_GAME__.engine.updateEnemies=()=>{};return 1})()") if n else None
            await pg.evaluate("window.USE_NEW_SALA=false"); old=await pg.evaluate(JS_BENCH,30)
            await pg.evaluate("window.USE_NEW_SALA=true"); new=await pg.evaluate(JS_BENCH,30)
            print(n,'frame ms old',round(old,2),'new',round(new,2))
        await pg.wait_for_timeout(1500); await pg.screenshot(path='g_sala_enemies.png')
        print(logs[:10]); await b.close()
asyncio.run(main())
