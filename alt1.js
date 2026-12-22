'use strict';
/* alt1.js (22.12.2026). Her call: «زر جديد حد زر الKARYAN … هناك نقرر الموقف ثم نمرق على المطلوب بالترتيب».
   A fourth word in the header, beside KARYAN. It opens one page in the language of the concept viewer (party.js #ptCon: pure black,
   one row of words at the foot). The row is what Unit 03 asks for, in the brief's order: position · skeleton 1:5 000 · mass · section · rationale.
   22.12 evening, her notes on the first version: «كثير نصوص كثير ازرار», the row at the foot is right. So a sheet is one drawing and
   nothing else: no column of words, no modus buttons, no sentence. A step with no drawing yet is dim in the row.
   22.12 about 20:20: the two alternatives of Unit 03 are 1 = the grid in the karyan and 2 = homes in the Chabou on more than one level,
   the karyan a park («نبني فالمقلع على اكثر من level … والكاريان يكون بارك»). Her ask: «الان زر جديد للبديلين» and, for the quarry,
   «نتناقش بعدين نشتغل بس حطه حاليا وبينه». So the word is now ALTERNATIVES, and the standing drawing is the two places, same frame
   and same scale (the brief asks for that): 1 lights the karyan, 2 lights the Chabou side and marks the karyan PARK.
   Nothing of the quarry is designed here: no homes, no levels, no link. That waits for the discussion.
   Drawn from: her tracing (data/rhamna_tracing.json: her edge, her lines), turned 33.3 deg like every KARYAN screen; and the site's own
   relief lines (data/contours5.json: one line every 10 m, at 75, 85, 95 …, interpolated from the 10 m DEM contours, prep/topo_soft.py).
   On the Chabou side each line carries its level once. The pit's far wall shows as the 95 and 105 lines running close together,
   so Claude's own dashed reading of the cliff (+-35 m) is no longer drawn.
   What exists from her earlier work still stands under mass (frame 9 of the carving) and rationale (her four rule cards): both belong to 1.
   22.12 about 20:45, her words: «صفحة مشتركة עקרונות התכנון فيها السكتشات يعني من وين استمديناها والمصدر ان كان صورة او نص او سكيتش تعبيري … بايدي»,
   then «ثم الانقسام». So the row opens with PRINCIPLES, shared by both alternatives: her ten points from the talk with R. Beier, in her
   order and her words (shortened), each with a dashed frame that waits for her own sketch or the photo, and its source under it.
   Nothing is drawn inside a frame here: the sketches are hers.
   Straight to a sheet: index.html?alt=1 … ?alt=6 */
