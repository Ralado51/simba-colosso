import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True,
            args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width':1280,'height':720})
        logs=[]
        pg.on('console', lambda m: logs.append(f'[{m.type}] {m.text}'))
        pg.on('pageerror', lambda e: logs.append(f'[pageerror] {e}'))
        await pg.goto('file:///home/claude/colosso/colosso.html')
        await pg.wait_for_timeout(2500)
        await pg.click('#btnPlay')
        await pg.wait_for_timeout(2500)
        await pg.screenshot(path='p1.png')
        # try to skip tutorial/story
        vis = await pg.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.id+'|'+b.innerText.trim().slice(0,30))")
        print(vis)
        for k in ['Enter','Space']:
            await pg.keyboard.press(k)
        await pg.wait_for_timeout(1500)
        # move and attack
        await pg.keyboard.down('d')
        await pg.wait_for_timeout(4000)
        await pg.keyboard.up('d')
        await pg.screenshot(path='p2.png')
        await pg.wait_for_timeout(15000)
        await pg.screenshot(path='p3.png')
        fps = await pg.evaluate("new Promise(r=>{let n=0,t=performance.now();function f(){n++; if(performance.now()-t>2000) r(n/2); else requestAnimationFrame(f)}f()})")
        print('fps', fps)
        for l in logs[:30]: print(l)
        await b.close()
asyncio.run(main())
