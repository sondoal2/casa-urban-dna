/* The 3D of the atlas (28.11.2026, her brief), in our language: nothing outside the 1:10 000 district square; the context grey,
   very muted and transparent; the karyan square (the 1:2000 sheet) in calm tones on lighter ground; the 5 817 tin houses in
   translucent yellow; her buildings solid; trees of five kinds with drawn leaves and their shadows; pitches with grain; the ground
   from FABDEM with 2 m contours (relief x2). Data: data/scene3d.json (prep/scene3d.py), frame metres. Three.js r160 (import map).
   Built in the background once the map is in, so the button opens it at once. */
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const L=(ar,en)=>window.Locale&&(Locale.language==='ar'||Locale.language==='he')?ar:en;
const EX=2;                                   // relief exaggeration (heights of things stay true)
const COL={bg:0x3a3936,ground:0x4a4945,karyan:0x7a766e,ctx:0x9a9994,bld:0xd2cfc6,house:0xffc20e,pitch:0xb3a68c,trunk:0x6a6158};
const TREE={ficus:{tint:0xb9c9a4,cards:120,shape:'round'},jacaranda:{tint:0xc9b8e6,cards:80,shape:'umbrella'},olive:{tint:0xd0d4c6,cards:55,shape:'low'},eucalyptus:{tint:0xbcc9b0,cards:80,shape:'tall'},palm:{tint:0xd2d4b0}};
let S=null,ready=false,building=false,R=null,scene,camera,ctrl,cv,ui,G,zmin,cx,cy,animT=null,need=true;
const undeltaF=(d)=>{const o=[];let x=0,y=0;for(let i=0;i<d.length;i+=2){x+=d[i];y+=d[i+1];o.push([x/10,y/10])}return o};
const P=(fx,fy)=>[fx-cx,-(fy-cy)];                       // frame metres -> scene x, z
function groundAt(fx,fy){const g=G,c=Math.min(Math.max((fx-g.x0)/g.step,0),g.nx-1.001),r=Math.min(Math.max((fy-g.y0)/g.step,0),g.ny-1.001),i=r|0,j=c|0,fr=r-i,fc=c-j,h=(a,b)=>g.h[a*g.nx+b]/10;
 return h(i,j)*(1-fr)*(1-fc)+h(i,j+1)*(1-fr)*fc+h(i+1,j)*fr*(1-fc)+h(i+1,j+1)*fr*fc}
const Y=(z)=>(z-zmin)*EX;                                  // ground level (m) -> scene y
function grainTexture(base,amp,size=256){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d'),im=g.createImageData(size,size),b={r:((base>>16)&255)/255,g:((base>>8)&255)/255,b:(base&255)/255};   /* sRGB as written, not the linear THREE.Color */
 for(let i=0;i<size*size;i++){const n=(Math.random()-.5)*amp;im.data[i*4]=Math.max(0,Math.min(255,b.r*255+n));im.data[i*4+1]=Math.max(0,Math.min(255,b.g*255+n));im.data[i*4+2]=Math.max(0,Math.min(255,b.b*255+n));im.data[i*4+3]=255}
 g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t}
