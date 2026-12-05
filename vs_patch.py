f='simba_colosso_v21.html';s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:50],s.count(a))
    s=s.replace(a,b)

# CSS
rep("    body.boss-intro #hud { opacity: 0; transition: opacity .25s; }",
"""    body.boss-intro #hud { opacity: 0; transition: opacity .25s; }
    #victoryScene { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 46; display: block; background: #000; touch-action: none; }
    #victoryScene.hidden { display: none; }
    body.vscene #hud, body.vscene #touchControls { opacity: 0 !important; pointer-events: none !important; }""")
# HTML
rep('    <div id="bossIntro" class="hidden">','    <canvas id="victoryScene" class="hidden"></canvas>\n    <div id="bossIntro" class="hidden">')
# settings row
rep("""            <input id="chkBossIntro" type="checkbox" checked />
          </div>""","""            <input id="chkBossIntro" type="checkbox" checked />
          </div>
          <div class="setting-row">
            <label for="chkVictoryScene">🛋️ Cena da Vitória (rei do sofá)</label>
            <input id="chkVictoryScene" type="checkbox" checked />
          </div>""")
rep("""        $('chkBossIntro').addEventListener('change', e => {""","""        $('chkVictoryScene').addEventListener('change', e => {
          this.saveMgr.data.settings.victoryScene = e.target.checked;
          this.saveMgr.save();
        });
        $('chkBossIntro').addEventListener('change', e => {""")
rep("        document.getElementById('chkBossIntro').checked = s.bossIntro !== false;","        document.getElementById('chkBossIntro').checked = s.bossIntro !== false;\n        document.getElementById('chkVictoryScene').checked = s.victoryScene !== false;")
rep("            bossIntro: true","            bossIntro: true,\n            victoryScene: true")
# engine finishRun
rep("""      finishRun(outcome) {
        this.state = outcome;
        if (outcome === 'VICTORY') setTimeout(() => this.audio.sfx('victory'), 1500); else this.audio.sfx('defeat');""",
"""      finishRun(outcome) {
        this.state = outcome;
        const scene = outcome === 'VICTORY' && window.USE_VICTORY_SCENE !== false && !this.tutorial &&
          this.saveMgr.data.settings.victoryScene !== false && !!this.cb.onVictoryScene;
        if (outcome === 'VICTORY') { if (!scene) setTimeout(() => this.audio.sfx('victory'), 1500); } else this.audio.sfx('defeat');""")
rep("""        this.saveMgr.save();
        if (this.cb.onRunEnd) this.cb.onRunEnd(outcome, this.run);
      }""","""        this.saveMgr.save();
        if (scene) { this.cb.onVictoryScene(() => { if (this.cb.onRunEnd) this.cb.onRunEnd(outcome, this.run); }); return; }
        if (this.cb.onRunEnd) this.cb.onRunEnd(outcome, this.run);
      }""")
rep("          onRunEnd: (outcome, run) => this.showEndScreen(outcome, run),","          onRunEnd: (outcome, run) => this.showEndScreen(outcome, run),\n          onVictoryScene: done => this.startVictoryScene(done),")
# UI scene
scene=open('vs_methods.js').read()
rep("      showBossIntro(info) {", scene+"\n      showBossIntro(info) {")
open(f,'w').write(s)
