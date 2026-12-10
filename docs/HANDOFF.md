# HANDOFF.md — estado atual e instruções de continuidade

Pacote de transferência de contexto de **SIMBA: Colosso de 1,2 kg** para o Claude Code. Gerado em 6/12/2026. **Nenhuma alteração foi feita no jogo neste passo.**

## 1. Resumo em 10 linhas
1. A versão oficial é a **V22.1** (`simba_colosso_v221.html`). É a V22 + uma única correção de telemetria.
2. A V22 entregou economia reduzida, IA que quebra o movimento circular, chefes mais profundos e metas de longo prazo. A V22.1 estabilizou e auditou as evidências (540 partidas por versão, ablação, 35 testes de regressão, cena de vitória, contrato do render).
3. **Não há trabalho do jogo em andamento nem alterações não salvas.** A V22.1 está concluída e entregue.
4. Em paralelo, a **Simba Art Factory** (Blender) concluiu modelo 3D aprovado, rigging, 15 animações e 1.192 exposições em 8 direções.
5. **O próximo trabalho natural é integrar esses sprites** preservando as mecânicas (`INTEGRATION_PLAN.md`). Antes: ler o manifesto da fábrica (Passo 0).
6. Há problemas de equilíbrio abertos (poder permanente supera a IA; economia satura em ~10 partidas) e um possível bug novo (pagamento duplicado no infinito). Veja `KNOWN_ISSUES.md`. **Nenhum foi corrigido de propósito.**
7. Os dados de bots **não** são dados humanos.
8. As conversas de desenvolvimento v6–v21 não estavam acessíveis; o contexto vem do código, dos documentos e da memória do usuário. Ver "O que não foi recuperado" (§7).
9. Idioma: português brasileiro.
10. Restrições: HTML único, sem dependências, saves preservados, dificuldade por comportamento, sem grind/monetização predatória, sem inventar métricas.

## 2. Layout do repositório
```
/ (raiz do repositório git)
├── CLAUDE.md                     instruções permanentes
├── README.md                     visão geral e comandos
├── simba_colosso_v221.html       VERSÃO OFICIAL (V22.1)
├── simba_colosso_v22.html        base do build e referência de regressão. NÃO EDITAR
├── simba_colosso_v21.html        linha de base v21 (migrate.py e comparações). NÃO EDITAR
├── build_v221.sh  v221_patch.py  V22 -> V22.1
├── build_v22.sh   *_patch.py  *.js   v21 -> V22 (histórico; os .js são insumos dos patches)
├── tests/                        harness, regressão, cena de vitória, contrato do render, bots
├── results/v221/                 evidências oficiais da V22.1 (json/log)
├── results/*                     evidências da fase V22 (json/log)
├── docs/                         estes documentos (GAME_CONTEXT … HANDOFF)
│   └── reports/                  V22_*.md, V22_METRICS.json, V221_RELATORIO.md, V221_METRICS.json
├── releases/v22/  releases/v22.1/    entregáveis oficiais, como foram entregues (v22.1 = 4 arquivos)
└── archive/
    ├── versions/                 colosso.html, variantes de marco e v6…v20
    ├── proposals/                páginas "atual × novo" e testes visuais
    └── scratch/                  scripts avulsos de captura/bench (sem garantia de funcionar)
```
Fora do git (`.gitignore`): screenshots de teste (~70 MB, `*.png`/`*.jpg`), `results/*.html` (snapshots de página), `__pycache__`, `results/local/`.
**Tags:** `v21`, `v22`, `v22.1`. O histórico segue a cronologia real dos arquivos (datas de modificação de 4/12/2026).

## 3. Como começar
```
git clone <url-ou-pasta> simba-colosso && cd simba-colosso
git log --oneline --decorate | head      # tags: v21, v22, v22.1
pip install playwright && playwright install chromium
```
- **Não há remoto configurado.** Para publicar: `git remote add origin <url>` e `git push -u origin main --tags`.
- **Autoria dos commits:** foram criados com o nome do usuário e um e-mail **provisório** (`airton.pendente@example.invalid`), porque o e-mail que ele quer usar não foi confirmado. Para trocar em todo o histórico: `git rebase -r --root --exec 'git commit --amend --no-edit --reset-author'` depois de `git config user.email <o-correto>` (reescreve hashes; as tags precisam ser recriadas). Confirme com o usuário antes de empurrar.
- Os commits terminam com `Co-Authored-By: Claude …` e o link da sessão.

