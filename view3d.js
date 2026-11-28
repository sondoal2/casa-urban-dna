/* The 3D of the atlas, third version (28.11.2026 evening: her notes on v2 + an exploded axonometric over a grainy black-and-white aerial).
   - A MODE of the map, not a page: the map flies to the district, the 3D takes exactly the same view from above, fades in, then tilts and
     closes in on the karyan; "2D" turns it back down and hands over to the map. The header and the scale strip stay.
   - The 1:2000 square is the lit, solid piece (a model insert with its sides); outside it the city is darker and dim, still 3D.
   - Her Rhino 3D base as drawn (prep/scene3d_v3.py → data/scene3d_v3.json + .bin): blocks as plinths each on its own level, buildings with their
     courtyards on their block, mosques and minarets, the 2150 karyan houses as frosted glass (fragile), the houses already demolished as yellow
     footprints (the atlas's yellow = erased), pitches with their markings, her trees (drawn leaves, no shimmer), the sidewalk lamps.
   - The ground is the place itself: Esri World Imagery, black and white, darkened, with grain, composed here from the tiles.
   - True heights (no exaggeration at this scale), soft 2 m contours; perspective / axonometric; day / night (the lamps light the street).
   Three.js r160 (import map). */
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const L=(ar,en)=>window.Locale&&(Locale.language==='ar'||Locale.language==='he')?ar:en;
const FOV=32,DEG=Math.PI/180,C33=Math.cos(33.3*DEG),S33=Math.sin(33.3*DEG);
let M=null,B=null,KH=null,buildP=null,ready=false,R,scene,camP,camO,cam,ctrl,cv,ui,bar,need=true,anim=null,zoomS=null,mid=null,hmid=null;
let night=false,axo=false,active=false,hemi,sun,lampHead,pools,glass,glassEdge,topMat,sky=0x161616,cityMat=null,cityK=-1,legend=null;
// the city map's legend (the colours of prep/district_ground.py), and the model's own
const LU=[['#585855','سكن','Housing'],['#767570','تجارة','Commerce'],['#343A42','صناعة','Industry'],['#3A4A3C','خضرة','Green'],['#46483A','زراعة','Farmland'],['#404040','مقبرة','Cemetery']];
// the city map shows from afar and is gone by the karyan view (perspective distance, or the axonometric's span)
function cityFade(){const d=axo?(camO.userData.span||1500)/camO.zoom*1.744:cam.position.distanceTo(ctrl.target),k=Math.min(1,Math.max(0,(d-1700)/1700));
 if(Math.abs(k-cityK)<.004)return;cityK=k;if(cityMat)cityMat.opacity=cityMat.map?.96*k:0;if(legend){legend.style.setProperty('--k',k.toFixed(3));legend.classList.toggle('far',k>.04)}need=true}
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),tick=()=>sleep(0);
function arr(n){const a=M.arrays[n];if(a.type==='f32')return new Float32Array(B,a.offset,a.length);const i=new Int16Array(B,a.offset,a.length),f=new Float32Array(a.length);for(let k=0;k<a.length;k++)f[k]=i[k]/10;return f}
function geo(pos){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.computeVertexNormals();return g}
function grid(h,[nx,ny,st],x0,y0,uv,skip){const pos=new Float32Array(nx*ny*3),u=uv?new Float32Array(nx*ny*2):null,idx=[],c=M.c;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i;pos[k*3]=x0+i*st-c[0];pos[k*3+1]=h[k]-M.zmin;pos[k*3+2]=-(y0+j*st-c[1]);if(u){u[k*2]=i/(nx-1);u[k*2+1]=j/(ny-1)}}
 for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){if(skip&&skip(x0+i*st,y0+j*st,st))continue;const a=j*nx+i,b=a+1,d=a+nx,e=d+1;idx.push(a,b,d,b,e,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));if(u)g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setIndex(idx);g.computeVertexNormals();return g}
