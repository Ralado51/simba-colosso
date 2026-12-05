"""V22.1 — estabilização. Único ajuste no jogo: ordem da telemetria em finishRun (o registro passa a ocorrer
DEPOIS do pagamento final e das conquistas). Nenhuma mudança de balanceamento, de IA, de arte ou de Renderer.
Uso: python3 v221_patch.py <entrada.html> <saida.html>"""
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
old_push = """        try {
          if (!this.tutorial) Metrics.push({
            t: Date.now(), v: 22, source: window.__BOT ? 'bot-sim' : 'human', outcome, dur: Math.round(this.time), wave: this.run.wave, kills: this.run.kills, bossKills: this.run.bossKills,
            score: this.run.score, coins: this.run.coinsEarned, hits: this.run.hitsTaken || 0, dmgTaken: Math.round(this.run.dmgTaken || 0), hurtBy: this.run.hurtBy || {}, fury: this.run.furyUses || 0,
            weapons: Object.assign({}, this.player.weapons), evolutions: Object.keys(this.player.evolutions), char: this.saveMgr.data.equippedChar, touch: !!('ontouchstart' in window)
          });
        } catch (e) { }
"""
assert s.count(old_push) == 1, 'bloco Metrics.push não encontrado'
s = s.replace(old_push, "")
old_tail = """        this.checkAchievementsLive();
        this.saveMgr.save();
        if (scene) { this.cb.onVictoryScene("""
assert s.count(old_tail) == 1, 'bloco de saída de finishRun não encontrado'
new_tail = """        this.checkAchievementsLive();
        /* V22.1: telemetria registrada depois do pagamento final e das conquistas, para que `coins` inclua tudo que a partida rendeu */
        try {
          if (!this.tutorial) Metrics.push({
            t: Date.now(), v: 22.1, source: window.__BOT ? 'bot-sim' : 'human', outcome, dur: Math.round(this.time), wave: this.run.wave, kills: this.run.kills, bossKills: this.run.bossKills,
            score: this.run.score, coins: this.run.coinsEarned, payout: this.run.payout || 0, victoryBonus: this.run.victoryBonus || 0, achievements: (this.run.newAchievements || []).length,
            hits: this.run.hitsTaken || 0, dmgTaken: Math.round(this.run.dmgTaken || 0), hurtBy: this.run.hurtBy || {}, fury: this.run.furyUses || 0,
            weapons: Object.assign({}, this.player.weapons), evolutions: Object.keys(this.player.evolutions), char: this.saveMgr.data.equippedChar, touch: !!('ontouchstart' in window)
          });
        } catch (e) { }
        this.saveMgr.save();
        if (scene) { this.cb.onVictoryScene("""
s = s.replace(old_tail, new_tail)
open(dst, 'w', encoding='utf-8').write(s)
print('v221_patch ok')
