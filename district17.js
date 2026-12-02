'use strict';
/* District 17: the cover and the corner index of the atlas (02.12.2026, Package B). Her four approved sketches are in
   casa-urban-dna/SKETCH - cover District 17; the decisions in CONTEXT.md, 01.12-02.12.
   - The cover: board 2 of exercise 2.1 (the 174 erased karyans cut at true size and set side by side, 1:10 000; the outline is
     Hay Mohammadi's shape at twice their area) over the live map seen through a grey blur. Er-Rhamna (her traced edge) solid yellow
     and breathing, joined to Douar Thoma (erased by 2018: outline + hatch). The only text is one quiet «Read» button (the intro,
     the names, the sources). Hover any karyan: where · years · hectares.
   - A press on Er-Rhamna (or any way in: a karyan, the wheel, the keys): the district flies to the corner by the sea, the map comes
     out of the blur and the erased karyans light up year by year with their places on the map (0.9 s flight, one survey year every
     0.25 s, all lit at 2.1 s), through the demolition layer's own year filter (Threats.upTo).
   - In the corner the district stays as the index of the atlas: a press on a karyan flies the map to it and opens its before / after
     card (the demolition window); a press on Er-Rhamna flies to Er-Rhamna.
   - First visit only: 2 s after the cover opens the district dims, Er-Rhamna glows, "start here"; when the years are done the city
     dims, the corner stays lit, "click any karyan". About 3 s each, gone at the first press.
   Data: data/district17.json (prep/district17_data.py). The «Read» texts: TEXTS - atlas drafts (Package C; her review pending,
   the Hebrew still to be read). atlas.js keeps its own cover logic; this file only takes the cover over. */
