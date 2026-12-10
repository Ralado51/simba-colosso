# ARCHITECTURE.md — arquitetura técnica da V22.1

`[código]` = lido em `simba_colosso_v221.html` (14.098 linhas, 673.098 bytes). Números de linha são da V22.1 e servem de guia, não de contrato.

## 1. Visão geral
- **Um arquivo HTML** com CSS, markup das telas e **18 blocos `<script>`** (cada um com `id="simba-…"`) executados em ordem no mesmo escopo global. Cada bloco é uma IIFE ou um bloco `'use strict'` que publica o que precisa em `window` (`BALANCE`, `ECON`, `EnemySprites`, `BossSprites`, `ItemSprites`, `WeaponFX`, `ArenaSala`, `SimbaFX`, `HudFX`, `BossRoster`, `SfxFX`, `GOAL_GATES`…).
- **Sem build de bundler, sem módulos ES, sem rede.** Persistência em `localStorage`. Áudio 100 % sintetizado com Web Audio.
- **O HTML é a fonte de verdade.** Até a V22 ele foi montado por scripts de patch sobre a versão anterior (`build_v22.sh`: `ai_patch.py`, `econ_patch.py`, `goals_patch.py`, `boss_patch.py`, `ui_patch.py`); a V22.1 vem de `v221_patch.py`. Os fragmentos `*.js` na raiz do repositório (`enemy_ai.js`, `boss_roster.js`, `simba_fx.js` etc.) foram insumos desses patches e **não** são mantidos em sincronia. Com acesso a arquivos locais, edite o HTML diretamente (ou crie uma estrutura de fontes nova de propósito; ver §10).

## 2. Ordem dos blocos `<script>` (linhas aproximadas)
| # | id | Linha | Papel |
|---|---|---|---|
| 1 | `simba-balance` | 2677 | `window.BALANCE` (ECON, ECON_V21, AI, SPAWN_EVENTS, HURT_LABELS) e `window.ECON()` |
| 2 | `simba-data` | 2725 | `MathUtil`, `GAME_DATA` (personagens, arenas, músicas, acessórios, rastros, skins, upgrades, armas, passivas, conquistas), `Metrics`, `SaveManager` |
| 3 | `simba-audio` | 3245 | `AudioEngine` (música procedural por faixa, SFX base, `sfx(name)` que delega ao `SfxFX`) |
| 4 | `simba-enemy-sprites` | 3764 | `EnemySprites` — arte procedural dos 6 inimigos, **baked** em folhas (`MAXW = 2048`) por `bake(scale)` |
| 5 | `simba-boss-sprites` | 4237 | `BossSprites` — chefes antigos e FX de morte (`deathFX`) |
| 6 | `simba-item-sprites` | 4683 | `ItemSprites` — props, pickups |
| 7 | `simba-weapon-fx` | 5034 | `WeaponFX` — projéteis, ícones de arma (`iconHTML`, `wfxIcon`) |
| 8 | `simba-arena-sala` | 5280 | `ArenaSala` — arena da Sala (piso, rodapé, pés de sofá), 1 chão baked + objetos posicionados |
| 9 | `simba-fx` | 5649 | **`SimbaFX`** — desenho procedural do Simba (a remodelagem). `SimbaFX.draw(ctx,x,y,rig,opts)` |
| 10 | `simba-hud-fx` | 5994 | `HudFX` — peças do HUD |
| 11 | `simba-boss-roster` | 6325 | `BossRoster` — `CFG`, `WAVES`, `TELE`, desenho dos 9 chefes e de seus projéteis |
| 12 | `simba-goals` | 6519 | Metas novas (`GOALS`) e `GOAL_GATES` |
| 13 | `simba-renderer` | 6555 | `SimbaRig`, `ArenaAssets`, **`Renderer`** (`drawArenaWorld`, `drawProp`, `drawPickup`, `drawEnemy`, `drawBoss`, `drawProjectile`, **`drawSimba`**…) |
| 14 | `simba-sfx-fx` | 8302 | `SfxFX` — banco de efeitos sonoros |
| 15 | `simba-engine` | 8538 | `SpatialHash`, **`GameEngine`** (simulação, IA, chefes, render do mundo) |
| 16 | `simba-shop-fx` | 11586 | Previews da loja (usa `Renderer.drawSimba`) |
| 17 | `simba-ui` | 11691 | **`UIController`** (DOM, entrada, telas, cenas), bootstrap |
| 18 | `simba-menu-fx` | 14062 | Efeitos do menu |

