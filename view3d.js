/* The 3D of the atlas, v3.1 (28.11.2026 night: "take my 3D and play with the graphics and the visual hierarchy, be creative"; references: a site
   block cut out of the ground with labelled contours, and an exploded axonometric on black with dashed projection lines).
   - A MODE of the map: the map flies to the district, the 3D takes exactly the same view from above, fades in, tilts onto the karyan; "2D" back.
   - Hierarchy, brightest first: the karyan as frosted glass with clear white edges (the subject) · the erased as yellow dashed ghosts of their
     walls (never a solid fill: "the solid yellow is ugly") · her buildings white · her blocks grey on a dark base · the square as a solid piece
     with black sides and soft contours · the city around as white street lines and dim volumes, gone near the karyan.
   - Axonometric: the karyan lifts above the map like an exploded drawing, dashed lines down to the void it leaves, the contours numbered on the
     block's edge, a faint isometric grid under the district sheet.
   - Lamps that light: the "butterfly" (a pole opening into a V, two lamps) on the boulevards, the "ר" on the sidewalks; a glow by day,
     light pools on the street at night. No aerial photo, no land use (her calls).
   Data: prep/scene3d_v3.py (her KARYAN - 3D BASE.3dm), prep/district_ground.py (streets). Three.js r160 (import map). */
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {LineSegments2} from 'three/addons/lines/LineSegments2.js';
import {LineSegmentsGeometry} from 'three/addons/lines/LineSegmentsGeometry.js';
import {LineMaterial} from 'three/addons/lines/LineMaterial.js';
window.__THREE=THREE;/* 04.12: freesec.js (the free section) builds its rays with the same THREE */
const L=(ar,en)=>window.Locale?Locale.L(ar,en):ar;
const GROUND=(new URLSearchParams(location.search).get('ground')||'R').toUpperCase().replace(/[^A-ER]/g,'')||'R';   // the ground texture (prep/ground_texture.py): R = her reference, crisp white roads
const FOV=32,DEG=Math.PI/180,C33=Math.cos(33.3*DEG),S33=Math.sin(33.3*DEG),EXH=420;
let M=null,B=null,KH=null,buildP=null,ready=false,R,scene,camP,camO,cam,ctrl,cv,ui,bar,legend,need=true,anim=null,zoomS=null,mid=null,hmid=null;
let night=false,axo=false,active=false,hemi,sun,model,glass,glassEdge,ctxMat,iso,foot,corners,labels,headMat,haloMat,poolMat,disGeo,disInner=[],base0=0;
let nightEdge=null,fatMats=[],labelsPainted=false;
let pitG=null,schTrees=[],stepK=0,pitOff=false,stepCap=null,stepKeys=false,HG=null,XG=null,xpOn=false,xpA=0,xpGoal=0,sqBase=0,sqGroundSolid=[],progOn=false,progSel=null,PG=null,PV={},schemeKind='res',GI=null,invP=null,blvG=null,gndGeo=null,groundMesh=null,conLines=null,sqBlock=null,skyKeep=null,scheme=null,schemeOn=false,schemeLater=false,SC=null,laterG=null,todayObjs=[],schemeP=null,scOutline=null,scCorners=null,invUI=null;
const SCH_LIFT=170,PARTY_LIFT=200;let liftH=SCH_LIFT,lifeG=null;
let ex=0,exGoal=0,cityK=-1,sky=0x141414;
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),tick=()=>sleep(0),ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
function arr(n){const a=M.arrays[n];if(a.type==='f32')return new Float32Array(B,a.offset,a.length);const i=new Int16Array(B,a.offset,a.length),f=new Float32Array(a.length);for(let k=0;k<a.length;k++)f[k]=i[k]/10;return f}
function geo(pos){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.computeVertexNormals();return g}
function lines(pos,mat){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));const l=new THREE.LineSegments(g,mat);if(mat.isLineDashedMaterial)l.computeLineDistances();return l}
function grid(h,[nx,ny,st],x0,y0,uv,skip){const pos=new Float32Array(nx*ny*3),u=uv?new Float32Array(nx*ny*2):null,idx=[],c=M.c;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i;pos[k*3]=x0+i*st-c[0];pos[k*3+1]=h[k]-M.zmin;pos[k*3+2]=-(y0+j*st-c[1]);if(u){u[k*2]=i/(nx-1);u[k*2+1]=j/(ny-1)}}
 for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){if(skip&&skip(x0+i*st,y0+j*st,st))continue;const a=j*nx+i,b=a+1,d=a+nx,e=d+1;idx.push(a,b,d,b,e,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));if(u)g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setIndex(idx);g.computeVertexNormals();return g}
function groundY(fx,fy){const [nx,ny,st]=M.kar_grid,k=M.kar;if(fx<k[0]||fx>k[2]||fy<k[1]||fy>k[3])return 0;const c=Math.min((fx-k[0])/st,nx-1.001),r=Math.min((fy-k[1])/st,ny-1.001),i=r|0,j=c|0,a=r-i,b=c-j,h=(p,q)=>KH[p*nx+q];
 return h(i,j)*(1-a)*(1-b)+h(i,j+1)*(1-a)*b+h(i+1,j)*a*(1-b)+h(i+1,j+1)*a*b-M.zmin}
// the square's sides: black, from its edge down below the lowest ground, so it reads as a block cut out of the earth
function skirt(){const [nx,ny,st]=M.kar_grid,K=M.kar,c=M.c;let lo=1e9;for(const v of KH)lo=Math.min(lo,v);base0=lo-M.zmin-26;const pos=[],uv=[];let run=0;
 const P=(i,j)=>[K[0]+i*st-c[0],KH[j*nx+i]-M.zmin,-(K[1]+j*st-c[1])];
 const edge=[];for(let i=0;i<nx;i++)edge.push(P(i,0));for(let j=1;j<ny;j++)edge.push(P(nx-1,j));for(let i=nx-2;i>=0;i--)edge.push(P(i,ny-1));for(let j=ny-2;j>=0;j--)edge.push(P(0,j));
 for(let k=0;k<edge.length-1;k++){const a=edge[k],b=edge[k+1],L=Math.hypot(b[0]-a[0],b[2]-a[2]),u0=run/60,u1=(run+L)/60,v=y=>(y-base0)/34;run+=L;
  pos.push(a[0],a[1],a[2],a[0],base0,a[2],b[0],b[1],b[2],b[0],b[1],b[2],a[0],base0,a[2],b[0],base0,b[2]);uv.push(u0,v(a[1]),u0,0,u1,v(b[1]),u1,v(b[1]),u0,0,u1,0)}
 const K2=[[K[0],K[1]],[K[2],K[1]],[K[2],K[3]],[K[0],K[3]]].map(([x,y])=>[x-c[0],base0,-(y-c[1])]);pos.push(...K2[0],...K2[2],...K2[1],...K2[0],...K2[3],...K2[2]);uv.push(0,0,0,0,0,0,0,0,0,0,0,0);   // its underside
 const g=geo(new Float32Array(pos));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.userData.edge=edge;return g}
// the earth of the cut faces: dark strata, uneven, with grain (a block cut out of the ground, not an extrusion: her call 28.11)
// the green plot (her 28.11): grass seen from above, a fine stipple in greys; no colour (only the yellow has one)
function grassTexture(){const w=256,c=document.createElement('canvas');c.width=c.height=w;const g=c.getContext('2d');g.fillStyle='#74746f';g.fillRect(0,0,w,w);
 for(let i=0;i<5200;i++){const v=Math.random()<.5?88+Math.random()*40:52+Math.random()*26;g.fillStyle=`rgb(${v|0},${v|0},${(v-3)|0})`;g.fillRect(Math.random()*w,Math.random()*w,1+Math.random()*1.4,1+Math.random()*1.4)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
function earthTexture(){const w=512,h=256,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#1b1b1b';g.fillRect(0,0,w,h);
 let y=0;while(y<h){const t=6+Math.random()*22,v=20+Math.floor(Math.random()*16);g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();g.moveTo(0,y);for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x/37+y)*2.2);for(let x=w;x>=0;x-=16)g.lineTo(x,y+t+Math.sin(x/29+y)*2.2);g.closePath();g.fill();y+=t}
 const im=g.getImageData(0,0,w,h);for(let i=0;i<im.data.length;i+=4){const n=(Math.random()-.5)*26;im.data[i]+=n;im.data[i+1]+=n;im.data[i+2]+=n}g.putImageData(im,0,0);
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t}
function leafTexture(){const n=128,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.lineWidth=1.1;g.strokeStyle='rgba(40,40,36,.5)';g.fillStyle='#f6f5f0';
 for(let k=0;k<26;k++){const x=16+Math.random()*96,y=16+Math.random()*96,r=4+Math.random()*7,a=Math.random()*Math.PI;g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.ellipse(0,0,r,r*.55,0,0,Math.PI*2);g.fill();g.stroke();g.beginPath();g.moveTo(-r*.8,0);g.lineTo(r*.8,0);g.stroke();g.restore()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
function frondTexture(){const w=64,h=256,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.strokeStyle='rgba(30,32,28,.9)';g.lineWidth=2;g.beginPath();g.moveTo(w/2,h);g.lineTo(w/2,4);g.stroke();g.lineWidth=1.4;
 for(let y=10;y<h-8;y+=7){const l=(w/2-3)*Math.sin(Math.PI*y/h);g.beginPath();g.moveTo(w/2,y);g.lineTo(w/2-l,y+10);g.moveTo(w/2,y);g.lineTo(w/2+l,y+10);g.stroke()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function glowTexture(){const n=128,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),r=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);
 r.addColorStop(0,'rgba(255,252,245,1)');r.addColorStop(.3,'rgba(255,250,240,.5)');r.addColorStop(1,'rgba(255,250,240,0)');g.fillStyle=r;g.fillRect(0,0,n,n);return new THREE.CanvasTexture(c)}
function label(text){const s=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,opacity:.92,depthWrite:false,depthTest:false}));s.renderOrder=10;s.userData.text=text;paintLabel(s);return s}
function paintLabel(s){const k=4,H=30,f=`400 ${24*k}px Arial,Helvetica,sans-serif`,c=document.createElement('canvas'),g=c.getContext('2d');g.font=f;const w=Math.ceil(g.measureText(s.userData.text).width)+8*k;c.width=w;c.height=32*k;
 g.font=f;g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(s.userData.text,w/2,17*k);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(s.material.map)s.material.map.dispose();s.material.map=t;s.material.needsUpdate=true;s.scale.set(H*w/c.height,H,1)}
// a line with a width in pixels (LineSegments2): the numbered contours and the night outline
function fat(pos,{linewidth=1.5,opacity=1,color=0xffffff}={}){const g=new LineSegmentsGeometry();g.setPositions(pos);const m=new LineMaterial({color,linewidth,transparent:true,opacity,depthWrite:false});
 m.resolution.set(innerWidth,innerHeight);fatMats.push(m);return new LineSegments2(g,m)}
const build=()=>buildP||(buildP=make().catch(e=>{buildP=null;throw e}));
async function make(){
 [M,B]=await Promise.all([fetch('data/scene3d_v3.json?v=4').then(r=>r.json()),fetch('data/scene3d_v3.bin?v=4').then(r=>r.arrayBuffer())]);
 KH=arr('kar_h');
 cv=document.createElement('canvas');cv.className='v3dCanvas';
 R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.localClippingEnabled=true;R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.outputColorSpace=THREE.SRGBColorSpace;
 scene=new THREE.Scene();scene.background=new THREE.Color(sky);
 camP=new THREE.PerspectiveCamera(FOV,1,2,40000);camO=new THREE.OrthographicCamera(-1,1,1,-1,-20000,40000);cam=camP;
 hemi=new THREE.HemisphereLight(0xffffff,0x262626,1);scene.add(hemi);
 sun=new THREE.DirectionalLight(0xffffff,2.3);const az=(225+33.3)*DEG,al=38*DEG;sun.position.set(Math.sin(az)*Math.cos(al)*1600,Math.sin(al)*1600,-Math.cos(az)*Math.cos(al)*1600);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);
 Object.assign(sun.shadow.camera,{left:-760,right:760,top:620,bottom:-620,near:100,far:4400});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0004;sun.shadow.normalBias=.6;scene.add(sun,sun.target);
 await tick();
 const D=M.dis,K=M.kar,c=M.c,add=(p,g,m,cast,recv)=>{const o=new THREE.Mesh(g,m);o.castShadow=!!cast;o.receiveShadow=!!recv;p.add(o);return o};
 // ONE language for the whole model, a daytime model (her call 28.11: "night is nice but the idea is not night; the whole 3D in the same
 // language, only outside the boundary DIM"): the district is the same ground and the same white volumes as the square, at about half the light
 {disGeo=grid(arr('dis_h'),M.dis_grid,D[0],D[1],true,(x,y,s)=>x>=K[0]&&x+s<=K[2]&&y>=K[1]&&y+s<=K[3]);const p=disGeo.attributes.position;
  for(let i=0;i<p.count;i++){const fx=p.getX(i)+c[0],fy=-p.getZ(i)+c[1];if(fx>K[0]-1&&fx<K[2]+1&&fy>K[1]-1&&fy<K[3]+1)disInner.push(i,p.getY(i))}sink(1);
  add(scene,disGeo,new THREE.MeshLambertMaterial({color:0x323231}),0,1)}
 ctxMat=new THREE.MeshLambertMaterial({color:0x262626,transparent:true,opacity:1});add(scene,geo(arr('ctx')),ctxMat,0,1);
 // axonometric only: a faint isometric grid under the sheet, the karyan's footprint dashed on it, and the dashed lines up to the lifted block
 iso=new THREE.GridHelper(16000,320,0xffffff,0xffffff);iso.material.transparent=true;iso.material.opacity=0;iso.material.depthWrite=false;iso.position.y=-3;iso.rotation.y=0;scene.add(iso);
 foot=lines(arr('fr_kar'),new THREE.LineDashedMaterial({color:0xffffff,transparent:true,opacity:0,dashSize:14,gapSize:9}));scene.add(foot);
 {const pos=new Float32Array(24);corners=lines(pos,new THREE.LineDashedMaterial({color:0xffffff,transparent:true,opacity:0,dashSize:8,gapSize:6}));scene.add(corners)}
 await tick();
 // the karyan square, a block that can lift: its ground (streets and open land) mid grey, dark sides, soft contours (numbered on its edge, axo)
 model=new THREE.Group();scene.add(model);
 {const gm=new THREE.MeshLambertMaterial({color:0x8a8a88});groundMesh=add(model,grid(KH,M.kar_grid,K[0],K[1],true),gm,0,1);
  new THREE.TextureLoader().load('assets/ground_'+GROUND+'.jpg?v=6',t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;gm.map=t;gm.color.set(0xffffff);gm.needsUpdate=true;need=true})}
 {const sg=skirt();add(model,sg,new THREE.MeshLambertMaterial({map:earthTexture(),color:0xffffff}),0,0);const ed=sg.userData.edge,lp=[];for(let k=0;k<ed.length-1;k++)lp.push(...ed[k],...ed[k+1]);
  model.add(lines(new Float32Array(lp),new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.55})));
  // at night the cut block gets its whole outline (her 28.11: "at night an outline for the piece of land"): the top edge, the four corners, the base
  const cn=[[K[0],K[1]],[K[2],K[1]],[K[2],K[3]],[K[0],K[3]]].map(([fx,fy])=>{const x=fx-c[0],z=-(fy-c[1]);let b=ed[0],bd=1e9;for(const q of ed){const d=Math.hypot(q[0]-x,q[2]-z);if(d<bd){bd=d;b=q}}return [x,b[1],z]});
  const np=[...lp];cn.forEach((q,i)=>{const r=cn[(i+1)%4];np.push(q[0],q[1],q[2],q[0],base0,q[2],q[0],base0,q[2],r[0],base0,r[2])});
  nightEdge=fat(np,{linewidth:1.4,opacity:0});model.add(nightEdge)}
 const con=arr('contours');conLines=lines(con,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.4}));model.add(conLines);
 labels=new THREE.Group();labels.visible=false;model.add(labels);
 // axo: every 4 m the contour is drawn thicker and runs out past the cut edge to its number (her 28.11: "the line the number stands for a bit
 // thicker and sticking out"); the numbers sharp, centred on the end of their line
 {const x0=K[0]-c[0],x1=K[2]-c[0],z0=-(K[3]-c[1]),z1=-(K[1]-c[1]),seen=new Set(),placed=[],idx=[],LEAD=14,OFF=30;
  for(let i=0;i<con.length;i+=6){const l1=Math.round(con[i+1]-.25+M.zmin),l2=Math.round(con[i+4]-.25+M.zmin);if(l1%4===0&&l1===l2)idx.push(con[i],con[i+1],con[i+2],con[i+3],con[i+4],con[i+5])}
  for(let i=0;i<con.length;i+=3){const x=con[i],y=con[i+1],z=con[i+2],side=Math.abs(x-x0)<3?'w':Math.abs(x-x1)<3?'e':Math.abs(z-z0)<3?'n':Math.abs(z-z1)<3?'s':null;if(!side)continue;
   const lev=Math.round(y-.25+M.zmin);if(lev%4)continue;const key=side+lev;if(seen.has(key)||placed.some(q=>q[0]===side&&Math.hypot(q[1]-x,q[2]-z)<75))continue;seen.add(key);placed.push([side,x,z]);
   const ox=side==='w'?-1:side==='e'?1:0,oz=side==='n'?-1:side==='s'?1:0;idx.push(x,y,z,x+ox*LEAD,y,z+oz*LEAD);
   const s=label(String(lev));s.position.set(x+ox*OFF,y,z+oz*OFF);labels.add(s)}
  labels.add(fat(idx,{linewidth:1.8,opacity:.85}))}
 await tick();
 // her model: blocks grey, buildings white (courtyards as drawn), mosques; pitches and markings; the erased as yellow dashed ghosts
 const today0=model.children.length;add(model,geo(arr('blocks')),new THREE.MeshLambertMaterial({color:0xa9a9a5}),1,1);
 // the green plot laid on the ground so its slope reads (her 28.11), and the boulevard's median raised like a sidewalk, following the street
 {const g=geo(arr('green')),p=g.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[2*i]=p.getX(i)/7;uv[2*i+1]=p.getZ(i)/7}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  add(model,g,new THREE.MeshLambertMaterial({map:grassTexture(),polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),0,1)}
 add(model,geo(arr('median')),new THREE.MeshLambertMaterial({color:0xa9a9a5,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),1,1);
 add(model,geo(arr('bld')),new THREE.MeshLambertMaterial({color:0x232323}),1,1);model.add(lines(arr('bld_e'),new THREE.LineBasicMaterial({color:0x5c5c5c})));
 add(model,geo(arr('mosque')),new THREE.MeshLambertMaterial({color:0x8f8f8b}),1,1);model.add(lines(arr('mos_e'),new THREE.LineBasicMaterial({color:0xb8b8b4})));
 add(model,geo(arr('pitch')),new THREE.MeshLambertMaterial({color:0x6e6e6b,polygonOffset:true,polygonOffsetFactor:-1}),0,1);
 model.add(lines(arr('marks'),new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.85})));
 model.add(lines(arr('gone_l'),new THREE.LineDashedMaterial({color:0xffc20e,dashSize:1.6,gapSize:1.1})));
 await tick();
 // the karyan: frosted glass, its edges the brightest lines of the scene
 {const g=geo(arr('houses'));glass=add(model,g,new THREE.MeshLambertMaterial({color:0xf5f7f9,emissive:0xffffff,emissiveIntensity:.05,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide}),0,0);glass.renderOrder=2;
  await tick();glassEdge=new THREE.LineSegments(new THREE.EdgesGeometry(g,28),new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.5,depthWrite:false}));glassEdge.renderOrder=3;model.add(glassEdge)}
 await tick();
 trees();lamps();todayObjs=model.children.slice(today0);
 mid=new THREE.Vector3(0,groundY(c[0],c[1]),0);
 {const P=arr('houses');let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<P.length;i+=3){const x=P[i],z=P[i+2];if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z}hmid=new THREE.Vector3((x0+x1)/2,groundY((x0+x1)/2+c[0],-(z0+z1)/2+c[1]),(z0+z1)/2)}
 applyEx();ready=true;need=true;
 (window.requestIdleCallback||setTimeout)(()=>{if(active)return;try{camP.position.set(-600,900,1200);camP.lookAt(0,30,0);R.setSize(64,64,false);R.render(scene,camP)}catch(e){}},{timeout:6000})}
