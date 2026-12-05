      // ===================== Entrada triunfal do chefe =====================
      startBossIntro() {
        const b = this.boss;
        if (!b || this.tutorial || this.intro || window.USE_BOSS_INTRO === false || !window.BossRoster) return false;
        if (this.saveMgr.data.settings.bossIntro === false) return false;
        const tkMap = { bolota: 'roll', cleide: 'slide', ciclone: 'slide', chinelada: 'drop', furacao: 'rise', rainha: 'slide', gato: 'jump', tv: 'rise', aranha: 'thread' };
        const big = b.bossType === 'ciclone' || b.bossType === 'rainha', final = b.bossType === 'aranha';
        this.intro = {
          t: 0, T: final ? 4.8 : (big ? 3.8 : 3.0), tk: tkMap[b.bossType] || 'drop', bx: b.x, by: b.y,
          final, flags: {}, vis: this.getVisibleWorldSize()
        };
        b.introFx = true; b.iscale = 1; b.rot = 0; b.gy = 0;
        this.player.invuln = Math.max(this.player.invuln, this.intro.T + 0.8);
        this.updateBossIntro(0);
        if (this.cb.onBossIntro) this.cb.onBossIntro({ name: b.name, sub: b.sub, wave: this.run.wave, final, T: this.intro.T });
        return true;
      }

      skipBossIntro() {
        const it = this.intro;
        if (!it || it.t < 0.6 || it.skipped) return;
        it.skipped = true;
        it.t = Math.max(it.t, it.T - 0.45);
        if (this.cb.onBossIntroEnd) this.cb.onBossIntroEnd();
      }

      updateBossIntro(dt) {
        const it = this.intro, b = this.boss;
        if (!it || !b) { this.intro = null; this.introZoom = 1; return; }
        it.t += dt;
        const k = it.t, T = it.T, vis = it.vis;
        const ease = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
        const e = Math.min(1, Math.max(0, (k - 0.4) / 0.8));
        let x = it.bx, y = it.by, rot = 0;
        switch (it.tk) {
          case 'drop': y = it.by - (1 - e * e) * vis.h * 0.75; break;
          case 'thread': y = it.by - (1 - ease(e)) * vis.h * 0.85; b.thread = true; break;
          case 'slide': x = it.bx + (1 - ease(e)) * vis.w * 0.7; break;
          case 'roll': x = it.bx + (1 - ease(e)) * vis.w * 0.7; rot = -(1 - ease(e)) * 14; break;
          case 'rise': y = it.by + (1 - ease(e)) * 150; break;
          case 'jump': x = it.bx + (1 - e) * vis.w * 0.55; y = it.by - Math.sin(e * Math.PI) * 150; break;
        }
        b.x = x; b.y = y; b.rot = rot; b.gy = it.by - y;
        b.iscale = (k > 1.5 && k < 2.4) ? 1 + 0.12 * Math.sin((k - 1.5) / 0.9 * Math.PI) : 1;
        if (e >= 1 && !it.flags.land) {
          it.flags.land = true;
          b.thread = false;
          this.addShake(0.7);
          this.shockwaves.push({ x: it.bx, y: it.by + b.r * 0.6, r: 10, maxR: 150, color: '#E8D5B0', life: 0.4, maxLife: 0.4 });
          for (let i = 0; i < 16; i++) {
            const a = Math.random() * Math.PI * 2;
            this.particles.push({ x: it.bx + Math.cos(a) * b.r * 0.6, y: it.by + b.r * 0.7, vx: Math.cos(a) * MathUtil.rand(40, 170), vy: -MathUtil.rand(10, 90), r: MathUtil.rand(4, 8), color: '#E1CDAF', life: 0.7, maxLife: 0.7 });
          }
          this.audio.sfx(it.tk === 'drop' || it.tk === 'thread' || it.tk === 'jump' ? 'bossSlam' : 'bossRoll', { pan: this.sfxPan(it.bx) });
        }
        if (k > 1.5 && !it.flags.name) {
          it.flags.name = true;
          this.addShake(0.45);
          this.audio.sfx('bossSlam', { vol: 0.8 });
          this.shockwaves.push({ x: it.bx, y: it.by, r: 20, maxR: 230, color: it.final ? '#F2B84B' : '#FF5E5B', life: 0.5, maxLife: 0.5 });
        }
        if (it.final && k > 3.4 && !it.flags.p2) {
          it.flags.p2 = true;
          this.addShake(0.6);
          this.audio.sfx('bossPhase2');
          this.shockwaves.push({ x: it.bx, y: it.by, r: 20, maxR: 300, color: '#F2B84B', life: 0.6, maxLife: 0.6 });
        }
        const f = ease((k - 0.3) / 0.7) * (1 - ease((k - (T - 0.6)) / 0.5));
        this.introZoom = 1 + 0.25 * f;
        const px = this.player.x, py = this.player.y;
        this.player.x = px + (it.bx - px) * f * 0.85;
        this.player.y = py + (it.by - py) * f * 0.85;
        this.updateCamera(Math.max(dt, 0.016) * 1.6);
        this.player.x = px; this.player.y = py;
        this.updateEffects(dt);
        if (k >= T) this.endBossIntro();
      }

      endBossIntro() {
        const b = this.boss, it = this.intro;
        this.intro = null;
        this.introZoom = 1;
        if (b) {
          b.x = it.bx; b.y = it.by; b.rot = 0; b.iscale = 1; b.gy = 0; b.thread = false; b.introFx = false;
          b.state = 'chase'; b.stateTimer = 1.6;
        }
        this.player.invuln = Math.max(this.player.invuln > 0 ? Math.min(this.player.invuln, 0.6) : 0, 0.6);
        if (!it.skipped && this.cb.onBossIntroEnd) this.cb.onBossIntroEnd();
        this.pushHud(true);
      }

