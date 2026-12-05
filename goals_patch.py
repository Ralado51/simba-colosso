f='simba_colosso_v22.html'
s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a))
    s=s.replace(a,b)
g=open('goals_cfg.js').read()
# script block right after boss-roster block end: find the roster script end
i=s.index('<script id="simba-boss-roster">'); j=s.index('</script>',i)+len('</script>')
s=s[:j]+'\n  <script id="simba-goals">\n'+g+'\n  </script>'+s[j:]
# stats
rep("            wins: 0,\n            bossesDefeated: []","            wins: 0,\n            winsLowHit: 0,\n            winsNoFury: 0,\n            winsMinimal: 0,\n            bossNoHit: {},\n            evolved: {},\n            bossesDefeated: []")
rep("        if (!Array.isArray(out.stats.bossesDefeated)) out.stats.bossesDefeated = [];","        if (!Array.isArray(out.stats.bossesDefeated)) out.stats.bossesDefeated = [];\n        if (!out.stats.bossNoHit || typeof out.stats.bossNoHit !== 'object') out.stats.bossNoHit = {};\n        if (!out.stats.evolved || typeof out.stats.evolved !== 'object') out.stats.evolved = {};")
# instrumentation
rep("        p.invuln = 0.65;\n        this.audio.playHurt();","        p.invuln = 0.65;\n        this.run.hitsTaken = (this.run.hitsTaken || 0) + 1;\n        this.run.dmgTaken = (this.run.dmgTaken || 0) + dmg;\n        this.audio.playHurt();")
rep("      spawnBoss(bossType, name, sub, hp) {","      spawnBoss(bossType, name, sub, hp) {\n        this.run.bossHits0 = this.run.hitsTaken || 0;")
rep("        this.run.bossKills += 1;\n        this.run.score += 1500;","        this.run.bossKills += 1;\n        if ((this.run.hitsTaken || 0) === (this.run.bossHits0 || 0) && !this.tutorial) this.saveMgr.data.stats.bossNoHit[b.bossType] = true;\n        this.run.score += 1500;")
rep("        this.saveMgr.data.stats.totalFuryUses += 1;","        this.saveMgr.data.stats.totalFuryUses += 1;\n        this.run.furyUses = (this.run.furyUses || 0) + 1;")
rep("          p.evolutions[card.id] = true;\n          this.saveMgr.data.stats.totalEvolutions += 1;","          p.evolutions[card.id] = true;\n          this.saveMgr.data.stats.evolved[card.id] = true;\n          this.saveMgr.data.stats.totalEvolutions += 1;")
rep("          st.wins = (st.wins || 0) + 1;","""          st.wins = (st.wins || 0) + 1;
          if ((this.run.hitsTaken || 0) <= 3) st.winsLowHit = (st.winsLowHit || 0) + 1;
          if (!this.run.furyUses) st.winsNoFury = (st.winsNoFury || 0) + 1;
          if (Object.keys(this.player.weapons).length <= 3) st.winsMinimal = (st.winsMinimal || 0) + 1;""")
# shop gating
rep("          let actionHtml = '';\n          if (equipped) {","          const lock = this.goalLock(item);\n          let actionHtml = '';\n          if (equipped) {")
rep("            const canBuy = d.coins >= item.price;\n            actionHtml = `<button class=\"btn ${canBuy ? 'btn-primary' : 'btn-secondary'} btn-sm act-btn\" type=\"button\" data-ico=\"coin\" ${canBuy ? '' : 'disabled'}>${MathUtil.formatInt(item.price)}</button>`;","            const canBuy = !lock && d.coins >= item.price;\n            actionHtml = lock ? `<button class=\"btn btn-secondary btn-sm\" type=\"button\" disabled>🔒 Meta</button>` : `<button class=\"btn ${canBuy ? 'btn-primary' : 'btn-secondary'} btn-sm act-btn\" type=\"button\" data-ico=\"coin\" ${canBuy ? '' : 'disabled'}>${MathUtil.formatInt(item.price)}</button>`;")
rep("              <p class=\"shop-item-desc\" style=\"margin-top:8px;\">${item.desc}</p>\n              ${passiveHtml","              <p class=\"shop-item-desc\" style=\"margin-top:8px;\">${item.desc}</p>\n              ${lock ? lock.html : ''}\n              ${passiveHtml")
rep("              } else if (d.coins >= item.price) {\n                d.coins -= item.price;\n                d[ownedKey].push(item.id);","              } else if (!lock && d.coins >= item.price) {\n                d.coins -= item.price;\n                d[ownedKey].push(item.id);")
rep("          let actBtn = '';\n          if (equipped) actBtn = `<button class=\"btn btn-mint btn-sm\" type=\"button\" disabled>✓ Tocando</button>`;","          const lock = this.goalLock(t);\n          let actBtn = '';\n          if (equipped) actBtn = `<button class=\"btn btn-mint btn-sm\" type=\"button\" disabled>✓ Tocando</button>`;")
rep("            const can = d.coins >= t.price;\n            actBtn = `<button","            const can = !lock && d.coins >= t.price;\n            actBtn = lock ? `<button class=\"btn btn-secondary btn-sm\" type=\"button\" disabled>🔒 Meta</button>` : `<button")
rep("              <p class=\"shop-item-desc\" style=\"margin-top:8px;\">${t.desc}</p>\n            </div>","              <p class=\"shop-item-desc\" style=\"margin-top:8px;\">${t.desc}</p>\n              ${lock ? lock.html : ''}\n            </div>")
rep("              } else if (d.coins >= t.price) {\n                d.coins -= t.price;\n                d.ownedTracks.push(t.id);","              } else if (!lock && d.coins >= t.price) {\n                d.coins -= t.price;\n                d.ownedTracks.push(t.id);")
rep("      renderTracksList(grid) {","""      goalLock(item) {
        if (window.USE_NEW_GOALS === false || !item.goal) return null;
        const d = this.saveMgr.data, ach = GAME_DATA.ACHIEVEMENTS.find(a => a.id === item.goal);
        if (!ach || d.unlockedAchievements.includes(ach.id)) return null;
        const pr = ach.progress ? ach.progress(d.stats) : null;
        return { ach, html: `<div class="shop-item-goal"><b>🔒 Meta:</b> ${ach.name} — ${ach.desc}${pr ? ' <span>(' + pr[0] + '/' + pr[1] + ')</span>' : ''}</div>` };
      }

      renderTracksList(grid) {""")
rep("    .shop-item-actions {","    .shop-item-goal { margin-top: 8px; padding: 6px 9px; border-left: 3px solid #F2B84B; background: rgba(242,184,75,.08); font-size: 12px; line-height: 1.35; color: #E9D9B4; }\n    .shop-item-goal span { color: #F2B84B; font-weight: 800; }\n    .shop-item-actions {")
open(f,'w').write(s)
print('ok')
