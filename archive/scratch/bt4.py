from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':760});er=[]
    pg.on('pageerror',lambda e:er.append(str(e)))
    pg.goto('file:///home/claude/colosso/simba_colosso_v15.html');pg.wait_for_timeout(1200)
    pg.evaluate("""()=>{document.body.innerHTML='<canvas id=cv width=1200 height=760 style="background:#3a2a26"></canvas>';document.body.style.margin=0;
    const c=document.getElementById('cv').getContext('2d');const ids=['bolota','cleide','chinelada','furacao','rainha','gato','tv','aranha'];
    ids.forEach((id,i)=>{for(let row=0;row<2;row++){const C=BossRoster.CFG[id];const bb={bossType:id,r:C.r,x:0,y:0,phase:row?2:1,state:row?'stun':'windup',heavy:true,windTotal:1,stateTimer:0.35,telegraphAngle:0,tx:90,ty:0,flashTimer:0,aim:0.3};
    c.save();c.translate(100+(i%4)*290,110+Math.floor(i/4)*380+row*170);c.scale(1,1);c.fillStyle='#fff';c.font='12px sans-serif';c.fillText(id+(row?' (stun)':' (windup)'),-40,-75);bb.x=0;bb.y=0;BossRoster.draw(c,bb,1.3);
    c.restore();}});}""")
    pg.screenshot(path='bt4.png');print(er)
