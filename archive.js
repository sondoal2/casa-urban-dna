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
 const L=(ar,en)=>Locale.language==='ar'||Locale.language==='he'?ar:en;
 let D=null;const box=[1e9,1e9,-1e9,-1e9];
 (function wait(){if(!window.DNA?.ready||typeof undelta!=='function'){setTimeout(wait,700);return}
  fetch('data/rhamna_tracing.json?v=1').then(r=>r.ok?r.json():null).then(d=>{if(!d)return;const out={};
   for(const [k,lines] of Object.entries(d.layers)){out[k]=lines.map(e=>undelta(e,d.scale));for(const a of out[k])for(const [x,y] of a){if(x<box[0])box[0]=x;if(y<box[1])box[1]=y;if(x>box[2])box[2]=x;if(y>box[3])box[3]=y}}
   D=out;if(typeof render==='function')render();prepYears()}).catch(()=>{})})();
 const STYLE={now:['rgba(255,255,255,.82)',.7],old:['rgba(255,194,14,.9)',.7],gone:['rgba(255,194,14,.95)',.9]};
 let tracing=true;
 function paint(ctx){if(!D||!tracing||window.Ex13World||window.Ex13?.active||typeof screen!=='function')return;
  const b=currentBounds();if(b[0]>box[2]||b[2]<box[0]||b[1]>box[3]||b[3]<box[1])return;
  ctx.save();ctx.lineJoin=ctx.lineCap='round';ctx.setLineDash([]);
  const photo=year!==null;   // over a photograph the lines need a dark edge to stay readable
  const stroke=(lines,col,w)=>{ctx.beginPath();for(const a of lines)a.forEach((p,i)=>{const [x,y]=screen(p[0],p[1]);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});if(photo){ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=w+1.6;ctx.stroke()}ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()};
  if(view.s>=.3){const k=Math.min(1.4,Math.max(1,view.s));for(const key of ['old','gone','now'])if(D[key])stroke(D[key],STYLE[key][0],STYLE[key][1]*k)}
  if(D.edge)stroke(D.edge,'rgba(255,255,255,.95)',view.s>=.3?1.4:1.1);
  ctx.restore()}

 /* ---- record 2: the years ---- */
 let years=[],year=null,bar=null,kept=null;   // years: [{y, release, src}]; kept: the map's own streets/buildings switches while a photograph is shown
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
 function setYear(y){year=y;const S=window.Imagery?.state;if(!S)return;const v=years.find(v=>v.y===y);
  // over a photograph only her lines and the records stay: the map's streets and footprints step out (and come back with 'map' or ×)
  if(v){kept??={b:showBuildings,r:showRoads};showBuildings=false;showRoads=false;S.enabled=true;S.swipe=false;S.compare='mapping';S.left=v.src;S.opacity=1}else{S.enabled=false;if(kept){showBuildings=kept.b;showRoads=kept.r;kept=null}}
  Imagery.sync?.();drawBar();render()}
 function drawBar(){if(!bar)return;const ys=years.map(v=>`<button data-y="${v.y}" class="${year===v.y?'on':''}">${v.y}</button>`).join('');
  bar.innerHTML=`<span class="arT">${L('أرشيف الرحامنة','Er-Rhamna archive')}</span><div class="arRuler" dir="ltr"><button data-y="map" class="${year===null?'on':''}">${L('الخريطة','map')}</button>${ys}</div>`+
   `<label class="arTr"><input type="checkbox" ${tracing?'checked':''}> ${L('الرسم باليد','hand tracing')}</label><span class="arSrc" dir="ltr">${year===null?L('تراسينج الاستديو · 2 873 خط · 11.2026','studio tracing · 2 873 lines · 11.2026'):'Esri World Imagery Wayback · '+(years.find(v=>v.y===year)?.release||'')}</span><button class="arX" aria-label="close">×</button>`;
  bar.querySelectorAll('[data-y]').forEach(b=>b.onclick=()=>setYear(b.dataset.y==='map'?null:+b.dataset.y));
  bar.querySelector('.arTr input').onchange=e=>{tracing=e.target.checked;render()};bar.querySelector('.arX').onclick=close}
 function open(){if(!bar){bar=document.createElement('div');bar.id='archiveBar';document.body.appendChild(bar)}bar.hidden=false;drawBar()}
 function close(){if(bar)bar.hidden=true;if(year!==null){year=null;const S=window.Imagery?.state;if(S){S.enabled=false;Imagery.sync?.()}}if(kept){showBuildings=kept.b;showRoads=kept.r;kept=null}tracing=true;render()}
 // left / right step through the years while the ruler is open
 document.addEventListener('keydown',e=>{if(!bar||bar.hidden||e.target.closest?.('input,textarea,select'))return;const all=[null,...years.map(v=>v.y)],i=all.indexOf(year);
  if(e.key==='ArrowRight'){setYear(all[Math.min(all.length-1,i+1)]);e.preventDefault()}else if(e.key==='ArrowLeft'){setYear(all[Math.max(0,i-1)]);e.preventDefault()}});
 document.addEventListener('click',e=>{if(e.target.closest('#langMenu [data-lang]'))setTimeout(drawBar,0)});
 return{paint,open,close,get ready(){return!!D},get box(){return box},get year(){return year}}})();