// the district's ground under the square steps down while the block sits in it (else the coarse ground pokes through), back up when it lifts
function sink(k){if(!disGeo)return;const p=disGeo.attributes.position;for(let i=0;i<disInner.length;i+=2)p.setY(disInner[i],disInner[i+1]-20*k);p.needsUpdate=true;disGeo.computeVertexNormals()}
// her trees, drawn leaves (an old one, twice the size, here and there)
function trees(T=arr('trees'),grp=model){const n=T.length/4,rnd=(()=>{let s=11;return()=>(s=(s*16807)%2147483647)/2147483647})(),o=new THREE.Object3D(),leaf=leafTexture(),frond=frondTexture();
 const SP=[['ficus',.45,[7,11],0xcfcfcc,110],['jacaranda',.15,[6,9],0xdadad7,80],['olive',.15,[4,6.5],0xe0e0dd,55],['eucalyptus',.12,[12,18],0xc6c6c3,80],['palm',.13,[10,15],0xd6d6d3,0]];   /* monochrome: no colour but the yellow */
 const list=[];for(let t=0;t<n;t++){let u=rnd(),k=0;while(k<SP.length-1&&u>SP[k][1]){u-=SP[k][1];k++}let h=SP[k][2][0]+rnd()*(SP[k][2][1]-SP[k][2][0]);if(k!==4&&rnd()<1/12)h*=1.9;list.push([T[t*4],T[t*4+1],T[t*4+2],k,h*(T[t*4+3]||1)])}
 const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.16,.26,1,6).translate(0,.5,0),new THREE.MeshLambertMaterial({color:0x3a3a3a}),n);trunk.castShadow=true;
 list.forEach(([x,y,z,k,h],i)=>{const th=k===4?h*.94:k===3?h*.45:h*.38,w=k===4?1.3:1+h/14;o.position.set(x,y,z);o.rotation.set(0,0,0);o.scale.set(w,th,w);o.updateMatrix();trunk.setMatrixAt(i,o.matrix)});trunk.frustumCulled=false;grp.add(trunk);
 SP.forEach((sp,k)=>{const mine=list.filter(t=>t[3]===k);if(!mine.length)return;
  if(k===4){const fr=new THREE.InstancedMesh(new THREE.PlaneGeometry(1.7,6.2).translate(0,3.1,0),new THREE.MeshLambertMaterial({map:frond,alphaTest:.45,alphaToCoverage:true,side:THREE.DoubleSide,color:sp[3]}),mine.length*14);let m=0;
   for(const [x,y,z,,h] of mine){const top=y+h*.94;for(let i=0;i<14;i++){o.position.set(x,top,z);o.rotation.set(0,0,0);o.rotateY(i/14*Math.PI*2+rnd()*.3);o.rotateX(-(.9+rnd()*.6));o.scale.setScalar(.8+rnd()*.4);o.updateMatrix();fr.setMatrixAt(m++,o.matrix)}}
   fr.castShadow=true;fr.frustumCulled=false;grp.add(fr);return}
  const cards=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshLambertMaterial({map:leaf,alphaTest:.5,alphaToCoverage:true,side:THREE.DoubleSide,color:sp[3]}),mine.length*sp[4]);
  cards.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:leaf,alphaTest:.5});let m=0;
  for(const [x,y,z,,h] of mine){const sh=k===0?{r:h*.42,ry:h*.36,cy:h*.62}:k===1?{r:h*.55,ry:h*.22,cy:h*.7}:k===2?{r:h*.45,ry:h*.32,cy:h*.55}:{r:h*.22,ry:h*.38,cy:h*.66};
   for(let i=0;i<sp[4];i++){let u,v,w;do{u=rnd()*2-1;v=rnd()*2-1;w=rnd()*2-1}while(u*u+v*v+w*w>1);o.position.set(x+u*sh.r,y+sh.cy+v*sh.ry,z+w*sh.r);o.rotation.set(rnd()*Math.PI,rnd()*Math.PI,rnd()*Math.PI);o.scale.setScalar(1.8+rnd()*1.8);o.updateMatrix();cards.setMatrixAt(m++,o.matrix)}}
  cards.castShadow=true;cards.receiveShadow=true;cards.frustumCulled=false;grp.add(cards)})}
// her 29.11: "the trees shine, their trunks are harsh: lighter, see-through (her white tree); grey as if they glow at night, black by day":
// the scheme's trees keep the model's leaves but see-through, with thin trunks; night = light grey with a little glow, day = black
function treeTone(grp){if(grp)grp.children.forEach(o=>{if(!o.isInstancedMesh||o.userData.tt)return;const m=o.material;
 if(m.map){o.userData.tt='leaf';m.transparent=true;m.depthWrite=false;m.alphaTest=.3;m.alphaToCoverage=false;o.castShadow=false}
 else if(o.geometry.type==='CylinderGeometry'){o.userData.tt='trunk';o.geometry=new THREE.CylinderGeometry(.05,.09,1,5).translate(0,.5,0);m.transparent=true;o.castShadow=false}
 else return;m.needsUpdate=true;schTrees.push(o)});
 for(const o of schTrees){const m=o.material,lf=o.userData.tt==='leaf';if(night){m.color.set(lf?0xd8d8d4:0xa8a8a4);m.emissive.set(lf?0x3a3a38:0x1a1a1a);m.opacity=lf?.42:.5}
  else{m.color.set(0x141414);m.emissive.set(0);m.opacity=lf?.8:.85}}need=true}
// lamps that light: the "ר" on her sidewalks (a pole, one arm over the road) and the "butterfly" on the boulevards (a pole opening into a V, two
// lamps); white heads, a glow around them, and their light on the street (pools: faint by day, strong at night)
function lamps(){const o=new THREE.Object3D(),grey=new THREE.MeshLambertMaterial({color:0xc6c6c6}),glow=glowTexture(),halo=[],put=(m,i,x,y,z,ry)=>{o.position.set(x,y,z);o.rotation.set(0,ry,0);o.scale.set(1,1,1);o.updateMatrix();m.setMatrixAt(i,o.matrix)};
 headMat=new THREE.MeshBasicMaterial({color:0xffffff});poolMat=new THREE.MeshBasicMaterial({map:glow,transparent:true,opacity:.34,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3});
 const P=arr('lamps'),n=P.length/5,V=arr('vlamps'),m=V.length/5;
 const pole=new THREE.InstancedMesh(new THREE.CylinderGeometry(.07,.1,8,6).translate(0,4,0),grey,n),arm=new THREE.InstancedMesh(new THREE.BoxGeometry(.08,.08,1.7).translate(0,7.9,.85),grey,n),
  head=new THREE.InstancedMesh(new THREE.BoxGeometry(.34,.14,.78).translate(0,7.82,1.75),headMat,n);
 const vpole=new THREE.InstancedMesh(new THREE.CylinderGeometry(.09,.14,10,6).translate(0,5,0),grey,m),vgeo=new THREE.BoxGeometry(2.4,.09,.09).translate(1.2,0,0).rotateZ(Math.atan2(.85,2.25)).translate(0,10,0),
  varm=new THREE.InstancedMesh(vgeo,grey,m*2),vhead=new THREE.InstancedMesh(new THREE.BoxGeometry(.8,.14,.36).translate(2.45,10.8,0),headMat,m*2);
 const pools=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),poolMat,n+m*2);let q=0;
 for(let i=0;i<n;i++){const x=P[i*5],y=P[i*5+1],z=P[i*5+2],dx=P[i*5+3],dz=P[i*5+4],ry=Math.atan2(dx,dz);put(pole,i,x,y,z,ry);put(arm,i,x,y,z,ry);put(head,i,x,y,z,ry);
  halo.push(x+dx*1.75,y+7.8,z+dz*1.75);o.position.set(x+dx*3.4,y+.25,z+dz*3.4);o.rotation.set(0,ry,0);o.scale.set(15,1,18);o.updateMatrix();pools.setMatrixAt(q++,o.matrix)}
 for(let i=0;i<m;i++){const x=V[i*5],y=V[i*5+1],z=V[i*5+2],dx=V[i*5+3],dz=V[i*5+4],ry=Math.atan2(dx,dz);put(vpole,i,x,y,z,ry);put(varm,i*2,x,y,z,ry);put(varm,i*2+1,x,y,z,ry+Math.PI);put(vhead,i*2,x,y,z,ry);put(vhead,i*2+1,x,y,z,ry+Math.PI);
  const px=Math.cos(ry),pz=-Math.sin(ry);for(const sg of [1,-1]){halo.push(x+px*2.45*sg,y+10.75,z+pz*2.45*sg);o.position.set(x+px*6*sg,y+.25,z+pz*6*sg);o.rotation.set(0,ry,0);o.scale.set(17,1,17);o.updateMatrix();pools.setMatrixAt(q++,o.matrix)}}
 for(const k of [pole,arm,head,vpole,varm,vhead,pools])k.frustumCulled=false;pole.castShadow=arm.castShadow=vpole.castShadow=varm.castShadow=true;
 const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute(halo,3));haloMat=new THREE.PointsMaterial({map:glow,size:9,sizeAttenuation:true,transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending});
 const hp=new THREE.Points(hg,haloMat);hp.frustumCulled=false;model.add(pole,arm,head,vpole,varm,vhead,pools,hp)}
// ---------- the residents' scheme (her decision 29.11: "we move it to the site"): the housing session's 400 x 400 m square (frame, growth,
// program; prep/scheme3d.py) laid on the model like her reference, a program axonometric: homes of year 1 white, work and program black, the
// rooms for later transparent ("later"), the names written on the volumes; inside its square today's karyan, trees and lamps step aside ----------
// her 29.11: "the surroundings turn night, the square lights up and comes out as an axo of its own": every material of the scene is patched once.
// mode 1 = the 1:2000 model (hidden inside the square while the scheme is on), mode 2 = its copy carried by the square piece (shown only inside
// the square, minus the scheme's cells), mode 3 = the same without the cells (contours), mode 0 = nothing hidden; dark = goes night with the scheme
const SCU={uScheme:{value:0},uNight:{value:0},uScMask:{value:null},uScMin:{value:new THREE.Vector2()},uScSize:{value:new THREE.Vector2(1,1)}};
function scPatch(m,mode,dark){if(!m||m.userData.scP)return;m.userData.scP=1;const prev=m.onBeforeCompile,key=(prev?prev.toString():'')+mode+'_'+(dark===true?1:dark||0);
 m.onBeforeCompile=(sh,r)=>{if(prev)prev.call(m,sh,r);Object.assign(sh.uniforms,SCU);
  sh.vertexShader='varying vec2 vScXZ;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec4 w_=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nw_=instanceMatrix*w_;\n#endif\nw_=modelMatrix*w_;vScXZ=w_.xz;}');
  const test=mode===1?'if(uScheme>.5&&ins)discard;':mode===2?'if(!ins||texture2D(uScMask,q_).r>.5)discard;':mode===3?'if(!ins)discard;':'';
  let f='varying vec2 vScXZ;\nuniform float uScheme,uNight;\nuniform sampler2D uScMask;\nuniform vec2 uScMin,uScSize;\n'+sh.fragmentShader.replace('void main() {','void main() {\n{vec2 q_=(vScXZ-uScMin)/uScSize;bool ins=q_.x>0.&&q_.y>0.&&q_.x<1.&&q_.y<1.;'+test+'}');
  if(dark)f=f.replace('#include <premultiplied_alpha_fragment>','gl_FragColor.rgb*=mix(vec3(1.),vec3('+(dark===true?'.21':dark.toFixed(2))+'),uNight);\n#include <premultiplied_alpha_fragment>');
  sh.fragmentShader=f};
 m.customProgramCacheKey=()=>'scp'+key;m.needsUpdate=true}
function scCopy(o){const m=Array.isArray(o.material)?o.material.map(x=>x.clone()):o.material.clone();let c;
 if(o.isInstancedMesh){c=new THREE.InstancedMesh(o.geometry,m,o.count);c.instanceMatrix=o.instanceMatrix;if(o.instanceColor)c.instanceColor=o.instanceColor}
 else if(o.isPoints)c=new THREE.Points(o.geometry,m);else if(o.isLineSegments)c=new THREE.LineSegments(o.geometry,m);else if(o.isLine)c=new THREE.Line(o.geometry,m);else c=new THREE.Mesh(o.geometry,m);
 c.castShadow=o.castShadow;c.receiveShadow=o.receiveShadow;c.renderOrder=o.renderOrder;c.frustumCulled=o.frustumCulled;
 if(o.customDepthMaterial)c.customDepthMaterial=o.customDepthMaterial.clone();return c}
// a name written flat on a roof or on the ground, along x, bold and narrow like her reference
function faceText(text,w,d,ink){const k=20,cw=Math.min(2048,Math.max(64,Math.round(w*k))),ch=Math.min(2048,Math.max(32,Math.round(d*k))),c=document.createElement('canvas');c.width=cw;c.height=ch;const g=c.getContext('2d');
 let px=ch*.62;g.font=`700 ${px}px Arial,Helvetica,sans-serif`;const tw=g.measureText(text).width*.8;if(tw>cw*.86)px*=cw*.86/tw;
 g.font=`700 ${px}px Arial,Helvetica,sans-serif`;g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';if(/[؀-ۿ]/.test(text))g.direction='rtl';g.setTransform(.8,0,0,1,cw/2,ch/2+px*.04);g.fillText(text,0,0);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
 return new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6})}
// the two families: a black tag with two lines, on a thin leader from the roof
function famTag(txt){const [a,b]=txt.split('|'),rtl=/[؀-ۿ]/.test(a),k=4,c=document.createElement('canvas'),g=c.getContext('2d'),f1=`700 ${22*k}px Arial,Helvetica,sans-serif`,f2=`400 ${17*k}px Arial,Helvetica,sans-serif`;
 g.font=f1;let w=g.measureText(a).width;g.font=f2;w=Math.max(w,g.measureText(b).width);c.width=Math.ceil(w)+20*k;c.height=58*k;
 g.textBaseline='middle';if(rtl){g.direction='rtl';g.textAlign='right'}const x=rtl?c.width-10*k:10*k;g.lineJoin='round';g.strokeStyle='rgba(8,8,8,.92)';
 g.font=f1;g.lineWidth=7*k;g.strokeText(a,x,19*k);g.fillStyle='#fff';g.fillText(a,x,19*k);g.font=f2;g.lineWidth=6*k;g.strokeText(b,x,41*k);g.fillStyle='#d6d6d2';g.fillText(b,x,41*k);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,depthWrite:false,transparent:true}));s.renderOrder=11;s.userData.ar=c.width/c.height;return s}
// the program's name on a tag above it (her 29.11: "the program distinct and clearer"): black, bold white, a thin leader from its roof
function progTag(grp,txt,x,y,z,reg){const rtl=/[؀-ۿ]/.test(txt),k=4,c=document.createElement('canvas'),g=c.getContext('2d'),f=`700 ${24*k}px Arial,Helvetica,sans-serif`;
 g.font=f;c.width=Math.ceil(g.measureText(txt).width)+22*k;c.height=40*k;
 g.font=f;g.textBaseline='middle';g.textAlign='center';if(rtl)g.direction='rtl';g.lineJoin='round';g.strokeStyle='rgba(8,8,8,.92)';g.lineWidth=7*k;g.strokeText(txt,c.width/2,c.height/2+k);g.fillStyle='#fff';g.fillText(txt,c.width/2,c.height/2+k);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,depthWrite:false,transparent:true}));s.renderOrder=11;
 const H=9,W=H*c.width/c.height,ly=y+22;s.scale.set(W,H,1);s.position.set(x,ly+H/2,z);grp.add(s);
 const ln=lines(new Float32Array([x,y+.2,z,x,ly,z]),new THREE.LineBasicMaterial({color:0xf2f2ee,depthTest:false,transparent:true}));ln.renderOrder=11;grp.add(ln);
 if(reg){s.userData.lbl=ln.userData.lbl='prog';s.visible=ln.visible=false;(PV.tags||(PV.tags=[])).push(s,ln)}}
function schemeNums(){if(!SC)return'';const n=SC.numbers,f=v=>Number(v).toLocaleString('en-US');
 return L(`${f(n.today)} أسرة اليوم · ${f(n.home_y1)} لها بيت بالسنة الأولى · ${f(n.without)} بلا مكان`,`${f(n.today)} households today · ${f(n.home_y1)} with a home in year 1 · ${f(n.without)} without a place`)}
