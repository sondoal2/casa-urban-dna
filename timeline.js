'use strict';
/* Exercise 1.3 · 06 Historical development.
   04.12.2026 her brief: the chart under the map goes. Time is one vertical strip on the side, 1880 on top, 2026 below; scrolling
   on it moves the year and the city grows on the map ring by ring (oldest = darkest grey, newer = lighter, the newest ring of each
   period = white; yellow is kept for the karyans only). The plans are small marks on the strip; a press shows what we have of them.
   The end = all rings together = the growth map. "Documentary": ▶ plays the story alone (fly to each place, the historical photo
   at its place on the map with a thin line, slow zoom, the year large and one line), a large Stop that stays in one place, and Esc.
   The chapter card goes into the strip (no grey box). The expansion arrows are gone: the rings carry the growth.
   Sources: era texts from the studio's Miro research; buildings Wikidata (CC0), photos Wikimedia Commons; extents traced on the
   1918 + 1942 plans, studio GIS packages (T1900, T1935, T1986), GHSL built-up epochs. */
window.Timeline13=(()=>{
 const L=(ar,en)=>Locale.L(ar,en);
 const Y0=1880,Y1=2026;
 const ERAS=[
  [1880,1906,'#8a7a5a',['المدينة القديمة والمرسى التجاري قبل الميناء الحديث','The old medina and its trading anchorage, before the modern port']],
  [1907,1916,'#b88a4a',['بداية التحول الاستعماري: الميناء الحديث والتوسع خارج النواة','Colonial turn: the modern port and growth beyond the old core']],
  [1917,1929,'#d9653a',['تخطيط المدينة الحديثة (بروست) وظهور الأحباس','Planning the modern city (Prost) and the Habous']],
  [1930,1944,'#c94f7a',['الآرت ديكو يملأ شوارع بروست، وتوسع الأحياء منخفضة الكثافة غربًا، وظهور أنفا','Art Deco fills Prost\'s streets; low-density growth to the west; Anfa']],
  [1945,1955,'#8a5bd1',['ما بعد الحرب: أحياء الصفيح، شبكة إيكوشار 8×8، كاريان سنطرال وعين الشق','Post-war: shantytowns, Écochard\'s 8×8 grid, Carrières Centrales, Aïn Chock']],
  [1956,2009,'#4f86c9',['ما بعد الاستقلال: البيت المغربي الحديث والعمارات والتوسع نحو الأطراف','After independence: the modern Moroccan house, apartment blocks, growth to the edges']],
  [2010,2026,'#3fa98a',['إعادة التأهيل والتجديد الحضري والتحولات المعاصرة (Casa Anfa)','Rehabilitation, urban renewal and contemporary change (Casa Anfa)']]];
 // The plans (from the former Plans stream). We hold no outline of any plan; what we hold is a georeferenced map of its time.
 // A press shows that map, said plainly as "map of the time, not the plan's outline"; for the SDAUs there is none.
 const PLANS=[[1914,['مخطط بروست','Prost plan'],1918,['خريطة 1918 (ليست حدود المخطط)','1918 map (not the plan\'s outline)']],
  [1946,['مخطط إيكوشار','Écochard plan'],1955,['خريطة التوسع 1955 (ليست حدود المخطط)','1955 growth map (not the plan\'s outline)']],
  [1984,['SDAU 1984','SDAU 1984'],null,['لا حدود لهذا المخطط في بياناتنا','no outline of this plan in our data']],
  [2010,['SDAU 2010','SDAU 2010'],null,['لا حدود لهذا المخطط في بياناتنا','no outline of this plan in our data']]];
 // Events without a place: they only stop the documentary for a moment (dates already in the atlas, see the 02.12 note in v25).
 // 04.12.2026 her note 36: who ruled, as bands on the axis (a viewer with no background sees it at once). French troops landed in Casablanca in
 // August 1907; the Treaty of Fez made the Protectorate on 30.03.1912; independence came on 02.03.1956.
 const RULE=[[1880,1907,['سلطنة المغرب (العلويون)','Sultanate of Morocco (Alaouite)'],'#2c2c2a'],[1907,1912,['احتلال فرنسي للدار البيضاء','French occupation of Casablanca'],'#5a5a57'],
  [1912,1956,['الحماية الفرنسية','French Protectorate'],'#7c7c78'],[1956,2026,['المغرب المستقل','Independent Morocco'],'#b9b9b5']];
 Locale.extendHe?.({'Sultanate of Morocco (Alaouite)':'הסולטנות המרוקאית (העלאווים)','French occupation of Casablanca':'כיבוש צרפתי של קזבלנקה','Independent Morocco':'מרוקו העצמאית','ruled by':'שלטון','built city':'העיר הבנויה','STOP':'עצירה','All the rings together: the growth map':'כל הטבעות יחד: מפת הצמיחה','Documentary':'תיעודי','How the city spread':'איך העיר התפשטה','scroll to move the years':'גללו כדי לנוע בין השנים','Rings: 1918 + 1942 plans, studio GIS, GHSL · photos: Wikimedia Commons':'טבעות: מפות 1918 ו-1942, GIS של הסטודיו, GHSL · תצלומים: ויקישיתוף',"1918 map (not the plan's outline)":'מפת 1918 (לא גבולות התוכנית)','Écochard plan':'תוכנית אקושאר',"1955 growth map (not the plan's outline)":'מפת הצמיחה של 1955 (לא גבולות התוכנית)','no outline of this plan in our data':'אין בנתונים שלנו גבולות לתוכנית הזו','Villes Sans Bidonvilles':'ערים ללא פחונים (VSB)','km²':'קמ"ר'});
 const ruleOf=y=>RULE.find(r=>y>=r[0]&&y<r[1])||RULE.at(-1);
 const EVENTS=[[1912,['الحماية الفرنسية','French Protectorate']],[1956,['الاستقلال','Independence']],[2004,['مدن بدون صفيح','Villes Sans Bidonvilles']]];
 const EXTENTS=[['history_1900',1900,'#e8b04a','T1900'],['history_1925',1935,'#ff6a3d','T1935'],['history_1952',1986,'#c58cff','T1986']];
 const TRACED={1918:['#f4d35e',['1918 · نواة كثيفة','1918 · dense core']],1942:['#e85d75',['1942','1942']],
  1975:['#9a7bd8',['GHSL 1975','GHSL 1975']],1990:['#6f8fe0',['GHSL 1990','GHSL 1990']],2000:['#4fa8d8',['GHSL 2000','GHSL 2000']],2015:['#3fb5a0',['GHSL 2015','GHSL 2015']],2020:['#7ccf6a',['GHSL 2020','GHSL 2020']]};
 const FAM={artdeco:'#ffd166',neomoorish:'#ff8a5b',modern:'#7ad7ff'};   // kept for the SVG export only
 let year=1900,data=null,rail=null,plan=null,onChange=()=>{};
 const eraOf=y=>ERAS.find(e=>y>=e[0]&&y<=e[1])||ERAS.at(-1);
 function attach(d,cb){data=d;onChange=cb}
 const area=rings=>{let s=0;for(const r of rings){let a=0;for(let i=0,j=r.length-1;i<r.length;j=i++)a+=(r[j][0]+r[i][0])*(r[j][1]-r[i][1]);s+=a/2}return Math.abs(s)};
 let extCache=null;
 function extents(){if(extCache&&extCache.d===data)return extCache.a;const a=EXTENTS.map(([k,y,c,name])=>{const f=data?.layers[k]?.features[0];return f?{k,y,c,name,f,km2:area(f.r)/1e6}:null}).filter(Boolean);
  for(const [y,e] of Object.entries(data?.histExtents||{})){const t=TRACED[y];if(t)a.push({k:'traced'+y,y:+y,c:t[0],name:L(...t[1]),f:e,km2:e.km2,traced:true,ghsl:!!e.ghsl})}
  a.sort((p,q)=>p.y-q.y);if(data)extCache={d:data,a};return a}
 const pathFromRings=rings=>{const p=new Path2D();for(const r of rings)r.forEach((v,i)=>i?p.lineTo(v[0],-v[1]):p.moveTo(v[0],-v[1]));return p};

 /* ---------- map ---------- */
 // A plan's map of its time, only while its mark is pressed.
 const imgs={};
 function paintPlan(ctx,op){if(!plan||!plan[2])return null;const p=(data?.histPlans||[]).find(q=>q.year===plan[2]);if(!p)return null;
  let im=imgs[p.year];if(!im){im=imgs[p.year]=new Image();im.onload=()=>onChange();im.src='data/'+p.meta.image}
  if(!im.complete||!im.naturalWidth)return p;const b=p.meta.box;ctx.save();ctx.globalAlpha=.55;ctx.imageSmoothingEnabled=true;ctx.drawImage(im,b[0],-b[3],b[2]-b[0],b[3]-b[1]);ctx.restore();return p}
 // Rings: every record up to the year, the largest first so the older ones sit on top. Oldest = darkest grey, newer = lighter,
 // the newest one = white (it fades in). A thin dark edge between rings keeps them apart.
 let glowY=null,glowT=0;
 function paintExtents(ctx,s){const E=extents().filter(e=>e.y<=year);if(!E.length)return;const n=E.length,cur=E.at(-1),P=e=>e.f.p||(e.f.p=pathFromRings(e.f.r));
  if(cur.y!==glowY){glowY=cur.y;glowT=performance.now()}const g=Math.min(1,(performance.now()-glowT)/700);if(g<1)requestAnimationFrame(()=>onChange());
  for(let i=n-1;i>=0;i--){const e=E[i];let col;
   if(i===n-1){const v=Math.round(110+(243-110)*g);col=`rgb(${v},${v},${Math.round(v*.98)})`}
   else{const t=n>2?i/(n-2):1,v=Math.round(58+t*(150-58));col=`rgb(${v},${v},${v-3})`}
   ctx.fillStyle=col;ctx.fill(P(e),'evenodd');ctx.strokeStyle='#161616';ctx.lineWidth=1/s;ctx.stroke(P(e))}
  paintMarks(ctx,s)}
 // Landmarks with a Commons photo, up to the year: small dark points on the rings; the one the documentary stands on is white.
 const marks=()=>(data?.history?.items||[]).filter(b=>b.year!=null&&b.year>=1900&&b.img).sort((a,b)=>a.year-b.year);
 function paintMarks(ctx,s){const M=marks().filter(b=>b.year<=year),r=Math.max(10,3/s);
  for(const b of M){if(doc.b===b)continue;ctx.beginPath();ctx.arc(b.c[0],-b.c[1],r,0,7);ctx.fillStyle='#161616';ctx.fill()}
  if(doc.b){const b=doc.b;ctx.beginPath();ctx.arc(b.c[0],-b.c[1],r*1.6,0,7);ctx.fillStyle='#F3F3ED';ctx.fill();ctx.lineWidth=2/s;ctx.strokeStyle='#161616';ctx.stroke()}}
 function paintBuildings(){}       // the dated buildings are the landmarks above; no colours by style on this map any more
 let hoverAt=null;
 function paintHover(ctx,s){if(!hoverAt)return;ctx.beginPath();ctx.arc(hoverAt[0],-hoverAt[1],Math.max(60,14/s),0,7);ctx.strokeStyle='#fff';ctx.lineWidth=3/s;ctx.stroke()}

 /* ---------- the strip ---------- */
 const css=`
#tlRail{position:fixed;top:74px;bottom:18px;inset-inline-start:0;width:300px;z-index:30;display:flex;flex-direction:column;padding:6px 0 0;padding-inline-start:28px;color:#F3F3ED;
 background:linear-gradient(to right,rgba(10,10,10,.92) 0,rgba(10,10,10,.78) 62%,rgba(10,10,10,0));font:400 12px/1.4 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;user-select:none}
html[dir=rtl] #tlRail{background:linear-gradient(to left,rgba(10,10,10,.92) 0,rgba(10,10,10,.78) 62%,rgba(10,10,10,0))}
#tlRail .rh{display:flex;align-items:baseline;gap:8px;padding-inline-end:46px}
#tlRail .rh small{color:#8a8a86;font:700 11px Arial,sans-serif;letter-spacing:.08em}
#tlRail .rh b{font:700 15px/1.3 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif}
#tlRail .x{position:absolute;top:0;inset-inline-end:44px;background:none;border:0;color:#F3F3ED;font:22px/1 Arial,sans-serif;cursor:pointer;padding:2px 6px}
#tlRail .x:hover,#tlRail .play:hover,#tlRail .pm:hover{color:#FFC20E}
#tlRail .ry{margin:14px 0 4px;min-height:92px}
#tlRail .ry .y{display:block;font:300 54px/1 'Readex Pro',Arial,sans-serif;letter-spacing:-.01em;direction:ltr;text-align:start}
#tlRail .ry .ln{display:block;margin-top:6px;max-width:250px;color:#cfcfca;font-size:12.5px;line-height:1.45}
#tlRail .ax{position:relative;flex:1;min-height:180px;cursor:ns-resize;touch-action:none}
#tlRail .ax svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
#tlRail .ax text{font:400 10px Arial,sans-serif;fill:#8a8a86}
#tlRail .ax .pm{cursor:pointer}
#tlRail .ax .pm text{font:600 11px 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;fill:#b9b8b2}
#tlRail .ax .pm.on text{fill:#F3F3ED}
#tlRail .foot{display:flex;align-items:center;gap:14px;margin:10px 0 0}
#tlRail .play{white-space:nowrap;flex:none;background:#F3F3ED;color:#0A0A0A;border:0;padding:7px 14px 8px;font:700 13px/1 Arial,sans-serif;cursor:pointer;letter-spacing:.02em}
html[lang=ar] #tlRail .play{font:600 13px/1.2 'Noto Kufi Arabic',Tahoma,sans-serif}
#tlRail .play:hover{color:#0A0A0A;background:#FFC20E}
#tlRail .hint{color:#8a8a86;font-size:11px;line-height:1.3}
#tlRail .src{margin:8px 0 0;color:#6e6e6a;font-size:10px;max-width:250px}
#tlRail .src a{color:inherit}
#tlStop{position:fixed;left:50%;bottom:34px;transform:translateX(-50%);z-index:60;background:#F3F3ED;color:#0A0A0A;border:0;padding:14px 26px 15px;
 font:700 18px/1 Arial,sans-serif;letter-spacing:.06em;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.6)}
#tlStop small{font:400 12px Arial,sans-serif;margin-inline-start:12px;opacity:.6;letter-spacing:0}
#tlStop:hover{background:#FFC20E}
#tlPhoto{position:fixed;z-index:40;width:260px;margin:0;pointer-events:none;opacity:0;transition:opacity .7s}
#tlPhoto.on{opacity:1}
#tlPhoto .fr{width:260px;height:190px;overflow:hidden;background:#0A0A0A}
#tlPhoto img{width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.05);transform-origin:50% 40%}
#tlPhoto.on img{animation:tlKB 9s linear forwards}
@keyframes tlKB{from{transform:scale(1)}to{transform:scale(1.12)}}
#tlPhoto figcaption{margin-top:5px;color:#F3F3ED;font:600 12px/1.35 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;text-shadow:0 0 6px #000}
#tlPhoto figcaption small{display:block;font:400 10px Arial,sans-serif;color:#b9b8b2}
#tlLink{position:fixed;inset:0;z-index:39;pointer-events:none;width:100vw;height:100vh}
body.tlOpen #moment13,body.tlOpen #drawer13,body.tlOpen #timeline13,body.tlOpen #tlMarks,body.tlOpen #tlYear{display:none!important}
`;
 const top0=10,yOf=(y,h)=>top0+(y-Y0)/(Y1-Y0)*(h-top0-10);
 function axis(){const ax=rail?.querySelector('.ax');if(!ax)return;const h=ax.clientHeight,X=44;if(!h)return;let g='';
  g+=`<line x1="${X}" x2="${X}" y1="${top0}" y2="${h-10}" stroke="#4a4a47" stroke-width="1"/><line x1="${X}" x2="${X}" y1="${top0}" y2="${yOf(year,h)}" stroke="#F3F3ED" stroke-width="2"/>`;
  for(let y=1880;y<=2020;y+=10){const yy=yOf(y,h);g+=`<line x1="${X-4}" x2="${X}" y1="${yy}" y2="${yy}" stroke="#4a4a47"/>`;if(y%20===0)g+=`<text x="${X-8}" y="${yy+3.5}" text-anchor="end">${y}</text>`}
  g+=`<text x="${X-8}" y="${h-6.5}" text-anchor="end">2026</text>`;
  // the rings on the axis: one small square per record, white once reached
  for(const e of extents()){const yy=yOf(e.y,h),on=e.y<=year;g+=`<rect x="${X-3.5}" y="${yy-3.5}" width="7" height="7" fill="${on?'#F3F3ED':'#161616'}" stroke="${on?'#F3F3ED':'#6e6e6a'}"/>`}
  // the plans on the other side, a press shows them
  PLANS.forEach((p,i)=>{const yy=yOf(p[0],h),on=plan===p;g+=`<g class="pm${on?' on':''}" data-pl="${i}"><line x1="${X}" x2="${X+14}" y1="${yy}" y2="${yy}" stroke="${on?'#F3F3ED':'#6e6e6a'}"/><rect x="${X+12}" y="${yy-9}" width="150" height="18" fill="transparent"/><text x="${X+18}" y="${yy+4}">${p[0]} · ${L(...p[1])}</text></g>`});
  // the rulers: a thin band at the far edge, one grey per regime, its name at the start of each band
  for(const r of RULE){const y0=yOf(r[0],h),y1=yOf(Math.min(r[1],Y1),h),on=year>=r[0]&&year<r[1]||(r[1]===2026&&year>=2026);g+=`<rect x="1" y="${y0}" width="3" height="${Math.max(1,y1-y0-1)}" fill="${on?'#F3F3ED':r[3]}"/>`}
  const cy=yOf(year,h);g+=`<line x1="${X-10}" x2="${X+10}" y1="${cy}" y2="${cy}" stroke="#F3F3ED" stroke-width="2"/>`;
  ax.innerHTML=`<svg direction="ltr" style="direction:ltr">${g}</svg>`}
 let line='';
 function head(){if(!rail)return;const E=extents().filter(x=>x.y<=year),cur=E.at(-1);
  const l=line||(plan?`${L(...plan[1])} · ${L(...plan[3])}`:cur?`${L('المدينة المبنية','built city')} ≈${fmt(cur.km2,cur.km2<10?1:0)} ${L('كم²','km²')} · ${L(...eraOf(year)[3])}`:L(...eraOf(year)[3]));
  const ru=ruleOf(year),h=`<span class="ru">${esc(L('الحكم','ruled by')+': '+L(...ru[2]))} · ${ru[0]}–${ru[1]===2026?'':ru[1]}</span><span class="y">${year}</span><span class="ln">${esc(l)}</span>`,ry=rail.querySelector('.ry');if(ry.innerHTML!==h)ry.innerHTML=h}
 function render(){if(!rail)return;head();axis()}
 function setYear(y){const ny=Math.max(Y0,Math.min(Y1,Math.round(y)));if(ny===year&&rail)return;year=ny;render();onChange()}

 /* ---------- documentary ---------- */
 const doc={tok:0,b:null,run:false,raf:0};
 const sleep=(ms,t)=>new Promise((res,rej)=>setTimeout(()=>t===doc.tok?res():rej('stop'),ms));
 async function yearTo(y,t){while(year!==y){if(t!==doc.tok)throw 'stop';setYear(year+Math.sign(y-year));await sleep(Math.abs(y-year)>12?28:70,t)}}
 const HOME=[-9725.897,8018.927,5274.103,23018.927];
 async function fly(box,ms,t){if(window.Ex13?.fly)Ex13.fly(box,ms);await sleep(ms+80,t)}
 function steps(){const S=[];for(const e of extents())if(e.y>=1900)S.push({y:e.y,k:0,ring:e});
  for(const p of PLANS)S.push({y:p[0],k:1,plan:p});for(const e of EVENTS)S.push({y:e[0],k:2,ev:e});
  for(const b of marks())S.push({y:b.year,k:3,b});return S.sort((a,b)=>a.y-b.y||a.k-b.k)}
 function photo(b){let f=document.getElementById('tlPhoto'),ln=document.getElementById('tlLink');
  if(!b){f?.classList.remove('on');cancelAnimationFrame(doc.raf);if(ln)ln.innerHTML='';return}
  if(!f){f=document.createElement('figure');f.id='tlPhoto';document.body.appendChild(f)}
  if(!ln){ln=document.createElementNS('http://www.w3.org/2000/svg','svg');ln.id='tlLink';document.body.appendChild(ln)}
  f.innerHTML=`<div class="fr"><img src="${b.img}" alt=""></div><figcaption>${esc(Locale.language==='ar'&&b.ar?b.ar:b.name)} · <span dir="ltr">${b.year}</span><small>Wikimedia Commons</small></figcaption>`;
  f.classList.remove('on');void f.offsetWidth;f.classList.add('on');
  const place=()=>{const [X,Yp]=screen(b.c[0],b.c[1]),rtl=document.documentElement.dir==='rtl',w=260,hh=230;
   let x=rtl?X-w-90:X+90,y=Yp-hh-40;if(rtl?x<20:x+w>innerWidth-20)x=rtl?X+90:X-w-90;y=Math.max(84,Math.min(innerHeight-hh-110,y));
   f.style.left=x+'px';f.style.top=y+'px';const ex=x<X?x+w:x,ey=y+95;
   ln.innerHTML=`<line x1="${X}" y1="${Yp}" x2="${ex}" y2="${ey}" stroke="#F3F3ED" stroke-width="1"/><circle cx="${ex}" cy="${ey}" r="2" fill="#F3F3ED"/>`;doc.raf=requestAnimationFrame(place)};
  cancelAnimationFrame(doc.raf);place()}
 function stopBtn(on){let b=document.getElementById('tlStop');if(!on){b?.remove();return}
  if(!b){b=document.createElement('button');b.id='tlStop';b.onclick=()=>stopDoc();document.body.appendChild(b)}
  b.innerHTML=`■ ${L('إيقاف','STOP')}<small>Esc</small>`}
 async function play(){stopDoc();const t=++doc.tok;doc.run=true;stopBtn(true);plan=null;playBtn();
  try{if(year>=2020)setYear(1900);await fly(HOME,900,t);
   for(const st of steps().filter(q=>q.y>=year)){await yearTo(st.y,t);
    if(st.ring){line=L(`المدينة المبنية ≈${fmt(st.ring.km2,st.ring.km2<10?1:0)} كم²`,`built city ≈${fmt(st.ring.km2,st.ring.km2<10?1:0)} km²`);head();await sleep(1500,t)}
    else if(st.plan){plan=st.plan;line='';head();axis();onChange();await sleep(2600,t);plan=null;axis();onChange()}
    else if(st.ev){line=L(...st.ev[1]);head();await sleep(1800,t)}
    else if(st.b){const b=st.b,d=1100;line=Locale.language==='ar'&&b.ar?b.ar:b.name;head();await sleep(400,t);
     await fly([b.c[0]-d,b.c[1]-d,b.c[0]+d,b.c[1]+d],1500,t);doc.b=b;onChange();photo(b);await sleep(5200,t);
     photo(null);doc.b=null;onChange();await fly(HOME,1300,t);await sleep(500,t)}
    line='';head()}
   await yearTo(Y1,t);line=L('كل الحلقات معًا: خريطة النمو','All the rings together: the growth map');head();await sleep(4000,t);stopDoc()}
  catch(e){if(e!=='stop')console.error(e)}}
 function stopDoc(){doc.tok++;doc.run=false;doc.b=null;line='';photo(null);stopBtn(false);playBtn();if(rail){head();onChange()}}
 function playBtn(){const b=rail?.querySelector('.play');if(b)b.textContent=doc.run?'■ '+L('إيقاف','Stop'):'▶ '+L('وثائقي','Documentary')}
 const onKey=e=>{if(e.key==='Escape'&&doc.run){e.preventDefault();e.stopPropagation();stopDoc()}
  else if(rail&&!doc.run&&(e.key==='ArrowDown'||e.key==='ArrowUp')&&!e.target.closest('input,textarea')){e.preventDefault();setYear(year+(e.key==='ArrowDown'?1:-1)*(e.shiftKey?10:1))}};

 function open(){if(rail)return;if(!document.getElementById('tlCss')){const c=document.createElement('style');c.id='tlCss';c.textContent=css;document.head.appendChild(c)}
  rail=document.createElement('aside');rail.id='tlRail';
  rail.innerHTML=`<div class="rh"><small>06</small><b>${L('كيف امتدت المدينة','How the city spread')}</b></div><button class="x" title="${L('إغلاق','Close')}">×</button><div class="ry"></div><div class="ax"></div>
   <div class="foot"><button class="play"></button><span class="hint">↕ ${L('مرّر لتمشي السنوات','scroll to move the years')}</span></div>
   <p class="src">${L('الحلقات: مخططات 1918 و1942، حزم الاستوديو، GHSL · الصور: ويكيميديا كومنز','Rings: 1918 + 1942 plans, studio GIS, GHSL · photos: Wikimedia Commons')}</p>`;
  document.body.appendChild(rail);document.body.classList.add('tlOpen');document.body.style.setProperty('--tlh','0px');
  for(const b of marks())new Image().src=b.img;
  rail.querySelector('.x').onclick=()=>{stopDoc();window.Ex13?.close()};
  rail.querySelector('.play').onclick=()=>doc.run?stopDoc():play();
  const ax=rail.querySelector('.ax');let acc=0,drag=false;
  const toYear=e=>{const r=ax.getBoundingClientRect();return Y0+(e.clientY-r.top-top0)/(r.height-top0-10)*(Y1-Y0)};
  rail.addEventListener('wheel',e=>{e.preventDefault();if(doc.run)stopDoc();acc+=e.deltaY;const n=Math.trunc(acc/14);if(n){acc-=n*14;plan=null;setYear(year+n)}},{passive:false});
  ax.addEventListener('pointerdown',e=>{const pm=e.target.closest('.pm');if(doc.run)stopDoc();
   if(pm){const p=PLANS[+pm.dataset.pl];plan=plan===p?null:p;if(plan)setYear(p[0]);render();onChange();return}
   plan=null;drag=true;e.preventDefault();ax.setPointerCapture(e.pointerId);setYear(toYear(e))});
  ax.addEventListener('pointermove',e=>{if(drag)setYear(toYear(e))});ax.addEventListener('pointerup',()=>drag=false);
  addEventListener('keydown',onKey,true);addEventListener('resize',render);
  year=1900;plan=null;playBtn();render()}
 function close(){stopDoc();rail?.remove();rail=null;plan=null;hoverAt=null;removeEventListener('keydown',onKey,true);removeEventListener('resize',render);
  document.getElementById('tlPhoto')?.remove();document.getElementById('tlLink')?.remove();document.body.classList.remove('tlOpen')}
 addEventListener("casa:lang",()=>{if(!rail)return;const y=year,run=doc.run;close();open();setYear(y);if(run)play()});/* 04.12.2026: the rail is rebuilt in the new language at the same year */
 return{attach,open,close,render,setYear,paintPlan,paintExtents,paintBuildings,paintHover,extents,play,stop:stopDoc,get year(){return year},get family(){return null},get playing(){return doc.run},FAM,ERAS};
})();

(()=>{const c=document.createElement('style');c.textContent='#tlRail .ry .ru{display:block;font:500 10.5px/1.3 "Readex Pro","Noto Kufi Arabic",Arial,sans-serif;color:#A6A7AB;letter-spacing:.02em;margin-bottom:2px}';document.head.appendChild(c)})();
