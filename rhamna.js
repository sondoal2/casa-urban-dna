/* Rhamna — anatomy / site analysis of the karyan (Package F, 02.12.2026, her sketch 2 "yes, build").
   Entry: the 1:2 000 square of the scale strip (scales.js). A click flies there with everything outside her karyan edge dimmed
   (not off), then opens the 3D axo of the karyan with:
   - SUN: the four turning points of the year (21 Dec, 20 Mar, 21 Jun, 22 Sep) and the hour (Casablanca clock, UTC+1), the model's
     own sun and shadows (true heights) moved to that position (city3d.js sunAt + equation of time + longitude);
   - WIND: the season's rose from data/wind.json (Casablanca-Anfa station, TMYx, 8 760 hours, 16 sectors). One station for the whole
     city: no simulation between the houses. 04.12: no arrows or strokes on the karyan, the wind is read on the alley ground only;
   - 04.12 her notes: free date + hour (12:00 and 21.3 / 21.6 / 21.9 / 21.12 as the standard), a sun marker, sun and wind switch off;
   - BETWEEN THE HOUSES, layer 1: every alley (data/rhamna_anatomy.json, prep/rhamna_anatomy.py, from her tracing) weighed against the
     season's rose: white = the wind runs along it, grey = the wind crosses it.
   Everything is laid on the model (bare text, the hour ruler along the piece's front edge), no panel. Language: greys, white, one
   yellow #FFC20E (the chosen season / hour). Dim = a shader patch on the scene's materials, read from a mask of her edge. */
import * as THREE from 'three';
import {LineSegments2} from 'three/addons/lines/LineSegments2.js';
import {LineSegmentsGeometry} from 'three/addons/lines/LineSegmentsGeometry.js';
import {LineMaterial} from 'three/addons/lines/LineMaterial.js';

const L=(ar,en)=>window.Locale?Locale.L(ar,en):en, DEG=Math.PI/180, TH=33.3*DEG, C=Math.cos(TH), S=Math.sin(TH);
const SEASONS=[{k:'winter',d:355,ar:'٢١ ديسمبر',en:'21 Dec',w:['شتاء','winter']},{k:'spring',d:79,ar:'٢٠ مارس',en:'20 Mar',w:['ربيع','spring']},
 {k:'summer',d:172,ar:'٢١ يونيو',en:'21 Jun',w:['صيف','summer']},{k:'autumn',d:265,ar:'٢٢ سبتمبر',en:'22 Sep',w:['خريف','autumn']}];
const SECT=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
let A=null,WD=null,on2d=false,on3d=false,season=0,hour=12,doy=355,sunOn=false,windOn=false,ui=null,grp=null,wind=null,sunMk=null,mkDot=null,ctrL=null,lastY=null,maskTex=null,keep=null,raf=0,edgeA=null;
/* 04.12 her standard: 12:00 and the four dates; any other day through the date field (the year is 2026) */
const QD=[{d:80,t:'21.3'},{d:172,t:'21.6'},{d:264,t:'21.9'},{d:355,t:'21.12'}],toISO=n=>new Date(Date.UTC(2026,0,n)).toISOString().slice(0,10),fromISO=v=>{const t=Date.parse(v+'T00:00Z');return Math.round((t-Date.UTC(new Date(t).getUTCFullYear(),0,1))/864e5)+1};
const U={uRhOn:{value:0},uRhM:{value:null},uRhB:{value:new THREE.Vector4()}};

/* atlas (UTM-local m) -> the plan frame of KARYAN -PLAN.3dm (inverse of atlas = R(+33.3)(f-[515,305])+[7590,17400]) */
const toF=(x,y)=>{const dx=x-7590,dy=y-17400;return[dx*C+dy*S+515,-dx*S+dy*C+305]};
const D3=()=>View3D?.debug;

fetch('data/rhamna_anatomy.json?v=2').then(r=>r.ok?r.json():null).then(d=>{if(!d)return;A=d;edgeA=[];for(let i=0;i<d.edge.length;i+=2)edgeA.push([d.edge[i]/10,d.edge[i+1]/10])}).catch(()=>{});
fetch('data/wind.json?v=1').then(r=>r.ok?r.json():null).then(d=>{WD=d}).catch(()=>{});

