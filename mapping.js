'use strict';
/* Mapping (02.12.2026, Package B; her approved sketches 3 + 4, casa-urban-dna/SKETCH - cover District 17/mapping.html).
   After the cover the atlas opens on the Mapping section: the map with the 174 erased karyans in yellow, District 17 in the corner
   (district17.js), and one quiet strip at the foot:
   - hectares per survey year as small bars (2015-21 an outline, 2022-26 solid, the atlas rule), the years in yellow; a click on a year
     shows the city and the corner up to that year (Threats.upTo + District17.upTo); the number above follows the year;
   - «How we mapped» opens the method text; the booklet and the film wait at the strip's end, as two documents.
   A press on a karyan opens its card with «Compare» inside it (change-scan.js, Atlas updates 4119d04); that card is not touched here.
   The header gets the three sections: MAPPING (back to this view) · CITY (the 1.3 chapters menu) · ER-RHAMNA (the flight).
   Atlas updates' foot bar (#demoYears) steps aside while this strip is on. Texts: Package C Part 1 (her review pending; Hebrew to be read). */
/* One window at a time (her note, 02.12.2026: «لما افوت ع شباك ثاني لازم تسكر الباقي»). Entering MAPPING, CITY or ER-RHAMNA, from the
   header, the Explore menu or the scale strip, first closes what the other sections left open. One function for every file:
   Sections.closeAll(keep): the window being entered keeps its own things, everything else closes.
     keep = 'map' (Mapping) | 'city' (a 1.3 chapter) | 'rhamna' (Er-Rhamna's archive bar) | 'anatomy' (the anatomy or the 3D model).
   Other files (change-scan.js, rhamna.js, view3d.js, ex13.js) need not change: their entry buttons are caught here, in capture,
   before they open; a new entry point elsewhere only has to call Sections.closeAll(keep) first. */
window.Sections = (() => {
  const t = f => { try { f() } catch (e) {} };
  const on = v => typeof v === 'function' ? !!v() : !!v;
  function closeAll(keep) {
    t(() => window.Film && Film.close());
    t(() => window.Booklet && Booklet.close());
    t(() => { if (window.YearCompare && on(YearCompare.active)) YearCompare.close() });
    if (keep !== 'rhamna') t(() => window.Archive && Archive.close());
    if (keep !== 'anatomy') {         // the anatomy of the karyan (Package F) and the 3D model are one window
      t(() => { if (window.Rhamna && (on(Rhamna.on) || on(Rhamna.on3d))) Rhamna.close() });
      t(() => { if (window.View3D && on(View3D.active)) View3D.close() });
    }
    if (keep !== 'city') t(() => {     // the chapter and its layers: also a layer still on or fading with no chapter open
      const st = window.Ex13 && Ex13.state, lit = !!st && Object.keys(st).some(k => st[k] && (st[k].on || st[k].fade > .01));
      if (window.Ex13 && (on(Ex13.active) || lit || window.Ex13World)) Ex13.close();
    });
    t(() => { const S = Imagery.state; if (S.enabled || S.swipe || S.plans) { S.enabled = false; S.swipe = false; S.plans = false; if (Imagery.sync) Imagery.sync() } });
    document.querySelectorAll('#windowStage [data-winaction="close"]').forEach(b => t(() => b.click()));   // the karyan card and any tool window
    t(() => window.Search && Search.clear && Search.clear());                                             // the last flight's label and outline
  }
  // Her glitch (02.12, Mapping open: coloured cells over all of Casa) was the 1.2 fabric-families grid of atlas.js; her call
  // «هذه مو موجود اصلا شيلها»: its drawing is removed in atlas.js itself (v28), so nothing is needed here.
  document.addEventListener('click', e => {
    const b = e.target.closest ? e.target.closest('#chapterMenu button, #scaleLadder [data-k="karyan"], #go3d') : null;
    if (!b || b.hidden) return;
    if (b.matches('#chapterMenu [data-ex13], #chapterMenu [data-chapter]')) closeAll('city');      // Explore: a 1.3 chapter
    else if (b.matches('#chapterMenu [data-demolition]')) closeAll('map');                         // Explore: demolition + risk
    else if (b.matches('#scaleLadder [data-k="karyan"]')) closeAll('anatomy');                     // the anatomy of the karyan
    else if (b.id === 'go3d' && !(window.View3D && on(View3D.active))) closeAll('anatomy');        // the 3D model, when it opens
  }, true);
  return { closeAll };
})();