// a card of drawn leaves (her references: small scribbled leaves, an ink edge, white inside)
function leafTexture(){const n=128,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.lineWidth=1.1;g.strokeStyle='rgba(40,40,36,.55)';g.fillStyle='#f7f6f1';
 for(let k=0;k<26;k++){const x=16+Math.random()*96,y=16+Math.random()*96,r=4+Math.random()*7,a=Math.random()*Math.PI;g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.ellipse(0,0,r,r*.55,0,0,Math.PI*2);g.fill();g.stroke();g.beginPath();g.moveTo(-r*.8,0);g.lineTo(r*.8,0);g.stroke();g.restore()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function frondTexture(){const w=64,h=256,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.strokeStyle='rgba(30,30,28,.9)';g.lineWidth=2;g.beginPath();g.moveTo(w/2,h);g.lineTo(w/2,4);g.stroke();g.lineWidth=1.4;
 for(let y=10;y<h-8;y+=7){const s=(1-y/h)*0.2+.8,l=(w/2-3)*Math.sin(Math.PI*y/h)*s;g.beginPath();g.moveTo(w/2,y);g.lineTo(w/2-l,y+10);g.moveTo(w/2,y);g.lineTo(w/2+l,y+10);g.stroke()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
// prisms (walls + roof) merged into one geometry per kind
function prisms(list,lift=0){const pos=[],nor=[];const push=(a,b,c)=>{for(const v of [a,b,c])pos.push(...v);const u=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),w=new THREE.Vector3(...c).sub(new THREE.Vector3(...a)),n=u.cross(w).normalize();for(let k=0;k<3;k++)nor.push(n.x,n.y,n.z)};
 for(const o of list){let r=undeltaF(o.r);if(THREE.ShapeUtils.isClockWise(r.map(p=>new THREE.Vector2(p[0],p[1]))))r=r.reverse();const y0=Y(o.z/10)+lift,y1=y0+o.h/10,v=r.map(p=>P(p[0],p[1]));
  for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length];push([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]]);push([a[0],y0,a[1]],[b[0],y1,b[1]],[a[0],y1,a[1]])}
  const tri=THREE.ShapeUtils.triangulateShape(r.map(p=>new THREE.Vector2(p[0],p[1])),[]);for(const [i,j,k] of tri)push([v[i][0],y1,v[i][1]],[v[j][0],y1,v[j][1]],[v[k][0],y1,v[k][1]])}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));return g}
