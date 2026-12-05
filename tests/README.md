# Como reproduzir os testes (SIMBA v22.1)

Requisitos: Python 3.10+, `pip install playwright` e `playwright install chromium`.

## Caminhos
Nada é absoluto. `tests/common.py` define:
- `SIMBA_ROOT` (padrão: pasta acima de `tests/`) — onde ficam os `.html`.
- `SIMBA_RESULTS` (padrão: `<raiz>/results`) — onde saem os JSON.
- Argumentos `--file`/`--out` aceitam caminho relativo (à raiz) ou absoluto.

## Scripts
- `bot.js` — harness injetado na página: roda o `GameEngine` real sem render, passo fixo 1/30 s, `Math.random` semeado (mulberry32). Instrumenta dano (`hurtPlayer` repassa todos os argumentos, inclusive o rótulo), causas, petiscos e chefes. Áudio vira no-op e campos de engine que vazam entre partidas são zerados (`resetLeaks`); `warmup()` descarta a 1ª partida.
- `run_bots.py` — N partidas por estratégia (save novo a cada partida).
- `run_campaign.py` — campanha com loja automática. `--chunk` (padrão 10) reinicia o navegador a cada N partidas (evita queda em campanhas longas).
- `regress.py` — regressão de interface (35 verificações).
- `victory_scene.py` — 23 verificações da cena de vitória (tempo real). A (K) é falha conhecida.
- `drawsimba_contract.py <ref> <cand> [out]` — contrato de `Renderer.drawSimba` (9 verificações).
- `migrate.py` — migração de save v21 → atual.
- `sweep.py`, `summarize.py`, `make_metrics.py`, `make_metrics_v221.py` — varreduras, tabelas e `V221_METRICS.json`.

## Estratégias
Fixas: `still, circular, random, beginner, adaptive, advanced, offensive, defensive, buildrandom`.
Ablação: `abl:<componente>=V` parte do adaptativo e troca o componente pelo do avançado; `abl:V:<componente>=A` parte do avançado e põe o do adaptativo.
Componentes: `threat, arc, proj, collect, boss, dash, fury, bossPos, bossSide, dashRoll, dashInc, dashBoss`.
Não use vírgula dentro do nome de uma estratégia (a lista é separada por vírgula).

## Comandos
```
./build_v221.sh        # V22 -> V22.1 (env: SIMBA_ROOT, BASE, OUT); não altera a V22
python3 tests/run_bots.py --file simba_colosso_v221.html --strats circular,advanced --n 60 --seed0 8000 --out results/v221/x.json
python3 tests/run_campaign.py --file simba_colosso_v221.html --strat advanced --seed 7 --n 50 --chunk 10 --out results/v221/c.json
python3 tests/run_bots.py --file simba_colosso_v221.html --strats abl:A:,abl:V:,abl:boss=V --n 50 --seed0 6000 --out results/v221/abl.json
python3 tests/regress.py simba_colosso_v221.html results/v221/regress.json
python3 tests/victory_scene.py simba_colosso_v221.html results/v221/victory_scene.json
python3 tests/drawsimba_contract.py simba_colosso_v22.html simba_colosso_v221.html results/v221/drawsimba_contract.json
python3 tests/make_metrics_v221.py
```
`build_v22.sh` recusa sobrescrever a V22 sem `FORCE=1`.
Kill-switches no mesmo arquivo: `USE_NEW_AI, USE_NEW_ECON, USE_NEW_GOALS, USE_ARMOR_FIX, USE_BOSS_BALANCE, USE_VICTORY_SCENE, USE_SIMBA_FX`.

## Determinismo
Repetir a mesma sequência completa de partidas dá resultado idêntico. A mesma semente após históricos diferentes pode divergir (causa residual não isolada). Compare versões como amostras com IC (Wilson), não como pares por semente.

## Limites
Bots não são humanos. Taxa de vitória de bot não mede diversão nem retenção.