`Renderer`, `GameEngine` e `UIController` são `class`/`const` locais de seus blocos; o que cruza blocos vai por `window` ou por escopo compartilhado do documento.

## 3. Bootstrap e loop `[código]`
```
SaveManager (carrega localStorage 'simba_colosso_v1', mergeSafe)
  → AudioEngine(saveMgr)
  → UIController(saveMgr, audio)   // cria o GameEngine com callbacks (cb)
window.__SIMBA_GAME__ = { saveMgr, audio, ui, engine }
requestAnimationFrame(frame): dt = clamp((ts-last)/1000, 0.001, 0.05)
   engine.update(dt); engine.render(); ui.updateShopLoop(dt); ui.updateStoryLoop(dt)
```
- `window.__SIMBA_GAME__` é a **superfície de teste/automação** (os bots e o Playwright dependem dela). Não a remova.
- O passo é **variável** com teto 0,05 s (o jogo; os bots usam 1/30 fixo).
- `GameEngine.update` já limita `dt` a 0,05 e acumula `this.time`.

## 4. `GameEngine` (simulação) `[código]`
- **Estado:** `TITLE | STORY | PLAYING | LEVELUP | PAUSED | SHOP | GAMEOVER | VICTORY`.
- **Entidades** (arrays): `enemies`, `projectiles` (próprios e inimigos, `isEnemy`), `orbitals`, `beams`, `shockwaves`, `particles`, `floatTexts`, `pickups`, `props`, `clones`, `hazards` (zonas quentes, teias), `spawnMarks`. `boss` (singular), `intro` (introdução do chefe).
- **Jogador:** `this.player` (posição, velocidade, `r=17`, PV, armadura, dash, Fúria, armas, passivas, evoluções). `this.rig` = `SimbaRig` (ver §6).
- **Ordem de `update`** (resumo): tutorial/IA do mundo → jogador (`updatePlayer`: timers, movimento, dash, mira, carga do latido, tiro automático, `rig.update`) → armas (`updateWeapons`) → diretor de ondas (`updateWaveDirector`, `aiDirector`) → inimigos (`updateEnemies`) → chefe (`updateBoss`/`updateBossNew`) → projéteis → clones → pickups → efeitos → câmera. Hit-stop pausa a simulação por instantes.
- **Colisão:** círculos; `SpatialHash(96)` para inimigos. Contato inimigo→Simba: `dist < p.r + e.r − 3`.
- **IA V22:** `aiInit/aiLead/aiSteer/aiLunge/aiStartLunge/aiShot/aiStep/updateAIWorld/aiDirector/drawAIWorld` (flag `USE_NEW_AI`). Parâmetros em `BALANCE.AI`.
- **Chefes:** `spawnBoss` → `startBossIntro` → `updateBossIntro` → `endBossIntro` → `updateBoss` (despacha: Ciclone na lógica original, demais em `updateBossNew`) → `bossLight/bossHeavyAct/bossHit/bossShot/bossMinions` → `damageBoss` (casca) → `killBoss`.
- **Ondas:** `getWaveDuration`, `advanceWave`, `spawnEnemyWaveBurst`; vitória em `killBoss` na onda 9.
- **Telemetria:** `finishRun` → pagamento (`awardCoins`) → `checkAchievementsLive` → **`Metrics.push`** (V22.1) → `saveMgr.save()` → cena ou `onRunEnd`.
- **Câmera:** `updateCamera`/`snapCameraToPlayer`/`getCameraSafeInsets`; zoom `camZoom = clamp(viewW/620, 0,62, 1)` quando a largura < 720 px.

