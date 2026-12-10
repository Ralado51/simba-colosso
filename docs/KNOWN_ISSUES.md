# KNOWN_ISSUES.md — problemas conhecidos e soluções já tentadas

Legenda de status: **ABERTO** (não corrigido), **MITIGADO** (contornado no harness ou documentado), **CORRIGIDO** (corrigido na V22.1), **NOVO** (achado ao montar este pacote, **não** estava nos relatórios anteriores).
Legenda de evidência: **[medido]** com dados, **[lido]** confirmado só lendo o código, **[afirmado]** dito em documento anterior sem que eu o tenha reproduzido agora.

---
## 1. Balanceamento e economia

### 1.1 Poder permanente passa por cima da IA — ABERTO, prioridade alta
- Com os 35 níveis de upgrade comprados, **os três bots vencem 100 %** (iniciante, adaptativo e avançado nas partidas 11–50). Antes disso: 70/80/100 % nas partidas 1–10. [medido, V22.1]
- Efeito: o ganho de dificuldade por comportamento da V22 evapora após ~10 partidas de bot.
- Tentado: nada (exigiria mudar a progressão; o usuário pediu só análise na V22.1). Alternativas propostas (A–F) em `DESIGN_DECISIONS.md` F4.
- Cuidado: não há dado humano. Humanos podem demorar bem mais que 10 partidas.

### 1.2 Saturação da economia (~10 partidas) — ABERTO
- 90 % do catálogo aberto comprado nas partidas 8–9; renda ≈ 2,7 mil/partida sem destino depois da 10ª. [medido]
- Tentado: nada implementado, por decisão de escopo.

### 1.3 Circular ainda vence ~32 % (alvo 15–20 %) — ABERTO
- V22: 31,7 % (n=60). Elevar mais a antecipação derrubou o iniciante a ~0 %. [medido]
- Tentado: varredura de leads (ver `DESIGN_DECISIONS.md` C3).

### 1.4 Chefes curtos (10–20 s para o bot avançado) — ABERTO
- Decisão consciente: profundidade por padrões, não por vida. [afirmado]

### 1.5 Baús de elite afetam cura, não só renda — MITIGADO (regra de trabalho)
- Reduzir chance de 1 para 0,3 derrubou o circular a 0 % (morria na onda ~3). Mantidos chance 1/valor 1/cura 20. Qualquer ajuste de renda precisa de re-teste de sobrevivência. [medido, V22]

### 1.6 NOVO — Pagamento de fim de partida possivelmente em dobro no modo infinito — ABERTO, **verificar**
- `finishRun` paga `runPayout` **toda vez** que roda, sem guarda de "já pago nesta partida". Ao vencer a onda 9 chama `finishRun('VICTORY')`; "Continuar" (`continueEndless`) mantém a mesma `run`; ao morrer depois, `finishRun('GAMEOVER')` paga **de novo** `16 × min(onda,9) + 30 × chefes + placar`, mais o bônus de vitória já pago. [lido; **não reproduzido em teste**]
- Também gera **dois registros de `Metrics`** para a mesma partida, com `coins` acumulado (`run.coinsEarned`) no segundo.
- Impacto estimado: a ordem de ~500 petiscos extras por morte no infinito (144 + 270 + até 100). **Ponto em aberto:** pode ser intencional ("vencer e continuar" como segunda recompensa). Pergunte ao usuário antes de mexer.
- Como verificar: Playwright, vencer → "Continuar" → morrer, comparando `saveMgr.data.coins` antes e depois.

## 2. Evidência e testes

### 2.1 Reprodutibilidade por semente — MITIGADO
- A mesma semente só reproduz a partida se **a sequência inteira** de partidas se repete. Causas encontradas e tratadas **no harness**: áudio consumia `Math.random`; campos do motor não zerados (`time, autoChargeT, chargeTimer, joyX/joyY, hitStopTimer, shakeTrauma, enemyHash`); 1ª partida diferente (agora `warmup`). Ainda diverge após históricos diferentes (causa residual não isolada). [medido]
- Solução tentada e funcional: A/A idêntico (V22 × V22.1: 540/540). Solução não tentada: zerar esses campos no próprio jogo (é mudança de jogo; pode alterar comportamento — o usuário não pediu).

### 2.2 O motor não zera campos em `startNewRun` — ABERTO (baixo risco)
- Vazamento entre partidas dos campos acima. O mais relevante para jogo real é `autoChargeT` (carga do latido automático): uma nova partida pode começar com carga residual. [lido/medido no harness]

