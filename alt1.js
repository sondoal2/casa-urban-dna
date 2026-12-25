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
  { const HE = { process: 'תהליך', 'ALTERNATIVES': 'חלופות', 'alternatives': 'חלופות', 'position': 'עמדה', 'skeleton 1:5 000': 'שלד 1:5 000', 'mass': 'מסות',
      'section': 'חתך', 'rationale': 'נימוק', 'back': 'חזרה', 'principles': 'עקרונות התכנון',
      'estranged in the new place': 'זרות במקום החדש', 'staying to escape the city': 'נשארים כדי לברוח מהעיר', 'transport, near work': 'תחבורה וקרבה לעבודה',
      'a city within a city': 'עיר בתוך עיר', 'the Islamic city': 'העיר האסלאמית', 'women and the semi-private': 'נשים והחצי־פרטי',
      'one concentrated market': 'שוק מרוכז אחד', 'shops of the residents': 'חנויות של התושבים', 'building around the karyan': 'בנייה סביב הקריאן',
      'stigma, an aesthetic answer': 'סטיגמה, מענה אסתטי', 'talk with R. Beier': 'שיחה עם ר. בייר', 'the tutors': 'המנחים', 'rules': 'כללים', 'draft': 'טיוטה', 'existing': 'מצב קיים', 'why here': 'למה כאן', 'V1 · lifted': 'V1 · מסות מורמות', 'V2 · cliff homes': 'V2 · בתי המצוק', 'V3 · bridges': 'V3 · גשרים מיושבים', 'V4 · high edge': 'V4 · שוליים גבוהים', 'options': 'אפשרויות', 'HOUSEHOLDS · 1,304 of 9,014 · max 2,934': 'משקי בית · 1,304 מתוך 9,014 · מרב 2,934', 'HOUSEHOLDS · 918 of 9,014': 'משקי בית · 918 מתוך 9,014', 'FLOORS · 13 · HOUSEHOLDS · 9,303 of 9,014': 'קומות · 13 · משקי בית · 9,303 מתוך 9,014', 'CONNECTED · BUS · TRAM · MOSQUES · MARKET · WORK': 'מחובר · אוטובוס · רכבת קלה · מסגדים · שוק · עבודה', 'LEFT OUT · FABRIC · SP IN THE PIT · 16 m STREETS': 'נשאר בחוץ · המרקם · SP בבור · רחובות 16 מ׳', 'HOUSEHOLDS · 6,468 of 9,014': 'משקי בית · 6,468 מתוך 9,014', 'ANCHORS · 130 m': 'עוגנים · 130 מ׳', 'HOUSEHOLDS · 2,934': 'משקי בית · 2,934', 'HOUSEHOLDS · 918': 'משקי בית · 918', 'FLOORS · 13 · HOUSEHOLDS · 9,303': 'קומות · 13 · משקי בית · 9,303', 'program': 'פרוגרמה', 'design principles': 'עקרונות התכנון', 'alternative 1': 'חלופה 1', 'alternative 2': 'חלופה 2', 'near': 'קרוב', 'thresholds': 'ספים', 'stigma': 'סטיגמה' };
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
  /* 23.12 19:40: frames 3 and 4 are her own iPad sketches (prep/sources/her-sketches-23.12), her words: «احس لو نسويهن كولاج نبرز الصفيح والغسيل؟ نركبه على الصور؟ والمواد بس؟» «اه اه وابيض واسود حطهن». Her line turned light on black, untouched, and the photo she traced over shows through one material only: 3 = the laundry, 4 = the tin (prep/pr_collage.py). The stair symbol and data/pr_4_sketch5.svg are no longer shown, both still here */
  const PIM = ['pr_e1.jpg?v=1', 'pr_e2.jpg?v=1', 'pr_f3.jpg?v=2', 'pr_f4.jpg?v=2'], PZI = ['pr_f1.jpg?v=2', 'pr_f2.jpg?v=2'], PMN = ['19', '170'].map(n => '<svg class="pm" viewBox="0 0 1200 900" direction="ltr"><text class="n" x="44" y="850">' + n + '<tspan class="u"> m</tspan></text></svg>');   /* 24.12 afternoon, her words «حطهن فالموقع نشوف»: the row is four photos of one kind (eye level, black and white). 1 and 2 are the frames found in Al3omk Q2AyhJnC-Xw (prep/pr_eye.py), photo and number only, no yellow until she traces them; a click gives way to the plan with the measure (PZI + PMS: her edge and the bus stops, Beier's blocks 9-15). 3 and 4 have no plan, their click stays the photo large */   /* 24.12 13:10, her words «مستخسرة الترايسينج تبعي راح على الفاضي ممكن تستعمل اجزاء منه كأبراز بالاصفر»: in 3 and 4 the yellow is her own line over a light tint; «مدينة داخل مدينة ممكن تحط نص ... البلوكات وتقسيمهن ارقامهن»: Beier's blocks and their numbers on 2 */   /* 24.12, her verdict «مو كلها نفس اللغة البصرية»: one family (prep/pr_family.py): photo + one flat yellow + one number; the sheets pr_1_near, pr_2_city and her two collages are kept as files, off the page */
  /* 23.12 20:07, after the drawing critique she read («اوك عدل»): one measured element on frame 3, beside her sketch and over nothing of hers. 2.0 m = median width of the alleys in her tracing (prep/pr_derb_width.py: middle line of the open ground between her traced houses, gaps narrower than 8 m, 15,952 points; half of them 1.4 to 3.2 m). It is the tracing's figure, not the width of the alley in the sketch, and the source line says so. The dashed line runs along the foot of the house front she drew: house behind it, shared ground and the laundry in front. Frame 4 has no measure: no sourced height of a karyan house front or share of tin houses was found in CONTEXT.md or data/beier.json */
  const PMS = { 0: '<svg class="pm" viewBox="0 0 1200 900" direction="ltr"><path class="e" d="M-321.2 259.9L-258.5 419.3L-293.4 513.8L-328.8 550.3L-416.2 557.2L-379.9 1289.2L1176.8 1289.3L1449.3 1193.7L1411.9 967.9L1300.3 979.0L1121.9 970.4L1117.5 931.4L1077.6 928.5L1069.2 894.6L1048.1 886.1L1044.3 554.9L974.4 498.2L791.2 546.9L662.9 303.1L-321.2 259.9Z"/><text class="s" x="48" y="700">tram 750 m</text><text class="n" x="44" y="850">19<tspan class="u"> m</tspan></text></svg>', 1: '<svg class="pm" viewBox="0 0 1200 900" direction="ltr"><path class="k" d="M698.7 105.2L703.1 110.8L705.6 117.9L709.2 124.6L710.8 132.0L714.2 138.8L717.9 145.5L720.3 152.7L723.0 159.7L726.4 166.5L728.9 173.5L731.6 180.6L735.0 187.4L737.7 194.5L740.2 201.5L742.7 208.5L746.3 215.4L748.8 222.4L752.4 229.3L754.9 236.3L757.5 243.3L760.1 250.4L763.6 257.2L766.2 264.3L768.7 271.4L772.3 278.1L773.8 285.4L777.3 292.3L779.8 299.3L783.4 306.1L785.9 313.1L787.4 320.5L792.0 327.0L794.6 334.1L797.2 341.1L799.7 348.1L803.3 355.0L805.8 362.0L809.4 368.9L811.9 375.9L814.4 382.9L817.1 390.0L820.5 396.8L823.2 403.9L824.7 411.2L825.1 418.7L825.6 426.2L826.2 433.7L827.7 441.0L828.2 448.6L825.5 455.8L821.6 462.2L814.9 466.0L807.2 464.4L800.5 462.8L793.7 461.1L786.7 458.3L780.1 456.7L773.4 455.0L766.4 452.3L758.6 450.8L751.7 448.1L744.8 445.3L739.4 440.0L731.8 439.6L724.8 441.2L718.1 445.2L711.7 449.8L706.5 455.5L699.8 459.2L692.6 459.9L686.3 455.8L680.5 452.8L673.5 454.5L666.3 456.3L661.1 461.8L655.8 466.4L651.5 471.7L646.3 477.3L639.2 479.0L631.7 478.6L624.4 479.3L616.8 478.8L609.9 476.1L603.8 472.1L597.7 468.0L590.8 465.3L585.3 460.1L579.2 456.0L573.9 450.8L568.5 445.5L563.4 441.1L558.2 436.9L552.2 434.0L546.4 431.0L539.4 428.3L532.5 425.5L525.6 422.8L518.6 420.1L512.6 417.0L506.7 414.1L499.4 414.8L492.3 416.5L485.4 419.1L480.2 424.7L475.0 430.4L468.4 434.1L461.1 434.7L453.6 434.3L446.9 432.6L439.4 432.2L435.8 425.3L434.2 418.1L429.1 413.8L422.0 415.5L414.9 417.1L409.5 421.7L404.0 426.3L399.0 422.1L401.7 414.9L402.2 407.2L402.6 399.4L404.2 391.3L404.6 383.5L405.2 375.8L406.7 367.8L407.1 360.0L407.6 352.3L409.2 344.2L409.6 336.4L410.2 328.7L411.6 320.7L411.2 313.1L409.7 305.8L409.1 298.3L407.6 291.0L407.0 283.5L405.5 276.2L404.0 268.9L403.4 261.4L401.9 254.1L401.3 246.6L400.9 239.0L401.3 231.2L400.8 223.7L401.3 216.0L400.7 208.5L401.3 200.7L400.8 193.1L400.2 185.6L400.8 177.9L400.2 170.4L403.1 164.2L410.5 163.5L417.7 162.9L425.2 163.3L432.3 161.7L439.4 159.9L446.1 156.2L445.5 148.7L446.1 140.9L446.5 133.1L446.0 125.7L445.5 118.1L446.0 110.3L446.5 102.5L448.2 95.5L455.5 95.0L463.0 95.4L470.5 95.8L478.1 96.2L485.6 96.6L493.1 97.0L500.6 97.4L508.0 96.7L515.6 98.2L522.9 97.6L530.7 99.1L538.0 98.4L545.5 98.8L553.0 99.2L560.5 99.6L567.3 101.4L574.6 100.6L581.9 100.1L589.4 100.5L596.9 100.9L604.4 101.3L611.9 101.7L619.4 102.1L627.0 102.5L633.8 104.2L640.8 102.6L648.5 104.0L655.9 103.4L662.6 105.0L669.9 104.5L677.4 104.9L684.8 104.2L692.3 104.6Z"/><path class="k" d="M935.0 421.2L938.6 428.0L938.1 435.8L939.7 443.0L939.2 450.8L937.7 458.8L939.2 466.1L938.6 473.9L938.2 481.7L938.8 489.2L938.2 496.9L938.8 504.4L938.3 512.2L939.8 519.5L941.3 526.8L942.8 534.1L945.4 541.2L948.0 548.2L949.5 555.5L954.1 562.1L961.6 562.5L968.9 561.9L976.4 562.3L983.7 561.6L991.2 562.0L998.7 562.4L1006.0 561.9L1013.3 561.1L1020.8 561.5L1028.4 562.0L1035.6 561.4L1043.1 561.8L1050.7 562.2L1058.0 561.5L1065.6 561.9L1072.8 561.3L1080.4 561.8L1087.7 561.1L1095.2 561.5L1102.7 561.9L1110.0 561.3L1117.5 561.7L1125.0 562.1L1132.3 561.4L1139.6 560.9L1147.1 561.3L1152.3 565.5L1153.8 572.8L1156.3 579.8L1157.9 587.1L1160.5 594.2L1162.0 601.5L1162.5 609.1L1162.0 616.7L1162.5 624.4L1160.7 631.3L1155.4 635.9L1150.0 640.4L1143.5 645.2L1138.1 649.7L1131.1 651.5L1124.0 653.1L1116.9 654.8L1109.9 656.5L1102.8 658.1L1095.8 660.8L1088.3 660.4L1081.1 661.1L1074.0 662.7L1067.1 665.4L1062.9 670.8L1057.5 675.3L1053.5 681.8L1049.4 687.2L1045.2 692.5L1040.0 698.0L1035.7 703.5L1032.8 709.7L1028.6 715.0L1021.6 716.7L1014.5 718.4L1010.3 723.7L1011.8 731.0L1014.4 738.0L1021.7 737.4L1023.3 744.7L1020.5 751.9L1019.1 759.9L1017.5 768.0L1017.0 775.7L1015.3 782.7L1008.6 786.4L1001.9 784.8L994.6 785.3L987.3 786.0L980.0 786.6L972.5 786.2L965.0 785.8L957.6 786.4L950.1 786.0L943.0 787.7L935.9 789.4L929.2 787.7L921.7 787.3L914.4 787.8L907.1 788.6L899.6 788.2L892.3 788.7L884.8 788.3L877.5 789.0L870.0 788.6L862.7 789.2L855.6 790.8L848.9 789.2L841.5 789.8L834.1 789.3L826.8 790.1L819.4 790.7L812.0 790.2L804.6 790.8L797.1 790.4L789.9 791.1L782.5 791.7L775.4 793.4L768.3 795.0L762.4 792.1L755.1 792.7L747.6 792.3L740.3 793.0L732.7 792.5L725.7 794.3L718.0 792.7L710.9 794.4L703.4 794.0L695.6 792.6L694.1 785.3L691.5 778.3L690.0 771.0L687.4 763.9L684.9 756.8L682.4 749.8L680.9 742.5L679.3 735.3L676.7 728.1L674.2 721.1L671.7 714.1L670.2 706.8L672.8 699.6L676.8 693.2L680.8 686.7L686.0 681.2L689.9 674.7L694.0 668.3L696.6 661.1L698.2 653.1L700.9 646.0L702.5 637.9L703.8 629.9L705.4 621.9L707.2 615.0L707.6 607.1L707.0 599.6L707.6 591.9L707.1 584.3L706.5 576.8L707.1 569.0L706.5 561.5L710.5 555.1L714.5 548.6L719.6 543.1L726.5 540.4L733.6 538.7L740.4 536.0L747.5 534.4L754.6 532.6L761.7 530.9L768.5 528.3L775.6 526.6L782.7 524.9L789.6 522.2L794.8 516.6L798.7 510.2L802.7 503.8L806.6 497.4L810.6 491.0L814.6 484.5L818.5 478.2L822.5 471.7L826.4 465.4L830.4 459.0L834.4 452.5L833.8 445.0L833.3 437.5L832.9 430.0L832.3 422.5L839.0 418.8L846.2 418.0L853.6 417.5L860.6 415.8L867.9 415.1L875.2 414.6L882.4 412.8L890.0 414.3L897.5 414.7L904.3 416.4L912.1 417.9L919.8 419.2L927.1 418.7L934.0 421.5Z"/><path class="k" d="M696.9 571.4L700.5 578.3L700.9 585.8L701.5 593.3L701.1 601.1L701.5 608.6L700.1 616.6L698.5 624.7L696.9 631.7L695.1 638.6L693.6 646.5L691.9 653.5L690.2 660.5L687.4 667.7L683.4 674.0L679.2 679.5L675.0 684.8L671.2 691.2L667.1 697.6L664.5 704.8L666.0 712.1L667.5 719.4L669.0 726.7L671.6 733.8L673.1 741.1L675.6 748.1L678.2 755.1L679.8 762.5L682.3 769.5L684.7 776.6L686.3 783.8L686.8 791.4L679.7 793.0L672.1 791.6L664.5 791.1L657.2 791.8L650.5 790.2L643.2 790.7L636.5 789.1L629.0 788.7L621.3 787.2L613.7 786.8L606.2 786.4L598.4 785.0L591.1 785.5L583.6 785.1L576.9 783.5L569.4 783.1L561.9 782.7L554.1 781.1L546.6 780.7L539.1 780.3L531.7 781.0L525.0 779.3L517.5 778.9L510.0 778.5L502.5 778.1L494.7 776.6L487.5 777.2L480.7 775.5L473.2 775.1L465.4 773.7L457.9 773.3L450.7 773.9L443.9 772.2L436.4 771.8L428.9 771.4L421.6 772.1L414.8 770.3L407.3 769.9L400.1 770.6L393.3 768.9L385.7 768.5L378.5 769.1L370.7 767.7L363.4 768.2L355.9 767.8L348.4 767.4L340.9 767.0L333.6 767.8L326.9 765.9L319.3 765.5L312.3 767.2L305.6 765.6L298.1 765.2L296.5 757.9L296.0 750.3L297.5 742.3L297.0 734.8L298.4 726.9L297.9 719.3L298.4 711.4L301.4 705.3L308.6 704.7L315.7 703.1L322.8 701.4L329.9 699.7L337.0 698.0L344.1 696.3L351.2 694.6L358.3 693.0L365.0 690.3L370.5 685.8L375.9 681.1L381.4 676.6L388.4 674.9L396.2 676.4L403.9 677.8L411.4 678.2L418.1 680.0L425.6 680.4L432.7 678.7L439.8 677.1L446.9 675.4L454.1 673.6L460.8 671.0L467.9 669.3L475.0 667.6L482.1 666.0L489.2 664.3L496.3 662.6L503.3 661.0L510.5 659.2L517.7 658.6L525.1 657.9L532.2 656.3L539.4 655.7L546.9 656.1L554.3 655.4L561.4 653.7L568.5 652.1L575.7 651.5L583.0 650.8L590.6 651.2L598.1 651.6L605.3 651.0L612.8 651.4L620.2 650.8L627.7 651.2L634.8 649.5L641.9 647.8L644.8 641.7L646.3 633.7L645.8 626.1L645.2 618.6L647.0 611.7L646.4 604.2L646.9 596.4L647.4 588.6L647.9 580.9L653.3 576.4L660.3 579.0L667.3 581.8L674.2 580.0L681.3 578.4L688.0 574.7L694.9 571.9Z"/><path class="k" d="M639.9 537.9L642.5 545.0L643.0 552.4L642.6 560.2L642.0 567.9L641.6 575.8L641.0 583.5L641.5 591.1L640.1 599.0L640.6 606.7L640.1 614.3L639.6 622.1L638.1 630.1L638.7 637.6L635.7 643.8L628.4 644.5L620.8 644.1L613.6 644.7L606.0 644.2L598.7 644.9L591.2 644.5L583.9 645.1L576.4 644.7L569.1 645.4L564.0 641.1L559.6 635.6L553.7 632.7L546.6 634.3L539.5 636.0L534.3 641.5L532.8 649.6L525.8 651.3L518.4 651.9L511.2 652.5L504.1 654.2L497.0 655.8L489.9 657.5L482.8 659.2L475.7 660.8L468.7 662.5L461.6 664.2L454.5 665.8L447.3 667.6L440.3 669.3L433.5 671.9L426.1 672.6L418.9 673.2L411.1 671.8L403.4 670.3L395.7 668.8L388.5 670.6L381.4 672.2L374.4 673.9L368.9 678.4L363.5 683.0L356.9 686.7L349.8 688.4L342.7 690.0L335.7 691.8L328.7 693.4L321.3 694.1L314.2 695.8L307.1 697.4L302.8 691.8L304.3 683.9L306.0 676.9L307.7 669.9L310.5 662.7L311.9 654.8L314.8 647.5L315.2 639.7L313.7 632.4L313.1 624.9L311.6 617.6L311.0 610.1L310.6 602.6L309.0 595.4L308.5 587.7L307.0 580.4L306.4 572.9L304.9 565.6L303.4 558.3L298.8 551.7L295.3 545.0L291.7 538.2L288.1 531.3L284.6 524.6L282.0 517.5L288.9 514.8L296.7 516.3L304.4 517.6L312.1 519.2L318.8 520.8L325.6 522.5L332.3 524.2L339.0 525.8L346.7 527.3L354.3 527.7L360.2 530.7L367.3 529.0L374.4 527.4L377.3 521.2L375.8 513.9L375.2 506.4L377.0 499.5L378.5 491.4L378.0 483.9L377.4 476.4L376.9 468.8L377.5 461.1L379.2 454.1L383.0 447.7L386.1 441.6L389.0 435.4L396.1 433.6L403.7 434.0L411.1 434.6L418.9 436.0L425.0 440.0L432.1 438.3L439.6 438.7L447.4 440.1L454.9 440.5L461.6 442.3L469.4 443.7L474.7 449.0L480.1 454.3L485.5 459.6L490.8 464.9L496.2 470.2L501.5 475.5L506.9 480.8L512.2 486.0L517.6 491.4L523.0 496.7L527.3 502.2L528.8 509.5L528.3 517.2L528.9 524.7L529.4 532.3L531.0 539.5L532.5 546.8L537.6 551.2L544.7 549.5L551.7 547.8L558.6 545.0L565.6 542.3L572.3 539.7L579.0 535.9L585.8 533.2L592.8 530.4L599.6 527.8L606.7 526.1L612.8 530.1L618.2 535.4L623.6 540.6L630.6 538.9L637.7 537.3Z"/><path class="k" d="M550.3 439.8L556.3 442.8L561.7 448.1L567.0 453.4L572.1 457.7L577.3 461.9L579.8 468.9L572.9 471.7L565.7 472.3L558.6 474.1L551.7 476.7L546.5 482.4L543.8 489.5L542.1 496.5L535.4 500.3L530.3 496.0L525.0 490.7L519.6 485.4L514.2 480.1L508.9 474.8L503.5 469.5L498.2 464.2L492.7 459.0L488.4 453.4L483.2 449.2L477.8 443.9L476.3 436.6L481.6 431.0L486.7 425.4L492.2 420.8L499.3 419.1L505.9 420.9L512.1 424.8L518.8 426.6L524.8 429.6L531.8 432.2L538.7 435.0L545.7 437.8Z"/><path class="k" d="M808.7 471.8L811.2 478.8L807.3 485.2L803.2 491.7L799.4 498.0L795.3 504.4L791.5 510.8L787.3 516.2L780.2 517.8L773.0 519.6L766.3 522.3L759.2 523.9L752.1 525.6L745.0 527.3L742.4 520.2L747.7 514.6L751.5 508.2L753.3 501.3L751.8 494.0L750.3 486.7L746.7 479.9L741.6 475.6L735.6 472.6L728.1 472.2L721.0 473.9L713.9 475.6L707.3 479.4L701.9 483.9L696.8 479.7L699.4 472.4L703.4 466.1L708.8 461.5L714.3 456.9L719.4 451.3L724.8 446.8L731.9 445.1L737.9 448.1L743.2 453.4L750.0 455.1L756.7 456.7L763.6 459.5L771.4 460.9L778.4 463.7L785.1 465.3L791.8 467.0L798.7 469.7L806.4 471.2Z"/><path class="k" d="M392.8 312.0L398.8 315.0L403.1 320.5L403.6 328.1L403.1 335.8L402.6 343.7L401.1 351.6L400.7 359.4L400.2 367.1L398.6 375.2L399.2 382.7L397.7 390.6L396.1 398.7L396.7 406.2L395.2 414.2L391.2 420.7L387.2 427.0L383.3 433.5L379.3 439.8L375.4 446.2L372.6 453.5L367.5 459.0L360.5 461.7L353.8 464.4L346.7 466.1L339.8 468.9L332.7 470.5L325.8 473.2L319.0 475.9L311.9 477.6L305.1 480.4L298.1 483.1L291.0 484.7L284.2 487.4L280.1 492.8L273.0 494.4L267.6 499.0L269.1 506.3L270.6 513.6L275.2 520.2L277.7 527.2L282.1 532.8L285.6 539.6L289.2 546.4L292.7 553.2L296.3 560.0L298.8 567.1L300.4 574.3L300.9 581.9L302.4 589.2L303.0 596.7L303.5 604.2L305.0 611.5L305.5 619.2L306.0 626.6L307.5 633.9L308.1 641.4L306.5 649.4L304.9 656.4L303.2 663.4L301.7 671.4L298.9 678.6L297.2 685.6L295.4 692.5L293.7 699.5L292.1 706.5L292.5 713.9L292.1 721.7L291.5 729.5L291.1 737.3L290.6 745.0L290.1 752.8L289.6 760.6L282.7 763.4L275.2 763.0L267.5 761.4L259.7 759.9L252.2 759.5L245.5 757.9L238.0 757.5L230.5 757.1L223.7 755.3L217.0 753.7L209.5 753.3L202.4 755.0L195.3 756.6L188.5 759.4L181.4 761.1L174.3 762.7L167.4 765.3L160.3 767.0L153.1 767.7L145.3 766.2L137.8 765.8L130.7 767.5L124.0 765.8L116.5 765.4L108.7 764.0L101.5 764.6L93.7 763.1L86.4 763.8L78.7 762.3L71.3 763.0L63.8 762.6L56.3 762.2L48.6 760.6L41.3 761.4L33.8 761.0L26.3 760.6L18.8 760.2L11.4 760.7L4.7 759.1L-2.9 758.6L-10.4 758.2L-12.9 751.2L-11.2 744.2L-11.6 736.6L-12.2 729.1L-10.6 721.1L-11.2 713.6L-10.8 705.8L-10.2 698.0L-9.7 690.3L-9.3 682.5L-9.8 675.0L-9.3 667.2L-8.8 659.4L-8.3 651.7L-7.9 643.9L-8.3 636.5L-7.9 628.6L-6.2 621.6L-7.7 614.3L-7.2 606.6L-6.7 598.8L-6.2 591.1L-6.8 583.5L0.2 580.8L7.7 581.2L15.2 581.6L22.4 581.0L29.6 579.2L36.7 577.6L36.1 570.1L35.6 562.6L36.1 554.8L35.6 547.2L35.1 539.8L41.6 536.0L49.3 536.5L56.5 535.7L63.6 534.1L70.7 532.4L70.1 524.9L68.6 517.6L66.1 510.6L61.8 505.0L54.0 503.6L46.7 504.2L39.2 503.8L31.6 503.4L24.4 504.1L16.6 502.6L9.2 503.2L1.7 502.8L-3.4 498.5L-4.9 491.2L-3.1 484.3L-2.7 476.5L-3.2 468.9L-2.7 461.2L-2.3 453.4L-2.7 446.0L-1.2 437.9L-1.7 430.4L-1.3 422.6L-0.8 414.9L-1.3 407.3L-0.8 399.6L-0.3 391.8L0.2 384.1L0.6 376.3L0.1 368.7L0.7 360.9L0.1 353.4L1.8 346.4L1.3 339.0L0.8 331.4L1.3 323.6L3.0 316.6L2.5 309.1L9.6 307.5L16.9 306.8L24.1 306.2L31.7 306.6L39.1 306.0L46.6 306.4L53.8 305.7L60.8 304.1L67.9 302.4L75.0 300.8L80.2 295.1L84.5 289.8L88.6 284.4L92.8 279.1L95.7 272.9L102.2 268.1L106.3 262.7L111.7 258.2L118.2 253.3L124.7 248.5L131.1 243.8L136.5 239.3L143.3 236.5L150.6 235.9L157.3 237.6L164.0 239.2L171.8 240.6L179.4 241.0L186.1 242.9L193.1 245.5L200.7 247.0L208.5 248.4L216.3 249.9L223.9 251.4L231.7 252.8L239.5 254.3L247.2 255.6L254.9 257.1L261.6 258.8L268.4 260.5L275.3 263.3L282.0 264.9L288.7 266.6L295.7 269.3L303.5 270.7L310.4 273.5L317.1 275.2L323.9 276.9L330.8 279.6L337.8 282.4L343.9 286.4L349.9 289.4L355.7 292.3L362.0 296.4L368.9 299.1L375.0 303.1L382.0 305.8L388.1 309.8Z"/><text class="b" x="596" y="228">9</text><text class="b" x="951" y="648">10</text><text class="b" x="544" y="722">11</text><text class="b" x="423" y="593">12</text><text class="b" x="527" y="457">13</text><text class="b" x="754" y="483">14</text><text class="b" x="125" y="539">15</text><text class="t" x="779" y="559">MOSQUE</text><text class="t" x="1035" y="729">MOSQUE</text><text class="t" x="445" y="430">MOSQUE</text><text class="t" x="88" y="258">MOSQUE</text><text class="t" x="570" y="649">MOSQUE</text><text class="t" x="249" y="731">MOSQUE</text><text class="t" x="834" y="439">MARKET</text><text class="t" x="294" y="517">MARKET</text><text class="t" x="295" y="554">MARKET</text><text class="t" x="8" y="605">MARKET</text><path d="M423 424H653M423 414V434M653 414V434"/><text class="t" x="24" y="34">BLOCKS 9–15 · Beier’s numbering</text><text class="n" x="44" y="850">170<tspan class="u"> m</tspan></text></svg>', 2: '<svg class="pm" viewBox="0 0 1200 900" direction="ltr"><path d="M600 806H900M600 796V816M900 796V816"/><text class="n" x="44" y="850">2.0<tspan class="u"> m</tspan></text></svg>' };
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
      /* 24.12 evening, her words: «نحط الوضع القائم في النص المخطط الشامل مع المقلع والتوبوغرافيا … وبجانبها المبادئ» and «تحط مربع مكتوب عليها الوضع القائم يكون في صورة جوية للمربع تبع دراستنا الجديد الموسع بحيث يشمل المقلع». A placeholder step: one box in the middle with the aerial of the expanded frame (the sheet of the alternatives, 1240 x 1190 m; Esri Wayback, Vantor WorldView-3, 22.10.2025, downloaded on her «حمل اذا»: prep/chabou_aerial.py, prep/pr_exist.py), the four frames of v97 two on each side. No plan, no relief, no line yet: she directs that later */
      ap.className = 'ap';
      ap.innerHTML = `<div class="pd" dir="auto">${L('مسودة', 'draft')}</div><div class="px"><div class="pxf"><img alt="" draggable="false" src="data/pr_exist.jpg?v=1"></div><div class="pt" dir="auto">${L('الوضع القائم', 'existing')}</div></div>` + PR4.map((p, i) => `<div class="pc" data-p="${i}"><div class="pf">${PIM[i] ? '<img alt="" draggable="false" src="data/' + PIM[i] + '">' : prSym(i)}${PMN[i] || PMS[i] || ''}</div><div class="pt" dir="auto"><b>${i + 1}</b>${L(p[0], p[1])}</div></div>`).join('');
      /* 23.12, her words: «اه خلص حط النسخة الاخيرة»: the sketch stays as the drawing of frame 4, and as she said on 23.12 00:10 («بعدين نلغي الاداة ونلغي الصورة») the drawing tool and the photos are off. TOOL = true brings both back; her strokes are still in her browser's storage */
      ap.onclick = TOOL ? e => { const c = e.target.closest('.pc'); if (!c) return; TRC = +c.dataset.p; prDraw(ap) } : e => {
        /* 23.12 about 16:40, her words: «المبادئ صفحة وحدة لكن نضغط تتقرب الباقي يصير blur ضغطة خارج الاطار تطلعني مش ضروري x». A click on a frame brings a large copy of it to the middle and blurs the four; a click anywhere else takes it away */
        const z = ap.querySelector('.pz'), c = e.target.closest('.pc');
        if (z) { if (!e.target.closest('.pz')) { z.remove(); ap.classList.remove('zz') } return }
        if (!c) return;
        /* 23.12 about 17:00, her words: «الصور وين» «اقصد عشان انا ارسم»: frames 3 and 4 are the two she draws herself over photos, so a click on them opens the photo with the drawing tool again; 1 and 2 come close */
        /* 23.12 17:05, her words: «لاااء ما برسم بالموقع برسم بالايباد»: no drawing tool on the site, all four frames only come close; the photos went to her as a zip on the Desktop */
        const n = c.cloneNode(true), zi = +c.dataset.p; n.className = 'pz'; if (PZI[zi]) n.querySelector('.pf').innerHTML = '<img alt="" draggable="false" src="data/' + PZI[zi] + '">' + PMS[zi]; ap.appendChild(n); ap.classList.add('zz')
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
#altPage .ap{grid-template-columns:minmax(0,1fr) minmax(0,1.6fr) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) minmax(0,1fr)}#altPage .px{grid-column:2;grid-row:2/4;display:flex;flex-direction:column;justify-content:center;min-width:0;min-height:0;transition:filter .25s,opacity .25s}#altPage .pxf{width:100%;aspect-ratio:1600/1535;flex:0 1 auto;min-height:0}#altPage .pxf img{display:block;width:100%;height:100%;object-fit:cover}#altPage .ap.zz .px{filter:blur(9px);opacity:.28}#altPage .pc[data-p="0"]{grid-column:1;grid-row:2}#altPage .pc[data-p="1"]{grid-column:1;grid-row:3}#altPage .pc[data-p="2"]{grid-column:3;grid-row:2}#altPage .pc[data-p="3"]{grid-column:3;grid-row:3}@media (max-width:700px){#altPage .ap{grid-template-rows:auto auto}#altPage .px{grid-column:1/-1;grid-row:auto}#altPage .pc[data-p]{grid-column:auto;grid-row:auto}}
#altPage .pd{grid-column:1/-1;color:#5c5d60;font:400 11px ${F}}#altPage .pf img{object-fit:cover}#altPage .pc{cursor:pointer;transition:filter .25s,opacity .25s}#altPage .ap.zz .pc,#altPage .ap.zz .pd{filter:blur(9px);opacity:.28}#altPage .ap{position:relative}#altPage .pz{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(100%,calc((100vh - 190px)*1.333));z-index:3;display:flex;flex-direction:column}#altPage .pf svg,#altPage .pf img{display:block;width:100%;height:100%}
#altPage .pc{display:flex;flex-direction:column;justify-content:center;min-width:0;min-height:0}
#altPage .pf{width:100%;aspect-ratio:4/3;flex:0 1 auto;min-height:0;position:relative}#altPage .pf .pm{position:absolute;inset:0;pointer-events:none;fill:none;stroke:#F3F3ED;stroke-width:1.4}#altPage .pm text{fill:#F3F3ED;stroke:none;font:700 150px ${F}}#altPage .pm text.s{font-size:30px;font-weight:500}.pm .u{font-size:64px;font-weight:500}#altPage .pc .pm text.s,.pc .pm text.t{display:none}.pm .e{stroke-width:2.4;vector-effect:non-scaling-stroke;stroke-linejoin:round}.pm .k{stroke-width:1.1;stroke-opacity:.7;vector-effect:non-scaling-stroke}#altPage .pm text.b{font-size:34px;font-weight:600}#altPage .pm text.t{font-size:15px;font-weight:500;letter-spacing:1.5px}#altPage .pf.e{border:1px dashed rgba(243,243,237,.55)}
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
@media (max-width:700px){#altPage #altPage #altPage .as{padding:14px 14px 0}#altPage .ai.g4{grid-template-columns:1fr}#altPage .ap{grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 12px}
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
  /* 24.12 evening, her words: «في البديل الثاني امسح كل شي بس خلي الازرار او ارشف كل شي وحط لي ال 3 خيارات بجانب بعض مع امكانية اني احركهن بالماوس». The six words below are ARCHIVED as B2S_ARCH (nothing deleted; B2S = B2S_ARCH brings them back). Alternative 2 now opens on three rough 3D mass options (alt2_3d.html, prep/alt2_3d.py), under the existing word «الكتل». */
  const B2S = [{ n: ['السيرورة', 'process'], img: ['#a23d'] }];   /* 25.12: her nine points as a click sequence (alt2_story.html); the three 3D masses stay in alt2_3d.html, not linked */
  const B2S_ARCH = [{ n: ['لماذا هنا', 'why here'], img: Array.from({ length: 12 }, (_, i) => { const s = 'alt2_ev_' + String(i + 1).padStart(2, '0') + '.svg?v=6', p = { 0: 1, 4: 4, 5: 2, 6: 3, 11: 5 }[i]; return p ? [s, 'alt2_evp_' + p + '.svg?v=1'] : s }) }, { n: ['الهيكل 1:5 000', 'skeleton 1:5 000'], img: ['alt2_skel.svg?v=12'], cap: { 0: [['المراسي · 130 م', 'ANCHORS · 130 m', '#F3F3ED']] } }, { n: ['الكتل', 'mass'], img: ['alt2_plan.svg?v=6', 'alt2_mass.svg?v=8'] }, { n: ['المقطع', 'section'], img: ['alt2_sec.svg?v=11'] }, { n: ['التبرير', 'rationale'], img: ['alt2_why.svg?v=10'], cap: { 0: [['موصول · الباص · الترام · المساجد · السوق · العمل', 'CONNECTED · BUS · TRAM · MOSQUES · MARKET · WORK', '#F3F3ED'], ['مُخرَج · النسيج · SP في الحفرة · شوارع 16 م', 'LEFT OUT · FABRIC · SP IN THE PIT · 16 m STREETS', '#8C8D91'], ['الأسر · 6,468 من 9,014', 'HOUSEHOLDS · 6,468 of 9,014', '#F3F3ED']] } }, { n: ['خيارات', 'options'], img: ['alt2_v1_plan.svg?v=5', 'alt2_v1_sec.svg?v=5', 'alt2_v2_plan.svg?v=5', 'alt2_v2_sec.svg?v=4', 'alt2_v3_plan.svg?v=5', 'alt2_v3_sec.svg?v=3', 'alt2_v4_plan.svg?v=4', 'alt2_v4_sec.svg?v=2'], cap: { 0: [['الأسر · 6,468 من 9,014', 'HOUSEHOLDS · 6,468 of 9,014', '#F3F3ED']], 1: [['الأسر · 6,468 من 9,014', 'HOUSEHOLDS · 6,468 of 9,014', '#F3F3ED']], 2: [['الأسر · 1,304 من 9,014 · الأقصى 2,934', 'HOUSEHOLDS · 1,304 of 9,014 · max 2,934', '#F3F3ED']], 3: [['الأسر · 1,304 من 9,014 · الأقصى 2,934', 'HOUSEHOLDS · 1,304 of 9,014 · max 2,934', '#F3F3ED']], 4: [['الأسر · 918 من 9,014', 'HOUSEHOLDS · 918 of 9,014', '#F3F3ED']], 5: [['الأسر · 918 من 9,014', 'HOUSEHOLDS · 918 of 9,014', '#F3F3ED']], 6: [['الطوابق · 13 · الأسر · 9,303 من 9,014', 'FLOORS · 13 · HOUSEHOLDS · 9,303 of 9,014', '#F3F3ED']], 7: [['الطوابق · 13 · الأسر · 9,303 من 9,014', 'FLOORS · 13 · HOUSEHOLDS · 9,303 of 9,014', '#F3F3ED']] } }];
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
    if (ai.dataset.k !== k) { ai.dataset.k = k; ai.className = 'ai b' + (a.length > 1 ? ' g4' : ''); ai.innerHTML = a.map(x => x === '#a23d' ? '<iframe src="alt2_story.html?v=6" title="" style="display:block;width:100%;height:100%;min-height:72vh;border:0;background:#000"></iframe>' : x === '#state' ? stateSvg() : x === '#sec' ? SEC : x.slice(0, 4) === '#sys' ? sysSvg(+x.slice(4)) : x === '#lot' ? lotSvg() : x.slice(0, 4) === '#blk' ? blkSvg(+x.slice(4)) : `<img alt="" draggable="false" src="data/${x}">`).join(''); ai.scrollLeft = ai.scrollTop = 0 }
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
  { const u = new URLSearchParams(location.search), q = u.get('alt'); if (q !== null) { const f = () => { const b = +u.get('b'), c = +u.get('c'), w = (+u.get('w') || 1) - 1, j = (+u.get('s') || 1) - 1; if (q === 'a1') open(1, w, j); else if (q === 'a2') open(2, w, j); else if (b) open(1, b === 3 ? 1 : 0, b === 2 ? 2 : b === 3 ? 1 : 0); else if (c) open(2, 0, 0); else open(0) }; if (document.readyState === 'loading') addEventListener('DOMContentLoaded', f); else f() } }
  return { open, close, get on() { return !!pg && !pg.hidden } };
})();
