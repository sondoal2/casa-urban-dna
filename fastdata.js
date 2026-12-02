/* Fast data (24.11.2026): on the published site, data/<name>.json is fetched as its packed twin data/p/<name>.json
   (made by prep/pack_data.py: numbers stored as differences, about half the download) and rebuilt here into the
   identical object, so no other script changes. On localhost the originals load, unless localStorage casa-packed=1.
   All Casa (Package E, 02.12.2026): the layers rebuilt for the whole city (prep scripts run with --casa) live in
   data/casa/ under their usual names. With the switch on, data/<name>.json for those names is read from there
   (packed twin: data/p/casa/<name>.json). ALL_CASA_LIVE is her go-live switch (together with taking 'casa' out of /XD
   in .claude/sync-upload.ps1); until then only a browser with localStorage casa-all=1 sees it (casa-all=0 forces it
   off). window.CasaExtent = the all-Casa box in local metres (prep/casa_extent.py), or null when the switch is off. */
(()=>{
 const PACKED=/*PACKED*/{"blocks":"c60c70eb","board_timeline":"f450a889","contours5":"5acd0d21","district17":"90b61ce8","districts":"b2f9f2b4","ex13":"f0a94fa5","hist_extents":"d40dc6aa","interests3d":"42167b03","layers13b":"580c862b","missing-ms":"a4bac3ca","parking":"78ddd71f","rail":"c92961b0","world_emig":"90f7c974","casa/blocks":"217e858d","casa/districts":"271721f0","casa/ex13":"4c95c4a2","casa/missing-ms":"6c3a1658","casa/rail":"04a6c9c4"}/*END*/;
 const ALL_CASA_LIVE=true,CASA_FILES=['ex13','heights','heights_gba','blocks','districts','wind_gwa','bus_gtfs','markets','missing-ms','missing-ms.c','rail','morph_pre'];
 let all=ALL_CASA_LIVE;try{const v=localStorage.getItem('casa-all');if(v==='1')all=true;else if(v==='0')all=false}catch{}
 const CASA=new Set(all?CASA_FILES:[]);window.CasaExtent=all?[-14327,6530,13341,23599]:null;
 let on=!/^(localhost|127\.0\.0\.1)$/.test(location.hostname);try{if(localStorage.getItem('casa-packed')==='1')on=true}catch{}
 if(!on&&!CASA.size)return;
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
  if(!m||(init&&init.method&&init.method!=='GET'))return native(input,init);
  const name=CASA.has(m[1])?'casa/'+m[1]:m[1],raw=name===m[1]?input:url.replace('data/'+m[1]+'.json','data/'+name+'.json');
  if(!on||!PACKED[name])return native(raw,init);
  return native('data/p/'+name+'.json?h='+PACKED[name],init).then(r=>{
   if(!r.ok)return native(raw,init);
   const j=r.json.bind(r);r.json=()=>j().then(revive);
   r.text=()=>r.json().then(o=>JSON.stringify(o));return r});
 };
})();