function buildScheme(){return schemeP||(schemeP=(async()=>{
 const [J,Bs]=await Promise.all([fetch('data/scheme3d.json?v=9').then(r=>r.json()),fetch('data/scheme3d.bin?v=9').then(r=>r.arrayBuffer())]);SC=J;const c=M.c,add=(p_,g_,m_,cs,rc)=>{const o=new THREE.Mesh(g_,m_);o.castShadow=!!cs;o.receiveShadow=!!rc;p_.add(o);return o};
 const a=n=>{const q=J.arrays[n],i=new Int16Array(Bs,q.offset,q.length),f=new Float32Array(q.length);for(let k=0;k<q.length;k++)f[k]=i[k]/10;return f};
 const g=J.grid,mk=new Uint8Array(g.ni*g.nj);for(const k of J.mask){const i=Math.floor(k/g.nj),j=k%g.nj;mk[(g.nj-1-j)*g.ni+i]=255}
 const tex=new THREE.DataTexture(mk,g.ni,g.nj,THREE.RedFormat);tex.magFilter=tex.minFilter=THREE.NearestFilter;tex.needsUpdate=true;
 SCU.uScMask.value=tex;SCU.uScMin.value.set(g.x0,g.z0);SCU.uScSize.value.set(g.ni*g.cell,g.nj*g.cell);
 // the square piece: its own ground (the same texture) and cut faces, the copies of today's model that stand in it, then the scheme
 sqBlock=new THREE.Group();sqBlock.visible=false;
 const keepGlow=x=>x&&(x.blending===THREE.AdditiveBlending||x===headMat);
 for(const o of todayObjs)o.traverse(x=>{if(!x.material)return;if(x.isMesh&&x.castShadow&&!x.customDepthMaterial)x.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:x.material.map||null,alphaTest:x.material.alphaTest||0});const c2=scCopy(x);(Array.isArray(c2.material)?c2.material:[c2.material]).forEach(q=>{const gl_=keepGlow(q);scPatch(q,2,gl_?false:.32);if(gl_)(PV.glowCopies||(PV.glowCopies=[])).push([q,q.opacity])});if(c2.customDepthMaterial)scPatch(c2.customDepthMaterial,2,false);sqBlock.add(c2)});
 {const c3=scCopy(conLines);scPatch(c3.material,3,false);sqBlock.add(c3)}
 scene.traverse(x=>{if(!x.material||x.isLight)return;let up=x;while(up){if(up===sqBlock)return;up=up.parent}
  const inModel=(()=>{let u=x;while(u){if(u===model)return true;u=u.parent}return false})();
  (Array.isArray(x.material)?x.material:[x.material]).forEach(q=>scPatch(q,inModel?1:0,!keepGlow(q)));
  if(x.isMesh&&x.castShadow&&inModel){if(!x.customDepthMaterial)x.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:x.material.map||null,alphaTest:x.material.alphaTest||0});scPatch(x.customDepthMaterial,1,false)}});
 {const L=g.ni*g.cell,n=Math.round(L/4),pos=[],uv=[],K=M.kar,gy=(x,z)=>groundY(x+c[0],-z+c[1]);
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=g.x0+i*L/n,z=g.z0+j*L/n,fx=x+c[0],fy=-z+c[1];pos.push(x,gy(x,z)+.02,z);uv.push((fx-K[0])/(K[2]-K[0]),(fy-K[1])/(K[3]-K[1]))}
  const idx=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a_=j*(n+1)+i,b_=a_+1,c_=a_+n+1,d_=c_+1;idx.push(a_,c_,b_,b_,c_,d_)}
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));q.setIndex(idx);q.computeVertexNormals();
  const gmat=new THREE.MeshLambertMaterial({map:groundMesh.material.map,color:groundMesh.material.map?0x5e5e5c:0x2e2e2d});/* today's drawn ground under the piece: context, a step down */add(sqBlock,q,gmat,0,1);
  let lo=1e9;for(let k=1;k<pos.length;k+=3)lo=Math.min(lo,pos[k]);const base=lo-14,cs=[[g.x0,g.z0],[g.x0+L,g.z0],[g.x0+L,g.z0+L],[g.x0,g.z0+L]],sp=[],su=[],ep=[];let run=0;
  for(let k=0;k<4;k++){const [ax,az]=cs[k],[bx,bz]=cs[(k+1)%4];for(let t=0;t<n;t++){const xa=ax+(bx-ax)*t/n,za=az+(bz-az)*t/n,xb=ax+(bx-ax)*(t+1)/n,zb=az+(bz-az)*(t+1)/n,ya=gy(xa,za)+.02,yb=gy(xb,zb)+.02,u0=run/60,u1=(run+4)/60,v=y=>(y-base)/34;run+=4;
   sp.push(xa,ya,za,xa,base,za,xb,yb,zb,xb,yb,zb,xa,base,za,xb,base,zb);su.push(u0,v(ya),u0,0,u1,v(yb),u1,v(yb),u0,0,u1,0);ep.push(xa,ya,za,xb,yb,zb)}}
  const sk=new THREE.BufferGeometry();sk.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));sk.setAttribute('uv',new THREE.Float32BufferAttribute(su,2));sk.computeVertexNormals();
  add(sqBlock,sk,new THREE.MeshLambertMaterial({map:earthTexture(),color:0xffffff,side:THREE.DoubleSide}),0,0);sqBase=base;
  {const sp2=[];const cx_=g.x0+L/2,cz_=g.z0+L/2;for(let k=0;k<sp.length;k+=9){const a_=[sp[k],sp[k+1],sp[k+2]],b_=[sp[k+3],sp[k+4],sp[k+5]],c_=[sp[k+6],sp[k+7],sp[k+8]];
    const u=[b_[0]-a_[0],b_[1]-a_[1],b_[2]-a_[2]],w=[c_[0]-a_[0],c_[1]-a_[1],c_[2]-a_[2]],nx=u[1]*w[2]-u[2]*w[1],nz=u[0]*w[1]-u[1]*w[0],mx=(a_[0]+b_[0]+c_[0])/3-cx_,mz=(a_[2]+b_[2]+c_[2])/3-cz_;
    if(nx*mx+nz*mz<0)sp2.push(...a_,...c_,...b_);else sp2.push(...a_,...b_,...c_)}
   const bt=[g.x0,base,g.z0,g.x0+L,base,g.z0,g.x0+L,base,g.z0+L,g.x0,base,g.z0,g.x0+L,base,g.z0+L,g.x0,base,g.z0+L];
   const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp2.concat(bt),3));const sgm=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({visible:false}));sqBlock.add(sgm);
   const tg=new THREE.Mesh(q,new THREE.MeshBasicMaterial({visible:false}));sqBlock.add(tg);sqGroundSolid=[tg,sgm]}sqBlock.add(lines(new Float32Array(ep),new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.7})))}
 const G=new THREE.Group();G.visible=false;
 const po={polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4};
 gndGeo={pave:geo(a('gnd_pave')),road:geo(a('gnd_road')),pitch:geo(a('gnd_pitch')),shared:geo(a('gnd_shared')),alley:geo(a('gnd_alley')),square:geo(a('gnd_square'))};
 // her 29.11, the hierarchy ("everything is there, the language must order it"): on the black ground the whiter, the more important. The ground
 // is the third step: the alleys and derbs black (the shared, like her salto_arq reference), squares, patios and yards a step lighter, the
 // pitch with its white lines, the park dark with its grain, the State's roads dark grey
 {const mk=c_=>new THREE.MeshLambertMaterial({color:c_,...po});PV.pave=mk(0x2e2e2d);add(G,gndGeo.pave,PV.pave,0,1);PV.alleyMat=mk(0x0b0b0b);PV.shared=add(G,gndGeo.alley,PV.alleyMat,0,1);
  PV.squareMat=mk(0xffc20e);PV.square=add(G,gndGeo.square,PV.squareMat,0,1);add(G,gndGeo.road,mk(0x252525),0,1);add(G,gndGeo.pitch,mk(0x3c3c3b),0,1);G.add(lines(a('pitch_l'),new THREE.LineBasicMaterial({color:0xf2f2ee})))}
 {const q=geo(a('gnd_green')),p=q.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[2*i]=p.getX(i)/7;uv[2*i+1]=p.getZ(i)/7}q.setAttribute('uv',new THREE.BufferAttribute(uv,2));gndGeo.green=q;add(G,q,new THREE.MeshLambertMaterial({map:grassTexture(),color:0x5c5c5a,...po}),0,1)}
 // her 29.11 hierarchy, the homes' view: the homes the first step (white, solid, each house its own mass: the lines where two houses meet), the
 // public program the second (mid grey, like the grey market among white blocks in her salto_arq reference); work stays in its house (white)
 /* 05.12 her call «تناسب لغتنا وتكون أوضح من ناحية البرنامج»: the homes step back (dark grey, their edges light), the program comes forward: work on the ground floors light, the shared buildings white, the squares yellow (the one argument) */
 for(const [k,col] of [['home',0x4a4a48],['work',0xd2d2ce],['public',0xf4f4f0],['kept',0xf4f4f0]]){const m=add(G,geo(a('c_'+k)),new THREE.MeshLambertMaterial({color:col}),1,1);m.userData.vol=1;PV[k]=m}
 // the program view (her 29.11 references: CCTV, every program its own colour and its name; the mass see-through; the shared ground yellow)
 PG=new THREE.Group();PG.visible=false;G.add(PG);
 for(const [k,col] of PCOL)if(J.arrays['p_'+k]){const m=add(PG,geo(a('p_'+k)),k==='workshop'?hatchMat(0xb4b4b0,0x1c1c1c):new THREE.MeshLambertMaterial({color:col}),1,1);m.userData.prog=k}
 PV.ghost=new THREE.MeshLambertMaterial({color:0xf4f4f0,transparent:true,opacity:.045,depthWrite:false});PV.homeMat=PV.home.material;PV.keptMat=PV.kept.material;
 PV.yellow=new THREE.MeshLambertMaterial({color:0xffc20e,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});

 PV.opE=lines(a('op_e'),new THREE.LineBasicMaterial({color:0x3a3a3a}));G.add(PV.opE);PV.progE=lines(a('prog_e'),new THREE.LineBasicMaterial({color:0x3a3a3a}));G.add(PV.progE);
 PV.houseE=lines(a('house_e'),new THREE.LineBasicMaterial({color:0x9a9a97}));G.add(PV.houseE);
 // the boulevard of the square (her 3D BASE: the State's right-of-way with the design's widths): carriageway, parking, sidewalks, planted medians, trees
 blvG=new THREE.Group();
 add(blvG,geo(a('blv_car')),new THREE.MeshLambertMaterial({color:0x252525,...po}),0,1);add(blvG,geo(a('blv_park')),new THREE.MeshLambertMaterial({color:0x323231,...po}),0,1);add(blvG,geo(a('blv_side')),new THREE.MeshLambertMaterial({color:0x4a4a48}),1,1);
 {const q=geo(a('blv_med')),p=q.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[2*i]=p.getX(i)/7;uv[2*i+1]=p.getZ(i)/7}q.setAttribute('uv',new THREE.BufferAttribute(uv,2));add(blvG,q,new THREE.MeshLambertMaterial({map:grassTexture(),color:0x6a6a68}),1,1)}
 // her 29.11: "the street as it will look: sidewalks, the islands with trees, the lanes": the model's own trees (on the islands, in the pits),
 // the lanes dashed, white lines along the islands and the parking, the State's roads with their carriageway, raised sidewalks and axis
 trees(new Float32Array(Bs,J.arrays.trees4.offset,J.arrays.trees4.length),blvG);treeTone(blvG);PV.lanes=a('lanes');PV.t4=new Float32Array(Bs,J.arrays.trees4.offset,J.arrays.trees4.length);
 add(blvG,geo(a('rd_car')),new THREE.MeshLambertMaterial({color:0x252525,...po}),0,1);add(blvG,geo(a('rd_side')),new THREE.MeshLambertMaterial({color:0x4a4a48}),1,1);
 blvG.add(lines(a('lanes'),new THREE.LineDashedMaterial({color:0xffffff,dashSize:3,gapSize:5,transparent:true,opacity:.7})));blvG.add(lines(a('edges_w'),new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.55})));
 laterG=new THREE.Group();laterG.visible=schemeLater;G.add(laterG);
 {const gm=new THREE.MeshLambertMaterial({color:0xf5f7f9,emissive:0xffffff,emissiveIntensity:.05,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide});
  add(laterG,geo(a('glass')),gm,0,0).renderOrder=2;add(laterG,geo(a('later_school')),gm,0,0).renderOrder=2;gm.visible=false;   // her 29.11: the later = a line, no fill
  const e=lines(a('gl_e'),new THREE.LineDashedMaterial({color:0xffffff,dashSize:1.1,gapSize:.9,transparent:true,opacity:.85,depthWrite:false}));e.renderOrder=3;laterG.add(e)}
 for(const l of J.labels){const txt=L(l.ar,l.en),rot=l.d>l.w*1.6,A=rot?l.d:l.w,Bh=rot?l.w:l.d;   // a long narrow place: the name runs along it
  const plane=(sa,sb,na,nb)=>{const q=new THREE.PlaneGeometry(sa,sb,na,nb).rotateX(-Math.PI/2);if(rot)q.rotateY(Math.PI/2);return q};
  if(l.on==='ground'){const q=plane(A*.92,Bh*.92,Math.max(1,Math.ceil(A/4)),Math.max(1,Math.ceil(Bh/4))),p=q.attributes.position;
   for(let i=0;i<p.count;i++)p.setY(i,groundY(l.x+p.getX(i)+c[0],-(l.z+p.getZ(i))+c[1])+.35);
   const m=new THREE.Mesh(q,faceText(txt,A*.92,Bh*.92,l.en==='PITCH'?'#f2f2ee':'#1b1b1b'));m.position.set(l.x,0,l.z);m.renderOrder=4;m.visible=false;G.add(m)}
  else{const m=new THREE.Mesh(plane(A,Bh,1,1),faceText(txt,A,Bh,l.on==='kept'?'#111111':'#f2f2ee'));m.position.set(l.x,l.y,l.z);m.renderOrder=4;m.visible=false;G.add(m)}}
 // inside: the floors (white, seen only where the section cuts), the inner faces of the walls, people in yellow (in the alleys, the squares, on the floors)
 slabSrc.res=a('slabs');
 for(const m of [...G.children])if(m.userData.vol)inner(G,m);
 // (people removed, her 29.11: "the people are columns? remove them")
 for(const l of J.labels)if(l.on==='public'||l.en==='SCHOOL E101')progTag(PG,L(l.ar,l.en),l.x,l.y!=null?l.y:groundY(l.x+c[0],-l.z+c[1])+11.5,l.z,true);
 J.fam.forEach((f,i)=>{const sx=i===0?1:-1,H=15,top=f.y+.2,ly=top+30,s=famTag(L(f.ar,f.en)),W=H*s.userData.ar;s.scale.set(W,H,1);s.position.set(f.x+sx*(14+W/2),ly,f.z);G.add(s);
  const ln=lines(new Float32Array([f.x,top,f.z,f.x+sx*14,ly,f.z]),new THREE.LineBasicMaterial({color:0xffffff,depthTest:false,transparent:true}));ln.renderOrder=11;G.add(ln);
  s.userData.lbl=ln.userData.lbl='fam';(PV.tags||(PV.tags=[])).push(s,ln)});
 // the exploded axo's layers: the homes with their inside walls, their lines and the two families' names in one group
 HG=new THREE.Group();G.add(HG);for(const o of [PV.home,PV.kept,PV.home.userData.inner,PV.kept.userData.inner,PV.opE,PV.houseE,...(PV.tags||[]).filter(t=>t.userData.lbl==='fam')])if(o)HG.add(o);
 const fx=g.x0+g.ni*g.cell/2+c[0],fy=-(g.z0+g.nj*g.cell/2)+c[1];J.center=[g.x0+g.ni*g.cell/2,groundY(fx,fy),g.z0+g.nj*g.cell/2];
 {const x0=g.x0,z0=g.z0,L=g.ni*g.cell,pts=[],cs=[[x0,z0],[x0+L,z0],[x0+L,z0+L],[x0,z0+L]],gy=(x,z)=>groundY(x+c[0],-z+c[1])+.5;
  for(let k=0;k<4;k++){const [ax,az]=cs[k],[bx,bz]=cs[(k+1)%4];for(let t=0;t<L;t+=4){const u=t/L,v=Math.min(1,(t+4)/L),xa=ax+(bx-ax)*u,za=az+(bz-az)*u,xb=ax+(bx-ax)*v,zb=az+(bz-az)*v;pts.push(xa,gy(xa,za),za,xb,gy(xb,zb),zb)}}
  scOutline=fat(pts,{linewidth:1.8,opacity:.9,color:0xffffff});scOutline.visible=false;model.add(scOutline);
  scCorners=lines(new Float32Array(24),new THREE.LineDashedMaterial({color:0xffffff,transparent:true,opacity:0,dashSize:6,gapSize:4}));scCorners.userData.cs=cs.map(([x,z])=>[x,gy(x,z)-.5,z]);scCorners.visible=false;model.add(scCorners)}
 // the hole the lifted piece leaves in the model: a black pit, and on its floor the 4 m grid of the rule in yellow (the one use of the yellow)
 {const x0=g.x0,z0=g.z0,L=g.ni*g.cell,gy=(x,z)=>groundY(x+c[0],-z+c[1]),fl=sqBase,cs=[[x0,z0],[x0+L,z0],[x0+L,z0+L],[x0,z0+L]],wp=[],gl=[];pitG=new THREE.Group();pitG.visible=false;
  const fm=new THREE.Mesh(new THREE.PlaneGeometry(L,L).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x050505}));fm.position.set(x0+L/2,fl,z0+L/2);pitG.add(fm);
  for(let k=0;k<4;k++){const [ax,az]=cs[k],[bx,bz]=cs[(k+1)%4];for(let t=0;t<L;t+=4){const u=t/L,v=(t+4)/L,xa=ax+(bx-ax)*u,za=az+(bz-az)*u,xb=ax+(bx-ax)*v,zb=az+(bz-az)*v,ya=gy(xa,za),yb=gy(xb,zb);
   wp.push(xa,ya,za,xb,yb,zb,xa,fl,za,xb,yb,zb,xb,fl,zb,xa,fl,za)}}
  const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(wp,3));pitG.add(new THREE.Mesh(wg,new THREE.MeshBasicMaterial({color:0x101010,side:THREE.DoubleSide})));
  const gM=[];for(let k=0;k<=g.ni;k++){const x=x0+k*g.cell;(k%5?gl:gM).push(x,fl+.05,z0,x,fl+.05,z0+L)}for(let k=0;k<=g.nj;k++){const z=z0+k*g.cell;(k%5?gl:gM).push(x0,fl+.05,z,x0+L,fl+.05,z)}
  pitG.add(lines(new Float32Array(gl),new THREE.LineBasicMaterial({color:0xffc20e,transparent:true,opacity:.2})),lines(new Float32Array(gM),new THREE.LineBasicMaterial({color:0xffc20e,transparent:true,opacity:.62})));model.add(pitG)}
 // 09.12, her word: on the investor's and the residents' pages the scheme is lifted, lines run up to it and the State's plan lies under it:
 // flat on the floor of the pit, the State's roads white, the boulevard's carriageway dim, the school plot grey, the mosques it keeps yellow
 {const flat=(n,col,op,dy)=>{const m=new THREE.Mesh(geo(a(n)),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,side:THREE.DoubleSide,depthWrite:false}));m.scale.y=1e-4;m.position.y=sqBase+dy;m.renderOrder=2;return m};
  const st=new THREE.Group();st.visible=false;st.add(flat('blv_car',0xf3f3ed,.16,.2),flat('rd_car',0xf3f3ed,.92,.25),flat('p_school',0x8c8d91,.6,.3),flat('p_mosque',0xffc20e,.95,.35));pitG.userData.grid=pitG.children.filter(o=>o.isLineSegments);pitG.add(st);pitG.userData.state=st}
 G.visible=true;sqBlock.add(G,blvG);model.add(sqBlock);scheme=G;clipAll(sqBlock);
 {const bb=new THREE.Box3();for(const m of [PV.home,PV.work,PV.public,PV.kept]){m.geometry.computeBoundingBox();bb.union(m.geometry.boundingBox)}capY=[sqBase-2,bb.max.y+2]}
 capGroup(sqGroundSolid,0x2a2927,1,sqBlock);capGroup([PV.home,PV.work,PV.public,PV.kept],0x161616,2,G);
 {const g_=new THREE.BufferGeometry();g_.setAttribute('position',new THREE.BufferAttribute(new Float32Array(60000),3));secLines=new THREE.LineSegments(g_,new THREE.LineBasicMaterial({color:0xf2f2ee}));secLines.visible=false;secLines.frustumCulled=false;secLines.renderOrder=5;sqBlock.add(secLines)}for(const m of [PV.ghost,PV.yellow]){m.clippingPlanes=[secPlane];m.needsUpdate=true}const ln=legend?.querySelector('.lgNum');if(ln)ln.textContent=schemeNums();return G})())}