function groundY(fx,fy){const [nx,ny,st]=M.kar_grid,k=M.kar;if(fx<k[0]||fx>k[2]||fy<k[1]||fy>k[3])return 0;const c=Math.min((fx-k[0])/st,nx-1.001),r=Math.min((fy-k[1])/st,ny-1.001),i=r|0,j=c|0,a=r-i,b=c-j,h=(p,q)=>KH[p*nx+q];
 return h(i,j)*(1-a)*(1-b)+h(i,j+1)*(1-a)*b+h(i+1,j)*a*(1-b)+h(i+1,j+1)*a*b-M.zmin}
// the square's sides: a skirt from its edge down below the lowest ground, so it reads as a solid piece set into the district
function skirt(){const [nx,ny,st]=M.kar_grid,K=M.kar,c=M.c;let lo=1e9;for(const v of KH)lo=Math.min(lo,v);const base=lo-M.zmin-8,pos=[];
 const P=(i,j)=>[K[0]+i*st-c[0],KH[j*nx+i]-M.zmin,-(K[1]+j*st-c[1])];
 const edge=[];for(let i=0;i<nx;i++)edge.push(P(i,0));for(let j=1;j<ny;j++)edge.push(P(nx-1,j));for(let i=nx-2;i>=0;i--)edge.push(P(i,ny-1));for(let j=ny-2;j>=0;j--)edge.push(P(0,j));
 for(let k=0;k<edge.length-1;k++){const a=edge[k],b=edge[k+1];pos.push(a[0],a[1],a[2],a[0],base,a[2],b[0],b[1],b[2],b[0],b[1],b[2],a[0],base,a[2],b[0],base,b[2])}
 return geo(new Float32Array(pos))}
