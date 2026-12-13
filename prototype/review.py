from playwright.sync_api import sync_playwright
from pathlib import Path
import http.server,threading
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 t=b.new_page(viewport={'width':1920,'height':960})
 errors=[]
 t.on('pageerror',lambda e: (errors.append(str(e)),print(e)))
 t.goto('http://127.0.0.1:%d/index.html'%server.server_port)
 t.set_default_timeout(30000)
 def click(a):t.locator('[data-a="'+a+'"]:visible').first.click()
 t.screenshot(path='welcome.png')
 click('mopen')
 for j in range(4):
  click('mpage:'+str(j))
  t.mouse.move(0,0)
  t.wait_for_timeout(200)
  t.screenshot(path=f'page{j}.png')
  print(j,t.evaluate('''[...document.querySelectorAll('.sheet14 *')].filter(x=>x.clientHeight>1&&(x.scrollHeight>x.clientHeight+3||x.scrollWidth>x.clientWidth+3)).map(x=>[x.className?.baseVal||x.className,x.innerText?.slice(0,8),x.scrollHeight-x.clientHeight,x.scrollWidth-x.clientWidth]).slice(0,20)'''))
 assert not errors
 click('mreview')
 for i in range(3):
  click('madvance')
  if i<2:click('mreview')
 assert t.evaluate('result14().done')
 click('mpage:0')
 assert '8.00 / 8.00' in t.locator('.why').inner_text()
 click('mpage:2')
 click('minspect:1')
 click('minspect:2')
 click('mtrialstep:0');click('mchecked:0')
 click('msplit:1')
 assert t.locator('.mview').count()==2
 click('mai');t.locator('textarea').fill('量測');click('msend')
 assert '8.00' in t.locator('.messages').inner_text()
 click('mai');click('msplit:0');click('mcreate');click('close');click('mstart')
 click('create');t.locator('#params button').click();assert t.evaluate("project.dims==='154 × 78 × 12 mm'")
 click('start');t.set_input_files('#file','../cases/phone-case-rev-c/product.step')
 t.wait_for_function('project?.dims==="75.5 × 153.6 × 10 mm"',timeout=15000)
 click('start');click('sample')
 click('suggest');click('advance');click('advance');click('advance')
 assert t.evaluate('job().phase===6')
 assert not errors,errors
 print('Interactions OK')
