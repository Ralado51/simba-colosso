/* ==========================================================================
   ArenaSala — nova Sala do Sofá Gigante ("SIMBA: Colosso de 1,2 kg")
   Tudo procedural em Canvas2D. Chão = tile de madeira repetido (pattern); móveis,
   tapete e objetos = sprites pré-renderizados; só a luz da janela e a poeira
   são desenhadas ao vivo (poucos polígonos).

   API
     ArenaSala.bake(scale, arenaW, arenaH)   scale = devicePixelRatio * camZoom
     ArenaSala.draw(ctx, arenaW, arenaH, camX, camY, viewW, viewH, time)
         substitui o miolo de drawArenaWorld() quando arena.id === 'sala'.
         Não desenha o fundo "abismo" nem a moldura; só o interior da arena.
   Luz: lua entrando pela janela da parede esquerda (sombras caem para a direita).
   ========================================================================== */
(function (global) {
  'use strict';
  const TAU = Math.PI * 2;
  const BH = 38, BW = 34;                                   // rodapé (topo/base, lados)

  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function mk(w, h, S) { const c = document.createElement('canvas'); c.width = Math.ceil(w * S); c.height = Math.ceil(h * S); const x = c.getContext('2d'); x.scale(S, S); x.translate(w / 2, h / 2); return [c, x]; }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
  function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); }
  function lg(c, x0, y0, x1, y1, st) { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(s => g.addColorStop(s[0], s[1])); return g; }
  function rg(c, x0, y0, r0, x1, y1, r1, st) { const g = c.createRadialGradient(x0, y0, r0, x1, y1, r1); st.forEach(s => g.addColorStop(s[0], s[1])); return g; }
  function softShadow(c, fn, dx, dy, blur, a) { c.save(); c.shadowColor = 'rgba(0,0,0,' + a + ')'; c.shadowBlur = blur; c.shadowOffsetX = dx; c.shadowOffsetY = dy; fn(); c.restore(); }

  const AS = { ready: false, S: 0, W: 0, H: 0, floor: null, spr: {}, placed: [], bytes: 0, bakeMs: 0 };

  /* ----------------------------- CHÃO ----------------------------- */
  function bakeFloor(S) {
    const T = 512, cv = document.createElement('canvas'); cv.width = cv.height = T * S;
    const c = cv.getContext('2d'); c.scale(S, S);
    const R = rng(11), pal = ['#3E281B', '#38251A', '#46301F', '#31211A', '#42291D', '#3A261A', '#4A3322'];
    c.fillStyle = '#150C07'; c.fillRect(0, 0, T, T);
    const rows = 8, ph = T / rows;
    for (let r = 0; r < rows; r++) {
      const off = Math.floor(R() * T), cut = 190 + Math.floor(R() * 132);
      [[off, cut], [off + cut, T - cut]].forEach(p => {
        const x0 = p[0] % T, len = p[1];
        const spec = {
          col: pal[Math.floor(R() * pal.length)], grains: [], knot: R() < 0.3 ? { x: len * (0.2 + R() * 0.6), y: ph * (0.3 + R() * 0.4), rx: 9 + R() * 6, ry: 4 + R() * 3 } : null
        };
        for (let i = 0; i < 12; i++) spec.grains.push({ y: 4 + R() * (ph - 8), amp: 0.6 + R() * 2.2, f: 0.012 + R() * 0.03, ph: R() * TAU, a: 0.1 + R() * 0.16, light: R() < 0.32 });
        [-T, 0, T].forEach(dx => plank(c, x0 + dx, r * ph, len, ph, spec));
      });
    }
    AS.bytes += T * S * T * S * 4;
    return cv;
  }
  function plank(c, x, y, len, h, sp) {
    if (x + len < 0 || x > 512) return;
    c.save(); c.beginPath(); c.rect(x, y, len, h); c.clip();
    c.fillStyle = sp.col; c.fillRect(x, y, len, h);
    c.fillStyle = lg(c, 0, y, 0, y + h, [[0, 'rgba(255,225,185,.07)'], [0.55, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.16)']]); c.fillRect(x, y, len, h);
    sp.grains.forEach(g => {
      c.strokeStyle = g.light ? 'rgba(255,214,168,' + (g.a * 0.45) + ')' : 'rgba(14,7,3,' + g.a + ')'; c.lineWidth = g.light ? 0.9 : 1.1;
      c.beginPath();
      for (let px = 0; px <= len; px += 10) { const yy = y + g.y + Math.sin(px * g.f + g.ph) * g.amp; px ? c.lineTo(x + px, yy) : c.moveTo(x + px, yy); }
      c.stroke();
    });
    if (sp.knot) {
      const k = sp.knot; c.strokeStyle = 'rgba(12,6,3,.38)'; c.lineWidth = 1;
      for (let i = 1; i <= 3; i++) { ell(c, x + k.x, y + k.y, k.rx * i / 3, k.ry * i / 3); c.stroke(); }
      c.fillStyle = 'rgba(12,6,3,.28)'; ell(c, x + k.x, y + k.y, k.rx * 0.25, k.ry * 0.25); c.fill();
    }
    c.fillStyle = 'rgba(255,224,186,.11)'; c.fillRect(x, y, len, 1.4);
    c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(x, y + h - 2, len, 2);
    c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(x, y, 1.6, h);
    [x + 9, x + len - 9].forEach(nx => { [h * 0.28, h * 0.72].forEach(ny => { c.fillStyle = 'rgba(8,4,2,.6)'; ell(c, nx, y + ny, 1.5, 1.5); c.fill(); c.fillStyle = 'rgba(255,230,200,.2)'; ell(c, nx - 0.4, y + ny - 0.4, 0.5, 0.5); c.fill(); });});
    c.restore();
  }

  /* ----------------------------- SPRITES ----------------------------- */
  function sprite(name, w, h, S, fn) { const m = mk(w, h, S); fn(m[1], w, h); AS.spr[name] = { cv: m[0], w, h }; AS.bytes += m[0].width * m[0].height * 4; }

  function rugFn(c) {
    const W = 740, H = 480, R = rng(5);
    softShadow(c, () => { c.fillStyle = '#34141A'; rr(c, -W / 2, -H / 2, W, H, 16); c.fill(); }, 6, 10, 26, 0.6);
    // franjas
    c.strokeStyle = 'rgba(214,196,160,.8)'; c.lineWidth = 1.6; c.lineCap = 'round';
    for (let y = -H / 2 + 8; y < H / 2 - 6; y += 6.5) {
      [[-W / 2, -1], [W / 2, 1]].forEach(s => { const L = 18 + R() * 8, k = (R() - 0.5) * 7; c.beginPath(); c.moveTo(s[0], y); c.quadraticCurveTo(s[0] + s[1] * L * 0.5, y + k * 0.4, s[0] + s[1] * L, y + k); c.stroke(); });
    }
    // campo
    c.fillStyle = rg(c, -80, -60, 20, 0, 0, W * 0.62, [[0, '#6A2B37'], [0.6, '#4E1F2A'], [1, '#3A161F']]); rr(c, -W / 2, -H / 2, W, H, 16); c.fill();
    c.save(); rr(c, -W / 2, -H / 2, W, H, 16); c.clip();
    // trama (pelo do tapete)
    for (let i = 0; i < 2600; i++) {
      const x = -W / 2 + R() * W, y = -H / 2 + R() * H;
      c.strokeStyle = R() < 0.5 ? 'rgba(255,225,200,.045)' : 'rgba(0,0,0,.07)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 5 + R() * 6, y); c.stroke();
    }
    // bordas
    const inset = (d, col, lw) => { c.strokeStyle = col; c.lineWidth = lw; rr(c, -W / 2 + d, -H / 2 + d, W - 2 * d, H - 2 * d, 8); c.stroke(); };
    inset(10, '#C9A66B', 2.2); inset(16, '#2B1117', 2);
    c.fillStyle = '#2C1218'; c.beginPath(); c.rect(-W / 2 + 18, -H / 2 + 18, W - 36, H - 36); c.rect(-W / 2 + 56, -H / 2 + 56, W - 112, H - 112); c.fill('evenodd');
    inset(56, '#C9A66B', 1.8); inset(18, '#B8873F', 1.4);
    // losangos na faixa
    const diamond = (x, y, s, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 0.8, y); c.lineTo(x, y + s); c.lineTo(x - s * 0.8, y); c.closePath(); c.fill(); };
    const band = 37; let k = 0;
    for (let x = -W / 2 + 36; x < W / 2 - 30; x += 30, k++) { const col = k % 2 ? '#2F7F86' : '#B8873F'; diamond(x, -H / 2 + band, 8, col); diamond(x, H / 2 - band, 8, col); }
    k = 0;
    for (let y = -H / 2 + 36; y < H / 2 - 30; y += 30, k++) { const col = k % 2 ? '#2F7F86' : '#B8873F'; diamond(-W / 2 + band, y, 8, col); diamond(W / 2 - band, y, 8, col); }
    // medalhão
    c.save(); c.translate(0, 0);
    c.fillStyle = '#3F1822'; ell(c, 0, 0, 196, 120); c.fill(); c.strokeStyle = '#C9A66B'; c.lineWidth = 2.4; c.stroke();
    c.strokeStyle = '#2F7F86'; c.lineWidth = 2; ell(c, 0, 0, 178, 106); c.stroke();
    c.strokeStyle = 'rgba(201,166,107,.7)'; c.lineWidth = 1.4; ell(c, 0, 0, 150, 88); c.stroke();
    c.fillStyle = 'rgba(201,166,107,.16)'; c.beginPath();
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 2 ? 62 : 118; c.lineTo(Math.cos(a) * r * 1.2, Math.sin(a) * r * 0.74); } c.closePath(); c.fill();
    c.strokeStyle = 'rgba(201,166,107,.55)'; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = 'rgba(232,204,150,.5)'; c.font = '900 24px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1,2 KG', 0, 1);
    c.strokeStyle = 'rgba(232,204,150,.45)'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 38, 0, TAU); c.stroke();
    c.restore();
    // cantoneiras
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(s => {
      c.save(); c.translate(s[0] * (W / 2 - 100), s[1] * (H / 2 - 100)); c.scale(s[0], s[1]);
      c.strokeStyle = 'rgba(201,166,107,.6)'; c.lineWidth = 1.5;
      for (let i = 1; i <= 4; i++) { c.beginPath(); c.arc(-14, -14, 16 * i, 0, Math.PI / 2); c.stroke(); }
      diamond(8, 8, 9, '#2F7F86'); c.restore();
    });
    c.restore();
    // luz suave canto superior esquerdo + vincos
    c.fillStyle = lg(c, -W / 2, -H / 2, W / 2, H / 2, [[0, 'rgba(255,230,200,.10)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.14)']]); rr(c, -W / 2, -H / 2, W, H, 16); c.fill();
  }

  function sofaFn(c, w, h) {         // saia do sofá (parede de cima), vista de frente
    const x0 = -w / 2;
    softShadow(c, () => { c.fillStyle = '#2A1B22'; c.fillRect(x0, -h / 2, w, 52); }, 0, 16, 30, 0.7);
    c.fillStyle = lg(c, 0, -h / 2, 0, -h / 2 + 52, [[0, '#4B3340'], [0.5, '#3E2A35'], [1, '#2B1B24']]); c.fillRect(x0, -h / 2, w, 52);
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.4;
    for (let x = x0 + 18; x < x0 + w; x += 26) { c.beginPath(); c.moveTo(x, -h / 2 + 2); c.quadraticCurveTo(x + 5, -h / 2 + 26, x, -h / 2 + 50); c.stroke(); }
    c.strokeStyle = 'rgba(255,220,235,.07)';
    for (let x = x0 + 31; x < x0 + w; x += 26) { c.beginPath(); c.moveTo(x, -h / 2 + 2); c.quadraticCurveTo(x - 5, -h / 2 + 26, x, -h / 2 + 50); c.stroke(); }
    c.fillStyle = '#B0885A'; c.fillRect(x0, -h / 2 + 49, w, 3);          // vivo dourado
    c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(x0, -h / 2, w, 3);
  }
  function rackFn(c, w, h) {          // rack de madeira (parede de baixo)
    softShadow(c, () => { c.fillStyle = '#20150E'; c.fillRect(-w / 2, -h / 2 + 8, w, 46); }, 0, -14, 28, 0.7);
    c.fillStyle = lg(c, 0, -h / 2 + 8, 0, -h / 2 + 54, [[0, '#4A3322'], [1, '#2A1B12']]); c.fillRect(-w / 2, -h / 2 + 8, w, 46);
    const n = 5, pw = w / n;
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + i * pw; c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 2; c.strokeRect(x + 5, -h / 2 + 13, pw - 10, 36);
      c.strokeStyle = 'rgba(255,220,170,.10)'; c.lineWidth = 1; c.strokeRect(x + 8, -h / 2 + 16, pw - 16, 30);
      c.fillStyle = '#C8A15B'; c.fillRect(x + pw / 2 - 1.5, -h / 2 + 24, 3, 14);
    }
    c.fillStyle = 'rgba(255,225,185,.12)'; c.fillRect(-w / 2, -h / 2 + 8, w, 2);
  }
  function legFn(c, w, h) {
    softShadow(c, () => { c.fillStyle = '#1B1210'; ell(c, 0, 4, w * 0.3, h * 0.24); c.fill(); }, 16, 12, 14, 0.55);
    c.fillStyle = '#1E1916'; ell(c, 0, 5, w * 0.30, h * 0.25); c.fill();
    c.fillStyle = lg(c, -w * 0.25, 0, w * 0.25, 0, [[0, '#7A4F30'], [0.45, '#5A3822'], [1, '#33200F']]);
    rr(c, -w * 0.24, -h * 0.22, w * 0.48, h * 0.5, 9); c.fill(); c.strokeStyle = '#1E1109'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#8A5C3A'; ell(c, 0, -h * 0.16, w * 0.2, h * 0.14); c.fill(); c.strokeStyle = '#1E1109'; c.stroke();
    c.fillStyle = '#C8A15B'; rr(c, -w * 0.24, h * 0.14, w * 0.48, 5, 2); c.fill();       // virola de latão
    c.fillStyle = 'rgba(255,230,200,.22)'; ell(c, -w * 0.06, -h * 0.2, w * 0.08, h * 0.05); c.fill();
  }
  function curtainFn(c, w, h) {
    softShadow(c, () => { c.fillStyle = '#2E3A52'; c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(w / 2 - 18, -h / 2); c.lineTo(w / 2 - 6, h / 2 - 24); c.quadraticCurveTo(0, h / 2 + 6, -w / 2, h / 2 - 20); c.closePath(); c.fill(); }, 12, 8, 22, 0.55);
    c.fillStyle = lg(c, -w / 2, 0, w / 2, 0, [[0, '#2B3650'], [0.5, '#46557A'], [1, '#2B3650']]);
    c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(w / 2 - 18, -h / 2); c.lineTo(w / 2 - 6, h / 2 - 24); c.quadraticCurveTo(0, h / 2 + 6, -w / 2, h / 2 - 20); c.closePath(); c.fill();
    c.save(); c.clip();
    for (let i = 0; i < 9; i++) { const x = -w / 2 + 6 + i * (w - 18) / 8; c.strokeStyle = i % 2 ? 'rgba(10,15,30,.45)' : 'rgba(190,210,255,.12)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, -h / 2); c.quadraticCurveTo(x + 4, 0, x - 2, h / 2); c.stroke(); }
    c.restore();
    c.globalCompositeOperation = 'destination-in';
    c.fillStyle = lg(c, 0, -h / 2, 0, h / 2, [[0, 'rgba(0,0,0,0)'], [0.28, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,1)']]); c.fillRect(-w, -h, w * 2, h * 2);
    c.globalCompositeOperation = 'source-over';
  }
  function plantFn(c, w) {
    const R = rng(9), r = w / 2;
    softShadow(c, () => { c.fillStyle = '#10201A'; ell(c, 0, 0, 46, 46); c.fill(); }, 14, 12, 18, 0.55);
    for (let i = 0; i < 11; i++) {
      const a = i / 11 * TAU + R() * 0.3, L = r * (0.62 + R() * 0.32);
      c.save(); c.rotate(a);
      c.fillStyle = lg(c, 0, 0, L, 0, [[0, '#1F5B3B'], [1, i % 2 ? '#2E8A57' : '#237048']]);
      c.strokeStyle = '#0D2A1B'; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(28, 0); c.bezierCurveTo(L * 0.4, -L * 0.34, L * 0.8, -L * 0.3, L, 0); c.bezierCurveTo(L * 0.8, L * 0.3, L * 0.4, L * 0.34, 28, 0); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(180,255,210,.35)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(30, 0); c.lineTo(L * 0.92, 0); c.stroke();
      for (let j = 0; j < 4; j++) { const t = (j + 1) / 5; c.beginPath(); c.moveTo(L * t, 0); c.lineTo(L * (t + 0.08), -L * 0.14 * (1 - t)); c.moveTo(L * t, 0); c.lineTo(L * (t + 0.08), L * 0.14 * (1 - t)); c.stroke(); }
      c.restore();
    }
    c.fillStyle = lg(c, -30, -30, 30, 30, [[0, '#B5694A'], [1, '#6E3524']]); ell(c, 0, 0, 33, 33); c.fill(); c.strokeStyle = '#3A1B10'; c.lineWidth = 2.4; c.stroke();
    c.fillStyle = '#2A1810'; ell(c, 0, 0, 26, 26); c.fill();
    c.fillStyle = 'rgba(255,230,200,.2)'; ell(c, -10, -12, 10, 5, -0.5); c.fill();
  }
  function lampFn(c) {
    c.fillStyle = rg(c, 0, 0, 5, 0, 0, 230, [[0, 'rgba(255,200,120,.20)'], [0.5, 'rgba(255,190,100,.07)'], [1, 'rgba(255,190,100,0)']]); ell(c, 0, 0, 230, 230); c.fill();
    softShadow(c, () => { c.fillStyle = '#1D1812'; ell(c, 0, 0, 34, 34); c.fill(); }, 12, 10, 14, 0.6);
    c.fillStyle = lg(c, -30, -30, 30, 30, [[0, '#5A5048'], [1, '#2A241F']]); ell(c, 0, 0, 33, 33); c.fill(); c.strokeStyle = '#120E0A'; c.lineWidth = 2.4; c.stroke();
    c.fillStyle = '#C8A15B'; ell(c, 0, 0, 10, 10); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; ell(c, -3, -4, 3, 2); c.fill();
  }
  function remoteFn(c, w, h) {
    softShadow(c, () => { c.fillStyle = '#15110F'; rr(c, -w / 2, -h / 2, w, h, 14); c.fill(); }, 8, 9, 12, 0.6);
    c.fillStyle = lg(c, 0, -h / 2, 0, h / 2, [[0, '#3A3C43'], [1, '#1C1D22']]); rr(c, -w / 2, -h / 2, w, h, 14); c.fill(); c.strokeStyle = '#0B0C0F'; c.lineWidth = 2.2; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.12)'; rr(c, -w / 2 + 4, -h / 2 + 3, w - 8, 5, 3); c.fill();
    c.fillStyle = '#E5484D'; ell(c, -w / 2 + 22, 0, 8, 8); c.fill();
    const cols = ['#9AA3B2', '#9AA3B2', '#9AA3B2', '#38BDF8', '#F2B84B', '#34D399'];
    for (let i = 0; i < 6; i++) { c.fillStyle = cols[i]; rr(c, -w / 2 + 44 + i * 17, -9, 12, 18, 4); c.fill(); }
    c.fillStyle = '#2A2C33'; ell(c, w / 2 - 22, 0, 12, 12); c.fill(); c.strokeStyle = '#8A93A3'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#FF5E5B'; ell(c, w / 2 - 3, 0, 4, 5); c.fill();
  }
  function sockFn(c, w, h) {
    softShadow(c, () => { c.fillStyle = '#EFE7D6'; c.beginPath(); c.moveTo(-w / 2, -h * 0.28); c.lineTo(w * 0.1, -h * 0.28); c.quadraticCurveTo(w * 0.42, -h * 0.28, w * 0.46, h * 0.18); c.quadraticCurveTo(w * 0.4, h * 0.5, w * 0.1, h * 0.38); c.lineTo(-w / 2, h * 0.3); c.closePath(); c.fill(); }, 7, 9, 12, 0.55);
    c.fillStyle = lg(c, 0, -h / 2, 0, h / 2, [[0, '#F4ECDB'], [1, '#CFC5B0']]);
    c.beginPath(); c.moveTo(-w / 2, -h * 0.28); c.lineTo(w * 0.1, -h * 0.28); c.quadraticCurveTo(w * 0.42, -h * 0.28, w * 0.46, h * 0.18); c.quadraticCurveTo(w * 0.4, h * 0.5, w * 0.1, h * 0.38); c.lineTo(-w / 2, h * 0.3); c.closePath(); c.fill();
    c.strokeStyle = '#6A5F4C'; c.lineWidth = 1.6; c.stroke();
    c.save(); c.clip();
    c.fillStyle = '#38BDF8'; c.fillRect(-w * 0.42, -h * 0.28, 14, h); c.fillStyle = '#F2B84B'; c.fillRect(-w * 0.42 + 22, -h * 0.28, 14, h);
    c.fillStyle = '#E5484D'; c.fillRect(w * 0.22, -h * 0.4, 12, h);
    c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-w / 2, -h * 0.28, w, 5);
    c.restore();
  }
  function ballFn(c, w) {
    const r = w / 2 - 6;
    softShadow(c, () => { c.fillStyle = '#7C8A2B'; ell(c, 0, 0, r, r); c.fill(); }, 10, 12, 14, 0.55);
    c.fillStyle = rg(c, -r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.1, [[0, '#E6F25A'], [0.55, '#B8C928'], [1, '#6C7A16']]); ell(c, 0, 0, r, r); c.fill();
    c.strokeStyle = '#0B0F05'; c.lineWidth = 2; c.stroke();
    c.save(); ell(c, 0, 0, r, r); c.clip(); c.strokeStyle = '#F4F1E4'; c.lineWidth = 3.4;
    c.beginPath(); c.arc(-r * 1.15, 0, r * 1.05, -0.9, 0.9); c.stroke(); c.beginPath(); c.arc(r * 1.15, 0, r * 1.05, Math.PI - 0.9, Math.PI + 0.9); c.stroke();
    c.fillStyle = 'rgba(0,0,0,.14)'; for (let i = 0; i < 60; i++) { ell(c, (Math.sin(i * 12.9) * 0.5) * r * 1.6, (Math.cos(i * 7.7) * 0.5) * r * 1.6, 0.9, 0.9); c.fill(); }
    c.restore();
    c.fillStyle = 'rgba(255,255,255,.4)'; ell(c, -r * 0.35, -r * 0.4, r * 0.2, r * 0.12, -0.6); c.fill();
  }
  function boneFn(c, w, h) {
    const shapes = () => { rr(c, -w * 0.34, -h * 0.2, w * 0.68, h * 0.4, h * 0.2); c.fill(); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(k => { ell(c, k[0] * w * 0.36, k[1] * h * 0.2, h * 0.23, h * 0.23); c.fill(); }); };
    const strokeAll = () => { rr(c, -w * 0.34, -h * 0.2, w * 0.68, h * 0.4, h * 0.2); c.stroke(); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(k => { ell(c, k[0] * w * 0.36, k[1] * h * 0.2, h * 0.23, h * 0.23); c.stroke(); }); };
    softShadow(c, () => { c.fillStyle = '#2F6296'; shapes(); }, 8, 9, 12, 0.55);
    c.strokeStyle = '#143556'; c.lineWidth = 5; c.lineJoin = 'round'; strokeAll();
    c.fillStyle = lg(c, 0, -h / 2, 0, h / 2, [[0, '#7CC0F5'], [1, '#2F78B8']]); shapes();
    c.fillStyle = 'rgba(255,255,255,.28)'; rr(c, -w * 0.28, -h * 0.14, w * 0.56, 4, 2); c.fill();
    c.fillStyle = 'rgba(10,30,60,.3)'; for (let i = -2; i <= 2; i++) { ell(c, i * 14, 4, 2, 2); c.fill(); }
  }
  function flipFn(c, w, h) {
    const p = () => { c.beginPath(); c.moveTo(-w * 0.44, -h * 0.34); c.quadraticCurveTo(0, -h * 0.52, w * 0.36, -h * 0.44); c.quadraticCurveTo(w * 0.56, 0, w * 0.36, h * 0.44); c.quadraticCurveTo(0, h * 0.52, -w * 0.44, h * 0.34); c.quadraticCurveTo(-w * 0.52, 0, -w * 0.44, -h * 0.34); c.closePath(); };
    softShadow(c, () => { c.fillStyle = '#0B3D2A'; p(); c.fill(); }, 8, 10, 12, 0.55);
    c.save(); c.translate(0, 4); p(); c.fillStyle = '#0B3D2A'; c.fill(); c.restore();
    p(); c.fillStyle = lg(c, -w / 2, 0, w / 2, 0, [[0, '#16A34A'], [0.5, '#4ADE80'], [1, '#22C55E']]); c.fill(); c.strokeStyle = '#064E3B'; c.lineWidth = 2; c.stroke();
    c.save(); p(); c.clip(); c.strokeStyle = 'rgba(6,78,59,.3)'; c.lineWidth = 1.1; for (let x = -w * 0.6; x < w * 0.6; x += 9) { c.beginPath(); c.moveTo(x, -h); c.lineTo(x + h * 0.6, 0); c.lineTo(x, h); c.stroke(); } c.restore();
    c.strokeStyle = '#A16207'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-w * 0.12, -h * 0.4); c.quadraticCurveTo(w * 0.06, -h * 0.1, w * 0.24, 0); c.quadraticCurveTo(w * 0.06, h * 0.1, -w * 0.12, h * 0.4); c.stroke();
    c.strokeStyle = '#FACC15'; c.lineWidth = 4.6; c.stroke();
    c.fillStyle = '#FDE047'; ell(c, w * 0.24, 0, 4, 4); c.fill();
  }

  function moonFn(c) {
    const L = 760, sk = 190, ph = 190, gap = 26, SW = 840, SH = 700;
    c.translate(-SW / 2, -SH / 2);
    const OFF = 6000;
    c.save(); c.translate(-OFF, 0);
    c.shadowColor = 'rgba(176,205,255,1)'; c.shadowBlur = 16; c.shadowOffsetX = OFF;
    for (let col = 0; col < 2; col++) for (let row = 0; row < 3; row++) {
      const ta = row / 3 + 0.012, tb = (row + 1) / 3 - 0.02;
      const ya = 60 + col * (ph + gap), yb = ya + ph, xa = ta * L, xb = tb * L, dya = ta * sk, dyb = tb * sk;
      c.fillStyle = 'rgba(176,205,255,' + (0.17 * (1 - ta * 0.6)) + ')';
      c.beginPath(); c.moveTo(xa, ya + dya); c.lineTo(xb, ya + dyb); c.lineTo(xb, yb + dyb + tb * 30); c.lineTo(xa, yb + dya + ta * 30); c.closePath(); c.fill();
    }
    c.restore();
  }

  /* ----------------------------- BAKE ----------------------------- */
  function bake(scale, arenaW, arenaH) {
    scale = Math.max(0.5, scale || 1);
    if (AS.ready && Math.abs(scale - AS.S) / AS.S < 0.03 && AS.W === arenaW) return;
    const t0 = performance.now(); AS.bytes = 0; AS.spr = {};
    AS.floorCv = bakeFloor(scale); AS.floor = null; AS.S = scale; AS.W = arenaW; AS.H = arenaH;
    sprite('moon', 840, 700, scale, moonFn);
    sprite('rug', 860, 580, scale, rugFn);
    sprite('sofa', arenaW - 280, 120, scale, sofaFn);
    sprite('rack', arenaW - 280, 120, scale, rackFn);
    sprite('leg', 110, 100, scale, legFn);
    sprite('curtain', 92, 330, scale, curtainFn);
    sprite('plant', 330, 330, scale, plantFn);
    sprite('lamp', 470, 470, scale, lampFn);
    sprite('remote', 190, 90, scale, remoteFn);
    sprite('sock', 190, 120, scale, sockFn);
    sprite('ball', 96, 96, scale, ballFn);
    sprite('bone', 170, 90, scale, boneFn);
    sprite('flip', 150, 96, scale, flipFn);
    const W = arenaW, H = arenaH;
    const P = [];                          // [sprite, x, y, rot, culling radius]
    P.push(['rug', W / 2, H / 2, 0, 520]);
    P.push(['lamp', W - 110, 160, 0, 240]);
    
    P.push(['curtain', BW + 46, 330, 0, 190]); P.push(['curtain', BW + 46, H - 330, 0, 190]);
    P.push(['plant', W - 120, H - 120, 0.4, 190]);
    P.push(['remote', 520, 360, -0.5, 110]); P.push(['sock', 430, 1070, 0.3, 120]); P.push(['ball', 1880, 330, 0, 60]);
    P.push(['bone', 1720, 1190, -0.4, 100]); P.push(['flip', 755, 1085, -0.34, 90]); P.push(['flip', 1490, 1090, 2.6, 90]);
    AS.placed = P;
    AS.ready = true; AS.bakeMs = performance.now() - t0;
    ArenaSala.ready = true;
  }

  /* ----------------------------- DESENHO ----------------------------- */
  const snap = (v, S) => Math.round(v * S) / S;

  function baseboards(c, W, H, x0, y0, x1, y1) {
    // sombras que entram no piso
    const sh = (gx0, gy0, gx1, gy1, rx, ry, rw, rh) => { c.fillStyle = lg(c, gx0, gy0, gx1, gy1, [[0, 'rgba(5,3,2,.62)'], [1, 'rgba(5,3,2,0)']]); c.fillRect(rx, ry, rw, rh); };
    sh(0, BH, 0, BH + 70, 0, BH, W, 70); sh(0, H - BH, 0, H - BH - 70, 0, H - BH - 70, W, 70);
    sh(BW, 0, BW + 60, 0, BW, 0, 60, H); sh(W - BW, 0, W - BW - 60, 0, W - BW - 60, 0, 60, H);
    // rodapé alto (madeira pintada de off-white, à noite acinzentado)
    const col = (g0, g1) => g0;
    c.fillStyle = lg(c, 0, 0, 0, BH, [[0, '#6E6152'], [0.65, '#54483D'], [1, '#382F27']]); c.fillRect(0, 0, W, BH);
    c.fillStyle = lg(c, 0, H - BH, 0, H, [[0, '#382F27'], [0.35, '#54483D'], [1, '#6E6152']]); c.fillRect(0, H - BH, W, BH);
    c.fillStyle = lg(c, 0, 0, BW, 0, [[0, '#6E6152'], [0.65, '#54483D'], [1, '#382F27']]); c.fillRect(0, 0, BW, H);
    c.fillStyle = lg(c, W - BW, 0, W, 0, [[0, '#382F27'], [0.35, '#54483D'], [1, '#6E6152']]); c.fillRect(W - BW, 0, BW, H);
    c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(BW, BH); c.lineTo(W - BW, BH); c.moveTo(BW, H - BH); c.lineTo(W - BW, H - BH); c.moveTo(BW, BH); c.lineTo(BW, H - BH); c.moveTo(W - BW, BH); c.lineTo(W - BW, H - BH); c.stroke();
    c.strokeStyle = 'rgba(255,235,205,.20)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(BW, BH - 3); c.lineTo(W - BW, BH - 3); c.moveTo(BW, H - BH + 3); c.lineTo(W - BW, H - BH + 3); c.stroke();
    // tomadas gigantes (padrão brasileiro) no rodapé de cima
    for (let ox = 320; ox < W - 220; ox += 480) {
      if (ox < x0 - 60 || ox > x1 + 60) continue;
      softShadow(c, () => { c.fillStyle = '#D8D0C2'; rr(c, ox - 19, 7, 38, 24, 5); c.fill(); }, 0, 3, 5, 0.4);
      c.fillStyle = lg(c, 0, 7, 0, 31, [[0, '#EAE3D6'], [1, '#B9B0A0']]); rr(c, ox - 19, 7, 38, 24, 5); c.fill(); c.strokeStyle = '#3A3128'; c.lineWidth = 1.4; c.stroke();
      c.fillStyle = '#1F1812'; ell(c, ox - 7, 19, 2.6, 2.6); c.fill(); ell(c, ox + 7, 19, 2.6, 2.6); c.fill(); ell(c, ox, 14, 2.6, 2.6); c.fill();
    }
  }

  function drawLight(c, W, H, x0, y0, x1, y1, t) {
    // lua entrando pela janela da parede esquerda: 2 painéis x 3 faixas, caindo para a direita
    const breathe = 0.80 + 0.20 * Math.sin(t * 0.35) + 0.06 * Math.sin(t * 1.1);
    const winY0 = H / 2 - 215, m = AS.spr.moon;
    c.save(); c.globalAlpha = Math.min(1, breathe);
    c.drawImage(m.cv, BW, winY0 - 60, m.w, m.h);
    c.restore();
    // brilho quente do abajur
    c.fillStyle = 'rgba(255,196,110,.035)'; c.fillRect(0, 0, W, H);
    // poeira flutuando na luz
    for (let i = 0; i < 38; i++) {
      const bx = BW + 40 + ((i * 97) % 700), by = winY0 + 30 + ((i * 53) % 380) + (bx - BW) * 0.2;
      const px = bx + Math.sin(t * 0.3 + i) * 22 + t * (4 + (i % 4)) % 30, py = by + Math.cos(t * 0.25 + i * 1.7) * 18 - ((t * (3 + i % 3)) % 40);
      if (px < x0 - 10 || px > x1 + 10 || py < y0 - 10 || py > y1 + 10) continue;
      const a = 0.18 + 0.28 * (0.5 + 0.5 * Math.sin(t * 1.4 + i * 2.3));
      c.fillStyle = 'rgba(235,242,255,' + a + ')'; c.beginPath(); c.arc(px, py, 1.1 + (i % 3) * 0.5, 0, TAU); c.fill();
    }
  }

  function draw(ctx, W, H, camX, camY, viewW, viewH, time) {
    if (!AS.ready) return false;
    const S = AS.S, x0 = camX - 20, y0 = camY - 20, x1 = camX + viewW + 20, y1 = camY + viewH + 20;
    // chão
    if (!AS.floor) { AS.floor = ctx.createPattern(AS.floorCv, 'repeat'); }
    AS.floor.setTransform(new DOMMatrix().scale(1 / S));
    ctx.fillStyle = AS.floor; ctx.fillRect(Math.max(0, x0), Math.max(0, y0), Math.min(W, x1) - Math.max(0, x0), Math.min(H, y1) - Math.max(0, y0));
    // tapete e objetos de chão (sombras já vêm nos sprites)
    const put = (name, x, y, rot) => {
      const s = AS.spr[name];
      ctx.save(); if (rot) { ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(s.cv, -s.w / 2, -s.h / 2, s.w, s.h); }
      else ctx.drawImage(s.cv, snap(x - s.w / 2, S), snap(y - s.h / 2, S), s.w, s.h);
      ctx.restore();
    };
    for (const p of AS.placed) { if (p[1] + p[4] < x0 || p[1] - p[4] > x1 || p[2] + p[4] < y0 || p[2] - p[4] > y1) continue; put(p[0], p[1], p[2], p[3]); }
    // luz da lua + poeira (ao vivo)
    ctx.save(); drawLight(ctx, W, H, x0, y0, x1, y1, time); ctx.restore();
    // paredes e móveis de borda por cima
    ctx.save(); baseboards(ctx, W, H, x0, y0, x1, y1); ctx.restore();
    if (y0 < 150) put('sofa', W / 2, BH + 60, 0);
    if (y1 > H - 150) put('rack', W / 2, H - BH + 6, 0);
    // pernas do sofá/rack por cima da saia
    for (let lx = 260; lx <= W - 260; lx += 460) { if (lx < x0 - 80 || lx > x1 + 80) continue; if (y0 < 170) put('leg', lx, BH + 58, 0); if (y1 > H - 170) put('leg', lx, H - BH - 58, 0); }
    return true;
  }

  const ArenaSala = { ready: false, bake, draw, state: AS };
  global.ArenaSala = ArenaSala;
})(typeof window !== 'undefined' ? window : globalThis);
