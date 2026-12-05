import re
f='simba_colosso_v22.html'
s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:60],s.count(a))
    s=s.replace(a,b)
bal=open('balance_cfg.js').read()
rep('  <script id="simba-data">','  <script id="simba-balance">\n'+bal+'\n  </script>\n  <script id="simba-data">')
ai=open('enemy_ai.js').read()
rep("      updateEnemies(dt) {\n        const p = this.player;", ai+"      updateEnemies(dt) {\n        const p = this.player;")
# arrays
rep("        this.clones = [];\n","        this.clones = [];\n        this.hazards = [];\n        this.spawnMarks = [];\n",3)
# clusters + aiInit
rep("          let ang = MathUtil.rand(0, Math.PI * 2);\n          const rx = vis.w * 0.5","          let ang = (window.USE_NEW_AI !== false && !this.tutorial && type === 'poeira') ? clusterAng + MathUtil.rand(-0.3, 0.3) : MathUtil.rand(0, Math.PI * 2);\n          const rx = vis.w * 0.5")
rep("        const vis = this.getVisibleWorldSize();\n        for (let i = 0; i < count; i++) {\n          const type = MathUtil.pick(pool);","        const vis = this.getVisibleWorldSize();\n        const clusterAng = MathUtil.rand(0, Math.PI * 2);\n        for (let i = 0; i < count; i++) {\n          const type = MathUtil.pick(pool);")
rep("            angle: 0,\n            dir: 1\n          });\n        }\n      }\n","            angle: 0,\n            dir: 1\n          });\n          if (window.USE_NEW_AI !== false && !this.tutorial) this.aiInit(this.enemies[this.enemies.length - 1]);\n        }\n      }\n")
# handled
rep("          // AI behavior per enemy type\n          if (e.type === 'chinelo') {","          // AI behavior per enemy type\n          const aiHandled = window.USE_NEW_AI !== false && !this.tutorial && this.aiStep(e, dt, dx, dy, d, ang);\n          if (aiHandled) {\n          } else if (e.type === 'chinelo') {")
rep("            this.hurtPlayer(e.dmg);\n","            this.hurtPlayer(e.dmg, e.type);\n")
rep("              else this.hurtPlayer(pr.dmg);","              else this.hurtPlayer(pr.dmg, pr.projKind);")
rep("          this.hurtPlayer(22);","          this.hurtPlayer(22, 'ciclone');")
rep("        this.hurtPlayer(window.USE_ARMOR_FIX !== false ? Math.round(dmg * (1 + 0.07 * Math.max(0, (this.run.wave || 1) - 1))) : dmg);","        this.hurtPlayer(window.USE_ARMOR_FIX !== false ? Math.round(dmg * (1 + 0.07 * Math.max(0, (this.run.wave || 1) - 1))) : dmg, 'boss:' + b.bossType);")
rep("        this.hurtPlayer(Math.max(2, Math.round(pr.dmg * WIND.dmgMul)));","        this.hurtPlayer(Math.max(2, Math.round(pr.dmg * WIND.dmgMul)), 'heat');")
rep("      hurtPlayer(rawDmg) {","      hurtPlayer(rawDmg, label) {")
rep("        this.addFloatText(p.x, p.y - 30, '-' + dmg, '#FF5E5B', 15);","""        this.addFloatText(p.x, p.y - 30, '-' + dmg, '#FF5E5B', 15);
        if (label) {
          const bl = BALANCE.HURT_LABELS, nm = label.startsWith('boss:') ? ((window.BossRoster && BossRoster.CFG[label.slice(5)] && BossRoster.CFG[label.slice(5)].name) || 'Chefe') : (bl[label] || label);
          this.run.hurtBy = this.run.hurtBy || {}; this.run.hurtBy[nm] = (this.run.hurtBy[nm] || 0) + dmg; this.run.lastHurt = nm;
          if (this.saveMgr.data.settings.hurtLabels !== false) this.addFloatText(p.x, p.y - 12, nm, '#FFD2CF', 10);
        }""")
rep("        this.updateEnemies(dt);\n        if (this.state !== 'PLAYING') return;","        this.updateEnemies(dt);\n        if (window.USE_NEW_AI !== false && !this.tutorial) this.updateAIWorld(dt);\n        if (this.state !== 'PLAYING') return;")
rep("        run.waveTimer -= dt;\n        run.spawnTimer -= dt;","        if (window.USE_NEW_AI !== false) this.aiDirector(dt);\n        run.waveTimer -= dt;\n        run.spawnTimer -= dt;")
rep("        // Enemies\n        const _t0 = performance.now();","        if (window.USE_NEW_AI !== false) this.drawAIWorld(ctx);\n        // Enemies\n        const _t0 = performance.now();")
rep("if (e.type === 'chinelo' && e.telegraph > 0) this.drawChineloLane(ctx, e, time);","if ((e.type === 'chinelo' || e.lane) && e.telegraph > 0) this.drawChineloLane(ctx, e, time);")
rep("            const laneLen = 175;\n            const laneW = 34;","            const laneLen = e.laneLen || 175;\n            const laneW = e.laneW || 34;",2 if s.count("            const laneLen = 175;\n            const laneW = 34;")==2 else 1)
open(f,'w').write(s)
print('patched')
