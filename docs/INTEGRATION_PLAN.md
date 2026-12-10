# INTEGRATION_PLAN.md — integrar os sprites da Simba Art Factory sem perder as mecânicas

**Status:** plano. Nada disto foi implementado e nenhum asset da fábrica estava disponível quando este pacote foi montado. Tudo que depende do conteúdo real da fábrica está marcado **A CONFIRMAR** e deve ser resolvido no **Passo 0**.

## 0. O que se sabe e o que não se sabe
**Dito pelo usuário:** modelo 3D do Simba aprovado; rigging concluído; **15 animações**; **1.192 exposições de sprites em 8 direções**; produzido no Blender (Simba Art Factory), com a produção artística conduzida separadamente pelo Antigravity.
**Inferência (A CONFIRMAR):** 1.192 = 8 × 149 → 149 quadros por direção, ≈ 9,9 por animação.
**Desconhecido:** nomes e durações das 15 animações, fps, tamanho de cada quadro, formato (PNG sequência, atlas, JSON de manifesto), pivô/âncoras, se o rabo/orelhas já estão assados no sprite, se há canal de sombra separado, paleta/cores para as 5 skins, se acessórios estão separados.

## 1. Princípios (não negociáveis)
1. **O sprite substitui apenas o desenho do corpo.** Simulação, hitbox (`r = 17`), âncoras de disparo, dano, esquiva, Fúria, câmera: **intocados**.
2. **Contrato de `Renderer.drawSimba(ctx, x, y, rig, opts)` preservado** (assinatura, chaves de `opts`, comportamento de `scale`). Chaves novas só podem ser **opcionais**.
3. **A identidade do Simba não muda** (branco/creme, pelo longo, orelhas grandes, magrinho). O modelo aprovado manda; o jogo consome.
4. **Fallback sempre vivo:** `sprites → SimbaFX → desenho legado`, cada degrau com seu kill-switch.
5. **Critério de aceite fundamental: a simulação não muda.** Desenhar não pode alterar nenhum resultado. A suíte de bots deve dar resultados **idênticos** aos da V22.1 (540/540), porque o harness roda sem render e `Math.random` não pode ser consumido por código novo de desenho que rode durante a simulação.
6. **Aprovação visual antes de integrar** (padrão do usuário): primeiro uma página "atual × novo", depois a integração.

## 2. Passo 0 — ler o manifesto (obrigatório antes de qualquer código)
Pergunte ao usuário o caminho da pasta de saída da fábrica e leia, **sem alterar**:
- manifesto (JSON/CSV) e estrutura de pastas;
- lista das 15 animações: nome, nº de quadros, fps, loop/one-shot, por direção;
- dimensões do quadro, pivô, offsets, padding, canal alfa, fundo;
- ordem/nomes das 8 direções (que ângulo cada uma cobre; a ordem horária/anti-horária);
- se o rabo, as orelhas e a capa estão no sprite;
- se há versões por skin (5 personagens) e por acessório (5 + nenhum);
- peso total em disco.
Gere um **relatório curto de inventário** (tabela) e **valide 1.192**: quantas exposições por animação e por direção, se alguma direção tem menos quadros. Publique o inventário antes de seguir.

## 3. Ponto em aberto: HTML único × volume de sprites
A restrição "HTML único, sem dependências, offline" convive mal com 1.192 quadros. Cálculo de ordem de grandeza (`[cálculo]`, sem os assets reais):
- Memória decodificada = N × L × A × 4 bytes. Para L = A = 128: 1.192 × 128 × 128 × 4 ≈ **78 MB**; para 96: ≈ 44 MB; para 160: ≈ 122 MB. Carregar tudo de uma vez é pesado em celular.
- Tamanho em arquivo: o jogo inteiro tem hoje **673 KB**. Mesmo a ~10 KB por quadro, 1.192 quadros dão ~12 MB, ~18× o jogo atual.

Opções (não escolha sozinho; leve ao usuário com números do Passo 0):
| Opção | Como | Prós | Contras |
|---|---|---|---|
| **A. Embutir no HTML** um atlas reduzido (base64 WebP/PNG) só com o essencial | Orçamento sugerido: ≤ 2–3 MB para o jogador; reduzir tamanho de quadro, usar 5 direções + espelhar para 8, cortar quadros intermediários, quantizar | Mantém "HTML único" | Pode não caber tudo; qualidade reduzida |
| **B. Atlas ao lado do HTML** (pasta `assets/`), carregado sob demanda, **com fallback procedural** se faltar | Qualidade total; lazy por personagem | Quebra "arquivo único" | Distribuição e `file://` (cuidado com CORS ao ler imagens; `drawImage` funciona, `getImageData` pode falhar) |
| **C. Híbrida:** núcleo embutido (idle, andar, dash, hurt, bark) + extras opcionais fora do arquivo | Equilíbrio | Duas rotas para testar | Complexidade |
**Recomendação provisória:** A ou C, decidida com os tamanhos reais. Em qualquer opção, **nunca** deixe o jogo sem Simba se o asset faltar: cair em `SimbaFX`.