### 4.1 Pipeline de render do mundo (`render()`) `[código]`
`ctx.scale(dpr)` → (zoom da introdução do chefe) → `ctx.scale(camZoom)` + `translate(−cam)` → `drawArenaWorld` → props → pickups → shockwaves → clones → inimigos → chefe → **Simba (`Renderer.drawSimba`, com `scale = 1,18` em Fúria)** → orbitais → projéteis → feixes (laser) → partículas → dicas diegéticas da onda 1 → textos flutuantes → fim da câmera → indicadores fora da tela (chefe/baús) → contador F3. A ordem é fixa; o Simba é desenhado **depois** de inimigos e chefe e **antes** de orbitais/projéteis. (`drawAIWorld` — marcas de spawn e zonas quentes — é chamado na linha ~11463, **antes dos inimigos**, como camada de chão.)

## 5. Dados e persistência `[código]`
- `GAME_DATA` é a tabela mestre. `GOAL_GATES` injeta `item.goal` em itens trancados.
- **Save** (`SaveManager`): chave `simba_colosso_v1`, `version: 1`. `createDefault()` define todos os campos; `mergeSafe(parsed)` mescla com os padrões e valida listas de posses. `coins` padrão 150. `stats` guarda totais e metas (`bossNoHit`, `evolved`, `bossesDefeated`, `wins`, `winsLowHit`, `winsNoFury`, `winsMinimal`, `perfectDodges`…). `settings` guarda preferências. **Falha de `localStorage` cai para memória** (`memoryBackup`).
- **Métricas** (`Metrics`): chave `simba_colosso_metrics_v1`, ≤ 200 registros, formato `{t, v:22.1, source, outcome, dur, wave, kills, bossKills, score, coins, payout, victoryBonus, achievements, hits, dmgTaken, hurtBy, fury, weapons, evolutions, char, touch}`.
- Regras de compatibilidade: ver `CLAUDE.md` §4.5.

## 6. Renderização do personagem (o ponto crítico para os sprites)
### 6.1 Cadeia de chamadas
`Renderer.drawSimba(ctx, x, y, rig, opts)` (linha ~7073):
```
if (USE_SIMBA_FX !== false && SimbaFX && SimbaFX.ready) return SimbaFX.draw(ctx, x, y, rig, opts);
/* senão: desenho legado procedural do próprio Renderer */
```
Portanto há **duas implementações procedurais vivas** (SimbaFX e legado) atrás da mesma assinatura. Os sprites da fábrica devem ser uma **terceira camada na frente**, com fallback para as duas.

### 6.2 `opts` (chaves lidas) `[código]`
| Chave | Tipo | Origem no jogo | Uso |
|---|---|---|---|
| `charDef` | objeto de `GAME_DATA.CHARACTERS` | `saveMgr.getChar()` | id, cores do pelo, acento, mods |
| `accessoryId` | string | `data.equippedAccessory` | `none, oculos, laco, mago, aureola, asas` |
| `aimAngle` | rad | `player.aimAngle` | **lado do corpo**: `dir = cos(aim) ≥ 0 ? 1 : −1` (só 2 direções hoje) |
| `vx`, `vy` | px/s | `player.vx/vy` | passada (`speed > 15`) e vento no pelo |
| `furyActive` | bool | `furyActive > 0` | aura, tremor |
| `invulnTimer` | s | `player.invuln` | **piscar** `floor(t×18)%2` com alpha 0,55 |
| `chargePct` | 0–1 | carga do latido manual ou automático | anel de carga ao redor |
| `dodgeSpark` | s (≤ 0,28) | `dodgeSparkTimer` | arco e estrela de esquiva perfeita |
| `time` | s | `engine.time` | animações idle |
| `scale` | número | 1, 1,18 (Fúria), 2,7 (vitória), variável (loja/HUD/história) | escala geral |

### 6.3 `SimbaRig`
Estado físico leve (cadeias verlet): `leftEarPlume`, `rightEarPlume`, `tailChain`, `capeChain`; `gait`, `shiver`, `barkOpen`. `rig.update(dt, x, y, vx, vy, aimAngle, furyActive, time)` roda em `updatePlayer`. `SimbaFX.draw` usa as cadeias para desenhar rabo, orelhas-pluma e capa (Imperador/Ninja). **Cada contexto tem seu próprio rig**: `engine.rig`, `ui.storyRig`, `ui.previewRig`, retrato do HUD, e um `new SimbaRig(0,0)` por cena de vitória.

