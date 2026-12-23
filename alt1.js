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
   22.12 about 21:30, her words for alternative 2: «اول شي خلينا نجهز ال base … خذ مخطط الكاريان الاصلي اللي انا سويت له ترايسينج وحطه بس وسعه بحيث يشمل المقلع وزيادة».
   A press on sheet 2 opens that base (data/alt2_base.svg, prep/alt2_base.py): her tracing, the site's own context and relief lines, nothing designed.
   Straight to a sheet: index.html?alt=1 … ?alt=6; the branch of alternative 1: add &b=1 … 3; the sheets of alternative 2: add &c=1 … 4 (since 22:50 see the list at the foot of this file: ?alt=p, a1, a2)
   22.12 about 22:40: the sheets of alternative 2 after the base are a DRAFT, Claude's proposal on her words, for her to edit (prep/alt2_draft.py): skeleton, masses as bands, one section, rationale by the numbers of the principles sheet */
window.Alt1 = (() => {
  /* a number with a space in it (1:5 000) stays in its own order inside Arabic and Hebrew words */
  const L = (ar, en) => (window.Locale ? Locale.L(ar, en) : en).replace(/\d[\d:.]*(?: \d{3})+/g, m => `<bdi dir="ltr">${m}</bdi>`);
  /* Hebrew for the new English words; a word the site already translates keeps its own Hebrew */
  { const HE = { 'ALTERNATIVES': 'חלופות', 'alternatives': 'חלופות', 'position': 'עמדה', 'skeleton 1:5 000': 'שלד 1:5 000', 'mass': 'מסות',
      'section': 'חתך', 'rationale': 'נימוק', 'back': 'חזרה', 'principles': 'עקרונות התכנון',
      'estranged in the new place': 'זרות במקום החדש', 'staying to escape the city': 'נשארים כדי לברוח מהעיר', 'transport, near work': 'תחבורה וקרבה לעבודה',
      'a city within a city': 'עיר בתוך עיר', 'the Islamic city': 'העיר האסלאמית', 'women and the semi-private': 'נשים והחצי־פרטי',
      'one concentrated market': 'שוק מרוכז אחד', 'shops of the residents': 'חנויות של התושבים', 'building around the karyan': 'בנייה סביב הקריאן',
      'stigma, an aesthetic answer': 'סטיגמה, מענה אסתטי', 'talk with R. Beier': 'שיחה עם ר. בייר', 'the tutors': 'המנחים', 'rules': 'כללים', 'draft': 'טיוטה', 'why here': 'למה כאן', 'V1 · lifted': 'V1 · מסות מורמות', 'V2 · cliff homes': 'V2 · בתי המצוק', 'V3 · bridges': 'V3 · גשרים מיושבים', 'V4 · high edge': 'V4 · שוליים גבוהים', 'options': 'אפשרויות', 'HOUSEHOLDS · 1,304 of 9,014 · max 2,934': 'משקי בית · 1,304 מתוך 9,014 · מרב 2,934', 'HOUSEHOLDS · 918 of 9,014': 'משקי בית · 918 מתוך 9,014', 'FLOORS · 13 · HOUSEHOLDS · 9,303 of 9,014': 'קומות · 13 · משקי בית · 9,303 מתוך 9,014', 'CONNECTED · BUS · TRAM · MOSQUES · MARKET · WORK': 'מחובר · אוטובוס · רכבת קלה · מסגדים · שוק · עבודה', 'LEFT OUT · FABRIC · SP IN THE PIT · 16 m STREETS': 'נשאר בחוץ · המרקם · SP בבור · רחובות 16 מ׳', 'HOUSEHOLDS · 6,468 of 9,014': 'משקי בית · 6,468 מתוך 9,014', 'ANCHORS · 130 m': 'עוגנים · 130 מ׳', 'HOUSEHOLDS · 2,934': 'משקי בית · 2,934', 'HOUSEHOLDS · 918': 'משקי בית · 918', 'FLOORS · 13 · HOUSEHOLDS · 9,303': 'קומות · 13 · משקי בית · 9,303', 'program': 'פרוגרמה', 'design principles': 'עקרונות התכנון', 'alternative 1': 'חלופה 1', 'alternative 2': 'חלופה 2', 'near': 'קרוב', 'thresholds': 'ספים', 'stigma': 'סטיגמה' };
    if (window.Locale && Locale.extendHe && Locale.he) { const add = {}; for (const k in HE) if (Locale.he(k) === k) add[k] = HE[k]; Locale.extendHe(add) } }

  /* 22.12 about 22:50, her words: «مبادئ التصميم هي المدخل لان البديلين يعتمدن عليه ثم بديل 1 و 2 لكل واحد زر مختلف لكل واحد منهن لديه المطلوب من الاساتذة بدون مليون زر … والتبديل يكون بالضغط مع امكانية العودة من سهم للخلف وسهم للامام»; earlier that night: not the two alternatives side by side, they belong inside the header word's list, like the KARYAN and MAPPING lists. So the header word opens a list in the site's own menu language (secmenu.js #secMenu): design principles, alternative 1, alternative 2. An alternative holds only what Unit 03 asks: skeleton 1:5 000, mass, section, rationale. Inside an entry: a press on the drawing = the next sheet, one arrow back, one arrow forward. The side-by-side sheet and the «position» word are no longer a way in. The lists of sheets are in ENT, below the sheets of alternative 2 */

  /* the principles sheet: her ten points (her message of 22.12, «خلينا نستذكر من حديثنا مع رافييل»), her order; the last number is the source */
  const PR = [
    ['الغربة بالمكان الجديد', 'estranged in the new place', 0],
    ['البقاء هربًا من المدينة', 'staying to escape the city', 0],
    ['المواصلات والقرب من العمل', 'transport, near work', 0],
    ['مدينة داخل مدينة', 'a city within a city', 0],
    ['المدينة الإسلامية', 'the Islamic city', 1, 'Casa Rider'],
    ['النساء وشبه الخاص', 'women and the semi-private', 0, 'Al3omk'],
    ['سوق مركّز بمكان واحد', 'one concentrated market', 0],
    ['دكاكين السكان', 'shops of the residents', 0, 'Casa Rider'],
    ['البناء حول الكاريان', 'building around the karyan', 0, 'Casa Rider'],
    ['الوصمة وحل جمالي', 'stigma, an aesthetic answer', 0, 'Al3omk']
  ];
  const SRC = [['حديث مع ر. باير', 'talk with R. Beier'], ['الأساتذة', 'the tutors']];
  /* 22.12 about 23:58, her words: «مبادئ التصميم كثيرة وكلها صور … نقللها ل 3-5 الاهم الاهم», «اكيد مبدأ التصميم مو نشر الغسيل ومبدئ اخر الطبخ بالخارج انما semi private وحفاظ على اطباعهم», «وفكر لكل مبدئ ايش الاجمل لتمثيله ايقوني مينمال او رمز او سكيتش». DRAFT, a proposal of Claude's for her to edit: the ten points above folded into four (1 = her 1, 3, 9; 2 = her 2, 4, 7, 8; 3 = her 5, 6; 4 = her 10), each a thin line symbol and one word; the photos stay as evidence behind a press on the symbol, press again to return. Symbol 2 is her own traced limit with the six mosques of Beier's map; 1 and 3 are signs, not measured; 4 is left empty for her hand. No source line (her decision the same night) */
  const PR4 = [['قريب', 'near', ['pr_9.jpg']], ['مدينة داخل مدينة', 'a city within a city', ['pr_8.jpg']], ['العتبات', 'thresholds', ['pr_6.jpg', 'pr_6b.jpg']], ['الوصمة', 'stigma', ['pr_6b.jpg', 'pr_10tin.jpg', 'pr_10.jpg']]];   /* 23.12, her words: «اظن facade اقوى شي»: the house front first */   /* 23.12, her words: «الصورة غير مناسبة للوصمة تريد شي فيه صفيح من داخل الكريان»: the towers photo is off this frame */
  const PS = [0, 0, 0, 0];
  /* 23.12 about 00:10, her words: «حط صورة وحط اداة رسم بخط حلو وانا برسم فوقها بعدين نلغي الاداة ونلغي الصورة». TEMPORARY tool: a press on a frame opens it large with its photo dim, and she draws over it (mouse, touchpad, finger, pen). Every stroke is kept in the browser (localStorage, key SK) the moment it ends, in a 960 x 720 frame = the photo's own. Marks under the drawing, small on purpose: back one stroke (after an erase it brings the erased drawing back), erase, the other photo, save as an SVG file, back to the four. When she says a sketch is done: its SVG goes into the frame as the principle's drawing, the photo and this tool go */
  const SK = 'casa.principles.strokes.v1', NS = 'http://www.w3.org/2000/svg';
  let ST = {}; try { ST = JSON.parse(localStorage.getItem(SK) || '{}') || {} } catch (x) { }
  const stSave = () => { try { localStorage.setItem(SK, JSON.stringify(ST)) } catch (x) { } };
  let TRC = -1; const TOOL = false;
  /* 23.12 about 16:40: frames 1 and 2 show the sheets made by the alternative 2 session (prep/pr_plans.py) in place of the white line symbols, her words on those: «لازم نكون انظف وادق»; frame 4 keeps the facade sketch */
  const PIM = ['pr_1_near.svg?v=1', 'pr_2_city.svg?v=1', '', 'pr_4_sketch5.svg?v=1'];
  /* a drawn line: points closer than 3 units dropped, one pass of 1-2-1 averaging, then curves through the middles (no corners) */
  const sm = pts => {
    const f = q => q[0].toFixed(1) + ',' + q[1].toFixed(1), z = pts[pts.length - 1]; let q = [pts[0]];
    for (const a of pts) { const l = q[q.length - 1]; if (Math.hypot(a[0] - l[0], a[1] - l[1]) >= 3) q.push(a) }
    if (q[q.length - 1] !== z) q.push(z);
    if (q.length < 3) return 'M' + f(q[0]) + 'L' + f(z);
    q = q.map((a, k) => k && k < q.length - 1 ? [(q[k - 1][0] + 2 * a[0] + q[k + 1][0]) / 4, (q[k - 1][1] + 2 * a[1] + q[k + 1][1]) / 4] : a);
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let d = 'M' + f(q[0]) + 'L' + f(m(q[0], q[1]));
    for (let k = 1; k < q.length - 1; k++) d += 'Q' + f(q[k]) + ' ' + f(m(q[k], q[k + 1]));
    return d + 'L' + f(z);
  };
  const stAttr = sw => `fill="none" stroke="#F3F3ED" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"`;
  const stSvg = (i, sw) => `<svg viewBox="0 0 960 720">${(ST[i] || []).map(d => `<path d="${d}" ${stAttr(sw)} vector-effect="non-scaling-stroke"/>`).join('')}</svg>`;
  /* 23.12, her words: «انت سوي السكيتش باسلوب المعماريين اللي ايدهم ترتجف». DRAFT by Claude for frame 4: the house front of the photo pr_6b (Al3omk, 1:10) traced by eye into lines that shake and run past their corners (data/pr_4_sketch.svg, made by a script, not by hand); it shows until she draws her own over the photo */
  /* 23.12, her words: «مليان تفاصيل الصورة لو تتلاعب فيها والاضاءة وتحولها لخطوط ممكن افضل». Frame 4 now shows the photo itself turned into lines (data/pr_4_lines.png: small detail flattened, contrast pushed, the dark side of every edge kept as a white line, the darkest ground hatched; prep/lines2.py), not the sketch traced by eye (data/pr_4_sketch.svg stays on disk). A sharper version with more detail: data/pr_4_lines_b.png */
  function prDraw(ap) {
    const has = i => (ST[i] || []).length > 0;
    if (TRC < 0) {
      ap.className = 'ap';
      ap.innerHTML = `<div class="pd" dir="auto">${L('مسودة', 'draft')}</div>` + PR4.map((p, i) => `<div class="pc" data-p="${i}"><div class="pf">${PIM[i] ? '<img alt="" draggable="false" src="data/' + PIM[i] + '">' : prSym(i)}</div><div class="pt" dir="auto"><b>${i + 1}</b>${L(p[0], p[1])}</div></div>`).join('');
      /* 23.12, her words: «اه خلص حط النسخة الاخيرة»: the sketch stays as the drawing of frame 4, and as she said on 23.12 00:10 («بعدين نلغي الاداة ونلغي الصورة») the drawing tool and the photos are off. TOOL = true brings both back; her strokes are still in her browser's storage */
      ap.onclick = TOOL ? e => { const c = e.target.closest('.pc'); if (!c) return; TRC = +c.dataset.p; prDraw(ap) } : e => {
        /* 23.12 about 16:40, her words: «المبادئ صفحة وحدة لكن نضغط تتقرب الباقي يصير blur ضغطة خارج الاطار تطلعني مش ضروري x». A click on a frame brings a large copy of it to the middle and blurs the four; a click anywhere else takes it away */
        const z = ap.querySelector('.pz'), c = e.target.closest('.pc');
        if (z) { if (!e.target.closest('.pz')) { z.remove(); ap.classList.remove('zz') } return }
        if (!c) return;
        /* 23.12 about 17:00, her words: «الصور وين» «اقصد عشان انا ارسم»: frames 3 and 4 are the two she draws herself over photos, so a click on them opens the photo with the drawing tool again; 1 and 2 come close */
        /* 23.12 17:05, her words: «لاااء ما برسم بالموقع برسم بالايباد»: no drawing tool on the site, all four frames only come close; the photos went to her as a zip on the Desktop */
        const n = c.cloneNode(true); n.className = 'pz'; ap.appendChild(n); ap.classList.add('zz')
      };
      if (!EDGE) setTimeout(() => { if (pg && !pg.hidden && TRC < 0 && ENT[E].w[WI].pr) prDraw(ap) }, 400);
      return
    }
    const i = TRC, p = PR4[i];
    ap.className = 'ap tr';
    ap.innerHTML = `<div class="ts"><img alt="" draggable="false" src="data/${p[2][PS[i] % p[2].length]}?v=1">${stSvg(i, 2)}</div><div class="tm"><span data-m="u">↶</span><span data-m="c">∅</span>${p[2].length > 1 ? '<span data-m="f">◐</span>' : ''}<span data-m="s">↓</span><span data-m="b">⊞</span></div>`;
    const svg = ap.querySelector('.ts svg'); let cur = null, pts = null;
    const at = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 960, (e.clientY - r.top) / r.height * 720] };
    svg.onpointerdown = e => {
      if (e.button || pts) return; e.preventDefault(); try { svg.setPointerCapture(e.pointerId) } catch (x) { }
      pts = [at(e)]; cur = document.createElementNS(NS, 'path');
      for (const [k, v] of [['fill', 'none'], ['stroke', '#F3F3ED'], ['stroke-width', '2'], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round'], ['vector-effect', 'non-scaling-stroke']]) cur.setAttribute(k, v);
      cur.setAttribute('d', sm(pts)); svg.appendChild(cur);
    };
    svg.onpointermove = e => { if (!pts) return; const c = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const a of c.length ? c : [e]) pts.push(at(a)); cur.setAttribute('d', sm(pts)) };
    svg.onpointerup = svg.onpointercancel = () => { if (!pts) return; const d = sm(pts); pts = null; cur.setAttribute('d', d); cur = null; (ST[i] = ST[i] || []).push(d); delete ST['x' + i]; stSave() };
    ap.onclick = e => {
      const m = e.target.closest('[data-m]'); if (!m) return; const k = m.dataset.m;
      if (k === 'u') { if (has(i)) ST[i].pop(); else if (ST['x' + i]) { ST[i] = ST['x' + i]; delete ST['x' + i] } stSave() }
      else if (k === 'c') { if (has(i)) { ST['x' + i] = ST[i]; ST[i] = []; stSave() } }
      else if (k === 'f') PS[i]++;
      else if (k === 's') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([`<svg xmlns="${NS}" viewBox="0 0 960 720" data-principle="${i + 1}">${(ST[i] || []).map(d => `<path d="${d}" ${stAttr(2.4)}/>`).join('')}</svg>`], { type: 'image/svg+xml' })); a.download = `principle-${i + 1}.svg`; document.body.appendChild(a); a.click(); a.remove(); return }
      else if (k === 'b') TRC = -1;
      prDraw(ap);
    };
  }
  const prSym = i => {
    const W = '#F3F3ED', g = 'fill="none" stroke="' + W + '" stroke-width="1" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"';
    if (i === 0) return `<svg viewBox="0 0 120 90"><path d="M24,34H36" ${g}/><path d="M24,58H98" ${g} stroke-dasharray="3 4"/><circle cx="24" cy="34" r="2" fill="${W}"/><circle cx="36" cy="34" r="2" fill="${W}"/><circle cx="24" cy="58" r="2" fill="${W}"/><circle cx="98" cy="58" r="2" ${g}/></svg>`;
    if (i === 1) return EDGE ? `<svg viewBox="${EB.join(' ')}"><path d="${EDGE}" ${g}/>${(MQ || []).map(q => `<circle cx="${q[0].toFixed(0)}" cy="${q[1].toFixed(0)}" r="${(EB[2] / 110).toFixed(1)}" fill="${W}"/>`).join('')}</svg>` : '';
    if (i === 2) return `<svg viewBox="0 0 120 90"><path d="M14,72H38V57H62V42H86V27H106" ${g}/></svg>`;
    return '';
  };
  /* 22.12 about 21:05, her words: «بتسوي تفرع للبديل الاول الrules + program وبتسوي خيارات ال masses تبعات البيوت والحفظ على علاقات العيلة + الجيران وشوارع الدولة والقوانين اللي هي قررتها تماما تبقى مثل ما هي», «نحافظ على المساجد الموجودة», «المخطط جاهز … موجود بالموقع». A press on sheet 1 opens the branch: three words, each a run of drawings stepped by a press on the drawing or by the arrows. Nothing of the quarry. rules = the karyan as it is (kyn_plan), the State's sheet as it is (inv_state_plan), then her carving from the State's cut on (frames 3 to 9: the grid and the cubes of frames 1 and 2 are left out, the mosques stay, high on the edges); program = her coloured axo; mass = one house of the scheme in three options from her words (a room open to the sky / half a room with no roof / the roof), over the years (prep/residents_modules_alt1.py), then the derb and its neighbours */
  /* alternative 1 in the four words of Unit 03: skeleton = the karyan as it is, then the State's program carried out on the whole plot, then her coloured program; mass = frame 9 of her carving, the three options of one house over the years, the derb and its neighbours; rationale = her four rule cards on one sheet; no section yet (the word is dim) */
  /* 22.12 about 22:35, her words: «البديل الاول كله غلط … هو مو مسوي ولا شي بس حاط المخطط السابق وبس», and the reading she confirmed («اااه مزبوط»): the hero is the whole karyan plan with its context; the mosques and the State's streets stay; in the land between the State's streets goes HER system, rule after rule, click after click on the SAME plan (like BIG's diagrams), the reason small in a corner. So: skeleton = the karyan now, the State's fixed things, then seven clicks (#sys1 … #sys7, generated by prep/alt1_system.py -> data/alt1_sys.json: room module, straight mains, second-order alleys with jogs, derbs that end closed, family houses with the open half room, the market by the mosque and the shops, high on the edges); mass = the whole karyan in heights, then the three house options on a derb of that plan; section = one line through it, the line, frame and scale of alternative 2's; rationale = who fits and who is left out, then her rule cards. The old material of the 400 m square is off the row */
  /* 23:45, her words through the mother session: «الهيكلة حاط المخطط الحالي هذا عبطي جدا … القواعد … خليه يستعملهن … الموديلز تنحط فوق الGRID … ترتيب العرض من وين استلهمنا … كل بلوك لوحده شوارع منطقية ازقة منطقية». The order of the story:
     rationale (first: where it was taken from) = the karyan as it is, the State's fixed streets and plots, then HER rule cards of 19.12, one a click;
     skeleton 1:5 000 = the NEW structure only (#sys1 … #sys5), never the existing plan;
     mass = one block on its own (#blk1 … #blk7: the grid, the lanes, the houses laid on the grid one by one), the piece round the mosque and the market, the whole land, the 19.12 program drawings run on this plan (general, then the derb year 0 / year 1 / later = the timeline), the open half room, the counts;
     section. */
  const W1 = [
    { n: ['التبرير', 'rationale'], img: ['kyn_plan.svg?v=1', '#state', 'res_rule_1.svg?v=5', 'res_rule_2.svg?v=5', 'res_rule_3.svg?v=5', 'res_rule_4.svg?v=5', '#sys5'] },
    { n: ['الهيكل 1:5 000', 'skeleton 1:5 000'], img: ['#sys1', '#sys2', '#sys3', '#sys4'] },
    { n: ['الكتل', 'mass'], img: ['#blk1', '#blk2', '#blk3', '#blk4', '#blk5', '#blk6', '#blk7', '#lot', 'alt1_mass.png?v=5', 'alt1_program_axo.svg?v=3', 'alt1_prog_close_0.svg?v=5', 'alt1_prog_close_1.svg?v=5', 'alt1_prog_close_2.svg?v=5', 'alt1_opt_1.svg?v=5', 'alt1_opt_2.svg?v=5', 'alt1_opt_3.svg?v=5', 'alt1_why.svg?v=5'] },
    { n: ['المقطع', 'section'], img: ['alt1_sec.svg?v=16'] }
  ];
  /* 23:05, her words through the mother session: «لما نتحدث عن 1:5000 ما تظهر غرف». Each sheet carries only what its scale carries, and the scale is written on it.
     1:5 000 (#sys1 … #sys5, on the State's sheet): no rooms, no houses. The blocks as one figure, the streets by their weight (main heavier than second-order), the derbs that end closed in her yellow, the anchors (the mosques that stay, the market by the middle one) with a reach of 130 m [ours, the value alternative 2 uses], the heights as a tone a block (edge high, middle low).
     1:1 000 (#lot, a piece round the middle mosque): blocks, derbs, the lots, the courts as voids.
     closer: the 19.12 program drawings run on this plan (prep/alt1_system_draw.py): the general axo, one derb at year 0 / year 1 / later, the three ways of the open half room. */
  let SY = null;
  const sysTag = (x, y, z, n, t, ar) => `<g class="cap" data-c="#FFC20E" data-a="${n}" data-t="${t}" data-ar="${ar || ''}" font-family="'Readex Pro',Arial,sans-serif" font-size="${z}" letter-spacing="${z * .08}" style="paint-order:stroke;stroke:#000;stroke-width:${z * .4}px"><text x="${x}" y="${y}" fill="#FFC20E" font-weight="600">${n}<tspan dx="${z * .8}" fill="#A6A7AB" font-weight="400">${t}</tspan></text></g>`;
  /* night pass 1 (mother session, on her «شوارع منطقية ازقة منطقية اكثر»): three weights at 1:5 000 and no more: the State's streets (the sheet's own, widest), her MAIN ways (straight, each passes a mosque), her SECOND ways (they step one room aside at every crossing). The alleys and the closed derbs are inside the blocks and show only at the closer scales (#blk, #lot). 1 main ways, 2 second ways, 3 anchors (mosques, the one market, 130 m), 4 heights */
  function sysSvg(n) {
    if (!SY) return stateSvg();
    const Y = '#FFC20E', W = '#F3F3ED', N = SY.numbers, on = k => n === k, sp = v => String(v).replace(/\B(?=(\d{3})+$)/g, ' ');
    /* #sys5, the last click of the rationale (night pass 4 of the mother session; Unit 03: a rationale names what is CONNECTED and what is LEFT OUT). Same grammar as
       alternative 2's rationale sheet (prep/alt2_solid.py): white = connected, grey = left out, the two words and their lists top right, rings of 24 m on the anchors.
       Connected: the mosques that stay (5 on this land; Beier maps 6), the one market, the State's streets, the bus stop on the north (alternative 2's point 525, -640),
       the families inside the block (a count: not drawable at 1:5 000). Left out: the quarry (off this sheet, south), the tin fabric itself, and the State's street rule
       as recorded in the studio log (streets of 16 m and more, no dead ends): her ways are one room wide, 4 m, and the 86 derbs end closed. The article's number was
       NOT found (the regulation here is an 11-page scan), so none is written. Capacity written as it is. */
    if (n === 5) {
      const spA = v => String(v).replace(/\B(?=(\d{3})+$)/g, ','), G = '#8C8D91', F = "font-family=\"'Readex Pro',Arial,sans-serif\" font-weight=\"600\" text-anchor=\"end\" style=\"paint-order:stroke;stroke:#000;stroke-width:4px\"";
      const fg = SY.house + SY.alley + SY.derb, tx = (y, t, c, z) => `<text x="1000" y="${y}" fill="${c}" font-size="${z}" letter-spacing="${z * .09}" ${F}>${t}</text>`;
      let q = `<path d="${SY.land}" fill="#242424"/><path d="${fg}" fill="${G}" fill-opacity=".34"/><path d="${SY.second}" fill="#000"/>`;
      q += `<path d="${SY.main}${SY.square}" fill="${W}" stroke="${W}" stroke-width="7"/><path d="${SY.market}" fill="${W}"/>`;
      q += `<g fill="none" stroke="${W}" stroke-width="1.6">` + SY.mosques.map(m => `<circle cx="${m[0]}" cy="${m[1]}" r="24"/>`).join('') + `<circle cx="525" cy="-640" r="24"/></g><circle cx="525" cy="-640" r="7" fill="#000" stroke="${W}" stroke-width="2"/>`;
      q += `<text x="525" y="-672" fill="${W}" font-size="10" letter-spacing="1" text-anchor="middle" font-family="'Readex Pro',Arial,sans-serif" font-weight="600" style="paint-order:stroke;stroke:#000;stroke-width:3px">BUS</text>`;
      q += `<text x="${SY.mk[0]}" y="${SY.mk[1] + 3}" fill="#000" font-size="9" letter-spacing="1" text-anchor="middle" font-family="'Readex Pro',Arial,sans-serif" font-weight="600">MARKET</text>`;
      q += `<path d="M880,-84v20M872,-72l8,10l8,-10" fill="none" stroke="${G}" stroke-width="1.6"/><text x="894" y="-66" fill="${G}" font-size="10" letter-spacing="1" font-family="'Readex Pro',Arial,sans-serif" font-weight="600" style="paint-order:stroke;stroke:#000;stroke-width:3px">QUARRY</text>`;
      /* night pass 5: the plan is the hero and the reason sits in the corner («على الزاوية المبرر»). Both lists are off the plan, in the black band at the bottom left
         where every 1:5 000 sheet has its caption: CONNECTED white, LEFT OUT grey, a line each, the capacity under them. The plan is untouched */
      const cap = (y, a, t, c, ar) => `<text class="cap" data-c="${c}" data-a="${a}" data-t="${t}" data-ar="${ar}" x="116" y="${y}" fill="${c}" font-size="12" letter-spacing=".9" font-family="'Readex Pro',Arial,sans-serif" style="paint-order:stroke;stroke:#000;stroke-width:4px"><tspan font-weight="700">${a}</tspan><tspan dx="9" font-weight="400">${t}</tspan></text>`;
      q += cap(-100, 'CONNECTED', `MOSQUES ${N.mosques_kept} · MARKET 1 · STATE STREETS · BUS · FAMILIES ${sp(N.families)}`, W, `موصول · ${N.mosques_kept} مساجد · سوق واحد · شوارع الدولة · الباص · ${spA(N.families)} عائلة`)
        + cap(-84, 'LEFT OUT', `QUARRY · TIN FABRIC · 16 m STREETS: WAYS ${SY.cell} m · NO DEAD ENDS: DERBS ${N.derbs}`, G, `مُخرَج · المقلع · نسيج الصفيح · شوارع 16 م: طرقها ${SY.cell} م · بلا طرق مسدودة: ${N.derbs} درب`);
      return stateSvg(q + sysTag(116, -68, 11, 'YEAR 1', `${sp(N.households_year1)} OF ${sp(N.households_today)} HOUSEHOLDS · FULL ${sp(N.households_full)}`, `السنة 1 · ${spA(N.households_year1)} من ${spA(N.households_today)} أسرة · عند الامتلاء ${spA(N.households_full)}`));
    }
    const fig = SY.house + SY.alley + SY.derb + (n < 2 ? SY.second : '');
    let h = `<path d="${SY.land}" fill="#242424"/><path d="${fig}" fill="${W}" opacity=".42" filter="url(#frost)"/><path d="${fig}" fill="${W}" fill-opacity=".88"/>`;
    if (n >= 4) h += `<path d="${SY.f3}" fill="#000" fill-opacity=".5"/><path d="${SY.f4}" fill="#000" fill-opacity=".24"/>`;
    if (n >= 2) h += `<path d="${SY.second}" fill="${on(2) ? Y : '#000'}"/>`;
    h += `<path d="${SY.main}${SY.square}" fill="${on(1) ? Y : '#000'}" stroke="${on(1) ? Y : '#000'}" stroke-width="7"/>`;
    if (n >= 3) h += `<path d="${SY.market}" fill="${on(3) ? Y : W}" stroke="${on(3) ? Y : W}" stroke-width="1"/>` + SY.mosques.map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="${N.anchor_radius_m}" fill="none" stroke="${on(3) ? Y : '#A6A7AB'}" stroke-opacity="${on(3) ? .9 : .45}" stroke-width=".7" stroke-dasharray="3 3"/>`).join('');
    const t = ['', 'MAIN WAYS · EACH PASSES A MOSQUE', 'SECOND WAYS · A JOG AT EVERY CROSSING', `ANCHORS · MOSQUES · ONE MARKET ${sp(N.market_m2)} M² · R ${N.anchor_radius_m} M`, 'HEIGHTS · 5 · 4 · 3 FLOORS'][n];
    return stateSvg(h + sysTag(116, -70, 10, '1:5 000', t));
  }
  const lotLab = (x, y, t) => `<text x="${x}" y="${y}" fill="#A6A7AB" font-family="'Readex Pro',Arial,sans-serif" font-size="3.2" letter-spacing=".5" text-anchor="middle" style="paint-order:stroke;stroke:#000;stroke-width:1.4px">${t}</text>`;
  /* 1:500, one whole block on its own: 1 her grid of 4 x 4 m rooms between the main streets, 2 the lanes (one goes through, one ends closed), then the houses laid on the grid: one, a father's and the sons' side by side, one side of the lane, a lane, the block. What a click adds is yellow */
  function blkSvg(n) {
    if (!SY || !SY.blk) return stateSvg();
    const Y = '#FFC20E', W = '#F3F3ED', B = SY.blk, H = B.houses, hh = 80, ww = hh * 1020 / 666, x0 = B.box[0] + B.box[2] / 2 - ww / 2, y0 = B.box[1] + B.box[3] / 2 - hh / 2;
    const K = [0, 0, 1, 3, 6, 12, H.length][n - 1], K0 = [0, 0, 0, 1, 3, 6, 12][n - 1];
    let h = `<path d="${SY.land}" fill="#242424"/><path d="${SY.grid}" fill="none" stroke="${n === 1 ? Y : '#4A4A4A'}" stroke-width="${n === 1 ? .16 : .1}"/><path d="${SY.main}${SY.square}" fill="#000"/>`;
    h += `<path d="${SY.second}" fill="#000"/>`;
    if (n >= 2) h += `<path d="${SY.alley}" fill="#000"/><path d="${SY.derb}" fill="${Y}" fill-opacity="${n === 2 ? 1 : .6}"/>`;
    H.slice(0, K).forEach((q, k) => { h += `<path d="${q.d}" fill="${k >= K0 ? Y : W}" fill-opacity="${k >= K0 ? 1 : .9}" stroke="#111111" stroke-width=".3"/><path d="${q.p}" fill="#161616"/>`; });
    const t = ['GRID · ROOM 4 × 4 M', 'AN ALLEY THROUGH · A DERB CLOSED · A JOG AFTER 6', 'A HOUSE · 2 × 3 ROOMS · OPEN HALF ROOM', 'FATHER · SON · SON', 'ONE SIDE OF THE LANE', 'A LANE', `THE BLOCK · ${SY.numbers.block_m[0]} × ${SY.numbers.block_m[1]} M · ${H.length} HOUSES`][n - 1];
    return stateSvg(h + sysTag(x0 + 2, y0 + hh - 2.4, 1.5, '1:500', t)).replace('viewBox="100 -720 1020 666"', `viewBox="${x0} ${y0} ${ww} ${hh}"`);
  }
  /* 1:1 000: the same plan, a piece of 300 x 196 m round the middle mosque: lots, derbs, courts as voids */
  function lotSvg() {
    if (!SY) return stateSvg();
    const Y = '#FFC20E', W = '#F3F3ED', c = SY.mk || SY.mosques[0], x0 = Math.round(c[0] - 150), y0 = Math.round(c[1] - 98);
    /* night pass 7: the market has its inside at this scale: stalls of one room on the same grid (white, a line a stall), the covered ways between them in a mid tone (they continue the streets that arrive), a yellow mark at each entrance. The mosque stands in one clean square on the grid */
    const N = SY.numbers, mk = SY.mkstall ? `<path d="${SY.market}" fill="#55534D"/><path d="${SY.mkstall}" fill="${W}" fill-opacity=".9"/><path d="${SY.mkwall}" fill="none" stroke="#111111" stroke-width=".3"/>` + SY.mkin.map(q => `<path d="M${q[0] - (q[3] ? 2 : 0)},${q[1] - (q[2] ? 2 : 0)}${q[3] ? 'h4' : 'v4'}" stroke="${Y}" stroke-width="1.4"/>`).join('') : `<path d="${SY.market}" fill="${W}"/>`;
    const h = `<path d="${SY.land}" fill="#242424"/><path d="${SY.house}" fill="${W}" opacity=".42" filter="url(#frost)"/><path d="${SY.house}" fill="${W}" fill-opacity=".88"/><path d="${SY.patio}" fill="#161616"/><path d="${SY.main}${SY.square}${SY.second}${SY.alley}" fill="#000"/><path d="${SY.derb}" fill="${Y}"/>${mk}<path d="${SY.walls}" fill="none" stroke="#111111" stroke-width=".32"/>` + lotLab(c[0], c[1] + 37, SY.mkstall ? `MARKET · ${N.stalls} STALLS` : 'MARKET') + (m => lotLab(m[0], m[1] - 24, 'MOSQUE · SQUARE'))(SY.mosques.slice().sort((p, q) => Math.hypot(p[0] - c[0], p[1] - c[1]) - Math.hypot(q[0] - c[0], q[1] - c[1]))[0]) + sysTag(x0 + 5, y0 + 190, 3.4, '1:1 000', SY.mkstall ? `LOTS · DERBS · COURTS · MARKET ${N.stalls} STALLS` : 'LOTS · DERBS · COURTS');
    return stateSvg(h).replace('viewBox="100 -720 1020 666"', `viewBox="${x0} ${y0} 300 196"`);
  }
  let E = 0, WI = 0, SJ = 0, EDGE = '', EB = null, MQ = [], PL = null, KY = null;
  /* the State's sheet over the whole karyan: the image's three corners in atlas metres (its Web Mercator box through CasaGeo) */
  /* the disk with 125: read 22.12 night in the plan's own papers (AUC, P.A-Sidi-Moumen-5000.pdf, legend on sheet 1: the only number in a circle is «EMPRISE DES VOIES»; Sidi-Moumen-RG.pdf art. 5: no round servitude). No text names it, so it is drawn as the sheet draws it: a blank reserved disk of 125 m with its number, no island, no trees, no houses. G = équipements privés d'intérêt général (RG art. 4), PK = parking (the sheet's legend) */
  function stateSvg(extra) {
    if (!PL || !KY) return '';
    const a = fr(6820.68, 18503.17), b = fr(8760.74, 18531), c = fr(6844.6, 16823.64), m = [b[0] - a[0], b[1] - a[1], c[0] - a[0], c[1] - a[1], a[0], a[1]].map(v => v.toFixed(2)).join(' ');
    const im = o => `<image href="data/state_pa_rhamna.jpg?v=1" width="1" height="1" preserveAspectRatio="none" transform="matrix(${m})" opacity="${o}"/>`;
    /* 22.12 about 21:30, her words: «التأطير لا داعي له الoutline خذ قطعة الارض كاملة لعند الشارع والان مخطط الدولة اذا في شارع سوي شارع بنفس دقة ال plans اللي فالموقع بس هذا للان». So no outline: the whole plot as ground, up to the streets, and the State's streets cut through it (data/alt1_plot.json, prep/alt1_plot.py); the State's sheet stays only as the faint surroundings */
    /* 22.12 about 21:35, her words: «الشوارع لازم حرفيا شوارع … تخيل مخطط الدولة تنفذ يعني البوليفارد المدارس الخ سوي ال program تبع الدولة على ارض الواقع عشان نلبسه ال grid». The State's sheet as if carried out: roadway, pavements and centre line of each street, the boulevard and its planted strips, the round place, the reserved plots hatched like the site's State sheet with the code the sheet writes on them. Pavement width, the round place's middle and the trees are [value] (prep/alt1_plot.py) */
    /* 22.12 about 21:40, her words: «اللغة البصرية لازم تطابق اللي استعملانها قبل وليش اخفيت السياق خليه». So the sheet is the site's own karyan plan 1:2000 (data/kyn_plan.svg, same frame as the sheet before it): its city around, pavements, pitches and trees stay as drawn, its mosques stay as drawn, and only what stands on the karyan's ground is taken off. The State's raster is no longer shown */
    /* 22.12 about 21:45, her words: «لا هذه مو لغتنا ارجع لمخطط 1:1000». The tones and marks are now those of the site's State sheet 1:1000 (data/inv_state_plan.svg): black page and black streets with no pavement or centre line, block ground #161616, reserved plots #101010 under the yellow 45 deg hatch with a yellow line, planted strips #0E0E0E with a #454545 line, white bold codes with a black halo; the city around stays, quieter */
    const ns = 'vector-effect="non-scaling-stroke"', ky = h => `<svg x="100" y="-720" width="1020" height="666" viewBox="0 0 510 333">${h}</svg>`;
    /* 22.12 about 21:50, her words: «ايش الهاتش المفروض سور وبداخله مدرسة اذا الprogram مدرسة اذا حديقة سوي حديقة من ناحية لغة الفكرة شوف ال 1:2000 في اضواء على الشارع خطوط الشارع بس مو كرنج وفاقع … والشجر ما سوينا دائرة داخلها نقطة راجع اللغة». So, in the language of the karyan plan 1:2000 (prep/karyan_plan_site.py): the city around at full tone with its own trees and lamps; a street = the black page, a #343434 hairline for the kerb, lamps with the plan's own glow; the tree = the plan's own tree; no hatch and no yellow. A school = its wall and the school inside, taken as drawn from the site's State sheet 1:1000 (inv_state_plan.svg, groups 13, 14, 15b, in its real place); a garden = ground and trees; a parking = its bays; a plot whose code is not decoded (G, P) or has no drawing yet (M) = its wall alone and the code */
    const T = PL.tree, tr = (q, i, w) => `<g transform="translate(${q[0]} ${q[1]}) rotate(${i * 67 % 360}) scale(${(1.5 + (i * 7 % 5) * .18).toFixed(2)})"><path d="${T.crown}" fill="${w}" fill-opacity=".12" stroke="${w}" stroke-width=".14" stroke-linejoin="round"/><path d="${T.arcs}" fill="none" stroke="${w}" stroke-width=".1" stroke-linecap="round"/></g>`;
    const wall = q => `<path d="${q.d}" fill="#101010" stroke="#8C8D91" stroke-width=".3" stroke-dasharray="1.2 .8"/>`, gd = PL.plots.filter(q => q.k === 'garden'), pk = PL.plots.filter(q => q.k === 'parking'), rs = PL.plots.filter(q => q.k === 'reserved' || q.k === 'mosque');
    return `<svg viewBox="100 -720 1020 666" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Alternative 1: the whole plot with the State's program carried out, the mosques kept"><defs><clipPath id="altW"><rect x="100" y="-720" width="1020" height="666"/></clipPath><pattern id="altBay" width="2.5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(4)"><path d="M0,0V5" stroke="#454545" stroke-width=".14"/></pattern>${pk.map((q, i) => `<clipPath id="altP${i}"><path d="${q.d}"/></clipPath>`).join('')}</defs><g clip-path="url(#altW)">${ky(KY[0])}<path d="${PL.plot}" fill="#1B1B1B"/><path d="${PL.walk}${PL.road}" fill="#000"/><path d="${PL.road}" fill="none" stroke="#343434" stroke-width=".14"/>${rs.map(wall).join('')}${pk.map(q => `<path d="${q.d}" fill="#101010"/><path d="${q.d}" fill="url(#altBay)" stroke="#454545" stroke-width=".16"/>`).join('')}${gd.map(q => `<path d="${q.d}" fill="#0E0E0E" stroke="#454545" stroke-width=".16"/>`).join('')}<path d="${PL.belts}${PL.isle}" fill="#000"/><text x="300.5" y="-555.4" fill="#A6A7AB" font-family="Arial,Helvetica,sans-serif" font-size="6" text-anchor="middle">125</text><svg x="551.3" y="-456.8" width="400" height="400" viewBox="577.72 44.12 2214.36 2214.36">${KY[2]}</svg>${PL.trees.map((q, i) => tr(q, i, '#F3F3ED')).join('')}${gd.map((q, j) => [[-6, -12], [5, -2], [-3, 9], [7, 14]].map((o, i) => tr([q.x + o[0], q.y + o[1]], i + j, '#F3F3ED')).join('')).join('')}${PL.lamps.map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="6.4" fill="url(#lampg)"/><circle cx="${q[0]}" cy="${q[1]}" r=".4" fill="#F3F3ED" opacity=".8"/>`).join('')}${extra || ''}${ky(KY[1])}<g fill="#A6A7AB" font-family="Arial,Helvetica,sans-serif" text-anchor="middle" font-size="6">${PL.plots.filter(q => q.k !== 'school').map(q => `<text x="${q.x}" y="${q.y}" dy=".35em">${q.c}</text>`).join('')}</g></g></svg>`;
  }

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
#altPage .ad svg:first-child,#altPage .ad svg:last-child,#altPage .ai.b img,#altPage .ai.b svg{cursor:pointer}
#altPage .ai svg{display:block;width:100%;height:100%;min-height:0}
#altPage .ap{display:grid;gap:10px 14px;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:auto;grid-auto-rows:minmax(0,1fr)}
#altPage .ap.tr{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}
#altPage .ts{position:relative;flex:none;width:min(100%,calc((100vh - 190px)*4/3));aspect-ratio:4/3}
#altPage .ts img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.38;user-select:none;pointer-events:none;-webkit-user-drag:none}
#altPage .ts svg{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair;-webkit-user-select:none;user-select:none}
#altPage .tm{display:flex;gap:4px;color:#8C8D91;font:400 16px ${F};user-select:none;-webkit-user-select:none}#altPage .tm span{cursor:pointer;min-width:38px;height:38px;display:flex;align-items:center;justify-content:center}
#altPage .pd{grid-column:1/-1;color:#5c5d60;font:400 11px ${F}}#altPage .pc{cursor:pointer;transition:filter .25s,opacity .25s}#altPage .ap.zz .pc,#altPage .ap.zz .pd{filter:blur(9px);opacity:.4}#altPage .ap{position:relative}#altPage .pz{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(100%,calc((100vh - 190px)*1.333));z-index:3;display:flex;flex-direction:column}#altPage .pf svg,#altPage .pf img{display:block;width:100%;height:100%}
#altPage .pc{display:flex;flex-direction:column;justify-content:center;min-width:0;min-height:0}
#altPage .pf{width:100%;aspect-ratio:4/3;flex:0 1 auto;min-height:0}#altPage .pf.e{border:1px dashed rgba(243,243,237,.55)}
#altPage .pt,#altPage .ps{flex:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#altPage .pt{color:#F3F3ED;font:500 13px ${F};padding:8px 0 0}#altPage .pt b{color:#FFFFFF;font-weight:600;margin-inline-end:.7em}
#altPage .ps{color:#5c5d60;font:400 11px ${F};padding:2px 0 0}
#altPage nav{display:flex;gap:2px;align-items:center;justify-content:center;padding:8px 0 14px;white-space:nowrap}
#altPage nav button.t{color:#F3F3ED;font-weight:600;padding:3px 12px 3px 0}
#altMenu{position:fixed;z-index:950;display:flex;flex-direction:column;align-items:flex-start;max-width:340px;animation:smBox .17s both}
html[dir=rtl] #altMenu{align-items:flex-end}#altMenu[hidden]{display:none}
#altMenu button{display:block;background:#0A0A0A;color:#fff;border:0;border-radius:0;margin:0;padding:2px 4px;text-align:start;cursor:pointer;width:max-content;max-width:100%;animation:smIn .18s both;animation-delay:var(--d,0ms)}
#altMenu button:nth-child(1){margin-inline-start:9px}#altMenu button:nth-child(2){margin-inline-start:18px}#altMenu button:nth-child(3){margin-inline-start:27px}
#altMenu button b{display:flex;gap:6px;align-items:baseline;font:700 16px/1.2 Arial,sans-serif;letter-spacing:0}
#altMenu button b small{font:9px 'Readex Pro',Arial;color:#aaa}#altMenu button b em{font-style:normal;font-weight:400;font-family:Arial,sans-serif}
html[lang=ar] #altMenu button b,html[lang=he] #altMenu button b{font:500 13px/1.55 'Noto Kufi Arabic',Tahoma,sans-serif}
#altMenu button:hover b,#altMenu button:focus-visible b,#altMenu button.on b{color:#FFC20E}
#altPage nav button{background:none;border:0;color:#8C8D91;font:500 13px ${F};padding:3px 8px;cursor:pointer;border-bottom:1px solid transparent}
#altPage nav button.no{color:#5c5d60}#altPage nav button:hover{color:#F3F3ED}#altPage nav button.on{color:#FFFFFF;border-bottom-color:#FFFFFF}
#altPage nav i{width:1px;height:12px;background:#3a3a3a;margin:0 7px}
@media (max-width:700px){#altPage .as{padding:14px 14px 0}#altPage .ai.g4{grid-template-columns:1fr}#altPage .ap{grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 12px}
#altPage nav{justify-content:flex-start;overflow-x:auto;padding:8px 10px 14px;scrollbar-width:none}}
#altPage .ws{display:contents}#altPage .ac{display:none}
#altPage.ph .as{padding:10px 10px 0;display:flex;flex-direction:column}
#altPage.ph .ai{display:block;flex:0 1 auto;min-height:0;height:auto;overflow:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}
#altPage.ph .ai img,#altPage.ph .ai svg{width:100%;height:auto}#altPage.ph .ai .wd{max-width:none}
#altPage.ph .ai svg .cap{display:none}
#altPage.ph .ac{display:block;flex:none;padding:8px 2px 4px;font:400 12px/1.55 ${F};color:#A6A7AB}#altPage.ph .ac:empty{display:none}
#altPage.ph .ac p{margin:0}#altPage.ph .ac b{font-weight:600;margin-inline-end:.6em}
#altPage.ph nav{justify-content:space-between;overflow:hidden;padding:6px 6px 12px;gap:0}
#altPage.ph nav .ws{display:flex;flex:1 1 auto;min-width:0;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}
#altPage.ph nav .ws::-webkit-scrollbar,#altPage.ph .ai::-webkit-scrollbar{display:none}
#altPage.ph nav button{flex:none;padding:9px 9px}#altPage.ph nav button.t{padding:9px 8px 9px 4px}#altPage.ph nav i{display:none}`;
  document.head.appendChild(css);

  /* atlas metres -> her frame (the karyan square lies flat), y down for the screen */
  const A = 33.3 * Math.PI / 180, ca = Math.cos(A), sa = Math.sin(A);
  const fr = (X, Y) => { const dx = X - 7590, dy = Y - 17400; return [dx * ca + dy * sa + 520, dx * sa - dy * ca - 310] };
  const pathOf = (p, z) => 'M' + p.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join('L') + (z ? 'Z' : '');
  /* the pit's far cliff as Claude read it from SRTM + the aerial (+-35 m), off the sheet since the relief lines show it: frame x, screen y = 1211,250 1105,350 962,325 872,446 639,452 398,454 199,393 */
  const VW = 1240, VH = 1190;   // one sheet in metres: the karyan and the whole Chabou
  let pg = null;
  function draw() {
    Promise.all([
      fetch('data/rhamna_tracing.json?v=1').then(r => r.json()),
      fetch('data/contours5.json?v=1').then(r => r.ok ? r.json() : null).catch(() => null)
    ]).then(([t, c5]) => {
      const k = t.scale || 10;
      const dec = a => { let x = a[0], y = a[1]; const o = [fr(x / k, y / k)]; for (let i = 2; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; o.push(fr(x / k, y / k)) } return o };
      const ep = dec(t.layers.edge[0]), edge = pathOf(ep, 1), now = t.layers.now.map(a => pathOf(dec(a))).join('');
      { const xs = ep.map(q => q[0]), ys = ep.map(q => q[1]), x0 = Math.min(...xs) - 70, y0 = Math.min(...ys) - 70; EDGE = edge; EB = [x0, y0, Math.max(...xs) + 70 - x0, Math.max(...ys) + 70 - y0].map(v => +v.toFixed(0)) }
      Promise.all([fetch('data/beier.json?v=1').then(r => r.json()), fetch('data/alt1_plot.json?v=4').then(r => r.json()), fetch('data/kyn_plan.svg?v=1').then(r => r.text()), fetch('data/inv_state_plan.svg?v=1').then(r => r.text()), fetch('data/alt1_sys.json?v=7').then(r => r.ok ? r.json() : null).catch(() => null)]).then(([b, pl, kt, it, sy]) => { SY = sy; MQ = b.mosques.map(q => fr(q[0], q[1])); PL = pl; { const d = new DOMParser().parseFromString(kt, 'image/svg+xml').documentElement, keep = /^(02|03|04 |05 |15|16 )/, mq = /^14/, o = ['', '', '']; for (const g of d.querySelectorAll('defs,g[id]')) { const id = g.getAttribute('id') || ''; if (g.tagName === 'defs' || keep.test(id)) o[0] += g.outerHTML; else if (mq.test(id)) o[1] += g.outerHTML } for (const g of new DOMParser().parseFromString(it, 'image/svg+xml').documentElement.querySelectorAll('g[id]')) if (/^(13|14|15b)/.test(g.getAttribute('id'))) o[2] += g.outerHTML; KY = o } if (pg && !pg.hidden) { pg.querySelector('.ai').dataset.k = ''; sheet() } }).catch(() => { if (pg && !pg.hidden) { pg.querySelector('.ai').dataset.k = ''; sheet() } });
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
  /* the sheets of alternative 2 (the quarry session's own files; the first is the base, the rest its draft) */
  /* 22.12 about 22:50, her words: «الداتا اللي جمعناها لازم نثبتها انه ليش المقلع وايش لقينا» and «تاريخه»: the first step, the base with one reason lit per press, then its history (prep/alt2_evidence.py) */
  const B2S = [{ n: ['لماذا هنا', 'why here'], img: Array.from({ length: 12 }, (_, i) => { const s = 'alt2_ev_' + String(i + 1).padStart(2, '0') + '.svg?v=6', p = { 0: 1, 4: 4, 5: 2, 6: 3, 11: 5 }[i]; return p ? [s, 'alt2_evp_' + p + '.svg?v=1'] : s }) }, { n: ['الهيكل 1:5 000', 'skeleton 1:5 000'], img: ['alt2_skel.svg?v=12'], cap: { 0: [['المراسي · 130 م', 'ANCHORS · 130 m', '#F3F3ED']] } }, { n: ['الكتل', 'mass'], img: ['alt2_plan.svg?v=6', 'alt2_mass.svg?v=8'] }, { n: ['المقطع', 'section'], img: ['alt2_sec.svg?v=11'] }, { n: ['التبرير', 'rationale'], img: ['alt2_why.svg?v=10'], cap: { 0: [['موصول · الباص · الترام · المساجد · السوق · العمل', 'CONNECTED · BUS · TRAM · MOSQUES · MARKET · WORK', '#F3F3ED'], ['مُخرَج · النسيج · SP في الحفرة · شوارع 16 م', 'LEFT OUT · FABRIC · SP IN THE PIT · 16 m STREETS', '#8C8D91'], ['الأسر · 6,468 من 9,014', 'HOUSEHOLDS · 6,468 of 9,014', '#F3F3ED']] } }, { n: ['خيارات', 'options'], img: ['alt2_v1_plan.svg?v=5', 'alt2_v1_sec.svg?v=5', 'alt2_v2_plan.svg?v=5', 'alt2_v2_sec.svg?v=4', 'alt2_v3_plan.svg?v=5', 'alt2_v3_sec.svg?v=3', 'alt2_v4_plan.svg?v=4', 'alt2_v4_sec.svg?v=2'], cap: { 0: [['الأسر · 6,468 من 9,014', 'HOUSEHOLDS · 6,468 of 9,014', '#F3F3ED']], 1: [['الأسر · 6,468 من 9,014', 'HOUSEHOLDS · 6,468 of 9,014', '#F3F3ED']], 2: [['الأسر · 1,304 من 9,014 · الأقصى 2,934', 'HOUSEHOLDS · 1,304 of 9,014 · max 2,934', '#F3F3ED']], 3: [['الأسر · 1,304 من 9,014 · الأقصى 2,934', 'HOUSEHOLDS · 1,304 of 9,014 · max 2,934', '#F3F3ED']], 4: [['الأسر · 918 من 9,014', 'HOUSEHOLDS · 918 of 9,014', '#F3F3ED']], 5: [['الأسر · 918 من 9,014', 'HOUSEHOLDS · 918 of 9,014', '#F3F3ED']], 6: [['الطوابق · 13 · الأسر · 9,303 من 9,014', 'FLOORS · 13 · HOUSEHOLDS · 9,303 of 9,014', '#F3F3ED']], 7: [['الطوابق · 13 · الأسر · 9,303 من 9,014', 'FLOORS · 13 · HOUSEHOLDS · 9,303 of 9,014', '#F3F3ED']] } }];
  const ENT = [{ n: ['مبادئ التصميم', 'design principles'], w: [{ pr: 1 }] }, { n: ['البديل 1', 'alternative 1'], w: W1 }, { n: ['البديل 2', 'alternative 2'], d: 1, w: B2S }];
  /* her section A-A in the frame of alternative 2's section (data/alt2_sec.svg: 1440 m wide, 1 unit = 1 m, the true-scale strip stands on y 470), with that sheet's scale bar */
  const SEC = `<svg viewBox="-720 60 1440 450" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Alternative 1: section A-A of the scheme, in the frame and at the scale of alternative 2's section"><image href="data/res_sec_A.svg?v=2" x="-245.5" y="444.2" width="491" height="32.5"/><g stroke="#A6A7AB" stroke-width="1" fill="none" vector-effect="non-scaling-stroke"><path d="M470,494V500H670V494M570,496V500"/></g><g fill="#8C8D91" font-family="Arial,sans-serif" font-size="13" text-anchor="middle"><text x="470" y="488">0</text><text x="570" y="488">100</text><text x="670" y="488">200 m</text><text x="714" y="462" text-anchor="end">z × 1</text></g></svg>`;
  /* every sheet of the open entry in one line: [word, sheet] */
  const flat = () => { const o = []; ENT[E].w.forEach((w, i) => { if (w.pr) o.push([i, 0]); else w.img.forEach((x, j) => o.push([i, j])) }); return o };
  /* night pass 6 of the mother session (23.12), the shell on a phone, by device rule (narrow, or touch and not wide), never by shrinking type; a laptop is untouched.
     1 the bar always fits: the entry's name, back, forward and close stand still, the words between them are one row that slides under the finger, the current word in view.
     2 the sheet uses the height: a drawing fills the width and sits at the top; a wide one (wider than 1.7 : 1, the sections) takes the height and is panned sideways.
     3 the captions of a drawing (every element of class cap: its words are in data-a, data-t, data-ar) leave the drawing and are page text under it, through Locale.
       A word of ENT may also carry cap: { <sheet index>: [[ar, en, colour], …] } for drawings that are image files (the quarry session's sheets) */
  const PH = () => matchMedia('(max-width:700px)').matches || (matchMedia('(pointer:coarse)').matches && matchMedia('(max-width:900px)').matches);
  function phone() {
    const ai = pg.querySelector('.ai'); let ac = pg.querySelector('.ac');
    if (!ac) { ac = document.createElement('div'); ac.className = 'ac'; ac.dir = 'auto'; ai.after(ac) }
    ai.querySelectorAll('.wd').forEach(x => { x.classList.remove('wd'); x.style.width = x.style.height = '' });
    if (!pg.classList.contains('ph') || ai.hidden) { ac.innerHTML = ''; return }
    const w = ENT[E].w[WI], line = (c, ar, en) => `<p style="color:${c}">${L(ar || en, en)}</p>`;
    ac.innerHTML = [...ai.querySelectorAll('svg .cap')].map(g => line(g.dataset.c === '#FFC20E' ? '#A6A7AB' : g.dataset.c, g.dataset.ar, `<b${g.dataset.c === '#FFC20E' ? ' style="color:#FFC20E"' : ''}>${g.dataset.a}</b>${g.dataset.t}`)).join('')
      + ((w.cap && w.cap[SJ]) || []).map(q => line(q[2] || '#A6A7AB', q[0], q[1])).join('');
    const els = [...ai.children]; if (els.length !== 1) return;
    const el = els[0], wide = r => { if (!(r > 1.7)) return; const as = ai.parentNode, H = Math.round(Math.max(180, Math.min(as.clientHeight - ac.offsetHeight - 12, innerHeight * .56))); el.classList.add('wd'); el.style.height = H + 'px'; el.style.width = Math.round(H * r) + 'px' };
    if (el.tagName === 'IMG') { if (el.complete && el.naturalHeight) wide(el.naturalWidth / el.naturalHeight); else el.addEventListener('load', () => { if (el.isConnected && pg.classList.contains('ph')) wide(el.naturalWidth / el.naturalHeight) }, { once: true }) }
    else if (el.viewBox && el.viewBox.baseVal && el.viewBox.baseVal.height) wide(el.viewBox.baseVal.width / el.viewBox.baseVal.height);
  }
  function sheet() {
    const w = ENT[E].w[WI], ad = pg.querySelector('.ad'), ai = pg.querySelector('.ai'), ap = pg.querySelector('.ap');
    pg.classList.toggle('ph', PH());
    ad.hidden = true; ai.hidden = !!w.pr; ap.hidden = !w.pr;
    /* a frame per point: empty, it waits for her sketch; under it the point and where it came from */
    if (w.pr) { prDraw(ap); phone(); return }
    const a = [].concat(w.img[SJ] || []), k = a.join('|');
    if (ai.dataset.k !== k) { ai.dataset.k = k; ai.className = 'ai b' + (a.length > 1 ? ' g4' : ''); ai.innerHTML = a.map(x => x === '#state' ? stateSvg() : x === '#sec' ? SEC : x.slice(0, 4) === '#sys' ? sysSvg(+x.slice(4)) : x === '#lot' ? lotSvg() : x.slice(0, 4) === '#blk' ? blkSvg(+x.slice(4)) : `<img alt="" draggable="false" src="data/${x}">`).join(''); ai.scrollLeft = ai.scrollTop = 0 }
    phone();
  }
  function nav() {
    const e = ENT[E], f = flat(), at = f.findIndex(q => q[0] === WI && q[1] === SJ);
    pg.querySelector('nav').innerHTML = `<button type="button" class="t" dir="auto" data-c="m">${L(e.n[0], e.n[1])}${e.d ? ' · ' + L('مسودة', 'draft') : ''}</button><button type="button" data-c="p"${at <= 0 ? ' class="no"' : ''}>‹</button><span class="ws">`
      + e.w.map((w, i) => w.n ? `<button type="button" dir="auto" data-c="${i}"${i === WI ? ' class="on"' : w.img.length ? '' : ' class="no"'}>${L(w.n[0], w.n[1])}</button>` : '').join('')
      + `</span><button type="button" data-c="n"${at >= f.length - 1 ? ' class="no"' : ''}>›</button><i></i><button type="button" data-c="x">✕</button>`;
    const o = pg.querySelector('nav .on'), ws = pg.querySelector('nav .ws'); if (o && ws && pg.classList.contains('ph')) { const a = o.getBoundingClientRect(), b = ws.getBoundingClientRect(); ws.scrollLeft += a.left - b.left - (b.width - a.width) / 2 }
  }
  /* the list of the header word, in the language of the site's section lists; it opens under the header word, and above the entry's name at the foot of the page */
  let mn = null;
  function menuClose() { if (mn) mn.hidden = true; document.querySelectorAll('#d17sec [data-s=alt].open').forEach(b => b.classList.remove('open')) }
  function menu(btn, up) {
    if (!mn) { mn = document.createElement('nav'); mn.id = 'altMenu'; mn.hidden = true; document.body.appendChild(mn); mn.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return; menuClose(); open(+b.dataset.i) }); document.addEventListener('click', e => { if (mn && !mn.hidden && !e.target.closest('#altMenu,[data-s=alt],#altPage nav .t')) menuClose() }, true) }
    if (!mn.hidden) { menuClose(); return }
    try { window.SecMenu && SecMenu.close() } catch (e) { }
    const on = pg && !pg.hidden ? E : -1;
    mn.innerHTML = ENT.map((e, i) => `<button type="button" data-i="${i}"${i === on ? ' class="on"' : ''} style="--d:${i * 85}ms"><b><small>0${i + 1}</small>${L(e.n[0], e.n[1])}<em>↗</em></b></button>`).join('');
    mn.hidden = false; const r = btn.getBoundingClientRect(), rtl = document.documentElement.dir === 'rtl';
    mn.style.top = up ? 'auto' : (r.bottom + 4) + 'px'; mn.style.bottom = up ? (innerHeight - r.top + 4) + 'px' : 'auto';
    if (rtl) { mn.style.right = (innerWidth - r.right) + 'px'; mn.style.left = 'auto' } else { mn.style.left = r.left + 'px'; mn.style.right = 'auto' }
    const m = mn.getBoundingClientRect(); if (m.right > innerWidth - 12) { mn.style.left = Math.max(12, innerWidth - 12 - m.width) + 'px'; mn.style.right = 'auto' } if (m.left < 12) { mn.style.left = '12px'; mn.style.right = 'auto' }
    if (!up) btn.classList.add('open');
  }
  function build() {
    pg = document.createElement('div'); pg.id = 'altPage'; pg.hidden = true;
    pg.innerHTML = '<div class="as"><div class="ad r" hidden></div><div class="ai" hidden></div><div class="ap" hidden></div></div><nav></nav>'; document.body.appendChild(pg);
    pg.addEventListener('click', e => {
      const b = e.target.closest('button'); e.stopPropagation();
      if (!b) { if (e.target.closest('.ai')) step(1); return }
      const c = b.dataset.c;
      if (c === 'm') menu(b, true); else if (c === 'x') close(); else if (c === 'p' || c === 'n') step(c === 'p' ? -1 : 1); else show(E, +c, 0);
    });
    addEventListener('keydown', e => {
      if (!pg || pg.hidden) return; const k = e.key;
      if (k === 'Escape') { if (mn && !mn.hidden) menuClose(); else close() } else if (k === 'ArrowRight' || k === 'PageDown') step(1); else if (k === 'ArrowLeft' || k === 'PageUp') step(-1); else return;
      e.preventDefault(); e.stopImmediatePropagation();
    }, true);
    draw();
  }
  /* an entry, a word in it, a sheet in the word; a word with no sheet yet sends to the nearest one that has */
  function show(e, w, j) {
    E = Math.max(0, Math.min(ENT.length - 1, e || 0)); const ws = ENT[E].w; WI = Math.max(0, Math.min(ws.length - 1, w || 0));
    if (!ws[WI].pr && !ws[WI].img.length) { const f = flat(); WI = (f.find(q => q[0] > WI) || f[f.length - 1])[0]; j = 0 }
    SJ = ws[WI].pr ? 0 : Math.max(0, Math.min(ws[WI].img.length - 1, j || 0)); sheet(); nav();
  }
  /* one sheet on or back, through the words of the entry; it stops at the entry's ends */
  function step(d) { const f = flat(), q = f[f.findIndex(q => q[0] === WI && q[1] === SJ) + d]; if (q) show(E, q[0], q[1]) }
  function open(e, w, j) { if (!pg) build(); try { window.SecMenu && SecMenu.close() } catch (x) { } menuClose(); pg.hidden = false; show(e, w, j) }
  function close() { menuClose(); if (pg) pg.hidden = true }
  addEventListener('resize', () => { if (pg && !pg.hidden) { fit(); const was = pg.classList.contains('ph'); pg.classList.toggle('ph', PH()); phone(); if (was !== pg.classList.contains('ph')) nav() } });

  /* the word in the header, after KARYAN; kept there if the header is rebuilt, and it follows the language */
  function word() {
    const seg = document.querySelector('#d17sec'); if (!seg) return;
    let b = seg.querySelector('[data-s=alt]');
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.dataset.s = 'alt'; seg.appendChild(b); b.addEventListener('click', e => { e.stopPropagation(); menu(b) }) }
    const v = L('البديلين', 'ALTERNATIVES'); if (b.innerHTML !== v) b.innerHTML = v;
  }
  word(); setInterval(word, 1200);
  addEventListener('casa:lang', () => { word(); if (pg && !pg.hidden) { nav(); sheet() } });
  /* straight to a sheet: index.html?alt=p (design principles), ?alt=a1 (alternative 1), ?alt=a2 (alternative 2); add &w=1…4 for the word and &s=1… for the sheet inside it. The earlier links still open: ?alt=<number> alone = the principles, with &b=1…3 = alternative 1 (rules, program, mass), with &c=1…4 = that word of alternative 2 */
  { const u = new URLSearchParams(location.search), q = u.get('alt'); if (q !== null) { const f = () => { const b = +u.get('b'), c = +u.get('c'), w = (+u.get('w') || 1) - 1, j = (+u.get('s') || 1) - 1; if (q === 'a1') open(1, w, j); else if (q === 'a2') open(2, w, j); else if (b) open(1, b === 3 ? 1 : 0, b === 2 ? 2 : b === 3 ? 1 : 0); else if (c) open(2, Math.min(c, 6) - 1, c > 6 ? (c - 6) * 2 : 0); else open(0) }; if (document.readyState === 'loading') addEventListener('DOMContentLoaded', f); else f() } }
  return { open, close, get on() { return !!pg && !pg.hidden } };
})();