/* ---------- 2D: dim the map outside her edge ---------- */
function paint2d(ctx){if(!on2d||!edgeA||typeof screen!=='function')return;const c=ctx.canvas;
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.beginPath();ctx.rect(0,0,c.width,c.height);ctx.restore();
 ctx.save();edgeA.forEach((p,i)=>{const [x,y]=screen(p[0],p[1]);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();
 ctx.fillStyle='rgba(8,8,8,.62)';ctx.fill('evenodd');ctx.restore();repaint2d(ctx)}
let TR=null;fetch('data/rhamna_tracing.json?v=1').then(r=>r.ok?r.json():null).then(d=>{if(!d)return;(function w(){if(typeof undelta!=='function'){setTimeout(w,500);return}TR={};for(const k of ['now','old','gone'])TR[k]=(d.layers[k]||[]).map(e=>undelta(e,d.scale))})()}).catch(()=>{});
function repaint2d(ctx){if(!TR||typeof view==='undefined'||view.s<.3)return;const k=Math.min(1.4,Math.max(1,view.s));ctx.save();ctx.lineJoin=ctx.lineCap='round';
 const st=(L,w,col,dash)=>{ctx.beginPath();for(const a of L)a.forEach((p,i)=>{const [x,y]=screen(p[0],p[1]);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.setLineDash(dash||[]);ctx.strokeStyle='#161616';ctx.lineWidth=w+1.2;ctx.stroke();ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()};
 st(TR.old,.7*k,'rgba(140,140,137,.55)');st(TR.gone,.9*k,'rgba(140,140,137,.5)',[3,3]);st(TR.now,.7*k,'rgba(236,236,232,.9)');
 ctx.setLineDash([]);ctx.beginPath();edgeA.forEach((p,i)=>{const [x,y]=screen(p[0],p[1]);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();ctx.strokeStyle='#f4f4f0';ctx.lineWidth=1.4;ctx.stroke();ctx.restore()}
(function hook(){if(!window.Archive?.paint){setTimeout(hook,500);return}const o=Archive.paint;Archive.paint=ctx=>{o(ctx);paint2d(ctx)}})();

/* ---------- 3D: the dim patch ---------- */
function makeMask(){const d=D3(),M=d.M,c=M.c,P=edgeA.map(([x,y])=>{const f=toF(x,y);return[f[0]-c[0],-(f[1]-c[1])]});
 const xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=Math.min(...xs)-20,z0=Math.min(...zs)-20,x1=Math.max(...xs)+20,z1=Math.max(...zs)+20,N=1024;
 const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,N,N);g.filter='blur(1.5px)';g.fillStyle='#fff';g.beginPath();
 P.forEach(([x,z],i)=>{const u=(x-x0)/(x1-x0)*N,v=(z-z0)/(z1-z0)*N;i?g.lineTo(u,v):g.moveTo(u,v)});g.closePath();g.fill();
 maskTex=new THREE.CanvasTexture(cv);maskTex.flipY=false;maskTex.colorSpace=THREE.NoColorSpace;U.uRhM.value=maskTex;U.uRhB.value.set(x0,z0,x1,z1)}
const VS='vec4 rhP=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nrhP=instanceMatrix*rhP;\n#endif\nvRhW=(modelMatrix*rhP).xyz;\n';
const FS='if(uRhOn>.5){vec2 rq=(vRhW.xz-uRhB.xy)/(uRhB.zw-uRhB.xy);float rk=(rq.x<0.||rq.y<0.||rq.x>1.||rq.y>1.)?0.:texture2D(uRhM,rq).r;gl_FragColor.rgb*=mix(.34,1.,rk);}\n';
function patch(m){if(!m||m.userData.rhP===m.onBeforeCompile||m.userData.rhSkip)return;const old=m.onBeforeCompile,own=Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey')?m.customProgramCacheKey:null;
 const f=function(sh,r){if(old)old.call(this,sh,r);if(sh.vertexShader.includes("vRhW"))return;const pv=sh.vertexShader.includes('#include <project_vertex>'),fat=!pv&&sh.vertexShader.includes('instanceStart');if(!pv&&!fat)return;Object.assign(sh.uniforms,U);
  sh.vertexShader='varying vec3 vRhW;\n'+(pv?sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+VS):sh.vertexShader.replace(/}\s*$/,'vRhW=(modelMatrix*vec4(instanceStart,1.0)).xyz;\n}'));
  sh.fragmentShader='varying vec3 vRhW;uniform float uRhOn;uniform sampler2D uRhM;uniform vec4 uRhB;\n'+sh.fragmentShader.replace(/}\s*$/,FS+'}')};
 m.onBeforeCompile=f;m.customProgramCacheKey=function(){return(own?own.call(this):(old?old.toString():''))+'|rh'};m.userData.rhP=f;m.needsUpdate=true}
function patchAll(){D3().scene.traverse(o=>{if(o.userData.rh)return;const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(patch)})}

/* the karyan houses (view3d glass .22 + edges .5 by day) step back so the analysis is the one white subject; inside the anatomy they
   CAST their shadows (the glass did not) and the sky light drops, so the shadow is the strongest layer (her note 02.12) */
let gh=null;function ghost(on){const d=D3();if(on&&!gh){gh=[];d.scene.traverse(o=>{const m=o.material;if(!m||Array.isArray(m)||!m.transparent||o.userData.rh)return;
  if((o.isMesh&&Math.abs(m.opacity-.22)<.001)||(o.isLineSegments&&!o.isLineSegments2&&Math.abs(m.opacity-.5)<.001))gh.push([m,m.opacity,o,o.castShadow])});gh.forEach(([m,v,o])=>{m.opacity=v*.3;if(o.isMesh)o.castShadow=true});d.scene.traverse(o=>{const m=o.material;if(m&&!Array.isArray(m)&&!o.userData.rh&&m.color&&m.color.getHex()===0xffc20e){gh.push([m,m.opacity,o,o.castShadow,0xffc20e]);m.color.setHex(0x8c8c89)}});gh.hemi=d.hemi.intensity;d.hemi.intensity=.42}
 else if(!on&&gh){gh.forEach(([m,v,o,cs,col])=>{m.opacity=v;o.castShadow=cs;if(col)m.color.setHex(col)});d.hemi.intensity=gh.hemi;gh=null}d.render()}
/* ---------- 3D: sun (04.12 her notes: any date + hour, 12:00 and the four dates as the standard, a marker of where the sun is) ---------- */
function eot(n){const B=2*Math.PI*(n-81)/364;return 9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B)}  // minutes
function sunNow(){const solar=hour-1+(-7.59)/15+eot(doy)/60;return window.City3D?.sunAt?City3D.sunAt(doy,solar):{alt:0,az:0}}
/* the karyan's middle in world space. view3d lifts the model (model.position.y), so the sun and its shadow frame follow the model,
   not the old ground: before 04.12 the frame stayed at y 0, the lifted karyan fell half outside it and the shadows came and went */
function kCenter(){if(!ctrL){const b=new THREE.Box3().setFromBufferAttribute(shade.geometry.attributes.position);ctrL={c:b.getCenter(new THREE.Vector3()),b}}grp.updateMatrixWorld();return grp.localToWorld(ctrL.c.clone())}
function setSun(){const d=D3(),sun=d?.sun;if(!sun||!shade)return;const {alt,az}=sunNow(),a=(az+33.3)*DEG,e=Math.max(alt,.5)*DEG,ctr=kCenter();
 const dir=new THREE.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e));
 sun.target.position.copy(ctr);sun.target.updateMatrixWorld();sun.position.copy(ctr).addScaledVector(dir,1600);
 const sc=sun.shadow.camera;Object.assign(sc,{left:-560,right:560,top:560,bottom:-560,near:300,far:3200});sc.updateProjectionMatrix();   /* the karyan only: 4096 px over 1 120 m */
 sun.castShadow=sunOn;sun.intensity=alt<=0?0:2.3*Math.min(1,alt/8);sun.updateMatrixWorld();shade.visible=sunOn&&alt>0;lastY=d.model.position.y;drawMarker(alt,az);d.render();
 const t=ui?.querySelector('.rhSunT');if(t)t.textContent=alt<=0?L('الشمس تحت الأفق','sun below the horizon'):L(`الشمس ${Math.round(alt)}° فوق الأفق · من ${Math.round(az)}° (شمال = 0)`,`sun ${Math.round(alt)}° high · from ${Math.round(az)}° (north = 0)`)}

