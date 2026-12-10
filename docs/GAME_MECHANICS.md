# GAME_MECHANICS.md — mecânicas, regras, controles e combate (V22.1)

Todos os números abaixo foram lidos do código da `simba_colosso_v221.html` (`[código]`) ou dos documentos V22 (`[doc V22]`). Onde há "evolução" ou variação por flag, está dito. Quando o texto da interface contradiz o código, o código vence e há nota.

## 1. Controles
| Ação | Teclado/mouse | Toque |
|---|---|---|
| Mover | WASD ou setas | Joystick virtual (`touchStickArea`) |
| Dash | Espaço, Shift esquerdo ou direito, ou clique com o botão direito | Botão `touchDash` |
| Fúria 1,2 kg | Q ou E | Botão `touchFury` |
| Latido manual | Segurar e soltar o botão do mouse no canvas (carga ≥ 0,52 s = carregado; máx. 0,65 s) | Com mira automática ligada, toque no canvas é ignorado |
| Tiro automático on/off | F | Menu de configurações |
| Mira automática on/off | T | Menu de configurações |
| Pausa | Esc ou P | — |
| Mudo | M | — |
| Cartas de nível | 1, 2, 3; R = reroll | Toque nas cartas |
| Depuração | F3 (mostra debug) | — |
| História | →/Espaço/Enter avança, ← volta, Esc pula | — |
`[código]` (`UIController.bindInputs`). Qualquer tecla ou clique pula a introdução do chefe (após 0,6 s). Tecla M funciona em todas as telas.

**Mira:** com mira automática, mira no inimigo visível mais próximo (≤ 460 px) enquanto o mouse não se mexeu nos últimos 1,4 s; sem alvo, segue o movimento. Com mouse recente ou mira automática desligada, mira no cursor (coordenadas de mundo = tela/zoom + câmera).

**Tiro automático (`autoFire`, padrão ligado):** quando há inimigo visível a ≤ 520 px, "carrega" sozinho 1,0 s e dispara um **latido carregado com 60 % do dano**; depois recua −0,3 s. Foi pedido pelo usuário por causa de problema no mouse. `[código][usuário]`

## 2. Estados do motor
`TITLE | STORY | PLAYING | LEVELUP | PAUSED | SHOP | GAMEOVER | VICTORY` (+ cenas: introdução de chefe, cena de vitória, tutorial, modo "attract" do título). `[código]`

## 3. O Simba (jogador)
- Raio de colisão `r = 17`. Vida base 100. Velocidade base 255 px/s. Arena 2200 × 1500. `[código]`
- `maxHp = 100 + mods.hpBonus + 18 × upg.hp` · `armor = 2 × upg.armor` · `speed = 255 × speedMult × (1 + 0,07 × upg.speed)` · `dashMaxCd = 1,65 × dashCdMult` · revives = upg.revive · rerolls = upg.reroll.
- **Dano recebido** (`hurtPlayer`): com `USE_ARMOR_FIX` (padrão) `dano = máx(2, round(raw × 30 / (30 + armor × 1,5)))`; senão `raw − armor` (mín. 2). Depois do golpe há **0,65 s de invulnerabilidade**. Ignorado durante dash e fora de `PLAYING`.
- **Segunda Chance Fofa:** ao chegar a 0 PV com revive > 0, volta com 60 % PV, 2,2 s de invulnerabilidade e onda de choque.
- **Nível:** XP necessário começa em 52 e vale `round(xp×1,24 + 32)` a cada nível. Bônus por nível: dano +6 % por nível; cadência +3 % por nível (máx. +24 %).
- **Estatísticas calculadas** (`getComputedStats`): dano = personagem × nível × tempero(+15 %/nível) × Fúria(×1,55); área = eco(+14 %/nível) × Fúria(×1,25); cadência = personagem × nível × escova(+12 %) × Fúria(×1,8); velocidade de projétil = mola(+14 %); velocidade = base × café(+10 %) × Fúria(×1,45) × teia(×0,55); recarga do dash × 0,88 por nível de café; ímã = (115 + 38 × ímã de ossos) × (1 + bônus do personagem); crítico = 8 % + 6 % × upg.crit (**100 % em Fúria**).