// drawn leaves (her v1 trees, liked): small scribbled leaves with an ink edge, grey-green inside, mipmapped and anti-aliased so they never sparkle
function leafTexture(){const n=128,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.lineWidth=1.1;g.strokeStyle='rgba(40,40,36,.55)';g.fillStyle='#f6f5f0';
 for(let k=0;k<26;k++){const x=16+Math.random()*96,y=16+Math.random()*96,r=4+Math.random()*7,a=Math.random()*Math.PI;g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.ellipse(0,0,r,r*.55,0,0,Math.PI*2);g.fill();g.stroke();g.beginPath();g.moveTo(-r*.8,0);g.lineTo(r*.8,0);g.stroke();g.restore()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
function frondTexture(){const w=64,h=256,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.strokeStyle='rgba(30,32,28,.9)';g.lineWidth=2;g.beginPath();g.moveTo(w/2,h);g.lineTo(w/2,4);g.stroke();g.lineWidth=1.4;
 for(let y=10;y<h-8;y+=7){const l=(w/2-3)*Math.sin(Math.PI*y/h);g.beginPath();g.moveTo(w/2,y);g.lineTo(w/2-l,y+10);g.moveTo(w/2,y);g.lineTo(w/2+l,y+10);g.stroke()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function poolTexture(){const n=128,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),r=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);
 r.addColorStop(0,'rgba(255,250,240,1)');r.addColorStop(.35,'rgba(255,248,235,.55)');r.addColorStop(1,'rgba(255,248,235,0)');g.fillStyle=r;g.fillRect(0,0,n,n);return new THREE.CanvasTexture(c)}
const build=()=>buildP||(buildP=make().catch(e=>{buildP=null;throw e}));
async function make(){
 [M,B]=await Promise.all([fetch('data/scene3d_v3.json?v=1').then(r=>r.json()),fetch('data/scene3d_v3.bin?v=1').then(r=>r.arrayBuffer())]);
 KH=arr('kar_h');
 cv=document.createElement('canvas');cv.className='v3dCanvas';
 R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.outputColorSpace=THREE.SRGBColorSpace;
 scene=new THREE.Scene();scene.background=new THREE.Color(sky);
 camP=new THREE.PerspectiveCamera(FOV,1,2,40000);camO=new THREE.OrthographicCamera(-1,1,1,-1,-20000,40000);cam=camP;
 hemi=new THREE.HemisphereLight(0xffffff,0x2a2a2a,1);scene.add(hemi);
 sun=new THREE.DirectionalLight(0xffffff,2.3);const az=(225+33.3)*DEG,al=38*DEG;sun.position.set(Math.sin(az)*Math.cos(al)*1600,Math.sin(al)*1600,-Math.cos(az)*Math.cos(al)*1600);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);
 Object.assign(sun.shadow.camera,{left:-720,right:720,top:540,bottom:-540,near:100,far:4200});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0004;sun.shadow.normalBias=.6;scene.add(sun,sun.target);
 await tick();
 const D=M.dis,K=M.kar,add=(g,m,cast,recv)=>{const o=new THREE.Mesh(g,m);o.castShadow=!!cast;o.receiveShadow=!!recv;scene.add(o);return o};
 // outside: the district, dark; on it a printed map of the city (land use, streets; prep/district_ground.py) that fades as the camera
 // closes in on the karyan (her call 28.11), and the city's buildings dim but in 3D
 {const g=grid(arr('dis_h'),M.dis_grid,D[0],D[1],true,(x,y,s)=>x>=K[0]&&x+s<=K[2]&&y>=K[1]&&y+s<=K[3]),p=g.attributes.position;   // the coarse ground steps down under the square, never through it
  for(let i=0;i<p.count;i++){const fx=p.getX(i)+M.c[0],fy=-p.getZ(i)+M.c[1];if(fx>K[0]-1&&fx<K[2]+1&&fy>K[1]-1&&fy<K[3]+1)p.setY(i,p.getY(i)-20)}g.computeVertexNormals();add(g,new THREE.MeshLambertMaterial({color:0x242424}),0,1);
  cityMat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});const ov=new THREE.Mesh(g,cityMat);ov.renderOrder=1;scene.add(ov);
  new THREE.TextureLoader().load('assets/district_ground.jpg?v=1',t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;cityMat.map=t;cityMat.needsUpdate=true;cityK=-1;need=true})}
 add(geo(arr('ctx')),new THREE.MeshLambertMaterial({color:0x3a3a3a}),0,0);
 scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(arr('ctx_edges'),3)),new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.09})));
 await tick();
 // the square: the place itself (aerial, black and white, grain) on a solid piece
 topMat=new THREE.MeshLambertMaterial({color:0x5d5d5a});add(grid(KH,M.kar_grid,K[0],K[1],true),topMat,0,1);
 add(skirt(),new THREE.MeshLambertMaterial({color:0x8e8e8a}),0,0);
 scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(arr('contours'),3)),new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.15})));
 await tick();
 // her model: blocks, buildings (courtyards as drawn), mosques; pitches and their markings; the erased in yellow; the karyan as frosted glass
 add(geo(arr('blocks')),new THREE.MeshLambertMaterial({color:0xbcbbb7}),1,1);
 const concrete=new THREE.MeshLambertMaterial({color:0xdcdbd7});add(geo(arr('bld')),concrete,1,1);add(geo(arr('mosque')),concrete,1,1);
 add(geo(arr('pitch')),new THREE.MeshLambertMaterial({color:0xa2a29d,polygonOffset:true,polygonOffsetFactor:-1}),0,1);
 scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(arr('marks'),3)),new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.9})));
 add(geo(arr('gone')),new THREE.MeshBasicMaterial({color:0xffc20e,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),0,0);
 await tick();
 {const g=geo(arr('houses'));glass=add(g,new THREE.MeshLambertMaterial({color:0xf3f5f7,emissive:0xffffff,emissiveIntensity:.04,transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide}),0,0);glass.renderOrder=2;
  await tick();glassEdge=new THREE.LineSegments(new THREE.EdgesGeometry(g,28),new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.32,depthWrite:false}));glassEdge.renderOrder=3;scene.add(glassEdge)}
 await tick();
 trees();lamps();
 mid=new THREE.Vector3(0,groundY(M.c[0],M.c[1]),0);
 {const P=arr('houses');let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<P.length;i+=3){const x=P[i],z=P[i+2];if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z}hmid=new THREE.Vector3((x0+x1)/2,groundY((x0+x1)/2+M.c[0],-(z0+z1)/2+M.c[1]),(z0+z1)/2)}
 ready=true;need=true;photo();
 (window.requestIdleCallback||setTimeout)(()=>{try{camP.position.set(-600,900,1200);camP.lookAt(0,30,0);R.setSize(64,64,false);R.render(scene,camP)}catch(e){}},{timeout:6000})}
