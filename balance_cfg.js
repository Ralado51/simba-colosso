/* SIMBA — configuração central de balanceamento (V22).
   Nada de números mágicos espalhados: economia, IA dos inimigos, eventos de spawn e metas ficam aqui.
   Kill-switches: USE_NEW_ECON, USE_NEW_AI, USE_NEW_GOALS (=false volta ao comportamento da v21). */
(function (g) {
  const BALANCE = {
    version: 22,
    /* ---------- Economia (petiscos) ---------- */
    ECON_V21: {
      killCoinChance: 0.35, killCoin: 5, killCoinComboScale: 0.02, killCoinComboCap: 1, eliteCoinChance: 1, eliteChestChance: 1, eliteCoin: 24, eliteChest: 60,
      propCoinBase: 10, propCoinPerWave: 2, propCoin2: 8,
      waveClearBase: 20, waveClearPerWave: 10, bossCoinCount: 12, bossCoinVal: 25, bossChest: 150,
      victoryBonus: 1000, victoryRepeat: 1000, levelFallbackCoins: 50, runPayout: null, achievementMult: 1
    },
    ECON: {
      killCoinChance: 0.045, eliteCoinChance: 0.5, eliteChestChance: 1, killCoin: 2, killCoinComboScale: 0, killCoinComboCap: 0, eliteCoin: 1, eliteChest: 1,
      propCoinBase: 2, propCoinPerWave: 1, propCoin2: 1,
      waveClearBase: 8, waveClearPerWave: 4, bossCoinCount: 4, bossCoinVal: 5, bossChest: 14,
      victoryBonus: 500, victoryRepeat: 150, levelFallbackCoins: 8,
      /* pagamento ao fim da partida (vale para derrota e vitória): recompensa percebida desde a 1ª partida */
      runPayout: { perWave: 16, perBoss: 30, perScoreK: 1, scoreCap: 100, winMult: 1.0, lossMult: 1.0 },
      achievementMult: 0.5
    },
    /* ---------- IA dos inimigos ---------- */
    AI: {
      leadRampWaves: 3,   // antecipação cresce da onda 1 (sem lead) até a onda 4 (lead pleno): onboarding justo
      poeira: { flankChance: 0.5, lead: 0.85, maxLead: 0.9, flankOffset: 150, flankRelease: 150 },
      roomba: { lead: 1.0, maxLead: 1.0, rushMin: 3.6, rushMax: 5.6, rushRange: 330, rushMinRange: 120, tele: 0.55, lock: 0.16, dur: 0.42, speed: 390, laneLen: 190, laneW: 34, minWave: 2 },
      chinelo: { tele: 0.45, lock: 0.16, dur: 0.35, speed: 430, cd: 2.6, range: 240, laneLen: 175, laneW: 34, leadDash: 1.0 },
      meia: { pref: 250, orbit: 0.6, shotCd: 2.4, shotSpeed: 240, lead: 0.95, fanEvery: 3, fanSpread: 0.24 },
      secador: { pref: 210, orbit: 0.5, shotCd: 2.1, shotSpeed: 290, lead: 0.9, zoneEvery: 2, zoneR: 74, zoneDelay: 0.95, zoneLife: 2.6, zoneTick: 0.5, zoneDmg: 7, zoneRange: 430 },
      gato: { orbitR: 250, orbitMin: 1.5, orbitMax: 2.3, tele: 0.5, lock: 0.16, dur: 0.32, speed: 540, cd: 2.4, laneLen: 250, laneW: 40, range: 340 }
    },
    /* ---------- Eventos de spawn (formações com aviso no chão) ---------- */
    SPAWN_EVENTS: {
      firstAt: 11, warn: 1.0, minDist: 300,
      intervalByWave: [[1, 0], [2, 20], [3, 16], [6, 12]],
      pincer: { minWave: 3, count: 4, type: 'poeira' },
      ahead: { minWave: 2, count: 3, type: 'roomba' },
      ring: { minWave: 5, count: 10, radius: 400, type: 'poeira' }
    },
    HURT_LABELS: { poeira: 'Poeirinha', roomba: 'Roomba', meia: 'Meia Suja', carteiro: 'Carteiro', chinelo: 'Chinelo', secador: 'Secador', gato: 'Gato Persa', zona: 'Zona quente', pelo: 'Bola de pelo', boleto: 'Boleto', heat: 'Vento quente', chineloShot: 'Chinelo', static: 'Estática', web: 'Teia' }
  };
  g.BALANCE = BALANCE;
  g.ECON = () => (g.USE_NEW_ECON !== false ? BALANCE.ECON : BALANCE.ECON_V21);
})(window);
