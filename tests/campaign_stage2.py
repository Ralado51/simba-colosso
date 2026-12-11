"""V23: smoke da Fase 2 (Jardim). Entra na fase 2 por continueCampaign, captura telas, testa chefes e erros de console.
Uso: python3 tests/campaign_stage2.py simba_colosso_v23_campanha.html results/v23/stage2.json"""
import sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
from playwright.sync_api import sync_playwright
f, out = sys.argv[1], sys.argv[2]
shots = os.path.join(os.path.dirname(common.out_path(out)), 'shots'); os.makedirs(shots, exist_ok=True)
res = {'checks': [], 'errors': []}
def chk(name, ok, info=''): res['checks'].append({'name': name, 'ok': bool(ok), 'info': str(info)}); print(('OK  ' if ok else 'FALHA ') + name, info, flush=True)
with sync_playwright() as p:
    b = common.launch(p); pg = b.new_page(viewport={'width': 1000, 'height': 600})
    pg.on('pageerror', lambda e: res['errors'].append(str(e))); pg.on('console', lambda m: m.type == 'error' and res['errors'].append(m.text))
    common.boot(pg, f)
    G = "window.__SIMBA_GAME__.engine"
    pg.evaluate("()=>{window.USE_VICTORY_SCENE=false;const g=%s;g.startNewRun();g.run.wave=9;g.run.victoryAwarded=true;g.run.bossKills=9;g.run.payout=0;g.continueCampaign();}" % G)
    pg.wait_for_timeout(600)
    st = pg.evaluate("()=>{const g=%s;return {stage:g.run.stage,wave:g.run.wave,arena:g.currentArena().id,state:g.state,n:g.enemies.length,hud:document.getElementById('hudWave').textContent,jardimReady:!!(window.ArenaJardim&&ArenaJardim.ready)}}" % G)
    chk('entrou na fase 2', st['stage'] == 2 and st['wave'] == 10 and st['arena'] == 'jardim' and st['state'] == 'PLAYING', st)
    chk('HUD mostra JARDIM 1/9', st['hud'] == 'JARDIM 1/9', st['hud']); chk('arena baked', st['jardimReady'])
    pg.screenshot(path=os.path.join(shots, 'jardim_inicio.png'))
    # inimigos do jardim
    pg.evaluate("()=>{const g=%s;g.enemies=[];g.run.wave=13;for(const t of ['formiga','joaninha','vespa']){g.bossSpawnEnemy(t,g.player.x+120+Math.random()*80,g.player.y+(t=='vespa'?-100:60));}g.bossSpawnEnemy('formiga',g.player.x-120,g.player.y);g.bossSpawnEnemy('formiga',g.player.x-150,g.player.y+20);}" % G)
    pg.wait_for_timeout(1500); pg.screenshot(path=os.path.join(shots, 'jardim_inimigos.png'))
    n = pg.evaluate("()=>%s.enemies.map(e=>e.type+':'+Math.round(e.hp)).join(',')" % G); chk('inimigos do jardim existem e agem', 'formiga' in n and 'joaninha' in n and 'vespa' in n, n)
    # chefes: cada um por 6 s com o jogador invulneravel; mede golpes leves e fortes
    for i, (w, bid) in enumerate([(10, 'formigao'), (11, 'zeca'), (12, 'cortador'), (13, 'sapo'), (14, 'caracola'), (15, 'vagalume'), (16, 'gnomo'), (17, 'toupeira'), (18, 'vespa_rainha')]):
        pg.evaluate("()=>{const g=%s;if(g.state===\"LEVELUP\"){g.state=\"PLAYING\";}g.enemies=[];g.projectiles=[];g.boss=null;g.run.wave=%d;g.player.hp=g.player.maxHp;g.player.invuln=99;g.debugSpawnBossWave(%d);}" % (G, w, w))
        pg.wait_for_timeout(300)
        # pula a introducao do chefe se houver
        pg.evaluate("()=>{const g=%s;g.intro=null;g.introZoom=1;}" % G)
        seen = set(); proj = set()
        for k in range(26):
            pg.wait_for_timeout(250)
            r = pg.evaluate("()=>{const g=%s;if(g.state==='LEVELUP'){g.state='PLAYING';g.draftOptions=[];}if(g.player)g.player.invuln=99;const b=g.boss;return b?{s:b.state,h:!!b.heavy,t:b.bossType,hp:Math.round(b.hp),p:g.projectiles.filter(x=>x.isEnemy).map(x=>x.projKind),n:g.enemies.length}:null}" % G)
            if r: seen.add(r['s'] + ('H' if r['h'] else '')); proj.update(r['p'])
            if k == 10: pg.screenshot(path=os.path.join(shots, 'boss_%s.png' % bid))
        ok = r is not None and r['t'] == bid
        chk('chefe %s ativo, estados %s, tiros %s' % (bid, sorted(seen), sorted(proj)), ok, r)
    # final do jardim -> vitoria da campanha
    pg.evaluate("()=>{const g=%s;g.enemies=[];g.boss=null;g.run.wave=18;g.player.invuln=0;g.debugSpawnBossWave(18);g.intro=null;g.introZoom=1;g.boss.hp=1;g.damageBoss&&g.damageBoss(9999,'test');}" % G)
    pg.wait_for_timeout(1500)
    fin = pg.evaluate("()=>{const g=%s;return {state:g.state,aw:!!g.run.campaignAwarded,vb:g.run.victoryBonus,clears:g.saveMgr.data.stats.campaignClears,title:document.getElementById('endTitle').textContent,garden:document.getElementById('btnEndGarden').classList.contains('hidden')}}" % G)
    chk('derrotar a Rainha Vespa encerra a campanha', fin['state'] == 'VICTORY' and fin['aw'], fin)
    pg.screenshot(path=os.path.join(shots, 'fim_campanha.png'))
    chk('sem erros de console/pagina', len(res['errors']) == 0, res['errors'][:5])
    b.close()
json.dump(res, open(common.out_path(out), 'w'), ensure_ascii=False, indent=1)
print('falhas:', sum(1 for c in res['checks'] if not c['ok']))
