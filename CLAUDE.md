# CLAUDE.md — SIMBA: Colosso de 1,2 kg

Instruções permanentes para o Claude Code neste projeto. Leia este arquivo inteiro antes de mexer em qualquer coisa, depois leia `HANDOFF.md` (estado atual) e, se for tocar em arte, `INTEGRATION_PLAN.md`.

## 1. O que é o projeto
Jogo survivors-like em **Canvas2D, arquivo HTML único**, com loja, progressão permanente e chefes. O protagonista é o **Simba**, um chihuahua branco/creme de pelo longo que existe de verdade (TikTok @simbameiokilo). O desenvolvedor é **Airton Justino de Oliveira Junior** (analista Salesforce e dev indie, Santo André/SP).

## 2. Versão oficial
- **A versão oficial é a V22.1** (o usuário escreve "V2.2.1"): `simba_colosso_v221.html`, md5 `288181c5ac3b95e801b2c0780c1a421f`.
- A V22 (`simba_colosso_v22.html`, md5 `8823dca2603294eed7fe5466caf73250`) é a base de build e a referência de regressão. **Nunca sobrescreva a V22.**
- A V22.1 difere da V22 em **uma única coisa**: a ordem da telemetria em `finishRun` (o registro agora vem depois do pagamento final). Rodadas idênticas dão resultados idênticos nas duas.
- **V23 (campanha Sala + Jardim):** `simba_colosso_v23_campanha.html`, gerada por `build_v23.py` a partir da V22.1; ver `docs/CAMPAIGN_V23.md`. Não confundir com o `simba_colosso_v23.html` do usuário (sprites, fora do repositório).
- Para a próxima versão, crie **um arquivo novo** (`simba_colosso_v23.html` ou o nome que o usuário escolher). Não edite a V22.1 no lugar: ela é um marco entregue.

## 3. Idioma e estilo
- Converse e escreva documentação em **português brasileiro**. Textos do jogo também são pt-BR.
- Nomes de código, chaves e comentários técnicos já existentes ficam como estão (mistura de pt/en; não renomeie por estética).
- Resposta curta ao fim de cada tarefa: o que mudou, o que foi testado, o que ficou em aberto. Sem recapitular passo a passo.
- Questões não resolvidas recebem o rótulo **"Ponto em aberto"**. Não invente decisões do usuário.

## 4. Restrições do projeto (não negociáveis sem o usuário pedir)
1. **Dificuldade por comportamento, não só por números.** Nada de "mais vida/dano" como única alavanca. Decisão consciente da V22: não aumentar a vida dos chefes.
2. **Sem grind e sem monetização predatória.** Sem aleatoriedade paga, sem loja de dinheiro real.
3. **Sem dependências externas** no jogo final (nada de CDN, bibliotecas, fontes remotas, rede).
4. **Arquivo HTML único e funcional offline.** Ver `INTEGRATION_PLAN.md` §3 sobre o conflito entre isso e o volume dos novos sprites (**Ponto em aberto**, não decida sozinho).
5. **Saves preservados.** O save vive em `localStorage` (chave `simba_colosso_v1`) e passa por `SaveManager.mergeSafe`. Campo novo entra com padrão; nunca quebre um save existente. Toda mudança de save precisa de teste de migração (`tests/migrate.py`).
6. **Não invente métricas e não declare sucesso sem evidência.** Métrica de bot não é métrica de humano. Taxa de vitória de bot não mede diversão nem retenção.
7. **Não altere a identidade visual do Simba** sem aprovação explícita (ver §6).

## 5. Fluxo de trabalho esperado
1. Antes de mudar balanceamento, isole a causa com dados (ablação), e só então altere. Foi assim que a V22.1 achou que o chefe e o dash explicam a diferença entre bots.
2. Mudou algo? Rode os testes afetados e registre o antes/depois. Mudança de balanceamento → varredura de bots com n ≥ 50 e IC de Wilson (n=20 tem ±10 pontos de margem).
3. Mexeu em economia → re-teste sobrevivência: baús de elite curam 20 HP; mudar chance ou valor muda **sobrevivência**, não só renda.
4. Mexeu no render do jogador → rode `tests/drawsimba_contract.py` e `tests/victory_scene.py`.
5. Mudança grande vem atrás de **kill-switch** (`window.USE_*`), como nas versões anteriores.
6. Visual novo: mostre uma página/proposta "atual × novo" e **espere aprovação** antes de integrar. É um padrão do usuário.
7. Nome de arquivo entregue: só letras, dígitos, espaço e `. _ -`. Nada de `&`, `#`, apóstrofo.

