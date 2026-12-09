/* party.js (08.12.2026 night). Her call: «المصالح» in the KARYAN list opens two pages, not one: the investor and the residents. Each page is built
   like the karyan's sheet: the axo is the hero (View3D.party: the scheme standing in its place), the plan and the section are the drawn sheets
   beside it, the lens is on demand, the 1:250 opens from the page itself. Nothing is drawn here:
   the investor = the colleague's own drawings, her DWGs plotted and toned: data/inv_plan.svg (prep/investor_plan_colleague_site.py) + data/inv_sec_A.svg (prep/investor_colleague_site.py); the residents = the dressed sheet of drawn.js
   (data/sq_sheet_1000.svg: plan window 97,30 400x400; section strip 40,436 514x60), in the page's colours. Steps 8 and 9 of the walk (secmenu.js).
   09.12: the residents' page also opens their concept (seven frames + four rule cards, data/res_frame_N.svg, data/res_rule_N.svg).
   09.12 later: the two sections in one language (prep/sections1000_site.py): the residents' section is now data/res_sec_A.svg (the 08.12 section A-A,
   the same L line as the investor's), both furnished with the colleague's pieces; the residents' plan stays the window of the dressed sheet. */
window.Party = (() => {
  const L = (ar, en) => window.Locale ? Locale.L(ar, en) : en;
  const CFG = {
    inv: { plan: { img: 'data/inv_plan.svg?v=2' }, sec: { img: 'data/inv_sec_A.svg?v=3', a: 312 / 3370, m: 425.5 }, pm: 400, close: () => viewOpen(C250.inv, 0) },
    res: { plan: { vb: '97 30 400 400' }, sec: { img: 'data/res_sec_A.svg?v=2', a: 32.5 / 491, m: 491 }, pm: 400, close: () => viewOpen(C250.res, 0) }
  };
  let kind = null, dr = null, pl, se, nv, ov, ln, lens = false, LAY = null, camOK = false, busy = false, tick = null, resSvg = null, resP = null, lsrc = null, cssDone = false;
  const css = document.createElement('style'); css.textContent = `
#ptDraw{position:fixed;inset:0;z-index:24;pointer-events:none;direction:ltr}
#ptDraw[hidden],#ptLens[hidden]{display:none}
#ptPlan,#ptSec{position:absolute;pointer-events:auto;cursor:zoom-in;overflow:hidden}
#ptPlan>*,#ptSec>*{display:block;width:100%;height:100%;user-select:none;-webkit-user-drag:none}
#ptNav{position:absolute;display:flex;gap:2px;align-items:center;pointer-events:auto;white-space:nowrap}
#ptNav b{color:#F3F3ED;font:600 12px 'Readex Pro',Arial,sans-serif;padding:2px 6px 2px 0}
#ptNav button{background:none;border:0;color:#8C8D91;font:500 12px 'Readex Pro',Arial,sans-serif;padding:2px 6px;cursor:pointer;border-bottom:1px solid transparent}
#ptNav button:hover{color:#F3F3ED}#ptNav button.on{color:#FFFFFF;border-bottom-color:#FFFFFF}
#ptNav i{width:1px;height:12px;background:#3a3a3a;margin:0 5px}
#ptOv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#ptOv text{fill:#8C8D91;font:500 10px Arial,sans-serif}
#ptLens{position:fixed;width:420px;height:420px;border-radius:50%;overflow:hidden;border:1px solid #F3F3ED;background:#000;z-index:250;pointer-events:none}
#ptLens>*{position:absolute;max-width:none}
body.ptLoading #drawnView{visibility:hidden!important}
body.party{background:#000}
body #secMenu button.sm_kid[hidden]{display:none!important}
#drawnView:not(.print){background:#000}
#ptCon{position:fixed;inset:0;z-index:900;background:#000;display:flex;flex-direction:column;direction:ltr}
#ptCon[hidden]{display:none}
#ptCon .cf{flex:1;min-height:0;padding:10px 2vw 0;cursor:zoom-in}#ptCon .cf.z{cursor:zoom-out}
#ptCon .cl{position:fixed;border-radius:50%;border:1px solid #F3F3ED;background:#000 no-repeat;pointer-events:none;z-index:2}#ptCon .cl[hidden]{display:none}
#ptCon nav b{color:#F3F3ED;font:600 13px 'Readex Pro',Arial,sans-serif;padding:0 8px 0 0}
#ptCon .cf img{display:block;width:100%;height:100%;object-fit:contain;user-select:none;-webkit-user-drag:none}
#ptCon nav{display:flex;gap:2px;align-items:center;justify-content:center;padding:8px 0 14px;white-space:nowrap}
#ptCon nav button{background:none;border:0;color:#8C8D91;font:500 13px 'Readex Pro',Arial,sans-serif;padding:3px 8px;cursor:pointer;border-bottom:1px solid transparent}
#ptCon nav button:hover{color:#F3F3ED}#ptCon nav button.on{color:#FFFFFF;border-bottom-color:#FFFFFF}
#ptCon nav i{width:1px;height:12px;background:#3a3a3a;margin:0 7px}
#ptCon nav span{color:#5c5d60;font:500 11px 'Readex Pro',Arial,sans-serif;padding:0 4px 0 2px;letter-spacing:.06em}`;
  document.head.appendChild(css);
  /* the residents' sheet is drawn by classes (drawn.js); its rules are copied for this page, then the page's own tones:
     pure black, the cut in the sheet's white; the sheet's own yellow stays (09.12, her word) */
  const TONES = 'svg{--paper:#000000;--ink:#F3F3ED;--soft:#8C8D91;--cut:#F3F3ED;--room:#2A2A29;--onexc:#000000;--striptx:#000000}';
  function copyCss() {
    if (cssDone) return; let out = '';
    for (const st of document.querySelectorAll('style')) {
      if (!st.textContent.includes('#drawnView svg')) continue; let rules; try { rules = st.sheet.cssRules } catch (e) { continue }
      for (const r of rules) if (r.selectorText && r.selectorText.includes('#drawnView svg')) out += r.cssText.replaceAll('#drawnView', ':is(#ptDraw,#ptLens)') + '\n';
    }
    if (out) { const s = document.createElement('style'); s.textContent = out + ':is(#ptDraw,#ptLens) ' + TONES + '\n#drawnView svg:not(.print){--paper:#000000}'; document.head.appendChild(s); cssDone = true }
  }
  function resLoad() {
    if (resSvg) return Promise.resolve(resSvg); if (resP) return resP;
    return resP = new Promise(res => {
      if (!window.Drawn) { resP = null; res(null); return }
      document.body.classList.add('ptLoading'); let n = 0; try { Drawn.open('1000') } catch (e) { }
      const done = v => { try { Drawn.close() } catch (e) { } document.body.classList.remove('ptLoading'); if (!v) resP = null; res(v) };
      const t = setInterval(() => {
        const s = document.querySelector('#drawnView svg');
        if (s && s.getAttribute('viewBox') === '0 0 594 841') { clearInterval(t); copyCss(); resSvg = s.cloneNode(true); resSvg.setAttribute('class', 'site'); done(resSvg) }
        else if (++n > 100) { clearInterval(t); done(null) }
      }, 100);
    });
  }
  function lay() {
    const Wd = innerWidth, Hd = innerHeight; let top = 70; const nav = document.querySelector('#d17sec'), nx = document.querySelector('#rhNext');
    if (nav) { const r = nav.getBoundingClientRect(); if (r.height) top = r.bottom + 10 }
    if (nx && !nx.hidden) { const r = nx.getBoundingClientRect(); if (r.height) top = Math.max(top, r.bottom + 10) }
    top = Math.round(top); const bot = Hd - 40, c = CFG[kind], x0 = Math.round(Wd * .03), sw = Wd * .8, sH = sw * c.sec.a, side = Math.max(160, Math.min(Wd * .36, bot - top - 76 - sH));
    const o = { top, W: Wd, H: Hd, plan: { x: x0, y: top + 8, w: side, h: side } }; o.nav = { x: x0, y: o.plan.y + side + 8 }; o.sec = { x: x0, y: o.nav.y + 26, w: sw, h: sH };
    const ax = x0 + side + Wd * .025; o.axo = { x: ax, y: top, w: Wd - ax - Wd * .015, h: o.sec.y - 6 - top }; return o;
  }
  function build() {
    dr = document.createElement('div'); dr.id = 'ptDraw'; dr.innerHTML = '<div id="ptPlan"></div><nav id="ptNav"></nav><div id="ptSec"></div><svg id="ptOv"></svg>'; document.body.appendChild(dr);
    pl = dr.querySelector('#ptPlan'); se = dr.querySelector('#ptSec'); nv = dr.querySelector('#ptNav'); ov = dr.querySelector('#ptOv');
    ln = document.createElement('div'); ln.id = 'ptLens'; ln.hidden = true; document.body.appendChild(ln);
    nv.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); ln.hidden = true; if (b.dataset.k === 'lens') { lens = !lens; navDraw() } else if (b.dataset.k === '250') { try { CFG[kind].close() } catch (_) { } } else if (b.dataset.k === 'con') conOpen(0); else if (b.dataset.k === 'rules') viewOpen(RULES, 0) });
    const hit = e => e.target.closest ? e.target.closest('#ptPlan,#ptSec') : null;
    const mv = e => {
      const box = hit(e); if (!lens || !box || !box.firstElementChild) { ln.hidden = true; return }
      const r = box.getBoundingClientRect(), Z = box === se ? 5 : 3.2, R = Math.round(Math.min(230, innerHeight * .26)); ln.style.width = ln.style.height = 2 * R + 'px';
      if (lsrc !== box || !ln.firstChild) { lsrc = box; ln.innerHTML = ''; ln.appendChild(box.firstElementChild.cloneNode(true)) }
      const c = ln.firstChild; c.style.width = r.width * Z + 'px'; c.style.height = r.height * Z + 'px'; c.style.left = (R - (e.clientX - r.left) * Z) + 'px'; c.style.top = (R - (e.clientY - r.top) * Z) + 'px';
      const cl = (v, a, b) => Math.max(a, Math.min(b, v)); let lx, ly;   // the glass is not on the pointer: above the section, beside the pointer on the plan
      if (box === se) { lx = cl(e.clientX - R, 6, innerWidth - 2 * R - 6); ly = Math.max(6, r.top - 2 * R - 12) }
      else { lx = e.clientX + 36; if (lx + 2 * R > innerWidth - 6) lx = e.clientX - 36 - 2 * R; ly = cl(e.clientY - R, 6, innerHeight - 2 * R - 6) }
      ln.style.left = lx + 'px'; ln.style.top = ly + 'px'; ln.hidden = false;
    };
    dr.addEventListener('click', e => { const box = hit(e); if (!box) return; e.stopPropagation(); lens = !lens; navDraw(); if (lens) mv(e); else ln.hidden = true });
    dr.addEventListener('mousemove', mv); dr.addEventListener('mouseleave', () => { ln.hidden = true }); addEventListener('mousemove', e => { if (!ln.hidden && !hit(e)) ln.hidden = true });
  }
  function fill() {
    const c = CFG[kind]; if (pl.dataset.k === kind) return; pl.dataset.k = kind; lsrc = null; ln.innerHTML = ''; ln.hidden = true;
    const im = s => s ? `<img alt="" draggable="false" src="${s}">` : '';   // each of the two is a drawn file (img) or a window of the residents' dressed sheet (vb)
    pl.innerHTML = im(c.plan.img); se.innerHTML = im(c.sec.img); if (c.plan.img && c.sec.img) return;
    resLoad().then(svg => {
      if (kind !== 'res' || !svg) return;
      const mk = vb => { const s = svg.cloneNode(true); s.setAttribute('viewBox', vb); s.removeAttribute('width'); s.removeAttribute('height'); s.removeAttribute('style'); s.setAttribute('preserveAspectRatio', 'xMidYMid meet'); return s };
      if (!c.plan.img) { pl.innerHTML = ''; pl.appendChild(mk(c.plan.vb)) } if (!c.sec.img) { se.innerHTML = ''; se.appendChild(mk(c.sec.vb)) } lsrc = null;
    });
  }
  /* the residents' concept: seven frames of the square and the four rule cards (prep/residents_concept_site.py, the site's tones),
     stepped by hand on the black page. Order of the telling: land, measure, State, our rules (then each rule), people return, ground floor, time. */
  /* 09.12 later, her word: the diagrams come off the print and stand on the site as a GIF. The concept opens on it: the seven steps in 3D
     (concept-local/schematic3d.py, the same data, plan and heights at one scale). The flat frames and the rule cards stay after it, none removed. */
  const CON = [['▶', 'res_concept_3d.gif', 'the concept'], ['01', 'res_frame_1', 'the land'], ['02', 'res_frame_2', 'the measure'], ['03', 'res_frame_3', 'the State takes'], ['04', 'res_frame_4', 'our rules carve'],
    ['1', 'res_rule_1', 'a square at every mosque'], ['2', 'res_rule_2', 'the park in the hollow'], ['3', 'res_rule_3', 'the alley breaks'], ['4', 'res_rule_4', 'a derb for every deep room'],
    ['05', 'res_frame_5', 'people return'], ['06', 'res_frame_6', 'the ground floor works'], ['07', 'res_frame_7', 'time']];
  /* the close up 1:250 (09.12): the detailed drawings of 06.12 in the site's tones (prep/closeup250_site.py), axo first, then plan and section.
     The investor's are the colleague's own drawings (her furniture, people, cars and her yellow kept); the residents' are ours. */
  const C250 = {
    inv: [[['أكزو', 'axo'], 'inv250_axo'], [['بلان', 'plan'], 'inv250_plan'], [['سكشن', 'section'], 'inv250_sec']],
    res: [[['أكزو', 'axo'], 'res250_axo'], [['بلان', 'plan'], 'res250_plan'], [['سكشن', 'section'], 'res250_sec']]
  };
  /* 09.12, her word: the State's rules stand on the investor-and-State page. The print strip of 08.12 in the site's tones, laid for a screen (prep/state_rules_site.py).
     Later the same day, her word: the State's plan too, as the print shows it: its zone lines and names over the plan of the page. */
  /* 09.12, her word: the State's plan is the colleague's own drawing (her staterules.dwg, tones only: prep/state_rules_colleague_site.py), not the two sheets drawn here */
  const RULES = [[['بلان الدولة والقوانين', 'the plan and the rules'], 'state_rules_colleague.svg']];
  let con = null, conI = -1, conL = CON, conZ = false, conE = null;
  const conSrc = i => 'data/' + conL[i][1] + (conL[i][1].includes('.') ? '?v=1' : '.svg?v=5');
  function conDraw() {
    con.querySelector('img').src = conSrc(conI); conZ = false; conLens();
    const x = `<i></i><button type="button" data-c="x">${L('رجوع', 'back')} ✕</button>`;
    con.querySelector('nav').innerHTML = conL === CON
      ? `<button type="button" data-c="p">‹</button>` + CON.map((c, i) => (i === 1 ? '<i></i>' : i === 5 ? `<i></i><span>${L('القواعد', 'rules')}</span>` : i === 9 ? '<i></i>' : '') + `<button type="button" data-c="${i}" title="${c[2]}"${i === conI ? ' class="on"' : ''}>${c[0]}</button>`).join('') + `<button type="button" data-c="n">›</button>` + x
      : conL === RULES ? `<b>${L('قوانين الدولة', 'the State’s rules')}</b><i></i><span>${L('كليك = تكبير', 'click = zoom')}</span>` + x
      : `<b>${kind === 'inv' ? L('المستثمر والدولة', 'the investor and the State') : L('السكان', 'the residents')} · 1:250</b>` + conL.map((c, i) => `<button type="button" data-c="${i}"${i === conI ? ' class="on"' : ''}>${L(c[0][0], c[0][1])}</button>`).join('') + `<i></i><span>${L('كليك = تكبير', 'click = zoom')}</span>` + x;
    for (const d of [1, -1]) { const n = conL[conI + d]; if (n) new Image().src = conSrc(conI + d) }
  }
  // the big bubble: a left click on the drawing turns it on, it follows the pointer, a second click turns it off
  function conLens(e) {
    const g = con.querySelector('.cl'), cf = con.querySelector('.cf'), im = con.querySelector('img'); if (e) conE = e; cf.classList.toggle('z', conZ);
    if (!conZ || !conE || !im.naturalWidth) { g.hidden = true; return }
    const r = im.getBoundingClientRect(), a = im.naturalWidth / im.naturalHeight, dw = Math.min(r.width, r.height * a), dh = dw / a, ox = r.left + (r.width - dw) / 2, oy = r.top + (r.height - dh) / 2;
    const Z = conL === CON ? 2.6 : 4, R = Math.round(Math.min(300, innerHeight * .34)), x = conE.clientX, y = conE.clientY;
    if (x < ox || x > ox + dw || y < oy || y > oy + dh) { g.hidden = true; return }
    let lx = x + 40; if (lx + 2 * R > innerWidth - 6) lx = x - 40 - 2 * R; const ly = Math.max(6, Math.min(innerHeight - 2 * R - 6, y - R));
    g.style.cssText = `width:${2 * R}px;height:${2 * R}px;left:${lx}px;top:${ly}px;background-image:url("${im.src}");background-size:${dw * Z}px ${dh * Z}px;background-position:${R - (x - ox) * Z}px ${R - (y - oy) * Z}px`; g.hidden = false;
  }
  function viewOpen(list, i) {
    if (!con) {
      con = document.createElement('div'); con.id = 'ptCon'; con.innerHTML = '<div class="cf"><img alt="" draggable="false"></div><div class="cl" hidden></div><nav></nav>'; document.body.appendChild(con);
      con.addEventListener('click', e => {
        const b = e.target.closest('button'); e.stopPropagation();
        if (!b) { if (e.target.closest('.cf')) { conZ = !conZ; conLens(e) } return }
        const c = b.dataset.c; if (c === 'x') conClose(); else conGo(c === 'p' ? conI - 1 : c === 'n' ? conI + 1 : +c)
      });
      con.addEventListener('mousemove', e => { if (conZ) conLens(e) });
      con.querySelector('img').addEventListener('load', () => conLens());
      addEventListener('keydown', e => {
        if (!con || con.hidden) return; const k = e.key;
        if (k === 'Escape') { if (conZ) { conZ = false; conLens() } else conClose() } else if (k === 'ArrowRight' || k === ' ' || k === 'PageDown') conGo(conI + 1); else if (k === 'ArrowLeft' || k === 'PageUp') conGo(conI - 1); else return;
        e.preventDefault(); e.stopImmediatePropagation();
      }, true);
    }
    conL = list; con.hidden = false; conI = -1; conGo(i);
  }
  const conOpen = i => viewOpen(CON, i);
  function conGo(i) { i = Math.max(0, Math.min(conL.length - 1, i)); if (i === conI) return; conI = i; conDraw() }
  function conClose() { if (con) { con.hidden = true; conZ = false; con.querySelector('.cl').hidden = true } }
  function navDraw() {
    const g = kind + lens + document.documentElement.lang; if (nv.dataset.g === g) return; nv.dataset.g = g;
    nv.innerHTML = `<b>${kind === 'inv' ? L('المستثمر والدولة', 'the investor and the State') : L('السكان', 'the residents')} · 1:1 000</b><i></i><button type="button" data-k="lens"${lens ? ' class="on"' : ''}>${L('عدسة', 'lens')}</button><i></i><button type="button" data-k="250" style="color:#FFC20E">${L('عن قرب 1:250', 'close up 1:250')} ↗</button>` + (kind === 'res' ? `<i></i><button type="button" data-k="con">${L('الفكرة', 'the concept')} ↗</button>` : `<i></i><button type="button" data-k="rules">${L('قوانين الدولة', 'the State’s rules')} ↗</button>`);
  }
  function over(o) {
    const c = CFG[kind], pp = o.plan.w / c.pm, sp = o.sec.w / c.sec.m, W = '#A6A7AB';
    const bar = (x, y, s, m, lab) => { const w = m * s; return `<path d="M${x},${y - 4}V${y}H${x + w}V${y - 4}M${x + w / 2},${y - 3}V${y}" fill="none" stroke="${W}" stroke-width="1"/><text x="${x}" y="${y + 12}" text-anchor="middle">0</text><text x="${x + w / 2}" y="${y + 12}" text-anchor="middle">${lab[0]}</text><text x="${x + w}" y="${y + 12}" text-anchor="middle">${lab[1]}</text>` };
    ov.innerHTML = bar(o.plan.x + o.plan.w - 100 * pp - 14, o.nav.y + 9, pp, 100, ['50', '100 m']) + bar(o.sec.x + 6, o.sec.y + o.sec.h + 14, sp, 100, ['50', '100 m']);
  }
  function apply() {
    if (!kind) return; if (!dr) build(); dr.hidden = false; const o = LAY = lay(); fill(); navDraw();
    const box = (el, c) => { el.style.left = c.x.toFixed(1) + 'px'; el.style.top = c.y.toFixed(1) + 'px'; el.style.width = c.w.toFixed(1) + 'px'; el.style.height = c.h.toFixed(1) + 'px' };
    box(pl, o.plan); box(se, o.sec); nv.style.left = o.nav.x + 'px'; nv.style.top = o.nav.y + 'px'; over(o); camOK = false; keep();
  }
  // the axo follows the page: asked again until the model is built and the scheme stands in the cell
  function keep() {
    if (!kind || !LAY) return; const V = window.View3D; if (!V || !V.party) return;
    if ((!camOK || V.partyOn !== kind || !V.active) && !busy) { busy = true; const k = kind, cell = LAY.axo; Promise.resolve(V.party(k, cell)).then(ok => { busy = false; camOK = !!ok && kind === k }).catch(() => { busy = false }) }
  }
  function watch() {
    if (!kind) return; const S = window.SecMenu, ok = S && S.level === 'rh' && (S.step === 8 || S.step === 9) && (!window.District17 || District17.state === 'corner');
    if (!ok) { close(); return }
    const want = S.step === 8 ? 'inv' : 'res'; if (want !== kind) { kind = want; conClose(); apply(); return }
    const o = lay(); if (!LAY || o.top !== LAY.top || o.W !== LAY.W || o.H !== LAY.H) apply(); else keep();
  }
  function open(k) { if (!CFG[k]) return; kind = k; document.body.classList.add('party'); apply(); if (!tick) tick = setInterval(watch, 400) }
  function close() {
    if (!kind) return; kind = null; clearInterval(tick); tick = null; document.body.classList.remove('party'); if (dr) dr.hidden = true; if (ln) ln.hidden = true; conClose(); camOK = false;
    const V = window.View3D; if (V && V.partyOn) { try { V.party(null) } catch (e) { } }
  }
  addEventListener('resize', () => { if (kind) apply() });
  addEventListener('casa:lang', () => { if (kind) setTimeout(navDraw, 0) });
  /* 09.12, her word: the State's rules a button of their own before the Interests, and the concept GIF under it (secmenu.js): both open the same viewer from the list */
  return { open, close, rules: () => viewOpen(RULES, 0), concept: () => viewOpen(CON, 0), get on() { return kind } };
})();
