from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':420,'height':800},has_touch=True)
    pg.goto('file:///home/claude/colosso/simba_colosso_v19.html');pg.wait_for_timeout(1500)
    pg.click('#btnPlay');pg.wait_for_timeout(1500);pg.click('#btnStorySkip');pg.wait_for_timeout(600);pg.click('#btnSkipTutorial');pg.wait_for_timeout(1500)
    pg.evaluate("""()=>{const g=window.__SIMBA_GAME__.engine;window.__log=[];const o=g.damageBoss.bind(g);
    g.damageBoss=function(a,c){const h=g.boss&&g.boss.hp,st=g.boss&&g.boss.state;o(a,c);window.__log.push([performance.now(),h-(g.boss?g.boss.hp:0),st]);};
    const r=g.player;for(const k of ['latido','bolinha','petiscos','tremor','olhar','pelos'])r.weapons[k]=8;
    for(const k of ['latido','bolinha','petiscos','tremor','olhar','pelos'])r.evolutions[k]=true;
    for(const k of ['tempero','escova','eco'])r.passives[k]=5;
    g.player.hp=g.player.maxHp=99999;g.debugSpawnBossWave(9);
    const t=setInterval(()=>{g.state==='LEVELUP'&&(g.state='PLAYING');g.boss&&(g.boss.state==='chase'&&0)},100);}""")
    pg.wait_for_timeout(40000)
    r=pg.evaluate("""()=>{const L=window.__log;const t0=L.length?L[0][0]:0;const bysec={};let mx=0;for(const[t,a,s]of L){const k=Math.floor((t-t0)/1000);bysec[k]=(bysec[k]||0)+a;mx=Math.max(mx,a)}return {n:L.length,max:mx,bysec,boss:!!window.__SIMBA_GAME__.engine.boss,st:window.__SIMBA_GAME__.engine.state,w:window.__SIMBA_GAME__.engine.run.wave}}""")
    print(json.dumps(r))
