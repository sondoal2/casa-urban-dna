'use strict';
/* The entry (28.11.2026, her idea after AAU Anastas): a black page, one sentence, "enter with sound"; the film plays full screen
   (TWO CLOCKS, assets/film.mp4, the 30 MB web cut of 18.11); a thin line at the foot is its time and can be dragged. When the film
   ends, or on a wheel tick down / ArrowDown / Escape / "skip", the black page fades and the CASA DNA cover is underneath; the atlas
   has been loading behind it all along. ?nofilm in the address skips it (for work sessions). */
(()=>{
 const L=(ar,en)=>Locale.language==='ar'||Locale.language==='he'?ar:en;
 if(/[?&]nofilm\b/.test(location.search))return;
 const g=document.createElement('section');g.id='gate';g.setAttribute('aria-label','Film');
 g.innerHTML='<div class="gateIntro"><p class="gateText"></p><button class="gateEnter" type="button"></button></div>'+
  '<video class="gateFilm" src="assets/film.mp4?v=1" playsinline preload="auto"></video>'+
  '<div class="gateBar" role="slider" aria-label="Film time" tabindex="0"><i></i></div><button class="gateSkip" type="button"></button>';
 document.body.appendChild(g);
 const v=g.querySelector('video'),bar=g.querySelector('.gateBar'),fill=bar.querySelector('i'),enter=g.querySelector('.gateEnter'),skip=g.querySelector('.gateSkip');
 const text=()=>{g.querySelector('.gateText').innerHTML=L('فيلم وأطلس عن الدار البيضاء والأحياء اللي تمحيها.<br>الأفضل مع سماعات.','A film and an atlas of Casablanca and the districts it erases.<br>Best with headphones.');
  enter.textContent=L('ادخلي مع الصوت ↗','Enter with sound ↗');skip.textContent=L('تخطّي الفيلم ↓','skip the film ↓')};text();
 let open=true;
 const close=()=>{if(!open)return;open=false;v.pause();g.classList.add('gone');setTimeout(()=>{v.removeAttribute('src');v.load();g.remove()},900)};
 enter.onclick=()=>{g.classList.add('playing');v.currentTime=0;v.play().catch(()=>{v.muted=true;v.play().catch(()=>{})})};
 skip.onclick=close;v.addEventListener('ended',close);
 v.addEventListener('timeupdate',()=>{if(v.duration)fill.style.width=(100*v.currentTime/v.duration)+'%'});
 // the time line: click or drag to move in the film
 let drag=false;const seek=e=>{const r=bar.getBoundingClientRect(),t=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));if(v.duration){v.currentTime=t*v.duration;fill.style.width=(100*t)+'%'}};
 bar.addEventListener('pointerdown',e=>{drag=true;bar.setPointerCapture(e.pointerId);seek(e)});bar.addEventListener('pointermove',e=>{if(drag)seek(e)});bar.addEventListener('pointerup',()=>drag=false);
 v.addEventListener('click',()=>{if(!g.classList.contains('playing'))return;v.paused?v.play():v.pause()});
 // leaving: a wheel tick down or the down keys; nothing behind the black page reacts while it is open
 g.addEventListener('wheel',e=>{if(e.deltaY>8&&g.classList.contains('playing'))close()},{passive:true});
 window.addEventListener('keydown',e=>{if(!open)return;if(['ArrowDown','PageDown','Escape'].includes(e.key)){e.preventDefault();close()}else if(e.key===' '&&g.classList.contains('playing')){e.preventDefault();v.paused?v.play():v.pause()}e.stopPropagation()},true);
 document.addEventListener('click',e=>{if(e.target.closest('#langMenu [data-lang]'))setTimeout(text,0)});
})();
