/* The 3D of the atlas, second version (28.11.2026, after her critique of v1: colours bad, beige, "Minecraft", zoom bad, the context
   as a Rhino ghost, heights x3 / x6, lamps, dirt roads, the car roads as surfaces, the pavements from Rhino, no lines outside the
   1:2000 square). Read as her physical model on the site's matte black table:
   - the district (1:10 000 square): plain grey ground that shows its relief by light, the city as a Rhino ghost (edges and a breath
     of surface; GBA heights);
   - the karyan square (1:2 000, the model frame): one drawn ground (asphalt carriageways, blocks with their pavements, medians,
     dirt roads, pitches, open soil; 2.2 streets + her plan), its 2 m contours, her buildings white with their edges, the 5 817
     houses in yellow card, matte model trees (an old one here and there), the lamps;
   - every building x1 / x3 / x6 (trees and lamps stay true); relief x2 always.
   Geometry comes ready from prep/scene3d_v2.py (data/scene3d_v2.json + .bin, assets/rhamna_ground.jpg): the page only wraps arrays,
   in the background once the map is in, and warms the GPU, so the button opens at once. Three.js r160 (import map). */
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const L=(ar,en)=>window.Locale&&(Locale.language==='ar'||Locale.language==='he')?ar:en;
let M=null,B=null,tex=null,KH=null,buildP=null,ready=false,R,scene,camera,ctrl,cv,ui,K=1,need=true,anim=null,zoom=null,mid=null,hmid=null;
const stretch=[],tick=()=>new Promise(r=>setTimeout(r,0));
function arr(n){const a=M.arrays[n];if(a.type==='f32')return new Float32Array(B,a.offset,a.length);const i=new Int16Array(B,a.offset,a.length),f=new Float32Array(a.length);for(let k=0;k<a.length;k++)f[k]=i[k]/10;return f}
function geo(pos,base){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));if(base)g.setAttribute('aBase',new THREE.BufferAttribute(base,1));return g}
// heights follow the x1 / x3 / x6 switch: y = base + (y - base) * k; the foot of every wall sinks 2 m so nothing floats on a slope
function stretchable(mat){mat.onBeforeCompile=s=>{s.uniforms.uK={value:K};mat.userData.s=s;s.vertexShader='attribute float aBase;\nuniform float uK;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nif(transformed.y<aBase+.05)transformed.y-=2.;\ntransformed.y=aBase+(transformed.y-aBase)*uK;')};stretch.push(mat);return mat}
const depthOf=()=>stretchable(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}));
function setK(k){K=k;for(const m of stretch)if(m.userData.s)m.userData.s.uniforms.uK.value=k;need=true;ui?.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('on',+b.dataset.k===k))}
function grid(h,[nx,ny,st],x0,y0,lift,withUV,skip){const pos=new Float32Array(nx*ny*3),uv=withUV?new Float32Array(nx*ny*2):null,idx=[],c=M.c;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i;pos[k*3]=x0+i*st-c[0];pos[k*3+1]=(h[k]-M.zmin)*M.ex+lift;pos[k*3+2]=-(y0+j*st-c[1]);if(uv){uv[k*2]=i/(nx-1);uv[k*2+1]=j/(ny-1)}}
 for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){if(skip&&skip(x0+i*st,y0+j*st,st))continue;const a=j*nx+i,b=a+1,d=a+nx,e=d+1;idx.push(a,b,d,b,e,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));if(uv)g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
// ground level of the karyan square in scene y (frame metres in)
function groundY(fx,fy){const [nx,ny,st]=M.kar_grid,k=M.kar,c=Math.min(Math.max((fx-k[0])/st,0),nx-1.001),r=Math.min(Math.max((fy-k[1])/st,0),ny-1.001),i=r|0,j=c|0,a=r-i,b=c-j,h=(p,q)=>KH[p*nx+q];
 return (h(i,j)*(1-a)*(1-b)+h(i,j+1)*(1-a)*b+h(i+1,j)*a*(1-b)+h(i+1,j+1)*a*b-M.zmin)*M.ex+1}
