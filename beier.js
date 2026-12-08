'use strict';
/* Beier layer (04.12.2026, her order: "Beier layer first"; the author gave his permission).
   Raffael Beier 2019, From the City to the Desert (PhD thesis), Figure 5-6 "Map of Er-Rhamna showing blocks, mosques and markets",
   cartography Torben Dedring. prep/beier_fig56.py reads the figure (blocks 9-15 between its borders, mosques, markets, agricultural
   areas) and fits it on HER plan by 5 mosques of her Rhino file (residual 2-6 m) -> data/beier.json.
   Drawn on its own canvas after every map paint, only near Er-Rhamna; a chip bottom-left turns it on / off.
   Language: white lines and words (fast to read, no stock icons); yellow only for block 10, the one being erased now
   (the residents were told on 5.11.2026 to leave within 15 days: Al3omk). */
window.Beier=(()=>{
 const L=(ar,en)=>Locale.L(ar,en),YEL='#FFC20E';
 let D=null,on=true,cv=null,cx=null,chip=null;
 /* 08.12.2026 her note on the live site: the blocks as in her traced plan, a frame and that is all. Beier's borders, market and farming
    patches sit 2-6 m off her lines, so they are not drawn (FRAME_ONLY); the block numbers stay, and block 10, the one being erased. Nothing is deleted. */
 const FRAME_ONLY=true;
 /* 08.12 (3rd): inside KARYAN the drawing is turned 33.3 deg (whyhere.js turns the canvases); words and marks are drawn turned back, so they stand upright */
 const UP=()=>document.body.classList.contains('kynR')?-33.3*Math.PI/180:0;
 Locale.extendHe?.({'block':'בלוק','farming':'חקלאות','market':'שוק','being erased · notice 5.11.2026':'נמחק עכשיו · הודעה 5.11.2026','Karyan blocks · Beier 2017':'בלוקים של הקריאן · באייר 2017'});
 fetch('data/beier.json?v=1').then(r=>r.ok?r.json():null).then(d=>{if(!d)return;D=d;
  const xs=d.blocks.flatMap(b=>b.ring.map(p=>p[0])),ys=d.blocks.flatMap(b=>b.ring.map(p=>p[1]));D.box=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
  for(const b of d.blocks){let a=0,x=0,y=0;const r=b.ring;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length],c=p[0]*q[1]-q[0]*p[1];a+=c;x+=(p[0]+q[0])*c;y+=(p[1]+q[1])*c}b.ha=Math.abs(a/2)/1e4;b.c=[x/(3*a),y/(3*a)]}
  if(typeof render==='function')render()}).catch(()=>{});
 const vis=()=>{if(!D||typeof view==='undefined'||view.s<.22||(document.getElementById('view3d')?.classList.contains('on')&&!document.body.classList.contains('kynS')))return false;
  const [x0,y0]=screen(D.box[0],D.box[3]),[x1,y1]=screen(D.box[2],D.box[1]);return x1>0&&x0<innerWidth&&y1>0&&y0<innerHeight};
 function syncChip(v){if(!chip){chip=document.createElement('button');chip.id='beierChip';chip.type='button';document.body.appendChild(chip);
   chip.addEventListener('click',()=>{on=!on;syncChip(true);render()})}
  chip.hidden=!v;if(!v)return;chip.classList.toggle('on',on);
  chip.innerHTML=`<i></i>${L('بلوكات الكاريان · بيير 2017','Karyan blocks · Beier 2017')}`}
 function draw(){const v=vis();syncChip(v);const a=v&&on;
  if(!cv){if(!a)return;cv=document.createElement('canvas');cv.id='beierCanvas';document.body.appendChild(cv);cx=cv.getContext('2d')}
  cv.style.display=a?'block':'none';if(!a)return;
  const d=Math.min(devicePixelRatio||1,1.5),Wd=innerWidth,Hd=innerHeight;if(cv.width!==Math.round(Wd*d)||cv.height!==Math.round(Hd*d)){cv.width=Math.round(Wd*d);cv.height=Math.round(Hd*d)}
  cx.setTransform(d,0,0,d,0,0);cx.clearRect(0,0,Wd,Hd);
  const ring=r=>{r.forEach((p,i)=>{const q=screen(p[0],p[1]);i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1])});cx.closePath()};
  const s=view.s,lw=Math.max(1.2,Math.min(3,s*1.4)),fs=Math.max(10,Math.min(15,8+s*5));
  // agricultural land: flat grey; markets: white veil; both named in words
  if(!FRAME_ONLY){cx.beginPath();for(const r of D.agri)ring(r);cx.fillStyle='rgba(150,150,145,.45)';cx.fill();
  cx.beginPath();for(const r of D.markets)ring(r);cx.fillStyle='rgba(243,243,237,.32)';cx.fill();cx.strokeStyle='rgba(243,243,237,.9)';cx.lineWidth=1;cx.stroke()}
  // block borders: white; block 10 (being erased now) yellow
  for(const b of D.blocks){if(FRAME_ONLY&&b.n!==10)continue;cx.beginPath();ring(b.ring);if(b.n===10){cx.fillStyle='rgba(255,194,14,.16)';cx.fill()}cx.strokeStyle=b.n===10?YEL:'rgba(243,243,237,.85)';cx.lineWidth=b.n===10?lw*1.3:lw;cx.setLineDash(b.n===10?[]:[lw*4,lw*2.5]);cx.stroke()}
  cx.setLineDash([]);
  // mosques: a small dome on a base, so it reads as a mosque at a glance
  const ms=Math.max(4,Math.min(8,s*3.2));
  for(const m of D.mosques){const [x0,y0]=screen(m[0],m[1]),x=0,y=0;cx.save();cx.translate(x0,y0);cx.rotate(UP());cx.beginPath();cx.rect(x-ms,y-ms*.15,ms*2,ms*1.1);cx.moveTo(x+ms*.8,y-ms*.15);cx.arc(x,y-ms*.15,ms*.8,0,Math.PI,true);cx.closePath();
   cx.fillStyle='#f3f3ed';cx.fill();cx.lineWidth=2;cx.strokeStyle='#161616';cx.stroke();cx.fill();cx.restore()}
  // words
  const label=(t,x,y,f,c,dy=0)=>{cx.save();cx.translate(x,y);cx.rotate(UP());cx.font=f;cx.textAlign='center';cx.textBaseline='middle';cx.lineWidth=3.5;cx.strokeStyle='rgba(16,16,16,.9)';cx.strokeText(t,0,dy);cx.fillStyle=c;cx.fillText(t,0,dy);cx.restore()};
  for(const b of D.blocks){const [x,y]=screen(b.c[0],b.c[1]);if(b.ha<.5&&s<.9)continue;
   label(`${L('بلوك','block')} ${b.n}`,x,y,`600 ${fs+2}px 'Readex Pro','Noto Kufi Arabic',Arial`,b.n===10?YEL:'#f3f3ed');
   if(b.n===10)label(L('عم ينهدم · إشعار 5.11.2026','being erased · notice 5.11.2026'),x,y,`500 ${fs-1}px 'Readex Pro','Noto Kufi Arabic',Arial`,YEL,fs+4)}
  const cen=r=>{let x=0,y=0;for(const p of r){x+=p[0];y+=p[1]}return[x/r.length,y/r.length]};
  if(s>.35&&!FRAME_ONLY){for(const r of D.markets){const [x,y]=screen(...cen(r));label(L('سوق','market'),x,y,`500 ${fs-1}px 'Readex Pro','Noto Kufi Arabic',Arial`,'#f3f3ed')}
   for(const r of D.agri){const [x,y]=screen(...cen(r));label(L('زراعة','farming'),x,y,`500 ${fs-1}px 'Readex Pro','Noto Kufi Arabic',Arial`,'#d9d9d4')}}}
 if(typeof paint==='function'){const _p=paint;paint=function(){_p.apply(this,arguments);draw()}}
 addEventListener('resize',()=>draw());
 document.addEventListener('click',e=>{if(e.target.closest('#langMenu [data-lang]'))setTimeout(()=>draw(),0)});
 return{get on(){return on},set on(v){on=!!v;render()},get data(){return D}};
})();
