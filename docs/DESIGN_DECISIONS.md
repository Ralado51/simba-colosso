# DESIGN_DECISIONS.md — decisões anteriores e suas justificativas

Formato: **Decisão** · *Por quê* · Evidência · Origem · Quando reabrir.
Origens: `[usuário]` (afirmado pelo usuário), `[doc V22]`, `[V22.1]` (relatório e dados da V22.1), `[código]` (comentário ou comportamento no código), `[inferência]` (minha, sem confirmação).
**Lacuna honesta:** justificativas anteriores à V22 que só existiam nas conversas de desenvolvimento não foram recuperáveis (ver `GAME_CONTEXT.md` §0). Quando só se conhece a decisão e não o motivo, está escrito.

---
## A. Produto e conteúdo
**A1. Um chefe por onda da Sala (9 chefes).** *Por quê:* cada onda precisa de um clímax próprio e temático da casa (faxineira varrendo e soltando poeira, Chinelada soltando chinelos). Evidência: `BossRoster.WAVES`. `[usuário]` Reabrir: ao criar novas arenas (cada uma precisará de elenco próprio).

**A2. A Aranha do Canto é o chefe final (onda 9).** *Por quê:* o usuário escolheu. `[usuário]` Código: `killBoss` dispara a vitória quando `wave ≥ 9`. A conquista `victory` aceita `aranha` **ou** `doutor` (legado).

**A3. Barão Carteiro e Dr. Termômetro ficam fora do jogo.** O Carteiro "não faz parte da Sala" e vai para uma **arena futura**; o Dr. Termômetro é "guardado para depois". `[usuário]` Resquícios: `barao`, `doutor` e o inimigo `carteiro` ainda existem como fallback legado quando `USE_NEW_BOSSES=false`, e a conquista `boss_2` aceita `barao`. **Ponto em aberto:** limpar esse legado só com autorização.

**A4. Tiro automático e mira automática ligados por padrão.** *Por quê:* o mouse do usuário sofre com excesso de cliques. Em toque, `autoAim` também evita exigir mira. `[usuário][código]` O latido automático é "carregado" com **60 % do dano** para não anular o manual.

**A5. Simba magrinho e fiel ao real.** *Por quê:* é o cachorro de verdade do usuário. `[usuário]` Vale para a arte procedural e para os sprites 3D.

**A6. Proposta visual antes de integrar.** O usuário quer ver "atual × novo" numa página de modelos e aprovar antes de qualquer mudança visual entrar no jogo. `[usuário]` (Por isso existem `*_board.html`, `game_sprites.html`, `sala_proposta.html` etc. na pasta antiga.)

**A7. Peso como mecânica.** O empurrão do vento é inversamente proporcional ao peso do personagem (`1,2/peso`). *Por quê:* sustenta a piada "1,2 kg" e dá efeito real à identidade. `[código]`

## B. Economia (V22)
**B1. Reduzir a renda na fonte (moeda de abate 35 % → 4,5 %, elite 24 → 1, baú de chefe 150 → 14).** *Por quê:* em v21 uma partida rendia ~31–42 mil petiscos contra um catálogo de 31.740; a loja esvaziava em **menos de 1 partida**. Causa raiz medida (`coinSrc`): elites (centenas por partida) pagavam 24 + baú de 60. `[doc V22]` Evidência: renda por partida ~31–42 mil → ~0,2–2,4 mil (V22) e 0,4–2,3 mil por partida nas 540 partidas da V22.1.

**B2. Pagamento ao fim da partida (16/onda + 30/chefe + até 100 pelo placar), igual em vitória e derrota.** *Por quê:* dar recompensa percebida desde a 1ª partida (meta: 1º upgrade na 1ª partida) sem premiar só a vitória. `[doc V22]`

**B3. Bônus de vitória 500 / 150.** Antes 1000/1000. *Por quê:* a vitória virou "evento" sem inflar a loja. `[doc V22]`

**B4. Baú de elite continua com chance 1 e valor 1 e **curando 20 PV**.** *Por quê:* ao baixar a chance para 0,3 a cura desapareceu, o bot circular caiu para 0 % de vitórias (morria na onda ~3). Voltar a chance a 1 com valor 1 manteve a cura (20–27 %). **Lição: baú é fonte de cura; mexer nele muda sobrevivência.** `[doc V22]`

**B5. "Faro de Petiscos" +15 % → +8 % por nível; personagem de moedas 1,5× → 1,25×; recompensas de conquistas × 0,5.** *Por quê:* multiplicadores cumulativos davam efeito bola de neve numa renda já controlada. `[doc V22]`

**B6. Pagamento ao fim da partida também no tutorial?** Não: `finishRun` pula o pagamento quando `this.tutorial`. `[código]`