// her trees, as drawn leaves (an old one, twice the size, here and there)
function trees(){const T=arr('trees'),n=T.length/4,rnd=(()=>{let s=11;return()=>(s=(s*16807)%2147483647)/2147483647})(),o=new THREE.Object3D(),leaf=leafTexture(),frond=frondTexture();
 const SP=[['ficus',.45,[7,11],0xb9c9a4,110],['jacaranda',.15,[6,9],0xc9b8e6,80],['olive',.15,[4,6.5],0xd0d4c6,55],['eucalyptus',.12,[12,18],0xbcc9b0,80],['palm',.13,[10,15],0xd2d4b0,0]];   /* the v1 tints she liked */
 const list=[];for(let t=0;t<n;t++){let u=rnd(),k=0;while(k<SP.length-1&&u>SP[k][1]){u-=SP[k][1];k++}let h=SP[k][2][0]+rnd()*(SP[k][2][1]-SP[k][2][0]);if(k!==4&&rnd()<1/12)h*=1.9;list.push([T[t*4],T[t*4+1],T[t*4+2],k,h*(T[t*4+3]||1)])}
 const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.16,.26,1,6).translate(0,.5,0),new THREE.MeshLambertMaterial({color:0x4d4a46}),n);trunk.castShadow=true;
 list.forEach(([x,y,z,k,h],i)=>{const th=k===4?h*.94:k===3?h*.45:h*.38,w=k===4?1.3:1+h/14;o.position.set(x,y,z);o.rotation.set(0,0,0);o.scale.set(w,th,w);o.updateMatrix();trunk.setMatrixAt(i,o.matrix)});trunk.frustumCulled=false;scene.add(trunk);
 SP.forEach((sp,k)=>{const mine=list.filter(t=>t[3]===k);if(!mine.length)return;
  if(k===4){const fr=new THREE.InstancedMesh(new THREE.PlaneGeometry(1.7,6.2).translate(0,3.1,0),new THREE.MeshLambertMaterial({map:frond,alphaTest:.45,alphaToCoverage:true,side:THREE.DoubleSide,color:sp[3]}),mine.length*14);let m=0;
   for(const [x,y,z,,h] of mine){const top=y+h*.94;for(let i=0;i<14;i++){o.position.set(x,top,z);o.rotation.set(0,0,0);o.rotateY(i/14*Math.PI*2+rnd()*.3);o.rotateX(-(.9+rnd()*.6));o.scale.setScalar(.8+rnd()*.4);o.updateMatrix();fr.setMatrixAt(m++,o.matrix)}}
   fr.castShadow=true;fr.frustumCulled=false;scene.add(fr);return}
  const cards=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshLambertMaterial({map:leaf,alphaTest:.5,alphaToCoverage:true,side:THREE.DoubleSide,color:sp[3]}),mine.length*sp[4]);
  cards.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:leaf,alphaTest:.5});let m=0;
  for(const [x,y,z,,h] of mine){const sh=k===0?{r:h*.42,ry:h*.36,cy:h*.62}:k===1?{r:h*.55,ry:h*.22,cy:h*.7}:k===2?{r:h*.45,ry:h*.32,cy:h*.55}:{r:h*.22,ry:h*.38,cy:h*.66};
   for(let i=0;i<sp[4];i++){let u,v,w;do{u=rnd()*2-1;v=rnd()*2-1;w=rnd()*2-1}while(u*u+v*v+w*w>1);o.position.set(x+u*sh.r,y+sh.cy+v*sh.ry,z+w*sh.r);o.rotation.set(rnd()*Math.PI,rnd()*Math.PI,rnd()*Math.PI);o.scale.setScalar(1.8+rnd()*1.8);o.updateMatrix();cards.setMatrixAt(m++,o.matrix)}}
  cards.castShadow=true;cards.receiveShadow=true;cards.frustumCulled=false;scene.add(cards)})}
