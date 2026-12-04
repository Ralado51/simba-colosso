import asyncio
from playwright.async_api import async_playwright
JS = r"""
async()=>{
  const types=DEFS.map(d=>d.type), N=300;
  const cv=document.createElement('canvas');cv.width=1280;cv.height=720;const c=cv.getContext('2d');
  const items=[];for(let i=0;i<N;i++){const d=DEFS[i%6];items.push({d,x:40+Math.random()*1200,y:40+Math.random()*640,a:Math.random()*6.28})}
  const run=(fn,frames=40)=>{const t0=performance.now();for(let f=0;f<frames;f++){c.clearRect(0,0,1280,720);fn(f/60)}return (performance.now()-t0)/frames};
  // live
  const live=run(t=>items.forEach(it=>drawNew(c,it.d.type,it.x,it.y,it.d.r,t,it.a,{})));
  const old=run(t=>items.forEach(it=>drawOld(c,it.d.type,it.x,it.y,it.d.r,t,it.a,{})));
  // atlas: 8 dirs x 12 frames per type, 2x res
  const S=1,FR=12,DIRS=8,CELL=Math.ceil(DEFS[5].r*3.4*S);
  const t0=performance.now();
  const atlas={};
  DEFS.forEach(d=>{const a=document.createElement('canvas');a.width=CELL*FR;a.height=CELL*DIRS;const g=a.getContext('2d');
    for(let di=0;di<DIRS;di++)for(let f=0;f<FR;f++){g.save();g.setTransform(S,0,0,S,f*CELL+CELL/2,di*CELL+CELL/2);NEW[d.type](g,d.r,f/FR*Math.PI*2/9,di/DIRS*Math.PI*2,{});g.restore()}
    atlas[d.type]=a});
  const bake=performance.now()-t0;
  const blit=run(t=>items.forEach(it=>{const di=Math.round(it.a/(Math.PI*2)*DIRS)%DIRS;const f=Math.floor(t*10)%FR;const a=atlas[it.d.type];c.drawImage(a,f*CELL,di*CELL,CELL,CELL,it.x-CELL/2/S,it.y-CELL/2/S,CELL/S,CELL/S)}),200);
  
  c.imageSmoothingEnabled=false;
  const blit2=run(t=>items.forEach(it=>{const di=Math.round(it.a/(Math.PI*2)*DIRS)%DIRS;const f=Math.floor(t*10)%FR;const a=atlas[it.d.type];c.drawImage(a,f*CELL,di*CELL,CELL,CELL,(it.x-CELL/2)|0,(it.y-CELL/2)|0,CELL,CELL)}),200);
  return {blit2,live,old,blit,bake,cell:CELL,mem:DEFS.length*CELL*FR*CELL*DIRS*4/1e6};
}
"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await b.new_page(); await pg.goto('file:///home/claude/colosso/enemy_models.html'); await pg.wait_for_timeout(1000)
        print(await pg.evaluate(JS)); await b.close()
asyncio.run(main())
