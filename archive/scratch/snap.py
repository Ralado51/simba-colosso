import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await b.new_page(viewport={'width':1280,'height':900},device_scale_factor=1)
        logs=[]
        pg.on('console',lambda m:logs.append(m.text)); pg.on('pageerror',lambda e:logs.append('ERR '+str(e)))
        await pg.goto('file:///home/claude/colosso/enemy_models.html')
        await pg.wait_for_timeout(1500)
        await pg.select_option('#dirSel','0')
        await pg.wait_for_timeout(600)
        h=await pg.evaluate('document.body.scrollHeight')
        print('height',h,logs)
        cards=await pg.query_selector_all('.card')
        for i,c in enumerate(cards):
            await c.screenshot(path=f'm{i}.png')
        hz=await pg.query_selector('.horde')
        await hz.screenshot(path='mh.png')
        await b.close()
asyncio.run(main())
