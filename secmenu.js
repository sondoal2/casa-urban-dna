'use strict';
/* secmenu.js (02.12.2026, her notes on the live site):
   - MAPPING and ER-RHAMNA open like the CITY menu: black text strips that come in one by one, each with one short line saying what
     that layer is. A press on the section still does what it did (Mapping = the whole map, Er-Rhamna = the flight + its archive bar);
     the menu opens with it.
   - The CITY menu keeps only the city: the film, the booklet and Demolition + risk leave it (they are Mapping; the data stays).
   - The three section words are black strips like the menu, not grey boxes side by side.
   - Every control in that one language (header, search, scales, archive years); full screen on the cover; back on the whole map = cover.
   - Search: one mark, a press opens a thin white line. The District 17 corner in three sizes.
   - Long texts without a box, and they leave when you press elsewhere. The archive shows one year; a press lets the others come up.
   - The tour: everything dark, the thing it speaks of lit, large words, it takes you there; × / Esc ends it.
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
  // 04.12: a 2D step leaves the model and the anatomy first; a flight to a sheet goes through Scales itself (the karyan button of the
  // scale strip is the anatomy's door, rhamna.js), and the search's dashed landing ring leaves once landed (plan2d.js draws the frames)
  const leave3d = () => { if (window.View3D && View3D.active && !window.WhyHere?.holds3d?.()) press('#go3d'); if (window.Rhamna && (Rhamna.on || Rhamna.on3d)) t(() => Rhamna.close()) };
  const flyTo = k => { leave3d(); if (window.Scales) Scales.go(k); setTimeout(() => t(() => Search.clear()), (k === 'casa' ? 1400 : 2200) + 250) };

  // the seven City layers, now inside CASA (her call 02.12: one line of levels, CITY is the city's own scale)
  const CITY = () => [
    ['density', T('الكثافة', 'Density', 'צפיפות')], ['morph', T('المورفولوجيا', 'Morphology', 'מורפולוגיה')],
    ['centre', T('مركز المدينة', 'City centre', 'מרכז העיר')], ['climate', T('المناخ', 'Climate', 'אקלים')],
    ['human', T('البعد الإنساني', 'Human dimension', 'הממד האנושי')], ['history', T('التطور التاريخي', 'Historical development', 'התפתחות היסטורית')],
    ['renewal', T('التجديد الحضري', 'Urban renewal', 'התחדשות עירונית')]];
  function cityGo(k) {
    if (k !== 'morph') { press(`#chapterMenu .menuHome>[data-ex13=${k}]`); return }
    t(() => Sections.closeAll('city'));
    const n = $('.headerActions .navigator'); if (!n || !n.classList.contains('open')) press('#currentChapter');
    setTimeout(() => press('#chapterMenu .menuHome>[data-submenu=morph]'), 80);
  }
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
       () => t(() => Film.open())],
    ],
    // her order (02.12): why, the karyan today, the aerials, the State plan, the notice, its anatomy; then (her call, same day)
    // the interests live inside the karyan, and the 3D model too, since the scale strip at the foot is gone
    /* 04.12 (2nd) her note: the four fabrics are not titles in this list; they come with the fabric layer in Morphology */
    city: CITY().map(([k, n]) => [n, '', () => cityGo(k)]),
    /* 05.12, her notes on the live site: «وين ال 3 دي؟ كل الحشو موجود الا المهم», then «مليان ازرار وكذا واحد ما يضيفوا معلومات جديدة»,
       then her order «شيل الحشو والتكرار». The list is her seven screens, one line each (it had one line per record: 11, then 12).
       A screen's other records are still reached with the arrows of the bar: nothing is deleted. Screen 6, the close-up, opens the
       3D drawing itself (drawn.js; see its step in RH), so the drawing has no line and no word of its own. */
    rh: (() => { const S = RH(), L = [], seen = {}, NAME = {
        3: [T('الكاريان · 1:2 000', 'The karyan · 1:2 000', 'הקריאן · 1:2 000'), T('اليوم، ما كان، ما تريده الدولة، وما يحدث الآن: أربع محطات بالأسهم.', 'Today, what was, what the State wants, what is happening now: four stops, with the arrows.', 'היום, מה היה, מה המדינה רוצה, מה קורה עכשיו: ארבע תחנות, עם החיצים.')],
        4: [T('المجسّم', 'The model', 'המודל'), T('الشمس والريح بين البيوت، ثم الدخول بينها.', 'Sun and wind between the houses, then the walk in.', 'שמש ורוח בין הבתים, ואז הכניסה ביניהם.')] };
      S.forEach((st, i) => { const n = st[3]; if (n === 1 || n === 2 || seen[n]) return;   /* 08.12 (2nd): the district is not a line either, it is the zoom-out of the karyan sheet */   /* 08.12 her call: «why here» is the title of the district sheet (whyhere.js), not a line of the list */ seen[n] = 1; const nm = NAME[n] || [st[0], st[1]]; L.push([nm[0], nm[1], () => rhGo(i)]) });
      /* 08.12 night, her call: the model is the karyan's own axo (no line); «المصالح» is a list inside the list, the investor and the residents a page each */
      /* 09.12, her call: before the Interests, the State's rules as a line of their own, and under it the concept (it opens on the GIF); party.js shows both */
      return [L[0],
        [T('قوانين الدولة', 'The State’s rules', 'חוקי המדינה'), T('المقترحان يبنيان داخلها.', 'Both schemes build inside them.', 'שתי ההצעות בונות בתוכם.'), () => window.Party && Party.rules()],
        [T('الفكرة', 'The concept', 'הרעיון'), T('الأرض، القياس، الدولة تأخذ، قواعدنا تنحت، الناس يرجعون، الأرضي يشتغل، الزمن.', 'The land, the measure, the State takes, our rules carve, people return, the ground floor works, time.', 'הקרקע, המידה, המדינה לוקחת, הכללים שלנו חוצבים, האנשים חוזרים, קומת הקרקע עובדת, זמן.'), () => window.Party && Party.concept()],
        [T('المصالح · 1:1 000', 'Interests · 1:1 000', 'אינטרסים · 1:1 000'), T('طرفان، لكل طرف صفحته: أكزو، بلان، سكشن، ثم 1:250.', 'Two parties, a page each: axo, plan, section, then 1:250.', 'שני צדדים, עמוד לכל צד: אקסונומטריה, תכנית, חתך, ואז 1:250.'), null, false, false, 'grp'],
        [T('المستثمر والدولة', 'The investor and the State', 'המשקיע והמדינה'), '', () => rhGo(8), false, true, 'kid'],
        [T('السكان', 'The residents', 'התושבים'), '', () => rhGo(9), false, true, 'kid'],
        L[L.length - 1]] })()
  });


  /* ---------- Er-Rhamna: the story in seven screens (her decisions 04.12.2026): one sentence per screen, the number = the screen;
     a screen can have several records (3 = the karyan: today, what was, what the State wants, what is happening now) ---------- */
  /* 08.12 night, her call: «المصالح» = two pages, the investor and the residents, each built like the karyan's sheet (party.js). They take the
     places of «who decides» (step 8) and of the close-up (step 9); the slider stays in the 3D bar, the 1:250 opens from inside each page. */
  const RH = () => { const S = RH0();
    S[8] = [T('المصالح · المستثمر والدولة · 1:1 000', 'Interests · the investor and the State · 1:1 000', 'אינטרסים · המשקיע והמדינה · 1:1 000'), T('ما تبنيه الدولة والمستثمر على المربع نفسه: أكزو، بلان، سكشن.', 'What the State and the investor build on the same square: axo, plan, section.', 'מה שהמדינה והמשקיע בונים על אותו ריבוע: אקסונומטריה, תכנית, חתך.'), S[8][2], 5];
    S[9] = [T('المصالح · السكان · 1:1 000', 'Interests · the residents · 1:1 000', 'אינטרסים · התושבים · 1:1 000'), T('القواعد التي يكبر بها الحي، داخل قانون الدولة: 2 146 أسرة من 2 998 تجد بيتًا في السنة الأولى.', 'The rules the neighbourhood grows by, inside the State\'s own law: 2,146 of 2,998 households get a home in year one.', 'הכללים שלפיהם השכונה גדלה, בתוך החוק של המדינה: 2,146 מתוך 2,998 משקי בית מקבלים בית בשנה הראשונה.'), S[9][2], 6];
    return S };
  const RH0 = () => [
    [T('لماذا هنا', 'Why here', 'למה כאן'),
     T('174 كاريانًا مُحيت في كازا منذ 2015. هذا، الرحامنة، يُمحى الآن: «بلوك 10» أخذ إشعارًا في 5.11.2026.', '174 karyans erased in Casablanca since 2015. This one, Er-Rhamna, is being erased now: "block 10" was served notice on 5.11.2026.', '174 קריאנים נמחקו בקזבלנקה מאז 2015. זה, ER-RHAMNA, נמחק עכשיו: "בלוק 10" קיבל צו ב-5.11.2026.'),
     () => rhState({ y: null, why: true }), 1],
    [T('المقاطعة · 1:10 000', 'The district · 1:10 000', 'המחוז · 1:10 000'),
     T('أين هو وما حوله: البولفار، محطات الباص والترام، المدارس، الجوامع، الأسواق. والجار طوما مُحي منذ 2018 وصار عمارات.', 'Where it is and what is around it: the boulevard, bus and tram stops, schools, mosques, markets. The neighbour, Thomas, was erased in 2018 and is blocks of flats now.', 'איפה הוא ומה סביבו: השדרה, תחנות אוטובוס וחשמלית, בתי ספר, מסגדים, שווקים. השכן, תומא, נמחק ב-2018.'),
     () => rhState({ y: null }, () => { sub = 'district'; paint(); flyTo('district') }), 2],
    [T('الكاريان اليوم · 1:2 000', 'The karyan today · 1:2 000', 'הקריאן היום · 1:2 000'),
     T('من الداخل ليس عشوائيًا: سبعة بلوكات، لكل بلوك ممثل. 6 جوامع دفع ثمنها الناس. 4 أسواق. ورشات وأزقة. رسمنا كل بيت باليد.', 'Inside it is not random: seven blocks, each with a representative. 6 mosques the people paid for. 4 markets. Workshops and alleys. We traced every house by hand.', 'מבפנים זה לא אקראי: שבעה בלוקים, לכל בלוק נציג. 6 מסגדים שהאנשים שילמו עליהם. 4 שווקים. סדנאות וסמטאות. שרטטנו כל בית ביד.'),
     () => rhState({ y: null }, () => { sub = null; paint(); flyTo('karyan') }), 3],
    [T('ما كان: الأرشيف الجوي', 'What was: the aerial archive', 'מה היה: הארכיון האווירי'),
     T('من 2013 إلى 2026، صورة بعد صورة: ما مُحي، وطوما أولًا.', 'From 2013 to 2026, picture after picture: what went, Thomas first.', 'מ-2013 עד 2026, תצלום אחר תצלום: מה נמחק, תומא ראשון.'),
     () => rhState({}, playYears), 3],
    [T('ما تريده الدولة: مخطط التهيئة', 'What the State wants: the plan', 'מה המדינה רוצה: התוכנית'),
     T('تصميم التهيئة الرسمي فوق البيوت: ما يريده المخطط مكانها. الضابطة (règlement) لم تُقرأ بعد، فكل «حدّ أقصى بالقانون» عندنا افتراض.', 'The official plan d\'aménagement over the houses: what the plan wants in their place. Its règlement is not read yet, so every "maximum under the law" of ours is an assumption.', 'תוכנית ההסדרה הרשמית מעל הבתים. התקנון עוד לא נקרא, אז כל "מקסימום לפי החוק" שלנו הוא הנחה.'),
     () => rhState({ y: null, plan: true }), 3],
    [T('ما يحدث الآن: بلوك 10', 'What is happening now: block 10', 'מה קורה עכשיו: בלוק 10'),
     T('7.11.2026: «بلوك 10» يُخلى خلال 15 يومًا.', '7.11.2026: "block 10" to be cleared within 15 days.', '7.11.2026: "בלוק 10" יפונה תוך 15 יום.'),
     () => rhState({ y: null, notice: true }), 3],
    [T('كيف يعيش: الشمس والريح', 'How it lives: sun and wind', 'איך הוא חי: שמש ורוח'),
     T('الشمس والريح بين البيوت، على المجسّم، بمقياس 1:2 000.', 'Sun and wind between the houses, on the model, at 1:2 000.', 'שמש ורוח בין הבתים, על המודל, ב-1:2 000.'),
     () => { stopYears(); press('#scaleLadder [data-k=karyan]') }, 4],
    [T('ادخل بين البيوت: المجسّم', 'Walk in: the model', 'להיכנס: המודל'),
     T('المجسّم ثلاثي الأبعاد. فيه السكشن الحر: نقطتان على البلان ويُرسم المقطع.', 'The 3D model. The free section is in it: two points on the plan and the cut is drawn.', 'המודל התלת-ממדי. בתוכו החתך החופשי: שתי נקודות על התוכנית והחתך נרשם.'),
     () => { stopYears(); if (window.Rhamna && (Rhamna.on || Rhamna.on3d)) t(() => Rhamna.close()); if (!(window.View3D && View3D.active)) press('#go3d') }, 4],   /* 05.12: coming from sun and wind the model is already open, and a second press of #go3d closed it */
    [T('من يقرّر؟ · 1:1 000', 'Who decides? · 1:1 000', 'מי מחליט? · 1:1 000'),
     T('ثلاثة أطراف: السكان، الدولة، المستثمر. ما قابلنا السكان؛ ما نقوله عنهم من مسح بيير 2016–17 (372 مقابلة).', 'Three parties: the residents, the State, the investor. We did not meet the residents; what we say about them is from Beier\'s survey of 2016-17 (372 interviews).', 'שלושה צדדים: התושבים, המדינה, המשקיע. לא פגשנו את התושבים; מה שאנחנו אומרים עליהם הוא מסקר באייר 2016–17 (372 ראיונות).'),
     () => { stopYears(); if (window.Rhamna && (Rhamna.on || Rhamna.on3d)) t(() => Rhamna.close()); if (!(window.View3D && View3D.active)) press('#go3d'); let n = 0; const mo = () => { const b = document.querySelector('[data-mo]'); if (b && window.View3D && View3D.active) { if (!b.classList.contains('on')) b.click() } else if (++n < 60) setTimeout(mo, 250) }; setTimeout(mo, 400) }, 5],   /* 06.12 her call «السلايد انمسح رجعه»: this screen is the slider again (05.12 it opened the drawing over it); the drawings are in the left drawer */
    [T('عن قرب · 1:250', 'Close up · 1:250', 'מקרוב · 1:250'),
     T('مكان واحد على البولفار: مدرسة وجامع وبيوت. القاعدة بحجم البيت.', 'One place on the boulevard: a school, a mosque and houses. The rule at the size of a house.', 'מקום אחד על השדרה: בית ספר, מסגד ובתים. הכלל בגודל של בית.'),
     () => { stopYears(); lv = 'rh'; sub = 's250'; paint(); flyTo('s250'); if (window.Drawer) Drawer.show('res_250') }, 6],   /* 05.12: the close-up is the 3D drawing (drawn.js); the place on the boulevard stays behind it, with its sheet */
    [T('السؤال', 'The question', 'השאלה'),
     T('هل يمكن للكاريان أن يتجدد بمكانه، ضمن القانون، والجيران مع بعض؟', 'Can the karyan renew in place, within the law, with the neighbours together?', 'האם הקריאן יכול להתחדש במקומו, בתוך החוק, עם השכנים יחד?'),
     () => { stopYears(); rhState({ y: null }, () => { sub = null; paint(); showQ() }) }, 7]
  ];
  // the last screen: the open question with the number that hurts (critique 04.12, point 10); numbers = interests3d.json (today 2 998 households
  // in the work square; our residents' scheme, year one: 2 146 housed, 852 without a place: 459 to the plan's road, 214 to the school)
  let qc = null;
  function hideQ() { if (qc) qc.hidden = true }
  function showQ() {
    if (!qc) { qc = document.createElement('aside'); qc.id = 'rhQ'; document.body.appendChild(qc) }
    qc.innerHTML = `<b>${T('هل يمكن للكاريان أن يتجدد بمكانه، ضمن القانون، والجيران مع بعض؟', 'Can the karyan renew in place, within the law, with the neighbours together?', 'האם הקריאן יכול להתחדש במקומו, בתוך החוק, עם השכנים יחד?')}</b>` +
      `<p>${T('حتى في أفضل مقترح عندنا، السكان في السنة الأولى داخل مربع العمل: 2 146 أسرة من 2 998 تجد بيتًا، و<em>852</em> بلا مكان؛ 459 منها بسبب طريق المخطط، و214 بسبب المدرسة.', 'Even in our best scheme, the residents in year one inside the work square: 2,146 of 2,998 households get a home, and <em>852</em> have no place; 459 of them because of the plan\'s road, 214 because of the school.', 'גם בהצעה הטובה ביותר שלנו, התושבים בשנה הראשונה בריבוע העבודה: 2,146 מ-2,998 משקי בית מקבלים בית, ו-<em>852</em> בלי מקום; 459 מהם בגלל הכביש של התוכנית, 214 בגלל בית הספר.')}</p>` +
      `<p class="qs">${T('حسابنا على رسمنا، بمعطيات مسح بيير 2019 (4.1 فرد للأسرة). لم نقابل السكان.', 'Our count on our own drawing, with the figures of Beier\'s 2019 survey (4.1 persons per household). We did not meet the residents.', 'הספירה שלנו על השרטוט שלנו, עם נתוני סקר באייר 2019 (4.1 נפשות למשק בית). לא פגשנו את התושבים.')}</p>` +
      `<button class="smX" aria-label="close">×</button>`;
    qc.querySelector('.smX').onclick = hideQ;
    qc.hidden = false;
  }
  let rhStep = null, yT = null;
  function stopYears() { clearTimeout(yT); yT = null }
  // the archive bar to a state: year (null = the map), plan / notice / why on or off, the tracing on. The year first.
  function rhState(o, then) {
    stopYears(); leave3d();
    const go = () => when(bar, () => {
      const B = q => $('#archiveBar ' + q);
      if ('y' in o) { const b = B(`.arRuler [data-y="${o.y === null ? 'map' : o.y}"]`); if (b && !b.classList.contains('on')) b.click() }
      const tog = (q, v) => { const b = B(q); if (b && b.classList.contains('on') !== !!v) b.click() };
      tog('.arPlan:not(.arNotice):not(.arWhy)', o.plan); tog('.arNotice', o.notice); tog('.arWhy', o.why);
      const tr = B('.arTr input'); if (tr && !tr.checked) { tr.checked = true; tr.dispatchEvent(new Event('change', { bubbles: true })) }
      if (then) then();
    });
    // from the anatomy or the model: back over Er-Rhamna first
    if (!bar()) { const b = $('#d17sec [data-s=rh]'); if (b) { b.click(); setTimeout(closeMenu, 120) } }
    go();
  }
  function playYears() {
    const ys = [...document.querySelectorAll('#archiveBar .arRuler [data-y]')].map(b => b.dataset.y).filter(y => y !== 'map');
    let i = 0; const next = () => { const b = $(`#archiveBar .arRuler [data-y="${ys[i]}"]`); if (b) b.click(); i++; if (i < ys.length) yT = setTimeout(next, 1800); else yT = null };
    next();
  }
  function rhGo(i) {
    const S = RH(); if (i < 0 || i >= S.length) return;
    rhStep = i; sub = null; lv = 'rh'; hideQ();
    if ((i === 8 || i === 9) && window.Party) { stopYears(); if (window.Rhamna && (Rhamna.on || Rhamna.on3d)) t(() => Rhamna.close()); t(() => Party.open(i === 8 ? 'inv' : 'res')) } else t(S[i][2]);
    drawNext();
  }
  let nx = null;
  function drawNext() {
    if (!nx) { nx = document.createElement('div'); nx.id = 'rhNext'; document.body.appendChild(nx) }
    if (rhStep === null) { nx.hidden = true; hideQ(); return }
    const S = RH(), n = S.length, last = rhStep === n - 1, rtl = document.documentElement.dir === 'rtl', num = S[rhStep][3] || rhStep + 1;
    // 04.12 her order «اللوحات بدون المقاطعة»: at the karyan levels the step's drawn sheet hangs behind «اللوحة» (sheets.js)
    const STEP_LEVEL = { 2: 'karyan', 3: 'karyan', 4: 'karyan', 5: 'karyan', 8: 's1000', 9: 's250' }, sk = null && window.Sheets && STEP_LEVEL[rhStep];   /* 08.12 (3rd) her call: the word «the sheets» leaves the strip (sheets.js stays) */
    const pos = rhStep <= 5 ? 1 : rhStep === 8 ? 2 : rhStep === 9 ? 3 : rhStep === 10 ? 4 : Math.max(1, num - 2);   /* 08.12 night: the model is the karyan's axo, not a stop of its own; four stops */
    nx.innerHTML = `<span class="rn" dir="ltr">${pos} / 4</span>${rhStep === 2 ? '' : `<b>${S[rhStep][0]}</b>`}<span class="rs">${S[rhStep][1]}</span>` +
      (sk ? `<button class="rsheet" data-sheet="${sk}" type="button">${sk === 'karyan' ? T('اللوحات', 'the sheets', 'הגיליונות') : T('اللوحة', 'the sheet', 'הגיליון')}</button>` : '') +
      (rhStep > 2 ? `<button data-g="-1" aria-label="${T('السابق', 'back', 'הקודם')}">${rtl ? '→' : '←'}</button>` : '') +
      (last ? '' : `<button data-g="1" class="nn" aria-label="${T('التالي', 'next', 'הבא')}">${rtl ? '←' : '→'}</button>`) +
      `<button data-g="x" aria-label="${T('إغلاق', 'close', 'סגירה')}">×</button>`;
    nx.querySelectorAll('[data-g]').forEach(b => b.onclick = e => { e.stopPropagation(); const g = b.dataset.g; if (g === 'x') { rhStep = null; stopYears(); drawNext() } else { let j = rhStep + +g; while (j === 3 || j === 6 || j === 7) j += +g;   /* 08.12 (3rd) her call: the aerial archive is not a stop of the walk any more */ rhGo(j) } });
    nx.hidden = false; placeNext();
  }
  function placeNext() {
    if (!nx || nx.hidden) return; const w = $('#d17sec [data-s=rh]'); if (!w) return;
    if (!nx.offsetWidth) { setTimeout(placeNext, 300); return }   /* 08.12 (3rd): placed while the menu still hid it, the strip was squeezed against the screen's edge */
    const r = w.getBoundingClientRect(), rtl = document.documentElement.dir === 'rtl';
    nx.style.top = (r.bottom + 4) + 'px';
    if (rtl) { nx.style.left = 'auto'; nx.style.right = Math.max(12, innerWidth - r.right) + 'px' } else { nx.style.right = 'auto'; nx.style.left = '12px'; nx.style.left = Math.max(12, Math.min(r.left, innerWidth - nx.offsetWidth - 12)) + 'px' }
  }
  addEventListener('resize', placeNext);
  // leaving for MAPPING or CITY ends the walk; your own press on a year stops the playing
  document.addEventListener('click', e => {
    if (!e.isTrusted) return;
    if (e.target.closest('#d17sec [data-s=map],#d17sec [data-s=city]')) { rhStep = null; stopYears(); drawNext() }
    if (e.target.closest('#archiveBar .arRuler')) stopYears();
    /* 08.12 her call: the first press on KARYAN opens on the district, the karyan inside it */
    if (e.target.closest('#d17sec [data-s=rh]') && rhStep === null) setTimeout(() => { if (rhStep === null) { closeMenu(); rhGo(2) } }, 650);   /* 08.12 (2nd): straight onto the karyan, no flight out and in */
  }, true);

  const css = document.createElement('style');
  css.textContent = `
/* ONE LANGUAGE FOR EVERY CONTROL (her notes 02.12): the black strips of the CITY menu, tight around the word, coming in one by one */
@keyframes smIn{from{opacity:0;transform:translateY(9px)}to{opacity:1;transform:none}}
body #d17sec{gap:0;align-items:flex-start;margin-inline-end:10px}
body #d17sec>button,body .headerActions>.navBtn,body .headerActions>#language{height:auto;width:auto;min-width:0;background:#0A0A0A;border:0;border-radius:0;margin:0;padding:3px 6px 4px;color:#8C8D91;
 font:700 15px/1.2 Arial,sans-serif;letter-spacing:.02em;box-shadow:none;position:relative;opacity:1;align-self:flex-start}
html[lang=ar] body #d17sec>button,html[lang=he] body #d17sec>button{font:500 13px/1.55 'Noto Kufi Arabic',Tahoma,sans-serif}
body .headerActions>.navBtn svg{width:13px;height:13px;display:block;margin:2px 0}
body .headerActions>.navBtn:hover,body .headerActions>#language:hover,body #d17sec>button:hover{color:#F3F3ED}
body .headerActions>#language{color:#F3F3ED}
body.d17sections .headerActions>*{animation:smIn .18s both}
body.d17sections .headerActions>:nth-child(2){animation-delay:85ms}body.d17sections .headerActions>:nth-child(3){animation-delay:170ms}
body.d17sections .headerActions>:nth-child(4){animation-delay:255ms}body.d17sections .headerActions>:nth-child(5){animation-delay:340ms}
body.d17sections .headerActions>:nth-child(6){animation-delay:425ms}body.d17sections .headerActions>:nth-child(7){animation-delay:510ms}
body.d17sections .headerActions>:nth-child(8){animation-delay:595ms}body.d17sections .headerActions>:nth-child(9){animation-delay:680ms}
.headerActions{align-items:flex-start;gap:2px}
body #d17sec>button+button::before{content:'/';color:#3a3a38;position:absolute;inset-inline-start:-4px;font-weight:400}
body #d17sec>button.on{color:#F3F3ED;background:#0A0A0A;box-shadow:none}
body #d17sec>button.on::after{content:'';position:absolute;inset-inline:6px;bottom:0;height:2px;background:#F3F3ED}
body #d17sec>button.open{color:#F3F3ED}
/* 04.12.2026 her yes (note 5): no black box per word, no yellow in the header (yellow = the argument only); the active word white, the rest grey;
   the back arrow stands before the levels; ? and the language small and grey */
body #d17sec>button,body #d17sec>button.on{background:transparent;text-shadow:0 0 6px #000,0 0 2px #000}
body .headerActions>.navBtn,body .headerActions>#language{background:transparent;color:#8C8D91;font-size:12px}
body .headerActions>#language{color:#8C8D91}
.headerActions>#searchBox{order:0}.headerActions>#navBack{order:1}.headerActions>#d17sec{order:2}.headerActions>*{order:3}
/* full screen lives on the cover (her call), not in the header */
#navFull{display:none!important}
#coverFull{margin-top:10px}
/* search: one quiet mark; a press opens a thin white line in a light hand */
#searchBox{display:flex;align-items:center;align-self:flex-start;background:transparent!important;border:0!important;box-shadow:none!important}
#searchBox .smFind{background:#0A0A0A;border:0;color:#8C8D91;padding:4px 6px;cursor:pointer;display:block}
#searchBox .smFind:hover,#searchBox.smOpen .smFind{color:#F3F3ED}
#searchBox .smFind svg{width:14px;height:14px;display:block;stroke:currentColor;fill:none;stroke-width:1.4}
#searchBox #placeSearch{width:0;opacity:0;padding:0;border:0;border-bottom:1px solid #F3F3ED;background:transparent!important;color:#F3F3ED;
 font:300 15px/1.4 'Readex Pro',Arial,sans-serif;outline:0;box-shadow:none;transition:width .25s,opacity .2s;height:24px;border-radius:0}
html[lang=ar] #searchBox #placeSearch,html[lang=he] #searchBox #placeSearch{font:300 13px/1.6 'Noto Kufi Arabic',Tahoma,sans-serif}
#searchBox.smOpen #placeSearch{width:220px;opacity:1;margin-inline:6px}
#searchBox #placeSearch::placeholder{color:#a0a09a;font-weight:300}
/* the District 17 corner in three sizes */
body.d17corner #d17 svg{transform:scale(var(--d17k,1));transform-origin:0 0;transition:transform .25s}
#d17size{position:fixed;z-index:40;display:flex;gap:2px;align-items:flex-end}
#d17size[hidden]{display:none}
#d17size button{background:#0A0A0A;border:0;padding:4px 5px;cursor:pointer;display:flex;align-items:flex-end}
#d17size button i{display:block;background:#8C8D91;width:3px}
#d17size button:hover i{background:#F3F3ED}#d17size button.on i{background:#FFC20E}
/* the scales strip: no ground; the ratio shows only beside the scale chosen */
#scaleLadder{gap:4px}
#scaleLadder button,#scaleLadder #go3d{background:transparent!important;border:0!important;padding:3px 4px;text-shadow:0 0 4px #000,0 0 2px #000;flex-direction:row;align-items:baseline;gap:5px}
#scaleLadder button small{display:none}
#scaleLadder button.on small{display:inline;color:#FFC20E}
#scaleLadder button b{font-weight:500}
#scaleLadder button.on b{color:#fff;font-weight:700}
/* the CITY menu keeps the city only */
#chapterMenu .menuHome>[data-film],#chapterMenu .menuHome>[data-book],#chapterMenu .menuHome>[data-demolition]{display:none!important}
/* long texts (why Er-Rhamna, the notice, how we mapped): no grey box, the words on the map; the numbering and the heads stay */
#noticeCard,#mapStrip .panel{background:transparent!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;
 text-shadow:0 0 6px #000,0 0 3px #000,0 0 1px #000}
#noticeCard *,#mapStrip .panel *{background-color:transparent!important}
.smX{position:absolute;top:6px;inset-inline-end:8px;z-index:5;width:28px;height:28px;padding:0;border:0;background:transparent;color:#F3F3ED;font:22px/1 Arial,sans-serif;cursor:pointer;text-shadow:0 0 4px #000}
.smX:hover{color:#FFC20E}
#mapStrip .panel>.smX{position:sticky;float:inline-end;top:0;margin:-4px -4px 0 6px}
.smXfilm{position:fixed;top:24px;inset-inline-end:28px;font-size:26px;opacity:.7}
.smXfilm:hover{opacity:1}
/* Er-Rhamna archive: no ground, and one year shown; a press on it lets the years come up one by one */
#archiveBar{background:transparent!important;border:0!important;box-shadow:none!important}
#archiveBar>*{background-color:#0A0A0A}
#archiveBar .arRuler{position:relative;background:transparent!important}
#archiveBar .arRuler:not(.smOpen)>button:not(.on){display:none}
#archiveBar .arRuler:not(.smOpen)>button.on::after{content:' ▴';color:#8C8D91}
#archiveBar .arRuler.smOpen{display:flex;flex-direction:column-reverse;position:absolute;bottom:0;z-index:3}
#archiveBar .arRuler.smOpen>button{background:#0A0A0A;animation:smIn .18s both}
/* the archive bar keeps the year and the hand tracing only: the State plan, the notice and why are in the ER-RHAMNA menu */
#archiveBar .arPlan{display:none!important}
#archiveBar button,#archiveBar label,#archiveBar .arT{border:0!important;border-radius:0!important;background:#0A0A0A!important;color:#F3F3ED;padding:3px 7px 4px}
#archiveBar .arT{color:#8C8D91}
/* CITY: one line under each layer, its own question */
#chapterMenu .menuHome>button{flex-wrap:wrap}
/* the small «1.3 · CITY ID» label sat on the search mark */
#chapterMenu .menuHome>.menuLabel{display:none}
#chapterMenu .menuHome>button .smQ{display:none}
#chapterMenu .menuHome>button:is(:hover,:focus-visible) .smQ{flex-basis:100%;display:block;white-space:normal;width:260px;font:400 12px/1.35 'Readex Pro',Arial,sans-serif;color:#a0a09a;text-align:start;margin-top:1px}
html[lang=ar] #chapterMenu .menuHome>button .smQ,html[lang=he] #chapterMenu .menuHome>button .smQ{font:400 11px/1.6 'Noto Kufi Arabic',Tahoma,sans-serif}
/* no vertical scroll bars anywhere: the panels still scroll with the wheel or a finger */
*{scrollbar-width:none}
*::-webkit-scrollbar{width:0;height:0;display:none}
/* Er-Rhamna, one step after the other: one black strip under the word */
#rhNext{position:fixed;z-index:59;display:flex;align-items:stretch;gap:0}
#rhNext[hidden]{display:none}
#rhNext>*{background:#0A0A0A;color:#F3F3ED;border:0;padding:3px 7px 4px;font:700 14px/1.3 Arial,sans-serif;animation:smIn .18s both}
html[lang=ar] #rhNext>*,html[lang=he] #rhNext>*{font:500 12.5px/1.6 'Noto Kufi Arabic',Tahoma,sans-serif}
#rhNext .rn{color:#8C8D91;font:400 11px/1.9 'Readex Pro',Arial,sans-serif}
#rhNext b{color:#FFC20E}
#rhNext button{cursor:pointer;color:#a0a09a}
#rhNext button.nn{color:#F3F3ED}
#rhNext button:hover{color:#FFC20E}
body:has(#secMenu:not([hidden])) #rhNext{display:none}
/* 04.12 the story: the sentence of the screen beside its word; the last screen's question, large, on the map */
#rhNext .rs{color:#C9CACD;font:400 11.5px/1.6 'Readex Pro','Noto Kufi Arabic',Tahoma,sans-serif;max-width:min(560px,58vw);white-space:normal;align-self:center}
html[lang=ar] #rhNext .rs,html[lang=he] #rhNext .rs{font:400 11px/1.7 'Noto Kufi Arabic',Tahoma,sans-serif}
#rhQ{position:fixed;z-index:58;left:50%;bottom:18vh;transform:translateX(-50%);width:min(640px,calc(100vw - 48px));color:#F3F3ED;padding:14px 40px 14px 18px;
 text-shadow:0 0 8px #000,0 0 4px #000,0 0 2px #000;font:400 14px/1.7 'Readex Pro','Noto Kufi Arabic',Tahoma,sans-serif}
html[dir=rtl] #rhQ{padding:14px 18px 14px 40px}
#rhQ[hidden]{display:none}
#rhQ b{display:block;font:300 28px/1.3 'Readex Pro','Noto Kufi Arabic',Tahoma,sans-serif;margin-bottom:12px}
html[lang=ar] #rhQ b,html[lang=he] #rhQ b{font:400 24px/1.6 'Noto Kufi Arabic',Tahoma,sans-serif}
#rhQ p{margin:0 0 6px}#rhQ em{font-style:normal;color:#FFC20E;font-weight:700}
#rhQ .qs{color:#A6A7AB;font-size:12px}
/* the section menus */
#secMenu{position:fixed;z-index:60;display:flex;flex-direction:column;align-items:flex-start;max-width:340px}
html[dir=rtl] #secMenu{align-items:flex-end}
#secMenu[hidden]{display:none}
/* exactly the CITY menu (her screenshots 02.12): tight black strips, number, word, arrow; the line only on pointing */
#secMenu button{display:block;background:#0A0A0A;color:#fff;border:0;border-radius:0;margin:0;padding:2px 4px;text-align:start;cursor:pointer;width:max-content;max-width:100%;
 box-shadow:none;text-shadow:none;animation:smIn .18s both;animation-delay:var(--d,0ms)}
#secMenu button b{display:flex;gap:6px;align-items:baseline;font:700 16px/1.2 Arial,sans-serif;letter-spacing:0}
#secMenu button b small{font:9px 'Readex Pro',Arial;color:#aaa}
#secMenu button b em{font-style:normal;font-weight:400;font-family:Arial,sans-serif}
#secMenu button span{display:none}
#secMenu button:is(:hover,:focus-visible) span{display:block;white-space:normal;width:260px;font:400 12px/1.35 'Readex Pro',Arial,sans-serif;color:#a0a09a;margin-top:1px}
html[lang=ar] #secMenu button b,html[lang=he] #secMenu button b{font:500 13px/1.55 'Noto Kufi Arabic',Tahoma,sans-serif}
html[lang=ar] #secMenu button:is(:hover,:focus-visible) span,html[lang=he] #secMenu button:is(:hover,:focus-visible) span{font:400 11px/1.6 'Noto Kufi Arabic',Tahoma,sans-serif}
#secMenu button:hover b,#secMenu button:focus-visible b{color:#FFC20E}
/* the tour: everything dark, the thing it speaks of lit, the words large on the dark (no card) */
#tourLit{position:fixed;z-index:9000;pointer-events:none;box-shadow:0 0 0 200vmax rgba(5,5,5,.82);outline:1px solid #FFC20E;outline-offset:3px;transition:all .35s}
#tourLit[hidden],#tourText[hidden]{display:none}
#tourText{position:fixed;z-index:9001;max-width:min(620px,80vw);color:#F3F3ED;font:300 30px/1.3 'Readex Pro',Arial,sans-serif}
html[lang=ar] #tourText,html[lang=he] #tourText{font:300 25px/1.7 'Noto Kufi Arabic',Tahoma,sans-serif}
#tourText small{display:block;font:700 12px/1 'Readex Pro',Arial,sans-serif;letter-spacing:.12em;color:#FFC20E;margin-bottom:12px}
#tourText .tg{display:flex;gap:26px;align-items:baseline;margin-top:22px}
#tourText .tg button{background:none;border:0;padding:0;color:#F3F3ED;cursor:pointer;font:400 20px/1 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif}
#tourText .tg button.nx{font-weight:700}
#tourText .tg button:hover{color:#FFC20E}
#tourText .tg button.sk{color:#8C8D91;font-size:15px}
`;
  document.head.appendChild(css);

  /* ---------- the section menus ---------- */
  let menu = null, openK = null;
  function closeMenu() { if (menu) menu.hidden = true; openK = null; document.querySelectorAll('#d17sec .open').forEach(b => b.classList.remove('open')) }
  addEventListener("casa:lang", () => { if (openK && menu && !menu.hidden) { const b = document.querySelector("#d17sec .open"); if (b) { const k = openK; openMenu(k, b) } } }); /* 04.12.2026: the open list follows a language switch */
  function openMenu(k, btn) {
    if (!menu) { menu = document.createElement('nav'); menu.id = 'secMenu'; document.body.appendChild(menu) }
    const items = lists()[k];
    menu.innerHTML = items.map((it, i) => `<button data-i="${i}" class="${it[3] ? 'smGap' : ''}${it[4] ? ' smSub' : ''}${it[5] ? ' sm_' + it[5] : ''}"${it[5] === 'kid' ? ' hidden' : ''} style="--d:${i * 85}ms"><b><small>${it[4] ? '' : String(items.slice(0, i + 1).filter(x => !x[4]).length).padStart(2, "0")}</small>${it[0]}<em>${it[5] === 'grp' ? '▾' : '↗'}</em></b><span>${it[1]}</span></button>`).join('');
    menu.querySelectorAll('button').forEach(b => b.onclick = e => { e.stopPropagation(); const it = items[+b.dataset.i]; if (it[5] === 'grp') { const kids = menu.querySelectorAll('.sm_kid'), sh = kids[0] && kids[0].hidden; kids.forEach(k => k.hidden = !sh); return } closeMenu(); t(it[2]) });
    if (menu.parentNode !== document.body) document.body.appendChild(menu);
    document.querySelectorAll('#d17sec .open').forEach(b => b.classList.remove('open'));
    menu.hidden = false; openK = k; place(k, btn);
  }
  function place(k, btn) {
    const r = btn.getBoundingClientRect(), rtl = document.documentElement.dir === 'rtl';
    menu.style.top = (r.bottom + 4) + 'px';
    if (rtl) { menu.style.right = (innerWidth - r.right) + 'px'; menu.style.left = 'auto' } else { menu.style.left = r.left + 'px'; menu.style.right = 'auto' }
    btn.classList.add('open');
    const m = menu.getBoundingClientRect();
    if (m.right > innerWidth - 12) { menu.style.left = Math.max(12, innerWidth - 12 - m.width) + 'px'; menu.style.right = 'auto' }
    if (m.left < 12) { menu.style.left = '12px'; menu.style.right = 'auto' }
  }
  function hook() {
    const seg = $('#d17sec'); if (!seg) { setTimeout(hook, 600); return }
    // 02.12 her call: MAPPING has no list any more, it is only the way back to the map (everything else is already on the screen)
    seg.addEventListener('click', e => { if (e.target.closest('[data-s=map]')) { closeMenu(); lv = 'map'; sub = null; paint(); if (window.View3D && View3D.active) press('#go3d') } }, true);
    for (const k of ['rh']) {
      const b = seg.querySelector(`[data-s=${k}]`); if (!b || b.dataset.sm) continue; b.dataset.sm = '1';
      b.dataset.sk = k;
    }
    // 02.12 her note (11 not done): the menu falls in tick-tick at once, like CITY. The words open first;
    // the section's own work (the map loading, ~0.7 s) runs two frames later, so it cannot freeze the stagger
    seg.addEventListener('click', e => {
      if (e.smPass) return;
      const out3d = () => { if (window.View3D && View3D.active) press('#go3d') };
      const c = e.target.closest('[data-s=city]');
      if (c) {
        e.stopImmediatePropagation(); e.preventDefault();
        if (openK === 'city') { closeMenu(); return }
        closeMenu(); out3d(); if ($('.headerActions .navigator.open')) press('#currentChapter');
        rhStep = null; stopYears(); drawNext(); lv = 'city'; sub = null; paint(); t(() => Sections.closeAll('city'));
        openMenu('city', c); return;
      }
      const b = e.target.closest('[data-sk]'); if (!b) return;
      const k = b.dataset.sk; lv = k; sub = null; paint(); if (k === 'map') out3d();
      if (openK === k) { closeMenu(); return }
      e.stopImmediatePropagation(); e.preventDefault();
      if (k === 'map') { rhStep = null; stopYears(); drawNext() }
      closeMenu(); openMenu(k, b);
      requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => {
        const ev = new MouseEvent('click', { bubbles: true, cancelable: true }); ev.smPass = true; b.dispatchEvent(ev);
        if (openK === k) setTimeout(() => openK === k && place(k, b), 0);
      }, 30)));
    }, true);
    findMark(); corner(); paint(); setInterval(paint, 500);
  }
  document.addEventListener('click', e => { if (e.isTrusted && menu && !menu.hidden && !e.target.closest('#secMenu,#d17sec')) closeMenu() }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu() });
  addEventListener('resize', closeMenu);

  /* ---------- back: in a window it closes it; on the whole map it goes to the cover ---------- */
  document.addEventListener('click', e => {
    if (!e.isTrusted || !e.target.closest('#navBack')) return;   // mapping.js presses it from code on MAPPING: only a real press goes to the cover
    const atBase = document.body.classList.contains('d17map') && !$('#archiveBar:not([hidden])') && !(window.Ex13 && (typeof Ex13.active === 'function' ? Ex13.active() : Ex13.active));
    if (atBase) { e.preventDefault(); e.stopImmediatePropagation(); location.href = location.pathname + location.search }
  }, true);

  /* ---------- full screen on the cover ---------- */
  function coverFull() {
    const r = $('#welcomeMore'); if (!r) return; if ($('#coverFull')) return;
    const b = document.createElement('button'); b.id = 'coverFull'; b.type = 'button';
    const cs = getComputedStyle(r); for (const k of ['font', 'color', 'background', 'border', 'padding', 'letterSpacing', 'textTransform', 'cursor']) b.style[k] = cs[k];
    b.style.display = 'block';
    const lab = () => { b.textContent = document.fullscreenElement ? T('الخروج من ملء الشاشة', 'leave full screen', 'יציאה ממסך מלא') : T('ملء الشاشة', 'full screen', 'מסך מלא') };
    lab(); document.addEventListener('fullscreenchange', lab);
    b.onclick = e => { e.stopPropagation(); if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.() };
    r.after(b);
    document.addEventListener('click', e => { if (e.target.closest('#langMenu [data-lang],#language')) setTimeout(lab, 0) });
  }
  coverFull(); setTimeout(coverFull, 1500);

  /* ---------- search: a mark, then a thin line ---------- */
  function findMark() {
    const box = $('#searchBox'), inp = $('#placeSearch'); if (!box || !inp || box.querySelector('.smFind')) return;
    const b = document.createElement('button'); b.className = 'smFind'; b.type = 'button';
    b.innerHTML = '<svg viewBox="0 0 16 16"><circle cx="6.8" cy="6.8" r="4.6"/><path d="m10.3 10.3 4 4"/></svg>';
    const lab = () => { const s = T('ابحث', 'search', 'חיפוש'); b.title = s; b.setAttribute('aria-label', s); inp.placeholder = T('اكتب', 'type', 'הקלידו') }; lab();
    box.insertBefore(b, inp);
    b.onclick = e => { e.stopPropagation(); const o = box.classList.toggle('smOpen'); if (o) inp.focus(); else inp.blur() };
    inp.addEventListener('blur', () => setTimeout(() => { if (!inp.value && !box.contains(document.activeElement)) box.classList.remove('smOpen') }, 200));
    document.addEventListener('click', e => { if (e.target.closest('#langMenu [data-lang],#language')) setTimeout(lab, 50) });
  }

  /* ---------- the District 17 corner: three sizes ---------- */
  const SIZES = [.75, 1, 1.4];
  let kz = 1; try { kz = Math.max(0, Math.min(2, +(localStorage.getItem('casa-d17-size') ?? 1))) } catch {}
  let sz = null;
  function corner() {
    if (sz) return;
    sz = document.createElement('div'); sz.id = 'd17size'; sz.hidden = true;
    sz.innerHTML = [0, 1, 2].map(i => `<button data-z="${i}"><i style="height:${6 + i * 4}px"></i></button>`).join('');
    document.body.appendChild(sz);
    const set = i => { kz = i; document.documentElement.style.setProperty('--d17k', SIZES[i]); sz.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.z === i)); try { localStorage.setItem('casa-d17-size', i) } catch {} };
    sz.querySelectorAll('button').forEach(b => { b.onclick = e => { e.stopPropagation(); set(+b.dataset.z); setTimeout(place, 280) }; b.title = T('حجم الشعار', 'size of the mark', 'גודל הסמל') });
    set(kz);
    const place = () => {
      const c = $('#d17 svg'), on = document.body.classList.contains('d17map') && c && c.getClientRects().length;
      sz.hidden = !on; if (!on) return;
      const r = c.getBoundingClientRect(); sz.style.left = (r.left) + 'px'; sz.style.top = (r.bottom + 6) + 'px';
    };
    setInterval(place, 500);
  }

  /* ---------- texts leave when you press elsewhere ---------- */
  document.addEventListener('click', e => {
    if (!e.isTrusted) return;
    const tg = e.target;
    const nc = $('#noticeCard');
    const opening = tg.closest('#archiveBar .arRuler:not(.smOpen)>button.on');   // the press that only opens the year list
    if (nc && !nc.hidden && !opening && !tg.closest('#noticeCard,.arWhy,.arNotice,#secMenu')) { const on = $('#archiveBar .arWhy.on,#archiveBar .arNotice.on'); if (on) on.click(); else nc.hidden = true }
    const ms = $('#mapStrip');
    if (ms && ms.classList.contains('open') && !tg.closest('#mapStrip .panel,#mapStrip .how,#secMenu')) ms.classList.remove('open');
  }, true);
  // a press on the map itself (the map takes pointer events, not always clicks)
  addEventListener('pointerdown', e => { if (e.target.tagName === 'CANVAS') { const ms = $('#mapStrip'); if (ms) ms.classList.remove('open'); const on = $('#archiveBar .arWhy.on,#archiveBar .arNotice.on'); if (on) on.click() } }, true);

  /* ---------- the archive years: one shown, the rest on a press ---------- */
  document.addEventListener('click', e => {
    if (!e.isTrusted) return;
    const b = e.target.closest('#archiveBar .arRuler>button'); if (!b) { const o = $('#archiveBar .arRuler.smOpen'); if (o && !e.target.closest('#archiveBar .arRuler')) o.classList.remove('smOpen'); return }
    const ru = b.parentElement;
    if (!ru.classList.contains('smOpen')) { e.preventDefault(); e.stopImmediatePropagation(); ru.classList.add('smOpen'); [...ru.children].forEach((x, i) => x.style.animationDelay = (i * 50) + 'ms') }
  }, true);

  /* ---------- the levels: CASA 1:40 000 · SIDI MOUMEN 1:10 000 · ER-RHAMNA 1:2 000 ---------- */
  let lv = null, sub = null;
  function paint() {
    const seg = $('#d17sec'); if (!seg) return;
    if (!lv) lv = seg.querySelector('[data-s=rh].on') ? 'rh' : 'map';
    const L = { map: [T('الرصد', 'MAPPING', 'מיפוי'), '1:40 000'], city: [T('كازا', 'CASA', 'קזבלנקה'), '1:40 000'],
      rh: [T('الكاريان', 'KARYAN', 'הקריאן'), sub === 's1000' ? '1:1 000' : sub === 's250' ? '1:250' : sub === 'district' ? '1:10 000' : '1:2 000'] };
    for (const [k, [w, sc]] of Object.entries(L)) {
      const b = seg.querySelector(`[data-s=${k}]`); if (!b) continue;
      const h = `${w}<small dir="ltr">${sc}</small>`; if (b.innerHTML !== h) b.innerHTML = h;
      b.classList.toggle('smOn', k === lv);
    }
    let o = 2; for (const k of ['map', 'city', 'rh']) { const b = seg.querySelector(`[data-s=${k}]`); if (!b) continue; const v = k === lv ? 0 : (o += 2) - 2; if (b.style.order !== String(v)) b.style.order = v }
    if (menu && !menu.hidden && openK) { const ob = seg.querySelector(`[data-s=${openK}]`); if (ob) menu.style.order = (+ob.style.order || 0) + 1 }
    const a = seg.querySelector('.smOn'); if (a) { const w = Math.ceil(a.getBoundingClientRect().width) + 'px'; if (w !== '0px' && seg.style.width !== w) seg.style.width = w }
  }
  /* ---------- the Morphology submenu says City, not Explore ---------- */
  setInterval(() => { const s = $('#chapterMenu .menuBack span'); const v = T('المدينة', 'City', 'העיר'); if (s && s.textContent !== v) s.textContent = v }, 700);

  /* ---------- the tour: dark, one thing lit, large words, it takes you there ---------- */
  const STEPS = () => [
    { sel: ['#d17sec [data-s=map]', '#mapStrip .how'], go: () => { closeMenu(); $('#d17sec [data-s=map]').click() }, wait: 1500,
      h: T('الرصد', 'MAPPING', 'מיפוי'), p: T('174 كاريانًا مُحيت بين 2015 و2026.', '174 karyans erased between 2015 and 2026.', '174 קריאנים נמחקו בין 2015 ל-2026.') },
    { sel: ['#d17sec [data-s=city]', '#secMenu'], go: () => { if (openK !== 'city') $('#d17sec [data-s=city]').click() },
      h: T('كازا', 'CASA', 'קזבלנקה'), p: T('سبع طبقات تقرأ المدينة.', 'Seven layers that read the city.', 'שבע שכבות שקוראות את העיר.') },
    { sel: ['#d17sec [data-s=rh]', '#secMenu'], go: () => { const b = $('#d17sec [data-s=rh]'); if (openK !== 'rh') b.click() }, wait: 2600,
      h: T('الكاريان', 'KARYAN', 'הקריאן'), p: T('الرحامنة، خطوة بعد خطوة.', 'Er-Rhamna, step after step.', 'הקריאן, צעד אחר צעד.') },
    { sel: ['#navBack'], go: closeMenu,
      h: T('رجوع', 'BACK', 'חזרה'), p: T('يغلق أي نافذة، أو يرجع للغلاف.', 'Closes any window, or back to the cover.', 'סוגר כל חלון, או חזרה לשער.') }
  ];
  let lit = null, txt = null, step = 0, tT = null;
  function tourEnd() { if (lit) lit.hidden = true; if (txt) txt.hidden = true; clearTimeout(tT); closeMenu() }
  function rectOf(sels) {
    let r = null; for (const s of sels) { const e = $(s); if (!e || !shown(e)) continue; const q = e.getBoundingClientRect(); if (!q.width) continue;
      r = r ? { l: Math.min(r.l, q.left), t: Math.min(r.t, q.top), r: Math.max(r.r, q.right), b: Math.max(r.b, q.bottom) } : { l: q.left, t: q.top, r: q.right, b: q.bottom } }
    return r;
  }
  function tourShow(i) {
    const S = STEPS(); step = Math.max(0, Math.min(S.length - 1, i)); const st = S[step];
    if (!lit) { lit = document.createElement('div'); lit.id = 'tourLit'; document.body.appendChild(lit); txt = document.createElement('div'); txt.id = 'tourText'; txt.setAttribute('role', 'dialog'); document.body.appendChild(txt) }
    t(st.go);
    clearTimeout(tT);
    tT = setTimeout(() => {
      const r = rectOf(st.sel) || { l: innerWidth / 2, t: innerHeight / 2, r: innerWidth / 2, b: innerHeight / 2 };
      Object.assign(lit.style, { left: (r.l - 6) + 'px', top: (r.t - 6) + 'px', width: (r.r - r.l + 12) + 'px', height: (r.b - r.t + 12) + 'px' }); lit.hidden = false;
      const last = step === S.length - 1;
      txt.innerHTML = `<small>${st.h} · <span dir="ltr">${step + 1}/${S.length}</span></small>${st.p}<div class="tg">` +
        (last ? `<button class="nx" data-g="x">${T('ابدأ', 'begin', 'התחילו')}</button>` : `<button class="nx" data-g="1">${T('التالي ←', 'next →', 'הבא ←')}</button>`) +
        (step > 0 ? `<button data-g="-1">${T('السابق', 'back', 'הקודם')}</button>` : '') + `<button class="sk" data-g="x">${T('× إنهاء الجولة', '× end the tour', '× סיום')}</button></div>`;
      txt.hidden = false;
      txt.querySelectorAll('[data-g]').forEach(b => b.onclick = e => { e.stopPropagation(); b.dataset.g === 'x' ? tourEnd() : tourShow(step + +b.dataset.g) });
      // the words in the dark half: under the lit thing if there is room, else to its side
      const tw = txt.offsetWidth, th = txt.offsetHeight;
      let top = r.b + 40, left = Math.min(innerWidth - tw - 40, Math.max(40, (r.l + r.r) / 2 - tw / 2));
      if (top + th > innerHeight - 30) { top = Math.max(30, r.t - th - 40); }
      if (top < r.b && top + th > r.t) { top = Math.max(30, innerHeight / 2 - th / 2); left = r.l > innerWidth / 2 ? Math.max(40, r.l - tw - 50) : Math.min(innerWidth - tw - 40, r.r + 50) }
      txt.style.top = top + 'px'; txt.style.left = left + 'px';
    }, st.wait || 450);
  }
  let tb = null;
  function tourBtn() {
    if (!document.body.classList.contains('d17sections')) { setTimeout(tourBtn, 800); return }
    tb = document.createElement('button'); tb.id = 'tourBtn'; tb.textContent = '?';
    const tt = () => { const s = T('جولة قصيرة في الموقع', 'A short tour of the site', 'סיור קצר באתר'); tb.title = s; tb.setAttribute('aria-label', s) }; tt();
    tb.onclick = e => { e.stopPropagation(); closeMenu(); tourShow(0) };
    const back = $('#navBack'); if (back) { tb.className = 'navBtn'; back.before(tb) } else document.body.appendChild(tb);
    document.addEventListener('click', e => { if (e.target.closest('#langMenu [data-lang],#language')) setTimeout(() => { tt(); if (txt && !txt.hidden) tourShow(step) }, 60) });
  }
  tourBtn();
  addEventListener('keydown', e => { if (!txt || txt.hidden) return; if (e.key === 'Escape') tourEnd(); else if (e.key === 'ArrowRight' || e.key === 'Enter') tourShow(step + (document.documentElement.dir === 'rtl' && e.key === 'ArrowRight' ? -1 : 1)); else if (e.key === 'ArrowLeft') tourShow(step + (document.documentElement.dir === 'rtl' ? 1 : -1)) }, true);

  /* ---------- an easy close: × where there was none ---------- */
  function closers() {
    const add = (host, f, cls) => { if (host && !host.querySelector(':scope>.smX')) { const x = document.createElement('button'); x.className = 'smX ' + (cls || ''); x.textContent = '×';
      x.setAttribute('aria-label', T('إغلاق', 'close', 'סגירה')); x.onclick = e => { e.stopPropagation(); t(f) }; host.appendChild(x) } };
    add($('#mapStrip .panel'), () => $('#mapStrip').classList.remove('open'));
    add($('#gate'), () => Film.close(), 'smXfilm');
  }
  setInterval(closers, 800);

  /* ---------- nothing over anything: How we mapped stays under the corner ---------- */
  function clear() {
    const s = $('#mapStrip'), p = $('#mapStrip .panel'), c = $('#d17 svg');
    if (!s || !p || !s.classList.contains('open')) return;
    p.style.maxHeight = '';
    const cr = c && c.getClientRects().length ? c.getBoundingClientRect() : null, pr = p.getBoundingClientRect();
    const zb = $('#d17size'); const lim = zb && !zb.hidden ? zb.getBoundingClientRect().bottom : cr ? cr.bottom : 0;
    if (cr && lim > pr.top && cr.left < pr.right && cr.right > pr.left) p.style.maxHeight = Math.max(160, pr.bottom - lim - 18) + 'px';
  }
  document.addEventListener('click', e => { if (e.target.closest('#mapStrip .how,#secMenu')) { setTimeout(clear, 80); setTimeout(clear, 700) } });
  addEventListener('resize', clear);
  const CQ = {
    density: ['أين المدينة كثيفة — بالناس أم بالبناء؟', 'Where is the city dense — in people or in buildings?'],
    morph: ['مِمّ صُنعت المدينة، وأين يتبدّل منطقها؟', 'What is the city made of, and where does its logic change?'],
    centre: ['أين القلب — وهل هو واحد؟', 'Where is the heart — and is there only one?'],
    climate: ['أين الحرّ وأين أقل — وبكم درجة؟', 'Where is it hot, where less — and by how much?'],
    human: ['أين الناس فعلًا — أين يشترون ويلتقون؟', 'Where are people actually — buying, meeting?'],
    history: ['كيف نمت المدينة، ومن خطّطها، وبأي لغة معمارية؟', 'How did the city grow, who planned it, and in which architectural language?'],
    renewal: ['أين تُعاد كتابة المدينة اليوم، ومن يقرر، ولمن؟', 'Where is the city being rewritten today, who decides, and for whom?']
  };
  setInterval(() => {
    for (const [k, q] of Object.entries(CQ)) {
      const b = $(k === 'morph' ? '#chapterMenu .menuHome>[data-submenu=morph]' : `#chapterMenu .menuHome>[data-ex13=${k}]`); if (!b) continue;
      let sp = b.querySelector('.smQ'); if (!sp) { sp = document.createElement('span'); sp.className = 'smQ'; sp.setAttribute('data-no-translate', ''); b.appendChild(sp) }
      const v = T(q[0], q[1], q[1]); if (sp.textContent !== v) sp.textContent = v;
    }
  }, 700);
  hook();   // last: it uses the corner and search parts declared above
  // a press on a sheet's yellow square (plan2d.js) is the same as its step in the walk
  const LEVEL_STEP = { district: 1, karyan: 2, s1000: 8, s250: 9 };
  function goLevel(k) { const i = LEVEL_STEP[k]; if (i === undefined) return false; lv = 'rh'; rhGo(i); return true }
  return { open: openMenu, close: closeMenu, tour: () => tourShow(0), get openK() { return openK }, paint: () => paint(), goLevel, get level() { return lv }, get sub() { return sub }, get step() { return rhStep } };
})();

