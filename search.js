'use strict';
/* Place search (28.11.2026, her call): a black strip in the header, like the Explore items. Type a district, a street, a named place,
   a market, a study square or the karyan; the map flies there and the place lights up in white (streets as their own segments,
   districts as their outline). Built in the browser from what the atlas already holds (no extra download for the streets):
   DNA.roads (OSM names, 2 494 streets, split where one name is used in distant parts of the city), DNA.buildings (821 named),
   data/districts.json (16 arrondissements, ar + fr), data/markets.json, data/study.json (the four squares), D0062 Er-Rhamna. */
window.Search=(()=>{
 const L=(ar,en)=>Locale.L(ar,en);
 const KIND={district:['مقاطعة','district'],karyan:['كاريان','karyan'],square:['مربع الدراسة','study square'],place:['مكان','place'],market:['سوق','market'],street:['شارع','street']};
 const RANK={district:0,karyan:0,square:.2,place:.5,market:.6,street:.8};
 const SQ={S3:['01 أنفا العليا','01 Anfa Supérieur'],S4:['02 المدينة القديمة','02 Old Medina'],S1:['03 الأحباس','03 Habous'],S2:['04 عين الشق','04 Aïn Chock']};
 const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ًͯ-ْٰ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ـ/g,'').replace(/['’`\-_.,()]/g,' ').replace(/\s+/g,' ').trim().replace(/(^| )(ال|لل)(?=\S{2})/g,'$1');   // the Arabic article does not count: حبوس finds الأحباس
 let items=null,hit=null,box=null,input=null,list=null,go=null,sel=-1,shown=[];
 const bboxOf=rings=>{const b=[1e9,1e9,-1e9,-1e9];for(const r of rings)for(const [x,y] of r){if(x<b[0])b[0]=x;if(y<b[1])b[1]=y;if(x>b[2])b[2]=x;if(y>b[3])b[3]=y}return b};
 const near=(a,b,d)=>a[0]-d<=b[2]&&a[2]+d>=b[0]&&a[1]-d<=b[3]&&a[3]+d>=b[1];
 async function build(){
  const out=[];const add=(ar,en,kind,b,geo)=>{const t=[ar,en].filter(Boolean).join(' · ');out.push({ar:ar||en,en:en||ar,kind,b,geo,k:norm(t)})};
  // streets: one entry per name and per separate stretch of the city (segments of one name further than 400 m apart are split)
  const by=new Map();for(const r of DNA.roads){if(!r.n||!r.b)continue;(by.get(r.n)||by.set(r.n,[]).get(r.n)).push(r)}
  for(const [n,rs] of by){const groups=[];for(const r of rs){let g=groups.find(g=>near(g.b,r.b,400));if(g){g.rs.push(r);g.b=[Math.min(g.b[0],r.b[0]),Math.min(g.b[1],r.b[1]),Math.max(g.b[2],r.b[2]),Math.max(g.b[3],r.b[3])]}else groups.push({rs:[r],b:r.b.slice()})}
   for(const g of groups)add(n,n,'street',g.b,{lines:g.rs})}
  for(const b of DNA.buildings){if(!b.name||norm(b.name).length<4||/^(batiment|bloc|immeuble|tour|building)\s*\w{0,2}$/i.test(norm(b.name)))continue;add(b.name,b.name,'place',b.b,{rings:b.r})}
  const get=u=>fetch(u).then(r=>r.ok?r.json():null).catch(()=>null);
  const [dist,mk,st]=await Promise.all([get('data/districts.json?v=2'),get('data/markets.json?v=1'),get('data/study.json?v=1')]);
  for(const d of dist?.districts||[]){const rings=d.r.flat?.(0)&&Array.isArray(d.r[0][0][0])?d.r.flat():d.r;add(d.ar,d.fr,'district',bboxOf(rings),{rings})}
  for(const m of mk?.markets||[])add(m.name,m.name,'market',[m.x-40,m.y-40,m.x+40,m.y+40],{pt:[m.x,m.y]});
  for(const f of st?.features||[])if(SQ[f.id])add(SQ[f.id][0],SQ[f.id][1],'square',f.b,{rings:[f.r[0]&&Array.isArray(f.r[0][0])?f.r[0]:f.r]});
  const dm=window.Threats?.demolitions?.g?.find(g=>g.id==='D0062');if(dm)add('كاريان الرحامنة','Karyan Er-Rhamna','karyan',dm.b,{rings:dm.rings});
  items=out}
 function query(q){q=norm(q);if(!q||!items)return[];const words=q.split(' ');const res=[];
  for(const it of items){if(!words.every(w=>it.k.includes(w)))continue;const s=(it.k.startsWith(q)?0:(' '+it.k).includes(' '+words[0])?1:2)+RANK[it.kind]+Math.min(it.k.length,60)/200;res.push([s,it])}
  return res.sort((a,b)=>a[0]-b[0]).slice(0,8).map(x=>x[1])}
 function show(){shown=query(input.value);sel=shown.length?0:-1;list.hidden=!shown.length;list.innerHTML=shown.map((it,i)=>`<button data-i="${i}" class="${i===sel?'on':''}"><span>${esc(L(it.ar,it.en))}</span><small>${L(...KIND[it.kind])}</small></button>`).join('')}
 function mark(){[...list.children].forEach((b,i)=>b.classList.toggle('on',i===sel))}
 // fly: x,y eased, the scale along a curve that dips out when the jump is long, so the eye keeps the city in view
 function fly(it,o={}){/* 08.12 (3rd): inside KARYAN the map is a fixed, turned drawing; whyhere.js places it, no flight moves it */if(window.WhyHere?.locks?.(it)){o.done?.();return}hit=it;list.hidden=true;input.blur();const b=it.b,bw=Math.max(b[2]-b[0],1),bh=Math.max(b[3]-b[1],1);
  let s1=Math.min(W/bw,H/bh)*(o.fit||.6);s1=it.kind==='place'||it.kind==='market'?Math.max(s1,1.4):s1;s1=Math.max(minScale(),Math.min(it.kind==='street'?2:3,s1));
  const x0=view.x,y0=view.y,s0=view.s,x1=(b[0]+b[2])/2,y1=(b[1]+b[3])/2,dist=Math.hypot(x1-x0,y1-y0);
  const both=Math.min(W/(dist+W/s0),H/(dist+H/s0));const l0=Math.log(s0),l1=Math.log(s1),lm=Math.min(l0,l1,Math.log(Math.max(both,minScale()))),c=2*lm-(l0+l1)/2;
  const T=o.T||Math.min(1400,500+dist*.04),t0=performance.now();const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const step=now=>{const t=Math.min(1,(now-t0)/T),e=ease(t),u=1-t;view.x=x0+(x1-x0)*e;view.y=y0+(y1-y0)*e;view.s=Math.exp(u*u*l0+2*u*t*(t<1?c:l1)+t*t*l1);fastFrame=t<1;gestureBase=null;render();if(t<1)requestAnimationFrame(step);else{view.s=s1;render();o.done?.()}};
  requestAnimationFrame(step)}
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 // the found place in white over everything (screen pixels, drawn from app.js paint after the data layers)
 function paint(ctx){if(!hit||typeof screen!=='function')return;const g=hit.geo;ctx.save();ctx.lineJoin=ctx.lineCap='round';
  const path=(rings,close)=>{ctx.beginPath();for(const r of rings){r.forEach((p,i)=>{const [x,y]=screen(p[0],p[1]);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});if(close)ctx.closePath()}};
  if(g.lines){const rs=g.lines.flatMap(r=>r.r);path(rs,false);ctx.strokeStyle='rgba(0,0,0,.75)';ctx.lineWidth=6;ctx.stroke();ctx.strokeStyle='#FFFFFF';ctx.lineWidth=2.6;ctx.stroke()}
  else if(g.rings&&!(hit.kind==='karyan'&&window.Archive?.ready)){path(g.rings,true);/* her own edge (archive.js) replaces the coarse site outline */ctx.strokeStyle='rgba(0,0,0,.7)';ctx.lineWidth=4.5;ctx.stroke();ctx.setLineDash(hit.kind==='district'||hit.kind==='frame'?[7,5]:[]);ctx.strokeStyle='#FFFFFF';ctx.lineWidth=1.8;ctx.stroke();ctx.setLineDash([])}
  else if(g.pt){const [x,y]=screen(g.pt[0],g.pt[1]);ctx.strokeStyle='#FFFFFF';ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(x,y,13,0,7);ctx.stroke();ctx.fillStyle='#FFFFFF';ctx.beginPath();ctx.arc(x,y,3,0,7);ctx.fill()}
  const [lx,ly]=screen((hit.b[0]+hit.b[2])/2,hit.b[3]);const t=L(hit.ar,hit.en);ctx.font='600 13px "Readex Pro","Noto Kufi Arabic",Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='bottom';
  const w=ctx.measureText(t).width+12;ctx.fillStyle='#0A0A0A';ctx.fillRect(lx-w/2,ly-30,w,21);ctx.fillStyle='#FFFFFF';ctx.fillText(t,lx,ly-12);ctx.restore()}
 function clear(){hit=null;render()}
 function mount(){const actions=document.querySelector('.headerActions');if(!actions||document.getElementById('searchBox'))return;
  box=document.createElement('div');box.id='searchBox';box.innerHTML='<input id="placeSearch" type="search" autocomplete="off" spellcheck="false"><div id="searchResults" hidden></div>';
  actions.insertBefore(box,actions.firstChild);input=box.querySelector('input');list=box.querySelector('#searchResults');
  // the one door of the story (28.11.2026): a strip that takes the viewer to the karyan in one slow continuous flight
  go=document.createElement('button');go.id='rhamnaGo';go.type='button';actions.insertBefore(go,box.nextSibling);go.onclick=rhamna;localize();
  input.addEventListener('input',()=>{if(!input.value.trim()){list.hidden=true;clear();return}show()});
  input.addEventListener('focus',()=>{if(input.value.trim())show()});
  input.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='ArrowDown'){sel=Math.min(shown.length-1,sel+1);mark();e.preventDefault()}else if(e.key==='ArrowUp'){sel=Math.max(0,sel-1);mark();e.preventDefault()}
   else if(e.key==='Enter'){if(shown[sel])fly(shown[sel])}else if(e.key==='Escape'){input.value='';list.hidden=true;clear();input.blur()}});
  list.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-i]');if(b){e.preventDefault();fly(shown[+b.dataset.i])}});
  document.addEventListener('pointerdown',e=>{if(!box.contains(e.target))list.hidden=true})}
 function localize(){if(input)input.placeholder=L('ابحث عن حي أو شارع','Search a district or street');if(go)go.textContent=L('الرحامنة ↘','Er-Rhamna ↘')}
 function rhamna(){const it=items?.find(x=>x.kind==='karyan');if(!it){setTimeout(rhamna,400);return}if(typeof setMenu==='function')setMenu(false);input.value='';fly(it,{T:3800,fit:.42,done:()=>window.Archive?.open()})}
 // build in the background as soon as the map data is in (preload, never at the first keystroke)
 (function wait(){if(window.DNA?.ready&&window.Threats?.demolitions){build().then(()=>{if(input&&input.value.trim())show()});return}setTimeout(wait,800)})();
 mount();const ap=window.applyLanguage;
 document.addEventListener('click',e=>{if(e.target.closest('#langMenu [data-lang]'))setTimeout(localize,0)});
 return{paint,clear,query,rhamna,fly:(it,o)=>{if(!input)return;fly(it,o)},get ready(){return!!items},get count(){return items?items.length:0}}})();
