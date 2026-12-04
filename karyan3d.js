'use strict';
/* Karyan before / after in 3D (02.12.2026, pilot on one karyan, waiting for her «اه» before the 174).
   A press on an erased karyan opens its card (change-scan.js, not touched here); if that karyan has 3D data
   (data/karyan3d.json, prep/karyan3d.py), a slim bar shows under the header: 3D on/off + a slider BEFORE ↔ AFTER.
   In 3D the karyan and 220 m around it are drawn here, on their own canvas, in the same tilted projection as the map
   (window.TiltK, City3D's 55°, height x City3D.opt.exag); the city's GPU prisms step aside while it is on and the
   rest of the map is dimmed, not switched off.
   - BEFORE = yellow (yellow = erased only): her tracing of the karyan drawn before it was erased (data/rhamna_tracing.json
     layer 'old', Karyan Thomas = D0061) raised as walls of ~3 m (one storey, APPROXIMATE). A site without a tracing:
     its surveyed outline as one low mass of ~3 m, also marked approximate.
   - AFTER = greys: GlobalBuildingAtlas LoD1 footprints + heights (2019 imagery) inside the site; outside it, dimmer.
     Buildings finished after 2019 are missing: the bar says so.
   04.12 (her order): opening a karyan goes DISTRICT PLAN (2D) -> KARYAN PLAN (2D) -> 3D. No filler, no random switching.
   District plan = what is around the karyan within 900 m of its box: buildings (GBA = Microsoft footprints, flat), OSM roads,
   parks / industry, and places (OSM Geofabrik 22.10.2026): stops, schools, mosques, markets & shops, services.
   OSM is thin here, so the counts are a floor; the bar says so.
   Nothing of her demolition_v4.json is written; it is only read through Threats.demolitions. */
