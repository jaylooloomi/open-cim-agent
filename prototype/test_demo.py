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
 t.set_default_timeout(40000)
 def click(a):t.locator('[data-a="'+a+'"]:visible').first.click()
 t.screenshot(path='welcome.png')
 click('create');t.screenshot(path='form.png');click('close')
 def act(a):
  t.locator('dialog [data-a="m'+a+'"]').first.click()
 for mode,key in [('mopen','page'),('mrev','rev')]:
  click(mode)
  for page in [2,0,1,3]:
   click('mpage:'+str(page))
   t.mouse.move(0,0)
   t.wait_for_timeout(220)
   t.screenshot(path=key+str(page)+'.png')
   if page==0:
    t.locator('.find14').fill('模')
    click('mfilter:1')
    assert t.evaluate('quick===1')
    click('mfilter:0')
   if page in [0,2]:
    toggles=t.locator('.disclosure').evaluate_all('(els)=>els.map(e=>e.dataset.a)')
    for toggle in toggles:
     for state in ['false','true']:
      click(toggle)
      assert t.locator('[data-a="'+toggle+'"]').first.get_attribute('aria-expanded')==state
   print(key,page,'OK')
  click('mroute:1');assert 'OP 20' in t.locator('dialog').inner_text();click('close')
  click('mpage:1')
  for n in range(8):
   t.locator('[data-a="mstage:'+str(n)+'"] strong').first.click()
   assert '估計工時' in t.locator('dialog').inner_text()
   click('close')
  click('mai')
  t.locator('aside textarea').fill('目前排程')
  click('msend')
  assert 'OP 10' in t.locator('.messages').inner_text()
  click('msplit:1')
  t.screenshot(path=key+'-split.png')
  click('msplit:0');click('mai')
  click('mtool:1');act('material:1');assert '0.19' in t.locator('dialog').inner_text()
  act('tool:2');act('plan');act('tool:6');act('shift')
  assert '11:00' in t.locator('dialog').inner_text()
  t.screenshot(path='schedule.png')
  act('tool:2');act('tool:3');act('version');act('tool:4');act('cutter:2');act('tool:3')
  assert 'r02' in t.locator('dialog').inner_text()
  act('tool:5');act('simulate:1');act('simulate:5');act('tool:8')
  with t.expect_download() as download:act('csv')
  assert download.value.suggested_filename.endswith('.csv')
  click('mtool:8');act('assembly')
  for i in range(3):act('verify:'+str(i))
  act('review')
  for i in range(3):
   act('advance')
   if i<2:click('mnotice')
  click('mtool:8');act('assembly');act('dryrun')
  assert 'T0' in t.locator('dialog').inner_text()
  click('close');click('mstart')
  print(key,'demo passed')
 assert not errors