/* ---------- 3D: the shadows on the open ground ----------
   view3d's ground is an unlit photo-texture, it cannot show a shadow; so the open ground of the karyan (her edge minus her houses,
   1 m cells) gets its own receiver (ShadowMaterial = only the shadow, black). Under the roofs nothing is drawn: the shadow reads
   in the alleys and yards, where people are. The same cells carry the wind reading of the alleys (below). */
let shade=null,vs=null;
function buildShade(){if(shade||!TR)return;const d=D3(),c=d.M.c,xs=edgeA.map(p=>p[0]),ys=edgeA.map(p=>p[1]),X0=Math.floor(Math.min(...xs)),Y0=Math.floor(Math.min(...ys)),
  W=Math.ceil(Math.max(...xs))-X0,H=Math.ceil(Math.max(...ys))-Y0,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 const ring=a=>a.forEach((p,i)=>{const x=p[0]-X0,y=H-(p[1]-Y0);i?g.lineTo(x,y):g.moveTo(x,y)});
 g.fillStyle='#fff';g.beginPath();ring(edgeA);g.closePath();g.fill();g.fillStyle='#000';g.beginPath();for(const a of [...TR.now,...TR.old]){ring(a);g.closePath()}g.fill('nonzero');
 const px=g.getImageData(0,0,W,H).data,pos=[],va=[],idx=[],vm=new Int32Array((W+1)*(H+1)).fill(-1);   /* 1 m cells, shared corners */
 const V=(x,y)=>{const k=y*(W+1)+x;if(vm[k]>=0)return vm[k];const f=toF(X0+x,Y0+y);pos.push(f[0]-c[0],d.groundY(f[0],f[1])+.25,-(f[1]-c[1]));va.push(X0+x,Y0+y);return vm[k]=pos.length/3-1};
 for(let y=0;y<H-1;y++)for(let x=0;x<W-1;x++){if(px[((H-1-y)*W+x)*4]<128)continue;const a=V(x,y),b=V(x+1,y),e=V(x+1,y+1),f=V(x,y+1);idx.push(a,e,b,a,f,e)}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
 shade=new THREE.Mesh(geo,new THREE.ShadowMaterial({color:0x000000,opacity:.72,depthWrite:false,side:THREE.DoubleSide}));shade.material.userData.rhSkip=true;shade.receiveShadow=true;shade.userData.rh=1;shade.renderOrder=4;grp.add(shade);
 /* each ground point takes the nearest alley sample within 4 m; big open lots have none and stay the ground */
 const n=A.segs.length/4,cell=new Map();for(let i=0;i<n;i++){const k=Math.floor(A.segs[i*4]/30)+','+Math.floor(A.segs[i*4+1]/30);if(!cell.has(k))cell.set(k,[]);cell.get(k).push(i)}
 vs=new Int32Array(va.length/2).fill(-1);for(let v=0;v<vs.length;v++){const x=va[v*2],y=va[v*2+1],cx=Math.floor(x/3),cy=Math.floor(y/3);let best=16,bi=-1;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const Ls=cell.get((cx+i)+','+(cy+j));if(Ls)for(const s of Ls){const dx=A.segs[s*4]/10-x,dy=A.segs[s*4+1]/10-y,q=dx*dx+dy*dy;if(q<best){best=q;bi=s}}}vs[v]=bi}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(vs.length*4),4));
 wind=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide}));wind.material.userData.rhSkip=true;wind.userData.rh=1;wind.renderOrder=3;grp.add(wind);
 buildMarker()}

