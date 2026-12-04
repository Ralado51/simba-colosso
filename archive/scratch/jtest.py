import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--no-sandbox']); pg=await b.new_page(viewport={'width':1280,'height':720})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and errs.append(m.text))
        await pg.goto('file:///home/claude/colosso/simba_colosso_itens.html'); await pg.wait_for_timeout(1800)
        await pg.click('#btnPlay'); await pg.wait_for_timeout(800); await pg.click('#btnStorySkip'); await pg.wait_for_timeout(800); await pg.click('#btnSkipTutorial'); await pg.wait_for_timeout(1000)
        print(await pg.evaluate("ItemSprites.ready+' '+ItemSprites.state.bakeMs.toFixed(0)+'ms '+(ItemSprites.state.bytes/1e6).toFixed(1)+'MB'"))
        await pg.evaluate("""(()=>{const G=window.__SIMBA_GAME__.engine,p=G.player;G.enemies.length=0;G.props.length=0;
          ['cushion','box','vase','bowl','mushroom','lantern','holo','speaker','urn','brazier'].forEach((k,i)=>G.props.push({kind:k,x:p.x-260+i*58,y:p.y-130+(i%2)*40,r:22,hp:20,maxHp:20,flash:0}));
          const ks=[['xp',3],['xp',12],['xp',32],['coin',10],['heal',28],['magnet',1],['chest',60]];
          for(let i=0;i<28;i++){const q=ks[i%7];G.pickups.push({kind:q[0],val:q[1],x:p.x-250+(i%14)*38,y:p.y+90+Math.floor(i/14)*40,r:9,tutorialTag:false})}
          G.breakProp(0);return 1})()""")
        await pg.wait_for_timeout(250); await pg.screenshot(path='j1.png')
        print(errs); await b.close()
asyncio.run(main())