const tick=()=>new Promise(r=>setTimeout(r,0));
async function build(){if(ready||building)return;building=true;
 S=await fetch('data/scene3d.json?v=1').then(r=>r.json());G=S.grid;zmin=Math.min(...G.h)/10;const K=S.frames.karyan.frame;cx=(K[0][0]+K[2][0])/2;cy=(K[0][1]+K[2][1])/2;
 cv=document.createElement('canvas');cv.className='v3dCanvas';
 R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.outputColorSpace=THREE.SRGBColorSpace;
 scene=new THREE.Scene();scene.background=new THREE.Color(COL.bg);scene.fog=new THREE.Fog(COL.bg,2600,6200);
 camera=new THREE.PerspectiveCamera(34,1,2,20000);
 scene.add(new THREE.HemisphereLight(0xe6e4dc,0x3a3936,.5));
 const sun=new THREE.DirectionalLight(0xfff4e2,2.6);const az=THREE.MathUtils.degToRad(225+33.3),alt=THREE.MathUtils.degToRad(36);   // afternoon sun from the south-west (frame turned 33.3 deg)
 sun.position.set(Math.sin(az)*Math.cos(alt)*1500,Math.sin(alt)*1500,-Math.cos(az)*Math.cos(alt)*1500);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);
 Object.assign(sun.shadow.camera,{left:-700,right:700,top:520,bottom:-520,near:100,far:4000});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0004;sun.shadow.normalBias=.6;scene.add(sun);scene.add(sun.target);
 await tick();
 // ground: the district square, lighter and calmer inside the karyan square
 {const pos=[],col=[],idx=[],c0=new THREE.Color(COL.ground),c1=new THREE.Color(COL.karyan),inK=(fx,fy)=>fx>=K[0][0]&&fx<=K[2][0]&&fy>=K[0][1]&&fy<=K[2][1];
  for(let j=0;j<G.ny;j++)for(let i=0;i<G.nx;i++){const fx=G.x0+i*G.step,fy=G.y0+j*G.step,[x,z]=P(fx,fy);pos.push(x,Y(G.h[j*G.nx+i]/10),z);const c=inK(fx,fy)?c1:c0;col.push(c.r,c.g,c.b)}
  for(let j=0;j<G.ny-1;j++)for(let i=0;i<G.nx-1;i++){const a=j*G.nx+i,b=a+1,c=a+G.nx,d=c+1;idx.push(a,b,c,b,d,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));m.receiveShadow=true;scene.add(m)}
 // the karyan square, finer: a 5 m ground patch so the shadows of trees and houses land on true relief
 {const st=5,x0=K[0][0],y0=K[0][1],nx=Math.round((K[2][0]-x0)/st)+1,ny=Math.round((K[2][1]-y0)/st)+1,pos=[],idx=[];
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const fx=x0+i*st,fy=y0+j*st,[x,z]=P(fx,fy);pos.push(x,Y(groundAt(fx,fy))+1.0,z)}
  for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+1,c=a+nx,d=c+1;idx.push(a,b,c,b,d,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  const t=grainTexture(COL.karyan,26);t.repeat.set(nx/6,ny/6);const uv=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)uv.push(i/(nx-1),j/(ny-1));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:t,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.receiveShadow=true;scene.add(m)}
 await tick();
 // contours every 2 m
 {const pos=[];for(const c of S.contours){for(let i=0;i<c.p.length-1;i++){const a=P(...c.p[i]),b=P(...c.p[i+1]),y=Y(c.z)+.4;pos.push(a[0],y,a[1],b[0],y,b[1])}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));scene.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.13})))}
 // the frames of the five scales on the ground
 for(const [k,dash] of [['district',[18,12]],['karyan',[10,6]],['s1000',[6,5]],['s250',[3,3]]]){const f=S.frames[k].frame,pts=[...f,f[0]].map(p=>{const [x,z]=P(p[0],p[1]);return new THREE.Vector3(x,Y(groundAt(p[0],p[1]))+1,z)});
  const g=new THREE.BufferGeometry().setFromPoints(pts),l=new THREE.Line(g,new THREE.LineDashedMaterial({color:0xffffff,dashSize:dash[0],gapSize:dash[1],transparent:true,opacity:k==='district'?.35:.7}));l.computeLineDistances();scene.add(l)}
 await tick();
 // context: grey, very muted, transparent; no shadows
 {const m=new THREE.Mesh(prisms(S.context),new THREE.MeshLambertMaterial({color:COL.ctx,transparent:true,opacity:.26,depthWrite:false,side:THREE.DoubleSide}));scene.add(m)}
 await tick();
 {const m=new THREE.Mesh(prisms(S.buildings),new THREE.MeshLambertMaterial({color:COL.bld,side:THREE.DoubleSide}));m.castShadow=m.receiveShadow=true;scene.add(m)}
 await tick();
 {const m=new THREE.Mesh(prisms(S.houses,.05),new THREE.MeshLambertMaterial({color:COL.house,transparent:true,opacity:.36,depthWrite:false,side:THREE.DoubleSide}));m.castShadow=true;m.receiveShadow=true;scene.add(m)}
 await tick();
 // pitches: earth with grain
 {const t=grainTexture(COL.pitch,70);const mat=new THREE.MeshLambertMaterial({map:t});
  for(const p of S.pitches){const r=undeltaF(p.r),sh=new THREE.Shape(r.map(q=>{const [x,z]=P(q[0],q[1]);return new THREE.Vector2(x,-z)}));const g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);
   const uv=g.attributes.position;const u=[];for(let i=0;i<uv.count;i++)u.push(uv.getX(i)/18,uv.getZ(i)/18);g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));const m=new THREE.Mesh(g,mat);m.position.y=Y(p.z/10)+1.25;   /* above the lifted karyan ground patch */m.receiveShadow=true;scene.add(m)}}
 // pavements: her lines, white, light
 {const pos=[];for(const e of S.pav){const r=undeltaF(e);for(let i=0;i<r.length-1;i++){const a=r[i],b=r[i+1],[x1,z1]=P(a[0],a[1]),[x2,z2]=P(b[0],b[1]);pos.push(x1,Y(groundAt(a[0],a[1]))+1.3,z1,x2,Y(groundAt(b[0],b[1]))+1.3,z2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));scene.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.45})))}
 await tick();
 // trees: trunks, crowns of leaf cards (alpha-tested, so the shadows are dappled), palms with fronds
 {const leaf=leafTexture(),frond=frondTexture(),dummy=new THREE.Object3D(),rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
  const trunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(.16,.26,1,6).translate(0,.5,0),new THREE.MeshLambertMaterial({color:COL.trunk}),S.trees.length);trunks.castShadow=true;
  const byKind={};for(const t of S.trees)(byKind[t[3]]??=[]).push(t);let ti=0;
  for(const t of S.trees){const [fx,fy,z,kind,h]=t,[x,zz]=P(fx,fy),base=Y(z),th=kind==='palm'?h*.94:kind==='eucalyptus'?h*.45:h*.38,w=kind==='palm'?1.3:1+h/14;
   dummy.position.set(x,base,zz);dummy.rotation.set(0,0,0);dummy.scale.set(w,th,w);dummy.updateMatrix();trunks.setMatrixAt(ti++,dummy.matrix)}
  trunks.frustumCulled=false;scene.add(trunks);   /* instanced: the bounding sphere is the one card at the origin, so culling would hide trees off-centre */
  for(const [kind,list] of Object.entries(byKind)){const spec=TREE[kind];
   if(kind==='palm'){const n=list.length*14,fr=new THREE.InstancedMesh(new THREE.PlaneGeometry(1.7,6.2).translate(0,3.1,0),new THREE.MeshLambertMaterial({map:frond,alphaTest:.45,side:THREE.DoubleSide,color:spec.tint}),n);
     fr.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:frond,alphaTest:.45});fr.castShadow=true;let k=0;
     for(const t of list){const [fx,fy,z,,h]=t,[x,zz]=P(fx,fy),top=Y(z)+h*.94;for(let i=0;i<14;i++){const a=i/14*Math.PI*2+rnd()*.3;dummy.position.set(x,top,zz);dummy.rotation.set(0,0,0);dummy.rotateY(a);dummy.rotateX(-(.9+rnd()*.6));dummy.scale.setScalar(.8+rnd()*.4);dummy.updateMatrix();fr.setMatrixAt(k++,dummy.matrix)}}
     fr.frustumCulled=false;scene.add(fr);continue}
   const n=list.length*spec.cards,cards=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshLambertMaterial({map:leaf,alphaTest:.5,side:THREE.DoubleSide,color:spec.tint}),n);
   cards.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:leaf,alphaTest:.5});cards.castShadow=true;cards.receiveShadow=true;let k=0;
   for(const t of list){const [fx,fy,z,,h]=t,[x,zz]=P(fx,fy),base=Y(z);
    const sh=spec.shape==='round'?{r:h*.42,ry:h*.36,cy:h*.62}:spec.shape==='umbrella'?{r:h*.55,ry:h*.22,cy:h*.7}:spec.shape==='low'?{r:h*.45,ry:h*.32,cy:h*.55}:{r:h*.22,ry:h*.38,cy:h*.66};
    for(let i=0;i<spec.cards;i++){let u,v,w;do{u=rnd()*2-1;v=rnd()*2-1;w=rnd()*2-1}while(u*u+v*v+w*w>1);
     dummy.position.set(x+u*sh.r,base+sh.cy+v*sh.ry,zz+w*sh.r);dummy.rotation.set(rnd()*Math.PI,rnd()*Math.PI,rnd()*Math.PI);dummy.scale.setScalar(1.8+rnd()*1.8);dummy.updateMatrix();cards.setMatrixAt(k++,dummy.matrix)}}
   cards.frustumCulled=false;scene.add(cards)}}
 ready=true;building=false;need=true}
