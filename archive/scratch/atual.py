import asyncio, base64
from playwright.async_api import async_playwright
JS = """
() => {
  const arena = GAME_DATA.ARENAS.find(a=>a.id==='sala')||GAME_DATA.ARENAS[0];
  const W=2200,H=1500, out={};
  function shot(name,cw,ch,camX,camY,vw,vh){
    const c=document.createElement('canvas'); c.width=cw; c.height=ch; const x=c.getContext('2d');
    x.fillStyle='#000'; x.fillRect(0,0,cw,ch);
    x.save(); x.scale(cw/vw,ch/vh); x.translate(-camX,-camY);
    Renderer.drawArenaWorld(x,arena,W,H,camX,camY,vw,vh,3.0);
    x.restore(); out[name]=c.toDataURL('image/jpeg',0.85);
  }
  shot('over',880,600,0,0,W,H*1.0+ (W*600/880-H));
  shot('center',1280,720,W/2-640,H/2-360,1280,720);
  shot('tl',1280,720,0,0,1280,720);
  shot('br',1280,720,W-1280,H-720,1280,720);
  return out;
}
"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--no-sandbox'])
        pg=await b.new_page(viewport={'width':1280,'height':720})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file:///home/claude/colosso/simba_colosso_sprites_vento.html')
        await pg.wait_for_timeout(2500)
        out=await pg.evaluate(JS)
        for k,v in out.items():
            open(f'at_{k}.jpg','wb').write(base64.b64decode(v.split(',')[1]))
        print(list(out), errs)
        await b.close()
asyncio.run(main())