async function setScheme(kind){if(kind===true)kind='res';if(moOn)await moSet(false);if(xpOn&&kind!=='res'){xpOn=false;xpA=xpGoal=0;applyXp()}schemeOn=!!kind;if(kind)schemeKind=kind;
 bar?.querySelector('[data-s]')?.classList.toggle('on',kind==='res');bar?.querySelector('[data-inv]')?.classList.toggle('on',kind==='inv');
 if(kind){try{await buildScheme();if(kind==='inv')await buildInvestor()}catch(e){console.warn('scheme',e);schemeOn=false}}
 if(scheme)scheme.visible=schemeOn&&schemeKind==='res';if(progOn&&!(schemeOn&&schemeKind==='res'))setProg(false);if(GI)GI.visible=schemeOn&&schemeKind==='inv';
 if(sqBlock)sqBlock.visible=schemeOn;if(!schemeOn&&planOn)setPlan(false);secUI();SCU.uScheme.value=SCU.uNight.value=schemeOn?1:0;liftScheme(ease(Math.min(1,Math.max(0,ex))));
 if(schemeOn){if(skyKeep===null)skyKeep=scene.background.getHex();scene.background.set(0x0a0a0b);poolMat.opacity=.8;haloMat.opacity=1;if(nightEdge)nightEdge.material.opacity=.9}
 else if(skyKeep!==null){scene.background.set(skyKeep);skyKeep=null;setNight(night)}
 bar?.querySelector('[data-s]')?.classList.toggle('on',schemeOn&&schemeKind==='res');bar?.querySelector('[data-inv]')?.classList.toggle('on',schemeOn&&schemeKind==='inv');
 const yr=bar?.querySelector('.v3dYr');if(yr)yr.hidden=!(schemeOn&&schemeKind==='res');legend?.classList.toggle('sch',schemeOn&&schemeKind==='res');legend?.classList.toggle('inv',schemeOn&&schemeKind==='inv');
 if(schemeOn&&!axo&&SC){const t=new THREE.Vector3(...SC.center),d=new THREE.Vector3(-.42,.62,.9).normalize();fly({t,p:t.clone().addScaledVector(d,720)})}
 if(axo&&SC){if(schemeOn){const t=new THREE.Vector3(SC.center[0],SC.center[1]+EXH+SCH_LIFT*.75,SC.center[2]),d=camO.position.clone().sub(ctrl.target).normalize();fly({t,p:t.clone().addScaledVector(d,6000)});camO.zoom=2.1;camO.updateProjectionMatrix()}else setAxo(true)}
 stepInit();moUI();need=true}
function setLater(v){schemeLater=v;if(laterG)laterG.visible=v&&!progOn;bar?.querySelectorAll('[data-y]').forEach(b=>b.classList.toggle('on',(b.dataset.y==='2')===v));need=true}
// ---------- the investor's and the State's interest (her 29.11: "the investor like the residents, not the document"): a classmate's scheme for the
// same square, rebuilt from her axonometric (prep/investor3d.py: her roofs back to plan at the height of her labels), on the same lit piece:
// the State's housing white (E3s, R+3), the investor grey (FB5, R+4/R+5, shops below), the school dark (E101), the State's roads dark.
// 09.12, her word: "the 3D is wrong, correct it by the plan": that reconstruction was her FIRST scheme; the page's plan is her later one. The masses now
// come from her own model of the later scheme (prep/investor3d_v2.py: her layers and heights, on her plan line on line): the State's blocks white
// (E3s R+3, B4 R+4), the investor's FB5 front grey (R+5), the schools and the kindergartens dark ----------
function buildInvestor(){return invP||(invP=(async()=>{await buildScheme();
 const [J,Bs]=await Promise.all([fetch('data/investor3d_v2.json?v=1').then(r=>r.json()),fetch('data/investor3d_v2.bin?v=1').then(r=>r.arrayBuffer())]);
 const a=n=>{const q=J.arrays[n],i=new Int16Array(Bs,q.offset,q.length),f=new Float32Array(q.length);for(let k=0;k<q.length;k++)f[k]=i[k]/10;return f};
 const add=(p_,g_,m_,cs,rc)=>{const o=new THREE.Mesh(g_,m_);o.castShadow=!!cs;o.receiveShadow=!!rc;p_.add(o);return o},po={polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4};
 GI=new THREE.Group();GI.visible=false;
 const pave=new THREE.MeshLambertMaterial({color:0x2e2e2d,...po});   /* her 29.11: the same language as the residents' piece */add(GI,gndGeo.pave,pave,0,1);add(GI,gndGeo.shared,pave,0,1);add(GI,gndGeo.pitch,pave,0,1);add(GI,gndGeo.green,pave,0,1);
 add(GI,gndGeo.road,new THREE.MeshLambertMaterial({color:0x0b0b0b,...po}),0,1);
 for(const [k,col] of [['state',0xf4f4f0],['inv',0xb6b6b2],['school',0x8c8c89]])add(GI,geo(a('i_'+k)),new THREE.MeshLambertMaterial({color:col}),1,1).userData.vol=1;
 GI.add(lines(a('i_e'),new THREE.LineBasicMaterial({color:0x3a3a3a})));
 for(const l of J.labels){const txt=L(l.ar,l.en),rot=l.d>l.w*1.6,A=rot?l.d:l.w,Bh=rot?l.w:l.d,q=new THREE.PlaneGeometry(A,Bh).rotateX(-Math.PI/2);if(rot)q.rotateY(Math.PI/2);
  const m=new THREE.Mesh(q,faceText(txt,A,Bh,l.on==='state'?'#111111':'#f2f2ee'));m.position.set(l.x,l.y,l.z);m.renderOrder=4;m.visible=false;GI.add(m);if(l.on==='school')progTag(GI,txt,l.x,l.y,l.z)}
 for(const m of [...GI.children])if(m.userData.vol)inner(GI,m);
 if(J.arrays.slabs)slabSrc.inv=a('slabs');
 // (people removed, her 29.11: "the people are columns? remove them")
 sqBlock.add(GI);clipAll(GI);capGroup(GI.children.filter(m=>m.userData.vol),0x161616,3,GI);return GI})())}
// ---------- the interests (02.12; her: "the idea is parametric: we play with the sliders and it gives us a result"; exercise 2.2: every interest
// group maximises something; the professor 25.11: the State and the investor in ONE plan, the residents alone). Two whole plans on the same
// square (prep/interests3d.py): the residents' houses (their scheme, room cell by room cell, rooms of 16 m2) and the State with the investor (a
// classmate's blocks with her R+n). A yellow front line moves from the boulevard inward: south of it the State and the investor have taken the
// land (the karyan cleared, her blocks built up to the building rights), north of it the houses stay. A house goes whole (by its centre, or when
// one of her built blocks stands on it), never a part; no height is blended. The numbers are counted from the plan as it stands (moCount) ----------
let MO=null,moP=null,moOn=false,moBusy=false,moT=0,moGoal=0,moEl=null,IP=null,moKey='';
const MOV={cap:5,stay:100,m2:48},MOY=[150,457],MOC={home:0xf4f4f0,state:0xb6b6b2,inv:0x5e5e5c,prog:0x8c8c89,clear:0x1f1f1e,ghost:0x3a3a38};
if(window.Locale?.extendHe)Locale.extendHe({"who decides?":"מי מחליט?","the residents":"התושבים","the State and the investor":"המדינה והמשקיע","households who stay":"משפחות שנשארות","m² a household":"מ״ר למשפחה","m² a person":"מ״ר לאדם","building rights":"זכויות בנייה","the land they take":"הקרקע שהם לוקחים","# households in their homes":"# משפחות בבתים שלהן","# households without a place":"# משפחות בלי מקום","# households in the State’s flats":"# משפחות בדירות של המדינה","# m² for sale":"# מ״ר למכירה","# houses erased · # households":"# בתים נמחקים · # משפחות","the residents’ homes":"הבתים של התושבים","the State’s housing":"הדיור של המדינה","the investor":"המשקיע","mosque, school, hammam, souk, clinic":"מסגד, בית ספר, חמאם, שוק, מרפאה","erased house":"בית שנמחק","the front line":"קו העימות","STATE · R+#":"המדינה · R+#","INVESTOR · R+#":"המשקיע · R+#","MOSQUE":"מסגד","SCHOOL E#":"בית ספר E#","HAMMAM":"חמאם","COVERED SOUK":"שוק מקורה","CLINIC":"מרפאה","rooms of # m² (the residents’ rule) · # people a household (Beier #) · the State’s flats: # % of its floor area (assumption)":"חדרים של # מ״ר (הכלל של התושבים) · # אנשים למשפחה (Beier #) · הדירות של המדינה: # % משטח הרצפה (הנחה)"});
const moCnt=(a,v)=>{let lo=0,hi=a.length;while(lo<hi){const m=(lo+hi)>>1;if(a[m]<v)lo=m+1;else hi=m}return lo},moY=()=>MOY[0]+(MOY[1]-MOY[0])*moT;
function buildMorph(){return moP||(moP=(async()=>{await buildScheme();
 const J=await fetch('data/interests3d.json?v=1').then(r=>r.json()),c=M.c,g=J.grid,n=g.n,X=i=>g.ox+g.cell*i-c[0],Z=j=>-(g.oy+g.cell*j-c[1]),GY=(x,z)=>groundY(x+c[0],-z+c[1]),zB=-(MOY[0]-c[1]);
 const P3=(x,y,z)=>new THREE.Vector3(x,y,z),U={pN:new THREE.Plane(P3(0,0,-1),0),pS:new THREE.Plane(P3(0,0,1),0),pBn:new THREE.Plane(P3(0,0,-1),zB),pBs:new THREE.Plane(P3(0,0,1),-zB),key:''};
 const o=new THREE.Object3D(),box=new THREE.BoxGeometry(1,1,1).translate(0,.5,0),G=new THREE.Group();G.visible=false;G.userData=U;
 const mat=(color,pl,un,f=-2)=>new THREE.MeshLambertMaterial({color,polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:2*f,...(pl?{clippingPlanes:pl,clipIntersection:!!un}:{})});
 /* the ground: cleared earth south of the line, the residents' ground north of it (alleys black, squares and yards a step lighter), the State's roads in both */
 {const pos=[],idx=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=X(i),z=Z(j);pos.push(x,GY(x,z)+.03,z)}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,d=a+n+1,e=d+1;idx.push(a,b,d,b,e,d)}
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setIndex(idx);q.computeVertexNormals();G.add(new THREE.Mesh(q,mat(MOC.clear,[U.pS,U.pBn],0,-1)))}
 for(const [k,col] of [['pave',0x2e2e2d],['alley',0x0b0b0b],['square',0x3c3c3b],['pitch',0x3c3c3b],['green',0x3a3a38]])if(gndGeo[k])G.add(new THREE.Mesh(gndGeo[k],mat(col,[U.pN,U.pBs],1)));
 G.add(new THREE.Mesh(gndGeo.road,mat(0x252525)));
 /* the residents' houses, room cell by room cell (4 x 4 m, 3 m a floor) */
 const cl=[];J.houses.forEach((h,k)=>{const f=h[5];for(let q=0;q<f.length;q+=3)if(f[q+2]>0)cl.push(k,f[q],f[q+1],f[q+2])});
 const hm=new THREE.InstancedMesh(box,new THREE.MeshLambertMaterial({color:MOC.home}),cl.length/4),hr=J.houses.map(()=>[0,0]);
 for(let m=0;m<cl.length/4;m++){const k=cl[m*4],x=X(cl[m*4+1])+2,z=Z(cl[m*4+2])-2;o.position.set(x,GY(x,z)-.4,z);o.scale.set(4,cl[m*4+3]*3+.4,4);o.updateMatrix();hm.setMatrixAt(m,o.matrix);if(!hr[k][1])hr[k][0]=m;hr[k][1]++}
 hm.frustumCulled=false;U.hm=hm;U.hr=hr;U.h0=hm.instanceMatrix.array.slice();U.hs=new Int8Array(J.houses.length).fill(1);G.add(hm);
 /* each house's outline on its roof (the joints between houses, her 29.11 rule) */
 U.roofS=[];J.houses.forEach((h,k)=>{const f=h[5],own=new Map();for(let q=0;q<f.length;q+=3)own.set(f[q]+','+f[q+1],f[q+2]);const s=J.outl[k],r=[];
  for(let q=0;q<s.length;q+=4){const i0=s[q],j0=s[q+1],i1=s[q+2],j1=s[q+3],oc=own.has(i0+','+j0)?[i0,j0]:j0===j1?[i0,j0-1]:[i0-1,j0],fl=own.get(oc[0]+','+oc[1])||0;
   const top=GY(X(oc[0])+2,Z(oc[1])-2)+fl*3+.15,xa=X(i0),za=Z(j0),xb=X(i1),zb=Z(j1);r.push(xa,top,za,xb,top,zb)}
  U.roofS.push(r)});
 {const N=U.roofS.reduce((s,a)=>s+a.length,0),ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N),3));U.roofL=new THREE.LineSegments(ge,new THREE.LineBasicMaterial({color:0x9a9a97}));U.roofL.frustumCulled=false;G.add(U.roofL)}
 /* an erased house leaves its footprint on the cleared ground: a flat grey, the ghost of the fabric under the new blocks */
 const gm=new THREE.InstancedMesh(box,new THREE.MeshLambertMaterial({color:MOC.ghost}),cl.length/4);
 for(let m=0;m<cl.length/4;m++){const x=X(cl[m*4+1])+2,z=Z(cl[m*4+2])-2;o.position.set(x,GY(x,z)+.05,z);o.scale.set(4,.2,4);o.updateMatrix();gm.setMatrixAt(m,o.matrix)}
 gm.frustumCulled=false;U.gm=gm;U.g0=gm.instanceMatrix.array.slice();gm.instanceMatrix.array.fill(0);G.add(gm);
 /* which of her blocks stand on which house (a house under a built block goes with it) */
 const inB=(b,i,j)=>{const x=g.ox+g.cell*(i+.5),y=g.oy+g.cell*(j+.5);return x>=b[1]&&x<=b[3]&&y>=b[2]&&y<=b[4]};
 U.hb=J.houses.map(h=>{const f=h[5],r=[];J.blocks.forEach((b,k)=>{for(let q=0;q<f.length;q+=3)if(inB(b,f[q],f[q+1])){r.push(k);break}});return r});
 /* her blocks (the State and the investor in one plan), each on its highest ground like her drawing, R+n = 5.5 + 3 n m */
 const bm=new THREE.InstancedMesh(box,new THREE.MeshLambertMaterial({color:0xffffff}),J.blocks.length),col=new THREE.Color();
 U.bb=J.blocks.map(([t,x0,y0,x1,y1,nn],k)=>{let hi=-1e9,lo=1e9;for(const a of [x0,x1,(x0+x1)/2])for(const b of [y0,y1,(y0+y1)/2]){const y_=groundY(a,b);hi=Math.max(hi,y_);lo=Math.min(lo,y_)}
  bm.setColorAt(k,col.set(t==='s'?MOC.state:MOC.inv));return {t,x:(x0+x1)/2-c[0],z:-((y0+y1)/2-c[1]),w:x1-x0,d:y1-y0,n:nn,hi,lo,yc:(y0+y1)/2,lab:null,labs:{}}});
 bm.frustumCulled=false;bm.instanceColor.needsUpdate=true;U.bm=bm;G.add(bm);
 {const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(new Float32Array(J.blocks.length*24),3));U.bL=new THREE.LineSegments(ge,new THREE.LineBasicMaterial({color:0xdcdcd8}));U.bL.frustumCulled=false;G.add(U.bL)}
 /* the kept buildings and the school stand in both plans (unless a quarter of one lies under her built blocks); the residents' program only in theirs */
 const NM={'mosque 1':['جامع','MOSQUE'],'mosque 2':['جامع','MOSQUE'],'mosque 3':['جامع','MOSQUE'],school:['مدرسة E101','SCHOOL E101'],hammam:['حمّام','HAMMAM'],'covered souk':['سوق مغطّى','COVERED SOUK'],clinic:['مستوصف','CLINIC']};
 const bl=[];U.grp=[];
 for(const [kind,list,h] of [['kept',J.kept,6],['school',J.school,11.5],['district',J.district,6]])for(const [name,yc,cs] of list){const s=bl.length/3,ov=new Map();let i0=1e9,i1=-1e9,j0=1e9,j1=-1e9;
  for(let q=0;q<cs.length;q+=2){const i=cs[q],j=cs[q+1];bl.push(i,j,h);i0=Math.min(i0,i);i1=Math.max(i1,i);j0=Math.min(j0,j);j1=Math.max(j1,j);J.blocks.forEach((b,k)=>{if(inB(b,i,j))ov.set(k,(ov.get(k)||0)+1)})}
  const G_={kind,yc,s,n:bl.length/3-s,ov:[...ov],on:true,lab:null};
  if(NM[name]){const w=(i1-i0+1)*4,d=(j1-j0+1)*4,x=X(i0)+w/2,z=(Z(j0)+Z(j1+1))/2,lw=Math.min(w,34),ld=Math.min(d,9),m=new THREE.Mesh(new THREE.PlaneGeometry(lw,ld).rotateX(-Math.PI/2),faceText(L(NM[name][0],NM[name][1]),lw,ld,'#111111'));
   m.position.set(x,GY(x,z)+h+.3,z);m.renderOrder=4;G.add(m);G_.lab=m}
  U.grp.push(G_)}
 const km=new THREE.InstancedMesh(box,new THREE.MeshLambertMaterial({color:MOC.prog}),bl.length/3);
 for(let m=0;m<bl.length/3;m++){const x=X(bl[m*3])+2,z=Z(bl[m*3+1])-2;o.position.set(x,GY(x,z)-.4,z);o.scale.set(4,bl[m*3+2]+.4,4);o.updateMatrix();km.setMatrixAt(m,o.matrix)}
 km.frustumCulled=false;U.km=km;U.k0=km.instanceMatrix.array.slice();G.add(km);
 /* what stands on each 4 m cell (the front line climbs over it, like a section line) */
 U.cH=new Int32Array(n*n).fill(-1);U.cY=new Float32Array(n*n);for(let m=0;m<cl.length/4;m++){const i=cl[m*4+1],j=cl[m*4+2],q=j*n+i;U.cH[q]=cl[m*4];U.cY[q]=GY(X(i)+2,Z(j)-2)+cl[m*4+3]*3}
 U.cB=new Int16Array(n*n).fill(-1);J.blocks.forEach((b,k)=>{for(let j=Math.max(0,Math.floor((b[2]-g.oy)/g.cell));j<=Math.min(n-1,Math.floor((b[4]-g.oy)/g.cell));j++)for(let i=Math.max(0,Math.floor((b[1]-g.ox)/g.cell));i<=Math.min(n-1,Math.floor((b[3]-g.ox)/g.cell));i++)if(U.cB[j*n+i]<0&&inB(b,i,j))U.cB[j*n+i]=k});
 U.cK=new Int16Array(n*n).fill(-1);U.cKY=new Float32Array(n*n);U.grp.forEach((G_,k)=>{for(let m=G_.s;m<G_.s+G_.n;m++){const i=bl[m*3],j=bl[m*3+1],q=j*n+i;U.cK[q]=k;U.cKY[q]=GY(X(i)+2,Z(j)-2)+bl[m*3+2]}});
 /* the front line, yellow (the one yellow of this view), drawn over the plan */
 U.line=fat([0,0,0,1,0,0],{linewidth:3,color:0xffc20e});U.line.material.depthTest=false;U.line.frustumCulled=false;U.line.renderOrder=6;G.add(U.line);
 U.hOrd=J.houses.map((h,k)=>k).sort((a,b)=>J.houses[a][4]-J.houses[b][4]);U.hY=U.hOrd.map(k=>J.houses[k][4]);
 U.bOrd=U.bb.map((b,k)=>k).sort((a,b)=>U.bb[a].yc-U.bb[b].yc);U.bY=U.bOrd.map(k=>U.bb[k].yc);
 sqBlock.add(G);MO=G;IP=J;moKey='';moApply();return MO})().catch(e=>{moP=null;throw e}))}
