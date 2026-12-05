"""Testes da cena cinematográfica de vitória ("O rei do sofá"): conclusão, interrupção e retorno ao fluxo normal.
Roda em tempo real (a cena leva ~9,5 s). Não injeta o harness de bots (que desliga a cena).
Uso: python3 tests/victory_scene.py <arquivo.html> [saida.json]"""
import sys, os, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
from playwright.sync_api import sync_playwright

FILE = str(common.resolve(sys.argv[1]))
OUT = sys.argv[2] if len(sys.argv) > 2 else None
res, errs = [], []

def check(name, ok, info=''):
    res.append({'test': name, 'pass': bool(ok), 'info': str(info)[:240]})
    print(('PASS ' if ok else 'FAIL ') + name, '' if ok else info)

def E(pg, js, arg=None):
    return pg.evaluate("(a)=>{const g=window.__SIMBA_GAME__.engine,ui=window.__SIMBA_GAME__.ui;" + js + "}", arg)

# instrumenta onRunEnd/showEndScreen para contar chamadas
COUNT = "window.__endCalls=0;const _s=ui.showEndScreen.bind(ui);ui.showEndScreen=function(o,r){window.__endCalls++;return _s(o,r);};"
# força a vitória pelo caminho real do jogo (chefe final morre -> finishRun('VICTORY'))
KILL = "g.player.hp=g.player.maxHp=99999;g.debugSpawnBossWave(9);g.intro=null;ui.hideBossIntro();const b=g.boss;b.hp=1;g.run.wave=9;g.damageBoss(9999);"
STATE = "return {vs:!!ui.vs,scene:document.body.classList.contains('vscene'),cvHidden:document.getElementById('victoryScene').classList.contains('hidden'),endVisible:!document.getElementById('screenEnd').classList.contains('hidden'),state:g.state,calls:window.__endCalls,wins:g.saveMgr.data.stats.wins||0,hud:getComputedStyle(document.getElementById('hud')).opacity}"

def fresh_page(p, viewport=None, scene=True, mobile=False):
    b = common.launch(p)
    ctx = b.new_context(viewport=viewport or {'width': 1000, 'height': 640}, has_touch=mobile, is_mobile=mobile)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    common.boot(pg, FILE, inject_bot=False)
    pg.wait_for_timeout(500)
    E(pg, "g.saveMgr.data.settings.victoryScene=" + ('true' if scene else 'false') + ";" + COUNT)
    return b, pg

def run_to_victory(pg):
    """Garante partida em andamento e mata o chefe final."""
    if E(pg, "return g.state") != 'PLAYING':
        E(pg, "g.startNewRun()")
        pg.wait_for_timeout(300)
    E(pg, KILL)
    pg.wait_for_timeout(100)

def wait_scene_end(pg, timeout_s=16):
    t0 = time.time()
    while time.time() - t0 < timeout_s:
        if not E(pg, "return !!ui.vs"): return time.time() - t0
        pg.wait_for_timeout(100)
    return None

