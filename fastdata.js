/* Fast data (24.11.2026): on the published site, data/<name>.json is fetched as its packed twin data/p/<name>.json
   (made by prep/pack_data.py: numbers stored as differences, about half the download) and rebuilt here into the
   identical object, so no other script changes. On localhost the originals load, unless localStorage casa-packed=1. */
(()=>{
 const PACKED=/*PACKED*/{"blocks":"c60c70eb","board_timeline":"f450a889","districts":"b2f9f2b4","ex13":"f0a94fa5","hist_extents":"d40dc6aa","layers13b":"580c862b","missing-ms":"a4bac3ca","parking":"78ddd71f","rail":"c92961b0","world_emig":"90f7c974"}/*END*/;
 let on=!/^(localhost|127\.0\.0\.1)$/.test(location.hostname);try{if(localStorage.getItem('casa-packed')==='1')on=true}catch{}
 if(!on)return;
 const undo=(d,s,k)=>{const out=new Array(d.length),prev=[0,0];for(let i=0;i<d.length;i++){const j=i%k;prev[j]+=d[i];out[i]=s===1?prev[j]:prev[j]/s}return out};
 const revive=o=>{
  if(Array.isArray(o)){for(let i=0;i<o.length;i++){const v=o[i];if(v&&typeof v==='object')o[i]=revive(v)}return o}
  if(o['~r']){const f=undo(o['~r'],o.s,2),r=new Array(f.length/2);for(let i=0;i<r.length;i++)r[i]=[f[2*i],f[2*i+1]];return r}
  if(o['~f'])return undo(o['~f'],o.s,o.k);
  for(const k in o){const v=o[k];if(v&&typeof v==='object')o[k]=revive(v)}return o};
 const native=window.fetch.bind(window);
 window.fetch=(input,init)=>{
  const url=typeof input==='string'?input:input&&input.url;
  const m=url&&/(?:^|\/)data\/([\w.-]+)\.json(?:\?|$)/.exec(url);
  if(!m||!PACKED[m[1]]||(init&&init.method&&init.method!=='GET'))return native(input,init);
  return native('data/p/'+m[1]+'.json?h='+PACKED[m[1]],init).then(r=>{
   if(!r.ok)return native(input,init);
   const j=r.json.bind(r);r.json=()=>j().then(revive);
   r.text=()=>r.json().then(o=>JSON.stringify(o));return r});
 };
})();
