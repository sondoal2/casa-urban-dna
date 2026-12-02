/* rail.js (01.12.2026, her note on A: "the train is on top of everything and not our visual language"):
   the railway is part of the BASE, drawn under the buildings and the data, in the base's own grey.
   2D base: app.js calls RailBase.paint right after the streets. GL base (1.3 chapters): city3d draws RailBase.segments()
   right after its streets, before the buildings. Data: data/rail.json (prep/rail_base.py, OpenStreetMap). */
window.RailBase=(()=>{
 /* her review 02.12: one line, a shade darker than the streets so the route reads; ticks only from the neighbourhood scale in (s >= minS) */
 const S={col:'#7a7a76',w:1.8,tick:{every:14,len:5,w:1,minS:.3}};   /* screen px */
 let lines=null,cum=null,ready=false;
 fetch('data/rail.json?v=1').then(r=>r.ok?r.json():null).then(d=>{if(!d)return;lines=d.lines;
  cum=lines.map(l=>{const c=[0];for(let i=1;i<l.length;i++)c.push(c[i-1]+Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));return c});
  ready=true;try{render()}catch(e){}}).catch(()=>{});
 /* tick centres along every line, 'every' metres apart: [x, y, nx, ny, ...] (n = unit normal) */
 function ticks(every){const out=[];for(let k=0;k<lines.length;k++){const l=lines[k],c=cum[k];let next=every/2;
  for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],L=c[i]-c[i-1];if(L<=0)continue;const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L;
   while(next<=c[i]){const t=next-c[i-1];out.push(a[0]+ux*t,a[1]+uy*t,-uy,ux);next+=every}}}return out}
 function paint(ctx,s){if(!ready)return;ctx.save();ctx.strokeStyle=S.col;ctx.lineWidth=S.w/s;ctx.lineJoin='round';ctx.lineCap='butt';ctx.setLineDash([]);
  ctx.beginPath();for(const l of lines)l.forEach((p,i)=>i?ctx.lineTo(p[0],-p[1]):ctx.moveTo(p[0],-p[1]));ctx.stroke();
  if(S.tick&&s>=S.tick.minS){const T=ticks(S.tick.every/s),h=S.tick.len/2/s;ctx.lineWidth=S.tick.w/s;ctx.beginPath();
   for(let i=0;i<T.length;i+=4){ctx.moveTo(T[i]-T[i+2]*h,-(T[i+1]-T[i+3]*h));ctx.lineTo(T[i]+T[i+2]*h,-(T[i+1]+T[i+3]*h))}ctx.stroke()}
  ctx.restore()}
 /* GL: segment pairs in world metres (line + ticks for this scale) */
 function segments(s){if(!ready)return null;const out=[];for(const l of lines)for(let i=1;i<l.length;i++)out.push(l[i-1][0],l[i-1][1],l[i][0],l[i][1]);
  if(S.tick&&s>=S.tick.minS){const T=ticks(S.tick.every/s),h=S.tick.len/2/s;for(let i=0;i<T.length;i+=4)out.push(T[i]-T[i+2]*h,T[i+1]-T[i+3]*h,T[i]+T[i+2]*h,T[i+1]+T[i+3]*h)}
  return out}
 const rgba=()=>{const h=S.col.replace('#','');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255).concat(1)};
 return{paint,segments,rgba,style:S,get ready(){return ready}};
})();
