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
 t.evaluate('mountWorld=()=>{}')
 for mode in ['mopen','mrev']:
  click(mode)
  for lang in ['en','ja','ko','zh-Hans','zh-Hant']:
   t.select_option('.languagePicker',lang)
   t.evaluate('S.panes=[0,1];S.ai=true;render()')
   term=t.locator('[data-item] div').first.inner_text().strip().split('/')[0].strip()
   t.fill('.find14',term)
   assert t.locator('[data-item]:visible').count()>=1, (mode,lang,term)
   t.fill('.find14','xyz-987654')
   assert not t.locator('[data-item]:visible').count()
   t.fill('.find14','')
   click('mprompt:0')
   assert 'OP 10' in t.locator('.messages article').last.inner_text()
   t.evaluate('S.ai=false;render()')
   for n in range(4):
    t.evaluate('(n)=>{S.panes[0]=n;render()}',n)
    issues=t.evaluate("""()=>{
     const report=[]
     for(const el of document.querySelectorAll('.sheet14 *,.pro footer')){
       if(!el.clientWidth||!el.clientHeight||el.matches('.why,.num14,.flowrow,.rcTree,.bomScroll'))continue
       if(el.scrollWidth-el.clientWidth>3||el.scrollHeight-el.clientHeight>3)
         report.push([el.className?.baseVal||el.className,el.innerText?.slice(0,32),el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])
     }
     return report
    }""")
    if issues:errors.append((mode,lang,n,issues[:12]))

   for w,h in [(1366,768),(1536,864),(1920,960)]:
    t.set_viewport_size(dict(width=w,height=h))
    issues=t.evaluate("""()=>{
     const results=[]
     for(const split of [0,1,2]){
      for(const pair of [[0,1],[2,3],[1,3]]){
       S.panes=pair;S.split=split;S.ai=!!split;render();mFit()
       for(const e of document.querySelectorAll('.sheet14 button,.sheet14 .flowrow strong,.pro aside button,footer button,.languagePicker')){
        const parent=e.closest('.fit14,footer,aside').getBoundingClientRect(),r=e.getBoundingClientRect()
        if(!r.width||e.closest('.bomScroll,.rcTree'))continue
        if(e.scrollWidth>e.clientWidth+3||e.scrollHeight>e.clientHeight+3||r.left<parent.left-1||r.right>parent.right+1||r.bottom>parent.bottom+1)
          results.push([split,e.innerText||e.title,Math.round(r.right-parent.right),Math.round(r.bottom-parent.bottom)])
       }
      }
     }
     S.panes=[2,3];S.split=0;S.ai=false;render()
     return results
    }""")
    if issues:errors.append((mode,lang,w,issues[:5]))
   print(mode,lang,'checked')
  click('mstart')
 assert not errors,errors[:3]
