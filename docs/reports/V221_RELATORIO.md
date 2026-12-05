# SIMBA V22.1 — Relatório consolidado (estabilização e qualidade das evidências)

**Escopo cumprido:** nenhuma funcionalidade nova, nenhum ajuste de balanceamento, nenhuma mudança visual. A V22 (`simba_colosso_v22.html`, md5 `8823dca2…`) **não foi alterada**; a V22.1 é um arquivo novo (`simba_colosso_v221.html`) gerado por `build_v221.sh`.
Todos os números abaixo vêm de **bots** em Chromium headless sem GPU. Não são dados de jogadores, e taxa de vitória de bot não mede diversão nem retenção.

## 0. Resumo

| # | Atividade | Resultado |
|---|---|---|
| 1 | `hurtPlayer` no bot | **Corrigido.** `hurtBy` preenchido em 540/540 partidas (antes 0/270). Era defeito do harness, não do jogo. |
| 2 | Ordem da telemetria em `finishRun` | **Corrigido no jogo.** `coins` do registro local agora inclui o pagamento: 540/540 iguais ao valor real (antes 540/540 divergentes, em média −302). |
| 3 | Adaptativo × avançado | **Causa isolada** (n=50 por variante): comportamento contra chefes + dash reativo. Movimento, coleta, Fúria e reação a projéteis quase não pesam. Sem alterar balanceamento. |
| 4 | Caminhos relativos | **Feito.** Teste de portabilidade em outra pasta: build byte a byte idêntico e bots rodando. |
| 5 | Cena de vitória | **23 testes novos, 22 passam.** A falha é problema conhecido de engine, inalcançável pela interface. |
| 6 | Saturação da economia | **Analisada.** Catálogo aberto se esgota em 8–10 partidas de bot; propostas sem implementar. |
| 7 | Contrato de `Renderer.drawSimba` | **Preservado e testado** (9/9). Corpo idêntico, assinatura idêntica, 9 chaves obrigatórias de `opts` em todas as chamadas reais. |
| 8 | Reexecução | Regressão 35/35, migração de save OK, comparação v21 × v22 × v22.1 com 540 partidas cada. **V22 e V22.1 deram resultados idênticos**, partida a partida. |

## 1. `hurtPlayer` (item 1)

- **Causa:** em `tests/bot.js` o wrapper era `function (raw) { … origHurt.call(this, raw) }`. O segundo argumento (`label`) se perdia, então `run.hurtBy` nunca era preenchido.
- **Correção:** `function (raw, ...rest)` repassando `...rest` nas duas chamadas à função original.
- **Evidência:** `hurtBy` não vazio em 540/540 partidas da V22.1 (V22 entregue: 0/270). A soma de `hurtBy` difere da soma medida pelo bot em até 37 pontos numa partida (o bot mede PV perdido, o jogo registra o dano após armadura, antes do limite de PV).
- **O que a telemetria já mostra** (dano médio por partida, V22.1): para os bots circular e defensivo a maior fonte é **"Bola de pelo" (555 e 540)**, seguida de "Vento quente". O avançado sofre pouco de tudo (33 de "Bola de pelo"). Isso confirma, com dado, que o ataque à distância é o que pune quem não desvia.
- **Achado de interface:** o rótulo `ciclone` aparece cru ("ciclone") no texto de dano por falta de entrada em `BALANCE.HURT_LABELS`. Não corrigi (fora do escopo); está nos problemas conhecidos.

## 2. Ordem da telemetria (item 2)

- **Defeito:** em `finishRun` o `Metrics.push` rodava **antes** de `awardCoins(payout)` e de `checkAchievementsLive()`. O JSON local exportado subestimava os petiscos em exatamente o valor do pagamento (média 302 por partida) e não tinha `payout`.
- **Correção (único ajuste de jogo da V22.1, `v221_patch.py`):** o registro foi movido para depois do pagamento e das conquistas; ganhou `payout`, `victoryBonus`, `achievements`; `v: 22.1`.
- **Evidência:** na V22: 540/540 partidas com `metrics.coins ≠ coins`. Na V22.1: 540/540 iguais, e `payout` igual em 540/540.

