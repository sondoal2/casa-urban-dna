'use strict';
/* Exercise 1.3 · 06 Historical development.
   04.12.2026 her brief: the chart under the map goes. Time is one vertical strip on the side, 1880 on top, 2026 below; scrolling
   on it moves the year and the city grows on the map ring by ring (oldest = darkest grey, newer = lighter, the newest ring of each
   period = white; yellow is kept for the karyans only). The plans are small marks on the strip; a press shows what we have of them.
   The end = all rings together = the growth map. "Documentary": ▶ plays the story alone (fly to each place, the historical photo
   at its place on the map with a thin line, slow zoom, the year large and one line), a large Stop that stays in one place, and Esc.
   The chapter card goes into the strip (no grey box). The expansion arrows are gone: the rings carry the growth.
   Sources: era texts from the studio's Miro research; buildings Wikidata (CC0), photos Wikimedia Commons; extents traced on the
   1918 + 1942 plans, studio GIS packages (T1900, T1935, T1986), GHSL built-up epochs. */
window.Timeline13=(()=>{
 const L=(ar,en)=>Locale.L(ar,en);
 const Y0=1880,Y1=2026;
 const ERAS=[
  [1880,1906,'#8a7a5a',['المدينة القديمة والمرسى التجاري قبل الميناء الحديث','The old medina and its trading anchorage, before the modern port']],
  [1907,1916,'#b88a4a',['بداية التحول الاستعماري: الميناء الحديث والتوسع خارج النواة','Colonial turn: the modern port and growth beyond the old core']],
  [1917,1929,'#d9653a',['تخطيط المدينة الحديثة (بروست) وظهور الأحباس','Planning the modern city (Prost) and the Habous']],
  [1930,1944,'#c94f7a',['الآرت ديكو يملأ شوارع بروست، وتوسع الأحياء منخفضة الكثافة غربًا، وظهور أنفا','Art Deco fills Prost\'s streets; low-density growth to the west; Anfa']],
  [1945,1955,'#8a5bd1',['ما بعد الحرب: أحياء الصفيح، شبكة إيكوشار 8×8، كاريان سنطرال وعين الشق','Post-war: shantytowns, Écochard\'s 8×8 grid, Carrières Centrales, Aïn Chock']],
  [1956,2009,'#4f86c9',['ما بعد الاستقلال: البيت المغربي الحديث والعمارات والتوسع نحو الأطراف','After independence: the modern Moroccan house, apartment blocks, growth to the edges']],
  [2010,2026,'#3fa98a',['إعادة التأهيل والتجديد الحضري والتحولات المعاصرة (Casa Anfa)','Rehabilitation, urban renewal and contemporary change (Casa Anfa)']]];
 // The plans (from the former Plans stream). We hold no outline of any plan; what we hold is a georeferenced map of its time.
 // A press shows that map, said plainly as "map of the time, not the plan's outline"; for the SDAUs there is none.
 const PLANS=[[1914,['مخطط بروست','Prost plan'],1918,['خريطة 1918 (ليست حدود المخطط)','1918 map (not the plan\'s outline)']],
  [1946,['مخطط إيكوشار','Écochard plan'],1955,['خريطة التوسع 1955 (ليست حدود المخطط)','1955 growth map (not the plan\'s outline)']],
  [1984,['SDAU 1984','SDAU 1984'],null,['لا حدود لهذا المخطط في بياناتنا','no outline of this plan in our data']],
  [2010,['SDAU 2010','SDAU 2010'],null,['لا حدود لهذا المخطط في بياناتنا','no outline of this plan in our data']]];
 // Events without a place: they only stop the documentary for a moment (dates already in the atlas, see the 02.12 note in v25).
 // 04.12.2026 her note 36: who ruled, as bands on the axis (a viewer with no background sees it at once). French troops landed in Casablanca in
 // August 1907; the Treaty of Fez made the Protectorate on 30.03.1912; independence came on 02.03.1956.
 const RULE=[[1880,1907,['سلطنة المغرب (العلويون)','Sultanate of Morocco (Alaouite)'],'#2c2c2a'],[1907,1912,['احتلال فرنسي للدار البيضاء','French occupation of Casablanca'],'#5a5a57'],
  [1912,1956,['الحماية الفرنسية','French Protectorate'],'#7c7c78'],[1956,2026,['المغرب المستقل','Independent Morocco'],'#b9b9b5']];
 Locale.extendHe?.({'Sultanate of Morocco (Alaouite)':'הסולטנות המרוקאית (העלאווים)','French occupation of Casablanca':'כיבוש צרפתי של קזבלנקה','Independent Morocco':'מרוקו העצמאית','ruled by':'שלטון','built city':'העיר הבנויה','STOP':'עצירה','All the rings together: the growth map':'כל הטבעות יחד: מפת הצמיחה','Documentary':'תיעודי','How the city spread':'איך העיר התפשטה','scroll to move the years':'גללו כדי לנוע בין השנים','Rings: 1918 + 1942 plans, studio GIS, GHSL · photos: Wikimedia Commons':'טבעות: מפות 1918 ו-1942, GIS של הסטודיו, GHSL · תצלומים: ויקישיתוף',"1918 map (not the plan's outline)":'מפת 1918 (לא גבולות התוכנית)','Écochard plan':'תוכנית אקושאר',"1955 growth map (not the plan's outline)":'מפת הצמיחה של 1955 (לא גבולות התוכנית)','no outline of this plan in our data':'אין בנתונים שלנו גבולות לתוכנית הזו','Villes Sans Bidonvilles':'ערים ללא פחונים (VSB)','km²':'קמ"ר'});
 const ruleOf=y=>RULE.find(r=>y>=r[0]&&y<r[1])||RULE.at(-1);
 /* 04.12.2026 her note «التاريخ في فراغ … المستخدم ما يفهم ايش السيرة»: one card per period in the empty part of the map: the flag(s) in grey,
    who ruled, 2–3 sentences, Morocco with its zones as places, the period's events, the sources. We hold no historical border polygons: the
    outline is today's (Natural Earth 1:110m, as in prep/world_countries.py) and the zones are points with a name, never drawn outlines.
    Every sentence and date carries its source. Checked 04.12.2026 against these pages (English Wikipedia, W + title):
    Cas  Casablanca: about 10,000 people by the late 1880s; 110,000 by 1921; port works granted to the Compagnie Marocaine under the 1906 Treaty of Algeciras
    Flag Flag of Morocco: the Alaouite flag was solid red at first; green pentagram added by Sultan Yusef's dahir of 17.11.1915
    Bomb Bombardment of Casablanca: 30.07.1907 nine European workers killed on the port railway; bombardment 5–7.08.1907; 1,500 to 7,000 Moroccan dead; city taken 7.08
    Fes  Treaty of Fes: signed 30.03.1912 by Sultan Abd al-Hafid and France
    FP   French protectorate in Morocco: the Treaty of Fez dissolved 02.03.1956 by the Franco-Moroccan Joint Declaration
    Sp   Spanish protectorate in Morocco: 27.11.1912 (north + around Cape Juby); north returned 07.04.1956; Cape Juby ceded 01.04.1958
    Tan  Tangier International Zone: in force 01.06.1925; ended 29.10.1956
    Nav  Naval Battle of Casablanca: Operation Torch landings 08.11.1942
    Conf Casablanca Conference: 14–24.01.1943 at the Anfa Hotel, Roosevelt and Churchill
    U52  Casablanca Uprisings of 1952: 7–8.12.1952, Carrières Centrales, after the killing of Farhat Hached (5.12)
    R65  1965 Moroccan riots: began 22.03.1965 at the Lycée Mohammed-V, Casablanca
    R81  1981 Moroccan riots: June 1981 over food prices (20.06 on that page, 6.06 on the Casablanca page, so we write only "June")
    GM   Green March: 6–10.11.1975
    Mos  Hassan II Mosque: inaugurated 30.08.1993
    B03  2003 Casablanca bombings: 16.05.2003, 45 dead, 12 of them the attackers
    Tram Casablanca tramway: opened 12.12.2012
    TZ   Toutain 2012; Zaki 2007 (the atlas research, TEXTS file): Villes sans bidonvilles launched 2004; the 2003 attackers came from Sidi Moumen */
 const T=(ar,en,he)=>Locale.language==='he'?he:Locale.language==='ar'?ar:en;
 const W='https://en.wikipedia.org/wiki/';
 const SRC={Cas:['الدار البيضاء','Casablanca','קזבלנקה','Casablanca'],Flag:['علم المغرب','Flag of Morocco','דגל מרוקו','Flag_of_Morocco'],
  Bomb:['قصف الدار البيضاء','Bombardment of Casablanca','הפגזת קזבלנקה','Bombardment_of_Casablanca'],Fes:['معاهدة فاس','Treaty of Fes','הסכם פאס','Treaty_of_Fes'],
  FP:['الحماية الفرنسية','French protectorate in Morocco','החסות הצרפתית במרוקו','French_protectorate_in_Morocco'],Sp:['الحماية الإسبانية','Spanish protectorate in Morocco','החסות הספרדית במרוקו','Spanish_protectorate_in_Morocco'],
  Tan:['منطقة طنجة الدولية','Tangier International Zone','האזור הבינלאומי של טנג׳יר','Tangier_International_Zone'],Nav:['معركة الدار البيضاء البحرية','Naval Battle of Casablanca','הקרב הימי על קזבלנקה','Naval_Battle_of_Casablanca'],
  Conf:['مؤتمر أنفا','Casablanca Conference','ועידת קזבלנקה','Casablanca_Conference'],U52:['انتفاضة الدار البيضاء 1952','Casablanca Uprisings of 1952','ההתקוממות בקזבלנקה 1952','Casablanca_Uprisings_of_1952'],
  R65:['أحداث 1965','1965 Moroccan riots','המהומות במרוקו 1965','1965_Moroccan_riots'],R81:['أحداث 1981','1981 Moroccan riots','המהומות במרוקו 1981','Casablanca_Bread_Riots'],
  GM:['المسيرة الخضراء','Green March','הצעדה הירוקה','Green_March'],Mos:['مسجد الحسن الثاني','Hassan II Mosque','מסגד חסן השני','Hassan_II_Mosque'],
  B03:['تفجيرات الدار البيضاء 2003','2003 Casablanca bombings','הפיגועים בקזבלנקה 2003','2003_Casablanca_bombings'],Tram:['ترامواي الدار البيضاء','Casablanca tramway','החשמלית של קזבלנקה','Casablanca_Tramway'],
  TZ:['توتان 2012 · زكي 2007','Toutain 2012 · Zaki 2007','טוטן 2012 · זכי 2007',null]};
 // one card per period; s = sentences [ar,en,he,[sources]]; fc = flag caption; z = the zones line under the mini-map
 const ORIENT=['الخط = حدود اليوم، للتوجيه فقط','Outline = today\'s borders, for orientation only','הקו = גבולות היום, להתמצאות בלבד'];
 const PER=[
  {y0:1880,y1:1907,t:['سلطنة المغرب (العلويون)','Sultanate of Morocco (Alaouite)','הסולטנות המרוקאית (העלאווים)'],fl:()=>[['ma0',1]],
   fc:['علم الدولة العلوية: أحمر خالص','The Alaouite flag: plain red','דגל העלאווים: אדום חלק','Flag'],z:ORIENT,
   s:[['الدار البيضاء بلدة ميناء صغيرة: حوالي 10,000 نسمة في أواخر ثمانينيات القرن التاسع عشر.','Casablanca is a small port town: about 10,000 people by the late 1880s.','קזבלנקה היא עיירת נמל קטנה: כ-10,000 תושבים בסוף שנות ה-80 של המאה ה-19.',['Cas']],
    ['يحكم المغرب السلطان العلوي، وكان علم الدولة العلوية في البداية أحمر خالصًا.','Morocco is ruled by the Alaouite sultan; the dynasty\'s flag was at first plain red.','את מרוקו שולט הסולטן העלאווי; דגל השושלת היה בתחילה אדום חלק.',['Flag']],
    ['سنة 1906 تمنح معاهدة الجزيرة الخضراء أشغال الميناء لـ«الشركة المغربية».','In 1906 the Treaty of Algeciras grants the port works to the Compagnie Marocaine.','ב-1906 הסכם אלחסירס מעניק את עבודות הנמל ל"חברה המרוקאית".',['Cas']]]},
  {y0:1907,y1:1912,t:['احتلال فرنسي للدار البيضاء','French occupation of Casablanca','כיבוש צרפתי של קזבלנקה'],fl:()=>[['fr',.45],['ma0',1]],
   fc:['علم السلطان (أحمر) · فرنسا','The sultan\'s flag (red) · France','דגל הסולטן (אדום) · צרפת','Flag'],z:ORIENT,
   s:[['في 30 يوليوز 1907 يُقتل تسعة عمال أوروبيين على سكة الميناء.','On 30 July 1907 nine European workers on the port railway are killed.','ב-30 ביולי 1907 נהרגים תשעה פועלים אירופים על מסילת הנמל.',['Bomb']],
    ['من 5 إلى 7 غشت تقصف السفن الفرنسية المدينة وتنزل القوات؛ يموت ما بين 1,500 و7,000 مغربي.','From 5 to 7 August French ships bombard the city and troops land; between 1,500 and 7,000 Moroccans die.','בין 5 ל-7 באוגוסט ספינות צרפתיות מפגיזות את העיר וחיילים נוחתים; בין 1,500 ל-7,000 מרוקאים נהרגים.',['Bomb']],
    ['في 7 غشت تسيطر القوات الفرنسية على المدينة.','On 7 August French troops take the city.','ב-7 באוגוסט הכוחות הצרפתיים משתלטים על העיר.',['Bomb']]]},
  {y0:1912,y1:1956,t:['الحماية الفرنسية','French Protectorate','החסות הצרפתית'],fl:y=>[['fr',1],[y>=1915?'ma1':'ma0',.45]],
   fc:['فرنسا · المغرب (النجمة الخضراء منذ 17.11.1915، ظهير السلطان مولاي يوسف)','France · Morocco (green star from 17.11.1915, dahir of Sultan Yusef)','צרפת · מרוקו (כוכב ירוק מ-17.11.1915, דאהיר של הסולטן מולאי יוסף)','Flag'],
   z:['النقاط = مناطق بلا حدود مرسومة · الخط = حدود اليوم','Points = zones, no border drawn · outline = today\'s borders','נקודות = אזורים, בלי גבול משורטט · הקו = גבולות היום'],
   s:[['في 30 مارس 1912 يوقّع السلطان عبد الحفيظ معاهدة فاس مع فرنسا: يصير المغرب محمية فرنسية.','On 30 March 1912 Sultan Abd al-Hafid signs the Treaty of Fez with France: Morocco becomes a French protectorate.','ב-30 במרץ 1912 חותם הסולטן עבד אל-חפיט׳ על הסכם פאס עם צרפת: מרוקו הופכת לחסות צרפתית.',['Fes','FP']],
    ['تأخذ إسبانيا منطقة في الشمال وحول رأس جوبي (27 نونبر 1912)، وتصير طنجة منطقة دولية سنة 1925.','Spain gets a zone in the north and around Cape Juby (27 November 1912); from 1925 Tangier is an international zone.','ספרד מקבלת אזור בצפון וסביב כף ג׳ובי (27 בנובמבר 1912); מ-1925 טנג׳יר היא אזור בינלאומי.',['Sp','Tan']],
    ['تكبر الدار البيضاء إلى 110,000 نسمة سنة 1921؛ وفي يناير 1943 يلتقي روزفلت وتشرشل في أنفا.','Casablanca grows to 110,000 people by 1921; in January 1943 Roosevelt and Churchill meet at Anfa.','קזבלנקה גדלה ל-110,000 תושבים עד 1921; בינואר 1943 נפגשים רוזוולט וצ׳רצ׳יל באנפה.',['Cas','Conf']]]},
  {y0:1956,y1:2003,t:['المغرب المستقل','Independent Morocco','מרוקו העצמאית'],fl:()=>[['ma1',1]],fc:['علم المغرب','The flag of Morocco','דגל מרוקו','Flag'],
   z:['يعود الشمال وطنجة سنة 1956، ورأس جوبي سنة 1958','The north and Tangier return in 1956, Cape Juby in 1958','הצפון וטנג׳יר חוזרים ב-1956, כף ג׳ובי ב-1958'],
   s:[['في 2 مارس 1956 ينهي إعلان فرنسي مغربي معاهدة فاس؛ تعيد إسبانيا الشمال في 7 أبريل، وتعود طنجة في 29 أكتوبر.','On 2 March 1956 a Franco-Moroccan declaration ends the Treaty of Fez; Spain returns the north on 7 April, and Tangier rejoins on 29 October.','ב-2 במרץ 1956 הצהרה צרפתית-מרוקאית מבטלת את הסכם פאס; ספרד מחזירה את הצפון ב-7 באפריל, וטנג׳יר חוזרת ב-29 באוקטובר.',['FP','Sp','Tan']],
    ['تشهد شوارع المدينة انتفاضة مارس 1965 التي بدأها التلاميذ، وانتفاضة يونيو 1981 على أسعار الغذاء.','The city\'s streets see the riots of March 1965, begun by school students, and of June 1981 over the price of food.','ברחובות העיר פורצות מהומות במרץ 1965, שפתחו תלמידי תיכון, וביוני 1981 על מחירי המזון.',['R65','R81']],
    ['في 30 غشت 1993 يُدشَّن مسجد الحسن الثاني.','On 30 August 1993 the Hassan II Mosque is inaugurated.','ב-30 באוגוסט 1993 נחנך מסגד חסן השני.',['Mos']]]},
  {y0:2003,y1:2027,t:['المغرب المستقل','Independent Morocco','מרוקו העצמאית'],fl:()=>[['ma1',1]],fc:['علم المغرب','The flag of Morocco','דגל מרוקו','Flag'],z:ORIENT,
   s:[['في 16 ماي 2003 تقتل تفجيرات انتحارية 45 شخصًا في الدار البيضاء، بينهم 12 من المهاجمين؛ وكانوا من سيدي مومن.','On 16 May 2003 suicide bombings kill 45 people in Casablanca, 12 of them the attackers; they came from Sidi Moumen.','ב-16 במאי 2003 פיגועי התאבדות הורגים 45 בני אדם בקזבלנקה, 12 מהם המפגעים; הם באו מסידי מומן.',['B03','TZ']],
    ['سنة 2004 يطلق المغرب البرنامج الوطني «مدن بدون صفيح».','In 2004 Morocco launches the national programme "Villes sans bidonvilles" (cities without shantytowns).','ב-2004 מרוקו משיקה את התוכנית הלאומית "ערים ללא שכונות פחונים".',['TZ']],
    ['يُفتتح الترامواي في 12 دجنبر 2012.','The tram opens on 12 December 2012.','החשמלית נפתחת ב-12 בדצמבר 2012.',['Tram']]]}];
 // the events: dots on the rail, a list in the card, a stop in the documentary
 const EV=[[1907,'30.07.1907','مقتل عمال سكة الميناء','Port-railway workers killed','פועלי מסילת הנמל נהרגים','Bomb'],
  [1907,'5–7.08.1907','القصف والإنزال الفرنسي','French bombardment and landing','הפגזה ונחיתה צרפתית','Bomb'],
  [1912,'30.03.1912','معاهدة فاس: الحماية','Treaty of Fez: the Protectorate','הסכם פאס: החסות','Fes'],
  [1912,'27.11.1912','المنطقة الإسبانية','The Spanish zone','האזור הספרדי','Sp'],
  [1915,'17.11.1915','النجمة على العلم','The star on the flag','הכוכב על הדגל','Flag'],
  [1925,'01.06.1925','طنجة منطقة دولية','Tangier, international zone','טנג׳יר, אזור בינלאומי','Tan'],
  [1942,'08.11.1942','عملية الشعلة: إنزال الحلفاء','Operation Torch: the Allies land','מבצע לפיד: בעלות הברית נוחתות','Nav'],
  [1943,'14–24.01.1943','مؤتمر أنفا: روزفلت وتشرشل','Anfa Conference: Roosevelt and Churchill','ועידת אנפה: רוזוולט וצ׳רצ׳יל','Conf'],
  [1952,'7–8.12.1952','انتفاضة كاريان سنطرال بعد اغتيال فرحات حشاد','Carrières Centrales rise after Farhat Hached is killed','התקוממות קרייר סנטרל אחרי רצח פרחאת חשאד','U52'],
  [1956,'02.03.1956','الاستقلال عن فرنسا','Independence from France','עצמאות מצרפת','FP'],
  [1956,'07.04.1956','عودة المنطقة الإسبانية','The Spanish zone returns','האזור הספרדי חוזר','Sp'],
  [1956,'29.10.1956','عودة طنجة','Tangier returns','טנג׳יר חוזרת','Tan'],
  [1958,'01.04.1958','عودة رأس جوبي (طرفاية)','Cape Juby returns','כף ג׳ובי חוזר','Sp'],
  [1965,'22.03.1965','انتفاضة التلاميذ','Student riots','מהומות התלמידים','R65'],
  [1975,'6–10.11.1975','المسيرة الخضراء','The Green March','הצעדה הירוקה','GM'],
  [1981,'06.1981','انتفاضة الخبز','Bread riots','מהומות הלחם','R81'],
  [1993,'30.08.1993','تدشين مسجد الحسن الثاني','Hassan II Mosque inaugurated','חנוכת מסגד חסן השני','Mos'],
  [2003,'16.05.2003','تفجيرات 16 ماي','The 16 May attacks','פיגועי 16 במאי','B03'],
  [2004,'2004','مدن بدون صفيح','Villes sans bidonvilles','ערים ללא שכונות פחונים','TZ'],
  [2012,'12.12.2012','افتتاح الترامواي','The tram opens','החשמלית נפתחת','Tram']];
 const perOf=y=>PER.find(p=>y>=p.y0&&y<p.y1)||PER.at(-1);
 // 04.12.2026 her call «نقدر نحطهن ملونات لانها اعلام»: the card's flags in their own colours (small, the one place colour is allowed besides
 // the yellow); the rail ribbon too (her «اه، لوّنه»). Morocco: red field, green interlaced pentagram from 17.11.1915; France: blue, white, red.
 const FLAG={ma0:'<rect width="54" height="36" fill="#C1272D"/>',
  ma1:'<rect width="54" height="36" fill="#C1272D"/><polygon points="27,10 31.7,24.47 19.39,15.53 34.61,15.53 22.3,24.47" fill="none" stroke="#006233" stroke-width="1.8" stroke-linejoin="round"/>',
  fr:'<rect width="18" height="36" fill="#0055A4"/><rect x="18" width="18" height="36" fill="#FFFFFF"/><rect x="36" width="18" height="36" fill="#EF4135"/>'};
 // Morocco, Natural Earth 1:110m (today's outline); x=(lon+17.5)*11, y=(36.5-lat)*13.2
 const MOR='<path class="ws" d="M97.2,116.7L97.2,117.6L97.0,120.2L96.9,140.2L60.8,139.5L61.2,173.3L50.9,174.4L48.2,181.2L50.3,200.3L7.2,200.2L4.8,204.6L5.3,199.0L5.5,199.1L30.2,198.0L31.5,193.2L36.1,187.3L39.7,169.1L55.0,154.8L60.2,138.2L63.6,137.2L67.2,126.9L76.5,125.5L80.4,127.2L85.4,127.2L89.0,124.2L95.8,123.8L95.5,116.7L97.2,116.7Z"/><path d="M168.6,17.6L172.8,26.0L173.4,34.1L177.2,48.0L180.1,50.8L178.1,55.9L163.7,58.1L158.7,63.0L152.4,64.2L151.9,74.0L139.1,79.2L134.8,85.8L125.8,89.3L114.9,91.3L97.1,101.1L97.2,116.7L95.5,116.7L95.8,123.8L89.0,124.2L85.4,127.2L80.4,127.2L76.5,125.5L67.2,126.9L63.6,137.2L60.2,138.2L55.0,154.8L39.7,169.1L36.1,187.3L31.5,193.2L30.2,198.0L5.5,199.1L5.3,199.0L5.8,192.9L10.0,189.3L13.6,182.4L12.9,178.0L16.7,168.7L22.8,160.2L26.5,158.1L29.4,150.4L29.7,143.4L33.6,135.2L41.0,130.4L48.0,117.0L48.2,116.8L53.7,111.7L63.9,110.2L72.6,101.2L78.1,97.7L87.3,86.7L84.5,70.3L88.7,58.9L90.2,51.9L97.3,43.0L108.3,37.0L116.4,31.5L123.8,17.9L127.3,9.8L135.4,9.8L142.0,15.4L152.4,14.5L163.8,17.4L168.6,17.6Z"/>';
 // the zones as places: shown (hollow ring) while the zone exists, white in the year it returns to Morocco
 const PL=[[128.7,9.6,124,5,['طنجة · منطقة دولية','Tangier · international zone','טנג׳יר · אזור בינלאומי'],1925,1956],
  [133.4,12.3,124,21,['تطوان · المنطقة الإسبانية','Tétouan · Spanish zone','תטואן · האזור הספרדי'],1912,1956],
  [50.4,113,45,117,['رأس جوبي · إسباني','Cape Juby · Spanish','כף ג׳ובי · ספרדי'],1912,1958]];
 function places(){let g='';for(const [x,y,lx,ly,n,a,b] of PL){if(year<a||year>b)continue;const back=year===b;
   g+=`<circle cx="${x}" cy="${y}" r="3.4" fill="${back?'#F3F3ED':'none'}" stroke="${back?'#F3F3ED':'#b9b9b5'}" stroke-width="1.2"/><text x="${lx}" y="${ly}" text-anchor="end" fill="${back?'#F3F3ED':'#a6a7ab'}">${esc(T(...n))}</text>`}
  return g}
 let cardKey=null;
 function card(){if(!rail)return;let c=document.getElementById('tlCard');if(!c){c=document.createElement('section');c.id='tlCard';document.body.appendChild(c)}
  const p=perOf(year),key=p.y0+Locale.language+(year>=1915);
  if(key!==cardKey){cardKey=key;const ks=[],n=k=>{if(!ks.includes(k))ks.push(k);return ks.indexOf(k)+1};const sup=a=>a.map(k=>`<sup>${n(k)}</sup>`).join('');
   const txt=p.s.map(s=>esc(T(s[0],s[1],s[2]))+sup(s[3])).join(' '),cap=esc(T(...p.fc.slice(0,3)))+sup([p.fc[3]]);
   const ev=EV.filter(e=>e[0]>=p.y0&&e[0]<p.y1).map((e,i)=>`<li data-y="${e[0]}"><bdi dir="ltr">${e[1]}</bdi>${esc(T(e[2],e[3],e[4]))}${sup([e[5]])}</li>`).join('');
   const fl=p.fl(year).map(([k,o])=>`<svg width="54" height="36" viewBox="0 0 54 36" style="opacity:${o}">${FLAG[k]}</svg>`).join('');
   const src=ks.map((k,i)=>{const s=SRC[k],nm=(s[3]?T('ويكيبيديا: ','Wikipedia: ','ויקיפדיה: '):'')+T(s[0],s[1],s[2]);return `${i+1} ${s[3]?`<a href="${W+s[3]}" target="_blank" rel="noopener">${esc(nm)}</a>`:esc(nm)}`}).join(' · ');
   c.innerHTML=`<div class="hd"><div class="fl">${fl}</div><div><h3>${esc(T(...p.t))}</h3><small><bdi dir="ltr">${p.y0} – ${p.y1>2026?'':p.y1-(p.y1===2003?1:0)}</bdi> · ${cap}</small></div></div>
    <p>${txt}</p><div class="row"><figure class="mm"><svg viewBox="0 0 190 215" style="direction:ltr">${MOR}<g class="pl"></g><circle cx="108.9" cy="38.7" r="3.6" fill="#F3F3ED"/><text x="115" y="43" fill="#F3F3ED">${esc(T('الدار البيضاء','Casablanca','קזבלנקה'))}</text></svg>
    <figcaption>${esc(T(...p.z))}</figcaption></figure>${ev?`<ul class="ev">${ev}</ul>`:''}</div><div class="src">${esc(T('المصادر','Sources','מקורות'))}: ${src}</div>`;
   c.animate?.([{opacity:0},{opacity:1}],{duration:400})}
  c.querySelector('.pl').innerHTML=places();
  for(const li of c.querySelectorAll('.ev li'))li.classList.toggle('on',+li.dataset.y<=year)}
 const EXTENTS=[['history_1900',1900,'#e8b04a','T1900'],['history_1925',1935,'#ff6a3d','T1935'],['history_1952',1986,'#c58cff','T1986']];
 const TRACED={1918:['#f4d35e',['1918 · نواة كثيفة','1918 · dense core']],1942:['#e85d75',['1942','1942']],
  1975:['#9a7bd8',['GHSL 1975','GHSL 1975']],1990:['#6f8fe0',['GHSL 1990','GHSL 1990']],2000:['#4fa8d8',['GHSL 2000','GHSL 2000']],2015:['#3fb5a0',['GHSL 2015','GHSL 2015']],2020:['#7ccf6a',['GHSL 2020','GHSL 2020']]};
 const FAM={artdeco:'#ffd166',neomoorish:'#ff8a5b',modern:'#7ad7ff'};   // kept for the SVG export only
 let year=1900,data=null,rail=null,plan=null,onChange=()=>{};
 const eraOf=y=>ERAS.find(e=>y>=e[0]&&y<=e[1])||ERAS.at(-1);
 function attach(d,cb){data=d;onChange=cb}
 const area=rings=>{let s=0;for(const r of rings){let a=0;for(let i=0,j=r.length-1;i<r.length;j=i++)a+=(r[j][0]+r[i][0])*(r[j][1]-r[i][1]);s+=a/2}return Math.abs(s)};
 let extCache=null;
 function extents(){if(extCache&&extCache.d===data)return extCache.a;const a=EXTENTS.map(([k,y,c,name])=>{const f=data?.layers[k]?.features[0];return f?{k,y,c,name,f,km2:area(f.r)/1e6}:null}).filter(Boolean);
  for(const [y,e] of Object.entries(data?.histExtents||{})){const t=TRACED[y];if(t)a.push({k:'traced'+y,y:+y,c:t[0],name:L(...t[1]),f:e,km2:e.km2,traced:true,ghsl:!!e.ghsl})}
  a.sort((p,q)=>p.y-q.y);if(data)extCache={d:data,a};return a}
 const pathFromRings=rings=>{const p=new Path2D();for(const r of rings)r.forEach((v,i)=>i?p.lineTo(v[0],-v[1]):p.moveTo(v[0],-v[1]));return p};

 /* 04.12.2026 her note: «تورينا تقسيم كازا القديم ايش للمغاربة ايش للفرنسيين على الخريطة مو مجرد كتابة على الجنب … ايقونات توري وين صار
    … استعمال ذكي للاصفر»; then «زي مغاربة هنا ربما اوربيين هنا … مو بس اقرا». So from 1946 to 1955 the map itself says who lived where:
    the zones of "Casablanca, développement urbain 1955" (Schéma directeur 1975, in S. Kasmi 1994, fig. 4 p. 31; legend: quartier européen
    immeubles / villas, quartier musulman médina / habitat économique, habitat précaire), traced by hand on prep/sources/historic/kasmi_1955.png
    through the atlas's own fit prep/georef_kasmi1955.json (schematic, ±300 m). Not drawn: "immeubles et industrie" (Maarif, Gironde, Palmier),
    industry, green and reserved land. Europeans white, Moroccans grey, shantytowns yellow (the argument: the karyan is born here).
    The words sit on the places; the arrows are that map's own "migration européenne / musulmane" (data/kasmi_arrows.json).
    Event places: Sidi Belyout (1907 landing beach, Bombardment of Casablanca) and the port (1942) and Anfa (1943, the Anfa quarter as the
    1955 map labels it, not the hotel) read off the same 1955 map; Carrières Centrales from Wikidata Q65118011 (data/history_buildings.json);
    Hassan II Mosque 33.6085, -7.6327 (Wikipedia). The 2003 attack sites (Casa de España, Positano, Jewish Alliance, Hotel Farah, Jewish
    cemetery) have no sourced coordinates yet, so 2003 has no place on the map. */
 const ZONES=[{"t":"eu","n":"Centre","r":[[-2475,16724],[-2264,17319],[-1905,17110],[-1197,17176],[-1078,18130],[-70,18217],[831,17962],[437,17432],[-592,17316],[-878,16908],[-1436,16803],[-2410,16690]]},{"t":"eu","n":"","r":[[-3283,18254],[-3052,18332],[-2475,17709],[-2700,17389],[-2887,17468]]},{"t":"eu","n":"Bourgogne","r":[[-4455,17935],[-3841,18150],[-3804,18548],[-3713,18740],[-3549,18753],[-3227,17926],[-2829,17238],[-2931,16873],[-3191,16910],[-4001,16918],[-4261,17394]]},{"t":"eu","n":"Racine","r":[[-5454,16826],[-5276,17330],[-4946,17455],[-4820,17289],[-4577,17321],[-4512,17068]]},{"t":"eu","n":"Anfa","r":[[-6518,17068],[-6290,17266],[-5828,17422],[-5933,16520],[-6324,16527]]},{"t":"eu","n":"Aïn Diab","r":[[-7969,17513],[-7629,17708],[-7296,17278],[-7599,16720],[-7812,16768]]},{"t":"eu","n":"Beauséjour","r":[[-5955,15735],[-5628,15981],[-5458,15971],[-5289,15742],[-5700,15281],[-5835,15372]]},{"t":"eu","n":"Aviation","r":[[-5047,13921],[-4720,14606],[-4551,14596],[-4509,13557],[-4608,13510]]},{"t":"eu","n":"Hermitage","r":[[-4378,14465],[-3831,14397],[-3025,14949],[-2823,14922],[-3307,13323],[-4084,13095],[-4187,13607],[-3854,13830],[-3886,14067]]},{"t":"eu","n":"Mers Sultan","r":[[-2777,15396],[-1836,15638],[-1895,16527],[-916,16729],[-623,16455],[-1237,16240],[-1570,15578],[-2078,15168],[-2118,14671],[-2565,14567]]},{"t":"eu","n":"Polo","r":[[-2285,14340],[-1791,14478],[-1422,14344],[-1419,14003],[-2220,13867]]},{"t":"eu","n":"Crêtes","r":[[-2386,13097],[-2035,13471],[-1830,13323],[-2169,12903]]},{"t":"eu","n":"Californie","r":[[-2986,11739],[-2788,11834],[-2366,11492],[-2670,11373]]},{"t":"mu","n":"Médina extra-muros","r":[[-3356,18432],[-2982,18714],[-3009,18927],[-2667,19006],[-2529,18575],[-2434,17768],[-2677,17955],[-3058,18355]]},{"t":"mu","n":"Ancienne médina","r":[[-2450,18812],[-2187,18873],[-1675,18285],[-2122,17962],[-2444,18351]]},{"t":"mu","n":"Nouvelle médina","r":[[-1175,16108],[-535,16329],[28,14776],[-110,14550],[-335,14888],[-528,14551],[-1054,14429],[-1166,15086]]},{"t":"mu","n":"Derb El Kébir","r":[[-64,15682],[368,15953],[477,15856],[126,15482],[206,15061],[121,15066]]},{"t":"mu","n":"Aïn Chock","r":[[-310,13699],[46,13830],[388,13689],[477,13125],[41,12975],[-94,13285],[-272,13439]]},{"t":"mu","n":"Sidi Othman","r":[[1919,14677],[2060,14783],[2285,14664],[2542,14748],[2893,14463],[2227,14017],[2101,14183],[2288,14324],[2188,14496]]},{"t":"mu","n":"Sidi Othman","r":[[2527,14915],[2661,15263],[2819,15300],[3320,14538],[3174,14455]]},{"t":"mu","n":"Cité Djemaa","r":[[1365,13354],[1488,13748],[1666,13814],[1976,13471],[2505,13691],[2751,13163],[1813,12799]]},{"t":"mu","n":"Cité Mohammadi","r":[[2369,17610],[2568,17924],[2974,17969],[2942,17767],[2732,17499],[2949,16866],[3136,16568],[3025,16567],[2478,16855],[2624,16937],[2504,17300]]},{"t":"mu","n":"Cité Mohammadi","r":[[3197,16875],[3829,17021],[3888,16790],[3256,16644]]},{"t":"pr","n":"Carrières Centrales","r":[[2866,17627],[3275,17771],[3752,17320],[3569,17058],[2917,16883],[2794,16928],[2984,17167]]},{"t":"pr","n":"Ben M'sik","r":[[1069,14627],[1776,15132],[1939,14926],[1227,14444]]},{"t":"pr","n":"Ben M'sik","r":[[1306,14243],[1706,14530],[1908,14285],[1926,13996],[1622,13877],[1505,13899]]},{"t":"pr","n":"Derb Jdid","r":[[-7663,15223],[-7364,15360],[-7245,15241],[-7544,15104]]},{"t":"pr","n":"","r":[[-7426,13854],[-7241,13916],[-7175,13746],[-7360,13683]]},{"t":"pr","n":"","r":[[-3061,13867],[-2636,13946],[-2586,13841],[-3007,13743]]}];
 const ZWORD=[['eu',[-4300,16900],20],['eu',[-300,17700],16],['eu',[-3000,14200],16],['mu',[-2300,18700],14],['mu',[-550,15300],18],['mu',[1900,13300],18],['pr',[3350,17950],16],['pr',[1500,15550],16]];
 const ZW={eu:['أوروبيون','Europeans','אירופים'],mu:['مغاربة','Moroccans','מרוקאים'],pr:['صفيح','shantytown','פחונים']},ZC={eu:'#E9E9E3',mu:'#7c7c78',pr:'#FFC20E'};
 const splitOn=()=>year>=1946&&year<1956;
 /* 08.12.2026 her note: «ايقونات لمباني او احداث مميزة تعرف على الخريطة لما يظهر زي ايموجي الكنيسة». Icons, like an emoji you read at once,
    stand on the map where it happened and stay there; the ones of the era on screen are big and carry their name. Line pictograms in a
    24 box, white (yellow = the karyan's story). Places: buildings from data/history_buildings.json (Wikidata, retrieved 03.11.2026, its
    year = Wikidata's inception); events as for the scenes; the old town's stories (no finer place in the source) on the old medina. */
 const ICN={yaz:'M12 5v14M7 6q0 4 5 4t5-4M7 18q0-4 5-4t5 4',col:'M7 7h10M8 9h8M9 9v8M12 9v8M15 9v8M7 18h10',
  blast:'M12 5l1.5 4 4-1.5-2 3.5 3.5 2-4 .5.5 4-3-2.5-2.5 3-.5-4-4 .5 3-3-2.5-3 4 1z',fort:'M6 18V9h2v2h2V9h4v2h2V9h2v9zM11 18v-3h2v3',
  quake:'M5 12h3l1.5-4 3 8 2.5-6 1.5 2h3',gate:'M6 18V8h12v10M10 18v-4a2 2 0 0 1 4 0v4M6 8l1-2h10l1 2',
  mosque:'M6 18v-4a4 4 0 0 1 8 0v4M10 10V8.5M5 18h14M16.5 18V8M15.8 8h1.4',church:'M12 5v4M10.5 6.5h3M8 18v-6l4-3 4 3v6zM11 18v-3h2v3',
  ship:'M6 15h12l-2 3H8zM12 6v9M12 7l4 6h-4',light:'M10.5 18l.8-9h1.4l.8 9zM10.5 9h3M12 6v3M7 7l2 1M17 7l-2 1',
  train:'M8 6h8v9H8zM8 11h8M9 18l1-3M15 18l-1-3',flag:'M8 18V6M8 7h8l-2 2.5L16 12H8',hut:'M6 18v-6l6-4 6 4v6zM6 12h12',
  star6:'M12 6l5 8.5H7zM12 18l-5-8.5h10z',tower:'M8 18V8h3v10M13 18V8h3v10M8 8l1.5-2L11 8M13 8l1.5-2L16 8'},ICP={};
 const MI=[ // [year, x, y, icon, yellow, ar, en, he]
  [-1000,-2350,18950,'yaz',0,'الأمازيغ','Amazigh','אמזיגים'],[-15,-1650,19050,'col',0,'ميناء أنفا','Port of Anfa','נמל אנפה'],
  [1468,-2150,18450,'blast',0,'تدمير أنفا','Anfa destroyed','חורבן אנפה'],[1515,-1950,18700,'fort',0,'الحصن البرتغالي','Portuguese fort','המבצר הפורטוגלי'],
  [1755,-2400,18600,'quake',0,'الزلزال','Earthquake','רעידת האדמה'],[1770,-2050,18250,'gate',0,'الدار البيضاء','Dar al-Bayda','דאר אל-בידא'],
  [1789,-1809,18828,'mosque',0,'مسجد ولد الحمراء','Ould al-Hamra Mosque','מסגד אולד אל-חמרא'],[1850,-1200,19050,'ship',0,'تجارة الصوف','Wool trade','סחר הצמר'],
  [1907,-683,18436,'blast',0,'القصف','Bombardment','ההפגזה'],[1914,-5192,19717,'light',0,'منارة العنق','El Hank lighthouse','מגדלור אל-האנק'],
  [1916,-550,15300,'gate',0,'الحبوس','Habous','החבוס'],[1923,764,17532,'train',0,'محطة المسافرين','Casa-Voyageurs','תחנת קזה-וואיאז׳ר'],
  [1930,-2360,17668,'church',0,'كنيسة القلب المقدس','Sacré-Cœur','כנסיית הלב הקדוש'],[1936,-632,16050,'mosque',0,'المسجد المحمدي','Al-Mohammedi Mosque','מסגד אל-מוחמדי'],
  [1942,-1052,19228,'ship',0,'إنزال الحلفاء','Allied landing','נחיתת בעלות הברית'],[1943,-6886,16544,'flag',0,'مؤتمر أنفا','Anfa Conference','ועידת אנפה'],
  [1944,100,13400,'gate',1,'عين الشق','Aïn Chock','עין א-שוק'],[1960,7590,17400,'hut',1,'الرحامنة','Er-Rhamna','א-רחאמנה'],
  [1946,3261,16845,'hut',1,'كاريان سنطرال','Carrières Centrales','קרייר סנטרל'],[1952,3650,17150,'flag',1,'انتفاضة 1952','1952 uprising','ההתקוממות של 1952'],
  [1958,-2177,16663,'church',0,'الكنيسة الروسية','Russian Orthodox church','הכנסייה הרוסית'],[1993,-3152,19586,'mosque',0,'مسجد الحسن الثاني','Hassan II Mosque','מסגד חסן השני'],
  [1997,-3971,13717,'star6',0,'المتحف اليهودي','Jewish Museum','המוזיאון היהודי'],[1999,-3049,17105,'tower',0,'التوأمان','Twin Center','טווין סנטר'],
  [2003,8200,17600,'blast',1,'كاريان طوما','Karyan Thomas','קריאן תומא'],[2004,8550,17300,'hut',1,'مدن بدون صفيح','Villes sans bidonvilles','ערים ללא פחונים']];
 let karr=null;fetch('data/kasmi_arrows.json?v=1').then(r=>r.ok?r.json():null).then(j=>{karr=j}).catch(()=>{});
 function paintSplit(ctx,s){if(!splitOn())return;ctx.save();ctx.globalAlpha=.8;ctx.fillStyle='#161616';ctx.fillRect(-60000,-60000,120000,120000);ctx.restore();
  for(const z of ZONES){const p=z.p||(z.p=pathFromRings([z.r]));ctx.fillStyle=ZC[z.t];ctx.fill(p);ctx.strokeStyle='#161616';ctx.lineWidth=1/s;ctx.stroke(p)}
  ctx.lineCap='round';for(const m of karr?.['1955']||[]){const [x0,y0]=m.a,[x1,y1]=m.b,a=Math.atan2(y1-y0,x1-x0),h=Math.max(90,12/s),c=m.t==='european'?'#F3F3ED':m.t==='slum'?'#FFC20E':'#a6a7ab';
   ctx.strokeStyle=ctx.fillStyle=c;ctx.lineWidth=2/s;ctx.setLineDash(m.t==='muslim'?[7/s,5/s]:[]);ctx.beginPath();ctx.moveTo(x0,-y0);ctx.lineTo(x1,-y1);ctx.stroke();ctx.setLineDash([]);
   ctx.beginPath();ctx.moveTo(x1,-y1);ctx.lineTo(x1-h*Math.cos(a-.45),-(y1-h*Math.sin(a-.45)));ctx.lineTo(x1-h*Math.cos(a+.45),-(y1-h*Math.sin(a+.45)));ctx.closePath();ctx.fill()}
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  for(const [t,[x,y],fs] of ZWORD){ctx.font=`700 ${fs/s}px 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif`;ctx.lineWidth=5/s;ctx.strokeStyle='#0A0A0A';const w=T(...ZW[t]);ctx.strokeText(w,x,-y);ctx.fillStyle=t==='pr'?'#FFC20E':'#F3F3ED';ctx.fillText(w,x,-y)}}
 function paintEvents(ctx,s){const pro=doc.pro,lim=pro??year,p0=perOf(year).y0;ctx.textBaseline='middle';ctx.lineJoin=ctx.lineCap='round';
  for(const [y,x,yy,ic,k,...nm] of MI){if(y>lim)continue;const cur=pro!=null?y===pro:y>=p0&&year>=1880,sz=cur?30:17,col=k?'#FFC20E':'#F3F3ED',q=sz/24/s;
   ctx.save();ctx.translate(x,-yy);ctx.globalAlpha=cur?1:.6;ctx.scale(q,q);ctx.translate(-12,-12);
   ctx.beginPath();ctx.arc(12,12,13,0,7);ctx.fillStyle='#0A0A0A';ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=(cur?1.4:1.8)*24/sz;ctx.stroke(ICP[ic]||(ICP[ic]=new Path2D(ICN[ic])));
   ctx.restore();
   if(cur){ctx.save();ctx.textAlign=Locale.language==='en'?'left':'right';const dx=(sz/2+7)/s*(ctx.textAlign==='left'?1:-1);
    ctx.font=`600 ${14/s}px 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif`;ctx.lineWidth=5/s;ctx.strokeStyle='#0A0A0A';const w=T(...nm);
    ctx.strokeText(w,x+dx,-yy);ctx.fillStyle=col;ctx.fillText(w,x+dx,-yy);ctx.restore()}}}
 // the one sentence over the map while the split shows
 function headline(){let h=document.getElementById('tlHead');if(!rail||!splitOn()){h?.remove();return}
  if(!h){h=document.createElement('div');h.id='tlHead';document.body.appendChild(h)}
  const t=`<b><bdi dir="ltr">1955</bdi> · ${esc(T('أوروبيون هنا، ومغاربة هناك','Europeans here, Moroccans there','אירופים כאן, מרוקאים שם'))}</b><small>${esc(T('خريطة 1955: المخطط المديري 1975، عند قاسمي 1994 · تقريبي ±300 م · الأسهم: من انتقل إلى أين','1955 map: Schéma directeur 1975, in Kasmi 1994 · approx. ±300 m · arrows: who moved where','מפת 1955: Schéma directeur 1975, אצל קסמי 1994 · בקירוב ±300 מ׳ · חיצים: מי עבר לאן'))}</small>`;
  if(h.innerHTML!==t)h.innerHTML=t}
 /* 09.12.2026 her choice (a): the karyan's story as a yellow thread inside this film. The loop, drawn: the city's rings grow (grey),
    the shantytowns are pushed ahead of them (yellow). 1918 and 1938 = the 'habitat précaire' arrows of the Schéma directeur 1975 maps
    (Kasmi 1994, data/kasmi_arrows.json); 1946–1955 = the 1955 zones above; from 2015 = our survey of 285 sites on Wayback imagery
    (data/demolition_v4.json, 12.11.2026): yellow while standing, ink once gone (its 'gone' year). Er-Rhamna = site D0062.
    Facts of the scenes from the 2.1 booklet ERASED (opening pages, _make/opening.py): 1938 dahir of 8 July, shacks numbered and grouped
    in two places [Arrif 2017]; 1944 Cité Aïn Chock, first large operation [Zaki 2007]; 1956 Karyan Central becomes Hay Mohammadi
    [House 2014]; 1960s Er-Rhamna begins near an abandoned quarry [Beier 2019]; 7.11.2026 reported 15-day notice for block 10 [al3omk,
    notice text unread]. */
 let ksites=null;fetch('data/demolition_v4.json').then(r=>r.ok?r.json():null).then(j=>{if(!j)return;ksites=j.sites.map(q=>{let x=0,y=0;for(const [a,b] of q.ring){x+=a;y+=b}
   return {id:q.id,gone:q.status==='gone'?q.gone:null,c:[x/q.ring.length,y/q.ring.length],p:pathFromRings([q.ring,...(q.holes||[])])}});onChange()}).catch(()=>{});
 function paintKaryan(ctx,s){const Y='#FFC20E';
  if(year>=1918&&year<1946&&karr){const set=karr[year>=1938?'1938':'1918'].filter(m=>m.t==='slum');ctx.lineCap='round';
   for(const m of set){const [x0,y0]=m.a,[x1,y1]=m.b,a=Math.atan2(y1-y0,x1-x0),h=Math.max(110,14/s);ctx.strokeStyle=ctx.fillStyle=Y;ctx.lineWidth=3/s;
    ctx.beginPath();ctx.moveTo(x0,-y0);ctx.lineTo(x1,-y1);ctx.stroke();ctx.beginPath();ctx.moveTo(x1,-y1);ctx.lineTo(x1-h*Math.cos(a-.45),-(y1-h*Math.sin(a-.45)));ctx.lineTo(x1-h*Math.cos(a+.45),-(y1-h*Math.sin(a+.45)));ctx.closePath();ctx.fill()}}
  if(year>=2015&&ksites){for(const q of ksites){const off=q.gone&&q.gone<=year;ctx.fillStyle=off?'#0A0A0A':Y;ctx.fill(q.p,'evenodd');ctx.strokeStyle=off?'#6e6e6a':Y;ctx.lineWidth=(off?1:1.5)/s;ctx.stroke(q.p);
    ctx.beginPath();ctx.arc(q.c[0],-q.c[1],(off?2:2.6)/s,0,7);ctx.fillStyle=off?'#6e6e6a':Y;ctx.fill();
    if(q.id==='D0062'&&year>=2026){ctx.strokeStyle='#F3F3ED';ctx.lineWidth=2.5/s;ctx.stroke(q.p)}}}}
 /* ---------- map ---------- */
 // A plan's map of its time, only while its mark is pressed.
 const imgs={};
 function paintPlan(ctx,op){if(!plan||!plan[2])return null;const p=(data?.histPlans||[]).find(q=>q.year===plan[2]);if(!p)return null;
  let im=imgs[p.year];if(!im){im=imgs[p.year]=new Image();im.onload=()=>onChange();im.src='data/'+p.meta.image}
  if(!im.complete||!im.naturalWidth)return p;const b=p.meta.box;ctx.save();ctx.globalAlpha=.55;ctx.imageSmoothingEnabled=true;ctx.drawImage(im,b[0],-b[3],b[2]-b[0],b[3]-b[1]);ctx.restore();return p}
 // Rings: every record up to the year, the largest first so the older ones sit on top. Oldest = darkest grey, newer = lighter,
 // the newest one = white (it fades in). A thin dark edge between rings keeps them apart.
 let glowY=null,glowT=0;
 function paintExtents(ctx,s){const E=extents().filter(e=>e.y<=year);if(!E.length){paintEvents(ctx,s);return}const n=E.length,cur=E.at(-1),P=e=>e.f.p||(e.f.p=pathFromRings(e.f.r));
  if(cur.y!==glowY){glowY=cur.y;glowT=performance.now()}const g=Math.min(1,(performance.now()-glowT)/700);if(g<1)requestAnimationFrame(()=>onChange());
  for(let i=n-1;i>=0;i--){const e=E[i];let col;
   if(i===n-1){const v=Math.round(110+(243-110)*g);col=`rgb(${v},${v},${Math.round(v*.98)})`}
   else{const t=n>2?i/(n-2):1,v=Math.round(58+t*(150-58));col=`rgb(${v},${v},${v-3})`}
   ctx.fillStyle=col;ctx.fill(P(e),'evenodd');ctx.strokeStyle='#161616';ctx.lineWidth=1/s;ctx.stroke(P(e))}
  paintSplit(ctx,s);paintKaryan(ctx,s);paintMarks(ctx,s);paintEvents(ctx,s)}
 // Landmarks with a Commons photo, up to the year: small dark points on the rings; the one the documentary stands on is white.
 const marks=()=>(data?.history?.items||[]).filter(b=>b.year!=null&&b.year>=1900&&b.img).sort((a,b)=>a.year-b.year);
 function paintMarks(ctx,s){const M=marks().filter(b=>b.year<=year),r=Math.max(10,3/s);
  for(const b of M){if(doc.b===b)continue;ctx.beginPath();ctx.arc(b.c[0],-b.c[1],r,0,7);ctx.fillStyle='#161616';ctx.fill()}
  if(doc.b){const b=doc.b;ctx.beginPath();ctx.arc(b.c[0],-b.c[1],r*1.6,0,7);ctx.fillStyle='#F3F3ED';ctx.fill();ctx.lineWidth=2/s;ctx.strokeStyle='#161616';ctx.stroke()}}
 function paintBuildings(){}       // the dated buildings are the landmarks above; no colours by style on this map any more
 let hoverAt=null;
 function paintHover(ctx,s){if(!hoverAt)return;ctx.beginPath();ctx.arc(hoverAt[0],-hoverAt[1],Math.max(60,14/s),0,7);ctx.strokeStyle='#fff';ctx.lineWidth=3/s;ctx.stroke()}

 /* ---------- the strip ---------- */
 const css=`
#tlRail{position:fixed;top:74px;bottom:18px;inset-inline-start:0;width:300px;z-index:30;display:flex;flex-direction:column;padding:6px 0 0;padding-inline-start:28px;color:#F3F3ED;
 background:linear-gradient(to right,rgba(10,10,10,.92) 0,rgba(10,10,10,.78) 62%,rgba(10,10,10,0));font:400 12px/1.4 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;user-select:none}
html[dir=rtl] #tlRail{background:linear-gradient(to left,rgba(10,10,10,.92) 0,rgba(10,10,10,.78) 62%,rgba(10,10,10,0))}
#tlRail .rh{display:flex;align-items:baseline;gap:8px;padding-inline-end:46px}
#tlRail .rh small{color:#8a8a86;font:700 11px Arial,sans-serif;letter-spacing:.08em}
#tlRail .rh b{font:700 15px/1.3 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif}
#tlRail .x{position:absolute;top:0;inset-inline-end:44px;background:none;border:0;color:#F3F3ED;font:22px/1 Arial,sans-serif;cursor:pointer;padding:2px 6px}
#tlRail .x:hover,#tlRail .play:hover,#tlRail .pm:hover{color:#FFC20E}
#tlRail .ry{margin:14px 0 4px;min-height:92px}
#tlRail .ry .y{display:block;font:300 54px/1 'Readex Pro',Arial,sans-serif;letter-spacing:-.01em;direction:ltr;text-align:start}
#tlRail .ry .ln{display:block;margin-top:6px;max-width:250px;color:#cfcfca;font-size:12.5px;line-height:1.45}
#tlRail .ax{position:relative;flex:1;min-height:180px;cursor:ns-resize;touch-action:none}
#tlRail .ax svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
#tlRail .ax text{font:400 10px Arial,sans-serif;fill:#8a8a86}
#tlRail .ax .pm{cursor:pointer}
#tlRail .ax .pm text{font:600 11px 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;fill:#b9b8b2}
#tlRail .ax .pm.on text{fill:#F3F3ED}
#tlRail .foot{display:flex;align-items:center;gap:14px;margin:10px 0 0}
#tlRail .play{white-space:nowrap;flex:none;background:#F3F3ED;color:#0A0A0A;border:0;padding:7px 14px 8px;font:700 13px/1 Arial,sans-serif;cursor:pointer;letter-spacing:.02em}
html[lang=ar] #tlRail .play{font:600 13px/1.2 'Noto Kufi Arabic',Tahoma,sans-serif}
#tlRail .play:hover{color:#0A0A0A;background:#FFC20E}
#tlRail .hint{color:#8a8a86;font-size:11px;line-height:1.3}
#tlRail .src{margin:8px 0 0;color:#6e6e6a;font-size:10px;max-width:250px}
#tlRail .src a{color:inherit}
#tlStop{position:fixed;left:50%;bottom:34px;transform:translateX(-50%);z-index:60;background:#F3F3ED;color:#0A0A0A;border:0;padding:14px 26px 15px;
 font:700 18px/1 Arial,sans-serif;letter-spacing:.06em;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.6)}
#tlStop small{font:400 12px Arial,sans-serif;margin-inline-start:12px;opacity:.6;letter-spacing:0}
#tlStop:hover{background:#FFC20E}
#tlPhoto{position:fixed;z-index:40;width:260px;margin:0;pointer-events:none;opacity:0;transition:opacity .7s}
#tlPhoto.on{opacity:1}
#tlPhoto .fr{width:260px;height:190px;overflow:hidden;background:#0A0A0A}
#tlPhoto img{width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.05);transform-origin:50% 40%}
#tlPhoto.on img{animation:tlKB 9s linear forwards}
@keyframes tlKB{from{transform:scale(1)}to{transform:scale(1.12)}}
#tlPhoto figcaption{margin-top:5px;color:#F3F3ED;font:600 12px/1.35 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;text-shadow:0 0 6px #000}
#tlPhoto figcaption small{display:block;font:400 10px Arial,sans-serif;color:#b9b8b2}
#tlLink{position:fixed;inset:0;z-index:39;pointer-events:none;width:100vw;height:100vh}
#tlCard{position:fixed;bottom:54px;inset-inline-end:96px;width:min(470px,calc(100vw - 380px));z-index:29;color:#F3F3ED;
 font:400 14.5px/1.55 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;text-shadow:0 0 8px #0A0A0A,0 0 2px #0A0A0A}
#tlCard::before{content:'';position:absolute;inset:-56px;z-index:-1;pointer-events:none;background:radial-gradient(ellipse 72% 78% at 50% 50%,rgba(10,10,10,.93) 45%,rgba(10,10,10,0) 100%)}
#tlCard .hd{display:flex;gap:14px;align-items:center}
#tlCard .fl{display:flex;gap:6px;flex:none}
#tlCard .fl svg{display:block}
#tlCard h3{margin:0;font-size:21px;font-weight:600;line-height:1.2}
#tlCard .hd small{display:block;margin-top:3px;font-size:11.5px;line-height:1.35;color:#8a8a86}
#tlCard p{margin:14px 0 0;color:#dcdcd6}
#tlCard sup{font-size:9px;color:#8a8a86;margin-inline-start:1px;line-height:0}
#tlCard .row{display:flex;gap:22px;margin-top:16px;align-items:flex-start}
#tlCard .mm{margin:0;flex:none;width:132px}
#tlCard .mm svg{display:block;width:132px;height:150px;overflow:visible}
#tlCard .mm path{fill:#2c2c2a;stroke:#6e6e6a;stroke-width:.6}
#tlCard .mm path.ws{fill:none;stroke-dasharray:2 2}
#tlCard .mm text{font:11px 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif}
#tlCard .mm figcaption{font-size:10px;line-height:1.4;color:#6e6e6a;margin-top:4px}
#tlCard .ev{list-style:none;margin:0;padding:0;font-size:12px;line-height:1.45;color:#6e6e6a}
#tlCard .ev li{margin-bottom:5px;cursor:pointer}
#tlCard .ev li.on{color:#cfcfca}
#tlCard .ev bdi{display:inline-block;min-width:86px;font:700 11.5px Arial,sans-serif;margin-inline-end:6px}
#tlCard .ev li.on bdi{color:#F3F3ED}
html[dir=rtl] #tlCard .ev bdi{text-align:right}
#tlCard .src{margin-top:12px;font-size:10px;line-height:1.5;color:#6e6e6a}
#tlCard .src a{color:inherit}
#tlRail .ax .evd{cursor:pointer}
body.tlDoc #tlCard{opacity:0!important;pointer-events:none}
#tlCap{position:fixed;z-index:41;pointer-events:none;color:#F3F3ED;opacity:0;transition:opacity .5s;font:500 19px/1.45 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;text-shadow:0 0 14px #0A0A0A,0 0 4px #0A0A0A,0 0 2px #0A0A0A}
#tlCap.on{opacity:1}
#tlCap.sc{max-width:380px}
#tlCap.sc p{margin:0}
#tlCap.sc.k p{color:#FFC20E}
#tlCap .dl{display:block;margin-bottom:6px;font:700 26px/1.1 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif}
#tlCap .ph{display:flex;gap:8px;margin-bottom:12px}
#tlCap .ph figure{margin:0}
#tlCap .ph img{display:block;width:380px;height:240px;object-fit:cover;border:1px solid #2c2c2a}
#tlCap .ph.n3 img{width:121px;height:121px}
#tlCap .ph figcaption{margin-top:4px;font:400 10.5px/1.3 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;color:#a6a7ab}
#tlCap small{display:block;margin-top:8px;font:400 11px/1.4 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;color:#a6a7ab}
#tlCap.ch{left:50%!important;top:42%!important;transform:translate(-50%,-50%);text-align:center;width:min(720px,80vw)}
#tlCap.ch .fl{display:flex;gap:12px;justify-content:center;margin-bottom:18px}
#tlCap.ch .fl svg{width:90px;height:60px;display:block}
#tlCap.ch h2{margin:0;font:600 44px/1.15 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif}
#tlCap.ch .yr{display:block;margin-top:10px;font:400 16px Arial,sans-serif;color:#a6a7ab}
#tlHead{position:fixed;top:78px;left:50%;transform:translateX(-50%);z-index:29;text-align:center;pointer-events:none;color:#F3F3ED;text-shadow:0 0 10px #0A0A0A,0 0 3px #0A0A0A;max-width:min(760px,calc(100vw - 700px))}
#tlHead b{display:block;font:600 30px/1.15 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif}
#tlHead small{display:block;margin-top:6px;font:400 11px/1.4 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;color:#a6a7ab}
body.tlOpen #moment13,body.tlOpen #drawer13,body.tlOpen #timeline13,body.tlOpen #tlMarks,body.tlOpen #tlYear{display:none!important}
`;
 const top0=10,yOf=(y,h)=>top0+(y-Y0)/(Y1-Y0)*(h-top0-10);
 function axis(){const ax=rail?.querySelector('.ax');if(!ax)return;const h=ax.clientHeight,X=44;if(!h)return;let g='';
  g+=`<line x1="${X}" x2="${X}" y1="${top0}" y2="${h-10}" stroke="#4a4a47" stroke-width="1"/><line x1="${X}" x2="${X}" y1="${top0}" y2="${yOf(year,h)}" stroke="#F3F3ED" stroke-width="2"/>`;
  for(let y=1880;y<=2020;y+=10){const yy=yOf(y,h);g+=`<line x1="${X-4}" x2="${X}" y1="${yy}" y2="${yy}" stroke="#4a4a47"/>`;if(y%20===0)g+=`<text x="${X-8}" y="${yy+3.5}" text-anchor="end">${y}</text>`}
  g+=`<text x="${X-8}" y="${h-6.5}" text-anchor="end">2026</text>`;
  // the rings on the axis: one small square per record, white once reached
  for(const e of extents()){const yy=yOf(e.y,h),on=e.y<=year;g+=`<rect x="${X-3.5}" y="${yy-3.5}" width="7" height="7" fill="${on?'#F3F3ED':'#161616'}" stroke="${on?'#F3F3ED':'#6e6e6a'}"/>`}
  // the plans on the other side, a press shows them
  PLANS.forEach((p,i)=>{const yy=yOf(p[0],h),on=plan===p;g+=`<g class="pm${on?' on':''}" data-pl="${i}"><line x1="${X}" x2="${X+14}" y1="${yy}" y2="${yy}" stroke="${on?'#F3F3ED':'#6e6e6a'}"/><rect x="${X+12}" y="${yy-9}" width="150" height="18" fill="transparent"/><text x="${X+18}" y="${yy+4}">${p[0]} · ${L(...p[1])}</text></g>`});
  // the rulers: a thin band at the far edge, one grey per regime, its name at the start of each band
  // 04.12.2026: the rule bands became a flag ribbon (who held power; in the flags' own colours since her «اه، لوّنه»): plain grey to 1912, the tricolour's three greys
  // 1912–1956, grey with the star from 1956; a white line beside the band of the current regime
  {const RB=-24,a=yOf(1880,h),b=yOf(1912,h),c=yOf(1956,h),d=yOf(Y1,h);
   g+=`<rect x="${RB}" y="${a}" width="10" height="${b-a-1}" fill="#C1272D"/><rect x="${RB}" y="${b}" width="3.4" height="${c-b-1}" fill="#0055A4"/><rect x="${RB+3.3}" y="${b}" width="3.4" height="${c-b-1}" fill="#FFFFFF"/><rect x="${RB+6.6}" y="${b}" width="3.4" height="${c-b-1}" fill="#EF4135"/><rect x="${RB}" y="${c}" width="10" height="${d-c}" fill="#C1272D"/>`;
   g+=`<polygon transform="translate(${RB+5} ${c+9}) scale(.27)" points="0,-8 4.7,6.47 -7.61,-2.47 7.61,-2.47 -4.7,6.47" fill="none" stroke="#006233" stroke-width="6"/>`;
   g+=`<line x1="${RB}" x2="${RB+10}" y1="${yOf(1907,h)}" y2="${yOf(1907,h)}" stroke="#161616"/>`;
   for(const r of RULE)if(year>=r[0]&&year<r[1]||(r[1]===2026&&year>=2026)){const y0=yOf(r[0],h),y1=yOf(Math.min(r[1],Y1),h);g+=`<rect x="${RB+12}" y="${y0}" width="1.5" height="${Math.max(1,y1-y0-1)}" fill="#F3F3ED"/>`}}
  EV.forEach((e,i)=>{let yy=yOf(e[0],h);if(PLANS.some(p=>p[0]===e[0]))yy-=3;const on=e[0]<=year;
   g+=`<g class="evd" data-ev="${i}"><circle cx="${X+7}" cy="${yy}" r="6" fill="transparent"/><circle cx="${X+7}" cy="${yy}" r="2.5" fill="${on?'#F3F3ED':'#161616'}" stroke="${on?'#F3F3ED':'#6e6e6a'}"/><title>${e[1]} · ${esc(T(e[2],e[3],e[4]))}</title></g>`});
  const cy=yOf(year,h);g+=`<line x1="${X-10}" x2="${X+10}" y1="${cy}" y2="${cy}" stroke="#F3F3ED" stroke-width="2"/>`;
  ax.innerHTML=`<svg direction="ltr" style="direction:ltr">${g}</svg>`}
 let line='';
 function head(){if(!rail)return;const E=extents().filter(x=>x.y<=year),cur=E.at(-1);
  const l=line||(plan?`${L(...plan[1])} · ${L(...plan[3])}`:cur?`${L('المدينة المبنية','built city')} ≈${fmt(cur.km2,cur.km2<10?1:0)} ${L('كم²','km²')}`:'');
  const h=`<span class="y">${year}</span><span class="ln">${esc(l)}</span>`,ry=rail.querySelector('.ry');if(ry.innerHTML!==h)ry.innerHTML=h}
 function render(){if(!rail)return;head();axis();card();headline()}
 function setYear(y){const ny=Math.max(Y0,Math.min(Y1,Math.round(y)));if(ny===year&&rail)return;year=ny;render();onChange()}

 /* ---------- documentary ---------- */
 const doc={tok:0,b:null,run:false,raf:0};
 const sleep=(ms,t)=>new Promise((res,rej)=>setTimeout(()=>t===doc.tok?res():rej('stop'),ms));
 async function yearTo(y,t){while(year!==y){if(t!==doc.tok)throw 'stop';setYear(year+Math.sign(y-year));await sleep(Math.abs(y-year)>12?12:34,t)}}
 /* 05.12.2026 her note: «الدوكيومنتري بطيء… لما نجي مثلا لايكو شار يظهر نص كم جملة يشرح واسهم واشياء حتى لو ما في معلق الواحد لازم يفهم».
    So the documentary is a silent film: faster, the side card hides, each era opens with its title and flag in the middle of the screen,
    and at each stop one or two sentences stand on the map with a line and a ring on the place they speak of (yellow when it is the
    karyan's story). Sources as in the card, plus (English Wikipedia, read 05.12.2026): Henri Prost (invited by Lyautey in 1913; "Prost's
    1917 development and extension plan for Casablanca"), Hubous (development from 1916; Prost's team builds a "nouvelle ville indigène"
    for Muslims), Michel Écochard (head of urban planning 1946–1952; the 8×8 m model for the rural exodus; Carrières Centrales late 1940s –
    early 1950s); Kasmi 1994 for the 1955 split. Places: as for the icons above; the medina = the 1955 map's "Ancienne médina"; Karyan
    Thomas = demolition_v4 D0061. */
 /* 08.12.2026 her second note: «انساك من التعداد والحشو», and start earlier («لما نتحدث عن غزو البرتغال لما نتحدث عن الامازيغ»).
    So each sentence is short and carries no counts; the film opens with a prologue before the map's first year (1880), told on the old
    town, from English Wikipedia "History of Casablanca" (read 08.12.2026): Berbers settle the area (c. 10th century BC; the Casablanca
    page says 7th century BC, so only "long before our era"); the Romans make the port later known as Anfa (15 BC); the Barghawata kingdom
    at Tamasna (c. 744); Portugal captures and destroys the town (1468); a Portuguese fortress on the ruins, the village around it
    "Casa Branca" (1515); the 1755 earthquake, the Portuguese leave; Muhammad III founds the medina, Dar el Beida (1770); the 19th-century
    wool trade with Britain. Ould al-Hamra Mosque 1789 = Wikidata. The 6th item of a scene is its own date line (prologue only). */
 const SC=[
  [-1000,[-2350,18950],0,['قبل الميلاد بزمن طويل: يستقر الأمازيغ على هذا الساحل.','Long before our era, the Amazigh settle on this coast.','הרבה לפני הספירה מתיישבים האמזיגים בחוף הזה.'],['H'],['قبل الميلاد','Before our era','לפני הספירה']],
  [-15,[-1650,19050],0,['الرومان يبنون ميناءً هنا. اسمه: أنفا.','The Romans build a port here. Its name: Anfa.','הרומאים בונים כאן נמל. שמו: אנפה.'],['H'],['15 ق.م','15 BC','15 לפנה״ס']],
  [744,null,0,['مملكة أمازيغية، برغواطة، تحكم هذا السهل: تامسنا.','An Amazigh kingdom, the Barghawata, rules this plain: Tamasna.','ממלכה אמזיגית, הברגוואטה, שולטת במישור הזה: תמסנה.'],['H'],['حوالي 744','c. 744','בערך 744']],
  [1468,[-2150,18450],0,['البرتغاليون يهاجمون أنفا ويدمّرونها.','The Portuguese attack Anfa and destroy it.','הפורטוגלים תוקפים את אנפה ומחריבים אותה.'],['H'],['1468','1468','1468']],
  [1515,[-1950,18700],0,['يبنون حصنًا على الأنقاض. القرية حوله: «كازا برانكا»، البيت الأبيض.','They build a fort on the ruins. The village around it: "Casa Branca", the white house.','הם בונים מבצר על ההריסות. הכפר סביבו: "קזה בראנקה", הבית הלבן.'],['H'],['1515','1515','1515']],
  [1755,[-2400,18600],0,['زلزال يدمّر المدينة، والبرتغاليون يرحلون.','An earthquake destroys the town; the Portuguese leave.','רעידת אדמה הורסת את העיר; הפורטוגלים עוזבים.'],['H'],['1755','1755','1755']],
  [1770,[-2050,18250],0,['السلطان محمد بن عبد الله يبني المدينة من جديد: «الدار البيضاء».','Sultan Mohammed ben Abdallah builds the town again: "Dar al-Bayda".','הסולטן מוחמד בן עבדאללה בונה את העיר מחדש: "דאר אל-בידא".'],['H'],['1770','1770','1770']],
  [1850,[-1200,19050],0,['في القرن التاسع عشر تحمل السفن صوف السهل إلى بريطانيا.','In the 19th century ships carry the plain\'s wool to Britain.','במאה ה-19 ספינות נושאות את צמר המישור לבריטניה.'],['H'],['القرن التاسع عشر','19th century','המאה ה-19']],
  [1900,[-2300,18600],0,['هذه كل المدينة: المدينة القديمة عند الميناء.','This is the whole city: the old medina by the port.','זו כל העיר: העיר העתיקה ליד הנמל.'],['Cas']],
  [1907,[-683,18436],0,['السفن الفرنسية تقصف المدينة، والجنود ينزلون هنا. يُقتل كثير من المغاربة.','French ships bombard the city; troops land here. Many Moroccans are killed.','ספינות צרפתיות מפגיזות את העיר; חיילים נוחתים כאן. מרוקאים רבים נהרגים.'],['Bomb']],
  [1912,null,0,['معاهدة فاس: المغرب تحت الحماية الفرنسية.','Treaty of Fez: Morocco becomes a French protectorate.','הסכם פאס: מרוקו תחת חסות צרפתית.'],['Fes','FP']],
  [1916,[-550,15300],0,['فريق بروست يبني الحبوس هنا: مدينة جديدة للمسلمين.','Prost\'s team builds the Habous here: a new town for Muslims.','הצוות של פרוסט בונה כאן את החבוס: עיר חדשה למוסלמים.'],['Hub']],
  [1917,[-1000,17400],0,['مخطط بروست يرسم المدينة الأوروبية الجديدة.','Prost\'s plan lays out the new European city.','התוכנית של פרוסט משרטטת את העיר האירופית החדשה.'],['Prost']],
  [1942,[-1052,19228],0,['الحلفاء ينزلون، ومعركة بحرية أمام الميناء.','The Allies land; a sea battle off the port.','בעלות הברית נוחתות; קרב ימי מול הנמל.'],['Nav']],
  [1943,[-6886,16544],0,['أنفا: روزفلت وتشرشل يلتقيان هنا، ومعهما السلطان محمد الخامس.','Anfa: Roosevelt and Churchill meet here, with Sultan Muhammad V.','אנפה: רוזוולט וצ׳רצ׳יל נפגשים כאן, עם הסולטן מוחמד החמישי.'],['Conf']],
  [1918,[1219,18051],1,['الصفيح يُدفَع خارج المركز.','The shantytowns are pushed out of the centre.','הפחונים נדחקים אל מחוץ למרכז.'],['K94']],
  [1938,[3436,17653],1,['ظهير 8 يوليو 1938 يدين الصفيح: البراريك تُرقَّم وتُجمَّع في مكانين.','The dahir of 8 July 1938 condemns the shacks: they are numbered and grouped in two places.','הצו מ-8 ביולי 1938 פוסל את הפחונים: הצריפים ממוספרים ומרוכזים בשני מקומות.'],['Arr','K94']],
  [1944,[100,13400],1,['عين الشق: أول عملية كبيرة لنقل سكان الصفيح.','Aïn Chock: the first large operation to rehouse the shantytowns.','עין א-שוק: המבצע הגדול הראשון לשיכון תושבי הפחונים.'],['Zaki']],
  [1946,[3261,16845],1,['إيكوشار يجيب على الهجرة من القرى ببيت 8×8 م، ويبنيه هنا في كاريان سنطرال.','Écochard answers the rural exodus with an 8×8 m house, built here at Carrières Centrales.','אקושאר עונה להגירה מהכפר בבית של 8×8 מ׳, שנבנה כאן בקרייר סנטרל.'],['Eco']],
  [1952,[3650,17150],1,['كاريان سنطرال تنتفض بعد اغتيال النقابي فرحات حشاد في تونس.','Carrières Centrales rises after the unionist Farhat Hached is killed in Tunis.','קרייר סנטרל מתקוממת אחרי שאיש האיגודים פרחאת חשאד נרצח בתוניס.'],['U52']],
  [1955,null,1,['الأوروبيون في المركز والغرب (أبيض)، والمغاربة في المدن القديمة والأحياء الجديدة (رمادي)، والصفيح على الأطراف (أصفر).','Europeans in the centre and the west (white), Moroccans in the medinas and new estates (grey), shantytowns at the edges (yellow).','האירופים במרכז ובמערב (לבן), המרוקאים בערים העתיקות ובשכונות החדשות (אפור), הפחונים בשוליים (צהוב).'],['K94']],
  [1956,[3261,16845],1,['كاريان سنطرال يصير «الحي المحمدي».','Karyan Central becomes "Hay Mohammadi".','קריאן סנטרל הופך ל"חיי מוחמדי".'],['House'],null,[['https://commons.wikimedia.org/wiki/Special:FilePath/Patrimoine%20casablanca%20hay%20mohammadi%201.jpg?width=600',['الحي المحمدي اليوم · ويكيميديا كومنز','Hay Mohammadi today · Wikimedia Commons','חיי מוחמדי היום · ויקישיתוף']]]],
  [1960,[7590,17400],1,['يبدأ كاريان الرحامنة هنا، قرب مقلع مهجور.','Karyan Er-Rhamna begins here, by an abandoned quarry.','קריאן א-רחאמנה מתחיל כאן, ליד מחצבה נטושה.'],['Beier'],['الستينات','The 1960s','שנות ה-60']],
  [1956,null,0,['الاستقلال. ويعود الشمال وطنجة في السنة نفسها.','Independence. The north and Tangier return the same year.','עצמאות. הצפון וטנג׳יר חוזרים באותה שנה.'],['FP','Sp','Tan']],
  [1965,null,0,['انتفاضات في الشوارع، ومرة أخرى سنة 1981 على أسعار الغذاء.','Riots in the streets, and again in 1981 over the price of food.','מהומות ברחובות, ושוב ב-1981 על מחירי המזון.'],['R65','R81']],
  [1993,[-3152,19586],0,['مسجد الحسن الثاني يُفتتح على الساحل.','The Hassan II Mosque opens on the coast.','מסגד חסן השני נפתח על החוף.'],['Mos']],
  [2003,[8200,17600],1,['تفجيرات انتحارية في المدينة. المهاجمون جاؤوا من هنا: كاريان طوما.','Suicide bombings in the city. The attackers came from here: Karyan Thomas.','פיגועי התאבדות בעיר. המפגעים באו מכאן: קריאן תומא.'],['B03','TZ']],
  [2015,'W',1,['مسحنا مواقع الصفيح على صور الأرشيف: 285 موقعًا.','We traced the shantytowns on archive imagery: 285 sites.','סימנו את הפחונים בתצלומי הארכיון: 285 אתרים.'],['Svy']],
  [2026,'W',1,['2026: انمحى 174 منها.','2026: 174 of them are erased.','2026: 174 מהם נמחקו.'],['Svy']],
  [2026,[7590,17400],1,['الرحامنة: أُفيد بإشعار لإخلاء البلوك 10 خلال 15 يومًا.','Er-Rhamna: a 15-day eviction notice is reported for block 10.','א-רחאמנה: דווח על צו פינוי לבלוק 10 תוך 15 יום.'],['Omk'],null,[['assets/rhamna-aerial-2013-02-04.jpg',['2013 · Pléiades','2013 · Pléiades','2013 · Pléiades']],['assets/rhamna-aerial-2021-02-23.jpg',['2021 · WorldView-2','2021 · WorldView-2','2021 · WorldView-2']],['assets/rhamna-aerial-2025-10-22.jpg',['2025 · WorldView-3','2025 · WorldView-3','2025 · WorldView-3']]]],
  [2004,[8550,17300],1,['المغرب يطلق «مدن بدون صفيح».','Morocco launches "Villes sans bidonvilles".','מרוקו משיקה את "ערים ללא פחונים".'],['TZ']]];
 Object.assign(SRC,{Prost:['هنري بروست','Henri Prost','אנרי פרוסט','Henri_Prost'],Eco:['ميشيل إيكوشار','Michel Écochard','מישל אקושאר','Michel_%C3%89cochard'],
  Hub:['الحبوس','Hubous','החבוס','Hubous'],K94:['قاسمي 1994 (المخطط المديري 1975)','Kasmi 1994 (Schéma directeur 1975)','קסמי 1994 (Schéma directeur 1975)',null],
  Arr:['عريف 2017','Arrif 2017','עריף 2017',null],Zaki:['زكي 2007','Zaki 2007','זכי 2007',null],House:['هاوس 2014','House 2014','האוס 2014',null],
  Beier:['باير 2019','Beier 2019','באייר 2019',null],Svy:['مسحنا على صور Wayback، 12.11.2026','Our survey on Wayback imagery, 12.11.2026','הסקר שלנו על תצלומי Wayback, 12.11.2026',null],
  Omk:['العمق، 7.11.2026 (النص ما انقرأ)','al3omk, 7.11.2026 (notice text unread)','al3omk, 7.11.2026 (נוסח ההודעה לא נקרא)',null],
  H:['تاريخ الدار البيضاء','History of Casablanca','ההיסטוריה של קזבלנקה','History_of_Casablanca']});
 function capEl(){let c=document.getElementById('tlCap');if(!c){c=document.createElement('div');c.id='tlCap';document.body.appendChild(c)}return c}
 function capOff(){const c=document.getElementById('tlCap');if(c){c.classList.remove('on')}cancelAnimationFrame(doc.raf2);const ln=document.getElementById('tlLink');if(ln&&!doc.b)ln.innerHTML=''}
 // a chapter: the flag(s) and the era's name in the middle of the screen
 async function chapter(p,t){const c=capEl();c.className='ch';
  c.innerHTML=`<div class="fl">${p.fl(p.y0).map(([k,a])=>`<svg viewBox="0 0 54 36" style="opacity:${a}">${FLAG[k]}</svg>`).join('')}</div><h2>${esc(T(...p.t))}</h2><span class="yr"><bdi dir="ltr">${p.y0} – ${p.y1>2026?'':p.y1-(p.y1===2003?1:0)}</bdi></span>`;
  void c.offsetWidth;c.classList.add('on');await sleep(2300,t);capOff();await sleep(350,t)}
 // a scene: one or two sentences on the map, a line and a ring on the place
 for(const sc of SC)for(const [u] of sc[6]||[]){const i=new Image();i.src=u}   // 09.12 her «مع صور»: photos at the karyan's stops, fetched ahead
 async function scene(sc,t){const [y,at0,k,txt,src,dl,im]=sc;let at=at0;if(y<1880){doc.pro=y;onChange()}const W=at==='W';if(W)at=null;if(at){const d=3200;await fly([at[0]-d*1.7,at[1]-d,at[0]+d*1.7,at[1]+d],900,t)}else await fly(W?WIDE:HOME,800,t);
  const c=capEl(),s=T(...txt),col=k?'#FFC20E':'#F3F3ED';c.className=k?'sc k':'sc';
  c.innerHTML=`${dl?`<b class="dl">${esc(T(...dl))}</b>`:''}${im?`<div class="ph n${im.length}">${im.map(([u,cp])=>`<figure><img alt="" src="${u}"><figcaption>${esc(T(...cp))}</figcaption></figure>`).join('')}</div>`:''}<p>${esc(s)}</p><small>${src.map(q=>{const r=SRC[q];return (r[3]?T('ويكيبيديا: ','Wikipedia: ','ויקיפדיה: '):'')+T(r[0],r[1],r[2])}).map(esc).join(' · ')}</small>`;
  let ln=document.getElementById('tlLink');if(!ln){ln=document.createElementNS('http://www.w3.org/2000/svg','svg');ln.id='tlLink';document.body.appendChild(ln)}
  const place=()=>{const w=c.offsetWidth,h=c.offsetHeight;
   if(!at){c.style.left=(innerWidth-w)/2+'px';c.style.top=(innerHeight-h-130)+'px';ln.innerHTML='';return}
   const [X,Yp]=screen(at[0],at[1]);let x=X<innerWidth/2?X+110:X-110-w,yy=Yp-h-50;x=Math.max(330,Math.min(innerWidth-w-90,x));yy=Math.max(90,Math.min(innerHeight-h-120,yy));
   c.style.left=x+'px';c.style.top=yy+'px';const ex=x>X?x-8:x+w+8,ey=yy+h*.5;
   ln.innerHTML=`<line x1="${X}" y1="${Yp}" x2="${ex}" y2="${ey}" stroke="${col}" stroke-width="1.2"/><circle cx="${X}" cy="${Yp}" r="22" fill="none" stroke="${col}" stroke-width="2"/><circle cx="${X}" cy="${Yp}" r="3" fill="${col}"/>`;doc.raf2=requestAnimationFrame(place)};
  cancelAnimationFrame(doc.raf2);void c.offsetWidth;place();c.classList.add('on');await sleep(2000+s.length*38+(im?2800:0),t);capOff();await sleep(300,t)}
 const HOME=[-9725.897,8018.927,5274.103,23018.927],WIDE=[-14225.9,3518.9,9774.1,27518.9];   // WIDE: before 1912, so the empty land reads as 'not yet city'
 async function fly(box,ms,t){if(window.Ex13?.fly)Ex13.fly(box,ms);await sleep(ms+80,t)}
 function steps(){const S=[];for(const e of extents())if(e.y>=1900)S.push({y:e.y,k:0,ring:e});
  for(const p of PLANS)S.push({y:p[0],k:1,plan:p});for(const p of PER)if(p.y0>1900)S.push({y:p.y0,k:-1,per:p});
  for(const sc of SC)if(sc[0]>1900)S.push({y:sc[0],k:2,sc});   // the scenes before 1900 are the prologue, played before the rail
  for(const e of EV)if(!SC.some(sc=>sc[0]===e[0]))S.push({y:e[0],k:2.5,ev:e});   // events with no scene pass as a line on the rail
  // the photos: one landmark per era, so the film keeps moving
  const seen=new Set();for(const b of marks()){const p=perOf(b.year).y0;if(seen.has(p))continue;seen.add(p);S.push({y:b.year,k:3,b})}
  return S.sort((a,b)=>a.y-b.y||a.k-b.k)}
 function photo(b){let f=document.getElementById('tlPhoto'),ln=document.getElementById('tlLink');
  if(!b){f?.classList.remove('on');cancelAnimationFrame(doc.raf);if(ln)ln.innerHTML='';return}
  if(!f){f=document.createElement('figure');f.id='tlPhoto';document.body.appendChild(f)}
  if(!ln){ln=document.createElementNS('http://www.w3.org/2000/svg','svg');ln.id='tlLink';document.body.appendChild(ln)}
  f.innerHTML=`<div class="fr"><img src="${b.img}" alt=""></div><figcaption>${esc(Locale.language==='ar'&&b.ar?b.ar:b.name)} · <span dir="ltr">${b.year}</span><small>Wikimedia Commons</small></figcaption>`;
  f.classList.remove('on');void f.offsetWidth;f.classList.add('on');
  const place=()=>{const [X,Yp]=screen(b.c[0],b.c[1]),rtl=document.documentElement.dir==='rtl',w=260,hh=230;
   let x=rtl?X-w-90:X+90,y=Yp-hh-40;if(rtl?x<20:x+w>innerWidth-20)x=rtl?X+90:X-w-90;y=Math.max(84,Math.min(innerHeight-hh-110,y));
   f.style.left=x+'px';f.style.top=y+'px';const ex=x<X?x+w:x,ey=y+95;
   ln.innerHTML=`<line x1="${X}" y1="${Yp}" x2="${ex}" y2="${ey}" stroke="#F3F3ED" stroke-width="1"/><circle cx="${ex}" cy="${ey}" r="2" fill="#F3F3ED"/>`;doc.raf=requestAnimationFrame(place)};
  cancelAnimationFrame(doc.raf);place()}
 function stopBtn(on){let b=document.getElementById('tlStop');if(!on){b?.remove();return}
  if(!b){b=document.createElement('button');b.id='tlStop';b.onclick=()=>stopDoc();document.body.appendChild(b)}
  b.innerHTML=`■ ${L('إيقاف','STOP')}<small>Esc</small>`}
 async function play(){stopDoc();const t=++doc.tok;doc.run=true;document.body.classList.add('tlDoc');stopBtn(true);plan=null;playBtn();
  try{if(year>=2020)setYear(1900);await fly(year<1912?WIDE:HOME,700,t);if(year<=1900){await fly(HOME,700,t);for(const sc of SC.filter(q=>q[0]<1880))await scene(sc,t);doc.pro=null;onChange()}
   await chapter(perOf(year),t);if(year<=1900)await scene(SC.find(q=>q[0]===1900),t);
   for(const st of steps().filter(q=>q.y>=year)){await yearTo(st.y,t);
    if(st.ring){line=L(`المدينة المبنية ≈${fmt(st.ring.km2,st.ring.km2<10?1:0)} كم²`,`built city ≈${fmt(st.ring.km2,st.ring.km2<10?1:0)} km²`);head();await sleep(700,t)}
    else if(st.plan){plan=st.plan;line='';head();axis();onChange();await sleep(1700,t);plan=null;axis();onChange()}
    else if(st.per){line='';head();card();await fly(st.y<1912?WIDE:HOME,700,t);await chapter(st.per,t)}
    else if(st.sc){line='';head();await scene(st.sc,t)}
    else if(st.ev){line=st.ev[1]+' · '+T(st.ev[2],st.ev[3],st.ev[4]);head();await sleep(1100,t)}
    else if(st.b){const b=st.b,d=1100;line=Locale.language==='ar'&&b.ar?b.ar:b.name;head();
     await fly([b.c[0]-d,b.c[1]-d,b.c[0]+d,b.c[1]+d],1000,t);doc.b=b;onChange();photo(b);await sleep(3200,t);
     photo(null);doc.b=null;onChange();await fly(HOME,900,t)}
    line='';head()}
   await yearTo(Y1,t);line=L('كل الحلقات معًا: خريطة النمو','All the rings together: the growth map');head();await sleep(3000,t);stopDoc()}
  catch(e){if(e!=='stop')console.error(e)}}
 function stopDoc(){doc.tok++;doc.pro=null;doc.run=false;doc.b=null;line='';capOff();photo(null);document.body.classList.remove('tlDoc');stopBtn(false);playBtn();if(rail){head();onChange()}}
 function playBtn(){const b=rail?.querySelector('.play');if(b)b.textContent=doc.run?'■ '+L('إيقاف','Stop'):'▶ '+L('وثائقي','Documentary')}
 const onKey=e=>{if(e.key==='Escape'&&doc.run){e.preventDefault();e.stopPropagation();stopDoc()}
  else if(rail&&!doc.run&&(e.key==='ArrowDown'||e.key==='ArrowUp')&&!e.target.closest('input,textarea')){e.preventDefault();setYear(year+(e.key==='ArrowDown'?1:-1)*(e.shiftKey?10:1))}};

 function open(){if(rail)return;if(!document.getElementById('tlCss')){const c=document.createElement('style');c.id='tlCss';c.textContent=css;document.head.appendChild(c)}
  rail=document.createElement('aside');rail.id='tlRail';
  rail.innerHTML=`<div class="rh"><small>06</small><b>${L('كيف امتدت المدينة','How the city spread')}</b></div><button class="x" title="${L('إغلاق','Close')}">×</button><div class="ry"></div><div class="ax"></div>
   <div class="foot"><button class="play"></button><span class="hint">↕ ${L('مرّر لتمشي السنوات','scroll to move the years')}</span></div>
   <p class="src">${L('الحلقات: مخططات 1918 و1942، حزم الاستوديو، GHSL · الصور: ويكيميديا كومنز','Rings: 1918 + 1942 plans, studio GIS, GHSL · photos: Wikimedia Commons')}</p>`;
  document.body.appendChild(rail);document.body.classList.add('tlOpen');document.body.style.setProperty('--tlh','0px');
  for(const b of marks())new Image().src=b.img;
  rail.querySelector('.x').onclick=()=>{stopDoc();window.Ex13?.close()};
  rail.querySelector('.play').onclick=()=>doc.run?stopDoc():play();
  const ax=rail.querySelector('.ax');let acc=0,drag=false;
  const toYear=e=>{const r=ax.getBoundingClientRect();return Y0+(e.clientY-r.top-top0)/(r.height-top0-10)*(Y1-Y0)};
  rail.addEventListener('wheel',e=>{e.preventDefault();if(doc.run)stopDoc();acc+=e.deltaY;const n=Math.trunc(acc/14);if(n){acc-=n*14;plan=null;setYear(year+n)}},{passive:false});
  ax.addEventListener('pointerdown',e=>{const pm=e.target.closest('.pm'),ed=e.target.closest('.evd');if(doc.run)stopDoc();
   if(ed){plan=null;setYear(EV[+ed.dataset.ev][0]);return}
   if(pm){const p=PLANS[+pm.dataset.pl];plan=plan===p?null:p;if(plan)setYear(p[0]);render();onChange();return}
   plan=null;drag=true;e.preventDefault();ax.setPointerCapture(e.pointerId);setYear(toYear(e))});
  ax.addEventListener('pointermove',e=>{if(drag)setYear(toYear(e))});ax.addEventListener('pointerup',()=>drag=false);
  addEventListener('keydown',onKey,true);addEventListener('resize',render);
  card();document.getElementById('tlCard').addEventListener('click',e=>{const li=e.target.closest('.ev li');if(!li)return;if(doc.run)stopDoc();plan=null;setYear(+li.dataset.y)});
  year=1900;plan=null;playBtn();render()}
 function close(){stopDoc();rail?.remove();rail=null;plan=null;hoverAt=null;removeEventListener('keydown',onKey,true);removeEventListener('resize',render);
  document.getElementById('tlPhoto')?.remove();document.getElementById('tlLink')?.remove();document.getElementById('tlCard')?.remove();cardKey=null;document.getElementById('tlHead')?.remove();document.body.classList.remove('tlOpen')}
 addEventListener("casa:lang",()=>{if(!rail)return;const y=year,run=doc.run;close();open();setYear(y);if(run)play()});/* 04.12.2026: the rail is rebuilt in the new language at the same year */
 return{attach,open,close,render,setYear,paintPlan,paintExtents,paintBuildings,paintHover,extents,play,stop:stopDoc,get year(){return year},get family(){return null},get playing(){return doc.run},FAM,ERAS};
})();

(()=>{const c=document.createElement('style');c.textContent='#tlRail .ry .ru{display:block;font:500 10.5px/1.3 "Readex Pro","Noto Kufi Arabic",Arial,sans-serif;color:#A6A7AB;letter-spacing:.02em;margin-bottom:2px}';document.head.appendChild(c)})();
