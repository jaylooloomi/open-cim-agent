// M-014 demonstration. The four views read the same inspection and process records.
let professional=false
const fresh=()=>({row:1,feature:2,phase:0,route:4,tab:2,stage:0,review:[],log:[],messages:[]})
const order14=()=>rev?(S.rcView??=fresh()):(S.m14??=fresh())
let quick=0,term='',folders={}
const mItems=['P-01 公模仁','P-02 母模仁','P-03 母模板','P-04 支撐板','E-01 粗加工電極']
const mFeats=['F-01 型腔','F-02 凸台 × 4','F-03 凹槽','F-04 倒角']
const mNav=['設計與 BOM','CAE','CAPP','CAM / NC','刀具庫','加工模擬','APS 排程','3D 產線','CMM 報告']
const mIcons=['box','activity','list','code-xml','briefcase-business','play','calendar-days','bot','scan-line']
const route14=[['CNC 粗加工','CNC','0.42'],['CNC 精加工','CNC','0.26'],['電極放電','EDM','0.58'],['輪廓線切割','WEDM','0.32'],['三次元量測','CMM','0.10']]
const kit=['P-02 母模仁','E-01 粗加工電極','E-02 精加工電極','W-01 線切割毛坯','F-01 治具','D-01 基準塊']
const stage14=['產品設計','模具設計與拆模','BOM 與工程圖','CAPP 製程規劃','CAM 與 CMM 編程','虛擬裝夾與基準','加工與量測','模具組立與試模']
const trial=['成型條件','模具加工與組立','模具設計']
const trialNotes=['確認樹脂與射出條件後重新試模','依圖面檢查模具並修正、複測','尺寸合格仍失敗時，重新審查設計']
function result14(){
 const d=order14(),done=d.phase===3
 return {done,meas:done?'8.00':'7.94',diff:done?'0.00':'−0.06',st:['待審查','返工中','待複測','已通過'][d.phase],next:['審查返工','完成返工','執行複測','待組立'][d.phase],station:d.phase===1?'CNC':'CMM'}
}
const mb=(a,s,ic='',cl='',tip='')=>btn('m'+a,s,ic,cl,tip||s)
const mh=(s,i='',extra='')=>'<div class="mh">'+(i?icon(i):'')+s+'<b></b>'+extra+'</div>'
function disclosure(action,key,label,kind,cl=''){
 const open=!folders[key]
 return `<button class="disclosure ${cl}" data-a="m${action}" aria-expanded="${open}" title="${open?'收合':'展開'}${label}">${icon(open?'chevron-down':'chevron-right')}${icon(kind)}${label}</button>`
}
const art=(name,x,y,w,h,cl='')=>`<div class="artbox ${cl}" style="--source:var(--${name});background-size:${167200/w}% ${94100/h}%;background-position:${x/(1672-w)*100}% ${y/(941-h)*100}%"></div>`
const mtable=(rows)=>'<table>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</table>'
const mbrand=()=>mb('start','Open Machining Agent','box','mbrand','回設計起點')
const mflag=()=>'<div class="flag">'+icon('flask-conical')+' 沙盒 · 模擬資料</div>'
function mshort(){return mb('help','','circle-help','','操作說明')+mb('notice','','bell','','通知')+mb('menu','','user-round','','工作區選單')}
function mnav(active){
 return mNav.map((s,i)=>mb('tool:'+i,s,mIcons[i],active===i?'on':'')).join('')
}
function mpages(){
 return modes.map((v,i)=>mb('page:'+i,['工廠總覽','A 流程管理','B 工程工作台','C 3D 產線'][i],icons[i])).join('')
}
function board(){
 const d=order14(),{done,meas,st,next,station}=result14(),sel=d.row
 const stations=['最終檢驗',station,'CNC','設計審查','CMM']
 const status14=[0,done?0:d.phase?1:2,1,3,0]
 const next14=['組立',next,'量測','審查版本','移交 EDM']
 const chip=(i,s)=>'<div class="chip c'+i+'">'+s+'</div>'
 const group=(k,s,items)=>disclosure('fold:'+k,k,s,k?'zap':'layers','group14')+ (folders[k]?'':items.map(i=>`<button data-a="mrow:${i}" data-item="${i}" class="tr ${sel===i?'selrow':''}"><div>${icon(i===4?'zap':'box')}${mItems[i]} / r0${[3,3,1,2,2][i]}</div><div>${stations[i]}</div><div>${chip(status14[i],icon(['check','play','triangle-alert','calendar'][status14[i]])+['就緒','執行中','阻擋','待排程'][status14[i]])}</div><div>${next14[i]}</div></button>`).join(''))
 return `<div class="mhead">${mbrand()}<div class="subtitle">製造管制看板</div><b></b>${mpages()}${mflag()}</div>
 <div class="boardTop"><h1>M-014 · 感測器外殼模具</h1><div class="flex"><div class="hold ${done?'pass':''}">${icon(done?'circle-check':'triangle-alert')}<strong>組立${done?'待確認':'暫停'}</strong><div>${done?'P-02 已通過複測，請確認其餘工件。':'P-02 必要檢驗尚未通過。'}</div></div><b></b>${['就緒','執行中','阻擋','待排程'].map((s,i)=>chip(i,'<strong>'+status14.filter(n=>n===i).length+'</strong> '+s)).join(' · ')}</div></div>
 <div class="arrows">${['產品設計','模具與 BOM','CAPP 與裝夾','程式準備','加工與量測','組立與試模'].map((s,i)=>mb('jump:'+i,s,['box','layers','clipboard-list','code','crosshair','wrench'][i],i===4?'on':'')).join('')}</div>
 <div class="boardBody"><section><div class="filters14">${['全部','阻擋','返工','設計變更'].map((s,i)=>mb('filter:'+i,s,['','triangle-alert','repeat','pencil'][i],quick===i?'on':'')).join('')}<b></b>${icon('search')}<input aria-label="搜尋零件" class="find14" value="${esc(term)}"></div>
 <div class="tr thead"><div>零件 / 版本</div><div>目前工站</div><div>狀態</div><div>下一步</div></div>
 ${group(0,'BOM（4）',[0,1,2,3])}${group(1,'電極（1）',[4])}<p id="none14" hidden>查無符合的零件</p></section>
 <section class="boardInfo">${mh(mItems[sel]+' / r0'+[3,3,1,2,2][sel],'box',mb('bom','BOM'))}
 <div class="why">${sel===1?art('board',1352,378,295,237):''}<div><strong>${sel===1&&!done?'阻擋原因':'零件狀態'}</strong><p>${sel===1?'F-03 凹槽　'+meas+' / 8.00 mm':stations[sel]}</p>${sel===1?st:next14[sel]}</div></div>
 <div class="block14">下一步<br>${mb(['assembly','review','plate','revision','handoff'][sel],next14[sel]+(sel===1&&!d.phase?' · 尚未派工':''),'repeat','amber14')}</div>
 <div class="block14">檢驗證據<div class="flex">${mb('tool:8','CMM 報告','file')}${mb('tool:3','NC 版本','code')}${mb('datum','WCS-01','layers')}</div></div>
 <div class="block14">最近三筆紀錄<div class="flex">${mb('tool:2','CAPP','file')} → ${mb('tool:5','CNC','settings')} → ${mb('tool:8','CMM','crosshair')}</div></div>
 <div class="block14 flex">${mb('page:2','開啟 B 工程工作台','monitor')}${mb('page:3','定位 C 產線','box')}</div></section></div>`
}
function flow14(){
 const d=order14(),{meas,diff,done,next}=result14()
 const ys=[[292,67],[370,68],[452,58],[520,58],[590,65],[665,68],[741,71],[821,75]]
 const actions14=[[['intro','匯入 / 建立']],[['page:2','模具設計']],[['bom','BOM'],['drawing','工程圖']],[['tool:2','製程計畫']],[['tool:3','NC 程式'],['tool:8','CMM 計畫']],[['setup','裝夾'],['datum','WCS-01']],[['tool:5','加工'],['tool:8','檢驗']],[['assembly','組立'],['trial','試模']]]
 return `<div class="mhead">${mbrand()}<div class="demo14">概念驗證 · 範例資料</div><b></b>${mflag()}${mshort()}</div>
 <div class="flowmain"><div class="rail">${mb('page:0','A / 流程管理','house','on')}${mnav(-1)}</div>
 <div><div class="context14">${art('flow',1154,57,364,163)}追溯路徑　 <strong>M-014 ＞ P-02 ＞ F-03</strong>
 <h1>M-014 <span>│</span> 感測器外殼模具</h1><div class="flex">${icon('box')} P-02 母模仁　│　${icon('scan')} F-03 凹槽　│　${icon('crosshair')} WCS-01　│　${icon('ruler')} ${meas} / 8.00 mm　${mb('review',next,'','amber14')}</div></div>
 <div class="flowcols"><div><div class="guidetitle"><strong>A / 製造流程</strong>從產品設計到模具組立、試模，逐站確認交付與檢驗結果。</div>
 ${stage14.map((s,i)=>`<div class="flowrow ${d.stage===i?'selected14':''}" data-a="mstage:${i}"><div class="num14">${i+1}</div>${art('flow',i===7?302:310,ys[i][0],i===7?185:140,ys[i][1])}<div><strong>${s}</strong><small>${['建立產品模型與關鍵規格','設計模具結構並拆分模仁','產生物料清單與工程圖','規劃製程、資源與參數','產生加工與量測程式','設定治具、托盤與基準','模擬加工與量測關鍵特徵','組模、試模與成品驗收'][i]}</small></div><div>${icon('clock')} ≈ ${[5,8,5,12,15,8,10,18][i]} 分</div><div>下一步<small>${['確認產品模型','確認 P-02 母模仁','核對版本與圖面','確認製程計畫','檢查程式與佈點','驗證 WCS-01','審查 '+meas+' / 8.00 mm','確認試模處置'][i]}</small></div><div class="flex">${actions14[i].map(([a,t])=>mb(a,t,'arrow-up-right')).join('')}</div></div>`).join('')}</div>
 <div><section>${mh('檢驗關卡','crosshair')}${mtable([['特徵','F-03 凹槽'],['基準','WCS-01'],['目標深度','8.00 mm'],['量測深度',meas+' mm'],['偏差',diff+' mm']])}${mb('review',done?'複測通過':'未通過 · 超出公差',done?'check':'triangle-alert','amber14')}</section>
 <section>${mh('試模異常如何處理？','route')}${mb('trial','開啟試模審查','external-link')}</section></div></div></div></div>`
}
function bench14(k){
 const d=order14(),{meas,diff,done,next}=result14()
 const tree=(text,level,ic,a,c='')=>'<div style="padding-left:'+level*23+'px">'+mb(a,text,ic,c)+'</div>'
 const branch=(name,n,depth,children)=>`<div style="padding-left:${depth*23}px">${disclosure('branch:'+n,name,name,n?'boxes':'box')}</div>`+(folders[name]?'':children)
 const root=branch('M-014 感測器外殼模具',0,0,branch('模具組立',1,1,branch('公模（Core）',2,2,tree('P-01 公模仁',3,'box','node:0'))+branch('母模（Cavity）',3,2,tree('P-02 母模仁',3,'box','node:1',d.row===1?'sel14':'')+mFeats.map((x,i)=>tree(x,4,i===d.feature?'crosshair':'box','feature:'+i,i===d.feature?'focus14':'')).join(''))+tree('P-03 母模板',2,'box','node:2')+tree('P-04 支撐板',2,'box','node:3'))+tree('標準件',1,'folder','kit')+tree('BOM 彙總',1,'list','bom'))
 const inspector=['裝夾與基準','CMM 證據','試模審查']
 return `<div class="mhead">${mbrand()}<div class="worktitle"><i>B /</i> 工程工作台</div><div class="demo14">概念驗證 · 範例資料</div><b></b>${mflag()}${mshort()}</div><div class="benchNav">${mnav(0)}</div>
 <div class="project14">${art('bench',30,127,70,60)}<div><strong>M-014 | 感測器外殼模具</strong><small>零件　${mItems[d.row]}　　 特徵　${mFeats[d.feature]}</small></div><b></b>${mb('import','匯入 STEP','upload')}${mb('create','建立設計','pencil')}${mb('page:3','產線總覽','factory')}<b></b><div><small>F-03 量測深度</small><strong>${meas} / 8.00 mm</strong></div>${mb('review',next,'circle-alert','amber14')}</div>
 <div class="benchGrid"><section>${mh('設計與 BOM','',mb('bom','','ellipsis-vertical','','物料清單'))}<div class="tree14">${root}</div></section>
 <section class="benchModel"><div class="tabs14">${['3D 設計','CAE','CAPP','CAM & NC','加工模擬'].map((x,i)=>mb('tool:'+([0,1,2,3,5][i]),x,'',i===0?'sel14':'')).join('')}</div>
 ${livePanel(k,false)}</section>
 <section class="inspector">${mh('工程檢視器','clipboard-list',mb('review',meas+' / 8.00 mm · '+next,'circle-alert','amber14'))}
 <div class="tabs14">${inspector.map((s,i)=>mb('inspect:'+i,s,'',d.tab===i?'sel14':'')).join('')}</div>
 ${mb('datum','WCS-01 · 跨站共用基準','crosshair','datum14')}
 <div class="measure14">${art('bench',1101,351,270,119)}${mtable([['目標深度','8.00 mm'],['目前數值',meas+' mm'],['尺寸偏差',diff+' mm']])}</div>
 <div class="scan14" data-a="mscan">${art('bench',1094,481,556,125)}</div>
 <section class="trial14">${mh(inspector[d.tab],'clipboard-list',mb('review',done?'複測通過':'尚未確認 · 暫停','triangle-alert',done?'':'red14'))}
 ${d.tab===2?trial.map((s,i)=>mb('trialstep:'+i,'<i>'+(d.review.includes(i)?'✓':i+1)+'</i><strong>'+s+'</strong><small>'+trialNotes[i]+'</small><b></b>'+icon('chevron-right'))).join(''):d.tab===0?mtable([['治具','F-01'],['托盤','PAL-01 · 400 × 300 mm'],['座標','WCS-01'],['基準塊','D-01']]):mtable([['量測特徵','F-03'],['初測','7.94 mm'],['複測',done?'8.00 mm':'未完成'],['報告',mb('tool:8','檢視報告')]])}</section></section></div>`
}
function cell14(k){
 const d=order14(),{meas,diff,done,next,station}=result14()
 const hotspots=[[26,3,18,8,'CNC'],[54,3,14,8,'EDM'],[79,14,19,9,'WEDM'],[3,23,19,12,'托盤庫'],[38,51,16,10,'機械手臂'],[82,49,16,8,'CMM'],[5,65,15,12,'托盤'],[14,90,29,8,'WCS-01']]
 return `<div class="mhead">${mbrand()}${mNav.map((s,i)=>mb('tool:'+i,s,'',i===7?'on':'')).join('')}${mshort()}</div>
 <div class="celltitle"><i></i>C / 產線總覽<div class="demo14">概念驗證 · 範例資料</div><b></b>${mflag()}</div>
 <div class="cellGrid"><div class="cellLeft"><section class="cellProject">${art('cell',16,129,106,91)}<div><strong>M-014 | 感測器外殼模具</strong><p>${mItems[d.row]}</p><div class="flex">${mb('import','匯入 STEP','upload','on')}${mb('create','建立設計','pencil')}</div></div></section>
 <section>${mh('BOM（P-02）','layers','6 項')}${mtable([['編號','項目','數量'],...kit.map((s,i)=>[i+1,mb('kititem:'+i,s),1])])}</section>
 <section>${mh('零件與特徵','boxes')}<div data-a="mpage:2">${art('cell',16,512,357,176)}</div>${mh('F-03 | 凹槽','crosshair')}${mtable([['類型','凹槽'],['目標深度','8.00 mm'],['量測深度',meas+' mm'],['基準 / WCS','WCS-01（共用）']])}</section></div>
 <section class="scene14">${livePanel(k,true)}</section>
 <div class="cellRight"><section>${mh('製程路由　–　F-03 凹槽','route')}
 ${mtable([['順序','工序','機台','時間 (h)'],...route14.map((r,i)=>[(i+1)*10,mb('route:'+i,r[0]),r[1],r[2]])])}</section>
 <section>${mh('量測　–　F-03','crosshair')}<div class="flex">${art('cell',1300,428,143,90)}${mtable([['特徵','F-03 凹槽'],['目標深度','8.00 mm'],['量測深度',meas+' mm'],['偏差',diff+' mm']])}</div></section>
 <section class="station14">${mb('tool:8','目前工站　'+station,'scan')}${mb('review','下一步　'+next,'clock')}</section>
 ${mb('review','檢驗關卡 · '+(done?'通過':'暫停'),'shield-alert',done?'green14':'red14')}</div>
 <section class="timeline14">${mh('製程時間軸','gantt-chart')}<div class="flex">${['裝夾','CNC','CMM 關卡','下一道工序'].map((s,i)=>mb(['setup','operation:0','review','assembly'][i],s,['settings','play','shield-alert','chevrons-right'][i],i===2&&!done?'red14':'')).join(' → ')}</div></section></div>
 <section class="chain14">${icon('layers')} 製程鏈狀態 ${['CAPP','CAM / NC','加工模擬','APS'].map((s,i)=>mb('tool:'+([2,3,5,6][i]),'<div>'+s+'<small>'+['CNC / EDM / WEDM','程式完成','模擬完成','排程就緒'][i]+'</small></div>'+icon('circle-check'),['file-text','code','box','calendar'][i])).join(' → ')}${mb('assembly','組立與試模 ↗','wrench')}</section>`
}
function mModal(name,html){
 modal('<h3>'+name+'</h3>'+html)
 lucide.createIcons()
}
// Per-order simulations, kept separate from the inspection gate.
function demoState(){
 return order14().demo??={material:0,approved:false,nc:1,cutter:0,sim:0,shift:0,checked:[],trialRun:false}
}
function demoRoute(){
 let start=demoState().shift?90:0
 return (rev?rcRoutes:route14).map(([name,machine,h],i)=>{
  const minutes=rev?[38,18,9,32,12][i]:Math.round(Number(h)*60)
  const slot=time(start)+' – '+time(start+minutes)
  start+=minutes
  return {name,machine,minutes,slot}
 })
}
// Detail sheets for the selected item, independent of the project's main inspection gate.
function partCard(n){
 const r=result14(),j=rev?jobs()[n]:null
 const station=rev?(j?machines[loc(j)]:'CAD'):['最終檢驗',r.station,'CNC','設計審查','CMM'][n]
 const state=rev?(j?status[j.phase]:'已匯入'):['就緒',r.st,'執行中','待審查','就緒'][n]
 const rows=[['工單',rev?'MO-001 · Rev C':'M-014'],['工站',station],['狀態',state],['基準','WCS-01']]
 if(rev&&n===18)rows.push(['STEP','75.5 × 153.6 × 10 mm'])
 if(rev&&j)rows.push(...j.history.slice(-3).map(([t,x])=>[time(t),x]))
 if(!rev)rows.push(['圖面版次',['r03','r03','r01','r02','r02'][n]])
 const next=rev?(j&&actions[j.phase]?mb('jobnext',actions[j.phase],'arrow-right','solid'):''):
  [mb('assembly','組立檢查'),mb('review',r.next),mb('plate','查看量測計畫'),mb('revision','比較圖面版本'),mb('handoff','查看 EDM 移交單')][n]
 return mModal(partName(n)+' · 沙盒追溯',mtable(rows)+next+mb('page:2','工程工作台','box')+mb('page:3','定位產線','factory'))
}
function orderSummary(){
 const s=demoState(),route=demoRoute()
 return mtable([['目前選取',partName(picks())],['製程',s.approved?'已確認':'草案'],['編程','r'+String(s.nc).padStart(2,'0')],['回放進度',s.sim+' / 5'],['預排時間',route[0].slot.slice(0,5)+' – '+route[4].slot.slice(-5)]])
}
function stationDetails(){
 const s=demoState()
 return mModal('工站與物流 · 模擬資料',mtable([['設備','任務','預排時間'],...demoRoute().map(row=>[row.machine,row.name,row.slot])])+
  '<p>目前選取　'+partName(picks())+'　·　回放進度 '+s.sim+'/5</p>'+mb('tool:6','調整排程','calendar')+mb('tool:5','工序回放','play'))
}
function mTools(i,k){
 const d=order14(),s=demoState(),r=rev?rcStatus():result14()
 if(i===0||i===7){
  const page=i===0?2:3
  if(S.panes[k]!==page){S.panes[k]=page;render();return}
  if(!i)return mClick('bom',0,k)
  return stationDetails()
 }
 const route=demoRoute(),op=route[d.route],total=route.reduce((a,b)=>a+b.minutes,0)
 const work=rev?'MO-001 · B 公模仁 / 雙肋槽':'M-014 · P-02 母模仁 / F-03'
 const tools=rev?['T01 粗銑刀','T02 精銑刀','E01 雙肋槽電極']:['T01 粗銑刀','T02 精銑刀','E-01 粗加工電極']
 const pick=(a,n,label,on)=>mb(a+':'+n,label,'',on?'solid':'')
 const bar=(...items)=>'<div class="flex">'+items.join('')+'</div>'
 const info=text=>'<div class="summary">'+text+'</div>'
 const link=n=>mb('tool:'+n,mNav[n],mIcons[n])
 const opRows=route.map((x,j)=>['OP '+(j+1)*10,pick('operation',j,x.name,j===d.route),x.machine,x.minutes+' 分',x.slot])
 const tasks=['核對模仁與模座','確認治具已移除','核對頂出行程']
 let body=''
 switch(i){
 case 1:{
  const values=s.material?[1.46,68,0.19]:[1.28,56,0.13]
  body=bar(...['ABS','PC + ABS'].map((x,j)=>pick('material',j,x,j===s.material)))+
    info('模流比較 · '+(s.material?'鏡頭側轉角需複核':'充填完成，建議檢查末端排氣'))+
    mtable([['模擬指標','預估值','相對上限'],...['充填時間','峰值壓力','最大翹曲'].map((x,j)=>[x,values[j]+[' s',' MPa',' mm'][j],'<progress value="'+values[j]+'" max="'+[2,90,.2][j]+'"></progress>'])])+link(2)
  break}
 case 2:case 6:
  body=info((s.approved?'製程已確認':'製程草案')+' · '+total+' 分鐘 · '+(s.shift?'第二時段':'第一時段')+'<br>已選 OP '+(d.route+1)*10+'　'+op.name+'　'+op.machine+'　'+op.slot)+
   mtable([['工序','製程','工站','工時','預排時間'],...opRows])+
   (i===2?bar(mb('plan',s.approved?'退回草案':'確認製程','clipboard-check','solid'),link(3),link(6)):bar(mb('shift',s.shift?'改排 09:30':'改排 11:00','calendar','solid'),link(2),mb('page:3','查看產線')))
  break
 case 3:
  body=info('編程版本 r0'+s.nc+' · WCS-01 · '+tools[s.cutter]+'<br>僅供離線展示，不產生機台指令。')+
   mtable([['工序','名稱','驗證項目'],...route.map((x,j)=>['OP '+(j+1)*10,x.name,['毛坯範圍','工具清單','量測基準','輪廓餘量','檢驗紀錄'][j]])])+
   bar(mb('version','建立新版草稿','copy','solid'),link(4),link(5))
  break
 case 4:
  body=mtable([['刀具 / 電極','庫位','剩餘壽命','編程選用'],...tools.map((x,j)=>[x,['A-01','A-08','E-03'][j],[78,62,95][j]+'%',pick('cutter',j,s.cutter===j?'已選用':'選用',s.cutter===j)])])+link(3)
  break
 case 5:
  body=info('工序回放 · r0'+s.nc+' · 已完成 '+s.sim+' / 5　'+(s.sim===5?'回放結束':'下一步　'+route[s.sim].name))+
   '<progress max="5" value="'+s.sim+'"></progress>'+mtable([['工序','工站','回放狀態'],...route.map((x,j)=>[x.name,x.machine,j<s.sim?'完成':j===s.sim?'待執行':'排隊中'])])+
   bar(mb('simulate:1',s.sim===5?'重新回放':'執行下一站','play','solid'),s.sim===5?'':mb('simulate:5','完成回放'),link(8),mb('page:3','查看產線'))
  break
 case 8:
  body=info('WCS-01 · '+(r.done?'複測通過':'待確認')+' · '+r.station)+(rev?rcHistory():mtable([['特徵','目標','初測','複測'],['F-03','8.00 mm','7.94 mm',r.done?'8.00 mm':'待複測']])+mb('review',r.next))+
   bar(mb('csv','下載量測 CSV','download'),mb('assembly','組立檢查'))
  break
 case 9:
  body=info((r.done?'關鍵特徵複測通過':'關鍵特徵尚未通過，請先檢視返工')+' · 組立檢查 '+s.checked.length+'/3<br>僅演練組立與試模，不變更其他工件的放行狀態。')+
   mtable([['檢查項目','紀錄'],...tasks.map((x,j)=>[x,pick('verify',j,s.checked.includes(j)?'已核對':'待核對',s.checked.includes(j))])])+
   (s.trialRun?info('T0 試模紀錄 · 第 '+s.runs+' 次演練 · 末端有短射，待檢查成型條件。已審查 '+d.review.length+' / 3 項。'):'')+
   bar(!r.done?mb('review','檢視返工'):s.checked.length===3?mb('dryrun','模擬試模','play','solid'):'請逐項核對',mb('trial','開啟試模審查'))
 }
 mModal(mNav[i]||'模具組立與試模','<div class="demoPanel"><div class="note">'+work+'　/　沙盒模擬資料</div>'+body+'</div>')
}
function mPage(p,k){
 return `<div class="sheet14 p${p} ${rev?"rev":""}" data-k="${k}">${(rev?[rcBoard,rcFlow,rcBench,rcCell]:[board,flow14,bench14,cell14])[p](k)}</div>`
}
function mRender(){
 const d=order14()
 const rail=mpages()+mb('split:0','','square',!S.split?'on':'','單窗')+mb('split:1','','columns-2',S.split===1?'on':'','左右分割')+mb('split:2','','rows-2',S.split===2?'on':'','上下分割')+mb('swap','','arrow-left-right','','交換視窗')+mb('ai','AI','sparkles')+mb('start','','house','','設計起點')
 $('#app').innerHTML=`<div class="pro"><input type="file" hidden id="file" accept=".step,.stp"><div class="proBody"><main class="proSplit s${S.split}">${S.panes.slice(0,S.split?2:1).map((p,k)=>`<div class="mview">${S.split?'<select data-pane="'+k+'">'+opts(modes,p)+'</select>':''}<div class="fit14">${mPage(p,k)}</div></div>`).join('<div id="divider"></div>')}</main>
 ${S.ai?`<aside><div id="grip"></div>${mh('AI Agent','sparkles',mb('ai','','panel-right-close','','收合'))}<div class="messages"><strong>${rev?'Rev C · '+partName(S.part):'M-014 · '+mItems[d.row]}</strong><p>製造助理 · 離線模擬</p><div class="quickQuestions">${['排程','刀具','檢驗'].map((x,i)=>mb('prompt:'+i,x)).join('')}</div><article>${rev?'公模干涉 '+rcStatus().meas+' mm³<p>'+rcButton()+'</p>':`凹槽深度　${result14().meas} mm<br>狀態　${result14().st}<p>${mb('review',result14().next)}</p>`}</article>${d.messages.map(([q,a])=>'<article><strong>'+esc(q)+'</strong><p>'+a+'</p></article>').join('')}</div><form class="ask"><textarea placeholder="查詢進度、量測或工站…">${esc(draft)}</textarea>${mb('send','','arrow-up','','送出')}</form></aside>`:''}</div><footer>${rail}</footer></div>`
 mFilter()
 $('footer').children[S.panes[0]].classList.add('current14')
 const obs=new ResizeObserver(()=>mFit())
 all('.fit14').forEach(el=>obs.observe(el));views.push(()=>obs.disconnect())
 mFit();all('.world').forEach(mountWorld)
 all('.cellRight table:first-of-type').filter(t=>t.rows.length===6).forEach(t=>t.rows[d.route+1].classList.add('routeActive'))

}
function mFit(){
 all('.fit14').forEach(el=>{
 
 if(!el.clientWidth||!el.clientHeight)return
 const scale=Math.min(el.clientWidth/1672,el.clientHeight/941)
 const width=Math.min(2020,Math.max(1672,el.clientWidth/scale))
 const frame=el.firstElementChild
 const tall=frame.querySelector('.world')&&el.clientHeight*1.6>el.clientWidth
 const height=tall?Math.max(941,el.clientHeight/scale):941
 frame.style.height=height+'px'
 frame.style.setProperty('--extra',(height-941)+'px')
 frame.style.width=width+'px'
 frame.style.transform='scale('+scale+')'
 frame.style.left=Math.max(0,(el.clientWidth-width*scale)/2)+'px'
 frame.style.top=Math.max(0,(el.clientHeight-height*scale)/2)+'px'
 })
}
function mFilter(){
 const d=order14()
 all('.sheet14').forEach(s=>{
 s.querySelectorAll('[data-item]').forEach(el=>{
 let i=+el.dataset.item
 el.hidden=(!el.innerText.toLowerCase().includes(term.toLowerCase())&&!el.textContent.toLowerCase().includes(term.toLowerCase()))||(rev?(quick===1&&jobs()[i].phase!==3||quick===2&&![3,4,5].includes(jobs()[i].phase)||quick===3&&jobs()[i].phase!==0):(quick===1&&(i!==1||d.phase!==0))||(quick===2&&i!==1)||(quick===3&&i!==3))
 })
 const empty=s.querySelector('#none14');if(empty)empty.hidden=!!s.querySelector('[data-item]:not([hidden])')
 })
}
function mAsk(){
 if(!draft.trim()){toast('請輸入問題或選擇上方的快速查詢');$('.ask textarea')?.focus();return}
 const r=result14()
 const demo=demoState()
 const reply=/排程|幾點|時段|几点|时段|schedule|予定|日程|일정/i.test(draft)?'OP 10 至 OP 50 預排 '+demoRoute()[0].slot.slice(0,5)+' 至 '+demoRoute()[4].slot.slice(-5)+'，'+(demo.approved?'製程已確認。':'製程尚未確認。'):/刀具|版本|編程|编程|tool|program|工具|공구/i.test(draft)?'編程 r0'+demo.nc+' · '+['T01','T02',rev?'E01':'E-01'][demo.cutter]+' · 回放完成 '+demo.sim+'/5。':rev?partName(S.part)+' · '+(job()?machines[loc(job())]+' '+status[job().phase]:'產品設計')+'。公模雙肋槽干涉 '+rcStatus().meas+' mm³。':/工時|多久|時間/.test(draft)?'五道工序的預估工時合計 1.68 小時，不含排隊與返工。':/偏差|為什麼|原因/.test(draft)?'目標 8.00 mm，偏差 '+r.diff+' mm。'+(r.done?'複測合格。':'審查返工後才能進入複測。'):/電極|零件|BOM/i.test(draft)?kit.join('、'):'P-02 位於 '+r.station+'，F-03 深度 '+r.meas+' mm。下一步：'+r.next+'。'
 order14().messages.push([draft,reply])
 draft='';render();$('.messages').scrollTop=1e6
}
function mClick(action,n,k){
 $('dialog').dataset.pane=k
 const d=order14(),r=result14()
 const page=p=>S.panes[k]=p
 const sim=demoState()
 switch(action){
 case 'part':return partCard(picks())
 case 'jobnext':{
  if(!rev||!job())return
  checkpoint();advance(job())
  if(S.part===0)d.route=job().phase===4?3:4
  render();return partCard(S.part)
 }
 case 'plate':return mModal('P-03 母模板 · 模擬量測計畫',mtable([['工站','CMM-01'],['狀態','待 CNC 加工完成'],['平面度','≤ 0.015 mm'],['定位孔','4 處 · 尚未量測']])+mb('tool:6','查看排程'))
 case 'revision':return mModal('P-04 支撐板 · 版本審查',mtable([['項目','r01','r02'],['定位孔','2 處','4 處'],['厚度','25 mm','28 mm'],['狀態','歷史版本','待審查']])+mb('part','回到零件紀錄'))
 case 'handoff':return mModal('E-01 · EDM 移交單',mtable([['來源','CMM · 檢驗完成'],['目的地','EDM-01'],['工件','P-02 母模仁'],['庫位','E-03']])+mb('tool:2','查看製程路由'))
 case 'prompt':draft=['目前的排程時間？','目前使用的刀具與編程版本？','目前的檢驗狀態？'][n];return mAsk()
 case 'summary':return mModal('工單摘要 · 模擬資料',orderSummary()+mb('part','零件履歷','history')+mb('tool:6','查看排程','calendar'))
 case 'stage':{
  if(rev)S.stage=n
  else d.stage=n
  render()
  const target=['intro','page:2','bom','tool:2','tool:3','setup','tool:5','assembly'][n]
  return mModal(stage14[n],mtable([['專案',rev?'Rev C 手機殼模具':'M-014 感測器外殼模具'],['選取',partName(picks())],['輸出',['產品 STEP','公母模與分模面','零件表與版本','製程路由','編程與量測計畫','共用座標 WCS-01','加工及檢驗紀錄','試模審查單'][n]],['估計工時',[5,8,5,12,15,8,10,18][n]+' 分鐘']])+mb(target,['匯入 / 建立','開啟工程工作台','查看 BOM','查看製程','檢視編程','核對基準','工序回放','組立檢查'][n],'arrow-right','solid'))
 }
 case 'material':if(n===sim.material)return mModal('材料卡 · '+(n?'PC + ABS':'ABS'),mtable([['示範牌號',n?'PCAB-02':'ABS-01'],['密度',n?'1.14 g/cm³':'1.05 g/cm³'],['測試用途','充填與翹曲比較']])+mb('tool:1','回到 CAE'));sim.material=n;return mTools(1,k)
 case 'plan':sim.approved=!sim.approved;return mTools(2,k)
 case 'shift':sim.shift=1-sim.shift;return mTools(6,k)
 case 'version':sim.nc++;sim.sim=0;return mTools(3,k)
 case 'cutter':if(n===sim.cutter)return mModal('已選用 · 工具履歷',mtable([['庫位',['A-01','A-08','E-03'][n]],['剩餘壽命',[78,62,95][n]+'%'],['最近檢查','08:45 · 合格']])+mb('tool:4','返回刀具庫'));sim.cutter=n;sim.sim=0;return mTools(4,k)
 case 'simulate':if(n===5&&sim.sim===5)return mTools(8,k);sim.sim=n===5?5:(sim.sim+1)%6;return mTools(5,k)
 case 'verify':sim.checked=sim.checked.includes(n)?sim.checked.filter(x=>x!==n):sim.checked.concat(n);sim.trialRun=false;return mTools(9,k)
 case 'dryrun':sim.trialRun=true;sim.runs=(sim.runs||0)+1;return mTools(9,k)
 case 'assembly':return mTools(9,k)
 case 'route':d.route=n;render();return mTools(2,k)
 case 'operation':{
  const op=demoRoute()[n]
  d.route=n;render()
  return mModal('OP '+(n+1)*10+' · '+op.name,mtable([['工站',op.machine],['工時',op.minutes+' 分鐘'],['預排時間',op.slot],['回放狀態',n<sim.sim?'已完成':'未執行']])+mb('tool:2','製程路由')+mb('tool:6','排程'))
 }
 case 'csv':{
  const a=document.createElement('a')
  a.href='data:text/csv;charset=utf-8,'+encodeURIComponent('\ufeff'+(rev?'Part,Feature,Target_mm3,Measured_mm3,Status\nB,雙肋槽,0,'+rcStatus().meas+','+(rcStatus().done?'PASS':'HOLD'):'Part,Feature,Target_mm,Measured_mm,Deviation_mm\nP-02,F-03,8.00,'+r.meas+','+r.diff.replace('−','-')))
  a.download=rev?'RevC-CMM.csv':'M014-CMM.csv';a.click();return
 }
 }
 if(rev&&rcAction(action,n,k))return
 switch(action){
 case 'import':toast('請選擇本機 STEP 或 STP 設計檔');$('#file').value='';$('#file').click();return
 case 'create':newPart();return
 case 'rev':case 'open':rev=action==='rev';if(rev){S.order=0;select(0);S.stage=6}professional=true;term='';quick=0;folders={};Object.keys(cameras).forEach(key=>delete cameras[key]);landing=false;project=null;S.panes=[2,3];S.split=0;S.ai=false;draft='';break
 case 'start':rev=false;professional=false;landing=true;draft='';break
 case 'page':
  if(S.panes[k]===n){
   const route=demoRoute()[d.route]
   toast(modes[n]+'　·　'+partName(picks())+'　·　'+route.name+'　'+route.slot)
   return
  }
  page(n);break
 case 'tool':return mTools(n,k)
 case 'split':if(S.split===n){toast(['目前為單窗 · 可選左右或上下分割','左右分割 · 拖曳中線調整寬度','上下分割 · 拖曳中線調整高度'][n]);return}S.split=n;if(n&&S.panes[0]===S.panes[1])S.panes[1]=S.panes[0]===3?2:3;break
 case 'swap':if(!S.split){S.split=1;if(S.panes[0]===S.panes[1])S.panes[1]=S.panes[0]===3?2:3}S.panes.reverse();break
 case 'ai':S.ai=!S.ai;break
 case 'menu':return mModal('工作區',mb('summary','工單摘要','clipboard-list')+mpages()+mb('ai','AI Agent')+mb('start','回到設計起點')+mb('clear',rev?'重置 Rev C':'重置 M-014'))
 case 'clear':toast('已重置 M-014 模擬資料');S.m14=fresh();term='';quick=0;folders={};break
 case 'send':return mAsk()
 case 'help':return mModal('操作說明','<p>下方切換四頁與分割方式。工程模型是示意組立，按右上角檢視返工。可拖曳 3D 模型、捲動縮放、點選工件，按住 Shift 拖曳平移。</p>')
 case 'notice':case 'review':return mModal('P-02　F-03 · '+r.st,mtable([['目標深度','8.00 mm'],['初測','7.94 mm'],['目前偏差',r.diff+' mm'],['工站',r.station]])+d.log.map(s=>'<p>'+s+'</p>').join('')+(r.done?'複測合格，組立仍需確認其他零件。':mb('advance',['核准並派發返工','完成返工，送往 CMM','執行模擬複測'][d.phase],'arrow-right','solid')))
 case 'advance':if(d.phase<3){d.log.push(['已派發返工','加工完成，等待複測','複測 8.00 mm'][d.phase++]);d.route=d.phase===1?1:4}break
 case 'filter':if(quick===n){quick=0;term='';folders[0]=folders[1]=false;toast('已清除篩選與搜尋')}else quick=n;break
 case 'treefold':folders.revTree=!folders.revTree;break
 case 'fold':folders[n]=!folders[n];break
 case 'row':if(d.row===n)return partCard(n);d.row=n;folders[n===4?1:0]=false;break
 case 'branch':{const name=['M-014 感測器外殼模具','模具組立','公模（Core）','母模（Cavity）'][n];folders[name]=!folders[name];break}
 case 'node':d.row=n;render();return partCard(n)
 case 'feature':d.row=1;d.feature=n;render()
  if(n!==2)return mModal(mFeats[n],mtable([['名義尺寸',['長 48 mm','直徑 6 mm','','C 0.5'][n]],['檢驗方式',['輪廓掃描','四點量測','','影像量測'][n]],['狀態','示範計畫 · 待量測']])+mb('feature:2','返回 F-03 檢驗','crosshair'))
  return mTools(8,k)
 case 'jump':d.stage=[0,1,3,4,6,7][n];page(1);break
 case 'bom':return mModal('BOM',mtable(mItems.map((s,i)=>[mb('row:'+i,s,'box'),1])))
 case 'kit':return mModal('標準件與輔具',mtable(kit.map(s=>[s,1])))
 case 'kititem':return mModal(kit[n],mtable([['工單','M-014 · P-02'],['數量',1],['位置',[r.station,'電極庫 E-03','電極庫 E-04','WEDM-01','PAL-01','CMM-01'][n]],['用途',['型腔加工','粗放電','精放電','外形切割','工件裝夾','基準校驗'][n]]])+mb(n<4?'tool:2':'datum',n<4?'查看製程':'查看基準'))
 case 'drawing':return mModal('尺寸剖面 · P-02',art('bench',1100,352,270,119,'sectionlarge'))
 case 'intro':return mModal('產品設計',mb('import','匯入 STEP')+mb('create','建立設計'))
 case 'setup':case 'datum':d.tab=0;page(2);render();return mModal('裝夾與基準',mtable([['基準','WCS-01'],['托盤',rev?'P14':'PAL-01'],['定位','三點支撐 · 示意'],['狀態','待核對']])+mb('tool:2','製程計畫'))
 case 'inspect':if(d.tab===n)return n===1?mTools(8,k):mClick(n===2?'trial':'datum',0,k);d.tab=n;break
 case 'trial':d.tab=2;page(2);render();return mModal('試模審查',trial.map((x,i)=>mb('trialstep:'+i,x,d.review.includes(i)?'check':'chevron-right')).join('')+mb('assembly','組立檢查'))
 case 'trialstep':return mModal(trial[n],'<p>'+trialNotes[n]+'</p>'+mb('checked:'+n,d.review.includes(n)?'取消已檢視':'標為已檢視'))
 case 'checked':d.review=d.review.includes(n)?d.review.filter(x=>x!==n):d.review.concat(n);break
 case 'layers':return mModal('工程圖層',mb('scan','掃描偏差')+mb('datum','裝夾基準')+mb('drawing','尺寸剖面'))
 case 'scan':return mModal('F-03 初測掃描 · 示意',art('bench',1094,481,556,125,'scanlarge'))
 }
 const focused=document.activeElement?.matches('.disclosure')?document.activeElement.dataset.a:null
 render()
 if(focused)all('.sheet14')[k]?.querySelector('[data-a="'+focused+'"]')?.focus({preventScroll:true})
}
