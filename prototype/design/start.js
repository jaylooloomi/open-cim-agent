let landing=true, project=null, library=[], pending=null, reader=null
function branding(){return icon('hexagon')+'<strong>Open Machining Agent</strong>'}
const homeBrand=()=>tap('start',branding(),'回到設計起點','brand')

let homeQuery='',homeExpanded=false,homeBusy=false,homeLoad='loading',homeDB=null,relinkId=null
const homeNav=['中控總覽','流程管理','工程工作台','3D 產線']
const homeIcons=['house','workflow','monitor','factory']
const homeStatus={saved:'已儲存在本機',draft:'草稿',missing:'需重選原檔',error:'儲存失敗'}
const homeLocale=()=>({en:'en',ja:'ja',ko:'ko','zh-Hans':'zh-CN'})[language]||'zh-TW'
function homeDate(t){return new Date(t).toLocaleString(homeLocale(),{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}
const homeVersion=d=>'v'+String(d.revision).padStart(2,'0')
const homeImage=(name,css)=>'<img class="'+css+'" src="'+assets[name]+'" alt="" draggable="false">'
const homeThumb=d=>d.thumbnail&&/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(d.thumbnail)?'<img class="homeThumb" src="'+d.thumbnail+'" alt="">':'<div class="homeThumb homeThumbEmpty">'+icon('box')+'</div>'
const homeAction=d=>d.status==='missing'?['homerelink','重新選檔','upload']:d.status==='error'?['homeretry','重試儲存','hard-drive']:['resume',d.status==='draft'?'繼續編輯':'開啟','chevrons-right']
function homeEntry(d,hero=false){
 const [action,label,glyph]=homeAction(d), index=library.indexOf(d)
 const statusIcon={saved:'laptop',draft:'file-pen',missing:'file-question',error:'alert-triangle'}[d.status]
 const date='<time datetime="'+new Date(d.updatedAt).toISOString()+'">'+homeDate(d.updatedAt)+'</time>'
 const caption=hero?'<strong>繼續上次設計</strong>':''
 const title=esc(d.name)+(hero?' · '+homeVersion(d):'')
 const meta=hero?'最後編輯 '+date:homeVersion(d)+' · '+date
 const status=icon(statusIcon)+(d.reason||homeStatus[d.status])
 return '<article class="homeEntry '+(hero?'homeContinue':'')+'">'+homeThumb(d)+
  '<div class="homeEntryCopy">'+caption+'<div class="homeEntryName" translate="no">'+title+'</div><small>'+meta+'</small></div>'+
  '<div class="homeEntryStatus '+d.status+'">'+status+'</div>'+
  btn(action+':'+index,label,glyph,'homeButton '+(hero?'homePrimary':'homeSecondary'))+'</article>'
}
const homeSearching=()=>homeExpanded&&!!homeQuery.trim()
const homeLatest=()=>library.find(d=>d.status==='saved'||d.status==='draft')
function homeList(){
 const recent=homeLatest(), query=homeQuery.toLocaleLowerCase().trim()
 const filtered=library.filter(d=>homeSearching()?(d.name+' '+(d.originalName||'')).toLocaleLowerCase().includes(query):d!==recent)
 let hint=homeLoad==='loading'?'讀取本機紀錄…':homeLoad==='error'?'無法讀取本機紀錄。':query?'沒有符合搜尋的設計。':recent?'沒有其他最近設計。':'還沒有設計，匯入或建立第一個'
 return filtered.length?(query||homeExpanded?filtered:filtered.slice(0,3)).map(d=>homeEntry(d)).join(''):'<p class="homeEmpty">'+hint+'</p>'
}
function homeDemo(action,asset,title){
 return '<button type="button" class="homeDemo" data-a="'+action+'" aria-label="開啟工作台：'+title+'">'+homeImage(asset,'homeDemoArt')+'<strong>'+title+'</strong><span>'+icon('arrow-up-right')+'開啟工作台</span></button>'
}
function homeFeatured(){
 const latest=homeLatest()
 return latest&&!homeSearching()?homeEntry(latest,true):'<p class="homeLocal">'+icon('laptop')+' 設計檔僅在本機處理</p>'
}
function startPage(){
 playing=false
 return '<div class="screen intro homeAB"><header class="homeHeader">'+icon('box')+'<strong>Open Machining Agent</strong>' +'<b></b><div class="homeOffline">'+icon('flask-conical')+'離線沙盒</div>'+icon('globe')+'</header><div class="homeWrap">'
 +'<section class="homeHero" aria-labelledby="home-title">'+homeImage('home-hero','homeHeroArt')+'<div class="homeHeroContent"><h1 id="home-title">從產品設計開始</h1><div class="homeActions">'+btn('import','匯入 STEP','upload','homeButton homePrimary')+btn('create','建立設計','pencil','homeButton homeSecondary')+'</div>'
 +'<div class="homeFeatured">'+homeFeatured()+'</div>' +'</div></section><input type="file" hidden id="file" accept=".step,.stp">'
 +'<div class="homePanels"><section class="homePanel" aria-labelledby="recent-heading"><div class="homePanelHeading"><h2 id="recent-heading">'+icon('layers')+'最近設計</h2>'+(library.length>1?'<button class="homeQuiet" type="button" data-a="homeall" aria-expanded="'+homeExpanded+'">'+(homeExpanded?'收合清單':'查看全部')+'</button>':'')+'</div>'
 +(homeExpanded?'<label class="homeSearch">'+icon('search')+'<input type="search" id="homeSearch" aria-label="搜尋名稱或檔名" placeholder="搜尋名稱或檔名" value="'+esc(homeQuery)+'"></label>':'')+'<div id="homeList" class="homeList">'+homeList()+'</div></section>'
 +'<section class="homePanel" aria-labelledby="demo-heading"><div class="homePanelHeading"><h2 id="demo-heading">'+icon('box')+'內建範例</h2></div><div class="homeDemos">'+homeDemo('mopen','home-m014','M-014 感測器外殼模具')+homeDemo('mrev','home-revc','Rev C 手機殼模具')+'</div></section></div>'
 +'<nav class="homeNav" aria-label="工作區">'+homeNav.map((title,i)=>btn('homeroute:'+i,title,homeIcons[i],'homeNavItem')).join('')+'</nav><p class="homeFoot">'+icon('shield-check')+' 設計只存在此瀏覽器，不跨裝置同步。清除網站資料可能移除歷史。</p></div></div>'
}
function notifyHome(){if(landing&&!$('dialog').open)render()}
function homeDb(){
 if(!homeDB){
 homeDB=new Promise((resolve,reject)=>{
 const req=indexedDB.open('oma-local-designs',1)
 req.onupgradeneeded=()=>{for(const n of ['designs','models'])req.result.createObjectStore(n,{keyPath:'id'})}
 req.onsuccess=()=>{req.result.onversionchange=()=>{req.result.close();homeDB=null};resolve(req.result)}
 req.onerror=()=>reject(req.error);req.onblocked=()=>reject(new Error('Storage blocked'))
 }).catch(error=>{homeDB=null;throw error})
 }
 return homeDB
}
async function homeRead(store,method,key){
 const db=await homeDb()
 return new Promise((resolve,reject)=>{
 const txn=db.transaction(store),req=key===undefined?txn.objectStore(store)[method]():txn.objectStore(store)[method](key)
 req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
 })
}
function homeInsert(record){library=[record,...library.filter(d=>d.id!==record.id)].sort((a,b)=>b.updatedAt-a.updatedAt)}
async function homeInit(){
 try{
 // Reconcile on every load, including when a different tab removed a model.
 const [records,keys]=await Promise.all([homeRead('designs','getAll'),homeRead('models','getAllKeys')])
 const present=new Set(keys)
 for(const record of records){
  if(record.originalName&&!present.has(record.id))record.status='missing'
 }
 library=[...library,...records.filter(d=>!library.some(x=>x.id===d.id))].sort((a,b)=>b.updatedAt-a.updatedAt)
 homeLoad='ready'
 }catch{homeLoad='error'}
 notifyHome()
}
async function homeWrite(d){
 const {id,name,dims,params,originalName,updatedAt,revision,thumbnail,digest}=d
 const record={id,name,dims,originalName,updatedAt,revision,thumbnail,digest,sourceType:params?'parametric':'step',unit:'mm',status:params?'draft':'saved'}
 try{
 const db=await homeDb()
 await new Promise((resolve,reject)=>{
 const txn=db.transaction(['designs','models'],'readwrite')
 try{
 txn.objectStore('designs').put(record)
 txn.objectStore('models').put({id,params,source:d.source??null})
 }catch(error){txn.abort();reject(error);return}
 txn.oncomplete=resolve
 txn.onerror=e=>reject(e.target.error||txn.error)
 txn.onabort=()=>reject(txn.error)
 })
 d.status=record.status;homeLoad='ready';homeInsert(record)
 }catch(error){
 d.reason=error?.name==='QuotaExceededError'?'本機空間不足':error?.name==='SecurityError'?'瀏覽器拒絕儲存':'本機資料庫寫入失敗'
 d.status='error'
 homeInsert({...record,status:'error',reason:d.reason,session:d})
 toast(d.reason+' · 設計仍保留在本次分頁')
 }
 if(project===d&&!landing&&!$('dialog').open)render()
 else notifyHome()
}
function homeThumbnail(mesh){
 try{
 const c=document.createElement('canvas');c.width=160;c.height=96
 const x=c.getContext('2d'),vectors=[],bounds=[Infinity,Infinity,-Infinity,-Infinity]
 const step=Math.max(1,Math.ceil(mesh.length/9/3500))*9
 for(let i=0;i<mesh.length;i+=step){
 const tri=[]
 for(let j=i;j<i+9;j+=3){
 const a=mesh[j],b=mesh[j+1],z=mesh[j+2]
 const u=(a-b)*.866,v=(a+b)*.5-z
 bounds[0]=Math.min(bounds[0],u);bounds[1]=Math.min(bounds[1],v);bounds[2]=Math.max(bounds[2],u);bounds[3]=Math.max(bounds[3],v)
 tri.push([u,v,a+b+z])
 }
 vectors.push(tri)
 }
 const scale=Math.min(132/(bounds[2]-bounds[0]||1),76/(bounds[3]-bounds[1]||1))
 x.fillStyle='#0e1d2d';x.fillRect(0,0,160,96)
 for(const tri of vectors.sort((a,b)=>a.reduce((r,p)=>r+p[2],0)-b.reduce((r,p)=>r+p[2],0))){
 x.beginPath()
 tri.forEach(([u,v],i)=>x[i?'lineTo':'moveTo'](80+(u-(bounds[0]+bounds[2])/2)*scale,48+(v-(bounds[1]+bounds[3])/2)*scale))
 x.closePath()
 const [a,b,d]=tri,normal=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])
 x.fillStyle=normal<0?'#7a9ab1':'#bdd0df';x.fill()
 }
 return c.toDataURL('image/webp',.78)
 }catch{return ''}
}
function homeGeom(p){
 return (p.type?new T.BoxGeometry(p.length,p.width,p.height).toNonIndexed():shellMesh(p.length,p.width,p.height,p.wall)).attributes.position.array
}
async function homeResume(i){
 const d=library[i];if(!d||homeBusy)return
 if(d.status==='missing')return homeRelink(i)
 if(d.session){enter(d.session);return}
 homeBusy=true
 try{
 const x=await homeRead('models','get',d.id)
 if(!x?.params&&!x?.source){
 if(!d.originalName)throw Error()
 d.status='missing';notifyHome();return
 }
 const mesh=x.params?homeGeom(x.params):await stepMesh(x.source)
 if(landing)enter({...d,...x,mesh,chat:[],stage:0})
 }catch{toast('無法重開此設計，請再試一次')}
 finally{homeBusy=false}
}
function homeRelink(i){
 const d=library[i];if(!d)return
 relinkId=d.id
 $('#file').value='';$('#file').click()
}
function retryDesign(d){
 if(d?.status!=='error')return
 d.status='pending'
 if(project===d)render()
 homeWrite(d)
}
function homeRetry(i){retryDesign(library[i]?.session)}
function homeAll(){homeExpanded=!homeExpanded;if(!homeExpanded)homeQuery='';render();(homeExpanded?$('#homeSearch'):$('[data-a="homeall"]'))?.focus()}
function homeRoute(i){
 modal('<h3>'+homeNav[i]+'</h3><p>請先開啟設計或內建範例。</p>'+btn('mopen','開啟 M-014 工作台','arrow-up-right')+btn('mrev','開啟 Rev C 工作台','arrow-up-right'))
}
document.addEventListener('input',e=>{
 if(e.target.id==='homeSearch'){
 const wasSearching=homeSearching()
 homeQuery=e.target.value
 if(wasSearching!==homeSearching()){
  const featured=$('.homeFeatured')
  featured.innerHTML=homeFeatured();localize(featured)
 }
 const section=$('#homeList');section.innerHTML=homeList();localize(section);lucide.createIcons()
 }
})
document.addEventListener('DOMContentLoaded',homeInit,{once:true})
function newPart(d={name:'外殼試件',length:154,width:78,height:12,wall:2,type:0},prior=null){
 modal(`<h3>建立參數化零件</h3><form id="params"><label>設計名稱<input required name="name" maxlength="48" value="${esc(d.name)}"></label>
 <label>範本<select name="type">${opts(['開口盒殼','矩形板'],d.type)}</select></label>
 ${['length','width','height','wall'].map((key,i)=>`<label>${['長度','寬度','高度','壁厚'][i]} (mm)<input type="number" name="${key}" required min=".1" max="2000" step=".1" value="${d[key]}"></label>`).join('')}
 <p id="err"></p><button class="solid">建立 3D 模型</button></form>`)
 let form=$('#params')
 form.onchange=()=>{form.wall.disabled=form.type.value==='1';form.wall.parentElement.hidden=form.wall.disabled}
 form.onchange()
 form.onsubmit=e=>{
 e.preventDefault()
 const p=Object.fromEntries(new FormData(form))
 for(const k of ['type','length','width','height','wall'])p[k]=Number(p[k]||2)
 const {length:l,width:w,height:h,wall:t}=p
 if(!p.name.trim()||(!p.type&&(2*t>=Math.min(l,w)||t>=h))){$('#err').textContent='請填寫名稱，壁厚需小於高度與短邊的一半。';return}
 p.name=p.name.trim()
 openPart(p.name,homeGeom(p),p,{prior})
 }
}
function shellMesh(l,w,h,t){
 const ring=(d,z)=>[[d,d,z],[l-d,d,z],[l-d,w-d,z],[d,w-d,z]]
 const a=ring(0,0),b=ring(0,h),c=ring(t,h),d=ring(t,t),points=[]
 function quad(i,j,k,l){points.push(...i,...j,...k,...i,...k,...l)}
 for(let i=0;i<4;i++){
 const j=(i+1)%4
 quad(a[i],a[j],b[j],b[i]);quad(b[i],b[j],c[j],c[i]);quad(c[i],c[j],d[j],d[i])
 }
 quad(...a.reverse());quad(...d)
 return new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3))
}