/* what stands where the line is: her blocks south of it are built, the houses south of it (or under a built block) are erased */
function moState(yc){const U=MO.userData,J=IP,hN=moCnt(U.hY,yc),bN=moCnt(U.bY,yc),gone=new Int8Array(J.houses.length),on=new Int8Array(J.blocks.length);
 for(let s=0;s<bN;s++)on[U.bOrd[s]]=1;for(let s=0;s<hN;s++)gone[U.hOrd[s]]=1;U.hb.forEach((r,k)=>{if(!gone[k]&&r.some(b=>on[b]))gone[k]=1});return {gone,on,hN,bN}}
function moLine(yc,S){const U=MO.userData,g=IP.grid,c=M.c,n=g.n,z=-(yc-c[1]),j=Math.min(n-1,Math.max(0,Math.floor((yc-g.oy)/g.cell))),p=[];let py=null;
 for(let i=0;i<n;i++){const q=j*n+i,xa=g.ox+g.cell*i,xb=xa+g.cell;let h=Math.max(groundY(xa,yc),groundY(xb,yc));const k=U.cH[q],b=U.cB[q],gk=U.cK[q];
  if(k>=0&&!S.gone[k])h=Math.max(h,U.cY[q]);if(b>=0&&S.on[b]){const B=U.bb[b];h=Math.max(h,B.hi+5.5+3*Math.min(B.n,MOV.cap))}if(gk>=0&&U.grp[gk].on)h=Math.max(h,U.cKY[q]);
  h+=.6;if(py!==null&&Math.abs(py-h)>.01)p.push(xa-c[0],py,z,xa-c[0],h,z);p.push(xa-c[0],h,z,xb-c[0],h,z);py=h}
 U.line.geometry.setPositions(p)}
function moGeo(S){const U=MO.userData,J=IP,A=U.hm.instanceMatrix.array,o=new THREE.Object3D();
 const GA=U.gm.instanceMatrix.array;J.houses.forEach((h,k)=>{const v=S.gone[k]?0:1;if(U.hs[k]===v)return;U.hs[k]=v;const [s,m]=U.hr[k];if(!m)return;const a=s*16,b=(s+m)*16;
  if(v){A.set(U.h0.subarray(a,b),a);GA.fill(0,a,b)}else{A.fill(0,a,b);GA.set(U.g0.subarray(a,b),a)}});U.hm.instanceMatrix.needsUpdate=U.gm.instanceMatrix.needsUpdate=true;
 {const P=U.roofL.geometry.attributes.position,out=P.array;let w=0;U.roofS.forEach((a,k)=>{if(!S.gone[k]){out.set(a,w);w+=a.length}});P.needsUpdate=true;U.roofL.geometry.setDrawRange(0,w/3)}
 const B=U.bm,BL=U.bL.geometry.attributes.position.array;let bw=0;U.bb.forEach((b,k)=>{const m=Math.min(b.n,MOV.cap),h=5.5+3*m;if(S.on[k]){o.position.set(b.x,b.lo-1,b.z);o.scale.set(b.w,b.hi-b.lo+1+h,b.d)}else{o.position.set(0,-1e4,0);o.scale.set(0,0,0)}o.updateMatrix();B.setMatrixAt(k,o.matrix);
  if(!S.on[k]){if(b.lab)b.lab.visible=false;return}
  {const y=b.hi+h+.12,x0=b.x-b.w/2,x1=b.x+b.w/2,z0=b.z-b.d/2,z1=b.z+b.d/2;BL.set([x0,y,z0,x1,y,z0,x1,y,z0,x1,y,z1,x1,y,z1,x0,y,z1,x0,y,z1,x0,y,z0],bw);bw+=24}
  const txt=b.t==='s'?L('الدولة · R+'+m,'STATE · R+'+m):L('المستثمر · R+'+m,'INVESTOR · R+'+m),lw=Math.min(b.w,40),ld=Math.min(b.d,10);
  if(!b.lab){b.lab=new THREE.Mesh(new THREE.PlaneGeometry(lw,ld).rotateX(-Math.PI/2));b.lab.renderOrder=4;MO.add(b.lab)}
  b.lab.material=b.labs[txt]||(b.labs[txt]=faceText(txt,lw,ld,b.t==='s'?'#111111':'#f2f2ee'));b.lab.position.set(b.x,b.hi+h+.3,b.z);b.lab.visible=true});B.instanceMatrix.needsUpdate=true;U.bL.geometry.attributes.position.needsUpdate=true;U.bL.geometry.setDrawRange(0,bw/3);
 const K=U.km.instanceMatrix.array;for(const G_ of U.grp){const v=G_.kind==='district'?G_.yc>=moY():G_.ov.reduce((t,[k,m])=>t+(S.on[k]?m:0),0)<=.25*G_.n;if(v===G_.on)continue;G_.on=v;
  if(v)K.set(U.k0.subarray(G_.s*16,(G_.s+G_.n)*16),G_.s*16);else K.fill(0,G_.s*16,(G_.s+G_.n)*16);if(G_.lab)G_.lab.visible=v}U.km.instanceMatrix.needsUpdate=true}
/* the numbers, counted from the plan as it stands: rooms of 16 m2 in the houses that stay (used as in year 1), the State's flats in its blocks, the investor's floors */
function moCount(S){const J=IP,u=J.scheme.rooms_used/J.scheme.rooms_y1;let rooms=0,gone=0,goneH=0,stA=0,saA=0;
 J.houses.forEach((h,k)=>{if(S.gone[k]){gone++;goneH+=h[1]}else rooms+=h[2]});
 J.blocks.forEach((b,k)=>{if(!S.on[k])return;const A=(b[3]-b[1])*(b[4]-b[2])*(Math.min(b[5],MOV.cap)+1);if(b[0]==='s')stA+=A;else saA+=A});
 const D=Math.round(J.today*MOV.stay/100),homes=Math.floor(u*rooms*16/MOV.m2+1e-6),flats=Math.floor(.8*stA/MOV.m2),inH=Math.min(D,homes),inF=Math.min(D-inH,flats);
 return {D,inH,inF,flats,without:D-inH-inF,sale:Math.round(saA/10)*10,gone,goneH}}
function moNums(S){if(!moEl||!IP)return;const n=moCount(S),f=v=>Number(v).toLocaleString('en-US'),put=(k,h)=>{const e=moEl.querySelector(`[data-n=${k}]`);if(e)e.innerHTML=h};
 put('res',`${L(`${f(n.inH)} أسرة في بيوتها`,`${f(n.inH)} households in their homes`)}<br><b>${L(`${f(n.without)} أسرة بلا مكان`,`${f(n.without)} households without a place`)}</b>`);
 put('si',`${L(`${f(n.inF)} أسرة في شقق الدولة`,`${f(n.inF)} households in the State’s flats`)}<br>${L(`${f(n.sale)} م² للبيع`,`${f(n.sale)} m² for sale`)}`);
 put('clash',n.gone?L(`${f(n.gone)} بيت ينمسح · ${f(n.goneH)} أسرة`,`${f(n.gone)} houses erased · ${f(n.goneH)} households`):'')}
function moApply(){if(!MO||!IP)return;const U=MO.userData,yc=moY(),zc=-(yc-M.c[1]);U.pN.constant=zc;U.pS.constant=-zc;
 const S=moState(yc),key=S.hN+'|'+S.bN+'|'+MOV.cap;if(key!==U.key){U.key=key;moGeo(S)}moLine(yc,S);
 const nk=key+'|'+MOV.stay+'|'+MOV.m2+'|'+(window.Locale?.language||'');if(nk!==moKey){moKey=nk;moNums(S)}need=true}
async function moSet(on){if(on===moOn&&(!on||MO))return;
 if(on){try{await buildMorph()}catch(e){console.warn('interests',e);return}if(progOn)setProg(false);if(xpOn)setXp(false);setSection(0);moOn=true;if(anim){const a=anim;anim=null;a.res&&a.res()}
  if(stepCap)stepCap.hidden=true;const st=bar?.querySelector('.v3dSt');if(st)st.hidden=true;bar?.querySelector('[data-s]')?.classList.remove('on');bar?.querySelector('[data-inv]')?.classList.remove('on');
  sqBlock.visible=true;pitOff=false;SCU.uScheme.value=SCU.uNight.value=1;if(scheme)scheme.visible=false;if(GI)GI.visible=false;MO.visible=true;moPit(false);if(!planOn)setPlan(true);MO.userData.key='';moKey='';moApply()}
 else{moOn=false;moPit(true);if(MO)MO.visible=false;if(scheme)scheme.visible=schemeOn&&schemeKind==='res';if(GI)GI.visible=schemeOn&&schemeKind==='inv';
  bar?.querySelector('[data-s]')?.classList.toggle('on',schemeOn&&schemeKind==='res');bar?.querySelector('[data-inv]')?.classList.toggle('on',schemeOn&&schemeKind==='inv');stepUI()}
 moUI();need=true}
async function moToggle(){if(moBusy)return;moBusy=true;try{if(moOn)await moSet(false);else{if(!(schemeOn&&schemeKind==='res'))await setScheme('res');await moSet(true)}}finally{moBusy=false}}
async function moInput(r){const k=r.dataset.k;if(k==='land')moGoal=r.value/1000;else MOV[k]=+r.value;moVals();if(moOn){moApply();return}if(moBusy)return;moBusy=true;try{if(!(schemeOn&&schemeKind==='res'))await setScheme('res');await moSet(true)}finally{moBusy=false}}
function moVals(){if(!moEl)return;for(const r of moEl.querySelectorAll('input[data-k]')){const k=r.dataset.k,v=k==='land'?Math.round(moGoal*1000):MOV[k];if(+r.value!==v)r.value=v}
 const s=(k,t)=>{const e=moEl.querySelector(`[data-v=${k}]`);if(e)e.textContent=t};s('stay',MOV.stay+'%');s('m2',MOV.m2+' · '+(MOV.m2/4.1).toFixed(1)+' '+L('م² للشخص','m² a person'));s('cap','R+'+MOV.cap)}
function moUI(){if(!moEl)return;moEl.hidden=!active||!moOn;bar?.querySelector('[data-mo]')?.classList.toggle('on',moOn);if(legend)legend.style.visibility=moOn?'hidden':'';moVals()}
function moStep(){moT+=(moGoal-moT)*.18;if(Math.abs(moGoal-moT)<.002)moT=moGoal;moApply()}
/* the two groups laid beside the square (her 02.12 anatomy rule: controls on the model, no side panel): the residents at the north, the State and the
   investor at the boulevard, the land slider along the east edge with its handle on the front line */
function moHTML(){const sw=(c,t,x='')=>`<span>${t}<i style="background:${c};${x}"></i></span>`;
 return `<div class="moLand"><input type="range" data-k="land" min="0" max="1000" dir="ltr" aria-label="${L('الأرض اللي ياخذوها','the land they take')}"></div><div class="moC" data-n="clash"></div>`+
 `<div class="moG moGr"><b>${L('السكان','the residents')}</b><label class="moS"><span>${L('الأسر اللي تضلّ','households who stay')} <i data-v="stay"></i></span><input type="range" data-k="stay" min="20" max="100" step="5" dir="ltr"></label>`+
 `<label class="moS"><span>${L('م² للأسرة','m² a household')} <i data-v="m2"></i></span><input type="range" data-k="m2" min="24" max="64" step="8" dir="ltr"></label><p class="moN" data-n="res"></p></div>`+
 `<div class="moG moGs"><b>${L('الدولة والمستثمر','the State and the investor')}</b><label class="moS"><span>${L('حقوق البناء','building rights')} <i data-v="cap"></i></span><input type="range" data-k="cap" min="1" max="5" step="1" dir="ltr"></label><p class="moN" data-n="si"></p></div>`+
 `<div class="moLg">${sw('#f4f4f0',L('بيوت السكان','the residents’ homes'))}${sw('#b6b6b2',L('سكن الدولة','the State’s housing'))}${sw('#5e5e5c',L('المستثمر','the investor'),'outline:1px solid #8a8983;outline-offset:-1px')}${sw('#8c8c89',L('جامع، مدرسة، حمّام، سوق، مستوصف','mosque, school, hammam, souk, clinic'))}`+
 `${sw('#3a3a38',L('بيت انمسح','erased house'),'outline:1px solid #6a6a68;outline-offset:-1px')}${sw('#FFC20E',L('خط التماس','the front line'),'height:3px')}`+
 `<small>${L('غرف 16 م² (قاعدة السكان) · 4.1 شخص للأسرة (Beier 2019) · شقق الدولة: 80% من مساحة طوابقها (افتراض)','rooms of 16 m² (the residents’ rule) · 4.1 people a household (Beier 2019) · the State’s flats: 80 % of its floor area (assumption)')}</small></div>`}
function placeMo(){if(!moEl||moEl.hidden||!IP||!SC||!MO)return;const g=IP.grid,c=M.c,S=g.n*g.cell,W=cv.clientWidth,H=cv.clientHeight,E=g.ox+S,N=g.oy+S,v=new THREE.Vector3(),m=208;
 const P=(fx,fy)=>{const y=groundY(Math.min(Math.max(fx,g.ox),E),Math.min(Math.max(fy,g.oy),N))||SC.center[1];v.set(fx-c[0],y,-(fy-c[1]));sqBlock.localToWorld(v).project(cam);return [(v.x+1)/2*W,(1-v.y)/2*H]};
 const st=(q,o)=>{const e=moEl.querySelector(q);if(e)Object.assign(e.style,o)},[ax,ay]=P(E+8,MOY[0]),[bx,by]=P(E+8,MOY[1]),[hx,hy]=P(E+8,moY());
 st('.moLand',{left:ax+'px',top:ay+'px',width:Math.hypot(bx-ax,by-ay)+'px',transform:`rotate(${Math.atan2(by-ay,bx-ax)*180/Math.PI}deg)`});st('.moC',{left:(hx+18)+'px',top:hy+'px'});
 /* the groups stand beside the square: the residents at its north-west corner, the State and the investor at its south-east corner (by the boulevard),
    the legend at its south-west corner; in the axo (any of its four views) they stand around the square's outline on the screen: the residents
    top left, the legend and the State and the investor hanging below it (the land slider and the clash run along the east edge);
    in the perspective they keep to the corners of the screen, off the model */
 if(planOn){const [tx,ty]=P(g.ox,N),[sx,sy]=P(E,g.oy),[wx,wy]=P(g.ox,g.oy);
  st('.moGr',{left:Math.max(tx-40,m)+'px',top:Math.max(ty,64)+'px'});st('.moGs',{left:Math.min(sx+44,W-m)+'px',top:sy+'px',transform:'translate(0,-100%)'});st('.moLg',{left:Math.max(wx-40,m)+'px',top:wy+'px',transform:'translate(-100%,-100%)'})}
 else if(axo){const q=[P(g.ox,g.oy),P(E,g.oy),P(E,N),P(g.ox,N)],xs=q.map(a=>a[0]),ys=q.map(a=>a[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  st('.moGr',{left:Math.max(x0-40,m)+'px',top:Math.max(y0,64)+'px'});st('.moGs',{left:Math.min(x1+44,W-m)+'px',top:Math.min(y1+16,H-200)+'px',transform:'translate(0,0)'});st('.moLg',{left:Math.max(x0-40,m)+'px',top:Math.min(y1+16,H-240)+'px',transform:'translate(-100%,0)'})}
 else{st('.moGr',{left:(m+8)+'px',top:'84px'});st('.moGs',{left:(W-m-8)+'px',top:(H-100)+'px',transform:'translate(0,-100%)'});st('.moLg',{left:(m+8)+'px',top:(H-100)+'px',transform:'translate(-100%,-100%)'})}
 /* 06.12 (her «مقلتشة»): when the square is small on the screen the residents' group and the legend fell on each other: the legend steps below the group */
 {const gr=moEl.querySelector('.moGr'),lg=moEl.querySelector('.moLg');if(gr&&lg){const A=gr.getBoundingClientRect(),B=lg.getBoundingClientRect();if(B.top<A.bottom+10&&B.bottom>A.top-10&&B.left<A.right&&B.right>A.left)lg.style.top=(parseFloat(lg.style.top)+A.bottom+12-B.top)+'px'}}
 /* the front line is drawn over the plan; in 3D it lies on the ground and the houses standing on it hide it */
 const lm=MO.userData.line.material;if(lm.depthTest===!!planOn){lm.depthTest=!planOn;lm.needsUpdate=true}}
/* 3D = the axo of the lifted piece (like the schemes), framed on the square */
function moAxo(){if(!SC)return;if(!axo)setAxo(true);const t=new THREE.Vector3(SC.center[0],SC.center[1]+EXH+SCH_LIFT*.75,SC.center[2]),d=camO.position.clone().sub(ctrl.target).normalize();
 fly({t,p:t.clone().addScaledVector(d,6000)});camO.zoom=3.2;camO.updateProjectionMatrix();liftScheme(ease(Math.min(1,Math.max(0,ex))));need=true}
/* the yellow rule grid in the pit (the residents' 4 m rooms) steps aside here: the one yellow is the front line */
function moPit(v){pitG?.children.forEach(o=>{if(o.isLineSegments&&o.material?.color?.getHex?.()===0xffc20e)o.visible=v})}
// ---------- the section (her 29.11: "the section is bad, it zooms; the bar we drag parallel to the axo, not below; it must be closed; four
// views"): a vertical plane cuts the lifted piece from the side nearest the camera; what it cuts is filled (stencil caps: the buildings black,
// the ground dark earth) and the floors show as white lines on the cut; the camera does not move; the bar lies along the piece ----------
const secPlane=new THREE.Plane(new THREE.Vector3(0,0,-1),1e5);let secS=0,viewK=0,secAx={axis:'z',s:1},capY=[0,1];
const capGroups=[],slabSrc={};let secTrack=null,secLines=null;
function clipAll(root){root.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of ms){if(!m.clippingPlanes){m.clippingPlanes=[secPlane];m.needsUpdate=true}}})}
function inner(grp,m){const b=new THREE.Mesh(m.geometry,new THREE.MeshLambertMaterial({color:0x8f8f8b,side:THREE.BackSide}));b.receiveShadow=true;grp.add(b);m.userData.inner=b}
function peopleIn(grp,T){}
function capGroup(meshes,color,order,parent){const st=[],base={depthWrite:false,depthTest:false,colorWrite:false,stencilWrite:true,stencilFunc:THREE.AlwaysStencilFunc,clippingPlanes:[secPlane]};
 const bk=new THREE.MeshBasicMaterial({...base,side:THREE.BackSide,stencilFail:THREE.IncrementWrapStencilOp,stencilZFail:THREE.IncrementWrapStencilOp,stencilZPass:THREE.IncrementWrapStencilOp});
 const fr=new THREE.MeshBasicMaterial({...base,side:THREE.FrontSide,stencilFail:THREE.DecrementWrapStencilOp,stencilZFail:THREE.DecrementWrapStencilOp,stencilZPass:THREE.DecrementWrapStencilOp});
 for(const m of meshes)for(const mt of [bk,fr]){const x=new THREE.Mesh(m.geometry,mt);x.renderOrder=order;x.visible=false;x.frustumCulled=false;m.parent.add(x);st.push(x)}
 const cm=new THREE.MeshLambertMaterial({color,side:THREE.DoubleSide,stencilWrite:true,stencilRef:0,stencilFunc:THREE.NotEqualStencilFunc,stencilFail:THREE.ReplaceStencilOp,stencilZFail:THREE.ReplaceStencilOp,stencilZPass:THREE.ReplaceStencilOp});
 const cap=new THREE.Mesh(new THREE.PlaneGeometry(1,1),cm);cap.renderOrder=order+.1;cap.visible=false;cap.onAfterRender=r=>r.clearStencil();parent.add(cap);capGroups.push({meshes,st,cap});}
