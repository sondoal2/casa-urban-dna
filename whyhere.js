'use strict';
/* whyhere.js (08.12.2026, her decisions): "Why here" is not a line of the KARYAN list. It is the title of the district sheet: a vertical
   yellow strip in the site's strip language, its one sentence as bare text beside it, on the left. Under the title hang the district's
   analysis layers, each one an answer to the question: bare words (the look of the archive ruler), one at a time; the lit one shows its
   one sentence and its small legend. Outside the sheet everything is dimmed; the yellow (the erased karyans) is never dimmed.
   Data: data/district_layers.json (prep/district_layers.py: OSM Geofabrik 22.10.2026, Casabus GTFS 06.2026, her karyan edge).
   Language: site white and greys only, sizes in screen pixels, a dark casing under every white line. Shown only on the district step. */
window.WhyHere=(()=>{
 const L=(ar,en)=>Locale.L(ar,en),W='#F3F3ED',BG='#161616',G1='#8C8D91',G2='#C9CACD';
 const WHY_AR='174 كاريانًا مُحيت في كازا منذ 2015. هذا، الرحامنة، يُمحى الآن: «بلوك 10» أخذ إشعارًا في 5.11.2026.',
  WHY_EN='174 karyans erased in Casablanca since 2015. This one, Er-Rhamna, is being erased now: "block 10" was served notice on 5.11.2026.';
 Locale.extendHe?.({'Why here?':'למה כאן?',[WHY_EN]:'174 קריאנים נמחקו בקזבלנקה מאז 2015. זה, ER-RHAMNA, נמחק עכשיו: "בלוק 10" קיבל צו ב-5.11.2026.',
  'Transport':'תחבורה','Services':'שירותים','Land use':'שימושי קרקע',
  "The nearest tram stop is {a} m from the karyan's edge, in a straight line.":'תחנת הרכבת הקלה הקרובה נמצאת {a} מ׳ מקצה הקריאן, בקו ישר.',
  'Around it: {a} schools, {b} mosques, {c} markets, {d} health points (OSM).':'סביבו: {a} בתי ספר, {b} מסגדים, {c} שווקים, {d} נקודות בריאות (OSM).',
  'Industry holds {a} ha of the {c} ha sheet; green and open land {b} ha (OSM).':'התעשייה תופסת {a} הקטר מתוך {c} הקטר של הגיליון; שטח ירוק ופתוח {b} הקטר (OSM).',
  'buses a day: under {a} · {a} to {b} · over {b}':'אוטובוסים ביום: פחות מ-{a} · {a} עד {b} · מעל {b}',
  'tram':'רכבת קלה','railway':'מסילת רכבת','bus stop':'תחנת אוטובוס','tram stop':'תחנת רכבת קלה','mosque':'מסגד','school':'בית ספר','market':'שוק','health':'בריאות',
  'civic':'מוסד ציבורי','green and open land':'שטח ירוק ופתוח','industry':'תעשייה','plan':'תוכנית','axo':'אקסונומטריה','section':'חתך'});
 const fill=(s,o)=>s.replace(/\{(\w)\}/g,(m,k)=>o[k]);
 const sv=b=>`<svg viewBox="0 0 22 12" aria-hidden="true">${b}</svg>`;
 const LAYERS=[
  {k:'transport',name:()=>L('النقل','Transport'),
   say:n=>fill(L('أقرب محطة ترام تبعد {a} م عن حافة الكاريان، بخط مستقيم.',"The nearest tram stop is {a} m from the karyan's edge, in a straight line."),{a:n.tram_edge_m}),
   leg:(n,t)=>[[sv(`<path d="M1 2.5H21" stroke="${W}" stroke-width="1.2"/><path d="M1 6H21" stroke="${W}" stroke-width="2.2"/><path d="M1 10H21" stroke="${W}" stroke-width="3.6"/>`),fill(L('باصات في اليوم: أقل من {a} · من {a} إلى {b} · أكثر من {b}','buses a day: under {a} · {a} to {b} · over {b}'),{a:t[0],b:t[1]})],
    [sv(`<path d="M1 6H21" stroke="${W}" stroke-width="5"/><path d="M1 6H21" stroke="${BG}" stroke-width="3"/>`),L('ترام','tram')],
    [sv(`<path d="M1 6H21M4 3.5V8.5M11 3.5V8.5M18 3.5V8.5" stroke="${G1}" stroke-width="1"/>`),L('سكة حديد','railway')],
    [sv(`<circle cx="11" cy="6" r="3" fill="${BG}" stroke="${W}" stroke-width="1.2"/>`),L('موقف باص','bus stop')],
    [sv(`<circle cx="11" cy="6" r="3.5" fill="${W}"/>`),L('محطة ترام','tram stop')]]},
  {k:'services',name:()=>L('الخدمات','Services'),
   say:n=>fill(L('حوله: {a} مدرسة، {b} مسجدًا، {c} سوقًا، {d} نقطة صحية (OSM).','Around it: {a} schools, {b} mosques, {c} markets, {d} health points (OSM).'),{a:n.places.school||0,b:n.places.mosque||0,c:n.places.market||0,d:n.places.health||0}),
   leg:()=>[[sv(`<path d="M11 1.5L15.5 6L11 10.5L6.5 6Z" fill="${W}"/>`),L('مسجد','mosque')],
    [sv(`<rect x="7" y="2" width="8" height="8" fill="${BG}" stroke="${W}" stroke-width="1.3"/>`),L('مدرسة','school')],
    [sv(`<circle cx="11" cy="6" r="4" fill="${BG}" stroke="${W}" stroke-width="1.3"/>`),L('سوق','market')],
    [sv(`<path d="M11 1.5V10.5M6.5 6H15.5" stroke="${W}" stroke-width="1.6"/>`),L('صحة','health')],
    [sv(`<path d="M11 1.8L15.6 10H6.4Z" fill="${BG}" stroke="${W}" stroke-width="1.3"/>`),L('إدارة','civic')]]},
  {k:'land',name:()=>L('استعمال الأرض','Land use'),
   say:n=>fill(L('الصناعة تأخذ {a} هكتارًا من {c} هكتار هي اللوحة؛ الأخضر والمفتوح {b} هكتارًا (OSM).','Industry holds {a} ha of the {c} ha sheet; green and open land {b} ha (OSM).'),{a:Math.round(n.industry_ha),b:Math.round(n.green_ha),c:n.sheet_ha.toLocaleString('en').replace(',',' ')}),
   leg:()=>[[sv(`<rect x="1.5" y="1" width="19" height="10" fill="none" stroke="${G1}" stroke-width=".8"/><path d="M1.5 7L7.5 1M1.5 11L11.5 1M5.5 11L15.5 1M9.5 11L19.5 1M13.5 11L20.5 4M17.5 11L20.5 8" stroke="${G1}" stroke-width="1"/>`),L('صناعة','industry')],
    [sv(`<rect x="1.5" y="1" width="19" height="10" fill="none" stroke="${G1}" stroke-width=".8"/><g fill="${G2}"><circle cx="5" cy="4" r=".9"/><circle cx="11" cy="4" r=".9"/><circle cx="17" cy="4" r=".9"/><circle cx="8" cy="8" r=".9"/><circle cx="14" cy="8" r=".9"/></g>`),L('أرض خضراء ومفتوحة','green and open land')]]}];
 const css=document.createElement('style');
 css.textContent=`#districtCanvas{position:fixed;inset:0;width:100vw;height:100vh;z-index:3;pointer-events:none}
#whyHere{position:fixed;right:26px;top:104px;z-index:40;display:flex;align-items:flex-start;gap:11px;direction:ltr;pointer-events:none}
#whyHere[hidden]{display:none}
#whyHere>b{background:#FFC20E;color:#0A0A0A;writing-mode:vertical-rl;transform:rotate(180deg);font:700 11px/1 Arial,sans-serif;letter-spacing:.22em;text-transform:uppercase;padding:11px 5px;white-space:nowrap}
html[dir=rtl] #whyHere>b{font:700 13px/1 'Noto Kufi Arabic','Readex Pro',Arial,sans-serif;letter-spacing:0;padding:11px 4px}
#whyHere .wc{display:flex;flex-direction:column;align-items:flex-start;max-width:280px;text-shadow:0 0 3px #161616,0 0 6px #161616,0 0 10px #161616}
#whyHere p{margin:0;color:#C9CACD;font:400 12.5px/1.75 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif}
#whyHere nav{display:flex;flex-direction:column;align-items:flex-start;margin-top:12px;pointer-events:auto}
#whyHere nav button{background:none;border:0;color:#A6A7AB;font:500 13px 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;padding:3px 0;margin:0 0 2px;cursor:pointer;border-bottom:1px solid transparent;text-shadow:inherit}
#whyHere nav button:hover{color:#F3F3ED}
#whyHere nav button.on{color:#FFFFFF;border-bottom-color:#FFFFFF}
#whyHere .ws{margin:6px 0 5px;color:#C9CACD;font:400 12px/1.7 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif}
#whyHere .wg{display:flex;flex-direction:column;gap:3px;margin:0 0 10px;color:#A6A7AB;font:400 11px/1.5 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif}
#whyHere .wg span{display:flex;align-items:center;gap:8px}
#whyHere .wg svg{width:22px;height:12px;flex:none;overflow:visible}
#whyHere .wf{pointer-events:auto;background:none;border:0;color:#FFC20E;font:400 13px/1 Arial,sans-serif;cursor:pointer;padding:3px 1px;margin:0 -4px 0 -6px}
#whyHere>b{pointer-events:auto;cursor:pointer}
#whyHere.fold .wc{display:none}
body.kyn #drwTab{display:none!important}
#titleBlk{position:fixed;left:22px;bottom:50px;z-index:240;display:flex;gap:2px;direction:ltr;text-shadow:0 0 3px #161616,0 0 6px #161616,0 0 10px #161616}
#titleBlk[hidden]{display:none}
#titleBlk button{background:none;border:0;color:#A6A7AB;font:500 13px 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;padding:3px 7px;cursor:pointer;border-bottom:1px solid transparent;text-shadow:inherit}
#titleBlk button:hover{color:#F3F3ED}
#titleBlk button.on{color:#FFFFFF;border-bottom-color:#FFFFFF}
@media(max-width:760px){#whyHere{right:12px}#whyHere .wc{max-width:200px}#whyHere p{font-size:11.5px}}`;
 document.head.appendChild(css);
 let el=null,sig=null,D=null,asked=false,cur=null,cv=null,cx=null,pat=null,fold=false,tb=null;
 /* 08.12.2026 (2nd), her flow: there is no separate district sheet. KARYAN opens on the karyan with its context around it; the district is
    where the zoom-out stops (minS / bounds, read by app.js) and everything outside it is dimmed, on every 2D step of the walk. */
 const kyn=()=>window.District17?.state==='corner'&&window.SecMenu?.level==='rh'&&!window.Ex13?.active&&!window.Ex13World;
 const want=()=>kyn()&&!window.View3D?.active;
 const fbox=()=>{const a=window.Scales?.frames?.district?.atlas;if(!a)return null;const xs=a.map(p=>p[0]),ys=a.map(p=>p[1]);return[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]};
 const repaint=()=>{if(typeof render==='function')render();else draw()};
 function load(){if(asked)return;asked=true;fetch('data/district_layers.json?v=1').then(r=>r.ok?r.json():null).then(d=>{if(!d)return;D=d;sig=null;sync();repaint()}).catch(()=>{})}
 function sync(){const v=!!want();
  if(!el){if(!v)return;el=document.createElement('aside');el.id='whyHere';document.body.appendChild(el);
   el.addEventListener('click',e=>{if(e.target.closest('.wf,#whyHere>b')){e.stopPropagation();fold=!fold;sig=null;sync();return}const b=e.target.closest('nav button');if(!b)return;e.stopPropagation();cur=cur===b.dataset.k?null:b.dataset.k;sig=null;sync();repaint()})}
  if(v)load();
  const s=document.documentElement.lang+document.documentElement.dir+(D?1:0)+cur+fold;
  if(v&&s!==sig){sig=s;const dir=document.documentElement.dir||'ltr';
   el.classList.toggle('fold',fold);el.innerHTML=`<b>${L('لماذا هنا؟','Why here?')}</b><button class="wf" type="button" aria-label="fold">${fold?'▸':'▾'}</button><div class="wc" dir="${dir}"><p>${L(WHY_AR,WHY_EN)}</p>`+(D?`<nav>`+LAYERS.map(l=>`<button type="button" data-k="${l.k}"${l.k===cur?' class="on"':''}>${l.name()}</button>`+
    (l.k===cur?`<div class="ws">${l.say(D.n)}</div><div class="wg">${l.leg(D.n,D.bus_thirds).map(g=>`<span>${g[0]}${g[1]}</span>`).join('')}</div>`:'')).join('')+`</nav>`:'')+`</div>`}
  if(v){const nav=document.querySelector('#d17sec'),nx=document.querySelector('#rhNext');let top=104,right=26;
   if(nav){const r=nav.getBoundingClientRect();if(r.width){top=r.bottom+10;right=Math.max(12,innerWidth-r.right)}}
   if(nx&&!nx.hidden){const r=nx.getBoundingClientRect();if(r.height)top=Math.max(top,r.bottom+10)}
   el.style.top=top+'px';el.style.right=right+'px'}
  el.hidden=!v}
 // ---------- the title block, bottom-left: the kind of drawing (plan / axo / section), above the scale and the north ----------
 function goView(k){const V=window.View3D,F=window.FreeSec;
  if(k==='plan'){F?.close?.();if(V?.active)V.close();return}
  const axo=then=>{if(!V)return;if(!V.active){const b=document.getElementById('go3d');b?b.click():V.open()}let n=0;(function w(){if(V.ready&&V.active){try{V.setAxo(true)}catch(e){}if(then)setTimeout(then,1200)}else if(++n<120)setTimeout(w,250)})()};
  if(k==='axo'){F?.close?.();axo()}else if(k==='section')axo(()=>window.FreeSec?.open?.('a'))}
 let lastV=null;
 function shell(){const k=kyn();document.body.classList.toggle('kyn',!!k);{const v=!!want();if(v!==lastV){lastV=v;sync();draw()}}
  if(!tb){if(!k)return;tb=document.createElement('nav');tb.id='titleBlk';document.body.appendChild(tb);
   tb.addEventListener('click',e=>{const b=e.target.closest('button');if(b){e.stopPropagation();goView(b.dataset.k);setTimeout(shell,300)}})}
  tb.hidden=!k;if(!k)return;
  const now=window.FreeSec?.on?'section':window.View3D?.active?'axo':'plan',g=now+document.documentElement.lang;
  if(tb.dataset.g!==g){tb.dataset.g=g;tb.innerHTML=[['plan',L('بلان','plan')],['axo',L('أكزو','axo')],['section',L('سكشن','section')]].map(([q,t])=>`<button type="button" data-k="${q}"${q===now?' class="on"':''}>${t}</button>`).join('')}}
 setInterval(shell,400);
 // ---------- the drawing ----------
 const poly=a=>{a.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.closePath()};
 const run=(a,i0)=>{for(let i=i0;i<a.length;i+=2){const q=screen(a[i],a[i+1]);i===i0?cx.moveTo(q[0],q[1]):cx.lineTo(q[0],q[1])}};
 function patterns(){if(pat)return pat;const mk=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'));return cx.createPattern(c,'repeat')};
  pat={dots:mk(7,g=>{g.fillStyle=G2;g.beginPath();g.arc(3.5,3.5,.9,0,7);g.fill()}),
   hatch:mk(6,g=>{g.strokeStyle=G1;g.lineWidth=1;g.beginPath();g.moveTo(-1,7);g.lineTo(7,-1);g.moveTo(-1,1);g.lineTo(1,-1);g.moveTo(5,7);g.lineTo(7,5);g.stroke()})};return pat}
 const DRAW={
  transport(){cx.lineCap='round';cx.lineJoin='round';const WT=[1.2,2.2,3.6];
   const bus=(c,col,w)=>{cx.beginPath();for(const b of D.bus){if(b[0]!==c)continue;const p=screen(b[1],b[2]),q=screen(b[3],b[4]);cx.moveTo(p[0],p[1]);cx.lineTo(q[0],q[1])}cx.strokeStyle=col;cx.lineWidth=w;cx.stroke()};
   for(const c of [0,1,2])bus(c,BG,WT[c]+2);for(const c of [0,1,2])bus(c,W,WT[c]);
   // railway: grey line with cross ticks; tram: a double line
   cx.lineCap='butt';
   for(const r of D.rail){if(r[0]==='tram')continue;cx.beginPath();run(r,1);cx.strokeStyle=BG;cx.lineWidth=3;cx.stroke();cx.strokeStyle=G1;cx.lineWidth=1;cx.stroke();
    let acc=7;cx.beginPath();for(let i=3;i<r.length;i+=2){const a=screen(r[i-2],r[i-1]),b=screen(r[i],r[i+1]),dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(!len)continue;
     let t=14-acc;while(t<=len){const x=a[0]+dx*t/len,y=a[1]+dy*t/len,nx=-dy/len*2.5,ny=dx/len*2.5;cx.moveTo(x-nx,y-ny);cx.lineTo(x+nx,y+ny);t+=14}acc=(acc+len)%14}cx.stroke()}
   for(const [col,w] of [[BG,7],[W,5],[BG,3]]){cx.beginPath();for(const r of D.rail)if(r[0]==='tram')run(r,1);cx.strokeStyle=col;cx.lineWidth=w;cx.stroke()}
   for(const s of D.stops){if(s[0]!=='bus')continue;const q=screen(s[1],s[2]);cx.beginPath();cx.arc(q[0],q[1],3,0,7);cx.fillStyle=BG;cx.fill();cx.strokeStyle=W;cx.lineWidth=1.2;cx.stroke()}
   for(const s of D.stops){if(s[0]==='bus')continue;const q=screen(s[1],s[2]);cx.beginPath();if(s[0]==='tram')cx.arc(q[0],q[1],3.5,0,7);else cx.rect(q[0]-3.5,q[1]-3.5,7,7);cx.fillStyle=W;cx.fill();cx.strokeStyle=BG;cx.lineWidth=1;cx.stroke()}},
  services(){cx.lineJoin='miter';cx.lineCap='butt';const s=4.5;
   for(const p of D.places){const [x,y]=screen(p[1],p[2]),k=p[0];cx.beginPath();
    if(k==='health'){cx.moveTo(x,y-s);cx.lineTo(x,y+s);cx.moveTo(x-s,y);cx.lineTo(x+s,y);cx.strokeStyle=BG;cx.lineWidth=3.6;cx.stroke();cx.strokeStyle=W;cx.lineWidth=1.6;cx.stroke();continue}
    if(k==='mosque'){cx.moveTo(x,y-s);cx.lineTo(x+s,y);cx.lineTo(x,y+s);cx.lineTo(x-s,y);cx.closePath();cx.fillStyle=W;cx.fill();cx.strokeStyle=BG;cx.lineWidth=1;cx.stroke();continue}
    if(k==='school')cx.rect(x-s+.5,y-s+.5,2*s-1,2*s-1);else if(k==='market')cx.arc(x,y,s-.5,0,7);else{cx.moveTo(x,y-s+.3);cx.lineTo(x+s,y+s-.8);cx.lineTo(x-s,y+s-.8);cx.closePath()}
    cx.fillStyle=BG;cx.fill();cx.strokeStyle=W;cx.lineWidth=1.3;cx.stroke()}},
  land(){const P=patterns();cx.lineJoin='round';
   for(const [k,pt] of [['green',P.dots],['industry',P.hatch]]){cx.beginPath();for(const r of D.land)if(r[0]===k){run(r,1);cx.closePath()}cx.fillStyle=pt;cx.fill();cx.strokeStyle=G1;cx.lineWidth=.8;cx.stroke()}}};
 function draw(){const v=!!want();
  if(!cv){if(!v)return;cv=document.createElement('canvas');cv.id='districtCanvas';document.body.appendChild(cv);cx=cv.getContext('2d')}
  cv.style.display=v?'block':'none';if(!v)return;
  const F=window.Scales?.frames;if(!F||!F.district||typeof screen!=='function')return;
  const d=Math.min(devicePixelRatio||1,1.5),Wd=innerWidth,Hd=innerHeight;if(cv.width!==Math.round(Wd*d)||cv.height!==Math.round(Hd*d)){cv.width=Math.round(Wd*d);cv.height=Math.round(Hd*d);pat=null}
  cx.setTransform(d,0,0,d,0,0);cx.clearRect(0,0,Wd,Hd);cx.setLineDash([]);
  const fr=F.district.atlas.map(p=>screen(p[0],p[1])),on=cur&&D&&DRAW[cur];
  // outside the sheet everything is quiet; with a layer on, the base inside steps back too, the karyan sheet stays loud
  cx.beginPath();cx.rect(0,0,Wd,Hd);poly(fr);cx.fillStyle='rgba(22,22,22,.62)';cx.fill('evenodd');
  const kr=F.karyan?F.karyan.atlas.map(p=>screen(p[0],p[1])):fr;
  if(on){cx.beginPath();poly(fr);poly(kr);cx.fillStyle='rgba(22,22,22,.5)';cx.fill('evenodd')}
  // the yellow is never dimmed: the erased karyans are drawn again on top, at full strength, only where the veil lies
  cx.save();cx.beginPath();cx.rect(0,0,Wd,Hd);poly(on?kr:fr);cx.clip('evenodd');try{window.Threats?.paintOn?.(cx)}catch(e){}cx.restore();
  cx.setTransform(d,0,0,d,0,0);cx.globalAlpha=1;cx.setLineDash([]);
  if(on){cx.save();cx.beginPath();poly(fr);cx.clip();DRAW[cur]();cx.restore()}}
 if(typeof paint==='function'){const _p=paint;paint=function(){_p.apply(this,arguments);sync();draw()}}
 addEventListener('resize',()=>{sync();draw()});addEventListener('casa:lang',()=>{sig=null;setTimeout(()=>{sync();draw()},0)});
 document.addEventListener('click',e=>{if(e.target.closest('#langMenu [data-lang]')){sig=null;setTimeout(()=>{sync();draw()},0)}else setTimeout(()=>{sync();draw()},400)});
 return{sync,draw,minS(){if(!want())return 0;const b=fbox();return b?Math.min(innerWidth/(b[2]-b[0]),innerHeight/(b[3]-b[1]))*.9:0},bounds(){return want()?fbox():null},get layer(){return cur},set layer(k){cur=k||null;sig=null;sync();repaint()}};
})();
