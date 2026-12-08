'use strict';
/* The five scales of the atlas (28.11.2026, her list): Casablanca · the district 1:10 000 · the karyan 1:2 000 · the interest groups 1:1 000 ·
   1:250. A strip at the foot, left: one word per scale; a click flies to that sheet's frame (data/frames.json, written by prep/scene3d.py)
   and draws its edge. The frames are the sheets themselves, turned with the plan frame. */
window.Scales=(()=>{
 const L=(ar,en)=>Locale.L(ar,en);
 const NAMES={casa:['كازا','Casa','1:40 000'],district:['المقاطعة','district','1:10 000'],karyan:['الكاريان','karyan','1:2 000'],s1000:['المصالح','interests','1:1 000'],s250:['الشارع','boulevard','1:250']};/* 1:250 back (her call 04.12.2026): her frame in KARYAN -PLAN, inside the 1:1000 sheet at the boulevard */
 let F=null,el=null,on=null;
 fetch('data/frames.json?v=3').then(r=>r.ok?r.json():null).then(d=>{F=d?.frames||null;draw()}).catch(()=>{});
 function go(k){const f=F?.[k];if(!f||!window.Search?.fly)return;/* 08.12 (3rd): inside KARYAN the karyan sheet lands by its own straight zoom (whyhere.js) */if(window.WhyHere?.takes?.(k)){on=k;draw();return}const a=f.atlas,xs=a.map(p=>p[0]),ys=a.map(p=>p[1]);on=k;draw();
  Search.fly({ar:NAMES[k][0]+' · '+NAMES[k][2],en:NAMES[k][1]+' · '+NAMES[k][2],kind:'frame',b:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],geo:{rings:[[...a,a[0]]]}},{fit:.92,T:k==='casa'?1400:2200})}
 function draw(){if(!F)return;if(!el){el=document.createElement('nav');el.id='scaleLadder';el.setAttribute('aria-label','Scales');document.body.appendChild(el)}
  el.innerHTML=Object.keys(NAMES).filter(k=>F[k]).map(k=>`<button data-k="${k}" class="${on===k?'on':''}"><b>${L(NAMES[k][0],NAMES[k][1])}</b><small dir="ltr">${NAMES[k][2]}</small></button>`).join('');
  el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>go(b.dataset.k))}
 document.addEventListener('click',e=>{if(e.target.closest('#langMenu [data-lang]'))setTimeout(draw,0)});
 return{go,get frames(){return F}}})();
