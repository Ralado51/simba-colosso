import sys, json, time, argparse, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser()
ap.add_argument('--file', required=True); ap.add_argument('--strat', default='adaptive'); ap.add_argument('--seed', type=int, default=1); ap.add_argument('--n', type=int, default=50)
ap.add_argument('--out', required=True); ap.add_argument('--chunk', type=int, default=10); ap.add_argument('--cap', type=int, default=720)
a = ap.parse_args()
ap2 = a.chunk if hasattr(a, 'chunk') else 10
allr = []; resume = None; errs = []; t = time.time()
with sync_playwright() as p:
    done = 0
    while done < a.n:
        end = min(a.n, done + a.chunk)
        b = common.launch(p)
        pg = b.new_page(viewport={'width': 1000, 'height': 600})
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        common.boot(pg, a.file)
        res = pg.evaluate("([s,seed,n,cap,rs])=>window.__BOT.campaign(s,seed,n,cap,rs)", [a.strat, a.seed, end, a.cap, ({'data': resume['data'], 'log': resume['log'], 'start': done} if resume else None)])
        allr += res['out']; resume = res; done = end; b.close()
json.dump({'strat': a.strat, 'seed': a.seed, 'file': str(common.resolve(a.file)), 'campaign': allr, 'pageErrors': errs}, open(common.out_path(a.out), 'w'))
print(a.strat, a.seed, 'runs', len(allr), 'real', round(time.time() - t), 's', 'errors', len(errs))