/* ---------- 3D: the sun marker, quiet, beside the karyan: a ground circle with N, the sun's bearing on the ground, an arc up to its height ---------- */
const MR=50;let mkC=null;
function fat(col,w){const m=new LineMaterial({color:col,linewidth:w,transparent:true,depthWrite:false,depthTest:false});m.resolution.set(innerWidth,innerHeight);m.userData.rhSkip=true;const o=new LineSegments2(new LineSegmentsGeometry(),m);o.userData.rh=1;o.renderOrder=6;return o}
function buildMarker(){const d=D3(),c=d.M.c;kCenter();const K=d.M.kar,X=K[0]-c[0]+MR+25,Z=-(K[1]-c[1])-MR-25,fx=X+c[0],fy=-Z+c[1];   /* the plate's south-west corner, clear of the karyan */mkC=new THREE.Vector3(X,d.groundY(fx,fy)+.6,Z);
 sunMk=new THREE.Group();sunMk.userData.rh=1;const base=fat(0x6a6a68,1.2),sunL=fat(0xf4f4f0,1.6),pts=[],n=new THREE.Vector3(Math.sin(TH),0,-Math.cos(TH));
 for(let i=0;i<64;i++){const a0=i/64*2*Math.PI,a1=(i+1)/64*2*Math.PI;pts.push(mkC.x+Math.cos(a0)*MR,mkC.y,mkC.z+Math.sin(a0)*MR,mkC.x+Math.cos(a1)*MR,mkC.y,mkC.z+Math.sin(a1)*MR)}
 pts.push(mkC.x+n.x*MR,mkC.y,mkC.z+n.z*MR,mkC.x+n.x*(MR+12),mkC.y,mkC.z+n.z*(MR+12));base.geometry.setPositions(pts);
 mkDot=new THREE.Mesh(new THREE.SphereGeometry(3.2,16,10),new THREE.MeshBasicMaterial({color:0xf4f4f0,depthTest:false}));mkDot.renderOrder=7;mkDot.material.userData.rhSkip=true;mkDot.userData.rh=1;
 sunMk.add(base,sunL,mkDot);sunMk.userData.sunL=sunL;sunMk.userData.n=mkC.clone().addScaledVector(n,MR+22);grp.add(sunMk)}
