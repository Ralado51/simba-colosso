import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await b.new_page(viewport={'width':1300,'height':760}); logs=[]
        pg.on('pageerror',lambda e:logs.append(str(e)))
        await pg.goto('file:///home/claude/colosso/sala_test.html'); await pg.wait_for_timeout(600)
        print(await pg.evaluate("render(460,390,3)"))
        await pg.locator('#a').screenshot(path='sa_center.png'); await pg.locator('#b').screenshot(path='sa_over.png')
        await pg.evaluate("render(0,0,3)"); await pg.locator('#a').screenshot(path='sa_tl.png')
        await pg.evaluate("render(920,780,3)"); await pg.locator('#a').screenshot(path='sa_br.png')
        print(logs); await b.close()
asyncio.run(main())
