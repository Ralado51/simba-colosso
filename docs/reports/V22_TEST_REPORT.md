# V22 — Relatório de testes

**Aviso**: tudo aqui vem de bots em Chromium headless (SwiftShader, sem GPU, 2 núcleos). A taxa de vitória de bot **não** mede diversão nem retenção, e não representa jogadores humanos. Não foram feitos testes com humanos, não foi ouvido o áudio e o toque real em celular não foi testado (só toque simulado via CDP).

## 1. Método
- 9 estratégias de bot × 30 partidas, sementes 5000–5029, partida nova a cada execução (sem upgrades). v21 e v22 com as mesmas sementes.
- Campanhas: bot compra o item mais barato possível após cada partida (comportamento ótimo de gasto, mais agressivo que o humano), 50 partidas, em blocos de 10 por navegador (um navegador único estourava memória).
- Regressão funcional/UI: 35 verificações, 35 passaram, 0 erros de JavaScript.
- Varreduras de parâmetros (`tests/sweep.py`) para calibrar a IA.

## 2. v21 × v22 por estratégia (30 partidas)
| estrategia | v21 vit% | v22 vit% | v21 onda | v22 onda | v21 dano | v22 dano | v21 moedas/partida | v22 moedas/partida |
|---|---|---|---|---|---|---|---|---|
| still | 0.0 | 0.0 | 1 | 1 | 109 | 108 | 30 | 18 |
| circular | 73.3 | 26.7 | 8.2 | 5.7 | 913 | 1207 | 31716 | 1088 |
| random | 3.3 | 0.0 | 2.83 | 2.07 | 497 | 294 | 5868 | 184 |
| beginner | 13.3 | 10.0 | 5.33 | 6.2 | 669 | 739 | 20668 | 1215 |
| adaptive | 6.7 | 0.0 | 7.93 | 6.4 | 462 | 508 | 35759 | 1232 |
| advanced | 93.3 | 96.7 | 8.67 | 9 | 205 | 223 | 42079 | 2397 |
| offensive | 0.0 | 0.0 | 5.97 | 4.07 | 638 | 420 | 24803 | 698 |
| defensive | 13.3 | 3.3 | 6.7 | 7 | 1041 | 1109 | 26688 | 1344 |
| buildrandom | 6.7 | 10.0 | 6.8 | 6.1 | 401 | 560 | 28803 | 1190 |


### Chefes — bot avançado
| chefe | v21 tempo(s) | v22 tempo(s) | v21 dano sofrido | v22 dano sofrido | v22 chegou (n/30) |
|---|---|---|---|---|---|
| bolota | 16.5 | 16.9 | 15.2 | 13.1 | 30 |
| cleide | 15.1 | 15.2 | 17.9 | 21.9 | 30 |
| ciclone | 18.1 | 17.3 | 29.4 | 29.4 | 30 |
| chinelada | 12.4 | 10.6 | 12.6 | 17.6 | 30 |
| furacao | 10.2 | 10.0 | 12.5 | 10.3 | 30 |
| rainha | 18.1 | 18.0 | 6.5 | 14.1 | 30 |
| gato | 10.5 | 10.8 | 14.8 | 16.1 | 30 |
| tv | 14.6 | 11.7 | 10.4 | 12.6 | 30 |
| aranha | 20.0 | 18.9 | 43.7 | 41.0 | 29 |
### Chefes — bot circular
| chefe | v21 tempo(s) | v22 tempo(s) | v21 dano sofrido | v22 dano sofrido | v22 chegou (n/30) |
|---|---|---|---|---|---|
| bolota | 31.6 | 31.6 | 54.2 | 57.9 | 25 |
| cleide | 22.2 | 21.8 | 13.9 | 26.0 | 21 |
| ciclone | 23.4 | 25.2 | 33.5 | 64.7 | 20 |
| chinelada | 19.2 | 20.0 | 13.4 | 63.5 | 19 |
| furacao | 21.0 | 20.4 | 41.1 | 73.3 | 19 |
| rainha | 29.0 | 27.5 | 58.5 | 74.4 | 16 |
| gato | 18.5 | 17.3 | 39.8 | 56.8 | 12 |
| tv | 18.1 | 17.6 | 44.0 | 60.2 | 9 |
| aranha | 24.7 | 24.5 | 10 | 71.9 | 8 |

