'use strict';
/* whyhere.js (08.12.2026, her decision): "Why here" is no longer a line of the KARYAN list. It is the title of the district sheet:
   a vertical yellow strip in the site's strip language, with its one sentence as bare text beside it, on the left. The district's
   analysis layers will hang under this title (each layer = one answer to the question). Shown only on the district sheet. */
window.WhyHere=(()=>{
 const L=(ar,en)=>Locale.L(ar,en);
 Locale.extendHe?.({'Why here?':'למה כאן?','174 karyans erased in Casablanca since 2015. This one, Er-Rhamna, is being erased now: "block 10" was served notice on 5.11.2026.':'174 קריאנים נמחקו בקזבלנקה מאז 2015. זה, ER-RHAMNA, נמחק עכשיו: "בלוק 10" קיבל צו ב-5.11.2026.'});
 const css=document.createElement('style');
 css.textContent=`#whyHere{position:fixed;left:26px;top:104px;z-index:40;display:flex;align-items:flex-start;gap:11px;direction:ltr;pointer-events:none}
#whyHere[hidden]{display:none}
#whyHere b{background:#FFC20E;color:#0A0A0A;writing-mode:vertical-rl;transform:rotate(180deg);font:700 11px/1 Arial,sans-serif;letter-spacing:.22em;text-transform:uppercase;padding:11px 5px;white-space:nowrap}
html[dir=rtl] #whyHere b{font:700 13px/1 'Noto Kufi Arabic','Readex Pro',Arial,sans-serif;letter-spacing:0;padding:11px 4px}
#whyHere p{margin:0;max-width:280px;color:#C9CACD;font:400 12.5px/1.75 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;text-shadow:0 0 3px #161616,0 0 6px #161616,0 0 10px #161616}
@media(max-width:760px){#whyHere{left:12px;top:92px}#whyHere p{max-width:200px;font-size:11.5px}}`;
 document.head.appendChild(css);
 let el=null,lang=null;
 const want=()=>window.District17?.state==='corner'&&!window.View3D?.active&&!window.Ex13?.active&&window.SecMenu?.level==='rh'&&window.SecMenu?.sub==='district'&&window.Plan2D?.level==='district';
 function sync(){const v=!!want();
  if(!el){if(!v)return;el=document.createElement('aside');el.id='whyHere';document.body.appendChild(el)}
  const l=document.documentElement.lang+document.documentElement.dir;
  if(v&&l!==lang){lang=l;el.innerHTML=`<b>${L('لماذا هنا؟','Why here?')}</b><p dir="auto">${L('174 كاريانًا مُحيت في كازا منذ 2015. هذا، الرحامنة، يُمحى الآن: «بلوك 10» أخذ إشعارًا في 5.11.2026.','174 karyans erased in Casablanca since 2015. This one, Er-Rhamna, is being erased now: "block 10" was served notice on 5.11.2026.')}</p>`}
  el.hidden=!v}
 if(typeof paint==='function'){const _p=paint;paint=function(){_p.apply(this,arguments);sync()}}
 addEventListener('resize',sync);addEventListener('casa:lang',()=>{lang=null;setTimeout(sync,0)});
 document.addEventListener('click',e=>{if(e.target.closest('#langMenu [data-lang]')){lang=null;setTimeout(sync,0)}else setTimeout(sync,400)});
 return{sync};
})();