## 3. Por que o adaptativo quase não vence (item 3)

**Método.** Reescrevi os dois bots como uma estratégia composta por 7 componentes (`makeStrat` em `tests/bot.js`) e variei um por vez, partindo do adaptativo (+1 componente do avançado) e do avançado (−1 componente). Dois lotes independentes, 50 partidas por variante, sementes 6000–6049 e 7000–7049, IC 95 % de Wilson. Os componentes: campo de ameaça, arco constante, reação a projéteis, coleta, **chefe**, **dash**, Fúria. Chefe e dash foram subdivididos depois.
Validação: a recomposição do avançado reproduz exatamente o original nas sementes testadas; a do adaptativo reproduz parcialmente (ver seção 5 sobre reprodutibilidade), e as duas têm taxas coerentes com os originais.

| Variante | Vitórias | IC 95 % |
|---|---|---|
| Adaptativo (base) | 4 % e 10 % | 1–21 |
| Avançado (base) | 88 % e 84 % | 71–94 |
| **Adaptativo + posicionamento contra chefe** (distância ~300, deslocamento tangencial) | 34 % | 22–48 |
| **Adaptativo + desvio lateral em golpe pesado do chefe** | 14 % | 7–26 |
| **Adaptativo + os dois (chefe completo)** | 60 % e 62 % | 46–74 |
| **Adaptativo + dash contra projétil próximo** | 18 % | 10–31 |
| **Adaptativo + dash contra golpe pesado do chefe** | 26 % | 16–40 |
| **Adaptativo + dash completo** | 54 % | 40–67 |
| Adaptativo + campo de ameaça maior | 10 % | 4–21 |
| Adaptativo + reação 100 % a projéteis | 6 % | 2–16 |
| Adaptativo + coleta de petiscos/XP | 8 % | 3–19 |
| Adaptativo + Fúria (também contra chefe) | 4 % | 1–13 |
| Avançado − posicionamento contra chefe | 40 % | 28–54 |
| Avançado − desvio lateral | 62 % | 48–74 |
| Avançado − chefe completo | 28 % | 17–42 |
| Avançado − dash completo | 62 % | 48–74 |
| Avançado − dash contra projétil | 70 % | 56–81 |
| Avançado − dash contra golpe do chefe | 78 % | 65–87 |
| Avançado − coleta | 84 % | 71–92 |
| Avançado − Fúria | 80 % | 67–89 |
| Avançado − campo de ameaça | 90 % | 79–96 |
| Avançado − reação a projéteis | 96 % | 87–99 |
| Avançado − arco (volta a girar sempre) | 94 % | 84–98 |

**Leitura.**
1. **Comportamento contra chefes** é o componente dominante: dá +50 pontos ao adaptativo e custa −56 ao avançado.
2. **Dash reativo** é o segundo: +44 / −26. O adaptativo dá em média 0,7 dashes por partida; o avançado, 56–61. Os dois tipos de gatilho (projétil próximo e golpe pesado do chefe) contribuem; a "rolagem de 70 %" do adaptativo não importa (4 % vs 4 %).
3. **Não explicam a diferença:** campo de ameaça, reação a projéteis, coleta de petiscos/XP e Fúria. Cada um sozinho fica dentro do ruído (≤ 10 %), e tirá-los do avançado custa pouco.
4. Os efeitos se sobrepõem (chefe + dash não somam): as duas peças cobrem o mesmo risco, o golpe pesado do chefe.
5. Onde o adaptativo morre (V22 entregue, 30 partidas): 12 de 30 no chefe da onda 9 e o restante espalhado entre as ondas 2 e 8. O dano que ele recebe de chefes é 379 por partida contra 178 do avançado.
6. A variante "adaptativo + arco removido" (0 %, onda 2,8) é artefato: sem o arco constante o bot fica parado quando não há ameaça. Não conta como evidência.

