from playwright.sync_api import sync_playwright
F='file:///home/claude/colosso/simba_colosso_v15.html'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':1100,'height':700});er=[]
    pg.on('pageerror',lambda e:er.append(str(e)));pg.on('console',lambda m:m.type=='error' and er.append(m.text))
    pg.goto(F);pg.wait_for_timeout(1500)
    pg.click('#btnPlay');pg.wait_for_timeout(1500);pg.click('#btnStorySkip');pg.wait_for_timeout(600);pg.click('#btnSkipTutorial');pg.wait_for_timeout(1500)
    log=[]
    pg.evaluate("window.__SIMBA_GAME__.engine.player.hp=window.__SIMBA_GAME__.engine.player.maxHp=99999")
    for w in range(1,10):
        pg.evaluate("()=>{const g=window.__SIMBA_GAME__.engine;if(g.state==='LEVELUP')g.state='PLAYING';g.run.waveTimer=0.01}")
        pg.wait_for_timeout(700)
        a=pg.evaluate("()=>{const g=window.__SIMBA_GAME__.engine;return [g.run.wave,g.boss&&g.boss.bossType]}")
        pg.evaluate("()=>{const g=window.__SIMBA_GAME__.engine;if(g.boss){g.damageBoss(1e9)}}")
        pg.wait_for_timeout(500)
        c=pg.evaluate("()=>{const g=window.__SIMBA_GAME__.engine;return [g.run.wave,!!g.boss,g.state,g.run.waveTimer>1]}")
        log.append((w,a,c))
    for l in log: print(l)
    print(er)
