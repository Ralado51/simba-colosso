import json, sys, statistics as st, collections
def load(paths):
    runs = []
    for p in paths:
        try: runs += json.load(open(p))['runs']
        except Exception as e: print('skip', p, e)
    return runs
def table(runs, title=''):
    by = collections.defaultdict(list)
    for r in runs: by[r['strat']].append(r)
    order = ['still','circular','random','beginner','adaptive','advanced','offensive','defensive','buildrandom']
    print(f"\n{title}\n{'estrategia':11s} {'n':>3s} {'vit%':>5s} {'dur(med)':>8s} {'onda':>5s} {'abates':>7s} {'minHP':>6s} {'dano':>6s} {'petiscos':>9s} {'chefes':>6s}")
    out = {}
    for k in order:
        if k not in by: continue
        v = by[k]; n = len(v); w = sum(1 for r in v if r['result'] == 'VICTORY')
        row = dict(n=n, win=round(100 * w / n, 1), dur=round(st.median(r['dur'] for r in v)), wave=round(st.mean(r['wave'] for r in v), 2), kills=round(st.mean(r['kills'] for r in v)), minHp=round(st.mean(r['minHp'] for r in v), 2), dmg=round(st.mean(r['dmgTaken'] for r in v)), coins=round(st.mean(r['coins'] for r in v)), boss=round(st.mean(r['bossKills'] for r in v), 2))
        out[k] = row
        print(f"{k:11s} {n:3d} {row['win']:5.1f} {row['dur']:8d} {row['wave']:5.2f} {row['kills']:7d} {row['minHp']:6.2f} {row['dmg']:6d} {row['coins']:9d} {row['boss']:6.2f}")
    return out
if __name__ == '__main__':
    table(load(sys.argv[1:]))