### 3.1 Dash
- Duração 0,20 s, velocidade = `3,1 × moveSpeed`, direção = movimento (ou mira se parado). Dá **invulnerabilidade 0,24 s**, atravessa vento e o empurrão do Ventilador, cria anel de vento (raio até 88) e partículas do rastro equipado.
- Recarga base 1,65 s (modificada por personagem e por passiva).
- **Ninja:** deixa um **clone explosivo** (0,55 s, dano 38 × dmgMult).
- Conta `totalDashes` (conquista "Patinha Supersônica").

### 3.2 Esquiva perfeita
Dash que acontece (ou está ativo) perto de uma ameaça: cone do Ciclone em preparação; golpe de chefe em windup final (≤ 0,55 s) a ≤ 135 px ou em carga a ≤ 145 px; contato a ≤ 48 px do chefe; projétil inimigo a ≤ 36 px da borda; inimigo em investida a ≤ 70 px; chinelo no fim do aviso a ≤ 165 px; qualquer inimigo a ≤ 28 px da borda. Resultado: **+18 de Fúria** (+24 contra chefe, × multiplicador de Fúria), −0,25 s na recarga do dash, 0,45 s de espera para outra esquiva perfeita, texto "⚡ ESQUIVA!" / "NO LIMITE!". Conta `perfectDodges` (meta "Dançarino do Perigo" = 100).

### 3.3 Fúria 1,2 kg
- Barra 0–100. Ganha: +3,5 por abate comum, +14 por elite (× multiplicador), esquivas perfeitas. **Não carrega enquanto ativa.**
- Ativa com Q/E (ou botão) com barra cheia: dura **6 s**, 0,8 s de invulnerabilidade, apaga projéteis inimigos, empurra e fere (45 × dano) inimigos a ≤ 290 px, **crítico garantido**, escala visual do Simba ×1,18.
- Conta `totalFuryUses` (conquista "Fúria Incontida"; meta "Calma, Simba" exige vitória sem usar).

### 3.4 Latido Sônico (arma base e manual)
`fireManualBark(charged, dmgMul)`: projéteis = (carregado ? 3 : 1) + (lvl ≥ 4 ? 1 : 0) + bônus de projétil; velocidade 620 (760 carregado); raio 14 (22); dano 23 + 6 × lvl (48 carregado); perfura 2 + lvl/2 (6 carregado); vida 0,68 s (0,95 s). A origem do projétil é **16 px à frente do centro do Simba na direção da mira**. `[código]`

## 4. Armas (6) e passivas (6) `[código]`
| Arma | Comportamento | Evolui com | Evolução |
|---|---|---|---|
| Latido Sônico (`latido`) | Onda frontal perfurante. Recarga `máx(0,32, 0,72 − 0,06×lvl)` | Eco do Sofá (`eco`) | **Supernova de 1,2 kg**: 12 ondas radiais a cada 0,55 s |
| Redemoinho de Pelos (`pelos`) | Orbitais: `1+lvl` (máx. 5), raio 64+6·lvl, ticks de 0,25 s por inimigo | Escova Mágica (`escova`) | **Furacão Pelo Longo**: 6 orbitais, raio 96, 32 de dano, **bloqueia projéteis inimigos** |
| Bolinha Quicante (`bolinha`) | Ricocheteia (2+lvl quiques + mola), dano 18+6·lvl, recarga `máx(0,55, 1,35−0,12·lvl)` | Mola de Tênis (`mola`) | **Esfera do Caos Quântico**: 7 quiques, 44 de dano |
| Chuva de Petiscos (`petiscos`) | Ossos em arco, explosão em área (raio 72+10·lvl), 1+lvl/2 por disparo, recarga `máx(0,75, 1,6−0,15·lvl)` | — | — |
| Tremor do Chihuahua (`tremor`) | Pulso sísmico em torno do Simba (raio 120+20·lvl), dano 18+8·lvl, empurra, recarga `máx(0,95, 2,0−0,18·lvl)` | — | — |
| Olhar Pidão Laser (`olhar`) | Raio contra o inimigo de maior vida visível (≤ 520 px), dano 28+10·lvl, origem **12 px acima do centro** | Ímã de Ossos (`ima`) | **Juízo Final do Chihuahua**: 3 alvos, 62 de dano, 0,55 s |

Passivas: Eco do Sofá (+14 % área/alcance), Escova Mágica (+12 % cadência e órbita), Mola de Tênis (+14 % vel. de projétil, +1 quique), Tempero Picante (+15 % dano), Café de Bolso (+10 % velocidade e −12 % tempo de dash), Ímã de Ossos (+30 % raio de coleta). Todas até nível 5. Arma no nível máximo + passiva correspondente em ≥ 1 → carta de **evolução** (sempre aparece primeiro na seleção). Se não há cartas suficientes, entra "Pote de Petiscos & Cura" (+35 HP e +8 petiscos).

