f='simba_colosso_v22.html'
s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a))
    s=s.replace(a,b)
# 1 kill drops
rep("""        if (e.elite || Math.random() < 0.35) {
          this.pickups.push({ kind: 'coin', x: e.x + 8, y: e.y + 6, val: (e.elite ? 24 : 5) * (1 + Math.min(1, this.run.combo * 0.02)), r: 9 });
        }
        if (e.elite) {
          this.pickups.push({ kind: 'chest', x: e.x - 10, y: e.y, val: 60, r: 15 });
        }""","""        const EC = ECON();
        if (e.elite ? Math.random() < EC.eliteCoinChance : Math.random() < EC.killCoinChance) {
          this.pickups.push({ kind: 'coin', x: e.x + 8, y: e.y + 6, val: Math.max(1, Math.round((e.elite ? EC.eliteCoin : EC.killCoin) * (1 + Math.min(EC.killCoinComboCap, this.run.combo * EC.killCoinComboScale)))), r: 9 });
        }
        if (e.elite && Math.random() < EC.eliteChestChance) {
          this.pickups.push({ kind: 'chest', x: e.x - 10, y: e.y, val: EC.eliteChest, r: 15 });
        }""")
# 2 props
rep("this.pickups.push({ kind: 'coin', x: prop.x, y: prop.y, val: 10 + this.run.wave * 2, r: 9 });","this.pickups.push({ kind: 'coin', x: prop.x, y: prop.y, val: ECON().propCoinBase + this.run.wave * ECON().propCoinPerWave, r: 9 });")
rep("this.pickups.push({ kind: 'coin', x: prop.x + 12, y: prop.y - 8, val: 8, r: 9 });","this.pickups.push({ kind: 'coin', x: prop.x + 12, y: prop.y - 8, val: ECON().propCoin2, r: 9 });")
# 3 wave clear
rep("const bonus = this.awardCoins(20 + (this.run.wave - 1) * 10);","const bonus = this.awardCoins(ECON().waveClearBase + (this.run.wave - 1) * ECON().waveClearPerWave);")
rep("          this.awardCoins(20 + (this.run.wave - 1) * 10);","          this.awardCoins(ECON().waveClearBase + (this.run.wave - 1) * ECON().waveClearPerWave);")
# 4 boss
rep("""        for (let i = 0; i < 12; i++) {
          this.pickups.push({
            kind: 'coin',
            x: b.x + MathUtil.rand(-45, 45),
            y: b.y + MathUtil.rand(-45, 45),
            val: 25,
            r: 9
          });
        }
        this.pickups.push({ kind: 'chest', x: b.x, y: b.y, val: 150, r: 15 });""","""        const EB = ECON();
        for (let i = 0; i < EB.bossCoinCount; i++) {
          this.pickups.push({
            kind: 'coin',
            x: b.x + MathUtil.rand(-45, 45),
            y: b.y + MathUtil.rand(-45, 45),
            val: EB.bossCoinVal,
            r: 9
          });
        }
        this.pickups.push({ kind: 'chest', x: b.x, y: b.y, val: EB.bossChest, r: 15 });""")
# 5 victory
rep("""          this.run.victoryAwarded = true;
          this.awardCoins(1000);""","""          this.run.victoryAwarded = true;
          const EV = ECON(), st = this.saveMgr.data.stats;
          this.awardCoins(st.wins > 0 ? EV.victoryRepeat : EV.victoryBonus);
          st.wins = (st.wins || 0) + 1;""")
# 6 level fallback
rep("          this.awardCoins(50);","          this.awardCoins(ECON().levelFallbackCoins);")
rep("            desc: 'Restaura 35 HP e concede +50 Petiscos Dourados imediatamente.',\n            meta: '+35 HP • +50 🪙'","            desc: 'Restaura 35 HP e concede +' + ECON().levelFallbackCoins + ' Petiscos Dourados imediatamente.',\n            meta: '+35 HP • +' + ECON().levelFallbackCoins + ' 🪙'")
# 7 run payout in finishRun
rep("""        this.checkAchievementsLive();
        this.saveMgr.save();
        if (scene) {""","""        this.run.payout = 0;
        const PO = ECON().runPayout;
        if (PO && !this.tutorial) {
          const base = PO.perWave * Math.min(this.run.wave, 9) + PO.perBoss * this.run.bossKills + Math.min(PO.scoreCap, Math.floor(this.run.score / 1000) * PO.perScoreK);
          this.run.payout = this.awardCoins(Math.round(base * (outcome === 'VICTORY' ? PO.winMult : PO.lossMult)));
        }
        this.checkAchievementsLive();
        this.saveMgr.save();
        if (scene) {""")
# stats default
rep("            perfectDodges: 0,\n            bossesDefeated: []","            perfectDodges: 0,\n            wins: 0,\n            bossesDefeated: []")
# achievements scaled
rep("    class SaveManager {","    if (window.USE_NEW_ECON !== false) GAME_DATA.ACHIEVEMENTS.forEach(a => { a.reward = Math.max(10, Math.round(a.reward * BALANCE.ECON.achievementMult / 10) * 10); });\n\n    class SaveManager {")
# greed menos agressivo (+8%/nível; antes +15%) e personagem de moedas 1.25x (antes 1.5x)
rep("(1 + (upg.greed || 0) * 0.15)","(1 + (upg.greed || 0) * (window.USE_NEW_ECON !== false ? 0.08 : 0.15))")
rep("+15% Petiscos Dourados coletados por nível.","+8% Petiscos Dourados coletados por nível.")
rep("coinMult: 1.5, dashCdMult: 1.0, bonusProj: 0, hpBonus: 20, magnetBonus: 0.35","coinMult: (window.USE_NEW_ECON !== false ? 1.25 : 1.5), dashCdMult: 1.0, bonusProj: 0, hpBonus: 20, magnetBonus: 0.35")
open(f,'w').write(s)
print('ok')
