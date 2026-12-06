/* v3, 06.12: the residents' rules in 8 steps (strip + moving), both schemes at 1:1 000 and 1:250 in the examples' language (her newest courtyard plan for the investor).
   drawer.js (05.12.2026, her call: «البلان والسكشن تظهر من زر على الشمال على الجنب»): one tab on the left edge while the KARYAN level is open;
   it slides out the plans, sections and axonometrics of each scale: the karyan 1:2 000, the residents 1:1 000, the investor and the State (her
   classmate's work), the close-up 1:250. Images = her PDFs of 05.12 in the dark language (dark on the site, the PDFs stay the light print). */
window.Drawer = (() => {
  const T = (ar, en, he) => { const l = window.Locale ? Locale.language : 'ar'; return l === 'ar' ? ar : l === 'he' ? he : en };
  const V = '?v=3', IMG = n => `img/drw/${n.includes('.') ? n : n + '.jpg'}${V}`, TH = n => `img/drw/${n}_t.jpg${V}`;
  const GROUPS = () => [
    ['karyan', T('الكاريان · 1:2 000', 'The karyan · 1:2 000', 'הקריאן · 1:2 000'), [['karyan_plan', T('المخطط', 'plan', 'תכנית')], ['karyan_sections', T('السكشنات', 'sections', 'חתכים')]]],
    ['s1000', T('السكان · 1:1 000', 'The residents · 1:1 000', 'התושבים · 1:1 000'), [['rules_strip', T('كيف حفرنا القواعد من الأرض · 10 خطوات', 'how we dug the rules out of the land · 10 steps', 'איך חפרנו את הכללים מהקרקע · 10 צעדים')], ['rules_steps.gif', T('خطوة خطوة (متحرّك)', 'step by step (moving)', 'צעד אחר צעד (מונפש)'), , 'rules_steps'], ['res_1000', T('المخطط والسكشن', 'plan and section', 'תכנית וחתך')], ['residents_axo', T('أكسونومتري (تجربة)', 'axonometric (trial)', 'אקסונומטריה (ניסיון)'), 'axo']]],
    ['inv', T('المستثمر والدولة · 1:1 000', 'The investor and the State · 1:1 000', 'המשקיע והמדינה · 1:1 000'), [['inv_1000', T('المخطط والسكشن (البلوكات مع الكورت يارد)', 'plan and section (the courtyard blocks)', 'תכנית וחתך (בלוקים עם חצר)')], ['investor_axo', T('أكسونومتري', 'axonometric', 'אקסונומטריה')], ['investor_state_sections', T('السكشنات', 'sections', 'חתכים')], ['state_rules', T('قواعد الدولة', 'the State’s rules', 'כללי המדינה')]]],
    ['s250', T('عن قرب · 1:250', 'Close up · 1:250', 'מקרוב · 1:250'), [['res_250', T('السكان · المخطط والسكشن', 'the residents · plan and section', 'התושבים · תכנית וחתך')], ['inv_250', T('المستثمر والدولة · المخطط والسكشن', 'the investor and the State · plan and section', 'המשקיע והמדינה · תכנית וחתך')], ['s250_section', T('السكشن', 'section', 'חתך')]]]];
  const css = document.createElement('style'); css.textContent = `
#drwTab{position:fixed;left:0;top:50%;transform:translateY(-50%);z-index:230;background:#0B0B0B;color:#F3F3ED;border:1px solid #3A3A3A;border-left:0;padding:14px 7px;cursor:pointer;writing-mode:vertical-rl;font:600 12px/1 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;letter-spacing:.04em}
#drwTab:hover,#drwTab.on{background:#FFC20E;color:#0B0B0B;border-color:#FFC20E}#drwTab[hidden]{display:none}
#drwPanel{position:fixed;left:0;top:0;bottom:0;width:min(980px,52vw);z-index:229;background:#0B0B0B;color:#F3F3ED;border-right:1px solid #2A2A2A;overflow-y:auto;padding:22px 22px 40px 44px;transform:translateX(-102%);transition:transform .25s ease;font:400 12px/1.5 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif}
#drwPanel.open{transform:none}#drwPanel h3{font-size:13px;font-weight:600;margin:22px 0 10px;padding-top:12px;border-top:1px solid #2A2A2A}#drwPanel h3:first-child{margin-top:0;border-top:0;padding-top:0}
#drwPanel h3.here{color:#FFC20E}#drwPanel figure{margin:0 0 12px;cursor:zoom-in}#drwPanel img{display:block;width:100%;background:#151515}#drwPanel figcaption{color:#8C8D91;font-size:12px;margin-top:5px}#drwPanel figure{margin-bottom:22px}
#drwBox{position:fixed;inset:0;z-index:260;background:#0B0B0B;cursor:grab;touch-action:none;overflow:hidden}#drwBox[hidden]{display:none}#drwBox img{position:absolute;left:0;top:0;transform-origin:0 0;max-width:none;user-select:none;-webkit-user-drag:none}
#drwBox .x{position:absolute;top:8px;right:14px;z-index:2;background:transparent;border:0;color:#F3F3ED;opacity:.7;font:400 22px/1 Arial;cursor:pointer}#drwBox .x:hover{opacity:1}`;
  document.head.appendChild(css);
  let tab, panel, box, im, st = { s: 1, x: 0, y: 0 }, drag = null, built = false;
  const apply = () => { im.style.transform = `translate(${st.x}px,${st.y}px) scale(${st.s})` };
  const fit = () => { const w = innerWidth, h = innerHeight, s = Math.min(w / im.naturalWidth, h / im.naturalHeight) * .97; st = { s, x: (w - im.naturalWidth * s) / 2, y: (h - im.naturalHeight * s) / 2 }; apply() };
  function show(n) { box.hidden = false; im.onload = fit; im.src = IMG(n); if (im.complete && im.naturalWidth) fit() }
  function fill() {
    const g = GROUPS(), here = window.SecMenu && SecMenu.sub === 's250' ? 's250' : window.SecMenu && SecMenu.sub === 's1000' ? 's1000' : 'karyan';
    panel.innerHTML = g.map(([k, h, items]) => `<h3 data-g="${k}"${k === here ? ' class="here"' : ''}>${h}</h3>` + items.map(([n, c, d, t]) => `<figure data-n="${n}"${d ? ` data-d="${d}"` : ''}><img loading="lazy" src="${TH(t || n)}" alt=""><figcaption>${c}</figcaption></figure>`).join('')).join('');
    const h = panel.querySelector('h3.here'); if (h) panel.scrollTop = h.offsetTop - 22;
  }
  function build() {
    built = true;
    tab = document.createElement('button'); tab.id = 'drwTab'; tab.type = 'button'; tab.hidden = true; document.body.appendChild(tab);
    panel = document.createElement('div'); panel.id = 'drwPanel'; document.body.appendChild(panel);
    box = document.createElement('div'); box.id = 'drwBox'; box.hidden = true; box.innerHTML = '<button class="x" type="button" aria-label="close">×</button><img alt="">'; document.body.appendChild(box); im = box.querySelector('img');
    const label = () => { tab.textContent = T('المخطط والسكشن', 'plan + section', 'תכנית + חתך') }; label();
    addEventListener('casa:lang', () => { label(); if (panel.classList.contains('open')) fill() });
    tab.onclick = e => { e.stopPropagation(); const o = !panel.classList.contains('open'); if (o) fill(); panel.classList.toggle('open', o); tab.classList.toggle('on', o) };
    panel.addEventListener('click', e => { e.stopPropagation(); const f = e.target.closest('figure'); if (!f) return; if (f.dataset.d) { if (window.Drawn) Drawn.open(f.dataset.d) } else show(f.dataset.n) });
    for (const t of ['mousedown', 'wheel', 'contextmenu']) panel.addEventListener(t, e => e.stopPropagation());
    box.querySelector('.x').onclick = e => { e.stopPropagation(); box.hidden = true };
    box.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); const k = Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * .0016), s = Math.max(.05, Math.min(8, st.s * k)), r = s / st.s; st = { s, x: e.clientX - (e.clientX - st.x) * r, y: e.clientY - (e.clientY - st.y) * r }; apply() }, { passive: false });
    box.addEventListener('pointerdown', e => { if (e.button || e.target.closest('.x')) return; e.stopPropagation(); box.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, px: st.x, py: st.y } });
    box.addEventListener('pointermove', e => { if (!drag) return; st.x = drag.px + e.clientX - drag.x; st.y = drag.py + e.clientY - drag.y; apply() });
    const up = () => { drag = null }; box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up); box.addEventListener('dblclick', fit);
    for (const t of ['click', 'mousedown']) box.addEventListener(t, e => e.stopPropagation());
    addEventListener('keydown', e => { if (e.key === 'Escape') { if (!box.hidden) { box.hidden = true; e.stopImmediatePropagation() } else if (panel.classList.contains('open')) { panel.classList.remove('open'); tab.classList.remove('on') } } }, true);
    setInterval(() => { const on = !!(window.SecMenu && SecMenu.level === 'rh'); tab.hidden = !on; if (!on && panel.classList.contains('open')) { panel.classList.remove('open'); tab.classList.remove('on') } }, 400);
    (window.requestIdleCallback || (f => setTimeout(f, 3000)))(() => {                      // preload: thumbs first, then the full drawings one after another
      const all = GROUPS().flatMap(g => g[2]).filter(i => !i[2]).map(i => i[0]); let k = 0;
      GROUPS().flatMap(g => g[2]).forEach(i => { new Image().src = TH(i[3] || i[0]) });
      const next = () => { if (k >= all.length) return; const p = new Image(); p.onload = p.onerror = next; p.src = IMG(all[k++]) }; setTimeout(next, 4000);
    }, { timeout: 8000 });
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', build); else build();
  return { show, get open() { return !!panel && panel.classList.contains('open') } };
})();