const shownUp=o=>{while(o){if(!o.visible)return false;o=o.parent}return true};
function setSection(v){secS=v;const g=SC&&SC.grid;if(!g)return;const L=g.ni*g.cell,a=secAx.axis,s=secAx.s,lo=a==='z'?g.z0:g.x0,near=s>0?lo+L:lo,c=near-s*L*v,on=v>.001;
 secPlane.normal.set(a==='x'?-s:0,0,a==='z'?-s:0);secPlane.constant=on?s*c:1e5;
 for(const gr of capGroups){const sh=on&&shownUp(gr.meshes[0]);gr.st.forEach(m=>m.visible=sh);gr.cap.visible=sh;
  if(sh){gr.cap.rotation.set(0,a==='x'?Math.PI/2:0,0);gr.cap.position.set(a==='x'?c:g.x0+L/2,(capY[0]+capY[1])/2,a==='z'?c:g.z0+L/2);gr.cap.scale.set(L+40,capY[1]-capY[0],1)}}
 secFloors(on,a,c,s);need=true}
// the floors where the plane cuts them: white lines on the cut, a hair in front of it
function secFloors(on,a,c,s){if(!secLines)return;const P=secLines.geometry.attributes.position,out=P.array;let n=0;
 if(on)for(const k of ['res','inv']){const T=slabSrc[k];if(!T)continue;if(k==='res'&&!(scheme&&scheme.visible))continue;if(k==='inv'&&!(GI&&GI.visible))continue;const ax=a==='x'?0:2;
  for(let i=0;i+8<T.length&&n+6<=out.length;i+=9){const d0=T[i+ax]-c,d1=T[i+3+ax]-c,d2=T[i+6+ax]-c;if((d0>0&&d1>0&&d2>0)||(d0<0&&d1<0&&d2<0))continue;
   const pts=[];const ed=[[0,1,d0,d1],[1,2,d1,d2],[2,0,d2,d0]];for(const [u,w,du,dw] of ed){if((du>0)!==(dw>0)){const t=du/(du-dw);for(let q=0;q<3;q++)pts.push(T[i+u*3+q]+(T[i+w*3+q]-T[i+u*3+q])*t)}}
   if(pts.length>=6){for(let q=0;q<6;q++)out[n+q]=pts[q];out[n+ax]=out[n+3+ax]=c+s*.12;n+=6}}}
 P.needsUpdate=true;secLines.geometry.setDrawRange(0,n/3);secLines.visible=on&&n>0}
// the bar: laid along the side of the lifted piece, from its near edge to its far edge, in the axo's own direction
function placeTrack(){if(!secTrack)return;bar?.querySelector('[data-x]')?.toggleAttribute('hidden',!(axo&&schemeOn&&schemeKind==='res'));const on=axo&&schemeOn&&!!SC&&!planOn&&!xpOn&&!moOn&&(!stepK||(stepK>=4&&stepK<=6));secTrack.hidden=!on;bar?.querySelector('[data-r]')?.toggleAttribute('hidden',!axo);if(!on)return;
 const g=SC.grid,L=g.ni*g.cell,a=secAx.axis,s=secAx.s,y=capY[1]+2,off=22;const lo=a==='z'?g.z0:g.x0,near=s>0?lo+L:lo,far=near-s*L;
 const side=(o)=>{const ol=a==='z'?g.x0:g.z0,v=[];for(const t of [near,far]){const p=a==='z'?new THREE.Vector3(o<0?ol-off:ol+L+off,y,t):new THREE.Vector3(t,y,o<0?ol-off:ol+L+off);v.push(sqBlock.localToWorld(p).project(cam))}return v};
 const W=cv.clientWidth,H=cv.clientHeight,px=v=>[(v.x+1)/2*W,(1-v.y)/2*H];let [A,B]=side(-1);const [C,D]=side(1);if(px(C)[0]+px(D)[0]<px(A)[0]+px(B)[0])[A,B]=[C,D];
 const [x0,y0]=px(A),[x1,y1]=px(B),len=Math.hypot(x1-x0,y1-y0),ang=Math.atan2(y1-y0,x1-x0)*180/Math.PI;
 Object.assign(secTrack.style,{left:x0+'px',top:y0+'px',width:len+'px',transform:`rotate(${ang}deg)`})}
// four views of the axo (her 29.11): the camera turns a quarter around the piece; the cut always comes from the side nearest to it
function setView(k){viewK=((k%4)+4)%4;const DG=Math.PI/180;let dx=-Math.cos(45*DG)*C33+Math.sin(45*DG)*S33,dy=Math.tan(35.26*DG),dz=Math.cos(45*DG)*S33+Math.sin(45*DG)*C33;
 const ph=viewK*Math.PI/2,rx=dx*Math.cos(ph)+dz*Math.sin(ph),rz=-dx*Math.sin(ph)+dz*Math.cos(ph),v=new THREE.Vector3(rx,dy,rz).normalize();
 secAx=Math.abs(rz)>=Math.abs(rx)?{axis:'z',s:Math.sign(rz)}:{axis:'x',s:Math.sign(rx)};
 if(axo){const t=ctrl.target.clone();camO.position.copy(t).addScaledVector(v,6000);camO.lookAt(t);ctrl.update()}
 const r=secTrack?.querySelector('input');if(r)r.value=0;setSection(0)}
function secUI(){placeTrack();if(!(axo&&schemeOn)){const r=secTrack?.querySelector('input');if(r)r.value=0;secPlane.constant=1e5;secS=0;for(const gr of capGroups){gr.st.forEach(m=>m.visible=false);gr.cap.visible=false}if(secLines)secLines.visible=false}}
// ---------- 2D inside a scheme (her 29.11: "the 2D must show the plan, not go back to Casa"): the scheme seen straight from above ----------
let planOn=false;
function setPlan(on){planOn=on;const b=bar?.querySelector('.v3dX');if(b)b.textContent=on?'3D':'2D';
 if(on){if(axo)setAxo(false);ex=exGoal=0;applyEx();const t=new THREE.Vector3(...SC.center),w=innerWidth,h=innerHeight,span=520;
  camO.left=-span*w/h/2;camO.right=span*w/h/2;camO.top=span/2;camO.bottom=-span/2;camO.zoom=1;camO.up.set(0,0,-1);camO.position.set(t.x,t.y+3000,t.z);camO.lookAt(t);camO.updateProjectionMatrix();
  ctrl.object=camO;ctrl.target.copy(t);ctrl.enableRotate=false;cam=camO;ctrl.update()}
 else{camO.up.set(0,1,0);ctrl.enableRotate=true;cam=camP;ctrl.object=camP;const t=new THREE.Vector3(...SC.center),d=new THREE.Vector3(-.42,.62,.9).normalize();ctrl.target.copy(t);fly({t,p:t.clone().addScaledVector(d,720)})}
 need=true}
// ---------- the program view (her 29.11: "the program is very clear in these pictures, ours not so much"; her references: CCTV one colour a
// program with its name, the shared decks yellow, the mass see-through): the homes go glass, every program takes its colour, the alleys, derbs
// and squares go yellow; a click on the legend shows one program alone, like CCTV's one diagram a program ----------
const PCOL=[['shop',0xd2d2ce],['workshop',0x8c8c89],['bakery',0xf4f4f0],['kuttab',0xf4f4f0],['mosque',0xf4f4f0],['school',0xf4f4f0],['hammam',0xf4f4f0],['souk',0xf4f4f0],['clinic',0xf4f4f0]];
// a hatch for one program (her 29.11: "a grey and black hatch for one kind of program"): 45 degree bands, laid on each face by its direction
function hatchMat(ca,cb){const m=new THREE.MeshLambertMaterial({color:0xffffff});m.userData.hu={uHA:{value:new THREE.Color(ca)},uHB:{value:new THREE.Color(cb)}};
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,m.userData.hu);sh.vertexShader='varying vec3 vHP;varying vec3 vHN;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHP=position;vHN=normal;');
  sh.fragmentShader='varying vec3 vHP;varying vec3 vHN;uniform vec3 uHA,uHB;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{vec3 n_=abs(vHN);float u_=n_.y>.5?vHP.x+vHP.z:(n_.x>n_.z?vHP.z+vHP.y:vHP.x+vHP.y);diffuseColor.rgb=mix(uHA,uHB,step(.5,fract(u_/1.2)));}')};
 m.customProgramCacheKey=()=>'hatch1';return m}
function setProg(on){if(!on&&xpOn){xpOn=false;xpGoal=0;bar?.querySelector('[data-x]')?.classList.remove('on')}progOn=on;progSel=null;bar?.querySelector('[data-p]')?.classList.toggle('on',on);if(!scheme)return;
 PV.home.material=on?PV.ghost:PV.homeMat;PV.kept.material=on?PV.ghost:PV.keptMat;PV.work.visible=PV.public.visible=!on;PG.visible=on;for(const k of ['home','kept','work','public'])if(PV[k]?.userData.inner)PV[k].userData.inner.visible=!on;   // the inside walls would show through the see-through homes
 const om=PV.opE.material;om.color.set(on?0xb4b4b0:0x3a3a3a);om.transparent=on;om.opacity=on?.13:1;om.needsUpdate=true;PV.houseE.visible=!on;if(laterG)laterG.visible=schemeLater&&!on;
 for(const o of PV.tags||[])o.visible=o.userData.lbl==='prog'?on:!on;showProg();legend?.classList.toggle('prog',on);need=true}
function showProg(){if(!PG)return;const sel=progOn?progSel:null;
 for(const m of PG.children){if(!m.userData.prog)continue;m.visible=true;const k=m.userData.prog,dim=!!sel&&sel!==k;
  if(k==='workshop'){const h=m.material.userData.hu;h.uHA.value.set(dim?0x3a3a39:sel===k?0xf0f0ec:0xb4b4b0);h.uHB.value.set(dim?0x2a2a2a:0x1c1c1c)}
  else m.material.color.set(dim?0x3a3a39:sel===k&&k==='shop'?0xf4f4f0:(PCOL.find(q=>q[0]===k)||[0,0xf4f4f0])[1])}
 PV.alleyMat.color.set(sel==='shared'?0xdcdcd8:0x0b0b0b);PV.squareMat.color.set(sel==='shared'?0xcacac6:0x3c3c3b);
 legend?.querySelectorAll('.lgProg [data-k]').forEach(e=>{e.classList.toggle('off',!!progSel&&e.dataset.k!==progSel);e.classList.toggle('sel',e.dataset.k===progSel)});need=true}
// ---------- the exploded axo (her 29.11: "would an exploded axo help explain the program?"): the piece comes apart in four layers, like her
// UNIDAD ESPEGEL reference: the shared ground stays, the ground floor (work and facilities) lifts off it, the homes above (see-through, so the
// ground floor reads under them), the growth on top as its dashed line; dashed lines up the corners, each layer named at its side ----------
const XP=[0,70,150,230];
function textSprite(txt){const rtl=/[؀-ۿ]/.test(txt),k=4,c=document.createElement('canvas'),g=c.getContext('2d'),f=`700 ${22*k}px Arial,Helvetica,sans-serif`;g.font=f;c.width=Math.ceil(g.measureText(txt).width)+24*k;c.height=38*k;
 g.font=f;g.textBaseline='middle';g.textAlign=rtl?'right':'left';if(rtl)g.direction='rtl';g.lineJoin='round';g.strokeStyle='rgba(8,8,8,.92)';g.lineWidth=7*k;const x=rtl?c.width-12*k:12*k;g.strokeText(txt,x,c.height/2+k);g.fillStyle='#fff';g.fillText(txt,x,c.height/2+k);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,depthWrite:false,transparent:true}));s.renderOrder=11;const H=15;s.scale.set(H*c.width/c.height,H,1);return s}
function xpBuild(){const g=SC.grid,L_=g.ni*g.cell,c=M.c,gy=(x,z)=>groundY(x+c[0],-z+c[1]);XG=new THREE.Group();XG.visible=false;sqBlock.add(XG);
 XG.userData.cs=[[g.x0,g.z0],[g.x0+L_,g.z0],[g.x0+L_,g.z0+L_],[g.x0,g.z0+L_]].map(([x,z])=>[x,gy(x,z),z]);
 XG.userData.corners=lines(new Float32Array(24),new THREE.LineDashedMaterial({color:0xffffff,dashSize:4,gapSize:4,transparent:true,opacity:.7}));XG.add(XG.userData.corners);
 XG.userData.plates=[1,2,3].map(()=>{const l=lines(new Float32Array(24),new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.75}));XG.add(l);return l});
 XG.userData.tags=[L('الأرض المشتركة · الأزقة والدروب والساحات','Shared ground · alleys, derbs, squares'),L('الأرضي · الشغل والمرافق','Ground floor · work and facilities'),L('البيوت · السنة الأولى','Homes · year 1'),L('النمو · بعدين','Growth · later')]
  .map(t=>{const s=textSprite(t),ln=lines(new Float32Array(6),new THREE.LineDashedMaterial({color:0xffffff,dashSize:2,gapSize:2,transparent:true,opacity:.8,depthTest:false}));ln.renderOrder=11;XG.add(s,ln);return [s,ln]})}
function setXp(on){if(!scheme)return;if(on&&!progOn)setProg(true);xpOn=on;xpGoal=on?1:0;if(on){if(!axo)setAxo(true);setSection(0)}
 bar?.querySelector('[data-x]')?.classList.toggle('on',on);if(laterG)laterG.visible=on||(schemeLater&&!progOn);if(!XG)xpBuild();
 if(SC&&axo){const t=new THREE.Vector3(SC.center[0],SC.center[1]+EXH+SCH_LIFT*.75+(on?110:0),SC.center[2]),d=camO.position.clone().sub(ctrl.target).normalize();fly({t,p:t.clone().addScaledVector(d,6000)});camO.zoom=on?1.55:2.1;camO.updateProjectionMatrix()}
 secUI();need=true}
function xpStep(){xpA+=(xpGoal-xpA)*.14;if(Math.abs(xpGoal-xpA)<.003)xpA=xpGoal;applyXp()}
function applyXp(){const e=ease(Math.min(1,Math.max(0,xpA)));if(PG)PG.position.y=XP[1]*e;if(HG)HG.position.y=XP[2]*e;if(laterG)laterG.position.y=XP[3]*e;
 if(PV.ghost&&progOn){PV.ghost.opacity=.045+.13*e;PV.opE.material.opacity=.13+.25*e}if(laterG)laterG.children.forEach(o=>{if(o.isLineSegments)o.material.opacity=.85-.55*e});
 if(XG){XG.visible=e>.02;const top=XP[3]*e+24,P=XG.userData.corners.geometry.attributes.position;XG.userData.cs.forEach(([x,y,z],i)=>{P.setXYZ(i*2,x,y,z);P.setXYZ(i*2+1,x,y+top,z)});P.needsUpdate=true;XG.userData.corners.computeLineDistances();
  XG.userData.plates.forEach((l,k)=>{const h=XP[k+1]*e,q=l.geometry.attributes.position,cs=XG.userData.cs;for(let i=0;i<4;i++){const [ax,ay,az]=cs[i],[bx,by,bz]=cs[(i+1)%4];q.setXYZ(i*2,ax,ay+h,az);q.setXYZ(i*2+1,bx,by+h,bz)}q.needsUpdate=true;l.visible=e>.05});
  const [x,y,z]=XG.userData.cs[2],H=[2,XP[1]*e+8,XP[2]*e+14,XP[3]*e+18];XG.userData.tags.forEach(([s_,ln],i)=>{const ly=y+H[i],lx=x+34;s_.position.set(lx+s_.scale.x/2,ly,z);const q=ln.geometry.attributes.position;q.setXYZ(0,x+2,ly,z);q.setXYZ(1,lx-2,ly,z);q.needsUpdate=true;ln.computeLineDistances();s_.material.opacity=ln.material.opacity=Math.max(0,(e-.5)*2)})}
 need=true}
// ---------- the seven steps (her 29.11: "a GIF diagram that shows how it grows, the process we thought of" and "the buttons feel like noise";
// 01.12 "yes, do it"): the residents' scheme told in seven states of the same axo, each with one sentence of its rule; they take the place of
// the year / later / program / explode buttons. Keys: right / down / page down = next, left / up / page up = back ----------
const STEPS=[
 ['الكاريان اليوم','The karyan today',n=>`${n.today.toLocaleString('en-US')} أسرة تسكن المربع اليوم، 400 × 400 م`,n=>`${n.today.toLocaleString('en-US')} households live in the square today, 400 × 400 m`],
 ['القاعدة: شبكة الغرف','The rule: a grid of rooms',()=>'يُطفأ الكاريان، ومكانه شبكة غرف 4 × 4 م داخل خطوط الدولة: 4 طوابق، و5 على البولفار',()=>'The karyan goes out; in its place a grid of 4 × 4 m rooms inside the State’s lines: 4 floors, 5 on the boulevard'],
 ['المشترك: الأزقة والدروب','The shared ground: alleys and derbs',()=>'الزقاق بعرض غرفة ولا يستقيم أكثر من 5 غرف. ولا غرفة أبعد من 3 غرف عن زقاق، وإلا ينفتح درب مسدود فوق مدخله ساباط',()=>'An alley is one room wide and runs straight 5 rooms at most. No room is more than 3 rooms from an alley; otherwise a dead-end derb opens, a sabat over its gate'],
 ['كل بيت يرجع قرب مكانه','Every house returns near its place',n=>`3 غرف للأسرة وفناء، وباب البيت على زقاق · ${n.home_y1.toLocaleString('en-US')} أسرة لها بيت بالسنة الأولى`,n=>`3 rooms a household and a patio, the door on an alley · ${n.home_y1.toLocaleString('en-US')} households with a home in year 1`],
 ['النمو: بعدين','Growth: later',()=>'العائلة تبني لفوق وتترك حوشًا، أو تنتشر وتترك الطابق الأخير لبعدين',()=>'A family builds up and keeps a yard, or spreads and keeps the top floor for later'],
 ['البرنامج','The program',()=>'الشغل بالأرضي على الأزقة الرئيسية والساحة، ولكل حي جامعه وفرنه وكتّابه',()=>'Work on the ground floor along the main alleys and the square; each neighbourhood its mosque, bakery and kuttab'],
 ['كل طبقة لحالها','Each layer on its own',()=>'الأرض المشتركة · الأرضي · البيوت · النمو',()=>'Shared ground · ground floor · homes · growth']];
function massVis(v){if(HG)HG.visible=v;for(const m of [PV.work,PV.public])if(m){m.visible=v&&!progOn;if(m.userData.inner)m.userData.inner.visible=v&&!progOn}if(PV.progE)PV.progE.visible=v}
async function setStep(k){k=Math.max(1,Math.min(7,k|0));if(!(schemeOn&&schemeKind==='res'))await setScheme('res');if(!scheme||!sqBlock)return;stepK=k;if(planOn)setPlan(false);if(!axo)setAxo(true);
 if(k<7&&xpOn)setXp(false);if(k<6&&progOn)setProg(false);setLater(k===5);
 const today=k===1;sqBlock.visible=k>=3;pitOff=today;SCU.uScheme.value=today?0:1;SCU.uNight.value=today?0:1;
 massVis(k>=4);if(PG&&k<6)PG.visible=false;PV.pave.color.set(k===3?0xb6b6b2:0x2e2e2d);   // step 3: the plots light, the alleys cut black out of them
 if(k===6&&!progOn)setProg(true);if(k===7&&!xpOn)setXp(true);
 if(k<4||k>6){const r=secTrack?.querySelector('input');if(r)r.value=0;setSection(0)}
 liftScheme(ease(Math.min(1,Math.max(0,ex))));stepUI();need=true}
