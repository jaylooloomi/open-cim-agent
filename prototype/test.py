from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 t=b.new_page(viewport={'width':1500,'height':900})
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 import http.server,threading
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler)
 threading.Thread(target=server.serve_forever,daemon=True).start()
 t.goto('http://127.0.0.1:%d/index.html'%server.server_port)
 t.set_default_timeout(15000)
 def click(a):t.locator('[data-a="'+a+'"]').first.click()
 def check(s):assert t.evaluate(s),s
 print(errors,flush=True)
 click('sample')
 t.wait_for_timeout(500);t.screenshot(path='/tmp/home.png')
 click('split:1');check('all("canvas").length===2')
 click('goto:0:2');click('feat:1');click('feat:0');click('advance')
 check('job().phase===4')
 click('advance');click('advance')
 check('job().phase===6 && evidence()[1]==="0.000"')
 click('ask:0');click('ai');click('split:2');click('swap');click('goto:0:1')
 t.reload();check('job().phase===6 && S.split===2 && !S.ai && S.chat.length===1')
 click('sample');click('goto:0:3');click('expand');click('tick');click('photo:0');click('space:0')
 click('back');check('S.clock===0');click('forward');check('S.clock===1')
 t.screenshot(path='/tmp/plantview.png')
 click('goto:0:0');t.locator('.search input').fill('電極')
 check('all(".item:not([hidden])").length===2')
 click('part:16');t.select_option('#orders','1');click('reset');click('confirm')
 check('special() && job().phase===3')
 print(errors);assert not errors
 t.set_viewport_size({'width':1800,'height':960})
 click('goto:0:2');click('split:1')
 def drag(selector,delta):
  box=t.locator(selector).first.bounding_box()
  x,y=box['x']+box['width']/2,box['y']+box['height']/2
  t.mouse.move(x,y);t.mouse.down();t.mouse.move(x+delta,y,steps=4);t.mouse.up()
 drag('#divider',-55);check('S.ratio<49')
 drag('#grip',-25);check('S.width>270')
 t.wait_for_timeout(350)
 t.screenshot(path='/tmp/split.png')
 t.select_option('[data-pane="1"]','2');click('mesh:1:8')
 check('meshID(0)===6 && meshID(1)===8')
 drag('canvas',50);check('cam[0].x!==cam[1].x')
 assert not errors,errors