window.Alt1 = (() => {
  /* a number with a space in it (1:5 000) stays in its own order inside Arabic and Hebrew words */
  const L = (ar, en) => (window.Locale ? Locale.L(ar, en) : en).replace(/\d[\d:.]*(?: \d{3})+/g, m => `<bdi dir="ltr">${m}</bdi>`);
  /* Hebrew for the new English words; a word the site already translates keeps its own Hebrew */
  { const HE = { 'ALTERNATIVES': 'חלופות', 'alternatives': 'חלופות', 'position': 'עמדה', 'skeleton 1:5 000': 'שלד 1:5 000', 'mass': 'מסות',
      'section': 'חתך', 'rationale': 'נימוק', 'back': 'חזרה', 'principles': 'עקרונות התכנון',
      'estranged in the new place': 'זרות במקום החדש', 'staying to escape the city': 'נשארים כדי לברוח מהעיר', 'transport, near work': 'תחבורה וקרבה לעבודה',
      'a city within a city': 'עיר בתוך עיר', 'the Islamic city': 'העיר האסלאמית', 'women and the semi-private': 'נשים והחצי־פרטי',
      'one concentrated market': 'שוק מרוכז אחד', 'shops of the residents': 'חנויות של התושבים', 'building around the karyan': 'בנייה סביב הקריאן',
      'stigma, an aesthetic answer': 'סטיגמה, מענה אסתטי', 'talk with R. Beier': 'שיחה עם ר. בייר', 'the tutors': 'המנחים' };
    if (window.Locale && Locale.extendHe && Locale.he) { const add = {}; for (const k in HE) if (Locale.he(k) === k) add[k] = HE[k]; Locale.extendHe(add) } }

  /* img = her own drawings, the same files and versions the concept viewer loads (party.js) */
  const STEPS = [
    { n: ['المبادئ', 'principles'], pr: 1 },
    { n: ['الموقف', 'position'] },
    { n: ['الهيكل 1:5 000', 'skeleton 1:5 000'] },
    { n: ['الكتل', 'mass'], img: ['res_carve_9.png?v=2'] },
    { n: ['المقطع', 'section'] },
    { n: ['التبرير', 'rationale'], img: ['res_rule_1.svg?v=5', 'res_rule_2.svg?v=5', 'res_rule_3.svg?v=5', 'res_rule_4.svg?v=5'] }
  ];

  /* the principles sheet: her ten points (her message of 22.12, «خلينا نستذكر من حديثنا مع رافييل»), her order; the last number is the source */
  const PR = [
    ['الغربة بالمكان الجديد', 'estranged in the new place', 0],
    ['البقاء هربًا من المدينة', 'staying to escape the city', 0],
    ['المواصلات والقرب من العمل', 'transport, near work', 0],
    ['مدينة داخل مدينة', 'a city within a city', 0],
    ['المدينة الإسلامية', 'the Islamic city', 1, 1],
    ['النساء وشبه الخاص', 'women and the semi-private', 0, 1],
    ['سوق مركّز بمكان واحد', 'one concentrated market', 0],
    ['دكاكين السكان', 'shops of the residents', 0, 1],
    ['البناء حول الكاريان', 'building around the karyan', 0, 1],
    ['الوصمة وحل جمالي', 'stigma, an aesthetic answer', 0, 1]
  ];
  const SRC = [['حديث مع ر. باير', 'talk with R. Beier'], ['الأساتذة', 'the tutors']];

  const F = "'Readex Pro','Noto Kufi Arabic',Arial,sans-serif";
  const css = document.createElement('style'); css.textContent = `
#altPage{position:fixed;inset:0;z-index:900;background:#000;display:flex;flex-direction:column;direction:ltr}
#altPage[hidden],#altPage .ad[hidden],#altPage .ai[hidden],#altPage .ap[hidden]{display:none}
#altPage .as{flex:1;min-height:0;padding:22px 2vw 0}
#altPage .ad,#altPage .ai,#altPage .ap{width:100%;height:100%}
#altPage .ad{display:grid;gap:12px}
#altPage .ad.c{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr)}
#altPage .ad.r{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) minmax(0,1fr)}
#altPage .ad svg{display:block;width:100%;height:100%;min-width:0;min-height:0}
#altPage .ai{display:grid;gap:1vw;grid-auto-rows:minmax(0,1fr)}
#altPage .ai.g4{grid-template-columns:1fr 1fr}
#altPage .ai img{display:block;width:100%;height:100%;min-height:0;object-fit:contain;user-select:none;-webkit-user-drag:none}
#altPage .ap{display:grid;gap:10px 14px;grid-template-columns:repeat(5,minmax(0,1fr));grid-auto-rows:minmax(0,1fr)}
#altPage .pc{display:flex;flex-direction:column;justify-content:center;min-width:0;min-height:0}
#altPage .pf{width:100%;aspect-ratio:4/3;flex:0 1 auto;min-height:0;border:1px dashed rgba(243,243,237,.55)}
#altPage .pt,#altPage .ps{flex:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#altPage .pt{color:#F3F3ED;font:500 13px ${F};padding:8px 0 0}#altPage .pt b{color:#FFFFFF;font-weight:600;margin-inline-end:.7em}
#altPage .ps{color:#5c5d60;font:400 11px ${F};padding:2px 0 0}
#altPage nav{display:flex;gap:2px;align-items:center;justify-content:center;padding:8px 0 14px;white-space:nowrap}
#altPage nav b{color:#F3F3ED;font:600 13px ${F};padding:0 8px 0 0}
#altPage nav button{background:none;border:0;color:#8C8D91;font:500 13px ${F};padding:3px 8px;cursor:pointer;border-bottom:1px solid transparent}
#altPage nav button.no{color:#5c5d60}#altPage nav button:hover{color:#F3F3ED}#altPage nav button.on{color:#FFFFFF;border-bottom-color:#FFFFFF}
#altPage nav i{width:1px;height:12px;background:#3a3a3a;margin:0 7px}
@media (max-width:700px){#altPage .as{padding:14px 14px 0}#altPage .ai.g4{grid-template-columns:1fr}#altPage .ap{grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 12px}
#altPage nav{justify-content:flex-start;overflow-x:auto;padding:8px 10px 14px;scrollbar-width:none}}`;
  document.head.appendChild(css);

  /* atlas metres -> her frame (the karyan square lies flat), y down for the screen */
  const A = 33.3 * Math.PI / 180, ca = Math.cos(A), sa = Math.sin(A);
  const fr = (X, Y) => { const dx = X - 7590, dy = Y - 17400; return [dx * ca + dy * sa + 520, dx * sa - dy * ca - 310] };
  const pathOf = (p, z) => 'M' + p.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join('L') + (z ? 'Z' : '');
  /* the pit's far cliff as Claude read it from SRTM + the aerial (+-35 m), off the sheet since the relief lines show it: frame x, screen y = 1211,250 1105,350 962,325 872,446 639,452 398,454 199,393 */
  const VW = 1240, VH = 1190;   // one sheet in metres: the karyan and the whole Chabou
  let pg = null, I = 0;
  function draw() {
    Promise.all([
      fetch('data/rhamna_tracing.json?v=1').then(r => r.json()),
      fetch('data/contours5.json?v=1').then(r => r.ok ? r.json() : null).catch(() => null)
    ]).then(([t, c5]) => {
      const k = t.scale || 10;
      const dec = a => { let x = a[0], y = a[1]; const o = [fr(x / k, y / k)]; for (let i = 2; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; o.push(fr(x / k, y / k)) } return o };
      const edge = pathOf(dec(t.layers.edge[0]), 1), now = t.layers.now.map(a => pathOf(dec(a))).join('');
      /* relief: of every line, only the runs that fall inside the sheet */
      let rel = '', lev = '';   /* lev: the level of a line, written once at its middle, on the Chabou side only */
      const keep = (run, v) => { if (run.length < 2) return; rel += pathOf(run); const m = run[run.length >> 1]; if (run.length > 7 && m[0] > 70 && m[0] < 1190 && m[1] > -130 && m[1] < 470) lev += `<text x="${m[0].toFixed(0)}" y="${m[1].toFixed(0)}" dy=".35em">${v}</text>` };
      if (c5) for (const f of c5.features) for (const r of f.r) {
        let run = [];
        for (const v of r) { const q = fr(v[0], v[1]); if (q[0] > -20 && q[0] < 1300 && q[1] > -730 && q[1] < 540) run.push(q); else { keep(run, f.v); run = [] } }
        keep(run, f.v);
      }
      const W = '#F3F3ED', G = '#8C8D91', D = '#5c5d60', ns = 'vector-effect="non-scaling-stroke"';
      const vb = `viewBox="20 -690 ${VW} ${VH}" preserveAspectRatio="xMidYMid meet" role="img"`;
      const lab = `fill="${G}" font-family="${F}" style="font-size:calc(var(--u,1.6)*11px);letter-spacing:.12em"`;
      const num = n => `<tspan fill="#FFFFFF" font-weight="600">${n}</tspan>`;
      const relief = rel ? `<path d="${rel}" fill="none" stroke="#3a3a3a" stroke-width=".8" ${ns}/>` : '';
      pg.querySelector('.ad').innerHTML = `<svg ${vb} aria-label="Alternative 1: the grid, in the karyan">${relief}
<path d="${edge}" fill="#212121"/>
<path d="${now}" fill="none" stroke="${W}" stroke-width=".6" stroke-opacity=".8" ${ns}/>
<path d="${edge}" fill="none" stroke="${W}" stroke-width="1" ${ns}/>
<g ${lab}><text x="210" y="-636" dy="-.8em">${num(1)}<tspan dx=".7em">GRID</tspan></text><text x="640" y="200" text-anchor="middle" fill="${D}">CHABOU</text></g></svg>
<svg ${vb} aria-label="Alternative 2: homes in the Chabou, the karyan a park">
<defs><pattern id="altPark" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="6.5" cy="6.5" r="2.2" fill="${W}" fill-opacity=".5"/><circle cx="19.5" cy="19.5" r="2.2" fill="${W}" fill-opacity=".5"/></pattern>
<clipPath id="altSouth"><rect x="20" y="-150" width="${VW}" height="650"/></clipPath></defs>${relief}
${rel ? `<path d="${rel}" fill="none" stroke="${W}" stroke-width="1" stroke-opacity=".75" clip-path="url(#altSouth)" ${ns}/>` : ''}
<path d="${edge}" fill="#141414"/><path d="${edge}" fill="url(#altPark)"/>
<path d="${now}" fill="none" stroke="${W}" stroke-width=".6" stroke-opacity=".12" ${ns}/>
<path d="${edge}" fill="none" stroke="${G}" stroke-width="1" ${ns}/>
${lev ? `<g fill="${W}" font-family="Arial,sans-serif" text-anchor="middle" style="font-size:calc(var(--u,1.6)*9px);paint-order:stroke;stroke:#000;stroke-width:calc(var(--u,1.6)*5px)">${lev}</g>` : ''}
<g ${lab}><text x="210" y="-636" dy="-.8em">PARK</text>
<text x="640" y="200" text-anchor="middle">${num(2)}<tspan dx=".7em">CHABOU</tspan></text></g>
<g stroke="#A6A7AB" stroke-width="1" fill="none" ${ns}><path d="M980,464V470H1180V464M1080,466V470"/><path class="nd" d="M0,13V-13M-4,-5L0,-13L4,-5"/></g>
<g fill="${G}" font-family="Arial,sans-serif" text-anchor="middle" style="font-size:calc(var(--u,1.6)*10px)"><text x="980" y="470" dy="1.5em">0</text><text x="1080" y="470" dy="1.5em">100</text><text x="1180" y="470" dy="1.5em">200 m</text><text class="nn">N</text></g></svg>`;
      fit();
    }).catch(() => {});
  }
  /* the two sheets stand side by side where the window is wide, one above the other where it is tall;
     the words and marks of a drawing keep one size on the screen, whatever the window (the drawing is in metres) */
  function fit() {
    const ad = pg && pg.querySelector('.ad'); if (!ad || ad.hidden) return;
    const R = ad.getBoundingClientRect(); if (!R.width || !R.height) return;
    const cl = 'ad ' + (R.width / R.height > 1.25 ? 'c' : 'r'); if (ad.className !== cl) ad.className = cl;
    ad.querySelectorAll('svg').forEach(s => {
      const r = s.getBoundingClientRect(); if (!r.width || !r.height) return;
      const u = 1 / Math.min(r.width / VW, r.height / VH);   // metres of the drawing per screen pixel
      s.style.setProperty('--u', u.toFixed(3));
      const nd = s.querySelector('.nd'); if (!nd) return;
      nd.setAttribute('transform', `translate(945 452) rotate(33.3) scale(${u.toFixed(3)})`);
      const n = s.querySelector('.nn'); n.setAttribute('x', (945 + 20 * u * Math.sin(A)).toFixed(1)); n.setAttribute('y', (452 - 20 * u * Math.cos(A) + 3 * u).toFixed(1));
    });
  }
  function sheet() {
    const st = STEPS[I], ad = pg.querySelector('.ad'), ai = pg.querySelector('.ai'), ap = pg.querySelector('.ap');
    ad.hidden = !!st.img || !!st.pr; ai.hidden = !st.img; ap.hidden = !st.pr;
    /* a frame per point: empty, it waits for her sketch; under it the point and where it came from */
    if (st.pr) { ap.innerHTML = PR.map((p, i) => `<div class="pc"><div class="pf"${p[3] ? ` style="background:url(data/pr_${i + 1}.jpg?v=1) center/cover no-repeat"` : ''}></div><div class="pt" dir="auto"><b>${i + 1}</b>${L(p[0], p[1])}</div></div>`).join(''); return }
    if (st.img) { const k = st.img.join('|'); if (ai.dataset.k !== k) { ai.dataset.k = k; ai.className = 'ai' + (st.img.length > 1 ? ' g4' : ''); ai.innerHTML = st.img.map(s => `<img alt="" draggable="false" src="data/${s}">`).join('') } }
    else fit();
  }
  function nav() {
    pg.querySelector('nav').innerHTML = `<b>${L('البديلين', 'alternatives')}</b><button type="button" data-c="p">‹</button>`
      + STEPS.map((st, i) => `<button type="button" dir="auto" data-c="${i}"${i === I ? ' class="on"' : st.img || st.pr ? '' : ' class="no"'}>${L(st.n[0], st.n[1])}</button>`).join('')
      + `<button type="button" data-c="n">›</button><i></i><button type="button" data-c="x">${L('رجوع', 'back')} ✕</button>`;
    const o = pg.querySelector('nav .on'); if (o && innerWidth <= 700) o.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  function build() {
    pg = document.createElement('div'); pg.id = 'altPage'; pg.hidden = true;
    pg.innerHTML = '<div class="as"><div class="ad r"></div><div class="ai" hidden></div><div class="ap" hidden></div></div><nav></nav>'; document.body.appendChild(pg);
    pg.addEventListener('click', e => {
      const b = e.target.closest('button'); e.stopPropagation(); if (!b) return;
      const c = b.dataset.c; if (c === 'x') close(); else go(c === 'p' ? I - 1 : c === 'n' ? I + 1 : +c);
    });
    addEventListener('keydown', e => {
      if (!pg || pg.hidden) return; const k = e.key;
      if (k === 'Escape') close(); else if (k === 'ArrowRight' || k === 'PageDown') go(I + 1); else if (k === 'ArrowLeft' || k === 'PageUp') go(I - 1); else return;
      e.preventDefault(); e.stopImmediatePropagation();
    }, true);
    draw();
  }
  function go(i) { I = Math.max(0, Math.min(STEPS.length - 1, i)); sheet(); nav() }
  function open(i) { if (!pg) build(); try { window.SecMenu && SecMenu.close() } catch (e) { } pg.hidden = false; go(i || 0) }
  function close() { if (pg) pg.hidden = true }
  addEventListener('resize', () => { if (pg && !pg.hidden) fit() });

  /* the word in the header, after KARYAN; kept there if the header is rebuilt, and it follows the language */
  function word() {
    const seg = document.querySelector('#d17sec'); if (!seg) return;
    let b = seg.querySelector('[data-s=alt]');
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.dataset.s = 'alt'; seg.appendChild(b); b.addEventListener('click', e => { e.stopPropagation(); open(0) }) }
    const v = L('البديلين', 'ALTERNATIVES'); if (b.innerHTML !== v) b.innerHTML = v;
  }
  word(); setInterval(word, 1200);
  addEventListener('casa:lang', () => { word(); if (pg && !pg.hidden) { nav(); sheet() } });
  { const q = new URLSearchParams(location.search).get('alt'); if (q !== null) { const f = () => open((+q || 1) - 1); if (document.readyState === 'loading') addEventListener('DOMContentLoaded', f); else f() } }
  return { open, close, get on() { return !!pg && !pg.hidden } };
})();
