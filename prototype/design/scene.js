// Each pane owns a camera, the BOM selection belongs to the order.
let rev=false
const cameras={}
const picks=()=>rev?S.part:order14().row
const partName=n=>rev?(n===18?'Rev C 手機殼':ids[n]+' '+names[n]):mItems[n]
const pickPart=n=>{if(rev)select(n);else order14().row=n}
// Nominal XYZ test envelopes only. Do not infer housing sizes or machine clearance.
const stationTravel=[
 ['Makino F5',900,500,450],
 ['Sodick AG40L',400,300,270],
 ['Sodick ALN400G',400,300,250],
 ['Mitutoyo CRYSTA-Apex S574',500,700,400]
]
function livePanel(k,factory){
 const key=[+rev,k,+factory].join('-')
 return `<div class="world" data-key="${key}" data-factory="${+factory}">
 <div class="minihead">${icon('mouse-pointer-2')}<strong>${partName(picks())}</strong> · ${factory?'產線示意 · 工件放大':rev?'Rev C · STEP + 示意件':'M-014 · 示意組立'}</div>
 <div class="worldtools">${[['home','house','重設視角'],['focus','scan','聚焦選取'],['plus','zoom-in','放大'],['minus','zoom-out','縮小'],['pan','hand','平移'],['wire','layers','線框'],...(factory?[['travel','ruler','顯示參考行程']]:[['open','unfold-vertical','分模 / 合模']])].map(([a,ic,t])=>'<button data-camera="'+a+'" title="'+t+'" aria-label="'+t+'">'+icon(ic)+'</button>').join('')}</div>
 <div class="hint3">拖曳旋轉 · 滾輪縮放 · 點選零件</div></div>`
}
function mountWorld(el){
 const isCell=+el.dataset.factory,key=el.dataset.key
 const initial=()=>({yaw:isCell?.36:.82,pitch:isCell?.62:.47,scale:1,pan:false,wire:false,x:0,y:0,closed:false})
 let a=cameras[key]??=initial()
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.3,4000)
 camera.up.set(0,0,1)
 let renderer
 try{renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})}
 catch{el.textContent='無法啟動 WebGL，請開啟瀏覽器硬體加速後重試。';return}
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))
 renderer.outputColorSpace=T.SRGBColorSpace
 const canvas=renderer.domElement
 el.prepend(canvas)
 const metal=0xb8bdc5,ink=0x1b293e,orange=0xffa523,cyan=0x2ad4ff,steel=0x516479,ivory=0xdce6ed
 const focus=picks(),groups=new Map(),labels=[],objects=[]
 function group(x,y,z,id){
  const g=new T.Group();g.position.set(x,y,z);scene.add(g)
  if(id!=null){g.userData.id=id;groups.set(id,g)}
  return g
 }
 function shape(g,geometry,x,y,z,col,edge=false){
  const sel=g.userData.id===focus
  const obj=new T.Mesh(geometry,new T.MeshStandardMaterial({color:col,roughness:.42,metalness:.22,side:T.DoubleSide,emissive:sel?0x17344b:0}))
  if([metal,steel,chrome,iron,ivory,orange].includes(col)){
   obj.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 refl = reflect(-normalize(vViewPosition),normal);
     float strip = smoothstep(.77,.97,cos(refl.x*9.+refl.y*3.));
     float broad = smoothstep(.05,.95,cos(refl.z*7.+refl.y*4.));
     outgoingLight = outgoingLight*(.63+.65*broad) + vec3(.94,.97,1.)*(.085+.32*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.))*strip;
     #include <opaque_fragment>`)
   }
  }
  obj.position.set(x,y,z);g.add(obj)
  if(edge){
   const geo=new T.EdgesGeometry(geometry,30)
   obj.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:sel?orange:0x22374d,transparent:true,opacity:sel?.98:.56})))
  }
  if(g.userData.id!=null)objects.push(obj)
  return obj
 }
 const box=(g,x,y,z,w,d,h,c,edge)=>shape(g,new T.BoxGeometry(w,d,h),x,y,z,c,edge)
 function rod(g,x,y,z,r,h,c){
  const geo=new T.CylinderGeometry(r,r,h,24);geo.rotateX(Math.PI/2);return shape(g,geo,x,y,z,c)
 }
 function badge(g,text,z,id){
  const b=document.createElement(id==null?'div':'button')
  b.className='anchor3'+(id===focus?' picked':'');b.textContent=text
  if(id==null){b.style.pointerEvents='auto';b.style.cursor='pointer';b.onclick=()=>{a.target=g.position.clone().add(new T.Vector3(0,0,38)).toArray();a.scale=2.5;a.x=a.y=0;draw()}}
  if(id!=null){b.dataset.pick=id;b.onclick=()=>choose(id)}
  el.append(b);labels.push([b,g,new T.Vector3(0,0,z)])
 }
 function meshPart(g,id,c){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(steps[id].mesh,3))
  geo.computeVertexNormals();geo.center();shape(g,geo,0,0,0,c,true)
 }
 function insert(g,n){
  if(rev&&[0,1,16,18].includes(n)){
   meshPart(g,n===0?(S.jobs[0][0].phase>=5?8:6):n===1?2:n===16?4:0,n===16?0xda9358:n===18?0x2cc4ce:metal)
   if(n===0)for(const x of [-15,15])box(g,x,-22,13.4,2.8,23,.6,orange)
  }else if(!rev&&n===1){
   box(g,0,0,-9,170,140,20,metal,true)
   for(let s of [-1,1]){box(g,0,57*s,10,170,26,21,metal,true);box(g,72*s,0,10,26,88,21,metal,true)}
   box(g,25,-19,2,52,32,3,orange,true)
   for(let x of [-45,45])for(let y of [-32,32])rod(g,x,y,8,6,14,steel)
  }else if(!rev&&n===0){
   box(g,0,0,0,170,140,24,metal,true);box(g,0,0,-20,114,85,16,steel,true)
  }else box(g,0,0,0,160,185,14,n===4&&!rev?0xd59866:metal,true)
 }
 // Tool steel, fixture and equipment details. Bench dimensions are in mm.
 const black=0x131b26,chrome=0xb5bac0,iron=0x505961,blue=0x047ddc
 function plate(g,x,y,z,w,d,h,c,holes=[],r=4){
  const p=new T.Shape(),u=w/2,v=d/2
  r=Math.min(r,u*.7,v*.7)
  p.moveTo(-u+r,-v);p.lineTo(u-r,-v);p.lineTo(u,-v+r);p.lineTo(u,v-r)
  p.lineTo(u-r,v);p.lineTo(-u+r,v);p.lineTo(-u,v-r);p.lineTo(-u,-v+r);p.closePath()
  for(const [i,j,b] of holes){
   const path=new T.Path();path.absarc(i,j,b,0,2*Math.PI,true);p.holes.push(path)
  }
  const bevel=Math.min(.65,h*.14)
  return shape(g,new T.ExtrudeGeometry(p,{depth:h-2*bevel,curveSegments:12,bevelSegments:2,bevelSize:bevel,bevelThickness:bevel}),x,y,z-h/2+bevel,c)
 }
 function bolt(g,x,y,z,r=5){
  rod(g,x,y,z,r,.75,black);rod(g,x,y,z+.48,r*.79,.8,chrome)
  const socket=new T.CylinderGeometry(r*.44,r*.44,.2,6)
  socket.rotateX(Math.PI/2);shape(g,socket,x,y,z+.94,black)
 }
 function mark(g,x,y,z,w,h,text,color='#e5f0fa'){
  const cv=document.createElement('canvas');cv.width=512;cv.height=128
  const ctx=cv.getContext('2d');ctx.fillStyle='#111a25';ctx.fillRect(0,0,512,128)
  ctx.font='bold 68px Arial';ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(text,256,88,466)
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
  const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  panel.rotation.x=Math.PI/2;panel.position.set(x,y,z);g.add(panel)
 }
 function pipe(g,points,r,c){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  shape(g,new T.TubeGeometry(curve,24,r,8,false),0,0,0,c)
 }
 function shade(g,x,y,z,w,d){
  const cv=document.createElement('canvas');cv.width=cv.height=128
  const ctx=cv.getContext('2d')
  ctx.filter='blur(9px)';ctx.fillStyle='#000b';ctx.fillRect(18,18,92,92)
  const o=new T.Mesh(new T.PlaneGeometry(w*1.45,d*1.45),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false}))
  o.position.set(x,y,z);g.add(o)
 }
 if(!isCell){
  const base=group(0,0,-55,rev?15:3)
  const mounts=[],guides=[],screws=[]
  for(const i of [-1,1])for(const j of [-1,1]){
   mounts.push([i*136,j*114,6]);guides.push([i*83,j*95,9]);screws.push([i*68,j*107,5])
  }
  plate(base,0,0,-10,307,256,16,iron,mounts,10)
  plate(base,0,0,1,304,254,6,black,mounts)
  for(let j=-3;j<=3;j++){
   plate(base,0,35*j,6,300,26,5,iron)
   plate(base,0,35*j,11,300,31,6,chrome,[[-137,0,5],[137,0,5]],2)
   for(const i of [-1,1])bolt(base,i*137,35*j,13,4.6)
  }
  mark(base,0,-128.2,-10,94,14,'PAL-01   /   300 × 250')
  const frame=group(0,0,-30,rev?14:2)
  shade(frame,0,0,-10.8,233,234)
  plate(frame,0,0,-2,220,234,14,iron,guides)
  plate(frame,0,0,7,199,232,4,chrome,guides)
  for(const [x,y] of guides){
   for(const [z,r,h,c] of [[11,11,4,iron],[28,8,32,chrome],[45,7.5,2,iron],[47,7,2,chrome]])rod(frame,x,y,z,r,h,c)
   const i=Math.sign(x),j=Math.sign(y)
   plate(frame,i*123,j*68,-1,16,22,19,iron)
   plate(frame,i*115,j*68,12,40,20,8,black,[],3)
   rod(frame,i*116,j*68,18,7,5,iron);bolt(frame,i*116,j*68,21)
  }
  const top=group(0,0,a.closed?42:127,rev?2:null)
  plate(top,0,0,2,205,232,14,chrome,[...guides,...screws,[0,0,15],[-84,0,5],[84,0,5]])
  plate(top,0,0,-7,198,230,4,iron,guides)
  for(const [x,y] of screws)bolt(top,x,y,8)
  if(!a.closed)for(const [x,y] of guides){
   rod(top,x,y,-6,10,8,iron);rod(top,x,y,-22,8.7,25,chrome)
   rod(top,x,y,-35,8,2,iron)
  }
  rod(top,0,0,9,22,2,iron);rod(top,0,0,10,18,2,chrome);rod(top,0,0,11.2,10,1,black)
  for(const s of [-1,1]){
   bolt(top,16*s,0,11,2.5)
   if(rev)for(const j of [-1,1]){
    const x=s*82,y=j*54
    plate(frame,x,y,24,34,76,30,chrome,[[0,20,5],[0,-20,5]],3)
    for(const t of [-20,20])bolt(frame,x,y+t,38)
    const collar=rod(frame,x+s*18,y,23,8,3,iron)
    collar.rotation.y=Math.PI/2
    rod(frame,x+s*20,y,23,5,2,black).rotation.y=Math.PI/2
   }
  }
  mark(frame,0,-117.2,-1,78,12,'WCS-01    /    A  01')
  for(let n of [0,1]){
   const g=group(0,0,n?(a.closed?15:103):0,n)
   insert(g,n)
   if(!rev)g.position.z=n?0:a.closed?21:106
   badge(g,partName(n),rev&&n===1?32:20,n)
  }
  if(rev&&!a.closed){
   const phone=group(0,0,54,18);insert(phone,18);badge(phone,'產品 · STEP',5,18)
  }
  const tool=group(-115,-34,37,rev?16:4);insert(tool,rev?16:4)
  if(!rev)tool.scale.set(.22,.25,1.8)
  badge(tool,rev?'E01':'E-01',16,rev?16:4)
  if(!groups.has(focus)&&!(a.closed&&focus===18)){
   const extra=group(0,-127,35,focus)
   if([6,7,9,10,13].includes(focus))rod(extra,0,0,0,10,65,metal)
   else box(extra,0,0,0,70,40,12,focus===17?0xda9358:steel,true)
   badge(extra,partName(focus)+' · 示意',34,focus)
  }
 }else{
  // Cell scale 1 unit = 25 mm. Workpieces on inspection pallets are enlarged.
  const floor=group(0,0,0)
  box(floor,0,0,-6,1500,1300,11,0x666e77).material.roughness=.95
  for(let i=-12;i<=12;i++){
   box(floor,0,i*42,-.45,1200,.24,.1,iron)
   box(floor,i*42,0,-.45,.24,1200,.1,iron)
  }
  for(const s of [-1,1]){
   box(floor,0,s*175,0,518,2,.3,orange)
   box(floor,s*258,0,0,2,350,.3,orange)
   const wall=group(0,0,0);wall.userData.side=s
   box(wall,0,s*236,75,1600,6,150,0x263442)
   for(let i=-16;i<=16;i++){
    box(wall,i*48,s*232,83,44,2,98,0x35526c)
    box(wall,i*48,s*229,83,2,3,98,ink)
    box(wall,i*48,s*226,119,29,1,2,ivory)
    box(wall,i*48+24,s*229,75,4,7,150,ink)
   }
   for(const z of [30,58,92,135])box(wall,0,s*228,z,1600,3,3,ink)
  }
  function route(x,y,u,v,back=false){
   const w=Math.hypot(u-x,v-y),p=group(x,y,1)
   p.rotation.z=Math.atan2(v-y,u-x)
   const light=(x,y,l,d,angle=0)=>{
    const m=box(p,x,y,0,l,d,.5,back?orange:cyan)
    m.material.emissive.setHex(back?0xff8900:0x00afff);m.rotation.z=angle
   }
   if(back){for(let i=4;i<w;i+=12)light(i,0,7,1.7)}
   else light(w/2,0,w,2.7)
   for(const s of [-1,1])light(w*.55,2*s,9,1.8,-s*.52)
  }
  route(-198,22,-156,76);route(-156,76,0,76);route(0,76,166,76)
  route(166,76,196,5);route(194,-88,170,-163,true);route(170,-163,-166,-163,true)
  route(-166,-163,-195,-86,true)
  const equipment=[[-170,130,'CNC'],[0,130,'EDM'],[170,130,'WEDM'],[200,-45,'CMM'],[-205,-35,'托盤庫']]
  equipment.forEach(([x,y,name],n)=>{
   const g=group(x,y,0)
   shade(g,0,0,.1,116,90);plate(g,0,0,5,100,78,10,ink)
   if(n===4){
    for(let z=13;z<105;z+=19){rod(g,0,0,z,42,4,metal);for(let i=0;i<6;i++)box(g,30*Math.cos(i*1.047),30*Math.sin(i*1.047),z+7,15,14,9,ink)}
    rod(g,0,0,57,10,103,ivory)
    rod(g,0,0,108,44,6,ivory);rod(g,0,0,112,35,2,iron)
    for(let i=0;i<6;i++)rod(g,43*Math.cos(i*1.047),43*Math.sin(i*1.047),60,2.2,96,ivory)
    mark(g,0,-45,108,34,7,'PALLET   01')
   }else if(n===3){
    box(g,0,0,19,98,76,19,steel,true);box(g,0,0,31,95,74,6,ivory)
    for(let s of [-1,1])box(g,42*s,13,60,12,20,61,ivory,true)
    box(g,0,13,93,100,23,15,ivory,true);box(g,4,0,81,16,15,36,ink);rod(g,4,0,58,1.3,19,metal)
    for(let i of [-1,1])box(g,42*i,2,60,3,2,55,blue)
    box(g,4,0,98,19,21,44,ivory);rod(g,4,0,52,3,6,black)
    rod(g,4,0,47,.75,6,0xed3636);mark(g,-23,1,93,29,7,'CMM  02')
   }else{
    const cnc=n===0,wire=n===2
    const w=cnc?126:108
    plate(g,0,0,19,w,88,21,cnc?ivory:iron)
    plate(g,0,0,31,w,88,3,black)
    box(g,0,28,64,w-3,30,64,cnc?ink:metal)
    for(let s of [-1,1]){
     plate(g,s*(w/2-10),-13,64,20,60,65,cnc||wire?ivory:iron)
     for(const y of [-33,8])bolt(g,s*(w/2-10),y,96,2)
     box(g,s*(w/2-10),-43,64,3,1,62,cnc?blue:orange)
    }
    plate(g,0,0,99,w,87,7,ivory)
    plate(g,0,5,105,68,46,6,iron)
    for(let j=-3;j<=3;j++){
     box(g,w/2+.25,18,49+j*4,1,32,1.2,ink)
     box(g,j*7,-13,35,6,28,5,chrome)
    }
    if(cnc){
     // F5 reference travel 900 × 500 × 450 mm. 1000 × 500 table.
     plate(g,0,-18,39,1000/25,500/25,3,iron)
     for(let j=-2;j<=2;j++)box(g,0,-18+j*4,41,40,3,1,chrome)
     box(g,0,-12,78,27,29,34,ivory)
     rod(g,0,-15,59,9,7,iron);rod(g,0,-15,53,5,6,chrome);rod(g,0,-15,47,1.5,7,black)
    }else{
     plate(g,0,-15,42,67,49,14,chrome)
     plate(g,0,-15,49,61,43,2,ink)
     box(g,-6,-9,81,30,35,34,ivory)
     rod(g,-6,-14,62,6,8,iron)
     if(wire){
      for(const [y,r,c] of [[-34,14,iron],[-39,12,orange],[-44,14,chrome],[-45,6,black]])rod(g,22,y,77,r,4,c).rotation.x=Math.PI/2
      rod(g,-6,-14,54,.55,12,orange)
     }else box(g,-6,-14,55,8,8,8,0xbf7846)
    }
    if(cnc||wire){
     for(const s of [-1,1]){
      const door=box(g,s*17,-42,64,33,2,58,0x27608c)
      door.material.transparent=true;door.material.opacity=wire?.18:.43
      box(g,s*34,-43,64,3,3,60,black)
      box(g,s*3,-46,61,2,3,20,chrome)
     }
     for(const z of [35,93])box(g,0,-43,z,70,3,5,ink)
     box(g,0,-43,64,2,2,60,ink)
    }
    box(g,46,-47,61,21,11,40,black)
    box(g,46,-53,68,17,1,15,blue)
    for(let k=0;k<4;k++)box(g,44,-54,72-k*2,10-k,1,.65,ivory)
    for(let k=-2;k<=2;k++)for(let j=0;j<3;j++)box(g,46+k*3,-53,53+j*2,2,1,1,chrome)
    for(let j=-1;j<=1;j++)rod(g,46+j*5,-53,46,1.6,3,j?metal:0xff4337).rotation.x=Math.PI/2
    rod(g,-41,21,110,1.8,17,ink)
    for(const [i,c] of [0x19fa8c,orange,0xed3636].entries())rod(g,-41,21,114+i*3,2,2.7,c)
    mark(g,-15,-45,94,34,7,cnc?'F5   /   CNC':wire?'WIRE  01':'EDM  01')
   }
   if(stationTravel[n]){
    const [model,x,y,z]=stationTravel[n]
    const bounds=new T.BoxGeometry(x/25,y/25,z/25)
    const path=new T.LineSegments(new T.EdgesGeometry(bounds),new T.LineBasicMaterial({color:cyan,depthTest:false}))
    bounds.dispose()
    path.position.set(0,-15,[42,50,50,35][n]+z/50)
    path.userData.travel=true;path.renderOrder=5;g.add(path)
   }
   badge(g,name,123)
  })
  const robot=group(0,0,0)
  shade(robot,0,0,.1,78,72)
  plate(robot,0,0,7,62,52,14,ink)
  for(const x of [-25,25])for(const y of [-20,20])bolt(robot,x,y,14,3)
  for(const [z,r,h,c] of [[16,21,4,iron],[21,19,6,orange],[25,18,2,black],[30,16,8,orange]])rod(robot,0,0,z,r,h,c)
  const points=[[0,0,39],[-29,0,83],[19,0,105],[49,0,76]]
  points.forEach(([x,y,z],i)=>{
   const r=[13,12,10,7][i]
   if(i){
    const [u,,v]=points[i-1],l=Math.hypot(x-u,z-v)
    const link=group((u+x)/2,0,(v+z)/2)
    link.rotation.y=Math.atan2(x-u,z-v)
    plate(link,0,0,0,r*1.75,14,l,orange)
    box(link,0,-7.2,0,r*1.1,1,l*.51,0xd67904)
    box(link,0,-8,0,2,1,l*.42,orange)
   }
   for(const [d,k,h,c] of [[0,1,20,orange],[-11,.81,3,black],[-13,.63,2,iron],[-14,.45,2,black],[13,.72,7,ink]])
    rod(robot,x,d,z,k*r,h,c).rotation.x=Math.PI/2
   for(let k=0;k<6;k++)rod(robot,x+r*.69*Math.cos(k*1.047),-13,z+r*.69*Math.sin(k*1.047),.8,2,chrome).rotation.x=Math.PI/2
  })
  pipe(robot,[[0,13,25],[-20,16,47],[-35,14,89],[-16,14,110],[18,14,109],[48,10,78]],2.2,black)
  rod(robot,49,0,67,6,8,iron);plate(robot,49,0,61,20,12,6,chrome)
  for(const s of [-1,1]){
   box(robot,49+s*8,0,54,3,9,12,black)
   box(robot,49+s*6,0,49,5,8,3,chrome)
  }
  for(const [x,y,w,rot] of [[0,-59,202,0],[0,59,202,0],[-101,0,118,1.571],[101,0,118,1.571]]){
   const fence=group(x,y,0);fence.rotation.z=rot
   for(const i of [-1,-.5,0,.5,1]){
    box(fence,i*w/2,0,23,2,2,46,orange);box(fence,i*w/2,0,2,5,5,4,black)
   }
   for(const z of [4,45])box(fence,0,0,z,w,2,2,orange)
   for(let j=-w/2;j<w/2;j+=4)box(fence,j,0,24,.45,.45,40,black)
   for(let j=8;j<45;j+=6)box(fence,0,0,j,w,.42,.42,black)
  }
  badge(robot,'機械手臂',119)
  const ids=rev?[1,16,18,0,15]:[0,4,2,1,3]
  if(!ids.includes(focus))ids[4]=focus
  const returnJob=rev?[1,4].includes(S.jobs[0][0].phase):order14().phase===1
  ids.forEach((n,i)=>{
   const [x,y,z]=[[-127,-120,14],[-67,-120,14],[10,-120,14],returnJob?[0,76,14]:[200,-61,40],[97,-120,14]][i]
   const g=group(x,y,z,n)
   plate(g,0,0,-9,58,56,6,ink)
   for(let k=-2;k<=2;k++)plate(g,0,k*10,-4,55,9,4,iron,[],1)
   for(let i of [-1,1])for(let j of [-1,1])bolt(g,i*24,j*20,-2,2)
   if(i!==3)shade(g,0,0,-13.8,59,58)
   const part=new T.Group();part.userData.id=n;g.add(part);insert(part,n)
   part.scale.setScalar(n===16?.74:.245)
   badge(g,partName(n),18,n)
  })
 }
 scene.add(new T.HemisphereLight(0xeaf4ff,0x98acc5,1.1))
 for(const [x,y,z,l] of [[2,-1,3,1.15],[-2,2,1,.85],[0,-3,-1,.6]]){
  const d=new T.DirectionalLight(0xffffff,l);d.position.set(x,y,z);scene.add(d)
 }
 const ray=new T.Raycaster()
 let lastWidth=0,lastHeight=0
 function draw(){
  const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return
  if(w!==lastWidth||h!==lastHeight)renderer.setSize(lastWidth=w,lastHeight=h)
  const target=a.target?new T.Vector3(...a.target):new T.Vector3(0,0,isCell?30:11)
  const radius=isCell?760:645
  const dist=radius/Math.min(1,(w/h)/(isCell?1.4:1.08))/a.scale
  camera.position.set(Math.sin(a.yaw)*Math.cos(a.pitch),-Math.cos(a.yaw)*Math.cos(a.pitch),Math.sin(a.pitch)).multiplyScalar(dist).add(target)
  camera.aspect=w/h;camera.lookAt(target);camera.setViewOffset(w,h,a.x,a.y,w,h)
  scene.traverse(o=>{if(o.userData.travel)o.visible=!!a.travel;if(o.isMesh)o.material.wireframe=a.wire})
  for(const g of scene.children)if(g.userData.side)g.visible=camera.position.y*g.userData.side<225
  for(const cmd of ['pan','wire','travel','open']){
   const control=el.querySelector('[data-camera="'+cmd+'"]')
   if(control)control.setAttribute('aria-pressed',String(!!a[cmd==='open'?'closed':cmd]))
  }
  canvas.style.cursor=a.pan?'move':'grab'
  el.querySelector('.hint3').textContent=(a.pan?'拖曳平移':'拖曳旋轉')+' · 滾輪縮放 · 點選零件'
  renderer.render(scene,camera)
  const occupied=[]
  for(const [b,g,offset] of labels){
   const v=g.position.clone().add(offset).project(camera)
   b.style.left=(1+v.x)*50+'%';b.style.top=(1-v.y)*50+'%'
   b.hidden=v.z>1||v.z<0||a.scale>1.8&&g.userData.id!==focus
   if(b.hidden)continue
   const x=Math.max(b.offsetWidth/2+4,Math.min(w-b.offsetWidth/2-4,(1+v.x)*w/2))
   let y=(1-v.y)*h/2
   if(y<0||y>h||Math.abs(v.x)>1){b.hidden=true;continue}
   y=Math.max(46,Math.min(h-54,y))
   for(const [u,t,l] of occupied)if(Math.abs(x-u)<(b.offsetWidth+l)/2+5&&Math.abs(y-t)<36)y=t+37
   occupied.push([x,y,b.offsetWidth]);b.style.left=x+'px';b.style.top=y+'px'
  }
 }
 function choose(n){
  if(n===picks()){
   $('dialog').dataset.pane=el.closest('.sheet14').dataset.k
   return partCard(n)
  }
  pickPart(n);render()
 }
 const ro=new ResizeObserver(()=>{if(el.clientWidth!==lastWidth||el.clientHeight!==lastHeight)draw()});ro.observe(el)
 let movement=0
 canvas.onpointerdown=e=>{movement=0;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId))return
  movement+=Math.abs(e.movementX)+Math.abs(e.movementY)
  if(a.pan||e.shiftKey){a.x-=e.movementX;a.y-=e.movementY}
  else{a.yaw-=e.movementX*.009;a.pitch=Math.max(-1.52,Math.min(1.52,a.pitch+e.movementY*.009))}
  draw()
 }
 canvas.onpointerup=e=>{
  if(movement>4)return
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera)
  const hit=ray.intersectObjects(objects,false)[0]
  if(hit)choose(hit.object.parent.userData.id)
 }
 el.onwheel=e=>{e.preventDefault();a.scale=Math.max(.45,Math.min(10,a.scale*Math.exp(-e.deltaY*.001)));draw()}
 el.querySelectorAll('[data-camera]').forEach(b=>b.onclick=()=>{
  const cmd=b.dataset.camera
  if(cmd==='travel'){
   a.travel=!a.travel
   if(a.travel)mModal('參考行程 · 待原廠核對',mtable([['參考機型','X / Y / Z（mm）'],...stationTravel.map(([m,...dims])=>[m,dims.join(' × ')])])+'<p>藍框以每場景單位 25 mm 顯示測試範圍。機殼、機械手臂及工件為示意比例，不能用來判斷碰撞或可達性。再次按尺規可關閉。</p>')
  }
  if(cmd==='home'){Object.assign(a,initial(),{target:null,travel:false});toast('已重設視角 · 100%')}
  if(cmd==='focus')toast('聚焦 · '+partName(focus))
  if(cmd==='focus'&&groups.has(focus))Object.assign(a,{target:groups.get(focus).position.toArray(),scale:isCell?5:1.55,x:0,y:0})
  if(cmd==='plus'||cmd==='minus')a.scale=Math.max(.45,Math.min(10,a.scale*(cmd==='plus'?1.3:1/1.3)))
  if(cmd==='wire'||cmd==='pan')a[cmd]=!a[cmd]
  if(cmd==='open'){if(rev&&focus===18)pickPart(0);a.closed=!a.closed;render();return}
  draw()
 })
 draw()
 views.push(()=>{ro.disconnect();scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});renderer.dispose();renderer.forceContextLoss()})
}
