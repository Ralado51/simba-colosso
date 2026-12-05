# V22 — Design (Balanceamento, profundidade e retenção)

Princípios: manter a identidade do Simba; dificuldade por **comportamento** (leitura e posicionamento), não só por números; sem grind, sem monetização predatória, sem dependência externa; arquivo HTML único; saves antigos preservados.

## P0-A. Economia
- Renda reduzida na fonte: moedas de abate 35 % → 4,5 % (valor 2); elite solta 1 moeda (50 %) e um baú de 1 que **continua curando 20 HP**; baú de chefe 150 → 14.
- Novo **pagamento ao fim da partida** (vale em derrota e vitória): 16 por onda + 30 por chefe + até 100 pelo placar. Dá recompensa percebida desde a 1ª partida, sem premiar a vitória sozinha.
- Bônus de vitória: 500 na 1ª vitória, 150 nas seguintes.
- "Faro de Petiscos" +15 % → +8 % por nível; personagem de moedas 1,5× → 1,25×. Recompensas de conquistas × 0,5.
- Alvos: ≈ 2.350 moedas na 1ª vitória de jogador avançado; ≈ 130–700 numa derrota cedo; 1º upgrade na 1ª partida.

## P0-B. IA que quebra o círculo (flag `USE_NEW_AI`)
- **Antecipação (lead)**: poeira, roomba, meia e secador miram onde o jogador estará. Rampa de 3 ondas: onda 1 sem lead, onda 2 com 33 %, onda 3 com 66 %, onda 4 em diante pleno (onboarding justo).
- **Poeira** tem 50 % de chance de flanquear em vez de ir em fila.
- **Roomba/chinelo/gato**: investida com **faixa telegrafada** (aviso, trava, disparo).
- **Meia/secador**: andam em órbita e atiram com antecipação; a cada 3º tiro, leque. Secador cria **zona quente** no chão.
- **Eventos de spawn** marcados com "!" no chão (à frente, pinça, anel) a partir da onda 2/3/5.
- Círculo continua válido, só deixa de ser dominante.

## P1-A. Chefes mais profundos
- Tiros leves dos chefes com antecipação.
- **Furacão** fase 2: zona de vento quente.
- **Aranha**: teias no chão que reduzem a velocidade em 45 %.
- Decisão consciente: **não aumentar a vida dos chefes**. A profundidade vem de padrões, não de números.

## P1-B. Metas de longo prazo (config em `goals_cfg.js`)
11 conquistas novas (Sem Arranhão por chefe, 3 e todos, 3 e 10 vitórias, vitória com pouco dano, sem fúria, mínimo de armas, todas as evoluções, 100 esquivas perfeitas, onda 15 no infinito).
8 itens da loja **trancados por meta** (`GOAL_GATES`): ninja, cósmico, palácio, ópera, auréola, asas, glitch, shuriken. A loja mostra a meta e um cadeado.

## P2. Interface e acessibilidade (parcial)
- Rótulo de dano ("Roomba −12") e linha de causa da morte na tela final.
- Opção **Efeitos reduzidos** (sem hit-stop, menos partículas).
- Métricas locais opcionais com exportar/limpar (JSON), marcadas como `human` ou `bot-sim`.
- **Não feito**: nova direção de arte, novos ícones, redesenho das cartas.

Kill-switches: `USE_NEW_ECON`, `USE_NEW_AI`, `USE_NEW_GOALS`.
