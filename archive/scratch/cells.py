import asyncio
from playwright.async_api import async_playwright
JS=r"""
()=>{
 const S=2; const keys=Object.keys(EnemySprites.MODELS);
 const cv=document.createElement('canvas'); const W=900,H=520; cv.width=W; cv.height=H; const c=cv.getContext('2d');
 c.fillStyle='#2B2421'; c.fillRect(0,0,W,H);
 EnemySprites.bake(S);
 const out=[]; let x=0,y=0;
 keys.forEach((k,i)=>{
   const m=EnemySprites.MODELS[k]; const a=m.atlas;
   // pick frames: dir 0 frame 0, a mid dir, mid frame
   const picks=[[0,0],[Math.floor(m.dirs/4)||1,Math.floor(m.FR/2)],[Math.floor(m.dirs/2)%m.dirs,m.FR-1]];
   picks.forEach((pk,j)=>{
     const idx=pk[0]*m.FR+pk[1]; const sx=(idx%m.cols)*m.cell, sy=Math.floor(idx/m.cols)*m.cell;
     const dx=10+(i%3)*(290), dy=10+Math.floor(i/3)*250 + 0;
     const sc=0.8; const dd=dx+j*95;
     c.drawImage(a,sx,sy,m.cell,m.cell,dd,dy,m.cell*sc*0.6,m.cell*sc*0.6);
     c.strokeStyle='rgba(255,0,0,.8)';c.strokeRect(dd+.5,dy+.5,m.cell*sc*0.6,m.cell*sc*0.6);
   });
   out.push(k+': cell '+m.cell+'px, '+m.dirs+'d x '+m.FR+'f, atlas '+a.width+'x'+a.height);
 });
 return {url:cv.toDataURL('image/png'),out,state:EnemySprites.state};
}
"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await b.new_page(); await pg.goto('file:///home/claude/colosso/enemy_models.html'); await pg.wait_for_timeout(1000)
        r=await pg.evaluate(JS)
        import base64; open('cells.png','wb').write(base64.b64decode(r['url'].split(',')[1]))
        print('\n'.join(r['out'])); print(r['state']); await b.close()
asyncio.run(main())