## C. IA e combate (V22)
**C1. Dificuldade por comportamento.** Inimigos passam a **antecipar** (lead) o jogador, flanquear (poeira 50 %), investir com **faixa telegrafada** (roomba, chinelo, gato) e atirar em leque/zonas (meia, secador). *Por quê:* na v21 o bot circular vencia **73,3 %** (hipótese medida), porque todos corriam direto para a posição atual e ficavam em fila; o dano recebido (913/partida) era absorvido por cura e dano em área. `[doc V22]` Observação da V22.1: com o harness corrigido, v21 circular = **60,0 %**, v22 = **31,7 %** (n = 60); a tendência vale, a magnitude real é ~28 pontos, não ~47. `[V22.1]`

**C2. Rampa de antecipação em 3 ondas** (0 → 33 % → 66 % → pleno). *Por quê:* onboarding justo; subir o lead cedo derrubou o iniciante a quase 0 %. `[doc V22]`

**C3. Os valores de lead foram escolhidos por varredura.** Padrão inicial → circular 25 %; meia .6 / secador .55 → circular 30 %; meia .95 / secador .9 / poeira .85 / roomba 1.0 → circular 10 %, avançado 75 %; com baú 1 (final) → circular 20 %, avançado 90 %. Amostras de 20 partidas (±10 pontos). `[doc V22]` **Ponto em aberto:** o alvo era 15–20 % para o circular; ficou em ~27–32 %.

**C4. O círculo continua válido; só deixa de ser dominante.** *Por quê:* punir estratégias "ruins" demais afastaria iniciantes. `[doc V22]`

**C5. Eventos de spawn avisados com "!" no chão.** *Por quê:* variedade posicional sem surpresa injusta (aviso de 1 s). `[doc V22]`

**C6. Chefes: padrões, não vida.** Tiros leves com antecipação, zona de vento quente do Furacão (fase 2), teias da Aranha (−45 % de velocidade); **vida dos chefes não foi aumentada.** *Por quê:* princípio do projeto (profundidade ≠ número). `[doc V22]` Trade-off assumido: chefes continuam curtos (10–20 s para o bot avançado). **Ponto em aberto.**

**C7. "Casca" de dano no chefe e armadura percentual.** *Por quê:* evitar "explodir" o chefe com picos e armadura linear que zerava dano. Já presentes antes da V22 (v19–v21). `[doc V22 baseline]` Motivo detalhado não recuperado.

**C8. Golpe forte que erra abre o chefe (atordoamento + 50 % de dano extra).** *Por quê:* recompensa quem lê o telégrafo. `[código]` Por isso o comportamento de chefe é o maior degrau de habilidade (ver F1).

## D. Metas de longo prazo (V22)
**D1. Itens raros trancados por meta (8 de 23 itens catalogados).** *Por quê:* "a moeda sozinha não compra: o item raro prova domínio"; antes todas as conquistas eram acumulativas e não havia item ligado a feito. `[código][doc V22]`

**D2. Metas de habilidade/estilo:** sem levar golpe em chefes, vitórias repetidas, vitória com ≤ 3 golpes, sem Fúria, com ≤ 3 armas, todas as evoluções, 100 esquivas perfeitas, onda 15 no infinito. *Por quê:* dar objetivos de maestria alternativos ao poder bruto. `[doc V22]`

**D3. Itens que o jogador já possuía continuam possuídos.** *Por quê:* nunca tirar o que o jogador tem. `[doc V22]`

## E. Qualidade de evidência (V22.1)
**E1. Não implementar nada novo e não alterar balanceamento antes de isolar causas.** Escopo da V22.1: apenas estabilização e evidências. `[usuário][V22.1]`

**E2. Telemetria registrada depois do pagamento final.** *Por quê:* na V22 o `Metrics.push` acontecia antes de `awardCoins(payout)` e subestimava os petiscos em ~302 por partida (média). Corrigido; é a única mudança de jogo da V22.1. Evidência: `metrics.coins == coins` em 540/540 partidas (antes 0/540). `[V22.1]`

**E3. `hurtBy` estava vazio por defeito do harness** (o wrapper de `hurtPlayer` perdia o 2º argumento), não do jogo. Corrigido em `tests/bot.js` com `(raw, ...rest)`. Evidência: 540/540 preenchidas (antes 0/270). `[V22.1]`

**E4. Ablação para explicar adaptativo × avançado.** Bots reescritos como 7 componentes combináveis; n = 50 por variante; IC de Wilson; dois lotes independentes. Resultado: **posicionamento + desvio contra chefes** (adaptativo 4–10 % → 60–62 %; avançado 88 % → 28 % sem chefe) e **dash reativo** (→ 54 %; 62 % sem) explicam quase tudo; campo de ameaça, reação a projéteis, coleta e Fúria **não** explicam. O adaptativo dá 0,7 dashes por partida contra 56–61 do avançado. Efeitos se sobrepõem. `[V22.1]` **Decisão derivada:** o 0 % do adaptativo é bot passivo demais, não evidência de um jogo injusto; não rebalancear com base nisso sem dados humanos.

