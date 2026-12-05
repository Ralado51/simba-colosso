      /* ===== V22: IA dos inimigos (interceptação, flanco, tiros antecipados, zonas e eventos) ===== */
      aiInit(e) {
        const A = BALANCE.AI;
        e.side = Math.random() < 0.5 ? -1 : 1;
        e.role = 'direct';
        if (e.type === 'poeira') {
          const r = Math.random();
          if (e.elite || r < A.poeira.flankChance) e.role = 'flank';
        }
        e.shots = 0;
        e.lungeCd = (A[e.type] && A[e.type].cd ? A[e.type].cd * Math.random() : 0) + 1;
        if (e.type === 'roomba') e.lungeCd = MathUtil.rand(A.roomba.rushMin, A.roomba.rushMax);
        if (e.type === 'gato') { e.orbitT = MathUtil.rand(A.gato.orbitMin, A.gato.orbitMax); }
        e.lane = (e.type === 'roomba' || e.type === 'gato');
      }

      aiLead(e, spd, acc, maxLead) {
        const p = this.player;
        const d = Math.hypot(p.x - e.x, p.y - e.y);
        const ramp = Math.min(1, Math.max(0, (this.run.wave - 1) / BALANCE.AI.leadRampWaves));
        const t = Math.min(maxLead, d / Math.max(80, spd)) * acc * ramp;
        return { x: MathUtil.clamp(p.x + p.vx * t, 40, this.arenaW - 40), y: MathUtil.clamp(p.y + p.vy * t, 40, this.arenaH - 40) };
      }

      aiSteer(e, tx, ty, spd, dt, k) {
        const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy) || 1;
        e.vx = MathUtil.lerp(e.vx, (dx / d) * spd, Math.min(1, dt * (k || 7)));
        e.vy = MathUtil.lerp(e.vy, (dy / d) * spd, Math.min(1, dt * (k || 7)));
      }

      /* investida com aviso: telegraph (faixa) -> trava a mira -> dash. Retorna true enquanto está em curso. */
      aiLunge(e, dt, P) {
        if (e.dashTimer > 0) {
          e.dashTimer -= dt;
          e.vx = Math.cos(e.dashAngle) * P.speed; e.vy = Math.sin(e.dashAngle) * P.speed;
          return true;
        }
        if (e.telegraph > 0) {
          e.telegraph -= dt;
          if (e.telegraph > P.lock) {
            const pt = this.aiLead(e, P.speed, 1, P.tele + P.dur * 0.5);
            const want = Math.atan2(pt.y - e.y, pt.x - e.x);
            const da = Math.atan2(Math.sin(want - e.dashAngle), Math.cos(want - e.dashAngle));
            e.dashAngle += da * Math.min(1, dt * 7);   // a faixa acompanha o Simba e trava no fim: dá para ler e reagir
          }
          e.vx *= 0.85; e.vy *= 0.85;
          if (e.telegraph <= 0) e.dashTimer = P.dur;
          return true;
        }
        return false;
      }

      aiStartLunge(e, P) {
        const p = this.player;
        const pt = this.aiLead(e, P.speed, 1, P.tele + P.dur * 0.5);
        e.dashAngle = Math.atan2(pt.y - e.y, pt.x - e.x);
        e.telegraph = P.tele;
        e.laneLen = P.laneLen; e.laneW = P.laneW;
        this.audio.sfx('bossTele', { pan: this.sfxPan(e.x), vol: 0.5 * this.sfxVol(e.x, e.y) });
      }

      aiShot(e, spd, kind, lead, fan, spread) {
        const p = this.player;
        const L = this.aiLead(e, spd, lead, 1.1);
        const base = Math.atan2(L.y - e.y, L.x - e.x);
        const n = fan ? 3 : 1;
        for (let k = 0; k < n; k++) {
          const a = base + (n === 1 ? 0 : (k - 1) * spread);
          this.projectiles.push({
            x: e.x, y: e.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: 7, dmg: e.dmg, life: 2.8, isEnemy: true,
            projKind: kind, color: e.type === 'secador' ? WIND.color : '#FAF6EE'
          });
        }
        if (this.audio.sfx) this.audio.sfx(kind === 'pelo' ? 'shotPelo' : 'shotStatic', { pan: this.sfxPan(e.x), vol: 0.45 * this.sfxVol(e.x, e.y) });
      }

      /* retorna true se a IA nova cuidou do movimento/ataque deste inimigo */
      aiStep(e, dt, dx, dy, d, ang) {
        const A = BALANCE.AI, p = this.player, w = this.run.wave;
        if (e.role === undefined) this.aiInit(e);
        if (e.lungeCd > 0) e.lungeCd -= dt;
        const t = e.type;
        if (t === 'poeira') {
          const C = A.poeira, L = this.aiLead(e, e.speed, C.lead, C.maxLead);
          let tx = L.x, ty = L.y;
          if (e.role === 'flank' && d > C.flankRelease) {
            const vx = L.x - e.x, vy = L.y - e.y, vd = Math.hypot(vx, vy) || 1, off = e.side * Math.min(C.flankOffset, d * 0.45);
            tx += (-vy / vd) * off; ty += (vx / vd) * off;
          }
          this.aiSteer(e, tx, ty, e.speed, dt, 7);
          return true;
        }
        if (t === 'roomba') {
          const C = A.roomba;
          if (this.aiLunge(e, dt, C)) return true;
          const L = this.aiLead(e, e.speed, C.lead, C.maxLead);
          this.aiSteer(e, L.x, L.y, e.speed, dt, 7);
          if (w >= C.minWave && e.lungeCd <= 0 && d < C.rushRange && d > C.rushMinRange) {
            this.aiStartLunge(e, C); e.lungeCd = MathUtil.rand(C.rushMin, C.rushMax);
          }
          return true;
        }
        if (t === 'chinelo') {
          const C = A.chinelo;
          if (this.aiLunge(e, dt, C)) return true;
          const L = this.aiLead(e, e.speed, 0.6, 0.7);
          this.aiSteer(e, L.x, L.y, e.speed, dt, 6); e.angle = ang;
          if (d < C.range && e.lungeCd <= 0) { this.aiStartLunge(e, C); e.lungeCd = C.cd; }
          return true;
        }
        if (t === 'gato') {
          const C = A.gato;
          if (this.aiLunge(e, dt, C)) return true;
          e.orbitT -= dt;
          const sp = Math.hypot(p.vx, p.vy), ax = sp > 30 ? p.vx / sp : Math.cos(p.aimAngle), ay = sp > 30 ? p.vy / sp : Math.sin(p.aimAngle);
          const rot = e.side * 0.9, cs = Math.cos(rot), sn = Math.sin(rot);
          const tx = MathUtil.clamp(p.x + (ax * cs - ay * sn) * C.orbitR, 50, this.arenaW - 50), ty = MathUtil.clamp(p.y + (ax * sn + ay * cs) * C.orbitR, 50, this.arenaH - 50);
          this.aiSteer(e, tx, ty, e.speed, dt, 6);
          if (e.orbitT <= 0 && e.lungeCd <= 0 && d < C.range) { this.aiStartLunge(e, C); e.lungeCd = C.cd; e.orbitT = MathUtil.rand(C.orbitMin, C.orbitMax); e.side = -e.side; }
          return true;
        }
        if (t === 'meia' || t === 'secador' || t === 'carteiro') {
          const C = t === 'secador' ? A.secador : A.meia, pref = C.pref;
          const rad = d > pref ? 1 : (d < pref - 60 ? -0.7 : 0.0);
          const tang = C.orbit * e.side;
          const ux = dx / d, uy = dy / d;
          this.aiSteer(e, e.x + (ux * rad - uy * tang) * 100, e.y + (uy * rad + ux * tang) * 100, e.speed, dt, 5);
          e.angle = ang;
          e.shootCd -= dt;
          if (e.shootCd <= 0 && d < 480) {
            e.shootCd = C.shotCd; e.shots++;
            if (t === 'secador' && e.shots % A.secador.zoneEvery === 0 && d < A.secador.zoneRange) {
              const L = this.aiLead(e, 400, 1, 0.9);
              this.hazards.push({ x: L.x, y: L.y, r: A.secador.zoneR, delay: A.secador.zoneDelay, life: A.secador.zoneLife, tick: 0, dmg: A.secador.zoneDmg + Math.floor(w * 0.8), t: 0 });
              this.audio.sfx('bossTele', { pan: this.sfxPan(L.x), vol: 0.55 });
            } else {
              this.aiShot(e, C.shotSpeed, t === 'secador' ? 'heat' : 'pelo', C.lead, t === 'meia' && e.shots % A.meia.fanEvery === 0, A.meia.fanSpread);
            }
          }
          return true;
        }
        return false;
      }

      /* zonas quentes (hazards) e marcadores de spawn */
      updateAIWorld(dt) {
        const p = this.player;
        for (let i = this.hazards.length - 1; i >= 0; i--) {
          const h = this.hazards[i];
          h.t += dt;
          if (h.t >= h.delay) {
            h.tick -= dt;
            const inside = MathUtil.dist(p.x, p.y, h.x, h.y) < h.r + p.r * 0.6;
            if (h.kind === 'web') { if (inside) p.webSlow = 0.25; }
            else {
              if (h.tick <= 0 && inside) { h.tick = BALANCE.AI.secador.zoneTick; this.hurtPlayer(h.dmg, 'zona'); }
            }
          }
          if (h.t >= h.delay + h.life) this.hazards.splice(i, 1);
        }
        for (let i = this.spawnMarks.length - 1; i >= 0; i--) {
          const m = this.spawnMarks[i];
          m.t -= dt;
          if (m.t <= 0) {
            if (this.enemies.length < 115 && MathUtil.dist(p.x, p.y, m.x, m.y) > 160) {
              this.bossSpawnEnemy(m.type, m.x, m.y);
              const e = this.enemies[this.enemies.length - 1];
              if (e) { this.aiInit(e); if (m.type === 'poeira') e.role = 'flank'; this.audio.sfx('spawn', { pan: this.sfxPan(m.x), vol: 0.5 }); }
            }
            this.spawnMarks.splice(i, 1);
          }
        }
      }

      aiEventInterval(w) {
        let v = 0; for (const [mw, iv] of BALANCE.SPAWN_EVENTS.intervalByWave) if (w >= mw) v = iv; return v;
      }

      aiDirector(dt) {
        const S = BALANCE.SPAWN_EVENTS, run = this.run, w = run.wave;
        if (run.aiEvtT === undefined) run.aiEvtT = S.firstAt;
        const iv = this.aiEventInterval(w);
        if (!iv) return;
        run.aiEvtT -= dt;
        if (run.aiEvtT > 0) return;
        run.aiEvtT = iv + MathUtil.rand(-2, 2);
        const p = this.player, pool = [];
        if (w >= S.ahead.minWave) pool.push('ahead');
        if (w >= S.pincer.minWave) pool.push('pincer');
        if (w >= S.ring.minWave) pool.push('ring');
        if (!pool.length) return;
        const kind = run.aiLast === 'ring' ? pool[0] : MathUtil.pick(pool); run.aiLast = kind;
        const sp = Math.hypot(p.vx, p.vy), fx = sp > 30 ? p.vx / sp : Math.cos(p.aimAngle), fy = sp > 30 ? p.vy / sp : Math.sin(p.aimAngle);
        const put = (x, y, type) => {
          x = MathUtil.clamp(x, 60, this.arenaW - 60); y = MathUtil.clamp(y, 60, this.arenaH - 60);
          if (MathUtil.dist(p.x, p.y, x, y) < S.minDist * 0.8) return;
          this.spawnMarks.push({ x, y, t: S.warn + Math.random() * 0.25, type });
        };
        if (kind === 'ahead') {
          const C = S.ahead;
          for (let i = 0; i < C.count; i++) { const a = (i - (C.count - 1) / 2) * 0.55; put(p.x + (fx * Math.cos(a) - fy * Math.sin(a)) * 380, p.y + (fx * Math.sin(a) + fy * Math.cos(a)) * 380, C.type); }
        } else if (kind === 'pincer') {
          const C = S.pincer;
          for (const sd of [-1, 1]) for (let i = 0; i < C.count / 2; i++) { const a = sd * (1.25 + i * 0.22); put(p.x + (fx * Math.cos(a) - fy * Math.sin(a)) * 360, p.y + (fx * Math.sin(a) + fy * Math.cos(a)) * 360, C.type); }
        } else {
          const C = S.ring;
          for (let i = 0; i < C.count; i++) { const a = (i / C.count) * 6.2832 + Math.random() * 0.2; put(p.x + Math.cos(a) * C.radius, p.y + Math.sin(a) * C.radius, C.type); }
        }
        if (this.spawnMarks.length) this.audio.sfx('bossTele', { vol: 0.6 });
      }

      drawAIWorld(ctx) {
        const time = this.time;
        for (const h of this.hazards) {
          ctx.save();
          if (h.kind === 'web') {
            const act = h.t >= h.delay, left = act ? Math.min(1, (h.delay + h.life - h.t) / 0.6) : 0.5 + 0.3 * Math.sin(time * 18);
            ctx.globalAlpha = act ? 0.85 * left : left;
            ctx.strokeStyle = act ? 'rgba(235,240,255,.9)' : 'rgba(200,210,255,.7)'; ctx.lineWidth = act ? 2 : 3; if (!act) ctx.setLineDash([8, 6]);
            ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, 6.2832); ctx.stroke(); ctx.setLineDash([]);
            if (act) {
              ctx.fillStyle = 'rgba(210,220,255,.14)'; ctx.fill();
              ctx.lineWidth = 1.5; ctx.beginPath();
              for (let i = 0; i < 8; i++) { const a = i * 0.7854; ctx.moveTo(h.x, h.y); ctx.lineTo(h.x + Math.cos(a) * h.r, h.y + Math.sin(a) * h.r); }
              for (const rr of [0.35, 0.65]) { ctx.moveTo(h.x + h.r * rr, h.y); ctx.arc(h.x, h.y, h.r * rr, 0, 6.2832); }
              ctx.stroke();
            }
          } else if (h.t < h.delay) {
            const k = h.t / h.delay;
            ctx.globalAlpha = 0.5 + 0.3 * Math.sin(time * 18);
            ctx.strokeStyle = '#FF7A3B'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
            ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, 6.2832); ctx.stroke(); ctx.setLineDash([]);
            ctx.fillStyle = 'rgba(255,122,59,.16)'; ctx.beginPath(); ctx.arc(h.x, h.y, h.r * k, 0, 6.2832); ctx.fill();
          } else {
            const left = (h.delay + h.life - h.t) / h.life;
            ctx.globalAlpha = Math.min(1, left * 3) * 0.9;
            const g = ctx.createRadialGradient(h.x, h.y, 4, h.x, h.y, h.r);
            g.addColorStop(0, 'rgba(255,214,110,.55)'); g.addColorStop(0.7, 'rgba(255,94,60,.4)'); g.addColorStop(1, 'rgba(255,60,40,.12)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, 6.2832); ctx.fill();
            ctx.strokeStyle = 'rgba(255,190,90,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(h.x, h.y, h.r - 1 + Math.sin(time * 14) * 2, 0, 6.2832); ctx.stroke();
          }
          ctx.restore();
        }
        for (const m of this.spawnMarks) {
          const k = 1 - Math.max(0, m.t) / 1.2;
          ctx.save(); ctx.translate(m.x, m.y);
          ctx.globalAlpha = 0.45 + 0.4 * Math.sin(time * 16);
          ctx.strokeStyle = '#FF5E5B'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 26 - k * 8, 0, 6.2832); ctx.stroke();
          ctx.fillStyle = '#FF5E5B'; ctx.font = '900 20px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', 0, 1);
          ctx.restore();
        }
      }

