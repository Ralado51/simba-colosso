import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--no-sandbox'])
        for (w,h,tag) in ((915,700,'a'),(1280,720,'b'),(420,800,'c')):
            pg=await b.new_page(viewport={'width':w,'height':h})
            errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto('file:///home/claude/colosso/simba_colosso_v14.html'); await pg.wait_for_timeout(1300)
            await pg.click('#btnShop'); await pg.wait_for_timeout(1500)
            await pg.screenshot(path=f'sp_{tag}.png'); print(tag,errs); await pg.close()
        await b.close()
asyncio.run(main())