/* 02.12 her call: no grey caption under the menu items (MAPPING, ER-RHAMNA, CITY) */
(()=>{const c=document.createElement('style');c.textContent='#secMenu button span,#secMenu button:is(:hover,:focus-visible) span,#chapterMenu .menuHome>button .smQ,#chapterMenu .menuHome>button:is(:hover,:focus-visible) .smQ{display:none!important}';document.head.appendChild(c)})();
/* 02.12 her call: the CITY stagger, the first three steps in by 9 / 18 / 27 px, the rest flush */
(()=>{const c=document.createElement('style');c.textContent='#secMenu button:nth-child(1){margin-inline-start:9px}#secMenu button:nth-child(2){margin-inline-start:18px}#secMenu button:nth-child(3){margin-inline-start:27px}';document.head.appendChild(c)})();
/* 02.12 her note (11): CITY also lifts the whole list 7 px while the lines come in, one after the other */
(()=>{const c=document.createElement('style');c.textContent='#secMenu:not([hidden]){animation:smBox .17s both}@keyframes smBox{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}#rhNext:not([hidden]){animation:smBox .17s both}';document.head.appendChild(c)})();

/* 02.12 her call: one line of levels at the top (CASA / SIDI MOUMEN / ER-RHAMNA), nothing at the foot left; few words, the explanation only in the card */
(()=>{const c=document.createElement('style');c.textContent=`
body #d17sec>button.on::after{display:none}
body #d17sec>button.on{color:#8C8D91}
body #d17sec>button.smOn{color:#F3F3ED}
body #d17sec>button.smOn::after{content:'';display:block;position:absolute;inset-inline:6px;bottom:0;height:2px;background:#F3F3ED}
body #d17sec>button small{display:none;font:400 9px/1 'Readex Pro',Arial,sans-serif;color:#FFC20E;margin-inline-start:6px;letter-spacing:0}
body #d17sec>button.smOn small{display:none}/* 04.12.2026 her yes (note 5): the scale lives in the map ruler, not in the header */
#secMenu button.smGap{margin-top:12px}
#scaleLadder{display:none!important}
#mapStrip .num small,#coord{display:none!important}
`;document.head.appendChild(c)})();
/* 02.12 her call: the levels one under the other. Only the level you are in shows; pointing drops the others down (like the first Explore), leaving folds them.
   The words of the header get air between them. The long texts (why / notice) leave the drawing for the side, over a soft dark edge, no box. */
