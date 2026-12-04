'use strict';
/* The Rhamna archive (28.11.2026).
   Record 1, her tracing of the karyan, from KARYAN -PLAN.3dm (prep/rhamna_tracing.py -> data/rhamna_tracing.json), drawn on the map
   canvas in screen pixels from app.js paint, only where the karyan is on screen:
   - the karyan standing today (her lines): white hairlines, the only thing drawn in full at this scale;
   - Thomas, traced before it was erased, and the parts of Er-Rhamna already gone: yellow hairlines (yellow = erased);
   - her edge of the karyan: a white line. From afar (s < .3) only the edge, so the city stays quiet.
   Record 2, the aerials: a ruler of years at the foot of the screen (the seven Esri Wayback releases the demolition survey was checked
   on, data/demolition_v4.json `releases`), opened when the Er-Rhamna flight lands. One year = that photograph under her lines, on the
   same frame; "map" = no photograph. Tiles of every year are fetched in the background for the karyan, so a click never waits. */
window.Archive=(()=>{
 const L=(ar,en)=>Locale.L(ar,en);
 let D=null;const box=[1e9,1e9,-1e9,-1e9];
 (function wait(){if(!window.DNA?.ready||typeof undelta!=='function'){setTimeout(wait,700);return}
  fetch('data/rhamna_tracing.json?v=1').then(r=>r.ok?r.json():null).then(d=>{if(!d)return;const out={};
   for(const [k,lines] of Object.entries(d.layers)){out[k]=lines.map(e=>undelta(e,d.scale));for(const a of out[k])for(const [x,y] of a){if(x<box[0])box[0]=x;if(y<box[1])box[1]=y;if(x>box[2])box[2]=x;if(y>box[3])box[3]=y}}
   D=out;if(typeof render==='function')render();prepYears()}).catch(()=>{})})();
 const STYLE={now:['rgba(243,243,237,.88)',.7],old:['rgba(243,243,237,.38)',.7],gone:['rgba(243,243,237,.3)',.9]};/* 04.12.2026 her call: one language at every level, the yellow only for the sheet's square (plan2d.js); her lines white again (02.12 yellow superseded), the parts gone faint */
 let tracing=true;
 function paint(ctx){if(!D||!tracing||window.Ex13World||window.Ex13?.active||typeof screen!=='function')return;
  const b=currentBounds();if(b[0]>box[2]||b[2]<box[0]||b[1]>box[3]||b[3]<box[1])return;
  ctx.save();ctx.lineJoin=ctx.lineCap='round';ctx.setLineDash([]);
  const photo=year!==null&&!plan;   // over a photograph the lines need a dark edge to stay readable
  // over the State's plan (a light grey document) her lines turn to ink, so the two drawings can be read one through the other
  const ink=plan,stroke=(lines,col,w)=>{ctx.beginPath();for(const a of lines)a.forEach((p,i)=>{const [x,y]=screen(p[0],p[1]);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});if(photo){ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=w+1.6;ctx.stroke()}ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()};
  if(view.s>=.3){const k=Math.min(1.4,Math.max(1,view.s));for(const key of ['old','gone','now'])if(D[key])stroke(D[key],ink&&key==='now'?'rgba(14,14,14,.72)':STYLE[key][0],STYLE[key][1]*k)}
  if(D.edge)stroke(D.edge,ink?'#0A0A0A':'rgba(243,243,237,.6)',view.s>=.3?1:.9);   // her edge thin and white: the boundary that counts is the sheet's square
  ctx.restore()}

 /* ---- record 2: the years ---- */
 let years=[],year=null,bar=null,kept=null,plan=false,notice=false,why=false;   // years: [{y, release, src}]; kept: the map's own streets/buildings switches while a record covers the map; plan: record 3 on
 async function prepYears(){
  const d=await fetch('data/demolition_v4.json?v=1').then(r=>r.ok?r.json():null).catch(()=>null);const rel=d?.releases||{};
  if(window.Imagery&&Imagery.catalogStatus!=='ready')await Imagery.loadCatalog().catch(()=>{});
  const src=window.Imagery?.sources||[];
  years=Object.entries(rel).map(([y,date])=>({y:+y,release:date,src:src.find(s=>s.release===date)||src.filter(s=>s.release&&s.release.startsWith(y)).pop()||null})).filter(v=>v.src).sort((a,b)=>a.y-b.y);
  if(bar)drawBar();prefetch()}
 // warm the browser cache with every year's tiles over the karyan (z16-17), one at a time, in the background
 function prefetch(){if(!years.length||!window.CasaGeo)return;const pad=300,b=[box[0]-pad,box[1]-pad,box[2]+pad,box[3]+pad],urls=[];
  for(const v of years)for(const z of [17,16]){const r=CasaGeo.tileRange(b,z);for(let y=r[1];y<=r[3];y++)for(let x=r[0];x<=r[2];x++)urls.push(v.src.tile.replace('{z}',z).replace('{y}',y).replace('{x}',x))}
  let i=0;const next=()=>{if(i>=urls.length)return;const im=new Image();im.crossOrigin='anonymous';im.onload=im.onerror=()=>setTimeout(next,40);im.src=urls[i++]};for(let k=0;k<3;k++)next()}
 function setYear(y){year=y;apply()}
 /* ---- record 3: the State's plan (28.11.2026) — the official document itself, PA Sidi Moumen 2015 + PAS 2022 (AUC, tiles/plans),
    laid over the map or over any year's photograph; it is the record with its own technique, not redrawn ---- */
 function setPlan(v){plan=v;apply()}
 function apply(){const S=window.Imagery?.state;if(!S)return;const v=years.find(v=>v.y===year);
  // while a record covers the map only her lines and the records stay: the map's streets and footprints step out (and come back with 'map' or ×)
  if(v){S.enabled=true;S.swipe=false;S.compare='mapping';S.left=v.src;S.opacity=1}else S.enabled=false;
  S.plans=plan;S.plansOpacity=v?.82:.92;
  if(v||plan){kept??={b:showBuildings,r:showRoads};showBuildings=false;showRoads=false}else if(kept){showBuildings=kept.b;showRoads=kept.r;kept=null}
  Imagery.sync?.();drawBar();render()}
 const stamp=()=>[year===null?L('تراسينج الاستديو · 2 873 خط · 11.2026','studio tracing · 2 873 lines · 11.2026'):(()=>{const v=years.find(v=>v.y===year),c=v&&pic(v);return(c?c.by+' '+c.date+' · ':'')+'Esri World Imagery Wayback · '+(v?.release||'')})(),plan?'PA Sidi Moumen 2015 + PAS 2022 · AUC':''].filter(Boolean).join(' · ');
 const WHY=[["لماذا كاريان الرحامنة","Why Er-Rhamna"],["موقفنا: الكاريان يتجدد بمكانه، ضمن القانون، والجيران مع بعض. هذا الأطلس يفحص إن كان ذلك ممكنًا.","Our position: the karyan renews in place, within the law, with the neighbours together. This atlas tests whether that is possible."],["يقع كاريان الرحامنة في سيدي مومن، شمال شرق الدار البيضاء، على بُعد نحو 9.6 كم من المدينة القديمة (حسابي). هذا بُعد المواقع التي ما زالت قائمة (وسيطها 9.7 كم)، أما المواقع التي هُدمت فأقرب إلى المركز (وسيطها 7.7 كم) (حسابي، من مسحنا).","Er-Rhamna is in Sidi Moumen, in the north-east of Casablanca, about 9.6 km from the old medina (computed). That is as far out as the karyan sites still standing (median 9.7 km); the erased ones lie nearer the centre (median 7.7 km) (computed, from our survey)."],["اخترناه لأربعة أسباب.","We chose it for four reasons."],["هو كثيف: كان فيه نحو 37,000 ساكن على 27 هكتارًا عام 2017، أي 137,000 للكيلومتر المربع، وهذا 3.5 أضعاف أكثف مقاطعة رسمية، الفداء–مرس السلطان (38,622) [Beier 2019] (حسابي).","It is dense. About 37,000 people lived on 27 ha in 2017: 137,000 per km², 3.5 times the densest formal district, Fida-Mers Sultan (38,622) [Beier 2019] (computed)."],["وهو موثَّق: أُجري داخله مسح أكاديمي، 372 مقابلة بين ديسمبر 2016 وأبريل 2017 [Beier 2019]، فيمكن تأريخ كل رقم وإسناده.","It is documented. An academic survey was carried out inside it, 372 interviews between December 2016 and April 2017 [Beier 2019], so every number can be dated and sourced."],["وهو يُمحى الآن: جاره كاريان طوما هُدم من قبل [Beier 2019]، وفي نوفمبر 2026 أمهلت السلطات أسر «بلوك 10» خمسة عشر يومًا للمغادرة [al3omk، 7.11.2026]. وفيه 9,014 أسرة [Le360، 15.10.2026]، أي نحو أسرة من كل سبع في برنامج 2024–2027 البالغ 62,000 أسرة (حسابي) [Le360، 9.9.2026].","It is being erased now. Its neighbour, Karyan Thomas, is already cleared [Beier 2019], and in November 2026 the authorities gave the families of Block 10 fifteen days to leave [al3omk, 7.11.2026]. The site holds 9,014 households [Le360, 15.10.2026], about one in seven of the 62,000 in the 2024-2027 programme (computed) [Le360, 9.9.2026]."],["وهو في المكان الذي وُلد فيه البرنامج الوطني: أُطلق «مدن بدون صفيح» عام 2004، بعد عام من هجمات 16 مايو 2003 التي نفّذها شبّان من سيدي مومن [Zaki 2007؛ Toutain 2012؛ Bogaert 2018].","It sits where the national programme was born. \"Cities without slums\" was launched in 2004, a year after the attacks of 16 May 2003, carried out by young men from Sidi Moumen [Zaki 2007; Toutain 2012; Bogaert 2018]."],["ولهذه الأرض الواحدة ثلاث طبقات عندنا: مسحنا بالأقمار الصناعية، والمخطط الرسمي لعام 2015، ورسمنا بمقياس 1:500.","For this one ground we hold three layers: our satellite survey, the official plan of 2015, and our own drawing at 1:500."],["ما قابلنا السكان. ما نقوله عنهم من مسح بيير 2016–17 (372 مقابلة) ومن مكالمة مع رافييل بيير في 1.12.2026.","We did not meet the residents. What we say about them comes from Beier's survey of 2016-17 (372 interviews) and a call with Raffael Beier on 1.12.2026."]];   // 02.12.2026: TEXTS - atlas drafts, Part 3 (her review pending; Hebrew in he.js); 04.12 critique: the position first, the honesty last
 function whyHtml(){return`<b>${L(...WHY[0])}</b>`+WHY.slice(1).map((p,i)=>`<p${i===0?' style="font-weight:600"':i===2?' style="margin-top:8px;font-weight:600"':i===WHY.length-2?' style="margin-top:8px;color:#A6A7AB"':''}>${L(p[0],p[1])}</p>`).join('')}
 /* 04.12.2026 her call («Yes, photo years»): the ruler names each photograph's own year (Esri metadata at the karyan, via Imagery.cutFor),
    not the Wayback release it was published in ('2015' was a photo of 04.02.2013). Two photographs of one year get their month.
    The release stays in the tooltip and in the stamp; data-y stays the release year (the survey's key). */
 const pic=v=>window.Imagery?.cutFor?.(v.src)||null;
 function lab(v){const c=pic(v);if(!c)return String(v.y);const yr=c.date.slice(-4);return years.filter(w=>pic(w)?.date.slice(-4)===yr).length>1?c.date.slice(3):yr}
 const tip=v=>{const c=pic(v);return(c?c.by+' · '+c.date+' · ':'')+'Esri Wayback '+v.release};
 function drawBar(){if(!bar)return;const ys=years.map(v=>`<button data-y="${v.y}" class="${year===v.y?'on':''}" title="${tip(v)}">${lab(v)}</button>`).join('');
  bar.innerHTML=`<span class="arT">${L('أرشيف الرحامنة','Er-Rhamna archive')}</span><div class="arRuler" dir="ltr"><button data-y="map" class="${year===null?'on':''}">${L('الخريطة','map')}</button>${ys}</div>`+
   `<button class="arPlan ${plan?'on':''}" aria-pressed="${plan}">${L('مخطط الدولة','the State plan')}</button>`+
   `<button class="arPlan arNotice ${notice?'on':''}" aria-pressed="${notice}">${L('إشعار الإخلاء','eviction notice')}</button>`+
   `<button class="arPlan arWhy ${why?'on':''}" aria-pressed="${why}">${L('لماذا الرحامنة','why Er-Rhamna')}</button>`+
   `<label class="arTr"><input type="checkbox" ${tracing?'checked':''}> ${L('الرسم باليد','hand tracing')}</label><span class="arSrc" dir="ltr">${stamp()}</span><button class="arX" aria-label="close">×</button>`;
  bar.querySelectorAll('[data-y]').forEach(b=>b.onclick=()=>setYear(b.dataset.y==='map'?null:+b.dataset.y));
  bar.querySelector('.arPlan:not(.arNotice):not(.arWhy)').onclick=()=>setPlan(!plan);bar.querySelector('.arNotice').onclick=()=>{notice=!notice;if(notice)why=false;drawBar()};bar.querySelector('.arWhy').onclick=()=>{why=!why;if(why)notice=false;drawBar()};
  let card=document.getElementById('noticeCard');if(notice){if(!card){card=document.createElement('aside');card.id='noticeCard';document.body.appendChild(card)}card.hidden=false;
   card.innerHTML=`<b>${L('إشعار إخلاء · «بلوك 10»','Eviction notice · "block 10"')}</b><span class="ncDate" dir="ltr">7.11.2026 · ${L('مهلة 15 يوم','15 days')}</span>`+
    `<p>${L('إشعار بإخلاء «بلوك 10» من كاريان الرحامنة خلال 15 يوماً.','A notice to clear "block 10" of Karyan Er-Rhamna within 15 days.')}</p>`+
    `<p class="ncWarn">${L('نص الإشعار الأصلي ما انقرا، ومكان «بلوك 10» داخل الكاريان مش معروف لنا.','The notice itself was not read, and where "block 10" lies inside the karyan is not known to us.')}</p>`+
    `<a href="https://al3omk.com/1207438.html" target="_blank" rel="noopener" dir="ltr">al3omk · Mustapha Monjim · 7 Nov 2026 ↗</a>`}else if(card)card.hidden=true;
  if(why){if(!card){card=document.createElement('aside');card.id='noticeCard';document.body.appendChild(card)}card.hidden=false;card.style.maxHeight='62vh';card.style.overflow='auto';card.innerHTML=whyHtml()}else if(card){card.style.maxHeight='';card.style.overflow=''}
  bar.querySelector('.arTr input').onchange=e=>{tracing=e.target.checked;render()};bar.querySelector('.arX').onclick=close}
 function open(){if(!bar){bar=document.createElement('div');bar.id='archiveBar';document.body.appendChild(bar)}bar.hidden=false;drawBar()}
 function close(){if(bar)bar.hidden=true;year=null;plan=false;notice=false;why=false;const c=document.getElementById('noticeCard');if(c)c.hidden=true;tracing=true;apply()}
 // left / right step through the years while the ruler is open
 document.addEventListener('keydown',e=>{if(!bar||bar.hidden||e.target.closest?.('input,textarea,select'))return;const all=[null,...years.map(v=>v.y)],i=all.indexOf(year);
  if(e.key==='ArrowRight'){setYear(all[Math.min(all.length-1,i+1)]);e.preventDefault()}else if(e.key==='ArrowLeft'){setYear(all[Math.max(0,i-1)]);e.preventDefault()}});
 document.addEventListener('click',e=>{if(e.target.closest('#langMenu [data-lang]'))setTimeout(drawBar,0)});
 return{paint,open,close,get ready(){return!!D},get box(){return box},get year(){return year},get covering(){return year!==null||plan}}})();
