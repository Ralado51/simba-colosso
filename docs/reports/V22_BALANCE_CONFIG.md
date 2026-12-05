# V22 — Configuração de balanceamento

Tudo está em `window.BALANCE` (bloco `<script id="simba-balance">` no HTML; fonte em `balance_cfg.js`). Dá para variar em tempo de execução sem recompilar: `python3 tests/sweep.py $PWD/simba_colosso_v22.html '{"AI.meia.lead":0.8}' circular,advanced 20`.

## ECON (v22) × ECON_V21

| Parâmetro | v21 | v22 |
|---|---|---|
| killCoinChance | 0.35 | 0.045 |
| killCoin | 5 | 2 |
| eliteCoin / eliteCoinChance | 24 / 1 | 1 / 0.5 |
| eliteChest / eliteChestChance | 60 / 1 | 1 / 1 (baú cura 20 HP) |
| propCoinBase (+por onda) / propCoin2 | 10 (+2) / 8 | 2 (+1) / 1 |
| waveClearBase (+por onda) | 20 (+10) | 8 (+4) |
| bossCoinCount × bossCoinVal | 12 × 25 | 4 × 5 |
| bossChest | 150 | 14 |
| victoryBonus / victoryRepeat | 1000 | 500 / 150 |
| levelFallbackCoins | 50 | 8 |
| runPayout | — | 16/onda, 30/chefe, placar até 100 |
| achievementMult | 1 | 0.5 |
| greed por nível (código) | +15 % | +8 % |
| personagem de moedas (código) | 1.5× | 1.25× |

Nota de calibragem: reduzir a chance de baú de elite para 0,3 derrubou a cura e fez o bot circular morrer na onda ~3 (0 % de vitórias); voltar a chance a 1 com valor 1 manteve a cura e deu 20–27 %. **Baús são fonte de cura; mexer neles muda sobrevivência, não só renda.**

## AI

| Bloco | Valores |
|---|---|
| leadRampWaves | 3 |
| poeira | flankChance .5, lead .85, maxLead .9 |
| roomba | lead 1.0, investida a cada 3,6–5,6 s, aviso .55 s, velocidade 390, desde a onda 2 |
| chinelo | aviso .45 s, duração .35 s, velocidade 430, recarga 2,6 s |
| meia | distância 250, lead .95, leque a cada 3 tiros |
| secador | distância 210, lead .9, zona a cada 2 tiros, raio 74, atraso .95 s, dura 2,6 s, dano 7 |
| gato | raio de órbita 250, aviso .5 s, velocidade 540 |

SPAWN_EVENTS: primeiro em 11 s, aviso 1 s; pinça (4 poeiras, onda ≥ 3), à frente (3 roombas, onda ≥ 2), anel (10 poeiras, onda ≥ 5).

## Como os valores foram escolhidos (varreduras, 20 partidas, sementes 3000+)

| Configuração | circular | avançado |
|---|---|---|
| lead padrão inicial | 25 % (onda 5,25) | — |
| meia .6 / secador .55 | 30 % | adaptativo 20 % |
| meia .95 / secador .9 / poeira .85 / roomba 1.0 | 10 % | 75 % |
| idem + baú de elite 1 (final) | 20 % | 90 % |

Amostras de 20 partidas têm margem de ± 10 pontos; usar como ordem de grandeza.
