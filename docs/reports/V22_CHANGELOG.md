# V22 — Changelog (sobre a v21; v19–v21 intactas)

## P0 — Economia
- Nova tabela `BALANCE.ECON` (v21 guardada como `ECON_V21`). Renda por partida: ~31–42 mil → ~0,2–2,4 mil.
- Pagamento ao fim da partida, bônus de vitória 500 (1ª) / 150, conquistas × 0,5, Faro de Petiscos +8 %/nível, personagem de moedas 1,25×.
- Flag `USE_NEW_ECON`.

## P0 — IA
- Antecipação com rampa por onda, flanco da poeira, investidas telegrafadas (roomba, chinelo, gato), tiros em leque e zonas quentes (meia, secador), eventos de spawn marcados no chão.
- Flag `USE_NEW_AI`.

## P1
- Chefes: tiros leves com antecipação, zona de vento quente do Furacão (fase 2), teias da Aranha (lentidão de 45 %).
- 11 conquistas novas e 8 itens da loja trancados por meta. Flag `USE_NEW_GOALS`.

## P2 (parcial)
- Rótulos de dano e causa da morte, opção "Efeitos reduzidos", métricas locais com exportar/limpar JSON.

## Saves
Saves antigos são migrados (novos campos de estatísticas e configurações entram com valores padrão). Itens e moedas já possuídos são mantidos. Itens que agora têm meta e que o jogador já possuía continuam possuídos.

## Ferramentas
`build_v22.sh` (build reproduzível), `tests/` (bots, campanha em blocos, regressão, varredura, métricas).
