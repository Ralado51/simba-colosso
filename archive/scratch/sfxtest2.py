import json
from playwright.sync_api import sync_playwright
src=open('sfx_fx.js').read();old=open('audio_old.js').read()
pre="const MathUtil={clamp:(v,a,b)=>Math.min(b,Math.max(a,v))};const GAME_DATA={TRACKS:[{id:'valquiria'}]};"+old+";window.AudioEngine=AudioEngine;"
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();er=[]
    pg.on('pageerror',lambda e:er.append(str(e)))
    pg.set_content('<html></html>');pg.add_script_tag(content=src);pg.add_script_tag(content=pre)
    r=pg.evaluate("""async()=>{const out={};
     const mk=()=>{const sr=44100,c=new OfflineAudioContext(2,sr*4,sr);const nb=c.createBuffer(1,sr,sr),d=nb.getChannelData(0);for(let i=0;i<sr;i++)d[i]=Math.random()*2-1;
       const sg=c.createGain();sg.gain.value=0.68;sg.connect(c.destination);const mg=c.createGain();mg.connect(c.destination);return {sr,c,eng:{ctx:c,sfxGain:sg,musicGain:mg,noiseBuffer:nb}}};
     const meas=async(c,sr)=>{const buf=await c.startRendering();const L=buf.getChannelData(0);let pk=0,sum=0,last=0;for(let i=0;i<L.length;i++){const v=Math.abs(L[i]);if(v>pk)pk=v;sum+=v*v;if(v>0.003)last=i}return [+pk.toFixed(3),+Math.sqrt(sum/(Math.max(last,1))).toFixed(4),+(last/sr).toFixed(2)]};
     for(const name of SfxFX.names){const m=mk();SfxFX.play(m.eng,name,{dur:1,combo:5});out['N:'+name]=await meas(m.c,m.sr)}
     const olds=[['bark',e=>e.playBark(false)],['barkCharged',e=>e.playBark(true)],['coin',e=>e.playCoin(5)],['hit',e=>e.playHit(false)],['crit',e=>e.playHit(true)],['dash',e=>e.playDash()],['fury',e=>e.playFury()],['propBreak',e=>e.playPropBreak()],['levelUp',e=>e.playLevelUp()],['bossWarning',e=>e.playBossWarning()],['buy',e=>e.playBuy()],['hurt',e=>e.playHurt()],['evo',e=>e.playEvo()],['dodge',e=>e.playPerfectDodge()]];
     for(const [n,f] of olds){const m=mk();const e=new AudioEngine({data:{equippedTrack:'valquiria',settings:{}}});Object.assign(e,m.eng);f(e);out['OLD:'+n]=await meas(m.c,m.sr)}
     return out}""")
    for k,v in r.items(): print(k,v)
    print(er)