// a dashed line whose dashes run on across its segments
function dashed(pos,o,dash,gap){const g=geo(pos),n=pos.length/3,ld=new Float32Array(n);let s=0;for(let i=0;i<n;i+=2){ld[i]=s;s+=Math.hypot(pos[i*3+3]-pos[i*3],pos[i*3+4]-pos[i*3+1],pos[i*3+5]-pos[i*3+2]);ld[i+1]=s}
 g.setAttribute('lineDistance',new THREE.BufferAttribute(ld,1));return new THREE.LineSegments(g,new THREE.LineDashedMaterial({color:0xffffff,transparent:true,opacity:o,dashSize:dash,gapSize:gap}))}
const build=()=>buildP||(buildP=make().catch(e=>{buildP=null;throw e}));
async function make(){
 [M,B,tex]=await Promise.all([fetch('data/scene3d_v2.json?v=3').then(r=>r.json()),fetch('data/scene3d_v2.bin?v=3').then(r=>r.arrayBuffer()),
  new Promise(res=>new THREE.TextureLoader().load('assets/rhamna_ground.jpg?v=3',t=>res(t),undefined,()=>res(null)))]);
 KH=arr('kar_h');
 cv=document.createElement('canvas');cv.className='v3dCanvas';
 R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.outputColorSpace=THREE.SRGBColorSpace;
 scene=new THREE.Scene();scene.background=new THREE.Color(0x161616);
 camera=new THREE.PerspectiveCamera(32,1,5,20000);
 scene.add(new THREE.HemisphereLight(0xffffff,0x303030,.9));
 const sun=new THREE.DirectionalLight(0xffffff,2.4),az=THREE.MathUtils.degToRad(225+33.3),alt=THREE.MathUtils.degToRad(38);   // afternoon sun from the south-west (frame turned 33.3 deg)
 sun.position.set(Math.sin(az)*Math.cos(alt)*1600,Math.sin(alt)*1600,-Math.cos(az)*Math.cos(alt)*1600);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);
 Object.assign(sun.shadow.camera,{left:-720,right:720,top:540,bottom:-540,near:100,far:4200});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0004;sun.shadow.normalBias=.8;scene.add(sun,sun.target);
 await tick();
 const D=M.dis,Kf=M.kar;
 // the district ground (a hole under the karyan square, which has its own finer ground)
 {const m=new THREE.Mesh(grid(arr('dis_h'),M.dis_grid,D[0],D[1],0,false,(x,y,s)=>x>=Kf[0]&&x+s<=Kf[2]&&y>=Kf[1]&&y+s<=Kf[3]),new THREE.MeshLambertMaterial({color:0x343434}));m.receiveShadow=true;scene.add(m)}
 {if(tex){tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8}const m=new THREE.Mesh(grid(KH,M.kar_grid,Kf[0],Kf[1],1,true),new THREE.MeshLambertMaterial({map:tex,color:tex?0xffffff:0x5f5f5f,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.receiveShadow=true;scene.add(m)}
 scene.add(new THREE.LineSegments(geo(arr('contours')),new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.14})));
 scene.add(dashed(arr('fr_kar'),.6,10,6));
 await tick();
 // the city around: a ghost (Rhino "Ghosted"): its edges, and only a breath of surface
 {const g=geo(arr('ctx'),arr('ctx_base'));g.computeVertexNormals();scene.add(new THREE.Mesh(g,stretchable(new THREE.MeshLambertMaterial({color:0xc4c4c4,transparent:true,opacity:.13,depthWrite:false,side:THREE.DoubleSide}))));
  scene.add(new THREE.LineSegments(geo(arr('ctx_edges'),arr('ctx_ebase')),stretchable(new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.26}))))}
 await tick();
 const kg=new THREE.Group();kg.position.y=1;scene.add(kg);   // everything in the karyan square stands on its ground, lifted 1 m above the district
 // her buildings: white matte, with their edges
 {const g=geo(arr('bld'),arr('bld_base'));g.computeVertexNormals();const m=new THREE.Mesh(g,stretchable(new THREE.MeshLambertMaterial({color:0xf2f1ee,side:THREE.DoubleSide})));m.customDepthMaterial=depthOf();m.castShadow=m.receiveShadow=true;kg.add(m);
  kg.add(new THREE.LineSegments(geo(arr('bld_edges'),arr('bld_ebase')),stretchable(new THREE.LineBasicMaterial({color:0x2a2a2a,transparent:true,opacity:.5}))))}
 await tick();
 // the karyan: yellow card (a little light of its own, so the yellow stays the atlas yellow in shade)
 {const pos=arr('houses'),g=geo(pos,arr('houses_base'));g.computeVertexNormals();const m=new THREE.Mesh(g,stretchable(new THREE.MeshLambertMaterial({color:0xffc20e,emissive:0xffc20e,emissiveIntensity:.1,side:THREE.DoubleSide})));m.customDepthMaterial=depthOf();m.castShadow=m.receiveShadow=true;kg.add(m);
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<pos.length;i+=3){const x=pos[i],z=pos[i+2];if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z}
  const fx=(x0+x1)/2+M.c[0],fy=-(z0+z1)/2+M.c[1];hmid=new THREE.Vector3((x0+x1)/2,groundY(fx,fy),(z0+z1)/2)}
 mid=new THREE.Vector3(0,groundY(M.c[0],M.c[1]),0);
 await tick();
 // trees: matte model trees (a trunk and one to three soft crowns); an old one in twelve is twice the size (prep)
 {const T=arr('trees'),n=T.length/6,o=new THREE.Object3D(),COL=[0x8d9a80,0x9a9c82,0x958ea6,0xa2a796,0x8a9784];   // ficus, palm, jacaranda, olive, eucalyptus
  const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.14,.24,1,7).translate(0,.5,0),new THREE.MeshLambertMaterial({color:0x4f4c49}),n);
  const crownG=new THREE.IcosahedronGeometry(1,2),crowns=COL.map(c=>new THREE.InstancedMesh(crownG,new THREE.MeshLambertMaterial({color:c}),n*3)),cnt=COL.map(()=>0);
  for(let t=0;t<n;t++){const x=T[t*6],y=T[t*6+1],z=T[t*6+2],k=T[t*6+3]|0,h=T[t*6+4],s=T[t*6+5],th=k===1?h*.92:k===4?h*.5:h*.42,w=k===1?1.2:1+h/16;
   o.position.set(x,y-.5,z);o.rotation.set(0,0,0);o.scale.set(w,th+.5,w);o.updateMatrix();trunk.setMatrixAt(t,o.matrix);
   const parts=k===1?[[0,h*.95,0,h*.16,h*.08,h*.16]]:k===4?[[0,h*.62,0,h*.17,h*.3,h*.17],[h*.05,h*.82,-h*.04,h*.12,h*.16,h*.12]]:
    k===2?[[0,h*.72,0,h*.42,h*.2,h*.42],[h*.12,h*.8,h*.06,h*.25,h*.14,h*.25]]:k===3?[[0,h*.6,0,h*.36,h*.28,h*.36]]:
    [[0,h*.62,0,h*.38,h*.32,h*.38],[h*.14,h*.7,-h*.08,h*.26,h*.22,h*.26],[-h*.12,h*.66,h*.1,h*.24,h*.2,h*.24]];
   for(const [dx,dy,dz,sx,sy,sz] of parts){o.position.set(x+dx,y+dy,z+dz);o.rotation.set(0,s*6.28,0);o.scale.set(sx,sy,sz);o.updateMatrix();crowns[k].setMatrixAt(cnt[k]++,o.matrix)}}
  trunk.castShadow=true;trunk.frustumCulled=false;kg.add(trunk);crowns.forEach((c,i)=>{c.count=cnt[i];c.castShadow=c.receiveShadow=true;c.frustumCulled=false;kg.add(c)})}   /* instanced: culling would use the one crown at the origin */
 // lamps: pins along the streets (the 2.2 pattern, every 25 m, assumed)
 {const P=arr('lamps'),n=P.length/3,o=new THREE.Object3D(),pole=new THREE.InstancedMesh(new THREE.CylinderGeometry(.07,.09,7.5,5).translate(0,3.25,0),new THREE.MeshLambertMaterial({color:0xbdbdbd}),n),
   head=new THREE.InstancedMesh(new THREE.SphereGeometry(.42,8,6),new THREE.MeshBasicMaterial({color:0xfff6e0}),n);
  for(let i=0;i<n;i++){o.position.set(P[i*3],P[i*3+1],P[i*3+2]);o.updateMatrix();pole.setMatrixAt(i,o.matrix);o.position.y+=7;o.updateMatrix();head.setMatrixAt(i,o.matrix)}
  pole.frustumCulled=head.frustumCulled=false;pole.castShadow=true;kg.add(pole,head)}
 ready=true;need=true;
 // warm the GPU in the background (programs, shadow pass, buffers, the ground image), so the first open does not stutter
 (window.requestIdleCallback||setTimeout)(()=>{try{camera.position.set(-600,900,1200);camera.lookAt(0,60,0);R.setSize(64,64,false);R.render(scene,camera)}catch(e){}},{timeout:6000})}