(()=>{const c=document.createElement('style');c.textContent=`
body .headerActions{gap:12px!important}
body #d17sec{flex-direction:column;align-items:stretch;align-self:flex-start;height:27px;overflow:visible;margin-inline-end:4px}
body #d17sec>button{display:none;order:1;text-align:start}
body #d17sec>button.smOn{display:block;order:0}
body #d17sec>button+button::before{display:none}
body #d17sec.smDrop>button{display:block}
body #d17sec.smDrop>button:not(.smOn){animation:smIn .18s both}
body #d17sec>button:nth-child(2):not(.smOn){animation-delay:85ms!important}body #d17sec>button:nth-child(3):not(.smOn){animation-delay:170ms!important}
@media (hover:none){body #d17sec>button{display:block}body #d17sec{height:auto}}
#noticeCard{position:fixed!important;left:auto!important;right:28px!important;top:118px!important;bottom:auto!important;transform:none!important;width:min(380px,32vw)!important;max-height:calc(100vh - 210px)!important;overflow:auto!important;z-index:30}
html[dir=rtl] #noticeCard{right:auto!important;left:28px!important}
body:has(#noticeCard:not([hidden]))::after{content:'';display:block!important;opacity:1!important;mix-blend-mode:normal!important;background-size:auto!important;position:fixed;top:0;bottom:0;right:0;left:auto;width:min(470px,40vw);background:linear-gradient(to left,rgba(12,12,12,.94) 62%,rgba(12,12,12,0));z-index:29;pointer-events:none}
html[dir=rtl] body:has(#noticeCard:not([hidden]))::after{right:auto;left:0;background:linear-gradient(to right,rgba(12,12,12,.94) 62%,rgba(12,12,12,0))}
`;document.head.appendChild(c);
const go=()=>{const s=document.getElementById('d17sec');if(!s){setTimeout(go,600);return}
 // 02.12 her choice: three words side by side again; nothing on hover, a press opens the list
};go()})();