## 5. Personagens (5) `[código]`
| Id | Preço | Efeito principal |
|---|---|---|
| Simba Clássico | 0 | +15 % dano |
| Simba Ciborgue | 450 | +25 % cadência, +5 % dano e velocidade, +15 HP, 35 % de chance de faísca (`shockChance`), dash −5 % |
| Simba Imperador | 800 | +25 % petiscos (1,5× se `USE_NEW_ECON=false`), +35 % raio do ímã, +20 HP, +10 % dano, capa (cadeia do rig) |
| Simba Ninja Sombra Branca | 1.100 (**meta `nohit_3`**) | Dash recarrega 45 % mais rápido, +15 % velocidade, clone explosivo, faixa vermelha |
| Simba Cósmico Estelar | 1.800 (**meta `win_3`**) | +1 projétil em todas as armas, +20 % dano, +25 HP, vórtice ao abater elite/chefe |
Todos têm cores próprias (`furMain, furShade, furOutline, eyeColor, accent`). O peso importa para o empurrão do vento.

## 6. Inimigos (6 tipos + chefes) `[código]`
Spawn a cada intervalo `máx(0,42, 0,98 − 0,06·onda)`, em lotes de 2 (onda 1) / 3 (≥ 2) / 4 (≥ 4) / 5 (≥ 7), mínimo ativo `min(44, 7+3·onda)`, **teto de 115 inimigos**. Elite: 9,5 % de chance a partir da onda 2, vida ×2,8, raio ×1,25. Vida = `(base + 9·onda) × (elite ? 2,8 : 1)`; velocidade = `base + min(68, 4,5·onda)`; dano de contato = `10 + 2·onda`.

| Tipo | Aparece | Vida base | Veloc. base | Raio | Comportamento (V22, `USE_NEW_AI`) |
|---|---|---|---|---|---|
| Poeirinha (`poeira`) | onda 1 (2× no sorteio) | 34 | 126 | 15 | Antecipa (lead) o jogador; 50 % de chance de **flanquear**; vem em aglomerados |
| Roomba (`roomba`) | onda 1 | 56 | 148 | 19 | **Investida telegrafada** (aviso 0,55 s, trava 0,16 s, 0,42 s a 390 px/s) a partir da onda 2 |
| Meia Suja (`meia`) | onda 2 | 48 | 104 | 17 | Órbita ~250 px, atira "bola de pelo" com antecipação; **a cada 3º tiro, leque** |
| Chinelo (`chinelo`) | onda 4 | 58 | 156 | 19 | Investida telegrafada (aviso 0,45 s, 0,35 s a 430 px/s, recarga 2,6 s) |
| Secador (`secador`) | onda 5 | 68 | 108 | 20 | Órbita ~210 px, atira "vento quente"; **a cada 2º tiro cria zona quente** (raio 74, atraso 0,95 s, dura 2,6 s, 7 de dano/0,5 s) |
| Gato Persa (`gato`) | onda 7 | 105 | 162 | 23 | Órbita 250 px e **bote** (aviso 0,5 s, 0,32 s a 540 px/s) |
O Carteiro (`carteiro`) existe no código só como fallback se `USE_NEW_BOSSES=false`.

**Rampa de antecipação (onboarding justo):** onda 1 sem lead, onda 2 com 33 %, onda 3 com 66 %, onda 4+ pleno. **Eventos de spawn** marcados com "!" no chão: primeiro aos 11 s; intervalos por onda `[1→0, 2→20 s, 3→16 s, 6→12 s]`; **pinça** (4 poeiras, onda ≥ 3), **à frente** (3 roombas, onda ≥ 2), **anel** (10 poeiras, onda ≥ 5, raio 400).

## 7. Chefes (um por onda da Sala) `[código]`
Oito chefes rodam em `updateBossNew` (flag `USE_NEW_BOSSES`); o **Ciclone** continua na lógica original `updateBoss`. Ciclo: **perseguir → aviso (windup) → ato → (atordoamento se errar o golpe forte) → recuperar**. Golpes alternam leve (0,45 s de aviso, tiro com antecipação) e **forte** (aviso longo, telegrafado no chão). Se o golpe forte erra o jogador, o chefe fica **atordoado ("ABERTURA!") por 1,5 s (1,2 s a Aranha)** e leva **+50 % de dano**. Fase 2 aos 50 % de vida (nunca pulada): velocidade ×1,25, aviso ×0,82, três inimigos extras.

