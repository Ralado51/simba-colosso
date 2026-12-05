f='simba_colosso_v22.html'
s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a))
    s=s.replace(a,b)
# settings defaults
rep("            bossIntro: true,\n            victoryScene: true","            bossIntro: true,\n            victoryScene: true,\n            hurtLabels: true,\n            reducedFx: false")
# settings rows
rep("""            <input id="chkVictoryScene" type="checkbox" checked />
          </div>""","""            <input id="chkVictoryScene" type="checkbox" checked />
          </div>
          <div class="setting-row">
            <label for="chkHurtLabels">🏷️ Mostrar quem causou o dano</label>
            <input id="chkHurtLabels" type="checkbox" checked />
          </div>
          <div class="setting-row">
            <label for="chkReducedFx">🕶️ Efeitos reduzidos (sem pausa de impacto, menos partículas)</label>
            <input id="chkReducedFx" type="checkbox" />
          </div>
          <div class="setting-row">
            <label>📊 Métricas locais (JSON, sem envio)</label>
            <span><button id="btnMetricsExport" class="btn btn-secondary btn-sm" type="button">Exportar</button> <button id="btnMetricsClear" class="btn btn-secondary btn-sm" type="button">Limpar</button></span>
          </div>""")
rep("        $('chkVictoryScene').addEventListener('change', e => {","""        $('chkHurtLabels').addEventListener('change', e => { this.saveMgr.data.settings.hurtLabels = e.target.checked; this.saveMgr.save(); });
        $('chkReducedFx').addEventListener('change', e => { this.saveMgr.data.settings.reducedFx = e.target.checked; this.saveMgr.save(); });
        $('btnMetricsExport').addEventListener('click', () => {
          const json = JSON.stringify({ exportedAt: new Date().toISOString(), game: 'simba-colosso', version: 22, source: 'human-local', runs: Metrics.read() }, null, 1);
          try {
            const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = 'simba_metrics.json'; document.body.appendChild(a); a.click(); a.remove();
          } catch (e) { }
          try { navigator.clipboard && navigator.clipboard.writeText(json); } catch (e) { }
          this.showToast('📊 Métricas', Metrics.read().length + ' partidas exportadas (arquivo + área de transferência).');
        });
        $('btnMetricsClear').addEventListener('click', () => { Metrics.clear(); this.showToast('📊 Métricas', 'Histórico local apagado.'); });
        $('chkVictoryScene').addEventListener('change', e => {""")
rep("        document.getElementById('chkVictoryScene').checked = s.victoryScene !== false;","        document.getElementById('chkVictoryScene').checked = s.victoryScene !== false;\n        document.getElementById('chkHurtLabels').checked = s.hurtLabels !== false;\n        document.getElementById('chkReducedFx').checked = !!s.reducedFx;")
# Metrics module (antes do SaveManager)
rep("    class SaveManager {","""    /* Métricas locais de partidas (opcional, só localStorage; nada é enviado). Diferencia humano x simulação (bot). */
    const Metrics = {
      KEY: 'simba_colosso_metrics_v1',
      read() { try { return JSON.parse(localStorage.getItem(this.KEY) || '[]'); } catch (e) { return this._mem || []; } },
      push(rec) { const a = this.read(); a.push(rec); while (a.length > 200) a.shift(); this._mem = a; try { localStorage.setItem(this.KEY, JSON.stringify(a)); } catch (e) { } },
      clear() { this._mem = []; try { localStorage.removeItem(this.KEY); } catch (e) { } }
    };

    class SaveManager {""")
rep("        this.run.payout = 0;\n","""        this.run.payout = 0;
        try {
          if (!this.tutorial) Metrics.push({
            t: Date.now(), v: 22, source: window.__BOT ? 'bot-sim' : 'human', outcome, dur: Math.round(this.time), wave: this.run.wave, kills: this.run.kills, bossKills: this.run.bossKills,
            score: this.run.score, coins: this.run.coinsEarned, hits: this.run.hitsTaken || 0, dmgTaken: Math.round(this.run.dmgTaken || 0), hurtBy: this.run.hurtBy || {}, fury: this.run.furyUses || 0,
            weapons: Object.assign({}, this.player.weapons), evolutions: Object.keys(this.player.evolutions), char: this.saveMgr.data.equippedChar, touch: !!('ontouchstart' in window)
          });
        } catch (e) { }
""")
# reduced fx
rep("        if (this.hitStopTimer > 0) {\n          this.hitStopTimer -= dt;\n          return;\n        }","        if (this.hitStopTimer > 0) {\n          if (this.saveMgr.data.settings.reducedFx) this.hitStopTimer = 0;\n          else { this.hitStopTimer -= dt; return; }\n        }")
rep("      updateEffects(dt) {","      updateEffects(dt) {\n        if (this.saveMgr.data.settings.reducedFx && this.particles.length > 90) this.particles.splice(0, this.particles.length - 90);")
# victory bonus store + subtitle
rep("          this.awardCoins(st.wins > 0 ? EV.victoryRepeat : EV.victoryBonus);","          this.run.victoryBonus = this.awardCoins(st.wins > 0 ? EV.victoryRepeat : EV.victoryBonus);")
rep("          ? 'Você derrotou a Aranha do Canto na Onda 9 e garantiu +1.000 Petiscos bônus!'","          ? 'Você derrotou a Aranha do Canto na Onda 9 e garantiu +' + MathUtil.formatInt(run.victoryBonus || 0) + ' Petiscos bônus!'")
# end screen cause/payout
rep("""        document.getElementById('endCoinsLine').innerHTML = `<span data-ico="coin">+${MathUtil.formatInt(run.coinsEarned)} Petiscos</span><span class="end-dot">•</span><span>${run.propsBroken} objetos quebrados</span>`;""","""        document.getElementById('endCoinsLine').innerHTML = `<span data-ico="coin">+${MathUtil.formatInt(run.coinsEarned)} Petiscos</span>${run.payout ? `<span class="end-dot">•</span><span>pagamento da partida +${MathUtil.formatInt(run.payout)}</span>` : ''}<span class="end-dot">•</span><span>${run.propsBroken} objetos quebrados</span>`;
        const hb = Object.entries(run.hurtBy || {}).sort((a, b) => b[1] - a[1]);
        const tot = hb.reduce((a, b) => a + b[1], 0);
        document.getElementById('endCauseLine').textContent = isWin
          ? `Golpes recebidos: ${run.hitsTaken || 0}${hb.length ? ' • mais dano: ' + hb[0][0] : ''}`
          : (hb.length ? `Derrotado por: ${run.lastHurt || hb[0][0]} • maior fonte de dano: ${hb[0][0]} (${Math.round(hb[0][1] / tot * 100)}%)` : '');""")
rep('        <div id="endCoinsLine" class="end-coins-line"></div>','        <div id="endCoinsLine" class="end-coins-line"></div>\n        <div id="endCauseLine" class="end-cause-line"></div>')
rep("    .shop-item-goal {","    .end-cause-line { text-align: center; font-size: 12px; color: #C9BFD6; margin: -2px 0 8px; min-height: 0; }\n    .shop-item-goal {")
open(f,'w').write(s)
print('ok')
