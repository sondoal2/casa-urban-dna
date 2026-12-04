'use strict';
/* sheets.js (04.12.2026, her order «الموقع محتاج شغل الكاريان يعلق» → «اللوحات بدون المقاطعة»): the drawn sheets hang in the walk.
   At the karyan levels (1:2 000, 1:1 000, 1:250) the step strip carries «اللوحة»: the plan opens over the map as paper (vector; the wheel
   zooms, a drag pans, a double-click fits), its section A-A under it at the plan's width; × or Escape returns to the walk.
   Files: sheets/plan-<level>.svg and sheets/section-<level>.svg, fixed names and no ?v=, so she replaces them with her finished sheets
   (VectorCraft → SVG) and the service worker refreshes them on the next visit. Preloaded when the page is idle, so the door opens at once. */
window.Sheets=(()=>{
 const FILES={karyan:['plan-karyan-1-2000','section-karyan-1-2000'],s1000:['plan-1-1000','section-1-1000'],s250:['plan-1-250','section-1-250']};
 const NAME={karyan:['الكاريان · 1:2 000','karyan · 1:2 000','הקריאן · 1:2 000'],s1000:['من يقرّر؟ · 1:1 000','who decides? · 1:1 000','מי מחליט? · 1:1 000'],s250:['عن قرب · 1:250','close up · 1:250','מקרוב · 1:250']};
 const T=(a,e,h)=>{const l=window.Locale?Locale.language:'ar';return l==='ar'?a:l==='he'?(h||e):e};
 const GAP=14;
 const cache={};
 const load=f=>cache[f]||(cache[f]=fetch('sheets/'+f+'.svg').then(r=>r.ok?r.text():Promise.reject(r.status)).catch(e=>{delete cache[f];throw e}));
 const preload=()=>{for(const k in FILES)FILES[k].forEach(f=>load(f).catch(()=>{}))};
 addEventListener('load',()=>{(window.requestIdleCallback||(f=>setTimeout(f,3000)))(preload,{timeout:8000})});
 const css=document.createElement('style');css.textContent=`
#sheetView{position:fixed;inset:0;z-index:230;background:rgba(10,10,10,.96);color:#F3F3ED;font:400 12px/1.5 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;touch-action:none;user-select:none}
#sheetView[hidden]{display:none}
#sheetView .svBar{position:absolute;top:0;left:0;right:0;height:42px;display:flex;align-items:center;gap:14px;padding:0 16px;z-index:2;pointer-events:none}
#sheetView .svBar>*{pointer-events:auto}
#sheetView .svName{font-weight:600;font-size:13px;color:#F3F3ED}
#sheetView .svHint{color:#8C8D91;font-size:11px}
#sheetView .svX{margin-inline-start:auto;background:transparent;border:0;color:#A6A7AB;font:400 22px/1 Arial,sans-serif;cursor:pointer;padding:4px 8px}
#sheetView .svX:hover{color:#F3F3ED}
#sheetView .svStage{position:absolute;inset:0;overflow:hidden;cursor:grab}
#sheetView .svStage.drag{cursor:grabbing}
#sheetView .svPaper{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform;direction:ltr}
#sheetView .svPlan,#sheetView .svSec{background:#fff;box-shadow:0 0 0 1px #000,0 10px 40px rgba(0,0,0,.6)}
#sheetView .svSec{margin-top:${GAP}px}
#sheetView .svSec[hidden]{display:none}
#sheetView svg{display:block}
#sheetView .svLoad{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);color:#8C8D91}
#sheetView .svLoad[hidden]{display:none}
#rhNext .rsheet{color:#F3F3ED;text-decoration:underline;text-underline-offset:3px;text-decoration-color:#6E6E6A}
#rhNext .rsheet:hover{color:#FFC20E}`;
 document.head.appendChild(css);
 let el=null,stage=null,paper=null,plan=null,sec=null,nameEl=null,hint=null,loadEl=null,level=null,W=0,H=0,s0=1,st={s:1,x:0,y:0},drag=null;
 function build(){
  el=document.createElement('div');el.id='sheetView';el.hidden=true;
  el.innerHTML=`<div class="svBar"><b class="svName"></b><span class="svHint"></span><button class="svX" type="button" aria-label="close">×</button></div><div class="svStage"><div class="svPaper"><div class="svPlan"></div><div class="svSec"></div></div><div class="svLoad" hidden></div></div>`;
  document.body.appendChild(el);
  stage=el.querySelector('.svStage');paper=el.querySelector('.svPaper');plan=el.querySelector('.svPlan');sec=el.querySelector('.svSec');nameEl=el.querySelector('.svName');hint=el.querySelector('.svHint');loadEl=el.querySelector('.svLoad');
  el.querySelector('.svX').onclick=e=>{e.stopPropagation();close()};
  stage.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();zoomAt(Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.0016),e.clientX,e.clientY)},{passive:false});
  stage.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.stopPropagation();stage.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,px:st.x,py:st.y};stage.classList.add('drag')});
  stage.addEventListener('pointermove',e=>{if(!drag)return;st.x=drag.px+(e.clientX-drag.x);st.y=drag.py+(e.clientY-drag.y);apply()});
  const up=()=>{if(!drag)return;drag=null;stage.classList.remove('drag')};
  stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
  stage.addEventListener('dblclick',e=>{e.stopPropagation();fit()});
  ['click','pointerdown','pointerup','keydown'].forEach(t=>el.addEventListener(t,e=>e.stopPropagation()));
  addEventListener('keydown',e=>{if(el&&!el.hidden&&e.key==='Escape'){e.stopImmediatePropagation();close()}},true);
  addEventListener('resize',()=>{if(el&&!el.hidden&&W)fit()});
  addEventListener('casa:lang',label);
 }
 const dims=text=>{const m=text.match(/viewBox="([\d.\s,-]+)"/);const v=m?m[1].trim().split(/[\s,]+/).map(Number):[0,0,800,600];return[v[2],v[3]]};
 function put(box,text,w,h){box.innerHTML=text.replace(/<\?xml[^>]*\?>/,'');const s=box.querySelector('svg');if(s){s.setAttribute('width',w);s.setAttribute('height',h);s.style.width=w+'px';s.style.height=h+'px'}return s}
 async function show(k){
  const [pf,sf]=FILES[k];let pt,stx;
  try{[pt,stx]=await Promise.all([load(pf),load(sf).catch(()=>null)])}
  catch(e){if(level!==k)return;plan.innerHTML='';sec.innerHTML='';sec.hidden=true;loadEl.textContent=T('اللوحة غير موجودة بعد','the sheet is not there yet','הגיליון עדיין לא קיים');loadEl.hidden=false;return}
  if(level!==k)return;
  loadEl.hidden=true;
  const [w,h]=dims(pt);put(plan,pt,w,h);W=w;H=h;
  if(stx){const [ws,hs]=dims(stx),sh=hs*w/ws;put(sec,stx,w,sh);sec.hidden=false;H=h+GAP+sh}else{sec.innerHTML='';sec.hidden=true}
  fit();
 }
 function fit(){const top=46,pad=20;s0=Math.min((innerWidth-2*pad)/W,(innerHeight-top-pad)/H);st={s:s0,x:(innerWidth-W*s0)/2,y:top+(innerHeight-top-pad-H*s0)/2};apply()}
 function zoomAt(f,cx,cy){const s=Math.max(s0*.5,Math.min(s0*60,st.s*f));f=s/st.s;st.x=cx-(cx-st.x)*f;st.y=cy-(cy-st.y)*f;st.s=s;apply()}
 function apply(){paper.style.transform=`translate(${st.x}px,${st.y}px) scale(${st.s})`}
 function label(){if(!el||!level)return;nameEl.textContent=T(...NAME[level]);
  hint.textContent=T('المقطع A–A تحت المخطط · العجلة تكبّر · نقرتان تعيد · Esc يغلق','section A–A under the plan · wheel zooms · double-click resets · Esc closes','חתך A–A מתחת לתכנית · גלגלת מגדילה · לחיצה כפולה מאפסת · Esc סוגר')}
 function open(k){if(!FILES[k])return false;if(!el)build();level=k;el.hidden=false;plan.innerHTML='';sec.innerHTML='';sec.hidden=true;W=H=0;paper.style.transform='';loadEl.textContent='…';loadEl.hidden=false;label();show(k);return true}
 function close(){if(!el||el.hidden)return;el.hidden=true;level=null;plan.innerHTML='';sec.innerHTML=''}
 document.addEventListener('click',e=>{const b=e.target.closest?.('#rhNext .rsheet');if(!b)return;e.stopPropagation();open(b.dataset.sheet)});
 return{open,close,preload,get level(){return level},get on(){return !!el&&!el.hidden}};
})();
