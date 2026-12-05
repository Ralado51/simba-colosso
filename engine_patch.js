      // ===================== Chefes novos: um por onda =====================
      bossSpawnEnemy(type, x, y) {
        if (this.enemies.length >= 115) return;
        const w = this.run.wave;
        const baseHp = { poeira: 34, roomba: 56, meia: 48, chinelo: 58, secador: 68, gato: 105 }[type] || 38;
        const baseSpd = { poeira: 126, roomba: 148, meia: 104, chinelo: 156, secador: 108, gato: 162 }[type] || 124;
        const r = { poeira: 15, roomba: 19, meia: 17, chinelo: 19, secador: 20, gato: 23 }[type] || 17;
        const hp = baseHp + w * 9;
        this.enemies.push({
          type, x: MathUtil.clamp(x, 40, this.arenaW - 40), y: MathUtil.clamp(y, 40, this.arenaH - 40), vx: 0, vy: 0, r,
          hp, maxHp: hp, speed: baseSpd + Math.min(68, w * 4.5), dmg: 10 + w * 2, elite: false, flashTimer: 0,
          shootCd: MathUtil.rand(1.2, 2.5), telegraph: 0, dashAngle: 0, dashTimer: 0, orbCooldown: 0, angle: 0, dir: 1
        });
      }

      bossShot(b, ang, kind, spd, dmg, r, life) {
        this.projectiles.push({
          x: b.x, y: b.y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
          r: r || 8, dmg, life: life || 3.2, isEnemy: true, projKind: kind, color: '#FFFFFF'
        });
      }

      bossHit(b, dmg) {
        const p = this.player;
        if (p.invuln <= 0 && p.dashActive <= 0 && this.state === 'PLAYING') b.hitFlag = true;
        this.hurtPlayer(dmg);
      }

      bossMinions(b, type, n) {
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2;
          this.bossSpawnEnemy(type, b.x + Math.cos(a) * 70, b.y + Math.sin(a) * 70);
        }
      }

      bossLight(b, ang) {
        const p = this.player, ph2 = b.phase >= 2;
        const fan = (n, spread, kind, spd, dmg, r) => {
          for (let i = 0; i < n; i++) this.bossShot(b, ang + (n === 1 ? 0 : (i / (n - 1) - 0.5) * spread), kind, spd, dmg, r);
        };
        const ring = (n, kind, spd, dmg, r) => {
          const o = Math.random() * 6.28;
          for (let i = 0; i < n; i++) this.bossShot(b, o + i * 6.2832 / n, kind, spd, dmg, r);
        };
        switch (b.bossType) {
          case 'bolota': this.bossMinions(b, 'poeira', ph2 ? 4 : 3); break;
          case 'cleide': fan(ph2 ? 7 : 5, 1.0, 'pelo', 230, 12, 9); this.bossMinions(b, 'poeira', 2); break;
          case 'chinelada': fan(ph2 ? 7 : 5, 1.1, 'chinelo', 250, 14, 9); this.bossMinions(b, 'chinelo', ph2 ? 3 : 2); break;
          case 'furacao': fan(3, 0.7, 'heat', 300, 10, 9); this.bossMinions(b, 'secador', ph2 ? 2 : 1); break;
          case 'rainha': this.bossMinions(b, 'roomba', ph2 ? 3 : 2); break;
          case 'gato': {
            const a = Math.random() * 6.283;
            b.x = MathUtil.clamp(p.x + Math.cos(a) * 130, 60, this.arenaW - 60);
            b.y = MathUtil.clamp(p.y + Math.sin(a) * 130, 60, this.arenaH - 60);
            this.shockwaves.push({ x: b.x, y: b.y, r: 10, maxR: 95, color: '#CFC9D8', life: 0.25, maxLife: 0.25 });
            if (MathUtil.dist(p.x, p.y, b.x, b.y) < 95 + p.r) this.bossHit(b, 16);
            break;
          }
          case 'tv': ring(ph2 ? 14 : 10, 'static', 200, 12, 8); break;
          case 'aranha': fan(ph2 ? 7 : 5, 0.9, 'web', 215, 12, 9); this.bossMinions(b, 'poeira', 2); break;
        }
      }

      bossHeavyAct(b) {
        const p = this.player, ph2 = b.phase >= 2, T = BossRoster.TELE[BossRoster.CFG[b.bossType].heavy];
        const kind = BossRoster.CFG[b.bossType].heavy;
        b.air = false;
        const go = (spd, dur) => { b.state = 'act'; b.stateTimer = dur; b.vx = Math.cos(b.telegraphAngle) * spd; b.vy = Math.sin(b.telegraphAngle) * spd; };
        if (kind === 'roll') go(ph2 ? 600 : 520, 0.85);
        else if (kind === 'dash') go(ph2 ? 900 : 780, 0.6);
        else if (kind === 'pounce') go(ph2 ? 760 : 680, 0.42);
        else {
          b.state = 'act'; b.stateTimer = 0.3; b.vx = 0; b.vy = 0;
          const dist = MathUtil.dist(p.x, p.y, b.x, b.y);
          if (kind === 'sweep') {
            const ang = Math.atan2(p.y - b.y, p.x - b.x), diff = Math.abs(Math.atan2(Math.sin(ang - b.telegraphAngle), Math.cos(ang - b.telegraphAngle)));
            this.shockwaves.push({ x: b.x, y: b.y, r: 20, maxR: T.len, color: '#D8B15A', life: 0.22, maxLife: 0.22 });
            if (dist < T.len + p.r && diff < T.arc / 2) this.bossHit(b, 24);
            this.bossMinions(b, 'poeira', 3);
          } else if (kind === 'slam' || kind === 'drop') {
            b.x = MathUtil.clamp(b.tx, 60, this.arenaW - 60); b.y = MathUtil.clamp(b.ty, 60, this.arenaH - 60);
            this.shockwaves.push({ x: b.x, y: b.y, r: 12, maxR: T.r + 25, color: kind === 'drop' ? '#C9B8F0' : '#3FB5A8', life: 0.32, maxLife: 0.32 });
            this.addShake(0.45);
            if (MathUtil.dist(p.x, p.y, b.x, b.y) < T.r + p.r) this.bossHit(b, 26);
            if (kind === 'drop' && ph2) for (let i = 0; i < 8; i++) this.bossShot(b, i * 0.785, 'web', 230, 12, 9);
          } else if (kind === 'spin') {
            this.shockwaves.push({ x: b.x, y: b.y, r: 20, maxR: T.r + 20, color: '#BAE6FD', life: 0.3, maxLife: 0.3 });
            this.addShake(0.3);
            if (dist < T.r + p.r) this.bossHit(b, 24);
          } else if (kind === 'beam') {
            const ux = Math.cos(b.telegraphAngle), uy = Math.sin(b.telegraphAngle);
            const px = p.x - b.x, py = p.y - b.y, along = px * ux + py * uy, perp = Math.abs(px * -uy + py * ux);
            for (let s = 0; s < 18; s++) {
              const dd = s * 50;
              this.shockwaves.push({ x: b.x + ux * dd, y: b.y + uy * dd, r: 6, maxR: 46, color: '#FFFFFF', life: 0.28, maxLife: 0.28 });
            }
            this.addShake(0.35);
            if (along > 0 && along < T.len && perp < T.w / 2 + p.r) this.bossHit(b, 26);
          }
        }
      }

      updateBossNew(dt) {
        const b = this.boss, p = this.player, C = BossRoster.CFG[b.bossType];
        if (b.flashTimer > 0) b.flashTimer -= dt;
        if (b.orbCooldown > 0) b.orbCooldown -= dt;
        if (b.phase === 1 && b.hp <= b.maxHp * 0.5) {
          b.phase = 2;
          this.addShake(0.4);
          this.shockwaves.push({ x: b.x, y: b.y, r: 20, maxR: 260, color: '#FF5E5B', life: 0.45, maxLife: 0.45 });
          this.addFloatText(b.x, b.y - 54, 'FASE 2 ENFURECIDA!', '#FF5E5B', 18);
          this.spawnEnemyWaveBurst(3);
        }
        const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) || 1, ph2 = b.phase >= 2;
        b.aim = Math.atan2(dy, dx);
        b.stateTimer -= dt;
        const spd = C.speed * (ph2 ? 1.25 : 1);

        if (b.state === 'chase') {
          let mv = 1;
          if ((b.bossType === 'tv' || b.bossType === 'furacao') && d < 240) mv = -0.7;
          b.vx = MathUtil.lerp(b.vx, (dx / d) * spd * mv, dt * 4);
          b.vy = MathUtil.lerp(b.vy, (dy / d) * spd * mv, dt * 4);
          if (b.stateTimer <= 0) {
            b.cycle = (b.cycle || 0) + 1;
            b.heavy = b.cycle % 2 === 0;
            b.hitFlag = false;
            b.state = 'windup';
            b.telegraphAngle = b.aim; b.tx = p.x; b.ty = p.y;
            b.windTotal = b.heavy ? C.wind * (ph2 ? 0.82 : 1) : 0.45;
            b.stateTimer = b.windTotal;
            const kd = C.heavy;
            b.air = !!b.heavy && (kd === 'slam' || kd === 'drop');
            if (b.heavy) this.audio.playBossWarning && this.audio.playBossWarning();
          }
        } else if (b.state === 'windup') {
          b.vx *= 0.85; b.vy *= 0.85;
          if (b.heavy) {
            const kd = C.heavy, lockAt = kd === 'beam' ? 0.4 : 0.3;
            if (b.stateTimer > lockAt) {
              if (TELE_LINE[kd] || kd === 'sweep') {
                const diff = Math.atan2(Math.sin(b.aim - b.telegraphAngle), Math.cos(b.aim - b.telegraphAngle));
                b.telegraphAngle += diff * Math.min(1, dt * 4.5);
              } else if (kd === 'slam' || kd === 'drop') {
                b.tx += (p.x - b.tx) * Math.min(1, dt * 2.6); b.ty += (p.y - b.ty) * Math.min(1, dt * 2.6);
              }
            }
            if (kd === 'spin' && d < 330 && p.dashActive <= 0) {
              const pull = 85 * dt;
              p.x = MathUtil.clamp(p.x - (dx / d) * pull, 36, this.arenaW - 36);
              p.y = MathUtil.clamp(p.y - (dy / d) * pull, 36, this.arenaH - 36);
            }
          }
          if (b.stateTimer <= 0) {
            if (b.heavy) this.bossHeavyAct(b);
            else { this.bossLight(b, b.aim); b.state = 'recover'; b.stateTimer = 0.6; }
          }
        } else if (b.state === 'act') {
          if (b.stateTimer <= 0) {
            b.vx = 0; b.vy = 0;
            if (b.heavy && !b.hitFlag) {
              b.state = 'stun'; b.stateTimer = b.bossType === 'aranha' ? 1.2 : 1.5;
              this.addFloatText(b.x, b.y - b.r - 28, 'ABERTURA!', '#FFD84A', 17);
              this.shockwaves.push({ x: b.x, y: b.y, r: 10, maxR: 80, color: '#FFD84A', life: 0.3, maxLife: 0.3 });
            } else { b.state = 'recover'; b.stateTimer = 0.7; }
          }
        } else if (b.state === 'stun') {
          b.vx *= 0.8; b.vy *= 0.8;
          if (b.stateTimer <= 0) { b.state = 'chase'; b.stateTimer = ph2 ? 1.3 : 1.9; }
        } else { // recover
          b.vx *= 0.9; b.vy *= 0.9;
          if (b.stateTimer <= 0) { b.state = 'chase'; b.stateTimer = ph2 ? 1.3 : 1.9; }
        }

        b.x = MathUtil.clamp(b.x + b.vx * dt, 60, this.arenaW - 60);
        b.y = MathUtil.clamp(b.y + b.vy * dt, 60, this.arenaH - 60);
        if (b.state !== 'stun' && !b.air && MathUtil.dist(p.x, p.y, b.x, b.y) < p.r + b.r - 4) this.bossHit(b, 20);
      }

