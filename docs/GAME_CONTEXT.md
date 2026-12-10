# GAME_CONTEXT.md — visão, identidade, objetivos e decisões acumuladas

## 0. Como este documento foi montado (e o que ele não cobre)
Fontes, em ordem de confiança:
1. **Código da V22.1** (leitura direta) — rótulo `[código]`.
2. **Documentos entregues da V22 e V22.1** (`reference/`, `V221_RELATORIO.md`) — `[doc V22]`, `[V22.1]`.
3. **Memória do usuário** (fatos que ele afirmou em conversas) — `[usuário]`.
4. **Linha do tempo dos arquivos** `simba_colosso_v6…v22.html` (módulos que aparecem a cada versão) — `[histórico]`.
5. **Inferência** minha, sempre marcada `[inferência]`.

**Lacuna:** as conversas em que as versões v6–v21 foram desenvolvidas não estão acessíveis às ferramentas de busca de conversas desta sessão (a busca só devolveu conversas sobre outros assuntos). Portanto, justificativas de design anteriores à V22 que não estejam no código, nos documentos ou na memória **não puderam ser recuperadas**. Onde faltar o "porquê", o texto diz isso. Nada foi inventado para preencher o vazio.

## 1. Visão do jogo
**SIMBA: Colosso de 1,2 kg** é um roguelike "survivors-like" em arena (Canvas2D), com loja de progressão permanente. Um chihuahua de 1,2 kg enfrenta uma casa que virou campo de batalha: poeira, aspiradores, meias, chinelos, secadores e gatos. O humor vem do contraste entre o tamanho do herói e a escala colossal do ambiente (pés de sofá gigantes, rodapé alto). `[código]`

Ciclo de uma partida `[código]`:
1. Título → (primeira vez) história → tutorial → partida.
2. Na arena o Simba se move, desvia (dash) e ataca automaticamente (latido + armas). Sobe de nível ganhando XP e escolhe 1 de 3 cartas (armas, passivas, evoluções).
3. **9 ondas**, cada uma terminando com **um chefe próprio** (introdução cinematográfica antes do combate).
4. Vitória ao derrotar a **Aranha do Canto (onda 9)** → cena cinematográfica de vitória → tela final → "Continuar" entra no **modo infinito**.
5. Petiscos ganhos (moeda) vão para a **Loja do Simba**: personagens, cenários, músicas, cosméticos, upgrades permanentes e conquistas.

## 2. Identidade
- **Protagonista:** Simba, chihuahua branco/creme de pelo longo, orelhas grandes, **magrinho** (o usuário rejeitou o visual "gordinho"). Existe de verdade: @simbameiokilo no TikTok (projeto separado "Super Simba", automação de conteúdo). `[usuário]`
- **Tom:** fofura + absurdo doméstico brasileiro (taco de madeira, sofá, chinelo Havaianas, faxineira, ventilador de pé, TV de tubo). Nomes e textos em pt-BR, com trocadilhos ("Pelos 1,2 kg", "Faro de Petiscos", "Fúria de 1,2 kg"). `[código]`
- **Moeda:** "Petiscos" (dourados). Peso como marca: "1,20 kg puros", Ciborgue 1,25 kg (+50 g de titânio), Imperador 1,20 kg + coroa 50 g. O **peso importa na mecânica**: o vento do Ventilador empurra menos quanto mais pesado o personagem (`k = 430 × 1,2/peso`). `[código]`
- **Arte atual:** 100 % procedural em Canvas2D (personagem, inimigos, chefes, itens, armas, arena da Sala). Não há imagens externas no jogo. `[código]`
- **Arte futura:** sprites 3D renderizados da **Simba Art Factory** (Blender): modelo aprovado, rigging, 15 animações, 1.192 exposições em 8 direções. Produção feita separadamente (Antigravity). `[usuário]` Ver `INTEGRATION_PLAN.md`.

## 3. Objetivos do projeto
1. Jogo **divertido e justo**, com dificuldade por leitura e posicionamento.
2. Meta-progressão com **destino de longo prazo**, sem grind nem monetização predatória.
3. Entrega como **HTML único**, offline, com saves compatíveis para frente.
4. Evidência antes de afirmação: instrumentação, bots, ablação, intervalos de confiança.
5. Integrar os sprites reais **sem perder nenhuma mecânica** (hitbox, âncoras, sensação de movimento).

