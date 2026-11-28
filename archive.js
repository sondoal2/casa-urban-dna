'use strict';
/* The Rhamna archive, first record (28.11.2026): her tracing of the karyan, from KARYAN -PLAN.3dm (prep/rhamna_tracing.py ->
   data/rhamna_tracing.json). Drawn on the map canvas in screen pixels from app.js paint, only where the karyan is on screen:
   - the karyan standing today (her lines): white hairlines, the only thing drawn in full at this scale;
   - Thomas, traced before it was erased, and the parts of Er-Rhamna already gone: yellow hairlines (yellow = erased);
   - her edge of the karyan: a white line. From afar (s < .3) only the edge, so the city stays quiet.
   Loaded in the background as soon as the map is in (preload, never at the click). */
window.Archive=(()=>{
 let D=null;const box=[1e9,1e9,-1e9,-1e9];
 (function wait(){if(!window.DNA?.ready||typeof undelta!=='function'){setTimeout(wait,700);return}
  fetch('data/rhamna_tracing.json?v=1').then(r=>r.ok?r.json():null).then(d=>{if(!d)return;const out={};
   for(const [k,lines] of Object.entries(d.layers)){out[k]=lines.map(e=>undelta(e,d.scale));for(const a of out[k])for(const [x,y] of a){if(x<box[0])box[0]=x;if(y<box[1])box[1]=y;if(x>box[2])box[2]=x;if(y>box[3])box[3]=y}}
   D=out;if(typeof render==='function')render()}).catch(()=>{})})();
 const STYLE={now:['rgba(255,255,255,.82)',.7],old:['rgba(255,194,14,.9)',.7],gone:['rgba(255,194,14,.95)',.9]};
 function paint(ctx){if(!D||window.Ex13World||window.Ex13?.active||typeof screen!=='function')return;
  const b=currentBounds();if(b[0]>box[2]||b[2]<box[0]||b[1]>box[3]||b[3]<box[1])return;
  ctx.save();ctx.lineJoin=ctx.lineCap='round';ctx.setLineDash([]);
  const stroke=(lines,col,w)=>{ctx.beginPath();for(const a of lines)a.forEach((p,i)=>{const [x,y]=screen(p[0],p[1]);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()};
  if(view.s>=.3){const k=Math.min(1.4,Math.max(1,view.s));for(const key of ['old','gone','now'])if(D[key])stroke(D[key],STYLE[key][0],STYLE[key][1]*k)}
  if(D.edge)stroke(D.edge,'rgba(255,255,255,.95)',view.s>=.3?1.4:1.1);
  ctx.restore()}
 return{paint,get ready(){return!!D},get box(){return box}}})();