/* 02.12 «مش سلس»: titles + list in one column; the column keeps the width of the title you are in and grows toward the screen's inside */
(()=>{const c=document.createElement('style');c.textContent=`
body #d17sec{align-items:flex-end}
body #d17sec>button{width:max-content;align-self:flex-end!important}
body #d17sec>#secMenu{position:static!important;margin:3px 0 7px;max-width:none;z-index:auto}
body #d17sec #secMenu button{height:auto;letter-spacing:0;font-weight:inherit;margin-inline-start:0;border:0}
body #d17sec #secMenu button:nth-child(1){margin-inline-start:9px}body #d17sec #secMenu button:nth-child(2){margin-inline-start:18px}body #d17sec #secMenu button:nth-child(3){margin-inline-start:27px}
body #d17sec #secMenu button.smGap{margin-top:12px}
body:has(#d17sec.smDrop) #rhNext{visibility:hidden}
`;document.head.appendChild(c)})();
/* 02.12 her note: black, not grey: the other titles in white too */
(()=>{const c=document.createElement('style');c.textContent='body #d17sec>button{color:#F3F3ED!important;background:#0A0A0A!important}body #d17sec>button:hover{color:#FFC20E!important}';document.head.appendChild(c)})();

/* 02.12 her choice «3 جنب بعض»: MAPPING / CASA / KARYAN side by side, black; a press opens the list under the word */
(()=>{const c=document.createElement('style');c.textContent=`
body #d17sec{flex-direction:row!important;height:auto!important;width:auto!important;align-items:flex-start!important}
body #d17sec>button{display:block!important;order:0!important;color:#F3F3ED!important;background:#0A0A0A!important}
body #d17sec>button.smOn,body #d17sec>button.open{color:#F3F3ED!important}
body #d17sec>button:hover{color:#FFC20E!important}
body #d17sec>button+button::before{display:block!important}
`;document.head.appendChild(c)})();

