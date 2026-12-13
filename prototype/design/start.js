let landing=true, project=null, library=[], pending=null, reader=null
function branding(){return icon('hexagon')+'<strong>Open Machining Agent</strong>'}
const homeBrand=()=>tap('start',branding(),'回到設計起點','brand')
function startPage(){
 playing=false
 const example=thumb(6)
 return `<div class="screen intro"><header>${branding()}<b></b>${tag('離線工作區','dim')}${icon('hard-drive')}</header>
 <div class="landing"><div class="trail">${icon('folder-open')} 設計工作區　 /　 新專案</div>
 <h1>從產品設計開始</h1><p>匯入現有模型，或先建立一個參數化零件。設計資料只在這台裝置上處理。</p>
 <div class="choices">
 ${tap('import',icon('file-up')+'<h2>匯入設計檔</h2><p>選取或拖放 STEP、STP 檔案</p><div class="cta">選擇檔案　'+icon('arrow-right')+'</div>'+drawing(false),'讀取本機 STEP','choice upload')}
 ${tap('create',icon('pencil-ruler')+'<h2>建立設計</h2><p>選擇零件範本，設定尺寸與厚度</p><div class="cta">開始繪製　'+icon('arrow-right')+'</div>'+drawing(true),'建立參數化設計','choice')}
 </div>
 <input type="file" hidden id="file" accept=".step,.stp">
 <div class="recent"><h2>專案與範例</h2>${library.map((d,i)=>tap('resume:'+i,icon('box')+'<strong>'+esc(d.name)+'</strong><b></b>'+d.dims+'　'+icon('arrow-right'),'開啟設計','recentitem')).join('')}
 <div class="sample featured">${art('bench',351,244,708,619,'sampleart')}<div>${tag('完整操作範例')}<h2>M-014 感測器外殼模具</h2><p>管制看板、引導流程、工程工作台與 3D 產線</p></div><b></b>${mb('open','開啟工作台','arrow-up-right','solid')}</div>
 <div class="sample"><div class="sampleart">${example}</div><div>${tag('互動範例')}<h2>Rev C 手機殼模具</h2><p>18 件零件與電極　 /　 10 道製造階段　 /　 15 台虛擬設備</p></div><b></b>${mb('rev','開啟 3D 工作台','arrow-up-right','solid')}</div></div>
 <div class="foot">${btn('sample','舊版操作沙盒','history')}${icon('sparkles')} AI Agent　<span>開啟專案後，可在右側查詢設計或製造進度。</span></div></div></div>`
}
function drawing(sketch){
 return `<svg class="art" viewBox="0 0 210 164" fill="none" stroke="currentColor" stroke-width="1.4">
 <g stroke-dasharray="4 4" opacity=".48"><path d="M4 48L202 151M7 119L201 20M102 0V162M8 70L154 145M22 140L200 51"/></g>
 <path d="M25 61L111 20L185 56L101 100Z" fill="#dbf1ef"/><path d="M25 61V96L101 136V100Z" fill="#b2dedb"/><path d="M101 100V136L185 92V56Z" fill="#88c8c6"/>
 <path d="M51 61L110 33L159 56L100 86Z" fill="#f7ffff"/><path d="M51 61L110 33L159 56L140 65L110 51L70 70Z" fill="#90cac7"/>
 ${sketch?'<path d="M25 106V123M101 146V163M25 115L101 155M193 56H208M193 92H208M201 56V92"/><circle cx="25" cy="115" r="2"/><circle cx="101" cy="155" r="2"/>':'<g fill="white">'+[[25,61],[111,20],[185,56],[101,100],[25,96],[101,136],[185,92]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3"/>').join('')+'</g>'}</svg>`
}
function newPart(d={name:'外殼試件',length:154,width:78,height:12,wall:2,type:0}){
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
 const geom=p.type?new T.BoxGeometry(l,w,h).toNonIndexed():shellMesh(l,w,h,t)
 openPart(p.name,geom.attributes.position.array,p)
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
function openPart(name,mesh,params=null){
 const bounds=new T.Box3().setFromArray(mesh),size=bounds.getSize(new T.Vector3())
 if(!Number.isFinite(size.length())||!size.length())throw Error('無有效尺寸')
 const dims=size.toArray().map(n=>+n.toFixed(3)).join(' × ')+' mm'
 project={name,mesh,dims,params,chat:[],stage:0}
 library.unshift(project)
 $('dialog').close();enter(project)
}
function enter(d){
 professional=false;rev=false;project=d;landing=false;expanded=live=false;cam={};model=[-1,-1];draft=''
 S.split=0;S.ai=true;S.panes=d?[2,1]:[0,3]
 if(!d){S.order=0;select(0);S.stage=7}
 render()
}
async function readStep(file){
 if(!file)return
 if(!/\.ste?p$/i.test(file.name)||file.size>20*1024*1024){toast('請選擇 20 MB 以內的 STEP 或 STP 檔');return}
 const task=pending={}
 modal('<h3>正在讀取 STEP</h3><p>'+esc(file.name)+'</p><p>在本機轉換工程網格，請稍候…</p>')
 try{
 reader??=occtimportjs({wasmBinary:Uint8Array.from(atob(wasm64),x=>x.charCodeAt(0))})
 const cad=await reader,bytes=new Uint8Array(await file.arrayBuffer())
 if(pending!==task||!$('dialog').open)return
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
 openPart(file.name,mesh)
 }catch{if(pending===task)modal('<h3>無法讀取設計</h3><p>請選擇有實體幾何的 STEP 檔，或縮小組立規模後重試。</p>')}
}
document.addEventListener('dragover',e=>{if(landing)e.preventDefault()})
document.addEventListener('drop',e=>{if(landing){e.preventDefault();readStep(e.dataTransfer.files[0])}})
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
 <div class="shell"><main>${line('<strong>'+esc(d.name)+'</strong><b></b>'+tag('本次工作階段 · 暫存')+btn('start','設計起點','folder-open'),null,'ctx')}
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