## 4. Linha do tempo (`[histórico]`, baseada nos módulos presentes em cada arquivo)
Todos os arquivos `v6…v22` foram gerados no mesmo dia de trabalho (4/12/2026, segundo a data dos arquivos).

| Versão | Módulos que aparecem pela 1ª vez | Observação |
|---|---|---|
| v6 | data, audio, enemy-sprites, boss-sprites, item-sprites, weapon-fx, arena-sala, renderer, engine, ui | Base já com arte procedural de inimigos, chefes, itens, armas e a arena da Sala |
| v8 | `simba-fx` (remodelagem do Simba jogável), `hud-fx` | Simba procedural atual e novo HUD |
| v10 | `menu-fx` | Menus |
| v12 | `shop-fx` | Loja |
| v15 | `boss-roster` | **Um chefe por onda** (9 chefes) |
| v17 | `sfx-fx` | Efeitos sonoros sintetizados |
| v19 = v20 | — | Arquivos **idênticos** (md5 igual) |
| v21 | — | Última antes do rebalanceamento; é a **linha de base** da auditoria V22 |
| v22 | `balance` (config), `goals` | Economia, IA, chefes mais profundos, metas de longo prazo |
| **V22.1** | — | Só a ordem da telemetria. **Versão oficial atual** |

`[inferência]` Cenas de introdução de chefe e a cena de vitória aparecem dentro dos módulos `engine`/`ui` ao longo de v15–v21 (o arquivo `intro_methods.js` e `vs_methods.js` na pasta de trabalho antiga são os fragmentos delas).

## 5. Decisões acumuladas (visão resumida; justificativas em `DESIGN_DECISIONS.md`)
**Do usuário (memória):**
- Cada onda da Sala tem **seu próprio chefe** (ex.: faxineira varrendo e soltando poeira; "Chinelada" soltando chinelos). `[usuário]`
- **Carteiro** não pertence à Sala; fica para uma **arena futura**. **Dr. Termômetro** fica guardado para depois. O chefe final da onda 9 é a **Aranha do Canto**. `[usuário]`
- Quer ver uma **página de modelos/proposta (atual × novo)** e **aprovar** antes de qualquer mudança visual entrar no jogo. `[usuário]`
- **Tiro automático** (mouse com problema por excesso de cliques). `[usuário]`
- O Simba do jogo deve parecer o Simba real. `[usuário]`
- O usuário usa o "neon" para alterar o código do jogo. `[usuário]` (**Ponto em aberto**: não sei o que é "neon" ao certo — ferramenta, apelido de fluxo? Confirme com o usuário se isso afeta o seu fluxo.)

**Da V22 (documentos entregues):**
- Economia reduzida na fonte + pagamento ao fim da partida; IA com antecipação, flanco, investidas telegrafadas; chefes mais profundos por padrões (não por vida); metas de longo prazo e itens trancados por meta. `[doc V22]`

**Da V22.1 (auditoria):**
- Nenhuma mudança de balanceamento antes de isolar causas. Causas isoladas: comportamento contra chefes e dash reativo. `[V22.1]`

## 6. Estado da produção artística
- Modelo 3D aprovado, rigging e 15 animações prontos; 1.192 exposições em 8 direções. `[usuário]`
- `[inferência]` 1.192 = 8 × 149: 149 quadros por direção distribuídos nas 15 animações (≈ 9,9 por animação). **Confirme com o manifesto da fábrica.**
- Nenhum asset da fábrica estava disponível quando este pacote foi montado. Tudo sobre formato, tamanho, nomes e pivôs é **Ponto em aberto** até o Claude Code ler o manifesto no disco do usuário.

## 7. Projetos vizinhos do usuário (contexto, não escopo)
- **Super Simba:** automação de conteúdo TikTok (API, OAuth, IA generativa) em torno do mesmo cachorro. `[usuário]`
- **SlapJam AI 2 (itch.io):** game jam em que o usuário participa com jogo feito por IA. `[usuário]` (**Ponto em aberto:** se este jogo é o participante.)
- O usuário também participa de hackathons (BAND Dark Factory, Vultr Agent Rush, Hack Brasil). Nada disso é escopo do jogo.
