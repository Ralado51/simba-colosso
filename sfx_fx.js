/* SfxFX — novo conjunto de efeitos sonoros (WebAudio procedural, sem arquivos).
   SfxFX.play(audioEngine, nome, { pan:-1..1, vol:0..1.5, dur, combo, big })        */
(function (g) {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const R = (x, s) => x * (1 + (Math.random() * 2 - 1) * (s === undefined ? 0.05 : s));
  const N = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880, B5: 987.77, C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98, C7: 2093 };

  /* ---------- primitivas ---------- */
  function env(gn, t, atk, vol, d) {
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.linearRampToValueAtTime(vol, t + atk);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + atk + d);
  }
  // tom: f (Hz) -> o.to (glide), o.lp / o.bp(+q) filtro, o.am (Hz) tremolo, o.vib (Hz) vibrato, o.det
  function T(S, t, f, d, type, vol, o) {
    o = o || {}; const c = S.ctx, os = c.createOscillator(), gn = c.createGain();
    os.type = type; os.frequency.setValueAtTime(f, t);
    if (o.to) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + (o.glide || d));
    if (o.det) os.detune.value = o.det;
    let node = os;
    if (o.lp || o.bp || o.hp) {
      const fl = c.createBiquadFilter(); fl.type = o.lp ? 'lowpass' : (o.bp ? 'bandpass' : 'highpass');
      fl.frequency.setValueAtTime(o.lp || o.bp || o.hp, t); if (o.q) fl.Q.value = o.q;
      if (o.fto) fl.frequency.exponentialRampToValueAtTime(Math.max(30, o.fto), t + d);
      node.connect(fl); node = fl;
    }
    if (o.am) {
      const l = c.createOscillator(), lg = c.createGain(), am = c.createGain(), dp = o.amd || 0.5;
      l.frequency.value = o.am; lg.gain.value = dp; am.gain.value = 1 - dp; l.connect(lg); lg.connect(am.gain);
      node.connect(am); node = am; l.start(t); l.stop(t + d + 0.1);
    }
    if (o.vib) {
      const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vib; lg.gain.value = (o.vibd || 0.03) * f;
      l.connect(lg); lg.connect(os.frequency); l.start(t); l.stop(t + d + 0.1);
    }
    node.connect(gn); gn.connect(S.out);
    env(gn, t, o.atk || 0.006, vol, d);
    os.start(t); os.stop(t + d + (o.atk || 0.006) + 0.05);
  }
  // ruído filtrado: o.f -> o.to (varredura), o.ft tipo, o.q
  function Nz(S, t, d, vol, o) {
    o = o || {}; const c = S.ctx, src = c.createBufferSource(), gn = c.createGain(), fl = c.createBiquadFilter();
    src.buffer = S.nb; src.loop = true; src.playbackRate.value = o.rate || 1;
    fl.type = o.ft || 'bandpass'; fl.frequency.setValueAtTime(o.f || 1500, t); fl.Q.value = o.q || 0.9;
    if (o.to) fl.frequency.exponentialRampToValueAtTime(Math.max(30, o.to), t + d);
    let node = fl; src.connect(fl);
    if (o.am) {
      const l = c.createOscillator(), lg = c.createGain(), am = c.createGain(), dp = o.amd || 0.6;
      l.frequency.value = o.am; lg.gain.value = dp; am.gain.value = 1 - dp; l.connect(lg); lg.connect(am.gain);
      node.connect(am); node = am; l.start(t); l.stop(t + d + 0.1);
    }
    node.connect(gn); gn.connect(S.out);
    env(gn, t, o.atk || 0.004, vol, d);
    src.start(t, Math.random() * 0.5); src.stop(t + d + (o.atk || 0.004) + 0.05);
  }
  const bell = (S, t, f, d, vol) => { T(S, t, f, d, 'sine', vol); T(S, t, f * 2.01, d * 0.55, 'sine', vol * 0.35); T(S, t, f * 3.0, d * 0.25, 'sine', vol * 0.15); };
  const sparkle = (S, t, n, f0, step, vol) => { for (let i = 0; i < n; i++) T(S, t + i * step, f0 * Math.pow(1.122, (i * 3) % 12) * (1 + (i > 5 ? 1 : 0)), 0.09, 'sine', vol); };

  /* ---------- sons ---------- */
  const SND = {
    /* — Simba — */
    bark(S, t, o) {
      const auto = o.soft, b = R(auto ? 980 : 1020, 0.1), v = auto ? 0.075 : 0.15, d = auto ? 0.07 : 0.1;
      T(S, t, b * 0.7, d, 'sawtooth', v, { to: b * 1.35, glide: 0.03, bp: 1500, q: 2.2, atk: 0.004 });
      T(S, t + 0.025, b * 1.3, d * 0.8, 'sawtooth', v * 0.7, { to: b * 0.8, bp: 2700, q: 3, atk: 0.004 });
      Nz(S, t, 0.03, v * 0.5, { ft: 'highpass', f: 3500 });
    },
    barkCharged(S, t, o) {
      const b = R(560, 0.04);
      for (let i = 0; i < 2; i++) {
        const tt = t + i * 0.1;
        T(S, tt, b * 0.8, 0.14, 'sawtooth', 0.26, { to: b * 1.3, glide: 0.04, bp: 1100, q: 1.8 });
        T(S, tt + 0.01, b * 1.9, 0.12, 'sawtooth', 0.14, { to: b * 1.2, bp: 2300, q: 2.5 });
      }
      T(S, t, 150, 0.22, 'sine', 0.3, { to: 70 }); Nz(S, t, 0.1, 0.12, { ft: 'lowpass', f: 1500 });
    },
    dash(S, t, o) {
      Nz(S, t, 0.2, 0.2, { f: 600, to: 3200, q: 1.1, atk: 0.02 });
      T(S, t, 260, 0.16, 'sine', 0.08, { to: 880 });
    },
    dodge(S, t) {
      [N.G5, N.D6, N.G6].forEach((f, i) => bell(S, t + i * 0.05, f, 0.22, 0.12));
      Nz(S, t + 0.04, 0.25, 0.05, { ft: 'highpass', f: 6000 });
    },
    hurt(S, t) {
      T(S, t, 700, 0.26, 'triangle', 0.22, { to: 1500, glide: 0.07, vib: 28, vibd: 0.05, bp: 1800, q: 1.2 });
      T(S, t + 0.07, 1500, 0.2, 'triangle', 0.16, { to: 560, vib: 30, vibd: 0.04 });
      T(S, t, 110, 0.1, 'sine', 0.22, { to: 55 });
    },
    fury(S, t) {
      T(S, t, 110, 0.55, 'sawtooth', 0.14, { to: 520, lp: 300, fto: 5000 });
      Nz(S, t, 0.5, 0.12, { ft: 'highpass', f: 400, to: 7000, atk: 0.3 });
      [N.C4, N.G4, N.C5, N.E5, N.G5].forEach((f, i) => T(S, t + 0.5 + i * 0.012, f, 0.55, 'sawtooth', 0.09, { lp: 2600 }));
      T(S, t + 0.5, 60, 0.6, 'sine', 0.38, { to: 38 }); Nz(S, t + 0.5, 0.25, 0.2, { ft: 'lowpass', f: 1800, to: 200 });
    },
    furyEnd(S, t) { T(S, t, 600, 0.3, 'triangle', 0.1, { to: 140 }); },
    /* — combate — */
    hit(S, t, o) {
      const k = o.big ? 0.7 : 1;
      Nz(S, t, 0.05, 0.12, { f: R(1900, 0.2), q: 1.4 });
      T(S, t, R(250 * k, 0.12), 0.06, 'square', 0.06, { to: 120 * k, lp: 1800 });
    },
    crit(S, t) {
      Nz(S, t, 0.06, 0.14, { f: 2400, q: 1.2 }); T(S, t, 320, 0.07, 'square', 0.08, { to: 150, lp: 2200 });
      bell(S, t + 0.005, R(1568, 0.03), 0.16, 0.1);
    },
    killPoeira(S, t) { Nz(S, t, 0.16, 0.14, { ft: 'lowpass', f: 1100, to: 300 }); T(S, t, 420, 0.1, 'sine', 0.08, { to: 190 }); },
    killRoomba(S, t) { T(S, t, 720, 0.26, 'square', 0.07, { to: 110, lp: 2400, am: 40, amd: 0.5 }); T(S, t + 0.02, 1500, 0.06, 'square', 0.05); Nz(S, t, 0.08, 0.08, { f: 3000 }); },
    killMeia(S, t) { T(S, t, 800, 0.16, 'triangle', 0.1, { to: 1500, glide: 0.06 }); T(S, t + 0.06, 1500, 0.12, 'triangle', 0.08, { to: 520 }); Nz(S, t, 0.1, 0.07, { ft: 'lowpass', f: 900 }); },
    killChinelo(S, t) { Nz(S, t, 0.05, 0.22, { f: 2600, q: 1.2 }); T(S, t, 230, 0.09, 'sine', 0.2, { to: 80 }); },
    killSecador(S, t) { Nz(S, t, 0.3, 0.15, { f: 2200, to: 260, q: 0.8 }); T(S, t, 320, 0.26, 'sawtooth', 0.06, { to: 90, lp: 900 }); },
    killGato(S, t) { T(S, t, 520, 0.36, 'sawtooth', 0.22, { to: 440, bp: 1000, fto: 1900, q: 2.5, vib: 9, vibd: 0.04 }); T(S, t + 0.1, 900, 0.22, 'sawtooth', 0.14, { to: 420, bp: 1800, q: 2 }); },
    propBreak(S, t) {
      Nz(S, t, 0.14, 0.2, { ft: 'lowpass', f: 2600, to: 500 }); T(S, t, 190, 0.1, 'triangle', 0.18, { to: 100 });
      T(S, t + 0.03, 130, 0.09, 'triangle', 0.12, { to: 80 }); for (let i = 0; i < 3; i++) T(S, t + 0.05 + i * 0.035, R(2400, 0.3), 0.03, 'square', 0.03);
    },
    /* — coletáveis — */
    coin(S, t, o) {
      const p = Math.min(1.5, 1 + (o.combo || 1) * 0.02);
      bell(S, t, 1318.5 * p, 0.14, 0.1); bell(S, t + 0.05, 1760 * p, 0.18, 0.1);
    },
    xp(S, t, o) { const p = 1 + Math.min(0.6, (o.combo || 0) * 0.03); T(S, t, 1500 * p, 0.06, 'sine', 0.06, { to: 1950 * p }); },
    chest(S, t) {
      T(S, t, 110, 0.18, 'sawtooth', 0.08, { to: 190, lp: 600 }); Nz(S, t, 0.14, 0.08, { f: 900 });
      [N.C5, N.E5, N.G5, N.C6, N.E6].forEach((f, i) => bell(S, t + 0.2 + i * 0.06, f, 0.3, 0.1)); Nz(S, t + 0.3, 0.4, 0.05, { ft: 'highpass', f: 7000 });
    },
    /* — progressão / UI — */
    levelUp(S, t) {
      [N.G4, N.B4, N.D5, N.G5].forEach((f, i) => { T(S, t + i * 0.07, f, 0.28, 'triangle', 0.14); T(S, t + i * 0.07, f * 2, 0.2, 'square', 0.03, { lp: 3000 }); });
      [N.G5, N.B5, N.D6].forEach(f => bell(S, t + 0.3, f, 0.5, 0.08)); sparkle(S, t + 0.3, 6, 2400, 0.04, 0.03);
    },
    evo(S, t) {
      Nz(S, t, 0.5, 0.12, { f: 300, to: 6000, q: 0.8, atk: 0.3 });
      [N.C5, N.E5, N.G5, N.C6, N.E6, N.G6].forEach((f, i) => T(S, t + 0.1 + i * 0.06, f, 0.5, 'triangle', 0.13));
      [N.C4, N.G4, N.C5].forEach(f => { T(S, t + 0.5, f, 0.8, 'sawtooth', 0.06, { lp: 1800, det: -6 }); T(S, t + 0.5, f, 0.8, 'sawtooth', 0.06, { lp: 1800, det: 6 }); });
      sparkle(S, t + 0.5, 10, 2200, 0.05, 0.035); T(S, t + 0.5, 55, 0.5, 'sine', 0.28, { to: 40 });
    },
    buy(S, t) { Nz(S, t, 0.03, 0.1, { ft: 'highpass', f: 4000 }); bell(S, t + 0.03, N.G6, 0.35, 0.11); bell(S, t + 0.1, N.C7, 0.5, 0.11); },
    error(S, t) { for (let i = 0; i < 2; i++) T(S, t + i * 0.1, 190, 0.08, 'square', 0.09, { to: 140, lp: 900 }); },
    click(S, t) { T(S, t, 760, 0.035, 'sine', 0.08, { to: 620 }); Nz(S, t, 0.012, 0.05, { ft: 'highpass', f: 3500 }); },
    hover(S, t) { T(S, t, 540, 0.022, 'sine', 0.035); },
    tab(S, t) { T(S, t, 600, 0.05, 'triangle', 0.07, { to: 820 }); },
    equip(S, t) { Nz(S, t, 0.04, 0.1, { f: 2000 }); T(S, t, 440, 0.12, 'triangle', 0.1, { to: 660 }); bell(S, t + 0.06, N.A5, 0.2, 0.07); },
    achievement(S, t) { [N.E6, N.G6, N.C7].forEach((f, i) => bell(S, t + i * 0.08, f, 0.5, 0.1)); sparkle(S, t + 0.2, 8, 2800, 0.05, 0.03); },
    waveStart(S, t) {
      T(S, t, 196, 0.45, 'sawtooth', 0.12, { lp: 1000, atk: 0.05 }); T(S, t, 247, 0.45, 'sawtooth', 0.1, { lp: 1000, atk: 0.05 });
      T(S, t + 0.12, 294, 0.4, 'sawtooth', 0.09, { lp: 1100, atk: 0.04 }); T(S, t, 98, 0.45, 'sine', 0.18);
    },
    waveClear(S, t) {
      [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => T(S, t + i * 0.08, f, 0.25, 'triangle', 0.13));
      for (let i = 0; i < 8; i++) bell(S, t + 0.35 + i * 0.045, R(1500 + (i % 3) * 300, 0.05), 0.12, 0.05);
    },
    victory(S, t) {
      const mel = [[N.C5, 0], [N.E5, 0.14], [N.G5, 0.28], [N.C6, 0.42], [N.G5, 0.7], [N.C6, 0.84], [N.E6, 1.0]];
      mel.forEach(([f, d]) => { T(S, t + d, f, 0.35, 'triangle', 0.15); T(S, t + d, f, 0.3, 'square', 0.04, { lp: 2400 }); });
      [N.C4, N.E4, N.G4, N.C5].forEach(f => T(S, t + 1.1, f, 1.4, 'sawtooth', 0.07, { lp: 1800 }));
      [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => bell(S, t + 1.1 + i * 0.07, f, 1.2, 0.09)); sparkle(S, t + 1.2, 14, 2400, 0.07, 0.03);
      T(S, t + 1.1, 65, 0.8, 'sine', 0.3, { to: 45 });
    },
    defeat(S, t) {
      [N.G4, 369.99, N.F4, 311.13].forEach((f, i) => T(S, t + i * 0.3, f, i === 3 ? 0.9 : 0.28, 'triangle', 0.14, { to: i === 3 ? f * 0.82 : 0, glide: 0.9, vib: i === 3 ? 6 : 0, vibd: 0.02, lp: 1400 }));
      T(S, t + 0.9, 80, 0.8, 'sine', 0.2, { to: 50 });
    },
    /* — chefes — */
    bossIntro(S, t) {
      for (let i = 0; i < 3; i++) {
        const tt = t + i * 0.3;
        T(S, tt, 110 * (1 + i * 0.12), 0.32, 'sawtooth', 0.15, { lp: 600, det: -8, atk: 0.03 }); T(S, tt, 165 * (1 + i * 0.12), 0.32, 'sawtooth', 0.1, { lp: 700, det: 8, atk: 0.03 });
      }
      T(S, t + 0.9, 90, 0.7, 'sawtooth', 0.2, { to: 55, lp: 700, am: 24, amd: 0.6 }); T(S, t + 0.9, 45, 0.7, 'sine', 0.35, { to: 32 }); Nz(S, t + 0.9, 0.6, 0.1, { ft: 'lowpass', f: 500, to: 120 });
    },
    bossTele(S, t, o) {
      const d = clamp(o.dur || 1, 0.4, 1.6);
      T(S, t, 140, d, 'sawtooth', 0.09, { to: 680, lp: 500, fto: 3200, atk: d * 0.5 });
      Nz(S, t, d, 0.08, { ft: 'highpass', f: 800, to: 6000, atk: d * 0.7 });
      let tick = 0, tt = 0, gap = 0.16; while (tt < d - 0.05) { T(S, t + tt, 1500 + tick * 55, 0.03, 'square', 0.045, { lp: 3000 }); gap = Math.max(0.045, gap * 0.82); tt += gap; tick++; }
    },
    bossSlam(S, t) {
      T(S, t, 130, 0.5, 'sine', 0.5, { to: 32 }); Nz(S, t, 0.3, 0.3, { ft: 'lowpass', f: 1800, to: 150 }); Nz(S, t, 0.06, 0.2, { ft: 'highpass', f: 3500 });
      T(S, t, 220, 0.18, 'square', 0.1, { to: 60, lp: 700 });
    },
    bossSweep(S, t) { Nz(S, t, 0.34, 0.22, { f: 350, to: 2000, q: 1.2, atk: 0.12 }); Nz(S, t + 0.15, 0.2, 0.15, { f: 1800, to: 400 }); T(S, t, 120, 0.3, 'sine', 0.15, { to: 70 }); },
    bossRoll(S, t) { Nz(S, t, 0.8, 0.25, { ft: 'lowpass', f: 330, q: 0.5, am: 17, amd: 0.5, atk: 0.1 }); T(S, t, 70, 0.8, 'sine', 0.22, { to: 55, am: 17, amd: 0.4 }); },
    bossBeam(S, t) {
      T(S, t, 2000, 0.32, 'sawtooth', 0.12, { to: 180, lp: 6000 }); T(S, t, 90, 0.32, 'square', 0.12, { am: 55, amd: 0.7, lp: 600 }); Nz(S, t, 0.28, 0.14, { ft: 'highpass', f: 5000 }); T(S, t, 60, 0.3, 'sine', 0.25, { to: 40 });
    },
    bossStun(S, t) {
      T(S, t, 320, 0.14, 'sine', 0.3, { to: 70 }); Nz(S, t, 0.05, 0.12, { f: 1500 });
      [N.C6, N.G5, N.E5].forEach((f, i) => bell(S, t + 0.1 + i * 0.1, f, 0.22, 0.1));
      T(S, t + 0.12, 700, 0.35, 'triangle', 0.05, { to: 500, vib: 12, vibd: 0.07 });
    },
    bossPhase2(S, t) {
      T(S, t, 150, 0.8, 'sawtooth', 0.2, { to: 62, lp: 1100, fto: 280, am: 22, amd: 0.6 }); T(S, t, 156, 0.8, 'sawtooth', 0.12, { to: 66, lp: 1000, det: 14, am: 22, amd: 0.6 });
      T(S, t, 48, 0.7, 'sine', 0.4, { to: 32 }); Nz(S, t, 0.7, 0.12, { ft: 'lowpass', f: 900, to: 150 });
    },
    bossDeath(S, t) {
      for (let i = 0; i < 4; i++) { const tt = t + i * 0.16; Nz(S, tt, 0.22, 0.2, { ft: 'lowpass', f: 2200 - i * 300, to: 200 }); T(S, tt, 160 - i * 20, 0.2, 'sine', 0.3, { to: 40 }); }
      Nz(S, t + 0.6, 0.9, 0.3, { ft: 'lowpass', f: 1800, to: 120 }); T(S, t + 0.6, 90, 1, 'sine', 0.5, { to: 28 });
      [N.C5, N.E5, N.G5, N.C6, N.E6, N.G6, N.C7].forEach((f, i) => bell(S, t + 1.0 + i * 0.07, f, 0.9, 0.08)); sparkle(S, t + 1.1, 14, 2400, 0.06, 0.03);
    },
    shotPelo(S, t) { Nz(S, t, 0.09, 0.08, { ft: 'lowpass', f: 1400, to: 500 }); },
    shotChinelo(S, t) { Nz(S, t, 0.06, 0.1, { f: 1500, to: 800, q: 1.3 }); T(S, t, 300, 0.09, 'triangle', 0.08, { to: 520 }); },
    shotStatic(S, t) { Nz(S, t, 0.12, 0.08, { ft: 'highpass', f: 4500, am: 60, amd: 0.6 }); },
    shotWeb(S, t) { T(S, t, 1700, 0.09, 'sine', 0.08, { to: 420 }); Nz(S, t, 0.06, 0.05, { ft: 'highpass', f: 5000 }); },
    spawn(S, t) { T(S, t, 280, 0.07, 'sine', 0.09, { to: 900 }); Nz(S, t, 0.03, 0.06, { ft: 'highpass', f: 3000 }); }
  };
  // tempo mínimo entre repetições (s) e se abaixa a música
  const CD = { hit: 0.045, crit: 0.06, coin: 0.035, xp: 0.03, bark: 0.05, hover: 0.06, click: 0.03, killPoeira: 0.04, killRoomba: 0.05, killMeia: 0.05, killChinelo: 0.05, killSecador: 0.07, killGato: 0.08, spawn: 0.08, shotPelo: 0.06, shotChinelo: 0.06, shotStatic: 0.06, shotWeb: 0.06 };
  const DUCK = { bossSlam: [0.45, 0.35], bossStun: [0.3, 0.3], bossPhase2: [0.5, 0.7], bossDeath: [0.6, 1.2], bossIntro: [0.4, 1.0], victory: [0.6, 1.5], defeat: [0.6, 1.2], fury: [0.35, 0.6], evo: [0.4, 0.8], levelUp: [0.3, 0.5] };
  const last = {};

  function play(a, name, o) {
    o = o || {}; const fn = SND[name]; if (!fn || !a || !a.ctx || !a.sfxGain || !a.noiseBuffer) return false;
    const c = a.ctx, now = c.currentTime;
    if (CD[name] && last[name] !== undefined && now >= last[name] && now - last[name] < CD[name]) return false;
    last[name] = now;
    const bus = c.createGain(); bus.gain.value = o.vol === undefined ? 1 : o.vol;
    let dest = a.sfxGain;
    if (o.pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(o.pan, -0.9, 0.9); p.connect(a.sfxGain); dest = p; }
    bus.connect(dest);
    fn({ ctx: c, out: bus, nb: a.noiseBuffer }, now + 0.005, o);
    const dk = DUCK[name];
    if (dk && a.musicGain && !o.noDuck) {
      const g = a.musicGain.gain, cur = g.value;
      g.cancelScheduledValues(now); g.setValueAtTime(cur, now); g.setTargetAtTime(cur * (1 - dk[0]), now, 0.02); g.setTargetAtTime(cur, now + dk[1], 0.18);
    }
    setTimeout(() => { try { bus.disconnect(); } catch (e) { } }, 4500);
    return true;
  }
  g.SfxFX = { play, SND, names: Object.keys(SND) };
})(window);
