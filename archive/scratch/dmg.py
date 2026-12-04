from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':420,'height':800},has_touch=True)
    er=[];pg.on('pageerror',lambda e:er.append(str(e)))
    pg.goto('file:///home/claude/colosso/simba_colosso_v20.html');pg.wait_for_timeout(1500)
    pg.click('#btnPlay');pg.wait_for_timeout(1500);pg.click('#btnStorySkip');pg.wait_for_timeout(600);pg.click('#btnSkipTutorial');pg.wait_for_timeout(1500)
    pg.evaluate("""()=>{const g=window.__SIMBA_GAME__.engine;window.__log=[];const o=g.damageBoss.bind(g);
    g.damageBoss=function(a,c){const t=performance.now();const hp=g.boss&&g.boss.hp;o(a,c);window.__log.push([Math.round(t),Math.round(a),g.boss?Math.round(g.boss.hp):0,g.boss&&g.boss.state]);};
    g.debugSpawnBossWave(9);}""")
    pg.wait_for_timeout(9000)
    r=pg.evaluate("()=>{const g=window.__SIMBA_GAME__.engine;return {st:g.state,boss:g.boss&&{hp:g.boss.hp,max:g.boss.maxHp,state:g.boss.state},php:g.player.hp,w:g.run.wave,wp:g.run.weapons,log:window.__log.slice(0,25),n:window.__log.length,intro:!!g.intro}}")
    print(json.dumps(r));print(er)