function drawMarker(alt,az){if(!sunMk)return;sunMk.visible=sunOn&&alt>0;if(!sunMk.visible)return;const a=(az+33.3)*DEG,h=new THREE.Vector3(Math.sin(a),0,-Math.cos(a)),e=alt*DEG,p=[],P=t=>mkC.clone().addScaledVector(h,MR*Math.cos(t)).add(new THREE.Vector3(0,MR*Math.sin(t),0));
 p.push(mkC.x,mkC.y,mkC.z,mkC.x+h.x*MR,mkC.y,mkC.z+h.z*MR);for(let i=0;i<16;i++){const q0=P(e*i/16),q1=P(e*(i+1)/16);p.push(q0.x,q0.y,q0.z,q1.x,q1.y,q1.z)}const top=P(e);p.push(mkC.x,mkC.y,mkC.z,top.x,top.y,top.z);
 sunMk.userData.sunL.geometry.setPositions(p);mkDot.position.copy(top)}

/* ---------- 3D: wind, read in the alleys (04.12: the 2.6 m strokes were noise, she said; now the alley ground itself) ----------
   white = the season's wind runs along the alley; where it crosses, the ground keeps its tone. One station for the city, not a simulation between the houses */
const sea=()=>WD?.[SEASONS[season].k];
function expo(b){const w=sea();if(!w)return .5;let s=0,t=0;for(let k=0;k<16;k++){const q=w.freq[k]*w.speed[k];s+=q*Math.abs(Math.cos((b-k*22.5)*DEG));t+=q}return t?s/t:.5}
function colorWind(){if(!wind)return;wind.visible=windOn;const n=A.segs.length/4,ex=new Float32Array(n);for(let i=0;i<n;i++)ex[i]=Math.min(1,Math.max(0,(expo(A.segs[i*4+2]/10)-.5)/.35));
 const col=wind.geometry.attributes.color.array;for(let v=0;v<vs.length;v++){const s=vs[v];if(s<0){col[v*4+3]=0;continue}const t=ex[s];col[v*4]=col[v*4+1]=col[v*4+2]=.8;col[v*4+3]=.85*t}   /* only where the wind runs: white; where it crosses, the ground stays */
 wind.geometry.attributes.color.needsUpdate=true;D3().render()}