**O que isso diz sobre o jogo (sem mudar nada).** Há um degrau de habilidade nos chefes: quem não lê os avisos de golpe nem usa o dash morre mesmo desviando bem dos inimigos comuns. Isso é coerente com o objetivo "profundidade, não stat". Mas o bot adaptativo é irrealista como "jogador intermediário" (quase nunca usa o dash), então **a taxa de 4–10 % não deve ser lida como a de um humano médio**. A decisão de balanceamento fica para quando houver dados humanos.

## 4. Caminhos relativos (item 4)

- `tests/common.py` centraliza: raiz = pasta acima de `tests/` (ou `SIMBA_ROOT`), resultados em `results/` (ou `SIMBA_RESULTS`), `resolve()` aceita caminho relativo ou absoluto, `url()` usa `Path.as_uri()`.
- `run_bots`, `run_campaign`, `sweep`, `regress`, `migrate`, `make_metrics`, `victory_scene`, `drawsimba_contract` usam `common`.
- `build_v22.sh` e `build_v221.sh` descobrem a raiz pelo próprio local; `build_v221.sh` aceita `BASE` e `OUT`. `build_v22.sh` agora **recusa** sobrescrever a V22 existente sem `FORCE=1`.
- **Teste de portabilidade:** copiei scripts + V22 para `/tmp/portavel`, rodei `./build_v221.sh` (HTML byte a byte igual) e os bots por caminho relativo e por caminho absoluto a partir de outro diretório. Nenhuma ocorrência de `/home/claude` resta nos scripts.

## 5. Achado extra: reprodutibilidade das sementes

Ao tentar validar a recomposição dos bots descobri que **a mesma semente não dava a mesma partida**. Isso afeta a afirmação do relatório da V22 de que v21 e v22 foram comparadas "com as mesmas sementes".

Causas encontradas e corrigidas **no harness** (`tests/bot.js`):
1. O áudio sintetiza buffers com `Math.random` na primeira vez que cada som toca, consumindo o fluxo semeado. Agora o áudio vira no-op durante a simulação.
2. Campos que o jogo não zera em `startNewRun` e que vazavam entre partidas: `time`, `autoChargeT` (carga do latido, que muda quem dá crítico), `chargeTimer`, `joyX/joyY`, `hitStopTimer`, `shakeTrauma`, `enemyHash`.
3. A primeira partida após carregar a página diferia das seguintes. Agora há um descarte de aquecimento (`warmup`).

**O que ficou:** ainda existe variação entre históricos de execução diferentes (a mesma semente após partidas diferentes pode divergir depois de alguns minutos de jogo). Não isolei a causa. O que consegui demonstrar:
- repetir **a mesma sequência de partidas** dá resultados **idênticos**, inclusive entre processos (V22 × V22.1: 540/540 partidas idênticas em resultado, onda, abates, dano e petiscos);
- repetir a mesma semente após históricos diferentes pode divergir.

**Consequência prática:** as comparações entre versões deixam de ser "pareadas por semente"; devem ser lidas como amostras com intervalo de confiança. Também por isso a ablação usa n=50 e IC de Wilson.

## 6. Cena de vitória (item 5)

`tests/victory_scene.py`, tempo real, sem o harness de bots (que desliga a cena). 23 verificações em 10 cenários; **22 passam**, 0 erros de JavaScript. Rodado na V22 e na V22.1 com o mesmo resultado.

