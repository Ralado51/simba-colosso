import sys, json, time, argparse
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser()
ap.add_argument('--file', required=True); ap.add_argument('--strats', default='circular'); ap.add_argument('--n', type=int, default=3)
ap.add_argument('--seed0', type=int, default=1000); ap.add_argument('--out', default=None); ap.add_argument('--cap', type=int, default=900)
a = ap.parse_args()
res = []
with sync_playwright() as p:
    b = common.launch(p)
    pg = b.new_page(viewport={'width': 1000, 'height': 600}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    common.boot(pg, a.file)
    for s in a.strats.split(','):
        for i in range(a.n):
            t = time.time()
            r = pg.evaluate("([s,seed,cap])=>window.__BOT.runOne(s,seed,{cap})", [s, a.seed0 + i, a.cap])
            res.append(r)
            if a.out: json.dump({'file': str(common.resolve(a.file)), 'runs': res, 'pageErrors': errs}, open(common.out_path(a.out), 'w'))
            print(f"{s:11s} seed={r['seed']} {r['result']:8s} dur={r['dur']:6.1f}s wave={r['wave']} kills={r['kills']} minHp={r['minHp']} dmg={r['dmgTaken']} coins={r['coins']} real={time.time()-t:.1f}s", flush=True)
    print('page errors:', errs)
    if a.out: json.dump({'file': str(common.resolve(a.file)), 'runs': res, 'pageErrors': errs}, open(common.out_path(a.out), 'w'))