/* 02.12 her call: "How we mapped" is a small tab «اشرح» under the years, black like the header */
(()=>{const c=document.createElement('style');c.textContent=`
#mapStrip .how{background:#0A0A0A!important;color:#F3F3ED!important;border:0!important;border-radius:0!important;padding:3px 8px 4px!important;text-decoration:none!important;font:700 12px/1.3 Arial,sans-serif!important;letter-spacing:.04em}
html[lang=ar] #mapStrip .how,html[lang=he] #mapStrip .how{font:500 12px/1.6 'Noto Kufi Arabic',Tahoma,sans-serif!important}
#mapStrip .how:hover{color:#FFC20E!important}
`;document.head.appendChild(c);
setInterval(()=>{const h=document.querySelector('#mapStrip .how');if(!h)return;const l=window.Locale?Locale.language:'ar',v=l==='ar'?'اشرح':l==='he'?'הסבר':'EXPLAIN';if(h.textContent!==v)h.textContent=v},600)})();

/* 02.12 her note «والكارد مو لغتنا البصرية»: the karyan card (change-scan window) in our language. Black, no grey panel, no border,
   white words, yellow only for what is erased or switched on. Fewer words: the question, the hint, the summary that repeats the strip
   and the "how we mapped" fold go (the «اشرح» tab carries it). What stays: the site, its numbers, before / after, Compare. */
