import asyncio,sys
from playwright.async_api import async_playwright
f=sys.argv[1]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader'])
        pg=await b.new_page(viewport={'width':1100,'height':420})
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file:///home/claude/colosso/'+f)
        await pg.wait_for_timeout(800)
        r=await pg.evaluate("""(()=>{
          const cv=document.createElement('canvas');cv.width=1100;cv.height=420;cv.style.cssText='position:fixed;left:0;top:0;z-index:99999;background:#3a3040';document.body.appendChild(cv);
          const c=cv.getContext('2d');
          const chars=GAME_DATA.CHARACTERS;
          const accs=['none','oculos','laco','mago','aureola','asas'];
          const draw=(i,ch,acc,y,extra)=>{const rig=new SimbaRig(0,0);rig.reset(0,0);
            const x=70+i*140;for(let k=0;k<30;k++)rig.update(1/60,x,y,0,0,0,false,k/60);
            rig.barkOpen=extra&&extra.bark?1.2:0;
            c.save();c.translate(0,0);Renderer.drawSimba(c,x,y,rig,Object.assign({charDef:ch,accessoryId:acc,aimAngle:i%2?Math.PI:0.2,vx:0,vy:0,time:0.5+i,scale:3},extra||{}));c.restore();};
          chars.forEach((ch,i)=>draw(i,ch,'none',120));
          accs.forEach((a,i)=>draw(i,chars[0],a,300,i==2?{furyActive:true}:(i==3?{chargePct:0.7,bark:true}:{})));
          return chars.length;})()""")
        await pg.screenshot(path=sys.argv[2])
        print(r,errs)
        await b.close()
asyncio.run(main())
