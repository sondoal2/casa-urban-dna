'use strict';
/* The film behind a door (28.11.2026, her call: "the film still needs work, move it to a button called Watch"). Nothing of it loads
   until "Watch" is pressed (on the cover, and in Explore): then a black page, one sentence, "play with sound", the film full screen
   (TWO CLOCKS, assets/film.mp4, the 30 MB web cut of 18.11) with a thin draggable time line at the foot. The film ends, or a wheel
   tick down / ArrowDown / Escape / "back", and the page fades back to wherever the viewer was. */
window.Film=(()=>{
 const L=(ar,en)=>Locale.language==='ar'||Locale.language==='he'?ar:en;
 let g=null,v=null,open=false;
 function build(){g=document.createElement('section');g.id='gate';g.setAttribute('aria-label','Film');
  g.innerHTML='<div class="gateIntro"><p class="gateText"></p><button class="gateEnter" type="button"></button></div>'+
   '<video class="gateFilm" playsinline preload="none"></video><div class="gateBar" role="slider" aria-label="Film time" tabindex="0"><i></i></div><button class="gateSkip" type="button"></button>';
  document.body.appendChild(g);v=g.querySelector('video');const bar=g.querySelector('.gateBar'),fill=bar.querySelector('i');
  g.querySelector('.gateEnter').onclick=()=>{g.classList.add('playing');if(!v.src)v.src='assets/film.mp4?v=2';v.currentTime=0;v.play().catch(()=>{v.muted=true;v.play().catch(()=>{})})};
  g.querySelector('.gateSkip').onclick=close;v.addEventListener('ended',close);
  v.addEventListener('timeupdate',()=>{if(v.duration)fill.style.width=(100*v.currentTime/v.duration)+'%'});
  let drag=false;const seek=e=>{const r=bar.getBoundingClientRect(),t=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));if(v.duration){v.currentTime=t*v.duration;fill.style.width=(100*t)+'%'}};
  bar.addEventListener('pointerdown',e=>{drag=true;bar.setPointerCapture(e.pointerId);seek(e)});bar.addEventListener('pointermove',e=>{if(drag)seek(e)});bar.addEventListener('pointerup',()=>drag=false);
  v.addEventListener('click',()=>{if(!g.classList.contains('playing'))return;v.paused?v.play():v.pause()});
  g.addEventListener('wheel',e=>{if(e.deltaY>8&&g.classList.contains('playing'))close()},{passive:true});
  window.addEventListener('keydown',e=>{if(!open)return;if(['ArrowDown','PageDown','Escape'].includes(e.key)){e.preventDefault();close()}else if(e.key===' '&&g.classList.contains('playing')){e.preventDefault();v.paused?v.play():v.pause()}e.stopPropagation()},true);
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
