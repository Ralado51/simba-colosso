f='simba_colosso_v18.html'
s=open(f,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)

css='''
    /* ==================== ENTRADA DOS CHEFES (cena) ==================== */
    #bossIntro { position: absolute; inset: 0; z-index: 45; pointer-events: none; overflow: hidden; }
    #bossIntro.hidden { display: none; }
    #bossIntro .bi-bar { position: absolute; left: 0; right: 0; height: 9vh; background: #000; }
    #bossIntro .bi-bar.top { top: 0; transform: translateY(-100%); animation: biBarIn .3s ease-out .0s forwards; }
    #bossIntro .bi-bar.bot { bottom: 0; transform: translateY(100%); animation: biBarIn .3s ease-out .0s forwards; }
    #bossIntro .bi-vig { position: absolute; inset: 0; opacity: 0; background: radial-gradient(ellipse at center, rgba(0,0,0,0) 38%, rgba(0,0,0,.62) 100%); animation: biFade .4s ease-out forwards; }
    #bossIntro .bi-flash { position: absolute; inset: 0; background: rgba(255, 70, 60, .38); opacity: 0; }
    #bossIntro .bi-flash.f2 { background: rgba(255, 215, 90, .35); }
    #bossIntro .bi-text { position: absolute; left: 0; right: 0; top: 17%; text-align: center; padding: 0 12px; }
    #bossIntro .bi-tag { font-size: 13px; font-weight: 900; letter-spacing: .22em; color: #FF8F86; opacity: 0; }
    #bossIntro .bi-name { font-size: clamp(30px, 7.2vw, 64px); font-weight: 900; line-height: 1.05; color: #FFD9D4; text-shadow: 0 0 26px #FF5E5B, 0 4px 0 rgba(0,0,0,.5); opacity: 0; letter-spacing: .02em; }
    #bossIntro .bi-sub { font-size: clamp(14px, 2.6vw, 22px); font-weight: 700; color: #fff; text-shadow: 0 2px 8px rgba(0,0,0,.7); opacity: 0; margin-top: 4px; }
    #bossIntro .bi-skip { position: absolute; right: 14px; bottom: calc(9vh + 8px); font-size: 11px; font-weight: 700; color: rgba(255,255,255,.6); opacity: 0; animation: biFade .3s ease-out .9s forwards; }
    #bossIntro.final .bi-tag { color: #F2B84B; }
    #bossIntro.final .bi-name { color: #F2B84B; text-shadow: 0 0 30px #F2B84B, 0 4px 0 rgba(0,0,0,.5); }
    #bossIntro.go .bi-tag { animation: biFadeUp .35s ease-out 1.4s forwards; }
    #bossIntro.go .bi-name { animation: biSlam .24s cubic-bezier(.2,1.3,.4,1) 1.5s forwards; }
    #bossIntro.go .bi-sub { animation: biFadeUp .4s ease-out 1.85s forwards; }
    #bossIntro.go .bi-flash.f1 { animation: biFlash .45s ease-out 1.5s forwards; }
    #bossIntro.go .bi-flash.f2 { animation: biFlash .5s ease-out 3.4s forwards; }
    #bossIntro.out .bi-bar.top { animation: biBarOut .35s ease-in forwards; }
    #bossIntro.out .bi-bar.bot { animation: biBarOut2 .35s ease-in forwards; }
    #bossIntro.out .bi-vig, #bossIntro.out .bi-text, #bossIntro.out .bi-skip, #bossIntro.out .bi-flash { animation: biGone .35s ease-in forwards !important; }
    @keyframes biBarIn { to { transform: translateY(0); } }
    @keyframes biBarOut { from { transform: translateY(0); } to { transform: translateY(-100%); } }
    @keyframes biBarOut2 { from { transform: translateY(0); } to { transform: translateY(100%); } }
    @keyframes biFade { to { opacity: 1; } }
    @keyframes biGone { to { opacity: 0; } }
    @keyframes biFadeUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes biSlam { 0% { opacity: 0; transform: scale(2.6); } 100% { opacity: 1; transform: scale(1); } }
    @keyframes biFlash { 0% { opacity: 1; } 100% { opacity: 0; } }

'''
rep("    #bossBanner {\n      position: absolute;\n      top: 156px;", css+"    #bossBanner {\n      position: absolute;\n      top: 156px;")
rep('    <!-- ==================== TUTORIAL HUD CARD ==================== -->','''    <!-- ==================== ENTRADA DO CHEFE ==================== -->
    <div id="bossIntro" class="hidden">
      <div class="bi-vig"></div>
      <div class="bi-flash f1"></div>
      <div class="bi-flash f2"></div>
      <div class="bi-bar top"></div>
      <div class="bi-bar bot"></div>
      <div class="bi-text">
        <div id="biTag" class="bi-tag"></div>
        <div id="biName" class="bi-name"></div>
        <div id="biSub" class="bi-sub"></div>
      </div>
      <div class="bi-skip">toque ou aperte qualquer tecla para pular</div>
    </div>

    <!-- ==================== TUTORIAL HUD CARD ==================== -->''')
rep('''            <input id="chkAutoFire" type="checkbox" checked />
          </div>''','''            <input id="chkAutoFire" type="checkbox" checked />
          </div>
          <div class="setting-row">
            <label for="chkBossIntro">🎬 Entrada dos Chefes (cena)</label>
            <input id="chkBossIntro" type="checkbox" checked />
          </div>''')
