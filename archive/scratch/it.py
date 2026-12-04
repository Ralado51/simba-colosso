from playwright.sync_api import sync_playwright
F='file:///home/claude/colosso/simba_colosso_v19.html'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':1100,'height':700});er=[]
    pg.on('pageerror',lambda e:er.append(str(e)));pg.on('console',lambda m:m.type=='error' and er.append(m.text))
    pg.goto(F);pg.wait_for_timeout(1500)
    pg.click('#btnPlay');pg.wait_for_timeout(1500);pg.click('#btnStorySkip');pg.wait_for_timeout(600);pg.click('#btnSkipTutorial');pg.wait_for_timeout(1500)
    pg.evaluate("()=>{const g=window.__SIMBA_GAME__.engine;g.player.hp=g.player.maxHp=99999}")
    for w in range(1,10):
        pg.evaluate("(w)=>{const g=window.__SIMBA_GAME__.engine;g.enemies.length=0;g.projectiles.length=0;g.boss=null;g.intro=null;g.state==='LEVELUP'&&(g.state='PLAYING');g.run.wave=w;g.debugSpawnBossWave(w)}",w)
        pg.wait_for_timeout(1000);pg.screenshot(path=f'it_{w}a.png')
        pg.wait_for_timeout(1000);pg.screenshot(path=f'it_{w}b.png')
        i=pg.evaluate("()=>{const g=window.__SIMBA_GAME__.engine;return [!!g.intro,g.intro&&+g.intro.t.toFixed(2),g.boss.state]}")
        pg.wait_for_timeout(4000 if w==9 else 2600)
        e=pg.evaluate("()=>{const g=window.__SIMBA_GAME__.engine;return [!!g.intro,g.boss.state,Math.round(g.boss.x),Math.round(g.boss.y),g.boss.introFx,g.introZoom,document.getElementById('bossIntro').className]}")
        print(w,i,e)
    # skip
    pg.evaluate("(w)=>{const g=window.__SIMBA_GAME__.engine;g.boss=null;g.intro=null;g.debugSpawnBossWave(6)}",6);pg.wait_for_timeout(1200);pg.keyboard.press('KeyA');pg.wait_for_timeout(1200)
    print('skip',pg.evaluate("()=>{const g=window.__SIMBA_GAME__.engine;return [!!g.intro,document.getElementById('bossIntro').className]}"),er)
