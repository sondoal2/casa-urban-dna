'use strict';
/* Morocco around Casablanca, always dim (28.11.2026, her call: "add the Morocco map; it stays dim, only Casa lights up"; the city looked
   cut out of its context). data/morocco.json (prep/morocco.py: OSM via Geofabrik 22.10.2026 + her studio GIS main roads + Natural Earth
   beyond Morocco; no borders): the land (Sea in app.js lays the sea under the canvas and this land on top), built-up land, the main roads
   (motorway / trunk / primary / secondary, each from its own zoom), the railway, the coast, city names. Grouped in 60 km tiles so a frame
   strokes a handful of paths. Fetched once the map is in; then the wheel zooms out to the whole country. Nothing of it is drawn inside
   the Casablanca boundary, where the atlas's own fabric is. */
window.Morocco=(()=>{
 const M={landPath:null,bounds:null},ar=()=>window.Locale&&(Locale.language==='ar'||Locale.language==='he'),CELL=60000;
 let clip=null,casaLine=null,coast=null,built=null,rail=null,roads={},cities=[],casaBox=null,ready=false;
 const dec=a=>{const o=[];let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];o.push(x,y)}return o};
 const trace=(f,close,p=new Path2D())=>{for(let i=0;i<f.length;i+=2)i?p.lineTo(f[i],-f[i+1]):p.moveTo(f[i],-f[i+1]);if(close)p.closePath();return p};
 const box=f=>{let a=1e12,b=1e12,c=-1e12,d=-1e12;for(let i=0;i<f.length;i+=2){const x=f[i],y=f[i+1];if(x<a)a=x;if(x>c)c=x;if(y<b)b=y;if(y>d)d=y}return[a,b,c,d]};
 const hit=(b,v)=>b[2]>=v[0]&&b[0]<=v[2]&&b[3]>=v[1]&&b[1]<=v[3];
 // tiles: one Path2D per 60 km cell, its box grown to whatever it holds
 function tiles(items,close){const m=new Map();for(const rings of items){const fs=rings.map(dec),b=box(fs[0]),k=Math.floor(b[0]/CELL)+':'+Math.floor(b[1]/CELL);
   let t=m.get(k);if(!t){t={p:new Path2D(),b:[1e12,1e12,-1e12,-1e12]};m.set(k,t)}for(const f of fs){trace(f,close,t.p);const q=box(f);t.b=[Math.min(t.b[0],q[0]),Math.min(t.b[1],q[1]),Math.max(t.b[2],q[2]),Math.max(t.b[3],q[3])]}}
  return[...m.values()]}
 async function load(){let D;try{D=await fetch('data/morocco.json?v=4').then(r=>r.json())}catch(e){return}
  const land=new Path2D();for(const pg of D.land)for(const r of pg)trace(dec(r),true,land);
  coast=new Path2D();for(const l of D.coast)trace(dec(l),false,coast);
  built=tiles(D.built,true);rail=tiles(D.rail.map(l=>[l]),false);
  for(const k in D.roads)roads[k]=tiles(D.roads[k].map(l=>[l]),false);
  clip=new Path2D();clip.rect(-4e6,-4e6,8e6,8e6);casaLine=new Path2D();let cb=null;for(const r of D.casa){const f=dec(r);trace(f,true,clip);trace(f,true,casaLine);cb=box(f)}casaBox=cb;   // all but Casablanca (evenodd)
  cities=D.cities.slice().sort((a,b)=>a[4]-b[4]);
  M.landPath=land;M.bounds=D.bounds;ready=true;dispatchEvent(new Event('morocco'));if(typeof render==='function')render()}
 M.paint=()=>{};
 // after the atlas's fabric (app.js paint): past the Casablanca boundary the fabric steps back (a dark veil, 'source-atop' so the sea under the
 // canvas stays untouched), the built-up land shows a shade lighter ('lighten', never over the fabric), then the roads (each class from its
 // own zoom), the railway, the coast; last the Casablanca boundary itself, a thin white line (her call 28.11: Casa lit inside, all outside dim)
 const RS={1:[.26,.95,0],2:[.2,.85,0],3:[.14,.7,.0012],4:[.1,.6,.005]};
 M.after=(ctx,v,s,light)=>{if(!ready||light||window.Ex13?.active)return;ctx.save();ctx.clip(clip,'evenodd');
  ctx.globalCompositeOperation='source-atop';ctx.fillStyle='rgba(22,22,22,.8)';ctx.fillRect(-4e6,-4e6,8e6,8e6);
  ctx.globalCompositeOperation='lighten';if(s>=.0015){ctx.fillStyle='#1F1F1F';for(const t of built)if(hit(t.b,v))ctx.fill(t.p,'evenodd')}
  ctx.globalCompositeOperation='source-over';ctx.lineJoin='round';ctx.lineCap='round';
  for(const k of ['4','3','2','1']){const st=RS[k];if(!roads[k]||s<st[2])continue;ctx.strokeStyle=`rgba(255,255,255,${st[0]})`;ctx.lineWidth=st[1]/s;for(const t of roads[k])if(hit(t.b,v))ctx.stroke(t.p)}
  ctx.strokeStyle='rgba(255,255,255,.2)';ctx.lineWidth=.8/s;ctx.setLineDash([5/s,4/s]);for(const t of rail)if(hit(t.b,v))ctx.stroke(t.p);ctx.setLineDash([]);
  ctx.strokeStyle='rgba(255,255,255,.34)';ctx.lineWidth=.9/s;ctx.stroke(coast);ctx.restore();
  ctx.save();ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1/s;ctx.lineJoin='round';ctx.stroke(casaLine);ctx.restore()};
 // city names, faint, in the language of the atlas; the capital and the big cities from afar, the towns when close
 M.labels=(ctx,view,W,H)=>{if(!ready||window.Ex13?.active)return;const s=view.s,lim=s>.02?2:s>.0025?1:0.5,placed=[],a=ar();
  ctx.save();ctx.font="400 11px 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif";ctx.textBaseline='middle';ctx.textAlign='left';
  for(const c of cities){if(c[4]>lim&&!(c[4]===1&&lim===.5&&placed.length<9))continue;
   if(casaBox&&c[0]>casaBox[0]&&c[0]<casaBox[2]&&c[1]>casaBox[1]&&c[1]<casaBox[3])continue;
   const x=W/2+(c[0]-view.x)*s,y=H/2-(c[1]-view.y)*s;if(x<-40||y<-12||x>W+10||y>H+12)continue;
   const n=a?(c[3]||c[2]):(c[2]||c[3]);if(!n)continue;const w=ctx.measureText(n).width,r=[x-4,y-9,x+w+10,y+9];
   if(placed.some(q=>r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1]))continue;placed.push(r);
   ctx.fillStyle='rgba(255,255,255,.45)';ctx.beginPath();ctx.arc(x,y,1.7,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillText(n,x+6,y)}
  ctx.restore()};
 (function wait(){if(!window.DNA?.ready){setTimeout(wait,800);return}setTimeout(load,1200)})();
 Object.defineProperty(M,'ready',{get:()=>ready});return M})();
