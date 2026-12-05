/* ==========================================================================
   ItemSprites — itens de tela de "SIMBA: Colosso de 1,2 kg"
     • coletáveis: xp (3 níveis), moeda, cura, ímã, baú
     • objetos quebráveis: almofada, caixa, vaso, tigela, cogumelo, lanterna,
       holograma, caixa de som, urna, braseiro
     • partículas ao quebrar, por tipo
   Arte 100% procedural. Corpos pré-renderizados (folhas de quadros);
   chamas, hologramas e pulsos são desenhados ao vivo (poucos por tela).
   Requer EnemySprites (helpers) e BossSprites (partículas) carregados antes.

   API
     ItemSprites.bake(scale)
     ItemSprites.drawPickup(ctx, pk, time)  -> true se desenhou
     ItemSprites.drawProp(ctx, p, time)     -> true se desenhou
     ItemSprites.breakFX(prop)              -> lista de partículas
   ========================================================================== */
(function (global) {
  'use strict';
  const TAU = Math.PI * 2;
  const { rg, lg, ell, rr } = global.EnemySprites;
  const IS = { ready: false, S: 0, sheets: {}, bytes: 0, bakeMs: 0 };
  const GOLD = '#F2B84B';

  /* ------------------------------------------------ folhas de quadros */
  function sheet(name, half, frames, S, fn) {
    const cell = Math.ceil(half * 2 * S), cols = Math.min(frames, Math.max(1, Math.floor(2048 / cell))), rows = Math.ceil(frames / cols);
    const cv = document.createElement('canvas'); cv.width = cols * cell; cv.height = rows * cell;
    const c = cv.getContext('2d');
    for (let f = 0; f < frames; f++) {
      c.save(); c.beginPath(); c.rect((f % cols) * cell, Math.floor(f / cols) * cell, cell, cell); c.clip();
      c.setTransform(S, 0, 0, S, (f % cols) * cell + cell / 2, Math.floor(f / cols) * cell + cell / 2);
      fn(c, f / frames, f); c.restore();
    }
    IS.sheets[name] = { cv, cell, cols, frames, half }; IS.bytes += cv.width * cv.height * 4;
  }
  function blit(ctx, name, f, x, y, k, flash) {
    const sh = IS.sheets[name]; f = ((f % sh.frames) + sh.frames) % sh.frames | 0;
    const w = sh.cell / IS.S * (k || 1), sx = (f % sh.cols) * sh.cell, sy = Math.floor(f / sh.cols) * sh.cell;
    const dx = Math.round((x - w / 2) * IS.S) / IS.S, dy = Math.round((y - w / 2) * IS.S) / IS.S;
    ctx.drawImage(sh.cv, sx, sy, sh.cell, sh.cell, dx, dy, w, w);
    if (flash) { const o = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.8; ctx.drawImage(sh.cv, sx, sy, sh.cell, sh.cell, dx, dy, w, w); ctx.drawImage(sh.cv, sx, sy, sh.cell, sh.cell, dx, dy, w, w); ctx.globalAlpha = 1; ctx.globalCompositeOperation = o; }
  }
  const halo = (c, r, col, a) => { c.fillStyle = rg(c, 0, 0, r * 0.15, 0, 0, r, [[0, col.replace('A', a)], [1, col.replace('A', 0)]]); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); };
  const gshadow = (c, w, y) => { c.fillStyle = rg(c, 0, y, 0, 0, y, w, [[0, 'rgba(0,0,0,.38)'], [1, 'rgba(0,0,0,0)']]); ell(c, 0, y, w, w * 0.4); c.fill(); };
  const star = (c, x, y, s, a) => { c.save(); c.globalAlpha = a; c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.fill(); c.restore(); };

  /* ------------------------------------------------------ coletáveis */
  function gemFn(tier) {
    const T = [{ a: '#7CCBFF', b: '#2F8FD6', c: '#145C94', R: 5.8, h: 'rgba(120,200,255,A)' }, { a: '#7BF0BD', b: '#27B97E', c: '#0E7A52', R: 6.4, h: 'rgba(80,240,170,A)' }, { a: '#E2A7FF', b: '#A04BEF', c: '#5B1FA3', R: 8.2, h: 'rgba(200,120,255,A)' }][tier];
    return (c, p) => {
      const R = T.R; halo(c, R * 2.1, T.h, 0.42);
      gshadow(c, R * 1.1, R * 1.05);
      const pts = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU - Math.PI / 2; pts.push([Math.cos(a) * R * 0.88, Math.sin(a) * R * 1.04]); }
      c.lineJoin = 'round';
      c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath();
      c.fillStyle = lg(c, -R, -R, R, R, [[0, T.a], [0.55, T.b], [1, T.c]]); c.fill();
      c.strokeStyle = tier === 2 ? '#FFE9A8' : 'rgba(10,20,40,.7)'; c.lineWidth = tier === 2 ? 1.5 : 1.2; c.stroke();
      // facetas
      c.strokeStyle = 'rgba(255,255,255,.38)'; c.lineWidth = 0.9; c.beginPath();
      c.moveTo(pts[0][0], pts[0][1]); c.lineTo(0, 0); c.lineTo(pts[2][0], pts[2][1]); c.moveTo(0, 0); c.lineTo(pts[4][0], pts[4][1]); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(pts[5][0], pts[5][1]); c.lineTo(pts[0][0], pts[0][1]); c.lineTo(0, 0); c.closePath(); c.fill();
      // brilho que passa
      c.save(); c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.clip();
      const sx = -R * 1.6 + p * R * 3.6; c.fillStyle = 'rgba(255,255,255,.55)'; c.translate(sx, 0); c.rotate(0.6); c.fillRect(-1.1, -R * 1.5, 2.2, R * 3); c.restore();
      star(c, R * 0.55, -R * 0.65, R * (0.4 + 0.45 * Math.max(0, Math.sin(p * TAU - 0.4))), Math.max(0, Math.sin(p * TAU - 0.4)));
    };
  }
  function coinFn(c, p) {
    const R = 7, cs = Math.cos(p * TAU), w = Math.abs(cs) * R, edge = R * 0.22;
    halo(c, R * 2.1, 'rgba(255,200,70,A)', 0.30);
    gshadow(c, R * 0.95, R * 1.1);
    // borda lateral
    c.fillStyle = '#9A6A14'; rr(c, -w, -R, w * 2 + 0.01, R * 2, w * 0.9); c.fill();
    const face = cs >= 0;
    c.save(); c.translate(face ? -edge * (1 - Math.abs(cs)) * 0.2 : 0, 0);
    c.fillStyle = lg(c, -w, -R, w, R, [[0, '#FFF0A8'], [0.5, '#F6C445'], [1, '#C98A12']]);
    ell(c, 0, 0, Math.max(0.6, w - 0.4), R); c.fill();
    c.strokeStyle = '#7C520E'; c.lineWidth = 1.3; c.stroke();
    if (w > R * 0.34) {
      c.save(); c.scale(Math.abs(cs), 1); c.strokeStyle = 'rgba(124,82,14,.65)'; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, R * 0.72, 0, TAU); c.stroke();
      // patinha
      c.fillStyle = 'rgba(124,82,14,.8)'; ell(c, 0, R * 0.14, R * 0.26, R * 0.22); c.fill();
      [[-0.3, -0.2], [0, -0.34], [0.3, -0.2]].forEach(q => { ell(c, q[0] * R, q[1] * R + R * 0.02, R * 0.1, R * 0.13); c.fill(); });
      c.restore();
      c.fillStyle = 'rgba(255,255,255,.55)'; ell(c, -w * 0.4, -R * 0.45, w * 0.18, R * 0.12, -0.5); c.fill();
    }
    c.restore();
  }
  function heartFn(c, p) {
    const k = 1 + Math.sin(p * TAU) * 0.07;
    halo(c, 20, 'rgba(255,110,140,A)', 0.38 + 0.12 * Math.sin(p * TAU));
    gshadow(c, 10, 9);
    c.save(); c.scale(k, k); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(0, 9); c.bezierCurveTo(-13, 0, -10, -10, -4.8, -9); c.bezierCurveTo(-2, -8.6, 0, -6.4, 0, -4.4); c.bezierCurveTo(0, -6.4, 2, -8.6, 4.8, -9); c.bezierCurveTo(10, -10, 13, 0, 0, 9); c.closePath();
    c.fillStyle = lg(c, -9, -9, 9, 9, [[0, '#FF9DB0'], [0.5, '#FF4D6D'], [1, '#C21F45']]); c.fill();
    c.strokeStyle = '#FFFFFF'; c.lineWidth = 2; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.65)'; ell(c, -5, -5, 2.4, 1.5, -0.7); c.fill();
    c.fillStyle = '#FFFFFF'; rr(c, -1.1, -3, 2.2, 7, 0.8); c.fill(); rr(c, -3.5, -0.6, 7, 2.2, 0.8); c.fill();
    c.restore();
  }
  function magnetFn(c, p) {
    halo(c, 22, 'rgba(56,189,248,A)', 0.4);
    gshadow(c, 10, 10);
    c.lineCap = 'butt'; c.lineJoin = 'round';
    const path = () => { c.beginPath(); c.moveTo(-6.4, -8); c.lineTo(-6.4, 1); c.arc(0, 1, 6.4, Math.PI, 0, true); c.lineTo(6.4, -8); };
    c.strokeStyle = '#4A0D14'; c.lineWidth = 9.6; path(); c.stroke();
    c.strokeStyle = lg(c, -8, 0, 8, 0, [[0, '#FF6B6B'], [0.5, '#E5383B'], [1, '#B3202A']]); c.lineWidth = 7; path(); c.stroke();
    [-1, 1].forEach(s => { c.fillStyle = '#4A0D14'; c.fillRect(s * 6.4 - 4.9, -8.6, 9.8, 5.2); c.fillStyle = lg(c, 0, -8.5, 0, -3.5, [[0, '#FFFFFF'], [1, '#B6C2D6']]); c.fillRect(s * 6.4 - 3.5, -8, 7, 4); });
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 1, 6.4, Math.PI * 0.95, Math.PI * 1.35, false); c.stroke();
    // faíscas orbitando entre os polos
    for (let i = 0; i < 3; i++) { const a = p * TAU + i * TAU / 3, x = Math.sin(a) * 5.6, y = -10.5 - Math.abs(Math.cos(a)) * 2.4; star(c, x, y, 1.5 + (i === 0 ? 0.6 : 0), 0.9); }
  }
  function chestFn(c, p) {
    halo(c, 30, 'rgba(255,200,70,A)', 0.34);
    gshadow(c, 15, 11);
    c.lineJoin = 'round';
    // corpo
    c.fillStyle = lg(c, 0, -2, 0, 11, [[0, '#B8743A'], [1, '#6E3E18']]); rr(c, -14.5, -3, 29, 14, 2.5); c.fill(); c.strokeStyle = '#3A210B'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(58,33,11,.5)'; c.lineWidth = 1; [-5, 5].forEach(y => { c.beginPath(); c.moveTo(-14, y + 4); c.lineTo(14, y + 4); c.stroke(); });
    // tampa
    c.fillStyle = lg(c, 0, -13, 0, -3, [[0, '#D18A48'], [1, '#8F5524']]); c.beginPath(); c.moveTo(-14.5, -3); c.lineTo(-14.5, -6); c.bezierCurveTo(-14.5, -15, 14.5, -15, 14.5, -6); c.lineTo(14.5, -3); c.closePath(); c.fill(); c.stroke();
    // cintas douradas
    c.fillStyle = lg(c, 0, -14, 0, 11, [[0, '#FFE49A'], [1, '#C98A12']]);
    [-9, 9].forEach(x => { c.fillRect(x - 2, -11.6, 4, 22.4); });
    c.fillRect(-14.5, -3.8, 29, 2.4);
    c.strokeStyle = '#7C520E'; c.lineWidth = 0.9; [-9, 9].forEach(x => { c.strokeRect(x - 2, -11.6, 4, 22.4); });
    // fechadura e gema
    c.fillStyle = lg(c, 0, -6, 0, 3, [[0, '#FFF0A8'], [1, '#C98A12']]); rr(c, -3.6, -5.4, 7.2, 8.4, 1.8); c.fill(); c.strokeStyle = '#7C520E'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = '#E5383B'; ell(c, 0, -1.8, 1.6, 1.6); c.fill();
    c.fillStyle = '#3A210B'; rr(c, -0.5, -0.8, 1, 2.6, 0.4); c.fill();
    const g = Math.max(0, Math.sin(p * TAU)); star(c, -9, -10.5, 1.6 + 2.6 * g, g); star(c, 11, 2, 1 + 1.6 * (1 - g), 1 - g);
  }

  /* ---------------------------------------------------- objetos (r=22) */
  const PR = 22, PH = 38;
  function pillow(c) {
    gshadow(c, PR * 1.1, PR * 0.8);
    c.lineJoin = 'round';
    c.fillStyle = '#C2523C'; c.beginPath();
    c.moveTo(-PR * 0.92, -PR * 0.7); c.quadraticCurveTo(0, -PR * 0.86, PR * 0.92, -PR * 0.7); c.quadraticCurveTo(PR * 1.0, 0, PR * 0.92, PR * 0.7); c.quadraticCurveTo(0, PR * 0.86, -PR * 0.92, PR * 0.7); c.quadraticCurveTo(-PR * 1.0, 0, -PR * 0.92, -PR * 0.7); c.closePath();
    c.fillStyle = rg(c, -PR * 0.3, -PR * 0.3, 2, 0, 0, PR * 1.1, [[0, '#F08A6E'], [0.7, '#D4614A'], [1, '#A83F2E']]); c.fill();
    c.strokeStyle = '#FAF6EE'; c.lineWidth = 2.2; c.stroke(); // vivo
    c.strokeStyle = 'rgba(70,20,10,.4)'; c.lineWidth = 1.2; c.stroke();
    // costura em losango
    c.strokeStyle = 'rgba(255,235,220,.55)'; c.lineWidth = 1.2; c.setLineDash([3, 2.5]);
    c.beginPath(); c.moveTo(-PR * 0.62, 0); c.lineTo(0, -PR * 0.46); c.lineTo(PR * 0.62, 0); c.lineTo(0, PR * 0.46); c.closePath(); c.stroke(); c.setLineDash([]);
    c.strokeStyle = 'rgba(80,20,10,.35)'; c.lineWidth = 1; for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); c.moveTo(q[0] * PR * 0.78, q[1] * PR * 0.52); c.lineTo(0, 0); c.stroke(); }
    c.fillStyle = GOLD; c.strokeStyle = '#7C520E'; c.lineWidth = 1.3; ell(c, 0, 0, 3.6, 3.6); c.fill(); c.stroke();
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => { c.fillStyle = GOLD; ell(c, q[0] * PR * 0.98, q[1] * PR * 0.74, 2.6, 2.6); c.fill(); c.strokeStyle = '#E9D2A2'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(q[0] * PR * 0.98, q[1] * PR * 0.74); c.lineTo(q[0] * PR * 1.14, q[1] * PR * 0.9); c.stroke(); });
  }
  function box(c) {
    gshadow(c, PR * 1.05, PR * 0.8);
    c.lineJoin = 'round'; const s = PR * 0.86;
    c.fillStyle = lg(c, -s, -s, s, s, [[0, '#D9A66B'], [1, '#A8723A']]); rr(c, -s, -s, s * 2, s * 2, 3); c.fill(); c.strokeStyle = '#5B3A1C'; c.lineWidth = 2.2; c.stroke();
    // abas
    c.strokeStyle = 'rgba(80,50,20,.55)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(0, -s); c.lineTo(0, s); c.moveTo(-s, 0); c.lineTo(s, 0); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.12)'; rr(c, -s + 2, -s + 2, s - 3, s - 3, 2); c.fill();
    // fita
    c.fillStyle = '#E7C58F'; c.fillRect(-4, -s, 8, s * 2); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-4, -s, 2, s * 2);
    c.strokeStyle = 'rgba(91,58,28,.5)'; c.lineWidth = 0.8; c.strokeRect(-4, -s, 8, s * 2);
    // etiqueta FRÁGIL
    c.save(); c.translate(s * 0.45, s * 0.42); c.rotate(0.12); c.fillStyle = '#FAF6EE'; c.strokeStyle = '#B7AA93'; c.lineWidth = 1; rr(c, -7, -5, 14, 10, 1.5); c.fill(); c.stroke();
    c.fillStyle = '#E5383B'; rr(c, -5.5, -3.8, 11, 2.6, 1); c.fill(); c.fillStyle = '#8B8478'; c.fillRect(-5.5, 0.2, 8, 1); c.fillRect(-5.5, 2.4, 5.5, 1); c.restore();
    c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.moveTo(-s, -s); c.lineTo(-s + 8, -s); c.lineTo(-s, -s + 8); c.closePath(); c.fill();
  }
  function vase(c) {
    gshadow(c, PR * 1.0, PR * 0.8);
    c.lineJoin = 'round';
    // flores (de cima): hastes e pétalas saindo da boca
    c.fillStyle = rg(c, -4, -5, 2, 0, 0, PR * 0.95, [[0, '#F4F8FF'], [0.6, '#C9D8F2'], [1, '#7E97C9']]); ell(c, 0, 0, PR * 0.9, PR * 0.9); c.fill();
    c.strokeStyle = '#2C4E9C'; c.lineWidth = 2.4; c.stroke();
    c.strokeStyle = '#3F68C4'; c.lineWidth = 1.5; ell(c, 0, 0, PR * 0.78, PR * 0.78); c.stroke();
    c.strokeStyle = 'rgba(63,104,196,.6)'; c.lineWidth = 1.3; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.arc(Math.cos(a) * PR * 0.84, Math.sin(a) * PR * 0.84, 2, 0, TAU); c.stroke(); }
    c.fillStyle = '#16301F'; ell(c, 0, 0, PR * 0.58, PR * 0.58); c.fill();
    c.fillStyle = '#2E7A3F'; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.3; c.save(); c.translate(Math.cos(a) * PR * 0.32, Math.sin(a) * PR * 0.32); c.rotate(a); ell(c, 0, 0, PR * 0.28, PR * 0.1); c.fill(); c.restore(); }
    [[-0.22, -0.1, '#FF6B8A'], [0.2, -0.2, '#FFD166'], [0.05, 0.22, '#FFFFFF'], [-0.25, 0.18, '#F78FB3']].forEach(f => {
      for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; c.fillStyle = f[2]; ell(c, f[0] * PR + Math.cos(a) * 3.2, f[1] * PR + Math.sin(a) * 3.2, 2.6, 2.6); c.fill(); }
      c.fillStyle = '#F2B84B'; ell(c, f[0] * PR, f[1] * PR, 1.8, 1.8); c.fill();
    });
    c.fillStyle = 'rgba(255,255,255,.7)'; ell(c, -PR * 0.5, -PR * 0.58, 4, 2, -0.7); c.fill();
  }
  function bowl(c) {
    gshadow(c, PR * 1.05, PR * 0.8);
    c.lineJoin = 'round';
    c.fillStyle = lg(c, -PR, -PR, PR, PR, [[0, '#FF7A7A'], [1, '#C93A3A']]); ell(c, 0, 0, PR * 0.96, PR * 0.96); c.fill(); c.strokeStyle = '#7A1E1E'; c.lineWidth = 2.2; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.arc(0, 0, PR * 0.9, 3.5, 4.7); c.lineTo(0, 0); c.fill();
    c.fillStyle = '#8F2020'; ell(c, 0, 0, PR * 0.7, PR * 0.7); c.fill();
    c.fillStyle = '#5B1212'; ell(c, 0, 0, PR * 0.62, PR * 0.62); c.fill();
    // ração
    const rnd = (i) => { const s = Math.sin(i * 91.7) * 43758.5; return s - Math.floor(s); };
    for (let i = 0; i < 20; i++) { const a = rnd(i) * TAU, d = Math.sqrt(rnd(i + 40)) * PR * 0.5; c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d); c.rotate(rnd(i + 9) * TAU); c.fillStyle = i % 3 === 0 ? '#C98A4A' : '#A8672F'; c.strokeStyle = '#5B3A1C'; c.lineWidth = 0.8; rr(c, -3, -2.2, 6, 4.4, 2); c.fill(); c.stroke(); c.restore(); }
    c.fillStyle = '#FAF6EE'; [[0, 0.1, 2.4], [-1.3, -1.2, 1.2], [1.3, -1.2, 1.2], [-2.1, 0.0, 1.1], [2.1, 0.0, 1.1]].forEach(q => { c.save(); c.translate(0, PR * 0.8 * 0); c.restore(); });
    c.save(); c.translate(0, PR * 0.78); c.fillStyle = '#FAF6EE'; ell(c, 0, 0.8, 2.6, 2.1); c.fill(); [[-3.4, -1.6], [-1.2, -3.1], [1.2, -3.1], [3.4, -1.6]].forEach(q => { ell(c, q[0], q[1], 1.1, 1.3); c.fill(); }); c.restore();
  }
  function mushroom(c) {
    gshadow(c, PR * 1.05, PR * 0.8);
    c.lineJoin = 'round';
    c.fillStyle = rg(c, -6, -7, 2, 0, 0, PR * 1.05, [[0, '#FF8A80'], [0.55, '#E5383B'], [1, '#9E1B2A']]); ell(c, 0, 0, PR * 0.98, PR * 0.9); c.fill(); c.strokeStyle = '#5E0F1B'; c.lineWidth = 2.2; c.stroke();
    // manchas
    [[-0.45, -0.25, 4.6], [0.35, -0.38, 3.6], [0.5, 0.18, 4.2], [-0.1, 0.38, 3.2], [-0.62, 0.25, 2.6], [0.02, -0.05, 2.6]].forEach(q => { c.fillStyle = '#FFF7EE'; ell(c, q[0] * PR, q[1] * PR, q[2], q[2] * 0.86); c.fill(); c.strokeStyle = 'rgba(120,40,40,.3)'; c.lineWidth = 0.8; c.stroke(); });
    c.fillStyle = 'rgba(255,255,255,.5)'; ell(c, -PR * 0.5, -PR * 0.55, 5.4, 2.2, -0.6); c.fill();
    // pontinhos fluorescentes na borda
    c.fillStyle = 'rgba(190,255,230,.85)'; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.2; ell(c, Math.cos(a) * PR * 0.92, Math.sin(a) * PR * 0.84, 1.1, 1.1); c.fill(); }
  }
  function lanternBase(c) {
    gshadow(c, PR * 1.0, PR * 0.8);
    c.lineJoin = 'round';
    c.fillStyle = '#2B1A10'; ell(c, 0, 0, PR * 0.96, PR * 0.96); c.fill(); c.strokeStyle = '#7C520E'; c.lineWidth = 2.4; c.stroke();
    c.fillStyle = lg(c, -PR, -PR, PR, PR, [[0, '#FFD98A'], [0.5, '#F2A83B'], [1, '#C46A1A']]); ell(c, 0, 0, PR * 0.78, PR * 0.78); c.fill();
    c.strokeStyle = '#5B3A1C'; c.lineWidth = 1.6; ell(c, 0, 0, PR * 0.78, PR * 0.78); c.stroke();
    // nervuras do papel
    c.strokeStyle = 'rgba(120,60,10,.55)'; c.lineWidth = 1.4; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * PR * 0.18, Math.sin(a) * PR * 0.18); c.lineTo(Math.cos(a) * PR * 0.76, Math.sin(a) * PR * 0.76); c.stroke(); }
    c.fillStyle = '#7C520E'; ell(c, 0, 0, 3.6, 3.6); c.fill();
    c.fillStyle = '#B8833A'; [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(q => { ell(c, q[0] * PR * 0.97, q[1] * PR * 0.97, 2.2, 2.2); c.fill(); });
  }
  function holoBase(c) {
    gshadow(c, PR * 1.05, PR * 0.8);
    c.lineJoin = 'round';
    c.fillStyle = '#0B1220'; rr(c, -PR * 0.9, -PR * 0.9, PR * 1.8, PR * 1.8, 6); c.fill(); c.strokeStyle = '#38BDF8'; c.lineWidth = 2.2; c.stroke();
    c.strokeStyle = 'rgba(56,189,248,.35)'; c.lineWidth = 1; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * PR * 0.26, -PR * 0.8); c.lineTo(i * PR * 0.26, PR * 0.8); c.moveTo(-PR * 0.8, i * PR * 0.26); c.lineTo(PR * 0.8, i * PR * 0.26); c.stroke(); }
    c.fillStyle = '#071018'; ell(c, 0, 0, PR * 0.5, PR * 0.5); c.fill(); c.strokeStyle = '#7DD3FC'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#38BDF8'; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => { ell(c, q[0] * PR * 0.74, q[1] * PR * 0.74, 1.8, 1.8); c.fill(); });
  }
  function speaker(c) {
    gshadow(c, PR * 1.05, PR * 0.8);
    c.lineJoin = 'round';
    c.fillStyle = lg(c, 0, -PR, 0, PR, [[0, '#3B3B44'], [1, '#17171C']]); rr(c, -PR * 0.88, -PR * 0.92, PR * 1.76, PR * 1.84, 6); c.fill(); c.strokeStyle = '#0A0A0E'; c.lineWidth = 2.4; c.stroke();
    c.strokeStyle = '#38BDF8'; c.lineWidth = 1.4; rr(c, -PR * 0.8, -PR * 0.84, PR * 1.6, PR * 1.68, 4); c.stroke();
    // tweeter
    c.fillStyle = '#0C0C10'; ell(c, 0, -PR * 0.5, PR * 0.2, PR * 0.2); c.fill(); c.strokeStyle = '#7DD3FC'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = '#38BDF8'; ell(c, 0, -PR * 0.5, 2, 2); c.fill();
    // woofer
    c.fillStyle = '#0C0C10'; ell(c, 0, PR * 0.25, PR * 0.56, PR * 0.56); c.fill(); c.strokeStyle = '#475569'; c.lineWidth = 2.2; c.stroke();
    c.fillStyle = rg(c, -3, PR * 0.18, 1, 0, PR * 0.25, PR * 0.46, [[0, '#3B3B46'], [1, '#14141A']]); ell(c, 0, PR * 0.25, PR * 0.44, PR * 0.44); c.fill();
    c.fillStyle = '#F2B84B'; ell(c, 0, PR * 0.25, PR * 0.16, PR * 0.16); c.fill(); c.strokeStyle = '#7C520E'; c.lineWidth = 1; c.stroke();
  }
  function urn(c) {
    gshadow(c, PR * 1.0, PR * 0.8);
    c.lineJoin = 'round';
    c.fillStyle = lg(c, -PR, -PR, PR, PR, [[0, '#FFE49A'], [0.5, '#E3A92B'], [1, '#9A6A14']]); ell(c, 0, 0, PR * 0.96, PR * 0.96); c.fill(); c.strokeStyle = '#5C3A06'; c.lineWidth = 2.4; c.stroke();
    c.strokeStyle = 'rgba(92,58,6,.55)'; c.lineWidth = 1.4; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; c.beginPath(); c.arc(Math.cos(a) * PR * 0.84, Math.sin(a) * PR * 0.84, 1.8, 0, TAU); c.stroke(); }
    c.fillStyle = rg(c, 0, 0, 1, 0, 0, PR * 0.66, [[0, '#2C47A8'], [1, '#101E5C']]); ell(c, 0, 0, PR * 0.66, PR * 0.66); c.fill(); c.strokeStyle = '#FFE49A'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = '#FFE49A'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, rad = i % 2 ? PR * 0.14 : PR * 0.4; c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.4)'; ell(c, -PR * 0.5, -PR * 0.58, 4.6, 2, -0.7); c.fill();
  }
  function brazierBase(c) {
    gshadow(c, PR * 1.05, PR * 0.8);
    c.lineJoin = 'round';
    c.fillStyle = lg(c, -PR, -PR, PR, PR, [[0, '#FFE49A'], [0.5, '#D99A22'], [1, '#8A5A10']]); ell(c, 0, 0, PR * 0.98, PR * 0.98); c.fill(); c.strokeStyle = '#4A2E06'; c.lineWidth = 2.6; c.stroke();
    c.fillStyle = '#2A1408'; ell(c, 0, 0, PR * 0.72, PR * 0.72); c.fill(); c.strokeStyle = '#B97A1A'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = rg(c, 0, 0, 1, 0, 0, PR * 0.62, [[0, '#FF8A2B'], [0.7, '#B8340F'], [1, '#3A0E06']]); ell(c, 0, 0, PR * 0.62, PR * 0.62); c.fill();
    c.fillStyle = GOLD; [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(q => { c.beginPath(); c.moveTo(q[0] * PR * 0.98 - q[1] * 3, q[1] * PR * 0.98 + q[0] * 3); c.lineTo(q[0] * PR * 1.14, q[1] * PR * 1.14); c.lineTo(q[0] * PR * 0.98 + q[1] * 3, q[1] * PR * 0.98 - q[0] * 3); c.closePath(); c.fill(); });
  }

  /* --------------------------------------------------------------- bake */
  function bake(S) {
    if (IS.ready && Math.abs(S - IS.S) / IS.S < 0.03) return;
    const t0 = performance.now(); IS.sheets = {}; IS.bytes = 0; IS.S = S;
    sheet('gem0', 14, 12, S, gemFn(0)); sheet('gem1', 14, 12, S, gemFn(1)); sheet('gem2', 18, 12, S, gemFn(2));
    sheet('coin', 18, 16, S, coinFn); sheet('heart', 24, 8, S, heartFn); sheet('magnet', 26, 12, S, magnetFn); sheet('chest', 34, 8, S, chestFn);
    const P = { cushion: pillow, box, vase, bowl, mushroom, lantern: lanternBase, holo: holoBase, speaker, urn, brazier: brazierBase };
    for (const k in P) sheet('p_' + k, PH, 1, S, (c) => P[k](c));
    IS.ready = true; IS.bakeMs = performance.now() - t0; ItemSprites.ready = true;
  }

  /* ---------------------------------------------------------- desenho */
  const hash = (x, y) => ((x * 12.9898 + y * 78.233) % 1 + 1) % 1;
  function drawPickup(ctx, pk, time) {
    if (!IS.ready) return false;
    const bob = Math.sin(time * 6 + pk.x * 0.1) * 2.5, ph = hash(pk.x, pk.y) * 12;
    const k = pk.kind;
    if (k === 'xp') blit(ctx, 'gem' + (pk.val >= 25 ? 2 : (pk.val >= 10 ? 1 : 0)), time * 8 + ph, pk.x, pk.y + bob, 1);
    else if (k === 'coin') blit(ctx, 'coin', time * 14 + ph, pk.x, pk.y + bob, pk.tutorialTag ? 1.35 : 1);
    else if (k === 'heal') blit(ctx, 'heart', time * 9, pk.x, pk.y + bob, 1);
    else if (k === 'magnet') blit(ctx, 'magnet', time * 10, pk.x, pk.y + bob, 1);
    else if (k === 'chest') blit(ctx, 'chest', time * 6, pk.x, pk.y + bob, 1);
    else return false;
    return true;
  }
  function drawProp(ctx, p, time) {
    if (!IS.ready) return false;
    const sh = IS.sheets['p_' + p.kind]; if (!sh) return false;
    const k = p.r / PR, t = time || 0, flash = p.flash > 0;
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k, k);
    blit(ctx, 'p_' + p.kind, 0, 0, 0, 1, flash);
    if (p.kind === 'brazier') {
      for (let i = 0; i < 3; i++) {
        const f = 0.5 + 0.5 * Math.sin(t * (9 + i * 3) + i * 2 + p.x), s = (1 - i * 0.28) * (0.85 + 0.25 * f);
        ctx.fillStyle = ['rgba(255,90,40,.92)', 'rgba(255,170,50,.95)', 'rgba(255,240,150,.98)'][i];
        ctx.beginPath(); ctx.moveTo(-PR * 0.34 * s, PR * 0.1); ctx.quadraticCurveTo(-PR * 0.4 * s, -PR * 0.25 * s, 0 + Math.sin(t * 7 + i) * 1.5, -PR * (0.62 + 0.18 * f) * s); ctx.quadraticCurveTo(PR * 0.4 * s, -PR * 0.25 * s, PR * 0.34 * s, PR * 0.1); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = rg(ctx, 0, -PR * 0.2, 0, 0, -PR * 0.2, PR * 1.5, [[0, 'rgba(255,150,50,.22)'], [1, 'rgba(255,150,50,0)']]); ctx.beginPath(); ctx.arc(0, -PR * 0.2, PR * 1.5, 0, TAU); ctx.fill();
    } else if (p.kind === 'lantern') {
      const f = 0.6 + 0.4 * Math.sin(t * 6 + p.x);
      ctx.fillStyle = rg(ctx, 0, 0, 0, 0, 0, PR * 1.7, [[0, 'rgba(255,200,90,' + (0.34 * f) + ')'], [1, 'rgba(255,200,90,0)']]); ctx.beginPath(); ctx.arc(0, 0, PR * 1.7, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,250,210,' + (0.5 + 0.4 * f) + ')'; ctx.beginPath(); ctx.arc(0, 0, PR * 0.3, 0, TAU); ctx.fill();
    } else if (p.kind === 'mushroom') {
      const f = 0.5 + 0.5 * Math.sin(t * 2.4 + p.x);
      ctx.fillStyle = rg(ctx, 0, 0, 0, 0, 0, PR * 1.7, [[0, 'rgba(120,255,200,' + (0.18 + 0.12 * f) + ')'], [1, 'rgba(120,255,200,0)']]); ctx.beginPath(); ctx.arc(0, 0, PR * 1.7, 0, TAU); ctx.fill();
    } else if (p.kind === 'holo') {
      const a = t * 1.6 + p.x, bob = Math.sin(t * 2.4 + p.y) * 2;
      ctx.save(); ctx.translate(0, -2 + bob);
      ctx.fillStyle = rg(ctx, 0, 0, 0, 0, 0, PR * 1.4, [[0, 'rgba(56,189,248,.35)'], [1, 'rgba(56,189,248,0)']]); ctx.beginPath(); ctx.arc(0, 0, PR * 1.4, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(190,240,255,.95)'; ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
      const rx = Math.abs(Math.cos(a)) * PR * 0.5 + PR * 0.12;
      ctx.beginPath(); ctx.moveTo(0, -PR * 0.62); ctx.lineTo(rx, 0); ctx.lineTo(0, PR * 0.62); ctx.lineTo(-rx, 0); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -PR * 0.62); ctx.lineTo(0, PR * 0.62); ctx.moveTo(-rx, 0); ctx.lineTo(rx, 0); ctx.stroke();
      ctx.fillStyle = 'rgba(120,220,255,.28)'; ctx.fill();
      ctx.restore();
    } else if (p.kind === 'speaker') {
      const beat = Math.max(0, Math.sin(t * 7 + p.x)); ctx.strokeStyle = 'rgba(56,189,248,' + (0.55 * beat) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, PR * 0.25, PR * (0.5 + 0.5 * beat), 0, TAU); ctx.stroke();
    }
    // rachaduras conforme perde vida
    if (p.maxHp && p.hp < p.maxHp * 0.6) {
      ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 1.3; ctx.lineCap = 'round'; ctx.beginPath();
      ctx.moveTo(-PR * 0.5, -PR * 0.6); ctx.lineTo(-PR * 0.15, -PR * 0.2); ctx.lineTo(-PR * 0.3, PR * 0.1); ctx.lineTo(PR * 0.1, PR * 0.4);
      if (p.hp < p.maxHp * 0.3) { ctx.moveTo(PR * 0.5, -PR * 0.5); ctx.lineTo(PR * 0.2, -PR * 0.1); ctx.lineTo(PR * 0.45, PR * 0.25); }
      ctx.stroke();
    }
    ctx.restore();
    return true;
  }

  /* ------------------------------------------------------ quebrar */
  const rnd = (a, b) => a + Math.random() * (b - a);
  const BRK = {
    cushion: { n: 10, cols: ['#FAF6EE', '#F08A6E', '#D4614A'], shape: 'tuft', life: 0.6, drag: 1.8 },
    box: { n: 9, cols: ['#D9A66B', '#A8723A', '#E7C58F'], shape: 'rect', life: 0.5 },
    vase: { n: 10, cols: ['#F4F8FF', '#7E97C9', '#3F68C4'], shape: 'rect', life: 0.5 },
    bowl: { n: 10, cols: ['#A8672F', '#C98A4A', '#FF7A7A'], shape: 'rect', life: 0.5 },
    mushroom: { n: 12, cols: ['#BFFFE6', '#FF8A80', '#FFFFFF'], shape: 'circle', life: 0.7, drag: 2.2 },
    lantern: { n: 10, cols: ['#FFD98A', '#FFF3B0', '#F2A83B'], shape: 'spark', life: 0.45 },
    holo: { n: 10, cols: ['#38BDF8', '#BAE6FD', '#FFFFFF'], shape: 'rect', life: 0.5 },
    speaker: { n: 10, cols: ['#3B3B44', '#38BDF8', '#F2B84B'], shape: 'rect', life: 0.5 },
    urn: { n: 10, cols: ['#FFE49A', '#E3A92B', '#2C47A8'], shape: 'rect', life: 0.55 },
    brazier: { n: 11, cols: ['#FF8A2B', '#FFD166', '#FFE49A'], shape: 'spark', life: 0.5 }
  };
  function breakFX(prop) {
    const d = BRK[prop.kind] || BRK.box, out = [];
    for (let i = 0; i < d.n; i++) {
      const a = Math.random() * TAU, s = rnd(70, 190);
      out.push({ x: prop.x, y: prop.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rnd(2.6, 5), color: d.cols[i % d.cols.length], life: d.life, maxLife: d.life, shape: d.shape, rot: d.shape === 'spark' ? a : Math.random() * TAU, vr: d.shape === 'spark' ? 0 : rnd(-10, 10), drag: d.drag || 0 });
    }
    return out;
  }

  const ItemSprites = { ready: false, bake, drawPickup, drawProp, breakFX, state: IS };
  global.ItemSprites = ItemSprites;
})(typeof window !== 'undefined' ? window : globalThis);
