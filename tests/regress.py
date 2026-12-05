"""Regressão funcional/UI da v22 (Chromium headless). Uso: python3 tests/regress.py <arquivo.html> [saida.json]"""
import sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
from playwright.sync_api import sync_playwright
FILE = str(common.resolve(sys.argv[1])); OUT = sys.argv[2] if len(sys.argv) > 2 else None
res = []; errs = []
def check(name, ok, info=''):
    res.append({'test': name, 'pass': bool(ok), 'info': str(info)[:200]}); print(('PASS ' if ok else 'FAIL ') + name, info if not ok else '')
def E(pg, js): return pg.evaluate("()=>{const g=window.__SIMBA_GAME__.engine;" + js + "}")
with sync_playwright() as p:
    b = common.launch(p)
    ctx = b.new_context(viewport={'width': 1000, 'height': 640}); pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    # ---- migração de save (formato antigo, sem campos novos), semeado ANTES dos scripts da página ----
    old = {"version": 1, "coins": 777, "ownedChars": ["classico", "ciborgue"], "equippedChar": "ciborgue", "upgrades": {"hp": 2}, "stats": {"runs": 5, "bestWave": 4, "totalKills": 300, "bossesDefeated": ["ciclone"]}, "unlockedAchievements": ["first_wave"], "claimedAchievements": [], "settings": {"masterVol": 0.5}}
    pg.add_init_script("if(!localStorage.getItem('__seed')){localStorage.setItem('__seed','1');localStorage.setItem('simba_colosso_v1',%s);}" % json.dumps(json.dumps(old)))
    pg.goto(common.url(FILE)); pg.wait_for_timeout(1800)
    d = pg.evaluate("()=>JSON.parse(JSON.stringify(window.__SIMBA_GAME__.engine.saveMgr.data))")
    check('migracao: moedas/itens/upgrades preservados', d['coins'] == 777 and 'ciborgue' in d['ownedChars'] and d['upgrades']['hp'] == 2 and d['stats']['runs'] == 5, d['coins'])
    check('migracao: campos novos criados', 'bossNoHit' in d['stats'] and 'evolved' in d['stats'] and d['stats'].get('wins') == 0 and d['settings'].get('hurtLabels') is True)
    # ---- menu inicial ----
    check('menu inicial visivel', pg.is_visible('#screenTitle'))
    # ---- loja ----
    pg.click('#btnShop'); pg.wait_for_timeout(500); check('loja abre', pg.is_visible('#screenShop'))
    for tab in ['chars', 'arenas', 'cosmetics', 'tracks', 'upgrades', 'achievements']:
        pg.click(f'[data-tab="{tab}"]'); pg.wait_for_timeout(250)
        n = pg.evaluate("()=>document.querySelectorAll('#screenShop .shop-item, #screenShop .ach-item, #screenShop [class*=ach]').length")
        check(f'loja aba {tab} renderiza', n > 0, n)
    # metas trancadas aparecem
    pg.click('[data-tab="chars"]'); pg.wait_for_timeout(250)
    locked = pg.evaluate("()=>document.querySelectorAll('.shop-item-goal').length")
    check('loja: itens raros mostram meta/progresso', locked >= 1, locked)
    # compra de upgrade
    pg.click('[data-tab="upgrades"]'); pg.wait_for_timeout(250)
    c0 = E(pg, "return g.saveMgr.data.coins"); pg.click('.upg-btn:not([disabled])'); pg.wait_for_timeout(250)
    c1 = E(pg, "return g.saveMgr.data.coins"); check('compra de upgrade debita moedas', c1 < c0, f'{c0}->{c1}')
    # item trancado nao compra mesmo com moedas
    E(pg, "g.saveMgr.data.coins=99999;g.saveMgr.save()"); pg.click('[data-tab="chars"]'); pg.wait_for_timeout(250)
    E(pg, "g.ui&&0")
    owned0 = E(pg, "return g.saveMgr.data.ownedChars.length")
    btns = pg.evaluate("()=>[...document.querySelectorAll('#screenShop .shop-item')].map(c=>({n:c.querySelector('.shop-item-name').textContent,lock:!!c.querySelector('.shop-item-goal'),dis:[...c.querySelectorAll('.act-btn')].length}))")
    check('item trancado nao tem botao de compra', all(not (x['lock'] and x['dis']) for x in btns), btns)
    # compra normal de personagem destrancado
    pg.evaluate("()=>{const b=[...document.querySelectorAll('#screenShop .shop-item')].find(c=>!c.querySelector('.shop-item-goal')&&c.querySelector('.act-btn')&&/\\d/.test(c.querySelector('.act-btn').textContent));b&&b.querySelector('.act-btn').click()}"); pg.wait_for_timeout(300)
    check('compra e selecao de personagem', E(pg, "return g.saveMgr.data.ownedChars.length") == owned0 + 1)
    # save persistido
    pg.wait_for_timeout(600); E(pg, 'g.saveMgr.save()'); pg.reload(); pg.wait_for_timeout(1800)
    d2 = pg.evaluate("()=>JSON.parse(JSON.stringify(window.__SIMBA_GAME__.engine.saveMgr.data))")
    check('salvamento/carregamento apos reload', d2['coins'] > 90000 and len(d2['ownedChars']) == owned0 + 1, d2['coins'])
    # ---- partida ----
    pg.click('#btnPlay'); pg.wait_for_timeout(1500)
    for sel in ['#btnStorySkip', '#btnSkipTutorial']:
        try: pg.click(sel, timeout=2500); pg.wait_for_timeout(700)
        except Exception: pass
    pg.wait_for_timeout(1000)
    check('partida inicia (PLAYING)', E(pg, "return g.state") == 'PLAYING', E(pg, "return g.state"))
    # controles desktop
    x0 = E(pg, "return g.player.x"); t0 = E(pg, "return g.time"); pg.keyboard.down('KeyD')
    for _ in range(60):
        pg.wait_for_timeout(250)
        if E(pg, "return g.time") - t0 >= 0.8: break
    pg.keyboard.up('KeyD'); x1 = E(pg, "return g.player.x")
    check('controles desktop (WASD move)', abs(x1 - x0) > 20, f'{x0:.0f}->{x1:.0f}')
    pg.keyboard.press('Space'); pg.wait_for_timeout(100)
    check('dash por teclado (ou cooldown)', E(pg, "return g.player.dashCd>0||g.player.dashActive>0"))
    # pausa
    pg.click('#btnPause'); pg.wait_for_timeout(400); check('pausa abre', pg.is_visible('#screenPause') and E(pg, "return g.state") == 'PAUSED')
    # configuracoes novas
    pg.evaluate("()=>{const c=document.getElementById('chkReducedFx');c.checked=true;c.dispatchEvent(new Event('change'))}")
    pg.evaluate("()=>{const c=document.getElementById('chkHurtLabels');c.checked=false;c.dispatchEvent(new Event('change'))}")
    s = E(pg, "return g.saveMgr.data.settings"); check('configuracoes persistem', s['reducedFx'] is True and s['hurtLabels'] is False)
    pg.evaluate("()=>{const c=document.getElementById('chkReducedFx');c.checked=false;c.dispatchEvent(new Event('change'));const h=document.getElementById('chkHurtLabels');h.checked=true;h.dispatchEvent(new Event('change'))}")
    pg.click('#btnResume'); pg.wait_for_timeout(300); check('retomar apos pausa', E(pg, "return g.state") == 'PLAYING')
    # level-up / armas / evolucao
    E(pg, "g.player.xp=g.player.xpNeed;g.player.levelUpCooldown=0;g.tryTriggerLevelUp()"); pg.wait_for_timeout(500)
    check('level-up abre selecao de cartas', E(pg, "return g.state") == 'LEVELUP' and pg.is_visible('#screenLevelUp'))
    n0 = E(pg, "return Object.keys(g.player.weapons).length+Object.keys(g.player.passives).length"); E(pg, "g.pickDraftOption(0)"); pg.wait_for_timeout(300)
    check('escolher carta aplica e volta ao jogo', E(pg, "return g.state") == 'PLAYING')
    E(pg, "const W=GAME_DATA.WEAPONS.find(w=>w.evoWith);g.player.weapons[W.id]=W.maxLvl;g.player.passives[W.evoWith]=1;g.tryTriggerLevelUp&&0;g.player.xp=g.player.xpNeed;g.player.levelUpCooldown=0;g.tryTriggerLevelUp()"); pg.wait_for_timeout(300)
    evoCard = E(pg, "return g.draftOptions.findIndex(c=>c.kind==='evo')"); check('carta de evolucao aparece', evoCard >= 0, evoCard)
    if evoCard >= 0:
        E(pg, f"g.pickDraftOption({evoCard})"); pg.wait_for_timeout(200)
        check('evolucao aplicada e registrada', E(pg, "return Object.keys(g.player.evolutions).length")>=1 and E(pg, "return Object.keys(g.saveMgr.data.stats.evolved).length")>=1)
    E(pg, "if(g.state==='LEVELUP')g.state='PLAYING'")
    # derrota
    E(pg, "g.player.hp=1;g.player.invuln=0;g.player.dashActive=0;g.player.revives=0;g.hurtPlayer(500,'poeira')"); pg.wait_for_timeout(600)
    check('derrota mostra tela final com pagamento e causa', E(pg, "return g.state") == 'GAMEOVER' and pg.is_visible('#screenEnd') and 'Derrotado' in pg.inner_text('#endCauseLine'), pg.inner_text('#endCauseLine'))
    # reinicio
    pg.click('#btnEndRetry'); pg.wait_for_timeout(1500); check('reinicio apos derrota', E(pg, "return g.state") == 'PLAYING')
    # chefe + vitoria + infinito
    E(pg, "window.USE_VICTORY_SCENE=false;g.player.hp=g.player.maxHp=99999;g.debugSpawnBossWave(9)"); pg.wait_for_timeout(300)
    E(pg, "g.intro=null;const b=g.boss;b.hp=1;g.player.weaponTimers.latido=99;g.run.wave=9;g.damageBoss(9999)"); pg.wait_for_timeout(800)
    check('vitoria (onda 9) mostra tela final', E(pg, "return g.state") == 'VICTORY' and pg.is_visible('#screenEnd'), E(pg, "return g.state"))
    st = E(pg, "return g.saveMgr.data.stats"); check('vitoria registra wins e meta Sem Arranhao', st['wins'] >= 1 and len(st['bossNoHit']) >= 1, f"wins={st['wins']} nohit={list(st['bossNoHit'])}")
    check('pagamento da partida creditado', E(pg, "return g.run.payout") > 0, E(pg, "return g.run.payout"))
    pg.click('#btnEndContinue'); pg.wait_for_timeout(800); check('modo infinito continua', E(pg, "return g.state") == 'PLAYING' and E(pg, "return g.run.endless") is True)
    # metricas
    m = pg.evaluate("()=>JSON.parse(localStorage.getItem('simba_colosso_metrics_v1')||'[]')"); check('metricas locais gravadas (sem dados pessoais)', len(m) >= 2 and 'source' in m[0], len(m))
    # conquistas
    pg.click('#btnPause'); pg.wait_for_timeout(300); pg.click('#btnPauseShop'); pg.wait_for_timeout(500); pg.click('[data-tab="achievements"]'); pg.wait_for_timeout(300)
    na = pg.evaluate("()=>document.querySelectorAll('#screenShop .ach-card, #screenShop .ach-row, #screenShop [class*=ach-]').length"); check('conquistas listadas (inclui metas novas)', na > 10, na)
    # mobile
    ctx2 = b.new_context(viewport={'width': 420, 'height': 800}, has_touch=True, is_mobile=True); m2 = ctx2.new_page(); m2.on('pageerror', lambda e: errs.append('mobile:' + str(e)))
    m2.goto(common.url(FILE)); m2.wait_for_timeout(1500); m2.click('#btnPlay'); m2.wait_for_timeout(1500)
    for sel in ['#btnStorySkip', '#btnSkipTutorial']:
        try: m2.click(sel, timeout=2500); m2.wait_for_timeout(700)
        except Exception: pass
    m2.wait_for_timeout(1000)
    box = m2.locator('#touchStickArea').bounding_box()
    if box:
        x, y = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
        before = m2.evaluate("()=>window.__SIMBA_GAME__.engine.player.x")
        cdp = ctx2.new_cdp_session(m2)
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y, 'id': 1}]})
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x + 45, 'y': y, 'id': 1}]})
        t0 = m2.evaluate("()=>window.__SIMBA_GAME__.engine.time")
        for _ in range(60):
            m2.wait_for_timeout(250)
            if m2.evaluate("()=>window.__SIMBA_GAME__.engine.time") - t0 >= 0.8: break
        after = m2.evaluate("()=>window.__SIMBA_GAME__.engine.player.x")
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        check('controles mobile (joystick move)', abs(after - before) > 15, f'{before:.0f}->{after:.0f}')
    else: check('controles mobile (joystick visivel)', False, 'sem touchStickArea')
    check('sem erros JavaScript na sessao', len(errs) == 0, errs[:3])
    b.close()
if OUT: json.dump({'file': FILE, 'results': res, 'errors': errs}, open(common.out_path(OUT), 'w'), indent=1)
print(f"\n{sum(r['pass'] for r in res)}/{len(res)} testes passaram; erros JS: {len(errs)}")