| Cenário | Verificações |
|---|---|
| Conclusão natural | cena inicia; HUD some; termina sozinha em 8–13 s; tela final 1×; vitória contada 1×; sem segunda chamada; **Continuar** volta ao modo infinito com HUD visível |
| Pular com clique | toque antes de 0,6 s é ignorado; clique no meio encerra mais cedo; tela final 1×, sem resíduos |
| Teclado em rajada | 15 teclas seguidas pulam sem duplicar o fim da partida |
| Redimensionar durante a cena (retrato 390×844) | canvas reajustado; cena conclui |
| Toque real (CDP, mobile) | pula a cena |
| Reentrada | segunda chamada durante a cena chama `done` na hora e não abre outra; a original fecha 1× |
| Cena desligada nas configurações | vai direto para a tela final |
| Fluxo completo | vitória → "Jogar de novo" → segunda vitória dispara a cena de novo → 2 vitórias, 2 fins |
| Atalhos (Esc, P, R, Enter, M, Tab) | estado permanece correto |
| **Reinício forçado com a cena ativa (K)** | a cena limpa o próprio estado, **mas a tela final da vitória anterior abre por cima da nova partida** — **falha conhecida** |

A falha (K) exige chamar `startNewRun()` com a cena rodando; a cena cobre os controles, então não é alcançável pela interface hoje. Fica registrada para quando houver outro caminho de reinício (por exemplo, um atalho).
Observação de método: o primeiro teste de "Continuar" falhou por **artefato do teste** (eu pulava a introdução do chefe sem fechá-la, e a classe `boss-intro` deixava o HUD invisível). Corrigi o teste chamando `hideBossIntro()`. Não é defeito do jogo. O teste de regressão antigo usa o mesmo atalho e hoje não detectaria um HUD preso, por isso o novo teste confere a opacidade do HUD.

## 7. Saturação da economia (item 6), apenas análise

**Dados** (campanhas de 50 partidas na V22.1, bot que compra o item mais barato possível a cada partida, 3 níveis de habilidade):

| | iniciante | adaptativo | avançado |
|---|---|---|---|
| Partida em que 90 % do catálogo aberto está comprado | 8 | 9 | 8 |
| Partida em que os 35 níveis de upgrade estão completos | 10 | 10 | 9 |
| Vitórias nas partidas 1–10 / 11–20 / 21–50 | 70 / 100 / 100 % | 80 / 100 / 100 % | 100 / 100 / 100 % |
| Renda média por partida após a 10ª | 2.747 | 2.730 | 2.760 |
| Itens comprados ao final (de 23) | 18 | 18 | 20 |

Catálogo (lido do jogo): upgrades 15.290, itens abertos 7.700 (15 itens), itens trancados por meta 8.750 (8 itens); total 31.740. **Comprável sem metas: 22.990.**

**Diagnóstico.** Há dois problemas ligados, mas distintos:
1. **Esgotamento de sumidouros:** depois de ~10 partidas de bot, a renda (~2,7 mil por partida) não tem destino. Em 50 partidas, ~110 mil petiscos ficam sem uso.
2. **Inflação de poder:** com 35 níveis comprados, os três bots passam a vencer 100 %, ou seja, **a progressão permanente passa por cima da IA**. Isso é mais grave que o item 1, porque anula o ganho de dificuldade comportamental da V22.

**Estimativa para humanos (extrapolação, não medida):** com renda média de 2.384 por vitória e 1.226 por derrota nos dados dos bots, e sem contar o efeito do "Faro de Petiscos" (que acelera), o catálogo aberto se esgotaria em ~11 partidas com 80 % de vitórias, ~13 com 50 %, ~15 com 30 % e ~17 com 10 %. Ou seja, mesmo um jogador fraco esgota o catálogo aberto em menos de 20 partidas.

**Alternativas (nenhuma implementada):**