/* ---------- UI: bare text laid on the model ---------- */
function mountUI(){if(ui)return;ui=document.createElement('div');ui.id='rhAna';ui.hidden=true;document.body.appendChild(ui);
 ui.addEventListener('click',e=>{const s=e.target.closest('[data-s]'),q=e.target.closest('[data-q]'),t=e.target.closest('[data-t]'),x=e.target.closest('[data-x]');
  if(s){season=+s.dataset.s;syncWind()}if(q){doy=+q.dataset.q;syncSun()}if(t){if(t.dataset.t==='sun')sunOn=!sunOn;else windOn=!windOn;t.dataset.t==='sun'?syncSun():syncWind()}if(x)close()});
 ui.addEventListener('input',e=>{if(e.target.matches('.rhHr input')){hour=+e.target.value;setSun();drawHour()}if(e.target.matches('.rhD input')&&e.target.value){doy=fromISO(e.target.value);syncSun()}})}
function html(){const hrs=[];for(let h=6;h<=21;h++)hrs.push(`<i style="left:${(h-6)/15*100}%" class="${h%2?'':'b'}">${h%2?'':h}</i>`);
 return `<div class="rhSea"><b>${L('الشمس','SUN')}<span class="rhT" data-t="sun"></span></b><div class="rhQ">${QD.map(q=>`<span data-q="${q.d}">${q.t}</span>`).join('')}</div><label class="rhD">${L('أو أي يوم','or any day')} <input type="date" min="2026-01-01" max="2026-12-31"></label><em class="rhSunT"></em><small>${L('ظلال البيوت بارتفاعها الحقيقي · ساعة كازا (UTC+1)','shadows of the houses at true height · Casablanca clock (UTC+1)')}</small><span class="rhX" data-x>${L('× إغلاق التشريح','× close the anatomy')}</span></div>
 <div class="rhHr"><input type="range" min="6" max="21" step=".25" value="${hour}" aria-label="${L('الساعة','hour')}"><div class="rhTk">${hrs.join('')}</div><em class="rhNow"></em></div>
 <div class="rhWind"><b>${L('الريح','WIND')}<span class="rhT" data-t="wind"></span></b><svg viewBox="-60 -60 120 120" width="120" height="120"></svg>${SEASONS.map((s,i)=>`<span data-s="${i}">${L(s.w[0],s.w[1])}</span>`).join('')}<em class="rhWT"></em><small>${L('محطة الدار البيضاء-أنفا، TMYx، ٨٧٦٠ ساعة. محطة وحدة، مو محاكاة بين البيوت','Casablanca-Anfa station, TMYx, 8 760 hours. One station, not simulated between the houses')}</small></div>
 <div class="rhLay"><b>${L('الأزقة مقابل الريح','alleys against the wind')}</b><small>${L('أبيض = الريح ماشية على طول الزقاق · بلا لون = الريح تقطعه','white = the wind runs along the alley · no tone = the wind crosses it')}</small><small>${A?L(`${(A.segs.length/4).toLocaleString()} عيّنة كل ٣ م، من رسمك للكاريان`,`${(A.segs.length/4).toLocaleString()} samples every 3 m, from her tracing of the karyan`):''}</small></div>
 <div class="rhN">N</div>`}
function drawHour(){const n=ui?.querySelector('.rhNow');if(!n)return;const h=Math.floor(hour),m=Math.round((hour-h)*60);n.textContent=`${h}:${String(m).padStart(2,'0')}`;n.style.left=((hour-6)/15*100)+'%'}
function drawRose(){const w=sea(),svg=ui?.querySelector('.rhWind svg');if(!w||!svg)return;const mx=Math.max(...w.freq),k=w.freq.indexOf(mx);let s='<ellipse rx="50" ry="50" fill="none" stroke="#3a3a39"/><text x="0" y="-53" text-anchor="middle">N</text>';
 for(let i=0;i<16;i++){const a=(i*22.5)*DEG,r=w.freq[i]/mx*48;s+=`<line x1="0" y1="0" x2="${(Math.sin(a)*r).toFixed(1)}" y2="${(-Math.cos(a)*r).toFixed(1)}" stroke="${i===k?'#f4f4f0':'#8c8c89'}" stroke-width="${i===k?3:1.4}"/>`}
 svg.innerHTML=s;ui.querySelector('.rhWT').textContent=L(`من ${SECT[k]} · ${Math.round(mx*100)}٪ من الساعات · ${w.speed[k].toFixed(1)} م/ث · هدوء ${Math.round(w.calm*100)}٪`,`from ${SECT[k]} · ${Math.round(mx*100)} % of hours · ${w.speed[k].toFixed(1)} m/s · calm ${Math.round(w.calm*100)} %`)}
