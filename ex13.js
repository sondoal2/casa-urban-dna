'use strict';
/* Exercise 1.3 — City identity card: five topics, layer stack, climate sequence, wind, SVG export */
window.Ex13=(()=>{
 const L=(ar,en)=>Locale.L(ar,en);
 let data=null,wind=null,loading=null,topic=null,playTimer=null,windOn=false,windSeason='summer',particles=[],windRaf=0,overlay=null,octx=null,clipFrame=!window.CasaExtent;
 const FRAME=[-9725.897,8018.927,5274.103,23018.927];

 /* ---------- colour ramps ---------- */
 const lerp=(a,b,t)=>a+(b-a)*t;
 const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 function ramp(stops){const c=stops.map(hex);return t=>{t=Math.max(0,Math.min(1,t));const p=t*(c.length-1),i=Math.min(c.length-2,Math.floor(p)),f=p-i;return'rgb('+c[i].map((v,k)=>Math.round(lerp(v,c[i+1][k],f))).join(',')+')'}}
 const R={
  heat:(g=>t=>t>=.9?'#FFC20E':g(t/.9))(ramp(['#151514','#2a2a28','#454542','#686763','#93928c','#c4c3bc','#e8e7e1'])),   /* 02.12: greys, the hottest tenth yellow */
  ndvi:ramp(['#151514','#1b211a','#223322','#2c4a2c','#3d6b3a','#5f9a52']),
  pop:ramp(['#171614','#2a2a28','#4a4a46','#7c7c76','#b4b3ad','#e2e1db','#ffffff']),
  built:ramp(['#202020','#4a4a46','#7c7c76','#adada6','#dcdcd4','#ffffff']),
  bus:ramp(['#c97b6e','#d9452f','#f0281a','#ff1f10']),
  rwi:ramp(['#1a1a19','#2e2e2b','#4a4a46','#73726c','#a3a29b','#d9d7cf']),
  bustime:ramp(['#3a3a38','#6e6d69','#a3a29b','#d9d7cf','#ffffff']),
  height:ramp(['#1c1c1b','#2f2f2d','#4a4a47','#6e6d69','#9a9993','#cfcdc6']),
  night:ramp(['#000000','#1c1c1b','#4a4a47','#8c8b86','#d0cfc9','#ffffff'])   /* 04.12: white/grey, no orange */};
 // Sun at 33.6° N, solar time (declination ±23.44°). Azimuth from north, clockwise.
 const SUN={dec12:{alt:33.0,az:180,t:['21 ديسمبر · 12:00','21 Dec · 12:00']},dec15:{alt:18.7,az:223.2,t:['21 ديسمبر · 15:00','21 Dec · 15:00']},jun12:{alt:79.8,az:180,t:['21 يونيو · 12:00','21 Jun · 12:00']},jun15:{alt:49.5,az:267.6,t:['21 يونيو · 15:00','21 Jun · 15:00']}};
 let sun='dec15';
 /* ---------- drawing vocabulary (from the reference, in the dark): hatching, thin circles, vertical tags ---------- */
 const DENS_G=['#2a2a28','#4a4a46','#7c7c76','#b4b3ad','#e2e1db'];/* 04.12 density per arrondissement in greys */
const C_AMB='#e0a400',C_RED='#FFC20E',C_BLUE='#5f8dff',C_LG='#c9c7c0';
 const hatchCache={};
 // screen-constant hatching: spacing in px, angle in degrees; the pattern ignores the map zoom
 function hatch(ctx,col,gap=6,ang=45,w=1){const k=col+gap+ang+w;let c=hatchCache[k];if(!c){const n=64,cv=document.createElement('canvas');cv.width=cv.height=n;const g=cv.getContext('2d');g.strokeStyle=col;g.lineWidth=w;g.translate(n/2,n/2);g.rotate(ang*Math.PI/180);for(let x=-n;x<=n;x+=gap){g.beginPath();g.moveTo(x,-n);g.lineTo(x,n);g.stroke()}c=hatchCache[k]=cv}
  const pat=ctx.createPattern(c,'repeat');try{pat.setTransform(ctx.getTransform().inverse().scale(Math.min(devicePixelRatio||1,1.5)))}catch{}return pat}
 // a vertical tag: stem from the point, a narrow box with the name read top to bottom
 function vtag(ctx,wx,wy,text,col=C_RED,len=46){const [x,y]=screen(wx,wy);ctx.save();ctx.setTransform(1,0,0,1,0,0);const dpr=Math.min(devicePixelRatio||1,1.5);ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.font='600 10px "Readex Pro","Noto Kufi Arabic",sans-serif';const w=ctx.measureText(text).width+10,dn=len<0;len=Math.abs(len);/* 05.12: len<0 = the tag hangs DOWN (a coastal site, so it never stands in the sea) */ctx.strokeStyle=col;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,dn?y+len:y-len);ctx.stroke();
  ctx.fillStyle=col;ctx.fillRect(x-8,dn?y+len:y-len-w,16,w);ctx.translate(x,dn?y+len+w/2:y-len-w/2);ctx.rotate(-Math.PI/2);ctx.fillStyle='#0e0e0e';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,0,1);ctx.restore();ctx.fillStyle=col;ctx.beginPath();ctx.arc(wx,-wy,Math.max(2/view.s,3),0,7);ctx.fill()}
 // Wealth: five quantile classes of the Meta index inside the frame (clear steps, not a smooth blur).
 let rwiQ=null;function rwiClass(v){if(!rwiQ&&distD){const a=distD.rwi.map(r=>r[4]).sort((p,q)=>p-q);rwiQ=[.2,.4,.6,.8].map(q=>a[Math.floor(q*(a.length-1))])}let i=0;while(rwiQ&&i<4&&v>rwiQ[i])i++;return i}
 const ring_=(ctx,x,y,r,col,s,w=1)=>{ctx.strokeStyle=col;ctx.lineWidth=w/s;ctx.beginPath();ctx.arc(x,-y,r,0,7);ctx.stroke()};
 const ZONES=[['centre_historic','#ffd166','المركز التاريخي','Historic centre'],['centre_modern','#7ad7ff','المركز الحديث','Modern centre'],['centre_contemporary','#c58cff','المركز المعاصر','Contemporary centre'],['centre_port','#8ce0a0','الميناء / الاقتصادي','Port / economic']];
 const popBreaks=[0,25,50,100,200,400,800,1600],builtBreaks=[0,10,25,40,55,70,85];
 const classOf=(v,br)=>{let k=0;for(let i=0;i<br.length;i++)if(v>=br[i])k=i;return k/(br.length-1)};

 /* ---------- POI groups ---------- */
 const COMMERCE=new Set('supermarket convenience clothes retail bakery butcher shoe_shop jeweller florist greengrocer mall department_store kiosk market_place gift_shop beverages furniture_shop doityourself sports_shop mobile_phone_shop optician bookshop toy_shop computer_shop chemist beauty_shop outdoor_shop video_shop newsagent bicycle_shop car_dealership garden_centre stationery hairdresser'.split(' '));
 const FOOD=new Set(['cafe','restaurant','fast_food','bar','pub','food_court','ice_cream','biergarten']);
 const CIVIC=new Set(['town_hall','courthouse','university','college','hospital','police','post_office','embassy','library','theatre','museum','public_building','fire_station','arts_centre','school','clinic','bank']);

 /* ---------- layer catalogue ---------- */
 const LAYERS={
  pop:{t:['السكان · GHS-POP 2025','Population · GHS-POP 2025'],type:'grid',unit:['نسمة / خلية 100م (هكتار)','people / 100 m cell (ha)'],src:'GHSL GHS-POP E2025, 100 m',breaks:popBreaks,ramp:'pop',frame:true},
  built:{t:['المساحة المبنية · GHS-BUILT-S','Built-up surface · GHS-BUILT-S'],type:'grid',unit:['% من الخلية مبني','% of cell built'],src:'GHSL GHS-BUILT-S E2025, 100 m',breaks:builtBreaks,ramp:'built',frame:true},
  landuse:{t:['استعمالات الأراضي','Land use'],type:'landuse',src:'OpenStreetMap (Geofabrik)',frame:true},
  rail:{t:['السكك — حدود تقطع المدينة','Railways — city edges'],type:'line',color:'#7a7972',w:1.4,src:'OpenStreetMap',frame:true},
  centres:{t:['تركّز التجارة والخدمات / كم²','Commerce + services per km²'],type:'circles',src:'OpenStreetMap POIs',frame:true},
  civic:{t:['المؤسسات العامة','Public institutions'],type:'civic',src:'OpenStreetMap POIs',frame:true},
  stops:{t:['محطات الباص والترام','Bus + tram stops'],type:'stops',src:'OpenStreetMap',frame:true},
  histplan:{t:['الخريطة التاريخية الأصلية (مثبّتة)','Original historical plan (georeferenced)'],type:'histplan',src:'1918: Service topographique du Maroc 1:25,000 (BnF) · 1942: War Office 1:10,000 (Wikimedia Commons, public domain) · 1938, 1955: Schéma directeur 1975 schematics in Kasmi (1994), ±300 m',frame:false},
  histmig:{t:['الهجرة داخل المدينة · أسهم المخطط المديري','Moves within the city · Schéma directeur arrows'],type:'histmig',src:'Mécanismes d\'urbanisation de la ville de Casablanca, Schéma directeur 1975, in Kasmi (1994) fig. 2–4 · arrows read by hand, ±300 m',frame:false},
  histext:{t:['امتداد المدينة حسب الحقبة','City extent by period'],type:'histext',src:'Traced from the 1918 and 1942 plans · studio GIS packages (T1900, T1935, T1986)',frame:false},
  histbuild:{t:['مبانٍ مؤرَّخة وطرازها','Dated buildings and their style'],type:'histbuild',src:'Wikidata (CC0) · photos Wikimedia Commons',frame:false},
  height:{t:['ارتفاع المباني · متوسط لكل 100 م','Building height · 100 m average'],type:'value',unit:['متر','m'],min:0,max:25,ramp:'height',src:'GHSL GHS-BUILT-H ANBH 2018, 100 m',frame:true},
  shadow:{t:['الظل التقريبي','Approximate shadow'],type:'shadow',src:'Heights: GlobalBuildingAtlas LoD1 per building (Zhu et al. 2025, CC BY-NC 4.0), else GHS-BUILT-H 100 m · sun position at 33.6° N',frame:true},
  patterns:{t:['أنماط شبكة الشوارع','Street-network patterns'],type:'morph',src:'OSM streets + GHS-BUILT · explicit rules per 400 m cell',frame:true},
  streets:{t:['هرمية الشوارع: رئيسية، محلية، مشاة','Street hierarchy: main, local, walking'],type:'streets',src:'OpenStreetMap highway classes (Geofabrik)',frame:false},
  fabric:{t:['أنواع الأنسجة · بلوك ببلوك','Fabric types · block by block'],type:'blocks',src:'Blocks = areas enclosed by OSM streets · buildings OSM + Microsoft · height GlobalBuildingAtlas, else GHS-BUILT-H (prep/blocks_fabric.py)',frame:true},
  frict:{t:['الاحتكاك: الشوارع التي تفصل نسيجين','Friction: streets that separate two fabrics'],type:'bfriction',src:'prep/blocks_fabric.py · 1 if the type changes + Δ height ÷ 6 m + Δ cover ÷ 30 %',frame:true},
  friction:{t:['نقاط الاحتكاك بين الأنسجة','Friction between fabrics'],type:'friction',src:'Street pattern (OSM, 400 m cells) + building height (GHS-BUILT-H 100 m) + Meta Relative Wealth Index (≈2.4 km)',frame:true},
  zones:{t:['المراكز الأربعة: تاريخي، حديث، معاصر، ميناء','Four centres: historic, modern, contemporary, port'],type:'zones',src:'Studio GIS layers: historic, modern, contemporary, port centres',frame:true},
  inst:{t:['المؤسسات','Institutions'],type:'inst',src:'Studio GIS layer: Institutions_Only (OSM)',frame:true},
  nightlights:{t:['الإضاءة الليلية · VIIRS 2025','Night lights · VIIRS 2025'],type:'glow',unit:['nW/cm²/sr','nW/cm²/sr'],src:'NOAA/EOG VIIRS VNL v2 2025, ≈460 m cells',frame:true},
  busflow:{t:['خطوط الباص · التداخل والنبض','Bus lines · overlap + pulse'],type:'busflow',src:'Studio GIS layers: Bus_Routes_Colored, Bus_Street_Overlap (Casabus, OSM)',frame:true},
  reloc:{t:['الترحيل بعد هدم الصفيح (حالات موثقة)','Rehousing after slum clearance (documented cases)'],type:'reloc',src:'Le Matin 2007; Toutain 2016 (Springer); Jeune Afrique 2008; "Losing or Gaining Home?" (2020) · positions OSM',frame:false},
  renewal:{t:['التجديد الحضري · مواقع ومشاريع','Urban renewal · sites and projects'],type:'renewal',src:'Studio GIS packages per arrondissement (Boundary + Renewal sites / Intervention zones, File GDB) · arrondissements OSM admin_level 10 · prep/renewal_layer.py',frame:false},
  rhframe:{t:['إطار ملف الرحامنة · Rhino 2.2','Rhamna base frame · Rhino 2.2'],type:'rhframe',src:'Frame of RHAMNA_base_real-size_cm.3dm (21.11.2026): 1700 × 850 m, turned −33.3° about UTM 637590 E / 3717400 N, so the south-east edge of Karyan Er-Rhamna (D0062) lies flat',frame:false},
  plans:{t:['تصاميم التهيئة الرسمية · الوكالة الحضرية','Official land-use plans · Agence urbaine'],type:'plans',src:'Agence urbaine de Casablanca, plans d’aménagement published on carto.auc.ma (DOCUMENTS_URBANISME), copied 20.11.2026 · georeferenced (EPSG:26191) and tiled z12–16 · 30 of 32 plans; Mohammedia and an older Sidi Moumen sheet are missing',frame:false},
  markets:{t:['الأسواق المعروفة (رسمية وغير رسمية)','Known markets (formal and informal)'],type:'markets',src:'Overture places (market names) · OSM · Derb Ghallef: CESEM/Economia 2008, CGEM, Wikipedia — locations approximate, hence the halo',frame:true},
  parking:{t:['المواقف · وحصّتها من كل مركز','Car parks · and their share of each centre'],type:'parking',src:'Studio GIS packages parking.lpkx (OSM amenity=parking, 336 polygons) + Centers_And_Parking_Final.lpkx (parking area per centre)',frame:true},
  photos:{t:['صور الشارع · Mapillary (اضغط أي مكان)','Street photos · Mapillary (click anywhere)'],type:'photos',src:'Mapillary contributors, CC BY-SA 4.0 · shown in the Mapillary viewer, not copied',frame:true},
  buried:{t:['وادي بوسكورة: المكشوف والمدفون','Oued Bouskoura: open and buried'],type:'buried',src:'Open course: OSM (Overpass 2026-11-05) · buried bed: press accounts of the Super Collecteur Ouest (FNH; Médias24 2021) traced on Bd Abdelmoumen + Bd Hassan II',frame:false},
  inmig:{t:['الهجرة داخل كازا · إلى الكاريان ومنه','Moving within Casa · into the karyan and out'],type:'inmig',src:'Beier 2019, PhD (survey in Er-Rhamna 2015–17: n=243 residents not born there, p.157; Karyan Central temporary housing)',frame:false},
  emigration:{t:['الهجرة للخارج · اتجاهها وحجمها','Emigration · direction and size'],type:'emigration',unit:['مولودون في المغرب ويعيشون خارجه، 2024','born in Morocco, living abroad, 2024'],src:'UN DESA, International Migrant Stock 2024, Table 1 (national: no city of origin in the data)',frame:false},
  districts:{t:['المقاطعات الـ16','The 16 arrondissements'],type:'districts',src:'OpenStreetMap admin_level 10 (relation 4072985), Overpass 2026-11-05',frame:false},
  distdens:{t:['كثافة السكان لكل مقاطعة · 2024','Population density per arrondissement · 2024'],type:'districts',src:'RGPH 2024 (HCP) via Wikidata + CityPopulation.de ÷ OSM arrondissement area',frame:false},
  rwi:{t:['مؤشر الثروة النسبي · Meta','Relative Wealth Index · Meta'],type:'rwi',unit:['نسبي داخل المغرب، ليس دخلًا','relative within Morocco, not income'],src:'Meta Data for Good, Relative Wealth Index (Chi et al. 2022), HDX, CC BY 4.0 · ≈2.4 km tiles',frame:true},
  overture:{t:['الأماكن · Overture (Meta، Microsoft…)','Places · Overture (Meta, Microsoft…)'],type:'overture',src:'Overture Maps Foundation, places release 2026-10-21.0 (CDLA-Permissive-2.0), confidence ≥ 0.4',frame:true},
  placegap:{t:['التجارة غير المرسومة في OSM','Commerce OSM does not show'],type:'placegap',unit:['خلية 500 م: محلات ومقاهٍ في Overture مقابل OSM','500 m cell: Overture shops + cafés vs OSM'],src:'Overture places vs OpenStreetMap POIs (prep/overture_layer.py)',frame:true},
  bustime:{t:['الباصات في الساعة · من المواعيد','Buses per hour · from the timetable'],type:'bustime',unit:['باص / ساعة، الاتجاهان','buses / hour, both directions'],src:'Casabus GTFS, weekday timetable (export 2026-06-04, github.com/Mouados-byte/CasaTransport-GTFS)',frame:true},
  busstops:{t:['المحطات حسب عدد الخطوط','Stops by number of lines'],type:'busstops',src:'Studio GIS layers: Bus_Stops_With_Lines, Major_Transport_Hubs',frame:true},
  heat:{t:['حرارة سطح الأرض LST','Land surface temperature'],type:'value',unit:['°C','°C'],min:30,max:57,ramp:'heat',src:'Landsat 9 C2 L2 · 17.07.2025 (single day)',frame:true},
  ndvi:{t:['الغطاء النباتي NDVI','Vegetation NDVI'],type:'value',unit:['NDVI','NDVI'],min:-0.2,max:0.5,ramp:'ndvi',src:'Sentinel/Landsat NDVI (user export)',frame:true},
  flood:{t:['أرض قابلة للغمر','Flood-prone ground'],type:'fill',color:'#3d8bff',alpha:.55,src:'GIS: HAND < 5 m above drainage lines · SRTM 1″ (2000)',frame:true},
  water:{t:['المجاري ووادي بوسكورة','Streams + Oued Bouskoura'],type:'water',src:'Hydrology (user) + OSM',frame:true},
  relief:{t:['التضاريس · ظل','Relief · hillshade'],type:'relief',src:'Shaded relief from the DEM contours (prep/topo_relief.py)',frame:false},
  contours:{t:['خطوط الكنتور · 5 م','Contours · 5 m'],type:'contours',unit:['م فوق سطح البحر','m a.s.l.'],src:'DEM contours (user)',frame:false},
  wind:{t:['الريح السائدة · محطة أنفا','Prevailing wind · Anfa station'],type:'wind',src:'Direction by season: EPW TMYx Casablanca-Anfa 601550 · local speed: Global Wind Atlas 3, 10 m, 250 m (CC BY 4.0) — 0.4–4.3 m/s, weaker inside the dense city',frame:true},
  dots:{t:['أين الناس: تجارة ومقاهٍ (نقطة = محل)','Where people are: shops + cafés (1 dot = 1 place)'],type:'dots',src:'OpenStreetMap POIs',frame:true},
  boundary:{t:['حدود الدار البيضاء','Casablanca boundary'],type:'outline',src:'OSM admin boundary',frame:false}
 };
 const TOPICS=[
  {id:'density',n:'01',t:['الكثافة','Density'],q:['أين المدينة كثيفة — بالناس أم بالبناء؟','Where is the city dense — in people or in buildings?'],layers:['pop','built','rwi','distdens'],form:['شبكة خلايا 100 م','100 m grid']},
  {id:'morphology',n:'02',t:['المورفولوجيا','Morphology'],q:['مِمّ صُنعت المدينة، وأين يتبدّل منطقها؟','What is the city made of, and where does its logic change?'],layers:['fabric','streets','landuse'],form:['مليء وفارغ + حدود','Figure-ground + edges'],base:true},
  {id:'centre',n:'03',t:['مركز المدينة','City centre'],q:['أين القلب — وهل هو واحد؟','Where is the heart — and is there only one?'],layers:['zones','centres','overture','markets','inst','parking','busstops','busflow'],form:['دوائر متناسبة','Proportional circles']},
  {id:'climate',n:'04',t:['المناخ','Climate'],q:['أين الحرّ وأين أقل — وبكم درجة؟','Where is it hot, where less — and by how much?'],layers:['heat','ndvi','shadow','flood','water','buried','contours','relief','wind'],form:['حقل متصل + خطوط تساوٍ','Continuous field + isolines'],play:['heat','ndvi','flood','contours']},
  {id:'human',n:'05',t:['البعد الإنساني','Human dimension'],q:['أين الناس فعلًا — أين يشترون ويلتقون؟','Where are people actually — buying, meeting?'],layers:['photos','nightlights','rwi','reloc','inmig','emigration'],form:['كثافة نقاط','Dot density']},
  {id:'history',n:'06',t:['التطور التاريخي','Historical development'],q:['كيف نمت المدينة، ومن خطّطها، وبأي لغة معمارية؟','How did the city grow, who planned it, and in which architectural language?'],layers:['histext','histbuild','histplan'],form:['شريط زمن عمودي + حلقات النمو','Vertical time strip + growth rings']},
  {id:'renewal',n:'07',t:['التجديد الحضري','Urban renewal'],q:['أين تُعاد كتابة المدينة اليوم، ومن يقرر، ولمن؟','Where is the city being rewritten today, who decides, and for whom?'],layers:['plans','rhframe','renewal','reloc'],form:['مواقع مخططة + حدود المقاطعات','Hatched sites + arrondissement edges']}
 ];
 const RH_FRAME={ring:[[7325.6,16855.4],[8746.4,17788.7],[8279.8,18499.2],[6858.9,17565.8],[7325.6,16855.4]]};
 const state={};Object.keys(LAYERS).forEach(k=>state[k]={on:false,op:1});
 let order=[];
 // Timetable buses: hourly counts per street piece, decoded from base-62 strings (one per hour from h0).
 let busT=null,busHour=8,busPlay=null;const busCache={};
 // Per-building heights from GlobalBuildingAtlas (prep/gba_heights.py); the 100 m GHSL cell is the fallback.
 let gbaH=null;
 // Overture places (prep/overture_layer.py): flat [x,y,class,…] and 500 m cells [x,y,overture,osm].
 // Arrondissements (outlines + names) and Meta's wealth tiles [x0,y0,x1,y1,rwi,error] (prep/districts_rwi.py).
 let distD=null;
 // Emigration compass (prep/emigration_un.py): one arrow per destination from the frame centre, true bearing
 // from Casablanca, length and width ∝ √(people). Direction and size only: the map is not to world scale.
 let emig=null;
 // Oued Bouskoura (prep/bouskoura_buried.py + bouskoura_historic.py): open course, short OSM culverts,
 // the documented buried bed through the centre, and the undocumented stretch between them.
 let bousk=null;
 // Known markets (prep/markets_layer.py) and Mapillary photo points [x,y,id,year,pano] (prep/mapillary_points.py).
 let mkts=null,mly=null,mktPh=null;
 // Car parks from the studio packages (prep/parking_layer.py): OSM polygons + parking area per centre.
 let park=null,blk=null;const PARK_COL={street_side:'#9a9993',surface:'#e0a400',underground:'#f4f2ec','multi-storey':'#f4f2ec'};
 // Street-pattern cells measured once (Morph13.dump on the dev server) instead of on every first chapter open.
 let morphPre=null;
 // Migration arrows of the 1918/1938/1955 Schéma directeur maps (prep/kasmi_arrows.py); the timeline year picks the map.
 let kArrows=null;
 // Documented rehousing moves after slum clearance (prep/relocations.py): curved arrows origin → reception site.
 // Urban renewal (prep/renewal_layer.py): arrondissement outlines + renewal sites / intervention zones from the studio packages.
 let renew=null;let reloc=null;const MIG_COL={european:'#7ad7ff',muslim:'#ffb347',slum:'#ff4d24'};const EMIG_C=[-2226,15519],CASA_LL=[-7.6,33.57];
 let ovP=null;const OV_COL=['#e0a400','#ff7a59','#7ad7ff','#8ce0a0','#9a9a94'],OV_SHOW=['#FFC20E','#FFC20E','#F3F3ED','#8a8984','#5a5955'];   // OV_COL = print export; OV_SHOW = on screen (02.12 contrast)
 const heightOf=bd=>gbaH?.osm[bd.id]??data.hIndex?.get(Math.floor((bd.b[0]+bd.b[2])/200)+','+Math.floor((bd.b[1]+bd.b[3])/200));
 const BUS_CLASSES=[1,6,12,24,48,96],B62='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
 function busPaths(h){if(!busT)return null;if(busCache[h])return busCache[h];const row=busT.hours[h-busT.h0];if(!row)return null;
  const P=BUS_CLASSES.map(()=>null);for(let i=0;i<busT.segs.length;i++){const n=busN(row,i);if(n<1)continue;let c=0;while(c<BUS_CLASSES.length-1&&n>=BUS_CLASSES[c+1])c++;const p=P[c]||(P[c]=new Path2D()),q=busT.segs[i];p.moveTo(q[0],-q[1]);p.lineTo(q[2],-q[3])}
  return busCache[h]=P}
 // Hour change touches only the slider label and the legend line, so dragging the slider keeps working.
 function setBusHour(h){busHour=h;busClock=h*3600;document.querySelectorAll('[data-bushour]').forEach(i=>{if(+i.value!==h)i.value=h});document.querySelectorAll('[data-bushour-label]').forEach(s=>s.textContent=h+':00');
  document.querySelectorAll('[data-bushour-span]').forEach(s=>s.textContent=`${h}:00–${h+1}:00`);render()}
 const busN=(row,i)=>B62.indexOf(row[2*i])*62+B62.indexOf(row[2*i+1]);
 function busTotal(h){const row=busT?.hours[h-busT.h0];if(!row)return 0;let t=0;for(let i=0;i<busT.segs.length;i++)t+=busN(row,i);return t}

 /* ---------- data ---------- */
 function load(){if(data)return Promise.resolve();if(loading)return loading;
  loading=Promise.all([fetch('data/ex13.json').then(r=>r.json()),fetch('data/wind.json?v=2').then(r=>r.json()),fetch('data/layers13b.json?v=2').then(r=>r.ok?r.json():{layers:{}}).catch(()=>({layers:{}})),fetch('data/heights.json?v=1').then(r=>r.ok?r.json():null).catch(()=>null),fetch('data/history_buildings.json?v=1').then(r=>r.ok?r.json():null).catch(()=>null),
   fetch('data/hist_extents.json?v=2').then(r=>r.ok?r.json():null).catch(()=>null),
   fetch('data/bus_gtfs.json?v=1').then(r=>r.ok?r.json():null).then(g=>{busT=g}).catch(()=>null),
   fetch('data/bus_trips.json?v=1').then(r=>r.ok?r.json():null).then(g=>{busTrips=g}).catch(()=>null),
   fetch('data/heights_gba.json?v=1').then(r=>r.ok?r.json():null).then(g=>{gbaH=g}).catch(()=>null),
   fetch('data/places_overture.json?v=1').then(r=>r.ok?r.json():null).then(g=>{ovP=g}).catch(()=>null),
   fetch('data/districts.json?v=2').then(r=>r.ok?r.json():null).then(g=>{distD=g}).catch(()=>null),
   fetch('data/emigration_un.json?v=1').then(r=>r.ok?r.json():null).then(g=>{emig=g}).catch(()=>null),
   fetch('data/study.json?v=1').then(r=>r.ok?r.json():null).then(g=>{sqStudy=g}).catch(()=>null),
   fetch('data/world_emig.json?v=1').then(r=>r.ok?r.json():null).then(g=>{worldMap=g}).catch(()=>null),
   fetch('data/bouskoura_buried.json?v=3').then(r=>r.ok?r.json():null).then(g=>{bousk=g}).catch(()=>null),
   fetch('data/markets.json?v=1').then(r=>r.ok?r.json():null).then(g=>{mkts=g}).catch(()=>null),
   fetch('data/market_photos.json?v=1').then(r=>r.ok?r.json():null).then(g=>{mktPh=g?.photos||null;if(mktPh)for(const i in mktPh){const im=new Image();im.src='assets/markets/'+mktPh[i][0]}}).catch(()=>null),/* 05.12: one street photo per market (prep/market_photos.py), preloaded */
   void fetch('data/blocks.json?v=3').then(r=>r.ok?r.json():null).then(g=>{if(!g)return;const col={industrial:'#3a3936',medina:'#FFC20E',villa:'#46453f',slab:'#5f5e59',colonial:'#9b9993',rowhousing:'#bdbbb4',midrise:'#7c7a75',open:'#1c1c1b',mixed:'#2e2d2b'};/* 02.12 her rule: greys + one yellow = dense organic, the fabric nearest the karyan (small buildings, over 40% cover, irregular); industry told apart by grey hatching */for(const r of g.rules){if(!col[r[0]])col[r[0]]=r[3];r[3]=col[r[0]]}blk={raw:g,col,list:g.blocks.map(([t,c,gr,h,a,rect,f])=>{const r=[];for(let i=0;i<f.length;i+=2)r.push([f[i],f[i+1]]);return{t,c,gr,h,a,rect,r:[r],p:pathOf([r]),b:bbox([r])}})}}).catch(()=>null),
   fetch('data/parking.json?v=1').then(r=>r.ok?r.json():null).then(g=>{if(!g)return;park=g;for(const l of g.lots){l.p=pathOf(l.r);l.b=bbox(l.r)}
    // The centre table repeats its totals on every piece of a centre: sum the pieces' areas once per name.
    const c={};for(const x of g.centres){const o=c[x.name]||(c[x.name]={name:x.name,n:x.n,km2:x.km2,area:0});o.area+=x.area_km2}park.sum=Object.values(c)}).catch(()=>null),
   fetch('data/morph_pre.json?v=1').then(r=>r.ok?r.json():null).then(g=>{morphPre=g}).catch(()=>null),
   fetch('data/renewal.json?v=1').then(r=>r.ok?r.json():null).then(g=>{if(!g)return;for(const o of [...g.districts,...g.sites]){o.p=pathOf(o.r);o.b=bbox(o.r)}renew=g}).catch(()=>null),
   fetch('data/relocations.json?v=4').then(r=>r.ok?r.json():null).then(g=>{reloc=g}).catch(()=>null),
   fetch('data/kasmi_arrows.json?v=1').then(r=>r.ok?r.json():null).then(g=>{kArrows=g}).catch(()=>null),
   fetch('data/wind_gwa.json?v=1').then(r=>r.ok?r.json():null).then(g=>{gwa=g;if(g){const v=[];for(let j=0;j<g.ny;j++)for(let i=0;i<g.nx;i++){const a=g.v[j*g.nx+i];if(a>0&&inF([g.x0+(i+.5)*g.cell,g.y0+(j+.5)*g.cell]))v.push(a)}v.sort((a,b)=>a-b);gwaMed=v[v.length>>1]/10||2.6}}).catch(()=>null),
   fetch('data/mapillary_points.json?v=1').then(r=>r.ok?r.json():null).then(g=>{mly=g}).catch(()=>null),
   // Plans shown under the timeline: the latest one not after the cursor year. 1938 and 1955 are the
   // Schéma directeur 1975 schematics reproduced by Kasmi (1994), georeferenced in prep/georef_kasmi*.json.
   ...[[1918,'hist_1918'],[1938,'hist_kasmi1938'],[1942,'hist_1942'],[1955,'hist_kasmi1955']].map(([y,f])=>fetch(`data/${f}.json?v=1`).then(r=>r.ok?r.json():null).then(meta=>meta&&{year:y,meta}).catch(()=>null))]).then(([d,w,b,h,hb,he,...plans])=>{data=d;wind=w;Object.assign(data.layers,b.layers);data.history=hb;data.histExtents=he;data.histPlans=plans.filter(Boolean);
   if(h)data.hIndex=new Map(h.cells.map(([x,y,v])=>[Math.floor(x/h.res)+','+Math.floor(y/h.res),v]));
   if(h)data.layers.height={kind:'poly',features:h.cells.map(([x,y,v])=>({v,r:[[[x,y],[x+h.res,y],[x+h.res,y+h.res],[x,y+h.res],[x,y]]]}))};prepare()});return loading}
 const TOPO={hs:{b:[-16100,4775,15100,25350],img:Object.assign(new Image(),{onload:()=>{try{render()}catch(e){}},src:'assets/hillshade_soft.png?v=1'})},c5:null,rel:Object.assign(new Image(),{onload:()=>{try{render()}catch(e){}},src:'assets/hillshade_relief.png?v=1'})};
 fetch('data/contours5.json?v=1').then(r=>r.ok?r.json():null).then(g=>{if(!g)return;for(const f of g.features){f.p=pathOf(f.r);f.b=bbox(f.r)}TOPO.c5=g.features;try{render()}catch(e){}}).catch(()=>null);
 const pathOf=rings=>{const p=new Path2D();for(const r of rings)r.forEach((v,i)=>i?p.lineTo(v[0],-v[1]):p.moveTo(v[0],-v[1]));return p};
 const bbox=rings=>{let a=[1e9,1e9,-1e9,-1e9];for(const r of rings)for(const v of r){if(v[0]<a[0])a[0]=v[0];if(v[1]<a[1])a[1]=v[1];if(v[0]>a[2])a[2]=v[0];if(v[1]>a[3])a[3]=v[1]}return a};
 const inF=c=>c[0]>=FRAME[0]&&c[0]<=FRAME[2]&&c[1]>=FRAME[1]&&c[1]<=FRAME[3];
 // All Casa (fastdata.js, Package E): the map draws the whole city (inE); the 15 x 15 km frame stays the print frame (inF, SVG export).
 const EXT=window.CasaExtent||FRAME,inE=c=>c[0]>=EXT[0]&&c[0]<=EXT[2]&&c[1]>=EXT[1]&&c[1]<=EXT[3];
 function prepare(){
  for(const k in data.layers)for(const f of data.layers[k].features||[])if(f.r)f.b=bbox(f.r);
  data.busMax=Math.max(1,...(data.layers.bus_overlap?.features||[]).map(f=>f.n||1));
  data.stopMax=Math.max(1,...(data.layers.bus_stops?.features||[]).map(f=>f.n||1));
  if(window.Morph13){if(morphPre)Morph13.load(morphPre);else Morph13.compute(data.layers.built.features)}
  data.nightMax=Math.max(1,...(data.layers.night_lights?.cells||[]).map(c=>c[2]));
  data.hubIds=new Set((data.layers.transport_hubs?.features||[]).map(f=>f.c.join(',')));
  const P=data.layers.pois.features;
  data.commerce=P.filter(p=>COMMERCE.has(p.fclass)||FOOD.has(p.fclass)).filter(p=>inE(p.c));
  data.civic=P.filter(p=>CIVIC.has(p.fclass)).filter(p=>inE(p.c));
  data.stops=[...P.filter(p=>p.fclass==='bus_stop'||p.fclass==='tram_stop'),...data.layers.transport.features.filter(p=>/bus|tram|railway_station|taxi/.test(p.fclass||''))].filter(p=>inE(p.c));
  // 500 m grid of commerce + services → proportional circles (count per km²)
  const g=new Map(),s=500;for(const p of [...data.commerce,...data.civic]){const k=Math.floor(p.c[0]/s)+','+Math.floor(p.c[1]/s);g.set(k,(g.get(k)||0)+1)}
  data.centreCells=[...g].map(([k,n])=>{const [i,j]=k.split(',').map(Number);return{c:[(i+.5)*s,(j+.5)*s],n,d:n*4}}).sort((a,b)=>b.n-a.n);
  data.maxD=data.centreCells[0]?.d||1;
  data.contourMax=Math.max(...data.layers.contours.features.map(f=>f.v));
 }

 /* ---------- painting (world coords, y flipped) ---------- */
 /* ---------- 3D: isometric extrusion of the top visible cell layer (height = value) ---------- */
 let iso=false;const ISO_H=1600; // metres of column height at the layer's maximum, for legibility
 function isoProject(x,y,h,s){const dx=x-view.x,dy=y-view.y,u=(dx-dy)*.7071,w=(dx+dy)*.7071;return[W/2+u*s,H/2-w*s*.5-h*s]}
 function shade(rgb,f){const m=rgb.match(/\d+/g);return`rgb(${m.slice(0,3).map(v=>Math.round(v*f)).join(',')})`}
 function paintIso(ctx,vis,s){const k=vis.find(k=>LAYERS[k].type==='grid'||LAYERS[k].type==='value');
  ctx.save();const d=Math.min(devicePixelRatio||1,1.5);ctx.setTransform(d,0,0,d,0,0);
  if(state.boundary.on){ctx.strokeStyle='#e0a050';ctx.lineWidth=1.4;for(const f of data.layers.boundary.features)for(const r of f.r){ctx.beginPath();r.forEach((p,i)=>{const q=isoProject(p[0],p[1],0,s);i?ctx.lineTo(...q):ctx.moveTo(...q)});ctx.stroke()}}
  if(k){const def=LAYERS[k],fn=R[def.ramp],val=f=>def.type==='grid'?classOf(f.v,def.breaks):Math.max(0,Math.min(1,(f.v-def.min)/(def.max-def.min)));
   const list=data.layers[k].features.filter(f=>f.b&&inE([(f.b[0]+f.b[2])/2,(f.b[1]+f.b[3])/2])).map(f=>({f,t:val(f),w:((f.b[0]+f.b[2])/2-view.x)+((f.b[1]+f.b[3])/2-view.y)})).sort((a,b)=>b.w-a.w);
   ctx.globalAlpha=state[k].op;ctx.lineJoin='round';
   for(const {f,t} of list){const b=f.b,h=k==='height'?f.v*15:t*ISO_H*(k==='pop'?1:.6),c=fn(t),P=[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]],lo=P.map(p=>isoProject(p[0],p[1],0,s)),hi=P.map(p=>isoProject(p[0],p[1],h,s));
    if(h>1){for(const [i,j,f2] of [[0,1,.62],[1,2,.8]]){ctx.fillStyle=shade(c,f2);ctx.beginPath();ctx.moveTo(...lo[i]);ctx.lineTo(...lo[j]);ctx.lineTo(...hi[j]);ctx.lineTo(...hi[i]);ctx.closePath();ctx.fill()}}
    ctx.fillStyle=c;ctx.beginPath();hi.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fill()}}
  ctx.restore()}
 /* ---------- section: profiles of the cell layers and elevation along a drawn line ---------- */
 const section={pts:[],drawing:false,rows:null};
 const SEC_VARS=[['pop',['السكان','Population'],'/ha'],['built',['المبني','Built-up'],'%'],['height',['ارتفاع المباني','Building height'],'m'],['heat',['الحرارة','Heat'],'°C'],['ndvi',['NDVI','NDVI'],''],['elev',['الارتفاع','Elevation'],'m']];
 let samplers=null;
 function makeSamplers(){if(samplers)return samplers;samplers={};const B=200;
  const pip=(rings,x,y)=>{let c=false;for(const r of rings)for(let i=0,j=r.length-1;i<r.length;j=i++){if((r[i][1]>y)!==(r[j][1]>y)&&x<(r[j][0]-r[i][0])*(y-r[i][1])/(r[j][1]-r[i][1])+r[i][0])c=!c}return c};
  for(const k of ['pop','built','height','heat','ndvi']){const idx=new Map();for(const f of data.layers[k]?.features||[]){if(!f.b)continue;for(let i=Math.floor(f.b[0]/B);i<=Math.floor(f.b[2]/B);i++)for(let j=Math.floor(f.b[1]/B);j<=Math.floor(f.b[3]/B);j++){const q=i+','+j;(idx.get(q)||idx.set(q,[]).get(q)).push(f)}}
   samplers[k]=(x,y)=>{for(const f of idx.get(Math.floor(x/B)+','+Math.floor(y/B))||[])if(x>=f.b[0]&&x<=f.b[2]&&y>=f.b[1]&&y<=f.b[3]&&pip(f.r,x,y))return f.v;return null}}
  // Elevation ≈ value of the nearest 10 m contour vertex within 400 m.
  const E=new Map(),EB=400;for(const f of data.layers.contours.features)for(const r of f.r)for(const s of r){const [x,y]=typeof s==='string'?s.split(' ').map(Number):s;const q=Math.floor(x/EB)+','+Math.floor(y/EB);(E.get(q)||E.set(q,[]).get(q)).push([x,y,f.v])}
  samplers.elev=(x,y)=>{let best=null,bd=EB*EB;const i0=Math.floor(x/EB),j0=Math.floor(y/EB);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const p of E.get((i0+a)+','+(j0+b))||[]){const d=(p[0]-x)**2+(p[1]-y)**2;if(d<bd){bd=d;best=p[2]}}return best};
  return samplers}
 function computeSection(){const S=makeSamplers(),[A,B]=section.pts,len=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(20,Math.min(300,Math.round(len/50)));
  section.len=len;section.rows=SEC_VARS.map(([k])=>{const v=[];for(let i=0;i<=n;i++){const t=i/n;v.push(S[k](A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t))}return v})}
 function sectionSVG(){const w=300,rh=52,pad=34;let g='';
  SEC_VARS.forEach(([k,name,u],r)=>{const v=section.rows[r],ok=v.filter(x=>x!=null);const y0=r*rh+16;g+=`<text x="${pad}" y="${y0-4}" class="sl">${L(...name)}</text>`;if(!ok.length){g+=`<text x="${pad}" y="${y0+20}" class="sv">${L('لا بيانات على الخط','no data on this line')}</text>`;return}
   const mn=Math.min(...ok),mx=Math.max(...ok),sc=x=>y0+rh-12-(mx===mn?.5:(x-mn)/(mx-mn))*(rh-20);let d='',pen=false;v.forEach((x,i)=>{if(x==null){pen=false;return}const X=pad+(w-pad-4)*i/(v.length-1);d+=(pen?'L':'M')+X.toFixed(1)+' '+sc(x).toFixed(1);pen=true});
   g+=`<path d="${d}" fill="none" stroke="${['#f3cf87','#dcdcd4','#9fb2d6','#f7a13b','#4f9e48','#8fd0ff'][r]}" stroke-width="1.4"/><text x="${pad-3}" y="${y0+8}" class="sv" text-anchor="end">${fmt(mx,k==='ndvi'?2:0)}</text><text x="${pad-3}" y="${y0+rh-12}" class="sv" text-anchor="end">${fmt(mn,k==='ndvi'?2:0)}</text><text x="${w-2}" y="${y0-4}" class="sv" text-anchor="end">${u}</text>`});
  const H2=SEC_VARS.length*rh+20;g+=`<text x="${pad}" y="${H2-4}" class="sv">A</text><text x="${w-4}" y="${H2-4}" class="sv" text-anchor="end">B · ${fmt(section.len/1000,1)} km</text>`;
  return `<svg class="sectionChart" viewBox="0 0 ${w} ${H2}" width="100%" direction="ltr" style="direction:ltr"><style>.sl{font:600 9px sans-serif;fill:#eee}.sv{font:8px sans-serif;fill:#aaa}</style>${g}</svg><p class="tiny">${L('عيّنة كل ≈50 م. الارتفاع تقريبي من خطوط كنتور كل 10 م.','Sampled every ≈50 m. Elevation is approximate, from 10 m contours.')}</p>`}
 // A click (not a drag) near a photo dot opens that image in Mapillary's embedded viewer, in a window.
 let downAt=null;canvas.addEventListener('pointerdown',e=>{downAt=[e.clientX,e.clientY]});
 // 02.12 her note: "nobody understands you must zoom and click the dot". A click anywhere slides in a card with the nearest street photos (600 m),
 // in Mapillary's own viewer (no copy, no key on the site); arrows step through the nearest ones.
 const MLY_R=2000;let mlyNear=[],mlyI=0,mlyAt=null;
 function mlyHide(){mlyNear=[];mlyAt=null;document.getElementById('mly13')?.classList.remove('in')}
 function mlyShow(){let el=document.getElementById('mly13');if(!el){el=document.createElement('aside');el.id='mly13';document.body.append(el);
   el.addEventListener('click',e=>{const b=e.target.closest('[data-mlyn]');if(b&&mlyNear.length){mlyI=(mlyI+ +b.dataset.mlyn+mlyNear.length)%mlyNear.length;mlyShow()}if(e.target.closest('[data-mlyx]')){mlyHide();render()}})}
  const pt=mlyNear[mlyI];
  el.innerHTML=`<div class="mlyHead"><b>${L('صورة الشارع هنا','Street photo here')}</b>${pt?`<span dir="ltr">${mlyI+1} / ${mlyNear.length}</span>`:''}<button data-mlyx title="${L('إغلاق','Close')}">×</button></div>`+(pt?`<iframe src="https://www.mapillary.com/embed?image_key=${pt[2]}&style=photo" allowfullscreen title="Mapillary"></iframe><div class="mlyFoot"><button data-mlyn="-1">‹</button><span dir="ltr">${pt[3]}${pt[4]?' · 360°':''} · ${fmt(Math.hypot(pt[0]-mlyAt[0],pt[1]-mlyAt[1]),0)} m ${L('من ضغطتك','from your click')}</span><button data-mlyn="1">›</button></div><p class="tiny" dir="ltr">Mapillary contributors, CC BY-SA 4.0 · <a href="https://www.mapillary.com/app/?pKey=${pt[2]}" target="_blank" rel="noopener">${L('افتح في Mapillary','Open in Mapillary')} ↗</a></p>`
   :`<p class="mlyNone">${L(`لا صورة شارع على Mapillary ضمن ${MLY_R} م من هنا.`,`No Mapillary street photo within ${MLY_R} m of here.`)}</p>`);
  /* 04.12 her note: + a Street View link at the clicked point (Google decides if a panorama exists there) */
  if(mlyAt&&window.CasaGeo){const [lo,la]=CasaGeo.inverse(mlyAt[0],mlyAt[1]);el.insertAdjacentHTML('beforeend',`<p class="tiny mlySv"><a href="https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${la.toFixed(6)},${lo.toFixed(6)}" target="_blank" rel="noopener">${L('افتح Street View هنا','Open Street View here')} ↗</a></p>`)}
  requestAnimationFrame(()=>el.classList.add('in'));render()}
 canvas.addEventListener('pointerup',e=>{if(!topic||!state.photos?.on||!mly||!downAt||Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])>4)return;
  const p=world(e.clientX,e.clientY),R2=MLY_R*MLY_R,near=[];for(const pt of mly.pts){const d=(pt[0]-p[0])**2+(pt[1]-p[1])**2;if(d<R2)near.push([d,pt])}
  near.sort((a,b)=>a[0]-b[0]);mlyNear=near.slice(0,8).map(x=>x[1]);mlyI=0;mlyAt=p;mlyShow()});
 // in the photo moment a click belongs to the photo card, not to the building card underneath
 // (app.js asks Transform.pick first; claiming the click there keeps the building card closed)
 if(window.Transform?.pick){const tp=Transform.pick.bind(Transform);Transform.pick=(x,y)=>!!(topic&&state.photos?.on&&mly&&!tilt)||tp(x,y)}
 canvas.addEventListener('pointerdown',e=>{if(!section.drawing)return;e.stopImmediatePropagation();e.preventDefault();section.pts.push(world(e.clientX,e.clientY));
  if(section.pts.length===2){section.drawing=false;canvas.style.cursor='grab';computeSection();let el=wins.find(w=>w.dataset.ex==='section');if(!el)el=makeWin('section',L('مقطع A–B','SECTION A–B'),0,0,wins.length);el.querySelector('.winbody').innerHTML=sectionSVG()}
  fill();render()},{capture:true});
 // 3D buildings: in the tilted view every building (OSM + Microsoft) is extruded to its own height
 // (GlobalBuildingAtlas per building, else the 100 m GHSL mean). The roof is the footprint moved "up" by
 // the height (×1.6 so the tilt does not flatten it); far buildings are drawn first. Zoomed in only.
 function paintExtrusion(ctx,b,s){if(s<.12){return}const E=1.6,list=[];
  for(const bd of window.DNA?.buildings||[])if(overlap(bd.b,b))list.push(bd);
  if(typeof msGrid!=='undefined'){const seen=new Set();for(const arr of msGrid.values())for(const bd of arr)if(!seen.has(bd)&&overlap(bd.b,b)){seen.add(bd);list.push(bd)}}
  if(list.length>26000)return;list.sort((p,q)=>q.b[3]-p.b[3]);
  for(const bd of list){const h=heightOf(bd);if(!h)continue;const dz=h*E,q=bd.r[0],t=Math.min(1,h/30);
   ctx.fillStyle=`rgb(${Math.round(70+60*t)},${Math.round(70+55*t)},${Math.round(68+50*t)})`;ctx.beginPath();
   for(let i=0;i<q.length-1;i++){const A=q[i],B=q[i+1];ctx.moveTo(A[0],-A[1]);ctx.lineTo(B[0],-B[1]);ctx.lineTo(B[0],-(B[1]+dz));ctx.lineTo(A[0],-(A[1]+dz));ctx.closePath()}ctx.fill();
   ctx.fillStyle=R.height(.25+.75*t);ctx.beginPath();q.forEach((v,i)=>i?ctx.lineTo(v[0],-(v[1]+dz)):ctx.moveTo(v[0],-(v[1]+dz)));ctx.closePath();ctx.fill();
   ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=.6/s;ctx.stroke()}}
 // Tilted 3D view: the map, wind and bus canvases tilt together (CSS perspective), so every layer stays aligned.
 let tilt=false;function setTilt(on){tilt=on;if(on&&iso){iso=false;setIso(false)}window.TiltK=on?Math.cos(55*Math.PI/180):1;if(window.City3D){City3D.opt.buildings=on}showBuildings=on?false:base.buildings;if(on&&window.City3D&&!City3D.ready)toast(L('الـ3D يُجهَّز في الخلفية، ثوانٍ…','3D is being prepared in the background, a few seconds…'));render()}
 // Sun for the GPU shadow: a day of the year and a solar hour, played through the day on demand.
 let sunDay=355,sunHour=12,/* 04.12: same picker as Er-Rhamna: 21.3 / 21.6 / 21.9 / 21.12, default 12:00 */sunPlay=null;function setSun(){if(window.City3D)City3D.opt.sun=City3D.sunAt(sunDay,sunHour);document.querySelectorAll('[data-sunhour-label]').forEach(e=>e.textContent=`:${String(Math.round((sunHour%1)*60)).padStart(2,'0')}`);render()}
 // Build the 3D mesh quietly a few seconds after the site opens, so 3D and shadows are ready when asked for.
 setTimeout(function pre(){if(!window.DNA?.ready||typeof msGrid==='undefined'||!msGrid.size||!window.City3D){setTimeout(pre,1500);return}load().then(()=>new Promise(r=>setTimeout(r,80))).then(()=>{const list=[];const BR=(data?.layers.boundary?.features||[]).flatMap(f=>f.r),inCasa=(x,y)=>!BR.length||BR.some(r=>inRing(x,y,r));/* 04.12: 3D stops at the Casa boundary, outside stays a flat footprint */const add=bd=>{if(!bd.r?.[0]||bd.r[0].length<4)return;const p0=bd.r[0][0],h=inCasa(p0[0],p0[1])?(heightOf(bd)||6):.3;const r=bd.r[0].slice(0,-1);if(r.length>=3)list.push({r,h,ms:!!bd.ms})};for(const bd of DNA.buildings)add(bd);const seen=new Set();for(const a of msGrid.values())for(const bd of a)if(!seen.has(bd)){seen.add(bd);add(bd)}setTimeout(()=>{City3D.prepare(list,DNA.roads);City3D.opt.sun=City3D.sunAt(sunDay,sunHour)},80)})},4000);
 // The column view is drawn in its own projection: overlays that cannot follow it (wind, buses) pause while it is on.
 function setIso(on){if(on&&tilt){tilt=false;document.body.classList.remove('tilt13')}setWind(on?false:!!state.wind?.on);setBus(on?false:!!state.busflow?.on);iso=on;if(topic){showBuildings=on?false:topic.id==='morphology'||topic.id==='human';showRoads=on?false:base.streets}render()}

 // 04.12: every karyan of the reviewed survey (gone, standing, threatened; data/demolition_v4.json), thin light yellow, in every chapter
 let kyLine=null,kyGone=null,kyPts=[];fetch('data/demolition_v4.json?v='+Date.now().toString().slice(0,7)).then(r=>r.ok?r.json():null).then(d=>{if(!d?.sites)return;const p=new Path2D(),g=new Path2D();let n=0,ha=0;for(const x of d.sites)if(x.ring?.length>2){const q=pathOf([x.ring]);{let sx=0,sy=0;for(const v of x.ring){sx+=v[0];sy+=v[1]}kyPts.push([sx/x.ring.length,sy/x.ring.length])}p.addPath(q);if(x.status==='gone'){g.addPath(q);n++;ha+=x.area/1e4}}kyLine=p;kyGone={p:g,n,ha};render()}).catch(()=>null);
 function karyanLine(ctx,s){if(!kyLine)return;ctx.save();if(data.layers.boundary)clipCasa(ctx);/* 05.12: the sites outside Casa (from the booklet) stay in the data, hidden on the map */ctx.strokeStyle='rgba(243,243,237,.38)';/* 05.12 her call: white, yellow stays for the argument */ctx.lineWidth=.8/s;ctx.lineJoin='round';ctx.stroke(kyLine);ctx.restore()}
 function paint(ctx,bounds){
  stepFades();if(!data)return;const s=view.s,vis=window.Ex13World&&worldMap?['emigration']:order.filter(k=>state[k].on||state[k].fade>.01);if(!vis.length)return;
  if(iso){paintIso(ctx,[...vis].reverse(),s);return}
  if(tilt&&topic?.id==='morphology'&&data.layers.boundary){ctx.save();ctx.fillStyle='#ecebe6';for(const f of data.layers.boundary.features)ctx.fill(f.p||(f.p=pathOf(f.r)));ctx.restore()}/* 05.12: the figure-ground in 3D too: white Casa under the black volumes */
  for(const k of vis){if(k==='boundary'||k==='rhframe')continue;const def=LAYERS[k];
   if(def.type==='grid'||def.type==='value'||def.type==='shadow'){drawOpaque(ctx,k,def,bounds,s);continue}
   ctx.save();ctx.globalAlpha=state[k].op*(state[k].fade??1);
   if(def.frame&&clipFrame){ctx.beginPath();ctx.rect(FRAME[0],-FRAME[3],FRAME[2]-FRAME[0],FRAME[3]-FRAME[1]);ctx.clip()}
   draw[def.type](ctx,k,def,bounds,s);ctx.restore()}
  if(maskOut&&!state.emigration.on&&state.boundary.on!==undefined&&topic){ctx.save();const big=new Path2D();big.rect(-60000,-60000,120000,120000);for(const f of data.layers.boundary.features)big.addPath(f.p||(f.p=pathOf(f.r)));if((fgm()||state.relief?.on)&&window.Sea?.seaPath)big.addPath(Sea.seaPath);ctx.fillStyle=light?'rgba(244,244,240,.8)':'rgba(18,18,18,.86)';ctx.fill(big,'evenodd');ctx.restore()}
  if(fgm()&&window.Sea?.coastPath){ctx.save();ctx.fillStyle='#c4c4bf';ctx.fill(Sea.seaPath);ctx.strokeStyle='#111';ctx.lineWidth=1.3/s;ctx.lineJoin='round';ctx.stroke(Sea.coastPath);if(data.layers.boundary){ctx.lineWidth=1/s;for(const f of data.layers.boundary.features)ctx.stroke(f.p||(f.p=pathOf(f.r)))}ctx.restore()}/* 05.12: figure-ground keeps the sea, the shore and the Casa line */
  if(base.dimFrame&&!state.emigration.on&&topic){ctx.save();const big=new Path2D();big.rect(-60000,-60000,120000,120000);big.rect(FRAME[0],-FRAME[3],FRAME[2]-FRAME[0],FRAME[3]-FRAME[1]);ctx.fillStyle=light?'rgba(244,244,240,.7)':'rgba(22,22,22,.7)';ctx.fill(big,'evenodd');ctx.restore()}
  if(state.boundary.on){ctx.save();draw.outline(ctx,'boundary',LAYERS.boundary,bounds,s);ctx.restore()}
  /* 05.12 her call: the karyan lines are gone from the chapters */if(false)karyanLine(ctx,s);   /* 04.12 (2nd): lighter; not in history, not over the topography */   // 04.12 her note: the karyans always as a thin light-yellow line
  if(vis.includes('rhframe')){ctx.save();ctx.globalAlpha=state.rhframe.op*(state.rhframe.fade??1);draw.rhframe(ctx,'rhframe',LAYERS.rhframe,bounds,s);ctx.restore()}   // above the dim masks: it marks where the Rhino file was cut
  if(section.pts.length){ctx.save();ctx.strokeStyle='#ff4d40';ctx.fillStyle='#ff4d40';ctx.lineWidth=2/s;ctx.setLineDash([8/s,5/s]);const [A,B]=section.pts;ctx.beginPath();ctx.moveTo(A[0],-A[1]);if(B)ctx.lineTo(B[0],-B[1]);ctx.stroke();ctx.setLineDash([]);
   for(const [p,t] of [[A,'A'],[B,'B']]){if(!p)continue;ctx.beginPath();ctx.arc(p[0],-p[1],5/s,0,7);ctx.fill();ctx.save();ctx.setTransform(1,0,0,1,0,0);const d=Math.min(devicePixelRatio||1,1.5),q=screen(p[0],p[1]);ctx.setTransform(d,0,0,d,0,0);ctx.font='600 13px sans-serif';ctx.fillText(t,q[0]+8,q[1]-8);ctx.restore()}ctx.restore()}
  if(window.City3D){const o=City3D.opt,g=!!window.GLBase;o.shadow=!!(topic&&state.shadow?.on&&City3D.ready);const topo3=tilt&&state.contours?.on;/* 04.12: 3D topography shows the ground alone */o.buildings=tilt&&!topo3;o.base=g&&base.buildings&&!topo3;o.roads=g&&showRoads&&!topo3;o.groups=roadGroups;o.msHi=base.msHi;o.fg=!!window.Ex13FG;o.nolli=!!(topic&&topic.id==='morphology')/* 05.12 her «ما في figure to ground?»: also in 3D */}
  if(base.squares){paintSquares(ctx);sqCards()}
  // frame outline on top
  // (02.12 her decision: the 15x15 frame is for print only; exportSVG still draws it)
 }
 // Cell layers are filled and stroked in the same colour to close seams. Drawn straight onto the map at
 // partial opacity, those strokes overlap the fills and show as an outline around every cell, so draw the
 // layer opaque on a scratch canvas and apply the opacity once.
 let scratch=null;
 function drawOpaque(ctx,k,def,bounds,s){const c=ctx.canvas;scratch??=document.createElement('canvas');if(scratch.width!==c.width||scratch.height!==c.height){scratch.width=c.width;scratch.height=c.height}
  const o=scratch.getContext('2d');o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,scratch.width,scratch.height);o.setTransform(ctx.getTransform());
  if(def.frame&&clipFrame){o.save();o.beginPath();o.rect(FRAME[0],-FRAME[3],FRAME[2]-FRAME[0],FRAME[3]-FRAME[1]);o.clip()}
  const cc=(k==='pop'||k==='built'||k==='height'||topic?.id==='climate')&&data.layers.boundary;/* 05.12 her call: the climate pixels are cut at the Casa line, not dimmed */if(cc){o.save();clipCasa(o)}   // 04.12: cell layers stop at the Casa boundary
  draw[def.type](o,k,def,bounds,s);if(cc)o.restore();if(def.frame&&clipFrame)o.restore();
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=state[k].op*(state[k].fade??1);ctx.drawImage(scratch,0,0);ctx.restore()}
 // Night lights: a Gaussian-weighted average of the ≈460 m VIIRS cells, sampled at 50 m/px and coloured
 // with the night ramp. Every pixel stays within the range of its neighbouring cells; smoothing is for display.
 let glowCache=null;
 function nightGlow(){if(glowCache)return glowCache;const nl=data.layers.night_lights;if(!nl)return null;
  const res=50,cell=nl.cell_m[0],sig=cell*.6,reach=cell*1.5,xs=nl.cells.map(c=>c[0]),ys=nl.cells.map(c=>c[1]);
  const box=[Math.min(...xs)-cell,Math.min(...ys)-cell,Math.max(...xs)+cell,Math.max(...ys)+cell],w=Math.ceil((box[2]-box[0])/res),h=Math.ceil((box[3]-box[1])/res);
  const B=new Map(),bk=(x,y)=>Math.floor(x/reach)+','+Math.floor(y/reach);for(const c of nl.cells){const k=bk(c[0],c[1]);(B.get(k)||B.set(k,[]).get(k)).push(c)}
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const ctx2=cv.getContext('2d'),img=ctx2.createImageData(w,h),d=img.data;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=box[0]+(i+.5)*res,y=box[3]-(j+.5)*res,gx=Math.floor(x/reach),gy=Math.floor(y/reach);let sw=0,sv=0;
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const c of B.get((gx+a)+','+(gy+b))||[]){const dd=(c[0]-x)**2+(c[1]-y)**2;if(dd>reach*reach)continue;const wt=Math.exp(-dd/(2*sig*sig));sw+=wt;sv+=wt*c[2]}
   if(!sw)continue;const t=Math.pow(Math.min(1,sv/sw/data.nightMax),.75),rgb=R.night(t).match(/\d+/g),p=(j*w+i)*4;d[p]=+rgb[0];d[p+1]=+rgb[1];d[p+2]=+rgb[2];d[p+3]=Math.round(255*Math.min(1,sw*1.4)*Math.min(1,.25+t))}
  ctx2.putImageData(img,0,0);return glowCache={canvas:cv,box}}
 function clipCasa(ctx){const p=new Path2D();for(const f of data.layers.boundary.features)p.addPath(f.p||(f.p=pathOf(f.r)));ctx.clip(p)}
 const vis=(f,b)=>!f.b||overlap(f.b,b);
 /* 04.12 her note: streets as their own layer, by hierarchy (built once from DNA.roads) */
 let stP=null;function streetPaths(){if(stP||!window.DNA?.roads)return stP;const P={major:new Path2D(),local:new Path2D(),walking:new Path2D()};for(const r of DNA.roads){const t=r.t||'',g=/motorway|trunk|primary|secondary|tertiary/.test(t)?'major':/footway|path|pedestrian|steps|cycleway|track|bridleway/.test(t)?'walking':'local';for(const part of r.r)part.forEach((v,i)=>i?P[g].lineTo(v[0],-v[1]):P[g].moveTo(v[0],-v[1]))}return stP=P}
 const draw={
  streets(ctx,k,def,b,s){const P=streetPaths();if(!P)return;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='rgba(14,14,14,.9)';ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);ctx.restore();ctx.lineCap=ctx.lineJoin='round';
   ctx.strokeStyle='#5a5a57';ctx.lineWidth=.6/s;ctx.setLineDash([2/s,2/s]);ctx.stroke(P.walking);ctx.setLineDash([]);ctx.strokeStyle='#a3a29b';ctx.lineWidth=1/s;ctx.stroke(P.local);ctx.strokeStyle='#f4f2ec';ctx.lineWidth=2.8/s;ctx.stroke(P.major)},
  plans(ctx,k,def,b,s){if(!window.Imagery?.drawPlansLayer)return;/* 04.12 her note: the plans are the background, as a NEGATIVE (white paper → black, colours → greys), so the sites on top never vanish on white */ctx.save();ctx.filter='invert(1) grayscale(1) contrast(1.15)';ctx.globalAlpha*=.8;Imagery.drawPlansLayer(ctx,b,1);ctx.restore()},
  rhframe(ctx,k,def,b,s){const R=RH_FRAME,p=R.p||(R.p=pathOf([R.ring]));ctx.fillStyle='rgba(0,184,217,.14)';ctx.fill(p);ctx.strokeStyle='#0b0b0b';ctx.lineWidth=5/s;ctx.stroke(p);ctx.strokeStyle='#ffffff';ctx.lineWidth=2.4/s;ctx.setLineDash([10/s,5/s]);ctx.stroke(p);ctx.setLineDash([]);
   ctx.fillStyle='#ffffff';for(const v of R.ring.slice(0,4)){ctx.fillRect(v[0]-3/s,-v[1]-3/s,6/s,6/s)}vtag(ctx,R.ring[3][0],R.ring[3][1],L('إطار ملف Rhino · 1700×850 م','Rhino base frame · 1700×850 m'),'#ffffff')},
  grid(ctx,k,def,b,s){/* 04.12: built-up = same filled grey cells as population (hatching retired) */const fn=R[def.ramp];ctx.lineWidth=.7/s;for(const f of data.layers[k].features){if(!vis(f,b))continue;const c=fn(classOf(f.v,def.breaks)),p=f.p||(f.p=pathOf(f.r));ctx.fillStyle=ctx.strokeStyle=c;ctx.fill(p);ctx.stroke(p)}},
  value(ctx,k,def,b,s){const fn=R[def.ramp];ctx.lineWidth=.7/s;for(const f of data.layers[k].features){if(!vis(f,b))continue;const c=fn((f.v-def.min)/(def.max-def.min)),p=f.p||(f.p=pathOf(f.r));ctx.fillStyle=ctx.strokeStyle=c;ctx.fill(p);ctx.stroke(p)}},
  fill(ctx,k,def,b){ctx.fillStyle=k==='flood'?hatch(ctx,C_BLUE,5,45,1.2):def.color;if(k!=='flood')ctx.globalAlpha*=def.alpha;for(const f of data.layers[k].features)if(vis(f,b))ctx.fill(f.p||(f.p=pathOf(f.r)),'evenodd')},
  line(ctx,k,def,b,s){if(k==='rail'){/* 04.12 her note: «rail lines» was listed but not seen (the base under the GL map does not draw it). It belongs to Morphology, where it cuts the fabric: a grey rail with white ties */if(topic?.id!=='morphology'||fgm())return;ctx.save();ctx.lineCap='butt';for(const f of data.layers.rail.features)if(vis(f,b)){const p=f.p||(f.p=pathOf(f.r));ctx.strokeStyle='#0b0b0b';ctx.lineWidth=4.5/s;ctx.stroke(p);ctx.strokeStyle='#c9c7c0';ctx.lineWidth=2.2/s;ctx.stroke(p);ctx.strokeStyle='#0b0b0b';ctx.lineWidth=1.4/s;ctx.setLineDash([6/s,6/s]);ctx.stroke(p);ctx.setLineDash([])}ctx.restore();return}ctx.strokeStyle=def.color;ctx.lineWidth=def.w/s;for(const f of data.layers[k].features)if(vis(f,b))ctx.stroke(f.p||(f.p=pathOf(f.r)))},
  outline(ctx,k,def,b,s){ctx.strokeStyle='#f4f2ec';ctx.lineWidth=1.4/s;for(const f of data.layers[k].features)ctx.stroke(f.p||(f.p=pathOf(f.r)))},
  water(ctx,k,def,b,s){ctx.strokeStyle=C_BLUE;ctx.lineWidth=.8/s;for(const f of data.layers.streams.features)if(vis(f,b))ctx.stroke(f.p||(f.p=pathOf(f.r)));ctx.strokeStyle=C_BLUE;ctx.lineWidth=2/s;for(const f of data.layers.bouskoura.features)ctx.stroke(f.p||(f.p=pathOf(f.r)))},
  /* 05.12 her reference (a grey shaded relief, cut at the border): the strong relief, opaque grey, inside Casa only; outside dark, the sea left open */
  relief(ctx,k,def,b,s){const I=TOPO.rel,H=TOPO.hs;ctx.save();const big=new Path2D();big.rect(-60000,-60000,120000,120000);if(data.layers.boundary)for(const f of data.layers.boundary.features)big.addPath(f.p||(f.p=pathOf(f.r)));if(window.Sea?.seaPath)big.addPath(Sea.seaPath);ctx.fillStyle='#161616';ctx.fill(big,'evenodd');if(window.Sea?.seaPath){ctx.fillStyle='#3a3a38';ctx.fill(Sea.seaPath);ctx.strokeStyle='#d8d8d3';ctx.lineWidth=1/s;ctx.stroke(Sea.coastPath)}ctx.restore();
   if(!I.complete||!I.naturalWidth||!data.layers.boundary)return;ctx.save();clipCasa(ctx);ctx.imageSmoothingQuality='high';ctx.drawImage(I,H.b[0],-H.b[3],H.b[2]-H.b[0],H.b[3]-H.b[1]);ctx.restore()},
  contours(ctx,k,def,b,s){/* her A8 (01.12): the streets step back under the topography. 02.12 her note «أكثر خطوط مع الأرقام، والـ shade نفس الكاريان بس أهدى»:
   a soft grey hillshade (prep/topo_soft.py, z x1.5), lines every 5 m when you come closer (the in-between ones traced on the same surface),
   every 10 m line carries its height, small, along the line; 50 m a little brighter. Grey and white only. */
   const rel=state.relief?.on;if(!rel){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='rgba(22,22,22,.84)';ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);ctx.restore()}
   const H=TOPO.hs;if(!rel&&H.img.complete&&H.img.naturalWidth){/* 04.12 her note: hillshade exaggerated (contrast on the soft shade), Casa light, outside dark */const di=()=>ctx.drawImage(H.img,H.b[0],-H.b[3],H.b[2]-H.b[0],H.b[3]-H.b[1]);
    /* the shade lives in the PNG's alpha (0-34), so it is exaggerated by stacking: x2 outside, x5 inside Casa + a light veil */
    /* 04.12 (2nd): she did not like the stacked version, back to the soft shade of 02.12 */ctx.save();ctx.imageSmoothingQuality='high';di();ctx.restore()}
   if(TOPO.c5&&s>=.05&&!tilt)for(const f of TOPO.c5){if(!vis(f,b))continue;ctx.strokeStyle=rel?'#9d9d98':'#4c4c49';ctx.lineWidth=.45/s;ctx.stroke(f.p)}
   const step=10,lab=[];
   /* 04.12 her note: topography in 3D when the 3D view is on: each contour lifted by its height (x exaggeration), low to high, so the
      tilted map shows the ground as stacked lines; no labels there */
   if(tilt){const E=4*(window.City3D?.opt.exag||3),F=[...data.layers.contours.features].filter(f=>f.v%5===0&&f.v>0).sort((p,q)=>p.v-q.v);for(const f of F){const major=f.v%50===0;ctx.save();ctx.translate(0,-f.v*E);ctx.strokeStyle=major?'#dcdcd7':f.v%10?'#5a5a57':'#8c8b86';ctx.lineWidth=(major?1.1:.6)/s;ctx.stroke(f.p||(f.p=pathOf(f.r)));ctx.restore()}return}
   for(const f of data.layers.contours.features){if(f.v%step||!vis(f,b))continue;const major=f.v%50===0;ctx.strokeStyle=rel?(major?'#1a1a19':'#5e5e5a'):major?'#b3b3ae':'#74746f';ctx.lineWidth=(major?1:.55)/s;ctx.stroke(f.p||(f.p=pathOf(f.r)));if(f.v>0&&(s>=.05||major))lab.push(f)}
   // the heights: one every ~320 px along each line, upright, with a dark halo so the line reads as broken under the number
   ctx.save();ctx.font='400 9.5px "Readex Pro",Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
   const GAP=320/s;for(const f of lab){const txt=String(f.v);for(const r of f.r){let acc=GAP*.5;for(let n=1;n<r.length;n++){const a=r[n-1],c=r[n],dx=c[0]-a[0],dy=c[1]-a[1],L0=Math.hypot(dx,dy);acc+=L0;if(acc<GAP)continue;acc=0;
     const x=(a[0]+c[0])/2,y=(a[1]+c[1])/2;if(x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;let ang=Math.atan2(-dy,dx);if(ang>Math.PI/2)ang-=Math.PI;else if(ang<-Math.PI/2)ang+=Math.PI;
     ctx.save();ctx.translate(x,-y);ctx.rotate(ang);ctx.scale(1/s,1/s);ctx.lineWidth=4;ctx.strokeStyle=rel?'#ececE8':'#161616';ctx.strokeText(txt,0,0);ctx.fillStyle=rel?(f.v%50?'#4a4a47':'#111'):f.v%50?'#a3a39e':'#dcdcd7';ctx.fillText(txt,0,0);ctx.restore()}}}
   ctx.restore()},
  // 02.12 contrast: residential a flat grey plane (no hatch, it vanished under the white streets), industry the one yellow (the argument), commerce white hatch
  landuse(ctx,k,def,b){const H={residential:null,commercial:hatch(ctx,'#F3F3ED',4,45,1.4),industrial:hatch(ctx,'#FFC20E',4,-45,1.8),park:hatch(ctx,'#8a8984',5,0,1.2),farmland:hatch(ctx,'#5a5955',9,90,1.2)},F={residential:'rgba(128,127,121,.5)',industrial:'rgba(255,194,14,.22)'};for(const f of data.layers.landuse.features){if(!vis(f,b))continue;const h=H[f.fclass];if(h===undefined)continue;const p=f.p||(f.p=pathOf(f.r));ctx.fillStyle=F[f.fclass]||'rgba(22,22,22,.62)';ctx.fill(p);if(h){ctx.fillStyle=h;ctx.fill(p)}}},
  circles(ctx,k,def,b,s){for(const c of data.centreCells){if(c.n<3)continue;const r=Math.sqrt(c.d/data.maxD)*480,hi=c.d>data.maxD*.5;ctx.fillStyle=hi?'rgba(255,194,14,.28)':'rgba(22,22,22,.55)';ctx.beginPath();ctx.arc(c.c[0],-c.c[1],r,0,7);ctx.fill();ring_(ctx,c.c[0],c.c[1],r,'rgba(22,22,22,.85)',s,hi?5.5:4);ring_(ctx,c.c[0],c.c[1],r,hi?'#FFC20E':'#F3F3ED',s,hi?2.4:1.4)}},
  civic(ctx,k,def,b,s){ctx.fillStyle='#fff';ctx.strokeStyle='#111';ctx.lineWidth=1/s;const r=Math.max(25,3.2/s);for(const p of data.civic){ctx.beginPath();ctx.rect(p.c[0]-r,-p.c[1]-r,2*r,2*r);ctx.fill();ctx.stroke()}},
  stops(ctx,k,def,b,s){ctx.fillStyle='#ff3b30';const r=Math.max(12,1.8/s);for(const p of data.stops){ctx.beginPath();ctx.arc(p.c[0],-p.c[1],r,0,7);ctx.fill()}},
  // Each OSM footprint takes its own GlobalBuildingAtlas height (else its 100 m cell average) and is swept
  // along the shadow direction by h / tan(sun altitude); footprints are drawn on top. Street scale only.
  // Street scale only: at s 0.28 one frame took 1–2 s (tens of thousands of swept edges), at s 0.88 ≈ 36 ms.
  shadow(ctx,k,def,b,s){if(window.City3D?.ready)return;if(!data.hIndex||s<.7)return;const S=SUN[sun],L=1/Math.tan(S.alt*Math.PI/180),a=(S.az+180)*Math.PI/180,ux=Math.sin(a),uy=Math.cos(a),p=new Path2D(),fp=new Path2D();
   // The shadow is the area swept from each corner of the footprint to the same corner moved by h/tan(alt):
   // every edge quad and the moved roof, all wound the same way so nonzero fill unions them (no cancelling).
   const poly=(pts)=>{let a=0;for(let i=0;i<pts.length;i++){const P=pts[i],Q=pts[(i+1)%pts.length];a+=P[0]*Q[1]-Q[0]*P[1]}if(a<0)pts=pts.slice().reverse();pts.forEach((v,i)=>i?p.lineTo(v[0],-v[1]):p.moveTo(v[0],-v[1]));p.closePath()};
   for(const bd of buildings){if(!overlap(bd.b,b))continue;const h=heightOf(bd);if(!h)continue;const dx=ux*h*L,dy=uy*h*L,q=bd.r[0];
    for(let i=0;i<q.length-1;i++){const A=q[i],B=q[i+1];poly([A,B,[B[0]+dx,B[1]+dy],[A[0]+dx,A[1]+dy]])}
    poly(q.slice(0,-1).map(v=>[v[0]+dx,v[1]+dy]));
    q.forEach((v,i)=>i?fp.lineTo(v[0],-v[1]):fp.moveTo(v[0],-v[1]));fp.closePath()}
   ctx.fillStyle=light?'#2a2f55':'#6f7cff';ctx.fill(p,'nonzero');ctx.fillStyle=light?'#9a9a94':'#d8d6cf';ctx.fill(fp,'nonzero')},
  histplan(ctx,k,def,b,s){window.Timeline13?.paintPlan(ctx,state[k].op)},
  renewal(ctx,k,def,b,s){if(!renew)return;
   // arrondissement: thin dashed white edge · site: red hatch + solid edge (Sidi Belyout intervention zones: dashed)
   for(const a of renew.districts){ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=1.3/s;ctx.setLineDash([6/s,4/s]);ctx.stroke(a.p);ctx.setLineDash([])}
   for(const z of renew.sites){ctx.fillStyle='rgba(255,194,14,.14)';ctx.fill(z.p,'evenodd');ctx.fillStyle=hatch(ctx,C_RED,7,45,1);ctx.fill(z.p,'evenodd');
    ctx.setLineDash(z.kind==='zone'?[5/s,3/s]:[]);ctx.strokeStyle='#0b0b0b';ctx.lineWidth=5/s;ctx.stroke(z.p);ctx.strokeStyle=C_RED;ctx.lineWidth=2.2/s;ctx.stroke(z.p);ctx.setLineDash([])}
   /* 05.12 her note «المورنيش فنص البحر؟ في ازاحة»: the bbox top-centre of a diagonal site (the Corniche) lay in the sea; the tag now starts on the site: its vertex nearest the bbox centre */
   for(const z of renew.sites){if(!z.a){const bb=z.b,cx=(bb[0]+bb[2])/2,cy=(bb[1]+bb[3])/2;let best=null,d=1e18;const walk=r=>{if(typeof r[0][0]==='number'){for(const q of r){const e=(q[0]-cx)**2+(q[1]-cy)**2;if(e<d){d=e;best=q}}}else r.forEach(walk)};walk(z.r);z.a=best||[cx,bb[3]]}const t=z.name+' · '+z.ha+' ha';if(z.up===undefined){const c=document.createElement('canvas').getContext('2d'),B=new Path2D();for(const f of data.layers.boundary.features)B.addPath(f.p||(f.p=pathOf(f.r)));c.font='600 10px sans-serif';const reach=(46+c.measureText(t).width+10)/s;z.up=c.isPointInPath(B,z.a[0],-(z.a[1]+reach))}vtag(ctx,z.a[0],z.a[1],t,C_RED,z.up?46:-46)}},
  /* 05.12 her «في ناس كثير تجي للكاريان وهي اصلا من كازا … داتا واثباتات … انماط الهجرة اكثر»: Beier 2019 (sourced numbers only).
     IN: of the 243 Er-Rhamna residents not born there, 63 % came from formal Casablanca neighbourhoods (he names Hay Hassani and Hay El Falah, escaping rent),
     8.6 % from other Casa karyans, 22.2 % straight from the countryside, 4.1 % other cities, 1.6 % region/abroad. WAIT: Karyan Central's demolished households
     rented while their plots were built: 47.4 % in Hay Mohammadi, 38.7 % elsewhere in formal Casa, 13.5 months on average. OUT = the reloc layer. */
  inmig(ctx,k,def,b,s){const RH=[7609,17526],HH=[-7347,15294],CC=reloc?.places?.carrieres||[3495,17598],HM=[3913,16981],W='rgba(243,243,237,.88)';
   const arc=(a,c,w,dash,bend)=>{const mx=(a[0]+c[0])/2,my=(a[1]+c[1])/2,dx=c[0]-a[0],dy=c[1]-a[1],qx=mx-dy*bend,qy=my+dx*bend;ctx.save();ctx.strokeStyle=W;ctx.lineWidth=w/s;ctx.lineCap='round';ctx.setLineDash(dash?[6/s,5/s]:[]);ctx.beginPath();ctx.moveTo(a[0],-a[1]);ctx.quadraticCurveTo(qx,-qy,c[0],-c[1]);ctx.stroke();ctx.setLineDash([]);
    const tx=c[0]-qx,ty=c[1]-qy,l=Math.hypot(tx,ty)||1,ux=tx/l,uy=ty/l,h=10/s;ctx.fillStyle=W;ctx.beginPath();ctx.moveTo(c[0],-c[1]);ctx.lineTo(c[0]-ux*h-uy*h*.5,-(c[1]-uy*h+ux*h*.5));ctx.lineTo(c[0]-ux*h+uy*h*.5,-(c[1]-uy*h-ux*h*.5));ctx.closePath();ctx.fill();ctx.restore();return t=>[(1-t)**2*a[0]+2*(1-t)*t*qx+t*t*c[0],(1-t)**2*a[1]+2*(1-t)*t*qy+t*t*c[1]]};
   const txt=(wx,wy,t,dy=0,col='#F3F3ED')=>{const [x,y]=screen(wx,wy);ctx.save();const d=Math.min(devicePixelRatio||1,1.5);ctx.setTransform(d,0,0,d,0,0);ctx.font='600 11px "Readex Pro","Noto Kufi Arabic",sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(14,14,14,.9)';ctx.strokeText(t,x,y+dy);ctx.fillStyle=col;ctx.fillText(t,x,y+dy);ctx.restore()};
   const m1=arc(HH,RH,3.2,false,.12)(.22);txt(m1[0],m1[1],L('من الأحياء الرسمية (مثل الحي الحسني)، هربًا من الكراء','from formal neighbourhoods (e.g. Hay Hassani), escaping rent'),-8);
   arc(CC,HM,2.4,true,-.35);txt(HM[0],HM[1],L('انتظار البناء: 47٪ استأجروا في الحي المحمدي، 13.5 شهرًا','waiting for the plot: 47 % rented in Hay Mohammadi, 13.5 months'),22);
   txt(CC[0],CC[1],L('كاريان سنترال','Karyan Central'),-12,'#bdbcb6');
   /* 05.12 her «more patterns, not only arrows»: 100 dots, 1 dot = 1 % of the 243 residents not born in Er-Rhamna (Beier 2019), each group set where it came from.
      Formal Casa at Hay Hassani (named by the survey, with Hay El Falah); other karyans on the nearest karyan sites of the reviewed survey (the survey does not
      name them: placement illustrative); the countryside and other cities at the map edge, inland and toward Rabat. */
   {const d_=Math.min(devicePixelRatio||1,1.5),dot=(c,n,col,lab,dy)=>{const [x,y]=screen(c[0],c[1]);ctx.save();ctx.setTransform(d_,0,0,d_,0,0);ctx.fillStyle=col;ctx.strokeStyle='#0e0e0e';ctx.lineWidth=1.4;for(let j=0;j<n;j++){const r=5*Math.sqrt(j+.5),t=j*2.39996;ctx.beginPath();ctx.arc(x+r*Math.cos(t),y+r*Math.sin(t),2.6,0,7);ctx.stroke();ctx.fill()}ctx.restore();if(lab)txt(c[0],c[1],lab,dy)},
     ln=(a,c)=>{ctx.save();ctx.strokeStyle='rgba(243,243,237,.35)';ctx.lineWidth=1/s;ctx.setLineDash([2/s,4/s]);ctx.beginPath();ctx.moveTo(a[0],-a[1]);ctx.lineTo(c[0],-c[1]);ctx.stroke();ctx.restore()};
    dot(HH,63,'#FFC20E',L('63 نقطة: أحياء رسمية في كازا','63 dots: formal Casa neighbourhoods'),48);
    const kk=kyPts.map(p=>[p,Math.hypot(p[0]-RH[0],p[1]-RH[1])]).filter(q=>q[1]>900&&q[1]<9000).sort((p,q)=>p[1]-q[1]).slice(0,9).map(q=>q[0]);for(const p of kk){ln(p,RH);dot(p,1,'#ffe08a')}if(kk.length)txt(kk[0][0],kk[0][1],L('9 نقاط: كاريانات أخرى','9 dots: other karyans'),-40,'#ffe08a');
    const CS=[6200,14300],OC=[10600,14900];/* inland, south-east of the karyan (kept clear of the card) */ln(CS,RH);ln(OC,RH);dot(CS,22,'#d6d5ce',L('22 نقطة: من الريف','22 dots: from the countryside'),34);dot(OC,4,'#d6d5ce',L('4: مدن أخرى · 2: الخارج والجهة','4: other cities · 2: abroad + region'),26);dot([OC[0]+450,OC[1]],2,'#9a9994')}
   /* the 100 % bar at Er-Rhamna: inside Casa in yellow (the argument), the rest in greys */
   const [x,y]=screen(RH[0],RH[1]);ctx.save();const d=Math.min(devicePixelRatio||1,1.5);ctx.setTransform(d,0,0,d,0,0);ctx.fillStyle='#FFC20E';ctx.beginPath();ctx.arc(x,y,4,0,7);ctx.fill();
   const segs=[[63,'#FFC20E'],[8.6,'#ffe08a'],[22.2,'#8c8b86'],[4.1,'#5e5d59'],[1.6,'#3d3c39']],BW=180,cr=document.getElementById('moment13')?.getBoundingClientRect(),cardR=!!(cr&&cr.width&&cr.left>innerWidth/2);let bx=x-BW/2;const by=y+12;/* 05.12: below the point, kept off the card */if(cr&&cr.width){if(cardR&&bx+BW>cr.left-8)bx=cr.left-8-BW;if(!cardR&&bx<cr.right+8)bx=cr.right+8}let o=0;for(const [v,c] of segs){ctx.fillStyle=c;ctx.fillRect(bx+o,by,BW*v/99.5,9);o+=BW*v/99.5}
   ctx.font='600 11px "Readex Pro","Noto Kufi Arabic",sans-serif';ctx.textAlign=cardR?'right':'left';const tx_=cardR?bx+BW:bx;ctx.lineWidth=3;ctx.strokeStyle='rgba(14,14,14,.9)';const t1=L('الرحامنة: من أين جاء السكان؟ 72٪ من داخل كازا','Er-Rhamna: where did the residents come from? 72 % from inside Casa');ctx.strokeText(t1,tx_,y-8);ctx.fillStyle="#F3F3ED";ctx.fillText(t1,tx_,y-8);ctx.restore()},
  reloc(ctx,k,def,b,s){if(!reloc)return;/* 04.12 her note «كمية الهدم، وين راحوا الناس؟»: every karyan erased 2015-2026 (reviewed survey) under the two documented moves */if(kyGone){ctx.save();if(data.layers.boundary)clipCasa(ctx);ctx.fillStyle='rgba(255,194,14,.5)';ctx.fill(kyGone.p);ctx.restore()}const P=reloc.places,A=reloc.areas,Y='#FFC20E',WH='#F3F3ED',dash=[6/s,4/s];ctx.lineCap='round';
   /* 04.12 her language (prep/relocations.py): the erased karyan = yellow fill (the argument); the move = a thin white curve whose
      width is the households, one scale for every pair; the reception site = a white outline, dashed + "approx" when the place is
      approximate. No red, no orange, no glow. */
   const circ=a=>{const p=new Path2D();p.arc(a.c[0],-a.c[1],a.r,0,7);return p};
   for(const a of Object.values(A)){const p=a.p||(a.p=a.rings?pathOf(a.rings):circ(a));a.b||(a.b=a.rings?bbox(a.rings):[a.c[0]-a.r,a.c[1]-a.r,a.c[0]+a.r,a.c[1]+a.r]);
    if(a.kind==='karyan'){ctx.fillStyle=a.exact?Y:'rgba(255,194,14,.4)';ctx.fill(p,'evenodd');if(!a.exact){ctx.strokeStyle=Y;ctx.lineWidth=1.3/s;ctx.setLineDash(dash);ctx.stroke(p);ctx.setLineDash([])}}
    else{ctx.strokeStyle=WH;ctx.lineWidth=1.3/s;ctx.setLineDash(a.exact?[]:dash);ctx.stroke(p);ctx.setLineDash([])}}
   const lw=hh=>hh/1000*.75;   // px of line per 1,000 households
   for(const m of reloc.moves){const [x0,y0]=P[m.from],[x1,y1]=P[m.to],mx=(x0+x1)/2-(y1-y0)*.18,my=(y0+y1)/2+(x1-x0)*.18;
    ctx.strokeStyle=WH;ctx.lineWidth=lw(m.hh)/s;ctx.beginPath();ctx.moveTo(x0,-y0);ctx.quadraticCurveTo(mx,-my,x1,-y1);ctx.stroke();m._mid=[(x0+2*mx+x1)/4,(y0+2*my+y1)/4]}
   // words in screen pixels, small, with a dark halo: km on the line, the name under each place, "approx" under an approximate one
   ctx.save();const dpr=Math.min(devicePixelRatio||1,1.5);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.textAlign='center';ctx.lineJoin='round';
   const txt=(t,X,Yp,f,c)=>{ctx.font=f;ctx.lineWidth=3.5;ctx.strokeStyle='#161616';ctx.strokeText(t,X,Yp);ctx.fillStyle=c;ctx.fillText(t,X,Yp)};
   const done=new Set();
   for(const m of reloc.moves){if(m.km){const [X,Yp]=screen(m._mid[0],m._mid[1]);ctx.direction='ltr';txt(m.km+' km',X,Yp-6,'700 11px Arial,sans-serif',WH)}
    [[m.from,(m.short||m.name)[0]],[m.to,(m.short||m.name)[1]]].forEach(([key,nm])=>{if(done.has(key))return;done.add(key);const a=A[key],[X,Yp]=screen((a.b[0]+a.b[2])/2,a.b[1]);
     ctx.direction='inherit';txt(L(...nm),X,Yp+14,'600 11px "Readex Pro","Noto Kufi Arabic",Arial,sans-serif',a.kind==='karyan'?Y:WH);if(!a.exact){ctx.direction='ltr';txt('approx',X,Yp+27,'400 9.5px Arial,sans-serif','#b9b8b2')}})}
   ctx.restore()},
  histmig(ctx,k,def,b,s){if(!kArrows||!window.Timeline13)return;const yr=Timeline13.year,key=['1955','1938','1918'].find(y=>+y<=yr);if(!key)return;
   ctx.lineCap='round';for(const m of kArrows[key]){const [x0,y0]=m.a,[x1,y1]=m.b,a=Math.atan2(y1-y0,x1-x0),h=Math.max(90,14/s),w=(m.t==='slum'?4:2.4)/s;
    ctx.strokeStyle=ctx.fillStyle=MIG_COL[m.t];ctx.lineWidth=w;ctx.setLineDash(m.t==='muslim'?[8/s,5/s]:[]);ctx.beginPath();ctx.moveTo(x0,-y0);ctx.lineTo(x1,-y1);ctx.stroke();ctx.setLineDash([]);
    ctx.beginPath();ctx.moveTo(x1,-y1);ctx.lineTo(x1-h*Math.cos(a-.45),-(y1-h*Math.sin(a-.45)));ctx.lineTo(x1-h*Math.cos(a+.45),-(y1-h*Math.sin(a+.45)));ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.arc(x0,-y0,Math.max(35,5/s),0,7);ctx.fill()}// origin dot: where people left from
   // a word at every arrowhead says who moved, and the map's year sits by the arrows
   const WHO={european:['أوروبيون','Europeans'],muslim:['مسلمون','Muslim residents'],slum:['سكان الصفيح','shack dwellers']};
   ctx.save();ctx.setTransform(1,0,0,1,0,0);const dpr=Math.min(devicePixelRatio||1,1.5);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.font='600 11px "Readex Pro","Noto Kufi Arabic",sans-serif';ctx.textAlign='center';
   let cx=0,cy=0;for(const m of kArrows[key]){const [x,y]=screen(...m.b),t=L(...WHO[m.t]),w=ctx.measureText(t).width+8;ctx.fillStyle='#0e0e0ecc';ctx.fillRect(x-w/2,y-22,w,15);ctx.fillStyle=MIG_COL[m.t];ctx.fillText(t,x,y-11);cx+=m.a[0];cy+=Math.max(m.a[1],m.b[1])}
   const n=kArrows[key].length,[tx,ty]=screen(cx/n,cy/n+900);ctx.font='700 15px "Readex Pro","Noto Kufi Arabic",sans-serif';ctx.fillStyle='#eeeeea';ctx.fillText(L(`حركة السكن داخل المدينة · خريطة ${key}`,`Moves within the city · ${key} map`),tx,ty);ctx.restore()},
  histext(ctx,k,def,b,s){window.Timeline13?.paintExtents(ctx,s)},
  histbuild(ctx,k,def,b,s){if(!window.Timeline13)return;Timeline13.paintBuildings(ctx,s);Timeline13.paintHover(ctx,s)},
  morph(ctx,k,def,b,s){if(!window.Morph13?.cells)return;const P=Morph13.streetPaths();ctx.lineCap='round';
   for(const [id,,,c] of Morph13.RULES){ctx.strokeStyle=c;ctx.lineWidth=(id==='mixed'?.7:1.8)/s;ctx.globalAlpha=state[k].op*(id==='mixed'?.5:1);ctx.stroke(P[id])}
   if(s>.35){ctx.globalAlpha=state[k].op;const r=Math.max(2.5,2.2/s);for(const j of Morph13.junctions){if(j.c[0]<b[0]||j.c[0]>b[2]||j.c[1]<b[1]||j.c[1]>b[3])continue;ctx.beginPath();ctx.arc(j.c[0],-j.c[1],r,0,7);if(j.t===1){ctx.strokeStyle='#fff';ctx.lineWidth=1/s;ctx.stroke()}else{ctx.fillStyle=j.t===3?'#ffb347':'#5fb4ff';ctx.fill()}}}},
  zones(ctx,k,def,b,s){for(const [key,c,a,e] of ZONES){const f=data.layers[key]?.features[0];if(!f)continue;const p=f.p||(f.p=pathOf(f.r));ctx.fillStyle=hatch(ctx,'#ffffff22',6,45);ctx.fill(p,'evenodd');ctx.strokeStyle='#f4f2ec';ctx.lineWidth=1.4/s;ctx.setLineDash([6/s,4/s]);ctx.stroke(p);ctx.setLineDash([]);vtag(ctx,(f.b[0]+f.b[2])/2,(f.b[1]+f.b[3])/2,L(a,e),key==='centre_historic'?C_RED:'#f4f2ec')}return
   ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.font='600 12px "Readex Pro","Noto Kufi Arabic",sans-serif';ctx.textAlign='center';
   for(const [key,c,a,e] of ZONES){const f=data.layers[key]?.features[0];if(!f)continue;const [x,y]=screen((f.b[0]+f.b[2])/2,f.b[3]),d=Math.min(devicePixelRatio||1,1.5),t=L(a,e);ctx.setTransform(d,0,0,d,0,0);ctx.fillStyle='#0e0e0ecc';const w=ctx.measureText(t).width+12;ctx.fillRect(x-w/2,y-22,w,18);ctx.fillStyle=c;ctx.fillText(t,x,y-9)}ctx.restore()},
  inst(ctx,k,def,b,s){const r=Math.max(9,2.6/s);ctx.fillStyle='#FFC20E';ctx.strokeStyle='#111';ctx.lineWidth=1.2/s;for(const p of [...(data.layers.institutions?.features||[]),...data.civic]){ctx.beginPath();ctx.arc(p.c[0],-p.c[1],r,0,7);ctx.fill();ctx.stroke()}},
  glow(ctx,k,def,b,s){const g=nightGlow();if(!g)return;ctx.imageSmoothingEnabled=true;ctx.drawImage(g.canvas,g.box[0],-g.box[3],g.box[2]-g.box[0],g.box[3]-g.box[1])},
  busflow(ctx,k,def,b,s){const L_=data.layers;if(!L_.bus_routes)return;ctx.lineCap=ctx.lineJoin='round';
   // Quiet base: routes in dark red-grey, a little thicker where lines overlap; the moving comets carry the colour.
   ctx.strokeStyle='#3a2522';ctx.lineWidth=.9/s;for(const f of L_.bus_routes.features)if(vis(f,b))ctx.stroke(f.p||(f.p=pathOf(f.r)));
   const ov=[...L_.bus_overlap.features].sort((a,c)=>(a.n||1)-(c.n||1));
   // 04.12 (2nd): red inside the Casa boundary exactly as before, outside dim
   const pass=c=>{for(const f of ov){if(!vis(f,b))continue;const t=((f.n||1)-1)/Math.max(1,data.busMax-1);ctx.strokeStyle=`rgba(${c},${(.35+t*.5).toFixed(2)})`;ctx.lineWidth=(1+t*3)/s;ctx.stroke(f.p||(f.p=pathOf(f.r)))}};
   if(data.layers.boundary){ctx.save();clipCasa(ctx);pass('120,40,32');ctx.restore()}else pass('120,40,32')},
  parking(ctx,k,def,b,s){if(!park)return;for(const l of park.lots){if(!overlap(l.b,b))continue;ctx.fillStyle=hatch(ctx,PARK_COL[l.kind]||C_LG,3,45);ctx.fill(l.p);ctx.strokeStyle=PARK_COL[l.kind]||C_LG;ctx.lineWidth=1/s;ctx.stroke(l.p)}},
  // A soft halo, not a pin: the position of a market is known to tens of metres, not to the metre.
  markets(ctx,k,def,b,s){if(!mkts)return;for(const m of mkts.markets){if(m.x<b[0]-400||m.x>b[2]+400||m.y<b[1]-400||m.y>b[3]+400)continue;const big=m.kind==='joutia';ring_(ctx,m.x,m.y,big?380:160,big?C_RED:C_AMB,s,big?1.6:1);ring_(ctx,m.x,m.y,big?200:80,big?C_RED:C_AMB,s,.7);if(big)vtag(ctx,m.x,m.y,L('درب غلف','Derb Ghallef'),C_RED,60)}},
  photos(ctx,k,def,b,s){if(!mly)return;const r=Math.max(5,1.8/s);ctx.fillStyle='rgba(255,194,14,.7)';ctx.beginPath();for(const [x,y,,,pano] of mly.pts){if(x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;ctx.moveTo(x+r,-y);ctx.arc(x,-y,pano?r*1.5:r,0,7)}ctx.fill();if(mlyAt){ctx.fillStyle='#F3F3ED';ctx.beginPath();ctx.arc(mlyAt[0],-mlyAt[1],Math.max(6,3/s),0,7);ctx.fill();const q=mlyNear[mlyI];if(q){ctx.fillStyle='#FFC20E';ctx.beginPath();ctx.arc(q[0],-q[1],Math.max(8,5/s),0,7);ctx.fill();ring_(ctx,q[0],q[1],Math.max(20,12/s),'#F3F3ED',s,2)}}},
  buried(ctx,k,def,b,s){if(!bousk)return;const line=(fs,col,w,dash)=>{ctx.strokeStyle=col;ctx.lineWidth=w/s;ctx.setLineDash(dash.map(v=>v/s));for(const f of fs||[]){ctx.beginPath();f.r.forEach((p,i)=>i?ctx.lineTo(p[0],-p[1]):ctx.moveTo(p[0],-p[1]));ctx.stroke()}ctx.setLineDash([])};ctx.lineCap='round';
   line(bousk.open,'#5fb4ff',2.6,[]);line(bousk.gap,'rgba(238,238,234,.6)',1.6,[2,6]);line(bousk.historic,'#ff4d24',3,[9,6]);line(bousk.buried,'#ff4d24',3,[])},
  // The map zooms out to the world (prep/world_countries.py): azimuthal equidistant around Casablanca, so the
  // line to each country has its true length and direction. Countries are filled by people born in Morocco
  // living there (UN DESA 2024); line width ∝ √people.
  emigration(ctx,k,def,b,s){if(worldMap)return drawWorld(ctx,s);if(!emig)return;const top=emig.top.filter(c=>c.pos),max=Math.max(...top.map(c=>c.v.at(-1))),[cx,cy]=EMIG_C,lbl=[];
   ctx.lineCap='round';for(const c of top){const n=c.v.at(-1),f=Math.sqrt(n/max),dx=(c.pos[0]-CASA_LL[0])*Math.cos(CASA_LL[1]*Math.PI/180),dy=c.pos[1]-CASA_LL[1],d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d,Lm=1800+6200*f,x=cx+ux*Lm,y=cy+uy*Lm;
    ctx.strokeStyle='rgba(255,77,36,.85)';ctx.lineWidth=(1.5+f*9)/s;ctx.beginPath();ctx.moveTo(cx+ux*400,-(cy+uy*400));ctx.lineTo(x,-y);ctx.stroke();lbl.push([x+ux*500,y+uy*500,c,n])}
   ctx.fillStyle='#ff4d24';ctx.beginPath();ctx.arc(cx,-cy,6/s,0,7);ctx.fill();
   ctx.save();ctx.setTransform(1,0,0,1,0,0);const dpr=Math.min(devicePixelRatio||1,1.5);ctx.font='600 11px "Readex Pro","Noto Kufi Arabic",sans-serif';ctx.textAlign='center';ctx.direction='ltr';
   for(const [x,y,c,n] of lbl){const [X,Y]=screen(x,y);ctx.setTransform(dpr,0,0,dpr,0,0);const t=`${c.country.replace('United States of America','USA').replace('United Arab Emirates','UAE')} ${n>=1e6?(n/1e6).toFixed(2)+'M':Math.round(n/1e3)+'k'}`;ctx.fillStyle='#0e0e0ecc';const w=ctx.measureText(t).width+10;ctx.fillRect(X-w/2,Y-9,w,16);ctx.fillStyle='#ffb347';ctx.fillText(t,X,Y+3)}ctx.restore()},
  // Friction: the shared edge of two neighbouring 400 m cells scores 1 for a change of street pattern,
  // + |Δ mean height| / 6 m, + |Δ wealth index| / 0.8. Edges scoring ≥ 1.2 are drawn, thicker = stronger.
  friction(ctx,k,def,b,s){const F=frictionEdges();if(!F)return;ctx.lineCap='round';for(const e of F){if(e.x1<b[0]-400||e.x0>b[2]+400||e.y1<b[1]-400||e.y0>b[3]+400)continue;
    const t=Math.min(1,(e.f-1.2)/1.8);ctx.strokeStyle=`rgba(255,${Math.round(200-170*t)},${Math.round(200-170*t)},${(.55+.45*t).toFixed(2)})`;ctx.lineWidth=(2.5+5*t)/s;ctx.beginPath();ctx.moveTo(e.x0,-e.y0);ctx.lineTo(e.x1,-e.y1);ctx.stroke()}},
  // Blocks coloured by fabric type (prep/blocks_fabric.py); the rules are in the key and on hover.
  blocks(ctx,k,def,b,s){if(!blk)return;const H={industrial:hatch(ctx,'#8a8984',5,45,1.3)};ctx.lineWidth=.6/s;ctx.strokeStyle='#0b0b0b';for(const q of blk.list){if(q.b[2]<b[0]||q.b[0]>b[2]||q.b[3]<b[1]||q.b[1]>b[3])continue;ctx.fillStyle=blk.col[q.t];ctx.fill(q.p);if(H[q.t]){ctx.fillStyle=H[q.t];ctx.fill(q.p)}if(s>.15)ctx.stroke(q.p)}},
  bfriction(ctx,k,def,b,s){if(!blk)return;ctx.lineCap='round';for(const f of blk.raw.friction){const [x0,y0,x1,y1,v]=f;if(x1<b[0]-50&&x0<b[0]-50||x0>b[2]+50&&x1>b[2]+50)continue;const t=Math.min(1,(v-2.2)/2);ctx.strokeStyle=`rgba(255,${Math.round(120-90*t)},${Math.round(80-60*t)},${(.65+.35*t).toFixed(2)})`;ctx.lineWidth=Math.max(2+5*t,(10+20*t)*s)/s;ctx.beginPath();ctx.moveTo(x0,-y0);ctx.lineTo(x1,-y1);ctx.stroke()}},
  // 'distdens' is the density fill (density chapter); 'districts' alone is the base outline + names.
  districts(ctx,k,def,b,s){if(!distD)return;if(k==='distdens'){for(const d of distD.districts){d.p=d.p||pathOf(d.r);if(!d.dens){ctx.fillStyle=hatch(ctx,'#5a5a57',4,90);ctx.fill(d.p);continue}const i=d.dens<8000?0:d.dens<14000?1:d.dens<20000?2:d.dens<27000?3:4;ctx.fillStyle=DENS_G[i];ctx.fill(d.p)}
   ctx.strokeStyle='#0b0b0b';ctx.lineWidth=4/s;for(const d of distD.districts)ctx.stroke(d.p);ctx.strokeStyle='#f4f2ec';ctx.lineWidth=1.6/s;for(const d of distD.districts)ctx.stroke(d.p);
   ctx.save();ctx.setTransform(1,0,0,1,0,0);const dpr=Math.min(devicePixelRatio||1,1.5);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.font='600 11px "Readex Pro","Noto Kufi Arabic",sans-serif';ctx.textAlign='center';for(const d of distD.districts){const bb=d.b||(d.b=bbox(d.r)),[x,y]=screen((bb[0]+bb[2])/2,(bb[1]+bb[3])/2);ctx.fillStyle='#f4f2ec';ctx.fillText(L(d.ar||d.fr,d.fr),x,y-2);ctx.fillStyle='#bdbab0';ctx.font='10px "Readex Pro",sans-serif';ctx.fillText(d.dens?(d.dens/1000).toFixed(1)+L(' ألف/كم²','k/km²'):L('بلا رقم','no figure'),x,y+11);ctx.font='600 11px "Readex Pro","Noto Kufi Arabic",sans-serif'}ctx.restore();return}ctx.strokeStyle='#eeeeea';ctx.lineWidth=1.2/s;ctx.setLineDash([6/s,4/s]);for(const d of distD.districts)ctx.stroke(d.p||(d.p=pathOf(d.r)));ctx.setLineDash([]);
   ctx.save();ctx.setTransform(1,0,0,1,0,0);const dpr=Math.min(devicePixelRatio||1,1.5);ctx.font='600 11px "Readex Pro","Noto Kufi Arabic",sans-serif';ctx.textAlign='center';
   for(const d of distD.districts){const bb=d.b||(d.b=bbox(d.r)),[x,y]=screen((bb[0]+bb[2])/2,(bb[1]+bb[3])/2),t=L(d.ar||d.fr,d.fr)+(d.dens&&state.distdens.on?` · ${(d.dens/1000).toFixed(1)}k/km²`:'');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#0e0e0ebb';const w=ctx.measureText(t).width+10;ctx.fillRect(x-w/2,y-9,w,16);ctx.fillStyle='#eeeeea';ctx.fillText(t,x,y+3)}ctx.restore()},
  // 04.12: income aggregated per arrondissement = mean of the Meta RWI tiles whose centre falls inside it
  rwi(ctx,k,def,b,s){if(!distD)return;for(const d of distD.districts){d.p=d.p||pathOf(d.r);if(d.rwiM===undefined){const v=distD.rwi.filter(([x0,y0,x1,y1])=>inRings((x0+x1)/2,(y0+y1)/2,d.r)).map(c=>c[4]);d.rwiN=v.length;d.rwiM=v.length?v.reduce((p,q)=>p+q,0)/v.length:null}
   if(d.rwiM===null){ctx.fillStyle=hatch(ctx,'#5a5a57',4,90);ctx.fill(d.p);continue}ctx.fillStyle=DENS_G[rwiClass(d.rwiM)];ctx.fill(d.p)}
   ctx.strokeStyle='#0b0b0b';ctx.lineWidth=4/s;for(const d of distD.districts)ctx.stroke(d.p);ctx.strokeStyle='#f4f2ec';ctx.lineWidth=1.6/s;for(const d of distD.districts)ctx.stroke(d.p)},
  overture(ctx,k,def,b,s){if(!ovP)return;const p=ovP.pts,r=Math.max(6,1.5/s);ctx.lineWidth=.9/s;ctx.strokeStyle='#111';for(let c=4;c>=0;c--){ctx.fillStyle=OV_SHOW[c];ctx.beginPath();
    for(let i=0;i<p.length;i+=3){if(p[i+2]!==c)continue;const x=p[i],y=p[i+1];if(x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;ctx.moveTo(x+r,-y);ctx.arc(x,-y,r,0,7)}ctx.fill();ctx.stroke()}},
  // Cells where OSM shows no shop or café but Overture shows several: commerce the volunteer map misses.
  placegap(ctx,k,def,b,s){if(!ovP)return;const h=ovP.cell/2;for(const [x,y,a,o] of ovP.grid){if(x+h<b[0]||x-h>b[2]||y+h<b[1]||y-h>b[3])continue;const t=Math.min(1,Math.log2((a+1)/(o+1))/4);if(t<=0)continue;
    ctx.fillStyle=o===0&&a>=5?'rgba(255,77,36,.55)':`rgba(255,179,71,${(.12+t*.4).toFixed(2)})`;ctx.fillRect(x-h,-(y+h),2*h,2*h)}},
  // Real departures per hour on each 25 m of street (prep/gtfs_buses.py), white → red; one Path2D per class and hour.
  bustime(ctx,k,def,b,s){const P=busPaths(busHour);if(!P)return;ctx.lineCap='round';
   P.forEach((p,i)=>{if(!p)return;const t=i/(BUS_CLASSES.length-1);ctx.strokeStyle=R.bustime(.08+t*.92);ctx.lineWidth=(1+t*3.2)/s;ctx.stroke(p)})},
  busstops(ctx,k,def,b,s){const L_=data.layers;if(!L_.bus_stops)return;const u=Math.max(8,1.1/s);
   for(const p of [...L_.bus_stops.features].sort((a,c)=>(a.n||1)-(c.n||1))){const r=u*Math.sqrt(p.n||1);ring_(ctx,p.c[0],p.c[1],r,(p.n||1)>=8?C_RED:'#f4f2ec',s,.9)}
   ctx.strokeStyle=C_RED;ctx.lineWidth=1.6/s;for(const p of L_.transport_hubs.features){ctx.beginPath();ctx.arc(p.c[0],-p.c[1],u*Math.sqrt(p.n||1)+3/s,0,7);ctx.stroke()}},
  dots(ctx,k,def,b,s){const r=Math.max(10,1.4/s);for(const p of data.commerce){ctx.fillStyle=FOOD.has(p.fclass)?'#ffd76a':C_AMB;ctx.beginPath();ctx.arc(p.c[0],-p.c[1],r,0,7);ctx.fill()}},
  // Thin blue streamlines of the season's prevailing direction; brighter where Global Wind Atlas is faster.
  wind(ctx,k,def,b,s){return;const L_=windLines();if(!L_)return;ctx.lineCap='round';for(const l of L_){ctx.strokeStyle=`rgba(95,180,255,${(.18+.5*l.f).toFixed(2)})`;ctx.lineWidth=(.6+.8*l.f)/s;ctx.beginPath();l.p.forEach((p,i)=>i?ctx.lineTo(p[0],-p[1]):ctx.moveTo(p[0],-p[1]));ctx.stroke()}}
 };
 const LU={residential:'#4a3f35',commercial:'#a5673a',retail:'#c07a3e',industrial:'#5b5f73',park:'#3f7a43',grass:'#58864a',forest:'#2f5e35',cemetery:'#6a6a5a',farmland:'#7d7748',meadow:'#6d8a4f',recreation_ground:'#4f8f5a',military:'#704848',scrub:'#5e6b45',_:'#3d3d3a'};

 /* ---------- wind: particles on overlay canvas ---------- */
 function ensureOverlay(){if(overlay)return;overlay=document.createElement('canvas');overlay.id='windLayer';document.body.appendChild(overlay);octx=overlay.getContext('2d');size();addEventListener('resize',size)}
 function size(){if(!overlay)return;overlay.width=innerWidth;overlay.height=innerHeight}
 function sampleDir(){const f=wind[windSeason].freq;let u=Math.random()*f.reduce((a,b)=>a+b,0);for(let i=0;i<16;i++){u-=f[i];if(u<=0)return i}return 0}
 function mean(){const w=wind[windSeason];let u=0,v=0,n=0;w.freq.forEach((f,i)=>{const to=(i*22.5+180)*Math.PI/180;u+=f*w.speed[i]*Math.sin(to);v+=f*w.speed[i]*Math.cos(to);n+=f});return{ang:Math.atan2(u,v),spd:Math.max(1.5,Math.hypot(u,v)/n*1.6)}}
 function spawn(){return{x:lerp(FRAME[0],FRAME[2],Math.random()),y:lerp(FRAME[1],FRAME[3],Math.random()),age:0,life:60+Math.random()*90}}
 // Global Wind Atlas mean speed at 10 m (data/wind_gwa.json, 250 m cells): local speed relative to the frame median.
 let gwa=null,gwaMed=2.6,wLines=null,wLinesKey='';
 const gwaAt=(x,y)=>{if(!gwa)return gwaMed;const i=Math.floor((x-gwa.x0)/gwa.cell),j=Math.floor((y-gwa.y0)/gwa.cell);const v=(i>=0&&j>=0&&i<gwa.nx&&j<gwa.ny)?gwa.v[j*gwa.nx+i]/10:0;return v||gwaMed};
 const windAng=(x,y,M,t)=>M.ang+.12*Math.sin(x/2600+t)*Math.cos(y/3100-t*.7);
 function windLines(){if(!wind)return null;if(wLines&&wLinesKey===windSeason)return wLines;const M=mean();wLines=[];wLinesKey=windSeason;
  for(let x=FRAME[0]+450-Math.floor((FRAME[0]-EXT[0])/900)*900;x<EXT[2];x+=900)for(let y=FRAME[1]+450-Math.floor((FRAME[1]-EXT[1])/900)*900;y<EXT[3];y+=900){const p=[[x,y]];let px=x,py=y,f=0;
   for(let n=0;n<28;n++){const a=windAng(px,py,M,0);px+=Math.sin(a)*90;py+=Math.cos(a)*90;if(!inE([px,py]))break;p.push([px,py]);f+=gwaAt(px,py)}
   if(p.length>4)wLines.push({p,f:Math.max(0,Math.min(1,(f/p.length-1)/(4.3-1)))})}
  return wLines}
 let tick=0,windCleared=false;   // speed: the idle wind / bus loops used to clear a full-screen canvas every frame forever; now they clear once
 function windLoop(){windRaf=requestAnimationFrame(windLoop);if(!windOn||!state.wind.on){if(!windCleared){octx.clearRect(0,0,overlay.width,overlay.height);windCleared=true}return}windCleared=false;
  // 04.12 (2nd) her note: like the buses but lighter, over the whole map (not cut to Casa), threads that wind passes along,
  // no burning comet head. Long faint streamlines through the field; a soft light runs along each one and fades at both ends.
  octx.clearRect(0,0,overlay.width,overlay.height);if(!wind)return;tick+=1;const M=mean(),G=46,K=window.TiltK||1,N=34,st=9;octx.lineCap=octx.lineJoin='round';
  const lines=[];for(let sx=-G*3;sx<overlay.width+G;sx+=G)for(let sy=-G*3;sy<overlay.height+G*3;sy+=G){const j0=((sx*7919+sy*104729)%(G*10))/10;let x=sx+j0,y=sy-j0*.6;const [wx,wy]=world(x,y);
   const f=Math.max(0,Math.min(1,(gwaAt(wx,wy)-1)/3.3)),P=[[x,y]];for(let n=0;n<N;n++){const [qx,qy]=world(x,y),a=windAng(qx,qy,M,0);x+=Math.sin(a)*st;y+=-Math.cos(a)*K*st;P.push([x,y])}lines.push({P,f,ph:((sx*13+sy*7)%97+97)%97/97})}
  octx.lineWidth=.7;octx.strokeStyle='rgba(244,242,236,.07)';octx.beginPath();for(const l of lines){l.P.forEach((p,i)=>i?octx.lineTo(p[0],p[1]):octx.moveTo(p[0],p[1]))}octx.stroke();
  octx.globalCompositeOperation='lighter';octx.lineWidth=1;
  for(const l of lines){const t=((tick/(420-160*l.f))+l.ph)%1,h=t*(N+10)-5,a0=Math.max(0,h-8),a1=Math.min(N,h);if(a1<=a0)continue;
   const at=u=>{const i=Math.min(N-1,Math.floor(u)),r=u-i,a=l.P[i],b=l.P[i+1];return[a[0]+(b[0]-a[0])*r,a[1]+(b[1]-a[1])*r]};
   const A=at(a0),B=at(a1),g=octx.createLinearGradient(A[0],A[1],B[0],B[1]),al=(.16+.18*l.f).toFixed(2);g.addColorStop(0,'rgba(244,242,236,0)');g.addColorStop(.7,`rgba(244,242,236,${al})`);g.addColorStop(1,'rgba(244,242,236,0)');
   octx.strokeStyle=g;octx.beginPath();octx.moveTo(A[0],A[1]);for(let i=Math.ceil(a0);i<a1;i++)octx.lineTo(l.P[i][0],l.P[i][1]);octx.lineTo(B[0],B[1]);octx.stroke()}
  octx.globalCompositeOperation='source-over'}
 function setWind(on){windOn=on;if(on){ensureOverlay();if(!windRaf)windLoop()}else if(octx)octx.clearRect(0,0,overlay.width,overlay.height)}

 /* ---------- buses: illustrative pulse along the studio's bus routes (no timetable) ----------
    Each bus leaves a 10%-opacity red tail drawn with additive blending, so streets shared by
    several lines build up towards bright red. */
 // Real trips (prep/bus_trips.py): each weekday GTFS trip leaves its terminus at the scheduled minute and
 // runs its line's shape at one network speed, so buses never appear mid-street, merge or overtake; a bus
 // vanishes only at its last stop. Clock: 1 s on screen = 1 min of the day, starting at the chosen hour.
 let busCleared=false,busOn=false,busRaf=0,bcan=null,bctx=null,buses=null,busTrips=null,busClock=8*3600,busLast=0;
 const BUS_TAIL_S=30*60,BUS_RATE=60;
 function prepBuses(){if(!busTrips)return;buses=busTrips.shapes.map(f=>{const pts=[[f[0],f[1]]];for(let i=2;i<f.length;i+=2){const p=pts[pts.length-1];pts.push([p[0]+f[i],p[1]+f[i+1]])}
  const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));return{pts,cum,len:cum.at(-1)}})}
 function seek(r,d){let lo=0,hi=r.cum.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(r.cum[m]<d)lo=m;else hi=m}return lo}
 function pointAt(r,i,d){const a=r.pts[i],b=r.pts[i+1],t=(d-r.cum[i])/Math.max(1e-6,r.cum[i+1]-r.cum[i]);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
 function busLoop(){busRaf=requestAnimationFrame(busLoop);if(!bctx)return;if(!busOn||!topic||!state.busflow.on||!buses){if(!busCleared){bctx.clearRect(0,0,bcan.width,bcan.height);busCleared=true}return}busCleared=false;bctx.clearRect(0,0,bcan.width,bcan.height);
  // Movement only: the map goes black under the buses, so the light comes from the buses alone.
  bctx.fillStyle='rgba(0,0,0,.88)';bctx.fillRect(0,0,bcan.width,bcan.height);
  bctx.save();if(clipFrame){const [x0,y0]=screen(FRAME[0],FRAME[3]),[x1,y1]=screen(FRAME[2],FRAME[1]);bctx.beginPath();bctx.rect(x0,y0,x1-x0,y1-y0);bctx.clip()}
  // Each bus is a comet: a red tail fading to nothing behind a white head. Tails add up ('lighter'),
  // so streets many lines share glow brighter.
  bctx.globalAlpha=state.busflow.op;bctx.globalCompositeOperation='lighter';bctx.lineCap=bctx.lineJoin='round';bctx.lineWidth=2;
  const heads=[],now=performance.now();busClock+=Math.min(.1,(now-(busLast||now))/1000)*BUS_RATE;busLast=now;if(busClock>=24*3600)busClock=5*3600;
  const v=busTrips.v,T=busTrips.trips,tail=BUS_TAIL_S*v;
  if((busLoop.f=(busLoop.f||0)+1)%30===0){const h=Math.floor(busClock/3600),m=Math.floor(busClock/60)%60;document.querySelectorAll('[data-busclock]').forEach(s=>s.textContent=`${h}:${String(m).padStart(2,'0')}`)}
  // trips are sorted by start: only those started in the last (longest trip + tail) seconds can be on screen
  let lo=0,hi=T.length;const from=busClock-4*3600;while(lo<hi){const m=(lo+hi)>>1;if(T[m][2]<from)lo=m+1;else hi=m}
  for(let j=lo;j<T.length&&T[j][2]<=busClock;j++){const [si,dir,t0]=T[j],r=buses[si];let s=(busClock-t0)*v;if(s-tail>r.len)continue;
   const at=x=>dir===1?r.len-x:x,dh=Math.min(s,r.len),d0=Math.max(0,s-tail);// head stops at the terminus while the tail drains into it
   const a=at(d0),b=at(dh),lo_=Math.min(a,b),hi_=Math.max(a,b),i0=seek(r,lo_),i1=seek(r,hi_);
   const pa=screen(...pointAt(r,i0,lo_)),pb=screen(...pointAt(r,i1,hi_)),hp=dir===1?pa:pb,tp=dir===1?pb:pa,g=bctx.createLinearGradient(tp[0],tp[1],hp[0],hp[1]);
   g.addColorStop(0,'rgba(255,30,20,0)');g.addColorStop(.85,'rgba(255,40,24,.12)');g.addColorStop(1,'rgba(255,60,36,.32)');bctx.strokeStyle=g;
   bctx.beginPath();bctx.moveTo(pa[0],pa[1]);for(let i=i0+1;i<=i1;i++){const p=screen(...r.pts[i]);bctx.lineTo(p[0],p[1])}bctx.lineTo(pb[0],pb[1]);bctx.stroke();if(s<=r.len)heads.push(hp)}
  // head: a soft red glow, not a hard dot
  for(const [x,y] of heads){const h=bctx.createRadialGradient(x,y,0,x,y,7);h.addColorStop(0,'rgba(255,70,40,.55)');h.addColorStop(1,'rgba(255,40,20,0)');bctx.fillStyle=h;bctx.fillRect(x-7,y-7,14,14)}bctx.globalCompositeOperation='source-over';busDimOut();bctx.restore()}
 // 04.12: buses outside the Casa boundary go grey: darken everything outside the boundary path
 function busDimOut(){const B=data.layers.boundary;if(!B)return;const o=screen(0,0),x=screen(1,0),y=screen(0,-1);bctx.save();bctx.setTransform(x[0]-o[0],x[1]-o[1],y[0]-o[0],y[1]-o[1],o[0],o[1]);const p=new Path2D();p.rect(-1e6,-1e6,2e6,2e6);for(const f of B.features)p.addPath(f.p||(f.p=pathOf(f.r)));bctx.fillStyle='rgba(0,0,0,.85)';bctx.fill(p,'evenodd');bctx.restore()}
 function setBus(on){busOn=on;if(on){if(!bcan){bcan=document.createElement('canvas');bcan.id='busLayer';document.body.appendChild(bcan);bctx=bcan.getContext('2d');const fit=()=>{bcan.width=innerWidth;bcan.height=innerHeight};fit();addEventListener('resize',fit)}if(!buses)prepBuses();busClock=busHour*3600;busLast=0;if(!busRaf)busLoop()}else if(bctx)bctx.clearRect(0,0,bcan.width,bcan.height)}

 /* ---------- legend ---------- */
 const swatch=c=>`<i style="background:${c}"></i>`;
 function legend(k){const d=LAYERS[k],u=d.unit?L(d.unit[0],d.unit[1]):'';if(d.type==='streets')return `<div class="lg"><span><i style="display:inline-block;width:22px;height:3px;background:#f4f2ec;vertical-align:middle;margin-inline-end:6px"></i>${L('رئيسية','main')}</span><span><i style="display:inline-block;width:22px;height:1px;background:#a3a29b;vertical-align:middle;margin-inline-end:6px"></i>${L('محلية','local')}</span><span><i style="display:inline-block;width:22px;height:0;border-top:1px dashed #8C8D91;vertical-align:middle;margin-inline-end:6px"></i>${L('مشاة','walking')}</span></div>`;if(d.type==='rhframe')return `<div class="lg"><span><em class="circ" style="border-radius:0;height:0;width:22px;border-top:2px dashed #fff"></em>${L('حدود ملف الأساس للرحامنة (Rhino، سم، حجم حقيقي)','edge of the Rhamna base file (Rhino, cm, real size)')}</span><small>${L('1700 × 850 م، مدوّر −33.3° حتى تصير حافة الرحامنة الجنوبية الشرقية أفقية. الزوايا (UTM 29N): ','1700 × 850 m, turned −33.3° so the south-east edge of Rhamna lies flat. Corners (UTM 29N): ')}637325.6 / 3716855.4 · 638746.4 / 3717788.7 · 638279.8 / 3718499.2 · 636858.9 / 3717565.8</small></div>`;if(d.type==='plans'){const c=window.Imagery?.plansCatalog||[];return `<div class="lg"><small>${L('تصاميم التهيئة المصادق عليها كما نشرتها الوكالة الحضرية (الخريطة فقط؛ الضابطة نص منفصل). على الخريطة: ','Approved plans d’aménagement as published by the Agence urbaine (map sheet only; the règlement is a separate text). On the map: ')}${c.filter(p=>p.onMap).map(p=>(Locale.language==='ar'?p.ar:p.fr)+(p.year?' '+p.year:'')).join(Locale.language==='ar'?'، ':', ')}</small></div>`}
  if(d.type==='grid'){const br=d.breaks;return `<div class="lg">${br.map((v,i)=>`<span>${swatch(R[d.ramp](i/(br.length-1)))}${i===br.length-1?'≥ '+v:v+'–'+br[i+1]}</span>`).join('')}<small>${u}</small></div>`}
  if(d.type==='value'){const n=8,ticks=[...Array(n+1)].map((_,i)=>d.min+(d.max-d.min)*i/n);return `<div class="lg grad"><b style="background:linear-gradient(90deg,${ticks.map((v,i)=>R[d.ramp](i/n)).join(',')})"></b><div>${ticks.filter((_,i)=>i%2===0).map(v=>`<span>${k==='ndvi'?v.toFixed(2):Math.round(v)}</span>`).join('')}</div><small>${u}${k==='heat'?L(' · القيم الأصلية 21–57؛ التدرّج يبدأ من 30 لإظهار الفروق',' · source values 21–57; the ramp starts at 30 to show the differences'):''}</small></div>`}
  if(d.type==='rwi'&&distD){rwiClass(0);const lab=[L('الأفقر نسبيًا','poorest'),'','','',L('الأغنى نسبيًا','richest')];return `<div class="lg">${[0,1,2,3,4].map(i=>`<span>${swatch(DENS_G[i])}${lab[i]||L('فئة','class')+' '+(i+1)}</span>`).join('')}<small>${u} · ${L('لكل مقاطعة: متوسط مربعات Meta (≈2.4 كم) التي يقع مركزها داخلها، مصنّفًا بخمس فئات مربعات المدينة.','per arrondissement: mean of the Meta tiles (≈2.4 km) whose centre falls inside, in the five equal-count classes of the city tiles.')}</small></div>`}
  if(d.type==='rwi'){const n=6;return `<div class="lg grad"><b style="background:linear-gradient(90deg,${[...Array(n+1)].map((_,i)=>R.rwi(i/n)).join(',')})"></b><div><span>${L('أفقر نسبيًا','relatively poorer')}</span><span>${L('أغنى نسبيًا','relatively richer')}</span></div><small>${u} · ${L('دقته ≈2.4 كم: صورة عامة بين الأحياء، لا بلوكًا ببلوك','≈2.4 km: a broad picture between districts, not block by block')}</small></div>`}
  if(d.type==='renewal'&&renew)return `<div class="lg"><span>${swatch(C_RED)}${L('موقع تجديد / مشروع','renewal site / project')}</span><span><em class="circ" style="border-radius:0;height:0;width:22px;border-top:2px dashed ${C_RED}"></em>${L('منطقة تدخّل (سيدي بليوط، رموز الحزمة)','intervention zone (Sidi Belyout, package codes)')}</span><span><em class="circ" style="border-radius:0;height:0;width:22px;border-top:1px dashed #fff"></em>${L('حدود المقاطعة','arrondissement')}</span><small>${renew.sites.length} ${L('موقعًا','sites')} · ${renew.sites.reduce((a,z)=>a+z.ha,0).toFixed(0)} ${L('هكتار','ha')}</small></div>`;
  if(d.type==='reloc'&&reloc&&kyGone&&!legend.inner){legend.inner=1;try{return `<div class="lg"><span style="display:block;margin:0 0 10px"><b>${L(`${kyGone.n} كاريانًا مُسح بين 2015 و2026، ≈${Math.round(kyGone.ha)} هكتار (أصفر)`,`${kyGone.n} karyans erased 2015–2026, ≈${Math.round(kyGone.ha)} ha (yellow)`)}</b><br>${L('إلى أين ذهب سكانها؟ عدد الأسر والوجهة موثّقان لنقلتين فقط. لأغلب المواقع لا نعرف.','Where did their people go? Households and destination are documented for two moves only. For most sites we do not know.')}</span></div>`+legend(k)}finally{legend.inner=0}}
  if(d.type==='reloc'&&reloc){const ar=L('←','→'),sw=(st)=>`<i style="display:inline-block;width:14px;height:9px;vertical-align:middle;margin-inline-end:5px;${st}"></i>`;
   return `<div class="lg">${reloc.moves.map(m=>`<span style="display:block;margin:0 0 9px"><b>${L(...m.name[0])} ${ar} ${L(...m.name[1])}</b><br>${m.km?m.km+' km · ':''}${L(...m.hhTxt)} · ${m.years}${m.note?`<br><small>${L(...m.note)}</small>`:''}<br><small style="opacity:.7">${m.src}</small></span>`).join('')}<span style="display:block;margin:2px 0 6px">${sw('background:#FFC20E')}${L('كاريان مُحي','erased karyan')} &nbsp; ${sw('height:3px;background:#F3F3ED')}${L('سماكة الخط = عدد الأسر','line width = households')} &nbsp; ${sw('border:1px solid #F3F3ED')}${L('موقع الاستقبال','reception site')} &nbsp; ${sw('border:1px dashed #F3F3ED')}${L('مكان تقريبي','approximate place')}</span><small>${L('أزواج موثقة فقط، ليست سجلًا كاملًا. المسافة خط مستقيم.','Documented pairs only, not a full record. Distance = straight line.')}</small></div>`}
  if(d.type==='histmig')return `<div class="lg"><span>${swatch(MIG_COL.european)}${L('هجرة الأوروبيين','European moves')}</span><span>${swatch(MIG_COL.muslim)}${L('هجرة / انتقال السكن المسلم (متقطع)','Muslim moves / rehousing (dashed)')}</span><span>${swatch(MIG_COL.slum)}${L('ترحيل أحياء الصفيح','Shantytowns displaced')}</span><small>${L('كل سهم = مجموعة سكانية غيّرت مكان سكنها: النقطة حيث كانوا، والرأس حيث انتقلوا. الأسهم منقولة من خرائط المخطط المديري 1975 (عن قاسمي 1994) لسنوات 1918 و1938 و1955، وتتبدّل مع سنة التايملاين. تُظهر الاتجاه والوجهة لا المسار ولا العدد، والمواقع ±300 م.','Each arrow = a group of residents who changed where they lived: the dot is where they were, the head where they went. Read from the 1975 Schéma directeur maps (in Kasmi 1994) for 1918, 1938 and 1955, switching with the timeline year. Direction and destination only, not route or numbers; positions ±300 m.')}</small></div>`;
  if(d.type==='blocks'&&blk){const n={};for(const q of blk.list)n[q.t]=(n[q.t]||0)+1;return `<div class="lg morphLg"><small>${L('رمادي حسب النوع؛ الأصفر = العضوي الكثيف، أقرب نسيج للكاريان. التهشير المائل = صناعي.','Greys by type; yellow = dense organic, the fabric nearest the karyan. Diagonal hatch = industry.')}</small>${blk.raw.rules.map(([id,a,e,c,ra,re])=>`<span>${swatch(c)}<b>${L(a,e)}</b> · ${n[id]||0}<small>${L(ra,re)}</small></span>`).join('')}<small>${L('ثلاثة معايير لكل بلوك: (1) الشكل: المساحة ومدى انتظامه، (2) الحبّة: نسبة البناء ومتوسط حجم المبنى، (3) الارتفاع. يُطبّق أول شرط ينطبق. مرّري على أي بلوك لترين أرقامه.','Three criteria per block: (1) shape: area and regularity, (2) grain: built cover and mean building size, (3) height. The first rule that fits applies. Hover any block for its numbers.')}</small></div>`}
  if(d.type==='bfriction')return `<div class="lg"><span><em class="circ" style="border-radius:0;height:3px;width:22px;background:#ff7850"></em>${L('نسيجان مختلفان','two different fabrics')}</span><span><em class="circ" style="border-radius:0;height:6px;width:22px;background:#ff1e14"></em>${L('اختلاف قوي في الارتفاع أو الكثافة أيضًا','also a strong jump in height or cover')}</span><small>${L('الخط = شارع يفصل بلوكين من نوعين مختلفين. سماكته = 1 لتغيّر النوع + فرق الارتفاع ÷ 6 م + فرق نسبة البناء ÷ 30%. يُرسم من 2.2: أي تغيّر نوع مع قفزة واضحة في الارتفاع أو الكثافة.','The line = a street separating two blocks of different types. Thickness = 1 for the type change + Δ height ÷ 6 m + Δ cover ÷ 30 %. Drawn from 2.2: a type change plus a clear jump in height or cover.')}</small></div>`;
  if(d.type==='friction')return `<div class="lg"><span><em class="circ" style="border-radius:0;height:3px;width:22px;background:#ffdcc8"></em>${L('احتكاك','friction')}</span><span><em class="circ" style="border-radius:0;height:5px;width:22px;background:#ff3220"></em>${L('احتكاك قوي','strong friction')}</span><small>${L('على الحد بين خليتين متجاورتين (400 م) نجمع: 1 إذا تغيّر نمط الشوارع + فرق متوسط الارتفاع ÷ 6 م + فرق مؤشر الثروة ÷ 0.8. يُرسم الحد إذا تجاوز 1.2. مرّر الفأرة على أي خلية لترى عائلتها: النمط والارتفاع والثروة. الثروة بدقة ≈2.4 كم فتتغيّر على حدود مربعاتها، لا بلوكًا ببلوك.','On the edge between two neighbouring 400 m cells we add: 1 if the street pattern changes + Δ mean height ÷ 6 m + Δ wealth index ÷ 0.8. Edges above 1.2 are drawn. Hover any cell to see its family: pattern, height, wealth. Wealth is ≈2.4 km, so it only changes on its own tile edges, not block by block.')}</small></div>`;
  if(d.type==='parking'&&park){const AR={'Historic Center':'التاريخي','Modern Center':'الحديث','Contemporary Center':'المعاصر','port Economic Center':'الميناء'};
   return `<div class="lg"><span>${swatch('#7ad7ff')}${L('على جانب الشارع','street side')}</span><span>${swatch('#e0a400')}${L('ساحة سطحية','surface lot')}</span><span>${swatch('#c58cff')}${L('تحت الأرض / طوابق','underground / multi-storey')}</span><span>${swatch('#9a9a94')}${L('غير مصنّف','unclassified')}</span>
    <small>${park.sum.map(c=>`${L(AR[c.name]||c.name,c.name)}: ${c.n} · ${(c.km2/c.area*100).toFixed(2)}%`).join(' · ')}<br>${L('حصة المواقف المرسومة من مساحة كل مركز. OSM يرسم القليل منها: الرقم حدّ أدنى.','Mapped parking as a share of each centre\'s area. OSM maps few of them: a lower bound.')}</small></div>`}
  if(d.type==='markets'&&mkts)return `<div class="lg"><span>${swatch('rgba(255,77,36,.8)')}${L('جوطية درب غلف · أكثر من 4000 تاجر دون ترخيص رسمي','Derb Ghallef joutia · 4,000+ traders without official authorisation')}</span><span>${swatch('rgba(255,179,71,.7)')}${L(`أسواق أخرى بالاسم (${mkts.markets.length-1})`,`other named markets (${mkts.markets.length-1})`)}</span><small>${L('الهالة تعني موقعًا تقريبيًا. البسطات الليلية والباعة المتجولون غير موجودين في أي قاعدة بيانات.','The halo means an approximate position. Night stalls and itinerant vendors are in no dataset.')}</small></div>`;
  if(d.type==='photos'&&mly)return `<div class="lg"><span>${swatch('#FFC20Eb3')}${L(`${mly.pts.length.toLocaleString('en-US')} موقع صورة (الكبيرة بانوراما)`,`${mly.pts.length.toLocaleString('en-US')} photo spots (larger = panorama)`)}</span><span>${swatch('#FFC20E')}${L('بحلقة بيضاء: الصورة المعروضة بالكرت','white ring: the photo shown in the card')}</span><small>${L('اضغط أي مكان على الخريطة: يطلع كرت فيه أقرب صور الشارع (ضمن 2 كم، والمسافة مكتوبة)، والأسهم تمشي بينها. الصور بعارض Mapillary نفسه.','Click anywhere on the map: a card slides in with the nearest street photos (within 2 km, distance given); the arrows step through them. Shown in the Mapillary viewer itself.')}</small></div>`;
  if(d.type==='buried'&&bousk)return `<div class="lg"><span>${swatch('#5fb4ff')}${L(`مكشوف · ${bousk.km.open} كم`,`open · ${bousk.km.open} km`)}</span><span>${swatch('#ff4d24')}${L(`مدفون تحت وسط المدينة (موثّق) · ${bousk.km.historic} كم`,`buried under the centre (documented) · ${bousk.km.historic} km`)}</span><span>${swatch('rgba(238,238,234,.6)')}${L(`مسار غير موثّق · ${bousk.km.gap} كم`,`undocumented stretch · ${bousk.km.gap} km`)}</span><small>${L('كان الوادي يصل البحر قرب الدار البيضاء-الميناء أوائل القرن العشرين؛ يُصرَّف اليوم عبر «السوبر كولكتور الغربي» نحو البحر قرب موروكو مول.','In the early 20th century the wadi still reached the sea near Casa-Port; today its floods are diverted by the Super Collecteur Ouest to the sea near Morocco Mall.')}</small></div>`;
  if(d.type==='inmig')return `<div class="lg">${[['#FFC20E','أحياء رسمية في كازا 63٪','formal Casa neighbourhoods 63 %'],['#ffe08a','كاريانات أخرى في كازا 8.6٪','other Casa karyans 8.6 %'],['#8c8b86','من الريف مباشرة 22.2٪','straight from the countryside 22.2 %'],['#5e5d59','مدن مغربية أخرى 4.1٪','other Moroccan cities 4.1 %'],['#3d3c39','الجهة والخارج 1.6٪','region and abroad 1.6 %']].map(([c,a,e])=>`<span>${swatch(c)}${L(a,e)}</span>`).join('')}<small>${L('243 ساكنًا لم يولدوا في الرحامنة؛ 33٪ وُلدوا فيها، ومتوسط الإقامة 26.5 سنة. السهم المتقطّع: أين سكن أهل كاريان سنترال أثناء بناء قطعهم.','243 residents not born in Er-Rhamna; 33 % were born there, average stay 26.5 years. Dashed arrow: where Karyan Central’s households lived while their plots were built.')}</small></div>`;
  if(d.type==='emigration'&&emig){const t=emig.total,y=emig.years;return `<div class="lg"><span>${L(`المجموع: ${(t[0]/1e6).toFixed(2)} مليون (${y[0]}) ← ${(t.at(-1)/1e6).toFixed(2)} مليون (${y.at(-1)})`,`Total: ${(t[0]/1e6).toFixed(2)}M (${y[0]}) → ${(t.at(-1)/1e6).toFixed(2)}M (${y.at(-1)})`)}</span>${emig.top.slice(0,8).map(c=>`<span dir="ltr">${({Spain:['إسبانيا','Spain'],France:['فرنسا','France'],Italy:['إيطاليا','Italy'],Belgium:['بلجيكا','Belgium'],Israel:['إسرائيل','Israel'],Netherlands:['هولندا','Netherlands'],Germany:['ألمانيا','Germany'],Canada:['كندا','Canada'],'United States':['الولايات المتحدة','United States'],'United Kingdom':['المملكة المتحدة','United Kingdom']}[c.country]||[c.country,c.country]).reduce((a,e)=>L(a,e))}: ${Math.round(c.v[0]/1e3)}k → ${Math.round(c.v.at(-1)/1e3)}k</span>`).join('')}<span>${swatch('#FFC20E')}${L('الأكبر: أكثر من نصف أعلى دولة','largest: over half the top country')}</span><span>${swatch('#cfcdc6')}${swatch('#4a4a47')}${L('الرمادي أفتح = ناس أكثر','lighter grey = more people')}</span><small>${u} · ${L('الاتجاه صحيح، والمسافة ليست بمقياس','true direction, distance not to scale')}</small></div>`}
  if(k==='distdens')return `<div class="lg">${['< 8k','8–14k','14–20k','20–27k','≥ 27k'].map((t,i)=>`<span>${swatch(DENS_G[i])}${t}</span>`).join('')}<span>${swatch('#5a5a57')}${L('بلا رقم','no figure')}</span><small>${L('ألف نسمة/كم² · من أنفا ≈3.9 إلى مولاي رشيد ≈34.6. سكان 2024 (إحصاء HCP) عبر Wikidata وCityPopulation، مقسومًا على مساحة الحدود. 5 مقاطعات بلا رقم منشور في هذه المصادر.','thousand people/km² · from Anfa ≈3.9 to Moulay Rachid ≈34.6. 2024 population (HCP census) via Wikidata and CityPopulation, divided by the boundary area. 5 arrondissements have no figure in these sources.')}</small></div>`;
  if(d.type==='overture')return `<div class="lg">${(ovP?.classes||[]).map((c,i)=>`<span>${swatch(OV_SHOW[i])}${L(c[0],c[1])} (${ovP.counts[i].toLocaleString('en-US')})</span>`).join('')}<small>${L(`محلات ومقاهٍ: ${(ovP?(ovP.counts[0]+ovP.counts[1]):0).toLocaleString('en-US')} في Overture مقابل ${(ovP?.osmCommerce||0).toLocaleString('en-US')} في OSM`,`Shops + cafés: ${(ovP?(ovP.counts[0]+ovP.counts[1]):0).toLocaleString('en-US')} in Overture vs ${(ovP?.osmCommerce||0).toLocaleString('en-US')} in OSM`)}</small></div>`;
  if(d.type==='placegap')return `<div class="lg"><span>${swatch('rgba(255,77,36,.7)')}${L('OSM: صفر · Overture: 5 أو أكثر','OSM: none · Overture: 5 or more')}</span><span>${swatch('rgba(255,179,71,.5)')}${L('Overture أكثر بكثير','Overture far more')}</span><small>${u}</small></div>`;
  if(d.type==='bustime')return `<div class="lg">${BUS_CLASSES.map((v,i)=>`<span>${swatch(R.bustime(.08+i/(BUS_CLASSES.length-1)*.92))}${i===BUS_CLASSES.length-1?'≥ '+v:v+'–'+(BUS_CLASSES[i+1]-1)}</span>`).join('')}<small>${u} · <span data-bushour-span>${busHour}:00–${busHour+1}:00</span> ·${L('مجموع الرحلات على كل قطعة 25 م','departures summed per 25 m piece')}</small></div>`;
  if(k==='flood')return `<div class="lg">${swatch('#3d8bff')}<span>${L('أرض قابلة للغمر · أقل من 5 م فوق أقرب مجرى','Flood-prone ground · under 5 m above nearest stream')}</span></div>`;
  if(k==='water')return `<div class="lg"><span>${swatch('#5fb4ff')}${L('مجاري مائية','streams')}</span><span>${swatch('#8fd0ff')}Oued Bouskoura</span></div>`;
  if(k==='contours')return `<div class="lg"><span>${swatch('#b3b3ae')}${L('كل 50 م','every 50 m')}</span><span>${swatch('#74746f')}${L('10 م','10 m')}</span><span>${swatch('#4c4c49')}${L('5 م','5 m')}</span><small>0–${data?Math.round(data.contourMax):''} ${u}</small></div>`;
  if(k==='centres')return `<div class="lg"><span><em class="circ"></em>${L('مساحة الدائرة = عدد المحلات والخدمات في كم²','circle area = shops + services per km²')}</span><span><em class="circ" style="border:2px solid #FFC20E;background:#FFC20E40"></em>${L('الأكثف: أكثر من نصف أعلى خلية','densest: over half the top cell')}</span><small>${L('أعلى خلية','max cell')}: ${data?data.maxD:''} / km² · ${L('خلايا 500 م','500 m cells')}</small></div>`;
  if(k==='civic')return `<div class="lg"><span>${swatch('#fff')}${data?data.civic.length:''} ${L('مؤسسة: بلدية، محكمة، جامعة، مستشفى، مدرسة، بنك…','institutions: town hall, court, university, hospital, school, bank…')}</span></div>`;
  if(k==='stops')return `<div class="lg"><span>${swatch('#ff3b30')}${data?data.stops.length:''} ${L('محطة (OSM)','stops (OSM)')}</span></div>`;
  if(k==='histext'&&window.Timeline13)return `<div class="lg"><span>${swatch('#FFC20E')}${L('الامتداد الجديد بالفترة الحالية','new growth in the current period')}</span><span>${swatch('#8a8984')}${L('ما قبله: رمادي','before it: grey')}</span><span>${swatch('#FFC20E')}${L('نقطة: مبنى مؤرَّخ بصورة (Wikidata + Commons)','point: dated building with a photo (Wikidata + Commons)')}</span>${Timeline13.extents().map(e=>`<span>${swatch('#4a4a47')}${e.name}${e.traced?'':' · '+e.y} · ${fmt(e.km2,1)} km²${e.ghsl?L(' · بيانات أقمار صناعية',' · satellite data'):e.traced?L(' · مرسوم من الخريطة',' · traced from the plan'):L(' · طبقة GIS',' · GIS layer')}</span>`).join('')}<small>${L('GHSL 1975–2020: خلايا 100 م مبنية بنسبة ≥ 15% داخل حدود كازا الحالية (JRC). خريطة 1942 تغطي المركز فقط، فقفزة 1942→1975 جزء منها حدود الخريطة. خط متصل: مرسوم هنا من خريطتي 1918 و1942 (كثافة الحبر، ثم دمج البلوكات). خط متقطع: طبقات GIS، والسنة من اسم الطبقة داخل الحزمة وتحتاج تأكيدًا. 1918 تُظهر النواة الكثيفة فقط: بلوكات المدينة الجديدة المرسومة بخط رفيع لا تُلتقط.','GHSL 1975–2020: 100 m cells ≥ 15% built inside today\'s boundary (JRC). The 1942 plan covers the centre only, so part of the 1942→1975 jump is the plan\'s edge. Solid: traced here from the 1918 and 1942 plans (ink density, then blocks merged). Dashed: GIS layers, year from the layer name inside each package, to be confirmed. 1918 shows the dense core only: new-city blocks drawn in thin outline are not picked up.')}</small></div>`;
  if(k==='histplan'&&data?.histPlans)return `<div class="lg">${data.histPlans.map(p=>`<span><b>${p.year}</b> · ${fmt(p.meta.scale_m_px,2)} ${L('م/بكسل في المسح الأصلي','m per scan pixel')} · ${L('دوران','rotation')} ${fmt(p.meta.rotation_deg,1)}°</span>`).join('')}<small>${L('تُعرض أحدث خريطة لا تتجاوز سنة المؤشر. ثُبّتت بنقاط معروفة (منارة العنق، ملعب فيليب، ساحة فرنسا، الصخور السوداء)، وتحقّقنا من 4 مبانٍ إضافية: الخطأ أقل من ≈20 م في 1942.','Shows the latest plan not after the cursor year. Fixed with known points (El Hank lighthouse, Stade Philip, Place de France, Roches Noires), checked against 4 further buildings: error under ≈20 m for 1942.')}</small></div>`;
  if(k==='histbuild'&&window.Timeline13)return `<div class="lg">${[['artdeco','آرت ديكو','Art Deco'],['neomoorish','نيو-موريسكي / موريسكي','Neo-Moorish / Moorish'],['modern','حداثة / بروتالية','Modernism / Brutalism']].map(([f,a,e])=>`<span>${swatch(Timeline13.FAM[f])}${L(a,e)}</span>`).join('')}<span>${swatch('#f4f1ea')}${L('مؤرَّخ، طراز غير مسجّل','dated, style not recorded')}</span><span>${swatch('#8d8a82')}${L('غير مؤرَّخ','undated')}</span><small>${data?.history?.items.length||0} ${L('مكانًا من Wikidata؛ المسجّل هناك فقط، وليس جردًا كاملًا للتراث.','places from Wikidata; only what is recorded there, not a full heritage inventory.')}</small></div>`;
  if(k==='shadow'&&window.City3D?.ready){const S=City3D.opt.sun;return `<div class="lg"><div class="seg">${[[80,'21.3','21.3'],[172,'21.6','21.6'],[264,'21.9','21.9'],[355,'21.12','21.12']].map(([d_,a,e])=>`<button data-sunday="${d_}" class="${sunDay===d_?'on':''}">${L(a,e)}</button>`).join('')}</div><div class="playRow"><button class="act" data-sunplay>${sunPlay?'■':'▶'}</button><input type="range" min="6" max="19.5" step=".25" value="${sunHour}" data-sunhour aria-label="${L('الساعة','Hour')}"><span data-sunhour-label>${Math.floor(sunHour)}:00</span></div><small>${L('ظل كل مبنى في المدينة، محسوبًا من شكله وارتفاعه وموقع الشمس على خط عرض 33.6°. الوقت شمسي. الارتفاع من GlobalBuildingAtlas لكل مبنى، وإلا متوسط GHSL.','The shadow of every building in the city, from its shape, its height and the sun at 33.6° N. Solar time. Heights from GlobalBuildingAtlas per building, else the GHSL mean.')}</small></div>`}
  if(k==='shadow'){const S=SUN[sun];return `<div class="lg"><div class="seg">${Object.entries(SUN).map(([id,x])=>`<button data-sun="${id}" class="${sun===id?'on':''}">${L(...x.t)}</button>`).join('')}</div><span>${swatch(light?'#2a2f55':'#6f7cff')}${L('ظل','shadow')} · ${L('ارتفاع الشمس','sun altitude')} ${S.alt}° · ${L('مبنى 10 م يرمي ظلًا','a 10 m building casts')} ${fmt(10/Math.tan(S.alt*Math.PI/180),0)} ${L('م','m')}</span><small>${L('كل مبنى (OSM) يأخذ متوسط ارتفاع خليته (100 م) من GHS-BUILT-H، فالظل تقريبي: المبنى الأعلى من متوسط حيّه يرمي ظلًا أطول في الواقع. قرّب على الحي لرؤيته. التوقيت شمسي.','Each OSM building takes its 100 m cell\'s average height from GHS-BUILT-H, so shadows are approximate: a building taller than its block average casts longer in reality. Zoom in to a neighbourhood to see it. Solar time.')}</small></div>`}
  if(k==='patterns'&&window.Morph13?.cells){const n={};for(const c of Morph13.cells)n[c.type]=(n[c.type]||0)+1;return `<div class="lg morphLg">${Morph13.RULES.map(([id,,name,c,rule])=>`<span>${swatch(c)}<b>${L(...name)}</b> · ${n[id]||0} ${L('خلية','cells')}<small>${L(...rule)}</small></span>`).join('')}<small>${L('عند التكبير: ○ طريق مسدود · ● برتقالي تقاطع T · ● أزرق تقاطع +','Zoomed in: ○ dead end · orange ● T-junction · blue ● four-way')}</small></div>`}
  if(k==='zones')return `<div class="lg">${ZONES.map(([key,c,a,e])=>`<span>${swatch(key==='centre_historic'?C_RED:'#f4f2ec')}${L(a,e)}</span>`).join('')}<small>${L('حدود متقطعة واسم رأسي؛ التاريخي بالأصفر لأنه أصل الباقي','dashed outlines with a vertical name; the historic one in yellow as the origin of the others')}</small></div>`;
  if(k==='inst'&&data?.layers.institutions){const n={};for(const p of data.layers.institutions.features)n[p.fclass]=(n[p.fclass]||0)+1;return `<div class="lg"><span><em class="circ" style="background:#FFC20E"></em>${data.layers.institutions.features.length} ${L('مؤسسة','institutions')}</span><small>${Object.entries(n).sort((a,b)=>b[1]-a[1]).map(([k,v])=>{const t={town_hall:['البلدية','town hall'],courthouse:['المحكمة','courthouse'],university:['الجامعة','university'],college:['الكلية','college'],hospital:['المستشفى','hospital'],police:['الشرطة','police'],post_office:['البريد','post office'],embassy:['السفارة','embassy'],library:['المكتبة','library'],theatre:['المسرح','theatre'],museum:['المتحف','museum'],public_building:['مبنى عام','public building'],fire_station:['الإطفاء','fire station'],arts_centre:['مركز فني','arts centre'],school:['المدرسة','school'],clinic:['العيادة','clinic'],bank:['البنك','bank']}[k];return (t?L(t[0],t[1]):k)+' '+v}).join(' · ')}</small></div>`}
  if(k==='nightlights'&&data?.layers.night_lights){const m=Math.round(data.nightMax);return `<div class="lg grad"><b style="background:linear-gradient(90deg,${[0,.2,.4,.6,.8,1].map(t=>R.night(t)).join(',')})"></b><div><span>0</span><span>${Math.round(m/2)}</span><span>${m}</span></div><small>${L('إشعاع ليلي','night radiance')} · nW/cm²/sr</small></div>`}
  if(k==='busflow'&&data?.layers.bus_routes){const n=data.busMax;return `<div class="lg grad"><b style="background:linear-gradient(90deg,${[0,.33,.66,1].map(t=>R.bus(t)).join(',')})"></b><div><span>1</span><span>${Math.round((n+1)/2)}</span><span>${n}</span></div><small>${L('عدد الخطوط على نفس المقطع','lines sharing the same street segment')} · ${data.layers.bus_routes.features.length} ${L('مسارًا','routes')}<br>${L('الساعة على الخريطة','Clock on the map')}: <b data-busclock>${busHour}:00</b> <input type="range" min="5" max="22" step="1" value="${busHour}" data-bushour aria-label="${L('ابدأ من الساعة','Start at hour')}"> · ${busTrips?busTrips.trips.length.toLocaleString('en-US'):''} ${L('رحلة يوميًا','trips a day')}</small></div>`}
  if(k==='busstops'&&data?.layers.bus_stops){const n=data.stopMax;return `<div class="lg">${[1,Math.round(n/2),n].map(v=>`<span><em class="circ" style="width:${Math.round(6*Math.sqrt(v))}px;height:${Math.round(6*Math.sqrt(v))}px;background:${R.bus((v-1)/Math.max(1,n-1))}"></em>${v} ${L('خط','lines')}</span>`).join('')}<span><em class="circ" style="background:none;border:1.5px solid #fff"></em>${L('محطة رئيسية','major hub')} (${data.layers.transport_hubs.features.length})</span><small>${data.layers.bus_stops.features.length} ${L('محطة · مساحة الدائرة ∝ عدد الخطوط','stops · circle area ∝ number of lines')}</small></div>`}
  if(k==='dots')return `<div class="lg"><span>${swatch(C_AMB)}${L('محل / سوق','shop / market')}</span><span>${swatch('#ffd76a')}${L('مقهى / مطعم','café / restaurant')}</span><small>${data?data.commerce.length:''} ${L('نقطة','places')}</small></div>`;
  if(k==='landuse')return `<div class="lg">${[['residential','سكني','residential'],['commercial','تجاري','commercial'],['industrial','صناعي','industrial'],['park','حدائق','parks'],['farmland','زراعي','farmland']].map(([c,a,e])=>`<span>${swatch({residential:'#80807a',commercial:'#2e2e2c',industrial:'#FFC20E',park:'#8a8984',farmland:'#5a5955'}[c])}${L(a,e)}</span>`).join('')}<small>${L('السكني مساحة رمادية، والباقي تهشير؛ الصناعي بالأصفر لأنه ما يقطع النسيج','residential a grey plane, the rest hatched; industry in yellow because it is what cuts the fabric')}<br>${L('الأبيض = أرض بلا تصنيف في OpenStreetMap، وليس تجاريًا','White = land with no land-use tag in OpenStreetMap, not commercial')}</small></div>`;
  if(k==='wind'&&wind){const w=wind[windSeason],i=w.freq.indexOf(Math.max(...w.freq)),dirs=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
   const seasons=[['winter','شتاء','Winter'],['spring','ربيع','Spring'],['summer','صيف','Summer'],['autumn','خريف','Autumn'],['annual','سنوي','Year']].filter(([s])=>wind[s]);
   return `<div class="lg"><div class="seg">${seasons.map(([s,a,e])=>`<button data-season="${s}" class="${windSeason===s?'on':''}">${L(a,e)}</button>`).join('')}</div>${rose(w)}<small>${L('السائدة من','Prevailing from')} ${dirs[i]} · ${Math.round(w.freq[i]*100)}% · ${w.speed[i]} m/s · ${L('سكون','calm')} ${Math.round(w.calm*100)}%<br>${L('رياح مرجعية لمحطة واحدة — ليست حقل رياح محلي','Single-station reference wind — not a local wind field')}</small></div>`}
  return '';
 }
 function rose(w){const m=Math.max(...w.freq),c=40;let p='';w.freq.forEach((f,i)=>{const a1=(i*22.5-11.25-90)*Math.PI/180,a2=(i*22.5+11.25-90)*Math.PI/180,r=f/m*36;p+=`<path d="M${c},${c}L${c+r*Math.cos(a1)},${c+r*Math.sin(a1)}A${r},${r} 0 0 1 ${c+r*Math.cos(a2)},${c+r*Math.sin(a2)}Z"/>`});return `<svg class="rose" viewBox="0 0 80 80"><circle cx="40" cy="40" r="36"/>${p}<text x="40" y="9">N</text></svg>`}

 /* ---------- windows (same look + behaviour as the atlas windows) ---------- */
 let wins=[],speed=1000,maskOut=false,switching=Promise.resolve();
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const stage=()=>document.querySelector('#windowStage')||document.body;
 // All 1.3 windows share one size and cascade with a fixed step so each title bar stays visible:
 // Arabic stacks from the right edge, English from the left.
 const WIN={w:340,h:430,dx:28,dy:36,edge:24,top:96};
 // Windows start below the logo lockup so it never covers the first title bar.
 function placeWin(el,i){const top=Math.max(WIN.top,Math.round(document.querySelector('header .brand')?.getBoundingClientRect().bottom||0)+12);
  const w=Math.min(WIN.w,innerWidth-24),wh=Math.min(WIN.h,innerHeight-top-24-i*WIN.dy);
  el.style.width=w+'px';el.style.height=Math.max(160,wh)+'px';
  const rtl=document.documentElement.dir==='rtl';
  el.style.left=Math.max(12,rtl?innerWidth-w-WIN.edge-i*WIN.dx:WIN.edge+i*WIN.dx)+'px';el.style.top=(top+i*WIN.dy)+'px'}
 // No floating windows for a chapter any more: a moment card (sentence + its layers + key, ‹ › to move on)
 // and an explore drawer (all layers, base, tools, conclusion). Windows remain only for on-demand details.
 function specsFor(T){return[]}
 /* ---------- moments: each chapter is read as a sequence; every moment turns on only the layers it needs ---------- */
 const MOMENTS={
  density:[{l:['pop'],t:['السكان: أين يسكن الناس فعلًا، خلية 100 م','Population: where people actually live, 100 m cells']},
   {l:['built'],tilt:true,t:['البناء والارتفاع: كم من الأرض مبني وكم يرتفع. معظم المدينة نحو 3 طوابق','Built-up and height: how much ground is built and how high. Most of the city is about 3 storeys']},   /* 04.12 her note: height merges with built-up */
   {l:['distdens'],t:['لكل مقاطعة: من أنفا ≈3.9 ألف/كم² إلى مولاي رشيد ≈34.6 ألف/كم²','Per arrondissement: from Anfa ≈3.9k/km² to Moulay Rachid ≈34.6k/km²']},
   {l:['rwi'],t:['الثروة النسبية: صورة عامة بمربعات 2.4 كم','Relative wealth: a broad picture in 2.4 km tiles']},{concl:true}],
  morphology:[{l:[],t:['الشكل والأرضية: كل المباني سوداء، والفراغ أبيض','Figure-ground: every building black, the open ground white']},
   {l:['fabric'],t:['أنواع الأنسجة: كل بلوك مصنّف بثلاثة معايير، الشكل والحبّة والارتفاع','Fabric types: every block classed by three criteria, shape, grain and height']},
   {l:['streets'],t:['هرمية الشوارع: الشبكة وحدها، بلا مبانٍ','Street hierarchy: the network alone, without buildings']},
   {l:['landuse'],t:['استعمالات الأرض: الصناعة والسكك تقطع النسيج','Land use: industry and rail cut the fabric']},{concl:true}],
  centre:[{l:['zones'],t:['أربعة مراكز، لا مركز واحد','Four centres, not one']},
   {l:['centres'],t:['أين تتجمع التجارة والخدمات','Where commerce and services gather']},
   {l:['overture'],t:['ما لا يراه OSM: أماكن Overture (Meta، Microsoft)','What OSM misses: Overture places (Meta, Microsoft)']},
   {l:['markets'],t:['الأسواق، الرسمية وغير الرسمية: جوطية درب غلف أكثر من 4000 تاجر','Markets, formal and informal: Derb Ghallef, 4,000+ traders']},
   {l:['inst'],t:['المؤسسات: أين تُدار المدينة','Institutions: where the city is run']},
   {l:['busflow'],t:['حركة الباصات طوال اليوم: 12,712 رحلة','Buses through the day: 12,712 trips']},
   {l:['busstops'],t:['المحطات: أين تلتقي الخطوط','Stops: where the lines meet']},
   {l:['parking','zones'],t:['المواقف: أقل من 0.5% من مساحة كل مركز في OSM','Car parks: under 0.5% of each centre in OSM']},{concl:true}],
  climate:[{l:['heat'],t:['حرارة سطح الأرض في يوم صيفي (17.07.2025)','Surface heat on a summer day (17.07.2025)']},
   {l:['ndvi'],t:['الأخضر: أين ما زال يبرّد','Green: where it still cools']},
   {l:['shadow'],t:['الظل: من يحجب الشمس عن من؟ قرّبي على حي','Shadow: who blocks whose sun? Zoom into a district']},
   {l:['flood','water','buried'],t:['الماء: أرض قابلة للغمر، ووادي بوسكورة المدفون تحت المركز','Water: flood-prone ground and the Bouskoura buried under the centre']},
   {l:['wind','heat'],t:['الريح السائدة: من البحر نحو المدينة','Prevailing wind: from the sea into the city']},
   {l:['relief','contours'],t:['الطبوغرافيا: كل 5 م','Topography: every 5 m']},{concl:true}],
  human:[{l:['photos'],t:['المدينة من الشارع، والمركز بلا صور تقريبًا','The city from the street, and the centre almost unphotographed']},
   {l:['nightlights'],t:['الضوء ليلًا لا يساوي الناس','Light at night is not people']},
   {l:['reloc'],t:['بعد هدم الصفيح: من أين وإلى أين رُحّل الناس','After the shacks: where people were moved from and to']},
   {l:['inmig'],fly:[-8600,13600,14500,19400],t:['الهجرة داخل كازا: 72٪ من سكان الرحامنة جاؤوا من داخل المدينة، لا من الريف','Moving within Casa: 72 % of Er-Rhamna’s residents came from inside the city, not from the countryside']},
   {l:['emigration'],t:['إلى أين يهاجر المولودون في المغرب','Where people born in Morocco live abroad']},{concl:true}],
  // 04.12 her brief: one step; the strip (timeline.js) carries the story, the arrows are gone (the rings show the growth)
  history:[{l:['histext','histbuild','histplan'],t:['كيف امتدت المدينة: من النواة إلى الحلقات','How the city spread: from the core to rings']},{concl:true}],
  renewal:[{l:['plans','renewal'],t:['تصاميم التهيئة الرسمية فوق الخريطة: 30 تصميمًا من الوكالة الحضرية، والمواقع فوقها','The official plans on the map: 30 plans from the Agence urbaine, with the sites on top']},
   {l:['renewal'],t:['11 موقعًا في 6 مقاطعات: ترميم، إخلاء، وتنمية كبيرة','11 sites in 6 arrondissements: restoration, clearance, large development']},
   {l:['renewal','reloc'],t:['حين يعني التجديد هدمًا: إلى أين رُحّل الناس','When renewal means demolition: where people were moved']},{concl:true}]};
 let mi=0;
 const moments=()=>MOMENTS[topic?.id]||[];
 // Layers fade instead of blinking; a quick accent band sweeps across as the content changes.
 // Time-based fade, advanced inside paint: it always finishes, whatever the frame rate.
 function fadeTo(){const now=performance.now();for(const k in state){const s=state[k],t=s.on?1:0;if(s.fade===undefined)s.fade=t;if(s.tg!==t){s.f0=s.fade;s.tg=t;s.ft=now}}render()}
 function stepFades(){const now=performance.now();let anim=false;for(const k in state){const s=state[k];if(s.tg===undefined)continue;const d=Math.min(1,(now-s.ft)/320);s.fade=s.f0+(s.tg-s.f0)*d;if(d<1)anim=true}if(anim)requestAnimationFrame(()=>render())}
 function wipe(){let w=document.getElementById('wipe13');if(!w){w=document.createElement('div');w.id='wipe13';document.body.append(w)}w.classList.remove('go');void w.offsetWidth;w.classList.add('go')}
 function setMoment(i){const M=moments();if(!M.length)return;mlyHide();mi=(i+M.length)%M.length;const m=M[mi];
  if(!!m.tilt!==tilt)setTilt(!!m.tilt);if(m.fly)flyTo(m.fly);
  if(!m.concl){for(const k of topic.layers)state[k].on=m.l.includes(k);setWind(state.wind.on);setBus(state.busflow.on);const w=state.emigration.on;if(w!==!!window.Ex13World)setWorld(w)}
  if(topic?.id==='morphology'||topic?.id==='climate'){showRoads=base.streets&&!iso&&!fgm()&&!(m.l||[]).includes('relief')}/* 05.12 her «figure to ground = the buildings only»: no streets, no rail in the first moment */
  wipe();requestAnimationFrame(fadeTo);fill()}
 function fgm(){return topic?.id==='morphology'&&mi===0}
 function ui(){let c=document.getElementById('moment13'),d=document.getElementById('drawer13');
  if(!c){c=document.createElement('section');c.id='moment13';document.body.append(c);bind(c);
   c.addEventListener('click',e=>{if(e.target.closest('[data-keyt]')){c.classList.toggle('keyOpen');fill();return}const b=e.target.closest('[data-mnav]');if(b)setMoment(mi+ +b.dataset.mnav);if(e.target.closest('[data-drawer]'))d.classList.toggle('open')})}
  if(!d){d=document.createElement('aside');d.id='drawer13';document.body.append(d);bind(d);d.addEventListener('click',e=>{if(e.target.closest('[data-drawer-close]'))d.classList.remove('open')})}
  return{c,d}}
 function makeWin(id,title,width,height,i){const el=document.createElement('section');el.className='win ex13win';el.dataset.ex=id;
  placeWin(el,i);el.style.zIndex=++zTop;
  el.innerHTML=`<div class="winbar"><span class="wintitle"><small>1.3</small>${title}</span><div class="wincontrols"><button data-w="min" title="Minimize">−</button><button data-w="max" title="Maximize / restore">↗</button><button data-w="close" title="Close">×</button></div></div><div class="winbody"></div>`;
  stage().append(el);
  el.addEventListener('pointerdown',()=>el.style.zIndex=++zTop);
  el.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{if(b.dataset.w==='close'){if(id==='layers')closeAll();else{el.remove();wins=wins.filter(w=>w!==el)}}else el.classList.toggle(b.dataset.w==='min'?'minimized':'full')});
  const h=el.querySelector('.winbar');let mv=null;
  h.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;el.classList.remove('full');mv={x:e.clientX,y:e.clientY,l:el.offsetLeft,t:el.offsetTop};h.setPointerCapture(e.pointerId)});
  h.addEventListener('pointermove',e=>{if(!mv)return;el.style.left=Math.max(0,Math.min(innerWidth-80,mv.l+e.clientX-mv.x))+'px';el.style.top=Math.max(0,Math.min(innerHeight-60,mv.t+e.clientY-mv.y))+'px'});
  h.addEventListener('pointerup',()=>mv=null);h.addEventListener('pointercancel',()=>mv=null);
  h.addEventListener('dblclick',e=>{if(!e.target.closest('button'))el.classList.toggle('full')});
  bind(el);wins.push(el);return el}
 async function closeWins(list,step=90){for(const el of [...list].reverse()){el.classList.add('leaving');await wait(step);el.remove()}}
 async function closeSiteWindows(){try{const list=[...windows.values()].map(w=>w.el);windows.clear();await closeWins(list,80)}catch{}}
 async function closeAll(){stopPlay();mlyHide();if(window.City3D){const o=City3D.opt;o.base=o.roads=o.shadow=o.buildings=false;window.GLBase=false;City3D.draw()}{const q=document.getElementById('base13');if(q)q.hidden=true}{const q=document.getElementById('sq13');if(q)q.hidden=true}for(const id of ['moment13','drawer13']){const el=document.getElementById(id);if(el){el.hidden=true;el.classList.remove('open')}}window.Ex13World=false;tilt=false;document.body.classList.remove('tilt13');setWind(false);setBus(false);iso=false;section.pts=[];section.drawing=false;window.Timeline13?.close();const list=wins;wins=[];await closeWins(list);for(const k in state){state[k].on=false;state[k].fade=0;state[k].tg=0;state[k].f0=0}topic=null;fg(false);window.Ex13MSHi=false;const xb=document.getElementById('exp13');if(xb)xb.hidden=true;showBuildings=true;showRoads=true;roadGroups={major:true,local:true,walking:true};render()}

 function open(id){if(typeof setMenu==='function')setMenu(false);
  switching=switching.then(async()=>{
   const prev=wins;wins=[];stopPlay();if(window.Ex13World){window.Ex13World=false;fit(FRAME)}if(tilt)setTilt(false);mi=0;setWind(false);setBus(false);iso=false;section.pts=[];section.drawing=false;window.Timeline13?.close();
   await Promise.all([closeWins(prev),closeSiteWindows()]);
   try{if(window.Imagery){Imagery.state.swipe=false;Imagery.state.enabled=false;Imagery.sync?.()}}catch{}
   topic=TOPICS.find(t=>t.id===id);sqSel=null;mlyHide();for(const k in state){state[k].on=false;state[k].op=1}
   // Base lines (rail, districts) draw above the chapter's data; the boundary is drawn last in paint().
   order=['boundary',...[...topic.layers].reverse().filter(k=>k!=='wind'),'districts','rail',...(topic.layers.includes('wind')?['wind']:[])];
   topic.layers.forEach((k,i)=>state[k].on=i===0||(id==='climate'&&k==='wind'));
   if(id==='climate')state.heat.op=.85;if(id==='history'){state.histplan.on=true;state.histplan.op=.75;state.histbuild.on=true}
   try{if(window.Atlas)Atlas.mode='footprints'}catch{}
   setBase(id);applyBase();await load();
   const T=topic,specs=specsFor(T);
      for(let i=0;i<specs.length;i++){if(topic!==T)return;makeWin(specs[i][0],specs[i][1],0,0,i);await wait(140)}
   for(const k in state){const q=state[k];q.fade=q.on?1:0;q.tg=undefined}setMoment(0);baseBtn();
   if(id==='history'&&window.Timeline13){Timeline13.attach(data,render);Timeline13.open()}render()})}
 function setBase(id){fg(id==='morphology');showBuildings=base.buildings;roadGroups={major:true,local:id==='human',walking:false};render()}
 function fg(on){window.Ex13FG=on;document.body.classList.toggle('fgMode',on)}
 // Base settings shared by every chapter (they survive a chapter change): streets + railways, districts,
 // boundary, aerial photo, two dimming options, and the Microsoft footprints that fill OSM's gaps in another colour.
 const base={streets:true,buildings:true,districts:false,boundary:true,aerial:false,dimCasa:true,dimFrame:false,msHi:false,squares:true};
 try{Object.assign(base,JSON.parse(localStorage.getItem('casa13-base')||'{}'))}catch{}
 base.dimCasa=true;   // her rule: outside Casa is always DIM (an old saved 'false' must not win)
 /* 04.12 (3rd) her note «خارج كازا DIM دايمًا»: Morocco.after dims the 2D map only; the GL base (buildings, streets) lies under this canvas, so this veil dims it outside Casa. (The earlier 'covered inside' was the sea layer's land fill, fixed in app.js v127.) */
 const BASE_UI=[['streets','الشوارع والسكك الحديدية','Streets + railways'],['buildings','المباني','Buildings'],['squares','المربعات الأربعة','The four squares'],['districts','المقاطعات وأسماؤها','Arrondissements + names'],['boundary','حدود الدار البيضاء','Casablanca boundary'],['aerial','التصوير الجوي','Aerial photo'],
  ['dimFrame','تعتيم ما خارج المربع 15×15 كم','Dim outside the 15×15 km square'],['msHi','إبراز المباني المستكملة (Microsoft) بلون آخر','Highlight completed footprints (Microsoft)']];
 function applyBase(){state.rail.on=base.streets;state.districts.on=base.districts;state.boundary.on=base.boundary;maskOut=base.dimCasa;window.Ex13MSHi=base.msHi;
  showRoads=base.streets&&!iso;showBuildings=base.buildings&&!tilt;{const q=document.getElementById('sq13');if(q)q.hidden=!base.squares||topic?.id!=='morphology'}baseBtn();
  try{if(window.Imagery){Imagery.state.enabled=base.aerial;Imagery.sync?.()}}catch{}
  try{localStorage.setItem('casa13-base',JSON.stringify(base))}catch{}render()}
 const BASEK=new Set(['boundary','districts','rail']);
 // Export: one fixed arrow; its formats open on click (replaces the old export window).
 function exportBtn(){let el=document.getElementById('exp13');
  if(!el){el=document.createElement('div');el.id='exp13';document.body.append(el);
   el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.expToggle!==undefined){el.classList.toggle('open');return}
    if(b.dataset.export)exportSVG(b.dataset.export);if(b.dataset.pdf)exportSVG(b.dataset.pdf,'pdf');el.classList.remove('open')});
   document.addEventListener('pointerdown',e=>{if(!el.contains(e.target))el.classList.remove('open')})}
  el.hidden=!topic;el.innerHTML=`<button class="expArrow" data-exp-toggle title="${L('تصدير','Export')}" aria-label="${L('تصدير','Export')}">↓</button><div class="expMenu"><span>SVG</span><button data-export="25">25×25 cm</button><button data-export="A3">A3</button><span>PDF</span><button data-pdf="25">25×25 cm</button><button data-pdf="A3">A3</button><small>${L('SVG: كل عنصر طبقة في Illustrator · PDF: «حفظ كـ PDF» في الطباعة','SVG: every element is an Illustrator layer · PDF: “Save as PDF” in print')}</small></div>`}
 // Base settings live in one small fixed button (beside export), with a key for the markers that are always on the map.
 function baseBtn(){let el=document.getElementById('base13');if(!el){el=document.createElement('div');el.id='base13';document.body.append(el);bind(el);el.addEventListener('click',e=>{if(e.target.closest('[data-base-toggle]'))el.classList.toggle('open')});document.addEventListener('pointerdown',e=>{if(!el.contains(e.target))el.classList.remove('open')})}
  el.hidden=!topic;const open=el.classList.contains('open');el.innerHTML=`<button class="baseIcon" data-base-toggle title="${L('الأساس والمفتاح','Base and key')}" aria-label="${L('الأساس والمفتاح','Base and key')}">◫</button><div class="baseMenu"><b>${L('الأساس','Base')}</b>${BASE_UI.map(([k,a,e])=>`<label><input type="checkbox" data-base="${k}" ${base[k]?'checked':''}> ${L(a,e)}</label>`).join('')}<b>${L('علامات ثابتة','Fixed markers')}</b><span class="mk"><i class="mkGold"></i>${L('هُدم: 41 موقعًا مؤكَّدًا 2014–2026 + الموثّق في الصحافة','demolished: 41 confirmed sites 2014–2026 + those documented in the press')}</span><span class="mk"><i class="mkPulse"></i>${L('مهدد بالهدم أو آيل للسقوط','threatened: demolition or collapse')}</span><span class="mk"><i class="mkTri"></i>${L('حادثة وقعت: انهيار أو جدل','an incident: collapse or controversy')}</span><small>${L('مرّري على أي علامة لمصدرها','hover any marker for its source')}</small></div>`;if(open)el.classList.add('open')}
 const baseHTML=()=>`<details class="base13" open><summary>${L('الأساس · ثابت في كل الفصول','Base · same in every chapter')}</summary>${BASE_UI.map(([k,a,e])=>`<label><input type="checkbox" data-base="${k}" ${base[k]?'checked':''}> ${L(a,e)}</label>`).join('')}</details>`;

 function bind(el){
  el.addEventListener('input',e=>{const k=e.target.dataset.op;if(k){state[k].op=+e.target.value;render()}
   if(e.target.dataset.bushour!==undefined)setBusHour(+e.target.value);if(e.target.dataset.sunhour!==undefined){sunHour=+e.target.value;setSun()}
   if(e.target.id==='concl13'&&topic){try{localStorage.setItem('casa13-concl-'+topic.id,e.target.value)}catch{}}});
  el.addEventListener('change',e=>{const k=e.target.dataset.on;if(k){state[k].on=e.target.checked;if(k==='wind')setWind(e.target.checked);if(k==='busflow')setBus(e.target.checked);if(k==='emigration')setWorld(e.target.checked);wipe();requestAnimationFrame(fadeTo);fill();render()}
   if(e.target.id==='clipF'){clipFrame=e.target.checked;render()}if(e.target.id==='maskF'){maskOut=e.target.checked;render()}
   const bk=e.target.dataset.base;if(bk){base[bk]=e.target.checked;applyBase()}
   if(e.target.id==='iso13'){setIso(e.target.checked);fill()}if(e.target.id==='tilt13'){setTilt(e.target.checked);fill()}});
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.w)return;
   if(b.dataset.up||b.dataset.down){const k=b.dataset.up||b.dataset.down,i=order.indexOf(k),j=i+(b.dataset.up?1:-1);if(j>=0&&j<order.length){[order[i],order[j]]=[order[j],order[i]];fill();render()}}
   if(b.dataset.season){windSeason=b.dataset.season;particles=[];fill()}
   if(b.dataset.sun){sun=b.dataset.sun;fill();render()}if(b.dataset.exag&&window.City3D){City3D.opt.exag=+b.dataset.exag;fill();render()}if(b.dataset.sunday){sunDay=+b.dataset.sunday;setSun();fill()}if(b.dataset.sunplay!==undefined){if(sunPlay){clearInterval(sunPlay);sunPlay=null}else sunPlay=setInterval(()=>{sunHour=sunHour>=19.5?6:sunHour+.25;document.querySelectorAll('[data-sunhour]').forEach(i=>i.value=sunHour);setSun()},120);b.textContent=sunPlay?'■':'▶'}
   if(b.dataset.speed){speed=+b.dataset.speed;if(playTimer){stopPlay();play()}fill()}
   if(b.id==='play13')playTimer?stopPlay():play();
   if(b.dataset.busplay!==undefined){if(busPlay){clearInterval(busPlay);busPlay=null}else busPlay=setInterval(()=>setBusHour(busHour>=22?5:busHour+1),900);b.textContent=busPlay?'■':'▶'}
   if(b.dataset.export)exportSVG(b.dataset.export);if(b.dataset.pdf)exportSVG(b.dataset.pdf,'pdf');
   if(b.dataset.section!==undefined){if(iso){iso=false;setIso(false)}section.drawing=true;section.pts=[];canvas.style.cursor='crosshair';toast(L('اضغط نقطتين على الخريطة: A ثم B.','Click two points on the map: A, then B.'));fill();render()}
   if(b.dataset.conclReset&&topic){try{localStorage.removeItem('casa13-concl-'+topic.id)}catch{}fill()}})}
 const body=id=>id==='layers'?document.querySelector('#drawer13 .dLayers'):id==='legend'?document.querySelector('#drawer13 .dTools'):wins.find(w=>w.dataset.ex===id)?.querySelector('.winbody');
 function fillMoment(){const T=topic,{c,d}=ui(),M=moments(),m=M[mi]||{l:[]};c.hidden=d.hidden=false;
  const on=[...order].reverse().filter(k=>state[k].on&&!BASEK.has(k));if(c.dataset.topic!==T.id){c.dataset.topic=T.id;c.classList.toggle('keyOpen',T.id!=='history')}
  c.innerHTML=`<div class="mHead"><span class="mNo">${T.n}</span><span class="mTitle">${L(T.t[0],T.t[1])}</span><span class="mCount">${mi+1} / ${M.length}</span></div>
   <p class="mText">${m.concl?esc(conclusion(T)):L(m.t[0],m.t[1])}</p>
   ${m.concl?`<p class="mSub">${L('الخلاصة · عدّليها في «استكشاف»','Conclusion · edit it in “Explore”')}</p>`:`<div class="mChips">${m.tilt?`<span class="seg exag">${[1,3,6].map(e=>`<button data-exag="${e}" class="${(window.City3D?.opt.exag||3)===e?'on':''}">×${e}</button>`).join('')}</span><small class="mSub">${L('الارتفاع مُبالغ فيه للعرض؛ مرّري على مبنى لطوله الحقيقي','height exaggerated for display; hover a building for its real height')}</small>`:''}${m.l.map(k=>`<label class="chip ${state[k].on?'on':''}"><input type="checkbox" data-on="${k}" ${state[k].on?'checked':''}>${L(...LAYERS[k].t)}</label>`).join('')}</div>
   <button class="mKeyT" data-keyt>${L('المفتاح','Key')} ${c.classList.contains('keyOpen')?'▾':'▸'}</button><div class="mKey ex13">${on.map(k=>`<div class="kRow">${legend(k)}<small class="src">${LAYERS[k].src}</small></div>`).join('')}</div>`}
   <div class="mNav"><button data-mnav="-1" aria-label="${L('السابق','Previous')}">‹</button><span class="mDots">${M.map((_,i)=>`<i class="${i===mi?'on':''}"></i>`).join('')}</span><button data-mnav="1" aria-label="${L('التالي','Next')}">›</button><button class="mExplore" data-drawer>${L('استكشاف','Explore')}</button></div>`;
  if(!d.querySelector('.dLayers'))d.innerHTML=`<div class="dHead"><b>${L('استكشاف','Explore')}</b><button data-drawer-close aria-label="${L('إغلاق','Close')}">×</button></div><div class="dLayers"></div><div class="dTools"></div>`;
  d.querySelector('.dHead b').textContent=L('استكشاف','Explore')+' · '+T.n+' '+L(T.t[0],T.t[1])}
 function fill(){if(!topic)return;const T=topic;fillMoment();
  const lay=body('layers');if(lay)lay.innerHTML=`<div class="ex13">${T.play?`<div class="playRow"><button id="play13" class="act">${playTimer?'■ '+L('إيقاف','Stop'):'▶ '+L('تشغيل متتابع','Play sequence')}</button><span class="seg"><button data-speed="1000" class="${speed===1000?'on':''}">1 ${L('ث','s')}</button><button data-speed="2000" class="${speed===2000?'on':''}">2 ${L('ث','s')}</button></span></div>`:''}${[...order].reverse().filter(k=>!BASEK.has(k)).map(k=>{const d=LAYERS[k],s=state[k];return `<div class="row ${s.on?'on':''}"><label><input type="checkbox" data-on="${k}" ${s.on?'checked':''}> ${L(d.t[0],d.t[1])}</label><span class="ord"><button data-up="${k}" title="up">▲</button><button data-down="${k}" title="down">▼</button></span>${s.on&&k!=='wind'?`<input type="range" min="0" max="1" step=".05" value="${s.op}" data-op="${k}">`:''}${k==='bustime'&&s.on?`<div class="playRow"><button class="act" data-busplay>${busPlay?'■':'▶'}</button><input type="range" min="5" max="22" step="1" value="${busHour}" data-bushour aria-label="${L('الساعة','Hour')}"><span data-bushour-label>${busHour}:00</span></div>`:''}</div>`}).join('')}</div>`;
  const lg=body('legend');if(lg)lg.innerHTML=`<div class="ex13"><p class="q">${L(T.q[0],T.q[1])}</p><p class="form">${L('شكل التمثيل','Representation')}: ${L(T.form[0],T.form[1])}</p>${[...order].reverse().filter(k=>state[k].on&&k!=='wind'&&!BASEK.has(k)).map(k=>`<div class="row on"><b>${L(LAYERS[k].t[0],LAYERS[k].t[1])}</b>${legend(k)}<small class="src">${LAYERS[k].src}</small>${NOTES[k]?`<small class="note">${L(...NOTES[k])}</small>`:''}</div>`).join('')}</div>`;
  // Reading tools sit under the key: 3D view, section, and the conclusion printed under the exported map.
  const ex=lg?.querySelector('.ex13');if(ex)ex.insertAdjacentHTML('beforeend',`<div class="tools13"><label class="clip"><input type="checkbox" id="tilt13" ${tilt?'checked':''}> ${L('منظر 3D · كل مباني المدينة، وكل الطبقات تميل معها','3D view · every building in the city; all layers tilt with them')}</label><div class="seg exag">${[1,3,6].map(e=>`<button data-exag="${e}" class="${(window.City3D?.opt.exag||3)===e?'on':''}">×${e}</button>`).join('')}</div><small class="tiny">${L('المبالغة في الارتفاع للعرض فقط (كما في الخرائط الحضرية)، والظل بالارتفاع الحقيقي. مرّري على مبنى لترين طوله الحقيقي.','Height exaggerated for display only (as urban maps do); shadows use the true height. Hover a building for its real height.')}</small><button class="action" data-section>${section.drawing?L('اضغط نقطتين على الخريطة…','Click two points on the map…'):L('رسم مقطع ✕','Draw a section ✕')}</button><label class="fieldLabel">${L('ما نتعلّمه','What we learn')}<textarea id="concl13" rows="7">${esc(conclusion(T))}</textarea></label><button class="textAction" data-concl-reset>${L('استرجاع النص','Restore text')} ↺</button></div>`);
  exportBtn()
  const wd=body('wind');if(wd)wd.innerHTML=`<div class="ex13">${legend('wind')}</div>`}
 function play(){const seq=topic.play;let i=0;const step=()=>{seq.forEach(k=>state[k].on=false);state[seq[i%seq.length]].on=true;state.boundary.on=base.boundary;i++;fill();render()};step();playTimer=setInterval(step,speed);fill()}
 function stopPlay(){clearInterval(playTimer);playTimer=null;fill()}
 const NOTES={dots:['البيانات من OSM: الأطراف والأحياء الشعبية أقل توثيقًا، والتجارة غير الرسمية غير مرسومة — قلّة النقاط هناك قد تعني نقص رسم لا نقص ناس.','OSM data: peripheries and popular districts are less mapped and informal trade is absent — few dots there can mean missing mapping, not missing people.'],
  centres:['كل دائرة = خلية 500 م. نعدّ فيها المحلات والمقاهي والبنوك والمؤسسات العامة من OSM، ونحوّلها لعدد في الكم². مساحة الدائرة تتناسب مع العدد.','Each circle = a 500 m cell. We count shops, cafés, banks and public institutions from OSM and convert to count per km². Circle area is proportional to the count.'],
  flood:['قابلية غمر تقديرية: أرض ارتفاعها أقل من 5 م فوق أقرب مجرى (HAND)، محسوبة في GIS على الـstreams. ليست فيضانًا مرصودًا. مقصوصة على إطار 15×15 كم.','Indicative flood-prone ground: land less than 5 m above the nearest drainage line (HAND), computed in GIS from the streams. Not an observed flood. Clipped to the 15 × 15 km frame.'],
  nightlights:['أسطع مكان هو الميناء (إضاءة كاشفة)، والمدينة القديمة أقل منه رغم أنها أكثر ازدحامًا بالناس: الضوء لا يساوي الناس. دقة البيانات ≈460 م؛ التنعيم للعرض فقط.','The brightest place is the port (floodlights); the old medina is dimmer though far more crowded: light is not people. Data resolution ≈460 m; smoothing is for display only.'],
  patterns:['لكل خلية 400 م نقيس من شبكة شوارع OSM: نوع التقاطعات (مسدود، T، +)، كثافتها، انتظام اتجاهات الشوارع ونسبة الزوايا القائمة، ومن GHS-BUILT نسبة البناء. القواعد مكتوبة أعلاه وتُطبّق بالترتيب؛ لا يوجد تجميع آلي. الأنماط مأخوذة من قراءة المدينة (קריאת העיר) وتمرين 1.2.','For each 400 m cell we measure from the OSM street graph: junction types (dead end, T, four-way), their density, bearing order and right-angle share, and built cover from GHS-BUILT. The rules above are applied in order; there is no clustering. Pattern names follow the course readings and exercise 1.2.'],
  zones:['حدود المراكز رُسمت يدويًا في GIS.','Centre boundaries drawn by hand in GIS.'],
  heat:['صورة يوم واحد صيفي (17.07.2025). تُظهر حرارة سطح الأرض، وليس حرارة الهواء.','A single summer day (17.07.2025). Shows land surface temperature, not air temperature.'],
  busflow:['كل باص متحرك رحلة حقيقية من جدول Casabus (أيام الأسبوع): يخرج من أول محطة في دقيقته ويختفي عند آخر محطة. الثانية على الشاشة = دقيقة من اليوم. كل الباصات بسرعة واحدة (16.7 كم/س، الوسيط من الجدول) حتى لا تتجاوز بعضها؛ في الواقع تتراوح بين 13 و25 كم/س. الذيل = آخر 30 دقيقة من مسار الباص، والخريطة تسودّ حتى تظهر الحركة وحدها.','Each moving bus is a real weekday trip from the Casabus timetable: it leaves the first stop at its scheduled minute and vanishes at the last stop. 1 s on screen = 1 min of the day. All buses run at one speed (16.7 km/h, the timetable median) so none overtakes; in reality 13–25 km/h. The tail = the bus\'s last 30 minutes of route; the map goes black so only movement shows.'],
  pop:['القيمة ÷ 100 من حقل gridcode (Int100) — للتأكيد.','Value = gridcode ÷ 100 (Int100) — to confirm.']};

 /* ---------- conclusions: a draft per chapter from the data, edited by the student, kept in this browser ---------- */
 const DRAFTS={
  density:['أكثف الخلايا تتجاوز 2,000 نسمة في الهكتار، أي أكثر من عشرين ضعف الوسيط (≈94). حيث لا تتطابق كثافة الناس مع كثافة البناء، يأتي الازدحام من تكدّس الناس لا من كتلة المباني.','The densest 100 m cells exceed 2,000 people per hectare, over twenty times the median (≈94). Where population and built-up share do not peak together, crowding comes from people per room, not from building mass.'],
  morphology:['السكك والأراضي الصناعية تقطع النسيج إلى قطع منفصلة؛ كل قطعة لها منطقها الخاص في البلوك والشارع.','Rail lines and industrial land cut the fabric into separate pieces, each with its own block and street logic.'],
  centre:['للمدينة أربعة مراكز لا مركز واحد. خطوط الباص تتداخل أكثر شيء (حتى 11 خطًا على شارع واحد) في البولفارات المركزية، بينما تبقى الأطراف معتمدة على خط أو خطين.','The city has four centres, not one. Bus lines overlap most (up to 11 on one street) on the central boulevards, while the edges rely on one or two lines.'],
  climate:['الحزام الأوسط، على بعد 1.5–4 كم من البحر، هو حيث تتجمع المياه (34% قابلة للغمر) وحيث ما زال الأخضر يبرّد (−1.3°C). تدخّل أخضر واحد هنا يمكن أن يجيب عن الفصلين.','The middle belt, 1.5–4 km from the sea, is where water gathers (34% flood-prone) and green still cools (−1.3°C). One green intervention here could answer both seasons.'],
  history:['نمت المدينة من نواة مسوّرة إلى حلقات متتالية رسمتها مخططات من خارجها: بروست للأوروبيين، وإيكوشار لأول مرة للمغاربة. كل حقبة تركت لغة معمارية تُقرأ حتى اليوم في نسيج الشارع.','The city grew from a walled core into successive rings drawn by plans from outside: Prost for Europeans, then Écochard, for the first time, for Moroccans. Each era left an architectural language still legible in the street fabric.'],
  renewal:['المخطط يلحق الجرافة. مراجعة المخطط المديري 2014 (ص. 7) أدخلت «عمليات الترحيل الكبيرة» والمشاريع المبنية بالاستثناء بعد أن وقعت، والترحيل نفسه صار تصنيف أرض: «حدود مشاريع الترحيل». التجديد يُكتب للأرض لا للناس: المخطط المديري 2010 يريد «امتصاص» 1000 هكتار من الصفيح و«تحسين صورة» المدينة، ومشروع سيدي مومن الكبير يعدّد إزالة الصفيح والملعب والترامواي والمنطقة الصناعية، ولا يقول أين يذهب سكانها. والمخطط ملزم للدولة فقط لا للساكن (2010، ص. 1)، وخريطة استعمال الأرض صفحة فارغة في النسخة المنشورة (2014، ص. 114). على الخريطة ثلاثة أنواع: ترميم للسكان في مواقع من 2 إلى 32 هكتارًا (عين الشق، الحي المحمدي، بوسبير)، إخلاء لمشروع عام (المحج الملكي)، وتنمية كبيرة تأخذ أغلب المساحة (كازا أنفا 470 هكتارًا، الكورنيش 153). ومن الميدان (Beier 2019): بعد الترحيل لم يختفِ الوصم، تفرّق الجيران، والنساء خسرن أكثر. الدرس: تجديد في المكان، الجيران معًا، وبيت على الأرض بباب على فضاء مشترك.',"The plan follows the bulldozer. The 2014 revision of the master plan (p. 7) added the 'large resettlement operations' and the projects built by exemption after they had happened, and resettlement itself became a land-use class: 'perimeters of resettlement projects'. Renewal is written for the land, not for the people: the 2010 master plan wants to 'absorb' 1,000 ha of slums and 'improve the image' of the city, and the Sidi Moumen project lists slum clearance, the stadium, the tram and the industrial zone, without saying where its residents go. The plan binds only the State, not the resident (2010, p. 1), and the land-use map is a blank page in the published copy (2014, p. 114). The map shows three kinds: restoration for residents on sites of 2 to 32 ha (Aïn Chock, Hay Mohammadi, Bousbir), clearance for a public project (Avenue Royale), and large development that takes most of the area (Casa Anfa 470 ha, the Corniche 153 ha). From the field (Beier 2019): after resettlement the stigma stayed, neighbours were scattered and women lost the most. The lesson: renewal in place, neighbours together, a house on the ground with its door onto a shared space."],
  human:['الضوء لا يساوي الناس. الميناء أسطع مكان في الليل، والمدينة القديمة، رغم ازدحامها، أقل إضاءة. المحلات والمقاهي تقل نحو الأطراف، جزئيًا لأن OSM ناقص هناك.','Light is not people. The port is the brightest place at night, while the old medina, far more crowded, is dimmer. Shops and cafés thin out towards the edges, partly because OSM is incomplete there.']};
 function conclusion(T){let v=null;try{v=localStorage.getItem('casa13-concl-'+T.id)}catch{}return v??L(...(DRAFTS[T.id]||['','']))}
 // Wrap for SVG text: split on spaces into lines of at most n characters, keeping the student's line breaks.
 function wrap(text,n){const out=[];for(const para of String(text).split(/\n/)){let line='';for(const w of para.split(/\s+/)){if(!w)continue;if((line+' '+w).trim().length>n){if(line)out.push(line);line=w}else line=(line+' '+w).trim()}out.push(line)}return out}
 const xmlEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

 /* ---------- SVG export ---------- */
 function exportSVG(paper,mode='svg',opt={}){if(!data)return;
  const site=opt.theme==='site';// the atlas's own look: black sheet, red frame, bilingual side column
  const mm=site?{w:250,h:250,map:168}:paper==='A3'?{w:297,h:420,map:265}:{w:250,h:250,map:190};
  const mx=site?10:(mm.w-mm.map)/2,my=site?40:paper==='A3'?30:14,S=mm.map/(FRAME[2]-FRAME[0]);// mm per metre
  const X=x=>(mx+(x-FRAME[0])*S).toFixed(2),Y=y=>(my+(FRAME[3]-y)*S).toFixed(2);
  const pd=rings=>rings.map(r=>r.map((v,i)=>(i?'L':'M')+X(v[0])+' '+Y(v[1])).join('')+'').join('');
  const inB=f=>!f.b||overlap(f.b,FRAME);let body='';
  if(showBuildings&&window.DNA){let p='';for(const b of DNA.buildings){if(b.b&&!overlap(b.b,FRAME))continue;p+=pd(b.r)+'Z'}body+=`<g id="buildings"><path fill="${site?'#262624':window.Ex13FG?'#111':'#9a9a94'}" fill-rule="evenodd" d="${p}"/></g>`}
  // On the sheet, continuous fields go underneath so outlines and overlays stay readable.
  const under=k=>site&&['grid','value'].includes(LAYERS[k].type)?0:1;
  for(const k of order.filter(k=>state[k].on).sort((a,b)=>under(a)-under(b))){const d=LAYERS[k],op=state[k].op;let g='';
   const feats=data.layers[k]?.features||[];
   if(d.type==='grid')feats.filter(inB).forEach(f=>{const c=R[d.ramp](classOf(f.v,d.breaks));g+=`<path fill="${c}" stroke="${c}" stroke-width=".06" d="${pd(f.r)}Z"/>`});
   if(d.type==='value')feats.filter(inB).forEach(f=>{const c=R[d.ramp]((f.v-d.min)/(d.max-d.min));g+=`<path fill="${c}" stroke="${c}" stroke-width=".06" d="${pd(f.r)}Z"/>`});
   if(k==='flood')g=`<path fill="#3d8bff" fill-opacity=".55" fill-rule="evenodd" d="${feats.filter(inB).map(f=>pd(f.r)+'Z').join('')}"/>`;
   if(k==='rail')g=`<path fill="none" stroke="#ff5a36" stroke-width=".5" d="${feats.filter(inB).map(f=>pd(f.r)).join('')}"/>`;
   if(k==='parking'&&park)g=park.lots.filter(inB).map(l=>`<path fill="${PARK_COL[l.kind]||'#9a9a94'}" d="${pd(l.r)}Z"/>`).join('');
   if(k==='water')g=`<path fill="none" stroke="#5fb4ff" stroke-width=".2" d="${data.layers.streams.features.filter(inB).map(f=>pd(f.r)).join('')}"/><path fill="none" stroke="#8fd0ff" stroke-width=".5" d="${data.layers.bouskoura.features.map(f=>pd(f.r)).join('')}"/>`;
   if(k==='contours')data.layers.contours.features.filter(f=>f.v%10===0&&inB(f)).forEach(f=>g+=`<path fill="none" stroke="${f.v%50?'#8f8670':'#5b4f36'}" stroke-width="${f.v%50?.12:.3}" d="${pd(f.r)}"/>`);
   if(k==='landuse')feats.filter(inB).forEach(f=>g+=`<path fill="${LU[f.fclass]||LU._}" d="${pd(f.r)}Z"/>`);
   if(k==='boundary')g=`<path fill="none" stroke="${site?'#e8a24a':'#c07a20'}" stroke-width="${site?.45:.6}" d="${feats.map(f=>pd(f.r)+'Z').join('')}"/>`;
   if(k==='centres')data.centreCells.filter(c=>c.n>=3&&inF(c.c)).forEach(c=>g+=`<circle cx="${X(c.c[0])}" cy="${Y(c.c[1])}" r="${(Math.sqrt(c.d/data.maxD)*480*S).toFixed(2)}" fill="#ffb347" fill-opacity=".3" stroke="#d27d12" stroke-width=".2"/>`);
   if(k==='civic')data.civic.filter(p=>inF(p.c)).forEach(p=>g+=`<rect x="${(X(p.c[0])-.6).toFixed(2)}" y="${(Y(p.c[1])-.6).toFixed(2)}" width="1.2" height="1.2" fill="#fff" stroke="#111" stroke-width=".15"/>`);
   if(k==='stops')data.stops.filter(p=>inF(p.c)).forEach(p=>g+=`<circle cx="${X(p.c[0])}" cy="${Y(p.c[1])}" r=".45" fill="#ff3b30"/>`);
   if(k==='patterns'&&window.Morph13?.cells){const S2=Morph13.segmentsByType;for(const [id,,name,c] of Morph13.RULES){const d=S2[id].filter(([a,b])=>inF(a)||inF(b)).map(([a,b])=>`M${X(a[0])} ${Y(a[1])}L${X(b[0])} ${Y(b[1])}`).join('');if(d)g+=`<path id="pattern-${id}" fill="none" stroke="${c}" stroke-width="${id==='mixed'?.12:.3}" stroke-linecap="round"${id==='mixed'?' stroke-opacity=".5"':''} d="${d}"/>`}}
   if(k==='zones')for(const [key,c,,e] of ZONES){const f=data.layers[key]?.features[0];if(f)g+=`<path fill="${c}" fill-opacity=".18" stroke="${c}" stroke-width=".35" fill-rule="evenodd" d="${pd(f.r)}Z"/><text x="${X((f.b[0]+f.b[2])/2)}" y="${(+Y(f.b[3])-1).toFixed(2)}" font-size="2.4" text-anchor="middle" fill="${site?'#eeeeea':'#333'}">${e}</text>`}
   if(k==='inst')(data.layers.institutions?.features||[]).filter(p=>inF(p.c)).forEach(p=>{const x=+X(p.c[0]),y=+Y(p.c[1]);g+=`<path d="M${x},${(y-.7).toFixed(2)}L${(x+.7).toFixed(2)},${y}L${x},${(y+.7).toFixed(2)}L${(x-.7).toFixed(2)},${y}Z" fill="#2a9fd0" stroke="#0b2530" stroke-width=".08"/>`});
   if(k==='nightlights'){const gl=nightGlow();if(gl)g=`<image href="${gl.canvas.toDataURL('image/png')}" x="${X(gl.box[0])}" y="${Y(gl.box[3])}" width="${((gl.box[2]-gl.box[0])*S).toFixed(2)}" height="${((gl.box[3]-gl.box[1])*S).toFixed(2)}" preserveAspectRatio="none"/>`}
   if(k==='busflow'&&data.layers.bus_routes){g=`<path fill="none" stroke="${R.bus(0)}" stroke-width=".15" stroke-linecap="round" d="${data.layers.bus_routes.features.filter(inB).map(f=>pd(f.r)).join('')}"/>`;
    [...data.layers.bus_overlap.features].filter(inB).sort((a,c)=>(a.n||1)-(c.n||1)).forEach(f=>{const t=((f.n||1)-1)/Math.max(1,data.busMax-1);g+=`<path fill="none" stroke="${R.bus(t)}" stroke-width="${(.2+t*.9).toFixed(2)}" stroke-linecap="round" d="${pd(f.r)}"/>`})}
   if(k==='busstops'&&data.layers.bus_stops){[...data.layers.bus_stops.features].filter(p=>inF(p.c)).sort((a,c)=>(a.n||1)-(c.n||1)).forEach(p=>g+=`<circle cx="${X(p.c[0])}" cy="${Y(p.c[1])}" r="${(.22*Math.sqrt(p.n||1)).toFixed(2)}" fill="${R.bus(((p.n||1)-1)/Math.max(1,data.stopMax-1))}" stroke="#120403" stroke-width=".04"/>`);
    data.layers.transport_hubs.features.filter(p=>inF(p.c)).forEach(p=>g+=`<circle cx="${X(p.c[0])}" cy="${Y(p.c[1])}" r="${(.22*Math.sqrt(p.n||1)+.35).toFixed(2)}" fill="none" stroke="${site?'#eeeeea':'#111'}" stroke-width=".18"/>`)}
   // History: every traced / GHSL extent, newest underneath, plus dated buildings by style family.
   if(k==='histext'&&window.Timeline13)[...Timeline13.extents()].filter(e=>e.traced).reverse().forEach(e=>g+=`<path id="extent-${e.y}" fill="${e.c}" fill-opacity="${e.y<1950?.35:.12}" stroke="${e.c}" stroke-width="${e.y<1950?.45:.3}" fill-rule="evenodd" d="${pd(e.f.r)}Z"/>`);
   if(k==='histbuild'&&window.Timeline13)(data.history?.items||[]).filter(b=>inF(b.c)).forEach(b=>g+=`<circle cx="${X(b.c[0])}" cy="${Y(b.c[1])}" r=".75" fill="${Timeline13.FAM[b.family]||(b.year!=null?'#f4f1ea':'#8d8a82')}" stroke="#111" stroke-width=".12"/>`);
   // Newer layers on the sheet (same data as on screen).
   if(k==='bustime'&&busT){const row=busT.hours[busHour-busT.h0],P=BUS_CLASSES.map(()=>'');for(let i=0;i<busT.segs.length;i++){const n=busN(row,i);if(n<1)continue;let c=0;while(c<BUS_CLASSES.length-1&&n>=BUS_CLASSES[c+1])c++;const q=busT.segs[i];if(!inF([q[0],q[1]]))continue;P[c]+=`M${X(q[0])} ${Y(q[1])}L${X(q[2])} ${Y(q[3])}`}
    P.forEach((d,i)=>{if(d){const t=i/(BUS_CLASSES.length-1);g+=`<path fill="none" stroke="${R.bustime(.08+t*.92)}" stroke-width="${(.15+t*.6).toFixed(2)}" stroke-linecap="round" d="${d}"/>`}})}
   if(k==='overture'&&ovP){const p=ovP.pts;for(let i=0;i<p.length;i+=3)if(inF([p[i],p[i+1]]))g+=`<circle cx="${X(p[i])}" cy="${Y(p[i+1])}" r=".18" fill="${OV_COL[p[i+2]]}"/>`}
   if(k==='placegap'&&ovP){const h=ovP.cell/2;for(const [x,y,a,o] of ovP.grid){const t=Math.min(1,Math.log2((a+1)/(o+1))/4);if(t<=0||!inF([x,y]))continue;g+=`<rect x="${X(x-h)}" y="${Y(y+h)}" width="${(2*h*S).toFixed(2)}" height="${(2*h*S).toFixed(2)}" fill="${o===0&&a>=5?'#ff4d24':'#ffb347'}" fill-opacity="${o===0&&a>=5?.6:(.15+t*.4).toFixed(2)}"/>`}}
   if(k==='districts'&&distD)for(const d of distD.districts){const c=d.dens?R.pop(Math.min(1,d.dens/36000)):'none';g+=`<path fill="${c}" fill-opacity=".45" stroke="${site?'#eeeeea':'#333'}" stroke-width=".2" stroke-dasharray="1 .6" d="${pd(d.r)}Z"/>`;const bb=d.b||(d.b=bbox(d.r)),cx=(bb[0]+bb[2])/2,cy=(bb[1]+bb[3])/2;if(inF([cx,cy]))g+=`<text x="${X(cx)}" y="${Y(cy)}" font-size="1.8" text-anchor="middle" fill="${site?'#eeeeea':'#222'}">${xmlEsc(d.fr)}${d.dens?' · '+(d.dens/1000).toFixed(1)+'k/km²':''}</text>`}
   if(k==='buried'&&bousk){const ln=(fs,col,w,dash)=>(fs||[]).forEach(f=>g+=`<path fill="none" stroke="${col}" stroke-width="${w}" ${dash?`stroke-dasharray="${dash}"`:''} stroke-linecap="round" d="${f.r.map((p,i)=>(i?'L':'M')+X(p[0])+' '+Y(p[1])).join('')}"/>`);ln(bousk.open,'#5fb4ff',.5);ln(bousk.gap,'#cccccc',.3,'.4 1');ln(bousk.historic,'#ff4d24',.6,'1.6 1');ln(bousk.buried,'#ff4d24',.6)}
   if(k==='histmig'&&kArrows&&window.Timeline13){const key=['1955','1938','1918'].find(y=>+y<=Timeline13.year);for(const m of (key?kArrows[key]:[])){const [x0,y0]=m.a,[x1,y1]=m.b,a=Math.atan2(y1-y0,x1-x0),hl=.9,X1=+X(x1),Y1=+Y(y1);g+=`<path fill="none" stroke="${MIG_COL[m.t]}" stroke-width="${m.t==='slum'?.6:.35}" ${m.t==='muslim'?'stroke-dasharray="1 .6"':''} d="M${X(x0)} ${Y(y0)}L${X1} ${Y1}"/><path fill="${MIG_COL[m.t]}" d="M${X1} ${Y1}L${(X1-hl*Math.cos(a-.45)).toFixed(2)} ${(Y1+hl*Math.sin(a-.45)).toFixed(2)}L${(X1-hl*Math.cos(a+.45)).toFixed(2)} ${(Y1+hl*Math.sin(a+.45)).toFixed(2)}Z"/>`}}
   if(k==='dots')data.commerce.forEach(p=>g+=`<circle cx="${X(p.c[0])}" cy="${Y(p.c[1])}" r="${site?.3:.35}" fill="${FOOD.has(p.fclass)?'#e0a400':site?'#d8d8d0':'#333'}"/>`);
   if(k==='wind'&&wind){const w=wind[windSeason];w.freq.forEach((f,i)=>{if(f<.04)return;const to=(i*22.5+180)*Math.PI/180;for(let n=0;n<Math.round(f*220);n++){const x=lerp(FRAME[0],FRAME[2],Math.random()),y=lerp(FRAME[1],FRAME[3],Math.random()),l=w.speed[i]*120;g+=`<line x1="${X(x)}" y1="${Y(y)}" x2="${X(x+Math.sin(to)*l)}" y2="${Y(y+Math.cos(to)*l)}" stroke="#1f6fd1" stroke-width=".45" stroke-opacity=".9" stroke-linecap="round"/>`}})}
   if(g)body+=`<g id="${k}" opacity="${op}">${g}</g>`}
  if(site)return posterSVG(body,mm,mx,my,S);
  // scale bar
  const scaleN=Math.round(1/(S/1000)),bar=[1000,2000,5000].find(m=>m*S>=25)||5000,bw=bar*S,by=my+mm.map+9;
  const T=topic,title=`${T.n} · ${T.t[1].toUpperCase()} · ${T.t[0]}`;
  let ly=by+12,legendTxt='';
  for(const k of [...order].reverse().filter(k=>state[k].on)){const d=LAYERS[k];legendTxt+=`<text x="${mx}" y="${ly}" font-size="2.7" font-weight="bold">${d.t[1]} · ${d.t[0]}</text><text x="${mx+mm.map}" y="${ly}" font-size="2.2" fill="#666" text-anchor="end">${d.src}</text>`;ly+=2.5;
   if(d.type==='grid'){d.breaks.forEach((v,i)=>{const x=mx+i*22;legendTxt+=`<rect x="${x}" y="${ly}" width="5" height="3" fill="${R[d.ramp](i/(d.breaks.length-1))}" stroke="#999" stroke-width=".1"/><text x="${x+6}" y="${ly+2.5}" font-size="2.3">${i===d.breaks.length-1?'≥'+v:v+'–'+d.breaks[i+1]}</text>`});legendTxt+=`<text x="${mx+d.breaks.length*22}" y="${ly+2.5}" font-size="2.3" fill="#666">${d.unit[1]}</text>`;ly+=6}
   else if(d.type==='value'){const n=8;for(let i=0;i<n;i++)legendTxt+=`<rect x="${mx+i*12}" y="${ly}" width="12" height="3" fill="${R[d.ramp]((i+.5)/n)}"/>`;for(let i=0;i<=n;i+=2){const v=d.min+(d.max-d.min)*i/n;legendTxt+=`<text x="${mx+i*12}" y="${ly+6}" font-size="2.3" text-anchor="middle">${k==='ndvi'?v.toFixed(2):Math.round(v)}</text>`}legendTxt+=`<text x="${mx+n*12+4}" y="${ly+2.5}" font-size="2.3" fill="#666">${d.unit[1]}</text>`;ly+=12}
   else if(k==='wind'&&wind){const w=wind[windSeason],i=w.freq.indexOf(Math.max(...w.freq));legendTxt+=`<line x1="${mx}" y1="${ly+1.5}" x2="${mx+8}" y2="${ly+1.5}" stroke="#1f6fd1" stroke-width=".45"/><text x="${mx+10}" y="${ly+2.5}" font-size="2.3">${windSeason} · prevailing from ${(i*22.5)}° (${Math.round(w.freq[i]*100)}% of hours, ${w.speed[i]} m/s) · line length ∝ speed · single-station reference</text>`;ly+=8}
   else if(k==='centres'){legendTxt+=`<circle cx="${mx+3}" cy="${ly+2}" r="2" fill="#ffb347" fill-opacity=".3" stroke="#d27d12" stroke-width=".2"/><text x="${mx+7}" y="${ly+2.8}" font-size="2.3">circle area ∝ shops + services per km² (500 m cells) · max ${data.maxD}/km²</text>`;ly+=6}
   else if(k==='patterns'&&window.Morph13?.cells){Morph13.RULES.forEach(([id,,name,c],i)=>{const x=mx+(i%3)*(mm.map/3),y=ly+Math.floor(i/3)*4;legendTxt+=`<line x1="${x}" y1="${y+1.5}" x2="${x+5}" y2="${y+1.5}" stroke="${c}" stroke-width=".8"/><text x="${x+7}" y="${y+2.5}" font-size="2.3">${name[1]}</text>`});ly+=Math.ceil(Morph13.RULES.length/3)*4+2}
   else if(k==='busflow'){for(let i=0;i<4;i++)legendTxt+=`<rect x="${mx+i*12}" y="${ly}" width="12" height="3" fill="${R.bus(i/3)}"/>`;legendTxt+=`<text x="${mx}" y="${ly+6}" font-size="2.3">1</text><text x="${mx+48}" y="${ly+6}" font-size="2.3" text-anchor="end">${data.busMax}</text><text x="${mx+52}" y="${ly+2.5}" font-size="2.3" fill="#666">bus lines sharing the street segment · line width ∝ overlap</text>`;ly+=10}
   else if(k==='busstops'){[1,Math.round(data.stopMax/2),data.stopMax].forEach((v,i)=>{const x=mx+3+i*16;legendTxt+=`<circle cx="${x}" cy="${ly+2}" r="${(.22*Math.sqrt(v)*2).toFixed(2)}" fill="${R.bus((v-1)/Math.max(1,data.stopMax-1))}"/><text x="${x+4}" y="${ly+2.8}" font-size="2.3">${v} lines</text>`});legendTxt+=`<text x="${mx+52}" y="${ly+2.8}" font-size="2.3" fill="#666">ring = major hub · circle area ∝ lines</text>`;ly+=7}
   else if(k==='contours'){legendTxt+=`<text x="${mx}" y="${ly+2.5}" font-size="2.3">thin = 10 m · bold = 50 m · m a.s.l.</text>`;ly+=5}
   else ly+=2.5}
  // Question + conclusion block, each line its own <text> so Illustrator keeps it editable.
  const rtlText=/[؀-ۿ]/.test(conclusion(T)),fs=paper==='A3'?3.2:2.6,lh=fs*1.45,maxLines=paper==='A3'?14:3;
  let tb=`<text x="${rtlText?mx+mm.map:mx}" y="${(ly+5).toFixed(2)}" font-size="${fs*.9}" fill="#98682c" font-weight="bold"${rtlText?' text-anchor="end" direction="rtl"':''}>${xmlEsc(L(T.q[0],T.q[1]))}</text>`;
  wrap(conclusion(T),Math.floor(mm.map/(fs*.5))).slice(0,maxLines).forEach((line,i)=>tb+=`<text x="${rtlText?mx+mm.map:mx}" y="${(ly+5+lh*(i+1.2)).toFixed(2)}" font-size="${fs}"${rtlText?' text-anchor="end" direction="rtl"':''} font-family="Noto Kufi Arabic, Readex Pro, Arial, sans-serif">${xmlEsc(line)}</text>`);
  legendTxt=`<g id="legend">${legendTxt}</g><g id="conclusion">${tb}</g>`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${mm.w}mm" height="${mm.h}mm" viewBox="0 0 ${mm.w} ${mm.h}" font-family="Arial, sans-serif"><rect width="100%" height="100%" fill="#fff"/><text x="${mx}" y="${my-4}" font-size="4" font-weight="bold">${title}</text><text x="${mx+mm.map}" y="${my-4}" font-size="2.6" text-anchor="end">CASABLANCA · 15 × 15 km · 1:${scaleN.toLocaleString('en-US')}</text><clipPath id="fr"><rect x="${mx}" y="${my}" width="${mm.map}" height="${mm.map}"/></clipPath><g clip-path="url(#fr)">${body}</g><rect x="${mx}" y="${my}" width="${mm.map}" height="${mm.map}" fill="none" stroke="#111" stroke-width=".3"/><g transform="translate(${mx+mm.map-8},${my+6})"><path d="M0,-4 L2.4,3 L0,1.6 L-2.4,3Z" fill="#111"/><text y="7.5" font-size="3" text-anchor="middle">N</text></g><g transform="translate(${mx},${by})"><rect width="${bw/2}" height="1.2" fill="#111"/><rect x="${bw/2}" width="${bw/2}" height="1.2" fill="none" stroke="#111" stroke-width=".2"/><text y="4.5" font-size="2.4">0</text><text x="${bw}" y="4.5" font-size="2.4" text-anchor="middle">${bar/1000} km</text></g>${legendTxt}<text x="${mx}" y="${mm.h-6}" font-size="2.2" fill="#555">Frame 15 × 15 km · WGS84 / UTM 29N (EPSG:32629) · Base: © OpenStreetMap contributors · Exported ${new Date().toISOString().slice(0,10)}</text></svg>`;
  const name=`casa_1.3_${T.n}_${T.id}_${paper}`;
  if(mode==='pdf'){// Vector PDF through the browser's print dialog, page sized to the paper.
   const f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);const d=f.contentDocument;
   d.open();d.write(`<!doctype html><html><head><meta charset="utf-8"><title>${name}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@400;600&family=Readex+Pro:wght@400;600&display=swap"><style>@page{size:${mm.w}mm ${mm.h}mm;margin:0}html,body{margin:0}svg{display:block;width:${mm.w}mm;height:${mm.h}mm}</style></head><body>${svg}</body></html>`);d.close();
   setTimeout(()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch{toast(L('تعذّر فتح نافذة الطباعة هنا؛ استخدم SVG.','The print dialog is not available here; use SVG.'))}setTimeout(()=>f.remove(),120000)},700);return}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));a.download=name+'.svg';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}

 /* ---------- 25 × 25 sheet in the atlas's own look (for the Miro board): EN left, AR right ---------- */
 function posterSVG(body,mm,mx,my,S){const T=topic,INK='#eeeeea',MU='#8d8d86',RED='#ff4d24',AMB='#ffb347',R0=mm.w-10;
  const LA='font-family="Readex Pro, Arial, sans-serif"',AF='font-family="Noto Kufi Arabic, Tahoma, sans-serif"';
  const en=(x,y,s,t,a='')=>`<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" font-size="${s}" ${LA}${a}>${xmlEsc(t)}</text>`;
  // Arabic set right-to-left; 'start' anchors the right end at x, 'end' the left end.
  const ar=(x,y,s,t,a='',anchor='start')=>`<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" font-size="${s}" ${AF} direction="rtl" text-anchor="${anchor}"${a}>${xmlEsc(t)}</text>`;
  const strip=s=>String(s).replace(/^(مسودة|Draft)\s*:\s*/,'').replace(/^[a-z]/,c=>c.toUpperCase());
  let out='';
  // header: lockup left, chapter right
  out+=ar(10,16,7.2,'الدار البيضاء',` fill="${INK}" font-weight="600"`,'end');
  out+=`<text x="10" y="25" font-size="6.6" font-weight="600" ${LA} fill="${INK}" letter-spacing="-.2">CASA<tspan fill="${RED}">/</tspan>BLANCA</text>`;
  out+=`<text x="10" y="30" font-size="1.9" ${LA} fill="${MU}" letter-spacing=".7">URBAN DNA — <tspan ${AF}>أطلس الأنسجة</tspan></text>`;
  out+=en(R0,12.5,2.1,`1.3 · CITY ID · ${T.n}`,` fill="${RED}" text-anchor="end" letter-spacing=".6"`);
  out+=en(R0,21.5,7,T.t[1].toUpperCase(),` fill="${INK}" text-anchor="end" font-weight="600"`);
  out+=ar(R0,30,5,T.t[0],` fill="${INK}"`);
  out+=`<line x1="10" y1="${my-4}" x2="${R0}" y2="${my-4}" stroke="${RED}" stroke-width=".25"/>`;
  // map, red frame, north, scale bar on the sheet
  out+=`<clipPath id="fr"><rect x="${mx}" y="${my}" width="${mm.map}" height="${mm.map}"/></clipPath><g id="map" clip-path="url(#fr)">${body}</g><rect x="${mx}" y="${my}" width="${mm.map}" height="${mm.map}" fill="none" stroke="${RED}" stroke-opacity=".8" stroke-width=".3"/>`;
  out+=`<g transform="translate(${mx+mm.map-7},${my+7})" fill="${INK}"><path d="M0,-4 L2.4,3 L0,1.6 L-2.4,3Z"/><text y="7.5" font-size="2.6" text-anchor="middle" ${LA}>N</text></g>`;
  const bar=2000,bw=bar*S,sx=mx+5,sy=my+mm.map-6;
  out+=`<g transform="translate(${sx},${sy})" fill="${INK}"><rect width="${bw/2}" height="1" /><rect x="${bw/2}" width="${bw/2}" height="1" fill="none" stroke="${INK}" stroke-width=".2"/><text y="-1.4" font-size="2" ${LA}>0</text><text x="${bw}" y="-1.4" font-size="2" text-anchor="middle" ${LA}>2 km</text><text y="4" font-size="1.8" fill="${MU}" ${LA}>1:${Math.round(1/(S/1000)).toLocaleString('en-US')} · 15 × 15 km</text></g>`;
  // side column: question, then the legend of visible layers
  const cx=mx+mm.map+7,cw=R0-cx;let y=my+2.5,col='';
  wrap(T.q[1],Math.floor(cw/1.3)).forEach(l=>{col+=en(cx,y,2.6,l,` fill="${AMB}" font-weight="600"`);y+=3.4});y+=.6;
  wrap(T.q[0],Math.floor(cw/1.45)).forEach(l=>{col+=ar(R0,y,2.5,l,` fill="${AMB}"`);y+=3.6});
  y+=2;col+=`<line x1="${cx}" y1="${y}" x2="${R0}" y2="${y}" stroke="${MU}" stroke-width=".15"/>`;y+=5;
  const sw=(c,t)=>`<rect x="${cx}" y="${(y-2.3).toFixed(2)}" width="4" height="2.6" fill="${c}"/>`+en(cx+5.5,y,2.1,t,` fill="${INK}"`);
  const ln=(c,w,t)=>`<line x1="${cx}" y1="${(y-.9).toFixed(2)}" x2="${cx+5}" y2="${(y-.9).toFixed(2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`+en(cx+6.5,y,2.1,t,` fill="${INK}"`);
  for(const k of [...order].reverse().filter(k=>state[k].on)){const d=LAYERS[k];
   wrap(d.t[1],Math.floor(cw/1.3)).forEach(l=>{col+=en(cx,y,2.4,l,` fill="${INK}" font-weight="600"`);y+=3.2});wrap(d.t[0],Math.floor(cw/1.25)).forEach(l=>{col+=ar(R0,y,2.2,l,` fill="${MU}"`);y+=3.2});y+=.8;
   if(d.type==='grid'){d.breaks.forEach((v,i)=>{const x=cx+(i%2)*(cw/2);col+=`<rect x="${x}" y="${(y-2.3).toFixed(2)}" width="4" height="2.6" fill="${R[d.ramp](i/(d.breaks.length-1))}" stroke="#444" stroke-width=".1"/>`+en(x+5.5,y,2.1,i===d.breaks.length-1?'≥ '+v:v+'–'+d.breaks[i+1],` fill="${INK}"`);if(i%2)y+=3.6});if(d.breaks.length%2)y+=3.6;col+=en(cx,y,1.9,d.unit[1],` fill="${MU}"`);y+=4}
   else if(d.type==='value'){const n=8,w=cw/n;for(let i=0;i<n;i++)col+=`<rect x="${(cx+i*w).toFixed(2)}" y="${(y-2.3).toFixed(2)}" width="${w.toFixed(2)}" height="2.6" fill="${R[d.ramp]((i+.5)/n)}"/>`;y+=3.4;[0,4,8].forEach(i=>{const v=d.min+(d.max-d.min)*i/n;col+=en(cx+i*w,y,1.9,(k==='ndvi'?v.toFixed(2):Math.round(v))+(i===8?' '+d.unit[1]:''),` fill="${INK}" text-anchor="${i?i===8?'end':'middle':'start'}"`)});y+=4}
   else if(k==='patterns'&&window.Morph13?.cells){Morph13.RULES.forEach(([id,,name,c])=>{col+=ln(c,1,name[1].split(':')[0]);y+=2.7;col+=ar(R0,y,1.9,name[0].split(':')[0],` fill="${MU}"`);y+=3.6})}
   else if(k==='zones')ZONES.forEach(([,c,a,e])=>{col+=sw(c,e);col+=ar(R0,y,1.9,a,` fill="${MU}"`);y+=3.4});
   else if(k==='centres'){col+=`<circle cx="${cx+2}" cy="${y-1}" r="2" fill="#ffb347" fill-opacity=".3" stroke="#d27d12" stroke-width=".2"/>`+en(cx+5.5,y,2.1,`area ∝ shops + services / km² · max ${data.maxD}`,` fill="${INK}"`);y+=4}
   else if(k==='busflow'){for(let i=0;i<4;i++)col+=`<rect x="${cx+i*8}" y="${(y-2.3).toFixed(2)}" width="8" height="2.6" fill="${R.bus(i/3)}"/>`;col+=en(cx+34,y,2.1,`1 → ${data.busMax} lines / street`,` fill="${INK}"`);y+=3.6}
   else if(k==='busstops'){[1,Math.round(data.stopMax/2),data.stopMax].forEach((v,i)=>{const x=cx+2+i*12;col+=`<circle cx="${x}" cy="${y-1}" r="${(.22*Math.sqrt(v)*2).toFixed(2)}" fill="${R.bus((v-1)/Math.max(1,data.stopMax-1))}"/>`+en(x+3.5,y,2,String(v),` fill="${INK}"`)});col+=en(cx+38,y,1.9,'lines / stop',` fill="${MU}"`);y+=4}
   else if(k==='flood'){col+=sw('rgba(61,139,255,.6)','HAND < 5 m above drainage');y+=3.6}
   else if(k==='rail'){col+=ln('#ff5a36',.6,'railway line');y+=3.6}
   else if(k==='boundary'){col+=ln('#e8a24a',.5,'administrative limit');y+=3.6}
   else if(k==='water'){col+=ln('#8fd0ff',.5,'streams · Oued Bouskoura');y+=3.6}
   else if(k==='dots'){col+=`<circle cx="${cx+1.5}" cy="${y-1}" r=".7" fill="#e0a400"/>`+en(cx+4,y,2.1,'café · restaurant',` fill="${INK}"`)+`<circle cx="${cx+cw/2+1.5}" cy="${y-1}" r=".7" fill="#d8d8d0"/>`+en(cx+cw/2+4,y,2.1,'shop · service',` fill="${INK}"`);y+=3.6}
   else if(k==='nightlights'){const n=8,w=cw/n;for(let i=0;i<n;i++){const t=(i+.5)/n;col+=`<rect x="${(cx+i*w).toFixed(2)}" y="${(y-2.3).toFixed(2)}" width="${w.toFixed(2)}" height="2.6" fill="${R.night(t)}"/>`}y+=3.4;col+=en(cx,y,1.9,'dark',` fill="${INK}"`)+en(R0,y,1.9,'brightest · nW/cm²/sr',` fill="${INK}" text-anchor="end"`);y+=4}
   else if(k==='civic'){col+=`<rect x="${cx+.9}" y="${y-1.9}" width="1.2" height="1.2" fill="#fff" stroke="#111" stroke-width=".15"/>`+en(cx+4,y,2.1,'public institution',` fill="${INK}"`);y+=3.6}
   else if(k==='inst'){col+=`<path d="M${cx+1.5},${y-2} l.8,.8 l-.8,.8 l-.8,-.8Z" fill="#2a9fd0"/>`+en(cx+4,y,2.1,'institution',` fill="${INK}"`);y+=3.6}
   else if(k==='contours'){col+=en(cx,y,2.1,'thin 10 m · bold 50 m · m a.s.l.',` fill="${INK}"`);y+=3.6}
   else if(k==='histext'&&window.Timeline13)Timeline13.extents().filter(e=>e.traced).forEach(e=>{col+=sw(e.c,`${e.ghsl?'GHSL '+e.y:e.y+(e.y===1918?' · dense core':'')} · ${e.km2.toFixed(1)} km²`);y+=3.4});
   else if(k==='histbuild'&&window.Timeline13){const it=data.history?.items||[];[['artdeco','Art Deco','آرت ديكو'],['neomoorish','Neo-Moorish','نيو-موريسكي'],['modern','Modernism','الحداثة'],[null,'other dated building','مبنى مؤرَّخ آخر']].forEach(([f,e,a])=>{const n=it.filter(b=>f?b.family===f:!Timeline13.FAM[b.family]&&b.year!=null).length;col+=`<circle cx="${cx+1.5}" cy="${y-1}" r=".9" fill="${f?Timeline13.FAM[f]:'#f4f1ea'}"/>`+en(cx+4,y,2.1,`${e} (${n})`,` fill="${INK}"`)+ar(R0,y,1.9,a,` fill="${MU}"`);y+=3.4})}
   else if(k==='wind'&&wind){const w=wind[windSeason],i=w.freq.indexOf(Math.max(...w.freq));col+=ln('#1f6fd1',.45,`${windSeason} · from ${i*22.5}° · ${Math.round(w.freq[i]*100)}% · ${w.speed[i]} m/s`);y+=3.6}
   wrap(d.src,Math.floor(cw/0.95)).forEach(l=>{col+=en(cx,y,1.7,l,` fill="${MU}"`);y+=2.4});y+=3.2}
  // History: the periods (from the studio's Miro research) in the column, and a year strip under the map.
  const hist=T.id==='history'&&window.Timeline13;let shift=0;
  if(hist){const SHORT=[['Medina and anchorage','المدينة القديمة والمرسى'],['Colonial turn, modern port','التحول الاستعماري والميناء'],['Prost plan, the Habous','مخطط بروست والأحباس'],['Art Deco, Anfa','الآرت ديكو وأنفا'],['Écochard, shantytowns, Aïn Chock','إيكوشار، الصفيح، عين الشق'],['Independence, growth to the edges','الاستقلال والتوسع للأطراف'],['Renewal, Casa Anfa','التجديد الحضري وكازا أنفا']];
   col+=`<line x1="${cx}" y1="${y-2}" x2="${R0}" y2="${y-2}" stroke="${MU}" stroke-width=".15"/>`;y+=2;
   col+=en(cx,y,2.4,'Periods',` fill="${INK}" font-weight="600"`)+ar(R0,y,2.2,'الحقب',` fill="${MU}"`);y+=4;
   Timeline13.ERAS.forEach(([a,b,c],i)=>{col+=`<rect x="${cx}" y="${(y-2.3).toFixed(2)}" width="2" height="5.6" fill="${c}"/>`+en(cx+3.5,y,2.1,`${a}–${b} · ${SHORT[i][0]}`,` fill="${INK}"`);y+=2.9;col+=ar(R0,y,1.9,SHORT[i][1],` fill="${MU}"`);y+=3.6});
   const sy=my+mm.map+7,x0=10,x1=R0,yx=v=>x0+(v-1880)/(2026-1880)*(x1-x0);let st='';
   Timeline13.ERAS.forEach(([a,b,c])=>{st+=`<rect x="${yx(a).toFixed(2)}" y="${sy}" width="${(yx(Math.min(2026,b+1))-yx(a)).toFixed(2)}" height="2.6" fill="${c}"/>`+en(yx(a),sy+5.4,1.7,String(a),` fill="${MU}"`)});
   st+=en(x1,sy+5.4,1.7,'2026',` fill="${MU}" text-anchor="end"`);
   Timeline13.extents().filter(e=>e.traced).forEach(e=>{const ex=yx(e.y);st+=`<line x1="${ex.toFixed(2)}" y1="${sy-2.6}" x2="${ex.toFixed(2)}" y2="${sy+2.6}" stroke="${e.c}" stroke-width=".5"/><circle cx="${ex.toFixed(2)}" cy="${sy-2.6}" r=".7" fill="${e.c}"/>`});
   st+=en(x0,sy-4,1.7,'● EXTENT SNAPSHOTS  ·  PERIODS 1880–2026',` fill="${MU}" letter-spacing=".4"`);
   out+=`<g id="timeline">${st}</g>`;shift=12}
  out+=`<g id="column">${col}</g>`;
  // conclusion: English left, Arabic right
  let saved=null;try{saved=localStorage.getItem('casa13-concl-'+T.id)}catch{}
  const D=DRAFTS[T.id]||['',''],isAr=s=>/[؀-ۿ]/.test(s||'');
  const tAr=strip(saved&&isAr(saved)?saved:D[0]),tEn=strip(saved&&!isAr(saved)?saved:D[1]);
  const by=my+mm.map+8+shift,half=(R0-10-8)/2,maxL=hist?3:6;let cb='';
  cb+=en(10,by,2,'CONCLUSION',` fill="${RED}" letter-spacing=".6"`)+ar(R0,by,2.2,'الاستنتاج',` fill="${RED}"`);
  wrap(tEn,Math.floor(half/1.32)).slice(0,maxL).forEach((l,i)=>cb+=en(10,by+4.6+i*3.7,2.5,l,` fill="${INK}"`));
  wrap(tAr,Math.floor(half/1.42)).slice(0,maxL).forEach((l,i)=>cb+=ar(R0,by+4.6+i*3.9,2.5,l,` fill="${INK}"`));
  out+=`<g id="conclusion">${cb}</g>`;
  out+=en(10,mm.h-4.5,1.7,`Frame 15 × 15 km · WGS84 / UTM 29N (EPSG:32629) · © OpenStreetMap contributors, GHSL, NOAA, Landsat · Studio 5 Urban Transformation · ${new Date().toISOString().slice(0,10)}`,` fill="${MU}"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${mm.w}mm" height="${mm.h}mm" viewBox="0 0 ${mm.w} ${mm.h}" ${LA}><rect id="sheet" width="100%" height="100%" fill="#0e0e0e"/>${out}</svg>`}

 /* ---------- menu wiring ---------- */
 document.addEventListener('click',e=>{const b=e.target.closest('[data-ex13]');if(!b)return;e.preventDefault();e.stopPropagation();open(b.dataset.ex13)},true);
 // 07 · Height / 3D: the density chapter with building height on, seen tilted.
 document.addEventListener('click',e=>{const b=e.target.closest('[data-ex13-3d]');if(!b)return;e.preventDefault();e.stopPropagation();open('density');
  switching=switching.then(()=>{if(topic?.id!=='density')return;state.pop.on=false;state.height.on=false;showBuildings=true;view.x=-1800;view.y=18300;view.s=.3;setTilt(true);fill();render()})},true);
 // Language switch: retitle open windows and move them to the new side at once, keeping layer state.
 new MutationObserver(()=>{if(topic){const sp=specsFor(topic);wins.forEach((el,i)=>{const s=sp.find(x=>x[0]===el.dataset.ex);if(s)el.querySelector('.wintitle').innerHTML=`<small>1.3</small>${s[1]}`;placeWin(el,i)})}fill();document.querySelectorAll('[data-ex13]').forEach(b=>{const t=TOPICS.find(x=>x.id===b.dataset.ex13);b.querySelector('span').textContent=Locale.pick(t.t[0],t.t[1])})}).observe(document.documentElement,{attributes:true,attributeFilter:['lang','dir']});
 document.querySelectorAll('[data-ex13]').forEach(b=>{const t=TOPICS.find(x=>x.id===b.dataset.ex13);b.querySelector('span').textContent=Locale.pick(t.t[0],t.t[1])});
 /* ---------- the four study squares: their own plan, in every chapter ----------
    Drawn in the language of the 4-fabrics presentation: light paper, buildings grey by storeys (GBA height
    ÷ 3 m), streets in brown. Zoomed out, each square blooms as a plate beside it with a leader line;
    zoomed in, the plan sits in the square itself. Click a square or its plate for its card. */
 const SQ=[['S3','01','أنفا العليا','Anfa Supérieur',[-170,-30],2,3],['S4','02','المدينة القديمة','Old Medina',[-40,-165],4,6],['S1','03','الأحباس','Habous',[165,-60],8,9],['S2','04','عين الشق','Aïn Chock',[120,120],11,12]];
 const STOREY=[[7,'#c4c3be',['1–2 طابق','1–2 storeys']],[13,'#8f8e89',['3–4 طوابق','3–4 storeys']],[1e9,'#55544f',['5+ طوابق','5+ storeys']]];
 let sqBoxes=null,sqStudy=null,sqSel=null;const sqPlan={},sqHit=[];
 const SQ_LEARN={S3:["أنّ خطّ الشارع يبقى بعد المباني التي على جانبيه: شوارع أنفا الدائرية التي رُسمت مدينةً حدائقية عام 1915 ما زالت في مكانها، بينما يرسم مخطط 2015 شوارع جديدة عبر بيوت الرحامنة.","That a street line outlasts the buildings along it: Anfa's circular streets, drawn as a garden city in 1915, are still in place, while the 2015 plan draws new streets across Er-Rhamna's houses."],S4:["أنّ الشارع الضيّق قد يكون شارعًا جيّدًا: خمسة أمتار بين جدران من طابقين أو ثلاثة، صُنع للمشي، وفيه، كما في أزقّة الرحامنة، تجري الحياة اليومية.","That a narrow street can be a good street: five metres between two- and three-storey walls, made for walking, and, like Er-Rhamna's lanes, a place where daily life happens."],S1:["أنّ حيًّا منخفضًا منكفئًا على نفسه يستطيع أن يحفظ شكله من الثلاثينيات إلى اليوم، لكنّ الشكل المرسوم من فوق لا يختار من يسكنه.","That a low, inward-turning quarter can keep its form from the 1930s to today, but a form drawn from above does not choose who lives in it."],S2:["أنّ القطعة تبقى ويكبر البيت فوقها: صفوف القطع الضيّقة المخطَّطة عام 1946 ما زالت مقروءة من الجوّ سنة 2026، وفي رسمنا 92% من مساحة المباني بثلاثة طوابق أو أربعة.","That a plot can stay while the house on it grows: rows of narrow plots planned in 1946 are still legible from the air in 2026, and on our drawing 92% of the built area stands at three or four storeys."]};   // 02.12.2026: "what the karyan learns from this fabric" (TEXTS - atlas drafts, Part 2; her review pending; Hebrew in he.js)
 function squares(){if(sqBoxes)return sqBoxes;const f=sqStudy?.features;if(!f)return null;return sqBoxes=SQ.map(q=>({q,f:f.find(x=>x.id===q[0])})).filter(x=>x.f)}
 function sqBuildings(b){const out=[];for(const bd of window.DNA?.buildings||[])if(overlap(bd.b,b))out.push(bd);
  if(typeof msGrid!=='undefined'){const seen=new Set();for(const arr of msGrid.values())for(const bd of arr)if(!seen.has(bd)&&overlap(bd.b,b)){seen.add(bd);out.push(bd)}}return out}
 function planCanvas(sq,px=420){const id=sq.q[0];if(sqPlan[id]?.px===px)return sqPlan[id].c;const b=sq.f.b,c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d'),k=px/(b[2]-b[0]);
  // 04.12 her note: a true Nolli: buildings black on white ground, streets as faint grey lines
  g.fillStyle='#ecebe6';g.fillRect(0,0,px,px);g.setTransform(k,0,0,-k,-b[0]*k,b[3]*k);
  g.lineCap=g.lineJoin='round';for(const r of window.DNA?.roads||[]){const major=/primary|secondary|trunk|tertiary/.test(r.t||'');g.strokeStyle=major?'#c4c3bc':'#d9d7cf';g.lineWidth=(major?2.2:1)/k;g.beginPath();for(const part of r.r)part.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}
  for(const bd of sqBuildings(b)){g.fillStyle='#0e0e0e';g.beginPath();for(const r of bd.r)r.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.fill('evenodd')}
  sqPlan[id]={px,c};return c}
 function paintSquares(ctx){sqHit.length=0;const S_=(squares()||[]).filter(x=>x.q[0]===sqSel&&topic?.id==='morphology');if(!S_.length||window.Ex13World)return;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);const dpr=Math.min(devicePixelRatio||1,1.5);ctx.setTransform(dpr,0,0,dpr,0,0);
  for(const sq of S_){const b=sq.f.b,[x0,y0]=screen(b[0],b[3]),[x1,y1]=screen(b[2],b[1]),P=x1-x0;let X,Y,Z;
   if(true){const hist=topic?.id==='history';ctx.globalAlpha=hist?.6:1;ctx.strokeStyle=hist?'#8a8983':'#eae9e7';ctx.lineWidth=hist?1:1.5;ctx.strokeRect(x0,y0,Math.max(P,6),Math.max(P,6));ctx.font='600 10px "Readex Pro",sans-serif';ctx.fillStyle=hist?'#8a8983':'#eae9e7';ctx.textAlign='left';ctx.direction='ltr';ctx.fillText(sq.q[1],x0,y0-4);ctx.globalAlpha=1;sqHit.push([x0-4,y0-14,Math.max(P,10)+8,Math.max(P,10)+18,sq]);continue}
   if(P>=120&&tilt){ctx.strokeStyle='#eae9e7';ctx.lineWidth=2;ctx.strokeRect(x0,y0,P,P);sqHit.push([x0,y0,P,P,sq]);continue}if(P>=120){X=x0;Y=y0;Z=P}else{Z=128;X=Math.min(Math.max(8,(x0+x1)/2+sq.q[4][0]-Z/2),innerWidth-Z-8);Y=Math.min(Math.max(X<300?190:40,(y0+y1)/2+sq.q[4][1]-Z/2),innerHeight-Z-50);
    ctx.strokeStyle='#eae9e7';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo((x0+x1)/2,(y0+y1)/2);ctx.lineTo(X+Z/2,Y+Z/2);ctx.stroke();ctx.strokeRect(x0,y0,P,P)}
   ctx.drawImage(planCanvas(sq,Z>300?840:420),X,Y,Z,Z);ctx.strokeStyle='#eae9e7';ctx.lineWidth=1.5;ctx.strokeRect(X,Y,Z,Z);
   ctx.font='600 11px "Readex Pro","Noto Kufi Arabic",sans-serif';ctx.textAlign='left';ctx.direction='ltr';const t=`${sq.q[1]} — ${L(sq.q[2],sq.q[3])}`;ctx.fillStyle='#F3F3ED';ctx.fillText(t,X,Y-5);
   sqHit.push([X,Y-17,Z,Z+17,sq])}
  ctx.restore()}
 // The four plans live in a small card strip (closable), not on top of the analysis.
 // 02.12 her note: the four fabrics live in Morphology only, as four cards side by side (plan of the square + what the karyan learns). A click zooms to it.
 function sqCards(){const S_=squares();let el=document.getElementById('sq13');if(!topic||topic.id!=='morphology'||!S_){if(el)el.hidden=true;return}
  if(!el){el=document.createElement('div');el.id='sq13';el.className='sq4';document.body.append(el);
   const fold=c=>{el.classList.toggle('closed',c);const x=el.querySelector('[data-sqx]');if(x)x.textContent=c?L('إظهار الأربعة','show the four'):L('إخفاء','hide')};
   el.addEventListener('click',e=>{if(e.target.closest('[data-sqx]')){fold(!el.classList.contains('closed'));return}const b=e.target.closest('[data-sq]');if(b){const sq=S_.find(x=>x.q[0]===b.dataset.sq);if(sq){sqSel=sq.q[0];fold(true);el.querySelectorAll('[data-sq]').forEach(x=>x.classList.toggle('on',x===b));const f=sq.f.b;flyTo([f[0]-120,f[1]-120,f[2]+120,f[3]+120],900)}}})}
  el.hidden=!(base.squares&&state.fabric?.on);/* 04.12 her note: the four squares come with the fabric layer */const ok=(window.DNA?.buildings||[]).length>0,lang=L('a','e');if(el.dataset.ready===lang+ok)return;el.dataset.ready=lang+ok;
  el.innerHTML=`<div class="sqHead"><span class="sqLbl">${L('أربعة أنسجة · ماذا يتعلّم الكاريان','Four fabrics · what the karyan learns')}</span><button class="sqX" data-sqx>${L('إخفاء','hide')}</button></div><div class="sqRow">`+S_.map(sq=>{/* 04.12.2026 her yes (note 31): four vertical strips side by side, each a figure-ground cut at the same scale, a vertical name, three numbers; a press flies to the square */const st=ok?sqStats(sq):null,strip=ok?(()=>{const P=planCanvas(sq,420),c=document.createElement('canvas');c.width=120;c.height=420;c.getContext('2d').drawImage(P,150,0,120,420,0,0,120,420);return c.toDataURL()})():'';return `<button class="sqK sqStrip${sq.q[0]===sqSel?' on':''}" data-sq="${sq.q[0]}" title="${SQ_LEARN[sq.q[0]]?L(...SQ_LEARN[sq.q[0]]).replace(/"/g,'&quot;'):''}">${ok?`<img src="${strip}" alt="">`:'<i class="sqImg"></i>'}<b class="sqV">${sq.q[1]} · ${L(sq.q[2],sq.q[3])}</b><span class="sqN">${st?`<i>${fmt(st.cover,0)}%<small>${L('بناء','built')}</small></i><i>${st.h?Math.max(1,Math.round(st.h/3)):'—'}<small>${L('طوابق','storeys')}</small></i><i>${fmt(st.n,0)}<small>${L('مبنى','buildings')}</small></i>`:''}</span></button>`}).join('')+'</div>'}
 function sqStats(sq){const b=sq.f.b,A=(b[2]-b[0])*(b[3]-b[1]),B=sqBuildings(b);let fp=0,hs=0,hn=0;const st=[0,0,0];
  for(const bd of B){let a=0;for(const r of bd.r){let s=0;for(let i=0;i<r.length-1;i++)s+=r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1];a+=s/2}a=Math.abs(a);fp+=a;const h=heightOf(bd);if(h){hs+=h*a;hn+=a;st[STOREY.findIndex(s=>h<s[0])]++}}
  const cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2,cell=window.Morph13?.cells?.find(c=>cx>=c.box[0]&&cx<c.box[2]&&cy>=c.box[1]&&cy<c.box[3]),R_=cell&&Morph13.RULES.find(r=>r[0]===cell.type);
  let w=null;for(const [a,b_,p,q,v] of distD?.rwi||[])if(cx>=a&&cx<=p&&cy>=b_&&cy<=q){w=v;break}
  let pop=0;for(const f of data?.layers.pop?.features||[]){const c=f.b;if(!c)continue;const mx=(c[0]+c[2])/2,my=(c[1]+c[3])/2;if(mx>=b[0]&&mx<b[2]&&my>=b[1]&&my<b[3])pop+=f.v}
  return{n:B.length,ms:B.filter(x=>x.ms).length,cover:fp/A*100,h:hn?hs/hn:null,st,type:R_?L(...R_[2]):null,w,pop,A}}
 function openSquare(sq){const s=sqStats(sq),q=sq.q;let el=wins.find(w=>w.dataset.ex==='square');if(!el)el=makeWin('square',L('المربع','SQUARE')+' '+q[1],0,0,wins.length);el.querySelector('.wintitle').innerHTML=`<small>1.3</small>${L('المربع','SQUARE')} ${q[1]} · ${L(q[2],q[3])}`;
  el.querySelector('.winbody').innerHTML=`<div class="ex13 sqCard">${SQ_LEARN[q[0]]?`<p class="form">${L("ماذا يتعلّم الكاريان من هذا النسيج","What the karyan learns from this fabric")}</p><p class="sqLearn" style="margin:0 0 12px">${L(...SQ_LEARN[q[0]])}</p>`:''}<img class="sqPlan" src="${planCanvas(sq,840).toDataURL()}" alt="">
   <div class="lg"><span>${swatch('#0e0e0e;outline:1px solid #8C8D91')}${L('مبنى','building')}</span><span>${L('الطوابق','storeys')}: ${STOREY.map((x,i)=>`${L(...x[2])} ${s.st[i]}`).join(' · ')}</span></div>
   <table class="sqStats"><tr><td>${L('مبانٍ','buildings')}</td><td>${fmt(s.n)}${s.ms?` <small>(${s.ms} ${L('مستكملة من Microsoft','completed from Microsoft')})</small>`:''}</td></tr>
   <tr><td>${L('نسبة البناء','built cover')}</td><td>${fmt(s.cover,0)}%</td></tr><tr><td>${L('متوسط الارتفاع','mean height')}</td><td>${s.h?fmt(s.h,1)+' m ≈ '+Math.max(1,Math.round(s.h/3))+' '+L('طوابق','storeys'):'—'}</td></tr>
   <tr><td>${L('السكان (GHS-POP)','people (GHS-POP)')}</td><td>${s.pop?'≈'+fmt(Math.round(s.pop/100)*100):'—'}</td></tr><tr><td>${L('نمط الشوارع','street pattern')}</td><td>${s.type||'—'}</td></tr><tr><td>${L('الثروة النسبية','relative wealth')}</td><td>${s.w!=null?s.w.toFixed(2)+' <small>('+L('مربع ≈2.4 كم حوله','≈2.4 km tile around it')+')</small>':'—'}</td></tr></table>
   <p class="tiny">${L('المربع ≈415 م · المباني OSM + Microsoft · الطوابق = ارتفاع GBA ÷ 3 م (تقديري؛ رصدكم الميداني في اللوحة أدناه أدق).','Square ≈415 m · buildings OSM + Microsoft · storeys = GBA height ÷ 3 m (estimate; your street survey on the sheet below is more precise).')}</p>
   <p class="form">${L('لوحتكم: المخطط والمقطع','Your sheet: plan and section')}</p><img class="studySheet" src="assets/reference-${q[5]}.png" alt=""><img class="studySheet" src="assets/reference-${q[6]}.png" alt=""></div>`}
 // a click on a square or its plate opens the card (capture: before the map's own click handling)
 document.addEventListener('click',e=>{if(!topic||!sqHit.length||e.target.id!=='map')return;const h=sqHit.find(([x,y,w,hh])=>e.clientX>=x&&e.clientX<=x+w&&e.clientY>=y&&e.clientY<=y+hh);if(h){e.stopPropagation();e.preventDefault();openSquare(h[4])}},true);
 let worldMap=null;
 // 02.12 her note: the City-centre language. Grey steps by size, one yellow for the strongest (over half the top, like the densest circles).
 function drawWorld(ctx,s){const WY='#FFC20E',C=worldMap.countries,dest=C.filter(c=>c.v),max=Math.max(...dest.map(c=>c.v)),[ox,oy]=worldMap.centre;
  // overseas parts (French Guiana, Canaries of Spain stay: < 3,000 km from the label) are left out of the colour
  for(const c of C){c.p||(c.p=pathOf(c.lbl?c.r.filter(r=>Math.hypot(r[0][0]-c.lbl[0],r[0][1]-c.lbl[1])<3e6):c.r));ctx.fillStyle=c.v?(c.v>max*.5?WY:`rgb(${Array(3).fill(Math.round(58+150*Math.sqrt(c.v/max))).join()})`):'#1b1b1a';ctx.fill(c.p,'evenodd');ctx.strokeStyle='#4a4a46';ctx.lineWidth=1/s;ctx.stroke(c.p)}
  ctx.lineCap='round';for(const c of dest){const f=Math.sqrt(c.v/max);ctx.strokeStyle=c.v>max*.5?WY:'rgba(244,242,236,.45)';ctx.lineWidth=(.8+f*2.4)/s;ctx.beginPath();ctx.moveTo(ox,-oy);ctx.lineTo(c.lbl[0],-c.lbl[1]);ctx.stroke()}
  ctx.fillStyle='#f4f2ec';ctx.beginPath();ctx.arc(ox,-oy,5/s,0,7);ctx.fill();ring_(ctx,ox,oy,11/s,'#f4f2ec',s,1.2);
  ctx.save();ctx.setTransform(1,0,0,1,0,0);const dpr=Math.min(devicePixelRatio||1,1.5);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.font='600 11px "Readex Pro","Noto Kufi Arabic",sans-serif';ctx.textAlign='center';ctx.direction='ltr';
  const placed=[];for(const c of [...dest].sort((a,b)=>b.v-a.v)){let [X,Y]=screen(...c.lbl);const n=c.v,t=`${c.un.replace('United States of America','USA').replace('United Arab Emirates','UAE')} ${n>=1e6?(n/1e6).toFixed(2)+'M':Math.round(n/1e3)+'k'} · ${fmt(Math.hypot(c.lbl[0]-ox,c.lbl[1]-oy)/1000,0)} km`;const w=ctx.measureText(t).width+10,Y0=Y;for(let g=0;g<40&&placed.some(q=>Math.abs(q[0]-X)<(q[2]+w)/2&&Math.abs(q[1]-Y)<17);g++)Y+=g%2?-17*(g+1):17*(g+1);placed.push([X,Y,w]);
   if(Y!==Y0){ctx.strokeStyle='#8a898466';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(X,Y0);ctx.lineTo(X,Y);ctx.stroke()}ctx.fillStyle='#0e0e0ed9';ctx.fillRect(X-w/2,Y-9,w,16);ctx.fillStyle=n>max*.5?WY:'#e8e6e0';ctx.fillText(t,X,Y+3)}
  const [X,Y]=screen(ox,oy);ctx.fillStyle='#fff';ctx.fillText(L('الدار البيضاء','Casablanca'),X,Y-12);ctx.restore()}
 // Toggling the layer flies the map out to the destinations and back to the 15×15 km frame.
 function flyTo(box,ms=1100){const W_=innerWidth,H_=innerHeight,s1=Math.min((W_-80)/(box[2]-box[0]),(H_-130)/(box[3]-box[1]))*.88,x1=(box[0]+box[2])/2,y1=(box[1]+box[3])/2,v0={...view},t0=performance.now();
  const step=now=>{const t=Math.min(1,(now-t0)/ms),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;view.s=Math.exp(Math.log(v0.s)+(Math.log(s1)-Math.log(v0.s))*e);view.x=v0.x+(x1-v0.x)*e;view.y=v0.y+(y1-v0.y)*e;render();if(t<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
 function setWorld(on){window.Ex13World=on;if(!worldMap)return;if(on){const d=worldMap.countries.filter(c=>c.v);let bx=[...worldMap.centre,...worldMap.centre];for(const c of d){bx=[Math.min(bx[0],c.lbl[0]),Math.min(bx[1],c.lbl[1]),Math.max(bx[2],c.lbl[0]),Math.max(bx[3],c.lbl[1])]}const m=(bx[2]-bx[0])*.08;flyTo([bx[0]-m,bx[1]-m,bx[2]+m,bx[3]+m])}else flyTo(FRAME)}
 // Per-cell indicators for the fabric families: street pattern + mean height + wealth.
 let fric=null;
 function cellInd(c){if(c.h===undefined){let n=0,t=0;const [x0,y0,x1,y1]=c.box;for(let x=x0;x<x1;x+=100)for(let y=y0;y<y1;y+=100){const v=data.hIndex?.get(Math.floor((x+50)/100)+','+Math.floor((y+50)/100));if(v){t+=v;n++}}c.h=n?t/n:null;
   const cx=(x0+x1)/2,cy=(y0+y1)/2;c.w=null;for(const [a,b_,p,q,v] of distD?.rwi||[])if(cx>=a&&cx<=p&&cy>=b_&&cy<=q){c.w=v;break}}return c}
 function frictionEdges(){if(fric)return fric;if(!window.Morph13?.cells||!data?.hIndex)return null;const M=new Map(Morph13.cells.map(c=>[c.i+','+c.j,cellInd(c)]));fric=[];
  for(const c of M.values())for(const [di,dj] of [[1,0],[0,1]]){const d=M.get((c.i+di)+','+(c.j+dj));if(!d||c.built<10||d.built<10)continue;
   const f=(c.type!==d.type&&c.type!=='mixed'&&d.type!=='mixed'?1:0)+(c.h!=null&&d.h!=null?Math.abs(c.h-d.h)/6:0)+(c.w!=null&&d.w!=null?Math.abs(c.w-d.w)/.8:0);if(f<1.2)continue;
   const [x0,y0,x1,y1]=c.box;fric.push(di?{x0:x1,y0,x1,y1,f}:{x0,y0:y1,x1,y1,f})}return fric}
 // Hover read-out: what the colour under the cursor is and its value, for the top visible layer that has one.
 const inRing=(x,y,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
 const inRings=(x,y,rs)=>rs.some(r=>inRing(x,y,r));
 function probe(x,y){if(!topic||!data||iso)return null;
  if(state.markets?.on&&mkts){let bi=-1,bd=(220/Math.max(view.s,.02))**2;mkts.markets.forEach((m,i)=>{const e=(m.x-x)**2+(m.y-y)**2;if(e<bd&&(e<(260)**2)){bd=e;bi=i}});if(bi>=0){const m=mkts.markets[bi],ph=mktPh?.[bi];return `<b>${String(m.name).replace(/[<>&"]/g,"")}</b>${ph?`<br><img src="assets/markets/${ph[0]}" alt="" style="display:block;width:240px;margin-top:6px"><small>Mapillary${ph[2]?' · '+ph[2]:''} · CC BY-SA 4.0 · ${ph[3]} m</small>`:''}`}}
  for(const k of [...order].reverse()){if(!state[k].on)continue;const d=LAYERS[k],name=L(d.t[0],d.t[1]);
   if((d.type==='grid'||d.type==='value')&&data.layers[k]){for(const f of data.layers[k].features){const b=f.b;if(!b||x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;if(inRings(x,y,f.r))return `${name}: ${fmt(f.v,d.type==='value'&&d.max<5?2:0)} ${d.unit?L(...d.unit):''}`}}
   if(k==='distdens'||k==='districts'){for(const q of distD?.districts||[]){const b=q.b||(q.b=bbox(q.r));if(x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;if(inRings(x,y,q.r))return `${L(q.ar||q.fr,q.fr)} · ${q.dens?fmt(q.dens,0)+' '+L('نسمة/كم² (2024)','people/km² (2024)'):L('لا رقم سكان منشور','no published population')}`}}
   if(k==='rwi')for(const [x0,y0,x1,y1,v] of distD?.rwi||[])if(x>=x0&&x<=x1&&y>=y0&&y<=y1)return `${name}: ${v.toFixed(2)} · ${L(v<0?'أفقر من متوسط المغرب':'أغنى من متوسط المغرب',v<0?'poorer than the Moroccan average':'richer than the Moroccan average')}`;
   if(k==='placegap'&&ovP){const h=ovP.cell/2;for(const [cx,cy,a,o] of ovP.grid)if(Math.abs(x-cx)<=h&&Math.abs(y-cy)<=h)return `${L('خلية 500 م','500 m cell')}: ${a} ${L('محل ومقهى في Overture مقابل','shops + cafés in Overture vs')} ${o} ${L('في OSM','in OSM')}`}
   if(k==='fabric'&&blk){for(const q of blk.list){const bb=q.b;if(x<bb[0]||x>bb[2]||y<bb[1]||y>bb[3])continue;if(inRings(x,y,q.r)){const R_=blk.raw.rules.find(r=>r[0]===q.t);return `<b>${L(R_[1],R_[2])}</b> · (1) ${fmt(q.a/1e4,2)} ha, ${L('انتظام','regularity')} ${q.rect} · (2) ${L('بناء','cover')} ${q.c}%, ${L('مبنى','building')} ≈${q.gr} m² · (3) ${q.h!=null?q.h+' m':'—'}`}}}
   if(k==='frict'&&blk){let best=null,bd=1e9;for(const f of blk.raw.friction){const mx=(f[0]+f[2])/2,my=(f[1]+f[3])/2,d2=Math.hypot(mx-x,my-y);if(d2<bd){bd=d2;best=f}}if(best&&bd<30/view.s+20){const n=id=>{const R_=blk.raw.rules.find(r=>r[0]===id);return R_?L(R_[1],R_[2]):id};return `${L('هنا يلتقي','Here')} <b>${n(best[5])}</b> ${L('بـ','meets')} <b>${n(best[6])}</b> · ${L('قوة','strength')} ${best[4]}`}}
   if((k==='patterns'||k==='friction')&&window.Morph13?.cells){const c=Morph13.cells.find(c=>x>=c.box[0]&&x<c.box[2]&&y>=c.box[1]&&y<c.box[3]);if(c){cellInd(c);const R_=Morph13.RULES.find(r=>r[0]===c.type);
    return `${R_?L(...R_[2]):c.type} · ${L('ارتفاع','height')} ${c.h!=null?fmt(c.h,1)+' m':'—'} · ${L('ثروة نسبية','wealth')} ${c.w!=null?c.w.toFixed(2):'—'} · ${L('مبني','built')} ${fmt(c.built,0)}%`}}
   if(k==='zones')for(const [key,,a,e] of ZONES){const f=data.layers[key]?.features[0];if(f&&inRings(x,y,f.r))return L(a,e)}
   if(k==='renewal'&&renew){const DN={Sidi_Belyout:['سيدي بليوط','Sidi Belyout'],Ain_Chock:['عين الشق','Aïn Chock'],Hay_Mohammadi:['الحي المحمدي','Hay Mohammadi'],Mers_Sultan:['مرس السلطان','Mers Sultan'],Casa_Anfa:['أنفا','Anfa'],Ain_Sebaa:['عين السبع','Aïn Sebaâ']};
    for(const z of renew.sites){const b=z.b;if(x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;if(inRings(x,y,z.r))return `<b>${z.name}</b> · ${z.ha} ${L('هكتار','ha')} · ${L(...(DN[z.d]||[z.d,z.d]))}`}
    for(const a of renew.districts){const b=a.b;if(x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;if(inRings(x,y,a.r))return `${L(a.ar,a.en)} · ${a.ha} ${L('هكتار','ha')}`}}
   if(k==='parking'&&park)for(const l of park.lots){const b=l.b;if(x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;if(inRings(x,y,l.r))return `${L('موقف','Car park')} · ${l.kind||L('غير مصنّف','unclassified')}${l.name?' · '+l.name:''}`}}
  return null}
 return{fly:(box,ms)=>flyTo(box,ms),paint,probe,setTilt,get tilt(){return tilt},heightOf:bd=>heightOf(bd),get friction(){return frictionEdges()},open,close:closeAll,exportSVG,get active(){return !!topic},get state(){return state},get data(){return data}};
})();

/* 04.12.2026 note 31: the four fabrics as vertical strips */
(()=>{const c=document.createElement('style');c.textContent=`
#sq13.sq4 .sqRow{grid-template-columns:repeat(4,64px)!important;gap:10px!important}
#sq13.sq4 .sqStrip{position:relative;display:block!important;width:64px;height:300px;padding:0!important;background:#0e0e0e;border:1px solid #2E2E2E;overflow:hidden}
#sq13.sq4 .sqStrip img{position:absolute;inset:0;width:100%!important;height:100%!important;max-height:none!important;object-fit:cover;display:block}
#sq13.sq4 .sqStrip .sqV{position:absolute;top:0;inset-inline-start:0;padding:6px 3px;background:#0b0b0bd9;writing-mode:vertical-rl;font:600 10.5px/1 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;color:#F3F3ED;text-shadow:0 0 4px #000,0 0 2px #000;letter-spacing:.04em}
#sq13.sq4 .sqStrip .sqN{position:absolute;left:0;right:0;bottom:0;display:flex;flex-direction:column;gap:2px;padding:6px 4px 5px;background:linear-gradient(transparent,#0b0b0bf0 30%)}
#sq13.sq4 .sqStrip .sqN i{font:600 12px/1.1 'Readex Pro',Arial,sans-serif;color:#F3F3ED;font-style:normal}
#sq13.sq4 .sqStrip .sqN small{display:block;font:400 8.5px/1.2 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;color:#8C8D91}
#sq13.sq4 .sqStrip.on{border-color:#F3F3ED!important}
`;document.head.appendChild(c)})();

/* 04.12.2026 conclusion = what we learn */
if(window.Locale&&Locale.extendHe)Locale.extendHe({"What we learn":"מה אנחנו לומדים","Restore text":"שחזור הטקסט"});

if(window.Locale&&Locale.extendHe)Locale.extendHe({"Open Street View here":"פתיחת Street View כאן"});

if(window.Locale&&Locale.extendHe)Locale.extendHe({"Street hierarchy: main, local, walking":"היררכיית רחובות: ראשיים, מקומיים, הולכי רגל","Street hierarchy: the network alone, without buildings":"היררכיית רחובות: הרשת לבדה, בלי מבנים","main":"ראשי","local":"מקומי","walking":"הולכי רגל"});

if(window.Locale&&Locale.extendHe)Locale.extendHe({"Built-up and height: how much ground is built and how high. Most of the city is about 3 storeys":"בנוי וגובה: כמה מהקרקע בנוי וכמה גבוה. רוב העיר בערך 3 קומות"});
/* 04.12.2026 her note (10-30 list): the chapter card becomes a vertical strip at the side, without boxes; the key on one line */
(()=>{const c=document.createElement('style');c.id='moment13strip';c.textContent=`
#moment13{top:118px!important;bottom:22px!important;left:0!important;width:330px!important;background:linear-gradient(90deg,#0b0b0bf0 0%,#0b0b0bd9 78%,#0b0b0b00 100%)!important;border:0!important;padding:18px 34px 14px 26px!important;display:flex;flex-direction:column;animation:none!important}
html[dir=rtl] #moment13{left:auto!important;right:0!important;background:linear-gradient(270deg,#0b0b0bf0 0%,#0b0b0bd9 78%,#0b0b0b00 100%)!important;padding:18px 26px 14px 34px!important}
#moment13[hidden]{display:none!important}
#moment13 .mHead{border-inline-start:2px solid #eae9e7;padding-inline-start:8px}
#moment13 .mText{font-size:19px!important;line-height:1.4!important;margin:14px 0 12px!important}
#moment13 .chip{border:0!important;border-radius:0!important;padding:2px 0!important;background:none!important;border-bottom:1px solid #3a3a37!important;margin-inline-end:10px}
#moment13 .chip.on{border-bottom-color:#eae9e7!important}
#moment13 .mKey{flex:1;max-height:none!important;border-top:0!important}
#moment13 .mKey .lg{display:flex;flex-wrap:nowrap;gap:10px;overflow-x:auto;white-space:nowrap;scrollbar-width:none;align-items:center}
#moment13 .mKey .lg::-webkit-scrollbar{display:none}
#moment13 .mKey .lg>span{flex:none;display:inline-flex!important;align-items:center;margin:0!important}
#moment13 .mKey .lg>small{flex:none}
#moment13 .mKey .lg.grad{display:block;white-space:normal}
#moment13 .mNav{margin-top:auto!important;border-top:0!important}
#moment13 .mExplore{border:0!important;border-bottom:1px solid #6A6B6F!important;border-radius:0!important}
@media (max-width:700px){#moment13{top:auto!important;width:100%!important;max-height:52vh;background:#0b0b0bf0!important}}
`;document.head.appendChild(c)})();

if(window.Locale&&Locale.extendHe)Locale.extendHe({"Figure-ground: every building black, the open ground white":"דמות ורקע: כל בניין שחור, השטח הפתוח לבן","White = land with no land-use tag in OpenStreetMap, not commercial":"לבן = קרקע ללא תיוג שימוש ב-OpenStreetMap, לא מסחר"});

if(window.Locale&&Locale.extendHe)Locale.extendHe({"63 dots: formal Casa neighbourhoods":"63 נקודות: שכונות פורמליות בקזבלנקה","9 dots: other karyans":"9 נקודות: קריאנים אחרים","22 dots: from the countryside":"22 נקודות: מהכפר","4: other cities · 2: abroad + region":"4: ערים אחרות · 2: חו״ל והאזור","Moving within Casa · into the karyan and out":"תנועה בתוך קזבלנקה · אל הקריאן וממנו","Moving within Casa: 72 % of Er-Rhamna’s residents came from inside the city, not from the countryside":"תנועה בתוך קזבלנקה: 72% מתושבי א-רחאמנה הגיעו מתוך העיר, לא מהכפר","from formal neighbourhoods (e.g. Hay Hassani), escaping rent":"משכונות פורמליות (למשל חיי חסני), בורחים משכר דירה","waiting for the plot: 47 % rented in Hay Mohammadi, 13.5 months":"בהמתנה למגרש: 47% שכרו דירה בחיי מוחמדי, 13.5 חודשים","Karyan Central":"קריאן סנטרל","Er-Rhamna: where did the residents come from? 72 % from inside Casa":"א-רחאמנה: מאין באו התושבים? 72% מתוך קזבלנקה","formal Casa neighbourhoods 63 %":"שכונות פורמליות בקזבלנקה 63%","other Casa karyans 8.6 %":"קריאנים אחרים בקזבלנקה 8.6%","straight from the countryside 22.2 %":"ישירות מהכפר 22.2%","other Moroccan cities 4.1 %":"ערים אחרות במרוקו 4.1%","region and abroad 1.6 %":"האזור וחו\"ל 1.6%","243 residents not born in Er-Rhamna; 33 % were born there, average stay 26.5 years. Dashed arrow: where Karyan Central’s households lived while their plots were built.":"243 תושבים שלא נולדו בא-רחאמנה; 33% נולדו בה, משך מגורים ממוצע 26.5 שנים. חץ מקווקו: היכן גרו משקי הבית של קריאן סנטרל בזמן שהמגרשים שלהם נבנו."});
