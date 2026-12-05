/* ==========================================================================
   BossSprites — chefes, projéteis inimigos e partículas de morte
   de "SIMBA: Colosso de 1,2 kg". Arte 100% procedural (Canvas2D).

   Requer EnemySprites (helpers rg, lg, ell, rr, eye) carregado antes.

   API
     BossSprites.bake(scale)           scale = devicePixelRatio * camZoom
     BossSprites.draw(ctx, b, time)    mesma assinatura de Renderer.drawBoss; true se desenhou
     BossSprites.drawBoleto(ctx, pr, t)   projétil do Carteiro
     BossSprites.drawBossShot(ctx, pr, t) projétil dos chefes
     BossSprites.deathFX(e)            lista de partículas de morte por tipo
     BossSprites.drawParticle(ctx, pt) desenha uma partícula (círculo, retângulo, pelo, faísca)
   Os corpos são pré-renderizados (1 célula por chefe e fase); olhos, lâminas, poeira,
   termômetro e telégrafos são desenhados ao vivo: é um chefe só, custa quase nada.
   ========================================================================== */
(function (global) {
  'use strict';
  const TAU = Math.PI * 2, R0 = 44, HALF = 2.2;
  const { rg, lg, ell, rr } = global.EnemySprites;
  const BS = { ready: false, S: 0, spr: {}, bytes: 0, bakeMs: 0 };

  const GOLD = '#F2B84B', INK = '#1B1220';
  const shade = (c, w, a) => { c.fillStyle = rg(c, 0, 0, 0, 0, 0, w, [[0, 'rgba(0,0,0,' + a + ')'], [1, 'rgba(0,0,0,0)']]); };

  /* ------------------------------------------------------------ CICLONE */
  function ciclone(c, r, P) {
    const m = P ? { a: '#A23A4A', b: '#5A1824', c: '#2A0A10', glow: '#FF6B5E', eye: '#FF3B30' } : { a: '#6C86AE', b: '#33435F', c: '#172036', glow: '#38BDF8', eye: '#FF5E5B' };
    c.lineJoin = 'round'; c.lineCap = 'round';
    // mangueira enrolada atrás
    c.strokeStyle = '#0E131D'; c.lineWidth = r * 0.3;
    c.beginPath(); c.moveTo(-r * 0.8, -r * 0.18); c.bezierCurveTo(-r * 1.8, -r * 1.05, -r * 2.05, r * 0.7, -r * 1.05, r * 0.32); c.stroke();
    c.strokeStyle = '#6A7A99'; c.lineWidth = r * 0.22; c.setLineDash([r * 0.06, r * 0.1]);
    c.beginPath(); c.moveTo(-r * 0.8, -r * 0.18); c.bezierCurveTo(-r * 1.8, -r * 1.05, -r * 2.05, r * 0.7, -r * 1.05, r * 0.32); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#2B3550'; c.strokeStyle = GOLD; c.lineWidth = 2.4; rr(c, -r * 1.2, r * 0.18, r * 0.3, r * 0.32, r * 0.08); c.fill(); c.stroke();
    // rodas laterais
    [-1, 1].forEach(s => {
      c.fillStyle = '#0E131D'; c.strokeStyle = '#8A6A22'; c.lineWidth = 2;
      rr(c, -r * 0.74, s * r * 0.92 - r * 0.28, r * 1.26, r * 0.56, r * 0.22); c.fill(); c.stroke();
      c.strokeStyle = '#2E3A58'; c.lineWidth = 2;
      for (let i = 0; i < 8; i++) { const x = -r * 0.62 + i * r * 0.15; c.beginPath(); c.moveTo(x, s * r * 0.92 - r * 0.2); c.lineTo(x, s * r * 0.92 + r * 0.2); c.stroke(); }
    });
    // bocal de sucção
    c.beginPath(); c.moveTo(r * 0.6, -r * 0.5); c.lineTo(r * 1.52, -r * 0.84); c.lineTo(r * 1.52, r * 0.84); c.lineTo(r * 0.6, r * 0.5); c.closePath();
    c.fillStyle = lg(c, 0, -r * 0.8, 0, r * 0.8, [[0, '#8D9BB8'], [0.5, '#3E4C68'], [1, '#8D9BB8']]); c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#080C16'; rr(c, r * 1.2, -r * 0.72, r * 0.3, r * 1.44, r * 0.07); c.fill();
    // chassi
    c.fillStyle = rg(c, -r * 0.3, -r * 0.38, r * 0.08, 0, 0, r * 1.05, [[0, m.a], [0.55, m.b], [1, m.c]]);
    c.beginPath(); c.arc(0, 0, r * 1.02, 0, TAU); c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 4; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r * 0.9, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2;
    for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + Math.PI / 4; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66); c.lineTo(Math.cos(a) * r * 0.97, Math.sin(a) * r * 0.97); c.stroke(); }
    for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + 0.39; c.fillStyle = '#C9D2E3'; ell(c, Math.cos(a) * r * 0.83, Math.sin(a) * r * 0.83, 2, 2); c.fill(); }
    // grade de exaustão
    for (let i = -2; i <= 2; i++) { c.fillStyle = '#0A0E18'; rr(c, -r * 0.93, i * r * 0.15 - r * 0.045, r * 0.24, r * 0.09, 2); c.fill(); c.strokeStyle = m.glow; c.globalAlpha = 0.55; c.lineWidth = 1.2; c.stroke(); c.globalAlpha = 1; }
    // visor + olhos
    c.fillStyle = '#060912'; c.strokeStyle = GOLD; c.lineWidth = 2; rr(c, r * 0.4, -r * 0.54, r * 0.44, r * 1.08, r * 0.17); c.fill(); c.stroke();
    [-1, 1].forEach(s => {
      c.save(); c.translate(r * 0.62, s * r * 0.24); c.rotate(s * 0.55);
      c.shadowColor = m.eye; c.shadowBlur = 10; c.fillStyle = m.eye; ell(c, 0, 0, r * 0.075, r * 0.2); c.fill();
      c.shadowBlur = 0; c.fillStyle = '#FFE9D6'; ell(c, 0, -r * 0.04, r * 0.03, r * 0.09); c.fill(); c.restore();
    });
    // base da cúpula
    c.fillStyle = '#05080F'; c.beginPath(); c.arc(-r * 0.14, 0, r * 0.6, 0, TAU); c.fill();
    c.strokeStyle = lg(c, 0, -r * 0.6, 0, r * 0.6, [[0, '#E3E9F5'], [1, '#56647F']]); c.lineWidth = 4.5; c.stroke();
    c.strokeStyle = GOLD; c.lineWidth = 1.6; c.beginPath(); c.arc(-r * 0.14, 0, r * 0.66, 0, TAU); c.stroke();
  }
  function cicloneGlass(c, r, P) {
    const cx = -r * 0.14;
    c.fillStyle = rg(c, cx - r * 0.2, -r * 0.24, 0, cx, 0, r * 0.58, [[0, 'rgba(255,255,255,.34)'], [0.5, 'rgba(180,215,255,.10)'], [1, P ? 'rgba(255,80,70,.30)' : 'rgba(80,170,255,.26)']]);
    c.beginPath(); c.arc(cx, 0, r * 0.56, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.4; c.lineCap = 'round';
    c.beginPath(); c.arc(cx, 0, r * 0.45, -2.5, -1.6); c.stroke();
    c.lineWidth = 1.6; c.beginPath(); c.arc(cx, 0, r * 0.45, -1.35, -1.1); c.stroke();
  }

  /* -------------------------------------------------------------- BARÃO */
  function barao(c, r, P) {
    c.lineJoin = 'round'; c.lineCap = 'round';
    const navy = [[0, '#3652B0'], [0.6, '#1E3A8A'], [1, '#101F55']];
    // pilha de boletos (mão esquerda)
    c.save(); c.translate(-r * 1.12, r * 0.28); c.rotate(-0.22);
    for (let i = 0; i < 5; i++) {
      c.save(); c.translate((i % 2 ? 1 : -1) * 1.5, -i * r * 0.15); c.rotate((i - 2) * 0.05);
      c.fillStyle = i % 2 ? '#F2EBDD' : '#FAF6EE'; c.strokeStyle = '#B7AA93'; c.lineWidth = 1.2; rr(c, -r * 0.36, -r * 0.22, r * 0.72, r * 0.44, 3); c.fill(); c.stroke();
      c.fillStyle = '#DC2626'; rr(c, -r * 0.27, -r * 0.05, r * 0.54, r * 0.09, 2); c.fill();
      c.fillStyle = '#8B8478'; rr(c, -r * 0.27, -r * 0.16, r * 0.26, r * 0.045, 1); c.fill();
      c.restore();
    }
    c.restore();
    // carimbo (mão direita)
    c.save(); c.translate(r * 1.12, -r * 0.1); c.rotate(0.35);
    c.fillStyle = '#7A4A1E'; c.strokeStyle = '#3B2210'; c.lineWidth = 2; rr(c, -r * 0.12, -r * 0.62, r * 0.24, r * 0.55, 5); c.fill(); c.stroke();
    c.fillStyle = '#9A5F28'; ell(c, 0, -r * 0.66, r * 0.2, r * 0.12); c.fill(); c.stroke();
    c.fillStyle = '#B91C1C'; c.strokeStyle = '#4A0D0D'; rr(c, -r * 0.3, -r * 0.08, r * 0.6, r * 0.2, 4); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)'; rr(c, -r * 0.24, -r * 0.05, r * 0.4, r * 0.03, 1); c.fill();
    c.restore();
    // braços + luvas
    [[-1, r * 0.62], [1, r * 0.58]].forEach(a => {
      const s = a[0];
      c.strokeStyle = '#142A70'; c.lineWidth = r * 0.36; c.beginPath(); c.moveTo(s * r * 0.82, -r * 0.02); c.lineTo(s * r * 1.06, s < 0 ? r * 0.3 : -r * 0.06); c.stroke();
      c.strokeStyle = '#1E3A8A'; c.lineWidth = r * 0.28; c.stroke();
      c.fillStyle = '#FFFFFF'; c.strokeStyle = '#B9B3A7'; c.lineWidth = 1.6; ell(c, s * r * 1.1, s < 0 ? r * 0.34 : -r * 0.04, r * 0.2, r * 0.2); c.fill(); c.stroke();
    });
    // tronco
    c.fillStyle = lg(c, -r, 0, r, 0, navy);
    c.beginPath(); c.ellipse(0, r * 0.32, r * 0.98, r * 0.88, 0, 0, TAU); c.fill();
    c.strokeStyle = '#0B1648'; c.lineWidth = 3; c.stroke();
    // faixa vermelha e dourada
    c.save(); c.beginPath(); c.ellipse(0, r * 0.32, r * 0.96, r * 0.86, 0, 0, TAU); c.clip();
    c.strokeStyle = '#B91C1C'; c.lineWidth = r * 0.3; c.beginPath(); c.moveTo(-r * 0.9, -r * 0.1); c.lineTo(r * 0.8, r * 1.2); c.stroke();
    c.strokeStyle = GOLD; c.lineWidth = 2.4; [-1, 1].forEach(k => { c.beginPath(); c.moveTo(-r * 0.9, -r * 0.1 + k * r * 0.16); c.lineTo(r * 0.8, r * 1.2 + k * r * 0.16); c.stroke(); });
    c.restore();
    // botões dourados
    for (let i = 0; i < 4; i++) { const y = r * (0.08 + i * 0.22), x = r * 0.22 * (i % 2 ? 1 : 1); c.fillStyle = GOLD; c.strokeStyle = '#8A6A22'; c.lineWidth = 1.4; ell(c, x, y, 3.4, 3.4); c.fill(); c.stroke(); }
    // bolsa de correio
    c.fillStyle = '#8A5A2B'; c.strokeStyle = '#3B2210'; c.lineWidth = 2; rr(c, r * 0.42, r * 0.62, r * 0.5, r * 0.42, 6); c.fill(); c.stroke();
    c.fillStyle = '#A8723A'; c.beginPath(); c.moveTo(r * 0.42, r * 0.7); c.lineTo(r * 0.67, r * 0.9); c.lineTo(r * 0.92, r * 0.7); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = GOLD; ell(c, r * 0.67, r * 0.88, 3, 3); c.fill();
    // dragonas
    [-1, 1].forEach(s => {
      c.fillStyle = GOLD; c.strokeStyle = '#8A6A22'; c.lineWidth = 1.5; rr(c, s * r * 0.72 - r * 0.19, -r * 0.14, r * 0.38, r * 0.16, 4); c.fill(); c.stroke();
      c.strokeStyle = GOLD; c.lineWidth = 1.5; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(s * r * 0.72 + i * r * 0.07, r * 0.02); c.lineTo(s * r * 0.72 + i * r * 0.08, r * 0.14); c.stroke(); }
    });
    // cabeça
    const hy = -r * 0.62;
    c.fillStyle = P ? rg(c, -r * 0.15, hy - r * 0.2, 2, 0, hy, r * 0.66, [[0, '#FFC9A6'], [1, '#E27A5E']]) : rg(c, -r * 0.15, hy - r * 0.2, 2, 0, hy, r * 0.66, [[0, '#FFE0BF'], [1, '#E6B58C']]);
    ell(c, 0, hy, r * 0.62, r * 0.58); c.fill(); c.strokeStyle = '#8A5A3A'; c.lineWidth = 2.2; c.stroke();
    // bochechas
    c.fillStyle = P ? 'rgba(220,38,38,.55)' : 'rgba(224,100,90,.35)'; [-1, 1].forEach(s => { ell(c, s * r * 0.4, hy + r * 0.14, r * 0.14, r * 0.1); c.fill(); });
    // sobrancelhas grossas
    c.strokeStyle = '#E8E2D6'; c.lineWidth = r * 0.14; const tilt = P ? 0.2 : 0.1;
    [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * r * 0.5, hy - r * (0.2 + tilt)); c.lineTo(s * r * 0.1, hy - r * (0.09 - tilt * 0.4)); c.stroke(); });
    // olhos (brancos; pupilas ao vivo)
    [-1, 1].forEach(s => { c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = 2; ell(c, s * r * 0.27, hy - r * 0.02, r * 0.15, r * 0.17); c.fill(); c.stroke(); });
    // monóculo
    c.strokeStyle = GOLD; c.lineWidth = 3; ell(c, r * 0.27, hy - r * 0.02, r * 0.23, r * 0.24); c.stroke();
    c.fillStyle = 'rgba(190,230,255,.22)'; c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 1.4; c.beginPath(); c.moveTo(r * 0.45, hy + r * 0.14); c.quadraticCurveTo(r * 0.7, hy + r * 0.5, r * 0.52, r * 0.2); c.stroke();
    // nariz
    c.fillStyle = P ? '#E0684F' : '#E39A72'; ell(c, 0, hy + r * 0.12, r * 0.12, r * 0.1); c.fill();
    // bigode
    c.fillStyle = '#EFEAE0'; c.strokeStyle = '#A59E8F'; c.lineWidth = 1.6;
    [-1, 1].forEach(s => {
      c.beginPath(); c.moveTo(0, hy + r * 0.2);
      c.bezierCurveTo(s * r * 0.3, hy + r * 0.14, s * r * 0.62, hy + r * 0.34, s * r * 0.72, hy + r * 0.12);
      c.bezierCurveTo(s * r * 0.82, hy - r * 0.02, s * r * 0.66, hy - r * 0.0, s * r * 0.64, hy + r * 0.18);
      c.bezierCurveTo(s * r * 0.5, hy + r * 0.5, s * r * 0.12, hy + r * 0.44, 0, hy + r * 0.34); c.closePath(); c.fill(); c.stroke();
    });
    // quepe
    c.fillStyle = lg(c, 0, hy - r * 0.95, 0, hy - r * 0.35, [[0, '#3652B0'], [1, '#14246A']]);
    c.beginPath(); c.moveTo(-r * 0.62, hy - r * 0.32); c.bezierCurveTo(-r * 0.7, hy - r * 0.95, r * 0.7, hy - r * 0.95, r * 0.62, hy - r * 0.32); c.closePath(); c.fill(); c.strokeStyle = '#0B1648'; c.lineWidth = 2.4; c.stroke();
    c.fillStyle = '#0B1020'; c.beginPath(); c.ellipse(0, hy - r * 0.3, r * 0.72, r * 0.15, 0, 0, Math.PI); c.fill();
    c.fillStyle = GOLD; rr(c, -r * 0.63, hy - r * 0.46, r * 1.26, r * 0.12, 3); c.fill();
    c.fillStyle = GOLD; c.strokeStyle = '#8A6A22'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, hy - r * 0.9); c.lineTo(r * 0.2, hy - r * 0.62); c.lineTo(0, hy - r * 0.5); c.lineTo(-r * 0.2, hy - r * 0.62); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#FAF6EE'; rr(c, -r * 0.09, hy - r * 0.7, r * 0.18, r * 0.12, 1.5); c.fill();
    c.fillStyle = '#DC2626'; rr(c, -r * 0.09, hy - r * 0.66, r * 0.18, r * 0.03, 1); c.fill();
  }

  /* ------------------------------------------------------------- DOUTOR */
  function doutor(c, r, P) {
    c.lineJoin = 'round'; c.lineCap = 'round';
    // corpo esférico de vidro perolado
    const g = P ? [[0, '#FFF4EC'], [0.45, '#FFC9B0'], [1, '#E57E5E']] : [[0, '#FFFFFF'], [0.5, '#F4EEDF'], [1, '#D6B56A']];
    c.fillStyle = rg(c, -r * 0.35, -r * 0.42, r * 0.06, 0, 0, r * 1.05, g); c.beginPath(); c.arc(0, 0, r * 1.02, 0, TAU); c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 5; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, 0, r * 0.88, 3.5, 4.6); c.stroke();
    if (P) { c.strokeStyle = 'rgba(138,58,30,.6)'; c.lineWidth = 1.8; [[0.5, -0.8, 0.7, -0.45, 0.58, -0.3], [-0.75, -0.55, -0.55, -0.4, -0.62, -0.2], [0.7, 0.35, 0.52, 0.5, 0.6, 0.68]].forEach(p => { c.beginPath(); c.moveTo(p[0] * r, p[1] * r); c.lineTo(p[2] * r, p[3] * r); c.lineTo(p[4] * r, p[5] * r); c.stroke(); }); }
    // faixa + espelho frontal
    c.strokeStyle = '#6B4E1A'; c.lineWidth = r * 0.1; c.beginPath(); c.arc(0, 0, r * 0.96, -2.45, -0.7); c.stroke();
    c.fillStyle = lg(c, -r * 0.2, -r * 1.08, r * 0.2, -r * 0.72, [[0, '#FFFFFF'], [0.5, '#B7C6DA'], [1, '#6F8098']]); c.strokeStyle = GOLD; c.lineWidth = 3.6; ell(c, 0, -r * 0.84, r * 0.3, r * 0.3); c.fill(); c.stroke();
    c.fillStyle = '#2B2418'; ell(c, 0, -r * 0.84, r * 0.07, r * 0.07); c.fill();
    // olhos com pálpebras
    [-1, 1].forEach(s => {
      c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = 2; ell(c, s * r * 0.32, -r * 0.2, r * 0.17, r * 0.17); c.fill(); c.stroke();
    });
    // máscara (fase 1) ou sorriso de presas (fase 2)
    if (!P) {
      c.fillStyle = '#9ED8D2'; c.strokeStyle = '#4C9690'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-r * 0.62, r * 0.02); c.quadraticCurveTo(0, r * 0.14, r * 0.62, r * 0.02); c.quadraticCurveTo(r * 0.5, r * 0.62, 0, r * 0.7); c.quadraticCurveTo(-r * 0.5, r * 0.62, -r * 0.62, r * 0.02); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.6; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-r * 0.5, r * (0.18 + i * 0.14)); c.quadraticCurveTo(0, r * (0.3 + i * 0.14), r * 0.5, r * (0.18 + i * 0.14)); c.stroke(); }
      c.strokeStyle = '#4C9690'; c.lineWidth = 1.6; [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * r * 0.62, r * 0.02); c.quadraticCurveTo(s * r * 0.92, r * 0.0, s * r * 0.9, -r * 0.2); c.stroke(); });
    } else {
      c.fillStyle = '#3A0E10'; c.strokeStyle = '#1B0608'; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(-r * 0.55, r * 0.12); c.quadraticCurveTo(0, r * 0.72, r * 0.55, r * 0.12); c.quadraticCurveTo(0, r * 0.3, -r * 0.55, r * 0.12); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#FFFFFF'; for (let i = -3; i <= 3; i++) { const x = i * r * 0.15; c.beginPath(); c.moveTo(x - r * 0.05, r * (0.2 + 0.0 * Math.abs(i))); c.lineTo(x, r * (0.34 + (Math.abs(i) === 3 ? 0 : (i % 2 ? 0.07 : 0.0)))); c.lineTo(x + r * 0.05, r * 0.2); c.closePath(); c.fill(); }
    }
    // estetoscópio
    c.strokeStyle = '#1A1A22'; c.lineWidth = r * 0.075;
    c.beginPath(); c.moveTo(-r * 0.92, -r * 0.1); c.bezierCurveTo(-r * 1.0, r * 0.9, -r * 0.3, r * 1.05, 0, r * 0.95); c.bezierCurveTo(r * 0.3, r * 1.05, r * 1.0, r * 0.9, r * 0.92, -r * 0.1); c.stroke();
    c.strokeStyle = '#555563'; c.lineWidth = r * 0.025; c.beginPath(); c.moveTo(-r * 0.92, -r * 0.1); c.bezierCurveTo(-r * 1.0, r * 0.9, -r * 0.3, r * 1.05, 0, r * 0.95); c.stroke();
    c.fillStyle = lg(c, -r * 0.16, r * 0.8, r * 0.16, r * 1.1, [[0, '#FFE49A'], [1, '#B98A22']]); c.strokeStyle = '#6B4E1A'; c.lineWidth = 2; ell(c, 0, r * 1.02, r * 0.17, r * 0.17); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.5)'; ell(c, -r * 0.06, r * 0.96, r * 0.05, r * 0.04); c.fill();
  }
  function thermo(c, r, P) {
    const L = r * 1.85;
    // vidro
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.fillStyle = 'rgba(235,248,255,.88)'; c.strokeStyle = GOLD; c.lineWidth = 3;
    rr(c, -L, -r * 0.12, L * 1.62, r * 0.24, r * 0.12); c.fill(); c.stroke();
    // graduação
    c.strokeStyle = 'rgba(80,60,20,.55)'; c.lineWidth = 1.4;
    for (let i = 0; i < 9; i++) { const x = -L * 0.8 + i * L * 0.16; c.beginPath(); c.moveTo(x, -r * 0.12); c.lineTo(x, -r * (i % 2 ? 0.05 : 0.01)); c.stroke(); }
    // mercúrio
    const lvl = P ? 1.38 : 0.95;
    c.fillStyle = '#E11D2E'; rr(c, -L * 0.1 + L * 0.28 - L * lvl * 0.6, -r * 0.045, L * lvl * 0.6 + L * 0.82 * 0.0 + 0, r * 0.09, 3);
    c.fillStyle = lg(c, 0, -r * 0.05, 0, r * 0.05, [[0, '#FF6B6B'], [1, '#B91C2C']]);
    rr(c, L * 0.62 - L * lvl, -r * 0.05, L * lvl, r * 0.1, 3); c.fill();
    // bulbo
    c.fillStyle = rg(c, L * 0.72 - r * 0.07, -r * 0.07, 1, L * 0.76, 0, r * 0.26, [[0, '#FF8A8A'], [1, '#C21D2C']]); c.strokeStyle = GOLD; c.lineWidth = 3; ell(c, L * 0.78, 0, r * 0.26, r * 0.26); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.7)'; rr(c, -L * 0.9, -r * 0.085, L * 1.3, 2.2, 1); c.fill();
  }

  /* ---------------------------------------------------------------- bake */
  function bake(S) {
    if (BS.ready && Math.abs(S - BS.S) / BS.S < 0.03) return;
    const t0 = performance.now(); BS.spr = {}; BS.bytes = 0;
    const cell = Math.ceil(HALF * 2 * R0 * S);
    const mk = (name, fn, P) => {
      const cv = document.createElement('canvas'); cv.width = cv.height = cell; const c = cv.getContext('2d');
      c.setTransform(S, 0, 0, S, cell / 2, cell / 2); fn(c, R0, P);
      BS.spr[name] = cv; BS.bytes += cell * cell * 4;
    };
    mk('ciclone1', ciclone, false); mk('ciclone2', ciclone, true);
    mk('cicloneG1', cicloneGlass, false); mk('cicloneG2', cicloneGlass, true);
    mk('barao1', barao, false); mk('barao2', barao, true);
    mk('doutor1', doutor, false); mk('doutor2', doutor, true);
    mk('thermo1', thermo, false); mk('thermo2', thermo, true);
    BS.S = S; BS.cell = cell; BS.ready = true; BS.bakeMs = performance.now() - t0;
    BossSprites.ready = true;
  }
  function blit(ctx, name, flash) {
    const cv = BS.spr[name], w = cv.width / BS.S;
    ctx.drawImage(cv, -w / 2, -w / 2, w, w);
    if (flash) { const o = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.85; ctx.drawImage(cv, -w / 2, -w / 2, w, w); ctx.drawImage(cv, -w / 2, -w / 2, w, w); ctx.globalAlpha = 1; ctx.globalCompositeOperation = o; }
  }

  /* ------------------------------------------------------------ telégrafos */
  function coneTelegraph(ctx, r, aim, charge, t) {
    const len = 300, half = 0.36;
    ctx.save(); ctx.rotate(aim);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, len, -half, half); ctx.closePath();
    ctx.fillStyle = rg(ctx, 0, 0, r, 0, 0, len, [[0, charge ? 'rgba(255,70,60,.38)' : 'rgba(255,90,80,.26)'], [1, 'rgba(255,90,80,.04)']]); ctx.fill();
    ctx.save(); ctx.clip();
    // fios de poeira sendo sugados (espirais convergindo ao bocal)
    ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      const u = ((i * 0.0625 + t * (charge ? 0.9 : 0.6)) % 1), rad = len * (1 - u) + r * 0.6;
      const a = (((i * 7) % 16) / 16 - 0.5) * 2 * half * (0.55 + 0.45 * (1 - u)) + Math.sin(t * 6 + i) * 0.03;
      const x = Math.cos(a) * rad, y = Math.sin(a) * rad, l = 14 + 22 * (1 - u);
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(250,204,21,' + (0.75 * (1 - u * 0.4)) + ')' : 'rgba(255,245,235,' + (0.7 * (1 - u * 0.4)) + ')';
      ctx.lineWidth = 2.6 - u; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke();
    }
    ctx.strokeStyle = '#FFFBEB'; ctx.lineWidth = 2.6; ctx.lineJoin = 'round';
    for (let k = 0; k < 3; k++) { const ar = ((k * 90 + 300 - ((t * 140) % 270)) + 270) % 270 + 20; ctx.globalAlpha = Math.min(1, ar / 120); ctx.beginPath(); ctx.moveTo(ar + 11, -11); ctx.lineTo(ar - 5, 0); ctx.lineTo(ar + 11, 11); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.restore();
    ctx.strokeStyle = 'rgba(255,94,91,.95)'; ctx.lineWidth = 2.6; ctx.setLineDash([10, 6]);
    ctx.beginPath(); ctx.moveTo(Math.cos(-half) * r, Math.sin(-half) * r); ctx.lineTo(Math.cos(-half) * len, Math.sin(-half) * len); ctx.moveTo(Math.cos(half) * r, Math.sin(half) * r); ctx.lineTo(Math.cos(half) * len, Math.sin(half) * len); ctx.arc(0, 0, len, half, -half, true);
    ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  }
  function burstTelegraph(ctx, r, t) {
    const pr = r + 24 + Math.sin(t * 20) * 4;
    ctx.save();
    ctx.fillStyle = rg(ctx, 0, 0, r, 0, 0, pr + 12, [[0, 'rgba(255,90,80,0)'], [1, 'rgba(255,90,80,.28)']]); ctx.beginPath(); ctx.arc(0, 0, pr + 12, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,94,91,.9)'; ctx.lineWidth = 3.5; ctx.setLineDash([12, 8]); ctx.lineDashOffset = -t * 40; ctx.beginPath(); ctx.arc(0, 0, pr, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#FACC15'; ctx.strokeStyle = '#7A4A00'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t * 1.4; ctx.save(); ctx.translate(Math.cos(a) * (pr + 4), Math.sin(a) * (pr + 4)); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-4, 5.5); ctx.lineTo(-4, -5.5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.restore();
  }
  function laneTelegraph(ctx, r, ang, t) {
    const W = r * 1.4, L = 310;
    ctx.save(); ctx.rotate(ang);
    ctx.fillStyle = lg(ctx, 0, 0, L, 0, [[0, 'rgba(255,80,70,.30)'], [1, 'rgba(255,80,70,.06)']]); ctx.fillRect(0, -W / 2, L, W);
    ctx.save(); ctx.beginPath(); ctx.rect(0, -W / 2, L, W); ctx.clip();
    const sh = (t * 200) % 34;
    for (let x = -34 + sh; x < L + 34; x += 34) {
      ctx.fillStyle = 'rgba(250,204,21,' + (0.55 * (1 - Math.max(0, x) / (L * 1.2))) + ')';
      ctx.beginPath(); ctx.moveTo(x, -W * 0.36); ctx.lineTo(x + 18, 0); ctx.lineTo(x, W * 0.36); ctx.lineTo(x + 8, W * 0.36); ctx.lineTo(x + 26, 0); ctx.lineTo(x + 8, -W * 0.36); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,94,91,.9)'; ctx.setLineDash([10, 6]); ctx.lineWidth = 2.5; ctx.strokeRect(0, -W / 2, L, W); ctx.setLineDash([]);
    ctx.fillStyle = '#FF5E5B'; ctx.beginPath(); ctx.moveTo(L + 18, 0); ctx.lineTo(L - 4, -12); ctx.lineTo(L - 4, 12); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function phaseRing(ctx, r, t) {
    const rad = r + 14 + Math.sin(t * 12) * 3;
    ctx.save(); ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t * 1.8; ctx.strokeStyle = i % 2 ? 'rgba(255,94,91,.85)' : 'rgba(250,180,60,.9)'; ctx.beginPath(); ctx.arc(0, 0, rad, a, a + 0.75); ctx.stroke(); }
    ctx.restore();
  }

  /* ------------------------------------------------------------- desenho */
  function pupils(ctx, ox, oy, sep, sz, ang, mon) {
    const lx = Math.cos(ang) * sz * 0.38, ly = Math.sin(ang) * sz * 0.34;
    ctx.fillStyle = INK;
    [-1, 1].forEach(s => { ell(ctx, ox + s * sep + lx, oy + ly, sz * 0.62, sz * 0.72); ctx.fill(); });
    ctx.fillStyle = '#FFFFFF';
    [-1, 1].forEach(s => { ell(ctx, ox + s * sep + lx - sz * 0.2, oy + ly - sz * 0.24, sz * 0.18, sz * 0.18); ctx.fill(); });
  }
  function draw(ctx, b, time) {
    if (!BS.ready || !BS.spr[b.bossType + '1']) return false;
    const P = b.phase >= 2 ? 2 : 1, k = (b.r || R0) / R0, t = time;
    const flash = b.flashTimer > 0, state = b.state;
    const aim = b.telegraphAngle !== undefined ? b.telegraphAngle : Math.atan2(b.vy || 0, b.vx || 1);
    ctx.save(); ctx.translate(b.x, b.y);
    // sombra
    ctx.fillStyle = rg(ctx, 0, b.r * 0.85, 0, 0, b.r * 0.85, b.r * 1.4, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
    ell(ctx, 0, b.r * 0.85, b.r * 1.4, b.r * 0.55); ctx.fill();
    if (b.phase >= 2) phaseRing(ctx, b.r, t);
    if (b.bossType === 'ciclone' && ((state === 'windup' && b.nextAttack !== 'burst') || state === 'charge')) coneTelegraph(ctx, b.r, aim, state === 'charge', t);
    else if (state === 'windup' && b.nextAttack === 'burst') burstTelegraph(ctx, b.r, t);
    else if (state === 'windup' && b.telegraphAngle !== undefined) laneTelegraph(ctx, b.r, b.telegraphAngle, t);
    ctx.scale(k, k); const r = R0;
    if (b.bossType === 'ciclone') {
      const spd = P === 2 ? 12 : 7;
      ctx.save(); ctx.rotate(aim);
      blit(ctx, 'ciclone' + P, flash);
      // rolo da escova (listras que correm)
      ctx.save(); ctx.beginPath(); ctx.rect(r * 1.22, -r * 0.7, r * 0.26, r * 1.4); ctx.clip();
      const off = (t * spd * 3) % (r * 0.2);
      for (let y = -r * 0.9 - r * 0.2 + off; y < r * 0.8; y += r * 0.2) { ctx.fillStyle = Math.round((y + r) / (r * 0.2)) % 2 ? '#F2EBDD' : '#DC2626'; ctx.fillRect(r * 1.22, y, r * 0.26, r * 0.1); }
      ctx.restore();
      // interior da cúpula: lâminas + poeira em espiral
      const cx = -r * 0.14, dr = r * 0.54;
      ctx.save(); ctx.beginPath(); ctx.arc(cx, 0, dr, 0, TAU); ctx.clip();
      ctx.fillStyle = rg(ctx, cx, 0, 2, cx, 0, dr, [[0, P === 2 ? 'rgba(255,70,50,.55)' : 'rgba(90,180,255,.45)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(cx - dr, -dr, dr * 2, dr * 2);
      ctx.strokeStyle = P === 2 ? '#FFB4A0' : '#BFE6FF'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const a = t * spd + i * Math.PI / 2; ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx + Math.cos(a) * dr * 0.86, Math.sin(a) * dr * 0.86); ctx.stroke(); }
      for (let i = 0; i < 18; i++) { const u = (i / 18 + t * 0.35) % 1, a = -t * 5 + i * 2.1 + u * 5, rad = dr * (0.12 + 0.8 * u); ctx.fillStyle = i % 3 ? '#D8CFC2' : '#8E849C'; ctx.globalAlpha = 0.9 - u * 0.4; ell(ctx, cx + Math.cos(a) * rad, Math.sin(a) * rad, 2.2 - u * 0.6, 2.2 - u * 0.6); ctx.fill(); }
      ctx.globalAlpha = 1; ctx.fillStyle = P === 2 ? '#FF5E5B' : '#38BDF8'; ell(ctx, cx, 0, 6, 6); ctx.fill();
      ctx.restore();
      blit(ctx, 'cicloneG' + P, false);
      // brilho dos olhos
      const gl = 0.5 + 0.5 * Math.sin(t * (P === 2 ? 9 : 4));
      [-1, 1].forEach(s => { ctx.fillStyle = rg(ctx, r * 0.62, s * r * 0.24, 0, r * 0.62, s * r * 0.24, r * 0.34, [[0, 'rgba(255,80,60,' + (0.4 * gl) + ')'], [1, 'rgba(255,80,60,0)']]); ctx.beginPath(); ctx.arc(r * 0.62, s * r * 0.24, r * 0.34, 0, TAU); ctx.fill(); });
      ctx.restore();
    } else if (b.bossType === 'barao') {
      const bob = Math.sin(t * 3) * 1.6, sq = Math.sin(t * 3 + 1) * 0.015;
      ctx.translate(0, bob); ctx.scale(1 + sq, 1 - sq);
      blit(ctx, 'barao' + P, flash);
      const ay = Math.atan2(Math.sin(aim), Math.cos(aim)), hy = -r * 0.62;
      pupils(ctx, 0, hy - r * 0.02, r * 0.27, r * 0.13, ay);
      const gl = (t * 0.6) % 1;
      if (gl < 0.3) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.9 * Math.sin(gl / 0.3 * Math.PI)) + ')'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(r * 0.27, hy - r * 0.02, r * 0.17, -2.6, -1.9); ctx.stroke(); }
      if (P === 2) for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i * 0.25) % 1, s = i % 2 ? 1 : -1; ctx.fillStyle = 'rgba(255,255,255,' + (0.6 * (1 - u)) + ')'; ell(ctx, s * (r * 0.66 + u * r * 0.18), hy - r * 0.05 - u * r * 0.7, 3 + u * 5, 3 + u * 5); ctx.fill(); }
    } else {
      const bob = Math.sin(t * 2.4) * 1.8; ctx.translate(0, bob);
      const spin = t * (P === 2 ? 3.2 : 1.6);
      ctx.save(); ctx.rotate(spin); blit(ctx, 'thermo' + P, flash); ctx.rotate(Math.PI); blit(ctx, 'thermo' + P, flash); ctx.restore();
      blit(ctx, 'doutor' + P, flash);
      const ay = Math.atan2(Math.sin(aim), Math.cos(aim));
      pupils(ctx, 0, -r * 0.2, r * 0.32, r * 0.14, ay);
      // pálpebras pesadas
      ctx.fillStyle = P === 2 ? '#E8896C' : '#E9DFC6'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      [-1, 1].forEach(s => { ctx.beginPath(); ctx.ellipse(s * r * 0.32, -r * 0.2, r * 0.18, r * 0.19, 0, Math.PI * (P === 2 ? 1.1 : 1.0), Math.PI * (P === 2 ? 1.9 : 2.0)); ctx.closePath(); ctx.fill(); ctx.stroke(); });
      // brilho do espelho
      const g = (t * 0.7) % 1; ctx.save(); ctx.beginPath(); ctx.arc(0, -r * 0.84, r * 0.28, 0, TAU); ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.translate(-r * 0.4 + g * r * 0.9, -r * 0.84); ctx.rotate(0.6); ctx.fillRect(-3, -r * 0.4, 6, r * 0.8); ctx.restore();
    }
    ctx.restore();
    return true;
  }

  /* ------------------------------------------------------------- projéteis */
  function drawBoleto(ctx, pr, t) {
    ctx.rotate(t * 5 + (pr.x + pr.y) * 0.02);
    const w = 20, h = 13;
    ctx.fillStyle = 'rgba(0,0,0,.25)'; rr(ctx, -w / 2 + 1.5, -h / 2 + 2, w, h, 2); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, -h / 2, 0, h / 2, [[0, '#FFFFFF'], [1, '#EADFC8']]); rr(ctx, -w / 2, -h / 2, w, h, 2); ctx.fill();
    // borda aérea listrada
    ctx.save(); rr(ctx, -w / 2, -h / 2, w, h, 2); ctx.clip();
    for (let i = -w; i < w * 2; i += 6) { ctx.fillStyle = (i / 6) % 2 ? '#2F5FD0' : '#E5383B'; ctx.beginPath(); ctx.moveTo(-w / 2 + i, -h / 2); ctx.lineTo(-w / 2 + i + 3, -h / 2); ctx.lineTo(-w / 2 + i - 1, -h / 2 + 2.2); ctx.lineTo(-w / 2 + i - 4, -h / 2 + 2.2); ctx.fill(); ctx.beginPath(); ctx.moveTo(-w / 2 + i, h / 2); ctx.lineTo(-w / 2 + i + 3, h / 2); ctx.lineTo(-w / 2 + i - 1, h / 2 - 2.2); ctx.lineTo(-w / 2 + i - 4, h / 2 - 2.2); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = '#B7AA93'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-w / 2 + 1, -h / 2 + 1); ctx.lineTo(0, 1); ctx.lineTo(w / 2 - 1, -h / 2 + 1); ctx.stroke();
    ctx.fillStyle = '#DC2626'; ctx.beginPath(); ctx.arc(w / 2 - 4.2, -h / 2 + 4.6, 2.9, 0, TAU); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(w / 2 - 4.7, -h / 2 + 2.9, 1, 2.2); ctx.fillRect(w / 2 - 4.7, -h / 2 + 5.6, 1, 1);
    ctx.fillStyle = '#8B8478'; ctx.fillRect(-w / 2 + 3, 0.6, 7, 1.2); ctx.fillRect(-w / 2 + 3, 2.6, 5, 1.2);
  }
  function drawBossShot(ctx, pr, t) {
    const r = pr.r, a = Math.atan2(pr.vy || 0, pr.vx || 1);
    ctx.rotate(a);
    // cauda
    ctx.fillStyle = lg(ctx, 0, 0, -r * 4.4, 0, [[0, 'rgba(255,120,60,.75)'], [1, 'rgba(255,60,40,0)']]);
    ctx.beginPath(); ctx.moveTo(0, -r * 1.05); ctx.quadraticCurveTo(-r * 2.2, -r * 0.7 + Math.sin(t * 30) * 2, -r * 4.4, 0); ctx.quadraticCurveTo(-r * 2.2, r * 0.7 - Math.sin(t * 30) * 2, 0, r * 1.05); ctx.closePath(); ctx.fill();
    // halo
    ctx.fillStyle = rg(ctx, 0, 0, r * 0.4, 0, 0, r * 2.1, [[0, 'rgba(255,120,70,.55)'], [1, 'rgba(255,60,40,0)']]); ctx.beginPath(); ctx.arc(0, 0, r * 2.1, 0, TAU); ctx.fill();
    // espinhos
    ctx.save(); ctx.rotate(t * 8);
    ctx.fillStyle = '#FF4B3A'; ctx.strokeStyle = '#FFF1E0'; ctx.lineWidth = 1.2; ctx.beginPath();
    for (let k = 0; k < 12; k++) { const aa = k * TAU / 12, rr_ = k % 2 ? r * 0.95 : r * 1.55; ctx.lineTo(Math.cos(aa) * rr_, Math.sin(aa) * rr_); }
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.fillStyle = rg(ctx, -r * 0.2, -r * 0.2, 0, 0, 0, r * 0.9, [[0, '#FFFFFF'], [0.5, '#FFE066'], [1, '#FF8A3D']]); ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, TAU); ctx.fill();
  }

  /* ------------------------------------------------ partículas de morte */
  const rnd = (a, b) => a + Math.random() * (b - a);
  const PAL = {
    poeira: ['#8E849C', '#B9B1C6', '#6F6580'],
    roomba: ['#1F2937', '#38BDF8', '#475569'],
    carteiro: ['#FAF6EE', '#2F5FD0', '#E5383B', '#EADFC8'],
    chinelo: ['#34D399', '#16A34A', '#86EFAC'],
    secador: ['#E0F2FE', '#BAE6FD', '#FFFFFF'],
    gato: ['#F59E42', '#E07B1F', '#FFF1DC', '#C45E10']
  };
  function deathFX(e) {
    const type = e.type, pal = PAL[type] || ['#DCD3C4'], out = [], k = e.elite ? 1.5 : 1;
    const P = (o) => { out.push(Object.assign({ x: e.x, y: e.y, shape: 'circle', rot: 0, vr: 0, drag: 0 }, o)); };
    const pick = () => pal[(Math.random() * pal.length) | 0];
    const n = Math.round(8 * k), dir = () => { const a = Math.random() * TAU, s = rnd(50, 150); return [Math.cos(a) * s, Math.sin(a) * s]; };
    for (let i = 0; i < n; i++) {
      const v = dir();
      if (type === 'poeira') P({ vx: v[0] * 0.6, vy: v[1] * 0.6, r: rnd(3.5, 7), color: pick(), life: 0.55, maxLife: 0.55, drag: 2.2, grow: 1.1 });
      else if (type === 'roomba') { if (i % 3 === 0) P({ vx: v[0] * 1.4, vy: v[1] * 1.4, r: 2, color: '#FDE68A', life: 0.26, maxLife: 0.26, shape: 'spark', rot: Math.atan2(v[1], v[0]) }); else P({ vx: v[0], vy: v[1], r: rnd(2.6, 4.4), color: pick(), life: 0.4, maxLife: 0.4, shape: 'rect', rot: Math.random() * TAU, vr: rnd(-12, 12) }); }
      else if (type === 'carteiro') P({ vx: v[0] * 0.8, vy: v[1] * 0.8 - 30, r: rnd(3, 4.4), color: pick(), life: 0.7, maxLife: 0.7, shape: 'rect', rot: Math.random() * TAU, vr: rnd(-9, 9), drag: 1.4 });
      else if (type === 'chinelo') P({ vx: v[0], vy: v[1], r: rnd(3, 5.2), color: pick(), life: 0.42, maxLife: 0.42, shape: 'rect', rot: Math.random() * TAU, vr: rnd(-10, 10) });
      else if (type === 'secador') P({ vx: v[0] * 0.9, vy: v[1] * 0.9, r: rnd(3, 6.5), color: pick(), life: 0.5, maxLife: 0.5, drag: 2.6, grow: 0.9 });
      else if (type === 'gato') P({ vx: v[0] * 0.8, vy: v[1] * 0.8, r: rnd(2.4, 3.8), color: pick(), life: 0.6, maxLife: 0.6, shape: 'tuft', rot: Math.random() * TAU, vr: rnd(-6, 6), drag: 1.8 });
      else P({ vx: v[0], vy: v[1], r: rnd(2.5, 5), color: '#DCD3C4', life: 0.32, maxLife: 0.32 });
    }
    if (e.elite) for (let i = 0; i < 5; i++) { const a = Math.random() * TAU, s = rnd(110, 210); P({ vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: 2.4, color: '#F2B84B', life: 0.4, maxLife: 0.4, shape: 'spark', rot: a }); }
    return out;
  }
  function drawParticle(ctx, pt) {
    const al = Math.max(0, pt.life / pt.maxLife);
    ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = pt.color; ctx.strokeStyle = pt.color;
    const s = pt.shape;
    if (!s || s === 'circle') { const rad = pt.grow ? pt.r * (1 + (1 - al) * pt.grow) : pt.r; ctx.beginPath(); ctx.arc(pt.x, pt.y, rad, 0, TAU); ctx.fill(); }
    else if (s === 'rect') { ctx.translate(pt.x, pt.y); ctx.rotate(pt.rot); ctx.fillRect(-pt.r * 0.9, -pt.r * 0.5, pt.r * 1.8, pt.r); }
    else if (s === 'tuft') { ctx.translate(pt.x, pt.y); ctx.rotate(pt.rot); ctx.beginPath(); ctx.ellipse(0, 0, pt.r * 1.7, pt.r * 0.6, 0, 0, TAU); ctx.fill(); }
    else if (s === 'spark') { ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(pt.x, pt.y); ctx.lineTo(pt.x - Math.cos(pt.rot) * pt.r * 4, pt.y - Math.sin(pt.rot) * pt.r * 4); ctx.stroke(); }
    ctx.restore();
  }
  function stepParticle(pt, dt) {
    if (pt.drag) { const f = Math.max(0, 1 - pt.drag * dt); pt.vx *= f; pt.vy *= f; }
    if (pt.vr) pt.rot += pt.vr * dt;
  }

  const BossSprites = { ready: false, bake, draw, drawBoleto, drawBossShot, deathFX, drawParticle, stepParticle, state: BS, R0 };
  global.BossSprites = BossSprites;
})(typeof window !== 'undefined' ? window : globalThis);