window.Mapping = (() => {
  const T = (ar, en, he) => { const l = window.Locale ? Locale.language : 'ar'; return l === 'ar' ? ar : l === 'he' ? (he || en) : en };
  const $ = s => document.querySelector(s);
  const YEARS = [2018, 2021, 2023, 2024, 2025, 2026];
  let wrap, num, bars = {}, how, panel, seg, up = 2026, S = null, built = false;

  const css = document.createElement('style');
  css.textContent = `
#mapStrip{position:fixed;left:0;right:0;bottom:0;height:0;z-index:24;pointer-events:none;opacity:0;visibility:hidden;transition:opacity .35s,visibility 0s linear .35s}
body.d17map #mapStrip{opacity:1;visibility:visible;transition:opacity .35s}
body.d17map.d17cmp #mapStrip{opacity:0;visibility:hidden}
#mapStrip .veil{position:absolute;left:0;right:0;bottom:0;height:250px;background:linear-gradient(to top,rgba(22,22,22,.95) 0%,rgba(22,22,22,.82) 42%,rgba(22,22,22,0) 100%);pointer-events:none}
#mapStrip .num{position:absolute;left:0;right:0;bottom:132px;text-align:center;font:500 26px 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;color:#F3F3ED;letter-spacing:.02em}
#mapStrip .num b{font-weight:500;color:#FFC20E}
#mapStrip .num small{display:block;margin-top:3px;font:300 13px 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;color:#8D8E91}
#mapStrip .yrs{position:absolute;left:50%;bottom:40px;transform:translateX(-50%);display:flex;align-items:flex-end;direction:ltr}
#mapStrip .st{font:300 12px 'Readex Pro',Arial,sans-serif;color:#6E6F72;margin:0 14px 2px 0}
#mapStrip .yr{width:66px;text-align:center;cursor:pointer;pointer-events:auto;background:none;border:0;padding:0;font:inherit}
#mapStrip .yr .bar{width:24px;margin:0 auto;box-sizing:border-box;transition:opacity .2s}
#mapStrip .yr .bar.so{background:#FFC20E}#mapStrip .yr .bar.ou{border:1.4px solid #FFC20E}
#mapStrip .yr .ha{font:300 11px 'Readex Pro',Arial,sans-serif;color:#8D8E91;margin-top:5px;height:13px}
#mapStrip .yr .lb{font:500 14px 'Readex Pro',Arial,sans-serif;color:#FFC20E;letter-spacing:.04em;margin-top:2px;padding-top:6px;border-top:1px solid #6A6B6F}
#mapStrip .yr.off .bar{opacity:.18}#mapStrip .yr.off .lb{color:#6E6F72}#mapStrip .yr.off .ha{opacity:.4}
#mapStrip .yr:hover .lb{color:#fff}
#mapStrip .how{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);pointer-events:auto;background:none;border:0;border-bottom:1px solid #8D8E91;padding:0 0 1px;font:400 12.5px 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;color:#C9CACD;cursor:pointer}
#mapStrip .docs{position:absolute;bottom:38px;right:40px;display:flex;gap:20px;align-items:flex-end;pointer-events:auto}
#mapStrip .doc{display:flex;gap:10px;align-items:flex-end;cursor:pointer;background:none;border:0;padding:0;text-align:start;font:inherit;color:inherit}
#mapStrip .doc img{display:block;height:84px;border:1px solid #2E2E2E;box-shadow:0 6px 18px rgba(0,0,0,.6)}
#mapStrip .film{width:84px;height:84px;background:#0A0A0A;border:1px solid #2E2E2E;display:flex;align-items:center;justify-content:center;font:600 11.5px/1.5 'Readex Pro',Arial,sans-serif;letter-spacing:.16em;color:#F3F3ED;text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.6)}
#mapStrip .doc .k{font:500 11px 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;letter-spacing:.14em;color:#8D8E91}
#mapStrip .doc .v{font:400 14px/1.35 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;color:#F3F3ED;margin-top:3px}
#mapStrip .doc:hover .v{text-decoration:underline;text-underline-offset:3px}
#mapStrip .panel{position:absolute;bottom:180px;inset-inline-start:40px;width:min(480px,80vw);max-height:56vh;overflow:auto;display:none;pointer-events:auto;background:rgba(22,22,22,.94);padding:20px 22px;border-inline-start:2px solid #FFC20E}
#mapStrip.open .panel{display:block}
#mapStrip .panel h3{margin:0 0 10px;font:600 13px 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;letter-spacing:.16em;color:#F3F3ED}
#mapStrip .panel p{margin:0 0 .7em;font:300 14.5px/1.62 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;color:#E8E8E6}
#mapStrip .panel p.src{font-size:12px;color:#8D8E91}
body.d17map #demoYears{display:none!important}
body.d17guide2 #mapStrip{opacity:.2}
#d17sec{display:flex;margin-inline-end:6px}
#d17sec button{height:34px;padding:0 13px;background:#151515;border:1px solid #2E2E2E;color:#8D8E91;font:500 12.5px 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;letter-spacing:.06em;cursor:pointer;margin-inline-start:-1px}
#d17sec button:hover{color:#F3F3ED}
#d17sec button.on{color:#F3F3ED;background:#232323;box-shadow:inset 0 -2px 0 #F3F3ED}
body.d17sections #rhamnaGo{display:none!important}
body.d17sections .navigator>#currentChapter{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:0!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important}
@media (max-width:1143px){#mapStrip .yr{width:52px}#mapStrip .yrs,#mapStrip .how,#mapStrip .num{left:min(max(50%,513px),calc(100% - 175px));right:auto;transform:translateX(-50%)}#mapStrip .num{white-space:nowrap}#mapStrip .docs{right:24px;gap:12px}#mapStrip .doc>div:not(.film){display:none}#mapStrip .doc img{height:64px}#mapStrip .film{width:64px;height:64px;font-size:9.5px}}
@media (max-width:900px){#mapStrip .docs{display:none}}
@media (max-width:820px){#mapStrip .docs{display:none}#mapStrip .yr{width:48px}#mapStrip .num{font-size:20px}#d17sec button{padding:0 8px}}`;
  /* the two rules above: her note 02.12, at 1024 px the booklet's 174 covered the 2026 bar. From 1143 px down the years get
     narrower and stay right of the scale ladder (24 + 300 px), the booklet and the film keep their pictures only; under 900 px
     they leave the strip (both stay in the CITY menu). */
  document.head.appendChild(css);

  function stats() {
    const g = window.Threats && Threats.demolitions && Threats.demolitions.g;
    if (!g || !g.length) return null;
    const per = {}; for (const y of YEARS) per[y] = [0, 0];
    for (const s of g) if (s.status !== 'threatened' && per[s.gone]) { per[s.gone][0] += +s.ha || 0; per[s.gone][1]++ }
    return per;
  }
  function build() {
    wrap = document.createElement('div'); wrap.id = 'mapStrip';
    const mx = Math.max(...YEARS.map(y => S[y][0]));
    wrap.innerHTML = '<div class="veil"></div><div class="num"></div><div class="yrs"><span class="st">2015</span>' +
      YEARS.map(y => `<button class="yr" data-y="${y}"><div class="bar ${y >= 2023 ? 'so' : 'ou'}" style="height:${Math.max(3, 44 * S[y][0] / mx).toFixed(0)}px"></div><div class="ha">${S[y][0].toFixed(1)}</div><div class="lb">${y}</div></button>`).join('') +
      '</div><button class="how"></button><div class="docs"><button class="doc" data-doc="book" data-t="ERASED"><img src="assets/booklet/p01.jpg" alt=""><div><div class="k"></div><div class="v"></div></div></button>' +
      '<button class="doc" data-doc="film" data-t="TWO CLOCKS"><div class="film">TWO<br>CLOCKS ▸</div><div><div class="k"></div><div class="v"></div></div></button></div><div class="panel"></div>';
    document.body.appendChild(wrap);
    num = wrap.querySelector('.num'); how = wrap.querySelector('.how'); panel = wrap.querySelector('.panel');
    wrap.querySelectorAll('.yr').forEach(b => b.onclick = () => setUp(+b.dataset.y));
    how.onclick = () => wrap.classList.toggle('open');
    wrap.querySelector('[data-doc=book]').onclick = () => { if (window.Booklet && Booklet.open) Booklet.open() };
    wrap.querySelector('[data-doc=film]').onclick = () => { if (window.Film && Film.open) Film.open() };
    addEventListener('keydown', e => { if (e.key === 'Escape') wrap.classList.remove('open') });
    // the header: MAPPING · CITY · ER-RHAMNA (the old Explore and Er-Rhamna buttons stay in the page, hidden; CITY opens the same menu)
    const nav = $('.headerActions .navigator');
    if (nav) {
      seg = document.createElement('div'); seg.id = 'd17sec';
      seg.innerHTML = '<button data-s="map"></button><button data-s="city"></button><button data-s="rh"></button>';
      nav.parentNode.insertBefore(seg, nav);
      // one window at a time: each section first closes what the others left open (Sections.closeAll above)
      seg.querySelector('[data-s=map]').onclick = () => { Sections.closeAll('map'); const b = $('#navBack'); if (b) b.click(); setUp(2026) };
      seg.querySelector('[data-s=city]').onclick = () => { Sections.closeAll('city'); const b = $('#currentChapter'); if (b) b.click() };
      // through the original (hidden) button: change-scan.js closes the demolition window on #rhamnaGo clicks
      seg.querySelector('[data-s=rh]').onclick = () => { Sections.closeAll('rhamna'); const b = $('#rhamnaGo'); if (b) b.click(); else if (window.Search && Search.rhamna) Search.rhamna() };
      document.body.classList.add('d17sections');
    }
    built = true; texts(); setUp(2026);
  }
  function setUp(y) {
    up = y; if (window.Threats) { Threats.upTo = y >= 2026 ? 9999 : y; if (typeof render === 'function') render() }
    if (window.District17 && District17.upTo) District17.upTo(y);
    let ha = 0, n = 0; for (const z of YEARS) if (z <= y) { ha += S[z][0]; n += S[z][1] }
    wrap.querySelectorAll('.yr').forEach(b => b.classList.toggle('off', +b.dataset.y > y));
    num.innerHTML = T(`<b>${ha.toFixed(1)} هكتار</b> مُحيت<small>${n} موقعًا · 2015–${y}</small>`, `<b>${ha.toFixed(1)} ha</b> erased<small>${n} sites · 2015–${y}</small>`, `<b>${ha.toFixed(1)} הקטאר</b> נמחקו<small>${n} אתרים · 2015–${y}</small>`);
  }
  function texts() {
    if (!built) return;
    how.textContent = T('كيف رسمنا', 'How we mapped', 'איך מיפינו');
    const [bk, fm] = wrap.querySelectorAll('.doc');
    bk.querySelector('.k').textContent = T('اقرأ', 'READ', 'קראו'); bk.querySelector('.v').innerHTML = T('الكتيّب<br>ERASED', 'the booklet<br>ERASED', 'החוברת<br>ERASED');
    fm.querySelector('.k').textContent = T('شاهد', 'WATCH', 'צפו'); fm.querySelector('.v').textContent = T('الفيلم', 'the film', 'הסרט');
    if (seg) { const b = s => seg.querySelector(`[data-s=${s}]`); b('map').textContent = T('الرصد', 'MAPPING', 'מיפוי'); b('city').textContent = T('المدينة', 'CITY', 'העיר'); b('rh').textContent = T('الرحامنة', 'ER-RHAMNA', 'ER-RHAMNA') }
    panel.innerHTML = T(
      `<h3>كيف رسمنا الكاريانات الممحوّة</h3><p>قارنّا صور الأقمار الصناعية في أرشيف Esri World Imagery Wayback من سبعة تواريخ، من 16.12.2015 إلى 29.10.2026. قسّمنا المدينة إلى 239 مربعًا ضلع كلٍّ منها كيلومتر، وراجعنا 229 منها واحدًا واحدًا، بين صورة قبل وصورة بعد. وحيثما ظهرت مجموعة بيوت في صورة واختفت في صورة لاحقة، رسمنا حدّها في أداة رصد الهدم: نضغط داخل المجموعة فيقترح نموذجٌ لقصّ الصور (Segment Anything، SAM) الحافة، ويصحّحها إنسان، ثم نسجّل أول صورة اختفت فيها المجموعة. فالموقع لا يُؤرَّخ بسنة واحدة بل بصورتين: قائم في تاريخ، ومُزال في التاريخ التالي.</p><p>رسمنا في المجموع 285 موقعًا من الكاريانات: 174 اختفت (259.5 هكتار)، 169 منها تفكيك أحياء الصفيح، و108 ما زالت قائمة، و3 مهدَّدة. الآلة تقترح أين ننظر فقط، ولا يُحتسب موقع قبل أن يؤكّده إنسان.</p><p>الصور تُظهر ما اختفى، لا السبب ولا وجهة الناس؛ هذا نأخذه من الصحافة والأبحاث التي نذكرها. وتواريخها هي تواريخ نشر الصور، فقد يسبقها الهدم بأشهر، وما جرى قبل ديسمبر 2015 لا يُرى.</p><p class="src">المصادر: Esri World Imagery (Wayback) ومزوّدو الصور · OpenStreetMap (الشوارع) · مسح الفريق.</p>`,
      `<h3>HOW WE MAPPED THE ERASED KARYANS</h3><p>We compared the satellite pictures of Esri World Imagery Wayback from seven dates, 16.12.2015 to 29.10.2026. The city was cut into 239 squares of one kilometre, and we went through 229 of them one by one, between a "before" and an "after" picture. Wherever a group of houses stood in one picture and was gone in a later one, we outlined it in the record tool: a click inside the group, an image-segmentation model (Segment Anything, SAM) proposes the edge, a person corrects it, and we note the first picture in which the group is gone. So a site is dated not by one year but by two pictures: standing on one date, gone by the next.</p><p>In all we traced 285 karyan sites: 174 gone (259.5 ha), 169 of them slum clearance, 108 still standing, 3 threatened. The machine only proposes where to look; nothing is counted until a person has confirmed it.</p><p>The pictures show what disappeared, not why, nor where the people went; that comes from the press and the research we cite. The dates are the dates the pictures were published, so a demolition can precede its date by months, and anything before December 2015 is not visible.</p><p class="src">Sources: Esri World Imagery (Wayback) and its imagery providers · OpenStreetMap (streets) · survey by the authors.</p>`,
      `<h3>איך מיפינו את הקריאנים שנמחקו</h3><p>השווינו תצלומי לוויין מארכיון Esri World Imagery Wayback משבעה מועדים, מ-16.12.2015 עד 29.10.2026. חילקנו את קזבלנקה ל-239 ריבועים של קילומטר על קילומטר, ועברנו על 229 מהם אחד אחד, בין תצלום "לפני" לתצלום "אחרי". בכל מקום שבו קבוצת בתים עמדה בתצלום אחד ונעלמה בתצלום מאוחר יותר, שרטטנו את גבולה בכלי התיעוד: לוחצים בתוך הקבוצה, מודל לחיתוך תמונות (Segment Anything, SAM) מציע את הקצה, אדם מתקן אותו, ורושמים את התצלום הראשון שבו הקבוצה כבר איננה. כך כל אתר מתוארך לא לפי שנה אחת אלא לפי שני תצלומים: עומד בתאריך אחד, נעלם עד התאריך הבא.</p><p>בסך הכול שורטטו 285 אתרי קריאן (שכונות פחונים): 174 נעלמו (259.5 הקטר), 169 מהם פינוי שכונות פחונים, 108 עדיין עומדים ו-3 מאוימים. המכונה רק מציעה היכן להסתכל; שום אתר אינו נספר לפני שאדם אישר אותו.</p><p>התצלומים מראים מה נעלם, לא מדוע ולא לאן עברו האנשים; את זה אנו לוקחות מהעיתונות ומהמחקר שאנו מצטטות. התאריכים הם תאריכי הפרסום של התצלומים, ולכן ייתכן שההריסה קדמה להם בחודשים, ומה שקרה לפני דצמבר 2015 אינו נראה.</p><p class="src">מקורות: Esri World Imagery (Wayback) וספקי התצלומים שלו · OpenStreetMap (רחובות) · סקר של המחברות.</p>`);
    setUp(up);
  }
  // which section is on: CITY = a 1.3 chapter open, ER-RHAMNA = the archive bar, MAPPING = neither (and the cover passed)
  function tick() {
    if (!built) return;
    const corner = document.body.classList.contains('d17corner');
    // her call 02.12: the old chapters (Street networks, Building register, Compare samples) are City too, so the corner and the
    // strip step aside while their window is open (the inspector alone is not: a building click in Mapping opens it)
    const city = !!(window.Ex13 && Ex13.active) || !!document.querySelector('#windowStage .win:is([data-id="roads"],[data-id="table"],[data-id="samples"],[data-id="comparison"])');
    // fixed panels have no offsetParent: ask the box itself, and the modules (the anatomy and the 3D model belong to Er-Rhamna)
    const shown = e => !!(e && !e.hidden && getComputedStyle(e).display !== 'none' && e.getClientRects().length);
    const rh = shown($('#archiveBar')) || !!(window.Rhamna && (Rhamna.on || Rhamna.on3d));
    const three = shown($('#view3d')) || !!(window.View3D && View3D.active);
    const map = corner && !city && !rh && !three;
    document.body.classList.toggle('d17map', map);
    // her review of the live site (02.12): the corner District 17 belongs to Mapping only; in a chapter, Er-Rhamna or 3D it steps away
    document.body.classList.toggle('d17away', corner && !map);
    // while a karyan is compared, YearCompare's own bar (.ycBar) sits at the foot: the strip steps aside
    document.body.classList.toggle('d17cmp', !!(window.YearCompare && YearCompare.active));
    if (seg) { seg.querySelector('[data-s=map]').classList.toggle('on', map); seg.querySelector('[data-s=city]').classList.toggle('on', city); seg.querySelector('[data-s=rh]').classList.toggle('on', (rh || three) && !city) }
  }
  function init() {
    if (!window.Threats || !window.Locale) return;
    (function wait() { S = stats(); if (!S) { setTimeout(wait, 400); return } build(); setInterval(tick, 400); tick() })();
    new MutationObserver(texts).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  if (document.getElementById('welcome')) init(); else document.addEventListener('DOMContentLoaded', init);
  return { setUp, tick, get up() { return up } };
})();

/* 04.12.2026 her yes (note 6): the booklet and the film are two vertical spines on the right edge, like books on a shelf; hover pulls one out
   (the booklet shows its cover); one nudge when they first appear instead of a constant pulse */
(()=>{const c=document.createElement('style');c.textContent=`
#mapStrip .docs{position:fixed!important;right:0!important;left:auto!important;bottom:auto!important;top:50%;transform:translateY(-50%);display:flex!important;flex-direction:column;gap:8px;align-items:flex-end;z-index:5}
#mapStrip .doc{position:relative;width:30px;height:150px;background:#0A0A0A;border:1px solid #2E2E2E;border-right:0;display:block!important;padding:0;transition:transform .2s,width .2s;animation:spineNudge .9s .6s 1 both}
#mapStrip .doc+.doc{animation-delay:.75s}
#mapStrip .doc::before{content:attr(data-t);position:absolute;inset:0;display:flex;align-items:center;justify-content:center;writing-mode:vertical-rl;transform:rotate(180deg);font:700 11px/1 Arial,sans-serif;letter-spacing:.22em;color:#8C8D91}
#mapStrip .doc:hover,#mapStrip .doc:focus-visible{transform:translateX(-12px)}
#mapStrip .doc:hover::before{color:#F3F3ED}
#mapStrip .doc>div{display:none!important}
#mapStrip .doc img{display:block!important;position:absolute;right:calc(100% + 8px);top:50%;height:120px!important;transform:translateY(-50%) translateX(8px);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;border:1px solid #2E2E2E}
#mapStrip .doc:hover img{opacity:1;transform:translateY(-50%)}
@keyframes spineNudge{0%,100%{transform:none}40%{transform:translateX(-10px)}}
@media (max-width:900px){#mapStrip .docs{display:flex!important}#mapStrip .doc{height:110px;width:26px}}
`;document.head.appendChild(c)})();
/* 04.12.2026 her note: the spines were not clear; now two bookmark ribbons (her idea, "the ribbon that keeps your page"): light paper, black words,
   a notched tail, sticking out of the right edge */
(()=>{const c=document.createElement('style');c.textContent=`
#mapStrip .doc{background:#F3F3ED!important;border:0!important;width:32px!important;height:168px!important;clip-path:polygon(0 0,100% 0,100% 100%,50% calc(100% - 12px),0 100%);box-shadow:none}
#mapStrip .doc::before{color:#0A0A0A!important;font-weight:700!important;padding-bottom:12px}
#mapStrip .doc:hover::before{color:#0A0A0A!important}
#mapStrip .doc img{display:none!important}
#mapStrip .docs{gap:10px!important}
`;document.head.appendChild(c)})();
/* 04.12.2026 her note (3rd): the ribbons on the right edge looked upside down. Now the same language as the city-centre labels
   (ex13 vtag): a box with the name read upward, on a thin stem ending in a dot; on the LEFT, away from the edge, at two heights.
   Box grey, stem yellow; hover lights the box yellow. */
(()=>{const c=document.createElement('style');c.textContent=`
#mapStrip .docs{right:auto!important;left:34px!important;top:210px!important;transform:none!important;flex-direction:row!important;align-items:flex-start!important;gap:22px!important}
#mapStrip .doc{clip-path:none!important;background:none!important;width:22px!important;height:230px!important;animation:none!important;transform:none!important;cursor:pointer}
#mapStrip .doc+.doc{height:300px!important;margin-top:40px}
#mapStrip .doc::before{top:0!important;left:0!important;right:auto!important;bottom:auto!important;width:22px;height:124px;background:#8C8D91;color:#0e0e0e!important;font:600 10.5px/1 'Readex Pro',Arial,sans-serif!important;letter-spacing:.14em!important;padding:0!important;transition:background .2s}
#mapStrip .doc::after{content:'';position:absolute;left:7.5px;top:124px;width:7px;bottom:0;background:linear-gradient(#FFC20E,#FFC20E) 50% 0/1px calc(100% - 5px) no-repeat,radial-gradient(circle,#FFC20E 0 2.6px,transparent 3px) 50% 100%/7px 7px no-repeat}
#mapStrip .doc:hover::before,#mapStrip .doc:focus-visible::before{background:#FFC20E}
#mapStrip .doc:hover{transform:none!important}
@media (max-width:900px){#mapStrip .doc{height:170px!important}#mapStrip .doc+.doc{height:210px!important}}
`;document.head.appendChild(c)})();
