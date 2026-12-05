"""Gera V22_METRICS.json e tabelas markdown a partir de results/final_v21.json, final_v22.json e camp_final_*.json."""
import json, statistics as st, collections, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
R = str(common.RESULTS) + '/'
BOSSES = ['bolota','cleide','ciclone','chinelada','furacao','rainha','gato','tv','aranha']
STRATS = ['still','circular','random','beginner','adaptive','advanced','offensive','defensive','buildrandom']
def agg(path):
    runs = json.load(open(path))['runs']; out = {}
    for s in STRATS:
        rs = [r for r in runs if r['strat'] == s]
        if not rs: continue
        out[s] = dict(n=len(rs), winPct=round(100*sum(r['result']=='VICTORY' for r in rs)/len(rs),1), durMedS=round(st.median(r['dur'] for r in rs)),
            waveMean=round(st.mean(r['wave'] for r in rs),2), killsMean=round(st.mean(r['kills'] for r in rs)), minHpMean=round(st.mean(r['minHp'] for r in rs),2),
            dmgTakenMean=round(st.mean(r['dmgTaken'] for r in rs)), coinsPerRunMean=round(st.mean(r['coins'] for r in rs)), bossKillsMean=round(st.mean(r['bossKills'] for r in rs),2),
            errors=sum(len(r['errors']) for r in rs))
    return out, runs
def bosses(runs, strat):
    rs = [r for r in runs if r['strat'] == strat]; out = {}
    for b in BOSSES:
        ts = [r['bossTime'][b] for r in rs if b in r['bossTime']]
        hp = [r['hpAtBoss'][b] for r in rs if b in r['hpAtBoss']]
        dm = [sum(v for k, v in r['causes'].items() if k.startswith('boss:'+b)) for r in rs if b in r['bossTime']]
        out[b] = dict(reached=len(ts), killTimeMedS=round(st.median(ts),1) if ts else None, hpOnArrivalMedPct=round(st.median(hp)) if hp else None, bossDmgTakenMean=round(st.mean(dm),1) if dm else None)
    return out
def campaign(s):
    c = json.load(open(R+f'camp_final_{s}.json'))['campaign']; pick = {}
    for r in c:
        if r['run'] in (1,2,3,5,10,20,50): pick[r['run']] = {k: r[k] for k in ['result','wave','income','payout','spentTotal','claimedTotal','upgLevels','items','achievements','wins','firstUpg','firstItem']}
    return dict(winsOf50=sum(r['result']=='VICTORY' for r in c), checkpoints=pick)
a21, runs21 = agg(R+'final_v21.json'); a22, runs22 = agg(R+'final_v22.json')
M = dict(meta=dict(note='Metricas de BOTS em Chromium headless (sem GPU). NAO sao metricas de jogadores humanos. Taxa de vitoria de bot nao e diversao nem retencao.', seeds='5000..5029 por estrategia (30 partidas)', v21='simba_colosso_v21.html', v22='simba_colosso_v22.html'),
         bots_v21=a21, bots_v22=a22, bosses_v21={s: bosses(runs21, s) for s in ['circular','advanced','beginner']}, bosses_v22={s: bosses(runs22, s) for s in ['circular','advanced','beginner']},
         campaigns_v22={s: campaign(s) for s in ['beginner','adaptive','advanced']})
json.dump(M, open(common.ROOT / 'V22_METRICS.json','w'), indent=1, ensure_ascii=False)
print('| estrategia | v21 vit% | v22 vit% | v21 onda | v22 onda | v21 dano | v22 dano | v21 moedas/partida | v22 moedas/partida |\n|---|---|---|---|---|---|---|---|---|')
for s in STRATS: print(f"| {s} | {a21[s]['winPct']} | {a22[s]['winPct']} | {a21[s]['waveMean']} | {a22[s]['waveMean']} | {a21[s]['dmgTakenMean']} | {a22[s]['dmgTakenMean']} | {a21[s]['coinsPerRunMean']} | {a22[s]['coinsPerRunMean']} |")
print()
for s in ['advanced','circular']:
    print('bosses', s); print('| chefe | v21 tempo(s) | v22 tempo(s) | v21 dano sofrido | v22 dano sofrido | v22 chegou (n/30) |\n|---|---|---|---|---|---|')
    b1, b2 = M['bosses_v21'][s], M['bosses_v22'][s]
    for b in BOSSES: print(f"| {b} | {b1[b]['killTimeMedS']} | {b2[b]['killTimeMedS']} | {b1[b]['bossDmgTakenMean']} | {b2[b]['bossDmgTakenMean']} | {b2[b]['reached']} |")
