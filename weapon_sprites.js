/* ==========================================================================
   WeaponFX — armas do Simba: projéteis, ondas de choque, raio e ícones
   de "SIMBA: Colosso de 1,2 kg". Arte 100% procedural (Canvas2D).
   Requer EnemySprites (helpers rg, lg, ell, rr).

   API
     WeaponFX.bake(scale)
     WeaponFX.drawProjectile(ctx, pr, skinId, time) -> true se desenhou (só projéteis do Simba)
     WeaponFX.drawShockwave(ctx, sw, time)
     WeaponFX.drawBeam(ctx, bm, time)
     WeaponFX.icon(id)      -> dataURL 96x96
     WeaponFX.iconHTML(id)  -> '<img ...>' pronto para innerHTML
     ids: latido pelos bolinha petiscos tremor olhar | evo_latido evo_pelos evo_bolinha evo_olhar
          eco escova mola tempero cafeina ima | snack | skin_classico skin_ossos skin_coracoes skin_shuriken
   ========================================================================== */
(function (global) {
  'use strict';
  const TAU = Math.PI * 2;
  const { rg, lg, ell, rr } = global.EnemySprites;
  const W = { ready: false, S: 0, spr: {}, bytes: 0, bakeMs: 0 }, ICONS = {};

  function mk(name, half, S, fn) {
    const cell = Math.ceil(half * 2 * S), cv = document.createElement('canvas'); cv.width = cv.height = cell;
    const c = cv.getContext('2d'); c.setTransform(S, 0, 0, S, cell / 2, cell / 2); fn(c);
    W.spr[name] = { cv, half }; W.bytes += cell * cell * 4;
  }
  function put(ctx, name, k, flashAdd) {
    const s = W.spr[name], w = s.half * 2 * k;
    ctx.drawImage(s.cv, -w / 2, -w / 2, w, w);
    if (flashAdd) { const o = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = flashAdd; ctx.drawImage(s.cv, -w / 2, -w / 2, w, w); ctx.globalAlpha = 1; ctx.globalCompositeOperation = o; }
  }
  const glow = (c, r, col, a) => { c.fillStyle = rg(c, 0, 0, r * 0.1, 0, 0, r, [[0, col.replace('A', a)], [1, col.replace('A', 0)]]); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); };
  const spark = (c, x, y, s, a) => { c.save(); c.globalAlpha = a; c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.fill(); c.restore(); };

  /* ------------------------------------------------------- sprites (r base) */
  function latido(pal) {
    return (c) => {
      const r = 14;
      glow(c, r * 2.4, pal.g, 0.42);
      c.lineCap = 'round';
      // rastro
      for (let i = 0; i < 4; i++) { c.strokeStyle = pal.c.replace('A', 0.28 - i * 0.06); c.lineWidth = 2.6 - i * 0.4; c.beginPath(); c.moveTo(-r * 1.0 - i * 3, (i - 1.5) * 3.4); c.lineTo(-r * 2.2 - i * 5, (i - 1.5) * 3.8); c.stroke(); }
      const arcs = [[-4, r * 1.2, 4.4, 1], [-9, r * 0.86, 3.4, 0.9], [-13, r * 0.52, 2.6, 0.75]];
      arcs.forEach((q, i) => {
        c.strokeStyle = pal.glow.replace('A', 0.35 * q[3]); c.lineWidth = q[2] + 3.4; c.beginPath(); c.arc(q[0], 0, q[1], -0.9, 0.9); c.stroke();
        c.strokeStyle = i === 0 ? pal.a : (i === 1 ? pal.b : pal.d); c.lineWidth = q[2]; c.globalAlpha = q[3]; c.beginPath(); c.arc(q[0], 0, q[1], -0.9, 0.9); c.stroke(); c.globalAlpha = 1;
      });
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.3; c.beginPath(); c.arc(-4, 0, r * 1.2, -0.55, 0.2); c.stroke();
      spark(c, r * 1.0, -r * 0.7, 3, 0.9); spark(c, r * 1.05, r * 0.6, 2.2, 0.8);
    };
  }
  function boneSpr(c) {
    const r = 14; c.lineJoin = 'round';
    const shape = (g) => { rr(c, -r * 0.8, -3.2, r * 1.6, 6.4, 3); c.fill(); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(k => { ell(c, k[0] * r * 0.86, k[1] * 3.6, 4.2, 4.2); c.fill(); }); };
    glow(c, r * 1.9, 'rgba(255,230,180,A)', 0.3);
    c.fillStyle = '#8C6B4A'; c.strokeStyle = '#8C6B4A'; c.lineWidth = 3.4; shape(); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(k => { ell(c, k[0] * r * 0.86, k[1] * 3.6, 4.2, 4.2); c.stroke(); });
    c.fillStyle = lg(c, 0, -7, 0, 7, [[0, '#FFFFFF'], [1, '#E8D9BD']]); shape();
    c.fillStyle = 'rgba(255,255,255,.8)'; rr(c, -r * 0.6, -2.2, r * 1.2, 1.6, 1); c.fill();
  }
  function heartSpr(c) {
    const r = 14; c.rotate(Math.PI / 2); // aponta o bico do coração para a direita
    glow(c, r * 2.2, 'rgba(255,94,120,A)', 0.4);
    c.beginPath(); c.moveTo(0, r * 0.95); c.bezierCurveTo(-r * 1.3, -r * 0.05, -r * 1.0, -r * 1.0, -r * 0.5, -r * 0.92); c.bezierCurveTo(-r * 0.2, -r * 0.86, 0, -r * 0.64, 0, -r * 0.44); c.bezierCurveTo(0, -r * 0.64, r * 0.2, -r * 0.86, r * 0.5, -r * 0.92); c.bezierCurveTo(r * 1.0, -r * 1.0, r * 1.3, -r * 0.05, 0, r * 0.95); c.closePath();
    c.fillStyle = lg(c, -r, -r, r, r, [[0, '#FFA3B7'], [0.5, '#FF4D6D'], [1, '#C21F45']]); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 1.8; c.lineJoin = 'round'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.7)'; ell(c, -r * 0.5, -r * 0.5, r * 0.2, r * 0.12, -0.7); c.fill();
  }
  function shurikenSpr(c) {
    const r = 14; glow(c, r * 2.2, 'rgba(56,189,248,A)', 0.4); c.lineJoin = 'round';
    c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.lineTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3); c.lineTo(Math.cos(a + 0.5) * r * 0.36, Math.sin(a + 0.5) * r * 0.36); } c.closePath();
    c.fillStyle = lg(c, -r, -r, r, r, [[0, '#E0F2FE'], [0.5, '#38BDF8'], [1, '#0369A1']]); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#0B2540'; ell(c, 0, 0, r * 0.22, r * 0.22); c.fill(); c.strokeStyle = '#7DD3FC'; c.lineWidth = 1; c.stroke();
  }
  function furSpr(evo) {
    return (c) => {
      const r = 14; c.lineCap = 'round';
      glow(c, r * 2.2, evo ? 'rgba(255,170,60,A)' : 'rgba(255,255,255,A)', 0.32);
      const n = 11;
      for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) {
        const a = i / n * TAU + pass * 0.28, L = r * (pass ? 0.78 : 1.02), sw = 0.5 + (i % 3) * 0.12;
        const x1 = Math.cos(a + sw) * L, y1 = Math.sin(a + sw) * L, mx = Math.cos(a + sw * 0.3) * L * 0.55, my = Math.sin(a + sw * 0.3) * L * 0.55;
        c.strokeStyle = pass ? (evo ? '#FFD166' : '#FFFFFF') : (evo ? '#FF8A3D' : '#E8DFD0'); c.lineWidth = pass ? 2.2 : 3.2;
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(mx + Math.cos(a - 1.2) * 3, my + Math.sin(a - 1.2) * 3, x1, y1); c.stroke();
        if (!pass) { c.strokeStyle = evo ? '#E5383B' : '#8C6B4A'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(mx * 1.4, my * 1.4); c.lineTo(x1, y1); c.stroke(); }
      }
      c.fillStyle = rg(c, -2, -2, 1, 0, 0, r * 0.55, [[0, '#FFFFFF'], [1, evo ? '#FFC24D' : '#EADFCB']]); ell(c, 0, 0, r * 0.5, r * 0.5); c.fill();
    };
  }
  function ballSpr(c) {
    const r = 10; glow(c, r * 2.0, 'rgba(190,255,70,A)', 0.3); c.save();
    c.fillStyle = rg(c, -r * 0.35, -r * 0.4, 1, 0, 0, r * 1.1, [[0, '#E6FF6E'], [0.55, '#B4E01F'], [1, '#6E9A06']]); ell(c, 0, 0, r, r); c.fill();
    c.strokeStyle = '#4C6B05'; c.lineWidth = 1.2; c.stroke();
    c.clip(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 1.7; c.beginPath(); c.arc(-r * 1.25, 0, r * 1.05, -0.9, 0.9); c.stroke(); c.beginPath(); c.arc(r * 1.25, 0, r * 1.05, Math.PI - 0.9, Math.PI + 0.9); c.stroke(); c.restore();
    c.fillStyle = 'rgba(255,255,255,.55)'; ell(c, -r * 0.4, -r * 0.45, r * 0.26, r * 0.15, -0.7); c.fill();
  }
  function plasmaSpr(c) {
    const r = 14; glow(c, r * 2.6, 'rgba(56,189,248,A)', 0.5);
    c.fillStyle = rg(c, -r * 0.2, -r * 0.2, 1, 0, 0, r, [[0, '#FFFFFF'], [0.35, '#9EE7FF'], [0.75, '#2F8FEA'], [1, '#143E9C']]); ell(c, 0, 0, r, r); c.fill();
    c.strokeStyle = '#E0F7FF'; c.lineWidth = 1.6; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.3; c.beginPath(); c.arc(0, 0, r * 0.66, 0.4, 2.4); c.stroke(); c.beginPath(); c.arc(0, 0, r * 0.66, 3.6, 5.6); c.stroke();
  }
  function treatSpr(c) {
    const r = 12; c.lineJoin = 'round'; glow(c, r * 2.2, 'rgba(255,160,40,A)', 0.4);
    // osso-bomba
    c.fillStyle = '#6B4A22'; c.strokeStyle = '#6B4A22'; c.lineWidth = 3; const sh = () => { rr(c, -r * 0.8, -3.6, r * 1.6, 7.2, 3.4); c.fill(); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(k => { ell(c, k[0] * r * 0.86, k[1] * 4, 4.6, 4.6); c.fill(); }); }; sh();
    c.fillStyle = lg(c, 0, -8, 0, 8, [[0, '#FFE2B0'], [1, '#E0A24F']]); sh();
    c.fillStyle = '#E5383B'; rr(c, -2.6, -3.6, 5.2, 7.2, 1); c.fill();
    c.fillStyle = '#FFE066'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, rad = i % 2 ? 1.5 : 3.6; c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.7)'; rr(c, -r * 0.6, -2.6, r * 0.9, 1.4, 1); c.fill();
  }

  /* ----------------------------------------------------------------- bake */
  function bake(S) {
    if (W.ready && Math.abs(S - W.S) / W.S < 0.03) return;
    const t0 = performance.now(); W.spr = {}; W.bytes = 0; W.S = S;
    const pal = {
      n: { a: '#FFFFFF', b: '#BFE9FF', d: '#38BDF8', g: 'rgba(120,200,255,A)', glow: 'rgba(120,200,255,A)', c: 'rgba(200,235,255,A)' },
      c: { a: '#FFF3C4', b: '#FFD166', d: '#FF9F1C', g: 'rgba(255,200,80,A)', glow: 'rgba(255,190,60,A)', c: 'rgba(255,220,120,A)' },
      e: { a: '#FFE3D6', b: '#FF8A80', d: '#E5383B', g: 'rgba(255,100,70,A)', glow: 'rgba(255,90,60,A)', c: 'rgba(255,150,120,A)' }
    };
    mk('latido_n', 52, S, latido(pal.n)); mk('latido_c', 52, S, latido(pal.c)); mk('latido_e', 52, S, latido(pal.e));
    mk('bone', 36, S, boneSpr); mk('heart', 36, S, heartSpr); mk('shuriken', 36, S, shurikenSpr);
    mk('fur', 36, S, furSpr(false)); mk('furE', 36, S, furSpr(true)); mk('ball', 28, S, ballSpr); mk('plasma', 40, S, plasmaSpr); mk('treat', 32, S, treatSpr);
    W.ready = true; W.bakeMs = performance.now() - t0; WeaponFX.ready = true;
  }

  /* ---------------------------------------------------------------- desenho */
  function drawProjectile(ctx, pr, skin, time) {
    if (!W.ready || pr.isEnemy) return false;
    const r = pr.r, t = time;
    if (pr.weaponId === 'pelos') {
      ctx.rotate(t * 8); put(ctx, pr.evolved ? 'furE' : 'fur', r / 14);
      if (pr.evolved) { ctx.rotate(-t * 8); ctx.strokeStyle = 'rgba(255,200,90,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r * 1.3, t * 4, t * 4 + 2.2); ctx.stroke(); }
    } else if (pr.weaponId === 'bolinha') {
      const ang = Math.atan2(pr.vy || 0, pr.vx || 1);
      if (pr.evolved) {
        const o = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(80,190,255,.18)'; ctx.beginPath(); ctx.ellipse(-Math.cos(ang) * r * 1.2, -Math.sin(ang) * r * 1.2, r * 1.8, r * 1.0, ang, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = o;
        put(ctx, 'plasma', r / 14);
        ctx.strokeStyle = 'rgba(210,245,255,.95)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++) { const a0 = t * 9 + i * 2.1; ctx.beginPath(); let px = Math.cos(a0) * r * 0.95, py = Math.sin(a0) * r * 0.95; ctx.moveTo(px, py); for (let k = 1; k <= 3; k++) { const aa = a0 + k * 0.28, rad = r * (1.0 + (k % 2 ? 0.45 : 0.15) + Math.sin(t * 30 + i + k) * 0.12); ctx.lineTo(Math.cos(aa) * rad, Math.sin(aa) * rad); } ctx.stroke(); }
      } else { ctx.rotate(t * 9 + ang); put(ctx, 'ball', r / 10); }
    } else if (pr.weaponId === 'petiscos') {
      ctx.rotate(t * 10); put(ctx, 'treat', r / 12);
    } else {
      const ang = Math.atan2(pr.vy || 0, pr.vx || 1); ctx.rotate(ang);
      if (skin === 'ossos') { ctx.rotate(t * 14); put(ctx, 'bone', r / 14); }
      else if (skin === 'coracoes') { put(ctx, 'heart', r / 14 * (1 + Math.sin(t * 16) * 0.05)); }
      else if (skin === 'shuriken') { ctx.rotate(t * 18); put(ctx, 'shuriken', r / 14); }
      else { put(ctx, pr.charged ? 'latido_c' : (pr.evolved ? 'latido_e' : 'latido_n'), r / 14 * (pr.charged ? 1.0 : 1)); }
    }
    return true;
  }

  function drawShockwave(ctx, sw, time) {
    const a = Math.max(0, sw.life / sw.maxLife), col = sw.color, R = sw.r;
    ctx.save(); ctx.translate(sw.x, sw.y);
    const o = ctx.globalCompositeOperation;
    // preenchimento suave
    ctx.fillStyle = rg(ctx, 0, 0, R * 0.2, 0, 0, R, [[0, 'rgba(255,255,255,0)'], [1, col]]); ctx.globalAlpha = a * 0.22; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
    ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 2 + 5 * a; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.4; ctx.globalAlpha = a * 0.8; ctx.beginPath(); ctx.arc(0, 0, R - 2 - 3 * a, 0, TAU); ctx.stroke();
    ctx.globalAlpha = a * 0.5; ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, R * 0.78, 0, TAU); ctx.stroke();
    if (R > 40) {
      ctx.globalAlpha = a * 0.9; ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      const n = col === '#34D399' ? 9 : 14, seed = sw.x * 0.013 + sw.y * 0.007;
      for (let i = 0; i < n; i++) {
        const an = i / n * TAU + seed; ctx.beginPath();
        if (col === '#34D399') { // rachaduras sísmicas
          let rr_ = R * 0.4; ctx.moveTo(Math.cos(an) * rr_, Math.sin(an) * rr_);
          for (let k = 1; k <= 3; k++) { rr_ = R * (0.4 + k * 0.2); const j = Math.sin(i * 7 + k * 3.1) * 0.16; ctx.lineTo(Math.cos(an + j) * rr_, Math.sin(an + j) * rr_); }
        } else { ctx.moveTo(Math.cos(an) * R * 0.86, Math.sin(an) * R * 0.86); ctx.lineTo(Math.cos(an) * (R + 7 * a), Math.sin(an) * (R + 7 * a)); }
        ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = o; ctx.restore();
  }

  function drawBeam(ctx, bm, time) {
    const a = Math.max(0, bm.life / bm.maxLife), dx = bm.x2 - bm.x1, dy = bm.y2 - bm.y1, len = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx), w = bm.width;
    ctx.save(); ctx.translate(bm.x1, bm.y1); ctx.rotate(ang); ctx.lineCap = 'round';
    const o = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = a * 0.28; ctx.strokeStyle = bm.color; ctx.lineWidth = w * 3.2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, 0); ctx.stroke();
    ctx.globalAlpha = a * 0.55; ctx.lineWidth = w * 1.7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, 0); ctx.stroke();
    ctx.globalCompositeOperation = o;
    // ondulação no feixe
    ctx.globalAlpha = a * 0.9; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = Math.max(1.6, w * 0.34); ctx.beginPath();
    for (let i = 0; i <= 14; i++) { const u = i / 14, y = Math.sin(u * 18 - time * 60) * w * 0.28 * (1 - Math.abs(u - 0.5) * 1.4); if (i) ctx.lineTo(u * len, y); else ctx.moveTo(0, y); }
    ctx.stroke();
    // brilho nos olhos e no alvo
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = rg(ctx, 0, 0, 0, 0, 0, w * 3, [[0, 'rgba(255,255,255,' + a + ')'], [1, 'rgba(255,255,255,0)']]); ctx.beginPath(); ctx.arc(0, 0, w * 3, 0, TAU); ctx.fill();
    ctx.fillStyle = rg(ctx, len, 0, 0, len, 0, w * 5, [[0, 'rgba(255,255,255,' + a + ')'], [0.4, bm.color], [1, 'rgba(255,255,255,0)']]); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(len, 0, w * 5, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = o;
    ctx.globalAlpha = a; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) { const sa = (i / 6) * TAU + time * 20, l1 = w * 1.4, l2 = w * (2.4 + (i % 2)); ctx.beginPath(); ctx.moveTo(len + Math.cos(sa) * l1, Math.sin(sa) * l1); ctx.lineTo(len + Math.cos(sa) * l2, Math.sin(sa) * l2); ctx.stroke(); }
    ctx.restore();
  }

  /* ----------------------------------------------------------------- ícones */
  const TONE = {
    latido: ['#2E7DD1', '#123A74'], pelos: ['#2FB5A0', '#0F5148'], bolinha: ['#8CC63F', '#365A0E'], petiscos: ['#F2A53B', '#7A3E0A'], tremor: ['#34B27D', '#0E4A33'], olhar: ['#8F5BE0', '#2B1366'],
    evo_latido: ['#E5584B', '#5C1010'], evo_pelos: ['#F29A2E', '#6B2A08'], evo_bolinha: ['#3AA6F2', '#0B2D6B'], evo_olhar: ['#D45BE0', '#3A0F66'],
    eco: ['#C2523C', '#561A12'], escova: ['#4FA3E0', '#17446B'], mola: ['#7C6BE0', '#2A1D6B'], tempero: ['#E5483B', '#6B1010'], cafeina: ['#A8723A', '#3B2210'], ima: ['#E5383B', '#4A0D14'],
    snack: ['#F2B84B', '#7A4A0A'], skin_classico: ['#2E7DD1', '#123A74'], skin_ossos: ['#8C6B4A', '#35230F'], skin_coracoes: ['#E5486A', '#5C1020'], skin_shuriken: ['#2E8FD1', '#0B2D54']
  };
  const ART = {
    latido(c) { c.lineCap = 'round'; [[26, 5.5, '#FFFFFF'], [38, 5, '#BFE9FF'], [50, 4.5, '#7DD3FC']].forEach((q, i) => { c.strokeStyle = q[2]; c.lineWidth = q[1]; c.beginPath(); c.arc(20, 48, q[0], -0.8, 0.8); c.stroke(); }); c.fillStyle = '#FFFFFF'; ell(c, 20, 48, 6, 6); c.fill(); },
    pelos(c) { c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.strokeStyle = ['#FFFFFF', '#D9F4EE', '#9EE3D4'][i]; c.lineWidth = 7 - i * 1.4; c.beginPath(); for (let k = 0; k <= 14; k++) { const a = k * 0.5 + i * 2.09, rr_ = 6 + k * 2.6; k ? c.lineTo(48 + Math.cos(a) * rr_, 48 + Math.sin(a) * rr_) : c.moveTo(48 + Math.cos(a) * rr_, 48 + Math.sin(a) * rr_); } c.stroke(); } c.fillStyle = '#FFFFFF'; ell(c, 48, 48, 6, 6); c.fill(); },
    bolinha(c) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4; c.lineCap = 'round'; c.setLineDash([2, 9]); c.beginPath(); c.moveTo(14, 78); c.quadraticCurveTo(26, 40, 44, 56); c.stroke(); c.setLineDash([]); c.save(); c.translate(56, 46); c.fillStyle = rg(c, -8, -10, 2, 0, 0, 28, [[0, '#EEFF8A'], [0.6, '#B4E01F'], [1, '#6E9A06']]); ell(c, 0, 0, 25, 25); c.fill(); c.strokeStyle = '#3F5A04'; c.lineWidth = 3; c.stroke(); c.save(); ell(c, 0, 0, 25, 25); c.clip(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 3.4; c.beginPath(); c.arc(-26, 0, 24, -1, 1); c.stroke(); c.beginPath(); c.arc(26, 0, 24, Math.PI - 1, Math.PI + 1); c.stroke(); c.restore(); c.restore(); },
    petiscos(c) { c.fillStyle = 'rgba(255,200,60,.4)'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, rad = i % 2 ? 22 : 40; c.lineTo(48 + Math.cos(a) * rad, 48 + Math.sin(a) * rad); } c.closePath(); c.fill(); c.save(); c.translate(48, 48); c.rotate(-0.6); c.lineJoin = 'round'; const sh = () => { rr(c, -26, -8, 52, 16, 7); c.fill(); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(k => { ell(c, k[0] * 27, k[1] * 9, 10, 10); c.fill(); }); }; c.fillStyle = '#6B4A22'; c.strokeStyle = '#6B4A22'; c.lineWidth = 5; sh(); c.fillStyle = lg(c, 0, -16, 0, 16, [[0, '#FFF1D0'], [1, '#E2A850']]); sh(); c.restore(); },
    tremor(c) { c.strokeStyle = '#B8F5DA'; c.lineWidth = 5; ell(c, 48, 52, 34, 34); c.stroke(); c.strokeStyle = 'rgba(184,245,218,.5)'; c.lineWidth = 3.5; ell(c, 48, 52, 22, 22); c.stroke(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(48, 20); c.lineTo(42, 38); c.lineTo(54, 48); c.lineTo(40, 62); c.lineTo(50, 82); c.stroke(); c.fillStyle = '#FFFFFF'; ell(c, 48, 52, 5, 5); c.fill(); },
    olhar(c) { [-1, 1].forEach(s => { c.fillStyle = '#FFFFFF'; c.strokeStyle = '#1B1220'; c.lineWidth = 3; ell(c, 48 + s * 17, 40, 14, 17); c.fill(); c.stroke(); c.fillStyle = '#1B1220'; ell(c, 48 + s * 17, 43, 9.5, 12); c.fill(); c.fillStyle = '#FFFFFF'; ell(c, 48 + s * 17 - 3, 36, 3.8, 3.8); c.fill(); ell(c, 48 + s * 17 + 3, 48, 1.8, 1.8); c.fill(); c.strokeStyle = '#1B1220'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(48 + s * 30, 20); c.lineTo(48 + s * 8, 14); c.stroke(); }); c.strokeStyle = '#FFD166'; c.lineWidth = 4; c.lineCap = 'round'; [-1, 1].forEach(s => { c.beginPath(); c.moveTo(48 + s * 17, 60); c.lineTo(48 + s * 36, 86); c.stroke(); }); c.strokeStyle = '#FFFFFF'; c.lineWidth = 1.6; [-1, 1].forEach(s => { c.beginPath(); c.moveTo(48 + s * 17, 60); c.lineTo(48 + s * 36, 86); c.stroke(); }); },
    evo_latido(c) { c.fillStyle = '#FFD166'; c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, rad = i % 2 ? 24 : 42; c.lineTo(48 + Math.cos(a) * rad, 48 + Math.sin(a) * rad); } c.closePath(); c.fill(); c.fillStyle = rg(c, 46, 44, 2, 48, 48, 24, [[0, '#FFFFFF'], [0.5, '#FFE3A0'], [1, '#FF8A3D']]); ell(c, 48, 48, 22, 22); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 3.5; c.lineCap = 'round'; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(48, 48, 14 + k * 5, -0.7, 0.7); c.stroke(); } },
    evo_pelos(c) { ART.pelos(c); c.strokeStyle = '#FF5E5B'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.arc(48, 48, 36, 0.4, 2.4); c.stroke(); c.beginPath(); c.arc(48, 48, 36, 3.5, 5.4); c.stroke(); c.fillStyle = '#FFD166'; [[48, 8], [86, 48], [10, 62]].forEach(q => { ell(c, q[0], q[1], 4, 4); c.fill(); }); },
    evo_bolinha(c) { c.fillStyle = rg(c, 44, 44, 2, 48, 48, 30, [[0, '#FFFFFF'], [0.35, '#9EE7FF'], [0.75, '#2F8FEA'], [1, '#143E9C']]); ell(c, 48, 48, 28, 28); c.fill(); c.strokeStyle = '#E0F7FF'; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 3.4; c.lineCap = 'round'; c.lineJoin = 'round'; [[0.3], [2.4], [4.4]].forEach(q => { c.beginPath(); c.moveTo(48 + Math.cos(q[0]) * 28, 48 + Math.sin(q[0]) * 28); c.lineTo(48 + Math.cos(q[0] + 0.15) * 40, 48 + Math.sin(q[0] + 0.15) * 40); c.lineTo(48 + Math.cos(q[0] - 0.05) * 46, 48 + Math.sin(q[0] - 0.05) * 46); c.stroke(); }); },
    evo_olhar(c) { ART.olhar(c); const g = c.createLinearGradient(10, 0, 86, 0); ['#FF5E5B', '#FFD166', '#34D399', '#38BDF8', '#A78BFA'].forEach((k, i) => g.addColorStop(i / 4, k)); c.strokeStyle = g; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(14, 90); c.lineTo(82, 90); c.stroke(); },
    eco(c) { c.fillStyle = '#7A2E22'; rr(c, 14, 38, 50, 28, 8); c.fill(); c.fillStyle = '#E26E55'; rr(c, 14, 28, 50, 22, 8); c.fill(); rr(c, 8, 32, 14, 32, 6); c.fill(); rr(c, 56, 32, 14, 32, 6); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 4; c.lineCap = 'round'; [0, 1].forEach(i => { c.beginPath(); c.arc(70, 46, 12 + i * 10, -0.9, 0.9); c.stroke(); }); },
    escova(c) { c.save(); c.translate(48, 48); c.rotate(-0.7); c.fillStyle = '#7DD3FC'; rr(c, -36, -6, 54, 12, 6); c.fill(); c.fillStyle = '#FFFFFF'; rr(c, 14, -10, 24, 20, 5); c.fill(); c.strokeStyle = '#E94B7D'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(18 + i * 6, -10); c.lineTo(18 + i * 6, -17); c.stroke(); } c.restore(); c.fillStyle = '#FFE066'; [[24, 28, 6], [76, 70, 5], [70, 22, 4]].forEach(q => { c.beginPath(); c.moveTo(q[0], q[1] - q[2]); c.quadraticCurveTo(q[0], q[1], q[0] + q[2], q[1]); c.quadraticCurveTo(q[0], q[1], q[0], q[1] + q[2]); c.quadraticCurveTo(q[0], q[1], q[0] - q[2], q[1]); c.quadraticCurveTo(q[0], q[1], q[0], q[1] - q[2]); c.fill(); }); },
    mola(c) { c.strokeStyle = '#EDE7FF'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 5; i++) { const y = 20 + i * 14; c.moveTo(30, y); c.quadraticCurveTo(48, y - 10, 66, y); c.quadraticCurveTo(48, y + 6, 30, y + 10); } c.stroke(); c.strokeStyle = '#9B8CF2'; c.lineWidth = 3; c.stroke(); },
    tempero(c) { c.save(); c.translate(50, 50); c.rotate(0.6); c.fillStyle = '#2E9E4F'; c.beginPath(); c.moveTo(-28, -22); c.quadraticCurveTo(-34, -34, -20, -34); c.quadraticCurveTo(-24, -26, -22, -20); c.closePath(); c.fill(); c.fillStyle = rg(c, -6, -8, 3, 0, 0, 40, [[0, '#FF8A7A'], [0.6, '#E5383B'], [1, '#8E1420']]); c.beginPath(); c.moveTo(-24, -22); c.bezierCurveTo(18, -34, 44, 4, 34, 28); c.bezierCurveTo(24, 22, 0, 20, -24, -22); c.fill(); c.strokeStyle = '#4A0D14'; c.lineWidth = 3; c.stroke(); c.fillStyle = 'rgba(255,255,255,.55)'; ell(c, 4, -8, 11, 3.5, 0.6); c.fill(); c.restore(); },
    cafeina(c) { c.fillStyle = '#FFFFFF'; rr(c, 22, 40, 44, 36, 8); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 6; c.beginPath(); c.arc(68, 56, 10, -1.3, 1.3); c.stroke(); c.fillStyle = '#4A2D14'; rr(c, 25, 43, 38, 8, 3); c.fill(); c.fillStyle = '#FFD166'; c.beginPath(); c.moveTo(48, 52); c.lineTo(38, 64); c.lineTo(46, 64); c.lineTo(42, 74); c.lineTo(56, 60); c.lineTo(48, 60); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; c.lineCap = 'round'; [30, 44, 58].forEach((x, i) => { c.beginPath(); c.moveTo(x, 34); c.quadraticCurveTo(x + 6, 26 - i * 2, x, 16); c.stroke(); }); },
    ima(c) { c.lineJoin = 'round'; const p = () => { c.beginPath(); c.moveTo(22, 20); c.lineTo(22, 52); c.arc(48, 52, 26, Math.PI, 0, true); c.lineTo(74, 20); }; c.strokeStyle = '#2B0508'; c.lineWidth = 22; p(); c.stroke(); c.strokeStyle = '#FF6B6B'; c.lineWidth = 17; p(); c.stroke(); [-1, 1].forEach(s => { c.fillStyle = '#E8EEF8'; c.fillRect(s < 0 ? 12 : 63, 12, 21, 18); c.strokeStyle = '#2B0508'; c.lineWidth = 2; c.strokeRect(s < 0 ? 12 : 63, 12, 21, 18); }); c.fillStyle = '#FFF1D0'; c.save(); c.translate(48, 78); c.rotate(-0.4); rr(c, -16, -4, 32, 8, 4); c.fill(); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(k => { ell(c, k[0] * 16, k[1] * 4.4, 5, 5); c.fill(); }); c.restore(); },
    snack(c) { c.fillStyle = 'rgba(255,255,255,.35)'; rr(c, 22, 30, 52, 52, 12); c.fill(); c.fillStyle = '#E5383B'; rr(c, 18, 22, 60, 14, 6); c.fill(); c.fillStyle = '#FFF1D0'; for (let i = 0; i < 5; i++) { ell(c, 32 + i * 9, 58 + (i % 2) * 6, 6, 4.5, i); c.fill(); } c.fillStyle = '#FF4D6D'; c.beginPath(); c.moveTo(48, 76); c.bezierCurveTo(30, 62, 38, 48, 48, 56); c.bezierCurveTo(58, 48, 66, 62, 48, 76); c.fill(); },
    skin_classico(c) { ART.latido(c); },
    skin_ossos(c) { c.save(); c.translate(48, 48); c.rotate(-0.6); c.lineJoin = 'round'; const sh = () => { rr(c, -28, -8, 56, 16, 7); c.fill(); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(k => { ell(c, k[0] * 29, k[1] * 9, 10, 10); c.fill(); }); }; c.fillStyle = '#5A3C1A'; c.strokeStyle = '#5A3C1A'; c.lineWidth = 5; sh(); c.fillStyle = '#FFFFFF'; sh(); c.restore(); },
    skin_coracoes(c) { c.beginPath(); c.moveTo(48, 80); c.bezierCurveTo(8, 52, 20, 14, 40, 24); c.bezierCurveTo(46, 28, 48, 32, 48, 36); c.bezierCurveTo(48, 32, 50, 28, 56, 24); c.bezierCurveTo(76, 14, 88, 52, 48, 80); c.fillStyle = lg(c, 10, 10, 86, 86, [[0, '#FFB3C4'], [0.5, '#FF4D6D'], [1, '#C21F45']]); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 4; c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; ell(c, 30, 34, 7, 4, -0.7); c.fill(); },
    skin_shuriken(c) { c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78; c.lineTo(48 + Math.cos(a) * 42, 48 + Math.sin(a) * 42); c.lineTo(48 + Math.cos(a + 0.5) * 12, 48 + Math.sin(a + 0.5) * 12); } c.closePath(); c.fillStyle = lg(c, 6, 6, 90, 90, [[0, '#E0F2FE'], [0.5, '#38BDF8'], [1, '#0369A1']]); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(); c.fillStyle = '#0B2540'; ell(c, 48, 48, 7, 7); c.fill(); }
  };
  function icon(id) {
    if (ICONS[id]) return ICONS[id];
    const art = ART[id]; if (!art) return '';
    const cv = document.createElement('canvas'); cv.width = cv.height = 96; const c = cv.getContext('2d'), t = TONE[id] || ['#555', '#222'], evo = id.indexOf('evo_') === 0;
    c.fillStyle = lg(c, 0, 0, 96, 96, [[0, t[0]], [1, t[1]]]); rr(c, 2, 2, 92, 92, 22); c.fill();
    c.save(); rr(c, 2, 2, 92, 92, 22); c.clip(); c.fillStyle = rg(c, 30, 20, 2, 48, 48, 70, [[0, 'rgba(255,255,255,.28)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(0, 0, 96, 96); c.restore();
    c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 5; c.shadowOffsetY = 2; art(c); c.restore();
    c.strokeStyle = evo ? '#FFD166' : 'rgba(255,255,255,.35)'; c.lineWidth = evo ? 4 : 2.5; rr(c, 2, 2, 92, 92, 22); c.stroke();
    return (ICONS[id] = cv.toDataURL('image/png'));
  }
  function iconHTML(id) { const u = icon(id); return u ? '<img class="wfx-ico" alt="" draggable="false" src="' + u + '">' : ''; }

  const WeaponFX = { ready: false, bake, drawProjectile, drawShockwave, drawBeam, icon, iconHTML, state: W, ids: Object.keys(ART) };
  global.WeaponFX = WeaponFX;
})(typeof window !== 'undefined' ? window : globalThis);
