from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});er=[]
    pg.on('pageerror',lambda e:er.append(str(e)));pg.on('console',lambda m:m.type=='error' and er.append(m.text))
    pg.goto('file:///home/claude/colosso/sfx_board.html');pg.wait_for_timeout(500)
    pg.click('#d3');pg.wait_for_timeout(300);pg.click('text=▶ Novo >> nth=0');pg.click('text=▶ Atual >> nth=0')
    pg.wait_for_timeout(500);pg.screenshot(path='sb.png',full_page=False);print(er)
