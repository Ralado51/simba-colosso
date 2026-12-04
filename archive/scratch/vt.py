from playwright.sync_api import sync_playwright
import sys
def run(vp,tag):
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport=vp,has_touch=vp['width']<600);er=[]
    pg.on('pageerror',lambda e:er.append(str(e)));pg.on('console',lambda m:m.type=='error' and er.append(m.text))
    pg.goto('file:///home/claude/colosso/simba_colosso_v21.html');pg.wait_for_timeout(1500)
    pg.click('#btnPlay');pg.wait_for_timeout(1500);pg.click('#btnStorySkip');pg.wait_for_timeout(600);pg.click('#btnSkipTutorial');pg.wait_for_timeout(1500)
    pg.evaluate("""()=>{const g=window.__SIMBA_GAME__.engine;g.player.hp=g.player.maxHp=99999;g.debugSpawnBossWave(9);}""")
    pg.wait_for_timeout(6000)
    pg.evaluate("""()=>{const g=window.__SIMBA_GAME__.engine;g.state==='LEVELUP'&&(g.state='PLAYING');g.intro=null;g.boss&&(g.boss.hp=1);g.player.weaponTimers.latido=99;g.damageBoss(5);window.__st=[g.state,!!g.boss,g.run.wave]}""")
    for i,t in enumerate([4500,2000,3500]):
        pg.wait_for_timeout(t);pg.screenshot(path=f'vv_{tag}{i}.png',timeout=90000)
    pg.wait_for_timeout(2500);pg.screenshot(path='vv_end.png',timeout=90000)
    print(tag,pg.evaluate('window.__st'),pg.evaluate("()=>[window.__SIMBA_GAME__.engine.state,!!document.getElementById('victoryScene').offsetParent,document.getElementById('screenEnd').classList.contains('hidden')]"),er)
run({'width':420,'height':800},'m')

