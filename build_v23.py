#!/usr/bin/env python3
"""Gera simba_colosso_v23_campanha.html a partir da V22.1 (que fica intacta).
Cada substituição exige que o trecho exista exatamente o número de vezes esperado.
Uso: python3 build_v23.py"""
import hashlib, io, os, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'simba_colosso_v221.html')
OUT = os.path.join(ROOT, 'simba_colosso_v23_campanha.html')
BLOCK = os.path.join(ROOT, 'jardim_block.html')

src = io.open(SRC, encoding='utf-8', newline='').read()
if hashlib.md5(src.encode('utf-8')).hexdigest() != '288181c5ac3b95e801b2c0780c1a421f':
    sys.exit('A V22.1 de entrada nao confere com o md5 oficial.')
s = src


def rep(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        sys.exit('ancora com %d ocorrencias (esperado %d): %r' % (n, count, old[:90]))
    s = s.replace(old, new)


# ---- 1. BossRoster: corpos extras, projeteis extras e export ----
rep("const fn = BODY[b.bossType]; if (!fn) return false;",
    "const fn = BODY[b.bossType] || (g.BossRoster && g.BossRoster.EXTRA && g.BossRoster.EXTRA[b.bossType]); if (!fn) return false;")
rep("  function shot(ctx, pr, t) {\n    const k = pr.projKind; const r = pr.r || 8;",
    "  function shot(ctx, pr, t) {\n    if (window.USE_CAMPAIGN !== false && g.Jardim && g.Jardim.shot && g.Jardim.shot(ctx, pr, t)) return true;\n    const k = pr.projKind; const r = pr.r || 8;")
rep("g.BossRoster = { CFG, WAVES, TELE, draw, shot, ready: true };\n})(window);\n\n  </script>",
    "g.BossRoster = { CFG, WAVES, TELE, draw, shot, EXTRA: {}, ready: true };\n})(window);\n\n  </script>\n\n" + io.open(BLOCK, encoding='utf-8').read().rstrip('\n'))

# ---- 2. Rotulos de dano ----
rep("web: 'Teia' }", "web: 'Teia', formiga: 'Formiga', joaninha: 'Joaninha', vespa: 'Vespa', ferrao: 'Ferrão', agua: 'Jato d\\'água', grama: 'Grama cortada', bolha: 'Bolha' }")

# ---- 3. Run: campo stage ----
rep("          wave: 1,\n          waveDuration: dur,", "          wave: 1,\n          stage: 1,\n          waveDuration: dur,")

# ---- 4. Inimigos: pool, cluster, tabelas ----
rep("        const vis = this.getVisibleWorldSize();\n        const clusterAng = MathUtil.rand(0, Math.PI * 2);",
    "        if (window.USE_CAMPAIGN !== false && window.Jardim && this.run.stage === 2) { pool.length = 0; Jardim.fillPool(pool, w); }\n        const vis = this.getVisibleWorldSize();\n        const clusterAng = MathUtil.rand(0, Math.PI * 2);")
rep("&& type === 'poeira') ? clusterAng + MathUtil.rand(-0.3, 0.3)", "&& (type === 'poeira' || type === 'formiga')) ? clusterAng + MathUtil.rand(-0.3, 0.3)")
rep("gato: 105 }[type]", "gato: 105, formiga: 30, joaninha: 52, vespa: 44 }[type]", 2)
rep("gato: 162 }[type]", "gato: 162, formiga: 150, joaninha: 150, vespa: 118 }[type]", 2)
rep("gato: 23 }[type]", "gato: 23, formiga: 13, joaninha: 16, vespa: 15 }[type]", 2)
rep("if (aiHandled) {\n          } else if (e.type === 'chinelo') {",
    "if (aiHandled) {\n          } else if (window.Jardim && Jardim.isEnemy(e.type) && Jardim.step(this, e, dt, dx, dy, d, ang)) {\n          } else if (e.type === 'chinelo') {")
rep("      drawEnemy(ctx, e, time) {\n", "      drawEnemy(ctx, e, time) {\n        if (window.Jardim && Jardim.isEnemy(e.type) && Jardim.drawEnemy(ctx, e, time)) return;\n")

# ---- 5. Chefes: lacaios, golpe leve, flag de chefe final ----
rep("      bossMinions(b, type, n) {\n", "      bossMinions(b, type, n) {\n        if (window.Jardim) type = Jardim.minion(b, type);\n")
rep("        switch (b.bossType) {\n          case 'bolota':",
    "        if (window.USE_CAMPAIGN !== false && window.Jardim && Jardim.bossLight(this, b, ang, fan, ring, ph2)) return;\n        switch (b.bossType) {\n          case 'bolota':")
rep("final = b.bossType === 'aranha';", "final = b.bossType === 'aranha' || b.bossType === 'vespa_rainha';")

# ---- 6. Arena (desenho e escolha) ----
rep("if (window.ArenaSala) ArenaSala.bake(dpr * this.camZoom, this.arenaW, this.arenaH);",
    "if (window.ArenaSala) ArenaSala.bake(dpr * this.camZoom, this.arenaW, this.arenaH);\n        if (window.ArenaJardim) ArenaJardim.bake(dpr * this.camZoom, this.arenaW, this.arenaH);")
rep("        ctx.fillStyle = this.assets.getPattern(ctx, arena);\n        ctx.fillRect(0, 0, arenaW, arenaH);\n\n        // Central centerpiece rug / emblem",
    "        if (arena.id === 'jardim' && window.USE_NEW_JARDIM !== false && window.ArenaJardim && ArenaJardim.ready) {\n          ArenaJardim.draw(ctx, arenaW, arenaH, camX, camY, viewW, viewH, time);\n          ctx.restore();\n          ctx.strokeStyle = arena.wallColor;\n          ctx.lineWidth = 14;\n          ctx.strokeRect(-7, -7, arenaW + 14, arenaH + 14);\n          return;\n        }\n        ctx.fillStyle = this.assets.getPattern(ctx, arena);\n        ctx.fillRect(0, 0, arenaW, arenaH);\n\n        // Central centerpiece rug / emblem")
rep("const arena = this.saveMgr.getArena();", "const arena = this.currentArena();", 3)

# ---- 7. Campanha: metodos do motor ----
METHODS = """      currentArena() {
        const base = this.saveMgr.getArena();
        if (window.USE_CAMPAIGN !== false && this.run && this.run.arenaOverride) {
          const o = GAME_DATA.ARENAS.find(a => a.id === this.run.arenaOverride);
          if (o) return Object.assign({}, o, { props: ['mushroom', 'lantern', 'vase'] });
        }
        return base;
      }

      waveLabel() {
        const r = this.run;
        if (r.stage === 2 && window.USE_CAMPAIGN !== false) return `JARDIM ${r.wave - 9}/5`;
        return `ONDA ${r.wave}/9`;
      }

      /* Fase 2: chamada pelo botao da tela de vitoria da Sala. Mantem nivel, armas e petiscos da partida. */
      continueCampaign() {
        const run = this.run, p = this.player;
        if (window.USE_CAMPAIGN === false || run.stage === 2) return;
        run.stage = 2; run.arenaOverride = 'jardim'; run.endless = false;
        run.stage1Payout = run.payout || 0; run.stage1BossKills = run.bossKills || 0;
        run.wave = Jardim.STAGE2_FIRST;
        this.saveMgr.data.stats.bestWave = Math.max(this.saveMgr.data.stats.bestWave, run.wave);
        this.boss = null; this.intro = null; this.introZoom = 1;
        this.enemies = []; this.projectiles = []; this.hazards = []; this.spawnMarks = []; this.shockwaves = []; this.beams = []; this.props = []; this.pickups = [];
        p.hp = Math.max(p.hp, Math.round(p.maxHp * 0.6));     /* Ponto em aberto: cura de transicao (60 %) ainda nao calibrada */
        p.x = this.arenaW / 2; p.y = this.arenaH / 2; p.vx = 0; p.vy = 0;
        const dur = this.getWaveDuration(run.wave);
        run.waveDuration = dur; run.waveTimer = dur; run.spawnTimer = 0.45; run.bossMinionTimer = 4.5;
        this.rig.reset(p.x, p.y);
        this.spawnArenaProps(16);
        this.spawnEnemyWaveBurst(8);
        this.snapCameraToPlayer();
        this.state = 'PLAYING';
        this.audio.setIntensity(false);
        this.audio.sfx('waveStart');
        if (this.cb.onStateChange) this.cb.onStateChange(this.state);
        if (this.cb.onWaveBanner) this.cb.onWaveBanner('FASE 2 \\u2022 JARDIM', 'Formigas, joaninhas e vespas. Vitor\\u00eda na Rainha Vespa!');
        this.pushHud(true);
      }

      campaignClear() {
        const run = this.run, EV = ECON(), st = this.saveMgr.data.stats;
        run.campaignAwarded = true;
        run.victoryBonus = this.awardCoins(EV.victoryRepeat);   /* Ponto em aberto: bonus da fase 2 = o de vitoria repetida */
        st.campaignClears = (st.campaignClears || 0) + 1;
        this.finishRun('VICTORY');
      }

"""
rep("      continueEndless() {\n", METHODS + "      continueEndless() {\n")
rep("        // Victory after Wave 9 boss (Aranha do Canto)\n",
    "        if (window.USE_CAMPAIGN !== false && this.run.stage === 2 && this.run.wave >= Jardim.STAGE2_LAST && !this.run.campaignAwarded) { this.campaignClear(); return; }\n        // Victory after Wave 9 boss (Aranha do Canto)\n")
rep(": `ONDA ${this.run.wave}/9`", ": this.waveLabel()", 2)
rep(": `ONDA ${run.wave}/9`;", ": (run.stage === 2 && window.USE_CAMPAIGN !== false ? `JARDIM ${run.wave - 9}/5` : `ONDA ${run.wave}/9`);")
rep("const sub = (waveNotes[this.run.wave] || 'Horda mais rápida!') + ' • Chefe Derrotado!';",
    "const sub = (waveNotes[this.run.wave] || (this.run.stage === 2 && window.Jardim && Jardim.note(this.run.wave)) || 'Horda mais rápida!') + ' • Chefe Derrotado!';")
rep("const sub = (waveNotes[this.run.wave] || 'Horda mais rápida!') + ` • Bônus +${bonus} 🪙`;",
    "const sub = (waveNotes[this.run.wave] || (this.run.stage === 2 && window.Jardim && Jardim.note(this.run.wave)) || 'Horda mais rápida!') + ` • Bônus +${bonus} 🪙`;")

# ---- 8. Pagamento e telemetria ----
rep("const base = PO.perWave * Math.min(this.run.wave, 9) + PO.perBoss * this.run.bossKills + Math.min(PO.scoreCap, Math.floor(this.run.score / 1000) * PO.perScoreK);",
    "const base = (this.run.stage === 2 && window.USE_CAMPAIGN !== false)\n            ? PO.perWave * Math.max(0, Math.min(this.run.wave, 14) - 9) + PO.perBoss * Math.max(0, this.run.bossKills - (this.run.stage1BossKills || 0))\n            : PO.perWave * Math.min(this.run.wave, 9) + PO.perBoss * this.run.bossKills + Math.min(PO.scoreCap, Math.floor(this.run.score / 1000) * PO.perScoreK);")
rep("t: Date.now(), v: 22.1,", "t: Date.now(), v: 23, stage: this.run.stage || 1,")

# ---- 9. Interface: botao da Fase 2 e textos ----
rep('          <button id="btnEndContinue" class="btn btn-mint span-2 hidden" type="button">',
    '          <button id="btnEndGarden" class="btn btn-gold span-2 hidden" type="button">\U0001F33F FASE 2: JARDIM SECRETO</button>\n          <button id="btnEndContinue" class="btn btn-mint span-2 hidden" type="button">')
rep("$('btnEndContinue').addEventListener('click', () => this.engine.continueEndless());",
    "$('btnEndContinue').addEventListener('click', () => this.engine.continueEndless());\n        { const gb = $('btnEndGarden'); if (gb) gb.addEventListener('click', () => this.engine.continueCampaign()); }")
rep("        document.getElementById('btnEndContinue').classList.toggle('hidden', !isWin);\n",
    """        document.getElementById('btnEndContinue').classList.toggle('hidden', !isWin);
        { const camp = window.USE_CAMPAIGN !== false, gb = document.getElementById('btnEndGarden');
          if (gb) gb.classList.toggle('hidden', !(isWin && camp && run.stage !== 2 && !run.endless));
          if (isWin && camp && run.stage === 2) {
            document.getElementById('endTitle').textContent = 'O SIMBA DOMINOU O JARDIM!';
            document.getElementById('endSubtitle').textContent = 'Voc\\u00ea derrotou a Rainha Vespa e venceu as duas fases! +' + MathUtil.formatInt(run.victoryBonus || 0) + ' Petiscos b\\u00f4nus!';
          } else if (isWin && camp && !run.endless) {
            document.getElementById('endSubtitle').textContent += ' O Jardim Secreto te espera.';
          } }
""")

io.open(OUT, 'w', encoding='utf-8', newline='').write(s)
print('ok', OUT, hashlib.md5(s.encode('utf-8')).hexdigest(), len(s))
