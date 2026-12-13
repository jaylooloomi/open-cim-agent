// Each pane owns a camera, the BOM selection belongs to the order.
let rev=false
const cameras={}
const picks=()=>rev?S.part:order14().row
const partName=n=>rev?(n===18?'Rev C 手機殼':ids[n]+' '+names[n]):mItems[n]
const pickPart=n=>{if(rev)select(n);else order14().row=n}
function livePanel(k,factory){
 const key=[+rev,k,+factory].join('-')
 return `<div class="world" data-key="${key}" data-factory="${+factory}">
 <div class="minihead">${icon('mouse-pointer-2')}<strong>${partName(picks())}</strong> · ${factory?'產線示意':rev?'Rev C · STEP + 示意件':'M-014 · 示意組立'}</div>
 <div class="worldtools">${[['home','house','重設視角'],['focus','scan','聚焦選取'],['plus','zoom-in','放大'],['minus','zoom-out','縮小'],['pan','hand','平移'],['wire','layers','線框'],...(factory?[]:[['open','unfold-vertical','分模 / 合模']])].map(([a,ic,t])=>'<button data-camera="'+a+'" title="'+t+'" aria-label="'+t+'">'+icon(ic)+'</button>').join('')}</div>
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
 const metal=0xa9bbcd,ink=0x1b293e,orange=0xffa523,cyan=0x2ad4ff,steel=0x516479,ivory=0xdce6ed
 const focus=picks(),groups=new Map(),labels=[],objects=[]
 function group(x,y,z,id){
  const g=new T.Group();g.position.set(x,y,z);scene.add(g)
  if(id!=null){g.userData.id=id;groups.set(id,g)}
  return g
 }
 function shape(g,geometry,x,y,z,col,edge=false){
  const sel=g.userData.id===focus
  const obj=new T.Mesh(geometry,new T.MeshStandardMaterial({color:col,roughness:.51,metalness:.32,side:T.DoubleSide,emissive:sel?0x17344b:0}))
  obj.position.set(x,y,z);g.add(obj)
  if(edge||sel){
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
 if(!isCell){
  const base=group(0,0,-55,rev?15:3)
  box(base,0,0,0,270,250,18,steel,true)
  for(let j=-3;j<=3;j++)box(base,0,34*j,11,268,31,7,metal,true)
  const frame=group(0,0,-30,rev?14:2)
  box(frame,0,0,0,211,225,17,steel,true)
  for(let x of [-91,91])for(let y of [-98,98]){
   rod(frame,x,y,9,8,4,ink);rod(frame,x,y,12,4,4,metal)
   box(frame,x,Math.sign(y)*79,14,16,25,10,ink,true)
  }
  if(rev){
   const plate=group(0,0,a.closed?40:129,2)
   box(plate,0,0,0,160,218,11,steel,true)
   for(let x of [-68,68])for(let y of [-90,90]){
    rod(plate,x,y,6,7,2,ink);rod(plate,x,y,7,4,1,metal)
    rod(plate,x,y,-17,5,28,metal)
   }
  }
  for(let n of [0,1]){
   const g=group(0,0,n?(a.closed?20:108):0,n)
   insert(g,n)
   if(!rev)g.position.z=n?0:a.closed?45:108
   badge(g,partName(n),rev&&n===1?32:20,n)
  }
  if(rev&&!a.closed){
   const phone=group(0,0,54,18);insert(phone,18);badge(phone,'產品 · STEP',5,18)
  }
  const tool=group(-102,-54,22,rev?16:4);insert(tool,rev?16:4)
  if(!rev)tool.scale.set(.22,.25,1.8)
  badge(tool,rev?'E01':'E-01',16,rev?16:4)
  if(!groups.has(focus)&&!(a.closed&&focus===18)){
   const extra=group(0,-127,35,focus)
   if([6,7,9,10,13].includes(focus))rod(extra,0,0,0,10,65,metal)
   else box(extra,0,0,0,70,40,12,focus===17?0xda9358:steel,true)
   badge(extra,partName(focus)+' · 示意',34,focus)
  }
 }else{
  const floor=group(0,0,-5)
  box(floor,0,0,0,540,400,9,0x485562)
  for(let y=-180;y<=180;y+=30)box(floor,0,y,4.6,540,.45,.2,steel)
  for(let x=-255;x<=255;x+=30)box(floor,x,0,4.6,.45,400,.2,steel)
  for(let y of [-175,175])box(floor,0,y,5,500,2,.4,orange)
  for(let x of [-250,250])box(floor,x,0,5,2,350,.4,orange)
  for(let y of [-80,76])box(floor,0,y,5.5,351,2,1,cyan)
  for(let x of [-175,175])box(floor,x,-2,5.5,2,157,1,cyan)
  for(let x=-160;x<175;x+=18)box(floor,x,-150,5.5,11,2,1,orange)
  const equipment=[[-170,130,'CNC'],[0,130,'EDM'],[170,130,'WEDM'],[200,-45,'CMM'],[-205,-35,'托盤庫']]
  equipment.forEach(([x,y,name],n)=>{
   const g=group(x,y,0)
   box(g,0,0,5,100,78,10,ink,true)
   if(n===4){
    for(let z=13;z<105;z+=19){rod(g,0,0,z,42,4,metal);for(let i=0;i<6;i++)box(g,30*Math.cos(i*1.047),30*Math.sin(i*1.047),z+7,15,14,9,ink)}
    rod(g,0,0,57,10,103,ivory)
   }else if(n===3){
    box(g,0,0,19,98,76,19,steel,true);box(g,0,0,31,95,74,6,ivory)
    for(let s of [-1,1])box(g,42*s,13,60,12,20,61,ivory,true)
    box(g,0,13,93,100,23,15,ivory,true);box(g,4,0,81,16,15,36,ink);rod(g,4,0,58,1.3,19,metal)
   }else{
    box(g,0,0,22,108,84,25,metal,true)
    box(g,0,25,62,102,33,65,ivory,true)
    for(let s of [-1,1])box(g,43*s,-14,62,19,54,67,ivory,true)
    box(g,0,0,98,108,86,12,ivory,true)
    box(g,-42,-42,62,4,1,65,cyan)
    for(let j=0;j<6;j++)box(g,54,19,50+j*4,1,29,1,ink)
    box(g,0,0,105,68,41,3,steel)
    for(let j=-2;j<=2;j++)box(g,j*10,-13,35,8,33,3,steel)
    box(g,0,-13,86,23,27,20,steel);rod(g,0,-13,71,6,17,metal)
    box(g,0,-38,61,64,3,52,0x142c43,true).material.transparent=true
    g.children.at(-1).material.opacity=n===0?.78:.27
    for(let x of [-31,0,31])box(g,x,-41,62,2,3,55,ink)
    box(g,44,-48,53,20,10,34,ink,true);box(g,44,-54,58,16,2,15,cyan)
    for(let j=-1;j<=1;j++)rod(g,44+j*5,-55,44,1.7,3,j?metal:0xff4337)
    rod(g,-41,21,110,2,12,0x3bde91)
   }
   badge(g,name,116)
  })
  const robot=group(0,0,0)
  rod(robot,0,0,10,33,18,ink);rod(robot,0,0,26,19,18,orange)
  const points=[[0,0,31],[-32,0,87],[23,-10,106],[51,-16,70]].map(v=>new T.Vector3(...v))
  points.forEach((v,i)=>{
   shape(robot,new T.SphereGeometry(11,20,12),...v.toArray(),i?ink:orange)
   if(!i)return
   const u=points[i-1],line=v.clone().sub(u)
   box(robot,...u.clone().lerp(v,.5).toArray(),16,18,line.length(),orange,true).quaternion.setFromUnitVectors(new T.Vector3(0,0,1),line.normalize())
  })
  for(let s of [-1,1]){
   box(robot,51+s*5,-16,58,3,8,16,steel)
   for(let x of [-120,-60,0,60,120])box(robot,x,s*62,30,2,2,60,orange)
   for(let z of [5,56])box(robot,0,s*62,z,242,2,2,orange)
   for(let x=-118;x<=118;x+=5)box(robot,x,s*62,30,.5,.5,50,ink)
  }
  badge(robot,'機械手臂',123)
  const ids=rev?[1,16,18,0,15]:[0,4,2,1,3]
  if(!ids.includes(focus))ids[4]=focus
  const returnJob=rev?[1,4].includes(S.jobs[0][0].phase):order14().phase===1
  ids.forEach((n,i)=>{
   const [x,y,z]=[[-127,-120,14],[-67,-120,14],[10,-120,14],returnJob?[0,76,14]:[200,-61,40],[97,-120,14]][i]
   const g=group(x,y,z,n)
   box(g,0,0,-6,57,55,9,ink,true)
   const part=new T.Group();part.userData.id=n;g.add(part);insert(part,n)
   part.scale.setScalar(n===16?.74:.245)
   badge(g,partName(n),23,n)
  })
 }
 scene.add(new T.HemisphereLight(0xeaf4ff,0x98acc5,1.1))
 for(const [x,y,z,l] of [[2,-1,3,1.15],[-2,2,1,.85],[0,-3,-1,.6]]){
  const d=new T.DirectionalLight(0xffffff,l);d.position.set(x,y,z);scene.add(d)
 }
 const ray=new T.Raycaster()
 function draw(){
  const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return
  renderer.setSize(w,h)
  const target=a.target?new T.Vector3(...a.target):new T.Vector3(0,0,isCell?32:18)
  const radius=isCell?845:605
  const dist=radius/Math.min(1,(w/h)/(isCell?1.4:1.08))/a.scale
  camera.position.set(Math.sin(a.yaw)*Math.cos(a.pitch),-Math.cos(a.yaw)*Math.cos(a.pitch),Math.sin(a.pitch)).multiplyScalar(dist).add(target)
  camera.aspect=w/h;camera.lookAt(target);camera.setViewOffset(w,h,a.x,a.y,w,h)
  scene.traverse(o=>{if(o.isMesh)o.material.wireframe=a.wire})
  renderer.render(scene,camera)
  for(const [b,g,offset] of labels){
   const v=g.position.clone().add(offset).project(camera)
   b.style.left=(1+v.x)*50+'%';b.style.top=(1-v.y)*50+'%'
   b.hidden=v.z>1||v.z<0||a.scale>1.8&&g.userData.id!==focus
  }
 }
 function choose(n){pickPart(n);render()}
 const ro=new ResizeObserver(draw);ro.observe(el)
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
  if(cmd==='home')Object.assign(a,initial(),{target:null})
  if(cmd==='focus'&&groups.has(focus))Object.assign(a,{target:groups.get(focus).position.toArray(),scale:isCell?5:1.55,x:0,y:0})
  if(cmd==='plus'||cmd==='minus')a.scale=Math.max(.45,Math.min(10,a.scale*(cmd==='plus'?1.3:1/1.3)))
  if(cmd==='wire'||cmd==='pan')a[cmd]=!a[cmd]
  if(cmd==='open'){if(rev&&focus===18)pickPart(0);a.closed=!a.closed;render();return}
  draw()
 })
 draw()
 views.push(()=>{ro.disconnect();scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});renderer.dispose();renderer.forceContextLoss()})
}