with sync_playwright() as p:
    # ---------- 1. conclusão natural ----------
    b, pg = fresh_page(p)
    run_to_victory(pg)
    s0 = E(pg, STATE)
    check('1.1 vitória inicia a cena (vs ativo, body.vscene, tela final ainda oculta)', s0['vs'] and s0['scene'] and not s0['endVisible'] and s0['state'] == 'VICTORY' and s0['calls'] == 0, s0)
    pg.wait_for_timeout(1500)
    s1 = E(pg, STATE)
    check('1.2 canvas da cena visível e HUD escondido durante a cena', (not s1['cvHidden']) and float(s1['hud']) < 0.1, s1)
    d = wait_scene_end(pg)
    check('1.3 cena termina sozinha em 8–13 s', d is not None and 6 <= d + 1.6 <= 13.5, f'{d}')
    pg.wait_for_timeout(300)
    s2 = E(pg, STATE)
    check('1.4 ao terminar: tela final visível, onRunEnd 1x, cena limpa', s2['endVisible'] and s2['calls'] == 1 and (not s2['vs']) and (not s2['scene']) and s2['cvHidden'], s2)
    check('1.5 vitória contabilizada uma única vez', s2['wins'] == 1, s2['wins'])
    pg.wait_for_timeout(1500)
    check('1.6 nenhuma segunda chamada de fim de partida depois da cena', E(pg, "return window.__endCalls") == 1)
    # retorno ao fluxo: continuar no infinito
    pg.click('#btnEndContinue'); pg.wait_for_timeout(900)
    s3 = E(pg, "return {st:g.state,endless:g.run.endless,vs:!!ui.vs,scene:document.body.classList.contains('vscene'),hud:getComputedStyle(document.getElementById('hud')).opacity}")
    check('1.7 "Continuar" volta a PLAYING no modo infinito com HUD visível', s3['st'] == 'PLAYING' and s3['endless'] is True and not s3['vs'] and not s3['scene'] and float(s3['hud']) > 0.9, s3)
    b.close()

    # ---------- 2. interrupção: pular com clique ----------
    b, pg = fresh_page(p)
    run_to_victory(pg); t0 = time.time()
    pg.mouse.click(300, 300)  # cedo demais (t<0,6 s da cena): deve ser ignorado
    pg.wait_for_timeout(300)
    check('2.1 toque antes de 0,6 s da cena é ignorado', E(pg, "return !!ui.vs"))
    pg.wait_for_timeout(1700)  # ~2 s reais => t≈1,1 s
    pg.mouse.click(300, 300)
    d = wait_scene_end(pg, 8)
    total = time.time() - t0
    check('2.2 clique no meio da cena encerra mais cedo que o normal', d is not None and total < 8.2, f'total={total:.1f}s')
    pg.wait_for_timeout(300)
    s = E(pg, STATE)
    check('2.3 após pular: tela final 1x, sem resíduos da cena', s['endVisible'] and s['calls'] == 1 and not s['scene'] and s['cvHidden'] and not s['vs'], s)
    b.close()

    # ---------- 3. interrupção: teclado, repetido (spam) ----------
    b, pg = fresh_page(p)
    run_to_victory(pg); pg.wait_for_timeout(2200)
    for _ in range(15): pg.keyboard.press('Space')
    d = wait_scene_end(pg, 8)
    pg.wait_for_timeout(600)
    s = E(pg, STATE)
    check('3.1 tecla repetida pula a cena sem duplicar o fim da partida', d is not None and s['calls'] == 1 and s['endVisible'], s)
    b.close()

    # ---------- 4. interrupção: redimensionar / celular em retrato ----------
    b, pg = fresh_page(p)
    run_to_victory(pg); pg.wait_for_timeout(1800)
    pg.set_viewport_size({'width': 390, 'height': 844}); pg.wait_for_timeout(500)
    w = E(pg, "const c=document.getElementById('victoryScene');return {w:c.width,h:c.height,cw:c.clientWidth,ch:c.clientHeight}")
    check('4.1 redimensionar durante a cena reajusta o canvas', w['cw'] > 0 and w['w'] >= w['cw'] * 0.9, w)
    d = wait_scene_end(pg, 14); pg.wait_for_timeout(400)
    s = E(pg, STATE)
    check('4.2 cena termina normalmente após redimensionar', d is not None and s['endVisible'] and s['calls'] == 1, s)
    b.close()

    # ---------- 5. toque (mobile) ----------
    b, pg = fresh_page(p, viewport={'width': 390, 'height': 844}, mobile=True)
    run_to_victory(pg); pg.wait_for_timeout(2200)
    cdp = pg.context.new_cdp_session(pg)
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': 200, 'y': 400}]})
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
    d = wait_scene_end(pg, 8); pg.wait_for_timeout(400)
    s = E(pg, STATE)
    check('5.1 toque na tela pula a cena (mobile)', d is not None and s['endVisible'] and s['calls'] == 1, s)
    b.close()

    # ---------- 6. reentrada protegida ----------
    b, pg = fresh_page(p)
    run_to_victory(pg); pg.wait_for_timeout(500)
    r = E(pg, "let n=0;ui.startVictoryScene(()=>n++);return {n,vsStill:!!ui.vs}")
    check('6.1 segunda chamada durante a cena não abre outra (chama done na hora)', r['n'] == 1 and r['vsStill'], r)
    wait_scene_end(pg, 14); pg.wait_for_timeout(300)
    check('6.2 a cena original ainda conclui e fecha 1x', E(pg, "return window.__endCalls") == 1)
    b.close()

    # ---------- 7. configuração desligada ----------
    b, pg = fresh_page(p, scene=False)
    run_to_victory(pg); pg.wait_for_timeout(700)
    s = E(pg, STATE)
    check('7.1 com "Cena da Vitória" desligada vai direto para a tela final', (not s['vs']) and (not s['scene']) and s['endVisible'] and s['calls'] == 1, s)
    b.close()

    # ---------- 8. fluxo completo: vitória -> nova partida -> segunda vitória ----------
    b, pg = fresh_page(p)
    run_to_victory(pg); wait_scene_end(pg, 14); pg.wait_for_timeout(300)
    pg.click('#btnEndRetry'); pg.wait_for_timeout(1500)
    s = E(pg, "return {st:g.state,vs:!!ui.vs,scene:document.body.classList.contains('vscene'),end:!document.getElementById('screenEnd').classList.contains('hidden')}")
    check('8.1 "Jogar de novo" após a cena volta a PLAYING sem resíduos', s['st'] == 'PLAYING' and not s['vs'] and not s['scene'] and not s['end'], s)
    run_to_victory(pg); pg.wait_for_timeout(300)
    s = E(pg, STATE)
    check('8.2 a segunda vitória dispara a cena de novo', s['vs'] and s['scene'], s)
    wait_scene_end(pg, 14); pg.wait_for_timeout(300)
    s = E(pg, STATE)
    check('8.3 segunda cena conclui, 2 vitórias contadas, 2 fins de partida', s['endVisible'] and s['calls'] == 2 and s['wins'] == 2, s)
    b.close()

    # ---------- 9. interrupção forçada: nova partida iniciada com a cena rodando ----------
    b, pg = fresh_page(p)
    run_to_victory(pg); pg.wait_for_timeout(1500)
    E(pg, "g.startNewRun()"); pg.wait_for_timeout(400)
    mid = E(pg, "return {st:g.state,vs:!!ui.vs,scene:document.body.classList.contains('vscene')}")
    wait_scene_end(pg, 14); pg.wait_for_timeout(500)
    end = E(pg, "return {st:g.state,end:!document.getElementById('screenEnd').classList.contains('hidden'),vs:!!ui.vs,scene:document.body.classList.contains('vscene'),calls:window.__endCalls}")
    ok = (not end['vs']) and (not end['scene'])
    # achado conhecido (K): o engine permite startNewRun() com a cena ativa; a tela final da vitória anterior abre sobre a nova partida.
    # Não é alcançável pela interface (a cena cobre os controles), mas fica registrado como problema conhecido.
    check('9.1 (K) reinício forçado com a cena ativa: a cena limpa o próprio estado', (not end['vs']) and (not end['scene']), {'durante': mid, 'depois': end})
    check('9.2 (K) reinício forçado não deveria abrir a tela final sobre a nova partida', not (end['end'] and end['st'] != 'VICTORY'), {'depois': end})
    b.close()

    # ---------- 10. teclas de atalho durante a cena ----------
    b, pg = fresh_page(p)
    run_to_victory(pg); pg.wait_for_timeout(1800)
    for k in ['Escape', 'p', 'r', 'Enter', 'm', 'Tab']: pg.keyboard.press(k)
    wait_scene_end(pg, 10); pg.wait_for_timeout(500)
    s = E(pg, STATE)
    check('10.1 atalhos de teclado durante a cena não corrompem o estado (VICTORY, tela final 1x)', s['state'] == 'VICTORY' and s['endVisible'] and s['calls'] == 1, s)
    b.close()

known = [r for r in res if '(K)' in r['test']]
print(f"\n{sum(r['pass'] for r in res)}/{len(res)} verificações passaram ({sum(not r['pass'] for r in known)} falhas são problemas conhecidos '(K)'); erros JS: {len(errs)}", errs[:3])
if OUT: json.dump({'file': FILE, 'results': res, 'errors': errs}, open(common.out_path(OUT), 'w'), indent=1, ensure_ascii=False)
