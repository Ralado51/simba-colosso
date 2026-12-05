# V22 — Problemas conhecidos e limites

1. **Poder permanente supera a IA.** Com 35 níveis de upgrade (~10 partidas de bot que compra tudo), os bots vencem 90–100 %. Falta um teto ou uma escala de dificuldade que acompanhe a meta-progressão (por exemplo, modo "Desafio" opcional com inimigos mais fortes). Não corrigi porque exigiria mudar a progressão e preferi não fazer sem teste humano.
2. **Circular ainda vence ~27 %** (alvo era 15–20 %). Subir mais a antecipação derrubou o iniciante a quase 0 %.
3. **Chefes continuam curtos** (10–20 s para o bot avançado). A profundidade foi por padrões, não por vida.
4. **Bots ≠ humanos.** Sem teste humano, sem áudio ouvido, sem toque real em celular, sem GPU. Nenhuma métrica de retenção existe; só simulações de economia.
5. **Itens comprados no save antigo** continuam seus mesmo se agora exigirem meta.
6. **P2 incompleto**: sem nova arte, ícones ou cartas. Emojis antigos do tutorial e das cartas de nível seguem.
7. Chefes extras (Dr. Termômetro, Barão Carteiro) e as reformas de arena seguem fora do jogo.
8. Memória: um único navegador estoura em ~30 partidas seguidas de campanha (Chromium headless); a campanha agora roda em blocos. Não investiguei se há vazamento no jogo em si.
9. "Sem petiscos": o som não foi ligado.
10. Chance e valor dos baús de elite afetam a **cura**, não só a renda. Qualquer ajuste de renda deve ser re-testado em sobrevivência.
