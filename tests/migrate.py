"""Cria um save no formato v21 (via v21), abre na v22 e confere migração. Uso: python3 tests/migrate.py <v21.html> <v22.html>"""
import sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
from playwright.sync_api import sync_playwright
V21, V22 = sys.argv[1], sys.argv[2]
with sync_playwright() as p:
    b = common.launch(p)
    ctx = b.new_context(); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(common.url(V21)); pg.wait_for_timeout(1500)
    pg.evaluate("""()=>{const k=Object.keys(localStorage).find(k=>/simba/i.test(k)&&!/metrics|music/i.test(k));window.__K=k;}""")
    save = {"coins": 777, "upgrades": {"hp": 3, "armor": 2, "speed": 0, "greed": 4, "crit": 0, "fury": 0, "revive": 0, "reroll": 0}, "stats": {"totalRuns": 12, "bestWave": 7}, "ownedChars": ["classico"], "unlockedAchievements": ["first_blood"], "claimedAchievements": ["first_blood"]}
    key = 'simba_colosso_v1'
    pg.evaluate("([k,s])=>localStorage.setItem(k,JSON.stringify(s))", [key, save])
    pg.goto(common.url(V22)); pg.wait_for_timeout(1800)
    d = pg.evaluate("()=>window.__SIMBA_GAME__.engine.saveMgr.data")
    print('chave', key); print('coins', d['coins'], 'esperado 777'); print('upgrades', d['upgrades'])
    print('totalRuns', d['stats'].get('totalRuns'), 'wins', d['stats'].get('wins'), 'bossNoHit', d['stats'].get('bossNoHit'))
    print('ownedChars', d['ownedChars']); print('settings', {k: d['settings'].get(k) for k in ['hurtLabels', 'reducedFx', 'victoryScene']})
    ok = d['coins'] == 777 and d['upgrades']['greed'] == 4 and d['stats']['totalRuns'] == 12 and d['stats'].get('wins') == 0 and 'classico' in d['ownedChars']
    print('MIGRACAO', 'OK' if ok else 'FALHOU', 'erros', errs)
