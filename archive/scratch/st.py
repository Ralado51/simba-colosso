from playwright.sync_api import sync_playwright
F='file:///home/claude/colosso/simba_colosso_v17.html'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']);pg=b.new_page(viewport={'width':1100,'height':700});er=[]
    pg.on('pageerror',lambda e:er.append(str(e)));pg.on('console',lambda m:m.type=='error' and er.append(m.text))
    pg.goto(F);pg.wait_for_timeout(1500)
    # espiona SfxFX.play
    pg.evaluate("()=>{window.__sfx={};const o=SfxFX.play;SfxFX.play=function(a,n,x){window.__sfx[n]=(window.__sfx[n]||0)+1;return o.call(this,a,n,x)}}")
    pg.hover('#btnPlay');pg.click('#btnPlay');pg.wait_for_timeout(1500);pg.click('#btnStorySkip');pg.wait_for_timeout(600);pg.click('#btnSkipTutorial');pg.wait_for_timeout(2500)
    for w in [1,2,3,4,5,6,7,8,9]:
        pg.evaluate("""(w)=>{const g=window.__SIMBA_GAME__.engine;g.enemies.length=0;g.projectiles.length=0;g.boss=null;g.run.wave=w;g.player.hp=g.player.maxHp=99999;g.debugSpawnBossWave(w);const b=g.boss;g.player.x=b.x+190;g.player.y=b.y+10;
          window.__iv=setInterval(()=>{const bb=g.boss;if(!bb)return;g.player.invuln=5;bb.hp=bb.maxHp;if(g.state==='LEVELUP')g.state='PLAYING'},100)}""",w)
        pg.wait_for_timeout(8000)
        pg.evaluate("clearInterval(window.__iv)")
    pg.evaluate("()=>{const g=window.__SIMBA_GAME__.engine;g.boss&&(g.boss.hp=1);g.boss&&g.damageBoss(5);}")
    pg.wait_for_timeout(2500)
    print(pg.evaluate("()=>window.__sfx"));print(er)