function syncSun(){if(!ui)return;ui.querySelectorAll('[data-q]').forEach(e=>e.classList.toggle('on',+e.dataset.q===doy));const di=ui.querySelector('.rhD input');if(di&&document.activeElement!==di)di.value=toISO(doy);
 ui.querySelector('.rhSea').classList.toggle('off',!sunOn);ui.querySelector('.rhHr').hidden=!sunOn;ui.querySelector('[data-t="sun"]').textContent=sunOn?L('إطفاء','off'):L('تشغيل','on');setSun();drawHour()}
function syncWind(){if(!ui)return;ui.querySelectorAll('[data-s]').forEach(e=>e.classList.toggle('on',+e.dataset.s===season));
 ui.querySelector('.rhWind').classList.toggle('off',!windOn);ui.querySelector('.rhLay').hidden=!windOn;ui.querySelector('[data-t="wind"]').textContent=windOn?L('إطفاء','off'):L('تشغيل','on');drawRose();if(on3d)colorWind()}
function sync(){syncSun();syncWind()}

/* place the ruler along the front edge of the piece and the two text blocks at its ends, every frame */
function place(){raf=requestAnimationFrame(place);const d=D3();if(!on3d||!d||!View3D.active){if(on3d&&!View3D.active)off3d();return}
 if(shade&&d.model.position.y!==lastY)setSun();
 {const nn=ui.querySelector('.rhN');if(sunMk&&sunMk.visible){const v=grp.localToWorld(sunMk.userData.n.clone()).project(d.ctrl.object);nn.hidden=false;nn.style.left=((v.x+1)/2*innerWidth)+'px';nn.style.top=((1-v.y)/2*innerHeight)+'px'}else nn.hidden=true}
 const M=d.M,K=M.kar,c=M.c,cam=d.ctrl.object,w=innerWidth,h=innerHeight,ly=(d.model?.position.y||0);
 const P=[[K[0],K[1]],[K[2],K[1]],[K[2],K[3]],[K[0],K[3]]].map(([fx,fy])=>{const v=new THREE.Vector3(fx-c[0],d.groundY(Math.min(Math.max(fx,K[0]+1),K[2]-1),Math.min(Math.max(fy,K[1]+1),K[3]-1))+ly-30,-(fy-c[1])).project(cam);return[(v.x+1)/2*w,(1-v.y)/2*h]});
 let best=0,by=-1e9;for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4],my=(a[1]+b[1])/2;if(my>by){by=my;best=i}}
 let a=P[best],b=P[(best+1)%4];if(a[0]>b[0])[a,b]=[b,a];const len=Math.hypot(b[0]-a[0],b[1]-a[1]),ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
 const hr=ui.querySelector('.rhHr');hr.style.cssText=`left:${a[0]}px;top:${a[1]+14}px;width:${len}px;transform:rotate(${ang}rad)`;
 const sx=ui.querySelector('.rhSea');sx.style.left=Math.max(16,a[0]-210)+'px';sx.style.top=Math.min(h-200,a[1]-10)+'px';
 const top=P.reduce((m,p)=>p[1]<m[1]?p:m),right=P.reduce((m,p)=>p[0]>m[0]?p:m);
 const wd=ui.querySelector('.rhWind');wd.style.left=Math.min(w-250,right[0]+64)+'px';wd.style.top=Math.max(90,right[1]-210)+'px';
 const ly2=ui.querySelector('.rhLay');ly2.style.left=Math.max(16,top[0]-140)+'px';ly2.style.top=Math.max(90,top[1]-110)+'px'}