function size(){if(!R||!cv.parentNode)return;const w=cv.parentNode.clientWidth,h=cv.parentNode.clientHeight;R.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();need=true}
function loop(){if(!ui||ui.hidden)return;requestAnimationFrame(loop);const ch=ctrl.update();if(anim)step();if(zoom)zoomStep();if(ch||need||anim||zoom){R.render(scene,camera);need=false}}
function clampTarget(){const D=M.dis,c=M.c,t=ctrl.target;t.x=Math.min(Math.max(t.x,D[0]-c[0]),D[2]-c[0]);t.z=Math.min(Math.max(t.z,-(D[3]-c[1])),-(D[1]-c[1]))}
// three views, all on the karyan: the district around it, the karyan sheet, a closer look at the houses (never a trunk, never outside)
function view(k,instant){const c=k==='near'?hmid:mid,d={district:4600,karyan:1350,near:560}[k],dir=new THREE.Vector3(-.42,k==='near'?.45:.62,.9).normalize(),t=c.clone(),p=c.clone().addScaledVector(dir,d);zoom=null;
 if(instant){ctrl.target.copy(t);camera.position.copy(p);need=true;return}anim={t0:performance.now(),T:1500,ft:ctrl.target.clone(),fp:camera.position.clone(),t,p}}
function step(){const a=anim,u=Math.min(1,(performance.now()-a.t0)/a.T),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;ctrl.target.lerpVectors(a.ft,a.t,e);camera.position.lerpVectors(a.fp,a.p,e);need=true;if(u>=1)anim=null}
// the wheel: a smooth glide toward the point under the cursor (like the map), out from the centre
const ray=new THREE.Raycaster(),pl=new THREE.Plane(new THREE.Vector3(0,1,0),0),v2=new THREE.Vector2(),hit=new THREE.Vector3();
function onWheel(e){if(!ready||!ctrl)return;e.preventDefault();e.stopPropagation();anim=null;
 const d=camera.position.distanceTo(ctrl.target),dy=e.deltaMode===1?e.deltaY*33:e.deltaMode===2?e.deltaY*400:e.deltaY,goal=Math.min(ctrl.maxDistance,Math.max(ctrl.minDistance,(zoom?zoom.goal:d)*Math.exp(dy*.0011)));
 let p=ctrl.target.clone();if(dy<0){const r=cv.getBoundingClientRect();v2.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(v2,camera);pl.constant=-ctrl.target.y;if(ray.ray.intersectPlane(pl,hit)&&hit.distanceTo(ctrl.target)<d*1.5)p=hit.clone()}
 zoom={goal,p};need=true}