## 4. Mapeamento animação → estado do jogo (PROPOSTA; nomes A CONFIRMAR)
O desenho recebe só `opts`. Estados deriváveis hoje **sem tocar no motor**:
| Estado de jogo | Como detectar a partir de `opts`/`rig` | Animação provável |
|---|---|---|
| Parado | `hypot(vx,vy) ≤ 15` | idle (o `time` conduz o laço) |
| Andando | `hypot(vx,vy) > 15`; velocidade de passada ∝ `speed` (hoje `rig.gait += dt × (8 + 0,032·speed)`) | walk/run (escolher por faixa de velocidade) |
| Dash | **não derivável** de `opts` (a velocidade do dash é ~3,1× a normal e dura 0,20 s) | dash — precisa de chave opcional |
| Dano | `invulnTimer > 0` (mas também é verdade após dash e Fúria) | hurt — precisa de chave opcional para distinguir |
| Latido | `rig.barkOpen` (0–1,25, decai 5,2/s) existe no rig | bark |
| Carga | `chargePct` (0–1) | charge/anticipation |
| Fúria | `furyActive` | fury (loop) |
| Esquiva perfeita | `dodgeSpark > 0` (0,28 s) | pode ficar só como overlay procedural |
| Vitória | só na cena de vitória (`scale 2,7`) | victory/celebrate — chamado pela cena, não pelo motor |
| Morte | o motor chama `finishRun('GAMEOVER')` e a tela final cobre | death — ver nota |
**Chaves opcionais propostas para `opts` (retrocompatíveis):** `dashActive` (bool), `hurtTimer` (s desde o último golpe), `pose` (string: `'victory' | 'idle' | …` para cenas), `anim` (override). Se ausentes, o desenho se comporta como hoje. Alterar `GameEngine.render` para passá-las é uma **mudança mínima e opcional**, a ser feita só depois do aceite visual.
**Nota sobre morte:** hoje não há animação de morte do Simba (a tela final aparece direto). Se a fábrica tem "death", isso é **funcionalidade nova** → proponha ao usuário; não inclua por conta própria.
As 15 animações da fábrica podem **não** casar 1:1 com esses estados. O Passo 0 decide; mapeie o que casa e liste o resto como "não usado".

## 5. Direções (8) × o que o jogo faz hoje
Hoje o corpo só tem **2 direções**: `dir = cos(aimAngle) ≥ 0 ? 1 : −1` (esquerda/direita). A passada vem da velocidade. Com 8 direções é preciso decidir **qual ângulo escolhe o sprite**:
- **Opção 1 — mira:** segue `aimAngle`. Prós: coerente com o latido/laser; contras: com mira automática o sprite "vira" para cada alvo novo (pode tremer).
- **Opção 2 — movimento:** segue `atan2(vy,vx)` quando `speed > 15`, e a mira só quando parado. Prós: caminhada natural; contras: o sprite olha para onde anda, não para onde atira.
- **Opção 3 — mista (provável melhor):** corpo pelo movimento; cabeça/latido pela mira via overlay ou animação de latido; com **histerese** (só troca de direção se o ângulo passar ~ ±30° do setor atual por ~80–120 ms) para evitar tremor.
É uma decisão de feel: **mostre ao usuário** variantes lado a lado e escolha por teste de mão. Garanta que a direção 0 coincida com o lado "direita" atual (`dir = 1`) quando só houver 2 lados.
Em **toque** com mira automática o ângulo muda rápido; teste especificamente.

