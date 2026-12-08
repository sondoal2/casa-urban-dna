'use strict';
/* whyhere.js: the KARYAN screen (her decisions of 08.12.2026, written out in "KARYAN SCREEN RULES.md" in the studio folder).
   Pressing KARYAN zooms straight in and lands on the SHEET: the karyan alone, with no context. Section = a band on top with a white sky
   (freesec.js), axo = the hero, turned with the mouse (view3d.js, sheet mode), plan = fixed beside it (the map's own canvases, turned so the
   square is horizontal and cut to the karyan frame). One row of words, bottom-left: plan · axo · section · context. All three drawings show
   together; a word shows its drawing alone, the same word again brings the three back. "context" swaps to the district square: only the
   square is drawn (no city around it, no veil), its lower edge has thickness, "Why here?" and its layers hang beside it.
   The whole KARYAN world is turned 33.3 deg, the angle of every frame in data/frames.json, with a north needle at the foot of each drawing.
   How it is turned: the map engine is not touched. The map canvases get the CSS properties rotate / translate / clip-path; they are fixed
   drawings here (no pan, no zoom), so the pointer never needs the inverse. Words and marks drawn on them are drawn turned back.
   Yellow = what is being erased, and the "Why here?" strip (her call). Data: data/district_layers.json (prep/district_layers.py). */
