/* BossRoster — um chefe por onda da Sala (desenho procedural + dados + projéteis) */
(function (g) {
  'use strict';
  const TAU = Math.PI * 2;
  const CFG = {
    bolota:    { name: 'Bolotão do Pó',  sub: 'Rei da Poeira Debaixo do Sofá', hp: 600,  r: 36, speed: 98,  wind: 0.9, heavy: 'roll' },
    cleide:    { name: 'Dona Cleide',    sub: 'A Faxineira Implacável',        hp: 900,  r: 38, speed: 104, wind: 1.0, heavy: 'sweep' },
    ciclone:   { name: 'Ciclone MK-IV',  sub: 'Aspirador Supremo da Sala',     hp: 1750, r: 44 },
    chinelada: { name: 'Chinelada',      sub: 'Mãe das Havaianas',             hp: 1200, r: 40, speed: 92,  wind: 1.0, heavy: 'slam' },
    furacao:   { name: 'Furacão',        sub: 'Ventilador de Pé Turbinado',    hp: 1500, r: 40, speed: 86,  wind: 1.25, heavy: 'spin' },
    rainha:    { name: 'Rainha Roomba',  sub: 'Imperatriz do Chão',            hp: 3300, r: 44, speed: 100, wind: 1.0, heavy: 'dash' },
    gato:      { name: 'Gato Persa Imperial', sub: 'Rei do Sofá',              hp: 2000, r: 38, speed: 120, wind: 0.8, heavy: 'pounce' },
    tv:        { name: 'Tevê de Tubo',   sub: 'Canal da Estática',             hp: 2400, r: 42, speed: 78,  wind: 1.15, heavy: 'beam' },
    aranha:    { name: 'Aranha do Canto', sub: 'Rainha das Teias',             hp: 6500, r: 46, speed: 112, wind: 0.95, heavy: 'drop' }
  };
  const WAVES = { 1: 'bolota', 2: 'cleide', 3: 'ciclone', 4: 'chinelada', 5: 'furacao', 6: 'rainha', 7: 'gato', 8: 'tv', 9: 'aranha' };
  // tamanho do aviso (telegraph) de cada golpe forte
  const TELE = {
    roll: { kind: 'line', len: 420, w: 70 }, sweep: { kind: 'cone', arc: 1.7, len: 175 },
    slam: { kind: 'circle', r: 100 }, spin: { kind: 'ring', r: 135 },
    dash: { kind: 'line', len: 560, w: 62 }, pounce: { kind: 'line', len: 330, w: 56 },
    beam: { kind: 'line', len: 900, w: 70 }, drop: { kind: 'circle', r: 112 }
  };

  function circ(c, x, y, r, f, s, lw) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw || 2; c.stroke(); } }
  function ell(c, x, y, rx, ry, f, s, lw) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw || 2; c.stroke(); } }
  function eyes(c, x, y, d, sz, aim, angry) {
    for (const s of [-1, 1]) {
      circ(c, x + s * d, y, sz, '#fff', '#222', 1.6);
      circ(c, x + s * d + Math.cos(aim) * sz * 0.38, y + Math.sin(aim) * sz * 0.34, sz * 0.52, '#1a1420');
    }
    if (angry !== false) {
      c.strokeStyle = '#1a1420'; c.lineWidth = 2.8; c.lineCap = 'round'; c.beginPath();
      c.moveTo(x - d - sz * 1.1, y - sz * 1.5); c.lineTo(x - d + sz * 0.9, y - sz * 0.95);
      c.moveTo(x + d + sz * 1.1, y - sz * 1.5); c.lineTo(x + d - sz * 0.9, y - sz * 0.95); c.stroke();
    }
  }
  function star(c, x, y, r, f) {
    c.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.57 + i * TAU / 10, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath(); c.fillStyle = f; c.fill();
  }

  function tele(c, b, t) {
    const T = TELE[CFG[b.bossType].heavy]; if (!T || !b.heavy) return;
    const prog = b.windTotal ? 1 - Math.max(0, b.stateTimer) / b.windTotal : 1;
    const a = 0.16 + 0.26 * prog + 0.06 * Math.sin(t * 22);
    c.save();
    c.fillStyle = 'rgba(255,70,60,' + a + ')'; c.strokeStyle = 'rgba(255,120,100,' + (0.55 + 0.4 * prog) + ')'; c.lineWidth = 2;
    if (T.kind === 'line') {
      c.rotate(b.telegraphAngle || 0); c.fillRect(0, -T.w / 2, T.len, T.w); c.strokeRect(0, -T.w / 2, T.len, T.w);
      c.fillStyle = 'rgba(255,200,120,' + (0.25 + 0.4 * prog) + ')'; c.fillRect(0, -T.w / 2, T.len * prog, T.w);
    } else if (T.kind === 'cone') {
      const ang = b.telegraphAngle || 0; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, T.len, ang - T.arc / 2, ang + T.arc / 2); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,200,120,' + (0.25 + 0.4 * prog) + ')'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, T.len * prog, ang - T.arc / 2, ang + T.arc / 2); c.closePath(); c.fill();
    } else if (T.kind === 'circle') {
      const x = (b.tx || 0) - b.x, y = (b.ty || 0) - b.y;
      circ(c, x, y, T.r, c.fillStyle, c.strokeStyle, 2.5); circ(c, x, y, T.r * prog, 'rgba(255,200,120,' + (0.25 + 0.4 * prog) + ')');
    } else if (T.kind === 'ring') {
      circ(c, 0, 0, T.r, c.fillStyle, c.strokeStyle, 2.5); circ(c, 0, 0, T.r * prog, 'rgba(255,200,120,' + (0.25 + 0.35 * prog) + ')');
    }
    c.restore();
  }

  /* --- corpos (espaço local: raio ~40) --- */
  const BODY = {
    bolota(c, b, t, aim, S) {
      const rolling = S === 'act'; const rot = rolling ? t * 14 : Math.sin(t * 2) * 0.1; const sq = 1 + Math.sin(t * 4) * 0.03;
      c.save(); c.rotate(rot); c.scale(sq, 1 / sq);
      for (let i = 0; i < 26; i++) { const a = i * 2.4 + 0.3, d = 22 * (0.45 + (i % 5) / 7); circ(c, Math.cos(a) * d, Math.sin(a) * d * 0.95, 13 + (i % 3) * 2, ['#9a948c', '#b3ada3', '#85807a'][i % 3]); }
      circ(c, 0, 0, 27, '#aaa49a'); c.restore();
      eyes(c, 0, -2, 10, 7, aim);
      circ(c, 0, 14, 3, '#5a5148');
    },
    cleide(c, b, t, aim, S) {
      const sway = Math.sin(t * 3) * 0.08;
      c.fillStyle = '#6FA8DC'; c.strokeStyle = '#2c4a6b'; c.lineWidth = 2.2; ell(c, 0, 8, 29, 32, '#6FA8DC', '#2c4a6b');
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-16, -2); c.lineTo(16, -2); c.lineTo(20, 32); c.lineTo(-20, 32); c.closePath(); c.fill(); c.strokeStyle = '#c9c9c9'; c.stroke();
      circ(c, 0, -26, 17, '#F2CFA6', '#9a6a45', 2);
      c.fillStyle = '#D0405A'; c.beginPath(); c.arc(0, -29, 18.5, 3.25, 6.17); c.closePath(); c.fill();
      circ(c, -14, -21, 5, '#D0405A'); circ(c, 14, -21, 5, '#D0405A');
      eyes(c, 0, -24, 6.5, 4.2, aim); circ(c, 0, -15, 2.2, '#c25a5a');
      // vassoura
      c.save(); c.translate(24, -2);
      let ang = 0.5 + sway; if (S === 'windup' && b.heavy) ang = 0.5 - 1.9 * (b.windTotal ? 1 - b.stateTimer / b.windTotal : 1); else if (S === 'act') ang = Math.sin(t * 40) * 0.4 + 1.2;
      c.rotate(ang);
      c.strokeStyle = '#8a5a2b'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -46); c.lineTo(0, 40); c.stroke();
      c.fillStyle = '#d8b15a'; c.strokeStyle = '#8a6a22'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-8, 36); c.lineTo(8, 36); c.lineTo(15, 60); c.lineTo(-15, 60); c.closePath(); c.fill(); c.stroke();
      c.restore();
      circ(c, 24, 4, 5, '#F2CFA6');
    },
    chinelada(c, b, t, aim, S) {
      const wob = Math.sin(t * 5) * 0.05; c.rotate(wob);
      c.fillStyle = '#2d8f84'; ell(c, 0, 6, 30, 44, '#3fb5a8', '#1d6a62', 2.5); ell(c, 0, 18, 24, 32, '#2d8f84');
      c.fillStyle = '#fff'; c.strokeStyle = '#d4d4d4'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-6, -10); c.lineTo(0, 20); c.lineTo(6, -10); c.lineTo(15, -22); c.lineTo(5, -26); c.lineTo(0, -8); c.lineTo(-5, -26); c.lineTo(-15, -22); c.closePath(); c.fill(); c.stroke();
      eyes(c, 0, 22, 9, 6, aim);
      c.strokeStyle = '#1d6a62'; c.lineWidth = 3; c.beginPath(); c.arc(0, 36, 6, 0.15, Math.PI - 0.15); c.stroke();
    },
    furacao(c, b, t, aim, S) {
      c.fillStyle = '#777'; c.fillRect(-4, 18, 8, 36); ell(c, 0, 54, 26, 6, '#666');
      circ(c, 0, -4, 38, 'rgba(207,216,220,.35)', '#90a4ae', 3);
      const sp = S === 'windup' ? 28 : (S === 'stun' ? 1 : 12);
      c.save(); c.translate(0, -4); c.rotate(t * sp);
      for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * 1.5708); ell(c, 0, -20, 11, 22, '#4aa3d8', '#2a6f9a', 1.5); c.restore(); }
      c.restore();
      circ(c, 0, -4, 14, '#454d52', '#222'); eyes(c, 0, -5, 5.5, 3.8, aim);
      if (S === 'windup' || S === 'act') { c.strokeStyle = 'rgba(186,230,253,.7)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { const a = t * 6 + i * 1.57; c.beginPath(); c.arc(0, -4, 46 + (i % 2) * 8, a, a + 0.9); c.stroke(); } }
    },
    rainha(c, b, t, aim, S) {
      const hot = S === 'windup' && b.heavy; const pr = hot && b.windTotal ? 1 - b.stateTimer / b.windTotal : 0;
      circ(c, 0, 0, 40, '#44434d', '#1f1e25', 3); circ(c, 0, 0, 31, '#565562');
      circ(c, 0, 4, 9, hot && Math.sin(t * 30) > 0 ? '#ff3b30' : '#8b2b2b', '#ddd', 1.5);
      c.fillStyle = '#c9c9d2'; for (let i = 0; i < 6; i++) { const a = i * 1.047 + t * 1.5; circ(c, Math.cos(a) * 24, Math.sin(a) * 24, 2.2, '#ccc'); }
      c.save(); c.rotate(-0.12); c.fillStyle = '#F2B84B'; c.strokeStyle = '#a8761a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-18, -26); c.lineTo(-22, -46); c.lineTo(-10, -36); c.lineTo(0, -52); c.lineTo(10, -36); c.lineTo(22, -46); c.lineTo(18, -26); c.closePath(); c.fill(); c.stroke();
      circ(c, 0, -34, 3, '#e55'); c.restore();
      eyes(c, 0, -10, 10, 6, aim);
      if (pr > 0) { c.strokeStyle = 'rgba(255,60,50,' + (0.3 + 0.6 * pr) + ')'; c.lineWidth = 3; circ(c, 0, 0, 44 + pr * 8, null, c.strokeStyle, 3); }
    },
    gato(c, b, t, aim, S) {
      const hair = S === 'windup' && b.heavy;
      // cauda
      c.strokeStyle = '#d6d0de'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(-22, 20); c.quadraticCurveTo(-48, 10 + Math.sin(t * 4) * 8, -40, -14); c.stroke();
      ell(c, 0, 14, 28, 26, '#cfc9d8', '#8b8399', 2);
      if (hair) { c.fillStyle = '#cfc9d8'; for (let i = 0; i < 14; i++) { const a = i * TAU / 14; c.beginPath(); c.moveTo(Math.cos(a) * 30, 12 + Math.sin(a) * 28); c.lineTo(Math.cos(a + 0.12) * 40, 12 + Math.sin(a + 0.12) * 38); c.lineTo(Math.cos(a + 0.24) * 30, 12 + Math.sin(a + 0.24) * 28); c.fill(); } }
      circ(c, 0, -8, 25, '#d9d3e2', '#8b8399', 2);
      c.fillStyle = '#d9d3e2'; c.strokeStyle = '#8b8399'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 10, -26); c.lineTo(s * 24, -46); c.lineTo(s * 27, -18); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#e8a3b0'; c.beginPath(); c.moveTo(s * 14, -26); c.lineTo(s * 22, -38); c.lineTo(s * 23, -22); c.fill(); c.fillStyle = '#d9d3e2'; }
      for (const s of [-1, 1]) { ell(c, s * 9, -10, 6, 7, '#9ad66a', '#222', 1.5); ell(c, s * 9 + Math.cos(aim) * 1.5, -10, 1.6, 6, '#111'); }
      c.strokeStyle = '#1a1420'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-16, -21); c.lineTo(-4, -17); c.moveTo(16, -21); c.lineTo(4, -17); c.stroke();
      c.fillStyle = '#e88'; c.beginPath(); c.moveTo(-3, -2); c.lineTo(3, -2); c.lineTo(0, 2); c.fill();
      c.strokeStyle = '#555'; c.lineWidth = 1.2; for (const s of [-1, 1]) for (const k of [-2, 2]) { c.beginPath(); c.moveTo(s * 7, 1); c.lineTo(s * 24, 1 + k * 3); c.stroke(); }
      c.fillStyle = '#F2B84B'; c.strokeStyle = '#a8761a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-13, -30); c.lineTo(-15, -44); c.lineTo(-7, -37); c.lineTo(0, -48); c.lineTo(7, -37); c.lineTo(15, -44); c.lineTo(13, -30); c.closePath(); c.fill(); c.stroke();
    },
    tv(c, b, t, aim, S) {
      const hot = S === 'windup' && b.heavy; const pr = hot && b.windTotal ? 1 - b.stateTimer / b.windTotal : 0;
      c.strokeStyle = '#d0d0d0'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-8, -34); c.lineTo(-24, -58); c.moveTo(8, -34); c.lineTo(26, -56); c.stroke();
      c.fillStyle = '#6a4a30'; c.strokeStyle = '#3b2819'; c.lineWidth = 3; c.beginPath(); c.roundRect(-40, -36, 80, 66, 7); c.fill(); c.stroke();
      c.fillStyle = hot ? 'rgb(' + (190 + 65 * pr | 0) + ',' + (190 + 65 * pr | 0) + ',' + (190 + 65 * pr | 0) + ')' : '#262a2e'; c.beginPath(); c.roundRect(-34, -30, 56, 54, 9); c.fill();
      if (!hot) { for (let i = 0; i < 70; i++) { const px = -33 + ((i * 53 + Math.floor(t * 18) * 17) % 54), py = -29 + ((i * 29 + Math.floor(t * 18) * 31) % 52); c.fillStyle = i % 2 ? '#cfd3d6' : '#5a6066'; c.fillRect(px, py, 3, 2); } }
      eyes(c, -6, -8, 10, 6, aim);
      circ(c, 31, -14, 4, '#d9b', '#333', 1); circ(c, 31, 2, 4, '#d9b', '#333', 1);
      c.fillStyle = '#3b2819'; c.fillRect(-30, 30, 8, 8); c.fillRect(22, 30, 8, 8);
    },
    aranha(c, b, t, aim, S) {
      const run = S === 'chase' || S === 'act' ? 1 : 0.35;
      c.strokeStyle = '#2a1a3a'; c.lineWidth = 5.5; c.lineCap = 'round'; c.lineJoin = 'round';
      for (let i = 0; i < 8; i++) {
        const s = i < 4 ? -1 : 1, k = i % 4, base = -0.9 + k * 0.62, ph = Math.sin(t * 12 * run + i * 1.3) * 0.22 * run;
        const a1 = base + ph, jx = s * (24 + Math.cos(a1) * 22), jy = -4 + Math.sin(a1) * 26 - 12;
        const fx = s * (jx * s + 20 + k * 2), fy = jy + 24 + Math.sin(t * 12 * run + i) * 4 * run;
        c.beginPath(); c.moveTo(s * 12, -2 + k * 2); c.lineTo(jx, jy); c.lineTo(fx, fy); c.stroke();
      }
      ell(c, 0, 12, 24, 27, '#3a2552', '#1b1128', 2.5);
      c.fillStyle = '#d33'; c.beginPath(); c.moveTo(-6, 4); c.lineTo(6, 4); c.lineTo(0, 12); c.lineTo(6, 22); c.lineTo(-6, 22); c.lineTo(0, 12); c.closePath(); c.fill();
      circ(c, 0, -16, 17, '#4a3268', '#1b1128', 2.5);
      for (const [x, y, r] of [[-9, -20, 4.3], [9, -20, 4.3], [-3.5, -24, 2.8], [3.5, -24, 2.8], [-14, -14, 2.5], [14, -14, 2.5]]) { circ(c, x, y, r, '#ff4d6a', '#fff', 0.8); circ(c, x + Math.cos(aim) * r * 0.3, y + Math.sin(aim) * r * 0.3, r * 0.45, '#111'); }
      c.strokeStyle = '#e8e0f0'; c.lineWidth = 3; c.beginPath(); c.moveTo(-5, -6); c.lineTo(-7, 3); c.moveTo(5, -6); c.lineTo(7, 3); c.stroke();
      if (b.phase >= 2) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, -40, 10 + i * 6, 0.6, 2.5); c.stroke(); } }
    }
  };

  function draw(ctx, b, time) {
    const fn = BODY[b.bossType]; if (!fn) return false;
    const r = b.r || 40, k = r / 40, t = time, S = b.state || 'chase';
    const aim = b.aim !== undefined ? b.aim : (b.telegraphAngle || 0);
    ctx.save(); ctx.translate(b.x, b.y);
    // sombra
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(0, r * 0.85, r * 1.1, r * 0.4, 0, 0, TAU); ctx.fill();
    if (b.phase >= 2) { ctx.strokeStyle = 'rgba(255,94,91,.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, r + 12 + Math.sin(t * 12) * 4, 0, TAU); ctx.stroke(); }
    if (S === 'windup') tele(ctx, b, t);
    ctx.save();
    let lift = 0;
    if (b.air) { const pr = b.windTotal ? 1 - Math.max(0, b.stateTimer) / b.windTotal : 1; lift = -90 * Math.min(1, pr * 2.5); ctx.globalAlpha = 0.95; }
    ctx.translate(0, lift); ctx.scale(k, k);
    fn(ctx, b, t, aim, S);
    if (b.flashTimer > 0) { ctx.globalAlpha = 0.55; circ(ctx, 0, 0, 42, '#fff'); }
    ctx.restore();
    if (S === 'stun') { for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.09; star(ctx, Math.cos(a) * r * 0.8, -r - 12 + Math.sin(a) * 6, 7, '#FFD84A'); } }
    ctx.restore();
    return true;
  }

  function shot(ctx, pr, t) {
    const k = pr.projKind; const r = pr.r || 8;
    if (k === 'pelo') { for (let i = 0; i < 6; i++) { const a = i * 1.1 + t * 5; circ(ctx, Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, r * 0.55, ['#9a948c', '#b8b2a8', '#7e786f'][i % 3]); } circ(ctx, 0, 0, r * 0.7, '#aaa49a'); return true; }
    if (k === 'chinelo') { ctx.rotate(t * 9 + pr.x * 0.01); ell(ctx, 0, 0, r * 0.8, r * 1.5, '#3fb5a8', '#1d6a62', 1.8); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-r * 0.4, -r * 0.3); ctx.lineTo(0, r * 0.5); ctx.lineTo(r * 0.4, -r * 0.3); ctx.lineTo(r * 0.2, -r * 0.4); ctx.lineTo(0, 0); ctx.lineTo(-r * 0.2, -r * 0.4); ctx.fill(); return true; }
    if (k === 'static') { ctx.rotate(t * 3); for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#fff' : '#7b848c'; ctx.fillRect(-r + ((i * 7 + Math.floor(t * 30)) % 5) * r * 0.4, -r + ((i * 5 + Math.floor(t * 30) * 3) % 5) * r * 0.4, r * 0.5, r * 0.4); } return true; }
    if (k === 'web') { ctx.strokeStyle = 'rgba(240,236,250,.95)'; ctx.lineWidth = 1.4; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5); ctx.stroke(); } for (const f of [0.6, 1.1]) { ctx.beginPath(); for (let i = 0; i <= 6; i++) { const a = i * TAU / 6 + t * 2; ctx.lineTo(Math.cos(a) * r * f * 1.4, Math.sin(a) * r * f * 1.4); } ctx.stroke(); } circ(ctx, 0, 0, r * 0.4, '#fff'); return true; }
    return false;
  }

  g.BossRoster = { CFG, WAVES, TELE, draw, shot, ready: true };
})(window);