**E5. Reprodutibilidade: mudar o harness, não o jogo.** O áudio sintetiza buffers com `Math.random` e consumia a semente → áudio mudo durante simulação; campos não zerados em `startNewRun` → `resetLeaks()`; 1ª partida diferente → `warmup()`. Resultado: a mesma sequência completa de partidas é reprodutível (V22 × V22.1: 540/540 idênticas); a mesma semente após históricos diferentes ainda pode divergir. `[V22.1]`

**E6. Comparações entre versões como amostras, não pares.** O relatório V22 dizia "mesmas sementes"; isso era inválido. `[V22.1]`

**E7. Campanhas em blocos de 10 partidas por navegador.** *Por quê:* Chromium headless caía com ~30 partidas seguidas. Não se investigou vazamento no jogo. `[V22.1]`

**E8. Cena de vitória testada em tempo real, fora do harness de bots.** O harness desliga a cena. 23 verificações, 22 passam. `[V22.1]`

## F. Achados que orientam decisões futuras (não implementados)
**F1. Há um degrau de habilidade nos chefes** (ler avisos + usar dash). Coerente com "profundidade, não stat", mas **não há dado humano** para dizer se é justo. `[V22.1]`

**F2. A progressão permanente passa por cima da IA.** Com 35 níveis comprados (≈ 9–10 partidas de bot que compra tudo), os três bots vencem 100 %. É o problema mais grave de equilíbrio hoje, mais que o esgotamento de sumidouros. `[V22.1]`

**F3. Saturação da economia (análise).** 90 % do catálogo aberto comprado na partida 8–9; upgrades completos na 9–10; renda média após a 10ª partida ≈ 2,7 mil sem destino (≈ 110 mil em 50 partidas). Catálogo comprável sem metas: **22.990**; com metas **31.740** (upgrades 15.290, itens abertos 7.700, itens trancados 8.750). Extrapolação (não medida) para humanos: 11–17 partidas conforme a taxa de vitória. `[V22.1]`

**F4. Alternativas propostas para a saturação (nenhuma implementada):** (A) desafios opt-in com **mutadores de comportamento**; (B) mais itens trancados por meta; (C) trocar parte dos 35 níveis lineares por escolhas excludentes (exige migração de save); (D) sumidouro cosmético repetível e barato; (E) desafio diário/semanal local com semente fixa; (F) reduzir renda após esgotar a loja — **não recomendado**. Recomendação do relatório: tratar F2 primeiro (A ou C), B junto. `[V22.1]`

**F5. Danos dominantes para circular/defensivo:** "Bola de pelo" (~540–555 por partida) e "Vento quente". Confirma, com dado, que o ataque à distância é o que pune quem não desvia. `[V22.1]`

## G. Decisões de método/engenharia
**G1. Kill-switches `USE_*` para cada mudança grande.** *Por quê:* A/B no mesmo arquivo e rollback imediato. `[código]`
**G2. HTML único e sem dependências.** *Por quê:* distribuição trivial e jogo offline; restrição declarada do projeto. Conflito com o volume dos sprites novos em `INTEGRATION_PLAN.md` §3. `[usuário][código]`
**G3. Arte procedural + *bake* por escala.** *Por quê:* nitidez em qualquer DPR/zoom sem arquivos. `[código]` (motivo histórico exato não recuperado.)
**G4. Build reproduzível (`build_v22.sh`, `build_v221.sh`) com recusa de sobrescrever a V22.** *Por quê:* a V22 é o artefato entregue. `[V22.1]`
**G5. Caminhos relativos e parametrizáveis (`SIMBA_ROOT`, `SIMBA_RESULTS`).** *Por quê:* o pacote de testes tinha caminhos absolutos; foi pedido na V22.1 e validado copiando tudo para outra pasta. `[V22.1]`
**G6. Contrato de `Renderer.drawSimba` preservado e testado** (assinatura, corpo, chaves de `opts` em chamadas reais), para permitir a integração futura dos sprites. `[usuário][V22.1]`

## H. Conceito do personagem (10/12/2026)
- **Decisão (afirmada pelo usuário):** o Simba deve mostrar fragilidade diante dos desafios; ele é frágil e fofo. O usuário diz que se enganou com a ideia da origem da criação (um Simba feroz).
- **Evidência:** mensagem do usuário em 10/12/2026, com duas propostas da Art Studio como direção visual: `03_stylized_3d` (3D estilizado) e `06_anime_chibi` (chibi).
- **Ponto em aberto:** impacto na 07A (olhar sério e sobrancelha franzida), nas expressões de "Fúria de 1,2 kg" e "Ataque Colossal", no nome "Colosso" e na mecânica de Fúria (`furyActive`). Qualquer mudança visual passa por proposta "atual × novo" com aprovação.