| Onda | Chefe | Vida | Raio | Golpe forte |
|---|---|---|---|---|
| 1 | Bolotão do Pó (Rei da Poeira Debaixo do Sofá) | 600 | 36 | `roll` (linha 420×70) |
| 2 | Dona Cleide (A Faxineira Implacável) | 900 | 38 | `sweep` (cone 1,7 rad, alcance 175) |
| 3 | Ciclone MK-IV (Aspirador Supremo da Sala) | 1.750 | 44 | Usa a **lógica original** (`updateBoss`): estados windup/charge/burst com cone telegrafado (`isPointInBossCone`), não `updateBossNew` |
| 4 | Chinelada (Mãe das Havaianas) | 1.200 | 40 | `slam` (círculo r 100) |
| 5 | Furacão (Ventilador de Pé Turbinado) | 1.500 | 40 | `spin` (anel r 135; puxa o jogador) + **zona de vento quente na fase 2** |
| 6 | Rainha Roomba (Imperatriz do Chão) | 3.300 | 44 | `dash` |
| 7 | Gato Persa Imperial (Rei do Sofá) | 2.000 | 38 | `pounce` |
| 8 | Tevê de Tubo (Canal da Estática) | 2.400 | 42 | `beam` |
| 9 | Aranha do Canto (Rainha das Teias) — **chefe final** | 6.500 | 46 | `drop`; **teias no chão: −45 % de velocidade** |
Tevê e Furacão recuam se o jogador chega a < 240 px. Dano de contato do chefe: 20.

**Casca do chefe (`USE_BOSS_BALANCE`):** "balde" de dano que enche devagar (cap 5 % da vida máxima por balde, recarga 3 %/s; atordoado 14 % e 12 %/s). Excesso é reduzido a 6 %. Impede explodir o chefe com picos de dano.
**Introdução cinematográfica** (`USE_BOSS_INTRO`, configurável): 3,0 s (3,8 s Ciclone/Rainha, 4,8 s Aranha), jogador invulnerável durante e +0,8 s. Pode ser pulada após 0,6 s.
**Modo infinito:** a cada 3ª onda surge "Colosso Infinito" com `4.500 + 950 × onda` de vida, escolhendo o tipo ciclicamente entre os 9 chefes. `[inferência]` A tabela de onda de `advanceWave` ainda tem código legado de `barao`/`doutor` para o caso de `USE_NEW_BOSSES=false`.

## 8. Ondas e ritmo
- Duração: ondas 1–2 = 25 s, 3–5 = 30 s, 6+ = 35 s. Ao zerar o timer, surge o chefe da onda; ao matá-lo, avança para a próxima onda (+ 5 props na arena).
- Chefe ativo: `minionTimer` 5,5 s gera 2 inimigos (se há < 14).
- **Cenário:** props quebráveis (vida `32 + 8·onda`), 16 no início + 5 por onda. Quebrar dá petiscos (`propCoin`).

## 9. Economia `[código][doc V22]`
Petiscos: moeda 2 (4,5 % por abate), elite 50 % 1 moeda + baú de 1 (**cura 20 PV**), props 2+onda (e 1), bônus de limpar onda `8 + 4×(onda−1)`, chefe 4 moedas de 5 + baú de 14.
**Pagamento ao fim da partida** (derrota ou vitória): `16 × min(onda, 9) + 30 × chefes + min(100, ⌊placar/1000⌋ × 1)`, com `winMult = lossMult = 1`.
**Vitória:** bônus de **500** (1ª) e **150** (repetições). Conquistas pagam × 0,5. Moedas coletadas × (personagem) × (1 + 0,08 × Faro de Petiscos). Alvos de calibragem: ≈ 2.350 na 1ª vitória de jogador avançado; ≈ 130–700 numa derrota cedo.
**Placar:** abate comum 25, elite 120, × `1 + min(2, combo × 0,04)`; chefe +1.500. Combo expira em 3,2 s.
Com `USE_NEW_ECON=false`, volta a `ECON_V21` (renda ~30–40 mil por partida: o problema que a V22 resolveu).

