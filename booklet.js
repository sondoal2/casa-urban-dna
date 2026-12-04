'use strict';
/* The booklet as a printed object (28.11.2026, her call: "a button; 3D, with depth, shining as if really printed; behind it the map
   or Casa, blurred, black and white"). ERASED, the 2.1 booklet (20 x 20 cm, 36 pages; Desktop\booklet_yellow_v3.pdf of 28.11 16:09),
   pages rendered once to assets/booklet/pNN.jpg (1200 px, bleed trimmed; prep/booklet_pages.py). The map stays behind, blurred and
   grey; the book lies a little tilted, follows the mouse, its paper catches the light, its pages turn on the spine and the stack of
   paper grows on the side already read. Cover and first spreads are fetched once the map is in, the rest ahead of the reader.
   Door: "The booklet" in Explore. Keys: arrows / page keys / Home / End / Escape; click a page or swipe. */
window.Booklet=(()=>{
 const N=36,MAX=Math.floor(N/2),T=950,src=p=>`assets/booklet/p${String(p).padStart(2,'0')}.jpg?v=1`;
 const L=(ar,en)=>window.Locale?Locale.L(ar,en):ar;
 const cache={},want=p=>{if(!p||p<1||p>N||cache[p])return;const i=new Image();i.decoding='async';i.src=src(p);cache[p]=i};
 const left=k=>k>0?2*k:null,right=k=>2*k+1<=N?2*k+1:null;
 let v=null,book,halfL,halfR,cnt,s=0,isOpen=false,flip=null,tx=0,ty=0,cx=0,cy=0,raf=0,swiped=false;
 function face(el,p){const img=el.querySelector('img');if(p){if(img.dataset.p!==String(p)){img.src=src(p);img.dataset.p=p}el.hidden=false}else el.hidden=true}
 // the stack of paper on each side: thin alternating lines (the page edges) and a soft shadow on the table
 function stack(n,dir){const a=[];for(let i=1;i<=n;i++)a.push(`${(dir*i*.5).toFixed(2)}px ${(i*.8).toFixed(2)}px 0 ${i%2?'#dcdad4':'#b4b2ac'}`);
  a.push(`${(dir*(n+2)*.5).toFixed(1)}px ${(n*.8+14).toFixed(1)}px 26px rgba(0,0,0,.55)`,`0 2px 3px rgba(0,0,0,.35)`);return a.join(',')}
 function paint(){halfL.style.boxShadow=stack(Math.round(s*.6),-1);halfR.style.boxShadow=stack(Math.round((MAX-s)*.6),1);
  book.style.setProperty('--sx',s===0?'-25%':right(s)?'0%':'25%');const a=left(s),b=right(s);cnt.textContent=(a&&b?a+'–'+b:(a||b))+' / '+N;
  for(let k=s-1;k<=s+3;k++){want(left(k));want(right(k))}}
 function show(){face(halfL,left(s));face(halfR,right(s));paint()}
 function build(){v=document.createElement('section');v.id='bookView';v.hidden=true;v.setAttribute('role','dialog');v.setAttribute('aria-label','ERASED');
  const half=c=>`<div class="bkHalf ${c}"><img alt="" draggable="false"><i class="bkGut"></i><i class="bkSheen"></i></div>`;
  v.innerHTML=`<div class="bkStage"><div class="bkTilt"><div class="bkBook">${half('bkL')}${half('bkR')}</div></div></div>`+
   '<div class="bkBar" dir="ltr"><button class="bkPrev" type="button" aria-label="previous">‹</button><span class="bkN"></span><button class="bkNext" type="button" aria-label="next">›</button><button class="bkX" type="button" aria-label="close">×</button></div>';
  document.body.appendChild(v);book=v.querySelector('.bkBook');halfL=v.querySelector('.bkL');halfR=v.querySelector('.bkR');cnt=v.querySelector('.bkN');
  v.querySelector('.bkPrev').onclick=()=>go(-1);v.querySelector('.bkNext').onclick=()=>go(1);v.querySelector('.bkX').onclick=close;
  halfR.addEventListener('click',()=>{if(!swiped)go(1)});halfL.addEventListener('click',()=>{if(!swiped)go(-1)});
  v.addEventListener('click',e=>{if(!swiped&&(e.target===v||e.target.classList.contains('bkStage')))close()});
  v.addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5;if(!raf)raf=requestAnimationFrame(tilt)});
  let x0=null;v.addEventListener('pointerdown',e=>{swiped=false;x0=e.pointerType==='mouse'?null:e.clientX});
  v.addEventListener('pointerup',e=>{if(x0!=null&&Math.abs(e.clientX-x0)>40){swiped=true;go(e.clientX<x0?1:-1);setTimeout(()=>swiped=false,350)}x0=null});
  v.addEventListener('wheel',e=>e.preventDefault(),{passive:false});
  addEventListener('resize',size);addEventListener('keydown',key,true)}
 // the book follows the mouse a little; the light glides over the paper
 function tilt(){raf=0;cx+=(tx-cx)*.1;cy+=(ty-cy)*.1;const st=v.style;
  st.setProperty('--ry',(cx*10).toFixed(2)+'deg');st.setProperty('--rx',(16-cy*9).toFixed(2)+'deg');
  st.setProperty('--gx',(18+cx*64).toFixed(1)+'%');st.setProperty('--gx2',(68+cx*64).toFixed(1)+'%');st.setProperty('--px',(50+cx*120).toFixed(1)+'%');st.setProperty('--py',(42+cy*110).toFixed(1)+'%');
  if(Math.abs(tx-cx)>.0008||Math.abs(ty-cy)>.0008)raf=requestAnimationFrame(tilt)}
 function size(){if(v)v.style.setProperty('--P',Math.floor(Math.min(innerHeight*.68,innerWidth*.45))+'px')}
 // a page turns on the spine: the leaf carries the page it leaves on its front and the page it brings on its back
 function go(d){const t=s+d;if(!v||t<0||t>MAX)return;if(flip){flip.a.cancel();flip.land()}
  /* 04.12 her note «real page turn, more paper feel»: the leaf is a chain of 6 strips hinged to each other, so the paper bends
     while it turns (the free edge leads, then lags and lies flat); each strip shows its slice of the two pages. */
  const fwd=d>0,fp=fwd?right(s):left(s),bp=fwd?left(t):right(t),n=6,leaf=document.createElement('div');leaf.className='bkLeaf bkBend '+(fwd?'fwd':'back');
  const bg=(p,j)=>p?`background-image:url('${src(p)}');background-size:${n*100}% 100%;background-position:${(j/(n-1)*100).toFixed(2)}% 0`:'';
  let par=leaf;const segs=[];for(let i=0;i<n;i++){const sg=document.createElement('div');sg.className='bkSeg';
   sg.innerHTML=`<div class="bkFace bkFront" style="${bg(fp,fwd?i:n-1-i)}"${fp?'':' hidden'}><i class="bkShade"></i></div><div class="bkFace bkBackF" style="${bg(bp,fwd?n-1-i:i)}"><i class="bkShade"></i></div>`;
   par.appendChild(sg);segs.push(sg);par=sg}
  book.appendChild(leaf);
  if(fwd)face(halfR,right(t));else face(halfL,left(t));
  s=t;paint();
  const sg=fwd?-1:1,E='cubic-bezier(.45,.05,.25,1)';
  const a=segs[0].animate([{transform:'translateZ(1px) rotateY(0deg)'},{transform:`translateZ(1px) rotateY(${sg*90}deg)`,offset:.5},{transform:`translateZ(1px) rotateY(${sg*180}deg)`}],{duration:T,easing:E});
  segs.slice(1).forEach((el,i)=>{const k=1+i*.18;el.animate([{transform:'rotateY(0deg)'},{transform:`rotateY(${sg*14*k}deg)`,offset:.3},{transform:`rotateY(${sg*5*k}deg)`,offset:.6},{transform:`rotateY(${-sg*4*k}deg)`,offset:.85},{transform:'rotateY(0deg)'}],{duration:T,easing:E})});
  leaf.querySelectorAll('.bkFront .bkShade').forEach((e,i)=>e.animate([{opacity:0},{opacity:.35+i*.06,offset:.5},{opacity:.6}],{duration:T}));
  leaf.querySelectorAll('.bkBackF .bkShade').forEach((e,i)=>e.animate([{opacity:.6},{opacity:.35+i*.06,offset:.5},{opacity:0}],{duration:T}));
  if(!document.getElementById('bkBendCss')){const st=document.createElement('style');st.id='bkBendCss';st.textContent=`#bookView .bkBend{transform:none!important;width:50%}
#bookView .bkSeg{position:absolute;top:0;height:100%;width:${100/n}%;transform-style:preserve-3d}
#bookView .bkSeg .bkSeg{width:100%}
#bookView .bkBend.fwd>.bkSeg{left:0;transform-origin:0 50%}#bookView .bkBend.fwd .bkSeg .bkSeg{left:100%;transform-origin:0 50%}
#bookView .bkBend.back>.bkSeg{right:0;transform-origin:100% 50%}#bookView .bkBend.back .bkSeg .bkSeg{right:100%;transform-origin:100% 50%}
#bookView .bkSeg>.bkFace{background-color:#e9e7e1;outline:.5px solid transparent}
#bookView .bkBookPaper .bkHalf img{filter:contrast(1.02) brightness(1.01)}
#bookView .bkHalf::before{content:'';position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(to bottom,rgba(255,255,255,.04),rgba(0,0,0,.05)),repeating-linear-gradient(90deg,rgba(0,0,0,.012) 0 1px,rgba(255,255,255,0) 1px 3px)}`;document.head.appendChild(st)}
  const landL=left(t),landR=right(t),land=()=>{if(fwd)face(halfL,landL);else face(halfR,landR);leaf.remove();if(flip&&flip.a===a)flip=null};
  flip={a,land};a.onfinish=land}
 function jump(k){if(flip){flip.a.cancel();flip.land()}s=Math.max(0,Math.min(MAX,k));show()}
 function key(e){if(!isOpen)return;const k=e.key;
  if(k==='ArrowRight'||k==='PageDown'||k===' ')go(1);else if(k==='ArrowLeft'||k==='PageUp')go(-1);else if(k==='Home')jump(0);else if(k==='End')jump(MAX);else if(k==='Escape')close();else return;
  e.preventDefault();e.stopPropagation()}
 function openBook(){if(!v)build();size();v.hidden=false;v.classList.remove('gone');isOpen=true;show();
  v.querySelector('.bkStage').animate([{opacity:0,transform:'translateY(70px) scale(.94)'},{opacity:1,transform:'none'}],{duration:900,easing:'cubic-bezier(.2,.7,.2,1)'})}
 function close(){if(!isOpen)return;isOpen=false;v.classList.add('gone');setTimeout(()=>{if(!isOpen)v.hidden=true},520)}
 // the door, in Explore beside the film
 function text(){const m=document.querySelector('[data-book]');if(m)m.querySelector('span').textContent=L('الكتيب · ERASED','The booklet · ERASED')}
 const menu=document.querySelector('.menuHome');if(menu&&!menu.querySelector('[data-book]')){const b=document.createElement('button');b.dataset.book='';b.innerHTML='<small>▯▯</small><span></span><em>↗</em>';b.onclick=()=>{if(typeof setMenu==='function')setMenu(false);openBook()};menu.appendChild(b)}
 text();document.addEventListener('click',e=>{if(e.target.closest('#langMenu [data-lang]'))setTimeout(text,0)});
 // the cover and the first spreads come once the map is in, so the book opens at once
 (function wait(){if(!window.DNA?.ready){setTimeout(wait,1000);return}setTimeout(()=>(window.requestIdleCallback||setTimeout)(()=>{for(let p=1;p<=5;p++)want(p)},{timeout:8000}),9000)})();
 return{open:openBook,close,go,jump,get state(){return{s,open:isOpen}}}})();
