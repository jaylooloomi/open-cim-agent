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
 t.set_default_timeout(90000)
 def click(a):t.locator('[data-a="'+a+'"]:visible').first.click()
 t.screenshot(path='welcome.png')
 click('mrev')
 for j in range(4):
  click('mpage:'+str(j))
  t.mouse.move(0,0)
  t.wait_for_timeout(200)
  t.screenshot(path=f'rev{j}.png')
  print(j,t.evaluate('''[...document.querySelectorAll('.sheet14 *')].filter(x=>x.clientHeight>1&&(x.scrollHeight>x.clientHeight+3||x.scrollWidth>x.clientWidth+3)).map(x=>[x.className?.baseVal||x.className,x.innerText?.slice(0,8),x.scrollHeight-x.clientHeight,x.scrollWidth-x.clientWidth]).slice(0,20)'''))
 assert not errors
 def timeline():
  t.wait_for_timeout(180)
  assert t.evaluate("""[...document.querySelectorAll('.timeline14,.chain14,.worldtools')].every(el=>{
    const parent=el.getBoundingClientRect()
    return [...el.querySelectorAll('button')].every(b=>{
     const r=b.getBoundingClientRect()
     return r.left>=parent.left && r.right<=parent.right && r.top>=parent.top && r.bottom<=parent.bottom && r.bottom<=innerHeight && r.right<=innerWidth && b.scrollWidth<=b.clientWidth+1 && b.scrollHeight<=b.clientHeight+1 && b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    })
   })""")
 for w,h in [(1366,768),(1536,864),(1920,960)]:
  t.set_viewport_size(dict(width=w,height=h))
  timeline()
 t.locator('[data-camera="travel"]').click()
 assert "Makino F5" in t.locator("dialog").inner_text()
 click("close")
 t.locator('[data-camera="travel"]').click()
 def canvas_click(x,y):
  el=t.locator('canvas').first
  box=el.bounding_box()
  assert box['height']>160
  t.mouse.click(box['x']+box['width']*x,box['y']+box['height']*y)
 def orbit():
  c=t.locator('canvas').first
  before=t.evaluate("cameras[document.querySelector('.world').dataset.key].yaw")
  pos=c.bounding_box()
  x,y=pos['x']+pos['width']*.17,pos['y']+pos['height']*.72
  t.mouse.move(x,y)
  t.mouse.down();t.mouse.move(x+60,y+18,steps=3);t.mouse.up()
  t.mouse.wheel(0,-100);t.wait_for_timeout(1000);print('camera',t.evaluate('cameras'))
  assert t.evaluate('''before=>{let w=document.querySelector('.world'),a=cameras[w.dataset.key];return a.scale>1 && Math.abs(a.yaw-before)>.05}''',before)
 canvas_click(.265,.675)
 assert t.evaluate('picks()===18')
 print('factory picked',t.evaluate('picks()'))
 orbit()
 camera=t.evaluate('JSON.stringify(cameras)')
 t.select_option('.languagePicker','ja')
 assert t.evaluate("picks()===18 && document.documentElement.lang==='ja' && localStorage.getItem('oma-language')==='ja'")
 assert camera==t.evaluate('JSON.stringify(cameras)')
 click('mpage:2')
 canvas_click(.49,.24)
 print('bench picked',t.evaluate('picks()'))
 assert t.evaluate('picks()===1 || picks()===2')
 orbit()
 t.select_option('.languagePicker','ko')
 click('msplit:1')
 assert t.locator('canvas').count()==2
 timeline()
 click('msplit:2')
 timeline()
 click('msplit:1')
 click('mrow:16')
 assert t.evaluate('picks()===16')
 t.wait_for_timeout(450);t.screenshot(path='pair.png')
 click('mreview');click('madvance');click('mreview');click('madvance');click('mreview');click('madvance')
 assert t.evaluate('rcStatus().done')
 assert not errors
