"""V23: bots jogam a campanha inteira (Sala -> Jardim). Metrica de BOT, nao de humano.
Uso: python3 tests/run_campaign_stages.py simba_colosso_v23_campanha.html advanced 4 9000 results/v23/camp_stages.json"""
import sys, json, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
from playwright.sync_api import sync_playwright
f, strat, n, seed0, out = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
SETUP = """(g)=>{ const orig=g.finishRun; g.finishRun=function(o){ if(o==='VICTORY'&&this.run.stage!==2&&window.__stage1T===undefined){ window.__stage1T=Math.round(this.time); window.__stage1Hp=Math.round(this.player.hp); this.state='PLAYING'; this.continueCampaign(); return; } return orig.call(this,o); }; }"""
rows = []
with sync_playwright() as p:
    b = common.launch(p); pg = b.new_page(viewport={'width': 1000, 'height': 600}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    common.boot(pg, f)
    for i in range(n):
        t = time.time()
        pg.evaluate("()=>{window.__stage1T=undefined}")
        r = pg.evaluate("([s,seed,setup])=>window.__BOT.runOne(s,seed,{cap:2400,setup:eval('('+setup+')')})", [strat, seed0 + i, SETUP])
        extra = pg.evaluate("()=>({s1:window.__stage1T, hp1:window.__stage1Hp})")
        r['stage1T'] = extra['s1']; r['hpAtStage2'] = extra['hp1']
        rows.append(r)
        print(f"{strat} seed={r['seed']} result={r['result']} wave={r['wave']} dur={r['dur']:.0f}s stage1_end={extra['s1']} hpAtStage2={extra['hp1']} bossKills={r.get('bossKills')} real={time.time()-t:.0f}s", flush=True)
        json.dump({'file': f, 'strat': strat, 'runs': rows, 'pageErrors': errs}, open(common.out_path(out), 'w'))
    print('erros de pagina:', errs[:3]); b.close()
