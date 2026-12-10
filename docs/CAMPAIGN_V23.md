# Campanha V23: Fase 1 (Sala do Sofá) e Fase 2 (Jardim)

Arquivo: `simba_colosso_v23_campanha.html`, gerado por `python3 build_v23.py` a partir da V22.1 (md5 `288181c5ac3b95e801b2c0780c1a421f`, intacta). O bloco novo de código está em `jardim_block.html` (script `simba-jardim`) e as alterações no motor são substituições com âncora exata em `build_v23.py`. O HTML gerado é a fonte de verdade; o script serve para reproduzir.

Nome do arquivo: **não** é o `simba_colosso_v23.html` do usuário (pasta `v8_integration` do PC dele, com sprites, nunca revisado). São versões diferentes.

## Como funciona
- **Fase 1** é a Sala do Sofá, sem mudanças: ondas 1 a 9, Aranha do Canto como chefe final.
- Ao vencer a Aranha, a tela de vitória ganha o botão **"Fase 2: Jardim Secreto"** (ao lado de "Continuar no infinito"). O clique chama `continueCampaign()`: mantém nível, armas e petiscos da partida, limpa a arena, troca para o cenário `jardim`, vai para a onda 10 e cura até 60 % da vida (se estiver abaixo).
- **Fase 2** tem 5 ondas (10 a 14), um chefe por onda, HUD `JARDIM n/5`. Vencer a Rainha Vespa chama `campaignClear()` e abre a tela de vitória da campanha.
- Sem mudança no formato do save. Campo novo: `stats.campaignClears`, lido com `|| 0`. A migração a partir da V21 passa (`tests/migrate.py`).

## Elenco do Jardim (tudo procedural, sem imagens)
Inimigos: **Formiga** (marcha em fila em zigue-zague), **Joaninha** (investida curta com faixa de aviso), **Vespa** (voa em círculo e atira ferrões com antecipação). O Gato Persa entra a partir da onda 13.
Chefes (reutilizam os golpes fortes já existentes, com corpo, golpe leve e lacaios novos):

| Onda | Chefe | Vida | Golpe forte | Golpe leve |
|---|---|---|---|---|
| 10 | Formigão (General do Formigueiro) | 2.600 | `dash` | invoca formigas |
| 11 | Seu Zeca (O Jardineiro do Chinelo) | 3.000 | `sweep` | leque de jatos d'água + 1 formiga |
| 12 | Cortador Turbo (Máquina da Grama Alta) | 3.400 | `roll` | leque de grama cortada |
| 13 | Sapo-Boi (Rei do Brejo) | 3.600 | `pounce` | bolhas + joaninhas |
| 14 | Rainha Vespa (Soberana da Colmeia) | 7.000 | `drop` | leque de ferrões + vespas |

Arena: `ArenaJardim` (piso baked uma vez: grama, praça de pedra, caminhos, canteiros, vasos gigantes, mangueira, cerca e sebe, vaga-lumes ao vivo). Vale também para o cenário "Jardim Secreto" comprado na loja.

## Kill-switches
`window.USE_CAMPAIGN = false` desliga a Fase 2 (botão, chefes, inimigos, HUD); `window.USE_NEW_JARDIM = false` volta ao desenho antigo do cenário. Com `USE_CAMPAIGN=false` o fluxo é o da V22.1 (verificado em `tests/campaign_ui.py`).

## Testes (resultados em `results/v23/`)
- `tests/regress.py`: 35/35. `tests/drawsimba_contract.py`: 9/9. `tests/victory_scene.py`: 22/23 (o (K) conhecido). `tests/migrate.py` (v21 para v23): ok.
- `tests/campaign_stage2.py`: entra na fase 2, HUD, arena, 3 inimigos, 5 chefes ciclando por todos os estados (aviso, golpe, abertura), vitória da campanha, sem erro de console.
- `tests/campaign_ui.py`: botão da fase 2 aparece, clique leva ao Jardim; `USE_CAMPAIGN=false` volta ao fluxo antigo.
- `tests/run_campaign_stages.py`: bots jogam a campanha inteira. **Métrica de bot, não de humano.**

## Medições com bots (bot `advanced`, n = 60, sementes 9100 a 9159, save novo)
| | Vitórias | IC 95 % de Wilson |
|---|---|---|
| V22.1, vitória na Sala | 51/60 | 73,9 a 91,9 % |
| V23, passou a Sala | 52/60 | 75,8 a 93,1 % |
| V23, venceu o Jardim (dos que chegaram) | 49/52 | 84,4 a 98,0 % |

A Sala não mudou (os intervalos se sobrepõem; amostras, não pareadas por semente). A fase 2 durou cerca de 245 s (mediana). Para o bot, o Jardim é **mais fácil** que a Sala.

## Pontos em aberto (decisão do usuário)
1. **Dificuldade do Jardim.** O bot vence 94 % das vezes. Subir só a vida dos chefes contraria §4.1 do `CLAUDE.md`; a alavanca deve ser comportamento (padrões novos, combinações de inimigos). Quanto mais difícil deve ser?
2. **Vida dos chefes do Jardim** (2.600 a 7.000) e a **cura de 60 %** na transição são valores meus, não calibrados com humanos.
3. **Bônus da fase 2** = bônus de vitória repetida (150). Pagamento da fase 2 = `perWave × (onda − 9) + perBoss × chefes da fase 2`, sem a parte do placar.
4. **Escala de inimigos** nas ondas 10 a 14 continua a fórmula antiga por onda (dano `10 + 2·onda`, velocidade `+4,5·onda` até 68), ou seja, a continuação da Sala. Reavaliar.
5. **Conceito frágil e fofo:** os chefes e inimigos novos foram desenhados com olhos grandes e tom fofo, mas "Fúria", "Colosso" e o olhar bravo do Simba seguem como estavam (ponto em aberto da §6 do `CLAUDE.md`).
6. O **Carteiro** (reservado para "arena futura", `DESIGN_DECISIONS` A3) **não** entrou no Jardim; nenhuma decisão tomada.
7. Arte nova **não foi aprovada** em formato "atual × novo": o usuário pediu implementação direta. Revisar jogando.
8. Pagamento ao fim: com `USE_CAMPAIGN=true`, a tela de vitória da Sala já paga a partida (a fase 2 paga só o que ganhou depois).
