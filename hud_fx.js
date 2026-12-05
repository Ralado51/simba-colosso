/* ==========================================================================
   HudFX — HUD remodelado de "SIMBA: Colosso de 1,2 kg".
   Troca os emojis do HUD por ícones procedurais (Canvas2D -> dataURL) e
   injeta um bloco de CSS com o novo visual (painéis, barras, botões,
   habilidades). Os ids/estrutura do DOM não mudam.

   API:  HudFX.icon(id) -> dataURL 64x64
         ids: coin trophy flame bone clock scale dash bolt aim mouse fire sound mute pause heart star paw
   Kill-switch: window.USE_HUD_FX = false (antes do load) -> não injeta nada.
   ========================================================================== */
(function (global) {
  'use strict';
  const TAU = Math.PI * 2, H = { ready: false }, CACHE = {};
  const lg = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(s => g.addColorStop(s[0], s[1])); return g; };
  const rg = (c, x0, y0, r0, x1, y1, r1, st) => { const g = c.createRadialGradient(x0, y0, r0, x1, y1, r1); st.forEach(s => g.addColorStop(s[0], s[1])); return g; };
  const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
  const star = (c, x, y, R, r, n, rot) => { c.beginPath(); for (let k = 0; k < n * 2; k++) { const a = rot + k * Math.PI / n, q = k % 2 ? r : R; k ? c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
  const shine = (c, x, y, rx, ry, a) => { c.fillStyle = 'rgba(255,255,255,' + (a || 0.55) + ')'; c.beginPath(); c.ellipse(x, y, rx, ry, -0.5, 0, TAU); c.fill(); };

  const DRAW = {
    coin(c) {
      circ(c, 0, 0, 27); c.fillStyle = '#8B5A12'; c.fill();
      circ(c, 0, 0, 24.5); c.fillStyle = lg(c, -16, -18, 16, 18, [[0, '#FFE58A'], [1, '#E0A21F']]); c.fill();
      circ(c, 0, 0, 17.5); c.strokeStyle = '#B97A14'; c.lineWidth = 2.6; c.stroke();
      c.fillStyle = '#B97A14'; c.beginPath(); c.roundRect(-3.4, -11, 6.8, 22, 3); c.fill();
      c.fillStyle = '#FFF3B0'; c.beginPath(); c.roundRect(-2, -10, 3, 14, 1.5); c.fill();
      shine(c, -11, -14, 7, 2.6, 0.7);
    },
    trophy(c) {
      c.fillStyle = '#8B5A12'; c.beginPath(); c.roundRect(-11, 18, 22, 8, 2.5); c.fill();
      c.fillStyle = lg(c, 0, 18, 0, 26, [[0, '#F2B84B'], [1, '#C98A18']]); c.beginPath(); c.roundRect(-9.5, 19, 19, 6, 2); c.fill();
      c.fillStyle = '#C98A18'; c.fillRect(-3.5, 8, 7, 11);
      c.strokeStyle = '#8B5A12'; c.lineWidth = 3; c.beginPath(); c.arc(-19, -9, 8, Math.PI * 0.5, Math.PI * 1.5); c.stroke(); c.beginPath(); c.arc(19, -9, 8, -Math.PI * 0.5, Math.PI * 0.5); c.stroke();
      c.beginPath(); c.moveTo(-17, -22); c.lineTo(17, -22); c.quadraticCurveTo(17, 10, 0, 12); c.quadraticCurveTo(-17, 10, -17, -22); c.closePath();
      c.fillStyle = '#8B5A12'; c.fill(); c.save(); c.translate(0, 0); c.scale(0.92, 0.94); c.fillStyle = lg(c, -14, -22, 14, 10, [[0, '#FFE58A'], [1, '#E0A21F']]); c.fill(); c.restore();
      c.fillStyle = '#B97A14'; star(c, 0, -8, 6.5, 2.8, 5, -Math.PI / 2); c.fill();
      shine(c, -8, -14, 2.4, 8, 0.6);
    },
    flame(c) {
      const f = (s, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, -28 * s + 2); c.bezierCurveTo(12 * s, -12 * s, 22 * s, -2 * s, 18 * s, 12 * s); c.bezierCurveTo(16 * s, 24 * s, 6 * s, 28 * s, 0, 28 * s); c.bezierCurveTo(-8 * s, 28 * s, -18 * s, 22 * s, -17 * s, 10 * s); c.bezierCurveTo(-16 * s, 2 * s, -8 * s, -2 * s, -9 * s, -12 * s); c.bezierCurveTo(-4 * s, -8 * s, -2 * s, -14 * s, 0, -28 * s + 2); c.fill(); };
      f(1, '#E8433B'); f(0.78, '#FB923C'); c.save(); c.translate(0, 5); f(0.46, '#FDE68A'); c.restore();
    },
    bone(c) {
      c.rotate(-0.7);
      const sh = () => { c.beginPath(); c.roundRect(-18, -5.5, 36, 11, 5); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(k => { c.moveTo(k[0] * 19 + 7, k[1] * 7); c.arc(k[0] * 19, k[1] * 7, 7, 0, TAU); }); };
      c.fillStyle = '#8C6B4A'; c.strokeStyle = '#8C6B4A'; c.lineWidth = 6; c.lineJoin = 'round'; sh(); c.stroke(); c.fill();
      c.fillStyle = lg(c, 0, -12, 0, 12, [[0, '#FFFFFF'], [1, '#E3D3B4']]); sh(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.roundRect(-14, -3.8, 28, 2.6, 1.3); c.fill();
    },
    clock(c) {
      circ(c, 0, 1, 24); c.fillStyle = '#2B3A67'; c.fill(); circ(c, 0, 1, 21); c.fillStyle = lg(c, 0, -20, 0, 22, [[0, '#F8FAFC'], [1, '#CBD5E1']]); c.fill();
      c.fillStyle = '#2B3A67'; c.fillRect(-3, -25, 6, 5);
      c.strokeStyle = '#2B3A67'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 1); c.lineTo(0, -12); c.moveTo(0, 1); c.lineTo(9, 7); c.stroke();
      c.fillStyle = '#E8433B'; circ(c, 0, 1, 2.4); c.fill();
    },
    scale(c) {
      c.fillStyle = '#6B7686'; c.beginPath(); c.roundRect(-24, 6, 48, 18, 6); c.fill();
      c.fillStyle = lg(c, 0, 6, 0, 24, [[0, '#E2E8F0'], [1, '#94A3B8']]); c.beginPath(); c.roundRect(-22, 7, 44, 15, 5); c.fill();
      c.fillStyle = '#F8FAFC'; c.beginPath(); c.arc(0, 0, 16, Math.PI, 0); c.lineTo(16, 8); c.lineTo(-16, 8); c.closePath(); c.fill(); c.strokeStyle = '#6B7686'; c.lineWidth = 2.4; c.stroke();
      c.strokeStyle = '#E8433B'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 4); c.lineTo(8, -8); c.stroke();
      c.strokeStyle = '#6B7686'; c.lineWidth = 1.6; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(Math.sin(k * 0.5) * 12, -Math.cos(k * 0.5) * 12 + 4); c.lineTo(Math.sin(k * 0.5) * 14.5, -Math.cos(k * 0.5) * 14.5 + 4); c.stroke(); }
    },
    dash(c) {
      c.lineCap = 'round';
      [[-22, -12, 3], [-26, 2, 4], [-22, 16, 3]].forEach(l => { c.strokeStyle = 'rgba(125,211,252,.8)'; c.lineWidth = l[2]; c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(l[0] + 18, l[1]); c.stroke(); });
      c.fillStyle = '#38BDF8'; c.strokeStyle = '#0B5E8A'; c.lineWidth = 3;
      c.beginPath(); c.ellipse(8, 6, 14, 12, 0, 0, TAU); c.fill(); c.stroke();
      [[-4, -14], [6, -19], [17, -14], [24, -5]].forEach(t => { c.beginPath(); c.ellipse(t[0] + 4, t[1] + 3, 5, 6.4, 0, 0, TAU); c.fill(); c.stroke(); });
      shine(c, 4, 1, 5, 2.2, 0.6);
    },
    bolt(c) {
      c.lineJoin = 'round';
      c.beginPath(); c.moveTo(6, -28); c.lineTo(-17, 4); c.lineTo(-3, 4); c.lineTo(-8, 28); c.lineTo(18, -6); c.lineTo(3, -6); c.closePath();
      c.fillStyle = '#B45309'; c.strokeStyle = '#B45309'; c.lineWidth = 6; c.stroke(); c.fillStyle = lg(c, 0, -28, 0, 28, [[0, '#FFF3B0'], [0.5, '#F2B84B'], [1, '#FF7A59']]); c.fill();
    },
    aim(c) {
      c.strokeStyle = '#34D399'; c.lineWidth = 4; c.lineCap = 'round'; circ(c, 0, 0, 17); c.stroke();
      [[0, -27, 0, -10], [0, 27, 0, 10], [-27, 0, -10, 0], [27, 0, 10, 0]].forEach(l => { c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); c.stroke(); });
      c.fillStyle = '#A7F3D0'; circ(c, 0, 0, 4.4); c.fill();
    },
    mouse(c) {
      c.fillStyle = '#475569'; c.beginPath(); c.roundRect(-14, -24, 28, 48, 14); c.fill();
      c.fillStyle = lg(c, 0, -24, 0, 24, [[0, '#E2E8F0'], [1, '#94A3B8']]); c.beginPath(); c.roundRect(-12, -22, 24, 44, 12); c.fill();
      c.strokeStyle = '#475569'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-12, -4); c.lineTo(12, -4); c.moveTo(0, -22); c.lineTo(0, -4); c.stroke();
      c.fillStyle = '#F2B84B'; c.beginPath(); c.roundRect(-2.4, -17, 4.8, 9, 2.4); c.fill();
    },
    fire(c) {
      c.lineCap = 'round';
      [[-14, 4.6, 1], [-2, 12.5, 0.8], [10, 19, 0.55]].forEach((q, i) => { c.strokeStyle = i === 0 ? '#FFE58A' : (i === 1 ? '#FB923C' : '#E8433B'); c.globalAlpha = q[2] * 0.5 + 0.5; c.lineWidth = 5.4 - i; c.beginPath(); c.arc(q[0], 0, q[1], -1.0, 1.0); c.stroke(); });
      c.globalAlpha = 1; c.fillStyle = '#FFFBEB'; circ(c, -20, 0, 4.4); c.fill();
    },
    sound(c) {
      c.fillStyle = '#E2E8F0'; c.beginPath(); c.moveTo(-24, -9); c.lineTo(-14, -9); c.lineTo(-2, -20); c.lineTo(-2, 20); c.lineTo(-14, 9); c.lineTo(-24, 9); c.closePath(); c.fill();
      c.strokeStyle = '#7DD3FC'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.arc(-4, 0, 11, -0.9, 0.9); c.stroke(); c.beginPath(); c.arc(-4, 0, 19, -0.9, 0.9); c.stroke();
    },
    mute(c) {
      c.fillStyle = '#94A3B8'; c.beginPath(); c.moveTo(-24, -9); c.lineTo(-14, -9); c.lineTo(-2, -20); c.lineTo(-2, 20); c.lineTo(-14, 9); c.lineTo(-24, 9); c.closePath(); c.fill();
      c.strokeStyle = '#F87171'; c.lineWidth = 4.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(6, -10); c.lineTo(24, 10); c.moveTo(24, -10); c.lineTo(6, 10); c.stroke();
    },
    pause(c) {
      c.fillStyle = '#E2E8F0'; c.beginPath(); c.roundRect(-16, -20, 11, 40, 4); c.fill(); c.beginPath(); c.roundRect(5, -20, 11, 40, 4); c.fill();
      c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-14, -17, 3, 30);
    },
    heart(c) {
      c.beginPath(); c.moveTo(0, 25); c.bezierCurveTo(-34, 2, -26, -24, -10, -22); c.bezierCurveTo(-3, -21, 0, -15, 0, -13); c.bezierCurveTo(0, -15, 3, -21, 10, -22); c.bezierCurveTo(26, -24, 34, 2, 0, 25); c.closePath();
      c.fillStyle = '#7A1E2B'; c.strokeStyle = '#7A1E2B'; c.lineWidth = 6; c.lineJoin = 'round'; c.stroke(); c.fillStyle = lg(c, 0, -22, 0, 25, [[0, '#FF8A8A'], [1, '#E03A4E']]); c.fill(); shine(c, -12, -9, 4.6, 2.2, 0.8);
    },
    star(c) {
      c.lineJoin = 'round'; star(c, 0, 1, 26, 11, 5, -Math.PI / 2); c.fillStyle = '#0B5E8A'; c.strokeStyle = '#0B5E8A'; c.lineWidth = 6; c.stroke();
      c.fillStyle = lg(c, 0, -25, 0, 25, [[0, '#BAE6FD'], [1, '#0EA5E9']]); c.fill();
    },
    paw(c) {
      c.fillStyle = '#FAF6EE'; c.strokeStyle = '#8C6B4A'; c.lineWidth = 3;
      c.beginPath(); c.ellipse(0, 9, 14, 11, 0, 0, TAU); c.fill(); c.stroke();
      [[-15, -6], [-5, -15], [6, -15], [16, -6]].forEach(t => { c.beginPath(); c.ellipse(t[0], t[1], 5.4, 6.8, 0, 0, TAU); c.fill(); c.stroke(); });
      c.fillStyle = '#F59BAA'; c.beginPath(); c.ellipse(0, 11, 7, 5.5, 0, 0, TAU); c.fill();
    }
  };

  H.icon = function (id) {
    if (CACHE[id]) return CACHE[id];
    const f = DRAW[id]; if (!f) return '';
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const c = cv.getContext('2d'); c.translate(32, 32); c.scale(0.8, 0.8);
    c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 5; c.shadowOffsetY = 2; f(c); c.restore();
    return (CACHE[id] = cv.toDataURL('image/png'));
  };

  H.install = function () {
    const ids = Object.keys(DRAW);
    let css = ':root{' + ids.map(i => '--hi-' + i + ':url(' + H.icon(i) + ')').join(';') + '}\n';
    css += ids.map(i => '[data-ico="' + i + '"]::before{background-image:var(--hi-' + i + ')}').join('\n') + '\n';
    css += `
/* ============ HUD FX ============ */
#hud [data-ico]::before{content:'';display:inline-block;width:18px;height:18px;flex:none;background-size:contain;background-repeat:no-repeat;background-position:center;vertical-align:-4px;margin-right:5px}
#hud .hud-btn[data-ico]::before{width:17px;height:17px;margin-right:0}
.hud-panel{background:linear-gradient(180deg,rgba(38,32,48,.92) 0%,rgba(20,17,26,.92) 100%);border:1px solid rgba(242,184,75,.28);box-shadow:0 10px 26px rgba(0,0,0,.42),inset 0 1px 0 rgba(255,255,255,.07)}
.hud-profile{gap:7px}
#hudPortrait{width:50px;height:50px;border-radius:50%;border:2px solid var(--gold);background:radial-gradient(circle at 50% 35%,#4A3E5E 0%,#282233 80%);box-shadow:0 0 0 3px rgba(20,17,26,.9),0 0 14px rgba(242,184,75,.35)}
.hud-char-name{font-size:14px;letter-spacing:.01em}
.hud-level-pill{background:linear-gradient(180deg,#FFD97A,#E0A21F);box-shadow:0 2px 0 #8B5A12,0 0 10px rgba(242,184,75,.4);border-radius:8px;padding:1px 8px}
.weight-badge{background:linear-gradient(180deg,rgba(242,184,75,.22),rgba(242,184,75,.08))}
.bar-track{height:18px;border:1px solid rgba(0,0,0,.55);background:linear-gradient(180deg,rgba(0,0,0,.55),rgba(255,255,255,.06));box-shadow:inset 0 2px 3px rgba(0,0,0,.5)}
.bar-track.bar-sm{height:9px}
.bar-track:not(.bar-sm)::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 calc(10% - 1px),rgba(0,0,0,.28) calc(10% - 1px) 10%);pointer-events:none;border-radius:inherit}
.bar-hp{background:linear-gradient(180deg,#FF9A97 0%,#E8433B 45%,#B8222D 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.45)}
.bar-xp{background:linear-gradient(180deg,#8BE1FF 0%,#0EA5E9 55%,#0B7DB3 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.45)}
#hudHpFill{position:relative}
#hudHpText,.bar-label{z-index:2}
.wave-pill{background:linear-gradient(180deg,rgba(38,32,48,.94),rgba(20,17,26,.94));border:1px solid rgba(242,184,75,.4);padding:6px 18px 9px;gap:14px}
.wave-tag{background:linear-gradient(180deg,#FFD97A,#E0A21F);color:#2A1B05;padding:1px 9px;border-radius:8px;box-shadow:0 2px 0 #8B5A12}
.wave-timer{font-size:15px;text-shadow:0 1px 2px #000}
.wave-progress{height:4px}
.stat-chip{background:linear-gradient(180deg,rgba(38,32,48,.92),rgba(20,17,26,.92));box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 4px 10px rgba(0,0,0,.3)}
.stat-chip.score-chip{color:#E5E7EB}
.hud-btn{background:linear-gradient(180deg,rgba(46,40,58,.92),rgba(24,20,31,.92));box-shadow:inset 0 1px 0 rgba(255,255,255,.07)}
.hud-btn.active{background:linear-gradient(180deg,rgba(52,211,153,.2),rgba(20,60,48,.6));box-shadow:0 0 10px rgba(52,211,153,.25),inset 0 1px 0 rgba(255,255,255,.1)}
#bossBar{background:linear-gradient(180deg,rgba(46,22,26,.95),rgba(20,12,16,.95));border:1px solid rgba(255,94,91,.7);box-shadow:0 10px 28px rgba(0,0,0,.5),0 0 18px rgba(232,69,66,.22)}
.boss-track{height:17px;border:1px solid rgba(0,0,0,.6);box-shadow:inset 0 2px 3px rgba(0,0,0,.5)}
.boss-fill{background:linear-gradient(180deg,#FF9A97 0%,#E8433B 50%,#A81F2A 100%)}
.hud-slots-panel{background:linear-gradient(180deg,rgba(38,32,48,.92),rgba(20,17,26,.92));border:1px solid rgba(242,184,75,.28);box-shadow:0 10px 26px rgba(0,0,0,.42),inset 0 1px 0 rgba(255,255,255,.07)}
.gear-slot{border-radius:10px;background:radial-gradient(circle at 50% 30%,rgba(255,255,255,.08),rgba(0,0,0,.28));box-shadow:inset 0 2px 4px rgba(0,0,0,.45)}
.gear-slot.filled{box-shadow:inset 0 2px 4px rgba(0,0,0,.35),0 0 8px rgba(242,184,75,.22)}
.gear-slot.evolved{box-shadow:0 0 12px rgba(255,150,70,.5),inset 0 0 8px rgba(255,214,120,.3)}
.hud-ability-btn{min-width:158px;position:relative;padding:8px 12px;background:linear-gradient(180deg,rgba(38,32,48,.94),rgba(20,17,26,.94));border-color:rgba(255,255,255,.14);box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 8px 20px rgba(0,0,0,.4)}
.hud-ability-btn.ready{border-color:var(--gold);box-shadow:0 0 18px rgba(242,184,75,.3),inset 0 1px 0 rgba(255,255,255,.1)}
.ability-head span:first-child{display:inline-flex;align-items:center}
.ability-head span:first-child::before{width:24px!important;height:24px!important;margin-right:7px!important;vertical-align:middle}
.ability-key{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);border-radius:6px;padding:0 6px;color:var(--ivory-soft)}
.ability-bar{height:9px;border:1px solid rgba(0,0,0,.55);background:rgba(0,0,0,.45);box-shadow:inset 0 2px 3px rgba(0,0,0,.5)}
.ability-fill-dash{background:linear-gradient(180deg,#9BE4FF,#0EA5E9);box-shadow:0 0 8px rgba(56,189,248,.5)}
.ability-fill-fury{background:linear-gradient(180deg,#FFE58A,#F2B84B 45%,#FF5E5B)}
#hud .stat-chip[data-ico]::before{width:20px;height:20px}
`;
    const st = document.createElement('style'); st.id = 'hud-fx-css'; st.textContent = css; document.head.appendChild(st);
  };

  H.ready = true;
  global.HudFX = H;
})(window);
