"""Utilitários comuns dos testes. Sem caminhos absolutos: a raiz do projeto é a pasta acima de tests/
(ou a variável de ambiente SIMBA_ROOT). Os arquivos do jogo podem ser passados por caminho relativo ou absoluto."""
import os, sys, json
from pathlib import Path
ROOT = Path(os.environ.get('SIMBA_ROOT') or Path(__file__).resolve().parent.parent).resolve()
TESTS = Path(__file__).resolve().parent
BOT_JS = TESTS / 'bot.js'
RESULTS = Path(os.environ.get('SIMBA_RESULTS') or ROOT / 'results')
CHROME_ARGS = ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio']

def resolve(p):
    """Caminho relativo vale a partir do diretório atual; se não existir, tenta a raiz do projeto."""
    q = Path(p)
    if q.is_absolute() or q.exists(): return q.resolve()
    return (ROOT / q).resolve()

def url(p): return resolve(p).as_uri()

def out_path(p):
    q = Path(p)
    if not q.is_absolute() and not q.parent.exists() and (ROOT / q.parent).exists(): q = ROOT / q
    q.parent.mkdir(parents=True, exist_ok=True)
    return q

def launch(p): return p.chromium.launch(args=CHROME_ARGS)

def boot(pg, file, inject_bot=True):
    """Abre o jogo, pula história e tutorial; injeta o harness de bots."""
    pg.goto(url(file)); pg.wait_for_timeout(1500)
    pg.click('#btnPlay'); pg.wait_for_timeout(1200); pg.click('#btnStorySkip'); pg.wait_for_timeout(500); pg.click('#btnSkipTutorial'); pg.wait_for_timeout(1000)
    if inject_bot:
        pg.add_script_tag(path=str(BOT_JS)); pg.evaluate('()=>window.__BOT.warmup()')