// the sidewalk lamp of Casablanca, the "ר": a pole, one arm over the road, a flat head; its light falls on the street (pools, seen at night)
function lamps(){const P=arr('lamps'),n=P.length/5,o=new THREE.Object3D(),grey=new THREE.MeshLambertMaterial({color:0xbdbdbd});
 const pole=new THREE.InstancedMesh(new THREE.CylinderGeometry(.07,.1,8,6).translate(0,4,0),grey,n),arm=new THREE.InstancedMesh(new THREE.BoxGeometry(.08,.08,1.7).translate(0,7.9,.85),grey,n);
 lampHead=new THREE.InstancedMesh(new THREE.BoxGeometry(.32,.14,.75).translate(0,7.82,1.75),new THREE.MeshBasicMaterial({color:0xd6d6d2}),n);
 pools=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:poolTexture(),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3}),n);
 for(let i=0;i<n;i++){const x=P[i*5],y=P[i*5+1],z=P[i*5+2],dx=P[i*5+3],dz=P[i*5+4],ry=Math.atan2(dx,dz);o.position.set(x,y,z);o.rotation.set(0,ry,0);o.scale.set(1,1,1);o.updateMatrix();pole.setMatrixAt(i,o.matrix);arm.setMatrixAt(i,o.matrix);lampHead.setMatrixAt(i,o.matrix);
  o.position.set(x+dx*3.2,y+.2,z+dz*3.2);o.rotation.set(0,ry,0);o.scale.set(17,1,20);o.updateMatrix();pools.setMatrixAt(i,o.matrix)}
 for(const m of [pole,arm,lampHead,pools])m.frustumCulled=false;pole.castShadow=arm.castShadow=true;scene.add(pole,arm,lampHead,pools)}
// the ground of the square: Esri World Imagery z18 tiles, drawn turned into the frame (an affine fitted in prep, 5 cm), black and white, grain
async function photo(){const P=M.photo,K=M.kar,A=P.A,W2=2100,H2=1480,c=document.createElement('canvas');c.width=W2;c.height=H2;const g=c.getContext('2d');g.fillStyle='#5a5a58';g.fillRect(0,0,W2,H2);
 g.setTransform(2*A[0],-2*A[3],2*A[1],-2*A[4],2*(A[2]-K[0]),2*(K[3]-A[5]));g.filter='grayscale(1) brightness(.74) contrast(1.15)';
 const jobs=[];for(let ty=P.ty[0];ty<=P.ty[1];ty++)for(let tx=P.tx[0];tx<=P.tx[1];tx++)jobs.push(new Promise(res=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{g.drawImage(im,(tx-P.tx[0])*256-.5,(ty-P.ty[0])*256-.5,257,257);res()};im.onerror=()=>res();im.src=P.url.replace('{z}',P.z).replace('{y}',ty).replace('{x}',tx)}));
 await Promise.all(jobs);g.setTransform(1,0,0,1,0,0);g.filter='none';
 const nz=document.createElement('canvas');nz.width=nz.height=256;const ng=nz.getContext('2d'),id=ng.createImageData(256,256);for(let i=0;i<id.data.length;i+=4){const v=128+(Math.random()-.5)*150;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255}ng.putImageData(id,0,0);
 g.globalCompositeOperation='overlay';g.globalAlpha=.32;g.fillStyle=g.createPattern(nz,'repeat');g.fillRect(0,0,W2,H2);g.globalAlpha=1;g.globalCompositeOperation='source-over';
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;topMat.map=t;topMat.color.set(0xffffff);topMat.needsUpdate=true;need=true}
function setNight(on){night=on;hemi.intensity=on?.14:1;hemi.color.set(on?0x8d98ab:0xffffff);sun.intensity=on?0:2.3;sky=on?0x0b0b0c:0x161616;scene.background.set(sky);
 lampHead.material.color.set(on?0xffffff:0xd6d6d2);pools.material.opacity=on?.55:0;glass.material.opacity=on?.2:.3;need=true;bar?.querySelector('[data-n]')?.classList.toggle('on',on)}
