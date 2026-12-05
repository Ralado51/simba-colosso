# V22 — Auditoria da linha de base (v21)

Fonte: 30 partidas por estratégia de bot na v21 (`results/final_v21.json`, sementes 5000–5029) mais leitura do código. Todas as medições são de **bots** em Chromium headless (sem GPU). Não são dados de jogadores humanos.

## 1. Economia (problema P0)

| Fato medido | Valor v21 |
|---|---|
| Moedas por partida, bot circular (média) | ~31.700 |
| Moedas por partida, bot avançado (média) | ~42.000 |
| Catálogo comprável (loja) | 31.740 |
| Partidas para esvaziar o catálogo | **menos de 1** |

Causa raiz (instrumentação `coinSrc`): os **elites** soltavam 24 moedas + um baú de 60 e há centenas de elites por partida. Moedas e baús dominavam a renda, e o bônus de vitória (1000) era só uma fração. Efeito: a loja deixava de ser meta de longo prazo na primeira vitória.

## 2. Movimento circular (problema P0)

Bot que só anda em círculo e atira: **73,3 % de vitórias** na v21, contra 93,3 % do bot avançado (que usa dash, fúria e prioriza alvos). A diferença de habilidade quase não aparecia.

Causas:
- Inimigos corriam direto para a posição atual do jogador, então o círculo os arrastava em fila.
- Nenhuma ameaça exigia mudar de direção (sem investida telegrafada, sem tiro com antecipação, sem zona de área).
- Dano sofrido pelo circular: 913 por partida, contra 205 do avançado: o circular absorvia muito mais dano e ainda vencia 73 % das vezes, ou seja, sobrevivia por cura e dano em área, não por esquiva.

## 3. Chefes

- Tempo para matar, bot avançado: 10–20 s por chefe; circular: 17–32 s.
- Chefes tinham poucos padrões; o jogador escapava sem aprender nada de novo.
- Itens já corrigidos em v19–v21 (dano em "casca", armadura percentual, +7 % de dano por onda).

## 4. Retenção / metas

- Todas as conquistas eram acumulativas (matar N, juntar N). Nenhum item raro ligado a feito.
- Não havia indicação de "por que morri".

## 5. Itens deixados de lado

Reformas de arena, carteiro em arena futura, ícones emoji antigos no tutorial e nas cartas de nível, som de "sem petiscos". Fora do escopo da v22.

Para reproduzir: `python3 tests/run_bots.py --file $PWD/simba_colosso_v21.html --strats still,circular,random,beginner,adaptive,advanced,offensive,defensive,buildrandom --n 30 --seed0 5000 --out results/final_v21.json`
