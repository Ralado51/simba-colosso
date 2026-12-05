"""Varre parâmetros de BALANCE em tempo de execução (sem rebuild). Uso:
python3 tests/sweep.py <arquivo> '<json overrides>' <strats csv> <n> [seed0]
Ex.: python3 tests/sweep.py simba_colosso_v22.html '{"AI.meia.lead":0.6}' circular,advanced 20"""
import sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
from playwright.sync_api import sync_playwright
f, ov, strats, n = sys.argv[1], json.loads(sys.argv[2]), sys.argv[3].split(','), int(sys.argv[4]); seed0 = int(sys.argv[5]) if len(sys.argv) > 5 else 3000
with sync_playwright() as p:
    b = common.launch(p); pg = b.new_page(viewport={'width': 1000, 'height': 600})
    common.boot(pg, f)
    pg.evaluate("""(ov)=>{for(const [k,v] of Object.entries(ov)){const parts=k.split('.');let o=window.BALANCE;for(const q of parts.slice(0,-1))o=o[q];o[parts[parts.length-1]]=v;}}""", ov)
    for s in strats:
        rs = [pg.evaluate("([s,seed])=>window.__BOT.runOne(s,seed,{cap:720})", [s, seed0 + i]) for i in range(n)]
        w = sum(r['result'] == 'VICTORY' for r in rs); import statistics as st
        print(f"{json.dumps(ov)} {s:10s} n={n} win={100*w/n:.0f}% wave={st.mean(r['wave'] for r in rs):.2f} dur_med={st.median(r['dur'] for r in rs):.0f} dmg={st.mean(r['dmgTaken'] for r in rs):.0f} coins={st.mean(r['coins'] for r in rs):.0f}", flush=True)