## 10. Loja e metas
- **Abas:** Personagens, Cenários, Músicas, Cosméticos (acessórios, rastros de dash, skins de projétil), Upgrades, Conquistas.
- **Upgrades permanentes** (8 upgrades, **35 níveis no total**: 6 × 5 de poder + 2 de revive + 3 de reroll): Pulmões de Titã (+18 PV), Pelo Blindado (+2 armadura), Patinhas Turbo (+7 % vel.), Faro de Petiscos (+8 %), Tremor Crítico (+6 % crit.), Fúria Concentrada (+15 % carga), Segunda Chance Fofa (máx. 2), Reroll da Sorte (máx. 3). Custo = `baseCost + stepCost × nível`.
- **Cenários:** Sala do Sofá Gigante (grátis), Jardim Secreto à Lua Cheia (500), Tapete Cyberpunk 2099 (900), Palácio Celestial (1.500, **meta `victory`**). Só a Sala tem a arte nova (`ArenaSala`); as demais usam o desenho procedural do `Renderer`.
- **Músicas (5):** Valquíria da Sala (grátis), Bossa do 1,2 kg (300), Chihuahua Synthwave 1984 (550), Metal do Pelo Longo (850), Ópera Cósmica do Simba (1.200, **meta `win_nofury`**). Tudo sintetizado (Web Audio), sem arquivos.
- **Acessórios:** Óculos Escuros Thug (200), Lacinho Dourado (250), Chapéu de Mago (450), Auréola de Santo Cão (600, **meta `win_lowhit`**), Asas de Anjo (950, **meta `perfect_100`**).
- **Rastros:** Flocos de Pelo (grátis), Arco-Íris (350), Chamas Azuis (500), Pétalas (650), Estilhaços Glitch (850, **meta `evo_all`**).
- **Skins de projétil:** Ondas Sônicas (grátis), Ossinhos (400), Corações (550), Shurikens Estelares (750, **meta `win_minimal`**).
- **Itens trancados por meta (`GOAL_GATES`):** ninja→`nohit_3`, cósmico→`win_3`, palácio→`victory`, ópera→`win_nofury`, auréola→`win_lowhit`, asas→`perfect_100`, glitch→`evo_all`, shuriken→`win_minimal`. A loja mostra a meta e um cadeado. Quem já possuía o item no save antigo continua possuindo.
- **Conquistas (12 originais + 10 metas novas):** ver `GAME_DATA.ACHIEVEMENTS` e `GOALS`. **Nota:** os documentos V22 falam em "11 conquistas novas"; a lista em `goals_cfg` tem **10 ids** (`nohit_3, nohit_all, win_3, win_10, win_lowhit, win_nofury, win_minimal, evo_all, perfect_100, endless_15`). `victory` é original. Ponto em aberto: conferir se faltou uma ou se o texto contou errado.

## 11. Configurações e acessibilidade (`settings`)
`masterVol, musicVol, sfxVol, muted, shake, autoAim, autoFire, bossIntro, victoryScene, hurtLabels, reducedFx`. **Efeitos reduzidos:** sem hit-stop e menos partículas. **Rótulo de dano** (ex.: "Roomba −12") e **causa da morte** na tela final. **Métricas locais** (`simba_colosso_metrics_v1`, até 200 partidas, só `localStorage`, nada é enviado): exportar/limpar JSON; marca `source: 'human' | 'bot-sim'`.

## 12. Cenas
- **Tutorial:** passos 1 (mover/coletar), 2 (dash + abates), 3 (Fúria). Vida mínima 20 e sem level-up durante o tutorial.
- **Cena de vitória** (`USE_VICTORY_SCENE`, configurável): `startVictoryScene`, T = 8,6 s com atraso de 0,9 s; pular só entre 0,6 s e T−0,7 s (clique ou tecla); desenha o Simba (`Renderer.drawSimba`, escala 2,7) com confete e ossos dourados. Termina chamando `onRunEnd` → tela final.
- **História** e **modo attract** (título) desenham o Simba com `storyRig`.

## 13. Flags (`window.USE_*`) `[código]`
`USE_NEW_ECON, USE_NEW_AI, USE_NEW_GOALS, USE_ARMOR_FIX, USE_BOSS_BALANCE, USE_NEW_BOSSES, USE_BOSS_INTRO, USE_VICTORY_SCENE, USE_SIMBA_FX, USE_ENEMY_SPRITES, USE_BOSS_SPRITES, USE_ITEM_SPRITES, USE_WEAPON_FX, USE_NEW_SALA, USE_NEW_SFX`. `=== false` desliga; indefinido liga. Seguem o padrão "legado de volta ao desligar".