(()=>{const W='section.win[data-id="changeScan"]',c=document.createElement('style');c.textContent=`
${W}{background:#0A0A0A!important;border:0!important;border-radius:0!important;box-shadow:0 20px 48px rgba(0,0,0,.6)!important;color:#F3F3ED!important}
${W} .winbar{background:#0A0A0A!important;border:0!important;box-shadow:none!important}
${W} .wintitle,${W} .wintitle *{color:#F3F3ED!important;font:700 11px/1.2 Arial,sans-serif!important;letter-spacing:.1em}
${W} .wincontrols button{color:#F3F3ED!important;background:none!important;border:0!important}
${W} .wincontrols button:hover{color:#FFC20E!important}
${W} .winbody{background:#0A0A0A!important;color:#F3F3ED!important}
${W} .winbody>.lead,${W} .winbody>p.tiny,${W} .winbody>.card:not(:has(.evidencePair)),${W} .winbody>details.howMapped,${W} .winbody>[data-v4-toggle]{display:none!important}
${W} .menuGrid{background:none!important;border:0!important;padding:0!important;margin:0 0 10px!important;display:flex!important;gap:16px!important}
${W} button.action{background:none!important;color:#F3F3ED!important;border:0!important;border-bottom:1px solid #F3F3ED!important;border-radius:0!important;box-shadow:none!important;
 padding:2px 0 3px!important;min-height:0!important;font:700 12px/1.3 Arial,sans-serif!important;letter-spacing:.03em;cursor:pointer}
${W} button.action[aria-pressed=true]{color:#FFC20E!important;border-bottom-color:#FFC20E!important}
${W} button.action:hover{color:#FFC20E!important;border-bottom-color:#FFC20E!important}
${W} .card{background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;padding:0!important;margin:0!important}
${W} .card p.tiny{color:#b9b8b2!important;font-size:11.5px!important;line-height:1.6!important}
${W} .card p.tiny b{color:#F3F3ED!important}
${W} .card p.tiny:first-child b:last-of-type{color:#FFC20E!important}
${W} .card button.action{border-bottom:0!important;padding:0!important;margin-inline-start:12px!important;font-size:12px!important}
${W} .card p.tiny:first-child{display:flow-root!important}
${W} .wintitle small{margin:0 8px!important;opacity:.6}
${W} .wintitle{unicode-bidi:isolate}
${W} .evidencePair figure{background:none!important;border:0!important;margin:0!important}
${W} .evidencePair figcaption{color:#F3F3ED!important;font:700 11px/1.4 Arial,sans-serif!important;letter-spacing:.03em}
${W} .evidencePair canvas{border:0!important;border-radius:0!important;background:#161616!important}
html[lang=ar] ${W} button.action,html[lang=ar] ${W} .evidencePair figcaption,html[lang=he] ${W} button.action{font:600 12px/1.6 'Noto Kufi Arabic',Tahoma,sans-serif!important;letter-spacing:0}
`;document.head.appendChild(c)})();
/* 02.12 the «اشرح» text: the same black ground as the karyan card (no grey box), so the words don't fight the map */
(()=>{const c=document.createElement('style');c.textContent=`#mapStrip .panel{background:#0A0A0A!important;padding:20px 22px!important;box-shadow:0 20px 48px rgba(0,0,0,.6)!important;text-shadow:none!important}`;document.head.appendChild(c)})();

