// Compact V4 presentation. The expanded workspace uses the same job state and commands.
let expanded=false, searching=false, live=false, chatFocus=false
const compact=()=>!expanded&&!S.split&&innerWidth>=1080&&innerHeight>=580
const tag=(s,c='')=>`<em class="${c}">${s}</em>`
const thumb=n=>`<img draggable="false" src="${assets[n]}">`
const head=(x)=>'<div class="hd">'+x+'</div>'
const tap=(a,s,t='',cls='')=>`<div role="button" tabindex="0" data-a="${a}" title="${t}" class="${cls}">${s}</div>`
const line=(s,a,c='')=>a?tap(a,s,'','row '+c):'<div class="row '+c+'">'+s+'</div>'
function card(s,c=''){return '<section class="'+c+'">'+s+'</section>'}
function compactBom(){
 const group=(k,title)=>line(icon(S.fold[k]?'chevron-right':'chevron-down')+title,'fold:'+k,'bold')
 function part(n,im,name){
 const j=jobs()[n]
 return line((!S.order&&im!=null?thumb(im):icon('box'))+ids[n]+'　'+name+'<b></b>'+tag(j.phase===6?'已建模':status[j.phase],warn(j)?'warn':j.phase===0?'dim':''),'part:'+n,n===S.part?'selected':'')
 }
 let list=group(0,'模具組立')
 if(!S.fold[0])list+=part(1,2,'母模仁')+part(0,6,'公模仁')+line(icon('box')+'M　模座<b></b>'+tag('待設計','dim'),'search')+(S.part>1&&S.part<16?part(S.part,null,names[S.part]):'')
 list+=group(1,'製造輔具')
 if(!S.fold[1])list+=part(16,4,'電極')+(S.part===17?part(17,null,'型腔電極'):'')
 return card(head('零件與電極　'+tap('search',icon('search'),'搜尋全部 18 件'))+list,'scroll')
}
function proof(){
 const j=job(),[item,value,unit,note]=evidence(),done=j.phase===6
 return card(head((done?'複測':'初測')+'證據　'+tag(status[j.phase],warn(j)?'warn':''))+
 `<div class="pad"><small>${item}</small><div class="big">${value} <small>${unit}</small></div><div class="bar" ${done?'style="background:var(--t)"':''}></div>${special()&&!S.feat?'目標　0 mm³':note}<hr>特徵　　${features()[S.feat]}<br>${special()?'電極　　E01<br>偏移　　'+(j.phase<5?'0.15':'0.00')+' mm':'工站　'+machines[loc(j)]}<hr>${btn('history','檢查紀錄','file-text')}${!warn(j)||!S.ai?'<p>'+action()+'</p>':''}</div>`,'scroll')
}
function compactStage(){
 const j=job()
 const labels=['已匯入','候選模型','待分析','草稿','待規劃','待設定','待編程',warn(j)?'初測異常':status[j.phase],jobs().every(x=>x.phase===6)?'待審查':'已暫停','未開始']
 const left=card(flow.map((s,i)=>line('<small>'+String(i+1).padStart(2,'0')+'</small>'+icon(['box','boxes','waves','files','route','axis-3d','code-xml','scan-line','combine','clipboard-check'][i])+'<strong>'+s+'</strong><b></b>'+tag(labels[i],i===8||i===7&&warn(j)?'warn':i>1?'dim':'')+icon('chevron-right'),'stage:'+i,i===S.stage?'selected':'')).join(''),'steps')
 const h=head(String(S.stage+1).padStart(2,'0')+'　'+flow[S.stage])
 if(S.stage!==7||!special())return left+card(h+'<div class="pad">'+label()+'<p>'+desc[S.stage]+'</p>'+btn('goto:0:2','工程工作台','box')+'<p>'+action()+'</p>'+history()+'</div>','scroll')
 return left+card(h+line(thumb(4)+'E01　電極量規','mesh:0:4')+line(thumb(6)+'公模　放電加工','goto:0:2')+
 line(icon('triangle-alert')+'初測　發現干涉','history',warn(j)?'selected':'')+
 line(icon('rotate-ccw')+'返工　'+(j.phase===3?'待確認':j.phase===4?'加工中':'已完成'),'history',j.phase===4?'selected':'')+
 line(icon('scan')+'複測　'+(j.phase<5?'等待返工':status[j.phase]),'history',j.phase>=5?'selected':''),'scroll')
}
function compactModel(p){
 const id=meshID(0),isLive=live||!assets[id]||S.feat
 const info=(!S.order&&id>=0?models[id]:'示意模型')
 const content=isLive?viewport(0):`<div class="model" title="拖曳旋轉，滾輪縮放">${thumb(id)}${p===2?(special()&&[6,8].includes(id)?'<label>雙肋槽 · F02</label>':'<label>'+info+'</label>')+'<u>↗ Z　 X →</u>':''}</div>`
 if(p===0)return card(head((warn(job())?'組模暫停　·　':'')+label()+status[job().phase])+content+line(btn('goto:0:2','檢視特徵','box')+btn('goto:0:3','定位','map-pin'),null,'tools'),'mod')
 const tools=[['features','mouse-pointer-2','選取特徵'],['live','rotate-3d','旋轉模型'],['pan','move','平移模型'],['zoom','zoom-in','放大'],['history','ruler','量測紀錄'],['layers','layers','切換模型'],['home','scan','重設視角']]
 return card(head(label()+'　/　'+features()[S.feat]+'　'+tap('expand',icon('maximize-2'),'展開工作區'))+content+line(tools.map(([a,i,n])=>tap(a,icon(i),n)).join(''),null,'tools'),'mod')
}
function compactFactory(){
 const at=station<0?loc(job()):station,area=at<5?1:at<10?2:at<12?3:0
 const stations=['倉儲','CNC','EDM','量測站','組立']
 const left=card(head('工站與物流')+stations.map((n,i)=>line(icon(['warehouse','cog','zap','scan','combine'][i])+n,'area:'+i,area===i?'selected':'')).join(''),'scroll')
 const photo='<div class="plant">'+['01　立體倉庫','02　CNC','03　EDM','04　量測站','05　組立區'].map((x,i)=>'<label tabindex="0" role="button" data-a="area:'+i+'">'+x+'</label>').join('')+'<div class="view" data-a="expand" role="button" tabindex="0" title="切換自由視角">全廠　 /　 單元　 /　 機台　　'+icon('maximize')+'</div></div>'
 const t=job().phase
 return left+card(photo+line(tap('back',icon('rewind'),'回退事件')+tap('play',icon(playing?'pause':'play'),'播放或暫停')+tap('speed',S.speed+'×','調整速度')+'<div class="track" data-a="tick" title="前進一分鐘"></div>'+tap('tick',S.clock?time(S.clock):['備料','加工','量測','初測','返工','複測','通過'][t]+'　'+['01','03','05','07','08','09','10'][t]+' / 12','前進一分鐘')+tap('forward',icon('git-branch'),'重播事件'),null,'tools'),'mod')
}
function assistantPanel(p){
 const j=job(),reason=warn(j)?(special()?'兩條肋槽仍有殘料，與產品干涉 <strong>'+evidenceVolume()+' mm³</strong>。已暫停組模。':'量測超差，已暫停組模。'):label()+'　'+status[j.phase]+'。目前工站 '+machines[loc(j)]+'。'
 const replies=S.chat.filter(x=>x.o===S.order)
 return `<aside><div id="grip"></div>${line(icon('sparkles')+'<strong>AI Agent</strong><b></b>'+tap('ai',icon('panel-right-close'),'收合助理'),null,'ah')}
 <div class="context">⌖　${label()}　/　${features()[S.feat]}</div>
 <div class="messages"><article><small>製造助理　·　${warn(j)?'初測':status[j.phase]}</small><p>${reason}</p>${line(icon('file-text')+'幾何檢查紀錄　↗','history','link')}</article>
 <article><small>建議處置</small><p>${special()&&warn(j)?'確認 E01 電極，返工後再複測。':j.phase===6?'核對其餘零件。':'確認工件與工站後再執行。'}</p>${warn(j)?btn('suggest',['檢視阻塞原因','建立複測任務','比較返工前後','定位返工路線'][p]+'　→','','solid'):action()}</article>
 ${replies.map(x=>'<article><small>'+x.name+'</small><p>'+esc(x.q)+'</p>'+x.a+'</article>').join('')}</div>
 <form class="ask"><textarea rows="1" placeholder="詢問或交辦任務…">${esc(draft)}</textarea>${tap('send',icon('arrow-up'),'送出')}</form></aside>`
}
function evidenceVolume(){return steps[7].data.overlap_mm3.toFixed(3)}
function designPage(){
 const p=S.panes[0]
 const nav='<nav>'+modes.map((n,i)=>`<span role="button" tabindex="0" class="${i===p?'active':''}" data-a="goto:0:${i}">${icon(icons[i])}${n}</span>`).join('')+'</nav>'
 const header='<header>'+homeBrand()+'<b></b>'+nav+'<b></b>'+tap('split:1',icon('columns-2'),'左右分割')+tap('split:2',icon('rows-2'),'上下分割')+tap('settings',icon('settings'),'訂單與版面設定')+(!S.ai?tap('ai',icon('sparkles'),'開啟 AI'):'')+'</header>'
 const ctx=line((S.order?icon('box'):thumb(0))+'<strong>'+(S.order?orders[S.order]:'Rev C 手機殼模具')+'</strong>　/　'+label()+'　/　'+features()[S.feat]+'　'+tag(warn(job())?'初測 · 組模暫停':status[job().phase],warn(job())?'warn':'')+'<b></b>'+tag('模擬資料','dim'),'settings','ctx')
 const center=p===1?compactStage():p===3?compactFactory():compactBom()+compactModel(p)
 $('#app').innerHTML=`<div class="screen a0 j${p}">${header}<div class="shell"><main>${ctx}<div class="grid">${center+proof()}</div></main>${S.ai?assistantPanel(p):''}</div></div>`
}
function designModal(a,n){
 switch(a){
 case 'start':landing=true;project=null;render();return true
 case 'sample':enter(null);return true
 case 'create':newPart();return true
 case 'edit':newPart(project.params,project);return true
 case 'import':relinkId=null;$('#file').value='';$('#file').click();return true
 case 'resume':homeResume(n);return true
 case 'homerelink':homeRelink(n);return true
 case 'retrydesign':retryDesign(project);return true
 case 'homeretry':homeRetry(n);return true
 case 'homeall':homeAll();return true
 case 'homeroute':homeRoute(n);return true
 case 'projectstage':project.stage=n;render();return true
 case 'download':download();return true
 }

 const p=S.panes[0]
 switch(a){
 case 'settings':modal('<h3>訂單與工作區</h3><select id="orders">'+opts(orders.map((x,i)=>'MO-00'+(i+1)+'　'+x),S.order)+'</select>'+btn('expand','展開詳細工作區','panels-top-left')+btn('full','全螢幕','maximize')+btn('reset','重置示範','rotate-ccw'));break
 case 'search':modal(bom(true));filterRows();lucide.createIcons();$('.search input').focus();break
 case 'features':modal('<h3>特徵</h3>'+features().map((x,i)=>btn('feat:'+i,x,'scan')).join(''));break
 case 'layers':modal('<h3>模型預覽</h3>'+(meshID(0)<0?'這張工單僅提供示意模型':Object.entries(models).map(([i,x])=>btn('mesh:0:'+i,x,'box')).join('')));break
 case 'suggest':
 if(p===2&&special()){S.split=1;S.panes=[2,2];model=[6,8];cam={}}
 else if(p===3){expanded=true;station=job().route}
 else modal('<h3>'+label()+' · 返工審查</h3>'+metric()+'<p>返工完成後才能執行複測。</p>'+action()+history())
 break
 case 'area':{
 const ids=[[12,13,14],[0,1,2,3,4],[5,6,7,8,9],[10,11],[]][n]
 modal('<h3>工站與物流</h3>'+(ids.map(i=>btn('station:'+i,machines[i]+'　'+jobs().filter(j=>loc(j)===i&&j.phase!==6).length+' 件','cpu')).join('')||'組模尚未開始'));break}
 default:return false
 }
 lucide.createIcons();return true
}
document.addEventListener('keydown',e=>{
 if(e.target.matches('[role=button]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}
})
document.documentElement.style.setProperty('--plant','url('+assets.factory+')')