function size(){if(!R||!cv.parentNode)return;const w=innerWidth,h=innerHeight;R.setSize(w,h,false);camP.aspect=w/h;camP.updateProjectionMatrix();const s=camO.userData.span||1500;camO.left=-s*w/h/2;camO.right=s*w/h/2;camO.top=s/2;camO.bottom=-s/2;camO.updateProjectionMatrix();need=true}
function loop(){if(!active&&!anim)return;requestAnimationFrame(loop);const ch=ctrl.update();if(anim)step();if(zoomS)zoomStep();cityFade();if(ch||need||anim||zoomS){R.render(scene,cam);need=false}}
function clampTarget(){const D=M.dis,c=M.c,t=ctrl.target;t.x=Math.min(Math.max(t.x,D[0]-c[0]),D[2]-c[0]);t.z=Math.min(Math.max(t.z,-(D[3]-c[1])),-(D[1]-c[1]))}
// the camera exactly at the map's view, from straight above, north up (so the change of mode keeps every line where it was)
function mapPose(){const v=window.view||(typeof view!=='undefined'?view:null),Hh=innerHeight;if(!v)return pose('district');const ax=v.x-7590,ay=v.y-17400,fx=C33*ax+S33*ay+515,fy=-S33*ax+C33*ay+305;
 const t=new THREE.Vector3(fx-M.c[0],groundY(fx,fy),-(fy-M.c[1])),d=(Hh/2)/(v.s*Math.tan(FOV/2*DEG)),north=new THREE.Vector3(S33,0,-C33);return{t,p:t.clone().addScaledVector(north,-d*.002).add(new THREE.Vector3(0,d,0))}}
function pose(k){const c=k==='near'?hmid:mid,d={district:4600,karyan:1350,near:560}[k],dir=new THREE.Vector3(-.42,k==='near'?.45:.62,.9).normalize();return{t:c.clone(),p:c.clone().addScaledVector(dir,d)}}
function fly(to,T=1600){zoomS=null;return new Promise(res=>{anim={t0:performance.now(),T,ft:ctrl.target.clone(),fp:cam.position.clone(),t:to.t,p:to.p,res}})}
function step(){const a=anim,u=Math.min(1,(performance.now()-a.t0)/a.T),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;ctrl.target.lerpVectors(a.ft,a.t,e);cam.position.lerpVectors(a.fp,a.p,e);need=true;if(u>=1){anim=null;a.res&&a.res()}}
function setAxo(on){axo=on;const t=ctrl.target.clone();if(on){const span=Math.max(400,cam.position.distanceTo(t)*2*Math.tan(FOV/2*DEG));camO.userData.span=span;size();const dir=new THREE.Vector3(-Math.cos(45*DEG)*C33+Math.sin(45*DEG)*S33,Math.tan(35.26*DEG),Math.cos(45*DEG)*S33+Math.sin(45*DEG)*C33).normalize();camO.position.copy(t).addScaledVector(dir,6000);camO.zoom=1;camO.updateProjectionMatrix();cam=camO}
 else{cam=camP}ctrl.object=cam;ctrl.update();need=true;bar?.querySelector('[data-a]')?.classList.toggle('on',on)}