window.WhyHere=(()=>{
 const L=(ar,en)=>Locale.L(ar,en),W='#F3F3ED',BG='#161616',G1='#8C8D91',G2='#C9CACD',G3='#A6A7AB',DEG=33.3,TH=DEG*Math.PI/180;
 const WHY_AR='174 كاريانًا مُحيت في كازا منذ 2015. هذا، الرحامنة، يُمحى الآن: «بلوك 10» أخذ إشعارًا في 5.11.2026.',
  WHY_EN='174 karyans erased in Casablanca since 2015. This one, Er-Rhamna, is being erased now: "block 10" was served notice on 5.11.2026.';
 Locale.extendHe?.({'Why here?':'למה כאן?',[WHY_EN]:'174 קריאנים נמחקו בקזבלנקה מאז 2015. זה, ER-RHAMNA, נמחק עכשיו: "בלוק 10" קיבל צו ב-5.11.2026.',
  'Transport':'תחבורה','Services':'שירותים','Land use':'שימושי קרקע',
  "The nearest tram stop is {a} m from the karyan's edge, in a straight line.":'תחנת הרכבת הקלה הקרובה נמצאת {a} מ׳ מקצה הקריאן, בקו ישר.',
  'Around it: {a} schools, {b} mosques, {c} markets, {d} health points (OSM).':'סביבו: {a} בתי ספר, {b} מסגדים, {c} שווקים, {d} נקודות בריאות (OSM).',
  'Industry holds {a} ha of the {c} ha sheet; green and open land {b} ha (OSM).':'התעשייה תופסת {a} הקטר מתוך {c} הקטר של הגיליון; שטח ירוק ופתוח {b} הקטר (OSM).',
  'tram':'רכבת קלה','railway':'מסילת רכבת','bus line':'קו אוטובוס','tram stop':'תחנת רכבת קלה','mosque':'מסגד','school':'בית ספר','market':'שוק','health':'בריאות',
  'civic':'מוסד ציבורי','green and open land':'שטח ירוק ופתוח','industry':'תעשייה','plan':'תוכנית','axo':'אקסונומטריה','section':'חתך','context':'הקשר'});
 const fill=(s,o)=>s.replace(/\{(\w)\}/g,(m,k)=>o[k]);
 const sv=b=>`<svg viewBox="0 0 22 12" aria-hidden="true">${b}</svg>`;
 const CRES='M2.89,4.08A5,5 0 1 1 2.89,-4.08A4.2,4.2 0 0 0 2.89,4.08Z',STAR='M5.2,0L3.5,.55L3.52,2.3L2.5,.87L.84,1.43L1.9,0L.84,-1.43L2.5,-.87L3.52,-2.3L3.5,-.55Z',HOUSE='M-5,5V-2L0,-6L5,-2V5Z';
 const LAYERS=[
  {k:'transport',name:()=>L('النقل','Transport'),
   say:n=>fill(L('أقرب محطة ترام تبعد {a} م عن حافة الكاريان، بخط مستقيم.',"The nearest tram stop is {a} m from the karyan's edge, in a straight line."),{a:n.tram_edge_m}),
   leg:()=>[[sv(`<path d="M1 6H21" stroke="${W}" stroke-width="3.2"/>`),L('ترام','tram')],
    [sv(`<circle cx="11" cy="6" r="3.6" fill="${W}"/>`),L('محطة ترام','tram stop')],
    [sv(`<path d="M1 6H21M4 3.5V8.5M11 3.5V8.5M18 3.5V8.5" stroke="${G1}" stroke-width="1"/>`),L('سكة حديد','railway')],
    [sv(`<path d="M1 6H21" stroke="${G1}" stroke-width=".9"/>`),L('خط باص','bus line')]]},
  {k:'services',name:()=>L('الخدمات','Services'),
   say:n=>fill(L('حوله: {a} مدرسة، {b} مسجدًا، {c} سوقًا، {d} نقطة صحية (OSM).','Around it: {a} schools, {b} mosques, {c} markets, {d} health points (OSM).'),{a:n.places.school||0,b:n.places.mosque||0,c:n.places.market||0,d:n.places.health||0}),
   leg:()=>[[sv(`<g transform="translate(10 6)" fill="${W}"><path d="${CRES}"/><path d="${STAR}"/></g>`),L('مسجد','mosque')],
    [sv(`<g transform="translate(11 6.4) scale(.92)"><path d="${HOUSE}" fill="${W}"/><text x="0" y="4" text-anchor="middle" fill="${BG}" style="font:700 7px Arial,sans-serif">S</text></g>`),L('مدرسة','school')],
    [sv(`<circle cx="11" cy="6" r="4" fill="${BG}" stroke="${W}" stroke-width="1.3"/>`),L('سوق','market')],
    [sv(`<path d="M11 1.5V10.5M6.5 6H15.5" stroke="${W}" stroke-width="1.6"/>`),L('صحة','health')],
    [sv(`<path d="M11 1.8L15.6 10H6.4Z" fill="${BG}" stroke="${W}" stroke-width="1.3"/>`),L('إدارة','civic')]]},
  {k:'land',name:()=>L('استعمال الأرض','Land use'),
   say:n=>fill(L('الصناعة تأخذ {a} هكتارًا من {c} هكتار هي اللوحة؛ الأخضر والمفتوح {b} هكتارًا (OSM).','Industry holds {a} ha of the {c} ha sheet; green and open land {b} ha (OSM).'),{a:Math.round(n.industry_ha),b:Math.round(n.green_ha),c:n.sheet_ha.toLocaleString('en').replace(',',' ')}),
   leg:()=>[[sv(`<rect x="1.5" y="1" width="19" height="10" fill="none" stroke="${G1}" stroke-width=".8"/><path d="M1.5 7L7.5 1M1.5 11L11.5 1M5.5 11L15.5 1M9.5 11L19.5 1M13.5 11L20.5 4M17.5 11L20.5 8" stroke="${G1}" stroke-width="1"/>`),L('صناعة','industry')],
    [sv(`<rect x="1.5" y="1" width="19" height="10" fill="none" stroke="${G1}" stroke-width=".8"/><g fill="${G2}"><circle cx="5" cy="4" r=".9"/><circle cx="11" cy="4" r=".9"/><circle cx="17" cy="4" r=".9"/><circle cx="8" cy="8" r=".9"/><circle cx="14" cy="8" r=".9"/></g>`),L('أرض خضراء ومفتوحة','green and open land')]]}];
 const MAPS=':is(#map,#beierCanvas,#districtCanvas,#plan2dCanvas)';
 const css=document.createElement('style');
 css.textContent=`#districtCanvas{position:fixed;inset:0;width:100vw;height:100vh;z-index:3;pointer-events:none}
#whyHere{position:fixed;right:26px;top:104px;z-index:40;display:flex;align-items:flex-start;gap:11px;direction:ltr;pointer-events:none}
#whyHere[hidden]{display:none}
#whyHere>b{background:#FFC20E;color:#0A0A0A;writing-mode:vertical-rl;transform:rotate(180deg);font:700 11px/1 Arial,sans-serif;letter-spacing:.22em;text-transform:uppercase;padding:11px 5px;white-space:nowrap}
html[dir=rtl] #whyHere>b{font:700 13px/1 'Noto Kufi Arabic','Readex Pro',Arial,sans-serif;letter-spacing:0;padding:11px 4px}
#whyHere .wc{display:flex;flex-direction:column;align-items:flex-start;max-width:330px}
#whyHere p{margin:0;color:#F3F3ED;font:400 15px/1.5 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif}
#whyHere nav{display:flex;flex-direction:column;align-items:flex-start;margin-top:14px;pointer-events:auto}
#whyHere nav button{background:none;border:0;color:#A6A7AB;font:500 14px 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;padding:3px 0;margin:0 0 3px;cursor:pointer;border-bottom:1px solid transparent}
#whyHere nav button:hover{color:#F3F3ED}
#whyHere nav button.on{color:#FFFFFF;border-bottom-color:#FFFFFF}
#whyHere .ws{margin:6px 0 6px;color:#F3F3ED;font:400 13.5px/1.55 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif}
#whyHere .wg{display:flex;flex-direction:column;gap:4px;margin:0 0 10px;color:#C9CACD;font:400 12px/1.5 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif}
#whyHere .wg span{display:flex;align-items:center;gap:8px}
#whyHere .wg svg{width:22px;height:12px;flex:none;overflow:visible}
#whyHere .wf{pointer-events:auto;background:none;border:0;color:#FFC20E;font:400 13px/1 Arial,sans-serif;cursor:pointer;padding:3px 1px;margin:0 -4px 0 -6px}
#whyHere>b{pointer-events:auto;cursor:pointer}
#whyHere.fold .wc{display:none}
body.kyn #drwTab{display:none!important}
body.kyn #archiveBar{opacity:0!important;pointer-events:none!important}
body.kynS:has(#view3d.on) #archiveBar:not([hidden]){display:flex!important}
body.kynR{background:#161616}
body.kynR #scaleLadder,body.kynR #seaLayer,body.kynR #mapReadout>:not(#srcLine){display:none!important}
body.kynS #mapReadout{display:none!important}
body.kynR ${MAPS}{rotate:${DEG}deg;clip-path:var(--kclip,none);pointer-events:none!important}
body.kynS #map{z-index:21}body.kynS #beierCanvas,body.kynS #districtCanvas{z-index:23}
body.kynS.solo-axo ${MAPS},body.kynS.solo-section ${MAPS}{visibility:hidden}
body.kynS.solo-plan #view3d,body.kynS.solo-section #view3d{visibility:hidden}
body.kynS.solo-plan #fsOv,body.kynS.solo-section #fsOv{display:none}
#view3d.sheet .v3dBar,#view3d.sheet .v3dLegend,#view3d.sheet .v3dCap{display:none!important}
#kynOv{position:fixed;inset:0;width:100vw;height:100vh;z-index:27;pointer-events:none;overflow:visible}
#kynOv[hidden]{display:none}
#kynOv text{font:500 10px Arial,sans-serif;fill:#A6A7AB}
#titleBlk{position:fixed;left:22px;bottom:38px;z-index:240;display:flex;gap:2px;direction:ltr}
#titleBlk[hidden]{display:none}
#titleBlk button{background:none;border:0;color:#8C8D91;font:500 13px 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;padding:3px 7px;cursor:pointer;border-bottom:1px solid transparent}
#titleBlk button:hover{color:#F3F3ED}
#titleBlk button.on{color:#FFFFFF;border-bottom-color:#FFFFFF}
#titleBlk i{width:1px;background:#3a3a3a;margin:3px 6px}
@media(max-width:760px){#whyHere{right:12px}#whyHere .wc{max-width:210px}#whyHere p{font-size:13px}}`;
 document.head.appendChild(css);
 const dyn=document.createElement('style');document.head.appendChild(dyn);
 let el=null,sig=null,D=null,asked=false,cur=null,cv=null,cx=null,pat=null,fold=false,tb=null,ov=null;
 let mode='sheet',solo=null,last=null,vsig=null,TG=null,LAY=null,gid=0,gliding=false,camOK=false,busy=false,EDGE=null,askedE=false,spr={},dragK=null;
 // ---------- where we are ----------
 const st=()=>window.SecMenu?.step;
 const kynAll=()=>window.District17?.state==='corner'&&window.SecMenu?.level==='rh'&&!window.Ex13?.active&&!window.Ex13World;
 const inK=()=>{if(!kynAll())return false;const s=st();return s==null||s<=5};
 const state=()=>inK()?(mode==='context'?'C':'S'):null;
 const FR=k=>window.Scales?.frames?.[k]?.atlas||null;
 function fdim(k){const a=FR(k);if(!a)return null;const xs=a.map(p=>p[0]),ys=a.map(p=>p[1]);
  return{a,w:Math.hypot(a[1][0]-a[0][0],a[1][1]-a[0][1]),h:Math.hypot(a[3][0]-a[0][0],a[3][1]-a[0][1]),cx:(a[0][0]+a[2][0])/2,cy:(a[0][1]+a[2][1])/2,bw:Math.max(...xs)-Math.min(...xs),bh:Math.max(...ys)-Math.min(...ys)}}
 const repaint=()=>{if(typeof render==='function')render();else draw()};
 function load(){if(asked)return;asked=true;fetch('data/district_layers.json?v=1').then(r=>r.ok?r.json():null).then(d=>{if(!d)return;D=d;sig=null;sync();repaint()}).catch(()=>{})}
 function loadEdge(){if(askedE||typeof undelta!=='function')return;askedE=true;fetch('data/rhamna_tracing.json?v=1').then(r=>r.ok?r.json():null).then(d=>{if(!d?.layers?.edge)return;EDGE=d.layers.edge.map(e=>undelta(e,d.scale));repaint()}).catch(()=>{})}
 // ---------- the layout: the cells of the screen ----------
 function lay(){const Wd=innerWidth,Hd=innerHeight;let top=70;const nav=document.querySelector('#d17sec'),nx=document.querySelector('#rhNext');
  if(nav){const r=nav.getBoundingClientRect();if(r.height)top=r.bottom+10}
  if(nx&&!nx.hidden){const r=nx.getBoundingClientRect();if(r.height)top=Math.max(top,r.bottom+10)}
  top=Math.round(top);const bot=Hd-56,o={top,bot,W:Wd,H:Hd};
  if(mode==='context'){o.cell={x:Wd*.04,y:top+8,w:Wd*.6,h:bot-top-40};return o}
  const bh=solo==='section'?Math.round((bot-top)*.62):Math.max(150,Math.round(Hd*.22)),y0=solo==='plan'||solo==='axo'?top+6:top+bh+16;
  o.band={y:top,h:bh};
  o.plan=solo==='plan'?{x:Wd*.08,y:y0+14,w:Wd*.84,h:bot-y0-60}:{x:Wd*.03,y:y0+22,w:Wd*.31,h:bot-y0-84};
  o.axo=solo==='axo'?{x:Wd*.05,y:y0,w:Wd*.9,h:bot-y0}:{x:Wd*.36,y:y0,w:Wd*.62,h:bot-y0};return o}
 // the view the map must take, and the rectangle the turned frame then covers on screen
 function target(o){const f=fdim(mode==='context'?'district':'karyan');if(!f)return null;const c=mode==='context'?o.cell:o.plan;
  const s=Math.min(c.w/f.w,c.h/f.h,o.W/f.bw,o.H/f.bh)*.98,rw=f.w*s,rh=f.h*s;
  return{x:f.cx,y:f.cy,s,rw,rh,rx:c.x+(c.w-rw)/2,ry:mode==='context'?c.y+(c.h-rh)/2:c.y}}
 // the straight zoom in (her call: no flight out and back in): the scale only rises, the karyan glides to its place
 function glide(t,T){if(typeof view==='undefined')return;const x0=view.x,y0=view.y,s0=view.s,l0=Math.log(s0),l1=Math.log(t.s),t0=performance.now(),id=++gid;gliding=true;
  const stp=now=>{if(id!==gid)return;const u=Math.min(1,(now-t0)/T),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;view.s=Math.exp(l0+(l1-l0)*e);const k=s0*(1-e)/view.s;view.x=t.x-(t.x-x0)*k;view.y=t.y-(t.y-y0)*k;
   try{fastFrame=u<1;gestureBase=null}catch(_){}render();if(u<1)requestAnimationFrame(stp);else{gliding=false;over()}};requestAnimationFrame(stp)}
 function setView(t){if(typeof view==='undefined')return;gid++;gliding=false;view.x=t.x;view.y=t.y;view.s=t.s;try{gestureBase=null}catch(_){}render()}
 // ---------- the state machine ----------
 function leave(p,n){const V=window.View3D;
  if(p==='S'){try{window.FreeSec?.close?.()}catch(e){}
   if(V?.active){const s=st();if(n==='C'||!kynAll()||s===6||s>8)V.hide?.();else{V.sheet?.(false);try{V.setAxo(false);const d=V.debug;d.fly(d.pose('karyan'),900)}catch(e){}}}}
  if(!n){mode='sheet';solo=null;vsig=null;TG=null;dyn.textContent='';document.body.style.removeProperty('--kclip')}}
 function apply(force){const s=state(),b=document.body.classList;
  b.toggle('kyn',!!kynAll());b.toggle('kynR',!!s);b.toggle('kynS',s==='S');b.toggle('kynC',s==='C');for(const k of ['plan','axo','section'])b.toggle('solo-'+k,s==='S'&&solo===k);
  const from=last;if(s!==last){leave(last,s);last=s;force=true;camOK=false}
  if(!s){over();return}
  loadEdge();const o=lay(),t=target(o);if(!t){over();return}LAY=o;
  const sg=[s,solo,o.W,o.H,o.top,Math.round(t.s*1e4)].join();
  if(sg!==vsig||force){vsig=sg;TG=t;camOK=false;
   dyn.textContent=`body.kynR ${MAPS}{translate:${Math.round(t.rx+t.rw/2-o.W/2)}px ${Math.round(t.ry+t.rh/2-o.H/2)}px}`;
   if(o.band){document.body.style.setProperty('--kbt',o.band.y+'px');document.body.style.setProperty('--kbh',o.band.h+'px')}
   if(typeof view!=='undefined'){if(gliding)glide(t,420);else if(from===null&&view.s<t.s*.7)glide(t,750);else setView(t)}
   if(s==='S'&&window.FreeSec?.on)setTimeout(()=>{try{FreeSec.open(FreeSec.which||'a')}catch(e){}},120)}
  keep();over()}
 // the axo and the section follow the sheet: asked again until the model is built
 function keep(){if(last!=='S'||!LAY?.axo)return;const V=window.View3D;if(!V?.sheet)return;
  if(!camOK&&!busy){busy=true;const cell=LAY.axo,g=vsig;Promise.resolve(V.sheet(true,cell)).then(ok=>{busy=false;if(ok&&g===vsig&&last==='S')camOK=true;else if(last!=='S'&&V.sheetOn)V.hide?.()}).catch(()=>{busy=false})}
  if(camOK&&V.active&&V.ready&&window.FreeSec&&!FreeSec.on&&!gliding){try{FreeSec.open('a')}catch(e){}setTimeout(over,200)}}
 // ---------- "Why here?" beside the district square ----------
 function sync(){const v=state()==='C';
  if(!el){if(!v)return;el=document.createElement('aside');el.id='whyHere';document.body.appendChild(el);
   el.addEventListener('click',e=>{if(e.target.closest('.wf,#whyHere>b')){e.stopPropagation();fold=!fold;sig=null;sync();return}const b=e.target.closest('nav button');if(!b)return;e.stopPropagation();cur=cur===b.dataset.k?null:b.dataset.k;sig=null;sync();repaint()})}
  if(v)load();
  const s=document.documentElement.lang+document.documentElement.dir+(D?1:0)+cur+fold;
  if(v&&s!==sig){sig=s;const dir=document.documentElement.dir||'ltr';
   el.classList.toggle('fold',fold);el.innerHTML=`<b>${L('لماذا هنا؟','Why here?')}</b><button class="wf" type="button" aria-label="fold">${fold?'▸':'▾'}</button><div class="wc" dir="${dir}"><p>${L(WHY_AR,WHY_EN)}</p>`+(D?`<nav>`+LAYERS.map(l=>`<button type="button" data-k="${l.k}"${l.k===cur?' class="on"':''}>${l.name()}</button>`+
    (l.k===cur?`<div class="ws">${l.say(D.n)}</div><div class="wg">${l.leg(D.n).map(g=>`<span>${g[0]}${g[1]}</span>`).join('')}</div>`:'')).join('')+`</nav>`:'')+`</div>`}
  if(v&&LAY){el.style.top=(LAY.top+8)+'px';el.style.right='26px';const wc=el.querySelector('.wc');if(wc&&TG)wc.style.maxWidth=Math.max(200,Math.min(330,innerWidth-(TG.rx+TG.rw)-110))+'px'}
  el.hidden=!v}
 // ---------- the row of words, bottom-left ----------
 function words(){const s=state();
  if(!tb){if(!s)return;tb=document.createElement('nav');tb.id='titleBlk';document.body.appendChild(tb);
   tb.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();const k=b.dataset.k;
    if(k==='context'){mode=mode==='context'?'sheet':'context';solo=null}else if(mode==='context'){mode='sheet';solo=k}else solo=solo===k?null:k;
    apply(true);words();sync();draw()})}
  tb.hidden=!s;if(!s)return;
  const g=s+solo+document.documentElement.lang;
  if(tb.dataset.g!==g){tb.dataset.g=g;const on=k=>s==='C'?k==='context':k!=='context'&&(!solo||solo===k);
   tb.innerHTML=[['plan',L('بلان','plan')],['axo',L('أكزو','axo')],['section',L('سكشن','section')]].map(([q,t])=>`<button type="button" data-k="${q}"${on(q)?' class="on"':''}>${t}</button>`).join('')+
    `<i></i><button type="button" data-k="context"${on('context')?' class="on"':''}>${L('السياق','context')}</button>`}}
 // ---------- the overlay in screen space: the frame's edge, its thickness, the north needle, the scale bar, the section marks ----------
 function needle(x,y){return `<g transform="translate(${x} ${y}) rotate(${DEG})"><path d="M0,-13L3.6,0H-3.6Z" fill="${W}"/><path d="M-3.6,0L0,13L3.6,0" fill="none" stroke="${W}" stroke-width=".9"/></g>`+
  `<text x="${(x+Math.sin(TH)*22).toFixed(1)}" y="${(y-Math.cos(TH)*22+3.5).toFixed(1)}" text-anchor="middle">N</text>`}
 function bar(x,y,s,m,lab){const w=m*s;return `<path d="M${x},${y-4}V${y}H${x+w}V${y-4}M${x+w/2},${y-3}V${y}" fill="none" stroke="${G3}" stroke-width="1"/>`+
  `<text x="${x}" y="${y+12}" text-anchor="middle">0</text><text x="${x+w/2}" y="${y+12}" text-anchor="middle">${lab[0]}</text><text x="${x+w}" y="${y+12}" text-anchor="middle">${lab[1]}</text>`}
 // the section marks (her rule: two arrows and the letter, no line across); A-A looks up the sheet, B-B to its right
 function marks(t){const F=window.FreeSec,V=window.View3D;if(!F?.box||!V?.active||!V.ready)return'';let d,b;try{d=V.debug;b=F.box()}catch(e){return''}if(!d?.M||!b)return'';
  const K=d.M.kar,c=d.M.c,S=F.t,w=F.which,X=x=>t.rx+(x+c[0]-K[0])/(K[2]-K[0])*t.rw,Y=z=>t.ry+(K[3]-c[1]+z)/(K[3]-K[1])*t.rh;
  const ya=Y(b.min.z+S.a*(b.max.z-b.min.z)),xb=X(b.min.x+S.b*(b.max.x-b.min.x));let h='';
  const A=(x,dir)=>{const col=w==='a'?W:G1,x1=x+dir*4,x2=x+dir*13;return `<path d="M${x1},${ya}H${x2}V${ya-13}M${x2-3.5},${ya-8}L${x2},${ya-14}L${x2+3.5},${ya-8}" fill="none" stroke="${col}" stroke-width="1.3"/><text x="${x+dir*23}" y="${ya+3.5}" text-anchor="middle" style="fill:${col};font:600 11px Arial,sans-serif">A</text><circle data-kh="a" cx="${x+dir*14}" cy="${ya-4}" r="14" fill="transparent" style="pointer-events:auto;cursor:ns-resize"/>`};
  const Bm=(y,dir)=>{const col=w==='b'?W:G1,y1=y+dir*4,y2=y+dir*13;return `<path d="M${xb},${y1}V${y2}H${xb+13}M${xb+8},${y2-3.5}L${xb+14},${y2}L${xb+8},${y2+3.5}" fill="none" stroke="${col}" stroke-width="1.3"/><text x="${xb}" y="${y+dir*23+3.5}" text-anchor="middle" style="fill:${col};font:600 11px Arial,sans-serif">B</text><circle data-kh="b" cx="${xb+4}" cy="${y+dir*14}" r="14" fill="transparent" style="pointer-events:auto;cursor:ew-resize"/>`};
  h+=A(t.rx,-1)+A(t.rx+t.rw,1)+Bm(t.ry,-1)+Bm(t.ry+t.rh,1);return h}
 function over(){const s=last,t=TG;
  if(!ov){if(!s)return;ov=document.createElementNS('http://www.w3.org/2000/svg','svg');ov.id='kynOv';document.body.appendChild(ov)}
  const show=s&&t&&!gliding&&!(s==='S'&&(solo==='axo'||solo==='section'));ov.toggleAttribute('hidden',!show);if(!show){ov.innerHTML='';return}
  let h=`<rect x="${t.rx.toFixed(1)}" y="${t.ry.toFixed(1)}" width="${t.rw.toFixed(1)}" height="${t.rh.toFixed(1)}" fill="none" stroke="${W}" stroke-width="1"/>`;
  if(s==='C'){const y=t.ry+t.rh,x=t.rx;   // the lower edge has thickness: the square as a piece cut out of the city's ground
   h+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${t.rw.toFixed(1)}" height="10" fill="#0A0A0A" stroke="${W}" stroke-width="1"/>`+[3.2,5.8,8].map(d=>`<path d="M${(x+1).toFixed(1)},${(y+d).toFixed(1)}H${(x+t.rw-1).toFixed(1)}" stroke="${G1}" stroke-width=".6"/>`).join('');
   h+=needle(x+10,y+38)+bar(x+44,y+40,t.s,2000,['1','2 km'])}
  else{const y=t.ry+t.rh;h+=marks(t)+needle(t.rx+10,y+44)+bar(t.rx+44,y+46,t.s,200,['100','200 m'])}
  ov.innerHTML=h}
 addEventListener('pointerdown',e=>{const k=e.target?.dataset?.kh;if(!k)return;e.preventDefault();e.stopPropagation();dragK=k;try{FreeSec.slide(k,FreeSec.t[k],true)}catch(_){}over()},true);
 addEventListener('pointermove',e=>{if(!dragK||!TG)return;let d,b;try{d=View3D.debug;b=FreeSec.box()}catch(_){return}if(!d?.M||!b)return;const K=d.M.kar,c=d.M.c,t=TG;
  const v=dragK==='a'?((e.clientY-t.ry)/t.rh*(K[3]-K[1])-(K[3]-c[1])-b.min.z)/(b.max.z-b.min.z):((e.clientX-t.rx)/t.rw*(K[2]-K[0])+K[0]-c[0]-b.min.x)/(b.max.x-b.min.x);
  try{FreeSec.slide(dragK,v)}catch(_){}over()},true);
 addEventListener('pointerup',()=>{if(!dragK)return;const k=dragK;dragK=null;try{FreeSec.slide(k,FreeSec.t[k],true)}catch(_){}over()},true);
 // ---------- the karyan's own ground: a tone of its own inside her traced limit (painted in the map, under her lines) ----------
 function ground(ctx){if(!EDGE||!document.body.classList.contains('kynR')||typeof screen!=='function')return;
  const B=document.querySelector('#archiveBar'),y=B?.querySelector('.arRuler [data-y].on')?.dataset.y;
  if(B?.querySelector('.arPlan:not(.arNotice):not(.arWhy)')?.classList.contains('on')||(y&&y!=='map'))return;   // not over the State's plan or a photograph
  ctx.save();ctx.beginPath();for(const a of EDGE){a.forEach((p,i)=>{const q=screen(p[0],p[1]);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});ctx.closePath()}
  ctx.fillStyle='#242424';ctx.fill();ctx.clip();try{window.Threats?.paintOn?.(ctx)}catch(e){}ctx.restore()}
 (function hook(){if(!window.Archive?.paint){setTimeout(hook,500);return}const o=Archive.paint;Archive.paint=ctx=>{try{ground(ctx)}catch(e){}o(ctx)}})();
 // ---------- the district layers ----------
 const poly=a=>{a.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.closePath()};
 const run=(a,i0)=>{for(let i=i0;i<a.length;i+=2){const q=screen(a[i],a[i+1]);i===i0?cx.moveTo(q[0],q[1]):cx.lineTo(q[0],q[1])}};
 function patterns(){if(pat)return pat;const mk=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'));return cx.createPattern(c,'repeat')};
  pat={dots:mk(7,g=>{g.fillStyle=G2;g.beginPath();g.arc(3.5,3.5,.9,0,7);g.fill()}),
   hatch:mk(6,g=>{g.strokeStyle=G1;g.lineWidth=1;g.beginPath();g.moveTo(-1,7);g.lineTo(7,-1);g.moveTo(-1,1);g.lineTo(1,-1);g.moveTo(5,7);g.lineTo(7,5);g.stroke()})};return pat}
 // the service marks: drawn once each, already turned back so they stand upright on the turned sheet
 function sprite(k){if(spr[k])return spr[k];const n=24,q=2,c=document.createElement('canvas');c.width=c.height=n*q;const g=c.getContext('2d');g.scale(q,q);g.translate(n/2,n/2);g.rotate(-TH);g.lineJoin='round';
  const both=p=>{g.strokeStyle=BG;g.lineWidth=2.6;g.stroke(p);g.fillStyle=W;g.fill(p)};
  if(k==='mosque'){g.translate(-1,0);both(new Path2D(CRES));both(new Path2D(STAR))}
  else if(k==='school'){both(new Path2D(HOUSE));g.fillStyle=BG;g.font='700 7.5px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('S',0,1.4)}
  else if(k==='health'){const p=new Path2D('M0,-4.5V4.5M-4.5,0H4.5');g.strokeStyle=BG;g.lineWidth=3.8;g.stroke(p);g.strokeStyle=W;g.lineWidth=1.7;g.stroke(p)}
  else{const p=new Path2D();if(k==='market')p.arc(0,0,4,0,7);else{p.moveTo(0,-4.4);p.lineTo(4.6,3.8);p.lineTo(-4.6,3.8);p.closePath()}g.fillStyle=BG;g.fill(p);g.strokeStyle=W;g.lineWidth=1.3;g.stroke(p)}
  return spr[k]=c}
 const DRAW={
  // one hierarchy (her note): the tram is the heaviest line and carries its stops, the railway is grey, the buses are one thin grey web
  transport(){cx.lineCap='round';cx.lineJoin='round';
   cx.beginPath();for(const b of D.bus){const p=screen(b[1],b[2]),q=screen(b[3],b[4]);cx.moveTo(p[0],p[1]);cx.lineTo(q[0],q[1])}cx.strokeStyle=G1;cx.lineWidth=.8;cx.stroke();
   cx.lineCap='butt';
   for(const r of D.rail){if(r[0]==='tram')continue;cx.beginPath();run(r,1);cx.strokeStyle=BG;cx.lineWidth=3;cx.stroke();cx.strokeStyle=G1;cx.lineWidth=1;cx.stroke();
    let acc=7;cx.beginPath();for(let i=3;i<r.length;i+=2){const a=screen(r[i-2],r[i-1]),b=screen(r[i],r[i+1]),dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(!len)continue;
     let t=14-acc;while(t<=len){const x=a[0]+dx*t/len,y=a[1]+dy*t/len,nx=-dy/len*2.5,ny=dx/len*2.5;cx.moveTo(x-nx,y-ny);cx.lineTo(x+nx,y+ny);t+=14}acc=(acc+len)%14}cx.stroke()}
   for(const [col,w] of [[BG,6.4],[W,3.2]]){cx.beginPath();for(const r of D.rail)if(r[0]==='tram')run(r,1);cx.strokeStyle=col;cx.lineWidth=w;cx.stroke()}
   for(const s of D.stops){if(s[0]==='bus')continue;const q=screen(s[1],s[2]);cx.beginPath();if(s[0]==='tram')cx.arc(q[0],q[1],3.6,0,7);else cx.rect(q[0]-3.5,q[1]-3.5,7,7);cx.fillStyle=W;cx.fill();cx.strokeStyle=BG;cx.lineWidth=1.2;cx.stroke()}},
  services(){for(const p of D.places){const q=screen(p[1],p[2]);cx.drawImage(sprite(p[0]),q[0]-12,q[1]-12,24,24)}},
  land(){const P=patterns();cx.lineJoin='round';
   for(const [k,pt] of [['green',P.dots],['industry',P.hatch]]){cx.beginPath();for(const r of D.land)if(r[0]===k){run(r,1);cx.closePath()}cx.fillStyle=pt;cx.fill();cx.strokeStyle=G1;cx.lineWidth=.8;cx.stroke()}}};
 function draw(){const s=last;
  // the cut of the turned canvases: the frame of the drawing, in the canvases' own (unturned) pixels
  if(s&&typeof screen==='function'){const a=FR(s==='C'?'district':'karyan');if(a){const c='polygon('+a.map(p=>{const q=screen(p[0],p[1]);return q[0].toFixed(1)+'px '+q[1].toFixed(1)+'px'}).join(',')+')';if(document.body.style.getPropertyValue('--kclip')!==c)document.body.style.setProperty('--kclip',c)}}
  const v=s==='C';
  if(!cv){if(!v)return;cv=document.createElement('canvas');cv.id='districtCanvas';document.body.appendChild(cv);cx=cv.getContext('2d')}
  cv.style.display=v?'block':'none';if(!v)return;
  const F=window.Scales?.frames;if(!F||!F.district||typeof screen!=='function')return;
  const d=Math.min(devicePixelRatio||1,1.5),Wd=innerWidth,Hd=innerHeight;if(cv.width!==Math.round(Wd*d)||cv.height!==Math.round(Hd*d)){cv.width=Math.round(Wd*d);cv.height=Math.round(Hd*d);pat=null}
  cx.setTransform(d,0,0,d,0,0);cx.clearRect(0,0,Wd,Hd);cx.setLineDash([]);cx.globalAlpha=1;
  const fr=F.district.atlas.map(p=>screen(p[0],p[1])),on=cur&&D&&DRAW[cur];
  if(on){   // with a layer lit the base inside steps back, the karyan stays loud
   const kr=F.karyan?F.karyan.atlas.map(p=>screen(p[0],p[1])):null;cx.beginPath();poly(fr);if(kr)poly(kr);cx.fillStyle='rgba(22,22,22,.55)';cx.fill('evenodd');
   cx.save();cx.beginPath();poly(fr);cx.clip();DRAW[cur]();cx.restore()}}
 if(typeof paint==='function'){const _p=paint;paint=function(){_p.apply(this,arguments);sync();draw()}}
 function tick(){apply();words();sync();if(last)draw()}
 setInterval(tick,350);
 addEventListener('resize',()=>{apply(true);sync();draw()});addEventListener('casa:lang',()=>{sig=null;setTimeout(()=>{words();sync();draw()},0)});
 document.addEventListener('click',e=>{if(e.target.closest('#langMenu [data-lang]')){sig=null;setTimeout(()=>{words();sync();draw()},0)}else setTimeout(tick,60)});
 // a press on KARYAN arms the lock a moment before the level changes, so the old flight to the karyan (out, then in) never starts
 let armT=0;document.addEventListener('click',e=>{if(e.target.closest?.('#d17sec [data-s=rh]'))armT=performance.now()+1500},true);
 return{sync,draw,minS(){return 0},bounds(){return null},
  locks(it){if(!(last||performance.now()<armT&&window.District17?.state==='corner'))return false;const f=fdim('district'),b=it?.b;if(!f||!b)return false;return b[0]>f.cx-f.bw/2-200&&b[2]<f.cx+f.bw/2+200&&b[1]>f.cy-f.bh/2-200&&b[3]<f.cy+f.bh/2+200},
  // the walk's flights to the karyan and the district are taken here: the sheet and the district square place the map themselves
  takes(k){if(!kynAll())return false;const s=st();if(s!=null&&s>5)return false;if(k==='karyan'){mode='sheet'}else if(k==='district'){mode='context';solo=null}else return false;setTimeout(tick,0);return true},
  holds3d(){return state()==='S'},
  get layer(){return cur},set layer(k){cur=k||null;sig=null;sync();repaint()},get mode(){return mode},set mode(m){mode=m==='context'?'context':'sheet';solo=null;apply(true);words();sync();draw()},get solo(){return solo},set solo(k){solo=k||null;apply(true);words();draw()},get state(){return last},get target(){return TG}};
})();