| Opção | O que resolve | Risco | Compatível com as restrições do projeto? |
|---|---|---|---|
| A. **Desafios opt-in com mutadores de comportamento** (ex.: inimigos com investida dupla, chefe sem janela de atordoamento), com recompensa de petiscos maior | Inflação de poder; dá destino à habilidade | Se virarem só "mais vida/dano", viram dificuldade por número | Sim, se forem mutadores de comportamento |
| B. **Mais itens trancados por meta** (hoje 8 de 23) | Retenção sem gasto; já provou funcionar como estrutura | Metas mal escolhidas viram grind | Sim |
| C. **Troca de poder por escolha**: reduzir os 35 níveis lineares para menos níveis + escolhas excludentes (loadouts) | Inflação de poder na raiz | Reescreve a progressão; exige migração de save | Sim, com migração |
| D. **Sumidouro cosmético repetível** (variações de pelagem/rastro, só visuais) | Esgotamento de sumidouros | Empurra para grind se for caro demais | Sim se o preço for moderado e sem aleatoriedade paga |
| E. **Desafio diário/semanal local** (semente fixa por data, recompensa de petisco fixa) | Retorno recorrente sem servidor | Depende do relógio do aparelho | Sim, sem monetização |
| F. **Reduzir a renda depois de esgotar a loja** | Esgotamento | Punitivo e invisível | **Não recomendo** |

**Recomendação (a validar com jogadores):** tratar primeiro o problema 2 (A ou C), porque os sumidouros de D e E só adiam a saturação se o jogo continuar fácil demais. B é barato e pode entrar junto.

## 8. Contrato de renderização (item 7)

Nenhuma linha de `Renderer.drawSimba`, `SimbaFX.draw` ou `SimbaRig` foi alterada. `tests/drawsimba_contract.py` compara V22 e V22.1 e intercepta as chamadas reais durante partida e cena de vitória:
- corpo de `Renderer.drawSimba` e de `SimbaFX.draw` **idêntico** (comparação do texto da função);
- assinatura de 5 parâmetros (`ctx, x, y, rig, opts`);
- mesmo número de pontos de chamada no código;
- todas as chamadas reais (>50 interceptadas) trazem canvas 2D, `x`/`y` finitos, `rig` com `update` e as 9 chaves obrigatórias de `opts` (`charDef, accessoryId, aimAngle, vx, vy, furyActive, invulnTimer, chargePct, time`);
- o caminho com `USE_SIMBA_FX` ligado e desligado aceita o mesmo contrato.
**9/9.** Para integrar os sprites da Simba Art Factory, o ponto de entrada continua sendo `SimbaFX.draw` (usado quando `SimbaFX.ready`), com a mesma assinatura. Não toquei na identidade visual.

## 9. Comparação v21 × v22 × v22.1 (item 8)

60 partidas por estratégia (540 por versão), sementes 8000–8059, harness corrigido. IC 95 % de Wilson em n=60 vai de ±8 a ±13 pontos para taxas intermediárias.

| Estratégia | v21 vit% | v22 vit% | v22.1 vit% | v21 dano | v22 dano | v22.1 dano | v21 petiscos/partida | v22 | v22.1 |
|---|---|---|---|---|---|---|---|---|---|
| still | 0 | 0 | 0 | 110 | 108 | 108 | 34 | 17 | 17 |
| circular | **60,0** | **31,7** | **31,7** | 759 | 1.321 | 1.321 | 27.767 | 1.312 | 1.312 |
| random | 0 | 0 | 0 | 539 | 508 | 508 | 6.855 | 365 | 365 |
| beginner | 6,7 | 6,7 | 6,7 | 710 | 613 | 613 | 20.983 | 993 | 993 |
| adaptive | 6,7 | 6,7 | 6,7 | 408 | 471 | 471 | 33.950 | 1.464 | 1.464 |
| advanced | **91,7** | **88,3** | **88,3** | 201 | 217 | 217 | 43.225 | 2.263 | 2.263 |
| offensive | 0 | 0 | 0 | 592 | 429 | 429 | 21.542 | 753 | 753 |
| defensive | 15,0 | 13,3 | 13,3 | 1.156 | 1.184 | 1.184 | 30.708 | 1.548 | 1.548 |
| buildrandom | 6,7 | 6,7 | 6,7 | 424 | 516 | 516 | 32.800 | 1.553 | 1.553 |