// the wheel: a smooth glide toward the point under the cursor (like the map)
const ray=new THREE.Raycaster(),pl=new THREE.Plane(new THREE.Vector3(0,1,0),0),v2=new THREE.Vector2(),hit=new THREE.Vector3();
function onWheel(e){if(!ready||!active)return;e.preventDefault();e.stopPropagation();anim=null;const dy=e.deltaMode===1?e.deltaY*33:e.deltaMode===2?e.deltaY*400:e.deltaY,f=Math.exp(dy*.0011);
 if(axo){camO.zoom=Math.min(40,Math.max(.25,camO.zoom/f));camO.updateProjectionMatrix();need=true;return}
 const d=cam.position.distanceTo(ctrl.target),goal=Math.min(ctrl.maxDistance,Math.max(ctrl.minDistance,(zoomS?zoomS.goal:d)*f));let p=ctrl.target.clone();
 if(dy<0){const r=cv.getBoundingClientRect();v2.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(v2,cam);pl.constant=-ctrl.target.y;if(ray.ray.intersectPlane(pl,hit)&&hit.distanceTo(ctrl.target)<d*1.5)p=hit.clone()}
 zoomS={goal,p};need=true}
function zoomStep(){const d=cam.position.distanceTo(ctrl.target),nd=d+(zoomS.goal-d)*.16,f=nd/d;cam.position.sub(zoomS.p).multiplyScalar(f).add(zoomS.p);ctrl.target.sub(zoomS.p).multiplyScalar(f).add(zoomS.p);clampTarget();if(Math.abs(nd-zoomS.goal)<.5)zoomS=null;need=true}
function mountUI(){if(!ui){ui=document.createElement('section');ui.id='view3d';ui.hidden=true;document.body.appendChild(ui);ui.addEventListener('wheel',onWheel,{capture:true,passive:false})}
 if(cv&&cv.parentNode!==ui){ui.innerHTML='';ui.appendChild(cv);if(bar)ui.appendChild(bar);if(legend)ui.appendChild(legend)}
 if(!bar){bar=document.createElement('div');bar.className='v3dBar';ui.appendChild(bar)}
 if(!legend){legend=document.createElement('div');legend.className='v3dLegend';ui.appendChild(legend)}
 legend.innerHTML=`<div class="lgCity">${LU.map(([c,a,e])=>`<span><i style="background:${c}"></i>${L(a,e)}</span>`).join('')}<span><i class="ln"></i>${L('شوارع','Streets')}</span><span><i style="background:#3a3a3a"></i>${L('مباني المدينة','City buildings')}</span></div>`+
  `<div class="lgModel"><span><i style="background:#dcdbd7"></i>${L('مباني (ملف الراينو)','Buildings (her Rhino file)')}</span><span><i class="gl"></i>${L('بيوت الكاريان','Karyan houses')}</span><span><i style="background:#FFC20E"></i>${L('مهدوم','Erased')}</span></div>`;cityK=-1;
 bar.innerHTML=[['district',L('المقاطعة','district')],['karyan',L('الكاريان','karyan')],['near',L('أقرب','closer')]].map(([k,t])=>`<button data-v="${k}">${t}</button>`).join('')+`<span class="v3dSep"></span>`+
  `<button data-a class="${axo?'on':''}">${L('أكسونومتري','axonometric')}</button><button data-n class="${night?'on':''}">${L('ليل','night')}</button>`+
  `<span class="v3dI" title="${M?.sources||''} — ${L('اسحب: تحريك · الزر الأيمن: تدوير · العجلة: تقريب','drag: move · right-drag: turn · wheel: zoom')}">i</span><button class="v3dX">2D</button>`;
 bar.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{if(axo)setAxo(false);fly(pose(b.dataset.v))});bar.querySelector('[data-a]').onclick=()=>setAxo(!axo);bar.querySelector('[data-n]').onclick=()=>setNight(!night);bar.querySelector('.v3dX').onclick=exit}