window.Karyan3D=(()=>{
 const L=(ar,en)=>Locale.L(ar,en),YEL='#FFC20E',WALL=3,TH=55*Math.PI/180;
 const S={};let mode='district',K3=null,pick=null,own3d=false,t=0,anim=null,cv=null,cx=null,bar=null,hid=false,d0=null;
 const inR=(r,x,y)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
 const poly=f=>{const p=[];for(let i=1;i<f.length;i+=2)p.push([f[i],f[i+1]]);let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1]}if(a<0)p.reverse();return{h:f[0],p,y:p.reduce((s,v)=>s+v[1],0)/p.length}};
 /* ---- data, loaded in the background so a click never waits ---- */
 (function wait(){if(!window.DNA?.ready||!window.Threats?.demolitions||typeof undelta!=='function'){setTimeout(wait,900);return}
  Promise.all([fetch('data/karyan3d.json?v=2').then(r=>r.ok?r.json():null),fetch('data/rhamna_tracing.json?v=1').then(r=>r.ok?r.json():null)]).then(([k,tr])=>{if(!k)return;K3=k;
   const old=tr?.layers?.old?tr.layers.old.map(e=>undelta(e,tr.scale)):[];
   for(const [id,d] of Object.entries(k.sites)){const g=Threats.demolitions.g.find(s=>s.id===id);if(!g)continue;
    const walls=[];for(const a of old){let mx=0,my=0;for(const [x,y] of a){mx+=x;my+=y}if(!inR(g.ring,mx/a.length,my/a.length))continue;for(let i=0;i<a.length-1;i++)walls.push({w:[a[i][0],a[i][1],a[i+1][0],a[i+1][1]],y:(a[i][1]+a[i+1][1])/2})}
    const items=[...d.after.map(f=>({...poly(f),k:'a'})),...d.ctx.map(f=>({...poly(f),k:'c'})),...walls.map(w=>({...w,k:'w'}))];
    if(!walls.length)items.push({...poly([WALL,...g.ring.flat()]),k:'m'});   // no tracing: the outline as one low mass (approximate)
    items.sort((p,q)=>q.y-p.y);   // far (north) first: painter's order for the tilted view
    const pad=k.pad||220;S[id]={g,items,traced:walls.length>0,nA:d.after.length,hMax:Math.max(0,...d.after.map(f=>f[0])),box:[g.b[0]-pad,g.b[1]-pad,g.b[2]+pad,g.b[3]+pad],env:d.env?{...d.env,bld:d.env.bld.map(f=>{const q=[];for(let i=0;i<f.length;i+=2)q.push([f[i],f[i+1]]);return q}),road:d.env.road.map(f=>{const q=[];for(let i=1;i<f.length;i+=2)q.push([f[i],f[i+1]]);return{c:f[0],q}}).sort((a,b)=>a.c-b.c),land:d.env.land.map(f=>{const q=[];for(let i=2;i<f.length;i+=2)q.push([f[i],f[i+1]]);return{k:f[0],q}})}:null,walls}}
   sync()}).catch(()=>{})})();
 /* ---- which karyan is open: the same press that opens its card ---- */
 addEventListener('pointerdown',e=>{d0=e.target.id==='map'?[e.clientX,e.clientY]:null},true);
 addEventListener('click',e=>{if(!d0||e.target.id!=='map'||Math.hypot(e.clientX-d0[0],e.clientY-d0[1])>5)return;const g=window.Threats?.hitSite?.(e.clientX,e.clientY);if(!g)return;if(g.id!==pick){if(own3d)set3d(false,true);pick=g.id;t=0;if(S[g.id])setMode('district');else sync();if(typeof render==='function')render()}});
 document.addEventListener('click',e=>{if(e.target.closest('[data-v4-close]'))close()},true);
 setInterval(()=>{if(pick&&!(typeof windows!=='undefined'&&windows.has('changeScan')))close();else if(bar&&!bar.hidden&&mode==='3d'&&(window.TiltK||1)>=1){mode='karyan';sync();render()}},400);
 /* the bar rides on the karyan's card (above it, or under it when there is no room), so it never covers the card or the header */
 function place(){if(!bar||bar.hidden)return;const r=(typeof windows!=='undefined'&&windows.get('changeScan')?.el)?.getBoundingClientRect();if(!r||!r.width)return;const w=Math.min(innerWidth-12,Math.max(470,r.width));bar.style.width=w+'px';bar.style.left=Math.max(6,Math.min(innerWidth-w-6,r.right-w))+'px';const h=bar.offsetHeight;bar.style.top=(r.top-h-6>56?r.top-h-6:r.bottom+6)+'px'}
 setInterval(place,200);
 function close(){if(!pick)return;pick=null;mode='district';if(own3d)set3d(false,true);sync();if(typeof render==='function')render()}
 const active=()=>!!(pick&&S[pick]&&(mode!=='3d'||(window.TiltK||1)<1));
 /* ---- 3D on / off: the header's 3D (a chapter) or this bar's own (Mapping) ---- */
 function set3d(on,quiet){if(on){if((window.TiltK||1)>=1){window.TiltK=Math.cos(TH);own3d=true}}
  else{if(own3d){window.TiltK=1;own3d=false}else if(window.Ex13?.tilt)Ex13.setTilt(false)}
  if(!quiet){sync();if(typeof render==='function')render()}}
 /* the three steps, always in this order: district plan -> karyan plan -> 3D */
 function setMode(m){const s=S[pick];if(!s)return;if(m==='district'&&!s.env)m='karyan';mode=m;
  if(m==='3d')set3d(true,true);else if((window.TiltK||1)<1)set3d(false,true);
  if(m==='district')fit(s.env.box,.86);else if(m==='karyan')fit([s.g.b[0]-60,s.g.b[1]-60,s.g.b[2]+60,s.g.b[3]+60],.8);else fit();
  sync();render()}
 function fit(box,f){const s=S[pick];if(!s)return;const b=box||s.g.b,K=window.TiltK||1,bw=b[2]-b[0],bh=b[3]-b[1];
  // the card sits on the right: the plan takes the free room left of it, so the card never covers the karyan
  // and it stays under the logo (top-left) and above the year strip (bottom), so nothing of the site covers it
  const cr=(typeof windows!=='undefined'&&windows.get('changeScan')?.el)?.getBoundingClientRect(),aw=cr&&cr.width&&cr.left>innerWidth*.35?cr.left-24:innerWidth;
  let top=70;document.querySelectorAll('#home,#home *,#d17>svg').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.left<aw)top=Math.max(top,r.bottom+12)});
  let bot=innerHeight-30;document.querySelectorAll('#mapStrip>.num,#mapStrip>.yrs').forEach(e=>{const r=e.getBoundingClientRect();if(r.height&&getComputedStyle(e).visibility!=='hidden')bot=Math.min(bot,r.top-10)});const ah=Math.max(200,bot-top);
  const s1=box?Math.min((aw-40)/bw,ah/bh)*f:Math.min(aw/bw,innerHeight/(bh*K+60*3*Math.sin(TH)))*.55,x1=(b[0]+b[2])/2+(innerWidth/2-aw/2)/s1,y1=(b[1]+b[3])/2+(box?((top+bot)/2-innerHeight/2)/s1:bh*.06);
  const x0=view.x,y0=view.y,s0=view.s,T0=performance.now(),D=900,ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
  (function step(){const u=Math.min(1,(performance.now()-T0)/D),e=ease(u);view.x=x0+(x1-x0)*e;view.y=y0+(y1-y0)*e;view.s=Math.exp(Math.log(s0)+(Math.log(s1)-Math.log(s0))*e);render();if(u<1)requestAnimationFrame(step)})()}
 /* ---- before ↔ after ---- */
 function go(to){cancelAnimationFrame(anim);const t0=t,T0=performance.now(),D=1600*Math.abs(to-t0)+1;(function step(){const u=Math.min(1,(performance.now()-T0)/D);t=t0+(to-t0)*(u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2);upd();render();if(u<1)anim=requestAnimationFrame(step)})()}
 function upd(){if(!bar)return;const r=bar.querySelector('input');if(r)r.value=Math.round(t*100);bar.querySelectorAll('[data-k3t]').forEach(b=>b.classList.toggle('on',(+b.dataset.k3t)===Math.round(t)))}
 function sync(){if(!bar){bar=document.createElement('div');bar.id='k3dBar';bar.hidden=true;document.body.appendChild(bar);
   bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.k3m!==undefined)setMode(b.dataset.k3m);else if(b.dataset.k3t!==undefined){if(mode!=='3d')setMode('3d');go(+b.dataset.k3t)}});
   bar.addEventListener('input',e=>{if(e.target.type!=='range')return;cancelAnimationFrame(anim);t=e.target.value/100;upd();render()})}
  const s=pick&&S[pick];bar.hidden=!s;if(!s){syncWhy();return}const g=s.g,nm=g.id==='D0061'?L('كاريان طوماس','Karyan Thomas'):L('كاريان','Karyan');
  const st=[['district',L('المقاطعة','District')],['karyan',L('الكاريان','Karyan')],['3d','3D']].filter(m=>m[0]!=='district'||s.env);
  let h=`<b>${nm} <small>${g.id}</small></b><span class="k3dSteps">${st.map((m,i)=>`<button data-k3m="${m[0]}" class="${mode===m[0]?'on':''}">${i+1} · ${m[1]}</button>`).join('')}</span>`;
  if(mode==='district'){const n={};for(const p of s.env.poi)n[p[0]]=(n[p[0]]||0)+1;
   h+=`<span class="k3dLeg">${LEG.map(([k,ar,en])=>`<span><i class="k3d-${k}"></i> ${L(ar,en)} ${n[k]||0}</span>`).join('')}</span>`+
    `<p>${L(`${s.env.bld.length} مبنى (Microsoft/GBA) · طرق وأماكن: OSM Geofabrik 22.10.2026، ناقص هون: العدد حد أدنى · الباعة المتجولين ما إلهم مصدر`,`${s.env.bld.length} buildings (Microsoft/GBA) · roads and places: OSM Geofabrik 22.10.2026, thin here: counts are a floor · street vendors: no source`)}</p>`}
  else if(mode==='karyan')h+=`<p>${s.traced?L(`قبل ${g.before}: رسمنا لبيوت الكاريان قبل الهدم`,`Before ${g.before}: our tracing of the karyan houses`):L('حدّ الرصد بس، ما في رسم للبيوت','Survey outline only, no tracing of the houses')} · ${L(`انهدم ${g.gone}`,`erased ${g.gone}`)}</p>`;
  else h+=`<span class="k3dSl"><button data-k3t="0">${L('قبل','Before')} <small>${g.before}</small></button><input type="range" min="0" max="100" step="1" value="${Math.round(t*100)}" aria-label="${L('قبل / بعد','Before / after')}"><button data-k3t="1">${L('بعد','After')} <small>2019</small></button></span>`+
   `<p>${s.traced?L('قبل: رسمنا قبل الهدم، جدران ~3 م (تقريبي)','Before: our tracing, walls ~3 m (approx.)'):L('قبل: حدّ الرصد، كتلة ~3 م (تقريبي)','Before: survey outline, ~3 m mass (approx.)')} · ${L(`بعد: GlobalBuildingAtlas، صور 2019، ${s.nA} مبنى، أعلاه ${s.hMax} م، اللي بعد 2019 ناقص`,`After: GlobalBuildingAtlas, 2019 imagery, ${s.nA} buildings, tallest ${s.hMax} m, later ones missing`)} · ${L('ارتفاع ×','height ×')}${window.City3D?.opt.exag||3}</p>`;
  bar.innerHTML=h;syncWhy();
  upd();place()}
 /* ---- «why this karyan»: a strip pulled out from the left edge (her ask: not inside a drop-down). Facts only, each with its source. ---- */
 const WHY={D0061:()=>[
  [L('19.5 هكتار، انهدم بين 2015 و 2018','19.5 ha, erased between 2015 and 2018'),L('رصدنا، صور Esri Wayback','our survey, Esri Wayback')],
  [L('الكاريان الوحيد اللي عنا رسم لبيوته قبل الهدم','the only erased karyan whose houses we traced before the demolition'),L('رسمنا، 2026','our tracing, 2026')],
  [L('على حدود الرحامنة: اللي صار هون ممكن يصير هناك','on Er-Rhamna’s edge: what happened here may happen there'),L('حدّ الرصد','survey outline')],
  [L(`مكانه اليوم ${S.D0061?.nA||70} عمارة، أعلاها ${S.D0061?.hMax||21.5} م`,`in its place today ${S.D0061?.nA||70} blocks, the tallest ${S.D0061?.hMax||21.5} m`),L('GlobalBuildingAtlas، صور 2019','GlobalBuildingAtlas, 2019 imagery')],
  [L('حواليه صار من أغنى مناطق كازا (315 من 322 خلية)، خلية 2.4 كم: تقريبي','around it is now among Casa’s richest areas (315 of 322 cells); 2.4 km cell: approximate'),L('Meta Relative Wealth Index','Meta Relative Wealth Index')]]};
 let why=null,whyX=0,whyOpen=false;
 function syncWhy(){const f=pick&&S[pick]&&WHY[pick];if(!why){if(!f)return;why=document.createElement('aside');why.id='k3dWhy';document.body.appendChild(why);
   let d=null;why.addEventListener('pointerdown',e=>{if(!e.target.closest('.k3dWhyTab'))return;d={x:e.clientX,o:whyX,m:false};try{why.setPointerCapture(e.pointerId)}catch(_){}why.classList.add('drag')});
   why.addEventListener('pointermove',e=>{if(!d)return;const w=why.querySelector('.k3dWhyBody').offsetWidth;if(Math.abs(e.clientX-d.x)>4)d.m=true;whyX=Math.max(0,Math.min(w,d.o+e.clientX-d.x));why.style.setProperty('--x',whyX+'px')});
   why.addEventListener('pointerup',()=>{if(!d)return;const w=why.querySelector('.k3dWhyBody').offsetWidth;whyOpen=d.m?whyX>w/2:!whyOpen;whyX=whyOpen?w:0;why.style.setProperty('--x',whyX+'px');why.classList.remove('drag');d=null})}
  why.hidden=!f;if(!f){whyOpen=false;whyX=0;why.style.setProperty('--x','0px');return}
  why.innerHTML=`<div class="k3dWhyBody"><h4>${L('ليش هالكاريان؟','Why this karyan?')}</h4><ol>${f().map(([t,src])=>`<li>${t}<small>${src}</small></li>`).join('')}</ol></div><button class="k3dWhyTab" aria-label="${L('ليش هالكاريان؟','Why this karyan?')}">${L('ليش هالكاريان؟','why this karyan?')} ⟷</button>`;
  why.style.setProperty('--x',whyX+'px')}
 const LEG=[['transport','مواقف باص/ترام','Bus / tram stops'],['school','مدارس','Schools'],['mosque','جوامع','Mosques'],['commerce','أسواق ومحلات','Markets & shops'],['service','خدمات','Services']];
 /* ---- 2D plans (district, karyan): flat, on the map's own projection; greys + white, yellow = the erased karyan only ---- */
 function plan(cx,P,s,Wd,Hd){const sc=view.s,E=s.env,dist=mode==='district';
  const line=(q)=>{q.forEach((v,i)=>{const p=P(v[0],v[1],0);i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1])})};
  const shape=(q)=>{line(q);cx.closePath()};
  const B=dist?E.box:[s.g.b[0]-60,s.g.b[1]-60,s.g.b[2]+60,s.g.b[3]+60],R=E?E.box:B;
  cx.beginPath();cx.rect(0,0,Wd,Hd);shape([[B[0],B[1]],[B[2],B[1]],[B[2],B[3]],[B[0],B[3]]]);cx.fillStyle='rgba(10,10,10,.72)';cx.fill('evenodd');
  cx.save();cx.beginPath();shape([[B[0],B[1]],[B[2],B[1]],[B[2],B[3]],[B[0],B[3]]]);cx.clip();
  cx.fillStyle='#1d1d1c';cx.fill();
  if(E){for(const l of E.land){cx.beginPath();shape(l.q);cx.fillStyle=l.k==='green'?'#2b2b29':'#232322';cx.fill()}
   const W=[.5,.9,1.6,2.6,3.6];cx.lineCap='round';cx.lineJoin='round';cx.strokeStyle='#4a4a47';
   for(const r of E.road){cx.beginPath();line(r.q);cx.lineWidth=Math.max(.6,W[r.c]*Math.min(1.6,sc*1.1));cx.strokeStyle=r.c>=3?'#7a7a76':r.c===2?'#5e5e5a':'#454542';cx.stroke()}
   cx.beginPath();for(const q of E.bld){if(!dist&&inR(s.g.ring,q[0][0],q[0][1]))continue;shape(q)}cx.fillStyle=dist?'#6f6e6a':'#4a4a47';cx.fill()}
  // the karyan: yellow, and in the karyan plan her tracing of the houses on it
  cx.beginPath();for(const r of s.g.rings)shape(r);cx.fillStyle=dist?'rgba(255,194,14,.85)':'rgba(255,194,14,.22)';cx.fill('evenodd');cx.strokeStyle=YEL;cx.lineWidth=1.5;cx.stroke();
  if(!dist&&s.walls.length){cx.beginPath();for(const w of s.walls){const p=P(w.w[0],w.w[1],0),q=P(w.w[2],w.w[3],0);cx.moveTo(p[0],p[1]);cx.lineTo(q[0],q[1])}cx.strokeStyle=YEL;cx.lineWidth=Math.max(.6,Math.min(1.4,sc*.5));cx.stroke()}
  if(dist&&E){const lab=[];for(const p of E.poi){const [x,y]=P(p[2],p[3],0);sym(cx,p[0],x,y);if(p[4]&&(p[0]==='school'||p[1]==='marketplace'||p[0]==='mosque'))lab.push([x,y,p[4]])}
   cx.font="500 10px 'Readex Pro','Noto Kufi Arabic',Arial";cx.textBaseline='middle';const used=[];
   for(const [x,y,t] of lab){const w=Math.min(150,cx.measureText(t).width),bx=[x+8,y-6,x+8+w,y+6];if(used.some(u=>bx[0]<u[2]&&bx[2]>u[0]&&bx[1]<u[3]&&bx[3]>u[1]))continue;used.push(bx);
    cx.lineWidth=3;cx.strokeStyle='#1d1d1c';cx.strokeText(t,x+8,y,150);cx.fillStyle='#e9e9e4';cx.fillText(t,x+8,y,150)}}
  cx.restore();
  // scale bar, bottom-left of the plan
  const m=dist?500:100,p0=P(B[0],B[1],0),L_=m*sc,x0=Math.max(14,p0[0]+14),y0=Math.min(Hd-58,p0[1]-16);
  cx.fillStyle='#e9e9e4';cx.fillRect(x0,y0,L_,2);cx.fillRect(x0,y0-4,1.5,6);cx.fillRect(x0+L_-1.5,y0-4,1.5,6);cx.font="10px 'Readex Pro',Arial";cx.textBaseline='bottom';cx.fillText(m+' m',x0+L_+6,y0+4)}
 function sym(cx,k,x,y){cx.beginPath();
  if(k==='transport')cx.rect(x-3,y-3,6,6);
  else if(k==='school'){cx.moveTo(x,y-4.5);cx.lineTo(x+4.5,y+3.5);cx.lineTo(x-4.5,y+3.5);cx.closePath()}
  else if(k==='service'){cx.moveTo(x,y-4.5);cx.lineTo(x+4.5,y);cx.lineTo(x,y+4.5);cx.lineTo(x-4.5,y);cx.closePath()}
  else if(k==='mosque'){cx.arc(x,y,4,0,7);cx.fillStyle='#1d1d1c';cx.fill();cx.lineWidth=1.6;cx.strokeStyle='#f3f3ed';cx.stroke();return}
  else if(k==='commerce')cx.arc(x,y,2.6,0,7);
  else return;
  cx.lineWidth=2;cx.strokeStyle='#1d1d1c';cx.stroke();cx.fillStyle='#f3f3ed';cx.fill()}
 /* ---- drawing: after every map paint, in the map's own tilted projection ---- */
 function draw(){const a=active();if(!cv){if(!a)return;cv=document.createElement('canvas');cv.id='k3dCanvas';document.body.appendChild(cv);cx=cv.getContext('2d')}
  cv.style.display=a?'block':'none';if(!a)return;
  const d=Math.min(devicePixelRatio||1,1.5),Wd=innerWidth,Hd=innerHeight;if(cv.width!==Math.round(Wd*d)||cv.height!==Math.round(Hd*d)){cv.width=Math.round(Wd*d);cv.height=Math.round(Hd*d)}
  cx.setTransform(d,0,0,d,0,0);cx.clearRect(0,0,Wd,Hd);
  const s=S[pick],K=window.TiltK||1,sz=Math.sqrt(1-K*K)*(window.City3D?.opt.exag||3),sc=view.s;
  const P=(x,y,z)=>[Wd/2+(x-view.x)*sc,Hd/2-((y-view.y)*sc*K+z*sc*sz)];
  const quad=(x0,y0,x1,y1,z0,z1)=>{let p=P(x0,y0,z0);cx.moveTo(p[0],p[1]);p=P(x1,y1,z0);cx.lineTo(p[0],p[1]);p=P(x1,y1,z1);cx.lineTo(p[0],p[1]);p=P(x0,y0,z1);cx.lineTo(p[0],p[1]);cx.closePath()};
  const ring=(r,z)=>{r.forEach((v,i)=>{const p=P(v[0],v[1],z);i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1])});cx.closePath()};
  if(mode!=='3d'){plan(cx,P,s,Wd,Hd);return}
  // the rest of the city dimmed (not off): a veil with a hole over the karyan and its surroundings
  const B=s.box;cx.beginPath();cx.rect(0,0,Wd,Hd);ring([[B[0],B[1]],[B[2],B[1]],[B[2],B[3]],[B[0],B[3]]],0);cx.fillStyle='rgba(12,12,12,.58)';cx.fill('evenodd');
  // the karyan's ground: covers the flat map inside it; yellow tint while it stands
  const kb=Math.max(0,Math.min(1,1-t*2)),ka=Math.max(0,Math.min(1,t*2-1));
  cx.beginPath();for(const r of s.g.rings)ring(r,0);cx.fillStyle='#1b1b1a';cx.fill('evenodd');
  if(kb>0){cx.fillStyle=`rgba(255,194,14,${.14*kb})`;cx.fill('evenodd')}
  // painter's order, far first; consecutive karyan walls go in one path
  const v=[-1e9,1e9];let run=null;
  const flush=()=>{if(!run)return;cx.fillStyle='rgba(204,150,8,.95)';cx.fill();cx.strokeStyle=YEL;cx.lineWidth=1;cx.beginPath();for(const w of run){const p=P(w[0],w[1],WALL*kb),q=P(w[2],w[3],WALL*kb);cx.moveTo(p[0],p[1]);cx.lineTo(q[0],q[1])}cx.stroke();run=null};
  const onScr=(x,y)=>{const p=P(x,y,0);return p[0]>-200&&p[0]<Wd+200&&p[1]>-400&&p[1]<Hd+200};
  for(const it of s.items){
   if(it.k==='w'){if(kb<=0)continue;const w=it.w;if(!onScr(w[0],w[1]))continue;if(!run){run=[];cx.beginPath()}quad(w[0],w[1],w[2],w[3],0,WALL*kb);run.push(w);continue}
   flush();if(!onScr(it.p[0][0],it.p[0][1]))continue;
   let h=it.h,roof,side,edge;
   if(it.k==='m'){h=WALL*kb;if(h<=0)continue;roof=YEL;side='rgba(204,150,8,.95)';edge=null}
   else if(it.k==='a'){h=it.h*ka;if(h<=.05)continue;roof='#dcdbd6';side='#8f8e8a';edge='rgba(20,20,20,.55)'}
   else{roof='#5d5d5a';side='#3d3d3b';edge='rgba(10,10,10,.5)'}
   const p=it.p,n=p.length;cx.fillStyle=side;cx.beginPath();
   for(let i=0;i<n;i++){const A=p[i],C=p[(i+1)%n];if(C[0]-A[0]<=0)continue;quad(A[0],A[1],C[0],C[1],0,h)}   // walls facing the viewer (ccw ring: edges running east)
   cx.fill();cx.beginPath();ring(p,h);cx.fillStyle=roof;cx.fill();if(edge&&sc>.35){cx.strokeStyle=edge;cx.lineWidth=.7;cx.stroke()}}
  flush();
  // the erased edge stays as a yellow line on the ground
  cx.beginPath();for(const r of s.g.rings)ring(r,0);cx.setLineDash(ka>0?[6,4]:[]);cx.strokeStyle=YEL;cx.lineWidth=1.4;cx.stroke();cx.setLineDash([])}
 if(typeof paint==='function'){const _p=paint;paint=function(){const a=active()&&mode==='3d';if(window.City3D){if(a)City3D.opt.buildings=false;else if(hid)City3D.opt.buildings=!!window.Ex13?.tilt}hid=a;_p.apply(this,arguments);draw()}}
 addEventListener('resize',()=>draw());
 return{get pick(){return pick},get mode(){return mode},setMode,get t(){return t},set t(v){t=v;upd();render()},set3d,go,close,get sites(){return S}};
})();
