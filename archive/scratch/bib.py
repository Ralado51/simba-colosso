from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1100,'height':900});er=[]
    pg.on('pageerror',lambda e:er.append(str(e)));pg.on('console',lambda m:m.type=='error' and er.append(m.text))
    pg.goto('file:///home/claude/colosso/boss_intro_board.html');pg.wait_for_timeout(400)
    for i,(name,ms) in enumerate([('Chinelada',900),('Chinelada',1900),('Aranha do Canto',2400),('Rainha Roomba',1900)]):
        pg.click(f'#pick >> text={name}');pg.wait_for_timeout(ms);pg.screenshot(path=f'bib{i}.png',clip={'x':0,'y':120,'width':1100,'height':640})
    print(er)
