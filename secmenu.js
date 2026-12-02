'use strict';
/* secmenu.js (02.12.2026, her notes on the live site):
   - MAPPING and ER-RHAMNA open like the CITY menu: black text strips that come in one by one, each with one short line saying what
     that layer is. A press on the section still does what it did (Mapping = the whole map, Er-Rhamna = the flight + its archive bar);
     the menu opens with it.
   - The CITY menu keeps only the city: the film, the booklet and Demolition + risk leave it (they are Mapping; the data stays).
   - The three section words are black strips like the menu, not grey boxes side by side.
   - A small «tour» button: a few short steps that lead into the site; × or Esc leaves it.
   Only the existing buttons are pressed (mapping.js, archive.js, scales.js, film.js, booklet.js are not changed). */
window.SecMenu = (() => {
  const T = (ar, en, he) => { const l = window.Locale ? Locale.language : 'ar'; return l === 'ar' ? ar : l === 'he' ? (he || en) : en };
  const $ = s => document.querySelector(s), t = f => { try { f() } catch (e) {} };
  const shown = e => !!(e && !e.hidden && getComputedStyle(e).display !== 'none' && e.getClientRects().length);
  const press = s => { const b = $(s); if (b) { b.click(); return true } return false };
  // wait until a condition holds (the flight to Er-Rhamna, the bar), then act; never longer than 5 s
  const when = (ok, f, n = 50) => { if (ok()) f(); else if (n > 0) setTimeout(() => when(ok, f, n - 1), 100) };
  const bar = () => shown($('#archiveBar'));
  const inBar = s => () => when(bar, () => { const b = $('#archiveBar ' + s); if (b && !b.classList.contains('on')) b.click() });

  // built at each open, so the texts follow the language
  const lists = () => ({
    map: [
      [T('الكاريانات الممحوّة 2015–2026', 'The erased karyans, 2015–2026', 'הקריאנים שנמחקו, 2015–2026'),
       T('174 موقعًا بالأصفر على الخريطة. سنة من الشريط تحت تُظهر ما مُحي حتى تلك السنة.', '174 sites in yellow on the map. A year in the strip below shows what was gone by then.', '174 אתרים בצהוב. שנה ברצועה למטה מראה מה נמחק עד אז.'),
       () => {}],
      [T('الهدم والخطر', 'Demolition + risk', 'הריסה וסיכון'),
       T('كل موقع ممحو مع صورته قبل وبعد، والكاريانات المهدّدة بعد.', 'Every erased site with its before / after, and the karyans still at risk.', 'כל אתר שנמחק עם לפני / אחרי, והקריאנים שעדיין בסיכון.'),
       () => press('#chapterMenu [data-demolition]')],
      [T('كيف رسمنا', 'How we mapped', 'איך מיפינו'),
       T('صور الأقمار الصناعية من سبعة تواريخ، 229 مربعًا راجعناها واحدًا واحدًا.', 'Satellite pictures from seven dates; 229 squares checked one by one.', 'תצלומי לוויין משבעה מועדים; 229 ריבועים נבדקו אחד אחד.'),
       () => { const w = $('#d17map .how') || document.querySelector('.how'); if (w) w.click() }],
      [T('الكتيّب · ERASED', 'The booklet · ERASED', 'החוברת · ERASED'),
       T('تمرين 2.1 مطبوعًا: ستة فصول بسنوات الرصد.', 'Exercise 2.1 as print: six chapters by survey year.', 'תרגיל 2.1 בדפוס: שישה פרקים לפי שנות הסקר.'),
       () => t(() => Booklet.open())],
      [T('الفيلم · TWO CLOCKS', 'The film · TWO CLOCKS', 'הסרט · TWO CLOCKS'),
       T('ساعتان: ساعة الهدم وساعة الناس.', 'Two clocks: the clock of demolition and the clock of the people.', 'שני שעונים: שעון ההריסה ושעון האנשים.'),
       () => t(() => Film.open())]
    ],
    rh: [
      [T('لماذا الرحامنة', 'Why Er-Rhamna', 'למה ER-RHAMNA'),
       T('لماذا اخترنا هذا الكاريان من بين الـ 174.', 'Why this karyan, out of the 174.', 'למה הקריאן הזה, מתוך 174.'),
       inBar('.arWhy')],
      [T('الأرشيف الجوي', 'The aerial archive', 'הארכיון האווירי'),
       T('الكاريان في كل صورة جوية من 2015 إلى 2026، تحت رسمنا باليد. السهمان ← → يقلّبان السنوات.', 'The karyan in every aerial from 2015 to 2026, under our hand tracing. ← → step the years.', 'הקריאן בכל תצלום אוויר מ-2015 עד 2026, מתחת לשרטוט היד. ← → מדפדפים בשנים.'),
       () => when(bar, () => { const b = $('#archiveBar .arRuler [data-y]:last-child'); if (b) b.click() })],
      [T('مخطط الدولة', 'The State plan', 'תוכנית המדינה'),
       T('تصميم التهيئة الرسمي فوق الكاريان: ما يريده المخطط مكان البيوت.', 'The official plan d\'aménagement over the karyan: what the plan wants in place of the houses.', 'תוכנית ההסדרה הרשמית מעל הקריאן: מה התוכנית רוצה במקום הבתים.'),
       inBar('.arPlan:not(.arNotice):not(.arWhy)')],
      [T('إشعار الإخلاء', 'The eviction notice', 'צו הפינוי'),
       T('7.11.2026: «بلوك 10» يُخلى خلال 15 يومًا.', '7.11.2026: "block 10" to be cleared within 15 days.', '7.11.2026: "בלוק 10" יפונה תוך 15 יום.'),
       inBar('.arNotice')],
      [T('تشريح الكاريان', 'Anatomy of the karyan', 'האנטומיה של הקריאן'),
       T('الشمس والريح بين البيوت، على المجسّم، بمقياس 1:2000.', 'Sun and wind between the houses, on the model, at 1:2 000.', 'שמש ורוח בין הבתים, על המודל, ב-1:2000.'),
       () => press('#scaleLadder [data-k=karyan]')],
      [T('المجسّم الثلاثي', 'The 3D model', 'המודל התלת־ממדי'),
       T('الكاريان والمدينة حوله بالارتفاعات.', 'The karyan and the city around it, with heights.', 'הקריאן והעיר סביבו, עם גבהים.'),
       () => { const b = [...document.querySelectorAll('#scaleLadder button')].find(x => /3D/.test(x.textContent)); if (b) b.click() }]
    ]
  });

  const css = document.createElement('style');
  css.textContent = `
/* the three sections: black strips like the menu (her note 02.12: the black dropdown, not grey boxes side by side) */
body #d17sec{gap:0;align-items:flex-start;margin-inline-end:14px}
body #d17sec button{height:auto;background:#0A0A0A;border:0;margin:0;padding:3px 6px 4px;color:#8C8D91;font:700 15px/1.2 Arial,sans-serif;letter-spacing:.02em;box-shadow:none;position:relative}
html[lang=ar] body #d17sec button,html[lang=he] body #d17sec button{font:500 13px/1.55 'Noto Kufi Arabic',Tahoma,sans-serif}
body #d17sec button+button::before{content:'/';color:#3a3a38;position:absolute;inset-inline-start:-4px;font-weight:400}
body #d17sec button:hover{color:#F3F3ED}
body #d17sec button.on{color:#F3F3ED;background:#0A0A0A;box-shadow:none}
body #d17sec button.on::after{content:'';position:absolute;inset-inline:6px;bottom:0;height:2px;background:#FFC20E}
body #d17sec button.open{color:#FFC20E}
#toCover{align-self:flex-start;background:#0A0A0A;color:#F3F3ED;text-decoration:none;font:700 15px/1.2 Arial,sans-serif;letter-spacing:.06em;padding:3px 6px 4px;margin-inline-end:10px;white-space:nowrap}
#toCover:hover{color:#FFC20E}
body:not(.d17sections) #toCover{display:none}
.smX{position:absolute;top:6px;inset-inline-end:8px;z-index:5;width:28px;height:28px;padding:0;border:0;background:#0A0A0A;color:#F3F3ED;font:20px/1 Arial,sans-serif;cursor:pointer}
.smX:hover{color:#FFC20E}

#mapStrip .panel>.smX{position:sticky;float:inline-end;top:0;margin:-4px -4px 0 6px}
.smXfilm{position:fixed;top:24px;inset-inline-end:28px;background:transparent;font-size:26px;opacity:.7}
.smXfilm:hover{opacity:1}
/* no vertical scroll bars anywhere (her note 02.12): the panels still scroll with the wheel or a finger */
*{scrollbar-width:none}
*::-webkit-scrollbar{width:0;height:0;display:none}
/* the CITY menu keeps the city only */
#chapterMenu .menuHome>[data-film],#chapterMenu .menuHome>[data-book],#chapterMenu .menuHome>[data-demolition]{display:none!important}
/* the section menus */
#secMenu{position:fixed;z-index:60;display:flex;flex-direction:column;align-items:flex-start;max-width:340px}
html[dir=rtl] #secMenu{align-items:flex-end}
#secMenu[hidden]{display:none}
#secMenu button{display:block;background:#0A0A0A;color:#fff;border:0;margin:0;padding:3px 6px 4px;text-align:start;cursor:pointer;width:max-content;max-width:100%;
 animation:menuItemReveal .18s both;animation-delay:var(--d,0ms)}
#secMenu button b{display:flex;gap:6px;align-items:baseline;font:700 15px/1.2 Arial,sans-serif}
#secMenu button b small{font:9px 'Readex Pro',Arial;color:#8C8D91}
#secMenu button b em{font-style:normal;font-weight:400}
#secMenu button span{display:block;max-width:300px;font:12px/1.35 'Readex Pro',Arial,sans-serif;color:#a0a09a;margin-top:1px}
html[lang=ar] #secMenu button b,html[lang=he] #secMenu button b{font:500 13px/1.55 'Noto Kufi Arabic',Tahoma,sans-serif}
html[lang=ar] #secMenu button span,html[lang=he] #secMenu button span{font:11px/1.6 'Noto Kufi Arabic',Tahoma,sans-serif}
#secMenu button:hover b,#secMenu button:focus-visible b{color:#FFC20E}
/* the tour */
#tourBtn.navBtn{font:600 13px/1 'Readex Pro',Arial,sans-serif}
#tourBtn.navBtn:hover{color:#FFC20E}
#tourBox{position:fixed;z-index:62;max-width:290px;background:#0A0A0A;color:#F3F3ED;padding:10px 12px 9px;font:13px/1.45 'Readex Pro',Arial,sans-serif;box-shadow:0 0 0 1px #2e2e2e}
html[lang=ar] #tourBox,html[lang=he] #tourBox{font:12px/1.7 'Noto Kufi Arabic',Tahoma,sans-serif}
#tourBox[hidden]{display:none}
#tourBox b{display:block;color:#FFC20E;font-weight:700;margin-bottom:2px}
#tourBox .tf{display:flex;gap:10px;align-items:center;margin-top:8px;font-size:11px;color:#8C8D91}
#tourBox .tf button{background:none;border:0;color:#F3F3ED;cursor:pointer;padding:0;font:inherit}
#tourBox .tf button:hover{color:#FFC20E}
#tourBox .tx{position:absolute;top:4px;inset-inline-end:6px;background:none;border:0;color:#8C8D91;font:16px/1 Arial;cursor:pointer}
#tourBox .tx:hover{color:#F3F3ED}
.tourRing{outline:2px solid #FFC20E!important;outline-offset:2px}
`;
  document.head.appendChild(css);

  let menu = null, openK = null;
  function closeMenu() { if (menu) menu.hidden = true; openK = null; document.querySelectorAll('#d17sec .open').forEach(b => b.classList.remove('open')) }
  function openMenu(k, btn) {
    if (!menu) { menu = document.createElement('nav'); menu.id = 'secMenu'; document.body.appendChild(menu) }
    const items = lists()[k];
    menu.innerHTML = items.map((it, i) => `<button data-i="${i}" style="--d:${i * 85}ms"><b><small>0${i + 1}</small>${it[0]}<em>↗</em></b><span>${it[1]}</span></button>`).join('');
    menu.querySelectorAll('button').forEach(b => b.onclick = e => { e.stopPropagation(); const f = items[+b.dataset.i][2]; closeMenu(); t(f) });
    const r = btn.getBoundingClientRect(), rtl = document.documentElement.dir === 'rtl';
    const hb = $('#navBack'); menu.style.top = (Math.max(r.bottom, hb && hb.getClientRects().length ? hb.getBoundingClientRect().bottom : 0) + 4) + 'px';
    if (rtl) { menu.style.right = (innerWidth - r.right) + 'px'; menu.style.left = 'auto' } else { menu.style.left = r.left + 'px'; menu.style.right = 'auto' }
    menu.hidden = false; openK = k; btn.classList.add('open');
    // keep it on screen: shift back from the edge it would cross
    const m = menu.getBoundingClientRect();
    if (m.right > innerWidth - 12) { menu.style.left = Math.max(12, innerWidth - 12 - m.width) + 'px'; menu.style.right = 'auto' }
    if (m.left < 12) { menu.style.left = '12px'; menu.style.right = 'auto' }
  }
  // the section words: MAPPING and ER-RHAMNA do what they did, and their menu opens under them; CITY opens its own menu
  function hook() {
    const seg = $('#d17sec'); if (!seg) { setTimeout(hook, 600); return }
    for (const k of ['map', 'rh']) {
      const b = seg.querySelector(`[data-s=${k}]`); if (!b || b.dataset.sm) continue; b.dataset.sm = '1';
      b.addEventListener('click', () => {
        if (openK === k) { closeMenu(); return }
        closeMenu();
        // after the section's own action (the flight to Er-Rhamna moves the map, not the header)
        setTimeout(() => openMenu(k, b), 60);
      });
    }
    seg.querySelector('[data-s=city]')?.addEventListener('click', closeMenu);
    // the way back to the cover from any page: the name of the atlas, first in the line (the cover opens on every load)
    if (!$('#toCover')) {
      const c = document.createElement('a'); c.id = 'toCover'; c.href = location.pathname + location.search; c.textContent = 'CASA DNA'; c.setAttribute('data-no-translate', '');
      const ct = () => { const s = T('إلى الغلاف', 'To the cover', 'אל השער'); c.title = s; c.setAttribute('aria-label', 'CASA DNA · ' + s) }; ct();
      seg.parentNode.insertBefore(c, seg);
      document.addEventListener('click', e => { if (e.target.closest('#langMenu [data-lang],#language')) setTimeout(ct, 0) });
    }
  }
  hook();
  document.addEventListener('click', e => { if (menu && !menu.hidden && !e.target.closest('#secMenu,#d17sec')) closeMenu() }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu() });
  addEventListener('resize', closeMenu);

  /* the tour: a small «?» at the foot; short steps that point at the real thing on the page; × / Esc leave it */
  const STEPS = () => [
    ['#d17sec [data-s=map]', T('الرصد', 'Mapping', 'מיפוי'), T('ابدأ هنا: 174 كاريانًا مُحيت بين 2015 و2026. اضغط لترى ما فيه.', 'Start here: 174 karyans erased between 2015 and 2026. Press it to see what it holds.', 'התחילו כאן: 174 קריאנים נמחקו בין 2015 ל-2026.')],
    ['#d17sec [data-s=city]', T('المدينة', 'City', 'העיר'), T('سبع طبقات تقرأ الدار البيضاء: الكثافة، الشكل، المركز، المناخ، الناس، التاريخ، التجديد.', 'Seven layers that read Casablanca: density, form, centre, climate, people, history, renewal.', 'שבע שכבות שקוראות את קזבלנקה.')],
    ['#d17sec [data-s=rh]', T('الرحامنة', 'Er-Rhamna', 'ER-RHAMNA'), T('الكاريان الذي بدأ محوه: الأرشيف الجوي، مخطط الدولة، الإشعار، والتشريح.', 'The karyan whose erasing has begun: aerials, the State plan, the notice, its anatomy.', 'הקריאן שמחיקתו החלה.')],
    ['#scaleLadder', T('المقاييس', 'Scales', 'קני מידה'), T('من المدينة كلها إلى الكاريان، بضغطة.', 'From the whole city down to the karyan, in one press.', 'מהעיר כולה עד הקריאן, בלחיצה.')],
    ['#navBack', T('رجوع', 'Back', 'חזרה'), T('من أي مكان: يرجع للخريطة كلها. Esc يغلق أي نافذة.', 'From anywhere: back to the whole map. Esc closes any window.', 'מכל מקום: חזרה למפה כולה. Esc סוגר חלון.')]
  ];
  let tb = null, box = null, step = 0, ring = null;
  function tourEnd() { if (box) box.hidden = true; if (ring) ring.classList.remove('tourRing'); ring = null }
  function tourShow(i) {
    const S = STEPS().filter(s => shown($(s[0])));
    if (!S.length) return tourEnd();
    step = Math.max(0, Math.min(S.length - 1, i)); const [sel, h, p] = S[step], el = $(sel);
    if (ring) ring.classList.remove('tourRing'); ring = el; el.classList.add('tourRing');
    if (!box) { box = document.createElement('div'); box.id = 'tourBox'; box.setAttribute('role', 'dialog'); document.body.appendChild(box) }
    box.innerHTML = `<button class="tx" aria-label="close">×</button><b>${h}</b>${p}<div class="tf"><span dir="ltr">${step + 1} / ${S.length}</span>` +
      (step > 0 ? `<button data-g="-1">${T('السابق', 'back', 'הקודם')}</button>` : '') +
      (step < S.length - 1 ? `<button data-g="1">${T('التالي ←', 'next →', 'הבא ←')}</button>` : `<button data-g="x">${T('تمّ', 'done', 'סיום')}</button>`) + '</div>';
    box.hidden = false;
    box.querySelector('.tx').onclick = tourEnd;
    box.querySelectorAll('[data-g]').forEach(b => b.onclick = () => b.dataset.g === 'x' ? tourEnd() : tourShow(step + +b.dataset.g));
    const r = el.getBoundingClientRect(), bw = box.offsetWidth, bh = box.offsetHeight;
    let top = r.bottom + 10; if (top + bh > innerHeight - 10) top = r.top - bh - 10;
    let left = Math.min(innerWidth - bw - 10, Math.max(10, r.left + r.width / 2 - bw / 2));
    box.style.top = top + 'px'; box.style.left = left + 'px';
  }
  function tourBtn() {
    if (!document.body.classList.contains('d17sections')) { setTimeout(tourBtn, 800); return }
    tb = document.createElement('button'); tb.id = 'tourBtn'; tb.textContent = '?';
    const tt = () => { const s = T('جولة قصيرة في الموقع', 'A short tour of the site', 'סיור קצר באתר'); tb.title = s; tb.setAttribute('aria-label', s) }; tt();
    tb.onclick = () => { closeMenu(); tourShow(0) };
    // in the header, before the back arrow (a fixed corner button sat on the film at the foot)
    const back = $('#navBack'); if (back) { tb.className = 'navBtn'; back.before(tb) } else document.body.appendChild(tb);
    document.addEventListener('click', e => { if (e.target.closest('#langMenu [data-lang],#language')) setTimeout(() => { tt(); if (box && !box.hidden) tourShow(step) }, 0) });
  }
  tourBtn();

  /* an easy close on every page (her note 02.12): the windows that had none get one × in their corner.
     How we mapped (mapping.js .panel) · the film (film.js #gate, only a small «back» at its foot) */
  function closers() {
    const add = (host, f, cls) => { if (host && !host.querySelector(':scope>.smX')) { const x = document.createElement('button'); x.className = 'smX ' + (cls || ''); x.textContent = '×';
      x.setAttribute('aria-label', T('إغلاق', 'close', 'סגירה')); x.onclick = e => { e.stopPropagation(); t(f) }; host.appendChild(x) } };
    const how = $('#mapStrip .panel'); add(how, () => $('#mapStrip').classList.remove('open'));
    const g = $('#gate'); add(g, () => Film.close(), 'smXfilm');
  }
  setInterval(closers, 800);

  /* nothing over anything (her note 02.12): How we mapped stays under the District 17 corner (it grew up over it) */
  function clear() {
    const s = $('#mapStrip'), p = $('#mapStrip .panel'), c = $('#d17 svg');
    if (!s || !p || !s.classList.contains('open')) return;
    p.style.maxHeight = '';
    const cr = c && c.getClientRects().length ? c.getBoundingClientRect() : null, pr = p.getBoundingClientRect();
    if (cr && cr.bottom > pr.top && cr.left < pr.right && cr.right > pr.left) p.style.maxHeight = Math.max(160, pr.bottom - cr.bottom - 18) + 'px';
  }
  document.addEventListener('click', e => { if (e.target.closest('#mapStrip .how,#secMenu')) { setTimeout(clear, 80); setTimeout(clear, 700) } });
  addEventListener('resize', clear);
  addEventListener('keydown', e => { if (e.key === 'Escape') tourEnd() });
  return { open: openMenu, close: closeMenu, tour: () => tourShow(0) };
})();