function size(){if(!R||!cv.parentNode)return;const w=cv.parentNode.clientWidth,h=cv.parentNode.clientHeight;R.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();need=true}
function loop(){if(!ui||ui.hidden)return;requestAnimationFrame(loop);const changed=ctrl.update();if(animT)stepAnim();if(changed||need||animT){R.render(scene,camera);need=false}}
// the camera never leaves the district square
function clampTarget(){const f=S.frames.district.frame,[ax,az]=P(f[0][0],f[0][1]),[bx,bz]=P(f[2][0],f[2][1]),t=ctrl.target;t.x=Math.min(Math.max(t.x,Math.min(ax,bx)),Math.max(ax,bx));t.z=Math.min(Math.max(t.z,Math.min(az,bz)),Math.max(az,bz))}
function view(key,instant){const f=S.frames[key].frame,w=Math.abs(f[2][0]-f[0][0]),h=Math.abs(f[2][1]-f[0][1]),mx=(f[0][0]+f[2][0])/2,my=(f[0][1]+f[2][1])/2,[x,z]=P(mx,my),gy=Y(groundAt(mx,my));
 const d=Math.max(w,h*1.4)*1.05,to={t:new THREE.Vector3(x,gy,z),p:new THREE.Vector3(x-d*.42,gy+d*.62,z+d*.78)};
 if(instant){ctrl.target.copy(to.t);camera.position.copy(to.p);need=true;return}animT={t0:performance.now(),T:1600,ft:ctrl.target.clone(),fp:camera.position.clone(),to}}