window.District17 = (() => {
  const T = (ar, en, he) => { const l = window.Locale ? Locale.language : 'ar'; return l === 'ar' ? ar : l === 'he' ? (he || en) : en };
  const NS = 'http://www.w3.org/2000/svg', $ = s => document.querySelector(s);
  const YEARS = [2018, 2021, 2023, 2024, 2025, 2026], FLY = 900, B0 = 700, BEAT = 250;
  const SEEN = 'casa-d17-seen';
  const seen = () => { try { return localStorage.getItem(SEEN) === '1' } catch { return true } };
  const markSeen = () => { try { localStorage.setItem(SEEN, '1') } catch {} };
  let D = null, BX = null, wrap, svg, rh, halo, tip, credit, hint2, labs = {}, byId = new Map();
  let state = 'cover', started = false, guideT = [], wantGuide = false;

  const css = document.createElement('style');
  css.textContent = `
body.d17 #welcome{background:rgba(22,22,22,.3)!important;-webkit-backdrop-filter:grayscale(1) blur(9px) brightness(.62);backdrop-filter:grayscale(1) blur(9px) brightness(.62);transition:opacity .9s ease,visibility 0s linear .9s!important}
body.d17 #welcome.gone{transform:none!important}
body.d17 #welcome .welcomeTitle,body.d17 #montageCaption,body.d17 #enterAtlas,body.d17 #skipMontage,body.d17 #watchFilm,body.d17 #welcome .welcomeFoot{display:none!important}
body.d17 #welcome .welcomeCol{position:absolute!important;left:auto!important;right:auto!important;top:auto!important;bottom:44px!important;inset-inline-start:64px!important;transform:none!important;display:flex;flex-direction:column-reverse;align-items:flex-start;width:min(480px,78vw);margin:0!important;z-index:3}
body.d17 #welcome #welcomeMore{margin:14px 0 0!important;padding:0 0 3px!important;font:400 16px/1.2 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif!important;letter-spacing:.04em;color:#E8E8E6!important;border:0!important;border-bottom:1px solid rgba(232,232,230,.7)!important;background:none!important;cursor:pointer}
body.d17 #welcome #welcomeMoreText{margin:0!important;max-width:none!important;max-height:64vh!important;overflow:auto;font:300 15px/1.62 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif!important;color:#E8E8E6!important}
body.d17 #welcome #welcomeMoreText h2{margin:0 0 .45em;font:600 34px/1.1 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;letter-spacing:.12em;color:#F3F3ED}
body.d17 #welcome #welcomeMoreText p{margin:0 0 .8em}
body.d17 #welcome #welcomeMoreText .d17y{color:#FFC20E}
body.d17 #welcome #welcomeMoreText .d17names{margin:1.1em 0 .2em;padding-top:1em;border-top:1px solid rgba(243,243,237,.22);font:500 12.5px/1.8 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;letter-spacing:.2em;color:#F3F3ED}
body.d17 #welcome #welcomeMoreText .d17src{font-size:12.5px;color:#9A9B9E}
body.d17 #welcome.more:after{content:'';position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(to right,rgba(22,22,22,.94) 0%,rgba(22,22,22,.8) 30%,rgba(22,22,22,0) 50%)}
html[dir=rtl] body.d17 #welcome.more:after{background:linear-gradient(to left,rgba(22,22,22,.94) 0%,rgba(22,22,22,.8) 30%,rgba(22,22,22,0) 50%)}
#welcome.more~#d17 svg{opacity:.22}
#d17{position:fixed;inset:0;z-index:155;pointer-events:none}
body.d17corner #d17{z-index:101;transition:opacity .3s,visibility 0s linear 0s}
body.d17away #d17,body.d17away #d17hint2{opacity:0;visibility:hidden;transition:opacity .3s,visibility 0s linear .3s}
#d17 svg{position:absolute;overflow:visible;pointer-events:none;transition:left .9s cubic-bezier(.6,0,.2,1),top .9s cubic-bezier(.6,0,.2,1),width .9s cubic-bezier(.6,0,.2,1),height .9s cubic-bezier(.6,0,.2,1),opacity .35s}
#d17 .nss{vector-effect:non-scaling-stroke}
#d17 .ol{fill:#161616;fill-opacity:.45;stroke:rgba(255,255,255,.92);stroke-width:1.4;transition:fill-opacity .9s}
#d17.fly .ol,body.d17corner #d17 .ol{fill-opacity:.92}
#d17 .pc{fill:#F3F3ED;stroke:none;pointer-events:visiblePainted;cursor:pointer;transition:fill .16s,stroke .16s,opacity .4s}
#d17 .pc.lit.so{fill:#FFC20E}
#d17 .pc.lit.ou{fill:rgba(0,0,0,0);stroke:#FFC20E;stroke-width:1}
#d17 .pc.hov{fill:#FFC20E}
#d17 .pc.lit.later{fill:#F3F3ED;stroke:none}
body.d17corner #d17 .pc.hov,body.d17corner #d17 .pc.sel{fill:#F3F3ED;stroke:#fff;stroke-width:1.6}
#d17 .th{fill:url(#d17h);stroke:#FFC20E;stroke-width:1.6;pointer-events:visiblePainted;cursor:pointer;transition:opacity .4s}
#d17 .rh{fill:#FFC20E;pointer-events:visiblePainted;cursor:pointer}
#d17 .halo{fill:#FFC20E;opacity:0;pointer-events:none;animation:d17b 2.2s ease-in-out infinite}
@keyframes d17b{0%,100%{opacity:0}50%{opacity:.75}}
#d17.fly .halo,body.d17corner #d17 .halo{animation:none;opacity:0}
#d17.guide .halo{animation:none;opacity:.9}
#d17.guide .pc,#d17.guide .th{opacity:.3}
#d17 .lab{font-family:'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;fill:rgba(243,243,237,.75);pointer-events:none;transition:opacity .25s;direction:ltr}
#d17 .lab.y{fill:#FFC20E;font-weight:500}
#d17 .lead{fill:none;stroke:rgba(243,243,237,.55);stroke-width:1;transition:opacity .25s}
#d17.guide .lab:not(.y):not(.hint),#d17.guide .lead{opacity:.3}
#d17 .hint{opacity:0;fill:#F3F3ED}
#d17 .hint.ar{opacity:0}
#d17.guide .hint{opacity:1}
#d17.fly .lab,#d17.fly .lead,body.d17corner #d17 .lab,body.d17corner #d17 .lead{opacity:0}
#d17tip{position:fixed;z-index:170;pointer-events:none;background:#232323;border:1px solid #6A6B6F;color:#F3F3ED;font:400 13px 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;padding:5px 9px;white-space:nowrap;display:none}
#d17credit{position:fixed;z-index:156;bottom:16px;inset-inline-end:24px;font:300 11px 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;color:#7A7B7E;pointer-events:none}
body.d17corner #d17credit,body:not(.d17) #d17credit{display:none}
body.d17:not(.d17corner) header,body.d17:not(.d17corner) #mapReadout,body.d17:not(.d17corner) #scaleLadder{visibility:hidden}
body.d17corner header .brand{visibility:hidden}
#d17hint2{position:fixed;z-index:102;display:flex;gap:12px;align-items:center;direction:ltr;color:#F3F3ED;font:500 17px 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;letter-spacing:.03em;opacity:0;transition:opacity .45s;pointer-events:none}
#d17hint2 svg{width:46px;height:14px;flex:none}
body.d17guide2 #d17hint2{opacity:1}
body.d17guide2 #map,body.d17guide2 #gl3d{filter:brightness(.42);transition:filter .45s}
body.d17guide2 header .headerActions,body.d17guide2 #mapReadout{opacity:.2;transition:opacity .45s}`;
  document.head.appendChild(css);

  // ---------- geometry: board 2 mm (y up) -> svg user units (mm, y down) ----------
  const P = p => [p[0] - BX[0], BX[3] - p[1]];
  const d = r => 'M' + r.map(p => P(p).map(v => v.toFixed(1)).join(',')).join('L') + 'Z';
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e };
  function build() {
    const pts = D.outline.concat(D.rhamna);
    BX = [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))];
    wrap = document.createElement('div'); wrap.id = 'd17'; document.body.appendChild(wrap);
    svg = el('svg', { viewBox: `0 0 ${(BX[2] - BX[0]).toFixed(1)} ${(BX[3] - BX[1]).toFixed(1)}`, preserveAspectRatio: 'none', role: 'img' }, wrap);
    const defs = el('defs', {}, svg);
    const pat = el('pattern', { id: 'd17h', width: 2.6, height: 2.6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    el('line', { x1: 0, y1: 0, x2: 0, y2: 2.6, stroke: '#FFC20E', 'stroke-width': .45 }, pat);
    const f = el('filter', { id: 'd17g', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs); el('feGaussianBlur', { stdDeviation: 6 }, f);
    el('path', { d: d(D.outline), class: 'ol nss' }, svg);
    for (const p of D.pieces) {
      byId.set(p.id, p);
      const e = el('path', { d: d(p.r), class: (p.id === D.thoma ? 'th nss' : 'pc ' + (p.y >= 2023 ? 'so' : 'ou') + ' nss'), 'data-id': p.id, 'data-y': p.y }, svg);
      p.el = e; e.addEventListener('mouseenter', ev => hover(p, ev)); e.addEventListener('mousemove', moveTip); e.addEventListener('mouseleave', unhover);
      e.addEventListener('click', () => press(p));
    }
    halo = el('path', { d: d(D.rhamna), class: 'halo', filter: 'url(#d17g)' }, svg);
    rh = el('path', { d: d(D.rhamna), class: 'rh' }, svg);
    rh.addEventListener('mouseenter', ev => hover(null, ev)); rh.addEventListener('mousemove', moveTip); rh.addEventListener('mouseleave', unhover);
    rh.addEventListener('click', () => press(null));
    // labels on the cover (positions from the drawing itself)
    const R = D.rhamna.map(P), TH = byId.get(D.thoma).r.map(P);
    const rRight = R.reduce((a, b) => b[0] > a[0] ? b : a), rMid = R.reduce((s, p) => s + p[1], 0) / R.length;
    const tLow = TH.reduce((a, b) => b[1] > a[1] ? b : a), tc = [TH.reduce((s, p) => s + p[0], 0) / TH.length, TH.reduce((s, p) => s + p[1], 0) / TH.length];
    labs.rh = el('text', { class: 'lab y', x: rRight[0] + 6, y: rMid + 1.5 }, svg);
    labs.lead = el('path', { class: 'lead nss', d: `M${tc[0] - 2.5},${tc[1] + 2.5}L${tc[0] - 24},${tLow[1] + 12}L${tc[0] - 31},${tLow[1] + 12}` }, svg);
    labs.th = el('text', { class: 'lab', x: tc[0] - 34, y: tLow[1] + 13.5, 'text-anchor': 'end' }, svg);
    labs.hint = el('text', { class: 'lab hint', x: rRight[0] + 6, y: rMid + 11 }, svg);
    tip = document.createElement('div'); tip.id = 'd17tip'; document.body.appendChild(tip);
    credit = document.createElement('div'); credit.id = 'd17credit'; credit.textContent = '© OpenStreetMap contributors'; document.body.appendChild(credit);
    hint2 = document.createElement('div'); hint2.id = 'd17hint2';
    hint2.innerHTML = '<svg viewBox="0 0 46 14"><path d="M46,7H3M9,1L2,7L9,13" fill="none" stroke="#F3F3ED" stroke-width="1.6"/></svg><span></span>';
    document.body.appendChild(hint2);
  }

  // ---------- where the drawing sits: the whole screen on the cover, the corner by the sea afterwards ----------
  let K = 1;
  function place(mode) {
    const W = innerWidth, H = innerHeight, w0 = BX[2] - BX[0], h0 = BX[3] - BX[1];
    let left, top, w, h;
    if (mode === 'cover') { K = Math.min((W - 220) / w0, (H - 60) / h0); w = w0 * K; h = h0 * K; left = (W - w) / 2; top = (H - h) / 2 }
    else { w = Math.min(340, W * .22); h = h0 * w / w0; left = 24; top = 16 }   // her note 02.12: smaller, it covered the north-west (was 440 / .28)
    Object.assign(svg.style, { left: left + 'px', top: top + 'px', width: w + 'px', height: h + 'px' });
    if (mode === 'cover') { const fs = (16 / K).toFixed(2); for (const k of ['rh', 'th', 'hint']) labs[k].setAttribute('font-size', fs) }
    else { hint2.style.left = (left + w + 22) + 'px'; hint2.style.top = (top + h * .42) + 'px' }
  }

  // ---------- texts (three languages; Hebrew to be read) ----------
  function texts() {
    labs.rh.textContent = T('الرحامنة', 'Er-Rhamna', 'Er-Rhamna');
    labs.th.textContent = T('دوار توما، هُدم قبل 2018', 'Douar Thoma, erased by 2018', 'Douar Thoma, נמחק עד 2018');
    labs.hint.textContent = T('← ابدأ من هنا', '← start here', '← התחילו כאן');
    hint2.querySelector('span').textContent = T('اضغط على أي كاريان', 'click any karyan', 'לחצו על כל קריאן');
    const more = $('#welcomeMore'), body = $('#welcomeMoreText');
    if (more) more.textContent = body && !body.hidden ? T('إغلاق', 'Close', 'סגירה') : T('اقرأ', 'Read', 'קראו');
    if (body) body.innerHTML = T(
      `<h2>DISTRICT 17</h2><p>للدار البيضاء 16 مقاطعة. لو قُصّت المواقع الـ174 الممحوّة بحجمها الحقيقي ووُضعت جنبًا إلى جنب، لصنعت مقاطعة سابعة عشرة: 259.5 هكتارًا.</p><p>أطلس النسيج العمراني للدار البيضاء، وما يُمحى منه: الكاريانات (من الكلمة الفرنسية carrière أي المقلع)، أحياء بناها عمّال المدينة لأنفسهم. بين 2015 و2026 رسمنا 285 موقعًا على صور الأقمار الصناعية، اختفى منها 174، 169 منها تفكيك أحياء الصفيح. وكاريان الرحامنة ما زال قائمًا، وقد بدأ المحو فيه. اضغط عليه لترى الباقي يضيء في السنة التي اختفى فيها.</p><p><span class="d17y">الرحامنة هي التالية:</span> يصنّفها مسحنا «مهدَّدة»، وفي نوفمبر 2026 أمهلت السلطات أسر «بلوك 10» خمسة عشر يومًا للمغادرة (al3omk، 7.11.2026).</p><div class="d17names">سندس الأطرش · فاتن الأفينش</div><p class="d17src">CASA DNA · استديو 5 · التحوّل العمراني · 2026<br>الشوارع: OpenStreetMap · صور الأقمار: Esri World Imagery (Wayback) · المسح: الفريق</p>`,
      `<h2>DISTRICT 17</h2><p>Casablanca has 16 arrondissements. The 174 erased sites, cut at their true size and put side by side, would make a seventeenth: 259.5 hectares.</p><p>An atlas of Casablanca's urban fabric, and of what is being erased from it: the karyans (from the French carrière, a quarry), districts that the city's workers built for themselves. Between 2015 and 2026 we traced 285 sites on satellite pictures; 174 are already gone, 169 of them slum clearance. Er-Rhamna still stands, and the erasing has begun there. Press it to see the others light up in the year each one went.</p><p><span class="d17y">Er-Rhamna is next:</span> our survey marks it "threatened", and in November 2026 the authorities gave the families of Block 10 fifteen days to leave (al3omk, 7.11.2026).</p><div class="d17names">SONDOS AL-ATRASH · FATEN AL-AFINISH</div><p class="d17src">CASA DNA · Studio 5 · Urban Transformation · 2026<br>Streets: OpenStreetMap · Satellite pictures: Esri World Imagery (Wayback) · Survey: the authors</p>`,
      `<h2>DISTRICT 17</h2><p>לקזבלנקה 16 רבעים. 174 האתרים שנמחקו, חתוכים בגודלם האמיתי ומונחים זה לצד זה, היו יוצרים רובע שבעה-עשר: 259.5 הקטאר.</p><p>אטלס של הרקמה העירונית של קזבלנקה, ושל מה שנמחק ממנה: הקריאנים (מהמילה הצרפתית carrière, מחצבה), שכונות שפועלי העיר בנו לעצמם. בין 2015 ל-2026 שרטטנו 285 אתרים על גבי תצלומי לוויין, ו-174 מהם כבר נעלמו, 169 מהם פינוי שכונות פחונים. Er-Rhamna עדיין עומד, והמחיקה כבר החלה בו. לחצו עליו כדי לראות את האחרים נדלקים בשנה שבה נעלם כל אחד.</p><p><span class="d17y">Er-Rhamna הבא בתור:</span> הסקר שלנו מסווג אותו כ"מאוים", ובנובמבר 2026 נתנו הרשויות למשפחות בלוק 10 חמישה עשר יום לפנות (al3omk, 7.11.2026).</p><div class="d17names">SONDOS AL-ATRASH · FATEN AL-AFINISH</div><p class="d17src">CASA DNA · Studio 5 · Urban Transformation · 2026<br>רחובות: OpenStreetMap · תצלומי לוויין: Esri World Imagery (Wayback) · סקר: המחברות</p>`);
    if (tip.style.display === 'block' && tip._p !== undefined) tip.textContent = tipText(tip._p);
  }

  // ---------- hover ----------
  function tipText(p) {
    if (!p) return T(`الرحامنة · ما زالت قائمة · ${D.rhamna_ha} هـ`, `Er-Rhamna · still standing · ${D.rhamna_ha} ha`, `Er-Rhamna · עדיין עומד · ${D.rhamna_ha} הקטאר`);
    const where = p.id === D.thoma ? T('دوار توما', 'Douar Thoma', 'Douar Thoma') : (Locale.language === 'ar' ? p.ar : p.fr);
    const yy = `${p.b}–${String(p.y).slice(2)}`, ha = p.ha.toFixed(1);
    return (where ? where + ' · ' : '') + T(`هُدم ${yy} · ${ha} هـ`, `erased ${yy} · ${ha} ha`, `נמחק ${yy} · ${ha} הקטאר`);
  }
  function hover(p, ev) { if (state === 'fly') return; tip._p = p; tip.textContent = tipText(p); tip.style.display = 'block'; moveTip(ev); if (p && p.el) p.el.classList.add('hov') }
  function moveTip(ev) { tip.style.left = (ev.clientX + 14) + 'px'; tip.style.top = (ev.clientY - 34) + 'px' }
  function unhover() { tip.style.display = 'none'; svg.querySelectorAll('.hov').forEach(e => e.classList.remove('hov')) }

  // ---------- the press ----------
  function press(p) {
    clearGuide();
    if (state === 'cover') return start(p);
    if (state !== 'corner') return;
    if (!p) { if (window.Search) Search.rhamna(); return }
    go(p);
  }
  function setUpTo(y) { if (window.Threats) { Threats.upTo = y; if (typeof render === 'function') render() } }
  function start(p) {
    if (started || !D || !svg) return; started = true; state = 'fly'; unhover(); wrap.classList.add('fly');
    const w = $('#welcome');
    if (w && !w.classList.contains('gone')) { const b = $('#enterAtlas'); if (b) b.click(); else if (window.Atlas) Atlas.skipIntro() }
    place('corner');
    YEARS.forEach((y, i) => setTimeout(() => { setUpTo(y); for (const q of D.pieces) if (q.y === y && q.el) q.el.classList.add('lit') }, B0 + i * BEAT));
    setTimeout(() => {
      setUpTo(9999); state = 'corner'; wrap.classList.remove('fly'); document.body.classList.add('d17corner');
      if (wantGuide) guide2(); markSeen();
      if (p) go(p);
    }, B0 + (YEARS.length - 1) * BEAT + 220);
  }
  function go(p) {
    svg.querySelectorAll('.sel').forEach(e => e.classList.remove('sel')); if (p.el) p.el.classList.add('sel');
    const busy = window.Ex13World || (window.Ex13 && Ex13.active);
    const fly = () => {
      const g = window.Threats && Threats.demolitions && Threats.demolitions.g ? Threats.demolitions.g.find(z => z.id === p.id) : null;
      const it = { ar: p.id, en: p.id, b: p.bb, kind: 'site', geo: g && g.rings ? { rings: g.rings } : { pt: p.pt } };   // Search paints L(ar, en) over the site: the survey id, as change-scan's own flight
      if (!window.Search || !Search.fly) return;
      Search.fly(it, { T: 1500, fit: .45, done: () => setTimeout(() => card(p), 120) });
    };
    if (busy && $('#navBack')) { $('#navBack').click(); setTimeout(fly, 450) } else fly();
  }
  function card(p) {   // the demolition window's own click path: a press on the map at a point inside the site opens its before / after card
    if (typeof screen !== 'function') return;
    const m = $('#map'); if (!m) return;
    const [x, y] = screen(p.pt[0], p.pt[1]);
    const o = { clientX: x, clientY: y, bubbles: true, cancelable: true };
    // the demolition window reads pointerdown on window (capture) and click; the map's own drag handler must not see this synthetic
    // press (it would try to capture a pointer that does not exist), so it stops at document level, after window has read it
    const stop = e => { if (e.__d17) e.stopPropagation() };
    document.addEventListener('pointerdown', stop, true); document.addEventListener('pointerup', stop, true);
    const pd = new PointerEvent('pointerdown', o), pu = new PointerEvent('pointerup', o); pd.__d17 = pu.__d17 = true;
    m.dispatchEvent(pd); m.dispatchEvent(pu);
    document.removeEventListener('pointerdown', stop, true); document.removeEventListener('pointerup', stop, true);
    m.dispatchEvent(new MouseEvent('click', o));
  }

  // ---------- first visit ----------
  function clearGuide() { guideT.forEach(clearTimeout); guideT = []; wrap && wrap.classList.remove('guide'); document.body.classList.remove('d17guide2') }
  function guide1() {
    guideT.push(setTimeout(() => { if (state !== 'cover') return; wrap.classList.add('guide');
      guideT.push(setTimeout(() => wrap.classList.remove('guide'), 3200)) }, 2000));
  }
  function guide2() {
    document.body.classList.add('d17guide2');
    guideT.push(setTimeout(() => document.body.classList.remove('d17guide2'), 3200));
  }

  // ---------- start ----------
  function init() {
    if (!window.Locale || !$('#welcome')) return;
    fetch('data/district17.json?v=1').then(r => r.ok ? r.json() : null).then(j => {
      if (!j) return; D = j; build(); texts();
      const w = $('#welcome'), gone = w.classList.contains('gone');
      document.body.classList.add('d17');
      if (gone) {   // the cover was already passed (a link or a reload inside the atlas): straight to the corner
        started = true; state = 'corner'; place('corner'); for (const q of D.pieces) q.el.classList.add('lit'); document.body.classList.add('d17corner');
      } else {
        place('cover'); setUpTo(2015);
        wantGuide = !seen(); if (wantGuide) guide1();
        new MutationObserver(() => { if (w.classList.contains('gone') && !started) start(null) }).observe(w, { attributes: true, attributeFilter: ['class'] });
      }
      addEventListener('pointerdown', e => { if (!(e.target.closest && e.target.closest('#d17'))) clearGuide() }, true);
      addEventListener('keydown', e => {   // keyboard: Enter or Space on the cover = the press on Er-Rhamna
        if (state !== 'cover' || !(e.key === 'Enter' || e.key === ' ')) return;
        if (e.target.closest && e.target.closest('input,textarea,button,a,select')) return;
        e.preventDefault(); clearGuide(); start(null);
      });
      addEventListener('resize', () => place(state === 'cover' ? 'cover' : 'corner'));
      const more = $('#welcomeMore'), body = $('#welcomeMoreText');
      if (more) more.addEventListener('click', () => texts());
      new MutationObserver(texts).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
      // atlas.js writes its own «more» label and text again when the data arrive: keep ours (texts() is idempotent, so no loop)
      const MINE = ['اقرأ', 'Read', 'קראו', 'إغلاق', 'Close', 'סגירה'];
      const keep = () => { if (!more || !body) return; if (!MINE.includes(more.textContent) || !body.querySelector('.d17names')) texts() };
      if (more) new MutationObserver(keep).observe(more, { childList: true, characterData: true, subtree: true });
      if (body) new MutationObserver(keep).observe(body, { childList: true });
    }).catch(() => {});
  }
  // the script sits after #welcome and atlas.js: start at once (DOMContentLoaded waits for the 3D module and three.js from the network)
  if (document.getElementById('welcome')) init(); else document.addEventListener('DOMContentLoaded', init);
  // the Mapping strip (mapping.js) picks a year: the corner shows the karyans erased up to it in yellow, the later ones white again
  function upTo(y) { if (!D) return; for (const q of D.pieces) if (q.el) q.el.classList.toggle('later', q.y > y) }

  // ---------- 02.12.2026 her first note: «لو كل كاريان أضغط عليه يزوّم على الكاريان على الخريطة ويظهر القبل وبعد والسنة» ----------
  // Tested on the published site with real presses: the cover and the corner fly and open the card; a press on a yellow site on the
  // map opened the card (change-scan.js: the years, the two archive pictures) but left the map where it was, the site 20 px across.
  // (1) A real press on a site on the map now flies the map onto it, the corner's own flight. Synthetic presses are left alone (the
  //     corner's card() presses the map after its flight); so is a site already framed or closer, and a city chapter (its own camera).
  {
    let d0 = null;
    addEventListener('pointerdown', e => { d0 = e.isTrusted && e.target.id === 'map' ? [e.clientX, e.clientY] : null }, true);
    addEventListener('click', e => {
      if (!d0 || !e.isTrusted || e.target.id !== 'map' || Math.hypot(e.clientX - d0[0], e.clientY - d0[1]) > 5) return;
      if ((typeof windows !== 'undefined' && windows.has('demoReview')) || (window.Ex13 && Ex13.active)) return;
      const g = window.Threats && Threats.hitSite ? Threats.hitSite(e.clientX, e.clientY) : null;
      if (!g || !window.Search || !Search.fly || typeof screen !== 'function' || typeof view === 'undefined') return;
      const a = screen(g.b[0], g.b[1]), b = screen(g.b[2], g.b[3]), W = innerWidth, H = innerHeight;
      const s1 = Math.min(3, Math.min(W / Math.max(g.b[2] - g.b[0], 1), H / Math.max(g.b[3] - g.b[1], 1)) * .45);   // Search.fly's own frame
      if (view.s >= s1 * .8 && Math.abs((a[0] + b[0]) / 2 - W / 2) < W * .35 && Math.abs((a[1] + b[1]) / 2 - H / 2) < H * .35) return;
      if (svg) { svg.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); const p = byId.get(g.id); if (p && p.el) p.el.classList.add('sel') }
      Search.fly({ ar: g.id, en: g.id, b: g.b, kind: 'site', geo: { rings: g.rings } }, { T: 1500, fit: .45 });
    });
  }
  // (2) The card waits 10 s for the Wayback list before it gives a picture up («النسخة غير متاحة»). A press on the cover soon after
  //     the site opens can come before the list (one run on the published site: both pictures stayed empty). When the list is in,
  //     a card with a picture given up is drawn once more (once per site). The status line is empty while a picture loads or once it is in.
  {
    let again = '';
    setInterval(() => {
      if (typeof refresh !== 'function' || !window.Imagery || !Imagery.sources || !Imagery.sources.some(s => s.release)) return;
      if (![...document.querySelectorAll('[data-v4-proof-status]')].some(s => s.textContent.trim())) return;
      const x = document.querySelector('[data-v4-close]'), c = x && x.closest('.card'), id = c && c.querySelector('b');
      const key = id ? id.textContent : '?'; if (key === again) return;
      again = key; refresh('changeScan');
    }, 1000);
  }
  return { get state() { return state }, start: () => start(null), go: id => { const p = byId.get(id); if (p) go(p) }, upTo };
})();