function stepInit(){if(schemeOn&&schemeKind==='res'){if(!stepK)stepK=4}else if(stepK){stepK=0;pitOff=false;massVis(true);if(PV.pave)PV.pave.color.set(0x2e2e2d);if(schemeLater)setLater(false)}stepUI()}
function stepUI(){const res=schemeOn&&schemeKind==='res',st=bar?.querySelector('.v3dSt');if(st){st.hidden=!res;st.querySelectorAll('[data-st]').forEach(b=>b.classList.toggle('on',+b.dataset.st===stepK))}
 if(!stepCap)return;stepCap.hidden=!(res&&stepK&&SC);if(stepCap.hidden)return;const S=STEPS[stepK-1],n=SC.numbers,ar=L(1,0)===1;stepCap.dir=ar?'rtl':'ltr';
 stepCap.querySelector('b').textContent=(ar?'٠١٢٣٤٥٦٧'[stepK]:String(stepK))+' · '+(ar?S[0]:S[1]);stepCap.querySelector('span').textContent=ar?S[2](n):S[3](n)}
// the scheme lifts out of the block in the axonometric (her 29.11: "or an axo that pulls it up like the karyan"), dashed yellow lines down to its square
function liftScheme(e){if(!sqBlock)return;const k=schemeOn?e:0;sqBlock.position.y=liftH*k;if(pitG)pitG.visible=schemeOn&&k>.01&&!pitOff;
 if(schemeOn&&poolMat){poolMat.opacity=.8*(1-k);haloMat.opacity=1-k}for(const [q,o0] of PV.glowCopies||[])q.opacity=o0*(1-k);if(headMat)headMat.color.setScalar(schemeOn?1-.85*k:1);if(scOutline)scOutline.visible=schemeOn;
 if(scCorners){scCorners.visible=schemeOn&&k>.01;const p=scCorners.geometry.attributes.position;scCorners.userData.cs.forEach(([x,y,z],i)=>{p.setXYZ(i*2,x,y,z);p.setXYZ(i*2+1,x,y+liftH*k,z)});p.needsUpdate=true;scCorners.computeLineDistances();scCorners.material.opacity=.75*k}}
// the lift (axonometric): the block rises EXH metres, the ground under it comes back up, the void's edge and the lines down to it appear
function applyEx(){const e=ease(Math.min(1,Math.max(0,ex)));model.position.y=EXH*e;sink(1-e);
 const K=M.kar,c=M.c,p=corners.geometry.attributes.position;[[K[0],K[1]],[K[2],K[1]],[K[2],K[3]],[K[0],K[3]]].forEach(([fx,fy],i)=>{const x=fx-c[0],z=-(fy-c[1]),g=groundY(fx,fy);p.setXYZ(i*2,x,g,z);p.setXYZ(i*2+1,x,base0+EXH*e,z)});p.needsUpdate=true;corners.computeLineDistances();
 corners.material.opacity=.6*e;liftScheme(e);foot.material.opacity=.7*e;iso.material.opacity=.07*e;ctxMat.opacity=1-.5*e;labels.visible=e>.5;if(labels.visible&&!labelsPainted){labelsPainted=true;labels.children.forEach(o=>{if(o.isSprite)paintLabel(o)})}need=true}
function setNight(on){night=on;hemi.intensity=on?.12:1;hemi.color.set(on?0x9b9b9b:0xffffff);sun.intensity=on?0:2.3;sky=on?0x0a0a0b:0x141414;scene.background.set(sky);treeTone();
 poolMat.opacity=on?.8:.34;haloMat.opacity=on?1:.85;haloMat.size=on?11:9;glass.material.opacity=on?.14:.22;glassEdge.material.opacity=on?.42:.5;if(nightEdge)nightEdge.material.opacity=on?.9:0;need=true;bar?.querySelector('[data-n]')?.classList.toggle('on',on)}
function size(){if(!R||!cv.parentNode)return;const w=innerWidth,h=innerHeight;R.setSize(w,h,false);camP.aspect=w/h;camP.updateProjectionMatrix();const s=camO.userData.span||1900;camO.left=-s*w/h/2;camO.right=s*w/h/2;camO.top=s/2;camO.bottom=-s/2;camO.updateProjectionMatrix();fatMats.forEach(m=>m.resolution.set(w,h));need=true}
function cityFade(){if(legend&&!legend.classList.contains('far'))legend.classList.add('far')}   /* the city is always there, dim (no map layer any more) */
function loop(){if(!active&&!anim)return;requestAnimationFrame(loop);const ch=ctrl.update();if(anim)step();if(zoomS)zoomStep();if(xpA!==xpGoal)xpStep();if(moOn&&moT!==moGoal)moStep();
 if(Math.abs(ex-exGoal)>.002){ex+=(exGoal-ex)*.07;if(Math.abs(ex-exGoal)<=.002)ex=exGoal;applyEx()}cityFade();if(axo&&schemeOn)placeTrack();if(moOn)placeMo();if(ch||need||anim||zoomS){sheetClip();R.render(scene,cam);need=false}}
function clampTarget(){const D=M.dis,c=M.c,t=ctrl.target;t.x=Math.min(Math.max(t.x,D[0]-c[0]),D[2]-c[0]);t.z=Math.min(Math.max(t.z,-(D[3]-c[1])),-(D[1]-c[1]))}
// the camera exactly at the map's view, from straight above, north up (so the change of mode keeps every line where it was)
function mapPose(){const v=typeof view!=='undefined'?view:null,Hh=innerHeight;if(!v)return pose('district');const ax=v.x-7590,ay=v.y-17400,fx=C33*ax+S33*ay+515,fy=-S33*ax+C33*ay+305;
 const t=new THREE.Vector3(fx-M.c[0],groundY(fx,fy),-(fy-M.c[1])),d=(Hh/2)/(v.s*Math.tan(FOV/2*DEG)),north=new THREE.Vector3(S33,0,-C33);return{t,p:t.clone().addScaledVector(north,-d*.002).add(new THREE.Vector3(0,d,0))}}
function pose(k){const c=k==='near'?hmid:mid,d={district:4600,karyan:1350,near:560}[k],dir=new THREE.Vector3(-.42,k==='near'?.45:.62,.9).normalize();return{t:c.clone(),p:c.clone().addScaledVector(dir,d)}}
function fly(to,T=1600){zoomS=null;return new Promise(res=>{anim={t0:performance.now(),T,ft:ctrl.target.clone(),fp:cam.position.clone(),t:to.t,p:to.p,res}})}
function step(){const a=anim,u=Math.min(1,(performance.now()-a.t0)/a.T),e=ease(u);ctrl.target.lerpVectors(a.ft,a.t,e);cam.position.lerpVectors(a.fp,a.p,e);need=true;if(u>=1){anim=null;a.res&&a.res()}}
function setAxo(on){if(on){viewK=0;secAx={axis:'z',s:1}}if(!on&&xpOn){xpOn=false;xpA=xpGoal=0;applyXp()}if(on&&planOn){planOn=false;camO.up.set(0,1,0);ctrl.enableRotate=true;const b=bar?.querySelector('.v3dX');if(b)b.textContent='2D'}axo=on;exGoal=on?1:0;anim=null;zoomS=null;
 if(on){const t=new THREE.Vector3(mid.x,mid.y+EXH*.45,mid.z);camO.userData.span=1650;size();
  const dir=new THREE.Vector3(-Math.cos(45*DEG)*C33+Math.sin(45*DEG)*S33,Math.tan(35.26*DEG),Math.cos(45*DEG)*S33+Math.sin(45*DEG)*C33).normalize();
  camO.position.copy(t).addScaledVector(dir,6000);camO.zoom=1;camO.updateProjectionMatrix();ctrl.target.copy(t);cam=camO}
 else{cam=camP}ctrl.object=cam;ctrl.update();need=true;bar?.querySelector('[data-a]')?.classList.toggle('on',on);secUI()}
// the wheel: a smooth glide toward the point under the cursor (like the map)
const ray=new THREE.Raycaster(),pl=new THREE.Plane(new THREE.Vector3(0,1,0),0),v2=new THREE.Vector2(),hit=new THREE.Vector3();
function onWheel(e){if(!ready||!active)return;e.preventDefault();e.stopPropagation();anim=null;const dy=e.deltaMode===1?e.deltaY*33:e.deltaMode===2?e.deltaY*400:e.deltaY,f=Math.exp(dy*.0011);
 if(axo){const zs=(sheetOn||partyK)&&sheetZ;camO.zoom=Math.min(zs?sheetZ*1.5:40,Math.max(zs?sheetZ*.6:.25,camO.zoom/f));camO.updateProjectionMatrix();need=true;return}
 const d=cam.position.distanceTo(ctrl.target),goal=Math.min(ctrl.maxDistance,Math.max(ctrl.minDistance,(zoomS?zoomS.goal:d)*f));let p=ctrl.target.clone();
 if(dy<0){const r=cv.getBoundingClientRect();v2.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(v2,cam);pl.constant=-ctrl.target.y;if(ray.ray.intersectPlane(pl,hit)&&hit.distanceTo(ctrl.target)<d*1.5)p=hit.clone()}
 zoomS={goal,p};need=true}
function zoomStep(){const d=cam.position.distanceTo(ctrl.target),nd=d+(zoomS.goal-d)*.16,f=nd/d;cam.position.sub(zoomS.p).multiplyScalar(f).add(zoomS.p);ctrl.target.sub(zoomS.p).multiplyScalar(f).add(zoomS.p);clampTarget();if(Math.abs(nd-zoomS.goal)<.5)zoomS=null;need=true}
function mountUI(){if(!ui){ui=document.createElement('section');ui.id='view3d';ui.hidden=true;document.body.appendChild(ui);ui.addEventListener('wheel',onWheel,{capture:true,passive:false})}
 if(cv&&cv.parentNode!==ui){ui.innerHTML='';ui.appendChild(cv);if(bar)ui.appendChild(bar);if(legend)ui.appendChild(legend)}
 if(!bar){bar=document.createElement('div');bar.className='v3dBar';ui.appendChild(bar)}
 if(!legend){legend=document.createElement('div');legend.className='v3dLegend';ui.appendChild(legend)}
 bar.innerHTML=[['district',L('المقاطعة','district')],['karyan',L('الكاريان','karyan')]].map(([k,t])=>`<button data-v="${k}">${t}</button>`).join('')+`<span class="v3dSep"></span>`+
  `<button data-a class="${axo?'on':''}">${L('أكسونومتري','axonometric')}</button><button data-r${axo?'':' hidden'} title="${L('لفّي الأكسو ربع دورة','turn the axo a quarter')}">↻</button><span class="v3dSep"></span>`+
  `<button data-s class="${schemeOn&&schemeKind==='res'?'on':''}">${L('مقترح السكان','residents’ scheme')}</button><span class="v3dYr v3dSt"${schemeOn&&schemeKind==='res'?'':' hidden'}>${STEPS.map((q,i)=>`<button data-st="${i+1}" class="${stepK===i+1?'on':''}" title="${L(q[0],q[1])}">${L('١٢٣٤٥٦٧'[i],String(i+1))}</button>`).join('')}</span><button data-inv class="${schemeOn&&schemeKind==='inv'?'on':''}">${L('المستثمر والدولة','investor & State')}</button><button data-mo class="${moOn?'on':''}">${L('مين يقرّر؟','who decides?')}</button>`+
  `<span class="v3dI" title="${M?.sources||''} — ${L('اسحب: تحريك · الزر الأيمن: تدوير · العجلة: تقريب','drag: move · right-drag: turn · wheel: zoom')}">i</span><button class="v3dX">2D</button>`;
 bar.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{if(axo)setAxo(false);fly(pose(b.dataset.v))});bar.querySelector('[data-a]').onclick=()=>setAxo(!axo);bar.querySelector('[data-s]').onclick=()=>setScheme(schemeOn&&schemeKind==='res'&&!moOn?false:'res');bar.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>setStep(+b.dataset.st));if(!stepCap){stepCap=document.createElement('div');stepCap.className='v3dCap';stepCap.hidden=true;stepCap.innerHTML='<b></b><span></span>'}if(stepCap.parentNode!==ui)ui.appendChild(stepCap);stepUI();legend.onclick=e=>{const k=e.target.closest('.lgProg [data-k]')?.dataset.k;if(k){progSel=progSel===k?null:k;showProg()}};bar.querySelector('[data-inv]').onclick=()=>setScheme(schemeOn&&schemeKind==='inv'&&!moOn?false:'inv');bar.querySelector('[data-mo]').onclick=moToggle;bar.querySelector('.v3dX').onclick=()=>{if(moOn&&SC){if(planOn)moAxo();else setPlan(true)}else if(schemeOn&&SC)setPlan(!planOn);else exit()};bar.querySelector('[data-r]').onclick=()=>setView(viewK+1);if(!secTrack){secTrack=document.createElement('div');secTrack.className='v3dTrack';secTrack.hidden=true;secTrack.innerHTML='<input type="range" min="0" max="1000" value="0" dir="ltr" aria-label="section">';ui.appendChild(secTrack);secTrack.querySelector('input').oninput=e=>setSection(e.target.value/1000)}if(!moEl){moEl=document.createElement('div');moEl.className='v3dIn';moEl.hidden=true;ui.appendChild(moEl)}moEl.innerHTML=moHTML();if(moEl.parentNode!==ui)ui.appendChild(moEl);moEl.querySelectorAll('input[data-k]').forEach(r=>r.oninput=()=>moInput(r));moUI();
 legend.innerHTML=`<div class="lgModel"><span><i class="gl"></i>${L('بيوت الكاريان','Karyan houses')}</span><span><i class="ye"></i>${L('مهدوم','Erased')}</span><span><i style="background:#232323;outline:1px solid #6a6a6a"></i>${L('المباني · ملف الراينو','Buildings · her Rhino file')}</span><span><i style="background:#8f8f8b"></i>${L('المساجد','Mosques')}</span><span><i style="background:#a9a9a5"></i>${L('الأرصفة','Sidewalks')}</span><span><i style="background:#74746f"></i>${L('مساحة خضراء','Green plot')}</span><span><i style="background:#b3b3b1"></i>${L('الشوارع','Streets')}</span><span><i class="lp"></i>${L('لمبات: فراشة · ר','Lamps: butterfly · ר')}</span></div>`+
  `<div class="lgCity"><span><i style="background:#5a5a58"></i>${L('المدينة حوله (خافتة)','The city around (dim)')}</span></div>`+
  `<div class="lgScheme"><span><i style="background:#4a4a48;outline:1px solid #9a9a97"></i>${L('البيوت، السنة الأولى: كل بيت كتلة','Homes, year 1: each house one mass')}</span><span><i class="dash"></i>${L('غرف بعدين: خط بس (زر «بعدين»)','Rooms for later: a line only (“later”)')}</span>`+
  `<span><i style="background:#f4f4f0"></i>${L('المرافق: المساجد، المدرسة، الحمّام، السوق، المستوصف، الأفران، الكتّاب','Facilities: mosques, school, hammam, souk, clinic, bakeries, kuttab')}</span>`+
  `<span><i style="background:#0b0b0b;outline:1px solid #8a8a8a"></i>${L('المشترك: الأزقة والدروب','Shared: alleys and derbs')}</span><span><i style="background:#ffc20e"></i>${L('الساحات والملعب','Squares and the pitch')}</span>`+
  `<span><i class="grid"></i>${L('القاعدة: شبكة الغرف 4 م (بالحفرة، أكسونومتري)','The rule: the 4 m room grid (in the pit, axonometric)')}</span>`+
  `<span><i class="sq"></i>${L('المربع 400 × 400 م','The square, 400 × 400 m')}</span><span class="lgNum">${schemeNums()}</span></div>`+
  `<div class="lgProg"><b>${L('البرنامج · اضغطي على واحد','The program · click one')}</b>`+
  `<span data-k="shared"><i style="background:#0b0b0b;outline:1px solid #8a8a8a"></i>${L('المشترك: الأزقة الرئيسية 4 م، الساحات، 74 درب مع 72 ساباط','Shared: main alleys 4 m, squares, 74 derbs with 72 sabats')}</span>`+
  `<span data-k="shop"><i style="background:#d2d2ce"></i>${L('دكان العائلة: 265 غرفة على الأزقة والساحات','Family shops: 265 rooms on the alleys and squares')}</span>`+
  `<span data-k="workshop"><i class="hatch"></i>${L('ورشات: 266 غرفة على الأرض اللي تغرق، بلا سكن','Workshops: 266 rooms on flood-prone ground, no homes')}</span>`+
  `<span data-k="bakery"><i style="background:#f4f4f0"></i>${L('فرّان لكل حي (4)','A bakery in each neighbourhood (4)')}</span>`+
  `<span data-k="kuttab"><i style="background:#f4f4f0"></i>${L('كتّاب وروض: 7 غرف','Kuttab and nursery: 7 rooms')}</span>`+
  `<span data-k="mosque"><i style="background:#f4f4f0"></i>${L('المساجد، كل حي حول مسجده','The mosques, each neighbourhood around its own')}</span>`+
  `<span data-k="school"><i style="background:#f4f4f0"></i>${L('مدرسة E101: 14 قسم، 448 تلميذ (و4 بعدين)','School E101: 14 classes, 448 pupils (4 more later)')}</span>`+
  `<span data-k="souk"><i style="background:#f4f4f0"></i>${L('سوق مسقوف 288 م²','Covered souk 288 m²')}</span>`+
  `<span data-k="hammam"><i style="background:#f4f4f0"></i>${L('حمّام رجال ونساء 192 م²','Hammam, men and women, 192 m²')}</span>`+
  `<span data-k="clinic"><i style="background:#f4f4f0"></i>${L('مستوصف 96 م² على طريق دولة','Clinic 96 m² on a State road')}</span></div>`+
  `<div class="lgInv"><span><i class="wh"></i>${L('سكن الدولة (E3s R+3 و B4 R+4، دكاكين بالأرضي)','State housing (E3s R+3, B4 R+4, shops on the ground floor)')}</span>`+
  `<span><i style="background:#b6b6b2"></i>${L('المستثمر (FB5، R+5، 20.5 م، دكاكين بالأرضي)','The investor (FB5, R+5, 20.5 m, shops on the ground floor)')}</span>`+
  `<span><i style="background:#8c8c89"></i>${L('المدارس E101 و E91، روضة ومركز حي','Schools E101 and E91, kindergarten, community centre')}</span><span><i style="background:#0b0b0b;outline:1px solid #8a8a8a"></i>${L('طرق الدولة','State roads')}</span>`+
  `<span class="lgNum">${L('مقترح زميلة، من كتل مودلها هي','A classmate’s scheme, from the masses of her own model')}</span></div>`;legend.classList.toggle('sch',schemeOn&&schemeKind==='res');legend.classList.toggle('inv',schemeOn&&schemeKind==='inv');cityK=-1}