### 6.4 Locais de chamada (`Renderer.drawSimba`)
1. `GameEngine.render` (11481) — partida; `x,y` = centro do jogador no mundo.
2. `ShopFX` (11600) — preview da loja (`scale` variável).
3. HUD retrato (12297) — `ctx, 42, 54`.
4. Cena de vitória (12595) — `scale: 2.7`, `vs.time`.
5. História/attract (13544, 13658, 13748, 13897) — `storyRig`.
**Qualquer substituição tem que servir em todos, em escalas de ~0,5 a 2,7, com rigs desacoplados do motor.**

### 6.5 Âncoras de jogo ligadas ao corpo `[código]`
- Hitbox `r = 17` centrada em `(x, y)`.
- Sombra de contato em `y + 15·scale`.
- Origem do latido: `+16 px` na direção da mira. Origem do laser: `(x, y − 12)`.
- Popups de dano em `y − 12/−26/−30/−36/−38`; texto de Fúria em `y − 42`.
- Anel de carga centrado em `(x, y + 6)`, raio `26·scale`. Aura da Fúria em `(x, y − 6)`.
- Orelhas em `y − 16`; rabo em `x − 13·dir`; capa em `x − 5·dir, y − 10`.
Ao trocar o desenho, **o pivô do sprite deve cair em `(x, y)` com os pés perto de `y + 15`**, ou todas essas âncoras ficam desalinhadas.

## 7. Assets procedurais e *bake*
`EnemySprites`, `BossSprites`, `ItemSprites`, `WeaponFX` e `ArenaSala` desenham em `canvas` offscreen no carregamento e **rebakeiam em `resize`** com `scale = dpr × camZoom` (ver `GameEngine.resize`). Folhas com largura máx. 2048. Esse é o **precedente arquitetural** para carregar atlas de sprites: baked por escala, desenhados com `drawImage`.

## 8. UI/DOM
`UIController`: `bindDom`, `bindInputs`, telas (`screenTitle, screenShop, screenLevelUp, screenPause, screenEnd, screenStory, screenTutorialSummary`), HUD (`hud*`), controles de toque (`touch*`), HUD portrait (canvas `hudPortrait`), `startVictoryScene`, `showBossIntro/hideBossIntro`, `showEndScreen`, toasts, configurações. Cache de HUD em `hudCache`; `pushHud(force)` limita a taxa.

## 9. Harness de testes (`tests/`)
- `bot.js` — injetado na página: `window.__BOT`, `runOne(name, seed, opts)`, `campaign(...)`, `warmup()`, estratégias fixas e compostas (`abl:`), passo fixo 1/30 s, `Math.random` semeado (mulberry32), áudio mudo, `resetLeaks()`, instrumentação de `hurtPlayer`.
- `common.py` — caminhos (`SIMBA_ROOT`, `SIMBA_RESULTS`), `url()`, `launch()`, `boot()`.
- `regress.py` (35), `victory_scene.py` (23), `drawsimba_contract.py` (9), `migrate.py`, `run_bots.py`, `run_campaign.py`, `sweep.py`, `summarize.py`, `make_metrics*.py`.
- Chromium headless via Playwright (SwiftShader, `--mute-audio`), 2 núcleos; campanhas em blocos de 10 partidas por navegador.
- Os testes **tocam** o jogo por `window.__SIMBA_GAME__` e por IDs do DOM. Renomear IDs ou o objeto quebra a suíte.

## 10. Opções de estrutura para o Claude Code (propostas, não implementadas)
1. **Manter o HTML único como fonte** e editar no lugar (menor risco, é o que as 22 versões fizeram).
2. **Fontes em pastas** (`src/*.js`, `src/styles.css`, `src/index.template.html`) com um script de *build* que gera o HTML único. Ganha navegação e diffs; custo: reescrever o fluxo e provar que o HTML gerado é idêntico ao atual (comparar md5 do resultado com `288181c5…`).
Recomendação: só fazer a 2 se o usuário pedir; em qualquer caso, **o entregável continua sendo um HTML único** (ver `CLAUDE.md` §4).