## 4. Verificações iniciais (faça antes de qualquer mudança)
Confira integridade e ambiente. Esperado:
```
md5  simba_colosso_v21.html   ab37fc4ec34cbd08bfb69096f364a505
md5  simba_colosso_v22.html   8823dca2603294eed7fe5466caf73250
md5  simba_colosso_v221.html  288181c5ac3b95e801b2c0780c1a421f
sha256 simba_colosso_v221.html    75d329329b5c235dc8c9b76085bc80e4d21ea0b9d5cff92b4a6d4b12c19df11b
sha256 V221_RELATORIO.md          99ca4f50bd659342926eb5a7afd3e076e5a0cbcdd2c3cee9c6d67286345d5967
sha256 V221_METRICS.json          7a38dbef5e370112ae1d45ecd9b82a85bd5004291fc614be14006082f47a53db
sha256 V221 testes e scripts.zip  54e15cd355d4a8adf82f884eb6f3e3e0df2188cdff1283fe11ec0af24dddf70a
```
Ambiente de testes: `pip install playwright && playwright install chromium`; Node para `node --check`.
Baseline para provar que o ambiente reproduz o estado atual:
```
./build_v221.sh                                                   # deve imprimir BUILD_OK; o HTML gerado deve ter o md5 acima
python3 tests/regress.py simba_colosso_v221.html results/local/regress.json            # 35/35
python3 tests/victory_scene.py simba_colosso_v221.html results/local/victory.json      # 22/23 (falha (K) conhecida)
python3 tests/drawsimba_contract.py simba_colosso_v22.html simba_colosso_v221.html results/local/contract.json   # 9/9
python3 tests/migrate.py simba_colosso_v21.html simba_colosso_v221.html                  # migração de save OK
```
(O `build_v221.sh` grava em `OUT`; use `OUT=/tmp/x.html` para não sobrescrever o entregue e compare o md5. Verificado ao montar este pacote: a partir da V22 ele reproduz exatamente o md5 `288181c5…`.)
Se algo divergir do esperado, **pare e reporte** antes de continuar.

## 5. Estado dos testes e dos números (V22.1) `[V22.1]`
| Verificação | Resultado |
|---|---|
| Regressão funcional de interface | **35/35**, 0 erros JS |
| Cena de vitória | **22/23** (a falha é (K), inalcançável pela interface) |
| Contrato de `Renderer.drawSimba` | **9/9** |
| Migração de save v21 → V22.1 | OK |
| A/A V22 × V22.1 (540 partidas, harness corrigido) | **540/540 idênticas** |
| Telemetria (`coins` inclui pagamento) | 540/540 (antes 0/540) |
| `hurtBy` preenchido | 540/540 (antes 0/270) |
| Portabilidade de caminhos | OK (build e bots em outra pasta; nenhum `/home/claude` nos scripts) |

Comparativo de vitórias de bots (60 partidas por estratégia, sementes 8000–8059; IC 95 % de Wilson ±8 a ±13 pontos em taxas intermediárias):
| Estratégia | v21 | v22 | v22.1 |
|---|---|---|---|
| circular | 60,0 % | 31,7 % | 31,7 % |
| adaptativo | 6,7 % | 6,7 % | 6,7 % |
| avançado | 91,7 % | 88,3 % | 88,3 % |
| defensivo | 15,0 % | 13,3 % | 13,3 % |
| iniciante | 6,7 % | 6,7 % | 6,7 % |
Petiscos por partida: de ~20–43 mil (v21) para ~0,4–2,3 mil (v22/v22.1). Detalhes e ablação completa: `V221_RELATORIO.md`.

## 6. O que fazer a seguir
### 6.1 Ordem sugerida
1. **Ler** `CLAUDE.md`, este arquivo, `INTEGRATION_PLAN.md` e `KNOWN_ISSUES.md`. Consultar os demais quando precisar.
2. **Rodar as verificações do §4.**
3. **Passo 0 da integração** (`INTEGRATION_PLAN.md` §2): pedir ao usuário o caminho da pasta de saída da fábrica, ler o manifesto, produzir o **relatório de inventário** (animações, direções, quadros, tamanhos, pivôs, peso) e validar os números 15 / 8 / 1.192. **Sem escrever código do jogo.**
4. **Levar ao usuário as decisões do §6.2**, com números reais do inventário.
5. Só então: página de prova "atual × novo" → aprovação → implementação em fases com testes (`INTEGRATION_PLAN.md` §10–11).

