/* ==========================================================================
   SimbaFX — remodelagem do Simba (personagem jogável) de
   "SIMBA: Colosso de 1,2 kg". Arte 100% procedural (Canvas2D), desenhada
   ao vivo (é um único objeto, então não precisa de atlas).

   API
     SimbaFX.draw(ctx, x, y, rig, opts)  -> mesma assinatura de Renderer.drawSimba
     SimbaFX.ready
   Usa o mesmo SimbaRig do jogo (cadeias: rabo, orelhas-pluma, capa).
   Kill-switch: window.USE_SIMBA_FX = false
   ========================================================================== */
(function (global) {
  'use strict';
  const TAU = Math.PI * 2;
  const S = { ready: true };

  function lg(c, x0, y0, x1, y1, st) { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(s => g.addColorStop(s[0], s[1])); return g; }
  function rg(c, x0, y0, r0, x1, y1, r1, st) { const g = c.createRadialGradient(x0, y0, r0, x1, y1, r1); st.forEach(s => g.addColorStop(s[0], s[1])); return g; }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0.01, r), 0, TAU); }
  function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, TAU); }

  /* pelo: desenha uma lista de blobs primeiro "inflados" na cor do contorno e depois na cor do pelo */
  function furBlobs(c, blobs, outline, fill, grow) {
    c.fillStyle = outline;
    blobs.forEach(b => { ell(c, b[0], b[1], b[2] + grow, b[3] + grow, b[4]); c.fill(); });
    c.fillStyle = fill;
    blobs.forEach(b => { ell(c, b[0], b[1], b[2], b[3], b[4]); c.fill(); });
  }

  /* pluma ao longo de uma cadeia verlet: círculos interpolados com perfil de raio */
  function plume(c, chain, profile, col) {
    if (!chain || chain.length < 2) return;
    const pts = [];
    for (let i = 0; i < chain.length - 1; i++) {
      const a = chain[i], b = chain[i + 1], d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(d / 2.2));
      for (let k = 0; k < n; k++) { const t = k / n; pts.push([a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t]); }
    }
    pts.push([chain[chain.length - 1].x, chain[chain.length - 1].y]);
    const N = pts.length;
    c.fillStyle = col.outline;
    for (let i = 0; i < N; i++) { const t = i / (N - 1); circ(c, pts[i][0], pts[i][1], profile(t) + 1.5); c.fill(); }
    c.fillStyle = col.main;
    for (let i = 0; i < N; i++) { const t = i / (N - 1); circ(c, pts[i][0], pts[i][1], profile(t)); c.fill(); }
    // sombra suave embaixo e brilho no topo
    c.fillStyle = col.shade;
    for (let i = 2; i < N; i += 2) { const t = i / (N - 1), r = profile(t); circ(c, pts[i][0] + 0.5, pts[i][1] + r * 0.32, r * 0.55); c.globalAlpha = 0.5; c.fill(); c.globalAlpha = 1; }
    c.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 1; i < N; i += 2) { const t = i / (N - 1), r = profile(t); circ(c, pts[i][0] - r * 0.15, pts[i][1] - r * 0.3, r * 0.38); c.fill(); }
  }

  function star(c, x, y, R, r, n, rot) {
    c.beginPath();
    for (let k = 0; k < n * 2; k++) { const a = rot + k * Math.PI / n, q = k % 2 ? r : R; k ? c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.closePath();
  }

  S.draw = function (ctx, x, y, rig, o) {
    const ch = o.charDef, acc = o.accessoryId || 'none', time = o.time || 0, scale = o.scale || 1;
    const aim = o.aimAngle || 0, vx = o.vx || 0, vy = o.vy || 0, fury = !!o.furyActive;
    const dir = Math.cos(aim) >= 0 ? 1 : -1, speed = Math.hypot(vx, vy);
    const bob = speed > 15 ? Math.abs(Math.sin(rig.gait)) * 4 : Math.sin(time * 4) * 1.3;
    const blinkI = o.invulnTimer > 0 && Math.floor(o.invulnTimer * 18) % 2 === 0;
    const id = ch.id, id0 = id;
    const col = { main: ch.furMain, shade: ch.furShade, outline: id0 === 'classico' ? '#B79A78' : ch.furOutline };
    const accent = ch.accent || '#F2B84B';

    ctx.save();
    if (blinkI) ctx.globalAlpha = 0.55;

    /* ---- sombra de contato (mais larga quando está no chão, encolhe no pulo do passo) */
    ctx.fillStyle = fury ? 'rgba(242,184,75,.38)' : 'rgba(12,9,16,.38)';
    ell(ctx, x, y + 15 * scale, (15 - bob * 0.6) * scale, (6.4 - bob * 0.25) * scale); ctx.fill();

    /* ---- anel de carga do latido (brilho + marcador) */
    const cp = o.chargePct || 0;
    if (cp > 0.05) {
      const full = cp >= 1, cc = full ? '#F2B84B' : '#38BDF8';
      ctx.save(); ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 4; circ(ctx, x, y + 6, 26 * scale); ctx.stroke();
      ctx.shadowColor = cc; ctx.shadowBlur = full ? 14 : 8;
      ctx.strokeStyle = cc; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.arc(x, y + 6, 26 * scale, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, cp)); ctx.stroke();
      ctx.restore();
      if (full) { ctx.strokeStyle = 'rgba(255,224,130,' + (0.35 + 0.25 * Math.sin(time * 20)) + ')'; ctx.lineWidth = 2; circ(ctx, x, y + 6, (30 + Math.sin(time * 20) * 1.5) * scale); ctx.stroke(); }
    }

    /* ---- aura da Fúria: núcleo quente + raios */
    if (fury) {
      const pulse = (32 + Math.sin(time * 16) * 5) * scale;
      ctx.fillStyle = rg(ctx, x, y - 6, 4, x, y - 6, pulse, [[0, 'rgba(255,236,150,.55)'], [0.55, 'rgba(255,150,70,.22)'], [1, 'rgba(255,94,91,0)']]);
      circ(ctx, x, y - 6, pulse); ctx.fill();
      ctx.save(); ctx.translate(x, y - 6); ctx.rotate(time * 2.4); ctx.fillStyle = 'rgba(255,214,120,.28)';
      for (let k = 0; k < 8; k++) { ctx.rotate(TAU / 8); ctx.beginPath(); ctx.moveTo(14 * scale, -2); ctx.lineTo(pulse * 0.95, 0); ctx.lineTo(14 * scale, 2); ctx.fill(); }
      ctx.restore();
    }

    /* ---- aura cósmica sutil */
    if (id === 'cosmico') {
      ctx.fillStyle = rg(ctx, x, y - 4, 6, x, y - 4, 30 * scale, [[0, 'rgba(167,139,250,.32)'], [1, 'rgba(56,189,248,0)']]);
      circ(ctx, x, y - 4, 30 * scale); ctx.fill();
    }

    /* ---- capa (imperador) / fitas (ninja): atrás do corpo */
    if (id === 'imperador') {
      const ch2 = rig.capeChain;
      plume(ctx, ch2, t => 9 - t * 3.2, { main: '#D63A3A', shade: '#8E1F1F', outline: '#4A1212' });
      ctx.save(); ctx.strokeStyle = 'rgba(255,230,160,.8)'; ctx.lineWidth = 1.2; ctx.setLineDash([2, 3]);
      ctx.beginPath(); ch2.forEach((n, i) => i ? ctx.lineTo(n.x - 3, n.y) : ctx.moveTo(n.x - 3, n.y)); ctx.stroke(); ctx.restore();
    } else if (id === 'ninja') {
      plume(ctx, rig.capeChain, t => 3.6 - t * 1.6, { main: '#FF5E5B', shade: '#B82A28', outline: '#4A1818' });
    }

    /* ---- rabo plumoso */
    plume(ctx, rig.tailChain, t => (5.6 + Math.sin(t * Math.PI) * 2.6) * scale * 0.98, col);
    if (id === 'cosmico') { ctx.fillStyle = 'rgba(255,224,130,.9)'; const tn = rig.tailChain[rig.tailChain.length - 2]; star(ctx, tn.x, tn.y, 2.6, 1, 4, time); ctx.fill(); }

    /* ---- asas de anjo (atrás do tronco), penas em camadas */
    if (acc === 'asas') {
      const flap = Math.sin(time * 14) * 6;
      ctx.save(); ctx.translate(x - 4 * dir, y - 6 - bob);
      for (const side of [-1, 1]) {
        for (let L = 0; L < 3; L++) {
          const sh = 1 - L * 0.2;
          ctx.fillStyle = L === 0 ? '#FFFFFF' : (L === 1 ? '#F2F6FB' : '#E1E9F3'); ctx.strokeStyle = '#9BB1C9'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(0, 1 + L * 2);
          ctx.quadraticCurveTo(side * 22 * sh, -16 * sh + flap + L * 2, side * 28 * sh, -3 * sh + flap + L * 3);
          ctx.quadraticCurveTo(side * 19 * sh, 4 + flap * 0.5 + L * 3, 0, 6 + L * 1.5);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      }
      ctx.restore();
    }

    /* ---- plumas das orelhas (cabelo comprido) */
    plume(ctx, rig.leftEarPlume, t => 3.0 - t * 1.0, col);
    plume(ctx, rig.rightEarPlume, t => 3.0 - t * 1.0, col);

    /* ---- corpo ---- */
    const sx = x + rig.shiver, sy = y - bob;
    ctx.save(); ctx.translate(sx, sy); ctx.scale(scale, scale);

    // patinhas
    const sA = Math.sin(rig.gait) * 4.5, sB = Math.sin(rig.gait + Math.PI) * 4.5;
    [[-8, 5, sA], [-3, 6, sB], [5, 6, sA], [9, 5, sB]].forEach(p => {
      const fx0 = p[0], fy = 15 + p[2] * 0.4 - Math.abs(p[2]) * 0.15;
      ctx.lineCap = 'round';
      ctx.strokeStyle = col.outline; ctx.lineWidth = 4.2; ctx.beginPath(); ctx.moveTo(fx0, p[1]); ctx.lineTo(fx0 + p[2] * 0.25, fy - 2); ctx.stroke();
      ctx.strokeStyle = col.main; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(fx0, p[1]); ctx.lineTo(fx0 + p[2] * 0.25, fy - 2); ctx.stroke();
      ell(ctx, fx0 + p[2] * 0.25 + 0.6 * dir, fy - 0.6, 3.1, 2.3); ctx.fillStyle = col.outline; ctx.fill();
      ell(ctx, fx0 + p[2] * 0.25 + 0.6 * dir, fy - 0.9, 2.4, 1.7); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    });

    // tronco fofo com bordas em tufos
    const tx = -2 * dir;
    const body = [[tx - 1 * dir, 0.5, 10.6, 7.4], [tx - 8 * dir, 2.5, 3.6, 4.2], [tx + 4 * dir, 4, 3.8, 3.4]];
    furBlobs(ctx, body, col.outline, col.main, 1.1);
    ctx.save(); ell(ctx, tx - 1 * dir, 0.5, 10.6, 7.4); ctx.clip();
    ctx.globalAlpha = 0.6; ctx.fillStyle = lg(ctx, 0, -9, 0, 12, [[0, 'rgba(255,255,255,.0)'], [0.55, 'rgba(0,0,0,0)'], [1, ch.furShade]]); ctx.fillRect(-20, -12, 40, 28); ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ell(ctx, tx - 3 * dir, -4, 6.5, 2.4); ctx.fill();
    ctx.restore();
    // pelos do dorso/barriga
    ctx.strokeStyle = 'rgba(140,107,74,.45)'; ctx.lineWidth = 0.8; ctx.lineCap = 'round';
    for (let k = 0; k < 4; k++) { const px = tx - 6 * dir + k * 3 * dir; ctx.beginPath(); ctx.moveTo(px, 6); ctx.quadraticCurveTo(px + 0.8 * dir, 7.6, px - 0.3 * dir, 9); ctx.stroke(); }

    // peitoral: gola felpuda em tufos
    furBlobs(ctx, [[7.6 * dir, 0, 5.8, 7, 0.2 * dir], [5 * dir, 6, 4.6, 3.6], [10.4 * dir, 4.6, 3.2, 4], [2 * dir, 1, 3.8, 4.6]], col.outline, '#FFFFFF', 1.0);
    ctx.strokeStyle = 'rgba(140,107,74,.4)'; ctx.lineWidth = 0.8; ctx.lineCap = 'round';
    for (let k = 0; k < 4; k++) { const px = (3 + k * 3) * dir; ctx.beginPath(); ctx.moveTo(px, 3 + (k % 2)); ctx.quadraticCurveTo(px + 1 * dir, 6, px - 0.5 * dir, 9); ctx.stroke(); }
    ctx.fillStyle = 'rgba(232,222,201,.75)'; ell(ctx, 7 * dir, 5.4, 3, 1.6); ctx.fill();

    // pintas cósmicas
    if (id === 'cosmico') {
      ctx.fillStyle = '#F2B84B'; [[-5, -1, 1.9], [-8, 2, 1.4], [-2, 3, 1.1]].forEach(s => { star(ctx, s[0] * dir, s[1], s[2] * 1.8, s[2] * 0.7, 4, 0.4); ctx.fill(); });
    }

    // coleira + plaquinha (identidade do Simba)
    const nk = 4.2 * dir;
    ctx.save(); ctx.translate(nk, -3.4); ctx.rotate(0.35 * dir);
    ctx.fillStyle = '#7A1E2B'; ctx.beginPath(); ctx.roundRect(-8.6, -1.9, 17.2, 3.8, 1.9); ctx.fill();
    ctx.fillStyle = '#C92A3E'; ctx.beginPath(); ctx.roundRect(-8.4, -1.9, 16.8, 2.1, 1.1); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.translate(nk + 4.2 * dir, 0.6 + Math.sin(rig.gait * 2) * 0.35);
    ctx.fillStyle = '#8B5A12'; circ(ctx, 0, 0, 2.7); ctx.fill();
    ctx.fillStyle = rg(ctx, -0.6, -0.8, 0.2, 0, 0, 2.3, [[0, '#FFF3B0'], [1, accent]]); circ(ctx, 0, 0, 2.2); ctx.fill();
    ctx.restore();

    /* ---- cabeça ---- */
    ctx.save(); ctx.translate(4 * dir, -12);
    const earWob = Math.sin(rig.gait * 2) * (speed > 15 ? 0.06 : 0) + Math.sin(time * 3) * 0.02;

    // orelhas grandes de chihuahua
    for (const es of [-1, 1]) {
      ctx.save(); ctx.translate(es * 8.2, -3); ctx.scale(1.14, 1.14); ctx.rotate(es * earWob + es * 0.06);
      ctx.fillStyle = col.outline;
      ctx.beginPath(); ctx.moveTo(-6, 1); ctx.quadraticCurveTo(es * 2.5 - 1, -13, es * 8.6, -20.4); ctx.quadraticCurveTo(es * 9.6, -9, 6.2, 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = lg(ctx, 0, -19, 0, 2, [[0, '#FFFFFF'], [1, col.main]]);
      ctx.beginPath(); ctx.moveTo(-5, 0.6); ctx.quadraticCurveTo(es * 2.5 - 1, -12, es * 7.8, -19); ctx.quadraticCurveTo(es * 8.6, -9, 5.2, 1); ctx.closePath(); ctx.fill();
      if (id === 'classico' || id === 'imperador') { ctx.fillStyle = 'rgba(226,196,150,.5)'; ctx.beginPath(); ctx.moveTo(-3, -9); ctx.quadraticCurveTo(es * 3.5, -15, es * 8.4, -20); ctx.quadraticCurveTo(es * 8.8, -12, 5.6, -7); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = rg(ctx, es * 1.5, -3, 1, es * 1.5, -6, 11, [[0, '#F59BAA'], [1, '#F9CBD4']]);
      ctx.beginPath(); ctx.moveTo(-2.6, -0.4); ctx.quadraticCurveTo(es * 2 - 0.6, -9, es * 5.4, -15); ctx.quadraticCurveTo(es * 6.2, -7, 3.2, 0); ctx.closePath(); ctx.fill();
      // franjinha de pelo na borda interna
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1; ctx.lineCap = 'round';
      for (let k = 0; k < 4; k++) { const t = k / 3, px = es * (1.6 + t * 4), py = -1 - t * 13; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + es * 1.6, py + 1.4); ctx.stroke(); }
      ctx.restore();
    }

    // crânio + bochechas fofas
    const head = [[0, -0.5, 11.4, 10.2], [-7.6, 4.4, 3.2, 3.4], [7.6, 4.4, 3.2, 3.4]];
    furBlobs(ctx, head, col.outline, col.main, 1.2);
    ctx.save(); ell(ctx, 0, -0.5, 11.4, 10.2); ctx.clip();
    ctx.globalAlpha = 0.7; ctx.fillStyle = rg(ctx, -3 * dir, -6, 1, 0, 0, 15, [[0, 'rgba(255,255,255,.9)'], [0.55, 'rgba(255,255,255,0)'], [1, ch.furShade]]); ctx.fillRect(-16, -14, 32, 28); ctx.globalAlpha = 1;
    ctx.restore();
    // tom creme/bege do Simba real (testa e laterais)
    const warm = (id === 'classico' || id === 'imperador');
    if (warm) { ctx.save(); ell(ctx, 0, -0.5, 11.4, 10.2); ctx.clip();
    ctx.fillStyle = 'rgba(226,196,150,.4)'; ell(ctx, 0, -7.5, 8.6, 4.4); ctx.fill(); ell(ctx, -10.4, -2, 4, 7); ctx.fill(); ell(ctx, 10.4, -2, 4, 7); ctx.fill();
    ctx.restore(); }
    // topete de pelos
    ctx.strokeStyle = col.outline; ctx.lineWidth = 0.9; ctx.lineCap = 'round';
    for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(k * 2.6, -10.4); ctx.quadraticCurveTo(k * 2.6 + 1, -13.4, k * 2.6 + 2.2 * (k || 1) * 0.6, -13.6); ctx.stroke(); }
    // sobrancelhas-pintas caramelo
    ctx.fillStyle = 'rgba(203,150,92,.85)';
    const eBase = 2.2 * dir;
    [eBase - 4.7, eBase + 4.7].forEach(ex => { ell(ctx, ex, -5.3, 1.7, 1.1); ctx.fill(); });

    // olhos grandes e brilhantes (com piscadinha)
    const lookX = Math.cos(aim) * 1.4, lookY = Math.sin(aim) * 1.1;
    const blink = (time % 3.4) > 3.28;
    for (const ex of [eBase - 4.7, eBase + 4.7]) {
      if (blink) { ctx.strokeStyle = '#2A1E1A'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(ex, -1.2, 2.6, 0.15, Math.PI - 0.15); ctx.stroke(); continue; }
      ctx.fillStyle = '#F4EFE8'; ell(ctx, ex, -1, 4.1, 4.2); ctx.fill();
      const ic = fury ? '#F2B84B' : ch.eyeColor;
      ctx.fillStyle = rg(ctx, ex + lookX, -1 + lookY - 1, 0.4, ex + lookX, -1 + lookY, 3.4, [[0, fury ? '#FFE9A0' : '#3A2C27'], [0.5, ic], [1, '#050303']]);
      circ(ctx, ex + lookX, -1 + lookY, 3.7); ctx.fill();
      if (fury) { ctx.fillStyle = 'rgba(255,214,110,.4)'; circ(ctx, ex + lookX, -1 + lookY, 5); ctx.fill(); }
      ctx.fillStyle = '#FFFFFF'; circ(ctx, ex + lookX - 1, -2.2 + lookY, 1.25); ctx.fill();
      circ(ctx, ex + lookX + 1.1, 0.3 + lookY, 0.6); ctx.fill();
      ctx.strokeStyle = 'rgba(30,20,18,.9)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(ex, -1, 3.9, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    }

    // focinho
    furBlobs(ctx, [[5 * dir, 4.6, 5, 3.4]], 'rgba(140,107,74,.55)', '#FFFFFF', 0.8);
    ctx.fillStyle = 'rgba(232,222,201,.8)'; ell(ctx, 5 * dir, 6.4, 3.6, 1.4); ctx.fill();
    // nariz com brilho
    ctx.fillStyle = '#2A1A17'; ctx.beginPath(); ctx.ellipse(7.2 * dir, 2.9, 2.2, 1.6, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(190,120,120,.55)'; ell(ctx, 7.2 * dir, 3.6, 1.4, 0.55); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ell(ctx, 6.6 * dir, 2.2, 0.9, 0.5); ctx.fill();
    ctx.strokeStyle = 'rgba(120,95,75,.45)'; ctx.lineWidth = 0.6; ctx.lineCap = 'round';
    for (const sd of [-1, 1]) { for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo((5.2 + sd * 3) * dir, 4.8 + k * 1.1); ctx.lineTo((5.2 + sd * 8.4) * dir, 3.8 + k * 2.4); ctx.stroke(); } }
    // boca
    const mx = 5.2 * dir;
    if (rig.barkOpen > 0.1) {
      const h = 2.2 * rig.barkOpen + 0.9;
      ctx.fillStyle = '#7A1E2B'; ell(ctx, mx, 6.5, 3.2, h); ctx.fill();
      ctx.fillStyle = '#F26A7C'; ell(ctx, mx, 6.5 + h * 0.45, 1.9, h * 0.5); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(mx - 1.6, 6.5 - h + 0.2, 1.1, 1.3); ctx.fillRect(mx + 0.5, 6.5 - h + 0.2, 1.1, 1.3);
    } else {
      ctx.strokeStyle = '#6B4A3A'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(mx, 4.4); ctx.lineTo(mx, 5.6); ctx.stroke();
      ctx.beginPath(); ctx.arc(mx - 1.7, 5.6, 1.7, 0.1, Math.PI - 0.5); ctx.stroke();
      ctx.beginPath(); ctx.arc(mx + 1.7, 5.6, 1.7, 0.5, Math.PI - 0.1); ctx.stroke();
    }
    // blush
    ctx.fillStyle = 'rgba(247,150,170,.38)'; [-6.6, 6.6].forEach(bx => { ell(ctx, bx + 0.6 * dir, 4.4, 2, 1.3); ctx.fill(); });

    /* ---- traços de personagem ---- */
    if (id === 'ciborgue') {
      const vx0 = eBase - 9.4;
      ctx.fillStyle = 'rgba(8,24,40,.55)'; ctx.beginPath(); ctx.roundRect(vx0, -5, 9.2, 7.6, 2.4); ctx.fill();
      ctx.fillStyle = lg(ctx, vx0, -5, vx0 + 9, 2, [[0, 'rgba(125,225,255,.9)'], [1, 'rgba(14,116,170,.8)']]); ctx.beginPath(); ctx.roundRect(vx0 + 0.6, -4.4, 8, 6.4, 2); ctx.fill();
      ctx.strokeStyle = '#E0F2FE'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(vx0, -5, 9.2, 7.6, 2.4); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 0.8; const sc = ((time * 2) % 1) * 6; ctx.beginPath(); ctx.moveTo(vx0 + 1, -4 + sc); ctx.lineTo(vx0 + 8.2, -4 + sc); ctx.stroke();
      // antena na orelha
      ctx.strokeStyle = '#9FB3C8'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-10 * dir, -14); ctx.lineTo(-12 * dir, -23); ctx.stroke();
      ctx.fillStyle = Math.sin(time * 8) > 0 ? '#34D399' : '#0F5132'; circ(ctx, -12 * dir, -23.6, 1.6); ctx.fill();
    } else if (id === 'imperador') {
      ctx.save(); ctx.translate(0, -11);
      ctx.fillStyle = lg(ctx, 0, -12, 0, 2, [[0, '#FFE58A'], [1, '#D89A1E']]); ctx.strokeStyle = '#7A4C0C'; ctx.lineWidth = 1.3; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-8.6, 0); ctx.lineTo(-10, -9.4); ctx.lineTo(-4.6, -4.6); ctx.lineTo(0, -12.4); ctx.lineTo(4.6, -4.6); ctx.lineTo(10, -9.4); ctx.lineTo(8.6, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#E8333B'; circ(ctx, 0, -3.2, 1.9); ctx.fill(); ctx.fillStyle = '#38BDF8'; circ(ctx, -5.6, -2.6, 1.2); ctx.fill(); circ(ctx, 5.6, -2.6, 1.2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.7)'; circ(ctx, -0.6, -3.9, 0.55); ctx.fill();
      ctx.restore();
    } else if (id === 'ninja') {
      ctx.fillStyle = lg(ctx, 0, -9, 0, -3.6, [[0, '#F0524F'], [1, '#B52A28']]); ctx.beginPath(); ctx.roundRect(-13, -8.6, 26, 4.6, 1.6); ctx.fill();
      ctx.fillStyle = '#C7D0DC'; ctx.beginPath(); ctx.roundRect(-4.6, -8.2, 9.2, 3.8, 1.2); ctx.fill();
      ctx.strokeStyle = '#6B7686'; ctx.lineWidth = 0.8; ctx.strokeRect(-4.6, -8.2, 9.2, 3.8);
      ctx.fillStyle = '#6B7686'; star(ctx, 0, -6.3, 1.6, 0.6, 4, 0.8); ctx.fill();
      ctx.fillStyle = '#B52A28'; ctx.beginPath(); ctx.moveTo(-12 * dir, -6.2); ctx.lineTo(-17 * dir, -3 + Math.sin(time * 9) * 1.4); ctx.lineTo(-13 * dir, -4.2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-12 * dir, -6.2); ctx.lineTo(-18 * dir, -7.6 + Math.sin(time * 9 + 1) * 1.4); ctx.lineTo(-13 * dir, -8); ctx.fill();
    }

    /* ---- acessórios da loja ---- */
    if (acc === 'oculos') {
      ctx.fillStyle = lg(ctx, 0, -4.4, 0, 1.4, [[0, '#2A2A34'], [1, '#07070B']]);
      [[eBase - 9.4, 8], [eBase + 1.4, 8]].forEach(l => { ctx.beginPath(); ctx.roundRect(l[0], -4.4, l[1], 5.6, 1.6); ctx.fill(); });
      ctx.fillRect(eBase - 1.4, -2.8, 2.8, 1.6);
      ctx.strokeStyle = '#E5E7EB'; ctx.lineWidth = 0.9;
      [[eBase - 9.4, 8], [eBase + 1.4, 8]].forEach(l => { ctx.beginPath(); ctx.roundRect(l[0], -4.4, l[1], 5.6, 1.6); ctx.stroke(); });
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(eBase - 7.8, -3.4); ctx.lineTo(eBase - 5.4, -0.4); ctx.moveTo(eBase + 3, -3.4); ctx.lineTo(eBase + 5.4, -0.4); ctx.stroke();
    } else if (acc === 'laco') {
      ctx.save(); ctx.translate(-8, -12);
      ctx.fillStyle = lg(ctx, 0, -5, 0, 5, [[0, '#FFE58A'], [1, '#D89A1E']]); ctx.strokeStyle = '#8C5810'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-5, -7, -8, -3); ctx.quadraticCurveTo(-7, 4, 0, 0); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(5, -7, 8, -3); ctx.quadraticCurveTo(7, 4, 0, 0); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F2B84B'; circ(ctx, 0, 0, 2.3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.8)'; circ(ctx, -0.6, -0.7, 0.7); ctx.fill();
      ctx.restore();
    } else if (acc === 'mago') {
      ctx.fillStyle = col.outline; ell(ctx, 0, -11, 15.2, 4.9); ctx.fill();
      ctx.fillStyle = lg(ctx, 0, -12, 0, -9, [[0, '#3B4F8F'], [1, '#222F5E']]); ell(ctx, 0, -11, 14, 4); ctx.fill();
      ctx.strokeStyle = '#F2B84B'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = lg(ctx, -8, -12, 8, -30, [[0, '#2B3A67'], [1, '#4B5FB0']]);
      ctx.beginPath(); ctx.moveTo(-8, -11); ctx.quadraticCurveTo(-5, -22, 3, -33); ctx.quadraticCurveTo(7, -22, 8, -11); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F2B84B'; star(ctx, -1, -19, 2.6, 1, 5, -0.3); ctx.fill(); star(ctx, 3.6, -25, 1.6, 0.6, 5, 0.2); ctx.fill();
      ctx.fillStyle = '#F2B84B'; ctx.fillRect(-7.5, -13, 15, 1.6);
    } else if (acc === 'aureola') {
      const fy = -23 + Math.sin(time * 5) * 2;
      ctx.strokeStyle = 'rgba(255,224,102,.35)'; ctx.lineWidth = 6; ell(ctx, 0, fy, 10, 3.5); ctx.stroke();
      ctx.strokeStyle = '#FFE066'; ctx.lineWidth = 2.8; ell(ctx, 0, fy, 10, 3.5); ctx.stroke();
      ctx.strokeStyle = '#FFFBEB'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, fy - 0.4, 9.4, 3, 0, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    }

    ctx.restore(); // cabeça
    ctx.restore(); // corpo

    /* ---- faísca de esquiva perfeita ---- */
    if (o.dodgeSpark > 0) {
      const a = Math.min(1, o.dodgeSpark / 0.28);
      ctx.save(); ctx.translate(sx, sy - 6 * scale); ctx.globalAlpha = a;
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2.6; ctx.shadowColor = '#38BDF8'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(0, 0, 23 * scale, -0.9, 1.3); ctx.stroke();
      ctx.translate(15 * dir * scale, -17 * scale);
      ctx.fillStyle = '#FFFBEB'; ctx.lineWidth = 1.6;
      star(ctx, 0, 0, (8 + (1 - a) * 5) * scale, (8 + (1 - a) * 5) * scale * 0.28, 4, 0); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };

  global.SimbaFX = S;
})(window);
