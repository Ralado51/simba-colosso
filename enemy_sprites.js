/* ==========================================================================
   EnemySprites — modelos dos inimigos comuns de "SIMBA: Colosso de 1,2 kg"
   Arte 100% procedural (Canvas2D) + folha de sprites pré-renderizada.

   API
     EnemySprites.bake(scale)      scale = devicePixelRatio * camZoom. Gera as folhas.
                                    Pode ser chamada de novo; ignora variação < 3%.
     EnemySprites.draw(ctx, e, t)  mesma assinatura de drawEnemy. Retorna true se
                                    desenhou, false se ainda não está pronto.
     EnemySprites.ready            true depois do primeiro bake.
     EnemySprites.MODELS           definições (usadas também pela página de modelos).

   Tipos aceitos: poeira, roomba, carteiro, chinelo, secador (= ventilador), gato.
   ========================================================================== */
(function (global) {
  'use strict';
  const TAU = Math.PI * 2;

  /* ---------------- helpers ---------------- */
  function rg(c, x0, y0, r0, x1, y1, r1, st) { const g = c.createRadialGradient(x0, y0, r0, x1, y1, r1); st.forEach(s => g.addColorStop(s[0], s[1])); return g; }
  function lg(c, x0, y0, x1, y1, st) { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(s => g.addColorStop(s[0], s[1])); return g; }
  function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, TAU); }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
  function eye(c, x, y, s, look, side, o) {
    o = o || {};
    c.save();
    c.fillStyle = '#FFFFFF'; c.strokeStyle = '#1B1220'; c.lineWidth = Math.max(1, s * 0.26);
    ell(c, x, y, s, s * 1.12); c.fill(); c.stroke();
    const px = x + look.x * s * 0.38, py = y + look.y * s * 0.34;
    c.fillStyle = o.iris || '#1B1220'; ell(c, px, py, s * 0.62, s * 0.7); c.fill();
    if (o.iris) { c.fillStyle = '#1B1220'; ell(c, px, py, s * 0.34, s * 0.4); c.fill(); }
    c.fillStyle = '#FFFFFF'; ell(c, px - s * 0.18, py - s * 0.22, s * 0.17, s * 0.17); c.fill();
    c.strokeStyle = o.brow || '#1B1220'; c.lineWidth = Math.max(1.4, s * 0.5); c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - side * s * 1.05, y - s * 0.82); c.lineTo(x + side * s * 1.1, y - s * 1.75); c.stroke();
    c.restore();
  }

  /* ---------------- modelos ----------------
     draw(c, r, p, ang): c já está transladado ao centro do inimigo.
       r   = raio base
       p   = fase da animação em [0,1) (ciclo fechado, repete sem emenda)
       ang = direção em radianos (olhar / rumo)
     L = duração do ciclo (s), FR = quadros, dirs = direções pré-renderizadas,
     half = meia-largura da célula em múltiplos de r, head = 'vel' | 'angle'. */
  const MODELS = {

    poeira: {
      r: 15, L: 1.4, FR: 14, dirs: 8, half: 1.65, head: 'vel',
      draw(c, r, p, ang) {
        const A = n => p * TAU * n;
        const sq = Math.sin(A(2));
        c.scale(1 + sq * 0.035, 1 - sq * 0.035);
        const N = 14, base = [.98, 1.12, .92, 1.06, .88, 1.14, .94, 1.04, .9, 1.1, .96, 1.07, .87, 1.09];
        const spin = Math.sin(A(1)) * 0.12;
        const pt = (i, rad) => { const a = i / N * TAU + spin; return [Math.cos(a) * rad, Math.sin(a) * rad]; };
        c.strokeStyle = '#6F6580'; c.lineWidth = 1.3; c.lineCap = 'round';
        [0.3, 1.2, 2.2, 3.6, 4.5, 5.5].forEach((a, i) => {
          const aa = a + Math.sin(A(1) + i * 1.7) * 0.18, x0 = Math.cos(aa) * r * 0.92, y0 = Math.sin(aa) * r * 0.92;
          const x1 = Math.cos(aa + 0.25) * r * 1.42, y1 = Math.sin(aa + 0.25) * r * 1.42;
          c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(Math.cos(aa - 0.2) * r * 1.25, Math.sin(aa - 0.2) * r * 1.25, x1, y1); c.stroke();
        });
        c.beginPath();
        let v = pt(0, r * 0.8); c.moveTo(v[0], v[1]);
        for (let i = 0; i < N; i++) {
          const w = 1 + Math.sin(A(1) + i * 1.9) * 0.07;
          const tp = pt(i + 0.5, r * 1.08 * base[i] * w);
          const nx = pt(i + 1, r * 0.8 * (0.96 + 0.06 * Math.sin(i * 2.3)));
          c.quadraticCurveTo(tp[0], tp[1], nx[0], nx[1]);
        }
        c.closePath();
        c.fillStyle = rg(c, -r * 0.35, -r * 0.45, r * 0.1, 0, 0, r * 1.15, [[0, '#C9C0D9'], [0.55, '#8F849F'], [1, '#554B65']]);
        c.fill(); c.strokeStyle = '#2B2434'; c.lineWidth = 2.2; c.lineJoin = 'round'; c.stroke();
        c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 1.5;
        for (let k = 0; k < 11; k++) {
          const a = k / 11 * TAU + 0.3; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42);
          c.quadraticCurveTo(Math.cos(a + 0.35) * r * 0.62, Math.sin(a + 0.35) * r * 0.62, Math.cos(a + 0.1) * r * 0.95, Math.sin(a + 0.1) * r * 0.95); c.stroke();
        }
        c.restore();
        const look = { x: Math.cos(ang), y: Math.sin(ang) };
        eye(c, -r * 0.33, -r * 0.1, r * 0.24, look, -1, { iris: '#E5484D' });
        eye(c, r * 0.33, -r * 0.1, r * 0.24, look, 1, { iris: '#E5484D' });
        c.fillStyle = '#2B2434'; ell(c, 0, r * 0.42, r * 0.3, r * 0.15); c.fill();
        c.fillStyle = '#FFFFFF';
        for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * r * 0.14 - r * 0.05, r * 0.3); c.lineTo(i * r * 0.14 + r * 0.05, r * 0.3); c.lineTo(i * r * 0.14, r * 0.4); c.fill(); }
      }
    },

    roomba: {
      r: 19, L: 1.0, FR: 12, dirs: 8, half: 2.0, head: 'vel',
      draw(c, r, p, ang) {
        const A = n => p * TAU * n;
        c.rotate(ang);
        for (let k = 0; k < 4; k++) {
          const f = ((p + k * 0.25) % 1);
          c.fillStyle = 'rgba(200,190,214,' + (0.32 * (1 - f)) + ')';
          ell(c, -r * (1.05 + f * 0.8), Math.sin(A(1) + k * 2) * r * 0.22, r * (0.1 + f * 0.2), r * (0.1 + f * 0.2)); c.fill();
        }
        c.save(); c.translate(r * 0.72, -r * 0.78);
        c.strokeStyle = '#38BDF8'; c.lineWidth = 2.4; c.lineCap = 'round';
        for (let i = 0; i < 4; i++) { const a = A(2) + i * TAU / 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4); c.stroke(); }
        c.fillStyle = '#0F172A'; ell(c, 0, 0, r * 0.09, r * 0.09); c.fill(); c.restore();
        c.fillStyle = rg(c, -r * 0.4, -r * 0.45, r * 0.1, 0, 0, r * 1.1, [[0, '#667088'], [0.55, '#2F3542'], [1, '#151820']]);
        ell(c, 0, 0, r, r); c.fill(); c.strokeStyle = '#0A0C11'; c.lineWidth = 2.4; c.stroke();
        c.lineCap = 'round'; c.strokeStyle = '#0F1218'; c.lineWidth = r * 0.2;
        c.beginPath(); c.arc(0, 0, r * 0.9, -1.1, 1.1); c.stroke();
        c.strokeStyle = 'rgba(148,163,184,.55)'; c.lineWidth = 1.4;
        c.beginPath(); c.arc(0, 0, r * 0.99, -0.95, 0.95); c.stroke();
        c.fillStyle = lg(c, 0, -r * 0.7, 0, r * 0.7, [[0, '#454C5E'], [1, '#222733']]);
        ell(c, 0, 0, r * 0.74, r * 0.74); c.fill(); c.strokeStyle = 'rgba(148,163,184,.3)'; c.lineWidth = 1.2; c.stroke();
        const head = Math.floor(p * 8) % 8;
        for (let i = 0; i < 8; i++) {
          const lit = ((i - head + 8) % 8) < 3;
          c.strokeStyle = lit ? '#38BDF8' : '#1E3A52'; c.lineWidth = 3;
          c.beginPath(); c.arc(0, 0, r * 0.58, i / 8 * TAU + 0.06, (i + 0.78) / 8 * TAU); c.stroke();
        }
        c.save(); c.translate(-r * 0.2, 0);
        const sw = A(1);
        c.fillStyle = 'rgba(56,189,248,.16)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * 0.8, sw, sw + 0.55); c.closePath(); c.fill();
        c.fillStyle = '#161A22'; c.strokeStyle = '#94A3B8'; c.lineWidth = 1.5; ell(c, 0, 0, r * 0.19, r * 0.19); c.fill(); c.stroke();
        c.fillStyle = '#38BDF8'; ell(c, Math.cos(sw) * r * 0.1, Math.sin(sw) * r * 0.1, r * 0.04, r * 0.04); c.fill();
        c.restore();
        c.fillStyle = '#07090D'; rr(c, r * 0.34, -r * 0.22, r * 0.42, r * 0.44, r * 0.1); c.fill();
        c.save(); c.shadowColor = '#FF5E5B'; c.shadowBlur = r * 0.5; c.fillStyle = '#FF5E5B';
        [-1, 1].forEach(s => { c.save(); c.translate(r * 0.57, s * r * 0.115); c.rotate(s * -0.55); rr(c, -r * 0.075, -r * 0.045, r * 0.15, r * 0.09, r * 0.04); c.fill(); c.restore(); });
        c.restore();
      }
    },

    carteiro: {
      r: 18, L: 1.4, FR: 16, dirs: 2, half: 1.6, head: 'angle',
      draw(c, r, p, ang) {
        const A = n => p * TAU * n;
        const dir = Math.cos(ang) >= 0 ? 1 : -1; c.scale(dir, 1);
        const w = Math.sin(A(2)), hop = -Math.abs(w) * r * 0.07, R = r;
        [-1, 1].forEach(s => {
          const sw = w * s, lift = Math.max(0, sw) * R * 0.14;
          c.fillStyle = '#1E2A4F'; rr(c, s * R * 0.27 - R * 0.12, R * 0.3 + hop, R * 0.24, R * 0.4, R * 0.08); c.fill();
          c.fillStyle = '#2B1D18'; c.strokeStyle = '#120B09'; c.lineWidth = 1.8;
          ell(c, s * R * 0.27 + R * 0.08, R * 0.74 - lift, R * 0.26, R * 0.15); c.fill(); c.stroke();
        });
        c.save(); c.translate(0, hop);
        c.fillStyle = '#2D4786'; c.strokeStyle = '#16213F'; c.lineWidth = 2;
        rr(c, -R * 0.78, -R * 0.2, R * 0.24, R * 0.55, R * 0.1); c.fill(); c.stroke();
        c.fillStyle = '#F2CDA8'; ell(c, -R * 0.66, R * 0.4, R * 0.12, R * 0.12); c.fill();
        c.fillStyle = lg(c, 0, -R * 0.4, 0, R * 0.7, [[0, '#5F86D6'], [1, '#2D4786']]);
        rr(c, -R * 0.6, -R * 0.38, R * 1.2, R * 1.1, R * 0.28); c.fill(); c.stroke();
        c.fillStyle = '#F2B84B'; c.fillRect(-R * 0.6 + 1, R * 0.08, R * 1.2 - 2, R * 0.13);
        c.fillStyle = '#16213F'; [-0.18, 0.18].forEach(x => { ell(c, R * x, -R * 0.12, R * 0.035, R * 0.035); c.fill(); });
        c.strokeStyle = '#5A3A1E'; c.lineWidth = R * 0.17; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-R * 0.42, -R * 0.28); c.lineTo(R * 0.46, R * 0.5); c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-R * 0.45, -R * 0.3); c.lineTo(R * 0.43, R * 0.47); c.stroke();
        [[-0.15, -0.4, -0.2], [0.12, -0.32, 0.18]].forEach(a => {
          c.save(); c.translate(R * (0.55 + a[0]), R * (0.2 + a[1])); c.rotate(a[2]);
          c.fillStyle = '#FAF6EE'; c.strokeStyle = '#8D8576'; c.lineWidth = 1.2; c.fillRect(-R * 0.18, -R * 0.12, R * 0.36, R * 0.26); c.strokeRect(-R * 0.18, -R * 0.12, R * 0.36, R * 0.26);
          c.fillStyle = '#E5484D'; c.fillRect(R * 0.06, -R * 0.1, R * 0.08, R * 0.07); c.restore();
        });
        c.fillStyle = '#C8873A'; c.strokeStyle = '#5A3A1E'; c.lineWidth = 2;
        rr(c, R * 0.28, R * 0.2, R * 0.58, R * 0.5, R * 0.1); c.fill(); c.stroke();
        c.fillStyle = '#A66A28'; rr(c, R * 0.28, R * 0.2, R * 0.58, R * 0.2, R * 0.08); c.fill(); c.strokeStyle = '#5A3A1E'; c.stroke();
        c.fillStyle = '#F2B84B'; ell(c, R * 0.57, R * 0.4, R * 0.05, R * 0.05); c.fill();
        const th = Math.sin(A(1)) * 0.25;
        c.save(); c.translate(R * 0.45, -R * 0.2); c.rotate(-0.5 + th);
        c.fillStyle = '#3B5CAA'; c.strokeStyle = '#16213F'; c.lineWidth = 2; rr(c, -R * 0.1, -R * 0.05, R * 0.62, R * 0.24, R * 0.1); c.fill(); c.stroke();
        c.fillStyle = '#F2CDA8'; ell(c, R * 0.6, R * 0.07, R * 0.13, R * 0.13); c.fill(); c.strokeStyle = '#8A5A3A'; c.stroke();
        c.translate(R * 0.7, -R * 0.1); c.rotate(0.4);
        c.fillStyle = '#FAF6EE'; c.strokeStyle = '#6B6458'; c.lineWidth = 1.3; c.fillRect(-R * 0.18, -R * 0.12, R * 0.36, R * 0.26); c.strokeRect(-R * 0.18, -R * 0.12, R * 0.36, R * 0.26);
        c.strokeStyle = '#B5AC9B'; c.beginPath(); c.moveTo(-R * 0.18, -R * 0.12); c.lineTo(0, R * 0.04); c.lineTo(R * 0.18, -R * 0.12); c.stroke();
        c.restore();
        const hx = R * 0.04, hy = -R * 0.68;
        c.fillStyle = rg(c, hx - R * 0.12, hy - R * 0.14, R * 0.04, hx, hy, R * 0.5, [[0, '#F9DDBE'], [1, '#D69E72']]);
        ell(c, hx, hy, R * 0.46, R * 0.44); c.fill(); c.strokeStyle = '#6F432A'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#F2CDA8'; ell(c, hx - R * 0.46, hy + R * 0.04, R * 0.09, R * 0.12); c.fill(); c.stroke();
        c.fillStyle = '#2F4A86'; c.strokeStyle = '#16213F'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(hx - R * 0.47, hy - R * 0.06); c.quadraticCurveTo(hx - R * 0.45, hy - R * 0.6, hx, hy - R * 0.6); c.quadraticCurveTo(hx + R * 0.45, hy - R * 0.6, hx + R * 0.47, hy - R * 0.06); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#F2B84B'; c.fillRect(hx - R * 0.47, hy - R * 0.2, R * 0.94, R * 0.1);
        c.fillStyle = '#C98A1E'; ell(c, hx + R * 0.34, hy - R * 0.2, R * 0.36, R * 0.07); c.fill(); c.strokeStyle = '#7A520F'; c.lineWidth = 1.5; c.stroke();
        c.fillStyle = '#F2B84B'; ell(c, hx, hy - R * 0.38, R * 0.09, R * 0.09); c.fill();
        const look = { x: 1, y: 0.1 };
        eye(c, hx - R * 0.15, hy + R * 0.1, R * 0.1, look, -1, {});
        eye(c, hx + R * 0.2, hy + R * 0.1, R * 0.1, look, 1, {});
        c.fillStyle = '#4A2E1B'; c.strokeStyle = '#2A180C'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(hx - R * 0.28, hy + R * 0.3); c.quadraticCurveTo(hx - R * 0.15, hy + R * 0.14, hx + R * 0.02, hy + R * 0.24); c.quadraticCurveTo(hx + R * 0.19, hy + R * 0.14, hx + R * 0.32, hy + R * 0.3);
        c.quadraticCurveTo(hx + R * 0.16, hy + R * 0.34, hx + R * 0.02, hy + R * 0.29); c.quadraticCurveTo(hx - R * 0.14, hy + R * 0.34, hx - R * 0.28, hy + R * 0.3); c.fill(); c.stroke();
        c.restore();
      }
    },

    chinelo: {
      r: 19, L: 0.5, FR: 4, dirs: 24, half: 2.2, head: 'angle',
      draw(c, r, p, ang) {
        const A = n => p * TAU * n;
        const wob = Math.sin(A(1)) * 0.05;
        c.rotate(ang + wob);
        const fl = r * 1.5, fw = r * 0.74;
        c.strokeStyle = 'rgba(250,246,238,.35)'; c.lineWidth = 2; c.lineCap = 'round';
        for (let i = -1; i <= 1; i++) {
          const len = r * 0.55 * (0.7 + 0.3 * Math.sin(A(1) + i));
          c.beginPath(); c.moveTo(-fl * 1.05, i * fw * 0.5); c.lineTo(-fl * 1.05 - len, i * fw * 0.5); c.stroke();
        }
        const sole = () => {
          c.beginPath();
          c.moveTo(-fl * 0.88, -fw * 0.68); c.quadraticCurveTo(0, -fw * 1.05, fl * 0.72, -fw * 0.88);
          c.quadraticCurveTo(fl * 1.12, 0, fl * 0.72, fw * 0.88); c.quadraticCurveTo(0, fw * 1.05, -fl * 0.88, fw * 0.68);
          c.quadraticCurveTo(-fl * 1.04, 0, -fl * 0.88, -fw * 0.68); c.closePath();
        };
        c.save(); c.translate(0, r * 0.13); sole(); c.fillStyle = '#0B3D2A'; c.fill(); c.strokeStyle = '#05281B'; c.lineWidth = 2.4; c.stroke(); c.restore();
        sole(); c.fillStyle = lg(c, -fl, 0, fl, 0, [[0, '#16A34A'], [0.5, '#4ADE80'], [1, '#22C55E']]); c.fill();
        c.save(); c.clip();
        c.strokeStyle = 'rgba(6,78,59,.32)'; c.lineWidth = 1.3;
        for (let x = -fl * 1.2; x < fl * 1.2; x += r * 0.34) { c.beginPath(); c.moveTo(x, -fw * 1.2); c.lineTo(x + fw * 1.2, 0); c.lineTo(x, fw * 1.2); c.stroke(); }
        c.fillStyle = 'rgba(255,255,255,.18)'; ell(c, fl * 0.1, -fw * 0.55, fl * 0.55, fw * 0.16); c.fill();
        c.restore();
        sole(); c.strokeStyle = '#064E3B'; c.lineWidth = 2.4; c.lineJoin = 'round'; c.stroke();
        const post = [fl * 0.5, 0], a1 = [-fl * 0.16, -fw * 0.74], a2 = [-fl * 0.16, fw * 0.74];
        c.lineCap = 'round';
        [['#A16207', r * 0.26], ['#FACC15', r * 0.19]].forEach(s => {
          c.strokeStyle = s[0]; c.lineWidth = s[1];
          c.beginPath(); c.moveTo(a1[0], a1[1]); c.quadraticCurveTo(fl * 0.2, -fw * 0.2, post[0], 0); c.quadraticCurveTo(fl * 0.2, fw * 0.2, a2[0], a2[1]); c.stroke();
        });
        c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(a1[0], a1[1] - r * 0.04); c.quadraticCurveTo(fl * 0.2, -fw * 0.24, post[0], -r * 0.04); c.stroke();
        c.fillStyle = '#FDE047'; c.strokeStyle = '#A16207'; c.lineWidth = 2; ell(c, post[0], 0, r * 0.14, r * 0.14); c.fill(); c.stroke();
        c.save(); c.translate(fl * 0.06, 0); c.rotate(-(ang + wob));
        const look = { x: Math.cos(ang), y: Math.sin(ang) };
        eye(c, -r * 0.2, 0, r * 0.13, look, -1, {});
        eye(c, r * 0.2, 0, r * 0.13, look, 1, {});
        c.restore();
      }
    },

    ventilador: {
      r: 20, L: 2.0, FR: 24, dirs: 2, half: 2.05, head: 'angle',
      draw(c, r, p, ang) {
        const A = n => p * TAU * n;
        const dir = Math.cos(ang) >= 0 ? 1 : -1; c.scale(dir, 1);
        const R = r, INK = '#0B2A44';
        c.strokeStyle = '#1F2933'; c.lineWidth = 2.4; c.lineCap = 'round';
        const cw = Math.sin(A(1)), cw2 = Math.sin(A(1) + 1);
        c.beginPath(); c.moveTo(-R * 0.5, R * 0.86); c.bezierCurveTo(-R * 0.9, R * 1.1 + cw * R * 0.08, -R * 1.0, R * 0.7, -R * 1.35, R * 0.95 + cw2 * R * 0.08); c.stroke();
        c.fillStyle = '#1F2933'; rr(c, -R * 1.45, R * 0.85 + cw2 * R * 0.08, R * 0.16, R * 0.2, 2); c.fill();
        c.fillStyle = lg(c, 0, R * 0.7, 0, R * 1.0, [[0, '#7DD3FC'], [1, '#0EA5E9']]);
        ell(c, -R * 0.12, R * 0.84, R * 0.62, R * 0.2); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.4)'; ell(c, -R * 0.22, R * 0.8, R * 0.3, R * 0.06); c.fill();
        c.fillStyle = lg(c, -R * 0.25, 0, 0, 0, [[0, '#38A3D8'], [1, '#BAE6FD']]);
        rr(c, -R * 0.24, R * 0.12, R * 0.24, R * 0.72, R * 0.08); c.fill(); c.strokeStyle = INK; c.stroke();
        c.save(); c.translate(-R * 0.12, R * 0.25); c.rotate(Math.sin(A(1)) * 0.07); c.translate(R * 0.12, -R * 0.25);
        const cx = R * 0.14, cy = -R * 0.3, rx = R * 0.52, ry = R * 0.95;
        c.fillStyle = lg(c, 0, cy - R * 0.4, 0, cy + R * 0.4, [[0, '#7DD3FC'], [1, '#1E88C7']]);
        ell(c, cx - R * 0.5, cy, R * 0.42, R * 0.4); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke();
        c.strokeStyle = 'rgba(11,42,68,.5)'; c.lineWidth = 1.4;
        for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(cx - R * 0.78, cy + i * R * 0.12); c.lineTo(cx - R * 0.55, cy + i * R * 0.12); c.stroke(); }
        c.save(); c.translate(cx, cy); c.scale(rx / ry, 1);
        c.fillStyle = 'rgba(186,230,253,.28)'; c.beginPath(); c.arc(0, 0, ry * 0.92, 0, TAU); c.fill();
        // 3 "fantasmas" por pá: dão a sensação de hélice girando rápido e escondem o aliasing
        for (let g = 2; g >= 0; g--) {
          for (let k = 0; k < 4; k++) {
            const a = A(5) + k * TAU / 4 - g * 0.22;
            c.save(); c.rotate(a);
            c.fillStyle = 'rgba(56,189,248,' + (g === 0 ? 0.82 : 0.2) + ')';
            c.strokeStyle = g === 0 ? 'rgba(11,42,68,.7)' : 'rgba(11,42,68,0)'; c.lineWidth = 1.4;
            c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(ry * 0.2, -ry * 0.34, ry * 0.72, -ry * 0.34, ry * 0.86, -ry * 0.06); c.bezierCurveTo(ry * 0.7, ry * 0.16, ry * 0.28, ry * 0.12, 0, ry * 0.06); c.closePath(); c.fill(); if (g === 0) c.stroke();
            c.restore();
          }
        }
        c.strokeStyle = 'rgba(11,42,68,.6)'; c.lineWidth = 1.2;
        [0.38, 0.66].forEach(k => { c.beginPath(); c.arc(0, 0, ry * k, 0, TAU); c.stroke(); });
        for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.2; c.beginPath(); c.moveTo(Math.cos(a) * ry * 0.22, Math.sin(a) * ry * 0.22); c.lineTo(Math.cos(a) * ry * 0.97, Math.sin(a) * ry * 0.97); c.stroke(); }
        c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, ry * 0.97, 0, TAU); c.stroke();
        c.strokeStyle = '#E0F2FE'; c.lineWidth = 2.6; c.beginPath(); c.arc(0, 0, ry * 0.97, 0, TAU); c.stroke();
        c.restore();
        c.fillStyle = rg(c, cx - R * 0.08, cy - R * 0.1, R * 0.02, cx, cy, R * 0.38, [[0, '#FFFFFF'], [1, '#9FD8F5']]);
        ell(c, cx, cy, R * 0.37, R * 0.37); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke();
        const look = { x: 1, y: 0.05 };
        eye(c, cx - R * 0.12, cy + R * 0.02, R * 0.11, look, -1, {});
        eye(c, cx + R * 0.14, cy + R * 0.02, R * 0.11, look, 1, {});
        c.restore();
        c.save(); c.lineCap = 'round';
        for (let k = 0; k < 3; k++) {
          const f = ((p * 2 + k / 3) % 1);
          c.strokeStyle = 'rgba(224,246,255,' + (0.95 * (1 - f)) + ')'; c.lineWidth = 2.6;
          const y0 = -R * 0.3 + (k - 1) * R * 0.5;
          c.beginPath();
          for (let i = 0; i <= 9; i++) { const u = i / 9; const x = R * 0.75 + f * R * 0.7 + u * R * 0.5; const y = y0 + Math.sin(u * TAU * 1.2 + A(3) + k) * R * 0.06; i ? c.lineTo(x, y) : c.moveTo(x, y); }
          c.stroke();
        }
        c.restore();
      }
    },

    gato: {
      r: 23, L: 1.5, FR: 15, dirs: 2, half: 1.85, head: 'vel',
      draw(c, r, p, ang) {
        const A = n => p * TAU * n;
        const dir = Math.cos(ang) >= 0 ? 1 : -1; c.scale(dir, 1);
        const R = r, bob = Math.sin(A(2)) * R * 0.04;
        c.translate(0, bob);
        const sw = Math.sin(A(1));
        c.lineCap = 'round';
        const P = [[-R * 0.8, R * 0.3], [-R * 1.45, R * 0.35], [-R * 1.45 + sw * R * 0.2, -R * 0.6], [-R * 0.95 + sw * R * 0.3, -R * 1.0]];
        const tail = (col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(P[0][0], P[0][1]); c.bezierCurveTo(P[1][0], P[1][1], P[2][0], P[2][1], P[3][0], P[3][1]); c.stroke(); };
        tail('#7C2D12', R * 0.34); tail('#F97316', R * 0.24);
        const B = u => { const m = 1 - u; return [0, 1].map(k => m * m * m * P[0][k] + 3 * m * m * u * P[1][k] + 3 * m * u * u * P[2][k] + u * u * u * P[3][k]); };
        c.strokeStyle = 'rgba(94,31,8,.75)'; c.lineWidth = R * 0.1;
        [0.38, 0.58, 0.78].forEach(u => {
          const a = B(u), b = B(u + 0.03); const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; const nx = -dy / l * R * 0.12, ny = dx / l * R * 0.12;
          c.beginPath(); c.moveTo(a[0] - nx, a[1] - ny); c.lineTo(a[0] + nx, a[1] + ny); c.stroke();
        });
        c.fillStyle = '#7C2D12'; ell(c, P[3][0], P[3][1] - R * 0.02, R * 0.17, R * 0.17); c.fill();
        c.fillStyle = '#E2650F'; c.strokeStyle = '#5E1F08'; c.lineWidth = 2;
        ell(c, -R * 0.5, R * 0.82, R * 0.3, R * 0.15); c.fill(); c.stroke();
        c.fillStyle = rg(c, -R * 0.3, -R * 0.1, R * 0.1, 0, R * 0.25, R * 1.1, [[0, '#FDBA74'], [0.5, '#F97316'], [1, '#B73E0A']]);
        ell(c, 0, R * 0.28, R * 0.98, R * 0.62); c.fill(); c.strokeStyle = '#5E1F08'; c.lineWidth = 2.3; c.stroke();
        c.save(); ell(c, 0, R * 0.28, R * 0.98, R * 0.62); c.clip();
        c.strokeStyle = 'rgba(94,31,8,.55)'; c.lineWidth = R * 0.13;
        [-0.55, -0.2, 0.15].forEach(x => { c.beginPath(); c.moveTo(R * x, -R * 0.45); c.quadraticCurveTo(R * (x + 0.12), R * 0.05, R * (x - 0.05), R * 0.3); c.stroke(); });
        c.fillStyle = 'rgba(255,237,213,.8)'; ell(c, R * 0.15, R * 0.72, R * 0.7, R * 0.22); c.fill();
        c.restore();
        const swipe = Math.max(0, Math.sin(A(2)));
        c.fillStyle = '#F58220'; c.strokeStyle = '#5E1F08'; c.lineWidth = 2;
        ell(c, R * 0.3, R * 0.86, R * 0.26, R * 0.14); c.fill(); c.stroke();
        c.save(); c.translate(R * 0.78, R * 0.55 - swipe * R * 0.35); c.rotate(-swipe * 0.5);
        ell(c, 0, 0, R * 0.28, R * 0.15); c.fill(); c.stroke();
        if (swipe > 0.4) {
          c.fillStyle = '#FFFFFF'; c.strokeStyle = '#5E1F08'; c.lineWidth = 1;
          for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(R * 0.22, i * R * 0.07 - R * 0.03); c.lineTo(R * 0.42, i * R * 0.1); c.lineTo(R * 0.22, i * R * 0.07 + R * 0.04); c.closePath(); c.fill(); c.stroke(); }
        }
        c.restore();
        const hx = R * 0.52, hy = -R * 0.2;
        c.fillStyle = '#F97316'; c.strokeStyle = '#5E1F08'; c.lineWidth = 2.2;
        [-1, 1].forEach(s => {
          c.beginPath(); c.moveTo(hx + s * R * 0.1, hy - R * 0.38); c.lineTo(hx + s * R * 0.5, hy - R * 0.95); c.lineTo(hx + s * R * 0.52, hy - R * 0.18); c.closePath(); c.fill(); c.stroke();
          c.fillStyle = '#FDA4AF'; c.beginPath(); c.moveTo(hx + s * R * 0.2, hy - R * 0.4); c.lineTo(hx + s * R * 0.45, hy - R * 0.78); c.lineTo(hx + s * R * 0.45, hy - R * 0.28); c.closePath(); c.fill(); c.fillStyle = '#F97316';
        });
        c.fillStyle = rg(c, hx - R * 0.15, hy - R * 0.2, R * 0.05, hx, hy, R * 0.7, [[0, '#FDBA74'], [0.6, '#F97316'], [1, '#C2410C']]);
        ell(c, hx, hy, R * 0.62, R * 0.54); c.fill(); c.strokeStyle = '#5E1F08'; c.stroke();
        c.strokeStyle = 'rgba(94,31,8,.6)'; c.lineWidth = R * 0.07;
        [-0.18, 0, 0.18].forEach(x => { c.beginPath(); c.moveTo(hx + R * x, hy - R * 0.52); c.lineTo(hx + R * x * 1.1, hy - R * 0.3); c.stroke(); });
        [-1, 1].forEach(s => {
          const ex = hx + s * R * 0.26, ey = hy - R * 0.02;
          c.save(); c.shadowColor = '#FDE047'; c.shadowBlur = R * 0.35; c.fillStyle = '#FDE047'; c.strokeStyle = '#1B1220'; c.lineWidth = 1.6;
          ell(c, ex, ey, R * 0.17, R * 0.15); c.fill(); c.restore(); c.stroke();
          c.fillStyle = '#1B1220'; ell(c, ex + R * 0.02, ey, R * 0.045, R * 0.13); c.fill();
          c.strokeStyle = '#5E1F08'; c.lineWidth = R * 0.09; c.lineCap = 'round';
          c.beginPath(); c.moveTo(ex - s * R * 0.16, ey - R * 0.1); c.lineTo(ex + s * R * 0.2, ey - R * 0.31); c.stroke();
        });
        c.fillStyle = '#FB7185'; c.beginPath(); c.moveTo(hx - R * 0.07, hy + R * 0.13); c.lineTo(hx + R * 0.07, hy + R * 0.13); c.lineTo(hx, hy + R * 0.21); c.closePath(); c.fill();
        c.strokeStyle = '#5E1F08'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(hx, hy + R * 0.21); c.lineTo(hx, hy + R * 0.27); c.moveTo(hx - R * 0.17, hy + R * 0.27); c.quadraticCurveTo(hx - R * 0.08, hy + R * 0.37, hx, hy + R * 0.27); c.quadraticCurveTo(hx + R * 0.08, hy + R * 0.37, hx + R * 0.17, hy + R * 0.27); c.stroke();
        c.fillStyle = '#FFFFFF'; [-1, 1].forEach(s => { c.beginPath(); c.moveTo(hx + s * R * 0.1, hy + R * 0.3); c.lineTo(hx + s * R * 0.16, hy + R * 0.3); c.lineTo(hx + s * R * 0.13, hy + R * 0.42); c.closePath(); c.fill(); });
        c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.2;
        [-1, 1].forEach(s => [-0.05, 0.07].forEach(d => { c.beginPath(); c.moveTo(hx + s * R * 0.3, hy + R * 0.16 + d * R); c.lineTo(hx + s * R * 0.82, hy + R * 0.1 + d * R * 2.2); c.stroke(); }));
      }
    }
  };

  const ALIAS = { secador: 'ventilador' };
  const MAXW = 2048;                       // largura máxima de cada folha

  /* ---------------- bake ---------------- */
  const state = { scale: 0, ready: false, bakeMs: 0, bytes: 0 };

  function shadow(c, r) {
    c.fillStyle = rg(c, 0, r * 0.78, 0, 0, r * 0.78, r * 1.05, [[0, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]);
    ell(c, 0, r * 0.78, r * 1.05, r * 0.42); c.fill();
  }

  function bakeModel(key, S) {
    const m = MODELS[key];
    const cell = Math.ceil(m.half * 2 * m.r * S);
    const cells = m.dirs * m.FR;
    const cols = Math.max(1, Math.min(cells, Math.floor(MAXW / cell)));
    const rows = Math.ceil(cells / cols);
    const mk = () => { const cv = document.createElement('canvas'); cv.width = cols * cell; cv.height = rows * cell; return cv; };
    const N = mk(), n = N.getContext('2d');
    for (let d = 0; d < m.dirs; d++) {
      const ang = m.dirs === 2 ? (d === 0 ? 0 : Math.PI) : (d / m.dirs) * TAU;
      for (let fr = 0; fr < m.FR; fr++) {
        const idx = d * m.FR + fr, x0 = (idx % cols) * cell, y0 = Math.floor(idx / cols) * cell;
        const ph = fr / m.FR;
        n.save(); n.beginPath(); n.rect(x0, y0, cell, cell); n.clip();
        n.setTransform(S, 0, 0, S, x0 + cell / 2, y0 + cell / 2);
        shadow(n, m.r);
        m.draw(n, m.r, ph, ang);
        n.restore();
      }
    }
    m.atlas = N; m.cell = cell; m.cols = cols; m.S = S;
    state.bytes += cols * rows * cell * cell * 4;
  }

  function bake(scale) {
    scale = Math.max(0.5, scale || 1);
    if (state.ready && Math.abs(scale - state.scale) / state.scale < 0.03) return;
    const t0 = performance.now();
    state.bytes = 0;
    Object.keys(MODELS).forEach(k => bakeModel(k, scale));
    state.scale = scale; state.ready = true; state.bakeMs = performance.now() - t0;
    EnemySprites.ready = true;
  }

  /* ---------------- desenho ---------------- */
  function heading(m, e) {
    if (m.head === 'angle') {
      if (e.type === 'chinelo' && (e.dashTimer > 0 || e.telegraph > 0)) return e.dashAngle || 0;
      if (e.angle !== undefined) return e.angle;
    } else {
      const sp = (e.vx || 0) * (e.vx || 0) + (e.vy || 0) * (e.vy || 0);
      if (sp > 25) return (e._ang = Math.atan2(e.vy, e.vx));
      if (e._ang !== undefined) return e._ang;
    }
    return e.dir < 0 ? Math.PI : 0;
  }

  function draw(ctx, e, time) {
    if (!state.ready) return false;
    const key = ALIAS[e.type] || e.type;
    const m = MODELS[key];
    if (!m || !m.atlas) return false;
    const ang = heading(m, e);
    const di = m.dirs === 2 ? (Math.cos(ang) >= 0 ? 0 : 1) : (((Math.round(ang / TAU * m.dirs) % m.dirs) + m.dirs) % m.dirs);
    if (e._ph === undefined) e._ph = Math.random();
    const fr = Math.floor((((time / m.L) + e._ph) % 1) * m.FR);
    const idx = di * m.FR + fr, cell = m.cell, S = m.S;
    const sx = (idx % m.cols) * cell, sy = Math.floor(idx / m.cols) * cell;
    const k = e.r / m.r;                              // elites são 1,25x maiores
    const size = (cell / S) * k, half = size / 2;
    const dx = k === 1 ? Math.round((e.x - half) * S) / S : e.x - half;
    const dy = k === 1 ? Math.round((e.y - half) * S) / S : e.y - half;
    ctx.drawImage(m.atlas, sx, sy, cell, cell, dx, dy, size, size);
    if (e.flashTimer > 0) {                           // flash de dano: soma o próprio sprite 2x (sem folha extra)
      const gco = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(m.atlas, sx, sy, cell, cell, dx, dy, size, size);
      ctx.drawImage(m.atlas, sx, sy, cell, cell, dx, dy, size, size);
      ctx.globalCompositeOperation = gco;
    }
    if (e.elite) {
      ctx.save(); ctx.translate(e.x, e.y); const r = e.r;
      ctx.strokeStyle = '#F2B84B'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, r + 5 + Math.sin(time * 8) * 2, 0, TAU); ctx.stroke();
      ctx.fillStyle = '#F2B84B'; ctx.beginPath();
      ctx.moveTo(-8, -r - 4); ctx.lineTo(-9, -r - 13); ctx.lineTo(-3, -r - 8); ctx.lineTo(0, -r - 15); ctx.lineTo(3, -r - 8); ctx.lineTo(9, -r - 13); ctx.lineTo(8, -r - 4); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    if (e.hp < e.maxHp) {
      const bw = e.r * 2, bx = e.x - e.r, by = e.y - e.r - 11;
      ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(bx, by, bw, 4);
      ctx.fillStyle = e.elite ? '#F2B84B' : '#FF5E5B'; ctx.fillRect(bx, by, bw * Math.max(0, e.hp / e.maxHp), 4);
    }
    return true;
  }

  const EnemySprites = { MODELS, ALIAS, bake, draw, ready: false, state, rg, lg, ell, rr, eye, shadow };
  global.EnemySprites = EnemySprites;
})(typeof window !== 'undefined' ? window : globalThis);
