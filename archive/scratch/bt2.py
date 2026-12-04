import json
from playwright.sync_api import sync_playwright
F='file:///home/claude/colosso/simba_colosso_v15.html'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':1100,'height':700});er=[]
    pg.on('pageerror',lambda e:er.append(str(e)));pg.on('console',lambda m:m.type=='error' and er.append(m.text))
    pg.goto(F);pg.wait_for_timeout(1500)
    pg.click('#btnPlay');pg.wait_for_timeout(1500);pg.click('#btnStorySkip');pg.wait_for_timeout(600);pg.click('#btnSkipTutorial');pg.wait_for_timeout(1500)
    out={}
    for w in range(1,10):
        pg.evaluate("""(w)=>{const g=window.__SIMBA_GAME__.engine;g.enemies.length=0;g.projectiles.length=0;g.boss=null;g.run.wave=w;g.player.hp=g.player.maxHp=99999;g.debugSpawnBossWave(w);const b=g.boss;g.player.x=b.x+190;g.player.y=b.y+10;window.__seen={};window.__hp0=b.hp;if(g.state!=='PLAYING'){}
          const id=setInterval(()=>{const bb=g.boss;if(!bb){clearInterval(id);return}g.player.invuln=5;bb.hp=bb.maxHp;if(g.state==='LEVELUP'){g.state='PLAYING'};window.__seen[bb.state+(bb.heavy?'*':'')]=(window.__seen[bb.state+(bb.heavy?'*':'')]||0)+1;},100);window.__iv=id}""",w)
        pg.wait_for_timeout(9000)
        pg.screenshot(path=f'bt2_{w}.png')
        out[w]=pg.evaluate("""()=>{const g=window.__SIMBA_GAME__.engine;return {st:g.state,bhp:g.boss&&g.boss.hp,seen:window.__seen,enemies:g.enemies.length,projs:g.projectiles.length,types:[...new Set(g.enemies.map(e=>e.type))]}}""")
        pg.evaluate("clearInterval(window.__iv)")
    for k,v in out.items(): print(k,v)
    print(er)