## 6. Pivô, escala e âncoras (o que mais costuma dar errado)
- O sprite deve ficar centrado de modo que o **pivô lógico (centro do corpo) caia em `(x, y)`** e os **pés em ≈ `y + 15·scale`** (onde está a sombra de contato hoje).
- Tamanho-alvo: hitbox `r = 17`; o corpo do `SimbaFX` é desenhado em torno de `(x, y)` com patas em `y + ~15` e plumas (rabo/orelhas) saindo a ~13 px do centro (estimativa pela geometria do código, **não medida**). Meça o desenho atual e case a altura do sprite com ele (compare por captura). **Não** aumente o Simba por estética: aumenta a hitbox percebida e muda o feel.
- Âncoras que **não mudam**: origem do latido (+16 px na mira), origem do laser (`y − 12`), textos flutuantes (`y − 12…−42`), anel de carga (`y + 6`, raio 26·scale), aura da Fúria (`y − 6`). Verifique que o sprite parece "disparar" dessas posições.
- `scale` vale 1 (jogo), 1,18 (Fúria), 2,7 (vitória) e valores variáveis (loja, retrato 42×54, história). O atlas precisa ficar nítido em todos: escolha a resolução-base para o **maior uso razoável** (vitória) ou gere dois níveis (jogo e vitória).
- `dpr × camZoom`: o jogo reduz a tela quando `viewW < 720` (`camZoom` 0,62–1). Faça o *bake* por escala efetiva como os outros módulos (`bake(dpr × camZoom)`), ou use `imageSmoothingQuality`.
- **Ordem de camadas:** Simba desenhado depois de inimigos/chefe e antes de orbitais/projéteis. Não mude.
- **Sombra:** hoje é desenhada por `SimbaFX` (elipse em `y + 15·scale`; dourada em Fúria). Se o sprite não traz sombra, mantenha a elipse procedural; se traz, desligue a procedural.

## 7. Variantes: 5 personagens × 6 acessórios × Fúria
Combinatória bruta = 5 × 6 = 30 combinações × 1.192 quadros: inviável como sprites pré-renderizados. Estratégia recomendada (A CONFIRMAR com a fábrica):
1. **Sprite-base do Simba Clássico** (modelo aprovado).
2. **Skins por camada/recolor:** Ciborgue (visor ciano no olho esquerdo), Imperador (capa), Ninja (faixa vermelha), Cósmico (aura/estrelas). Capa e faixa já são **cadeias do `SimbaRig`** desenhadas por `plume()`; manter como camada procedural **atrás** do sprite. Visor, coroa e aura podem ser overlays ancorados por quadro (se a fábrica entregar âncora de cabeça) ou camadas extras.
3. **Acessórios** (óculos, lacinho, chapéu de mago, auréola, asas): como camadas separadas com âncora de cabeça/costas **por quadro e direção**. Sem âncoras por quadro, os acessórios "flutuam". Se a fábrica não entrega, **manter os acessórios procedurais atuais** (`SimbaFX`) em cima do sprite e aceitar desalinhamento mínimo, ou pedir âncoras à fábrica.
4. **Fúria:** manter a **aura e o tremor procedurais** (`furyActive`) ao redor do sprite; trocar o corpo por uma animação de Fúria só se existir.
5. **Overlays que ficam procedurais:** anel de carga, aura da Fúria, faísca de esquiva perfeita (`dodgeSpark`), piscar de invulnerabilidade (alpha 0,55 a 18 Hz), aura cósmica.
Pergunta para o usuário: quais skins/acessórios ganham arte 3D agora e quais ficam procedurais temporariamente.

## 8. Rig procedural × sprite
`SimbaFX` desenha **rabo e orelhas** a partir das cadeias do `SimbaRig`. Se o sprite já traz rabo/orelhas animados, **desligue as plumas procedurais** do corpo para não duplicar; **mantenha `rig.update`** rodando (outros contextos e a capa dependem dele). O `rig` precisa continuar existindo em todos os contextos (motor, loja, história, retrato, vitória) mesmo que o sprite o ignore.

## 9. Arquitetura sugerida (a implementar só após o Passo 0 e a aprovação)
- **Novo bloco** `<script id="simba-sprites">` (antes de `simba-renderer`), expondo `window.SimbaSprites = { ready, draw(ctx,x,y,rig,opts) → boolean, bake(scale), warm(charId) }`.
- **`Renderer.drawSimba`** passa a tentar, nesta ordem:
  ```
  if (USE_SIMBA_SPRITES !== false && SimbaSprites && SimbaSprites.ready && SimbaSprites.draw(ctx,x,y,rig,opts)) return;
  if (USE_SIMBA_FX !== false && SimbaFX && SimbaFX.ready) return SimbaFX.draw(ctx,x,y,rig,opts);
  /* legado */
  ```
  (`draw` devolve `false` quando falta quadro/personagem → cai no próximo degrau; nunca lança exceção.)
