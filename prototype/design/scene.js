// Each pane owns a camera, the BOM selection belongs to the order.
let rev=false
const cameras={}
const picks=()=>rev?S.part:order14().row
const partName=n=>rev?(n===18?'Rev C 手機殼':ids[n]+' '+names[n]):mItems[n]
const pickPart=n=>{if(rev)select(n);else order14().row=n}
// Nominal XYZ test envelopes only. Do not infer housing sizes or machine clearance.
// Joint limits and maximum rates from kr120r2500pro_macro.xacro (degrees).
const jointData=[[-185,185,156],[-155,35,156],[-130,154,156],[-350,350,330],[-130,130,330],[-350,350,615]]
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
 const initial=()=>({yaw:isCell?.35:.56,pitch:isCell?.515:.405,scale:1,pan:false,wire:false,x:0,y:0,closed:false})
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
 const metal=0xb8bdc5,ink=0x1b293e,orange=0xffb516,cyan=0x2ad4ff,steel=0x516479,ivory=0xdce6ed
 let robotView
 const focus=picks(),groups=new Map(),labels=[],objects=[]
 function group(x,y,z,id){
  const g=new T.Group();g.position.set(x,y,z);scene.add(g)
  if(id!=null){g.userData.id=id;groups.set(id,g)}
  return g
 }
 function shape(g,geometry,x,y,z,col,edge=false){
  const sel=g.userData.id===focus
  const obj=new T.Mesh(geometry,new T.MeshStandardMaterial({color:col,roughness:.42,metalness:.22,side:T.DoubleSide,emissive:sel?0x091822:0}))
  obj.castShadow=isCell?g.position.z>=0&&geometry.parameters?.width!==1500:g.position.z<50
  obj.receiveShadow=true
  if([metal,steel,chrome,iron,ivory,orange].includes(col)){
   const paint=col===ivory||col===orange
   obj.material.roughness=paint?.31:.28
   obj.material.metalness=paint?.12:.4
   obj.material.customProgramCacheKey=()=>paint?'paint':'alloy'
   obj.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 refl = reflect(-normalize(vViewPosition),normal);
     float strip = smoothstep(.83,.97,cos(refl.x*12.+refl.y*4.));
     float grain=fract(sin(dot(floor(gl_FragCoord.xy*vec2(.04,1.)),vec2(11.39,78.23)))*4123.4);
     float ribbon=smoothstep(.6,.95,sin(refl.z*10.+refl.x*4.));

     float broad = smoothstep(.05,.95,cos(refl.z*7.+refl.y*4.));
     float lamp = pow(.5+.5*cos(17.*refl.x+6.*refl.z),5.);
     float horizon = smoothstep(-.13,.2,normalize(vViewPosition).y);
     float reflection = (.55*lamp+.43*broad+.42*strip)*(.6+.4*horizon);
     outgoingLight=mix(outgoingLight,outgoingLight*(.49+.66*reflection)+vec3(.31,.345,.395)*reflection,.68);
     outgoingLight = outgoingLight*(.6+.62*broad+.19*ribbon+.09*grain) + vec3(.94,.97,1.)*(.17+.48*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.))*strip;
     vec3 env=inverseTransformDirection(refl,viewMatrix);
     float window=smoothstep(.2,.26,env.z)*(1.-smoothstep(.6,.66,env.z));
     float frame=smoothstep(.04,.12,abs(sin(atan(env.x,env.y)*15.)));
     float lampBar=pow(abs(cos(env.x*9.+env.y*3.)),14.);
     float grazing=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
     vec3 studio=vec3(.61,.78,1.)*(window*frame*.34+smoothstep(.71,.96,env.z)*(.18+lampBar*.68));
     ${paint?'outgoingLight=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse+reflectedLight.directSpecular+totalEmissiveRadiance+studio*(.055+.6*grazing);':'outgoingLight=outgoingLight*.89+studio*(.41+grazing)+vec3(.22,.24,.27)*grazing;'}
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
  b.className='anchor3'+(id===focus?' picked':'');b.textContent=tr(text)
  if(id==null){b.style.pointerEvents='auto';b.style.cursor='pointer';b.onclick=()=>{a.target=g.position.clone().add(new T.Vector3(0,0,38)).toArray();a.scale=2.5;a.x=a.y=0;draw()}}
  if(id!=null){b.dataset.pick=id;b.onclick=()=>choose(id)}
  el.append(b);labels.push([b,g,new T.Vector3(0,0,z)])
 }
 function indexed(g,name,c){
  const [xyz,tri,scale]=indexedParts[name]
  const bytes=s=>Uint8Array.from(atob(s),ch=>ch.charCodeAt(0)).buffer
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(bytes(xyz)),v=>v/scale),3))
  geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes(tri)),1))
  geo.computeVertexNormals()
  return shape(g,geo,0,0,0,c)
 }
 function meshPart(g,id,c){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(steps[id].mesh,3))
  geo.computeVertexNormals();geo.center();shape(g,geo,0,0,0,c,true)
 }
 function insert(g,n){
  if(rev&&[0,1,16,18].includes(n)){
   meshPart(g,n===0?(S.jobs[0][0].phase>=5?8:6):n===1?2:n===16?4:0,n===16?0xda9358:n===18?0x2cc4ce:metal)
   if(n===0)for(const x of [-15,15]){
    const slot=plate(g,x,-22,16.4,5,24,3,orange,[],1)
    slot.material.emissive.setHex(0x993500)
   }
  }else if(!rev&&n===1){
   const cavity=indexed(g,'cavity',metal)
   const geom=cavity.geometry,positions=geom.getAttribute('position'),colors=[]
   for(let i=0;i<positions.count;i++){
    const l=positions.getZ(i)>21?1:positions.getZ(i)<-20?.65:.44
    colors.push(l,l,l)
   }
   geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));cavity.material.vertexColors=true
   for(const i of [-1,1])for(const j of [-1,1]){
    rod(g,i*46,j*33,18,3.5,.3,black)
    rod(g,i*46,j*33,18.3,2,.4,iron)
    bolt(g,i*60,j*58,24,3.2)
    rod(g,i*30,j*40,4,2,.7,iron)
   }
   const region=plate(g,22,-17,9,46,24,23,orange,[],4)
   Object.assign(region.material,{transparent:true,opacity:.66,depthWrite:false})
   region.material.emissive.setHex(0x9a4902)
   for(const x of [-78,78])for(const y of [-65,65])bolt(g,x,y,18,6)
  }else if(!rev&&n===0){
   indexed(g,'core',chrome)
   for(const x of [-78,78])for(const y of [-65,65])rod(g,x,y,-26,6,26,iron)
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
  const bed=group(0,0,-84)
  for(let i=-5;i<=5;i++)plate(bed,0,i*48,0,710,43,14,0x313844,[],1)
  shade(bed,0,0,7.2,350,300)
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
  for(const i of [-1,1]){
   for(const y of [-68,68]){
    plate(frame,i*114,y,16,39,17,3,iron,[[0,0,6]],3)
    rod(frame,i*116,y,21,6,5,chrome);bolt(frame,i*116,y,23.6,4)
   }
   if(rev){
    for(const j of [-1,1]){
     plate(frame,i*35,j*108,25,60,15,31,metal,[[-17,0,4],[17,0,4]],2)
     for(const dx of [-17,17])bolt(frame,i*35+dx,j*108,39,4)
    }
   }
  }
  const top=group(0,0,rev?(a.closed?42:174):(a.closed?63:162),rev?2:null)
  const ports=[]
  for(const x of [-74,74])for(const y of [-62,62]){
   ports.push([x,y,6])
   rod(top,x,y,1,5.9,4,black)
   rod(top,x,y,3,4.2,1,iron)
  }
  for(const x of [-47,47])for(const y of [-84,84])ports.push([x,y,4])
  plate(top,0,0,2,205,232,14,metal,[...ports,...guides,...screws,[0,0,15],[-84,0,5],[84,0,5]],12)
  for(const side of [-1,1]){
   for(const x of [-70,70]){
    const y=side*86
    plate(top,x,y,-13,18,24,9,iron,[[0,0,4]],2)
    rod(top,x,y,-21,5,9,chrome)
   }
   for(const x of [-44,-31,31,44]){
    rod(top,x,116*side,1,3,2,iron).rotation.x=Math.PI/2
    rod(top,x,117*side,1,2,2,black).rotation.x=Math.PI/2
   }
   plate(top,0,side*104,-12,66,11,8,chrome,[[-23,0,3],[23,0,3]],2)
   for(const x of [-48,48])plate(top,x,side*75,-32,16,16,18,iron,[],2)
  }
  plate(top,0,0,-7,198,230,4,iron,guides)
  for(const [x,y] of screws)bolt(top,x,y,8)
  for(const i of [-1,1]){
   for(const j of [-1,1]){
    rod(top,i*83,j*95,9.15,8,.4,black)
    rod(top,i*83,j*95,9.4,6,.4,iron)
    bolt(top,i*83,j*95,9.8,5)
    for(const x of [i*33,i*90]){
     rod(top,x,j*115,1,3.6,3,black).rotation.x=Math.PI/2
    }
   }
  }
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
  for(const i of [-1,1]){
   const span=rev?68:83
   for(const j of [-1,1]){
    const x=span*i,y=(rev?102:88)*j
    bolt(top,x,y,9.5,3.5)
    if(!rev){
     plate(frame,i*46,j*97,25,68,22,32,chrome,[[-20,0,5],[20,0,5]])
     for(const t of [-20,20])bolt(frame,i*46+t,j*97,40,5)
    }
   }
   const guide=group(0,0,0)
   for(const [x,y] of [[i*101,-37],[i*101,37]]){
    rod(guide,x,y,-11,8,20,iron)
    bolt(guide,x,y,-.6,6)
   }
  }
  for(const s of [-1,1]){
   for(const j of [-1,1]){
    const x=s*55,y=j*78
    if(a.closed)continue
    rod(top,x,y,-30,7,43,chrome)
    rod(top,x,y,-49,7.3,2,iron)
    rod(top,x,y,-52,6.5,4,chrome)
   }
   for(const x of [-53,0,53]){
    const port=rod(frame,x,s*116,0,4.5,3,black);port.rotation.x=Math.PI/2
    rod(frame,x,s*118,0,3,1,0xad854b).rotation.x=Math.PI/2
   }
  }
  if(!isCell){
   mark(base,0,-129,-8,109,17,'FIXTURE    /    PAL-01')
   for(const x of [-49,49])rod(base,x,-130,-8,2,2,chrome).rotation.x=Math.PI/2
  }
  mark(frame,0,-117.2,-1,78,12,'WCS-01    /    A  01')
  for(let n of [0,1]){
   const g=group(0,0,n?(a.closed?15:150):0,n)
   insert(g,n)
   if(!rev)g.position.z=n?3:a.closed?38:137
   badge(g,partName(n),rev&&n===1?32:20,n)
  }
  if(rev&&!a.closed){
   const phone=group(0,-30,77,18);insert(phone,18)
   phone.children[0].material.transparent=true;phone.children[0].material.opacity=.76
   badge(phone,'產品 · STEP',5,18)
  }
  for(const x of [-93,93]){
   for(const y of [-52,0,52]){
    rod(top,x,y,-11,4,5,iron)
    rod(top,x,y,-15,3,5,chrome)
   }
  }
  for(const x of [-60,60]){
   for(const y of [-100,100]){
    rod(frame,x,y,42,5,2,iron)
    bolt(frame,x,y,43,4)
   }
  }
  if(!a.closed)top.position.y=17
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
  const concrete=box(floor,0,0,-6,1500,1300,11,0x686a70).material
  concrete.roughness=.61
  concrete.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 slab;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n slab=position.xy;')
   shader.fragmentShader='varying vec2 slab;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float grit=fract(sin(dot(floor(slab*1.5),vec2(42.1,15.79)))*2245.45);
    float stain=sin(.29*slab.x+cos(slab.y*.4))*sin(.19*slab.y);
    float sheen=pow(.5+.5*cos(.043*slab.x+.002*slab.y+stain*.1),6.);
    outgoingLight*=.87+.16*grit+.042*stain;
    outgoingLight+=vec3(.035,.044,.052)*sheen;
    #include <opaque_fragment>`)
  }
  for(let i=-12;i<=12;i++){
   box(floor,0,i*42,-.26,1200,.24,.1,iron)
   box(floor,i*42,0,-.26,.24,1200,.1,iron)
  }
  for(const s of [-1,1]){
   box(floor,0,s*175,0,518,2,.3,orange)
   box(floor,s*258,0,0,2,350,.3,orange)
   const wall=group(0,0,0);wall.userData.side=s
   box(wall,0,s*236,75,1600,6,150,0x122239)
   for(let x=-720;x<=720;x+=144){
    box(wall,x,s*219,88,9,12,176,steel)
    for(const z of [12,142])box(wall,x,s*218,z,15,16,8,iron)
    box(wall,x,s*209,140,107,7,6,black)
    box(wall,x,s*205,140,102,2,3,ivory).material.emissive.setRGB(.4,.6,.8)
   }
   for(let i=-16;i<=16;i++){
    box(wall,i*48,s*232,83,44,2,98,0x183659)
    box(wall,i*48,s*229,83,2,3,98,ink)
    box(wall,i*48,s*226,119,29,1,2,ivory)
    box(wall,i*48+24,s*229,75,4,7,150,ink)
   }
   for(const z of [30,58,92,135])box(wall,0,s*228,z,1600,3,3,ink)
  }
  function route(x,y,u,v,back=false){
   const w=Math.hypot(u-x,v-y),p=group(x,y,back?2:9)
   p.rotation.z=Math.atan2(v-y,u-x)
   const light=(x,y,l,d,angle=0)=>{
    const m=box(p,x,y,0,l,d,.5,back?orange:cyan)
    m.material.emissive.setRGB(...(back?[1.7,.53,.03]:[.25,1.3,2]));m.rotation.z=angle
    const halo=box(p,x,y,-.16,l+1,d*3,.2,back?orange:blue)
    halo.rotation.z=angle;halo.material.emissive.setHex(back?0xff6500:0x008aff)
    Object.assign(halo.material,{transparent:true,opacity:.44,depthWrite:false})
   }
   if(back){for(let i=4;i<w;i+=12)light(i,0,7,1.7)}
   else light(w/2,0,w,2.7)
   for(const s of [-1,1])light(w*.55,2*s,9,1.8,-s*.52)
  }
  route(-198,22,-156,76);route(-156,76,0,76);route(0,76,166,76)
  route(166,76,196,5);route(194,-88,170,-163,true);route(170,-163,-166,-163,true)
  route(-166,-163,-195,-86,true)
  for(const s of [1]){
   for(let i=-250;i<=250;i+=50)box(floor,i,195*s,24,2,2,48,orange)
   for(const z of [6,46])box(floor,0,195*s,z,502,2,2,orange)
  }
  route(-203,-84,-115,-78);route(-115,-78,93,-78);route(93,-78,155,-51)
  route(-157,76,-122,30);route(110,55,137,76)
  route(-129,-69,-129,18);route(-129,18,-156,41)
  route(120,-63,120,26);route(120,26,145,53)
  for(const x of [-163,0,166]){
   const lamp=new T.PointLight(0xffebcb,15500,260,2)
   lamp.position.set(x,36,153);scene.add(lamp)
  }
  const equipment=[[-178,116,'CNC'],[-13,139,'EDM'],[144,145,'WEDM'],[195,-63,'CMM'],[-196,-51,'托盤庫']]
  equipment.forEach(([x,y,name],n)=>{
   const g=group(x,y,0)
   if(n===0)g.rotation.z=.48
   if(n===3)g.rotation.z=-.37
   shade(g,0,0,.1,116,90);plate(g,0,0,5,100,78,10,ink)
   if(n<4){
    for(const x of [-41,41])for(const y of [-31,31])rod(g,x,y,2,5,4,chrome)
    for(let j=-2;j<=2;j++)box(g,j*15,-39.5,6,12,1,2,steel)
   }
   if(n===4){
    for(let i=0;i<6;i++){
     const x=43*Math.cos(i*1.047),y=43*Math.sin(i*1.047)
     box(g,x,y,57,6,5,98,chrome).rotation.z=i*1.047
    }
    for(let z=13;z<105;z+=19){
     rod(g,0,0,z,42,3,iron)
     for(let i=0;i<6;i++){
      const x=32*Math.cos(i*1.047+.524),y=32*Math.sin(i*1.047+.524)
      box(g,x,y,z+4,18,18,4,black).rotation.z=i*1.047
      box(g,x,y,z+8,14,13,5,metal).rotation.z=i*1.047
      rod(g,x,y,z+11,5,2,iron)
     }
    }
    rod(g,0,0,57,10,103,ivory)
    rod(g,0,0,108,44,6,ivory);rod(g,0,0,112,35,2,iron);rod(g,0,0,113,24,2,black);rod(g,0,0,114,19,2,chrome)
    for(let i=0;i<6;i++)rod(g,43*Math.cos(i*1.047),43*Math.sin(i*1.047),60,2.2,96,ivory)
    mark(g,0,-45,108,34,7,'PALLET   01')
   }else if(n===3){
    plate(g,0,0,17,99,78,18,black);plate(g,0,0,28,98,78,7,iron)
    for(const s of [-1,1])box(g,42*s,0,35,12,74,7,chrome)
    for(let i=-3;i<=3;i++)box(g,i*11,-39.5,16,7,1,5,ink)
    for(let s of [-1,1])box(g,42*s,13,60,12,20,61,ivory,true)
    plate(g,0,13,93,100,23,15,ivory);box(g,4,0,81,16,15,36,ink)
    for(let i of [-1,1])box(g,42*i,2,60,3,2,55,blue)
    plate(g,4,0,98,19,21,44,ivory)
    mark(g,-23,1,93,29,7,'CMM  02')
   }else{
    const cnc=n===0,wire=n===2
    const w=cnc?142:106
    if(cnc){
     plate(g,-55,-1,61,38,93,81,ivory)
     for(const z of [19,25,31,37,43])box(g,-57,-48,z,20,1,1,iron)
     box(g,-52,-48,74,4,2,54,blue).material.emissive.setHex(0x005bbc)
     box(g,0,-45,91,76,4,11,black)
     plate(g,48,1,21,47,92,24,ivory)
    }else if(!wire){
     plate(g,0,4,22,90,78,31,ink)
     plate(g,0,-13,43,81,60,16,iron)
     box(g,-34,-44,42,7,3,14,orange)
     box(g,16,15,75,16,35,58,black)
     box(g,-6,-5,105,37,53,14,ivory)
     for(let t=0;t<8;t++)box(g,-6,-32,61+t*2,33,1,1,black)
    }else{
     for(let i=0;i<4;i++)rod(g,-21+i*9,-36,74+i%2*10,3,4,orange).rotation.x=Math.PI/2
     plate(g,0,0,109,45,27,7,ivory)
    }
    plate(g,0,0,19,w,88,21,cnc?ivory:iron)
    plate(g,0,0,31,w,88,3,black)
    box(g,0,28,64,w-3,30,64,cnc?ink:metal)
    for(let s of [-1,1]){
     if(cnc||wire)plate(g,s*(w/2-10),-13,64,20,60,65,cnc||wire?ivory:iron)
     if(cnc||wire)for(const y of [-33,8])bolt(g,s*(w/2-10),y,96,2)
     if(cnc||wire)box(g,s*(w/2-10),-43,64,3,1,62,cnc?blue:orange)
    }
    if(cnc||wire)plate(g,0,0,99,w,87,7,ivory)
    if(cnc||wire)plate(g,0,5,105,68,46,6,iron)
    for(let j=-3;j<=3;j++){
     if(cnc||wire)box(g,w/2+.25,18,49+j*4,1,32,1.2,ink)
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
      for(const i of [-1,1])rod(g,22+i*7,-47,77,3,3,black).rotation.x=Math.PI/2
      pipe(g,[[-7,-34,60],[-7,-34,76],[6,-34,86],[22,-34,88]],.8,orange)
     }else box(g,-6,-14,55,8,8,8,0xbf7846)
    }
    if(cnc||wire){
     for(const side of [-1,1]){
      plate(g,side*38,-37,65,9,14,59,black)
      box(g,side*37,-44.3,65,1.2,.7,58,chrome)
     }
     if(cnc){
      plate(g,56,0,59,32,91,82,ivory)
      box(g,56,-46,60,21,2,66,ink)
      box(g,56,-47.5,60,16,2,50,black)
      box(g,39,-47,62,2,2,60,cyan).material.emissive.setHex(0x006bdb)
     }
     for(const s of [-1,1]){
      const door=box(g,s*17,-42,64,33,2,58,0x27608c)
      if(cnc){
       for(const z of [39,86])box(g,s*17,-43,z,31,2,4,iron)
       for(const z of [44,50,56,62,68,74,80])box(g,s*29,-25,z,3,8,4,chrome)
       for(let k=0;k<4;k++)box(g,s*16,-45,30-k*3,27,1,1,steel)
       box(g,s*8,-47,64,1.4,2,25,black)
      }
      door.material.transparent=true;door.material.opacity=wire?.14:.25
      box(g,s*34,-43,64,3,3,60,black)
      box(g,s*3,-46,61,2,3,20,chrome)
     }
     for(const z of [35,93])box(g,0,-43,z,70,3,5,ink)
     box(g,0,-43,64,2,2,60,ink)
    }
    if(cnc)plate(g,0,-45,32,81,9,4,chrome)
    if(!cnc&&!wire)box(g,46,-28,45,6,38,8,iron)
    // Folded service panels, inset monitor and operator pendant.
    for(const side of [-1,1]){
     const edge=side*(w/2+.7)
     for(const y of [-36,8,39])box(g,edge,y,62,.6,.85,60,iron)
     for(const z of [34,90])box(g,edge,1,z,.7,75,.85,steel)
     for(const y of [-32,34])for(const z of [38,87])
       rod(g,edge+side*.4,y,z,1,.9,chrome).rotation.y=Math.PI/2
     if(cnc||wire){
      for(let j=0;j<6;j++)box(g,side*(w/2-8),-44,15+j*1.65,12,1,.8,iron)
      plate(g,side*30,24,105,6,22,4,chrome,[],1)
     }
    }
    plate(g,46,-47,61,24,11,44,iron,[],2)
    plate(g,46,-52,61,22,3,41,black,[],1)
    box(g,46,-54,69,19,1,17,steel)
    for(const x of [32,60])pipe(g,[[x,-49,50],[x,-55,50],[x,-55,71],[x,-49,71]],.7,chrome)
    for(let j=0;j<3;j++)box(g,51,-56,65+j*2,4,.7,.8,[cyan,orange,0x1ce575][j])
    box(g,46,-55,68,17,1,15,blue)
    for(let k=0;k<4;k++)box(g,44,-56,72-k*2,10-k,1,.65,ivory)
    for(let k=-2;k<=2;k++)for(let j=0;j<3;j++)box(g,46+k*3,-54,53+j*2,2,1,1,chrome)
    for(let j=-1;j<=1;j++)rod(g,46+j*5,-53,46,1.6,3,j?metal:0xff4337).rotation.x=Math.PI/2
    rod(g,-41,21,110,1.8,17,ink)
    for(const [i,c] of [0x19fa8c,orange,0xed3636].entries())rod(g,-41,21,114+i*3,2,2.7,c)
    mark(g,-15,cnc||wire?-47:-27,cnc||wire?94:88,34,7,cnc?'F5   /   CNC':wire?'WIRE  01':'EDM  01')
   }
   if(stationTravel[n]){
    const [model,x,y,z]=stationTravel[n]
    const bounds=new T.BoxGeometry(x/25,y/25,z/25)
    const path=new T.LineSegments(new T.EdgesGeometry(bounds),new T.LineBasicMaterial({color:cyan,depthTest:false}))
    bounds.dispose()
    path.position.set(0,-15,[42,50,50,35][n]+z/50)
    path.userData.travel=true;path.renderOrder=5;g.add(path)
   }
   if(n===3){
    plate(g,0,0,30,99,77,4,0x282931)
    for(const s of [-1,1]){
     box(g,s*42,13,41,15,28,12,ivory)
     box(g,s*42,-2,54,10,2,4,steel)
    }
    box(g,4,0,121,15,18,3,iron)
    for(const [z,r,h,c] of [[76,6,10,iron],[70,5,4,chrome],[64,5,7,black],[60,4,2,chrome],[56,2,6,iron],[51,.7,6,chrome],[48,1.5,2,0xfa2545]]){
     rod(g,4,-8,z,r,h,c)
    }
    box(g,4,-5,80,12,10,14,black)
    for(let i=-3;i<=3;i++)box(g,4+i*1.7,-11,102,.6,1,19,steel)
    for(const s of [-1,1]){
     plate(g,42*s,12,42,17,26,9,chrome,[],2)
     for(let j=-2;j<=2;j++)box(g,42*s,-1,42+j,11,.7,.4,iron)
     box(g,28*s,1,86,27,2,2,chrome)
     rod(g,42*s,0,81,1.5,3,iron).rotation.x=Math.PI/2
    }
    mark(g,24,-39,19,29,6,'S 574')
   }
   if(n<3){
    for(const sign of [-1,1]){
     box(g,sign*36,-44,21,16,1,5,ink)
     for(let q=0;q<3;q++)box(g,sign*36,-45,19+q*1.6,13,1,.4,iron)
    }
    if(n!==1)for(let t=-2;t<=2;t++)box(g,13*t,0,109,10,41,1,iron)
    const lamp=new T.PointLight(n===2?0xffdf8c:0x70caff,5200,88,2);lamp.position.set(0,-24,65);g.add(lamp)
   }
   badge(g,name,n===3?133:123)
  })
  const riser=group(0,-9,0)
  plate(riser,0,0,12,64,55,24,iron)
  for(let i=-2;i<=2;i++)plate(riser,i*12,-28,12,8,1,16,black,[],1)
  const robot=group(0,-9,24);robotView=robot
  shade(riser,0,0,.1,78,72)
  plate(robot,0,0,7,62,52,14,ink)
  for(const x of [-25,25])for(const y of [-20,20])bolt(robot,x,y,14,3)
  // KR 120 R2500 pro. URDF joint origins (m), local axes, one fixed pose in degrees.
  const joints=[
   [0,0,.675,'z',-1,-162],[.35,0,0,'y',1,-104],[1.15,0,0,'y',1,124],
   [1,0,-.041,'x',-1,0],[0,0,0,'y',1,70],[0,0,0,'x',-1,0]
  ]
  const pedestal=new T.Group()
  pedestal.position.z=14;pedestal.scale.setScalar(1000/25);robot.add(pedestal)
  indexed(pedestal,'base_link',iron)
  let parent=pedestal
  joints.forEach(([x,y,z,axis,sign,angle],j)=>{
   const [lower,upper]=jointData[j]
   if(angle<lower||angle>upper)throw new RangeError('KR 120 A'+(j+1))
   const link=new T.Group()
   link.position.set(x,y,z);link.rotation[axis]=sign*T.MathUtils.degToRad(angle)
   parent.add(link);parent=link
   indexed(link,'link_'+(j+1),[3,5].includes(j)?black:orange)
  })
  robot.updateMatrixWorld(true)
  const flange=parent.localToWorld(new T.Vector3(.215,0,0))
  const hand=group(...flange.toArray())
  hand.rotation.z=2.827
  rod(hand,0,0,-2,4,4,iron);plate(hand,0,0,-5,17,8,4,chrome)
  for(const s of [-1,1]){
   box(hand,s*7,0,-10,2,6,9,black);box(hand,s*6,0,-14,4,6,2,chrome)
  }
  pipe(robot,[[14,-2,26],[1,-8,51],[2,-8,81],[-6,-10,93],[-21,-15,84],[-39,-17,71]],1.15,black)
  const rim=new T.PointLight(0xffe097,8900,120,2);rim.position.set(5,-47,109);scene.add(rim)
  mark(robot,0,-26.5,8,27,6,'KR 120')
  const gate=group(-65,-64,0)
  plate(gate,0,0,21,28,14,42,ivory)
  box(gate,0,-7.5,27,20,2,15,ink)
  box(gate,0,-9,27,15,1,10,blue)
  for(let i=-1;i<=1;i++)rod(gate,6*i,-8,15,1.5,3,i?chrome:0xff3511).rotation.x=Math.PI/2
  for(const [x,y,w,rot] of [[0,-59,202,0],[0,59,202,0],[-101,0,118,1.571],[101,0,118,1.571]]){
   const fence=group(x,y,0);fence.rotation.z=rot
   for(const i of [-1,-.5,0,.5,1]){
    box(fence,i*w/2,0,23,2,2,46,orange);box(fence,i*w/2,0,2,5,5,4,black)
   }
   for(const z of [4,45])box(fence,0,0,z,w,2,2,orange)
   for(let j=-w/2;j<w/2;j+=4)box(fence,j,0,24,.45,.45,40,black)
   for(let j=8;j<45;j+=6)box(fence,0,0,j,w,.42,.42,black)
  }
  badge(robot,'KR 120 R2500 pro',12)
  const ids=rev?[1,16,18,0,15]:[0,4,2,1,3]
  if(!ids.includes(focus))ids[4]=focus
  const returnJob=rev?[1,4].includes(S.jobs[0][0].phase):order14().phase===1
  ids.forEach((n,i)=>{
   const [x,y,z]=[[-138,-115,14],[-64,-115,14],[11,-115,14],returnJob?[0,76,14]:[189,-79,45],[95,-115,14]][i]
   const g=group(x,y,z,n)
   plate(g,0,0,-9,58,56,6,ink)
   for(let k=-2;k<=2;k++)plate(g,0,k*10,-4,55,9,4,iron,[],1)
   for(let i of [-1,1])for(let j of [-1,1])bolt(g,i*24,j*20,-2,2)
   if(i!==3)shade(g,0,0,-13.8,59,58)
   mark(g,0,-28.6,-9,29,5,'PAL  0'+(i+1))
   for(const x of [-22,22])for(const y of [-14,14]){
    plate(g,x,y,0,7,6,4,black,[],1)
    bolt(g,x,y,2,1.7)
   }
   const part=new T.Group();part.userData.id=n;g.add(part);insert(part,n)
   part.scale.setScalar(n===16?.74:.245)
   badge(g,partName(n),18,n)
  })
 }
 scene.add(new T.HemisphereLight(0xeaf4ff,0x95a0b0,1.28))
 for(const [x,y,z,l] of [[2,-1,3,1.5],[-2,2,1,.85],[0,-3,-1,.6]]){
  const d=new T.DirectionalLight(0xffffff,l);d.position.set(x*170,y*170,z*170);scene.add(d)
  if(z===3){
   renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
   renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
   d.castShadow=true;Object.assign(d.shadow.camera,{left:-350,right:350,top:350,bottom:-350,near:10,far:1200})
   d.shadow.mapSize.set(1024,1024);d.shadow.normalBias=.55;d.shadow.bias=-.00008
  }
 }
 const ray=new T.Raycaster()
 let dragging=false,lastWidth=0,lastHeight=0
 const overlay=document.createElementNS('http://www.w3.org/2000/svg','svg')
 overlay.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;filter:drop-shadow(0 1px 1px #0008)'
 canvas.after(overlay)
 // Screen-space contact shading, in view units. Preserve the transparent canvas.
 const buffer=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:2})
 const screen=new T.Scene(), ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const pass=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{rgb:{value:buffer.texture},depthMap:{value:buffer.depthTexture},px:{value:new T.Vector2()}},
  vertexShader:'varying vec2 v; void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
   varying vec2 v; uniform sampler2D rgb,depthMap; uniform vec2 px;
   float depth(vec2 uv){return 1200./(4000.-texture2D(depthMap,uv).x*3999.7);}
   void main(){
    vec4 base=texture2D(rgb,v);
    float z=depth(v),ao=0.;
    vec3 glow=vec3(0.);
    for(int i=0;i<24;i++){
     float k=float(i)+.5;
     vec2 off=vec2(cos(k*2.4),sin(k*2.4))*px*(1.+k*k*.046);
     float delta=z-depth(v+off);
     float radius=length(off)*z*.61;
     ao+=clamp(delta/(radius+.01)-.45,0.,1.)*(1.-smoothstep(5.,45.,delta));
     glow+=max(texture2D(rgb,v+off*.54).rgb-.72,0.);
    }
    vec3 c=base.rgb*(1.-min(.73,ao*.075));
    gl_FragColor=vec4(max(vec3(0.),c*1.11-.011+glow*.018),base.a);
    #include <colorspace_fragment>
   }`
 }))
 screen.add(pass)
 function paint(){
  const size=renderer.getDrawingBufferSize(new T.Vector2())
  buffer.setSize(size.x,size.y)
  pass.material.uniforms.px.value.set(1/size.x,1/size.y)
  renderer.setRenderTarget(buffer)
  renderer.render(scene,camera)
  renderer.setRenderTarget(null)
  renderer.render(screen,ortho)
 }
 function draw(){
  const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return
  if(w!==lastWidth||h!==lastHeight)renderer.setSize(lastWidth=w,lastHeight=h)
  const target=a.target?new T.Vector3(...a.target):new T.Vector3(0,0,isCell?30:42)
  const radius=isCell?650:652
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
  el.querySelector('.hint3').textContent=tr((a.pan?'拖曳平移':'拖曳旋轉')+' · 滾輪縮放 · 點選零件')
  if(dragging)renderer.render(scene,camera);else paint()
  let leaders=''
  const occupied=[]
  const point=(v)=>[(v.x+1)*w/2,(1-v.y)*h/2]
  function leader(x,y,u,t,color){
   leaders+='<path d="M'+x+' '+y+' L'+u+' '+t+'" stroke="'+color+'" stroke-width="1.7"/><circle cx="'+x+'" cy="'+y+'" r="4" stroke="white" fill="'+color+'"/>'
  }
  if(isCell&&a.scale<=1.55){
   leaders+='<g transform="translate('+(w-216)+' 14)"><rect width="202" height="56" rx="7" fill="#061222e8" stroke="#7298b8"/><path d="M14 16h44" stroke="#51d7ff" stroke-width="3"/><path d="M14 39h44" stroke="#ffb421" stroke-width="3" stroke-dasharray="7 4"/><text x="70" y="21" fill="white" font-size="15">'+tr('正常物流')+'</text><text x="70" y="44" fill="white" font-size="15">'+tr('返工物流')+'</text></g>'
  }
  if(!isCell&&w>515){
   const cx=w-57,cy=59
   const points=[]
   for(let j=0;j<8;j++){
    const q=new T.Vector3(...[1,2,4].map(k=>j&k?1:-1)).applyQuaternion(camera.quaternion.clone().invert())
    points.push([cx+q.x*21,cy-q.y*21,q.z])
   }
   for(const [idx,axis] of [[1,'X'],[2,'Y'],[4,'Z']]){
    const side=points[7][2]>points[7-idx][2]?idx:0
    const [i,j]=[1,2,4].filter(n=>n!==idx)
    const face=[side,side+i,side+i+j,side+j].map(k=>points[k])
    const [x,y]=face[0], [u,t]=face[2]
    leaders+='<polygon points="'+face.map(p=>p.slice(0,2).join(',')).join(' ')+'" fill="#234875" stroke="#b8deff"/><text text-anchor="middle" x="'+(x+u)/2+'" y="'+((y+t)/2+5)+'" fill="white" font-size="14">'+axis+'</text>'
   }
  }
  if(!isCell&&a.scale<2&&!a.closed){
   const pos=new T.Vector3(...(rev?[15,-22,15]:[20,-17,26]))
   const [anchorX,anchorY]=point(pos.clone().project(camera))
   pos.add(new T.Vector3(-8,-55,0))
   const [x,y]=point(pos.clone().project(camera))
   for(const [i,c] of ['#ff5252','#3fe889','#2999ff'].entries()){
    const end=pos.clone();end.setComponent(i,end.getComponent(i)+39)
    const [u,t]=point(end.project(camera))
    leaders+='<path d="M'+x+' '+y+' L'+u+' '+t+'" stroke="'+c+'" stroke-width="4"/><text x="'+u+'" y="'+(t-5)+'" fill="'+c+'" stroke="#0e1520" stroke-width="2" paint-order="stroke" font-size="17" font-weight="bold">'+'XYZ'[i]+'</text>'
   }
   leader(anchorX,anchorY,w*.825,y-70,'#ffbd29')
   leaders+='<rect x="'+(w*.825-6)+'" y="'+(y-90)+'" width="83" height="31" rx="6" fill="#161c21" stroke="#ffbf32"/><text x="'+(w*.825+6)+'" y="'+(y-68)+'" fill="#ffce46" font-weight="bold">'+(rev?'F01':'F-03')+'</text>'
  }
  for(const [b,g,offset] of labels){
   const v=g.position.clone().add(offset).project(camera)
   b.style.left=(1+v.x)*50+'%';b.style.top=(1-v.y)*50+'%'
   b.hidden=(isCell&&g.userData.id!=null&&g.userData.id!==focus&&a.scale<1.3)||v.z>1||v.z<0||a.scale>1.8&&g.userData.id!==focus
   if(b.hidden)continue
   let x=Math.max(b.offsetWidth/2+4,Math.min(w-b.offsetWidth/2-4,(1+v.x)*w/2))
   let y=(1-v.y)*h/2
   if(y<0||y>h||Math.abs(v.x)>1){b.hidden=true;continue}
   const [tx,ty]=[x,y]
   const id=g.userData.id
   if(isCell&&b.textContent==='CMM'&&a.scale<1.4){
    x+=105;y+=88
    leader(tx,ty+62,x,y-18,'#91dcff')
   }
   if(isCell&&g===robotView){
    x-=102;y+=66
    leader(tx,ty-52,x,y-18,'#64caff')
   }
   if(!isCell&&a.scale<=1.8){
    x=id===18?w*.84:id===16||id===4&&!rev?w*.16:w*.17
    if(id===18)y-=22
    if(id===16||id===4&&!rev)y-=60
    if(id===(rev?0:1))y+=64
   }else if(isCell&&id!=null&&g.position.y< -95)y+=69
   else if(isCell&&id!=null){x-=95;y-=30}
   x=Math.min(w-b.offsetWidth/2-6,Math.max(b.offsetWidth/2+6,x))
   y=Math.max(46,Math.min(h-54,y))
   if(w>500&&isCell&&x>w-220&&y<110)y=116
   for(const dy of [0,-41,41,-82,82,-123,123]){
    if(y+dy>=42&&y+dy<=h-48&&!occupied.some(([u,t,l])=>Math.abs(x-u)<(b.offsetWidth+l)/2+5&&Math.abs(y+dy-t)<39)){y+=dy;break}
   }
   y=Math.min(h-48,y)
   if(id!=null&&a.scale<=1.8)leader(tx,ty+10,x,y-19,id===focus?'#ffb331':'#b5deff')
   occupied.push([x,y,b.offsetWidth]);b.style.left=x+'px';b.style.top=y+'px'
  }
  overlay.innerHTML=leaders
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
  dragging=true;movement+=Math.abs(e.movementX)+Math.abs(e.movementY)
  if(a.pan||e.shiftKey){a.x-=e.movementX;a.y-=e.movementY}
  else{a.yaw-=e.movementX*.009;a.pitch=Math.max(-1.52,Math.min(1.52,a.pitch+e.movementY*.009))}
  draw()
 }
 canvas.onpointerup=e=>{
  if(dragging){dragging=false;draw()}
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
   if(a.travel)mModal('參考行程 · 待原廠核對','<p>ROS-Industrial · KUKA KR 120 R2500 pro · A1–A6 · 675 / 350 / 1150 / 1000 / 215 mm</p>'+mtable([['KR 120','min (°)','max (°)','°/s'],...jointData.map((row,j)=>['A'+(j+1),...row])])+mtable([['參考機型','X / Y / Z（mm）'],...stationTravel.map(([m,...dims])=>[m,dims.join(' × ')])])+'<p>藍框以每場景單位 25 mm 顯示測試範圍。機殼、機械手臂及工件為示意比例，不能用來判斷碰撞或可達性。再次按尺規可關閉。</p>')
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
 views.push(()=>{ro.disconnect();buffer.dispose();pass.geometry.dispose();pass.material.dispose();scene.traverse(o=>{o.shadow?.dispose();o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});renderer.dispose();renderer.forceContextLoss()})
}