function door(on){const b=document.getElementById('go3d');if(b)b.innerHTML=on?'<b>2D</b><small dir="ltr">'+L('الخريطة','map')+'</small>':'<b>3D</b><small dir="ltr">1:2 000</small>'}
async function enter(){if(active)return;active=true;door(true);mountUI();ui.hidden=false;if(!ready){ui.classList.add('on','wait');ui.dataset.wait=L('يبني المشهد…','building the scene…')}
 try{await build()}catch(e){console.warn('3D',e);active=false;door(false);ui.hidden=true;return}
 ui.classList.remove('on','wait');mountUI();
 if(!ctrl){ctrl=new OrbitControls(camP,cv);Object.assign(ctrl,{enableDamping:true,dampingFactor:.08,rotateSpeed:.55,panSpeed:.9,screenSpacePanning:false,minDistance:120,maxDistance:7000,maxPolarAngle:80*DEG,
   mouseButtons:{LEFT:THREE.MOUSE.PAN,MIDDLE:THREE.MOUSE.DOLLY,RIGHT:THREE.MOUSE.ROTATE},touches:{ONE:THREE.TOUCH.PAN,TWO:THREE.TOUCH.DOLLY_ROTATE}});ctrl.addEventListener('change',()=>{clampTarget();need=true})}
 // 1. the map goes to the district if it is not there yet; 2. the 3D takes its exact view from above; 3. it tilts and closes in on the karyan
 const v=window.view||(typeof view!=='undefined'?view:null),f=M.dis,near=v&&v.s>.12&&v.s<1.2&&Math.hypot(v.x-7590,v.y-17400)<2500;
 if(!near&&window.Scales){Scales.go('district');await sleep(2350)}
 if(axo)setAxo(false);size();addEventListener('resize',size);const s=mapPose();ctrl.target.copy(s.t);camP.position.copy(s.p);ctrl.update();R.render(scene,cam);
 requestAnimationFrame(()=>ui.classList.add('on'));loop();await sleep(520);if(!active)return;await fly(pose('karyan'),2000)}
async function exit(){if(!active)return;if(axo)setAxo(false);await fly(mapPose(),1500);ui.classList.remove('on');door(false);await sleep(520);active=false;ui.hidden=true;removeEventListener('resize',size)}
addEventListener('keydown',e=>{if(e.key==='Escape'&&active)exit()});
// fetched and wrapped in the background once the map is in and the page is idle
(function wait(){if(!window.DNA?.ready){setTimeout(wait,1000);return}setTimeout(()=>(window.requestIdleCallback||setTimeout)(()=>build().catch(e=>console.warn('3D',e)),{timeout:9000}),7000)})();
(function mount(){const a=document.getElementById('scaleLadder');if(!a){setTimeout(mount,500);return}if(document.getElementById('go3d'))return;const b=document.createElement('button');b.id='go3d';b.type='button';b.onclick=()=>active?exit():enter();a.appendChild(b);door(active);
 a.addEventListener('click',e=>{if(active&&e.target.closest('[data-k]'))exit()},true);new MutationObserver(()=>{if(!document.getElementById('go3d')){a.appendChild(b);door(active)}}).observe(a,{childList:true})})();
window.View3D={open:enter,close:exit,setNight,setAxo,get ready(){return ready},get active(){return active},get debug(){return{scene,cam,camP,camO,ctrl,R,fly,pose,mapPose,setAxo,setNight,cityFade}}};
