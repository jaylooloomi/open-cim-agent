// M-014 demonstration. The four views read the same inspection and process records.
let professional=false
const fresh=()=>({row:1,feature:2,phase:0,route:4,tab:2,stage:0,review:[],log:[],messages:[]})
const order14=()=>S.m14??=fresh()
let quick=0,term='',folders={},lens=1,panX=0,panY=0,tabOpen=false,toolsPage=0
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
 const group=(k,s,items)=>mb('fold:'+k,s,folders[k]?'chevron-right':'chevron-down','group14')+ (folders[k]?'':items.map(i=>`<button data-a="mrow:${i}" data-item="${i}" class="tr ${sel===i?'selrow':''}"><div>${icon(i===4?'zap':'box')}${mItems[i]} / r0${[3,3,1,2,2][i]}</div><div>${stations[i]}</div><div>${chip(status14[i],icon(['check','play','triangle-alert','calendar'][status14[i]])+['就緒','執行中','阻擋','待排程'][status14[i]])}</div><div>${next14[i]}</div></button>`).join(''))
 return `<div class="mhead">${mbrand()}<div class="subtitle">製造管制看板</div><b></b>${mpages()}${mflag()}</div>
 <div class="boardTop"><h1>M-014 · 感測器外殼模具</h1><div class="flex"><div class="hold ${done?'pass':''}">${icon(done?'circle-check':'triangle-alert')}<strong>組立${done?'待確認':'暫停'}</strong><div>${done?'P-02 已通過複測，請確認其餘工件。':'P-02 必要檢驗尚未通過。'}</div></div><b></b>${['就緒','執行中','阻擋','待排程'].map((s,i)=>chip(i,'<strong>'+status14.filter(n=>n===i).length+'</strong> '+s)).join(' · ')}</div></div>
 <div class="arrows">${['產品設計','模具與 BOM','CAPP 與裝夾','程式準備','加工與量測','組立與試模'].map((s,i)=>mb('jump:'+i,s,['box','layers','clipboard-list','code','crosshair','wrench'][i],i===4?'on':'')).join('')}</div>
 <div class="boardBody"><section><div class="filters14">${['全部','阻擋','返工','設計變更'].map((s,i)=>mb('filter:'+i,s,['','triangle-alert','repeat','pencil'][i],quick===i?'on':'')).join('')}<b></b>${icon('search')}<input aria-label="搜尋零件" class="find14" value="${esc(term)}"></div>
 <div class="tr thead"><div>零件 / 版本</div><div>目前工站</div><div>狀態</div><div>下一步</div></div>
 ${group(0,'BOM（4）',[0,1,2,3])}${group(1,'電極（1）',[4])}<p id="none14" hidden>查無符合的零件</p></section>
 <section class="boardInfo">${mh(mItems[sel]+' / r0'+[3,3,1,2,2][sel],'box',mb('bom','BOM'))}
 <div class="why">${sel===1?art('board',1352,378,295,237):''}<div><strong>${sel===1&&!done?'阻擋原因':'零件狀態'}</strong><p>${sel===1?'F-03 凹槽　'+meas+' / 8.00 mm':stations[sel]}</p>${sel===1?st:next14[sel]}</div></div>
 <div class="block14">下一步<br>${mb(sel===1?'review':'tool:2',next14[sel]+(sel===1&&!d.phase?' · 尚未派工':''),'repeat','amber14')}</div>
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
function bench14(){
 const d=order14(),{meas,diff,done,next}=result14()
 const tree=(text,level,ic,a,c='')=>'<div style="padding-left:'+level*23+'px">'+mb(a,text,ic,c)+'</div>'
 const branch=(name,n,depth,children)=>tree((folders[name]?'›　':'⌄　')+name,depth,'boxes','branch:'+n)+(folders[name]?'':children)
 const root=branch('M-014 感測器外殼模具',0,0,branch('模具組立',1,1,branch('公模（Core）',2,2,tree('P-01 公模仁',3,'box','node:0'))+branch('母模（Cavity）',3,2,tree('P-02 母模仁',3,'box','node:1','sel14')+mFeats.map((x,i)=>tree(x,4,i===d.feature?'crosshair':'box','feature:'+i,i===d.feature?'focus14':'')).join(''))+tree('P-03 母模板',2,'box','node:2')+tree('P-04 支撐板',2,'box','node:3'))+tree('標準件',1,'folder','kit')+tree('BOM 彙總',1,'list','bom'))
 const inspector=['裝夾與基準','CMM 證據','試模審查']
 return `<div class="mhead">${mbrand()}<div class="worktitle"><i>B /</i> 工程工作台</div><div class="demo14">概念驗證 · 範例資料</div><b></b>${mflag()}${mshort()}</div><div class="benchNav">${mnav(0)}</div>
 <div class="project14">${art('bench',30,127,70,60)}<div><strong>M-014 | 感測器外殼模具</strong><small>零件　P-02 母模仁　　 特徵　${mFeats[d.feature]}</small></div><b></b>${mb('import','匯入 STEP','upload')}${mb('create','建立設計','pencil')}${mb('page:3','產線總覽','factory')}<b></b><div><small>F-03 量測深度</small><strong>${meas} / 8.00 mm</strong></div>${mb('review',next,'circle-alert','amber14')}</div>
 <div class="benchGrid"><section>${mh('設計與 BOM','',mb('bom','','ellipsis-vertical','','物料清單'))}<div class="tree14">${root}</div></section>
 <section class="benchModel"><div class="tabs14">${['3D 設計','CAE','CAPP','CAM & NC','加工模擬'].map((x,i)=>mb('tool:'+([0,1,2,3,5][i]),x,'',i===0?'sel14':'')).join('')}</div>
 <div class="drawing14">${art('bench',351,244,708,619,'metal')}<div class="cube14" data-a="mhome" title="重設視角"></div>
 <div class="bottom14">${mb('datum','WCS-01 · 跨站共用基準','crosshair')}<b></b>${['house','maximize','move','hand','zoom-in','layers'].map((x,i)=>mb(['home','enlarge','move','move','zoom','layers'][i],'',x,'',['重設','放大檢視','拖移','平移','縮放','圖層'][i])).join('')}</div></div></section>
 <section class="inspector">${mh('工程檢視器','clipboard-list',mb('review',meas+' / 8.00 mm · '+next,'circle-alert','amber14'))}
 <div class="tabs14">${inspector.map((s,i)=>mb('inspect:'+i,s,'',d.tab===i?'sel14':'')).join('')}</div>
 ${mb('datum','WCS-01 · 跨站共用基準','crosshair','datum14')}
 <div class="measure14">${art('bench',1101,351,270,119)}${mtable([['目標深度','8.00 mm'],['目前數值',meas+' mm'],['尺寸偏差',diff+' mm']])}</div>
 <div class="scan14" data-a="mscan">${art('bench',1094,481,556,125)}</div>
 <section class="trial14">${mh(inspector[d.tab],'clipboard-list',mb('review',done?'複測通過':'尚未確認 · 暫停','triangle-alert',done?'':'red14'))}
 ${d.tab===2?trial.map((s,i)=>mb('trialstep:'+i,'<i>'+(d.review.includes(i)?'✓':i+1)+'</i><strong>'+s+'</strong><small>'+trialNotes[i]+'</small><b></b>'+icon('chevron-right'))).join(''):d.tab===0?mtable([['治具','F-01'],['托盤','PAL-01 · 400 × 300 mm'],['座標','WCS-01'],['基準塊','D-01']]):mtable([['量測特徵','F-03'],['初測','7.94 mm'],['複測',done?'8.00 mm':'未完成'],['報告',mb('tool:8','檢視報告')]])}</section></section></div>`
}
function cell14(){
 const d=order14(),{meas,diff,done,next,station}=result14()
 const hotspots=[[26,3,18,8,'CNC'],[54,3,14,8,'EDM'],[79,14,19,9,'WEDM'],[3,23,19,12,'托盤庫'],[38,51,16,10,'機械手臂'],[82,49,16,8,'CMM'],[5,65,15,12,'托盤'],[14,90,29,8,'WCS-01']]
 return `<div class="mhead">${mbrand()}${mNav.map((s,i)=>mb('tool:'+i,s,'',i===7?'on':'')).join('')}${mshort()}</div>
 <div class="celltitle"><i></i>C / 產線總覽<div class="demo14">概念驗證 · 範例資料</div><b></b>${mflag()}</div>
 <div class="cellGrid"><div class="cellLeft"><section class="cellProject">${art('cell',16,129,106,91)}<div><strong>M-014 | 感測器外殼模具</strong><p>P-02 | 母模仁</p><div class="flex">${mb('import','匯入 STEP','upload','on')}${mb('create','建立設計','pencil')}</div></div></section>
 <section>${mh('BOM（P-02）','layers','6 項')}${mtable([['編號','項目','數量'],...kit.map((s,i)=>[i+1,mb('kititem:'+i,s),1])])}</section>
 <section>${mh('零件與特徵','boxes')}<div data-a="mpage:2">${art('cell',16,512,357,176)}</div>${mh('F-03 | 凹槽','crosshair')}${mtable([['類型','凹槽'],['目標深度','8.00 mm'],['量測深度',meas+' mm'],['基準 / WCS','WCS-01（共用）']])}</section></div>
 <section class="scene14">${art('cell',395,113,879,606)}
 ${hotspots.map(([x,y,w,h,n],i)=>`<button aria-label="${n}" title="${n}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" data-a="mhot:${i}"></button>`).join('')}
 </section>
 <div class="cellRight"><section>${mh('製程路由　–　F-03 凹槽','route')}
 ${mtable([['順序','工序','機台','時間 (h)'],...route14.map((r,i)=>[(i+1)*10,mb('route:'+i,r[0]),r[1],r[2]])])}</section>
 <section>${mh('量測　–　F-03','crosshair')}<div class="flex">${art('cell',1300,428,143,90)}${mtable([['特徵','F-03 凹槽'],['目標深度','8.00 mm'],['量測深度',meas+' mm'],['偏差',diff+' mm']])}</div></section>
 <section class="station14">${mb('tool:8','目前工站　'+station,'scan')}${mb('review','下一步　'+next,'clock')}</section>
 ${mb('review','檢驗關卡 · '+(done?'通過':'暫停'),'shield-alert',done?'green14':'red14')}</div>
 <section class="timeline14">${mh('製程時間軸','gantt-chart')}<div class="flex">${['裝夾','CNC','CMM 關卡','下一道工序'].map((s,i)=>mb(['setup','tool:5','review','assembly'][i],s,['settings','play','shield-alert','chevrons-right'][i],i===2&&!done?'red14':'')).join(' → ')}</div></section></div>
 <section class="chain14">${icon('layers')} 製程鏈狀態 ${['CAPP','CAM / NC','加工模擬','APS'].map((s,i)=>mb('tool:'+([2,3,5,6][i]),'<div>'+s+'<small>'+['CNC / EDM / WEDM','程式完成','模擬完成','排程就緒'][i]+'</small></div>'+icon('circle-check'),['file-text','code','box','calendar'][i])).join(' → ')}${mb('assembly','組立與試模 ↗','wrench')}</section>`
}
function mModal(name,html){
 modal('<h3>'+name+'</h3>'+html)
 lucide.createIcons()
}
function mTools(i,k){
 const d=order14(),r=result14()
 if(i===0||i===7){S.panes[k]=i===0?2:3;if(!i){lens=1;panX=panY=0}render();return}
 const reports=[
 '',mtable([['分析類型','結構、熱傳、模流'],['材料','待指定'],['求解狀態','尚無結果']]),
 mtable(route14.map((r,i)=>[i*10+10,...r])),
 mtable([['NC 版本','P02-F03 · r03'],['工件座標','WCS-01'],['模擬編程','完成'],['控制器','離線示意']]),
 mtable([['編號','名稱','狀態'],['T01','粗銑刀','在庫'],['T02','精銑刀','使用中'],['E01','電極','待命']]),
 '<p>加工模擬 · 已完成</p>'+mtable([['特徵','F-03'],['工序數',5],['估計工時','1.68 h']])+mb('page:3','查看路由'),
 mtable(route14.map((r,i)=>['OP'+(i+1)*10,r[1],r[2]+' h']))+'<p>模擬排程已就緒</p>',
 '',mtable([['檢查項目','P-02 / F-03'],['基準','WCS-01'],['目標','8.00 mm'],['初測','7.94 mm'],['複測',r.done?'8.00 mm':'尚無結果'],['目前偏差',r.diff+' mm']])+mb('review',r.next)+mb('csv','下載 CSV')]
 mModal(mNav[i],reports[i])
}
function mPage(p,k){
 return `<div class="sheet14 p${p}" data-k="${k}">${[board,flow14,bench14,cell14][p]()}</div>`
}
function mRender(){
 const d=order14()
 const rail=mpages()+mb('split:0','','square',!S.split?'on':'','單窗')+mb('split:1','','columns-2',S.split===1?'on':'','左右分割')+mb('split:2','','rows-2',S.split===2?'on':'','上下分割')+mb('swap','','arrow-left-right','','交換視窗')+mb('ai','AI','sparkles')+mb('start','','house','','設計起點')
 $('#app').innerHTML=`<div class="pro"><input type="file" hidden id="file" accept=".step,.stp"><div class="proBody"><main class="proSplit s${S.split}">${S.panes.slice(0,S.split?2:1).map((p,k)=>`<div class="mview">${S.split?'<select data-pane="'+k+'">'+opts(modes,p)+'</select>':''}<div class="fit14">${mPage(p,k)}</div></div>`).join('<div id="divider"></div>')}</main>
 ${S.ai?`<aside><div id="grip"></div>${mh('AI Agent','sparkles',mb('ai','','panel-right-close','','收合'))}<div class="messages"><strong>M-014 / P-02 / F-03</strong><p>製造助理 · 離線模擬</p><article>凹槽深度　${result14().meas} mm<br>狀態　${result14().st}<p>${mb('review',result14().next)}</p></article>${d.messages.map(([q,a])=>'<article><strong>'+esc(q)+'</strong><p>'+a+'</p></article>').join('')}</div><form class="ask"><textarea placeholder="查詢進度、量測或工站…">${esc(draft)}</textarea>${mb('send','','arrow-up','','送出')}</form></aside>`:''}</div><footer>${rail}</footer></div>`
 mFilter()
 $('footer').children[S.panes[0]].classList.add('current14')
 const obs=new ResizeObserver(()=>mFit())
 all('.fit14').forEach(el=>obs.observe(el));views.push(()=>obs.disconnect())
 mFit();mLens()
 all('.cellRight table:first-of-type').filter(t=>t.rows.length===6).forEach(t=>t.rows[d.route+1].classList.add('routeActive'))
 all('.drawing14').forEach(el=>{
 el.onwheel=e=>{e.preventDefault();lens=Math.min(3,Math.max(1,lens*Math.exp(-e.deltaY/800)));mLens()}
 el.onpointerdown=e=>{if(!e.target.closest('button'))el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId)){panX+=e.movementX;panY+=e.movementY;mLens()}}
 })
}
function mFit(){
 all('.fit14').forEach(el=>{
 
 const scale=Math.min(el.clientWidth/1672,el.clientHeight/941)
 const width=Math.min(2020,Math.max(1672,el.clientWidth/Math.max(.32,scale)))
 const frame=el.firstElementChild
 frame.style.width=width+'px'
 frame.style.transform='scale('+Math.max(.32,scale)+')'
 frame.style.left=Math.max(0,(el.clientWidth-width*Math.max(.32,scale))/2)+'px'
 frame.style.top=Math.max(0,(el.clientHeight-941*Math.max(.32,scale))/2)+'px'
 })
}
function mFilter(){
 const d=order14()
 all('.sheet14').forEach(s=>{
 s.querySelectorAll('[data-item]').forEach(el=>{
 let i=+el.dataset.item
 el.hidden=(!el.innerText.toLowerCase().includes(term.toLowerCase())&&!el.textContent.toLowerCase().includes(term.toLowerCase()))||(quick===1&&(i!==1||d.phase!==0))||(quick===2&&i!==1)||(quick===3&&i!==3)
 })
 const empty=s.querySelector('#none14');if(empty)empty.hidden=!!s.querySelector('[data-item]:not([hidden])')
 })
}
function mLens(){all('.metal').forEach(el=>el.style.transform='translate('+panX+'px,'+panY+'px) scale('+lens+')')}
function mAsk(){
 if(!draft.trim())return
 const r=result14()
 const reply=/工時|多久|時間/.test(draft)?'五道工序的預估工時合計 1.68 小時，不含排隊與返工。':/偏差|為什麼|原因/.test(draft)?'目標 8.00 mm，偏差 '+r.diff+' mm。'+(r.done?'複測合格。':'審查返工後才能進入複測。'):/電極|零件|BOM/i.test(draft)?kit.join('、'):'P-02 位於 '+r.station+'，F-03 深度 '+r.meas+' mm。下一步：'+r.next+'。'
 order14().messages.push([draft,reply])
 draft='';render();$('.messages').scrollTop=1e6
}
function mClick(action,n,k){
 const d=order14(),r=result14()
 const page=p=>S.panes[k]=p
 switch(action){
 case 'import':$('#file').value='';$('#file').click();return
 case 'create':newPart();return
 case 'open':professional=true;term='';quick=0;folders={};lens=1;panX=panY=0;landing=false;project=null;S.panes=[2,3];S.split=0;S.ai=false;draft='';break
 case 'start':professional=false;landing=true;draft='';break
 case 'page':page(n);break
 case 'tool':return mTools(n,k)
 case 'split':S.split=n;if(n&&S.panes[0]===S.panes[1])S.panes[1]=S.panes[0]===3?2:3;break
 case 'swap':if(S.split)S.panes.reverse();break
 case 'ai':S.ai=!S.ai;break
 case 'menu':return mModal('工作區',mpages()+mb('ai','AI Agent')+mb('start','回到設計起點')+mb('clear','重置 M-014'))
 case 'clear':S.m14=fresh();term='';quick=0;folders={};break
 case 'send':return mAsk()
 case 'help':return mModal('操作說明','<p>下方切換四頁與分割方式。工程模型是可拖曳、縮放的設計示意，按右上角檢視返工。請在設計起點匯入 STEP 以操作實體網格。</p>')
 case 'notice':case 'review':return mModal('P-02　F-03 · '+r.st,mtable([['目標深度','8.00 mm'],['初測','7.94 mm'],['目前偏差',r.diff+' mm'],['工站',r.station]])+d.log.map(s=>'<p>'+s+'</p>').join('')+(r.done?'複測合格，組立仍需確認其他零件。':mb('advance',['核准並派發返工','完成返工，送往 CMM','執行模擬複測'][d.phase],'arrow-right','solid')))
 case 'advance':if(d.phase<3){d.log.push(['已派發返工','加工完成，等待複測','複測 8.00 mm'][d.phase++]);d.route=d.phase===1?1:4}break
 case 'filter':quick=n;break
 case 'fold':folders[n]=!folders[n];break
 case 'row':d.row=n;break
 case 'branch':{const name=['M-014 感測器外殼模具','模具組立','公模（Core）','母模（Cavity）'][n];folders[name]=!folders[name];break}
 case 'node':return mModal(mItems[n],mtable([['版本',['r03','r03','r01','r02'][n]],['工站',['最終檢驗',r.station,'CNC','設計審查'][n]]]))
 case 'feature':d.feature=n;render();if(n!==2)mModal(mFeats[n],'<p>此特徵尚無量測證據。組立圖與工程檢視器標示的是 F-03。</p>');return
 case 'stage':d.stage=n;break
 case 'jump':d.stage=[0,1,3,4,6,7][n];page(1);break
 case 'bom':return mModal('BOM',mtable(mItems.map(s=>[s,1])))
 case 'kit':return mModal('標準件與輔具',mtable(kit.map(s=>[s,1])))
 case 'kititem':return mModal(kit[n],'<p>模擬工單 M-014 · P-02　/　數量 1</p>')
 case 'drawing':return mModal('尺寸剖面 · P-02',art('bench',1100,352,270,119,'sectionlarge'))
 case 'intro':return mModal('產品設計',mb('import','匯入 STEP')+mb('create','建立設計'))
 case 'setup':case 'datum':d.tab=0;page(2);break
 case 'inspect':d.tab=n;break
 case 'assembly':return mModal('組立檢查',r.done?'P-03 加工及 P-04 審查尚未完成。':'P-02 仍需複測通過。'+mb('review','檢視阻擋'))
 case 'trial':d.tab=2;page(2);break
 case 'trialstep':return mModal(trial[n],'<p>'+trialNotes[n]+'</p>'+mb('checked:'+n,d.review.includes(n)?'取消已檢視':'標為已檢視'))
 case 'checked':d.review=d.review.includes(n)?d.review.filter(x=>x!==n):d.review.concat(n);break
 case 'home':lens=1;panX=panY=0;break
 case 'zoom':lens=lens>=2.5?1:lens+.5;break
 case 'move':toast('拖曳圖面可平移，滾輪可縮放');return
 case 'enlarge':return mModal('模具組立 · 示意圖',art('bench',351,245,707,615,'large14'))
 case 'layers':return mModal('工程圖層',mb('scan','掃描偏差')+mb('datum','裝夾基準')+mb('drawing','尺寸剖面'))
 case 'scan':return mModal('F-03 初測掃描 · 示意',art('bench',1094,481,556,125,'scanlarge'))
 case 'route':d.route=n;break
 case 'hot':if(n===7){d.tab=0;page(2)}else if([0,1,2,5].includes(n)){d.route=[0,2,3,0,0,4][n]}else return mModal(['','','','旋轉托盤庫','機械手臂','','P-02 托盤'][n],'<p>工件 P-02 · 治具 F-01 · 基準 WCS-01</p>');break
 case 'csv':{const a=document.createElement('a');a.href='data:text/csv;charset=utf-8,'+encodeURIComponent('Part,Feature,Target,Measured,Deviation\nP-02,F-03,8.00,'+r.meas+','+r.diff.replace('−','-'));a.download='M014-CMM.csv';a.click();return}
 }
 render()
}