addEventListener("casa:lang",()=>{if(!ui||!ready)return;mountUI();moUI();if(typeof secUI==="function")secUI();door(active);need=true});/* 04.12.2026: the language switch rebuilds the bar, the legend and the slider texts */
function door(on){const b=document.getElementById('go3d');if(b)b.innerHTML=on?'<b>2D</b><small dir="ltr">'+L('الخريطة','map')+'</small>':'<b>3D</b><small dir="ltr">1:2 000</small>'}
async function enter(){if(active)return;active=true;door(true);mountUI();ui.hidden=false;if(!ready){ui.classList.add('on','wait');ui.dataset.wait=L('يبني المشهد…','building the scene…')}
 try{await build()}catch(e){console.warn('3D',e);active=false;door(false);ui.hidden=true;return}
 ui.classList.remove('on','wait');mountUI();
 ctl();
 const v=typeof view!=='undefined'?view:null,near=v&&v.s>.12&&v.s<1.2&&Math.hypot(v.x-7590,v.y-17400)<2500;
 if(!near&&window.Scales){Scales.go('district');await sleep(2350)}
 if(axo)setAxo(false);size();addEventListener('resize',size);const s=mapPose();ctrl.target.copy(s.t);camP.position.copy(s.p);ctrl.update();R.render(scene,cam);
 requestAnimationFrame(()=>ui.classList.add('on'));loop();await sleep(520);if(!active)return;await fly(pose('karyan'),2000)}
async function exit(){if(!active)return;if(sheetOn)sheet(false);if(partyK)await party(null);if(axo){setAxo(false);ex=exGoal=0;applyEx()}await fly(mapPose(),1500);ui.classList.remove('on');door(false);await sleep(520);active=false;ui.hidden=true;removeEventListener('resize',size)}
addEventListener('keydown',e=>{if(e.key==='Escape'&&active)exit()});
addEventListener('keydown',e=>{if(!active||!(schemeOn&&schemeKind==='res')||!stepK)return;if(e.target&&e.target.closest&&e.target.closest('input,textarea,select'))return;const d={ArrowRight:1,ArrowDown:1,PageDown:1,ArrowLeft:-1,ArrowUp:-1,PageUp:-1}[e.key];if(!d)return;e.preventDefault();e.stopImmediatePropagation();setStep(stepK+d)},true);
(function wait(){if(!window.DNA?.ready){setTimeout(wait,1000);return}setTimeout(()=>(window.requestIdleCallback||setTimeout)(()=>build().catch(e=>console.warn('3D',e)),{timeout:9000}),7000)})();
(function mount(){const a=document.getElementById('scaleLadder');if(!a){setTimeout(mount,500);return}if(document.getElementById('go3d'))return;const b=document.createElement('button');b.id='go3d';b.type='button';b.onclick=()=>active?exit():enter();a.appendChild(b);door(active);
 a.addEventListener('click',e=>{if(active&&e.target.closest('[data-k]'))exit()},true);new MutationObserver(()=>{if(!document.getElementById('go3d')){a.appendChild(b);door(active)}}).observe(a,{childList:true})})();
/* 08.12.2026 (3rd), her sheet: the karyan alone, with no context, as an axonometric she turns with the mouse (left drag turns, right drag
   moves); the plan and the section are drawn beside it by whyhere.js and freesec.js. o = the cell of the screen (px) the block fills.
   Nothing of the model changes: the context is only switched off while the sheet is on. */
let sheetOn=false,sheetZ=0,sheetO=null;
// the sheet's axo never runs under the plan or the section: it is drawn inside its own cell only, and the wheel stops at 1.5 x the fit
function sheetClip(){if((sheetOn||partyK)&&sheetO){const w=innerWidth,h=innerHeight,o=sheetO,x=Math.max(0,Math.round(o.x-w*.012)),b=Math.min(h,Math.round(o.y+o.h+4));R.setScissorTest(false);R.setClearColor(0x000000,1);R.clear();R.setScissor(x,h-b,w-x,b);R.setScissorTest(true)}else R.setScissorTest(false)}
function ctl(){if(!ctrl){ctrl=new OrbitControls(camP,cv);Object.assign(ctrl,{enableDamping:true,dampingFactor:.08,rotateSpeed:.55,panSpeed:.9,screenSpacePanning:false,minDistance:120,maxDistance:7000,maxPolarAngle:80*DEG,
   mouseButtons:{LEFT:THREE.MOUSE.PAN,MIDDLE:THREE.MOUSE.DOLLY,RIGHT:THREE.MOUSE.ROTATE},touches:{ONE:THREE.TOUCH.PAN,TWO:THREE.TOUCH.DOLLY_ROTATE}});ctrl.addEventListener('change',()=>{clampTarget();need=true})}}
function sheetCam(o){const w=innerWidth,h=innerHeight;if(!axo)setAxo(true);ex=exGoal=0;applyEx();anim=null;zoomS=null;
 const t=mid.clone(),dir=new THREE.Vector3(-Math.cos(45*DEG)*C33+Math.sin(45*DEG)*S33,Math.tan(35.26*DEG),Math.cos(45*DEG)*S33+Math.sin(45*DEG)*C33).normalize();
 camO.userData.span=1650;size();camO.position.copy(t).addScaledVector(dir,6000);ctrl.target.copy(t);
 const K=M.kar,kw=K[2]-K[0],kh=K[3]-K[1],bw=(kw+kh)*.7072,bh=(kw+kh)*.7072*.5774+95,k=Math.min(o.w/bw,o.h/bh)*1.05;
 camO.zoom=k*1650/h;sheetZ=camO.zoom;sheetO=o;camO.setViewOffset(w,h,-(o.x+o.w/2-w/2),-(o.y+o.h/2-h/2),w,h);camO.updateProjectionMatrix();ctrl.update();need=true}
/* 08.12 night, her call: the investor and the residents each get a sheet built like the karyan's (axo the hero, plan, section; party.js lays it out).
   The scheme stands in its own place (no lift) on black, fitted to the cell o. kind = 'inv' | 'res' | null (leave). */
let partyK=null;
async function party(kind,o){
 if(!kind){if(!partyK)return true;partyK=null;sheetO=null;partyOff();camO.clearViewOffset();ui?.classList.remove('sheet');if(schemeOn)await setScheme(false);need=true;return true}
 if(!active){active=true;door(true);mountUI();ui.hidden=false;if(!ready){ui.classList.add('on','wait');ui.dataset.wait=L('يبني المشهد…','building the scene…')}
  try{await build()}catch(e){console.warn('3D',e);active=false;door(false);ui.hidden=true;return false}
  ui.classList.remove('on','wait');mountUI();if(!active)return false;ctl();size();addEventListener('resize',size);requestAnimationFrame(()=>ui.classList.add('on'));loop()}
 else if(!ctrl||!ready)return false;
 if(sheetOn)await sheet(false);if(moOn)await moSet(false);
 if(!(schemeOn&&schemeKind===kind))await setScheme(kind);if(!schemeOn||!SC||!o)return false;
 if(!axo)setAxo(true);partyK=kind;ui.classList.add('sheet');scene.background.set(0x000000);ex=exGoal=0;applyEx();anim=null;zoomS=null;
 // lifted over the State's plan, steady (no turning, no drift: the hero stands still), with its life (cars, the trees in line)
 liftH=PARTY_LIFT;lifeBuild();if(lifeG)lifeG.visible=true;if(pitG?.userData.state){pitG.userData.state.visible=true;pitG.userData.grid.forEach(q=>q.visible=false)}liftScheme(1);ctrl.enableRotate=false;ctrl.enableDamping=false;
 // the residents: the exploded axo is the hero (her 09.12: bring the residents' exploded axo back): shared ground, ground floor, homes, growth, each layer on its own, named at its side
 const XPH=kind==='res'&&PG?XP[3]:0;if(XPH){if(!progOn)setProg(true);xpOn=true;xpA=xpGoal=1;if(laterG)laterG.visible=true;if(!XG)xpBuild();applyXp()}else if(xpOn){xpOn=false;xpA=xpGoal=0;applyXp();if(progOn)setProg(false)}
 const w=innerWidth,h=innerHeight,t=new THREE.Vector3(SC.center[0],SC.center[1]+(PARTY_LIFT+XPH)*.5,SC.center[2]),dir=new THREE.Vector3(-Math.cos(45*DEG)*C33+Math.sin(45*DEG)*S33,Math.tan(35.26*DEG),Math.cos(45*DEG)*S33+Math.sin(45*DEG)*C33).normalize();
 camO.userData.span=1650;size();camO.position.copy(t).addScaledVector(dir,6000);ctrl.target.copy(t);
 const bw=800*.7072,bh=bw*.5774+90+(PARTY_LIFT+XPH)*.8165,k=Math.min(o.w/bw,o.h/bh)*.97;
 camO.zoom=k*1650/h;sheetZ=camO.zoom;sheetO=o;camO.setViewOffset(w,h,-(o.x+o.w/2-w/2),-(o.y+o.h/2-h/2),w,h);camO.updateProjectionMatrix();ctrl.update();need=true;return true}
function partyOff(){liftH=SCH_LIFT;if(xpOn){xpOn=false;xpA=xpGoal=0;applyXp();if(progOn)setProg(false)}if(pitG?.userData.state){pitG.userData.state.visible=false;pitG.userData.grid.forEach(q=>q.visible=true)}if(lifeG)lifeG.visible=false;if(ctrl){ctrl.enableRotate=!planOn;ctrl.enableDamping=true}liftScheme(ease(Math.min(1,Math.max(0,ex))))}
// the life of the lifted piece (09.12, her references: line axos full of life): cars along the lane lines of the boulevard and of the State's roads,
// and every tree of the scheme again as a line crown; all of it the white transparent fill + the white line, placed by rule (seeded), lifted with the piece
function lifeBuild(){if(lifeG||!sqBlock||!PV.lanes)return;lifeG=new THREE.Group();const E=[],Fc=[],rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
 const box=(cx,cy,cz,hx,hy,hz,ca,sa)=>{const P=[];for(const sx of[-1,1])for(const sy of[0,1])for(const sz of[-1,1]){const lx=sx*hx,lz=sz*hz;P.push([cx+lx*ca-lz*sa,cy+sy*hy,cz+lx*sa+lz*ca])}
  for(const [i,j] of [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]])E.push(...P[i],...P[j]);
  for(const q of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]])Fc.push(...P[q[0]],...P[q[1]],...P[q[2]],...P[q[0]],...P[q[2]],...P[q[3]])};
 const Ln=PV.lanes;let run=0,next=6+rnd()*14,n=0;
 for(let i=0;i+5<Ln.length;i+=6){const ax=Ln[i],ay=Ln[i+1],az=Ln[i+2],dx=Ln[i+3]-ax,dz=Ln[i+5]-az,len=Math.hypot(dx,dz);if(len<.2)continue;run+=len;if(run<next)continue;run=0;next=13+rnd()*24;
  const ux=dx/len,uz=dz/len,side=rnd()<.5?-1:1,x=ax+dx/2-uz*side*1.8,z=az+dz/2+ux*side*1.8,y=(ay+Ln[i+4])/2+.06;box(x,y+.3,z,2.1,.6,.85,ux,uz);box(x-ux*.3*side,y+.9,z-uz*.3*side,1.1,.5,.76,ux,uz);n++}
 const hx=-Math.cos(45*DEG)*C33+Math.sin(45*DEG)*S33,hz=Math.cos(45*DEG)*S33+Math.sin(45*DEG)*C33,px=-hz,pz=hx,T=PV.t4||[];
 for(let t=0;t+3<T.length;t+=4){const x=T[t],y=T[t+1],z=T[t+2],h=(6.5+rnd()*4)*(T[t+3]||1),r=h*.4,ry=h*.33,cy=y+h*.64,f1=rnd()*6.28,f2=rnd()*6.28,N=28,ring=[];
  for(let k=0;k<N;k++){const a_=k/N*6.2832,q=1+.11*Math.sin(5*a_+f1)+.07*Math.sin(9*a_+f2);ring.push([x+px*r*q*Math.cos(a_),cy+ry*q*Math.sin(a_),z+pz*r*q*Math.cos(a_)])}
  for(let k=0;k<N;k++){const p=ring[k],q=ring[(k+1)%N];E.push(...p,...q);Fc.push(x,cy,z,...p,...q)}
  for(let k=0;k<14;k++){const a0=k/14*6.2832,a1=(k+1)/14*6.2832;E.push(x+r*.8*Math.cos(a0),cy-ry*.25,z+r*.8*Math.sin(a0),x+r*.8*Math.cos(a1),cy-ry*.25,z+r*.8*Math.sin(a1))}
  E.push(x,y,z,x,cy-ry*.7,z,x,cy-ry*.7,z,x+px*r*.35,cy-ry*.1,z+pz*r*.35,x,cy-ry*.55,z,x-px*r*.3,cy,z-pz*r*.3)}
 const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(Fc),3));const fm=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({color:0xf3f3ed,transparent:true,opacity:.12,side:THREE.DoubleSide,depthWrite:false}));fm.renderOrder=6;fm.frustumCulled=false;
 const le=lines(new Float32Array(E),new THREE.LineBasicMaterial({color:0xf3f3ed,transparent:true,opacity:.8}));le.renderOrder=7;le.frustumCulled=false;lifeG.add(fm,le);lifeG.userData.cars=n;sqBlock.add(lifeG)}
async function sheet(on,o){
 if(on&&partyK){partyK=null;sheetO=null;partyOff()}
 if(!on){if(!sheetOn)return true;sheetOn=false;scene.children.forEach(c=>{if('_sv' in c.userData){c.visible=c.userData._sv;delete c.userData._sv}});
  if(ctrl){ctrl.mouseButtons.LEFT=THREE.MOUSE.PAN;ctrl.mouseButtons.RIGHT=THREE.MOUSE.ROTATE}camO.clearViewOffset();scene.background.set(sky);sheetSkin(false);ui?.classList.remove('sheet');need=true;return true}
 if(!active){active=true;door(true);mountUI();ui.hidden=false;if(!ready){ui.classList.add('on','wait');ui.dataset.wait=L('يبني المشهد…','building the scene…')}
  try{await build()}catch(e){console.warn('3D',e);active=false;door(false);ui.hidden=true;return false}
  ui.classList.remove('on','wait');mountUI();if(!active)return false;ctl();size();addEventListener('resize',size);requestAnimationFrame(()=>ui.classList.add('on'));loop()}
 else if(!ctrl||!ready)return false;
 if(moOn)await moSet(false);if(schemeOn)await setScheme(false);
 if(!sheetOn){sheetOn=true;scene.children.forEach(c=>{if(c!==model&&!c.isLight&&c.type!=='Object3D'){c.userData._sv=c.visible;c.visible=false}});
  ctrl.mouseButtons.LEFT=THREE.MOUSE.ROTATE;ctrl.mouseButtons.RIGHT=THREE.MOUSE.PAN;scene.background.set(0x000000);sheetSkin(true);ui.classList.add('sheet')}
 if(o)sheetCam(o);return true}
/* the sheet's skin (her references, 08.12 night): frosted matt houses, a quiet city, ghost trees, faint lamps. A swap of materials on the way in,
   the originals put back on the way out. */
let SKM=null,skSave=null;
function skKind(x){const m=x.material,h=m.color?m.color.getHex():-1;if(x===glass)return'frost';if(x===glassEdge)return'frostE';if(x===groundMesh)return'ground';
 if(x.isInstancedMesh){if(m.alphaTest>0)return'leaf';if(h===0x3a3a3a)return'trunk';return null}
 if(x.isLineSegments||x.isLine){return h===0x5c5c5c?'ctxE':h===0xb8b8b4?'mosE':null}
 if(!x.isMesh)return null;if(h===0x232323)return'ctx';if(h===0x8f8f8b)return'mos';if(h===0xa9a9a5||h===0x6e6e6b)return'plate';if(m.map&&m.polygonOffset&&m.isMeshLambertMaterial&&!m.transparent)return'grass';return null}
function skMat(k,m){if(!SKM)SKM={frost:new THREE.MeshLambertMaterial({color:0xd6d5cf,emissive:0xffffff,emissiveIntensity:.16,transparent:true,opacity:.92}),
  frostE:new THREE.LineBasicMaterial({color:0x6f6f6c,transparent:true,opacity:.55,depthWrite:false}),
  ctx:new THREE.MeshLambertMaterial({color:0x242424}),ctxE:new THREE.LineBasicMaterial({color:0x565656}),plate:new THREE.MeshLambertMaterial({color:0x2e2e2d,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),
  mos:new THREE.MeshLambertMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:.6}),mosE:new THREE.LineBasicMaterial({color:0xffffff}),
  trunk:new THREE.MeshLambertMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:.4,transparent:true,opacity:.3,depthWrite:false})};
 if(SKM[k])return SKM[k];const c=m.clone();
 if(k==='ground')c.color.setHex(c.map?0x626260:0x2a2a29);else if(k==='grass')c.color.setHex(0x3a3a39);
 else if(k==='leaf'){c.color.setHex(0xffffff);c.emissive&&c.emissive.setHex(0xffffff);c.emissiveIntensity=.5;c.transparent=true;c.opacity=.16;c.depthWrite=false;c.alphaToCoverage=false}
 return c}
function sheetSkin(on){if(!model)return;model.traverse(x=>{const m=x.material;if(!m||Array.isArray(m))return;
  if(on){if(x.userData._sk)return;const k=skKind(x);if(!k)return;x.userData._sk=m;x.material=skMat(k,m);if(k==='leaf'||k==='trunk'){x.userData._cs=x.castShadow;x.castShadow=false}}
  else if(x.userData._sk){x.material=x.userData._sk;delete x.userData._sk;if('_cs' in x.userData){x.castShadow=x.userData._cs;delete x.userData._cs}}});
 if(on){if(!skSave)skSave=[haloMat?haloMat.opacity:0,poolMat?poolMat.opacity:0];if(haloMat)haloMat.opacity=.3;if(poolMat)poolMat.opacity=.14}
 else if(skSave){if(haloMat)haloMat.opacity=skSave[0];if(poolMat)poolMat.opacity=skSave[1];skSave=null}need=true}
function hide(){if(!active)return;if(sheetOn)sheet(false);if(partyK){partyK=null;sheetO=null;partyOff();camO.clearViewOffset();ui?.classList.remove('sheet');setScheme(false)}if(axo){setAxo(false);ex=exGoal=0;applyEx()}anim=null;zoomS=null;active=false;door(false);ui.classList.remove('on');ui.hidden=true;removeEventListener('resize',size)}
window.View3D={open:enter,close:exit,sheet,party,get partyOn(){return partyK},get life(){return lifeG},hide,get sheetOn(){return sheetOn},setNight,setAxo,setScheme,setLater,get ready(){return ready},get active(){return active},get debug(){return{setStep,get step(){return stepK},setView,setSection,setProg,setXp,get xp(){return xpA},moSet,moNow:v=>{moT=moGoal=v;moVals();moApply()},moVal:(k,v)=>{MOV[k]=v;moVals();moApply()},get moCounts(){return MO&&IP?moCount(moState(moY())):null},get MO(){return MO},moAxo,xpNow:v=>{xpA=xpGoal=v;applyXp()},get PV(){return PV},get HG(){return HG},get PG(){return PG},get laterG(){return laterG},setLater,placeTrack,get pitG(){return pitG},SCU,get scheme(){return scheme},scene,cam,camP,camO,ctrl,R,fly,pose,mapPose,setAxo,setNight,cityFade,applyEx,setEx:v=>{ex=exGoal=v;applyEx()},fatMats,labels,paintLabel,/* Rhamna anatomy (rhamna.js, 02.12.2026) reads these, nothing else */get model(){return model},get sun(){return sun},get hemi(){return hemi},get M(){return M},groundY,get axo(){return axo},get night(){return night},render(){need=true}}}};
