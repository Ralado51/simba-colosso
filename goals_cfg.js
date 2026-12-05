/* SIMBA V22 — Metas de maestria (config-driven). Para criar uma meta nova: adicione uma linha em GOALS
   (ou gere por loop, como as metas "Sem Arranhão" por chefe) e, se quiser trancar um item da loja, em GOAL_GATES. */
(function () {
  if (window.USE_NEW_GOALS === false) return;
  const A = GAME_DATA.ACHIEVEMENTS;
  const bossIds = Object.values(BossRoster.WAVES);
  const rewards = { bolota: 60, cleide: 70, ciclone: 90, chinelada: 90, furacao: 100, rainha: 120, gato: 120, tv: 140, aranha: 200 };
  const add = o => { if (!A.find(a => a.id === o.id)) A.push(o); };
  const cnt = o => Object.keys(o || {}).length;
  bossIds.forEach(id => {
    const c = BossRoster.CFG[id];
    add({ id: 'nohit_' + id, name: 'Sem Arranhão: ' + c.name, icon: '🛡️', cat: 'chefe', reward: rewards[id] || 80,
      desc: 'Derrote ' + c.name + ' sem levar nenhum golpe durante a luta contra ele.', check: s => !!(s.bossNoHit || {})[id] });
  });
  const GOALS = [
    { id: 'nohit_3', name: 'Dançarino de Chefes', icon: '💃', cat: 'chefe', reward: 150, desc: 'Vença 3 chefes diferentes sem levar golpes durante a luta.', check: s => cnt(s.bossNoHit) >= 3, progress: s => [Math.min(3, cnt(s.bossNoHit)), 3] },
    { id: 'nohit_all', name: 'Mestre dos Colossos', icon: '🏆', cat: 'chefe', reward: 600, desc: 'Vença os 9 chefes sem levar golpes durante a luta (acumulado).', check: s => cnt(s.bossNoHit) >= bossIds.length, progress: s => [Math.min(bossIds.length, cnt(s.bossNoHit)), bossIds.length] },
    { id: 'win_3', name: 'Tricampeão do Sofá', icon: '🛋️', cat: 'habilidade', reward: 200, desc: 'Vença o jogo 3 vezes.', check: s => (s.wins || 0) >= 3, progress: s => [Math.min(3, s.wins || 0), 3] },
    { id: 'win_10', name: 'Lenda da Sala', icon: '🌟', cat: 'habilidade', reward: 500, desc: 'Vença o jogo 10 vezes.', check: s => (s.wins || 0) >= 10, progress: s => [Math.min(10, s.wins || 0), 10] },
    { id: 'win_lowhit', name: 'Intocável', icon: '😇', cat: 'habilidade', reward: 300, desc: 'Vença uma partida levando no máximo 3 golpes.', check: s => (s.winsLowHit || 0) >= 1 },
    { id: 'win_nofury', name: 'Calma, Simba', icon: '🧘', cat: 'estilo', reward: 250, desc: 'Vença uma partida sem usar a Fúria 1,2 kg.', check: s => (s.winsNoFury || 0) >= 1 },
    { id: 'win_minimal', name: 'Minimalista', icon: '🎯', cat: 'estilo', reward: 250, desc: 'Vença usando no máximo 3 armas diferentes.', check: s => (s.winsMinimal || 0) >= 1 },
    { id: 'evo_all', name: 'Mestre das Fusões', icon: '✨', cat: 'arma', reward: 300, desc: 'Evolua todas as armas evoluíveis (acumulado).', check: s => cnt(s.evolved) >= GAME_DATA.WEAPONS.filter(w => w.evoWith).length, progress: s => [Math.min(GAME_DATA.WEAPONS.filter(w => w.evoWith).length, cnt(s.evolved)), GAME_DATA.WEAPONS.filter(w => w.evoWith).length] },
    { id: 'perfect_100', name: 'Dançarino do Perigo', icon: '⚡', cat: 'habilidade', reward: 250, desc: 'Faça 100 esquivas perfeitas no total.', check: s => (s.perfectDodges || 0) >= 100, progress: s => [Math.min(100, s.perfectDodges || 0), 100] },
    { id: 'endless_15', name: 'Além do Além', icon: '♾️', cat: 'habilidade', reward: 400, desc: 'Alcance a Onda 15 no Modo Infinito.', check: s => s.bestWave >= 15 }
  ];
  GOALS.forEach(add);
  /* itens da loja trancados por meta (id do item -> id da meta). A moeda sozinha não compra: o item raro prova domínio. */
  window.GOAL_GATES = { ninja: 'nohit_3', cosmico: 'win_3', palacio: 'victory', opera: 'win_nofury', aureola: 'win_lowhit', asas: 'perfect_100', glitch: 'evo_all', shuriken: 'win_minimal' };
  const lists = ['CHARACTERS', 'ARENAS', 'TRACKS', 'ACCESSORIES', 'TRAILS', 'PROJ_SKINS'];
  lists.forEach(L => (GAME_DATA[L] || []).forEach(it => { if (GOAL_GATES[it.id]) it.goal = GOAL_GATES[it.id]; }));
})();
