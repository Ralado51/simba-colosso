# SIMBA: Colosso de 1,2 kg

Survivors-like em Canvas2D, **arquivo HTML único**, com loja e progressão permanente. Protagonista: o Simba, chihuahua branco/creme de pelo longo.

- **Versão oficial:** V22.1 — `simba_colosso_v221.html` (md5 `288181c5ac3b95e801b2c0780c1a421f`). Abra no navegador; não precisa de servidor nem de internet.
- **Instruções para quem desenvolve (humano ou Claude Code):** [`CLAUDE.md`](CLAUDE.md) e [`docs/HANDOFF.md`](docs/HANDOFF.md).
- **Documentação:** `docs/GAME_CONTEXT.md`, `GAME_MECHANICS.md`, `ARCHITECTURE.md`, `DESIGN_DECISIONS.md`, `KNOWN_ISSUES.md`, `INTEGRATION_PLAN.md` (sprites da Simba Art Factory).
- **Relatórios:** `docs/reports/` (V22 e V22.1). Entregáveis oficiais em `releases/`.

## Comandos
```
./build_v221.sh                      # V22 -> V22.1 (OUT=/tmp/x.html para não sobrescrever)
python3 tests/regress.py simba_colosso_v221.html
python3 tests/victory_scene.py simba_colosso_v221.html
python3 tests/drawsimba_contract.py simba_colosso_v22.html simba_colosso_v221.html
python3 tests/run_bots.py --file simba_colosso_v221.html --strats circular,advanced --n 60 --seed0 8000 --out results/local/bots.json
```
Requisitos: Python 3.10+, `pip install playwright && playwright install chromium`, Node. Detalhes em `tests/README.md`.

## Regras
Português brasileiro. Dificuldade por comportamento (não só por números), sem grind nem monetização predatória, sem dependências externas, saves preservados, sem inventar métricas. A V22 e a V22.1 não se editam: a próxima versão é um arquivo novo.
