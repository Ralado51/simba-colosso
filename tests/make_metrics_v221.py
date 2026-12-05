"""Consolida os dados da V22.1 em V221_METRICS.json e imprime tabelas. Uso: python3 tests/make_metrics_v221.py"""
import json, statistics as st, math, collections, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
R = common.RESULTS / 'v221'
STR = ['still','circular','random','beginner','adaptive','advanced','offensive','defensive','buildrandom']
def ci(w, n):
    if n == 0: return [None, None]
    p = w / n; z = 1.96; d = 1 + z*z/n; c = (p + z*z/(2*n))/d; h = z*math.sqrt(p*(1-p)/n + z*z/(4*n*n))/d
    return [round(100*(c-h)), round(100*(c+h))]
def load(n): return json.load(open(R / n))['runs']
def agg(runs):
    out = {}
    for s in STR:
        rs = [r for r in runs if r['strat'] == s]; n = len(rs); w = sum(r['result'] == 'VICTORY' for r in rs)
        out[s] = dict(n=n, winPct=round(100*w/n,1), winCI95=ci(w,n), waveMean=round(st.mean(r['wave'] for r in rs),2), durMedS=round(st.median(r['dur'] for r in rs)),
                      dmgTakenMean=round(st.mean(r['dmgTaken'] for r in rs)), coinsMean=round(st.mean(r['coins'] for r in rs)), payoutMean=round(st.mean(r['payout'] for r in rs)),
                      levelMean=round(st.mean(r['level'] for r in rs),1), dashesMean=round(st.mean(r['dashes'] for r in rs),1), furyMean=round(st.mean(r['fury'] for r in rs),1))
    return out
v21, v22, v221 = load('bots_v21_harness221.json'), load('bots_v22_harness221.json'), load('bots_v221.json')
M = dict(meta=dict(nota='Metricas de BOTS (Chromium headless, sem GPU), 60 partidas por estrategia, sementes 8000-8059. Nao sao dados de jogadores.',
                   reproducibilidade='Resultados identicos quando a mesma sequencia de partidas e reexecutada; podem variar se a ordem/historico mudar (ver relatorio).'),
         bots=dict(v21=agg(v21), v22=agg(v22), v221=agg(v221)))
M['aa_v22_vs_v221_identicos'] = [(r['strat'], r['seed'], r['result'], r['wave'], r['kills'], r['dmgTaken'], r['coins']) for r in v22] == [(r['strat'], r['seed'], r['result'], r['wave'], r['kills'], r['dmgTaken'], r['coins']) for r in v221]
# telemetria
hb = {s: collections.Counter() for s in STR}; npop = {s: 0 for s in STR}
for r in v221:
    npop[r['strat']] += 1
    for k, v in r['hurtBy'].items(): hb[r['strat']][k] += v
M['telemetria'] = dict(
    partidas=len(v221), hurtBy_preenchido=sum(1 for r in v221 if r['hurtBy']), hurtBy_vazio=sum(1 for r in v221 if not r['hurtBy']),
    hurtBy_vazio_so_still_ou_sem_dano=sum(1 for r in v221 if not r['hurtBy'] and r['dmgTaken'] == 0),
    hurtBy_total_vs_dmgTaken_diff_max=max(abs(sum(r['hurtBy'].values()) - r['dmgTaken']) for r in v221 if r['hurtBy']),
    metrics_presente=sum(1 for r in v221 if r['metricsLast']), metrics_coins_igual_coins=sum(1 for r in v221 if r['metricsLast'] and r['metricsLast']['coins'] == r['coins']),
    metrics_payout_igual=sum(1 for r in v221 if r['metricsLast'] and r['metricsLast'].get('payout') == r['payout']),
    hurtBy_top_por_estrategia={s: [(k, round(v/npop[s])) for k, v in hb[s].most_common(5)] for s in STR if hb[s]})
# antes: v22 original entregue (telemetria sem hurtBy)
old = json.load(open(common.RESULTS / 'final_v22.json'))['runs']
M['telemetria']['v22_entregue_hurtBy_preenchido'] = sum(1 for r in old if r['hurtBy']); M['telemetria']['v22_entregue_partidas'] = len(old)
# ablacao
ab = {}
for fn in ['ablation.json', 'ablation2.json']:
    by = collections.defaultdict(list)
    for r in json.load(open(R / fn))['runs']: by[r['strat']].append(r)
    for k, v in by.items():
        n = len(v); w = sum(r['result'] == 'VICTORY' for r in v)
        ab[f'{fn[:-5]}:{k}'] = dict(n=n, winPct=round(100*w/n), winCI95=ci(w, n), waveMean=round(st.mean(r['wave'] for r in v),2), dashesMean=round(st.mean(r['dashes'] for r in v),1), dmgBossMean=round(st.mean(r['dmgBoss'] for r in v)), levelMean=round(st.mean(r['level'] for r in v),1))
M['ablacao'] = ab
# campanhas
cat = json.load(open(R / 'catalog.json')); M['catalogo'] = cat
camp = {}
for s in ['beginner', 'adaptive', 'advanced']:
    c = json.load(open(R / f'camp_{s}.json'))['campaign']
    spent = [r['spentTotal'] for r in c]; buyable = cat['upg'] + cat['itemsOpen']
    sat = next((r['run'] for r in c if r['spentTotal'] >= 0.9 * (cat['upg'] + cat['itemsOpen'])), None)
    full = next((r['run'] for r in c if r['upgLevels'] >= 35), None)
    win_w = lambda a, b: round(100*sum(x['result'] == 'VICTORY' for x in c[a:b]) / max(1, len(c[a:b])))
    camp[s] = dict(winsOf50=sum(r['result']=='VICTORY' for r in c), run_90pct_catalogo_comprável=sat, run_upgrades_maximos=full, winPct_runs1_10=win_w(0,10), winPct_runs11_20=win_w(10,20), winPct_runs21_50=win_w(20,50),
                   incomeMean_runs11_50=round(st.mean(r['income'] for r in c[10:])), gastoFinal=c[-1]['spentTotal'], itensFinal=c[-1]['items'], conquistasFinal=c[-1]['achievements'], petiscosSemUso_estimado_runs11_50=round(st.mean(r['income'] for r in c[10:])) * 40,
                   checkpoints={r['run']: {k: r[k] for k in ['result','wave','income','spentTotal','upgLevels','items','achievements','wins']} for r in c if r['run'] in (1,2,3,5,10,20,50)})
M['campanhas'] = camp; M['catalogo_comprável_sem_metas'] = cat['upg'] + cat['itemsOpen']
json.dump(M, open(common.ROOT / 'V221_METRICS.json', 'w'), indent=1, ensure_ascii=False)
print(json.dumps({k: M[k] for k in ['aa_v22_vs_v221_identicos', 'telemetria']}, indent=1, ensure_ascii=False)[:2600])
print(json.dumps({s: {k: v for k, v in c.items() if k != 'checkpoints'} for s, c in camp.items()}, indent=1, ensure_ascii=False))
