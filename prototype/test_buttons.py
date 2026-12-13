"""Inventory rendered controls for both demo orders. WebGL tools use test_scene.py."""
import http.server, threading
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
from playwright.sync_api import sync_playwright
import csv

with sync_playwright() as p, open('buttons.csv','w',encoding='utf-8-sig',newline='') as f:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    writer=csv.writer(f)
    writer.writerow(['案例','分頁','區域','操作','按鈕','中心可點','回應'])
    failures=[]
    for mode in ('mopen','mrev'):
        page=browser.new_page(viewport={'width':1920,'height':960})
        page.on('pageerror',lambda error: failures.append(str(error)))
        page.goto('http://127.0.0.1:%d/index.html'%server.server_port,timeout=90000)
        page.evaluate("""mode=>{
            mountWorld=()=>{}
            document.querySelector('[data-a="'+mode+'"]').click()
            window.baseline=structuredClone(S);window.isRev=rev;window.seenDialogs=new Set()
            document.addEventListener('click',e=>{
                if(e.target.type==='file'){window.pickFile=true;e.preventDefault()}
            },true)
        }""",mode)
        for view in range(4):
            rows=page.evaluate("""view=>{
              const log=[], dialog=document.querySelector('dialog')
              function reset(ai){
                dialog.close();dialog.replaceChildren()
                S=structuredClone(window.baseline);rev=window.isRev
                S.ai=ai;S.panes[0]=view;professional=true;landing=false
                folders={};term=draft='';quick=0;window.pickFile=false
                document.querySelector('output').textContent=''
                render()
              }
              for(const ai of [false,true]){
                reset(ai)
                const controls=()=>[...document.querySelectorAll(ai?'aside button':'#app button[data-a], #app [data-a]:not(button)')].filter(e=>e.getClientRects().length)
                const count=controls().length
                for(let i=0;i<count;i++){
                  reset(ai)
                  const b=controls()[i],name=b.title||b.innerText.split('\\n')[0],action=b.dataset.a
                  const area=ai?'AI':b.closest('footer')?'導覽':'主畫面'
                  b.scrollIntoView({block:'nearest',behavior:'instant'})
                  const r=b.getBoundingClientRect()
                  const hit=b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
                  const before=document.querySelector('#app').innerHTML
                  b.click()
                  const msg=document.querySelector('output').textContent
                  const result=window.pickFile?'選擇檔案':dialog.open?'對話框 '+dialog.querySelector('h3')?.textContent:msg||
                    (before!==document.querySelector('#app').innerHTML?'畫面更新':'無反應')
                  log.push([area,action,name,hit,result])
                  if(!dialog.open)continue
                  // Replay through the originating control to preserve delegated events.
                  const queue=[[]]
                  while(queue.length){
                    const path=queue.shift()
                    const restore=()=>{
                      reset(ai)
                      controls()[i].click()
                      for(const index of path)dialog.querySelectorAll('button[data-a]')[index].click()
                    }
                    if(path.length)restore()
                    const title=dialog.querySelector('h3')?.textContent
                    const list=()=>dialog.querySelectorAll('button[data-a]')
                    const signature=title+'|'+Array.from(list(),el=>el.dataset.a).join(',')
                    if(window.seenDialogs.has(signature))continue
                    window.seenDialogs.add(signature)
                    const size=list().length
                    for(let j=0;j<size;j++){
                      if(j)restore()
                      const button=list()[j],cmd=button.dataset.a,label=button.title
                      button.scrollIntoView({block:'nearest',behavior:'instant'})
                      const box=button.getBoundingClientRect()
                      const reachable=button.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))
                      const prior=dialog.innerHTML
                      button.click()
                      const response=!dialog.open?'關閉或返回主畫面':prior!==dialog.innerHTML?'對話框更新':'無反應'
                      log.push(['彈窗 '+title,cmd,label,reachable,response])
                      if(dialog.open&&path.length<3)queue.push([...path,j])
                    }
                  }
                }
              }
              return log
            }""",view)
            for row in rows:
                record=['Rev C' if mode=='mrev' else 'M-014',('總覽','流程','工程','產線')[view],*row]
                writer.writerow(record)
                if not row[-2] or row[-1]=='無反應': failures.append(record)
            print(mode,view,len(rows),flush=True)
        page.close()
    browser.close()
    assert not failures,failures
