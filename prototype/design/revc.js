// Rev C consumes the original shared BOM, job history and inspection state.
function rcStatus(){
 const p=S.jobs[0][0].phase,done=p===6
 return {done,p,meas:done?'0.000':evidenceVolume(),next:actions[p]||'已通過',station:machines[loc(S.jobs[0][0])]}
}
function rcButton(){
 const j=S.jobs[0][0]
 return j.phase===6?'雙肋槽複測通過':mb('review',actions[j.phase],'repeat','amber14')
}
function rcHistory(){
 const {meas,p}=rcStatus()
 return mtable([['B 公模仁','雙肋槽'],['干涉體積',meas+' mm³'],['目標','0 mm³'],['初加工偏移','0.15 mm'],['關聯電極','E01']])+S.jobs[0][0].history.map(([t,x])=>'<p>'+time(t)+'　'+x+'</p>').join('')+(p!==6?mb('advance',actions[p],'arrow-right','solid'):'複測通過')
}
const revList=()=>[0,1,16,15,14,18,...names.map((_,i)=>i).filter(i=>![0,1,16,15,14].includes(i))]
const rcIcon=n=>[0,1,16,18].includes(n)?thumb(({0:6,1:2,16:4,18:0})[n]):icon('box')
function rcBoard(){
 const r=rcStatus()
 const count=phases=>jobs().filter(j=>phases.includes(j.phase)).length
 function group(k,title,items){
 return disclosure('fold:'+k,k,title+'（'+items.length+'）',k?'zap':'layers','group14')+(folders[k]?'':items.map(n=>{
 const j=jobs()[n]
 return `<button class="tr ${S.part===n?'selrow':''}" data-item="${n}" data-a="mrow:${n}"><div>${icon(k?'zap':'box')}${partName(n)} / Rev C</div><div>${machines[loc(j)]}</div><div><div class="chip c${j.phase===6?0:j.phase===3?2:j.phase?1:3}">${status[j.phase]}</div></div><div>${actions[j.phase]||'待組立'}</div></button>`
 }).join(''))
 }
 const j=job()
 return `<div class="mhead">${mbrand()}<div class="subtitle">製造管制看板</div><b></b>${mpages()}${mflag()}</div>
 <div class="boardTop"><h1>MO-001 · 手機殼模具 Rev C</h1><div class="flex"><div class="hold ${r.done?'pass':''}">${icon(r.done?'check':'triangle-alert')}<strong>組立待確認</strong><div>${r.done?'雙肋槽複測通過，仍須確認其餘零件。':'B 公模仁 · 雙肋槽尚未通過複測。'}</div></div><b></b>${[[6],[1,2,4,5],[3],[0]].map((x,i)=>'<div class="chip c'+i+'">'+count(x)+'　'+['就緒','進行中','阻擋','待派工'][i]+'</div>').join(' · ')}</div></div>
 <div class="arrows">${['產品設計','模具與 BOM','CAPP 與裝夾','程式準備','加工與量測','組立與試模'].map((s,i)=>mb('jump:'+i,s,['box','layers','clipboard-list','code','crosshair','wrench'][i],i===4?'on':'')).join('')}</div>
 <div class="boardBody"><section><div class="filters14">${['全部','阻擋','返工','待派工'].map((s,i)=>mb('filter:'+i,s,['','triangle-alert','repeat','clock'][i],quick===i?'on':'')).join('')}<b></b>${icon('search')}<input class="find14" aria-label="搜尋零件" value="${esc(term)}"></div><div class="tr thead"><div>零件 / 版本</div><div>目前工站</div><div>狀態</div><div>下一步</div></div><div class="bomScroll">${group(0,'模具零件',revList().filter(n=>n<16))}${group(1,'電極',[16,17])}<p id="none14" hidden>查無符合的零件</p></div></section>
 <section class="boardInfo">${mh(partName(S.part)+' / Rev C','box',mb('bom','BOM'))}
 <div class="why"><div class="partImage">${rcIcon(S.part)}</div><div><strong>${j?status[j.phase]:'產品模型'}</strong><p>${S.part===0?'雙肋槽 · '+r.meas+' mm³':j?machines[loc(j)]:'75.5 × 153.6 × 10 mm'}</p>${S.part===0?'目標 0 mm³':'模擬資料'}</div></div>
 <div class="block14">下一步<br>${j?action():mb('page:2','檢視模型')}</div><div class="block14">證據<div class="flex">${mb('tool:8','量測報告','file')}${mb('tool:3','NC 版本','code')}${mb('datum','WCS-01','layers')}</div></div>
 <div class="block14">最近紀錄<div class="flex">${j?j.history.slice(-3).map(([m,x])=>mb('history',time(m)+' '+x.split(' · ')[0])).join(' → '):'STEP 匯入'}</div></div>
 <div class="block14 flex">${mb('page:2','開啟 B 工程工作台','monitor')}${mb('page:3','定位 C 產線','box')}</div></section></div>`
}
function rcFlow(){
 const r=rcStatus()
 const info=[['確認產品模型','intro','匯入 / 建立'],['確認分模方向','page:2','模具設計'],['核對 18 個項目','bom','BOM'],['確認 CNC 與放電','tool:2','製程計畫'],['核對程式與佈點','tool:3','編程'],['確認共用基準','datum','WCS-01'],['審查干涉體積','review','量測'],['確認組模條件','trial','試模審查']]
 return `<div class="mhead">${mbrand()}<div class="demo14">Rev C · 範例資料</div><b></b>${mflag()}${mshort()}</div>
 <div class="flowmain"><div class="rail">${mb('page:0','A / 流程管理','house','on')}${mnav(-1)}</div>
 <div><div class="context14"><div class="partImage">${thumb(6)}</div>追溯路徑　 MO-001 ＞ B ＞ 雙肋槽<h1>MO-001 │ 手機殼模具 Rev C</h1>
 <div class="flex">${icon('box')} ${partName(S.part)}　│　WCS-01　│　公模干涉 ${r.meas} mm³　${rcButton()}</div></div>
 <div class="flowcols"><div><div class="guidetitle"><strong>A / 製造流程</strong>從產品設計到模具組立與試模 · 工時為模擬估算</div>
 ${stage14.map((s,i)=>`<div class="flowrow ${S.stage===i?'selected14':''}" data-a="mstage:${i}"><div class="num14">${i+1}</div><div class="artbox">${thumb([0,2,10,4,4,6,8,10][i])}</div><div><strong>${s}</strong><small>${desc[[0,1,3,4,6,5,7,9][i]]}</small></div><div>${icon('clock')} ≈ ${[5,8,5,12,15,8,10,18][i]} 分</div><div>下一步<small>${info[i][0]}</small></div><div class="flex">${mb(info[i][1],info[i][2],'arrow-up-right')}</div></div>`).join('')}</div>
 <div><section>${mh('公模檢驗關卡','crosshair')}${mtable([['特徵','雙肋槽'],['基準','WCS-01'],['目標','0 mm³'],['干涉體積',r.meas+' mm³'],['電極','E01']])}${rcButton()}</section><section>${mh('試模異常如何處理？','route')}${mb('trial','開啟試模審查','external-link')}</section></div></div></div></div>`
}
function rcBench(k){
 const r=rcStatus(),d=order14()
 return `<div class="mhead">${mbrand()}<div class="worktitle"><i>B /</i> 工程工作台</div><div class="demo14">Rev C · STEP</div><b></b>${mflag()}${mshort()}</div><div class="benchNav">${mnav(0)}</div>
 <div class="project14">${thumb(0)}<div><strong>MO-001 | 手機殼模具 Rev C</strong><small>選取　${partName(S.part)}</small></div><b></b>${mb('import','匯入 STEP','upload')}${mb('create','建立設計','pencil')}${mb('page:3','產線總覽','factory')}<b></b><div><small>公模干涉體積</small><strong>${r.meas} mm³</strong></div>${rcButton()}</div>
 <div class="benchGrid"><section>${mh('設計與 BOM','',mb('bom','','ellipsis-vertical','','物料清單'))}
 <div class="tree14 rcTree">${disclosure('treefold','revTree','Rev C　模具組立','boxes')}${folders.revTree?'':revList().map(n=>mb('row:'+n,partName(n),n>=16?'boxes':'box',S.part===n?'sel14':'')+(n===0&&S.part===0?features().map((f,i)=>mb('feature:'+i,'F0'+(i+1)+' '+f,'crosshair',S.feat===i?'focus14':'')).join(''):'')).join('')}</div></section>
 <section class="benchModel"><div class="tabs14">${['3D 設計','CAE','CAPP','CAM & NC','加工模擬'].map((x,i)=>mb('tool:'+([0,1,2,3,5][i]),x,'',i===0?'sel14':'')).join('')}</div>${livePanel(k,false)}</section>
 <section class="inspector">${mh('工程檢視器','clipboard-list',rcButton())}<div class="tabs14">${['裝夾與基準','量測證據','試模審查'].map((s,i)=>mb('inspect:'+i,s,'',d.tab===i?'sel14':'')).join('')}</div>
 ${mb('datum','WCS-01 · 跨站共用基準','crosshair','datum14')}
 <div class="measure14"><div class="partImage">${rcIcon(S.part)}</div>${mtable([['選取',partName(S.part)],['工站',job()?machines[loc(job())]:'CAD'],['資料',[0,1,16,18].includes(S.part)?'STEP 網格':'示意件']])}</div>
 <div class="rcMetric">${mh('B 公模仁 · 雙肋槽','scan')}<div class="flex">初測　${evidenceVolume()} mm³　→　複測　${r.done?'0.000 mm³':'尚未完成'}</div><p>初加工刻意偏移 0.15 mm · 零間隙電極幾何測試</p></div>
 <section class="trial14">${mh(['裝夾與基準','量測證據','試模審查'][d.tab],'clipboard-list')}${d.tab===2?trial.map((s,i)=>mb('trialstep:'+i,'<i>'+(d.review.includes(i)?'✓':i+1)+'</i><strong>'+s+'</strong><small>'+trialNotes[i]+'</small><b></b>'+icon('chevron-right'))).join(''):mtable(d.tab?[['原始產品','Rev C'],['干涉體積',r.meas+' mm³'],['放行','未放行']]:[['基準','WCS-01'],['開口面','Z = 0'],['托盤','P14 · 示意']])}</section></section></div>`
}
function rcCell(k){
 const r=rcStatus(),j=job()
 return `<div class="mhead">${mbrand()}${mNav.map((s,i)=>mb('tool:'+i,s,'',i===7?'on':'')).join('')}${mshort()}</div>
 <div class="celltitle"><i></i>C / 產線總覽<div class="demo14">Rev C · 虛擬工廠</div><b></b>${mflag()}</div>
 <div class="cellGrid"><div class="cellLeft"><section class="cellProject">${thumb(0)}<div><strong>MO-001 | 手機殼模具</strong><p>${partName(S.part)}</p><div class="flex">${mb('import','匯入 STEP','upload','on')}${mb('create','建立設計','pencil')}</div></div></section>
 <section>${mh('零件追蹤','layers',mb('bom','完整 BOM'))}${mtable([18,0,1,16,14,15].map(n=>[mb('row:'+n,partName(n)),n===18?'CAD':machines[loc(jobs()[n])]]))}</section>
 <section>${mh('零件與特徵','boxes')}<div class="partImage">${rcIcon(S.part)}</div>${mh(partName(S.part),'crosshair')}${mtable([['工站',j?machines[loc(j)]:'CAD'],['狀態',j?status[j.phase]:'設計檔'],['基準','WCS-01'],['追蹤',mb('page:2','檢視模型')]])}</section></div>
 <section class="scene14">${livePanel(k,true)}</section>
 <div class="cellRight"><section>${mh('製程路由　–　雙肋槽','route')}${mtable([['順序','工序','機台'],...rcRoutes.map((s,i)=>[10*(i+1),mb('route:'+i,s[0]),s[1]])])}</section>
 <section>${mh('公模量測','crosshair')}${mtable([['特徵','雙肋槽'],['目標','0 mm³'],['干涉',r.meas+' mm³'],['關聯電極','E01']])}</section>
 <section class="station14">${mb('tool:8','公模工站　'+r.station,'scan')}${mb('review','下一步　'+r.next,'clock')}</section>
 ${mb('review','檢驗關卡 · '+(r.done?'通過':'暫停'),'shield-alert',r.done?'green14':'red14')}</div>
 <section class="timeline14">${mh('製程時間軸','gantt-chart')}<div class="flex">${['裝夾','CNC','EDM','量測關卡','下一道工序'].map((s,i)=>mb(['setup','operation:0','operation:3','review','assembly'][i],s,['settings','play','zap','shield-alert','chevrons-right'][i],i===3&&!r.done?'red14':'')).join(' → ')}</div></section></div>
 <section class="chain14">${icon('layers')} 製程鏈狀態 ${['CAPP','CAM / NC','加工模擬','APS'].map((s,i)=>mb('tool:'+([2,3,5,6][i]),s,['file-text','code','box','calendar'][i])).join(' → ')}${mb('assembly','組立與試模 ↗','wrench')}</section>`
}
const rcRoutes=[['公模成形','CNC'],['電極加工','CNC'],['電極量規','量測'],['雙肋槽放電','EDM'],['干涉檢查','量測']]
function rcAction(a,n,k){
 const d=order14()
 switch(a){
 case 'node':case 'row':if(S.part===n){partCard(n);return true}pickPart(n);folders.revTree=false;folders[n>=16?1:0]=false;break
 case 'feature':{
  S.feat=n;render()
  if(!n)mTools(8,k)
  else mModal(features()[n]+' · 模擬檢查',mtable([['工件','B 公模仁'],['檢查項目',n===1?'凸台輪廓':'分模面平面度'],['方法',n===1?'輪廓掃描':'基準平面比對'],['狀態','待量測']])+mb('feature:0','查看雙肋槽報告'))
  return true
 }
 case 'review':case 'notice':mModal('B · 雙肋槽幾何紀錄',rcHistory());return true
 case 'history':mModal(partName(S.part),job()?history():'原始產品 STEP');return true
 case 'advance':checkpoint();advance(jobs()[0]);d.route=jobs()[0].phase===4?3:4;break
 case 'jump':S.stage=[0,1,3,4,6,7][n];S.panes[k]=1;break
 case 'bom':mModal('Rev C · 零件與電極',revList().map(i=>mb('row:'+i,partName(i),'box')).join(''));return true
 case 'clear':toast('已重置 Rev C 模擬資料');term='';quick=0;folders={};S.stage=6;S.jobs[0]=seed().jobs[0];S.rcView=fresh();select(0);break
 default:return false
 }
 render();return true
}
