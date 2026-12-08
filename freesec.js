'use strict';
/* The free section (her 04.12.2026): in the 3D view she draws a line on the plan (two clicks, like Rhino), and the section along it rises
   under the plan on black, with no text. «تحميل» gives the same section for Illustrator: black lines only, simple trees, in mm at the sheet's scale.
   How it is cut: every triangle that crosses the vertical plane through the line leaves one line, so it is a true section (walls stand,
   roofs and floors lie), not a silhouette. The karyan houses are one merged mesh (the glass) and are cut whole; the other buildings only
   where they stand near the line; the terrain is read from the model's own height grid. Trees: her tree trunks within 4 m of the line.
   The export scale follows the sheet (her 04.12 call): 1:200 up to 250 m, 1:500 up to 850 m, 1:1000 beyond. Reads View3D.debug only. */
(() => {
  const L = (ar, en, he) => (window.Locale ? (Locale.language === 'he' && he ? he : Locale.L(ar, en)) : en);
  const STEP = 0.5, NEAR_TREE = 4, mmOf = len => len <= 250 ? 5 : len <= 850 ? 2 : 1;                       // 1 m = 5 mm on paper (1:200)
  let on = false, A = null, B = null, hover = null, prof = null, btn = null, ov = null, panel = null, raf = 0;
  const D = () => window.View3D && View3D.active && View3D.debug;
  const css = document.createElement('style');
  css.textContent = `#fsBtn{position:fixed;left:24px;top:84px;z-index:41;background:#0a0a0a;color:#c9cacd;border:1px solid #3a3a3a;padding:6px 12px;font:500 12px/1.2 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;cursor:pointer}
#fsBtn.on{color:#fff;border-color:#fff}#fsBtn[hidden]{display:none}
#fsOv{position:fixed;inset:0;width:100%;height:100%;z-index:40;pointer-events:none}#fsOv.draw{pointer-events:auto;cursor:crosshair}
#fsPanel{position:fixed;left:0;right:0;bottom:0;height:34vh;z-index:42;background:#000;border-top:1px solid #2a2a2a}#fsPanel[hidden]{display:none}
#fsPanel svg{position:absolute;inset:14px 56px 14px 14px;width:calc(100% - 70px);height:calc(100% - 28px)}
#fsPanel button{position:absolute;right:10px;background:#000;color:#c9cacd;border:1px solid #3a3a3a;width:36px;height:30px;cursor:pointer;font:500 13px Arial}
#fsPanel button:hover{color:#fff;border-color:#fff}#fsPanel .fsS{position:absolute;inset:30px 56px 10px 14px;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin;scrollbar-color:#3a3a3a #000}#fsPanel .fsS svg{position:static;inset:auto;display:block;height:100%;width:100%}body.kyn #fsBtn{display:none}#fsPanel .fsN{position:absolute;left:14px;top:8px;display:flex;gap:2px;z-index:1}#fsPanel .fsN button{position:static;width:auto;height:auto;border:0;border-bottom:1px solid transparent;background:none;color:#A6A7AB;font:500 12px/1.2 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;padding:3px 7px}#fsPanel .fsN button.on{color:#fff;border-bottom-color:#fff}#fsPanel [data-x]{top:10px}#fsPanel [data-d]{top:46px}body.kynS #fsPanel{left:var(--kbl,3vw);right:auto;width:var(--kbw,43vw);top:var(--kbt,90px);bottom:auto;height:var(--kbh,22vh);background:#000;border:0;z-index:26}body.kynS #fsPanel .fsS{inset:0;scrollbar-color:#3a3a3a #000}
body.kynS #fsPanel .fsN{display:none}body.kynS #fsPanel .fsN button{color:#5E6062}body.kynS #fsPanel .fsN button:hover{color:#161616}body.kynS #fsPanel .fsN button.on{color:#161616;border-bottom-color:#161616}body.kynS #fsPanel [data-x]{display:none}body.kynS #fsPanel [data-d]{display:none}body.kynS #fsPanel [data-d]:hover{color:#161616}body.kynS.solo-plan #fsPanel,body.kynS.solo-axo #fsPanel{display:none}`;
  document.head.appendChild(css);

  function mount() {
    if (!btn) { btn = document.createElement('button'); btn.id = 'fsBtn'; btn.type = 'button'; btn.onclick = () => setOn(!on); document.body.appendChild(btn) }
    btn.textContent = on ? L('ارسمي خط السكشن…', 'draw the section line…', 'ציירי את קו החתך…') : L('سكشن', 'section', 'חתך');
    btn.classList.toggle('on', on);
    if (!ov) {
      ov = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); ov.id = 'fsOv'; document.body.appendChild(ov);
      ov.addEventListener('pointermove', e => { if (on && A) { hover = pick(e); draw() } });
      ov.addEventListener('pointerdown', e => {
        if (!on || e.button !== 0) return; e.preventDefault(); e.stopPropagation(); const p = pick(e); if (!p) return;
        if (!A) { A = p; B = null; prof = null; showPanel(false) } else { B = p; hover = null; setOn(false); cut() }
        draw();
      });
    }
    if (!panel) {
      panel = document.createElement('div'); panel.id = 'fsPanel'; panel.hidden = true;
      panel.innerHTML = `<div class="fsS"><svg preserveAspectRatio="xMidYMax meet"></svg></div><div class="fsN"></div><button data-x title="×">×</button><button data-d title="${L('تحميل لإليستريتور (SVG)', 'download for Illustrator (SVG)', 'הורדה לאילוסטרייטור (SVG)')}">↓</button>`;
      panel.querySelector('[data-x]').onclick = () => { which = null; A = B = prof = null; showPanel(false); draw() };
      panel.querySelector('.fsN').onclick = e => { const b = e.target.closest('button'); if (b) nameClick(b) };
      panel.querySelector('[data-d]').onclick = download;
      document.body.appendChild(panel);
    }
  }
  function setOn(v) { on = v; if (on) { A = B = prof = null; showPanel(false) } ov && ov.classList.toggle('draw', on); mount(); draw() }
  function showPanel(v) { if (panel) panel.hidden = !v }
  /* 08.12.2026 (her decisions): two fixed cuts cross the karyan like a +, A-A along the model's x and B-B across it. Each slides: drag its
     round end mark on the plan and the section below follows; the panel shows the cut moved last. A cut can be saved under a name (this
     browser only) and called back to the same place. The two-click free line stays, as the second mode. Nothing of the old tool is removed. */
  let SL = { a: .5, b: .5 }, which = null, dragK = null, cutT = 0, kb = null;
  const KEY = 'casa.sections.v1', saved = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch (e) { return [] } };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function kbox() { const d = D(); if (!d) return null; const g = glassOf(d); if (!g) return null; kb = new window.__THREE.Box3().setFromObject(g); return kb }
  function lineOf(k, t) { const b = kbox(); if (!b) return null; const y = b.max.y, m = 12;
    if (k === 'a') { const z = b.min.z + t * (b.max.z - b.min.z); return [{ x: b.min.x - m, y, z }, { x: b.max.x + m, y, z }] }
    const x = b.min.x + t * (b.max.x - b.min.x); return [{ x, y, z: b.min.z - m }, { x, y, z: b.max.z + m }] }
  function slide(k, t, now) { t = Math.max(0, Math.min(1, t)); const l = lineOf(k, t); if (!l) return false; SL[k] = t; which = k; on = false; ov && ov.classList.remove('draw'); mount(); A = l[0]; B = l[1]; hover = null; draw();
    clearTimeout(cutT); if (now) cut(); else cutT = setTimeout(cut, 90); return true }
  function names() { const n = panel && panel.querySelector('.fsN'); if (!n) return;
    n.innerHTML = `<button type="button" data-s="a"${which === 'a' ? ' class="on"' : ''}>A–A</button><button type="button" data-s="b"${which === 'b' ? ' class="on"' : ''}>B–B</button>` +
      saved().map((s, i) => `<button type="button" data-n="${i}">${esc(s.n)}</button>`).join('') +
      `<button type="button" data-save title="${L('احفظي هذا القطع باسم', 'save this cut under a name', 'שמרי את החתך בשם')}">+</button><button type="button" data-free>${L('ارسمي', 'draw', 'ציירי')}</button>` }
  function nameClick(b) { const S = saved();
    if (b.dataset.s) return slide(b.dataset.s, SL[b.dataset.s], true);
    if (b.dataset.n !== undefined) { const s = S[+b.dataset.n]; if (!s) return; if (s.k) return slide(s.k, s.t, true); which = null; A = s.A; B = s.B; cut(); draw(); return }
    if ('save' in b.dataset) { if (!A || !B) return; const nm = prompt(L('اسم القطع', 'name of the cut', 'שם החתך')); if (!nm) return;
      S.push(which ? { n: nm, k: which, t: SL[which] } : { n: nm, A, B }); try { localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) {} names(); return }
    if ('free' in b.dataset) { which = null; setOn(true) } }
  addEventListener('pointerdown', e => { const k = e.target && e.target.dataset && e.target.dataset.h; if (!k) return; e.preventDefault(); e.stopPropagation(); dragK = k }, true);
  addEventListener('pointermove', e => { if (!dragK) return; const p = pick(e), b = kb || kbox(); if (!p || !b) return;
    slide(dragK, dragK === 'a' ? (p.z - b.min.z) / (b.max.z - b.min.z) : (p.x - b.min.x) / (b.max.x - b.min.x)) }, true);
  addEventListener('pointerup', () => { if (dragK) { const k = dragK; dragK = null; slide(k, SL[k], true) } }, true);
  window.FreeSec = { open(k) { k = k || which || 'a'; return slide(k, SL[k], true) }, close() { which = null; A = B = prof = null; showPanel(false); draw() }, get on() { return !!(panel && !panel.hidden) }, get which() { return which }, get t() { return SL }, box() { return kb || kbox() }, get ms() { return prof ? prof.ms : null }, slide };

  // the point under the mouse: the first visible surface (roof or ground), world coordinates
  function solids(d) {
    const out = [];
    d.scene.traverseVisible(o => {
      if (!(o.isMesh || o.isInstancedMesh) || o.isLine || o.isLine2 || o.isSprite) return;
      const ms = Array.isArray(o.material) ? o.material : [o.material]; const m = ms[0]; if (!m || !m.visible) return;
      if (m.transparent && m.opacity < .99) return; if (m.alphaTest > 0 || m.colorWrite === false || m.stencilWrite) return;
      if (m.map && !o.isInstancedMesh && o.geometry?.type === 'PlaneGeometry') return;      // labels on roofs
      out.push(o);
    });
    return out;
  }
  function pick(e) {
    const d = D(); if (!d) return null; const r = d.R.domElement.getBoundingClientRect(), rc = rayc();
    rc.far = Infinity; rc.setFromCamera(new (window.__THREE.Vector2)((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), d.cam);
    const h = rc.intersectObjects(solids(d), false)[0];
    return h ? { x: h.point.x, y: h.point.y, z: h.point.z } : null;
  }
  let _rc = null, _V3 = null;
  const rayc = () => _rc || (_rc = new window.__THREE.Raycaster());
  const vec3 = () => _V3 || (_V3 = window.__THREE.Vector3);

  // the cut: only what stands near the line is tested (each instance of an instanced mesh becomes a light proxy), the ground is the
  // model's own height grid (View3D.debug.groundY), so a 400 m section takes well under a second
  function near(d, objs, A, B, pad) {
    const T = window.__THREE, out = [], m4 = new T.Matrix4(), sp = new T.Sphere(), dx = B.x - A.x, dz = B.z - A.z, len = Math.hypot(dx, dz);
    const close = c => { const t = ((c.x - A.x) * dx + (c.z - A.z) * dz) / len, o = Math.abs((c.x - A.x) * dz - (c.z - A.z) * dx) / len; return t > -sp.radius - pad && t < len + sp.radius + pad && o < sp.radius + pad };
    for (const o of objs) {
      const g = o.geometry; if (!g) continue; if (!g.boundingSphere) g.computeBoundingSphere();
      if (o.isInstancedMesh) {
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, m4); m4.premultiply(o.matrixWorld); sp.copy(g.boundingSphere).applyMatrix4(m4); if (!sp.radius || !close(sp.center)) continue;
          const px = new T.Mesh(g, o.material); px.matrixAutoUpdate = false; px.matrixWorld.copy(m4); out.push(px);
        }
      } else {
        const n = (g.index ? g.index.count : g.attributes.position.count) / 3; if (n > 40000) continue;      // the terrain: read from the grid instead
        sp.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (close(sp.center)) out.push(o);
      }
    }
    return out;
  }
  // the karyan houses: one merged glass mesh in the model (view3d builds it from the 'houses' array)
  function glassOf(d) { let g = null; d.model.traverse(o => { const m = o.userData._sk || o.material;   /* the sheet's skin swaps the material; the mesh is known by its own one */ if (!g && o.isMesh && !o.isInstancedMesh && m?.transparent && m.color?.getHex?.() === 0xf5f7f9) g = o }); return g }
  // one mesh against the plane: M takes its vertices into the model's own space, AL the line's start there, u along the line, n across it
  function slice(o, M, AL, u, n, len, out) {
    const g = o.geometry, pa = g.attributes.position, idx = g.index, cnt = idx ? idx.count : pa.count; if (!pa || cnt < 3) return;
    const e = M.elements, P = new Float32Array(pa.count * 3), Dd = new Float32Array(pa.count);
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i);
      const wx = e[0] * x + e[4] * y + e[8] * z + e[12], wy = e[1] * x + e[5] * y + e[9] * z + e[13], wz = e[2] * x + e[6] * y + e[10] * z + e[14];
      P[i * 3] = wx; P[i * 3 + 1] = wy; P[i * 3 + 2] = wz; const dd = (wx - AL.x) * n.x + (wz - AL.z) * n.z; Dd[i] = dd === 0 ? 1e-9 : dd }
    const at = (i, j, q) => { const di = Dd[i], t = di / (di - Dd[j]); for (let k = 0; k < 3; k++) q[k] = P[i * 3 + k] + (P[j * 3 + k] - P[i * 3 + k]) * t };
    const q = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let k = 0; k < cnt; k += 3) {
      const a = idx ? idx.getX(k) : k, b = idx ? idx.getX(k + 1) : k + 1, c = idx ? idx.getX(k + 2) : k + 2;
      const pa_ = Dd[a] > 0, pb = Dd[b] > 0, pc = Dd[c] > 0; if (pa_ === pb && pb === pc) continue;
      let m = 0; if (pa_ !== pb) at(a, b, q[m++]); if (pb !== pc) at(b, c, q[m++]); if (pc !== pa_) at(c, a, q[m++]);
      if (m < 2) continue;
      let s1 = (q[0][0] - AL.x) * u.x + (q[0][2] - AL.z) * u.z, y1 = q[0][1], s2 = (q[1][0] - AL.x) * u.x + (q[1][2] - AL.z) * u.z, y2 = q[1][1];
      if ((s1 < 0 && s2 < 0) || (s1 > len && s2 > len) || s1 === s2) continue;
      if (s1 < 0) { y1 += (y2 - y1) * (0 - s1) / (s2 - s1); s1 = 0 } else if (s1 > len) { y1 += (y2 - y1) * (len - s1) / (s2 - s1); s1 = len }
      if (s2 < 0) { y2 += (y1 - y2) * (0 - s2) / (s1 - s2); s2 = 0 } else if (s2 > len) { y2 += (y1 - y2) * (len - s2) / (s1 - s2); s2 = len }
      out.push(s1, y1, s2, y2);
    }
  }
  function cut() {
    const d = D(); if (!d || !A || !B) return;
    const T = window.__THREE, V3 = vec3(), inv = d.model.matrixWorld.clone().invert();
    const AL = new V3(A.x, A.y, A.z).applyMatrix4(inv), BL = new V3(B.x, B.y, B.z).applyMatrix4(inv);
    const dx = BL.x - AL.x, dz = BL.z - AL.z, len = Math.hypot(dx, dz); if (len < 2) return;
    const u = { x: dx / len, z: dz / len }, n = { x: u.z, z: -u.x }, c = d.M.c, t0 = performance.now();
    const glass = glassOf(d), objs = near(d, solids(d), A, B, 1), M = new T.Matrix4(), houses = [], bld = [];
    if (glass) { M.copy(inv).multiply(glass.matrixWorld); slice(glass, M, AL, u, n, len, houses) }
    for (const o of objs) { if (o === glass) continue; M.copy(inv).multiply(o.matrixWorld); slice(o, M, AL, u, n, len, bld) }
    const pts = [];
    for (let s = 0; s <= len + 1e-6; s += STEP) { const x = AL.x + u.x * s, z = AL.z + u.z * s; pts.push([s, d.groundY(x + c[0], -z + c[1])]) }
    // her trees: the trunks (instanced cylinders) near the line
    const trees = [], m4 = new T.Matrix4(), pos = new V3(), qu = new T.Quaternion(), sc = new V3();
    d.model.traverse(o => {
      if (!o.isInstancedMesh || o.geometry?.type !== 'CylinderGeometry') return;
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m4); m4.premultiply(o.matrixWorld).premultiply(inv); m4.decompose(pos, qu, sc);
        const t = (pos.x - AL.x) * u.x + (pos.z - AL.z) * u.z, off = Math.abs((pos.x - AL.x) * n.x + (pos.z - AL.z) * n.z);
        if (t < 0 || t > len || off > NEAR_TREE) continue;
        trees.push([t, pos.y, Math.max(4, sc.y / .4)]);
      }
    });
    prof = { len, pts, houses, bld, trees, ms: Math.round(performance.now() - t0) }; render(); showPanel(true);
  }

  // drawing: shared geometry, two skins (screen: white on black; paper: black lines)
  function geo() {
    const { pts, houses, bld, trees } = prof; let gmin = Infinity, top = -Infinity;
    for (const [, g] of pts) { gmin = Math.min(gmin, g); top = Math.max(top, g) }
    for (const L of [houses, bld]) for (let i = 1; i < L.length; i += 2) top = Math.max(top, L[i]);
    for (const t of trees) top = Math.max(top, t[1] + t[2]);
    /* 08.12 (3rd): on the karyan sheet the sky is cut 14 m over the highest karyan roof, so the houses keep their size in the band */
    if (document.body.classList.contains('kynS')) { let ht = -Infinity; for (const [, q] of pts) ht = Math.max(ht, q); for (let i = 1; i < houses.length; i += 2) ht = Math.max(ht, houses[i]); top = Math.min(top, ht + 14) }
    const base = gmin - 6, ground = 'M' + pts.map(([s, g]) => `${s.toFixed(2)},${(-g).toFixed(2)}`).join(' L');
    const path = L => { let o = ''; for (let i = 0; i < L.length; i += 4) o += `M${L[i].toFixed(2)},${(-L[i + 1]).toFixed(2)}L${L[i + 2].toFixed(2)},${(-L[i + 3]).toFixed(2)}`; return o };
    return { base, top, ground, houses: path(houses), bld: path(bld) };
  }
  function treeSvg(t, stroke, sw, px, fill) {
    const [s, y, h] = t, cr = h * .28, cy = y + h - cr, ve = px ? ' vector-effect="non-scaling-stroke"' : '';
    return `<line x1="${s.toFixed(2)}" y1="${(-y).toFixed(2)}" x2="${s.toFixed(2)}" y2="${(-(cy - cr * .6)).toFixed(2)}" stroke="${stroke}" stroke-width="${sw}"${ve}/><circle cx="${s.toFixed(2)}" cy="${(-cy).toFixed(2)}" r="${cr.toFixed(2)}" fill="${fill || 'none'}" stroke="${stroke}" stroke-width="${sw}"${ve}/>`;
  }
  function render() {
    const svg = panel.querySelector('svg'), g = geo(), H = g.top - g.base + 4;
    svg.setAttribute('viewBox', `-2 ${(-g.top - 3).toFixed(2)} ${(prof.len + 4).toFixed(2)} ${H.toFixed(2)}`);
    const groundFill = `${g.ground} L${prof.len.toFixed(2)},${(-g.base).toFixed(2)} L0,${(-g.base).toFixed(2)} Z`, ve = ' vector-effect="non-scaling-stroke"';
    /* 08.12.2026 (3rd), her reference: on the karyan sheet the section is the band with the white sky. Ink on white there (a drawing on
       white paper is not the negative of one on black): the ground is the dark sheet itself with three strata lines, its line the heaviest. */
    const ink = false, lay = dy => 'M' + prof.pts.map(([s, q]) => `${s.toFixed(2)},${(-(q - dy)).toFixed(2)}`).join(' L');
    if (ink) svg.innerHTML = `<path d="${groundFill}" fill="#161616"/>` + [2, 4.5, 8].map(dy => `<path d="${lay(dy)}" fill="none" stroke="#8C8D91" stroke-width=".6"${ve}/>`).join('') +
      `<path d="${g.bld}" fill="none" stroke="#8C8D91" stroke-width=".8"${ve}/>` + `<path d="${g.houses}" fill="none" stroke="#161616" stroke-width="1"${ve}/>` +
      `<path d="${g.ground}" fill="none" stroke="#161616" stroke-width="3" stroke-linecap="butt"${ve}/>` + prof.trees.map(t => treeSvg(t, '#161616', .8, true, 'rgba(22,22,22,.08)')).join('');
    else svg.innerHTML = `<path d="${groundFill}" fill="#2a2a2a"/>` +
      `<path d="${g.bld}" fill="none" stroke="#8c8c89" stroke-width=".7"${ve}/>` +
      `<path d="${g.houses}" fill="none" stroke="#fff" stroke-width="1"${ve}/>` +
      `<path d="${g.ground}" fill="none" stroke="#fff" stroke-width="${document.body.classList.contains('kynS') ? 2.4 : 1}"${ve}/>` +
      prof.trees.map(t => treeSvg(t, '#8c8c89', .7, true)).join('');
    /* 08.12.2026: a long cut (the sliding A-A is ~900 m) was a sliver 45 px high; the drawing now keeps a readable scale (up to 8 px a metre,
       never smaller than the fit) and the band scrolls sideways along the cut */
    showPanel(true); const box = svg.parentElement, k = Math.max(box.clientWidth / (prof.len + 4), Math.min(box.clientHeight / H, 8));
    svg.style.width = Math.round(k * (prof.len + 4)) + 'px'; if (box.dataset.w !== String(which)) { box.dataset.w = String(which); box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2 }
    names();
  }
  function download() {
    if (!prof) return; const g = geo(), MM = mmOf(prof.len), SC = Math.round(1000 / MM), W = (prof.len + 4) * MM, H = (g.top - g.base + 4) * MM, thin = (.25 / MM).toFixed(3), cutw = (.4 / MM).toFixed(3);
    const s = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${W.toFixed(1)}mm" height="${H.toFixed(1)}mm" viewBox="-2 ${(-g.top - 3).toFixed(2)} ${(prof.len + 4).toFixed(2)} ${(g.top - g.base + 4).toFixed(2)}">\n` +
      `<!-- section 1:${SC} (1 unit = 1 m), ${prof.len.toFixed(0)} m long, CASA DNA atlas, ${new Date().toISOString().slice(0, 10)} -->\n` +
      `<g id="ground"><path d="${g.ground}" fill="none" stroke="#000" stroke-width="${thin}"/></g>\n` +
      `<g id="karyan_houses_cut"><path d="${g.houses}" fill="none" stroke="#000" stroke-width="${cutw}"/></g>\n` +
      `<g id="buildings_cut"><path d="${g.bld}" fill="none" stroke="#000" stroke-width="${cutw}"/></g>\n` +
      `<g id="trees">${prof.trees.map(t => treeSvg(t, '#000', thin)).join('')}</g>\n</svg>\n`;
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' })); a.download = `section-1-${SC}.svg`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  // the line on the plan, kept under the camera every frame
  function draw() {
    if (!ov) return; const d = D(); if (!d || (!A && !on)) { ov.innerHTML = ''; return }
    const r = d.R.domElement.getBoundingClientRect(), V3 = vec3(), P = p => { const v = new V3(p.x, p.y, p.z).project(d.cam); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height] };
    const b = B || hover; let h = '';
    if (A) { const [ax, ay] = P(A); h += `<circle cx="${ax}" cy="${ay}" r="4" fill="#fff" stroke="#000"/>`;
      if (b) { const [bx, by] = P(b); h = `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#000" stroke-width="5"/><line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#fff" stroke-width="2"${B ? '' : ' stroke-dasharray="6 4"'}/>` + h + `<circle cx="${bx}" cy="${by}" r="4" fill="#fff" stroke="#000"/>` } }
    if (which) for (const k of ['a', 'b']) { const act = k === which, l = act && A && B ? [A, B] : lineOf(k, SL[k]); if (!l) continue; const [x1, y1] = P(l[0]), [x2, y2] = P(l[1]), col = act ? '#fff' : '#8c8d91';
      if (!act) h += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8c8d91" stroke-width="1" stroke-dasharray="2 6"/>`;
      for (const [x, y] of [[x1, y1], [x2, y2]]) h += `<circle data-h="${k}" cx="${x}" cy="${y}" r="10" fill="#0a0a0a" stroke="${col}" stroke-width="1.4" style="pointer-events:auto;cursor:grab"/><text x="${x}" y="${y + 3.6}" text-anchor="middle" fill="${col}" style="font:600 10px Arial,sans-serif;pointer-events:none">${k === 'a' ? 'A' : 'B'}</text>` }
    ov.innerHTML = h;
  }
  function tick() { raf = requestAnimationFrame(tick); const act = !!(window.View3D && View3D.active && window.__THREE);
    if (btn) btn.hidden = !act; if (!act) { if (on) setOn(false); if (panel && !panel.hidden) showPanel(false); if (ov && ov.innerHTML) ov.innerHTML = ''; return }
    if (A) draw() }
  addEventListener('keydown', e => { if (e.key === 'Escape' && on) { e.stopImmediatePropagation(); setOn(false) } }, true);
  addEventListener('casa:lang', () => { if (btn) mount(); if (panel) { panel.remove(); panel = null; mount(); if (prof) { render(); showPanel(true) } } });
  (function wait() { if (!window.View3D) { setTimeout(wait, 600); return } mount(); tick() })();
})();
