import sys,json
from playwright.sync_api import sync_playwright
F='file:///home/claude/colosso/simba_colosso_v15.html'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':1100,'height':700});er=[]
    pg.on('pageerror',lambda e:er.append(str(e)));pg.on('console',lambda m:m.type=='error' and er.append(m.text))
    pg.goto(F);pg.wait_for_timeout(1500)
    pg.click('#btnPlay');pg.wait_for_timeout(1500);pg.click('#btnStorySkip');pg.wait_for_timeout(600);pg.click('#btnSkipTutorial');pg.wait_for_timeout(1500)
    res={}
    for w in range(1,10):
        r=pg.evaluate("""(w)=>{const g=window.__SIMBA_GAME__.engine;g.enemies.length=0;g.projectiles.length=0;g.boss=null;g.run.wave=w;g.player.hp=g.player.maxHp=99999;g.debugSpawnBossWave(w);const b=g.boss;return b?{t:b.bossType,r:b.r,hp:b.hp}:null}""",w)
        pg.wait_for_timeout(300)
        # force heavy windups for visuals
        pg.evaluate("""()=>{const g=window.__SIMBA_GAME__.engine;const b=g.boss;g.player.x=b.x+170;g.player.y=b.y;b.hp=b.maxHp=1e9}""")
        pg.wait_for_timeout(1800)
        pg.evaluate("""()=>{const g=window.__SIMBA_GAME__.engine;const b=g.boss;if(g.state==='LEVELUP')g.state='PLAYING';b.cycle=1;b.state='chase';b.stateTimer=0.01;g.player.invuln=5}""")
        pg.wait_for_timeout(750)
        pg.screenshot(path=f'bt_{w}.png')
        st=pg.evaluate("""()=>{const b=window.__SIMBA_GAME__.engine.boss;return b&&[b.state,b.heavy,b.hitFlag]}""")
        res[w]=(r,st)
    print(json.dumps(res));print(er)
