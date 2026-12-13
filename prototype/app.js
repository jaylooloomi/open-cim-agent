const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=n=>'<i data-lucide="'+n+'"></i>'
const btn=(id,label='',ic='',cl='',title=label)=>`<button data-a="${id}" class="${cl}" title="${esc(title.replace(/<[^>]*>/g,""))}" aria-label="${esc(title.replace(/<[^>]*>/g,""))}">${ic?icon(ic):''}${label}</button>`
const opts=(a,v)=>a.map((n,i)=>`<option value="${i}" ${i==v?'selected':''}>${n}</option>`).join('')
const modes=['工廠總覽','流程管理','工程工作台','3D 工廠'],icons=['layout-dashboard','list-tree','box','factory']
const orders=['手機殼模具 · Rev C','感測器外殼 · Rev B','接線盒上蓋 · Rev A','手機殼模具 · 備件','感測器外殼 · 備件']
const flow=['產品設計','模具設計與拆模','CAE 工程分析','BOM 與工程圖','CAPP 製程規劃','虛擬裝夾與基準','CAM 與 CMM 編程','加工與量測','模具組立','試模與成品驗收']
const desc=['確認產品外形與版本','檢視分模面與封膠位置','檢查材料與熱變形','確認圖面與零件版本','規劃加工路由','確認定位面與工件座標','產生刀路與量測計畫','追蹤去料、量測與返工','檢查干涉與裝配順序','核對成品與設計差異']
const status=['待派工','加工中','待量測','待返工','返工中','待複測','已通過']
const actions=['派工','完成加工','執行量測','派發返工','完成返工','執行複測','']
const machines=['CNC-01','CNC-02','CNC-03','CNC-04','CNC-05','EDM-01','EDM-02','EDM-03','WEDM-01','WEDM-02','CMM-01','CMM-02','機械臂 A','機械臂 B','機械臂 C']
const names='公模仁 母模仁 固定板 頂針板 支撐板 可動模板 導柱 導套 模腳 定位環 頂針 滑塊 澆口套 回位銷 壓板 托盤 雙肋槽電極 型腔電極'.split(' ')
const ids=['B','A',...Array.from({length:14},(_,i)=>'P'+String(i+1).padStart(2,'0')),'E01','E02']
const phases=[3,6,6,1,2,0,6,6,0,2,1,0,6,6,0,6,6,1]
const key='oma-v4-d-2'
function seed(){
 return {order:0,part:0,feat:0,panes:[0,3],split:0,ratio:50,ai:true,width:254,clock:0,speed:1,stage:7,chat:[],fold:{},jobs:orders.map((_,o)=>names.map((name,n)=>{
 const phase=phases[(n+o*3)%18],num=o*18+n
 const history=['圖面確認','製程建立','毛坯備料','定位完成',status[phase]].map((x,k)=>[k*17-78-num%6,x])
 return {phase,history,route:n===0?5+o%3:n===11?8+o%2:(n+o)%5,elapsed:num%7,fail:num%5===4,depth:((num*7)%60+10)/10}
 }))}
}
let S=seed()
try{S=JSON.parse(localStorage.getItem(key))||S}catch{}
let past=[],future=[]
let playing=false,views=[],q='',filter=0,timer,cam={},draft='',model=[-1,-1],station=-1
const job=()=>S.jobs[S.order][S.part],jobs=()=>S.jobs[S.order],special=()=>!S.order&&!S.part
const features=()=>special()?['雙肋槽','鏡頭孔凸台','分模面']:['基準面','外輪廓','定位面']
const loc=j=>[2,3,5,6].includes(j.phase)?10+j.route%2:j.route
const label=()=>ids[S.part]+' '+names[S.part]
const time=m=>new Date(Date.UTC(2026,11,14,9,30+m)).toISOString().slice(11,16)
const warn=j=>j.phase===3
const pill=(x,c='')=>`<mark class="${c}">${x}</mark>`
const badge=j=>pill(status[j.phase],warn(j)?'warn':j.phase===6?'good':j.phase===0?'':'blue')
function save(){if(landing||project)return;try{localStorage.setItem(key,JSON.stringify(S))}catch{toast('此瀏覽器無法儲存，狀態只保留在本頁')}}
function toast(msg){$('output').textContent=tr(msg);clearTimeout(timer);timer=setTimeout(()=>$('output').textContent='',2600)}
function select(n){S.part=n;S.feat=0;station=-1;model=[-1,-1];cam={};S.fold[n>=16?1:0]=false}
function action(j=job()){return actions[j.phase]?btn('advance',actions[j.phase],'arrow-right','primary'):pill('本件量測通過','good')}
function checkpoint(){
 past.push(JSON.stringify([S.clock,S.jobs]))
 if(past.length>60)past.shift()
 future=[]
}
function travel(back){
 playing=false
 const stack=back?past:future
 if(!stack.length)return toast(back?'已到本次操作起點':'尚無可重播事件')
 const target=back?future:past
 target.push(JSON.stringify([S.clock,S.jobs]))
 ;[S.clock,S.jobs]=JSON.parse(stack.pop())
 model=[-1,-1];station=-1
}
function advance(j){
 if(j.phase===6)return
 j.phase=j.phase===2?(j.fail?3:6):j.phase+1
 j.elapsed=0;j.history.push([S.clock,status[j.phase]+' · '+machines[loc(j)]])
 if(j===job()){model=[-1,-1];station=-1}
}
function evidence(){
 const j=job(),done=j.phase===6
 if(special()&&!S.feat)return ['產品干涉體積',done?'0.000':steps[7].data.overlap_mm3.toFixed(3),'mm³',done?'複測 · 初測 20.919 mm³':'初測 · 目標 0 mm³']
 if(special())return [features()[S.feat],'未量測','','無獨立量測紀錄']
 return ['尺寸偏差',done?'+0.006':j.phase>=3?'−0.060':'—','mm','模擬公差 ±0.020 mm']
}
function metric(){
 let [name,val,unit,note]=evidence()
 return `<div class="metric"><small>${name}</small><div>${val} <small>${unit}</small></div><small>${note}</small></div>`
}
function history(){return job().history.slice().reverse().map(([t,x])=>`<p class="event"><small>${time(t)}</small>${x}</p>`).join('')}
const title=(s,right='')=>`<h3>${s}${right}</h3>`
function bom(tree=false){
 return `<section class="bom">${title(tree?'BOM 與特徵':'零件與電極',pill('18 件'))}
 <div class="search">${icon('search')}<input placeholder="搜尋零件、編號、工站" value="${esc(q)}"></div>
 <div class="filters">${['全部','待返工','進行中'].map((n,i)=>btn('filter:'+i,n,'',filter===i?'active':'')).join('')}</div>
 <div class="list">${[0,1].map(k=>`<button class="group" data-a="fold:${k}">${icon(S.fold[k]?'chevron-right':'chevron-down')}${k?'製造電極 · 2':'模具零件 · 16'}</button>`+ (S.fold[k]?'':jobs().map((j,n)=>{
 if(+(n>=16)!==k)return ''
 return `<div class="item" data-n="${n}"><button class="part ${S.part===n?'chosen':''}" data-a="part:${n}">${icon(k?'zap':'box')}<span><b>${ids[n]}　${names[n]}</b><small>${machines[loc(j)]}</small></span>${badge(j)}</button>${tree&&S.part===n?features().map((f,i)=>btn('feat:'+i,'F0'+(i+1)+'　'+f,'scan',i===S.feat?'chosen':'')).join(''):''}</div>`
 }).join(''))).join('')}</div></section>`
}
function detail(){
 return `<section class="detail">${title(label(),badge(job()))}<div class="pad">${metric()}<div class="line">${action()}${btn('history','紀錄','history')}</div><hr><b>工序履歷</b>${history()}</div></section>`
}
function overview(k){
 const counts=[6,1,3,0].map(p=>jobs().filter(j=>p===1?[1,2,4,5].includes(j.phase):j.phase===p).length)
 return `<div class="summary">${['已通過','進行中','待返工','待派工'].map((n,i)=>`<div>${icon(['circle-check','activity','triangle-alert','clock'][i])}${n}<strong>${counts[i]}</strong></div>`).join('')}</div>
 <div class="layout overview">${bom()}<section class="preview">${title('選取零件',pill('F0'+(S.feat+1)+' · '+features()[S.feat]))}${viewport(k)}<div class="line pad">${btn('goto:'+k+':2','工程工作台','box')}${btn('goto:'+k+':3','定位工站','map-pin')}</div></section>${detail()}</div>`
}
function workflow(k){
 return `<div class="layout workflow"><section>${title('製造流程',pill('工序模擬'))}${flow.map((n,i)=>`<button data-a="stage:${i}" class="step ${i===S.stage?'chosen':''}"><small>${('0'+(i+1)).slice(-2)}</small>${icon(['box','boxes','waves','files','route','axis-3d','code','scan','combine','clipboard-check'][i])}<span><b>${n}</b><small>${desc[i]}</small></span>${i===7?badge(job()):pill(['已匯入','候選模型','待分析','草稿','待規劃','待設定','待編程','','未組立','未開始'][i])}${icon('chevron-right')}</button>`).join('')}</section>
 <section>${title(flow[S.stage])}<div class="pad"><b>${label()}</b><p>${desc[S.stage]}</p>${S.stage===7?metric()+action()+history():`<p>${['產品版本與外形','公模、母模與分模面','材料與邊界條件尚未確認','18 件候選零件，含 2 件電極','工站候選 '+machines[job().route],'基準 WCS-01 待校正','離線編程尚未驗證','','尚有 '+jobs().filter(j=>j.phase!==6).length+' 件未通過量測','等待組立與工程審查'][S.stage]}</p>${btn('goto:'+k+':2','檢視模型','box')}`}</div></section></div>`
}
function meshID(k){
 if(project)return -3
 if(S.order!==0||![0,1,16].includes(S.part))return -2
 if(model[k]>=0)return model[k]
 return S.part===1?2:S.part===16?4:job().phase>=5?8:6
}
const models={0:'產品',2:'母模仁',4:'電極',6:'初加工',8:'返工後',10:'合模',11:'反推成品'}
function viewport(k){
 let id=meshID(k)
 return `<div class="viewport" data-k="${k}"><label>${project?(project.params?'參數模型':'STEP'):id<0?'簡化示意':models[id]+' · STEP'} </label><div class="tools">${btn('resetcam:'+k,'','scan','','重設視角')}${btn('wire:'+k,'','pentagon','','切換線框')}</div><small>拖曳旋轉　滾輪縮放</small></div>`
}
function bench(k){
 return `<div class="layout bench">${bom(true)}<section class="preview">${title('工程模型',pill('WCS-01'))}
 ${meshID(k)<0?'':`<div class="models">${Object.entries(models).map(([i,n])=>btn('mesh:'+k+':'+i,n,'',meshID(k)==i?'active':'')).join('')}</div>`}
 ${viewport(k)}<div class="pad">${label()}　/　${features()[S.feat]}　·　${meshID(k)<0?'模擬資料':'模型預覽不變更量測狀態'}</div></section>${detail()}</div>`
}
function factory(k){
 let at=station<0?loc(job()):station
 return `<div class="layout factory"><section class="preview">${title('自動化產線',btn('locate','追蹤零件','locate-fixed'))}
 <div class="models">${btn('photo:'+k,'配置示意','image',cam[k]?.photo?'active':'')}${btn('space:'+k,'自由視角','orbit',!cam[k]?.photo?'active':'')}${btn('resetcam:'+k,'重設','scan')}</div>
 ${cam[k]?.photo?`<div class="photo" style="background-image:url(${assets.factory})">${[['CNC',0,32,16],['EDM',5,63,10],['CMM',10,79,37],['搬運',12,42,48]].map(([n,i,x,y])=>`<button data-a="station:${i}" style="left:${x}%;top:${y}%">${n}</button>`).join('')}</div>`:`<div class="viewport" data-k="${k}" data-f="1"><label>示意配置 · ${machines[at]}</label><small>拖曳旋轉　滾輪縮放　點選機台</small></div>`}
 <div class="line pad">${btn('back','','undo-2','','回退一個事件')}${btn('forward','','redo-2','','重播一個事件')}${btn('play',playing?'暫停':'播放',playing?'pause':'play','primary')}${btn('tick','+1 分','step-forward')}<select id="speed${k}" data-speed>${opts(['1×','5×','15×'],[1,5,15].indexOf(S.speed))}</select><b>${time(S.clock)}</b></div></section>
 <section>${title('工站追蹤',pill('15 台'))}<div class="pad"><b>${label()} → ${machines[loc(job())]}</b><p>${badge(job())}</p>${action()}</div>${machines.map((m,i)=>`<button class="step ${at===i?'chosen':''}" data-a="station:${i}">${icon(i>=12?'bot':'cpu')}<span>${m}</span>${pill(jobs().filter(j=>loc(j)===i&&j.phase!==6).length+' 件')}</button>${at===i?jobs().map((j,n)=>loc(j)===i&&j.phase!==6?btn('part:'+n,ids[n]+' '+names[n],'box'): '').join(''):''}`).join('')}</section></div>`
}
const T=THREE
function mount(el){
 const k=+el.dataset.k,f=!!el.dataset.f,id=meshID(k),a=cam[k]??={}
 let r
 try{r=new T.WebGLRenderer({antialias:true,alpha:true})}catch{el.insertAdjacentHTML('beforeend',f?'<img src="'+assets.factory+'">':'<p>需啟用 WebGL 才能旋轉模型</p>');return}
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,1,4000),g=new T.Group()
 scene.add(g);el.append(r.domElement);r.setPixelRatio(Math.min(1.6,devicePixelRatio))
 const box=(x,y,z,w,d,h,color,parent=g)=>{
 let ob=new T.Mesh(new T.BoxGeometry(w,d,h),new T.MeshStandardMaterial({color}))
 ob.position.set(x,y,z);parent.add(ob);return ob}
 if(f){
 for(let y of [-110,-48,48,110])box(0,y,0,355,1,.2,0xe0ae39)
 for(let x=-170;x<=170;x+=10)for(let y of [-35,35])box(x,y,0,6,1,.2,0xffb734)
 for(let x=-160;x<=160;x+=20)box(x,0,-.92,.35,244,.2,0x445c70)
 for(let y=-120;y<=120;y+=20)box(0,y,-.92,370,.35,.2,0x445c70)
 for(let x of [-168,-102,-34,34,102,168]){
   for(let y of [-25,25])box(x,y,10,1,1,21,0xffae16)
 }
 for(let y of [-25,25])box(0,y,20,337,.8,.8,0xffae16)
 box(0,0,1,333,9,3,0x798590)
 box(0,0,-4,370,245,6,0x26394c)
 const at=station<0?loc(job()):station
 for(let n=0;n<15;n++){
 const x=n<10?(n%5-2)*68:(n-12)*68,y=n<5?82:n<10?-82:0
 const cell=new T.Group();cell.userData.station=n;cell.position.set(x,y,0);g.add(cell)
 const c=n===at?0xffb03d:0xc9d9e9
 box(0,0,2,56,42,5,n===at?0xff8c18:0x374e64,cell)
 if(n===10||n===11){
 box(0,0,10,48,36,12,0x60758b,cell)
 box(0,0,17,48,36,3,0xaebed3,cell)
 for(let x of [-21,21])box(x,1,30,6,10,28,c,cell)
 box(0,1,44,49,12,8,c,cell)
 box(2,-5,40,8,8,16,0xe3e8ed,cell)
 box(2,-5,28,2,2,9,0x272f35,cell)
 box(0,-5,20,18,11,3,0x6e7981,cell)
 }else if(n>=12){box(0,0,9,20,20,12,0x465568,cell);box(0,0,24,9,11,27,0xf59520,cell);box(10,0,36,30,9,9,0xffb13e,cell);box(22,0,29,6,7,12,0x47576a,cell)
 for(let x of [0,20])box(x,-5,36,7,2,7,0x253845,cell)
 for(let x of [18,26])box(x,0,21,2,5,7,0xced4d9,cell)}
 else{
 box(0,0,10,49,38,11,0x546776,cell);box(0,12,28,48,12,32,c,cell)
 for(let s of [-1,1])box(s*21,-4,28,7,25,30,c,cell)
 box(0,0,44,49,37,4,c,cell);box(0,-14,28,34,3,23,0x193648,cell)
 box(0,-16,28,1,1,24,c,cell);box(23,-20,29,8,5,15,0x101e2a,cell);box(23,-23,32,6,1,5,0x39ddd3,cell)
 box(17,8,50,3,3,8,n===at?0xff792c:0x21b6a2,cell)}
 if(n===loc(job()))box(0,-24,8,22,12,5,0xff9d00,cell)
 }
 for(let y of [-40,40])box(0,y,0,334,2,1,0x27d7cd)
 }else if(project){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(project.mesh,3))
 geo.computeVertexNormals()
 const size=geo.computeBoundingSphere()||geo.boundingSphere.radius
 geo.center().scale(100/size,100/size,100/size)
 g.add(new T.Mesh(geo,new T.MeshStandardMaterial({color:0xb6c9de,side:T.DoubleSide,wireframe:!!a.wire})))
 if(!a.wire&&project.mesh.length<1000000)g.add(new T.LineSegments(new T.EdgesGeometry(geo,18),new T.LineBasicMaterial({color:0x3a5062})))
 }else if(id<0){
 box(0,0,0,120,160,24,0x9fadbf);box(0,0,18,85,130,12,0xc0d4e4)
 for(let x of [-49,49])for(let y of [-68,68])box(x,y,13,7,7,2,0x43576d)
 g.children.forEach(o=>o.material.wireframe=!!a.wire)
 }else{
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(steps[id].mesh,3));geo.computeVertexNormals()
 g.add(new T.Mesh(geo,new T.MeshStandardMaterial({color:id===4?0xd39655:0xb6c9de,side:T.DoubleSide,wireframe:!!a.wire})))
 g.add(new T.LineSegments(new T.EdgesGeometry(geo,20),new T.LineBasicMaterial({color:0x40556b,transparent:true,opacity:.55})))
 if([6,8].includes(id)&&special()){
 if(S.feat===0)for(const x of [-15,15]){let ob=new T.Mesh(new T.CapsuleGeometry(1.5,21,6,10),new T.MeshBasicMaterial({color:0xffac26}));ob.position.set(x,-22,8);g.add(ob)}
 if(S.feat===1)box(-12,48,10,25,27,.25,0xffb23a)
 if(S.feat===2)box(0,-88,0,120,18,.2,0xffb23a)
 }
 }
 const bb=new T.Box3().setFromObject(g),size=bb.getSize(new T.Vector3()).length()
 g.position.sub(bb.getCenter(new T.Vector3()))
 scene.add(new T.HemisphereLight(0xffffff,0x95b0ce,1.25))
 for(let [x,y,z,l] of [[0,1,2,1.7],[2,-2,-1,1.35]]){let d=new T.DirectionalLight(0xffffff,l);d.position.set(x,y,z);scene.add(d)}
 camera.up.set(0,0,1)
 function draw(){
 const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return
 r.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()
 let theta=a.x??(f?.28:1.06),phi=a.y??(!f&&[0,2,11].includes(id)?-.84:.78)
 camera.position.set(Math.sin(theta)*Math.cos(phi),-Math.cos(theta)*Math.cos(phi),Math.sin(phi)).multiplyScalar(size*(f?1.84:1.89)/Math.min(1,camera.aspect)/(a.zoom||1))
 camera.lookAt(0,0,0);camera.setViewOffset(w,h,a.px||0,a.py||0,w,h);r.render(scene,camera)}
 let move=0
 el.onpointerdown=e=>{if(e.target!==r.domElement)return;el.setPointerCapture(e.pointerId);move=0}
 el.onpointermove=e=>{if(!el.hasPointerCapture(e.pointerId))return;if(a.pan){a.px=(a.px||0)-e.movementX;a.py=(a.py||0)-e.movementY;draw();return}move+=Math.abs(e.movementX)+Math.abs(e.movementY);a.x=(a.x??(f?.28:1.06))-e.movementX*.01;a.y=Math.max(-1.54,Math.min(1.54,(a.y??Math.asin(camera.position.z/camera.position.length()))+e.movementY*.01));draw()}
 el.onpointerup=e=>{if(!f||move>4)return;let rect=el.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera)
 let n=ray.intersectObject(g,true)[0]?.object.parent.userData.station;if(n!=null){station=n;render()}}
 el.onwheel=e=>{e.preventDefault();a.zoom=Math.max(.5,Math.min(5,(a.zoom||1)*Math.exp(-e.deltaY*.001)));draw()}
 const ro=new ResizeObserver(draw);ro.observe(el);draw()
 views.push(()=>{ro.disconnect();scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});r.dispose();r.forceContextLoss()})
}
function ai(){
 const j=job(),a=warn(j)?(special()?'兩條肋槽與產品干涉 20.919 mm³，請核對 E01 電極並安排返工。':'初測尺寸超差，建議安排返工。'):j.phase===6?'本件已通過模擬量測。請確認其他零件狀態。':'目前位於 '+machines[loc(j)]+'，下一步為「'+actions[j.phase]+'」。'
 return `<div id="grip"></div><aside>${title(icon('sparkles')+' AI Agent',btn('ai','','panel-right-close','','收合助理'))}
 <div class="chat"><small>離線助理　·　規則模擬</small><h4>${label()} / ${features()[S.feat]}</h4>
 <div class="answer">${a}<p>${btn('history','檢查紀錄','file-text')}</p></div>
 <h4>目前任務</h4>${['確認零件版本','初次加工','初次量測','返工處置','完成複測'].map((s,i)=>`<p class="task">${icon(j.phase>=[0,2,3,5,6][i]?'circle-check':'circle-dashed')}${s}</p>`).join('')}
 ${action()}${S.chat.filter(x=>x.o===S.order).map(x=>`<div class="me">${esc(x.q)}</div><div class="answer"><small>${x.name}</small><p>${x.a}</p></div>`).join('')}</div>
 <div class="pad"><div class="line">${btn('ask:0','目前進度')}${btn('ask:1','異常清單')}</div><form><textarea placeholder="詢問進度、異常或工件位置…" maxlength="400">${esc(draft)}</textarea>${btn('send','','arrow-up','primary','送出')}</form></div></aside>`
}
function ask(s){
 if(professional)return mAsk()
 if(!s.trim())return
 if(project){project.chat.push(s);draft='';render();$('.messages').scrollTop=1e6;return}
 const list=jobs().flatMap((j,i)=>warn(j)?[ids[i]+' '+names[i]]:[])
 const a=/異常|阻擋|失敗/.test(s)?list.join('、')||'目前無待返工項目':/位置|在哪|工站/.test(s)?machines[loc(job())]:/進度|狀態|任務/.test(s)?jobs().filter(j=>j.phase===6).length+' / 18 件已通過，選取件'+status[job().phase]+'。':/量測|干涉|返工|派工/.test(s)?evidence().join(' ')+'。請使用任務按鈕確認操作。':'可查詢「進度」、「工站位置」、「異常清單」或「量測」。'
 S.chat.push({q:s,a,o:S.order,name:label()});draft='';render();$('.chat,.messages').scrollTop=1e6
}
function fit(){
 $('#app').style.setProperty('--aside',Math.min(S.width,compact()?Math.max(245,innerWidth-825):innerWidth*.4)+'px')
 $('#app').style.setProperty('--ratio',S.ratio+'%')
}
function filterRows(){
 all('.item').forEach(e=>{let j=jobs()[e.dataset.n];e.hidden=!e.textContent.toLowerCase().includes(q.toLowerCase())||(filter===1&&!warn(j))||(filter===2&&[0,3,6].includes(j.phase))})
 all('.list').forEach(e=>{e.querySelector('.empty')?.remove();if(!e.querySelector('.item:not([hidden])'))e.insertAdjacentHTML('beforeend','<p class="empty pad">無顯示項目，請展開分組或調整篩選。</p>')})
}
function render(){
 const scroll=all('.pane section,.list,.chat,.pane').map(e=>[e.className,e.scrollTop])
 views.forEach(f=>f());views=[]
 const panes=S.panes.slice(0,S.split?2:1)
 const styled=professional||landing||project||compact()
 $('#design').media=styled?'all':'not all'
 $('#workspace').media=styled?'not all':'all'
 if(landing)$('#app').innerHTML=startPage()
 else if(professional)mRender()
 else if(project)$('#app').innerHTML=projectPage()
 else if(compact())designPage()
 else $('#app').innerHTML=`<header>${homeBrand()}<nav>${modes.map((n,i)=>btn('goto:0:'+i,n,icons[i],S.panes[0]===i?'active':'')).join('')}</nav><div class="line">${['square','columns-2','rows-2'].map((ic,i)=>btn('split:'+i,'',ic,S.split===i?'active':'',['單一視窗','左右分割','上下分割'][i])).join('')}${!S.split&&innerWidth>=1080?btn('compact','精簡','','','返回設計檢視'):''}${btn('swap','','arrow-left-right','','交換視窗')}${btn('full','','maximize','','全螢幕')}${btn('ai','AI','sparkles',S.ai?'active':'')}${btn('reset','','rotate-ccw','','重置示範')}</div></header>
 <div class="context"><select id="orders">${opts(orders.map((n,i)=>'MO-00'+(i+1)+'　'+n),S.order)}</select><span>${label()}　/　${features()[S.feat]}</span>${badge(job())}<b></b>${pill('離線模擬 · '+time(S.clock))}</div>
 <div id="desk"><main class="s${S.split}">${panes.map((p,k)=>`<div class="pane ${p>=2?'dark':''}">${S.split?`<div class="panehead">${icon(icons[p])}<select data-pane="${k}">${opts(modes,p)}</select><small>同步選取 · ${ids[S.part]}</small>${btn('only:'+k,'','expand','','放大此頁')}</div>`:''}${[overview,workflow,bench,factory][p](k)}</div>`).join('<div id="divider"></div>')}</main>${S.ai?ai():''}</div>`
 localUI();fit();filterRows();lucide.createIcons();all('.viewport').forEach(mount)
 const still=$('.model')
 if(still){
 still.onwheel=e=>{e.preventDefault();live=true;cam[0]={zoom:e.deltaY<0?1.2:.8};render()}
 still.onpointerdown=e=>{live=true;render();$('.viewport').setPointerCapture(e.pointerId)}
 }
 all('.pane section,.list,.chat,.pane').forEach((e,i)=>e.scrollTop=scroll[i]?.[0]===e.className?scroll[i][1]:0)
 if($('aside form'))$('aside form').onsubmit=e=>{e.preventDefault();ask(draft)}
 save()
}
function go(k,p){S.panes[k]=p;cam[k]={};model[k]=-1}
function tick(count){
 checkpoint()
 for(let t=0;t<count;t++){
 S.clock++
 const used=new Set()
 S.jobs.flat().forEach(j=>{if(![1,4].includes(j.phase)||used.has(j.route))return;used.add(j.route);if(++j.elapsed>=10)advance(j)})
 }
 render()
}
function modal(content){
 const el=$('dialog');el.innerHTML=content+btn('close','關閉');localize(el);el.showModal();lucide.createIcons()
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]');if(!el)return
 const [a,x,y]=el.dataset.a.split(':'),n=+x
 const inDialog=!!el.closest('dialog')
 if(inDialog&&!['filter','fold','close'].includes(a)){$('dialog').close();$('dialog').replaceChildren()}
 if(a.startsWith('m')&&!['mesh'].includes(a))return mClick(a.slice(1),n,+(inDialog?$('dialog').dataset.pane||0:el.closest('.sheet14')?.dataset.k||0))
 if(designModal(a,n))return
 if(inDialog&&['filter','fold'].includes(a)){
 if(a==='filter')filter=n;else S.fold[n]=!S.fold[n]
 $('dialog').close();designModal('search');return
 }
 switch(a){
 case 'home':live=false;cam[0]={};break
 case 'live':live=true;cam[0]={};break
 case 'zoom':live=true;cam[0]={...cam[0],zoom:Math.min(4,(cam[0]?.zoom||1)*1.25)};break
 case 'pan':live=true;cam[0]={...cam[0],pan:true};break
 case 'speed':S.speed=S.speed===1?5:S.speed===5?15:1;break
 case 'compact':expanded=false;live=false;break
 case 'expand':expanded=true;break
 case 'goto':live=false;go(n,+y);break
 case 'split':expanded=false;S.split=n;if(n&&S.panes[1]===S.panes[0])go(1,S.panes[0]===3?2:3);break
 case 'only':S.panes[0]=S.panes[n];cam[0]=cam[n];model[0]=model[n];S.split=0;break
 case 'swap':if(!S.split)return toast('先選擇左右或上下分割');S.panes.reverse();model.reverse();cam={0:cam[1],1:cam[0]};break
 case 'full':return document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>toast('瀏覽器未允許全螢幕'))
 case 'ai':S.ai=!S.ai;break
 case 'filter':filter=n;break
 case 'fold':S.fold[n]=!S.fold[n];break
 case 'part':select(n);break
 case 'feat':S.feat=n;model=[-1,-1];break
 case 'stage':S.stage=n;break
 case 'mesh':if(compact())S.panes[0]=2;live=false;model[n]=+y;cam[n]={};break
 case 'wire':cam[n].wire=!cam[n].wire;break
 case 'resetcam':case 'space':cam[n]={};break
 case 'photo':cam[n]={photo:true};break
 case 'station':if(compact())expanded=true;station=n;break
 case 'locate':station=-1;break
 case 'play':playing=!playing;break
 case 'tick':return tick(1)
 case 'back':travel(true);break
 case 'forward':travel(false);break
 case 'advance':checkpoint();advance(job());toast(label()+' · '+status[job().phase]);break
 case 'ask':return ask(['目前進度','異常清單'][n])
 case 'send':e.preventDefault();return ask(draft)
 case 'history':return modal('<h3>'+label()+' · 工序履歷</h3>'+metric()+history())
 case 'close':pending=null;$('dialog').replaceChildren();return $('dialog').close()
 case 'reset':return modal('<p>重置全部模擬訂單、對話與版面？</p>'+btn('confirm','重置示範','','primary'))
 case 'confirm':expanded=live=false;S=seed();past=[];future=[];playing=false;q=draft='';filter=0;select(0);break
 default:return
 }
 render()
})
document.oninput=e=>{if(e.target.matches('.find14')){term=e.target.value;all('.find14').forEach(x=>x.value=term);mFilter();return}if(e.target.matches('.search input')){q=e.target.value;all('.search input').forEach(i=>i.value=q);filterRows()}if(e.target.matches('textarea'))draft=e.target.value}
document.onkeydown=e=>{if(e.target.matches('textarea')&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();ask(draft)}}
document.onchange=e=>{const el=e.target;if(!el.matches("#file,#orders,[data-pane],[data-speed]"))return
 if(el.id==='file'){const id=relinkId;relinkId=null;readStep(el.files[0],id);return}
 if(el.id==='orders'){$('dialog').close();S.order=+el.value;q=draft='';filter=0;select(0)}
 if(el.hasAttribute('data-pane'))go(+el.dataset.pane,+el.value)
 if(el.hasAttribute('data-speed'))S.speed=[1,5,15][el.value]
 render()}
let dragging=''
document.onpointerdown=e=>{if(['divider','grip'].includes(e.target.id)){dragging=e.target.id;e.target.setPointerCapture(e.pointerId)}}
document.onpointermove=e=>{if(!dragging)return
 if(dragging==='grip')S.width=Math.min(530,Math.max(245,innerWidth-e.clientX))
 else{let b=$('main').getBoundingClientRect();S.ratio=Math.max(23,Math.min(77,100*(S.split===1&&innerWidth>560?(e.clientX-b.left)/b.width:(e.clientY-b.top)/b.height)))}
 fit()}
document.onpointerup=document.onpointercancel=()=>{if(dragging){dragging='';save()}}
window.onresize=()=>professional?mFit():landing||project?fit():compact()!==!!$('.screen')?render():fit
setInterval(()=>{if(playing&&!dragging&&!$('dialog').open&&!document.activeElement.matches('input,textarea,select'))tick(S.speed)},2000)
for(const n of ['bench','cell','board','flow'])document.documentElement.style.setProperty('--'+n,'url('+assets[n]+')')
render()