/* ---------- open / close ---------- */
async function on3dStart(){const d=D3();if(!d?.M||!edgeA||!A)return;if(!grp){grp=new THREE.Group();grp.userData.rh=1;d.model.add(grp);if(!maskTex)makeMask()}buildShade();
 if(!keep){const sc=d.sun.shadow.camera;keep={pos:d.sun.position.clone(),int:d.sun.intensity,tgt:d.sun.target.position.clone(),cast:d.sun.castShadow,cam:[sc.left,sc.right,sc.top,sc.bottom,sc.near,sc.far]}}if(d.night)View3D.setNight(false);
 patchAll();ghost(true);U.uRhOn.value=1;grp.visible=true;on3d=true;mountUI();ui.innerHTML=html();ui.hidden=false;document.body.classList.add('rhOn');sync();cancelAnimationFrame(raf);place()}
function off3d(){on3d=false;ghost(false);U.uRhOn.value=0;if(grp)grp.visible=false;const d=D3();if(keep&&d?.sun){const sc=d.sun.shadow.camera;d.sun.position.copy(keep.pos);d.sun.intensity=keep.int;d.sun.target.position.copy(keep.tgt);d.sun.target.updateMatrixWorld();d.sun.castShadow=keep.cast;[sc.left,sc.right,sc.top,sc.bottom,sc.near,sc.far]=keep.cam;sc.updateProjectionMatrix();keep=null;d.render()}if(ui)ui.hidden=true;document.body.classList.remove('rhOn');cancelAnimationFrame(raf)}
async function open(){on2d=true;if(typeof render==='function')render();
 await new Promise(r=>setTimeout(r,2500));if(!on2d)return;if(!window.View3D)return;
 if(!View3D.active)await View3D.open();for(let i=0;i<80&&!(View3D.ready&&View3D.active);i++)await new Promise(r=>setTimeout(r,250));if(!on2d||!View3D.active)return;
 View3D.setAxo(true);await new Promise(r=>setTimeout(r,300));on3dStart()}
function close(){on2d=false;off3d();if(typeof render==='function')render()}

/* the 1:2 000 square of the scale strip is the door; any other scale closes the anatomy */
document.addEventListener('click',e=>{const b=e.target.closest('#scaleLadder [data-k]');if(!b)return;if(b.dataset.k==='karyan')open();else if(on2d)close()},true);
addEventListener('resize',()=>{sunMk?.children.forEach(o=>o.material.resolution?.set(innerWidth,innerHeight))});
addEventListener('languagechange',()=>{});
document.addEventListener('click',e=>{if(e.target.closest('#langMenu [data-lang]')&&on3d)setTimeout(()=>{ui.innerHTML=html();sync()},0)});
window.Rhamna={open,close,get on(){return on2d},get on3d(){return on3d},setSeason:i=>{season=i;syncWind()},setDate:n=>{doy=n;syncSun()},toggle:k=>{if(k==='sun')sunOn=!sunOn;else windOn=!windOn;sync()},setHour:h=>{hour=h;const r=ui?.querySelector('.rhHr input');if(r)r.value=h;setSun();drawHour()},sunNow};

/* 02.12 her note «DIM outside, the rest only darker, in plan + 3D + axo»: the dim holds in every 3D view of the karyan
   (3D, axo, the interests slider's plans), not only inside the anatomy. Meshes the slider builds later are patched as they appear. */
setInterval(()=>{const d=window.View3D?.active&&D3();if(!d?.M||!d.scene||!edgeA){if(!on3d)U.uRhOn.value=0;return}if(!maskTex)makeMask();
 let n=0;d.scene.traverse(o=>{if(o.userData.rh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m&&!m.userData.rhSkip&&m.userData.rhP!==m.onBeforeCompile){patch(m);n++}})});
 const v=d.xp>.01?0:1;   /* the exploded program diagram (slider) is a diagram, not the city: no dim while it is lifted */
 if(n||U.uRhOn.value!==v){U.uRhOn.value=v;d.render()}},600);
