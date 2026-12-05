      // ===== Cena da Vitória: o rei do sofá =====
      startVictoryScene(done) {
        const cv = document.getElementById('victoryScene');
        if (!cv || this.vs) { done(); return; }
        const T = 8.6, DELAY = 0.9;
        const ctx = cv.getContext('2d');
        const rig = new SimbaRig(0, 0); rig.reset(0, 0);
        const charDef = this.saveMgr.getChar(), accId = this.saveMgr.data.equippedAccessory;
        const conf = [];
        for (let i = 0; i < 110; i++) conf.push({ x: Math.random(), y: -Math.random() * 380, v: 70 + Math.random() * 130, p: Math.random() * 6, c: ['#F2B84B', '#E5683B', '#6FD1A4', '#7FB2ff', '#FFFFFF', '#FF7A9C'][i % 6] });
        const vs = this.vs = { t: -DELAY, T, done, fin: false, sfx: false, barked: false, px: 0, py: 0, time: 0, last: performance.now(), raf: 0, can: false };
        const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
        const resize = () => {
          const dpr = Math.min(2, window.devicePixelRatio || 1);
          cv.width = Math.round(cv.clientWidth * dpr); cv.height = Math.round(cv.clientHeight * dpr); vs.dpr = dpr;
        };
        const skip = () => { if (vs.t > 0.6 && vs.t < T - 0.7) vs.t = T - 0.7; };
        const onKey = e => { if (!e.repeat) skip(); };
        vs.skip = skip; vs.onKey = onKey;
        window.addEventListener('pointerdown', skip); window.addEventListener('keydown', onKey);
        vs.resize = resize; window.addEventListener('resize', resize);
        document.body.classList.add('vscene');
        cv.classList.add('hidden'); cv.style.opacity = '0';
        const font = getComputedStyle(document.body).fontFamily || 'system-ui';
        const finish = () => {
          if (vs.fin) return; vs.fin = true;
          cancelAnimationFrame(vs.raf);
          window.removeEventListener('pointerdown', skip); window.removeEventListener('keydown', onKey); window.removeEventListener('resize', resize);
          cv.classList.add('hidden'); document.body.classList.remove('vscene');
          this.vs = null; done();
        };
        const text = (str, y, size, col, a, sc) => {
          if (a <= 0) return;
          ctx.save(); ctx.globalAlpha = a; ctx.translate(vs.W / 2, y); ctx.scale(sc || 1, sc || 1);
          ctx.font = '900 ' + size + 'px ' + font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineJoin = 'round'; ctx.strokeStyle = '#2A1B05'; ctx.lineWidth = size * 0.16; ctx.strokeText(str, 0, 0);
          ctx.shadowColor = col; ctx.shadowBlur = size * 0.5; ctx.fillStyle = col; ctx.fillText(str, 0, 0); ctx.restore();
        };
        const bone = (x, y, r, rot) => {
          ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
          ctx.shadowColor = '#FFD66B'; ctx.shadowBlur = 30; ctx.fillStyle = '#F2B84B';
          ctx.fillRect(-34, -8, 68, 16);
          for (const sx of [-34, 34]) for (const sy of [-9, 9]) { ctx.beginPath(); ctx.arc(sx, sy, 11, 0, 7); ctx.fill(); }
          ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(-28, -5, 50, 4);
          ctx.restore();
        };
        const frame = now => {
          vs.raf = requestAnimationFrame(frame);
          const dt = Math.min(0.05, (now - vs.last) / 1000); vs.last = now; vs.time += dt; vs.t += dt;
          const t = vs.t;
          if (t < 0) return;
          if (!vs.can) { vs.can = true; resize(); cv.classList.remove('hidden'); }
          const Wp = cv.width, Hp = cv.height, S = Hp / 540, W = Wp / S, H = 540; vs.W = W;
          ctx.setTransform(S, 0, 0, S, 0, 0);
          cv.style.opacity = String(Math.min(1, t / 0.5));
          // sala
          const wall = ctx.createLinearGradient(0, 0, 0, 400); wall.addColorStop(0, '#2c2438'); wall.addColorStop(1, '#4a3a52');
          ctx.fillStyle = wall; ctx.fillRect(0, 0, W, 400);
          ctx.fillStyle = '#1a1624';
          for (let i = 0; i < 5; i++) { const fx = W * (0.08 + i * 0.2); ctx.fillStyle = i % 2 ? '#3b2f48' : '#34293f'; ctx.fillRect(fx, 70, 90, 120); }
          const fl = ctx.createLinearGradient(0, 400, 0, 540); fl.addColorStop(0, '#6a5448'); fl.addColorStop(1, '#3a2c2a');
          ctx.fillStyle = fl; ctx.fillRect(0, 400, W, 140);
          ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, W, H);
          // feixe de luz
          const beam = sm((t - 0.6) / 1.2), cx = W / 2;
          ctx.fillStyle = 'rgba(255,232,170,' + (0.22 * beam) + ')';
          ctx.beginPath(); ctx.moveTo(cx - 90, 0); ctx.lineTo(cx + 90, 0); ctx.lineTo(cx + 300, 430); ctx.lineTo(cx - 300, 430); ctx.fill();
          // sofá
          const sy = 400;
          ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(cx, sy + 22, 270, 20, 0, 0, 7); ctx.fill();
          ctx.fillStyle = '#6d2c3a'; ctx.fillRect(cx - 250, sy - 150, 500, 110);
          ctx.fillStyle = '#7e3545'; ctx.fillRect(cx - 232, sy - 140, 464, 40);
          ctx.fillStyle = '#8a3b4a'; ctx.fillRect(cx - 250, sy - 60, 500, 70);
          ctx.fillStyle = '#7a3342'; ctx.fillRect(cx - 280, sy - 90, 48, 100); ctx.fillRect(cx + 232, sy - 90, 48, 100);
          ctx.fillStyle = '#9b4858'; for (const k of [-1, 0, 1]) ctx.fillRect(cx + k * 150 - 70, sy - 70, 140, 12);
          ctx.fillStyle = '#3a2418'; for (const k of [-250, 230]) ctx.fillRect(cx + k, sy + 8, 18, 18);
          const seatY = sy - 60;
          // Simba: corre, pula, pousa, pose
          let x, y, aim, bark = 0, fury = false, ju = 0;
          if (t < 2.0) { x = W * 0.12; y = 428; aim = 0; ju = 0; }
          else if (t < 3.6) { const j = (t - 2.0) / 1.6, e = sm(j); x = W * 0.12 + (cx - 80 - W * 0.12) * e; y = 428 + (seatY - 24 - 428) * e - Math.sin(j * Math.PI) * 120; aim = 0; ju = 1; }
          else { x = cx - 80 + Math.min(1, (t - 3.6) / 0.8) * 80; y = seatY - 24; aim = t > 4.4 ? -0.9 : 0; }
          if (t > 5.2) { aim = -1.1; }
          const moving = t >= 2.0 && t < 3.6;
          const vx = moving ? 260 : (t < 4.4 && t >= 3.6 ? 60 : 0), vy = moving ? -40 : 0;
          if (t > 5.0 && !vs.barked) { vs.barked = true; rig.barkOpen = 1.25; }
          if (t > 5.0) { rig.barkOpen = Math.max(rig.barkOpen, 0); }
          if (t > 4.0 && !vs.sfx) { vs.sfx = true; try { this.audio.sfx('victory'); } catch (e) {} }
          rig.update(dt, x, y, vx, vy, aim, t > 5.2 && t < 6.2, vs.time);
          Renderer.drawSimba(ctx, x, y, rig, { charDef, accessoryId: accId, aimAngle: aim, vx, vy, furyActive: false, invulnTimer: 0, chargePct: 0, time: vs.time, scale: 2.7 });
          // osso dourado
          if (t > 4.0) { const d = sm((t - 4.0) / 1.2); bone(x + 70, -30 + d * (y - 150 + 30), 1, Math.sin(t * 2) * 0.25); }
          // confete
          if (t > 4.0) {
            const k = t - 4.0;
            for (const c of conf) { const py = c.y + k * c.v * 2.2; if (py < H + 20) { ctx.fillStyle = c.c; ctx.fillRect(c.x * W + Math.sin(k * 3 + c.p) * 26, py, 6, 10); } }
          }
          // título
          const ta = sm((t - 5.6) / 0.5);
          if (ta > 0) {
            const s2 = 1 + (1 - ta) * 0.6;
            text('VITÓRIA', 150, Math.min(86, W * 0.12), '#F2B84B', ta, s2);
            text('O rei do sofá!', 214, Math.min(34, W * 0.052), '#FAF6EE', sm((t - 6.2) / 0.5));
          }
          // barras de cinema e saída
          const b = sm(t / 0.5) * 54; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, b); ctx.fillRect(0, H - b, W, b);
          const out = sm((t - (T - 0.7)) / 0.6);
          if (out > 0) { ctx.fillStyle = 'rgba(0,0,0,' + out + ')'; ctx.fillRect(0, 0, W, H); }
          if (t >= T) finish();
        };
        vs.raf = requestAnimationFrame(frame);
      }