- **V22 × V22.1: idênticas** em 540/540 partidas (resultado, onda, abates, dano, petiscos). Isso confirma que a V22.1 não mudou o jogo; só a telemetria.
- **Circular:** 60 % → 31,7 %, queda de 28 pontos. A leitura do relatório V22 (73,3 → 26,7) usou outra amostra e o harness antigo. A tendência se mantém, mas **a queda real é ~28 pontos, não ~47**.
- **Avançado:** 91,7 → 88,3, dentro do ruído. A diferença circular × avançado foi de ~32 para ~57 pontos.
- **Petiscos por partida:** de ~20–43 mil para ~0,4–2,3 mil. Esta é a mudança mais robusta.
- **Correção ao relatório V22:** ali, "adaptativo 0 %" e "iniciante 10 %" eram ruído de amostra pequena; com n=60 ambos dão 6,7 %.

**Outras verificações reexecutadas na V22.1:** regressão funcional 35/35, 0 erros JS; migração de save v21 → v22.1 OK (moedas, upgrades, itens preservados; campos novos criados com padrão); campanhas de 50 partidas (3 bots) sem erros.

## 10. Problemas conhecidos e limites

1. **Reprodutibilidade parcial** (seção 5): sementes reproduzem apenas quando a sequência inteira se repete; causa residual não isolada.
2. **Inflação de poder:** com os upgrades completos os bots vencem 100 % (seção 7).
3. **Cena de vitória (K):** reinício forçado com a cena ativa abre a tela final antiga sobre a nova partida. Inalcançável pela interface atual.
4. **Rótulo cru "ciclone"** no texto de dano. Falta uma linha em `BALANCE.HURT_LABELS`.
5. **Regressão antiga** (`regress.py`) pula a cena de vitória e a introdução do chefe com atalhos; por isso não pega problemas dessas telas. A cobertura nova está em `victory_scene.py`.
6. **Bots ≠ humanos.** O adaptativo quase não usa o dash, então não representa um jogador intermediário. Nada aqui mede diversão ou retenção.
7. **Não testado:** áudio ouvido, toque físico em celular real, GPU, desempenho em aparelho fraco.
8. **P2 da V22** (nova arte, ícones, cartas) segue incompleto e fora desta etapa.

## 11. Arquivos e reprodução

`tests/README.md` lista os comandos. Resumo:
```
./build_v221.sh                                   # V22 -> V22.1 (a V22 não é alterada)
python3 tests/run_bots.py --file simba_colosso_v221.html --strats circular,advanced --n 60 --seed0 8000 --out results/v221/x.json
python3 tests/run_campaign.py --file simba_colosso_v221.html --strat advanced --seed 7 --n 50 --chunk 10 --out results/v221/c.json
python3 tests/run_bots.py --file simba_colosso_v221.html --strats abl:A:,abl:V:,abl:boss=V,abl:V:dash=A --n 50 --seed0 6000 --out results/v221/abl.json
python3 tests/regress.py simba_colosso_v221.html results/v221/regress.json
python3 tests/victory_scene.py simba_colosso_v221.html results/v221/victory_scene.json
python3 tests/drawsimba_contract.py simba_colosso_v22.html simba_colosso_v221.html results/v221/drawsimba_contract.json
python3 tests/make_metrics_v221.py                # gera V221_METRICS.json
```
Nomes de estratégia de ablação: `abl:<componente>=V` parte do adaptativo e troca o componente; `abl:V:<componente>=A` parte do avançado. Componentes: `threat, arc, proj, collect, boss, dash, fury, bossPos, bossSide, dashRoll, dashInc, dashBoss`.
