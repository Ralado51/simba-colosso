from playwright.sync_api import sync_playwright
src=open('sfx_fx.js').read()
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();er=[]
    pg.on('pageerror',lambda e:er.append(str(e)))
    pg.set_content('<html></html>');pg.add_script_tag(content=src)
    r=pg.evaluate("""async()=>{const out={};
     for(const name of SfxFX.names){
       const sr=44100,c=new OfflineAudioContext(2,sr*4,sr);
       const nb=c.createBuffer(1,sr,sr),d=nb.getChannelData(0);for(let i=0;i<sr;i++)d[i]=Math.random()*2-1;
       const sg=c.createGain();sg.gain.value=0.68;sg.connect(c.destination);const mg=c.createGain();mg.connect(c.destination);
       const eng={ctx:c,sfxGain:sg,musicGain:mg,noiseBuffer:nb};
       try{ SfxFX.play(eng,name,{dur:1,combo:5,pan:0.3}); const buf=await c.startRendering();
         const L=buf.getChannelData(0);let pk=0,sum=0,last=0;for(let i=0;i<L.length;i++){const v=Math.abs(L[i]);if(v>pk)pk=v;sum+=v*v;if(v>0.003)last=i}
         out[name]=[+pk.toFixed(3),+Math.sqrt(sum/L.length).toFixed(4),+(last/sr).toFixed(2)];
       }catch(e){out[name]='ERR '+e.message}}
     return out}""")
    for k,v in r.items(): print(k,v)
    print(er)
