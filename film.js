'use strict';
/* The film behind a door (28.11.2026, her call: "the film still needs work, move it to a button called Watch"). Nothing of it loads
   until "Watch" is pressed (on the cover, and in Explore): then a black page, one sentence, "play with sound", the film full screen
   (TWO CLOCKS, assets/film.mp4, the 30 MB web cut of 18.11) with a thin draggable time line at the foot. The film ends, or a wheel
   tick down / ArrowDown / Escape / "back", and the page fades back to wherever the viewer was. */
window.Film=(()=>{
 const L=(ar,en)=>Locale.L(ar,en);
 let g=null,v=null,open=false;
 function build(){g=document.createElement('section');g.id='gate';g.setAttribute('aria-label','Film');
  g.innerHTML='<div class="gateIntro"><p class="gateText"></p><button class="gateEnter" type="button"></button></div>'+
   '<video class="gateFilm" playsinline preload="none"></video><div class="gateBar" role="slider" aria-label="Film time" tabindex="0"><i></i></div><button class="gateSkip" type="button"></button>'+
   '<div class="gateCtl"><button type="button" data-fs="-10" aria-label="Back 10 s">−10</button><button type="button" data-fp aria-label="Play / pause">❚❚</button><button type="button" data-fs="10" aria-label="Forward 10 s">+10</button><span class="gateT" dir="ltr"></span></div>';
  document.body.appendChild(g);v=g.querySelector('video');const bar=g.querySelector('.gateBar'),fill=bar.querySelector('i');
  g.querySelector('.gateEnter').onclick=()=>{g.classList.add('playing');if(!v.src)v.src='assets/film.mp4?v=2';v.currentTime=0;v.play().catch(()=>{v.muted=true;v.play().catch(()=>{})})};
  /* 04.12 her notes: no black side gap (the film fills the screen), back/forward, minimal grey buttons that show on mouse move */
  const ctl=g.querySelector('.gateCtl'),pp=ctl.querySelector('[data-fp]'),tt=ctl.querySelector('.gateT'),mm=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;let idle=0;
  const wake=()=>{g.classList.add('awake');clearTimeout(idle);idle=setTimeout(()=>g.classList.remove('awake'),2200)};g.addEventListener('pointermove',wake);
  ctl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if(b.dataset.fs)v.currentTime=Math.max(0,Math.min(v.duration||0,v.currentTime+ +b.dataset.fs));else v.paused?v.play():v.pause();wake()});
  const sync=()=>{pp.textContent=v.paused?'▶':'❚❚';tt.textContent=v.duration?mm(v.currentTime)+' / '+mm(v.duration):''};['play','pause','timeupdate','loadedmetadata'].forEach(t=>v.addEventListener(t,sync));
  if(!document.getElementById('filmCss')){const st=document.createElement('style');st.id='filmCss';st.textContent=`#gate .gateFilm{object-fit:contain!important}
#gate .gateCtl{position:absolute;left:50%;bottom:30px;transform:translateX(-50%);display:flex;gap:6px;align-items:center;opacity:0;transition:opacity .35s;pointer-events:none}
#gate.playing.awake .gateCtl{opacity:1;pointer-events:auto}
#gate .gateCtl button{width:40px;height:40px;border-radius:50%;border:1px solid #6A6B6F;background:#16161699;color:#C9C9C4;font:400 12px 'Readex Pro',Arial,sans-serif;cursor:pointer}
#gate .gateCtl button:hover{color:#F3F3ED;border-color:#F3F3ED}
#gate .gateCtl .gateT{color:#8C8D91;font:400 11px 'Readex Pro',Arial,sans-serif;margin-left:8px;min-width:80px}`;document.head.appendChild(st)}
  g.querySelector('.gateSkip').onclick=close;v.addEventListener('ended',close);
  v.addEventListener('timeupdate',()=>{if(v.duration)fill.style.width=(100*v.currentTime/v.duration)+'%'});
  let drag=false;const seek=e=>{const r=bar.getBoundingClientRect(),t=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));if(v.duration){v.currentTime=t*v.duration;fill.style.width=(100*t)+'%'}};
  bar.addEventListener('pointerdown',e=>{drag=true;bar.setPointerCapture(e.pointerId);seek(e)});bar.addEventListener('pointermove',e=>{if(drag)seek(e)});bar.addEventListener('pointerup',()=>drag=false);
  v.addEventListener('click',()=>{if(!g.classList.contains('playing'))return;v.paused?v.play():v.pause()});
  g.addEventListener('wheel',e=>{if(e.deltaY>8&&g.classList.contains('playing'))close()},{passive:true});
  window.addEventListener('keydown',e=>{if(!open)return;if(['ArrowDown','PageDown','Escape'].includes(e.key)){e.preventDefault();close()}else if(e.key===' '&&g.classList.contains('playing')){e.preventDefault();v.paused?v.play():v.pause()}else if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&g.classList.contains('playing')){e.preventDefault();v.currentTime=Math.max(0,v.currentTime+(e.key==='ArrowRight'?10:-10))}e.stopPropagation()},true);
  text()}
 function text(){if(g){g.querySelector('.gateText').innerHTML=L('«ساعتان»: فيلم عن كاريان الرحامنة.<br>الأفضل مع سماعات.','TWO CLOCKS, a film on Karyan Er-Rhamna.<br>Best with headphones.');
   g.querySelector('.gateEnter').textContent=L('شغّل مع الصوت ▸','Play with sound ▸');g.querySelector('.gateSkip').textContent=L('رجوع ↓','back ↓')}
  const b=document.getElementById('watchFilm');if(b)b.textContent=L('شاهد ▸','Watch ▸');
  const m=document.querySelector('[data-film]');if(m)m.querySelector('span').textContent=L('شاهد الفيلم','Watch the film')}
 function openFilm(){if(!g)build();g.classList.remove('gone','playing');g.hidden=false;open=true;text()}
 function close(){if(!open)return;open=false;v.pause();g.classList.add('gone');setTimeout(()=>{if(!open){g.hidden=true;g.classList.remove('playing')}},900)}
 // the doors: on the cover beside "enter the atlas", and in Explore
 const foot=document.querySelector('#welcome');if(foot&&!document.getElementById('watchFilm')){const b=document.createElement('button');b.id='watchFilm';b.type='button';b.onclick=openFilm;foot.appendChild(b)}
 const menu=document.querySelector('.menuHome');if(menu&&!menu.querySelector('[data-film]')){const b=document.createElement('button');b.dataset.film='';b.innerHTML='<small>▸</small><span></span><em>↗</em>';b.onclick=()=>{if(typeof setMenu==='function')setMenu(false);openFilm()};menu.appendChild(b)}
 text();document.addEventListener('click',e=>{if(e.target.closest('#langMenu [data-lang]'))setTimeout(text,0)});
 return{open:openFilm,close}})();