Leitura honesta:
- **Circular**: 73,3 % → 26,7 % de vitórias; onda média 8,2 → 5,7. Deixou de dominar, mas ainda vence um quarto das vezes, acima do alvo de 15–20 %.
- **Avançado**: 93 % → 97 % (dentro da margem de erro). A habilidade passou a ser a diferença: ~70 pontos de vantagem sobre o circular, contra 20 antes.
- **Iniciante**: 13 % → 10 %, onda média 5,3 → 6,2. Chega mais longe, vence pouco.
- Os bots `offensive` e `adaptive` não vencem nenhuma (0 %) em v22; com 30 partidas isso indica dificuldade alta para quem não esquiva, não um erro.
- Moedas por partida: de 20–42 mil para ~0,2–2,4 mil.
- Tempo de morte dos chefes quase não mudou (10–20 s para o avançado). Dano **sofrido** nos chefes subiu para o circular (ex.: aranha 10 → 72), efeito das teias e dos tiros com antecipação.

## 3. Campanhas de economia (50 partidas, bot comprando tudo)

| bot | vitórias em 50 | 1ª partida (moedas) | 5ª partida | 10ª partida | gasto acumulado na 10ª | itens na 10ª |
|---|---|---|---|---|---|---|
| iniciante | 46 | 427 (derrota na onda 3) | 1.571 | 2.740 | 20.890 | 14 |
| adaptativo | 48 | 1.807 | 2.419 | 2.709 | 27.390 | 18 |
| avançado | 50 | 2.321 (vitória) | 2.724 | 2.834 | 28.940 | 20 |

- **1º upgrade na partida 1** em todos os bots; **1º item cosmético** na partida 1 ou 2.
- **Catálogo não se completa numa vitória**: a 1ª vitória rende ~2,3 mil de um catálogo de 31,7 mil.
- **Mas** o bot que compra tudo termina o catálogo livre de metas em ~10 partidas (iniciante ~20). Humanos compram menos otimamente e vencem menos; ainda assim, ver o problema em KNOWN_ISSUES.
- Após ~10 partidas os bots têm 35 níveis de upgrade e vencem quase sempre: **o poder permanente supera a IA**. É problema real de curva (ver KNOWN_ISSUES).
- Não medi quantos dos 8 itens trancados por meta cada bot chegou a destrancar; a campanha só registra o total de itens comprados (14–20 na 10ª partida).

## 4. Regressão (35/35)
Menu, loja (incluindo cadeado de meta), configurações novas, partida, sorteio de cartas, evolução, derrota com pagamento e causa, reinício, vitória na onda 9 e registro de `wins`, modo infinito, métricas locais, conquistas novas e joystick móvel. Sem erros JavaScript.

## 4b. Migração de save
`tests/migrate.py` grava um save no formato v21 (montado à mão: moedas, upgrades, estatísticas, itens), abre na v22 e confere: moedas, upgrades e itens preservados, novos campos (`wins`, `bossNoHit`, configurações novas) criados com padrão. Resultado: OK. Limite: o save de teste é sintético, não um export real de jogador.

## 5. Reprodução
Ver `tests/README.md`. Resumo:
```
./build_v22.sh                                   # regera simba_colosso_v22.html a partir da v21
python3 tests/run_bots.py --file $PWD/simba_colosso_v22.html --strats circular,advanced --n 30 --seed0 5000 --out results/x.json
python3 tests/run_campaign.py --file $PWD/simba_colosso_v22.html --strat advanced --seed 7 --n 50 --chunk 10 --out results/c.json
python3 tests/regress.py $PWD/simba_colosso_v22.html results/regress.json
python3 tests/make_metrics.py
```