/* 04.12.2026 her yes to the header critique (note 5), overrides the 02.12 white-on-black: no box per word, the active word white, the rest grey, no yellow */
(()=>{const c=document.createElement('style');c.textContent=`
body #d17sec>button{color:#8C8D91!important;background:transparent!important;text-shadow:0 0 6px #000,0 0 2px #000}
body #d17sec>button.smOn,body #d17sec>button.open,body #d17sec>button:hover{color:#F3F3ED!important}
body #d17sec>button.smOn::after{background:#F3F3ED!important}
`;document.head.appendChild(c)})();

/* 04.12.2026 her call: a second full-screen button, icon only, in the map's lower right corner, after the cover (the cover keeps its own) */
(()=>{const T=(a,e,h)=>Locale.language==='ar'?a:Locale.language==='he'?h:e;
 const b=document.createElement('button');b.id='mapFull';b.type='button';
 const ic=on=>on?'<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M6 1v5H1M10 1v5h5M6 15v-5H1M10 15v-5h5"/></svg>':'<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1 6V1h5M15 6V1h-5M1 10v5h5M15 10v5h-5"/></svg>';
 const set=()=>{const on=!!document.fullscreenElement;b.innerHTML=ic(on);b.title=b.ariaLabel=on?T('الخروج من ملء الشاشة','leave full screen','יציאה ממסך מלא'):T('ملء الشاشة','full screen','מסך מלא')};
 b.onclick=e=>{e.stopPropagation();if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.()};
 document.addEventListener('fullscreenchange',set);addEventListener('casa:lang',set);set();document.body.appendChild(b);
 const c=document.createElement('style');c.textContent=`#mapFull{position:fixed;right:14px;bottom:96px;z-index:6;width:30px;height:30px;display:none;place-items:center;padding:0;background:transparent;border:0;color:#B0B0AD;cursor:pointer;filter:drop-shadow(0 0 3px #000)}
#mapFull:hover{color:#F3F3ED}body.d17away #mapFull,body.d17map #mapFull{display:grid}`;document.head.appendChild(c)})();

