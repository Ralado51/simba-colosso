"""Contrato de renderização do personagem: Renderer.drawSimba(ctx, x, y, rig, opts).
Garante que a V22.1 não mudou a assinatura nem o corpo de drawSimba/SimbaFX.draw e que todos os pontos de chamada
passam argumentos compatíveis, para permitir a integração futura de sprites (Simba Art Factory) sem mexer nos chamadores.
Uso: python3 tests/drawsimba_contract.py <referencia.html> <candidata.html> [saida.json]"""
import sys, os, json, re, hashlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
from playwright.sync_api import sync_playwright

REF, CAND = str(common.resolve(sys.argv[1])), str(common.resolve(sys.argv[2]))
OUT = sys.argv[3] if len(sys.argv) > 3 else None
res, errs = [], []
def check(name, ok, info=''):
    res.append({'test': name, 'pass': bool(ok), 'info': str(info)[:300]}); print(('PASS ' if ok else 'FAIL ') + name, '' if ok else info)

def src_info(path):
    s = open(path, encoding='utf-8').read()
    return s, len(re.findall(r'Renderer\.drawSimba\(', s)), len(re.findall(r'SimbaFX\.draw\(', s))

def fn_hash(pg, expr):
    return pg.evaluate("()=>{const f=" + expr + ";return f?{len:f.length,h:f.toString()}:null}")

REQUIRED = ['charDef', 'accessoryId', 'aimAngle', 'vx', 'vy', 'furyActive', 'invulnTimer', 'chargePct', 'time']
with sync_playwright() as p:
    info = {}
    for tag, f in (('ref', REF), ('cand', CAND)):
        b = common.launch(p); pg = b.new_page(viewport={'width': 1000, 'height': 640})
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        common.boot(pg, f, inject_bot=False)
        info[tag] = {'drawSimba': fn_hash(pg, 'Renderer.drawSimba'), 'simbaFx': fn_hash(pg, 'window.SimbaFX&&SimbaFX.draw'), 'rig': pg.evaluate("()=>typeof SimbaRig"), 'src': src_info(f)}
        if tag == 'cand':
            # intercepta as chamadas reais durante: jogo, cena de vitória, pré-visualização
            pg.evaluate("""()=>{window.__calls=[];const o=Renderer.drawSimba.bind(Renderer);Renderer.drawSimba=function(ctx,x,y,rig,opts){window.__calls.push({ctx:(ctx&&typeof ctx.drawImage==='function'),x:typeof x==='number'&&isFinite(x),y:typeof y==='number'&&isFinite(y),rig:!!rig&&typeof rig.update==='function',keys:Object.keys(opts||{}),argc:arguments.length});return o(ctx,x,y,rig,opts);};}""")
            pg.evaluate("()=>{const g=window.__SIMBA_GAME__.engine;g.startNewRun()}"); pg.wait_for_timeout(1500)
            pg.evaluate("()=>{const g=window.__SIMBA_GAME__.engine;g.saveMgr.data.settings.victoryScene=true;g.player.hp=g.player.maxHp=99999;g.debugSpawnBossWave(9);g.intro=null;window.__SIMBA_GAME__.ui.hideBossIntro();const b=g.boss;b.hp=1;g.run.wave=9;g.damageBoss(9999)}"); pg.wait_for_timeout(3500)
            calls = pg.evaluate("()=>window.__calls")
            info['calls'] = calls
            # com e sem SimbaFX (caminho de sprites futuros usa a mesma assinatura)
            ok_fx = pg.evaluate("""()=>{try{const c=document.createElement('canvas').getContext('2d');const rig=new SimbaRig(0,0);rig.reset(0,0);const g=window.__SIMBA_GAME__.engine;const o={charDef:window.__SIMBA_GAME__.saveMgr.getChar(),accessoryId:'none',aimAngle:0,vx:0,vy:0,furyActive:false,invulnTimer:0,chargePct:0,time:0,scale:1};const r=[];for(const fx of [true,false]){window.USE_SIMBA_FX=fx;Renderer.drawSimba(c,50,50,rig,o);r.push(fx);}window.USE_SIMBA_FX=true;return r.length===2;}catch(e){return String(e);}}""")
            info['both_paths'] = ok_fx
        b.close()

    a, c = info['ref'], info['cand']
    check('1. corpo de Renderer.drawSimba idêntico (ref x candidata)', a['drawSimba'] and c['drawSimba'] and a['drawSimba']['h'] == c['drawSimba']['h'], 'diferente')
    check('2. corpo de SimbaFX.draw idêntico', (a['simbaFx'] or {}).get('h') == (c['simbaFx'] or {}).get('h') and a['simbaFx'] is not None, 'diferente ou ausente')
    check('3. assinatura: 5 parâmetros formais (ctx,x,y,rig,opts)', c['drawSimba']['len'] == 5, c['drawSimba']['len'])
    check('4. nº de pontos de chamada Renderer.drawSimba e SimbaFX.draw inalterado', a['src'][1:] == c['src'][1:], {'ref': a['src'][1:], 'cand': c['src'][1:]})
    check('5. SimbaRig continua exposto', c['rig'] == 'function', c['rig'])
    calls = info['calls']
    check('6. chamadas reais interceptadas (jogo + cena de vitória)', len(calls) > 50, len(calls))
    bad = [x for x in calls if not (x['ctx'] and x['x'] and x['y'] and x['rig'] and x['argc'] == 5 and all(k in x['keys'] for k in REQUIRED))]
    check('7. toda chamada traz (ctx,x,y,rig,opts) e as 9 chaves obrigatórias de opts', not bad, bad[:2])
    check('8. caminhos com e sem SimbaFX aceitam o mesmo contrato', info['both_paths'] is True, info['both_paths'])
    check('9. sem erros JS', not errs, errs[:2])
print(f"\n{sum(r['pass'] for r in res)}/{len(res)} verificações passaram")
if OUT: json.dump({'ref': REF, 'cand': CAND, 'results': res, 'drawSimbaSha1': hashlib.sha1((info['cand']['drawSimba']['h']).encode()).hexdigest(), 'callSample': info['calls'][:3], 'nCalls': len(info['calls'])}, open(common.out_path(OUT), 'w'), indent=1, ensure_ascii=False)