### 2.3 Cena de vitória (K): reinício forçado com a cena ativa — ABERTO, inalcançável pela interface hoje
- `startNewRun()` chamado com a cena rodando limpa o estado da cena, **mas a tela final da vitória anterior abre por cima da nova partida**. É a verificação 22/23 que falha em `tests/victory_scene.py`. [medido]
- Só aparece se surgir outro caminho de reinício (atalho, botão novo).

### 2.4 Regressão antiga é cega a certas telas — MITIGADO
- `tests/regress.py` pula a introdução do chefe e a cena de vitória por atalho; um HUD preso com `boss-intro` não seria detectado. `victory_scene.py` cobre a cena e confere a opacidade do HUD. [medido]

### 2.5 Bots ≠ humanos — ABERTO por natureza
- O bot adaptativo usa 0,7 dashes por partida (o avançado, 56–61): não representa um "jogador intermediário". Taxas de 4–10 % **não** devem ser lidas como as de um humano médio. [medido]
- **Sem teste humano**, sem áudio ouvido, sem toque físico em celular real, sem GPU/aparelho fraco, sem métrica de retenção. [afirmado]

### 2.6 Instabilidade do Chromium em campanhas longas — MITIGADO
- Um navegador estoura em ~30 partidas seguidas. Solução: blocos de 10 (`--chunk`). Não se investigou vazamento no jogo. [afirmado]

### 2.7 Correções aos números do relatório V22 — CORRIGIDO (documento)
- Circular v21 = 60,0 % (não 73,3 %); v22 = 31,7 % (não 26,7 %); adaptativo = 6,7 % (não 0 %); "mesmas sementes" é inválido. Detalhes no relatório V22.1 §9. Não cite os números antigos.

## 3. Conteúdo e consistência

### 3.1 `ciclone` sem rótulo em `BALANCE.HURT_LABELS` — ABERTO (trivial)
- O texto de dano mostra "ciclone" cru. Falta uma linha no objeto `HURT_LABELS`. [lido]

### 3.2 Contagem de metas: "11" nos documentos vs 10 ids no código — ABERTO (conferir)
- `GOALS` tem `nohit_3, nohit_all, win_3, win_10, win_lowhit, win_nofury, win_minimal, evo_all, perfect_100, endless_15`. Os documentos V22 dizem "11 conquistas novas". Ponto em aberto: faltou uma meta ou foi erro de contagem. [lido]

### 3.3 Legado de chefes/inimigos removidos — ABERTO (decisão do usuário)
- `barao`, `doutor`, `carteiro` ainda existem em `advanceWave`, `debugSpawnBossWave`, `spawnEnemyWaveBurst` e nas conquistas `boss_2`/`victory` (fallback com `USE_NEW_BOSSES=false`). [lido] Mantido de propósito (kill-switch).

### 3.4 Itens possuídos no save antigo que agora têm meta continuam possuídos — por decisão (não é defeito). [doc V22]

### 3.5 P2 da V22 incompleto — ABERTO
- Sem nova direção de arte, novos ícones ou redesenho das cartas; emojis antigos no tutorial e nas cartas de nível. Sem som para "sem petiscos". [afirmado]

### 3.6 Reformas de arena e arenas extras — ABERTO
- Só a Sala tem a arte nova (`ArenaSala`). Jardim, Cyberpunk e Palácio usam o desenho procedural do `Renderer`. Carteiro/Dr. Termômetro aguardam arena futura. [lido/usuário]

## 4. Código (observações pequenas, não corrigidas)
- **Embaralhamento enviesado** das cartas de nível: `.sort(() => Math.random() - 0.5)` em `generateDraftCards`. Funciona, mas não é uniforme. [lido]
- **`Metrics.touch`** usa `'ontouchstart' in window`, que é verdadeiro em notebooks híbridos; o dado de "toque" pode ser superestimado. [lido]
- **v19 e v20** são arquivos idênticos (mesmo md5). Sem consequência. [medido]
- **Fragmentos `*.js` e `*_patch.py`** na raiz podem estar defasados em relação ao HTML (só `build_v22.sh` os usa, e foi verificado reproduzir a V22). Tratar o HTML como fonte. [afirmado]
- `README` antigo de testes era da V22; foi atualizado na V22.1 (`tests/README.md`).

## 5. Pontos em aberto de produto (precisam do usuário)
1. Resolver 1.6 (pagamento duplicado no infinito: intencional?).
2. Como tratar 1.1/1.2 (opções A–F).
3. Formato de entrega dos sprites no HTML único (`INTEGRATION_PLAN.md` §3).
4. O que é o "neon" que o usuário usa para alterar o código (afeta o fluxo?).
5. Se o jogo é o participante da game jam SlapJam AI 2.