## 6. Identidade do Simba (visual)
- Chihuahua **branco/creme, pelo longo, orelhas grandes e expressivas, magrinho** (não "gordinho"). Deve parecer o Simba de verdade.
- **Conceito (decisão do usuário em 10/12/2026): o Simba é frágil e fofo.** A graça do jogo é a fragilidade dele em meio aos desafios; ele não é um herói feroz. O usuário disse que se enganou com a ideia na origem da criação. Vale para arte, expressões, animações e tom. **Ponto em aberto:** o que isso muda na arte já feita (olhar "bravo" da 07A, expressões de fúria), no nome "Colosso" e na mecânica de Fúria. Não decida sozinho: mostre proposta "atual × novo" e espere aprovação.
- Skins jogáveis: Clássico, Ciborgue, Imperador, Ninja, Cósmico (ver `GAME_MECHANICS.md`).
- A produção artística nova (modelo 3D, rigging, 15 animações, 1.192 exposições de sprites em 8 direções) vem da **Simba Art Factory** (Blender), feita **separadamente** (pelo Antigravity). Este repositório **consome** os assets; não os recria nem os redesenha.
- O único ponto de integração do personagem é `Renderer.drawSimba(ctx, x, y, rig, opts)`. Preserve assinatura e `opts`. Detalhes em `INTEGRATION_PLAN.md`.

## 7. Comandos úteis
Requisitos: Python 3.10+, `pip install playwright`, `playwright install chromium`, Node (para `node --check`).
```
./build_v221.sh                                   # regenera a V22.1 a partir da V22 (V22 intacta)
python3 tests/regress.py simba_colosso_v221.html results/x/regress.json          # 35 verificações de interface
python3 tests/victory_scene.py simba_colosso_v221.html results/x/victory.json    # 23 verificações (22 passam; (K) conhecido)
python3 tests/drawsimba_contract.py simba_colosso_v22.html simba_colosso_v221.html results/x/contract.json   # 9 verificações
python3 tests/run_bots.py --file simba_colosso_v221.html --strats circular,advanced --n 60 --seed0 8000 --out results/x/bots.json
python3 tests/run_campaign.py --file simba_colosso_v221.html --strat advanced --seed 7 --n 50 --chunk 10 --out results/x/camp.json
python3 tests/migrate.py simba_colosso_v21.html simba_colosso_v221.html   # migração de save (a v21 está na raiz)
```
Caminhos são relativos à raiz do projeto (`SIMBA_ROOT` e `SIMBA_RESULTS` sobrescrevem). Leia `tests/README.md`.

## 8. Armadilhas conhecidas (resumo; detalhes em `KNOWN_ISSUES.md`)
- **A mesma semente não garante a mesma partida** se o histórico de execuções mudou. Compare versões como amostras com intervalo de confiança, nunca "pareado por semente".
- O motor **não zera** alguns campos em `startNewRun` (`time`, `autoChargeT`, `chargeTimer`, `joyX/joyY`, `hitStopTimer`, `shakeTrauma`, `enemyHash`). O harness de bots os zera; o jogo não.
- Os testes antigos de regressão pulam a introdução do chefe e a cena de vitória por atalho; use `victory_scene.py` para essas telas.
- `ciclone` não tem rótulo em `BALANCE.HURT_LABELS` (aparece cru no texto de dano).
- O HTML é a **fonte de verdade**. Os fragmentos `*.js` e os `*_patch.py` na raiz são a cadeia que reconstrói a V22 a partir da v21 (`build_v22.sh`, reprodutível, exige `FORCE=1`); não são mantidos em sincronia com edições futuras do HTML. Não os reaplique sobre uma versão nova.
- Bots são ruins como jogadores "intermediários": o adaptativo quase não usa o dash.

## 9. Preferências de trabalho do usuário (extraídas das conversas)
- Prefere resultados prontos para usar, com orientação técnica prática e fundamentada.
- Prefere diagramas lineares, sem losangos desnecessários.
- Quer requisitos e fatos de origem preservados com precisão.
- Tiro automático existe porque o mouse dele sofre com excesso de cliques. Não remova `autoFire`/`autoAim`.
- Para commits, o usuário escolheu usar um e-mail comum (não o noreply do GitHub). Confirme com ele antes de configurar autor de commit.