- **Estado de animação por rig:** guarde o estado (animação atual, tempo, direção estabilizada) **no `rig`** (ou num WeakMap por rig), não em global — há vários rigs ao mesmo tempo.
- **Tempo:** avance a animação com `opts.time` (e o `dt` derivado), não com `Date.now()`; as cenas e o jogo têm relógios diferentes e a simulação de testes é determinística.
- **Carregamento:** assíncrono com `ready`; enquanto não pronto, `SimbaFX`. Sem bloquear o início do jogo.
- **Memória:** carregue por **personagem equipado** e descarregue o resto; mantenha uma LRU de quadros decodificados.
- **Flags:** `USE_SIMBA_SPRITES` (novo). Respeitar `reducedFx` onde fizer sentido.
- **Sem `Math.random()`** no desenho do sprite (determinismo dos testes e do A/A).

## 10. Testes e critérios de aceite
Obrigatórios, nesta ordem:
1. `tests/drawsimba_contract.py simba_colosso_v22.html <novo.html>` → 9/9 (ajuste o script se o contrato ganhar chaves **opcionais**; não enfraqueça as verificações das chaves obrigatórias).
2. `tests/regress.py` → 35/35 e `tests/victory_scene.py` → 22/23 (a falha (K) é conhecida; qualquer outra falha é regressão).
3. **A/A de simulação:** `tests/run_bots.py` com as 9 estratégias, n = 60, `--seed0 8000` → resultados **idênticos** aos de `results/v221/bots_v221.json` (540/540), **repetindo a mesma sequência de estratégias, o mesmo n e as mesmas sementes** (a reprodutibilidade só vale para a sequência inteira; ver `KNOWN_ISSUES.md` 2.1). Se divergir, o novo código mexeu na simulação ou consome `Math.random`.
4. **Fallback:** com `USE_SIMBA_SPRITES=false` o canvas deve ficar igual ao da V22.1 (compare capturas ou hash de pixels de quadros fixos).
5. **Visual:** capturas do Simba parado, andando em 8 direções, dash, dano, latido, carga, Fúria e vitória, nos 5 personagens e com/sem acessórios, em `scale` 1, 1,18 e 2,7, em DPR 1 e 2 e em retrato 390×844. Sobreponha a hitbox (r = 17) e os pontos de âncora.
6. **Desempenho:** 60 fps estável com 115 inimigos + chefe (use o contador F3), e memória estável após 10 partidas seguidas.
7. **Saves:** `tests/migrate.py` (nenhum campo de save novo é necessário para sprites; se surgir um, ele entra com padrão).
8. **Pixel-diff por região:** nada fora da caixa do Simba pode mudar.
9. **Aprovação do usuário** da página "atual × novo" **antes** de integrar e depois da integração.

## 11. Fases e *gates*
| Fase | Entrega | Gate |
|---|---|---|
| 0 | Inventário do manifesto + decisão A/B/C do §3 | Usuário escolhe o formato |
| 1 | Página de prova (`*_board.html`) com sprites em 8 direções e animações, lado a lado com o atual | **Aprovação visual** |
| 2 | `SimbaSprites` atrás de flag, só Simba Clássico, sem acessórios, só idle/walk | Testes 1–4 |
| 3 | Dash, dano, latido, carga, Fúria (com chaves opcionais de `opts` se preciso) | Testes 5–6 + aprovação de feel |
| 4 | Skins e acessórios (camadas) | Teste 5 + aprovação |
| 5 | Cena de vitória, loja, HUD, história | `victory_scene.py`, `regress.py` |
| 6 | Entrega como nova versão (`simba_colosso_v23.html` ou nome do usuário) + relatório com evidências | Usuário |

## 12. Riscos principais
1. **Tamanho do HTML** (§3).
2. **Feel:** trocar um desenho 100 % reativo (cadeias verlet) por quadros pré-renderizados pode "endurecer" o movimento; mantenha a reatividade onde der (capa, aura, sombra).
3. **Direção com tremor** (§5).
4. **Acessórios flutuando** sem âncoras (§7).
5. **Nitidez em 2,7×** (cena de vitória) e em telas de alto DPR.
6. **`file://` e imagens:** `drawImage` funciona, mas `getImageData` em imagem local pode ser bloqueado; evite ler pixels em tempo de execução.
7. **Identidade:** qualquer "correção" estética de proporção é decisão do usuário/fábrica, não do jogo.

## 13. O que NÃO fazer
- Não renomear nem remover `Renderer.drawSimba`, `SimbaFX.draw`, `SimbaRig`, `window.__SIMBA_GAME__`.
- Não alterar `r = 17`, âncoras de disparo, sombra de contato ou ordem de camadas.
- Não redesenhar o Simba nem "melhorar" o modelo aprovado.
- Não introduzir `Math.random()` no desenho.
- Não adicionar morte/animações novas como mecânica sem pedido do usuário.
- Não carregar tudo na memória de uma vez.
- Não sobrescrever a V22 nem a V22.1.
