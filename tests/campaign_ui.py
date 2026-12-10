"""V23: fluxo de interface Sala -> Fase 2: vitoria na Aranha mostra o botao do Jardim; o clique abre a fase 2; V22.1 equivalente com USE_CAMPAIGN=false."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
from playwright.sync_api import sync_playwright
f, out = sys.argv[1], sys.argv[2]
shots = os.path.join(os.path.dirname(common.out_path(out)), 'shots'); os.makedirs(shots, exist_ok=True)
res = []
def chk(n, ok, i=''): res.append({'name': n, 'ok': bool(ok), 'info': str(i)}); print(('OK  ' if ok else 'FALHA ') + n, i, flush=True)
G = "window.__SIMBA_GAME__.engine"
with sync_playwright() as p:
    b = common.launch(p)
    for flag in (True, False):
        pg = b.new_page(viewport={'width': 1000, 'height': 600}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        common.boot(pg, f, inject_bot=False)
        pg.evaluate("()=>{window.USE_VICTORY_SCENE=false;%s}" % ("" if flag else "window.USE_CAMPAIGN=false;"))
        pg.evaluate("()=>{const g=%s;g.startNewRun();g.enemies=[];g.run.wave=9;g.debugSpawnBossWave(9);g.intro=null;g.introZoom=1;g.boss.hp=1;g.damageBoss(9999,'t');}" % G)
        pg.wait_for_timeout(1500)
        st = pg.evaluate("()=>({state:%s.state,garden:!document.getElementById('btnEndGarden').classList.contains('hidden'),cont:!document.getElementById('btnEndContinue').classList.contains('hidden'),sub:document.getElementById('endSubtitle').textContent})" % G)
        if flag:
            chk('vitoria na Aranha mostra o botao da Fase 2', st['state'] == 'VICTORY' and st['garden'] and st['cont'], st)
            pg.screenshot(path=os.path.join(shots, 'tela_vitoria_fase1.png'))
            pg.click('#btnEndGarden'); pg.wait_for_timeout(800)
            s2 = pg.evaluate("()=>({state:%s.state,stage:%s.run.stage,wave:%s.run.wave,arena:%s.currentArena().id,wins:%s.saveMgr.data.stats.wins})" % (G, G, G, G, G))
            chk('clicar leva ao Jardim, jogando', s2['state'] == 'PLAYING' and s2['stage'] == 2 and s2['arena'] == 'jardim', s2)
            pg.evaluate("()=>{const g=%s;g.enemies=[];g.run.wave=11;g.player.invuln=99;g.debugSpawnBossWave(11);g.intro=null;g.introZoom=1;g.boss.x=g.player.x+160;g.boss.y=g.player.y-30;g.boss.state='windup';g.boss.heavy=true;g.boss.windTotal=1.4;g.boss.stateTimer=1.0;g.boss.telegraphAngle=Math.PI;}" % G)
            pg.wait_for_timeout(250); pg.screenshot(path=os.path.join(shots, 'zeca_em_jogo.png'))
            pg.evaluate("()=>{const g=%s;g.boss=null;g.enemies=[];g.run.wave=14;g.debugSpawnBossWave(14);g.intro=null;g.introZoom=1;g.boss.x=g.player.x+170;g.boss.y=g.player.y-20;g.boss.state='windup';g.boss.heavy=true;g.boss.windTotal=1.4;g.boss.stateTimer=1.0;g.boss.tx=g.player.x;g.boss.ty=g.player.y;}" % G)
            pg.wait_for_timeout(250); pg.screenshot(path=os.path.join(shots, 'rainha_em_jogo.png'))
        else:
            chk('com USE_CAMPAIGN=false o fluxo e o da V22.1 (sem botao da fase 2)', st['state'] == 'VICTORY' and not st['garden'] and st['cont'], st)
        chk('sem erros de console (flag=%s)' % flag, not errs, errs[:3]); pg.close()
    b.close()
json.dump(res, open(common.out_path(out), 'w'), ensure_ascii=False, indent=1); print('falhas:', sum(1 for r in res if not r['ok']))