rep("            autoFire: true\n          }","            autoFire: true,\n            bossIntro: true\n          }")
rep("        $('chkAutoAim').addEventListener('change', e => {","""        $('chkBossIntro').addEventListener('change', e => {
          this.saveMgr.data.settings.bossIntro = e.target.checked;
          this.saveMgr.save();
        });
        $('chkAutoAim').addEventListener('change', e => {""")
rep("        document.getElementById('chkAutoFire').checked = s.autoFire !== false;\n","        document.getElementById('chkAutoFire').checked = s.autoFire !== false;\n        document.getElementById('chkBossIntro').checked = s.bossIntro !== false;\n")
rep("          onBossBanner: (title, sub) => this.showBossBanner(title, sub),","          onBossBanner: (title, sub) => this.showBossBanner(title, sub),\n          onBossIntro: info => this.showBossIntro(info),\n          onBossIntroEnd: () => this.hideBossIntro(),")
rep("      showBossBanner(title, sub) {","""      showBossIntro(info) {
        const el = document.getElementById('bossIntro');
        clearTimeout(this.biTimer); clearTimeout(this.biTimer2);
        document.getElementById('biTag').textContent = info.final ? '★ CHEFE FINAL  •  ONDA ' + info.wave : '⚠ CHEFE  •  ONDA ' + info.wave;
        document.getElementById('biName').textContent = info.name.toUpperCase();
        document.getElementById('biSub').textContent = info.sub;
        el.className = info.final ? 'final' : '';
        void el.offsetWidth;
        el.classList.remove('hidden');
        el.classList.add('go');
        document.getElementById('bossBanner').classList.add('hidden');
        this.biTimer = setTimeout(() => el.classList.add('out'), Math.max(200, (info.T - 0.4) * 1000));
      }

      hideBossIntro() {
        const el = document.getElementById('bossIntro');
        clearTimeout(this.biTimer);
        el.classList.add('out');
        clearTimeout(this.biTimer2);
        this.biTimer2 = setTimeout(() => { el.classList.add('hidden'); el.classList.remove('go', 'out'); }, 420);
      }

      showBossBanner(title, sub) {""")
rep("      bindInputs() {\n        window.addEventListener('keydown', e => {","""      bindInputs() {
        window.addEventListener('pointerdown', () => { if (this.engine.intro) this.engine.skipBossIntro(); }, true);
        window.addEventListener('keydown', e => {
          if (this.engine.intro) this.engine.skipBossIntro();""")
rep("        if (this.hintTimer > 0) {\n          this.hintTimer = Math.max(0, this.hintTimer - dt);\n        }\n\n        this.updatePlayer(dt);","        if (this.intro) { this.updateBossIntro(dt); return; }\n\n        if (this.hintTimer > 0) {\n          this.hintTimer = Math.max(0, this.hintTimer - dt);\n        }\n\n        this.updatePlayer(dt);")
rep("        if (this.cb.onBossBanner) this.cb.onBossBanner(name, sub);\n        this.pushHud(true);\n      }","        if (this.startBossIntro()) { this.pushHud(true); return; }\n        if (this.cb.onBossBanner) this.cb.onBossBanner(name, sub);\n        this.pushHud(true);\n      }")
methods=open('intro_methods.js',encoding='utf-8').read()
rep("      spawnEnemyWaveBurst(count) {",methods+"      spawnEnemyWaveBurst(count) {")
rep("        ctx.save();\n        ctx.scale(this.camZoom, this.camZoom);\n        ctx.translate(-this.camX + ox, -this.camY + oy);","        ctx.save();\n        if (this.introZoom > 1.001) {\n          ctx.translate(this.viewW / 2, this.viewH / 2);\n          ctx.scale(this.introZoom, this.introZoom);\n          ctx.translate(-this.viewW / 2, -this.viewH / 2);\n        }\n        ctx.scale(this.camZoom, this.camZoom);\n        ctx.translate(-this.camX + ox, -this.camY + oy);")
rep("        this.boss = null;","        this.boss = null;\n        this.intro = null;\n        this.introZoom = 1;",4)
rep("      drawBoss(ctx, b, time) {\n","""      drawBoss(ctx, b, time) {
        if (b.introFx && !b._inFx) {
          b._inFx = true;
          ctx.save();
          if (b.thread) {
            ctx.strokeStyle = 'rgba(240,236,250,0.85)'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(b.x, b.y - 2400); ctx.lineTo(b.x, b.y - 24); ctx.stroke();
          }
          ctx.translate(b.x, b.y); ctx.rotate(b.rot || 0); ctx.scale(b.iscale || 1, b.iscale || 1); ctx.translate(-b.x, -b.y);
          this.drawBoss(ctx, b, time);
          ctx.restore();
          b._inFx = false;
          return;
        }
""")
rep("ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(0, r * 0.85, r * 1.1, r * 0.4, 0, 0, TAU); ctx.fill();","const gy = b.gy || 0, gs = Math.max(0.25, 1 - gy / 520); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(0, r * 0.85 + gy, r * 1.1 * gs, r * 0.4 * gs, 0, 0, TAU); ctx.fill();")
open(f,'w',encoding='utf-8').write(s)
print('ok')
