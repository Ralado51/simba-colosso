from playwright.sync_api import sync_playwright
F='file:///home/claude/colosso/simba_colosso_v15.html'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':1100,'height':700});er=[]
    pg.on('pageerror',lambda e:er.append(str(e)));pg.on('console',lambda m:m.type=='error' and er.append(m.text))
    pg.goto(F);pg.wait_for_timeout(1500)
    pg.click('#btnPlay');pg.wait_for_timeout(1500);pg.click('#btnStorySkip');pg.wait_for_timeout(1500)
    G="window.__SIMBA_GAME__.engine"
    keys={'KeyW':0,'KeyA':0,'KeyS':0,'KeyD':0}
    def hold(want):
        for k,v in keys.items():
            if want.get(k) and not v: pg.keyboard.down(k);keys[k]=1
            if not want.get(k) and v: pg.keyboard.up(k);keys[k]=0
    log=[]
    for i in range(200):
        st=pg.evaluate("()=>{const g=%s;const t=g.tutorial;const p=g.player;const c=g.pickups.filter(x=>x.tutorialTag).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];return {s:g.state,step:t&&t.step,coins:t&&t.coinsCollected,k:t&&t.kills,d:t&&t.dashed,f:t&&t.furyUsed,px:p.x,py:p.y,cx:c&&c.x,cy:c&&c.y,ne:g.enemies.length,hp:p.hp,fury:p.fury}}"%G)
        if i%10==0: log.append(st)
        if st['s']!='PLAYING': break
        w={}
        if st['step']==1 and st['cx'] is not None:
            w={'KeyD':st['cx']-st['px']>8,'KeyA':st['px']-st['cx']>8,'KeyS':st['cy']-st['py']>8,'KeyW':st['py']-st['cy']>8}
        elif st['step']==2:
            if not st['d']: pg.keyboard.press('Space')
        elif st['step']==3:
            pg.keyboard.press('KeyQ')
        hold(w);pg.wait_for_timeout(150)
    hold({})
    for l in log: print(l)
    pg.screenshot(path='tut_end.png');print(pg.evaluate("()=>[%s.state,document.querySelector('.screen:not(.hidden)')&&document.querySelector('.screen:not(.hidden)').id]"%G),er)
