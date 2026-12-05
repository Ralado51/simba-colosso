f='simba_colosso_v22.html'
s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a))
    s=s.replace(a,b)
# tiros leves dos chefes com antecipação
rep("      bossLight(b, ang) {\n        const p = this.player, ph2 = b.phase >= 2;","""      bossLight(b, ang0) {
        const p = this.player, ph2 = b.phase >= 2;
        let ang = ang0;
        if (window.USE_NEW_AI !== false && b.bossType !== 'gato') { const L = this.aiLead(b, 230, 0.8, 1.0); ang = Math.atan2(L.y - b.y, L.x - b.x); }""")
rep("          case 'furacao': fan(3, 0.7, 'heat', 300, 10, 9); this.bossMinions(b, 'secador', ph2 ? 2 : 1); break;","""          case 'furacao': fan(3, 0.7, 'heat', 300, 10, 9); this.bossMinions(b, 'secador', ph2 ? 2 : 1);
            if (ph2 && window.USE_NEW_AI !== false) { const L = this.aiLead(b, 400, 1, 0.9); this.hazards.push({ x: L.x, y: L.y, r: 78, delay: 0.95, life: 2.6, tick: 0, dmg: 9, t: 0 }); this.audio.sfx('bossTele', { vol: 0.55 }); }
            break;""")
rep("          case 'aranha': fan(ph2 ? 7 : 5, 0.9, 'web', 215, 12, 9); this.bossMinions(b, 'poeira', 2); break;","""          case 'aranha': fan(ph2 ? 7 : 5, 0.9, 'web', 215, 12, 9); this.bossMinions(b, 'poeira', 2);
            if (window.USE_NEW_AI !== false && this.hazards.filter(h => h.kind === 'web').length < (ph2 ? 3 : 2)) {
              const L = this.aiLead(b, 400, 1, 0.9); this.hazards.push({ kind: 'web', x: L.x, y: L.y, r: 100, delay: 0.9, life: 4.2, tick: 0, dmg: 0, t: 0 }); this.audio.sfx('bossTele', { vol: 0.55 });
            }
            break;""")
# slow da teia
rep("        if (p.furyPulseTimer > 0) p.furyPulseTimer = Math.max(0, p.furyPulseTimer - dt);","        if (p.furyPulseTimer > 0) p.furyPulseTimer = Math.max(0, p.furyPulseTimer - dt);\n        if (p.webSlow > 0) p.webSlow = Math.max(0, p.webSlow - dt);")
rep("          moveSpeed: p.speed * (1 + (pas.cafeina || 0) * 0.10) * (furyBoost ? 1.45 : 1),","          moveSpeed: p.speed * (1 + (pas.cafeina || 0) * 0.10) * (furyBoost ? 1.45 : 1) * (p.webSlow > 0 ? 0.55 : 1),")
open(f,'w').write(s)
print('ok')