### 6.2 Decisões que dependem do usuário (**Pontos em aberto**)
1. **Formato de entrega dos sprites** (A: embutir; B: atlas ao lado; C: híbrido) × restrição de HTML único.
2. **Regra de direção** (mira, movimento ou mista com histerese) — decidir por teste de feel.
3. **Quais skins e acessórios** ganham arte 3D agora e quais ficam procedurais.
4. **Animação de morte e outras animações sem mecânica atual** (se a fábrica tiver): incluir? Seria funcionalidade nova.
5. **Pagamento duplicado no infinito** (`KNOWN_ISSUES.md` 1.6): intencional ou bug?
6. **Como tratar a inflação de poder e a saturação** (opções A–F em `DESIGN_DECISIONS.md` F4) — só com teste humano ou decisão explícita.
7. **Nome do próximo arquivo** (`simba_colosso_v23.html`?) e se o usuário quer controle de versão com git.
8. O que é o "neon" que o usuário usa para alterar o código (memória do usuário diz que ele o usa; não sei o que é exatamente).

### 6.3 Regras de conduta nesta transição
- **Não corrija bugs/ajuste balanceamento "de passagem"** enquanto integra os sprites; cada coisa em sua versão, com seu relatório. Os problemas conhecidos estão registrados justamente para isso.
- Mudança de render → critério fundamental: **a simulação não muda** (A/A 540/540).
- Entregue sempre: arquivo novo, relatório curto com evidências, e o que ficou em aberto.

## 7. O que não foi recuperado (honestidade sobre este pacote)
- As **conversas de desenvolvimento das versões v6–v21** não puderam ser buscadas (a busca de conversas devolveu apenas conversas sobre outros assuntos: vídeos do Simba no TikTok, hackathons, Salesforce etc.). Portanto o **"porquê" de várias decisões anteriores à V22** (por exemplo, a arquitetura de arte procedural, o desenho do HUD, as músicas, as cartas, a razão exata da "casca" do chefe) **não está** neste pacote. O que se sabe delas está em `GAME_CONTEXT.md` §4 (módulos por versão, derivados dos arquivos) e no código.
- O que veio da **memória do usuário** é pouco, mas firme (§ A de `DESIGN_DECISIONS.md`).
- **Nada da Simba Art Factory** estava acessível. Os números 15 / 8 / 1.192 são os informados pelo usuário; "149 quadros por direção" é minha **inferência**.
- Imagens enviadas pelo usuário em sessões anteriores (capturas do TikTok com fotos do Simba real e capturas da loja da v11) existiam no ambiente de trabalho como **referência visual**, mas **não foram incluídas** neste pacote (contêm outras pessoas e conteúdo de terceiros). Peça ao usuário as fotos de referência do Simba quando precisar comparar a arte.
- Não há registro do que o usuário pensa sobre ritmo de dificuldade para humanos reais; **nenhum teste humano foi feito**.

## 8. Mapa rápido para quem chega agora
| Preciso de… | Vá para… |
|---|---|
| Regras e números do jogo | `GAME_MECHANICS.md` |
| Onde está o código de X | `ARCHITECTURE.md` §2 (blocos) e §4 (motor) |
| Por que o jogo é assim | `DESIGN_DECISIONS.md` |
| O que está quebrado ou duvidoso | `KNOWN_ISSUES.md` |
| Como trocar o desenho do Simba | `INTEGRATION_PLAN.md` + `ARCHITECTURE.md` §6 |
| Como testar | `CLAUDE.md` §7 + `tests/README.md` |
| O que o relatório oficial diz | `V221_DELIVERABLES/V221_RELATORIO.md` |

## 9. Primeira mensagem sugerida ao Claude Code (para o usuário colar)
> Leia `CLAUDE.md`, `HANDOFF.md`, `INTEGRATION_PLAN.md` e `KNOWN_ISSUES.md`. Confirme os md5 do §4 do HANDOFF e rode a baseline de testes. Depois execute apenas o **Passo 0** da integração: leia o manifesto da Simba Art Factory em `<caminho>` e me entregue o relatório de inventário e as decisões em aberto. Não altere o jogo nesta etapa.
