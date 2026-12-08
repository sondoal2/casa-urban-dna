'use strict';
/* plan2d.js (04.12.2026, her decisions on the story and the critique): at the karyan levels the sheets are the frames (data/frames.json).
   The level you are on is a thin white rectangle; the next level in is THE yellow square, the only yellow of the plan, and a press on it
   goes in (district 1:10 000 -> karyan 1:2 000 -> 1:1 000 -> 1:250). The Beier chip and the tracing checkbox leave (the levels line, the
   step strip and the menu are the controls); at 1:250 the Beier blocks step out. One line at the foot: scale · N · the sources of the level
   (critique point 7: scale, north and source on every screen). Own canvas over the map, painted after every map paint. */
window.Plan2D=(()=>{
 const L=(ar,en)=>Locale.L(ar,en),YEL='#FFC20E';
 const ORDER=['district','karyan','s1000','s250'];
 const NAME={district:['المقاطعة','district','1:10 000'],karyan:['الكاريان','karyan','1:2 000'],s1000:['من يقرّر؟','who decides?','1:1 000'],s250:['عن قرب','close up','1:250']};
 const SRC={district:['OSM © المساهمون · Microsoft / GlobalBuildingAtlas · مسحنا 2015–2026','OSM © contributors · Microsoft / GlobalBuildingAtlas · our survey 2015–2026'],
  karyan:['تراسينج الاستديو 11.2026 · بيير 2019 شكل 5-6 · OSM','studio tracing 11.2026 · Beier 2019 Fig. 5-6 · OSM'],
  s1000:['تراسينج الاستديو 11.2026 · بيير 2019 · مخطط التهيئة 2015 (AUC) · OSM','studio tracing 11.2026 · Beier 2019 · plan d\'aménagement 2015 (AUC) · OSM'],
  s250:['تراسينج الاستديو 11.2026 · KARYAN -PLAN.3dm · مخطط التهيئة 2015 (AUC)','studio tracing 11.2026 · KARYAN -PLAN.3dm · plan d\'aménagement 2015 (AUC)']};
 let level=null,cv=null,cx=null,clT=null,pd=null;
 const css=document.createElement('style');css.textContent=`
#beierChip,#archiveBar .arTr{display:none!important}
#plan2dCanvas{position:fixed;inset:0;width:100vw;height:100vh;z-index:4;pointer-events:none}
#mapReadout #srcLine{color:#8C8D91}
#mapReadout #srcLine:empty{display:none}`;document.head.appendChild(css);
 const frames=()=>window.Scales?.frames||null;
 const bbox=k=>{const a=frames()?.[k]?.atlas;if(!a)return null;const xs=a.map(p=>p[0]),ys=a.map(p=>p[1]);return[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]};
 const fitS=b=>.92*Math.min(innerWidth/(b[2]-b[0]),innerHeight/(b[3]-b[1]));
 const active=()=>window.District17?.state==='corner'&&!window.Ex13?.active&&!window.Ex13World&&!window.View3D?.active&&!window.YearCompare?.active&&typeof view!=='undefined'&&typeof screen==='function'&&typeof currentBounds==='function';
 // the level = the sheet whose fitted scale is nearest to the view's, among the sheets on screen; out past the district: none
 function detect(){if(!frames())return null;const b=currentBounds();let best=null,bd=1e9;
  for(const k of ORDER){const f=bbox(k);if(!f)continue;if(f[0]>b[2]||f[2]<b[0]||f[1]>b[3]||f[3]<b[1])continue;const d=Math.abs(Math.log(view.s/fitS(f)));if(d<bd){bd=d;best=k}}
  if(best==='district'&&view.s<fitS(bbox('district'))*.45)return null;return best}
 const pts=k=>frames()[k].atlas.map(p=>screen(p[0],p[1]));
 function poly(a){cx.beginPath();a.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.closePath()}
 function set(k){if(k===level)return;level=k;
  const r=document.getElementById('mapReadout');if(r){let s=document.getElementById('srcLine');if(!s){s=document.createElement('span');s.id='srcLine';r.appendChild(s)}s.textContent=k?L(...SRC[k]):''}
  if(window.Beier&&Beier.on!==(k!=='s250'))setTimeout(()=>{Beier.on=k!=='s250'},0)}
 function draw(){const on=active();const k=on?detect():null;set(k);
  if(!cv){if(!k)return;cv=document.createElement('canvas');cv.id='plan2dCanvas';document.body.appendChild(cv);cx=cv.getContext('2d')}
  cv.style.display=k?'block':'none';if(!k)return;
  const d=Math.min(devicePixelRatio||1,1.5),Wd=innerWidth,Hd=innerHeight;if(cv.width!==Math.round(Wd*d)||cv.height!==Math.round(Hd*d)){cv.width=Math.round(Wd*d);cv.height=Math.round(Hd*d)}
  cx.setTransform(d,0,0,d,0,0);cx.clearRect(0,0,Wd,Hd);cx.lineJoin='miter';cx.setLineDash([]);
  poly(pts(k));cx.strokeStyle='rgba(243,243,237,.5)';cx.lineWidth=1;cx.stroke();
  const next=ORDER[ORDER.indexOf(k)+1];if(!next)return;const a=pts(next);
  poly(a);cx.strokeStyle='rgba(0,0,0,.65)';cx.lineWidth=4.5;cx.stroke();cx.strokeStyle='#F3F3ED';cx.lineWidth=1.2;cx.stroke();/* 08.12 (3rd) her call: the yellow is for what is being erased only; the next sheet's square is white */if(document.body.classList.contains('kynR'))return;
  // its name and scale at its highest corner, so the square reads as a door
  const top=a.reduce((m,p)=>p[1]<m[1]?p:m,a[0]),rtl=document.documentElement.dir==='rtl',t=L(NAME[next][0],NAME[next][1])+' · '+NAME[next][2];
  cx.font=`500 11px 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif`;cx.textAlign=rtl?'right':'left';cx.textBaseline='bottom';cx.lineWidth=3;cx.strokeStyle='rgba(10,10,10,.9)';cx.strokeText(t,top[0],top[1]-4);cx.fillStyle='#F3F3ED';cx.fillText(t,top[0],top[1]-4)}
 if(typeof paint==='function'){const _p=paint;paint=function(){_p.apply(this,arguments);try{draw()}catch(e){}}}
 addEventListener('resize',()=>{try{draw()}catch(e){}});
 document.addEventListener('click',e=>{if(e.target.closest('#langMenu [data-lang]'))setTimeout(()=>{const k=level;level=null;set(k);draw()},0)});
 // a press inside the yellow square goes into that sheet (the scale strip's own button, so the levels line follows)
 const map=document.getElementById('map');
 const inside=(a,x,y)=>{let c=false;for(let i=0,j=a.length-1;i<a.length;j=i++){const p=a[i],q=a[j];if((p[1]>y)!==(q[1]>y)&&x<(q[0]-p[0])*(y-p[1])/(q[1]-p[1])+p[0])c=!c}return c};
 // taken before the map's own pointerup (document, capture): the map's drag is ended here, so no site or footprint under the square is picked
 let swallow=false;
 document.addEventListener('pointerup',e=>{if(!map||e.target!==map||!level||!active()||typeof drag==='undefined'||!drag||drag.moved)return;const next=ORDER[ORDER.indexOf(level)+1];if(!next||!frames())return;
  if(!inside(pts(next),e.clientX,e.clientY))return;drag=null;map.style.cursor='grab';e.stopImmediatePropagation();swallow=true;setTimeout(()=>{swallow=false},400);
  if(!(window.SecMenu?.goLevel?.(next))){window.Scales?.go(next);clearTimeout(clT);clT=setTimeout(()=>{try{window.Search?.clear()}catch(x){}},2450)}},true);
 document.addEventListener('click',e=>{if(swallow&&e.target===map){e.stopImmediatePropagation();e.preventDefault()}},true);
 // after a flight to a sheet the search's dashed landing ring and label leave: the frames are drawn here
 document.addEventListener('click',e=>{const b=e.target.closest?.('#scaleLadder [data-k]');if(!b)return;clearTimeout(clT);clT=setTimeout(()=>{try{window.Search?.clear()}catch(x){}},(b.dataset.k==='casa'?1400:2200)+200)});
 return{get level(){return level},draw};
})();