function zoomStep(){const d=camera.position.distanceTo(ctrl.target),nd=d+(zoom.goal-d)*.16,f=nd/d;camera.position.sub(zoom.p).multiplyScalar(f).add(zoom.p);ctrl.target.sub(zoom.p).multiplyScalar(f).add(zoom.p);clampTarget();if(Math.abs(nd-zoom.goal)<.5)zoom=null;need=true}
async function open(){if(!ui){ui=document.createElement('section');ui.id='view3d';document.body.appendChild(ui);ui.addEventListener('wheel',onWheel,{capture:true,passive:false})}ui.hidden=false;
 if(!ready)ui.innerHTML=`<div class="v3dWait">${L('يبني المشهد…','building the scene…')}</div>`;
 try{await build()}catch(e){console.warn('3D',e);ui.innerHTML=`<div class="v3dWait">${L('تعذّر بناء المشهد','the scene could not be built')}</div>`;return}
 ui.innerHTML='';ui.appendChild(cv);const bar=document.createElement('div');bar.className='v3dBar';
 bar.innerHTML=[['district',L('المقاطعة','district')],['karyan',L('الكاريان','karyan')],['near',L('أقرب','closer')]].map(([k,t])=>`<button data-v="${k}">${t}</button>`).join('')+
  `<span class="v3dSep"></span>`+[1,3,6].map(k=>`<button data-k="${k}" class="${K===k?'on':''}" dir="ltr">×${k}</button>`).join('')+
  `<span class="v3dI" title="${M.sources} — ${L('اسحب: تحريك · الزر الأيمن: تدوير · العجلة: تقريب','drag: move · right-drag: turn · wheel: zoom')}">i</span><button class="v3dX" aria-label="close">×</button>`;
 ui.appendChild(bar);bar.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>view(b.dataset.v));bar.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>setK(+b.dataset.k));bar.querySelector('.v3dX').onclick=close;
 if(!ctrl){ctrl=new OrbitControls(camera,cv);Object.assign(ctrl,{enableDamping:true,dampingFactor:.08,rotateSpeed:.55,panSpeed:.9,screenSpacePanning:false,minDistance:150,maxDistance:6500,maxPolarAngle:THREE.MathUtils.degToRad(78),
   mouseButtons:{LEFT:THREE.MOUSE.PAN,MIDDLE:THREE.MOUSE.DOLLY,RIGHT:THREE.MOUSE.ROTATE},touches:{ONE:THREE.TOUCH.PAN,TWO:THREE.TOUCH.DOLLY_ROTATE}});   /* like the map and like Rhino: drag moves, right-drag turns */
  ctrl.addEventListener('change',()=>{clampTarget();need=true});view('karyan',true)}
 size();addEventListener('resize',size);loop()}
function close(){if(ui)ui.hidden=true;removeEventListener('resize',size)}
addEventListener('keydown',e=>{if(e.key==='Escape'&&ui&&!ui.hidden)close()});
// fetched and wrapped in the background once the map is in and the page is idle
(function wait(){if(!window.DNA?.ready){setTimeout(wait,1000);return}setTimeout(()=>(window.requestIdleCallback||setTimeout)(()=>build().catch(e=>console.warn('3D',e)),{timeout:9000}),7000)})();
(function mount(){const a=document.getElementById('scaleLadder');if(!a){setTimeout(mount,500);return}if(document.getElementById('go3d'))return;const b=document.createElement('button');b.id='go3d';b.type='button';b.innerHTML='<b>3D</b><small dir="ltr">1:10 000</small>';b.onclick=open;a.appendChild(b);new MutationObserver(()=>{if(!document.getElementById('go3d'))a.appendChild(b)}).observe(a,{childList:true})})();
window.View3D={open,close,setK,get ready(){return ready},get debug(){return{scene,camera,ctrl,R,view,setK}}};
