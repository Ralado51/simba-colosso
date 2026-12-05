/* SIMBA bot harness — roda o motor real (GameEngine) sem render, tempo fixo e semente reproduzível. */
(function () {
  const G = () => window.__SIMBA_GAME__.engine;
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // V22.1: timers pendentes de uma partida (setTimeout do jogo) disparavam durante/depois da seguinte e alteravam o estado. Rastreia e cancela.
  const _timers = new Set(); const _st = window.setTimeout.bind(window), _si = window.setInterval.bind(window);
  window.setTimeout = (fn, ms, ...a) => { const id = _st((...b) => { _timers.delete(id); return typeof fn === 'function' ? fn(...b) : undefined; }, ms, ...a); _timers.add(id); return id; };
  window.setInterval = (fn, ms, ...a) => { const id = _si(fn, ms, ...a); _timers.add(id); return id; };
  function clearTimers() { for (const id of _timers) { clearTimeout(id); clearInterval(id); } _timers.clear(); }
  let fresh = null;
  function snapshot() { if (!fresh) fresh = JSON.parse(JSON.stringify(G().saveMgr.data)); }
  function norm(x, y) { const m = Math.hypot(x, y) || 1; return [x / m, y / m]; }

  // ---------- estratégias: retornam {x,y,dash,fury} ----------
  function nearest(g, n) { const p = g.player; return g.enemies.map(e => ({ e, d: Math.hypot(e.x - p.x, e.y - p.y) - e.r })).sort((a, b) => a.d - b.d).slice(0, n); }
  function wallRepel(g, p, k) { const m = 160; let x = 0, y = 0; if (p.x < m) x += (m - p.x) / m; if (p.x > g.arenaW - m) x -= (p.x - (g.arenaW - m)) / m; if (p.y < m) y += (m - p.y) / m; if (p.y > g.arenaH - m) y -= (p.y - (g.arenaH - m)) / m; return [x * k, y * k]; }
  function threatRepel(g, p, R, lead) {
    let x = 0, y = 0;
    for (const e of g.enemies) { const px = e.x + (e.vx || 0) * lead, py = e.y + (e.vy || 0) * lead; const dx = p.x - px, dy = p.y - py, d = Math.hypot(dx, dy) - e.r; if (d < R) { const w = Math.pow((R - d) / R, 2) * (e.elite ? 1.6 : 1); x += dx / (d + e.r + 1) * w * 60; y += dy / (d + e.r + 1) * w * 60; } }
    return [x, y];
  }
  function projRepel(g, p) {
    let x = 0, y = 0;
    for (const pr of g.projectiles) { if (!pr || pr.dead || !pr.isEnemy) continue; const rx = p.x - pr.x, ry = p.y - pr.y, d = Math.hypot(rx, ry); if (d > 190) continue; const sp = Math.hypot(pr.vx, pr.vy) || 1, ux = pr.vx / sp, uy = pr.vy / sp; const along = rx * ux + ry * uy; if (along < -20) continue; const perp = Math.abs(rx * uy - ry * ux); if (perp < 46) { const sx = -uy * (rx * uy - ry * ux >= 0 ? -1 : 1), sy = ux * (rx * uy - ry * ux >= 0 ? -1 : 1); x += sx * (1 - perp / 46) * 3; y += sy * (1 - perp / 46) * 3; } }
    return [x, y];
  }
  function bossTele(g, p) {
    const b = g.boss; if (!b) return null;
    const dist = Math.hypot(p.x - b.x, p.y - b.y);
    return { b, dist, windup: b.state === 'windup' || b.state === 'charge' };
  }
  const STRAT = {
    still: () => ({ x: 0, y: 0 }),
    circular: (g, rng, c) => { c.a = (c.a || 0) + 0.035; return { x: Math.cos(c.a), y: Math.sin(c.a) }; },
    random: (g, rng, c) => { c.t = (c.t || 0) - 1; if (c.t <= 0) { c.t = 15 + rng() * 40; c.a = rng() * 6.283; c.m = rng() < 0.2 ? 0 : 1; } return { x: Math.cos(c.a) * c.m, y: Math.sin(c.a) * c.m, dash: rng() < 0.004 }; },
    beginner: (g, rng, c) => {
      const p = g.player; c.t = (c.t || 0) - 1;
      if (c.t <= 0) { c.t = 10 + (rng() * 12 | 0); const n = nearest(g, 1)[0]; c.a = n ? Math.atan2(p.y - n.e.y, p.x - n.e.x) + (rng() - 0.5) * 1.8 : rng() * 6.28; }
      const w = wallRepel(g, p, 1.5); return { x: Math.cos(c.a) + w[0], y: Math.sin(c.a) + w[1], dash: rng() < 0.01 && p.hp < p.maxHp * 0.5, fury: p.fury >= 100 && rng() < 0.01 };
    },
    adaptive: (g, rng, c) => {   // "intermediário": trajetória em arco com esquiva reativa (reação com 70% de chance por passo) e dash de emergência
      const p = g.player; c.a = (c.a || 0) + 0.03 * (c.dir || 1); if (rng() < 0.004) c.dir = -(c.dir || 1);
      const t = threatRepel(g, p, 115, 0.15), w = wallRepel(g, p, 1.5), pr = rng() < 0.7 ? projRepel(g, p) : [0, 0];
      const x = Math.cos(c.a) * 0.75 + t[0] + w[0] + pr[0], y = Math.sin(c.a) * 0.75 + t[1] + w[1] + pr[1];
      const n = nearest(g, 1)[0];
      return { x, y, dash: !!(n && n.d < 30 && p.dashCd <= 0 && rng() < 0.7), fury: p.fury >= 100 && g.enemies.length >= 8 };
    },
    advanced: (g, rng, c) => {
      const p = g.player, t = threatRepel(g, p, 165, 0.35), w = wallRepel(g, p, 1.6), pr = projRepel(g, p);
      let x = t[0] + w[0] + pr[0], y = t[1] + w[1] + pr[1];
      // coleta de petiscos/xp quando seguro
      const danger = Math.hypot(x, y);
      if (danger < 0.6) { let best = null, bd = 260; for (const k of g.pickups) { const d = Math.hypot(k.x - p.x, k.y - p.y); if (d < bd) { bd = d; best = k; } } if (best) { const [ax, ay] = norm(best.x - p.x, best.y - p.y); x += ax * 0.8; y += ay * 0.8; } }
      const bt = bossTele(g, p);
      if (bt) {
        const b = bt.b, dx = p.x - b.x, dy = p.y - b.y, [ux, uy] = norm(dx, dy), desired = b.state === 'stun' ? 90 : 300;
        const tang = [-uy, ux], side = (c.side = c.side || (rng() < 0.5 ? 1 : -1));
        const rad = clamp((bt.dist - desired) / 200, -1, 1);
        x += -ux * rad * 1.2 + tang[0] * side * 0.7; y += -uy * rad * 1.2 + tang[1] * side * 0.7;
        if (b.state === 'windup' && b.heavy) { // sai da linha/cone: lateral
          x += tang[0] * side * 1.6; y += tang[1] * side * 1.6;
        }
      }
      if (Math.hypot(x, y) < 0.05) { c.a = (c.a || 0) + 0.05; x = Math.cos(c.a) * 0.6; y = Math.sin(c.a) * 0.6; }
      const n = nearest(g, 1)[0];
      const incoming = g.projectiles.some(q => q && !q.dead && q.isEnemy && Math.hypot(q.x - p.x, q.y - p.y) < 70);
      const bossClose = bt && bt.windup && bt.dist < 190 && bt.b.heavy;
      return { x, y, dash: p.dashCd <= 0 && ((n && n.d < 30) || incoming || bossClose), fury: p.fury >= 100 && (g.enemies.length >= 10 || !!g.boss) };
    },
    offensive: (g, rng, c) => {
      const p = g.player, n = nearest(g, 3); let x = 0, y = 0;
      if (g.boss) { const dx = g.boss.x - p.x, dy = g.boss.y - p.y, d = Math.hypot(dx, dy); const k = d > 170 ? 1 : -0.4; x = dx / d * k; y = dy / d * k; }
      else if (n.length) { x = n.reduce((s, q) => s + (q.e.x - p.x) / (q.d + 1), 0); y = n.reduce((s, q) => s + (q.e.y - p.y) / (q.d + 1), 0); const [ux, uy] = norm(x, y); const near = n[0].d < 55 ? -1.2 : 1; x = ux * near; y = uy * near; }
      const w = wallRepel(g, p, 1.5); x += w[0]; y += w[1];
      return { x, y, dash: p.dashCd <= 0 && n[0] && n[0].d < 25, fury: p.fury >= 100 };
    },
    defensive: (g, rng, c) => {
      const p = g.player, t = threatRepel(g, p, 230, 0.4), w = wallRepel(g, p, 1.8), pr = projRepel(g, p);
      let x = t[0] + w[0] + pr[0], y = t[1] + w[1] + pr[1];
      if (g.boss) { const dx = p.x - g.boss.x, dy = p.y - g.boss.y, d = Math.hypot(dx, dy); if (d < 340) { x += dx / d; y += dy / d; } }
      if (Math.hypot(x, y) < 0.05) { c.a = (c.a || 0) + 0.04; x = Math.cos(c.a) * 0.6; y = Math.sin(c.a) * 0.6; }
      const n = nearest(g, 1)[0];
      return { x, y, dash: p.dashCd <= 0 && n && n.d < 45, fury: p.fury >= 100 && p.hp < p.maxHp * 0.6 };
    }
  };
  STRAT.buildrandom = STRAT.adaptive;


  // ---------- estratégia composável (V22.1): reproduz adaptive/advanced por componentes para ablação ----------
  // Componentes (cada um assume 'A' = valor do bot adaptativo ou 'V' = valor do bot avançado):
  //  threat: raio/antecipação do campo de ameaça (A: 115/0.15, V: 165/0.35)
  //  arc:    A = arco constante (0.75) com inversões aleatórias; V = só desliza em arco quando parado
  //  proj:   A = reage a projéteis com 70% de chance; V = sempre
  //  collect:V = coleta petiscos/XP quando seguro; A = não coleta
  //  boss:   V = distância 300 do chefe, deslocamento tangencial e desvio lateral no windup pesado; A = ignora o chefe
  //  dash:   A = só se inimigo a <30 (70%); V = também projétil próximo e golpe pesado do chefe
  //  fury:   A = fúria>=100 e >=8 inimigos; V = >=10 inimigos ou chefe em campo
  const ADA = { threat: 'A', arc: 'A', proj: 'A', collect: 'A', boss: 'A', dash: 'A', fury: 'A' };  // subcomponentes opcionais: bossPos, bossSide, dashRoll, dashInc, dashBoss (herdam de boss/dash se ausentes)
  const ADV = { threat: 'V', arc: 'V', proj: 'V', collect: 'V', boss: 'V', dash: 'V', fury: 'V' };
  function makeStrat(f) {
    return (g, rng, c) => {
      const p = g.player;
      if (f.arc === 'A') { c.a = (c.a || 0) + 0.03 * (c.dir || 1); if (rng() < 0.004) c.dir = -(c.dir || 1); }
      const t = f.threat === 'A' ? threatRepel(g, p, 115, 0.15) : threatRepel(g, p, 165, 0.35), w = wallRepel(g, p, f.arc === 'A' ? 1.5 : 1.6);
      const pr = f.proj === 'A' ? (rng() < 0.7 ? projRepel(g, p) : [0, 0]) : projRepel(g, p);
      let x, y;
      if (f.arc === 'A') { x = Math.cos(c.a) * 0.75 + t[0] + w[0] + pr[0]; y = Math.sin(c.a) * 0.75 + t[1] + w[1] + pr[1]; }
      else { x = t[0] + w[0] + pr[0]; y = t[1] + w[1] + pr[1]; }
      if (f.collect === 'V') {
        const danger = Math.hypot(x, y);
        if (danger < 0.6) { let best = null, bd = 260; for (const k of g.pickups) { const d = Math.hypot(k.x - p.x, k.y - p.y); if (d < bd) { bd = d; best = k; } } if (best) { const [ax, ay] = norm(best.x - p.x, best.y - p.y); x += ax * 0.8; y += ay * 0.8; } }
      }
      const bt = bossTele(g, p);
      const bossPos = f.bossPos ? f.bossPos === 'V' : f.boss === 'V', bossSide = f.bossSide ? f.bossSide === 'V' : f.boss === 'V';
      if ((bossPos || bossSide) && bt) {
        const b = bt.b, dx = p.x - b.x, dy = p.y - b.y, [ux, uy] = norm(dx, dy), desired = b.state === 'stun' ? 90 : 300;
        const tang = [-uy, ux], side = (c.side = c.side || (rng() < 0.5 ? 1 : -1));
        const rad = clamp((bt.dist - desired) / 200, -1, 1);
        if (bossPos) { x += -ux * rad * 1.2 + tang[0] * side * 0.7; y += -uy * rad * 1.2 + tang[1] * side * 0.7; }
        if (bossSide && b.state === 'windup' && b.heavy) { x += tang[0] * side * 1.6; y += tang[1] * side * 1.6; }
      }
      if (f.arc === 'V' && Math.hypot(x, y) < 0.05) { c.a = (c.a || 0) + 0.05; x = Math.cos(c.a) * 0.6; y = Math.sin(c.a) * 0.6; }
      const n = nearest(g, 1)[0];
      let dash, fury;
      const dRoll = f.dashRoll ? f.dashRoll === 'V' : f.dash === 'V', dInc = f.dashInc ? f.dashInc === 'V' : f.dash === 'V', dBoss = f.dashBoss ? f.dashBoss === 'V' : f.dash === 'V';
      if (!dRoll && !dInc && !dBoss) dash = !!(n && n.d < 30 && p.dashCd <= 0 && rng() < 0.7);
      else {
        const incoming = dInc && g.projectiles.some(q => q && !q.dead && q.isEnemy && Math.hypot(q.x - p.x, q.y - p.y) < 70); const bossClose = dBoss && bt && bt.windup && bt.dist < 190 && bt.b.heavy;
        const near = n && n.d < 30 && (dRoll || rng() < 0.7);
        dash = p.dashCd <= 0 && (!!near || incoming || !!bossClose);
      }
      if (f.fury === 'A') fury = p.fury >= 100 && g.enemies.length >= 8; else fury = p.fury >= 100 && (g.enemies.length >= 10 || !!g.boss);
      return { x, y, dash, fury };
    };
  }
  // nome 'abl:<componente>=<A|V>,...' parte do adaptativo e troca os componentes citados; 'abl:-' prefixo parte do avançado
  function ablStrat(name) {
    const spec = name.slice(4), fromV = spec.startsWith('V:'), body = fromV ? spec.slice(2) : (spec.startsWith('A:') ? spec.slice(2) : spec);
    const f = Object.assign({}, fromV ? ADV : ADA);
    body.split(',').filter(Boolean).forEach(kv => { const [k, v] = kv.split('='); if (!(k in f) && !['bossPos','bossSide','dashRoll','dashInc','dashBoss'].includes(k)) throw new Error('componente desconhecido ' + k); f[k] = v; });
    return makeStrat(f);
  }
  const _STRAT = new Proxy(STRAT, { get(t, k) { if (typeof k === 'string' && k.startsWith('abl:') && !(k in t)) t[k] = ablStrat(k); return t[k]; } });

  // ---------- política de drafts ----------
  function pickDraft(g, rng, policy) {
    const o = g.draftOptions; if (!o || !o.length) return 0;
    if (policy === 'random') return rng() * o.length | 0;
    const score = c => c.kind === 'evo' ? 100 : c.kind === 'weapon' ? (c.lvl === 1 ? 60 : 50 + c.lvl) : c.kind === 'passive' ? 40 + c.lvl : 10;
    let bi = 0, bs = -1; o.forEach((c, i) => { const s = score(c) + rng(); if (s > bs) { bs = s; bi = i; } }); return bi;
  }

  async function runOne(name, seed, opts) {
    opts = opts || {};
    const g = G(); snapshot();
    window.USE_VICTORY_SCENE = false;
    if (!opts.keepSave) g.saveMgr.data = JSON.parse(JSON.stringify(fresh));
    if (opts.save) Object.assign(g.saveMgr.data, opts.save);
    g.saveMgr.data.settings.autoAim = true; g.saveMgr.data.settings.autoFire = true;
    g.saveMgr.save = () => { };
    const rng = mulberry32(seed); Math.random = mulberry32(seed ^ 0x9e3779b9);
    let rcalls = 0; if (opts.trace) { const base = Math.random; Math.random = function () { rcalls++; if (opts.stacks) opts.stacks.push([rcalls, (new Error().stack || '').split('\n').slice(2, 5).join(' | ')]); return base(); }; }
    // V22.1: o áudio sintetiza buffers com Math.random na 1ª vez que cada som toca (depois usa cache). Isso consumia o fluxo
    // semeado e tornava a mesma semente irreprodutível entre execuções. Durante a simulação o áudio vira no-op.
    const audio = g.audio, audioSaved = {};
    if (audio) { const names = new Set([...Object.getOwnPropertyNames(Object.getPrototypeOf(audio) || {}), ...Object.keys(audio)]); names.forEach(k => { if (k !== 'constructor' && typeof audio[k] === 'function') { audioSaved[k] = audio[k]; audio[k] = () => false; } }); }
    const errors = []; const onerr = e => errors.push(String(e.message || e));
    window.addEventListener('error', onerr);
    // instrumentação
    const m = { dmgTaken: 0, hits: 0, minHp: 1, causes: {}, bossHits: {}, bossTime: {}, bossKillT: {}, hpAtBoss: {} };
    const origHurt = g.hurtPlayer; let wasInv = 0;
    g.hurtPlayer = function (raw, ...rest) { const p = g.player; if (p.invuln > 0 || p.dashActive > 0 || g.state !== 'PLAYING') return origHurt.call(this, raw, ...rest); const hp0 = p.hp; origHurt.call(this, raw, ...rest); const d = hp0 - p.hp; if (d > 0) { m.dmgTaken += d; m.hits++; const st = (new Error().stack || '').split('\n'); const fn = (st[2] || '').trim().replace(/^at (\S+).*/, '$1').replace('GameEngine.', ''); const key = g.boss ? ('boss:' + g.boss.bossType + ':' + fn) : fn; m.causes[key] = (m.causes[key] || 0) + d; } };
    m.coinSrc = {}; const origAward = g.awardCoins, origCollect = g.collectPickup; let curPk = null;
    g.collectPickup = function (pk) { curPk = pk.kind; try { return origCollect.call(this, pk); } finally { curPk = null; } };
    g.awardCoins = function (b) { const got = origAward.call(this, b); const st = (new Error().stack || '').split('\n'); const fn = (st[2] || '').trim().replace(/^at (\S+).*/, '$1').replace('GameEngine.', ''); const k = fn === 'collectPickup' ? 'pickup:' + curPk : fn; m.coinSrc[k] = (m.coinSrc[k] || 0) + got; return got; };
    let dmgDealt = 0; const origDB = g.damageBoss; g.damageBoss = function (a, c) { const h = g.boss ? g.boss.hp : 0; origDB.call(this, a, c); const h2 = g.boss ? g.boss.hp : 0; dmgDealt += Math.max(0, h - h2); };
    const st0 = JSON.parse(JSON.stringify(g.saveMgr.data.stats)), coins0 = g.saveMgr.data.coins;
    // V22.1: campos que o jogo NÃO zera em startNewRun e que vazam de uma partida para a próxima (tornavam a semente irreprodutível)
    const resetLeaks = () => { g.time = 0; g.autoChargeT = 0; g.chargeTimer = 0; g.joyX = 0; g.joyY = 0; g.hitStopTimer = 0; g.shakeTrauma = 0; g.draftOptions = []; if (g.enemyHash) { if (g.enemyHash.clear) g.enemyHash.clear(); else if (g.enemyHash.buckets && g.enemyHash.buckets.clear) g.enemyHash.buckets.clear(); } };
    clearTimers(); resetLeaks(); g.keys.clear();
    g.startNewRun();
    resetLeaks();
    if (opts.setup) opts.setup(g);
    const strat = _STRAT[name], ctx = {}, dt = opts.dt || 1 / 30, CAP = (opts.cap || 15 * 60) / dt;
    const bossSeen = {}; let steps = 0, lastBossType = null, bossStart = 0, fury = 0;
    const draftPolicy = name === 'buildrandom' ? 'random' : 'smart';
    const t0 = performance.now();
    let guard = 0;
    while (steps < CAP && guard++ < CAP * 3) {
      const s = g.state;
      if (s === 'LEVELUP') { g.pickDraftOption(pickDraft(g, rng, draftPolicy)); if (g.state === 'LEVELUP') g.state = 'PLAYING'; continue; }
      if (s === 'VICTORY' || s === 'GAMEOVER') break;
      const a = strat(g, rng, ctx);
      g.keys.clear(); g.joyX = a.x || 0; g.joyY = a.y || 0;
      if (a.dash) g.triggerDash();
      if (a.fury) g.triggerFury();
      g.update(dt); steps++;
      if (opts.snapAt && opts.snapAt.includes(steps)) { const o = {}; const walk = (v, path, d) => { if (d > 4 || v === null || v === undefined) return; const t = typeof v; if (t === 'number' || t === 'boolean' || t === 'string') { o[path] = v; return; } if (t !== 'object' || v instanceof HTMLElement) return; if (Array.isArray(v)) { o[path + '[]'] = v.length; v.slice(0, 4).forEach((x, i) => walk(x, path + '[' + i + ']', d + 1)); return; } for (const k of Object.keys(v)) { if (d === 0 && ['canvas', 'ctx', 'audio', 'cb', 'saveMgr', 'draftOptions', 'enemies', 'projectiles', 'pickups', 'particles', 'floatTexts', 'props', 'shockwaves'].includes(k)) continue; walk(v[k], path + '.' + k, d + 1); } }; walk(g, 'g', 0); opts.snaps.push(o); }
      if (opts.trace && (opts.every || 15) && steps % (opts.every || 15) === 0) opts.trace.push([steps, rcalls, Math.round(g.player.x), Math.round(g.player.y), g.enemies.length, Math.round(g.player.hp), g.pickups.length, g.projectiles.length]);
      const p = g.player; m.minHp = Math.min(m.minHp, p.hp / p.maxHp);
      if (g.boss) { const t = g.boss.bossType; if (t !== lastBossType) { if (lastBossType) m.bossTime[lastBossType] = (g.time - bossStart); lastBossType = t; bossStart = g.time; bossSeen[t] = 1; m.hpAtBoss[t] = Math.round(p.hp / p.maxHp * 100); } }
      else if (lastBossType) { m.bossTime[lastBossType] = g.time - bossStart; m.bossKillT[lastBossType] = 1; lastBossType = null; }
    }
    window.removeEventListener('error', onerr);
    for (const k in audioSaved) audio[k] = audioSaved[k];
    clearTimers();
    g.hurtPlayer = origHurt; g.damageBoss = origDB; g.awardCoins = origAward; g.collectPickup = origCollect;
    const r = g.run, p = g.player, st1 = g.saveMgr.data.stats;
    return {
      strat: name, seed, result: g.state === 'VICTORY' ? 'VICTORY' : g.state === 'GAMEOVER' ? 'GAMEOVER' : 'TIMEOUT', dur: +(steps * dt).toFixed(1), wave: r.wave, kills: r.kills, bossKills: r.bossKills, score: r.score,
      coins: r.coinsEarned, hpEnd: +(p.hp / p.maxHp).toFixed(3), minHp: +m.minHp.toFixed(3), dmgTaken: Math.round(m.dmgTaken), hits: m.hits, dmgBoss: Math.round(dmgDealt), level: p.level,
      weapons: Object.assign({}, p.weapons), evos: Object.keys(p.evolutions).filter(k => p.evolutions[k]), fury: st1.totalFuryUses - st0.totalFuryUses, dashes: st1.totalDashes - st0.totalDashes,
      perfect: (st1.perfectDodges || 0) - (st0.perfectDodges || 0), causes: m.causes, coinSrc: m.coinSrc, payout: r.payout || 0, hurtBy: r.hurtBy || {}, bossTime: m.bossTime, hpAtBoss: m.hpAtBoss, errors, realMs: Math.round(performance.now() - t0), achievements: r.newAchievements ? r.newAchievements.length : 0,
      metricsLast: (() => { try { const a = JSON.parse(localStorage.getItem('simba_colosso_metrics_v1') || '[]'); return a.length ? a[a.length - 1] : null; } catch (e) { return null; } })()
    };
  }

  // ---------- campanha: várias partidas seguidas com loja (economia real) ----------
  function shopBuy(g, log) {
    const d = g.saveMgr.data, GD = GAME_DATA;
    // resgata conquistas desbloqueadas
    for (const id of d.unlockedAchievements) if (!d.claimedAchievements.includes(id)) { const a = GD.ACHIEVEMENTS.find(x => x.id === id); d.claimedAchievements.push(id); d.coins += a ? a.reward : 0; log.claimed += a ? a.reward : 0; }
    const lists = [['CHARACTERS', 'ownedChars'], ['ARENAS', 'ownedArenas'], ['TRACKS', 'ownedTracks'], ['ACCESSORIES', 'ownedAccessories'], ['TRAILS', 'ownedTrails'], ['PROJ_SKINS', 'ownedProjSkins']];
    for (let guard = 0; guard < 200; guard++) {
      const c = [];
      for (const u of GD.UPGRADES) { const r = d.upgrades[u.id] || 0; if (r < u.maxRank) c.push({ cost: u.baseCost + r * u.stepCost, kind: 'upg', u }); }
      for (const [L, k] of lists) for (const it of GD[L]) if (!d[k].includes(it.id) && it.price > 0) { if (it.goal && !d.unlockedAchievements.includes(it.goal)) continue; c.push({ cost: it.price, kind: 'item', it, k }); }
      c.sort((a, b) => a.cost - b.cost);
      const b = c.find(x => x.cost <= d.coins); if (!b) break;
      d.coins -= b.cost; d.stats.totalPurchases++; log.spent += b.cost;
      if (b.kind === 'upg') { d.upgrades[b.u.id] = (d.upgrades[b.u.id] || 0) + 1; log.upg++; if (log.firstUpg == null) log.firstUpg = log.run; } else { d[b.k].push(b.it.id); log.items++; if (log.firstItem == null) log.firstItem = log.run; }
    }
    g.saveMgr.evaluateAchievements();
  }
  async function campaign(name, seed, n, cap, resume) {
    const g = G(); snapshot(); g.saveMgr.data = resume ? resume.data : JSON.parse(JSON.stringify(fresh)); g.saveMgr.save = () => { };
    const log = resume ? resume.log : { claimed: 0, spent: 0, upg: 0, items: 0, run: 0, firstUpg: null, firstItem: null }; const out = [];
    for (let i = resume ? resume.start : 0; i < n; i++) {
      log.run = i + 1;
      const r = await runOne(name, seed * 1000 + i, { keepSave: true, cap });
      const d = g.saveMgr.data; const spent0 = log.spent; shopBuy(g, log);
      const totalItems = ['ownedChars', 'ownedArenas', 'ownedTracks', 'ownedAccessories', 'ownedTrails', 'ownedProjSkins'].reduce((a, k) => a + d[k].length - 1, 0);
      out.push({ run: i + 1, result: r.result, wave: r.wave, dur: r.dur, income: r.coins, payout: r.payout, coinsAfter: d.coins, spentTotal: log.spent, claimedTotal: log.claimed, upgLevels: Object.values(d.upgrades).reduce((a, b) => a + b, 0), items: totalItems, achievements: d.unlockedAchievements.length, wins: d.stats.wins || 0, firstUpg: log.firstUpg, firstItem: log.firstItem, minHp: r.minHp, errors: r.errors });
    }
    return resume !== undefined || true ? { out, data: g.saveMgr.data, log } : out;
  }
  // A 1ª partida após o carregamento difere das seguintes (estado de inicialização do jogo); descartar uma partida curta torna as semeadas reprodutíveis.
  async function warmup() { await runOne('still', 1, { cap: 3 }); return true; }
  window.__BOT = { runOne, STRAT, campaign, warmup };
})();
