const OldDraw = {
      drawEnemy(ctx, e, time) {
        const { x, y, r, type, flashTimer, elite, dir = 1 } = e;
        ctx.save();
        ctx.translate(x, y);

        // Contact shadow
        ctx.fillStyle = 'rgba(0,0,0,0.34)';
        ctx.beginPath();
        ctx.ellipse(0, r * 0.72, r * 0.88, r * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Elite aura ring
        if (elite) {
          ctx.strokeStyle = '#F2B84B';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, r + 5 + Math.sin(time * 8) * 2, 0, Math.PI * 2);
          ctx.stroke();
        }

        const isFlashing = flashTimer > 0;
        const bob = Math.sin(time * 9 + x * 0.05) * 2.5;

        if (type === 'poeira') {
          ctx.fillStyle = isFlashing ? '#FFFFFF' : '#7D7487';
          ctx.strokeStyle = '#36303D';
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2 + time * 2;
            const rr = r * (0.85 + Math.sin(a * 3 + time * 6) * 0.16);
            const px = Math.cos(a) * rr;
            const py = Math.sin(a) * rr + bob;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Angry red eyes
          ctx.fillStyle = '#FF5E5B';
          ctx.beginPath();
          ctx.arc(-5, -2 + bob, 2.8, 0, Math.PI * 2);
          ctx.arc(5, -2 + bob, 2.8, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'roomba') {
          // Spinning robotic vacuum
          ctx.fillStyle = isFlashing ? '#FFFFFF' : '#2C313D';
          ctx.strokeStyle = '#94A3B8';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Spinning brush whiskers
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 2;
          for (let i = 0; i < 3; i++) {
            const a = time * 10 + (i * Math.PI * 2) / 3;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(a) * (r + 5), Math.sin(a) * (r + 5));
            ctx.stroke();
          }
          ctx.fillStyle = Math.sin(time * 12) > 0 ? '#FF5E5B' : '#F2B84B';
          ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
        } else if (type === 'carteiro') {
          ctx.fillStyle = isFlashing ? '#FFFFFF' : '#3B5998';
          ctx.strokeStyle = '#1B2A4A';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-r * 0.72, -r * 0.8 + bob, r * 1.44, r * 1.5, 9);
          ctx.fill();
          ctx.stroke();
          // Hat visor + envelope bag
          ctx.fillStyle = '#F2B84B';
          ctx.fillRect(-r * 0.65, -r * 0.85 + bob, r * 1.3, 6);
          ctx.fillStyle = '#FAF6EE';
          ctx.fillRect(r * 0.25 * dir, -2 + bob, 11, 8);
          ctx.fillStyle = '#1E293B';
          ctx.beginPath();
          ctx.arc(-4, -5 + bob, 2.3, 0, Math.PI * 2);
          ctx.arc(4, -5 + bob, 2.3, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'chinelo') {
          // Striped danger lane telegraph before dash
          if (e.telegraph > 0) {
            ctx.save();
            ctx.rotate(e.dashAngle);
            const laneLen = 175;
            const laneW = 34;
            ctx.fillStyle = 'rgba(255, 76, 70, 0.16)';
            ctx.fillRect(0, -laneW / 2, laneLen, laneW);
            ctx.save();
            ctx.beginPath();
            ctx.rect(0, -laneW / 2, laneLen, laneW);
            ctx.clip();
            ctx.strokeStyle = 'rgba(255, 190, 60, 0.55)';
            ctx.lineWidth = 4;
            const dashShift = (time * 160) % 24;
            for (let sx = -24 + dashShift; sx < laneLen + 24; sx += 24) {
              ctx.beginPath();
              ctx.moveTo(sx, -laneW / 2);
              ctx.lineTo(sx + 12, 0);
              ctx.lineTo(sx, laneW / 2);
              ctx.stroke();
            }
            ctx.restore();
            ctx.strokeStyle = 'rgba(255, 94, 91, 0.85)';
            ctx.setLineDash([7, 5]);
            ctx.lineWidth = 2;
            ctx.strokeRect(0, -laneW / 2, laneLen, laneW);
            ctx.setLineDash([]);
            ctx.restore();
          }
          ctx.rotate(e.angle || 0);
          // Disproportionate Brazilian rubber flip-flop silhouette
          const fl = r * 1.48;
          const fw = r * 0.72;
          ctx.fillStyle = isFlashing ? '#FFFFFF' : '#1D4ED8';
          ctx.strokeStyle = '#E0F2FE';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(-fl * 0.88, -fw * 0.68);
          ctx.quadraticCurveTo(0, -fw * 1.05, fl * 0.72, -fw * 0.88);
          ctx.quadraticCurveTo(fl * 1.12, 0, fl * 0.72, fw * 0.88);
          ctx.quadraticCurveTo(0, fw * 1.05, -fl * 0.88, fw * 0.68);
          ctx.quadraticCurveTo(-fl * 1.04, 0, -fl * 0.88, -fw * 0.68);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          if (!isFlashing) {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
            ctx.beginPath();
            ctx.arc(-fl * 0.48, 0, 2.2, 0, Math.PI * 2);
            ctx.arc(-fl * 0.2, -fw * 0.32, 2, 0, Math.PI * 2);
            ctx.arc(-fl * 0.2, fw * 0.32, 2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.strokeStyle = isFlashing ? '#93C5FD' : '#FACC15';
          ctx.lineWidth = 4.6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-fl * 0.34, -fw * 0.68);
          ctx.quadraticCurveTo(fl * 0.14, -fw * 0.22, fl * 0.42, 0);
          ctx.quadraticCurveTo(fl * 0.14, fw * 0.22, -fl * 0.34, fw * 0.68);
          ctx.stroke();
          ctx.fillStyle = '#F8FAFC';
          ctx.beginPath();
          ctx.arc(fl * 0.42, 0, 3.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'secador') {
          ctx.rotate(e.angle || 0);
          ctx.fillStyle = isFlashing ? '#FFFFFF' : '#E11D48';
          ctx.strokeStyle = '#FDA4AF';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-r * 0.8, -r * 0.55, r * 1.6, r * 1.1, 8);
          ctx.fill();
          ctx.stroke();
          // Nozzle
          ctx.fillStyle = '#CBD5E1';
          ctx.fillRect(r * 0.6, -r * 0.35, 10, r * 0.7);
        } else if (type === 'gato') {
          ctx.fillStyle = isFlashing ? '#FFFFFF' : '#FB923C';
          ctx.strokeStyle = '#7C2D12';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.ellipse(0, bob, r * 0.92, r * 0.78, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Cat ears
          ctx.beginPath();
          ctx.moveTo(-12, -10 + bob); ctx.lineTo(-16, -24 + bob); ctx.lineTo(-4, -14 + bob);
          ctx.moveTo(12, -10 + bob); ctx.lineTo(16, -24 + bob); ctx.lineTo(4, -14 + bob);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath();
          ctx.arc(-6, -3 + bob, 3.2, 0, Math.PI * 2);
          ctx.arc(6, -3 + bob, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Elite golden crown
        if (elite) {
          ctx.fillStyle = '#F2B84B';
          ctx.beginPath();
          ctx.moveTo(-8, -r - 4); ctx.lineTo(-9, -r - 13); ctx.lineTo(-3, -r - 8);
          ctx.lineTo(0, -r - 15); ctx.lineTo(3, -r - 8); ctx.lineTo(9, -r - 13);
          ctx.lineTo(8, -r - 4);
          ctx.closePath();
          ctx.fill();
        }

        // HP bar if damaged
        if (e.hp < e.maxHp) {
          const bw = r * 2;
          ctx.fillStyle = 'rgba(0,0,0,0.65)';
          ctx.fillRect(-bw / 2, -r - 11, bw, 4);
          ctx.fillStyle = elite ? '#F2B84B' : '#FF5E5B';
          ctx.fillRect(-bw / 2, -r - 11, bw * Math.max(0, e.hp / e.maxHp), 4);
        }

        ctx.restore();
      }
};
