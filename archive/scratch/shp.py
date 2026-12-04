import asyncio,sys
from playwright.async_api import async_playwright
F=sys.argv[1]; tag=sys.argv[2]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--no-sandbox']); pg=await b.new_page(viewport={'width':1100,'height':860})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file:///home/claude/colosso/'+F); await pg.wait_for_timeout(1500)
        await pg.click('#btnShop'); await pg.wait_for_timeout(900)
        for t in ['chars','arenas','tracks','cosmetics','upgrades','achievements']:
            await pg.click(f'[data-tab="{t}"]'); await pg.wait_for_timeout(500); await pg.screenshot(path=f'{tag}_{t}.png')
        await pg.click('[data-tab="cosmetics"]'); 
        for s in ['trails','projectiles']:
            await pg.click(f'[data-sub="{s}"]'); await pg.wait_for_timeout(400); await pg.screenshot(path=f'{tag}_{s}.png')
        print(errs); await b.close()
asyncio.run(main())