function stepAnim(){const a=animT,t=Math.min(1,(performance.now()-a.t0)/a.T),e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;ctrl.target.lerpVectors(a.ft,a.to.t,e);camera.position.lerpVectors(a.fp,a.to.p,e);need=true;if(t>=1)animT=null}
async function open(){if(!ui){ui=document.createElement('section');ui.id='view3d';document.body.appendChild(ui)}ui.hidden=false;ui.innerHTML=`<div class="v3dWait">${L('يبني المشهد…','building the scene…')}</div>`;
 await build();ui.innerHTML='';ui.appendChild(cv);
 const bar=document.createElement('div');bar.className='v3dBar';
 bar.innerHTML=`<span class="v3dT">${L('الرحامنة · 3D','Er-Rhamna · 3D')}</span>`+[['district',L('المقاطعة 1:10 000','district 1:10 000')],['karyan',L('الكاريان 1:2 000','karyan 1:2 000')],['s1000',L('المصالح 1:1 000','interests 1:1 000')],['s250','1:250']].map(([k,t])=>`<button data-v="${k}">${t}</button>`).join('')+
  `<span class="v3dSrc" dir="ltr">FABDEM ×${EX} · OSM + Microsoft + GBA · ${L('تراسينج الاستديو','studio tracing')} · ${L('أنواع الشجر افتراض','tree kinds assumed')}</span><button class="v3dX" aria-label="close">×</button>`;
 ui.appendChild(bar);bar.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>view(b.dataset.v));bar.querySelector('.v3dX').onclick=close;
 if(!ctrl){ctrl=new OrbitControls(camera,cv);ctrl.enableDamping=true;ctrl.dampingFactor=.08;ctrl.maxPolarAngle=THREE.MathUtils.degToRad(84);ctrl.minDistance=40;ctrl.maxDistance=5200;ctrl.addEventListener('change',()=>{clampTarget();need=true});view('karyan',true)}
 size();addEventListener('resize',size);loop()}
function close(){if(ui)ui.hidden=true;removeEventListener('resize',size)}
addEventListener('keydown',e=>{if(e.key==='Escape'&&ui&&!ui.hidden)close()});
// build in the background once the map is in (preload, never at the click)
(function wait(){if(!window.DNA?.ready){setTimeout(wait,1000);return}setTimeout(()=>(window.requestIdleCallback||setTimeout)(()=>build().catch(e=>console.warn('3D',e)),{timeout:8000}),6000)})();
// the header strip "3D"
(function mount(){const a=document.getElementById('scaleLadder');if(!a){setTimeout(mount,500);return}if(document.getElementById('go3d'))return;const b=document.createElement('button');b.id='go3d';b.type='button';b.innerHTML='<b>3D</b><small dir="ltr">1:10 000</small>';b.onclick=open;a.appendChild(b);new MutationObserver(()=>{if(!document.getElementById('go3d'))a.appendChild(b)}).observe(a,{childList:true})})();
window.View3D={open,close,get ready(){return ready},get debug(){return{scene,camera,ctrl,R,view}}};