/* 04.12.2026 her note: the drop-down lists and the language menu in the same language as the new header: no box per line, no stagger, grey words
   with a soft shadow, white on hover / current, no yellow */
(()=>{const c=document.createElement('style');c.textContent=`
body #secMenu button,body #secMenu button b{background:transparent!important;box-shadow:none!important}
body #secMenu button{margin-inline-start:0!important;padding:2px 6px!important}
body #secMenu button b{color:#B0B0AD!important;font-weight:500!important;text-shadow:0 0 6px #000,0 0 2px #000}
body #secMenu button b small{color:#6E6E6A!important}
body #secMenu button b em{display:none}
body #secMenu button:is(:hover,:focus-visible) b{color:#F3F3ED!important}
body #secMenu{background:#0b0b0bcc;padding:6px 4px;border-inline-start:1px solid #2E2E2E}
body #secMenu button{animation:none!important}
body #langMenu button{background:transparent!important;color:#8C8D91!important;font:500 12px/1.6 Arial,sans-serif!important;text-shadow:0 0 6px #000,0 0 2px #000!important;text-align:end}
body #langMenu button:hover,body #langMenu button[aria-current=true]{color:#F3F3ED!important}
body #langMenu{background:#0b0b0bcc;padding:4px 2px;border-inline-start:1px solid #2E2E2E}
`;document.head.appendChild(c)})();

/* 04.12.2026 her answer: she likes the black ground. One black strip behind the whole header row (not a box per word), and the drop-down and the
   language menu as one black panel hanging from it; words grey, the current one white with a white line, no yellow */
(()=>{const c=document.createElement('style');c.textContent=`
body .headerActions{background:#0A0A0A;padding:4px 8px 2px;border-bottom:1px solid #1f1f1e}
body #d17sec>button{text-shadow:none!important}
body #secMenu,body #langMenu{background:#0A0A0A!important;border:0!important;border-top:1px solid #1f1f1e!important;padding:6px 8px 8px!important}
body #secMenu button b,body #langMenu button{text-shadow:none!important}
`;document.head.appendChild(c)})();

(()=>{const c=document.createElement('style');c.textContent='body #secMenu button.smSub{padding-inline-start:26px!important}body #secMenu button.smSub b{font-size:11.5px!important;color:#8C8D91!important}body #secMenu button.smSub b small{display:none}body #secMenu button.smSub:hover b{color:#F3F3ED!important}';document.head.appendChild(c)})();
/* 04.12.2026 her note: the full-screen button was hard to find: the same round button as the map's other round buttons */
(()=>{const c=document.createElement('style');c.textContent='#mapFull{width:34px!important;height:34px!important;border-radius:50%!important;background:#161616!important;border:1px solid #6A6B6F!important;color:#F3F3ED!important;filter:none!important;bottom:112px!important;right:14px!important}#mapFull:hover{border-color:#F3F3ED!important}';document.head.appendChild(c)})();
