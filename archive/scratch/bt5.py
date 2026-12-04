from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':1000,'height':640});er=[]
    pg.on('pageerror',lambda e:er.append(str(e)));pg.on('console',lambda m:m.type=='error' and er.append(m.text))
    pg.goto('file:///home/claude/colosso/simba_colosso_v15.html');pg.wait_for_timeout(1500)
    pg.click('#btnPlay');pg.wait_for_timeout(1500);pg.click('#btnStorySkip');pg.wait_for_timeout(600);pg.click('#btnSkipTutorial');pg.wait_for_timeout(1500)
    pg.evaluate("""()=>{const g=window.__SIMBA_GAME__.engine;g.player.hp=g.player.maxHp=99999;g.run.wave=4;g.enemies.length=0;for(let i=0;i<4;i++)g.bossSpawnEnemy('meia',g.player.x+120+i*45,g.player.y+(i%2?70:-60));}""")
    pg.wait_for_timeout(1500);pg.screenshot(path='bt5.png')
    pg.evaluate("""()=>{const g=window.__SIMBA_GAME__.engine;window.USE_NEW_BOSSES=false;g.enemies.length=0;g.boss=null;g.run.wave=2;g.state==='LEVELUP'&&(g.state='PLAYING');g.run.waveTimer=0.01}""")
    pg.wait_for_timeout(800)
    print(pg.evaluate("()=>{const g=window.__SIMBA_GAME__.engine;return [g.run.wave,g.boss&&g.boss.bossType]}"))
    pg.evaluate("window.__SIMBA_GAME__.engine.boss=null;window.__SIMBA_GAME__.engine.debugSpawnBossWave(6)");pg.wait_for_timeout(1500)
    print(pg.evaluate("()=>window.__SIMBA_GAME__.engine.boss.bossType"),er)
