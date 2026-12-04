import sys
from playwright.sync_api import sync_playwright
F='file:///home/claude/colosso/simba_colosso_v16.html'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    for tag,vp in [('d',{'width':1100,'height':700}),('m',{'width':420,'height':800})]:
        pg=b.new_page(viewport=vp);er=[]
        pg.on('pageerror',lambda e:er.append(str(e)));pg.on('console',lambda m:m.type=='error' and er.append(m.text))
        pg.goto(F);pg.wait_for_timeout(1500)
        pg.click('#btnPlay');pg.wait_for_timeout(1500);pg.click('#btnStorySkip');pg.wait_for_timeout(1800)
        pg.screenshot(path=f'tut_{tag}1.png')
        pg.evaluate("()=>{const g=window.__SIMBA_GAME__.engine;g.tutorial.coinsCollected=3}");pg.wait_for_timeout(1500)
        pg.screenshot(path=f'tut_{tag}2.png')
        pg.evaluate("()=>{const g=window.__SIMBA_GAME__.engine;g.tutorial.dashed=true;g.tutorial.kills=2}");pg.wait_for_timeout(1500)
        pg.screenshot(path=f'tut_{tag}3.png')
        print(tag,pg.evaluate("()=>{const g=window.__SIMBA_GAME__.engine;return [g.state,g.tutorial&&g.tutorial.step]}"),er)
