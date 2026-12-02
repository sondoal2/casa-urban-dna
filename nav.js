/* nav.js (01.12.2026, her list A6): two quiet buttons in the header, next to the language.
   ← / →  back to the base state from anywhere: closes the chapter, 3D, archive, film, booklet, compare,
          the windows and the aerial, then shows the whole map again (no reload, nothing to wait for).
   □      full screen (Fullscreen API) for showing the atlas to the jury; Esc or the same button leaves it. */
(()=>{
 const $=s=>document.querySelector(s),on=v=>typeof v==='function'?v():!!v;
 Locale.extend({'Back to the start':'رجوع للبداية','Full screen':'ملء الشاشة','Leave full screen':'الخروج من ملء الشاشة','City in 3D':'المدينة بالأبعاد الثلاثة'});
 Locale.extendHe({'Back to the start':'חזרה להתחלה','Full screen':'מסך מלא','Leave full screen':'יציאה ממסך מלא','City in 3D':'העיר בתלת־ממד'});
 const css=document.createElement('style');css.textContent=
  '.navBtn{background:#0A0A0A;color:#fff;border:0;width:34px;height:34px;padding:0;display:inline-grid;place-items:center;cursor:pointer;opacity:.78;transition:opacity .2s}'+
  '.navBtn:hover,.navBtn:focus-visible{opacity:1}.navBtn svg{width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:1.5}'+
  'html[dir=rtl] #navBack svg{transform:scaleX(-1)}.navBtn[hidden]{display:none}';
 document.head.appendChild(css);
 const back=document.createElement('button'),full=document.createElement('button');
 back.id='navBack';back.className='navBtn';back.title='Back to the start';back.setAttribute('aria-label','Back to the start');
 back.innerHTML='<svg viewBox="0 0 16 16"><path d="M10 3 5 8l5 5"/></svg>';
 full.id='navFull';full.className='navBtn';
 const ico=()=>{const f=!!document.fullscreenElement,t=f?'Leave full screen':'Full screen';full.title=t;full.setAttribute('aria-label',t);
  full.innerHTML=f?'<svg viewBox="0 0 16 16"><path d="M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4"/></svg>':'<svg viewBox="0 0 16 16"><path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4"/></svg>';
  full.removeAttribute('data-source-title');full.removeAttribute('data-source-aria-label');Locale.localize(full.parentElement||full)};
 const lang=$('#language');if(!lang)return;lang.before(back,full);ico();
 /* 3D (02.12.2026, her call): the 'Height / 3D' menu item is gone; this small button tilts the city in whatever chapter is open
    (Ex13.setTilt, exported by session D). Hidden outside a chapter, or until ex13.js exports it. */
 const d3=document.createElement('button');d3.id='nav3d';d3.className='navBtn';d3.style.font="600 11px/1 'Readex Pro',Arial,sans-serif";d3.title='City in 3D';d3.setAttribute('aria-label','City in 3D');d3.textContent='3D';d3.hidden=true;back.before(d3);
 const sync3d=()=>{const ok=!!(window.Ex13?.setTilt&&on(Ex13.active));d3.hidden=!ok;if(ok)d3.textContent=Ex13.tilt?'2D':'3D'};
 d3.onclick=()=>{t(()=>Ex13.setTilt(!Ex13.tilt));sync3d()};setInterval(sync3d,700);
 /* 02.12.2026: on a small screen a floating window (e.g. the demolition window) is pulled back inside the viewport */
 const fitWins=()=>{for(const w of document.querySelectorAll('#windowStage .win')){const r=w.getBoundingClientRect();if(!r.width)continue;if(r.width>innerWidth-12)w.style.width=(innerWidth-12)+'px';const r2=w.getBoundingClientRect();if(r2.right>innerWidth-6)w.style.left=Math.max(6,innerWidth-r2.width-6)+'px';if(r2.left<6)w.style.left='6px'}};addEventListener('resize',fitWins);setInterval(fitWins,800);
 if(!document.fullscreenEnabled)full.hidden=true;
 full.onclick=()=>{document.fullscreenElement?document.exitFullscreen().catch(()=>{}):document.documentElement.requestFullscreen().catch(()=>{})};
 document.addEventListener('fullscreenchange',ico);
 const t=(f)=>{try{f()}catch(e){}};
 back.onclick=()=>{
  t(()=>window.Film?.close?.());t(()=>window.Booklet?.close?.());
  t(()=>{if(window.View3D&&on(View3D.active))View3D.close()});
  t(()=>{if(window.YearCompare&&on(YearCompare.active))YearCompare.close()});
  t(()=>window.Archive?.close?.());
  t(()=>{if(window.Ex13&&on(Ex13.active))Ex13.close()});
  t(()=>{const S=Imagery.state;if(S.enabled||S.plans){S.enabled=false;S.swipe=false;S.plans=false;Imagery.sync?.()}});
  document.querySelectorAll('#windowStage [data-winaction="close"]').forEach(b=>t(()=>b.click()));
  t(()=>window.Search?.clear?.());t(()=>window.Atlas?.menuReset?.());t(()=>fit());
 };
})();