function openPart(name,mesh,params=null,{source=null,originalName=null,digest=null,prior=null}={}){
 const bounds=new T.Box3().setFromArray(mesh),size=bounds.getSize(new T.Vector3())
 if(!Number.isFinite(size.length())||!size.length())throw Error('無有效尺寸')
 const dims=size.toArray().map(n=>+n.toFixed(3)).join(' × ')+' mm'
 const id=prior?.id||globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
 const next={id,name,mesh,dims,params,source,originalName,digest,chat:[],stage:0,revision:prior&&source?prior.revision:(prior?.revision||0)+1,updatedAt:prior&&source?prior.updatedAt:Date.now(),thumbnail:homeThumbnail(mesh),status:'pending'}
 if($('dialog').open)$('dialog').close()
 enter(next)
 homeWrite(next)
}
function enter(d){
 professional=false;rev=false;project=d;landing=false;expanded=live=false;cam={};model=[-1,-1];draft=''
 S.split=0;S.ai=true;S.panes=d?[2,1]:[0,3]
 if(!d){S.order=0;select(0);S.stage=7}
 render()
}

async function stepMesh(source){
 reader??=occtimportjs({wasmBinary:Uint8Array.from(atob(wasm64),x=>x.charCodeAt(0))}).catch(e=>{reader=null;throw e})
 const cad=await reader,bytes=new Uint8Array(source)
 const result=cad.ReadStepFile(bytes,null)
 if(!result.success||!result.meshes.length)throw Error()
 const length=result.meshes.reduce((n,m)=>n+m.index.array.length*3,0)
 if(!length||length>18000000)throw Error()
 const mesh=new Float32Array(length)
 let offset=0
 for(const m of result.meshes)for(const i of m.index.array){
 const p=m.attributes.position.array
 mesh[offset++]=p[3*i];mesh[offset++]=p[3*i+1];mesh[offset++]=p[3*i+2]
 }
 return mesh
}
async function sourceDigest(bytes){
 if(!globalThis.crypto?.subtle)return null
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('')
}
async function readStep(file,relink=null){
 if(!file)return
 if(!/\.ste?p$/i.test(file.name)||file.size>20*1024*1024){toast('請選擇 20 MB 以內的 STEP 或 STP 檔');return}
 const prior=library.find(d=>d.id===relink)
 const task=pending={}
 modal('<h3>正在讀取 STEP</h3><p>'+esc(file.name)+'</p><p>在本機轉換工程網格，請稍候…</p>')
 try{
 const bytes=await file.arrayBuffer(),digest=await sourceDigest(bytes)
 if(pending!==task||!$('dialog').open)return
 if(prior&&(!prior.digest||prior.digest!==digest)){
 modal('<h3>原檔不符</h3><p>請重新選擇當初匯入的 STEP 檔。若要開啟不同檔案，請從首頁重新匯入。</p>');return
 }
 const mesh=await stepMesh(bytes)
 if(pending!==task||!$('dialog').open)return
 openPart(prior?.name||file.name,mesh,null,{source:bytes,originalName:prior?.originalName||file.name,digest,prior})
 }catch{if(pending===task&&$('dialog').open)modal('<h3>無法讀取設計</h3><p>請選擇有實體幾何的 STEP 檔，或縮小組立規模後重試。</p>')}
}
document.addEventListener('dragover',e=>{if(landing)e.preventDefault()})
document.addEventListener('drop',e=>{if(landing){e.preventDefault();relinkId=null;readStep(e.dataTransfer.files[0])}})
function personalView(p,k){
 const d=project,info=card(head('產品資料')+'<div class="pad"><strong>'+esc(d.name)+'</strong><p>'+d.dims+'</p><hr>'+tag(d.params?'參數化設計':'STEP 匯入')+'<p>'+d.mesh.length/9+' 個三角面</p>'+(d.params?btn('edit','修改尺寸','pencil-ruler'):'')+btn('download','匯出 STL','download')+'</div>','scroll')
 const model=card(head('產品模型')+viewport(k)+line(btn('goto:'+k+':1','查看設計流程','list-tree'),null,'tools'),'mod')
 if(p===1)return card(flow.map((n,i)=>line('<small>'+('0'+(i+1)).slice(-2)+'</small>'+n+'<b></b>'+tag(i?'尚未開始':'已建立',i?'dim':''),'projectstage:'+i,d.stage===i?'selected':'' )).join(''),'steps')+card(head(flow[d.stage])+'<div class="pad">'+desc[d.stage]+'<p>'+(d.stage?'尚無此階段的工程資料。':'請確認產品方向及包絡尺寸。')+'</p>'+btn('goto:'+k+':2','檢視模型','box')+'</div>')
 if(p===3)return card('<div class="plant"></div>','mod')+card(head('尚未派工')+'<div class="pad">目前顯示工廠配置示意。這個產品尚無模具、工序或派工資料。<p>'+btn('goto:'+k+':1','查看流程','list-tree')+'</p></div>')
 return p===0?info+model:model+info
}
function projectPage(){
 const d=project,p=S.panes[0],nav=modes.map((s,i)=>tap('goto:0:'+i,icon(icons[i])+s,s,i===p?'active':'')).join('')
 return `<div class="screen personal"><header>${homeBrand()}<b></b><nav>${nav}</nav><b></b>${btn('split:0','','square','','單窗')}${btn('split:1','','columns-2','','左右分割')}${btn('split:2','','rows-2','','上下分割')}${btn('ai','','sparkles','','AI')}</header>
 <div class="shell"><main>${line('<strong>'+esc(d.name)+'</strong><b></b>'+tag(d.status==='pending'?'正在儲存…':d.status==='error'?d.reason+' · 本頁暫存':d.status==='draft'?'已儲存草稿':'已儲存在本機')+(d.status==='error'?btn('retrydesign','重試儲存','hard-drive'):'')+btn('start','設計起點','folder-open'),null,'ctx')}
 <div class="custom s${S.split}">${S.panes.slice(0,S.split?2:1).map((v,k)=>'<div class="custompane">'+(S.split?'<select data-pane="'+k+'">'+opts(modes,v)+'</select>':'')+'<div class="grid">'+personalView(v,k)+'</div></div>').join('<div id="divider"></div>')}</div></main>
 ${S.ai?'<aside><div id="grip"></div>'+line(icon('sparkles')+'<strong>AI Agent</strong><b></b>'+tap('ai',icon('panel-right-close')),null,'ah')+'<div class="messages"><article>已載入設計。<p>包絡尺寸 '+d.dims+'</p><p>請先核對模型方向與尺寸，再進入拆模評估。</p></article>'+d.chat.map(s=>'<article>'+esc(s)+'<p>產品設計已建立，尺寸 '+d.dims+'。尚未進行拆模分析。</p></article>').join('')+'</div><form class="ask"><textarea placeholder="查詢產品尺寸…">'+esc(draft)+'</textarea>'+tap('send',icon('arrow-up'))+'</form></aside>':''}</div></div>`
}
function download(){
 const a=document.createElement('a'),m=project.mesh,buf=new ArrayBuffer(84+50*m.length/9),dv=new DataView(buf)
 dv.setUint32(80,m.length/9,true)
 for(let i=0;i<m.length;i+=9){
 const o=84+i/9*50,x=new T.Vector3().fromArray(m,i),n=new T.Vector3().fromArray(m,i+3).sub(x).cross(new T.Vector3().fromArray(m,i+6).sub(x)).normalize()
 n.toArray().forEach((v,j)=>dv.setFloat32(o+j*4,v,true))
 for(let j=0;j<9;j++)dv.setFloat32(o+12+j*4,m[i+j],true)
 }
 a.href=URL.createObjectURL(new Blob([buf]));a.download=project.name+'.stl';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
