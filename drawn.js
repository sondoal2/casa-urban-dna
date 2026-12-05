'use strict';
/* drawn.js v1 (05.12.2026), her order «تعال نرفع على الموقع ونكمل نعدل من هناك»: the drawings in the language of the EXAMPLE are drawn here,
   by the site itself, from the residents' scheme's own cells (data/sq_cells.json, written by prep/sq_cells.py), so a change is a line in
   this file and a reload, not a new sheet file.
   What it draws: one piece of the residents' square (a derb of neighbourhood 1 with its sabats, 44 x 32 m, 1:250) as plan of the ground
   floor, section A-A under it, and the axonometric cut along the same A-A, so the section is the front face of the model.
   Her notes of 05.12, built in:
   · sections: every cut wall stands on a foundation under the ground, the earth is hatched, a tree that the cut goes through shows its roots;
   · people: Moroccan line figures (old man in a djellaba with a cane, woman with the straw basket, young man walking, child with the school
     bag), each checked against the walls; trees: a real trunk, the crown's outer line heavier, leaf clumps lighter inside;
   · wall lines: only what a wall shows in reality: the outline of each house, a joint where two houses meet, a step where the height changes,
     openings. No line between two rooms of one house, no floor line on a plain wall.
   In the data: rooms, floors (year 1 and possible), house numbers, doors, yards, sabats, levels (0.5 m steps), tree points of the 29.11 plan.
   Placed by rule, not data: windows, shop fronts, foundations, people, yard trees, laundry.
   Opens from the walk (1:1 000, «الرسم») or with #drawn in the address. Site skin (black, one yellow) and print skin (white, dot grid). */
window.Drawn = (() => {
  const T = (ar, en, he) => { const l = window.Locale ? Locale.language : 'ar'; return l === 'ar' ? ar : l === 'he' ? (he || en) : en };
  const CM = 4, FH = 3, WT = .25, SLAB = .25, PAR = .6, YARDH = 2.6, K = 4, HAIR = .02;                      // metres; K = mm on the sheet for a metre (1:250)
  const R2 = Math.SQRT2, EPS = 35.264 * Math.PI / 180, CE = Math.cos(EPS), SE = Math.sin(EPS);
  const PIECE = { i0: 61, i1: 72, j0: 47, j1: 55, jc: 48 };                                      // cells i0..i1-1, j0..j1-1; A-A through the middle of row jc
  const NI = 100, NJ = 100, NB = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const FIGS = {"old":[[["shape",[[-0.12,0,"c"],[0.07,0,"c"],[0.092,0.03],[0.03,0.072],[-0.11,0.07,"c"]]],["shape",[[0.05,0,"c"],[0.25,0,"c"],[0.278,0.03],[0.21,0.074],[0.06,0.07,"c"]]],["shape",[[-0.1,1.47,"c"],[-0.19,1.36],[-0.222,1.1],[-0.212,0.7],[-0.216,0.3],[-0.222,0.11,"c"],[0,0.088],[0.245,0.11,"c"],[0.226,0.45],[0.202,0.85],[0.182,1.15],[0.135,1.36],[0.07,1.45,"c"]]],["line",[[0.108,1.4],[0.148,1.0],[0.165,0.5],[0.176,0.112]]],["line",[[-0.06,1.02],[-0.085,0.62],[-0.075,0.26]]],["shape",[[0.085,1.615,"c"],[0.135,1.602],[0.166,1.552],[0.152,1.5],[0.158,1.44],[0.12,1.375,"c"],[0.085,1.43,"c"]]],["shape",[[-0.11,1.44,"c"],[-0.19,1.555],[-0.2,1.67],[-0.185,1.758,"c"],[-0.06,1.725],[0.066,1.672],[0.116,1.585],[0.106,1.5],[0.08,1.435,"c"]]],["line",[[0.345,1.03],[0.355,0.96],[0.45,0]]],["line",[[0.345,1.03],[0.318,1.045],[0.3,1.02]]],["shape",[[-0.05,1.36,"c"],[0.05,1.36],[0.17,1.16],[0.33,1.02,"c"],[0.31,0.945,"c"],[0.15,1.035],[0.03,1.1],[-0.07,1.22]]],["dot",[0.345,0.975,0.034]]],1.76],"woman":[[["shape",[[-0.105,0,"c"],[-0.005,0,"c"],[-0.012,0.062],[-0.098,0.062]]],["shape",[[0.012,0,"c"],[0.112,0,"c"],[0.105,0.062],[0.018,0.062]]],["shape",[[-0.075,1.4,"c"],[-0.2,1.345],[-0.226,1.1],[-0.214,0.8],[-0.236,0.4],[-0.25,0.1,"c"],[0,0.076],[0.25,0.1,"c"],[0.236,0.4],[0.214,0.8],[0.226,1.1],[0.2,1.345],[0.075,1.4,"c"]]],["line",[[0.004,1.27],[0.014,0.8],[0.006,0.084]]],["line",[[0.1,0.82],[0.132,0.45],[0.15,0.118]]],["shape",[[0.2,1.34,"c"],[0.262,1.15],[0.3,0.9],[0.306,0.8,"c"],[0.242,0.79,"c"],[0.212,0.95],[0.172,1.2]]],["dot",[0.276,0.764,0.033]],["shape",[[-0.435,0.625,"c"],[-0.165,0.625,"c"],[-0.2,0.47],[-0.255,0.4],[-0.345,0.4],[-0.4,0.47]]],["line",[[-0.4,0.625],[-0.335,0.72],[-0.285,0.752]]],["line",[[-0.2,0.625],[-0.245,0.72],[-0.28,0.752]]],["shape",[[-0.2,1.34,"c"],[-0.262,1.15],[-0.305,0.9],[-0.31,0.8,"c"],[-0.246,0.79,"c"],[-0.216,0.95],[-0.172,1.2]]],["dot",[-0.28,0.764,0.033]],["shape",[[-0.14,1.325,"c"],[-0.128,1.48],[-0.118,1.572],[-0.062,1.636],[0,1.65],[0.062,1.636],[0.118,1.572],[0.128,1.48],[0.14,1.325,"c"],[0.07,1.285],[0,1.262],[-0.07,1.285]]],["oval",[0,1.525,0.066,0.086]]],1.65],"young":[[["shape",[[0.02,1.43,"c"],[0.1,1.42],[0.215,1.2],[0.3,1.02,"c"],[0.255,0.995,"c"],[0.16,1.17],[0.03,1.33]]],["dot",[0.288,0.985,0.034]],["shape",[[-0.262,0.21,"c"],[-0.188,0.172,"c"],[-0.168,0.02],[-0.232,0,"c"],[-0.335,0.135]]],["shape",[[-0.1,0.97,"c"],[0.045,0.97,"c"],[0,0.7],[-0.068,0.52],[-0.188,0.172,"c"],[-0.264,0.212,"c"],[-0.188,0.5],[-0.132,0.75]]],["shape",[[0.155,0.09,"c"],[0.265,0.09,"c"],[0.36,0.046],[0.378,0,"c"],[0.15,0,"c"]]],["shape",[[-0.06,0.97,"c"],[0.115,0.97,"c"],[0.172,0.72],[0.206,0.5],[0.236,0.25],[0.262,0.086,"c"],[0.166,0.086,"c"],[0.136,0.28],[0.1,0.5],[0,0.74]]],["shape",[[-0.085,1.475,"c"],[-0.136,1.4],[-0.142,1.2],[-0.116,0.945,"c"],[0.126,0.945,"c"],[0.142,1.2],[0.126,1.4],[0.06,1.48,"c"]]],["line",[[-0.118,1.0],[0.128,1.0]]],["line",[[0.03,0.955],[0.06,0.9],[0.1,0.885]]],["shape",[[-0.07,1.445,"c"],[0.035,1.43],[0.015,1.26],[-0.035,1.13],[-0.152,0.948,"c"],[-0.196,0.975,"c"],[-0.116,1.15],[-0.105,1.3]]],["line",[[-0.11,1.27],[0.016,1.25]]],["dot",[-0.185,0.935,0.032]],["dot",[0.008,1.648,0.108]],["line",[[0.095,1.708],[0.03,1.688],[-0.045,1.66],[-0.098,1.612]]]],1.756],"child":[[["shape",[[0.0148,0.9648,"c"],[0.074,0.957],[0.1591,0.7854],[0.222,0.645,"c"],[0.1887,0.6255,"c"],[0.1184,0.762],[0.0222,0.8868]]],["dot",[0.2131,0.6177,0.0272]],["shape",[[-0.1939,0.1313,"c"],[-0.1391,0.1075,"c"],[-0.1243,0.0125],[-0.1717,0.0,"c"],[-0.2479,0.0844]]],["shape",[[-0.074,0.6062,"c"],[0.0333,0.6062,"c"],[0.0,0.4375],[-0.0503,0.325],[-0.1391,0.1075,"c"],[-0.1954,0.1325,"c"],[-0.1391,0.3125],[-0.0977,0.4688]]],["shape",[[0.1147,0.0562,"c"],[0.1961,0.0562,"c"],[0.2664,0.0287],[0.2797,0.0,"c"],[0.111,0.0,"c"]]],["shape",[[-0.0444,0.6062,"c"],[0.0851,0.6062,"c"],[0.1273,0.45],[0.1524,0.3125],[0.1746,0.1562],[0.1939,0.0537,"c"],[0.1228,0.0537,"c"],[0.1006,0.175],[0.074,0.3125],[0.0,0.4625]]],["shape",[[-0.0629,0.9999,"c"],[-0.1006,0.9414],[-0.1051,0.7854],[-0.0858,0.5906,"c"],[0.0932,0.5906,"c"],[0.1051,0.7854],[0.0932,0.9414],[0.0444,1.0038,"c"]]],["shape",[[-0.105,0.97],[-0.2,0.955],[-0.215,0.8],[-0.185,0.7],[-0.105,0.7]]],["line",[[-0.0873,0.6294],[0.0947,0.6294]]],["line",[[0.0222,0.5969],[0.0444,0.5625],[0.074,0.5531]]],["shape",[[-0.0518,0.9765,"c"],[0.0259,0.9648],[0.0111,0.8322],[-0.0259,0.7308],[-0.1125,0.5925,"c"],[-0.145,0.6099,"c"],[-0.0858,0.7464],[-0.0777,0.8634]]],["line",[[-0.0814,0.84],[0.0118,0.8244]]],["dot",[-0.1369,0.5844,0.0256]],["dot",[0.008,1.118,0.098]],["line",[[0.085,1.172],[0.03,1.156],[-0.04,1.132],[-0.085,1.09]]]],1.216]};
  let D = null, ready = null, DAT = 0;
  const load = () => ready || (ready = fetch('data/sq_cells.json?v=1').then(r => { if (!r.ok) throw new Error(r.status); return r.json() }).then(d => {
    d.sabm = new Map(d.sab.map(s => [s[1] * NI + s[0], s[2]])); D = d; return d }).catch(e => { ready = null; throw e }));

  // ---------- the scheme's cells ----------
  const ok = (i, j) => i >= 0 && j >= 0 && i < NI && j < NJ;
  const kd = (i, j) => ok(i, j) ? D.k[j * NI + i] : '.';
  const hid = (i, j) => ok(i, j) ? D.h[j * NI + i] : 0;
  const fl = (i, j) => ok(i, j) ? +D.f[j * NI + i] : 0;
  const fm = (i, j) => ok(i, j) ? +D.m[j * NI + i] : 0;
  const lev = (i, j) => ok(i, j) && D.k[j * NI + i] !== '.' ? (D.z.charCodeAt(j * NI + i) - 65) / 2 : null;
  const use = (i, j) => ok(i, j) ? D.u[j * NI + i] : '.';
  const sabAt = (i, j) => D.sabm.get(j * NI + i) || 0;
  const isRoom = (i, j) => kd(i, j) === 'h';
  const isYard = (i, j) => (kd(i, j) === 'p' || kd(i, j) === 'l') && hid(i, j) > 0;
  const isOpen = (i, j) => 'adqgktrx'.includes(kd(i, j));
  const doors = new Map();
  function doorOf(h) {                                                                           // the house's door: its cell and the side that faces shared ground
    if (doors.has(h)) return doors.get(h); const H = D.houses[h]; let best = null;
    if (H) for (const [di, dj] of NB) { const i = H[1] + di, j = H[2] + dj, k = kd(i, j); if (k === '.' || hid(i, j)) continue;
      const rank = k === 'd' ? 0 : k === 'a' ? 1 : k === 'q' ? 2 : 3; if (!best || rank < best.rank) best = { rank, i: H[1], j: H[2], di, dj } }
    doors.set(h, best); return best;
  }
  const isDoor = (i, j, di, dj) => { const d = doorOf(hid(i, j)); return !!d && d.i === i && d.j === j && d.di === di && d.dj === dj };
  /* what stands on a side of a room: null (open to the next room of the same house, not lower) · 'step' (same house, lower: a wall above its roof) ·
     'patio' (the house's own yard: a window on every floor) · 'door' · 'ground' (shared ground: closed below, a small window above) · 'wall' (another house) */
  function wallKind(i, j, di, dj) {
    const h = hid(i, j), ni = i + di, nj = j + dj, same = hid(ni, nj) === h;
    if (same && isRoom(ni, nj)) return fl(ni, nj) >= fl(i, j) ? null : 'step';
    if (same && isYard(ni, nj)) return 'patio';
    if (isDoor(i, j, di, dj)) return 'door';
    return isOpen(ni, nj) ? 'ground' : 'wall';
  }
  // the openings of a side, metres along it from its west / south end: by rule, the same in the plan, the section and the axonometric
  function openings(i, j, di, dj, wk) {
    const shop = use(i, j) === 's' && 'aq'.includes(kd(i + di, j + dj)) && (wk === 'door' || wk === 'ground'), door = wk === 'door';
    return { door: door ? (shop ? [.45, 1.4] : [1.55, 2.45]) : null, shop: shop ? (door ? [1.85, 3.6] : [.7, 3.3]) : null, win: wk === 'patio' ? [1.4, 2.6] : null,
      small: wk === 'door' || wk === 'ground' ? [1.7, 2.3] : null, f0: sabAt(i + di, j + dj) ? 2 : 1 };
  }
  // the wall on a side of a room where the cut goes through its openings: solid pieces [z0, z1] over the room's floor
  function pieces(i, j, di, dj, wk) {
    const n = fl(i, j), par = [[n * FH, n * FH + PAR]], p = [];
    if (wk === 'step') return [[fl(i + di, j + dj) * FH, n * FH + PAR]];
    if (wk === 'wall') return [[0, n * FH + PAR]];
    if (wk === 'patio') { for (let q = 0; q < n; q++) p.push([q * FH, q * FH + 1.0], [q * FH + 2.2, (q + 1) * FH]); return p.concat(par) }
    const f0 = sabAt(i + di, j + dj) ? 2 : 1; p.push(wk === 'door' ? [2.1, f0 * FH] : [0, f0 * FH]);
    for (let q = f0; q < n; q++) p.push([q * FH, q * FH + 1.5], [q * FH + 2.1, (q + 1) * FH]);
    return p.concat(par);
  }
  const yardLife = (i, j) => ['tree', 'laundry', 'pots', 'person'][(i * 7 + j * 3) % 4];        // what a yard holds, by rule

  // ---------- drawing helpers ----------
  const f = v => { const s = String(Math.round(v * 100) / 100); return s === '-0' ? '0' : s };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const pd = (pts, closed = true) => 'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (closed ? 'Z' : '');
  const path = (cls, pts, closed = true) => `<path class="${cls}" d="${pd(pts, closed)}"/>`;
  const RTL = /[֐-ࣿ]/, anch = (s, a) => RTL.test(s) ? ` direction="rtl" text-anchor="${a === 'middle' ? 'middle' : a === 'end' ? 'start' : 'end'}"` : (a ? ` text-anchor="${a}"` : '');
  const text = (cls, x, y, s, size, anchor) => `<text class="${cls}" x="${f(x)}" y="${f(y)}" font-size="${size}"${anch(String(s), anchor)}>${esc(s)}</text>`;
  const strip = (x, y, s, size = 2.3, anchor = 'start') => `<g class="strip" data-a="${anchor}" data-x="${f(x)}"><rect x="${f(x)}" y="${f(y - size * .98)}" width="${f(s.length * size * .56 + 2.2)}" height="${f(size * 1.36)}"/><text x="${f(x + 1.1)}" y="${f(y)}" font-size="${size}"${anch(s)}>${esc(s)}</text></g>`;
  const rnd = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  function tidy(p) {                                                                             // drop repeated points and points on a straight run
    let q = p.filter((a, k) => { const b = p[(k + 1) % p.length]; return Math.abs(a[0] - b[0]) > 1e-6 || Math.abs(a[1] - b[1]) > 1e-6 }), go = true;
    while (go && q.length > 3) { go = false; for (let k = 0; k < q.length; k++) { const a = q[(k - 1 + q.length) % q.length], b = q[k], c = q[(k + 1) % q.length];
      if (Math.abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) < 1e-9) { q.splice(k, 1); go = true; break } } }
    return q;
  }
  // the outline of neighbouring columns [xa, xb, za, zb] of one house on one wall: one figure, no line between its rooms
  function skyline(cols) { const p = []; for (const c of cols) p.push([c[0], c[2]], [c[1], c[2]]); for (let k = cols.length - 1; k >= 0; k--) p.push([cols[k][1], cols[k][3]], [cols[k][0], cols[k][3]]); return tidy(p) }
  // boundary rings of a set of rectangles [xa, ya, xb, yb] that share whole sides, the solid on the left
  function rings(rects) {
    const E = new Map(), kp = p => p[0] + ',' + p[1], key = (a, b) => kp(a) + '>' + kp(b);
    for (const [xa, ya, xb, yb] of rects) for (const [a, b] of [[[xa, ya], [xb, ya]], [[xb, ya], [xb, yb]], [[xb, yb], [xa, yb]], [[xa, yb], [xa, ya]]]) { const r = key(b, a); if (E.has(r)) E.delete(r); else E.set(key(a, b), [a, b]) }
    const nxt = new Map(); for (const [a, b] of E.values()) { if (!nxt.has(kp(a))) nxt.set(kp(a), []); nxt.get(kp(a)).push(b) }
    const take = (a, b) => { E.delete(key(a, b)); const l = nxt.get(kp(a)); l.splice(l.indexOf(b), 1) }, out = [];
    while (E.size) {
      const [a, b] = E.values().next().value; take(a, b); const ring = [a]; let prev = a, cur = b, guard = 0;
      while ((cur[0] !== a[0] || cur[1] !== a[1]) && guard++ < 5000) {
        ring.push(cur); const dx = cur[0] - prev[0], dy = cur[1] - prev[1], cand = nxt.get(kp(cur)) || []; if (!cand.length) break;
        let c = cand[0], best = Infinity; for (const q of cand) { const cr = dx * (q[1] - cur[1]) - dy * (q[0] - cur[0]); if (cr < best) { best = cr; c = q } }
        take(cur, c); prev = cur; cur = c;
      }
      out.push(tidy(ring));
    }
    return out;
  }

  // ---------- people: line figures, heights true (people.py of the midterm scripts, the same numbers) ----------
  function runsOf(pts, closed) {
    const P = pts.map(p => [p[0], p[1]]), C = pts.map(p => p.length > 2), n = P.length;
    if (closed && !C.some(Boolean)) return [[P.concat([P[0]])], true];
    if (!closed) C[0] = C[n - 1] = true;
    const k0 = C.indexOf(true), order = closed ? Array.from({ length: n + 1 }, (_, i) => (k0 + i) % n) : P.map((_, i) => i), out = []; let cur = [P[order[0]]];
    for (const k of order.slice(1)) { cur.push(P[k]); if (C[k]) { out.push(cur); cur = [P[k]] } }
    return [out, false];
  }
  function curve(pts, closed, X, Y, s, flip) {                                                   // Catmull-Rom through the points, corners kept sharp
    const [rs, loop] = runsOf(pts, closed); let d = '';
    rs.forEach((run, r) => { const Q = run.map(p => [X + flip * p[0] * s, Y - p[1] * s]), n = Q.length; if (!r) d += `M${f(Q[0][0])},${f(Q[0][1])}`;
      for (let i = 0; i < n - 1; i++) { const a = loop ? Q[(i - 1 + n - 1) % (n - 1)] : Q[Math.max(i - 1, 0)], b = loop ? Q[(i + 2) % (n - 1)] : Q[Math.min(i + 2, n - 1)], p = Q[i], q = Q[i + 1];
        d += `C${f(p[0] + (q[0] - a[0]) / 6)},${f(p[1] + (q[1] - a[1]) / 6)} ${f(q[0] - (b[0] - p[0]) / 6)},${f(q[1] - (b[1] - p[1]) / 6)} ${f(q[0])},${f(q[1])}` } });
    return d + (closed ? 'Z' : '');
  }
  function person(kind, X, Y, s, flip = 1) {                                                      // feet at (X, Y) on the sheet, s = mm for a metre
    const o = [];
    for (const [k, d] of FIGS[kind][0]) {
      if (k === 'shape') o.push(`<path class="pf" d="${curve(d, true, X, Y, s, flip)}"/>`);
      else if (k === 'line') o.push(`<path class="pl" d="${curve(d, false, X, Y, s, flip)}"/>`);
      else if (k === 'dot') o.push(`<circle class="pf" cx="${f(X + flip * d[0] * s)}" cy="${f(Y - d[1] * s)}" r="${f(d[2] * s)}"/>`);
      else o.push(`<ellipse class="pf" cx="${f(X + flip * d[0] * s)}" cy="${f(Y - d[1] * s)}" rx="${f(d[2] * s)}" ry="${f(d[3] * s)}"/>`);
    }
    return `<g class="pp">${o.join('')}</g>`;
  }

  // ---------- trees: a real trunk, the crown's outer line the heavier one, leaf clumps lighter inside ----------
  function scallop(pts, cx, cy, px, rn, lo, hi) {                                                // a closed line through the points, bulging out between them
    let d = ''; const n = pts.length;
    for (let k = 0; k < n; k++) { const a = pts[k], b = pts[(k + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, vx = mx - cx, vy = my - cy, vl = Math.hypot(vx, vy) || 1, bu = Math.hypot(b[0] - a[0], b[1] - a[1]) * (lo + rn() * (hi - lo));
      const c = px(mx + vx / vl * bu, my + vy / vl * bu), e = px(b[0], b[1]); if (!k) { const st = px(a[0], a[1]); d = `M${f(st[0])},${f(st[1])}` } d += `Q${f(c[0])},${f(c[1])} ${f(e[0])},${f(e[1])}` }
    return d + 'Z';
  }
  function tree(X, Y, s, h, r, seed, sw) {                                                       // elevation: foot of the trunk at (X, Y); s = mm for a metre up, sw = for a metre across
    sw = sw || s; const rn = rnd(seed), cy = h - r * .9, lean = (rn() - .5) * r * .3, tw = Math.max(.1, r * .07), o = [], px = (x, y) => [X + x * sw, Y - y * s];
    const n = 10 + Math.floor(rn() * 4), pts = [];
    for (let k = 0; k < n; k++) { const a = k / n * 2 * Math.PI + (rn() - .5) * .3, low = Math.sin(a) < -.25 ? .78 : 1, rr = r * (.86 + rn() * .24); pts.push([lean + Math.cos(a) * rr * 1.05, cy + Math.sin(a) * rr * .92 * low]) }
    const d = scallop(pts, lean, cy, px, rn, .4, .62), ty = cy - r * .35, q = (x, y) => { const p = px(x, y); return f(p[0]) + ',' + f(p[1]) };
    o.push(`<path class="tc" d="${d}"/>`);
    o.push(`<path class="tk" d="M${q(-tw * 1.7, 0)}Q${q(lean * .25 - tw * .85, ty * .45)} ${q(lean * .7 - tw * .5, ty)}L${q(lean * .7 + tw * .5, ty)}Q${q(lean * .25 + tw * .85, ty * .45)} ${q(tw * 1.7, 0)}"/>`);
    const nb = 3 + Math.floor(rn() * 2);
    for (let k = 0; k < nb; k++) { const a = Math.PI * (.18 + .64 * (k + .5) / nb) + (rn() - .5) * .25; o.push(`<path class="tb" d="M${q(lean * .7, ty - r * .04)}Q${q(lean * .7 + Math.cos(a) * r * .2, ty + r * .24)} ${q(lean + Math.cos(a) * r * .64, cy + Math.sin(a) * r * .5 - r * .08)}"/>`) }
    o.push(`<path class="to" d="${d}"/>`);
    const nc = 5 + Math.floor(rn() * 4);
    for (let k = 0; k < nc; k++) { const a = rn() * 2 * Math.PI, e = Math.sqrt(rn()) * r * .6, x = lean + Math.cos(a) * e, y = cy + Math.sin(a) * e * .85, w = r * (.2 + rn() * .16);
      o.push(`<path class="ti" d="M${q(x - w, y - w * .25)}Q${q(x - w * .1 + (rn() - .5) * w * .3, y + w * .75)} ${q(x + w, y - w * .2)}"/>`) }
    return `<g class="tr">${o.join('')}</g>`;
  }
  function roots(X, Y, s, r, seed) {                                                             // under a tree that the cut goes through: (X, Y) = the trunk's foot, the earth below
    const rn = rnd(seed * 7 + 3), ds = [], q = p => f(X + p[0] * s) + ',' + f(Y + p[1] * s), n = 6;
    for (let k = 0; k < n; k++) {
      const a = Math.PI * (.07 + .86 * (k + .2 + rn() * .6) / n), len = r * (.6 + rn() * .45) * (.5 + .5 * Math.abs(Math.cos(a))), ex = Math.cos(a) * len, ey = Math.min(1.3, .3 + Math.sin(a) * len * .85) * (.8 + rn() * .2);
      const P0 = [(k - (n - 1) / 2) * .045, 0], C1 = [ex * .3 + (rn() - .5) * .15, ey * .12], C2 = [ex * .72, ey * (.55 + rn() * .5)], E = [ex, ey];
      ds.push(`M${q(P0)}C${q(C1)} ${q(C2)} ${q(E)}`);
      const t = .5 + rn() * .15, u = 1 - t, B = [0, 1].map(c => u * u * u * P0[c] + 3 * u * u * t * C1[c] + 3 * u * t * t * C2[c] + t * t * t * E[c]), sg = ex > 0 ? 1 : -1, E2 = [B[0] + sg * len * (.2 + rn() * .15), B[1] + .22 + rn() * .25];
      ds.push(`M${q(B)}Q${q([(B[0] + E2[0]) / 2, B[1] + .04])} ${q(E2)}`);
    }
    return `<g class="rts">${ds.map(d => `<path class="rtc" d="${d}"/>`).join('')}${ds.map(d => `<path class="rt" d="${d}"/>`).join('')}</g>`;
  }
  function treePlan(X, Y, s, r, seed) {                                                          // from above
    const rn = rnd(seed), n = 11 + Math.floor(rn() * 4), pts = [], px = (x, y) => [X + x * s, Y - y * s], o = [];
    for (let k = 0; k < n; k++) { const a = k / n * 2 * Math.PI + (rn() - .5) * .25, rr = r * (.88 + rn() * .2); pts.push([Math.cos(a) * rr, Math.sin(a) * rr]) }
    const d = scallop(pts, 0, 0, px, rn, .38, .6), q = (x, y) => { const p = px(x, y); return f(p[0]) + ',' + f(p[1]) };
    o.push(`<path class="tc" d="${d}"/><path class="to" d="${d}"/>`);
    const nc = 5 + Math.floor(rn() * 4);
    for (let k = 0; k < nc; k++) { const a = rn() * 2 * Math.PI, e = (.25 + rn() * .45) * r, x = Math.cos(a) * e, y = Math.sin(a) * e, w = r * (.16 + rn() * .14), ca = Math.cos(a + Math.PI / 2), sa = Math.sin(a + Math.PI / 2);
      o.push(`<path class="ti" d="M${q(x - ca * w, y - sa * w)}Q${q(x + Math.cos(a) * w * .8, y + Math.sin(a) * w * .8)} ${q(x + ca * w, y + sa * w)}"/>`) }
    o.push(`<circle class="tkd" cx="${f(X)}" cy="${f(Y)}" r="${f(Math.max(.09, r * .055) * s)}"/>`);
    return `<g class="tr">${o.join('')}</g>`;
  }
  const treesIn = (i0, i1, j0, j1) => D.trees.filter(t => t[0] >= i0 && t[0] < i1 && t[1] >= j0 && t[1] < j1);   // the tree points of the 29.11 plan

  // ---------- what the cut A-A goes through (metres: x along the cut from the west edge, z over the datum) ----------
  function cutData() {
    const { i0, i1, jc } = PIECE, C = { solid: [], hard: [], found: [], prof: [], pave: [], derb: [], life: [], later: [] }; let zmin = Infinity;
    for (let i = i0; i < i1; i++) {
      const k = kd(i, jc), h = hid(i, jc), xa = (i - i0) * CM, xb = xa + CM, L = lev(i, jc) - DAT, nl = di => { const v = lev(i + di, jc); return v === null ? L : Math.min(L, v - DAT) }; zmin = Math.min(zmin, L);
      if (k === 'h') {
        const n = fl(i, jc); for (let q = 1; q <= n; q++) C.solid.push([xa, L + q * FH - SLAB, xb, L + q * FH]);
        C.solid.push([xa, L - .12, xb, L]); C.hard.push([xa, L - .32, xb, L - .12]); C.prof.push([xa, xb, L - .32, 0]);
        for (const [di, xw] of [[-1, xa], [1, xb - WT]]) { const wk = wallKind(i, jc, di, 0); if (!wk) continue;
          for (const [za, zb] of pieces(i, jc, di, 0, wk)) C.solid.push([xw, L + za, xw + WT, L + zb]);
          if (wk !== 'step') C.found.push([xw + WT / 2, L, nl(di), 0]) }
        if (fm(i, jc) > n) C.later.push([xa, xb, L + n * FH + PAR, L + fm(i, jc) * FH, h]);
        for (let q = 0; q < n; q++) if ((i + q) % 3 === 0) C.life.push({ t: 'person', kind: ['young', 'woman', 'old'][(i + 2 * q) % 3], x: xa + 1.7, z: L + q * FH, flip: (i + q) % 2 ? 1 : -1, inside: true });
      } else if (isYard(i, jc)) {
        C.prof.push([xa, xb, L - .06, 1]); C.pave.push([xa, L - .06, xb, L]);
        for (const [di, xw] of [[-1, xa], [1, xb - WT]]) if (hid(i + di, jc) !== h) { C.solid.push([xw, L, xw + WT, L + YARDH]); C.found.push([xw + WT / 2, L, nl(di), 1]) }
        if (k === 'l' && fm(i, jc) > 0) C.later.push([xa, xb, L, L + fm(i, jc) * FH, h]);
        const lf = yardLife(i, jc);
        if (lf === 'tree') C.life.push({ t: 'tree', x: xa + CM / 2, z: L, h: 3.3, r: 1.3, seed: i * 31 + jc });
        else if (lf === 'laundry') C.life.push({ t: 'laundry', xa: xa + WT + .1, xb: xb - WT - .1, z: L });
        else if (lf === 'person') C.life.push({ t: 'person', kind: 'woman', x: xa + 1.5, z: L, flip: 1 });
        else C.life.push({ t: 'pots', x: xa + 1.1, z: L, seed: i * 13 + jc });
      } else {
        const dp = k === 'd' ? .2 : .1; C.prof.push([xa, xb, L - dp, 1]);
        if (k === 'd') { C.derb.push([xa, xb, L]);
          if (sabAt(i, jc)) C.solid.push([xa, L + FH, xb, L + FH + SLAB], [xa, L + FH + 2.75 - SLAB, xb, L + FH + 2.75]);
          else C.life.push({ t: 'person', kind: 'woman', x: xa + 1.15, z: L, flip: 1 }, { t: 'person', kind: 'child', x: xa + 2.05, z: L, flip: 1 }, { t: 'person', kind: 'old', x: xb - .95, z: L, flip: -1 }) }
      }
    }
    C.zB = zmin - 2.2; C.W = (i1 - i0) * CM; return C;
  }
  // the cut as drawing: M takes (x, z) to the sheet, so the same cut serves the section and the front face of the axonometric
  function cutSvg(C, M) {
    const R = (cls, r) => path(cls, [M(r[0], r[1]), M(r[2], r[1]), M(r[2], r[3]), M(r[0], r[3])]), o = [], top = [];
    for (const [xa, xb, z] of C.prof) top.push([xa, z], [xb, z]);
    o.push(path('earth', top.concat([[C.W, C.zB], [0, C.zB]]).map(p => M(p[0], p[1]))));
    o.push(path('l s t', [[0, top[0][1]], [0, C.zB], [C.W, C.zB], [C.W, top[top.length - 1][1]]].map(p => M(p[0], p[1])), false));
    for (const r of C.hard) o.push(R('hard', r));
    for (const [xa, xb, L] of C.derb) o.push(R('exc', [xa, L - .2, xb, L]));
    for (const r of C.pave) o.push(R('pave', r));
    for (const [xc, L, base, yard] of C.found) { const d = yard ? .6 : .9, w = yard ? .5 : .7;      // every wall goes down to its footing, below the lower ground of its two sides
      o.push(R('cut', [xc - WT / 2, base - d, xc + WT / 2, L]), R('cut', [xc - w / 2, base - d - .28, xc + w / 2, base - d])) }
    for (const r of C.solid) o.push(R('cut', r));
    return o.join('');
  }
  // the ground line of the cut: heavy where the ground is open (alleys, yards), nothing under the rooms (their slab is the solid)
  function groundLine(C, M) {
    let d = ''; const { i0, jc } = PIECE; let last = null;
    for (const [xa, xb, z, out] of C.prof) { if (!out) { last = null; continue } const i = i0 + Math.round(xa / CM), L = lev(i, jc) - DAT, a = M(xa, L), b = M(xb, L);
      if (last !== null && Math.abs(last - L) > 1e-6) { const c = M(xa, last); d += `M${f(c[0])},${f(c[1])}L${f(a[0])},${f(a[1])}` }
      d += `M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}`; last = L }
    return `<path class="l h" d="${d}"/>`;
  }
  function laundry(xa, xb, z, M) {                                                               // a line between two walls with the washing on it
    const a = M(xa, z + 2.05), b = M(xb, z + 2.05), n = Math.max(2, Math.floor((xb - xa) / .75)), o = [`<path class="l t" d="M${f(a[0])},${f(a[1])}Q${f((a[0] + b[0]) / 2)},${f((a[1] + b[1]) / 2 + .5)} ${f(b[0])},${f(b[1])}"/>`];
    for (let k = 0; k < n; k++) { const x = xa + .35 + k * (xb - xa - .7) / n, w = .34 + (k % 3) * .1, hh = .5 + (k * 7 % 4) * .14, t = (x + w / 2 - xa) / (xb - xa), sag = 4 * t * (1 - t) * .25 / K;
      o.push(path('pf', [M(x, z + 2.05 - sag), M(x + w, z + 2.05 - sag), M(x + w, z + 2.05 - sag - hh), M(x, z + 2.05 - sag - hh)])) }
    return o.join('');
  }
  function pots(X, Y, s, seed) { const rn = rnd(seed), o = [];                                   // two plants in pots beside a wall
    for (let k = 0; k < 2; k++) { const x = X + k * .75 * s, w = .2 * s, hh = .28 * s, r = (.26 + rn() * .1); o.push(`<path class="pf" d="M${f(x - w)},${f(Y - hh)}L${f(x + w)},${f(Y - hh)}L${f(x + w * .7)},${f(Y)}L${f(x - w * .7)},${f(Y)}Z"/>`, tree(x, Y - hh, s, .55 + r, r, seed + k * 5)) }
    return o.join('');
  }

  // ====================================================== PLAN: the ground floor ======================================================
  function plan(ox, oy) {
    const { i0, i1, j0, j1, jc } = PIECE, W = (i1 - i0) * CM, Hh = (j1 - j0) * CM, o = [], lab = [];
    const X = x => ox + x * K, Y = y => oy + (Hh - y) * K, cx = i => (i - i0) * CM, cy = j => (j - j0) * CM;
    const R = (cls, xa, ya, xb, yb) => `<path class="${cls}" d="M${f(X(xa))},${f(Y(ya))}H${f(X(xb))}V${f(Y(yb))}H${f(X(xa))}Z"/>`;
    const ringPath = (cls, cells) => { const rs = rings(cells.map(([i, j]) => [cx(i), cy(j), cx(i) + CM, cy(j) + CM])); return rs.length ? `<path class="${cls}" d="${rs.map(r => pd(r.map(p => [X(p[0]), Y(p[1])]))).join('')}"/>` : '' };
    const all = []; for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) all.push([i, j]);
    o.push(R('pap', 0, 0, W, Hh));
    o.push(ringPath('room', all.filter(q => isRoom(...q))), ringPath('gard', all.filter(q => kd(...q) === 'g')), ringPath('exc', all.filter(q => kd(...q) === 'd')));
    // the walls: each house its own, 25 cm; open between the rooms of one house
    const walls = [], thin = [];
    const stripOf = (i, j, di, dj, gaps) => { const xa = cx(i), ya = cy(j); let segs = [[0, CM]];
      for (const [a, b] of gaps) segs = segs.flatMap(([s, e]) => b <= s || a >= e ? [[s, e]] : [[s, a], [b, e]].filter(q => q[1] - q[0] > 1e-6));
      for (const [s, e] of segs) walls.push(di ? [di > 0 ? xa + CM - WT : xa, ya + s, di > 0 ? xa + CM : xa + WT, ya + e] : [xa + s, dj > 0 ? ya + CM - WT : ya, xa + e, dj > 0 ? ya + CM : ya + WT]) };
    const gapBox = (i, j, di, dj, a, b) => { const xa = cx(i), ya = cy(j); return di ? [di > 0 ? xa + CM - WT : xa, ya + a, di > 0 ? xa + CM : xa + WT, ya + b] : [xa + a, dj > 0 ? ya + CM - WT : ya, xa + b, dj > 0 ? ya + CM : ya + WT] };
    const doorSym = (i, j, di, dj, a, b) => { const g = gapBox(i, j, di, dj, a, b); let H, E, J;                // hinge, end of the open leaf, the other jamb
      if (di) { const xw = di > 0 ? g[0] : g[2]; H = [xw, g[1]]; J = [xw, g[3]]; E = [xw - di * (b - a), g[1]] } else { const yw = dj > 0 ? g[1] : g[3]; H = [g[0], yw]; J = [g[2], yw]; E = [g[0], yw - dj * (b - a)] }
      const h = [X(H[0]), Y(H[1])], e = [X(E[0]), Y(E[1])], jj = [X(J[0]), Y(J[1])], sw = (e[0] - h[0]) * (jj[1] - h[1]) - (e[1] - h[1]) * (jj[0] - h[0]) > 0 ? 1 : 0, r = (b - a) * K;
      return `<path class="l t" d="M${f(h[0])},${f(h[1])}L${f(e[0])},${f(e[1])}A${f(r)},${f(r)} 0 0 ${sw} ${f(jj[0])},${f(jj[1])}"/>` };
    for (const [i, j] of all) {
      const h = hid(i, j);
      if (isRoom(i, j)) for (const [di, dj] of NB) { const wk = wallKind(i, j, di, dj); if (!wk || wk === 'step') continue; const op = openings(i, j, di, dj, wk), gaps = [];
        if (op.door) { gaps.push(op.door); thin.push(doorSym(i, j, di, dj, ...op.door)) }
        if (op.shop) { gaps.push(op.shop); const g = gapBox(i, j, di, dj, ...op.shop); thin.push(di ? `<path class="l t d" d="M${f(X(di > 0 ? g[2] : g[0]))},${f(Y(g[1]))}V${f(Y(g[3]))}"/>` : `<path class="l t d" d="M${f(X(g[0]))},${f(Y(dj > 0 ? g[3] : g[1]))}H${f(X(g[2]))}"/>`) }
        if (op.win) { gaps.push(op.win); const g = gapBox(i, j, di, dj, ...op.win); thin.push(R('l t', g[0], g[1], g[2], g[3]), di ? `<path class="l t" d="M${f(X((g[0] + g[2]) / 2))},${f(Y(g[1]))}V${f(Y(g[3]))}"/>` : `<path class="l t" d="M${f(X(g[0]))},${f(Y((g[1] + g[3]) / 2))}H${f(X(g[2]))}"/>`) }
        stripOf(i, j, di, dj, gaps) }
      else if (isYard(i, j)) for (const [di, dj] of NB) { if (hid(i + di, j + dj) === h) continue; const dr = isDoor(i, j, di, dj); if (dr) thin.push(doorSym(i, j, di, dj, 1.55, 2.45)); stripOf(i, j, di, dj, dr ? [[1.55, 2.45]] : []) }
    }
    o.push(`<path class="cut" d="${walls.map(r => `M${f(X(r[0]))},${f(Y(r[1]))}H${f(X(r[2]))}V${f(Y(r[3]))}H${f(X(r[0]))}Z`).join('')}"/>`, thin.join(''));
    // over the cut plane: the sabats; rooms for later in the yards
    for (const [i, j] of all) {
      const xa = cx(i), ya = cy(j);
      if (kd(i, j) === 'd' && sabAt(i, j)) o.push(`<path class="l t d ox" d="M${f(X(xa))},${f(Y(ya))}H${f(X(xa + CM))}V${f(Y(ya + CM))}H${f(X(xa))}ZM${f(X(xa))},${f(Y(ya))}L${f(X(xa + CM))},${f(Y(ya + CM))}M${f(X(xa + CM))},${f(Y(ya))}L${f(X(xa))},${f(Y(ya + CM))}"/>`);
      if (kd(i, j) === 'l') o.push(R('l t s d', xa + .6, ya + .6, xa + CM - .6, ya + CM - .6));
    }
    // the yards: a tree, the washing line, pots
    for (const [i, j] of all) if (isYard(i, j)) { const xa = cx(i), ya = cy(j), lf = yardLife(i, j);
      if (lf === 'tree') o.push(treePlan(X(xa + CM / 2), Y(ya + CM / 2), K, 1.3, i * 31 + j));
      else if (lf === 'laundry') { let d = `M${f(X(xa + WT))},${f(Y(ya + 2.6))}H${f(X(xa + CM - WT))}`; for (let k = 0; k < 4; k++) d += `M${f(X(xa + .8 + k * .8))},${f(Y(ya + 2.6) - .35)}v.7`; o.push(`<path class="l t" d="${d}"/>`) }
      else if (lf === 'pots') o.push(treePlan(X(xa + .75), Y(ya + .8), K, .33, i * 13 + j), treePlan(X(xa + 1.5), Y(ya + .7), K, .27, i * 17 + j)) }
    for (const t of treesIn(i0, i1, j0, j1)) o.push(treePlan(X((t[0] - i0) * CM), Y((t[1] - j0) * CM), K, t[2], Math.round(t[0] * 97 + t[1] * 131)));
    // every house says how many households it holds
    const byH = new Map(); for (const q of all) if (isRoom(...q)) { const h = hid(...q); if (!byH.has(h)) byH.set(h, []); byH.get(h).push(q) }
    for (const [h, cells] of byH) { const mi = cells.reduce((s, q) => s + q[0], 0) / cells.length, mj = cells.reduce((s, q) => s + q[1], 0) / cells.length;
      const [i, j] = cells.slice().sort((a, b) => Math.hypot(a[0] - mi, a[1] - mj) - Math.hypot(b[0] - mi, b[1] - mj))[0], n = D.houses[h] ? D.houses[h][0] : 0, x = X(cx(i) + CM / 2), y = Y(cy(j) + CM / 2);
      lab.push(text('tx b', x, y + .4, n, 3.4, 'middle'), text('tx s', x, y + 2.5, n === 1 ? T('أسرة', 'household', 'משק בית') : T('أسر', 'households', 'משקי בית'), 1.35, 'middle')) }
    for (const [i, j] of all) if (isRoom(i, j) && 'sw'.includes(use(i, j))) { lab.push(text('tx s', X(cx(i) + CM / 2), Y(cy(j) + CM / 2) - 3.6, use(i, j) === 's' ? T('دكان', 'SHOP', 'חנות') : T('ورشة', 'WORKSHOP', 'סדנה'), 1.35, 'middle')) }
    o.push(lab.join(''));
    // A-A: two arrows and the letter, no line across (her note)
    const ym = Y(cy(jc) + CM / 2);
    for (const [x, sg] of [[X(0) - 2, -1], [X(W) + 2, 1]]) o.push(`<path class="l m" d="M${f(x)},${f(ym)}h${f(sg * 5)}"/><path class="l m" d="M${f(x + sg * 5)},${f(ym)}v-5.2"/><path class="ink" d="M${f(x + sg * 5)},${f(ym - 7.4)}l-1,2.4h2z"/>`, text('tx b', x + sg * 8, ym + 1.1, 'A', 3.4, 'middle'));
    return { svg: o.join(''), X, Y, cx, cy, W, Hh };
  }

  // ====================================================== SECTION A-A, looking north ======================================================
  function section(ox, oz, C) {
    const { i0, i1, j0, j1, jc } = PIECE, o = [], X = x => ox + x * K, Z = z => oz - z * K, M = (x, z) => [X(x), Z(z)], cx = i => (i - i0) * CM, L = (i, j) => lev(i, j) - DAT;
    const R = (cls, xa, za, xb, zb) => `<path class="${cls}" d="M${f(X(xa))},${f(Z(za))}H${f(X(xb))}V${f(Z(zb))}H${f(X(xa))}Z"/>`;
    const win = (cls, xm, z) => R(cls, xm - .6, z + 1.0, xm + .6, z + 2.2) + `<path class="l t${cls.includes('far') ? ' s' : ''}" d="M${f(X(xm))},${f(Z(z + 1.0))}V${f(Z(z + 2.2))}"/>`;
    // what stands behind the cut, far to near: each house one figure, thinner with distance
    for (let j = j1 - 1; j > jc; j--) {
      const far = j - jc > 2 ? ' far' : ''; let run = null; const flush = () => { if (run) { o.push(path('el' + far, skyline(run.c).map(p => M(p[0], p[1])))); run = null } };
      for (const t of treesIn(i0, i1, j, j + 1)) o.push(tree(X((t[0] - i0) * CM), Z(L(Math.floor(t[0]), j)), K, 2 + t[2] * 1.9, t[2], Math.round(t[0] * 97 + t[1] * 131)));
      for (let i = i0; i < i1; i++) if (isYard(i, j) && yardLife(i, j) === 'tree') o.push(tree(X(cx(i) + CM / 2), Z(L(i, j)), K, 3.3, 1.3, i * 31 + j));
      for (let i = i0; i < i1; i++) { const h = hid(i, j), xa = cx(i);
        const key = isRoom(i, j) ? 'r' + h : isYard(i, j) && hid(i, j - 1) !== h ? 'y' + h : null;
        if (!key) { flush(); if (kd(i, j) === 'd' && sabAt(i, j)) o.push(R('exf', xa, L(i, j) + FH, xa + CM, L(i, j) + FH + 2.75)); continue }
        const c = [xa, xa + CM, L(i, j), L(i, j) + (key[0] === 'r' ? fl(i, j) * FH + PAR : YARDH)];
        if (run && run.key === key) run.c.push(c); else { flush(); run = { key, c: [c] } } }
      flush();
      for (let i = i0; i < i1; i++) if (isRoom(i, j) && isYard(i, j - 1) && hid(i, j - 1) === hid(i, j)) for (let q = 0; q < fl(i, j); q++) o.push(win('win' + far, cx(i) + CM / 2, L(i, j) + q * FH));
    }
    // the row the cut goes through: its far walls, then the life in it
    const merged = (cls, colOf) => { let run = null; const flush = () => { if (run) { o.push(path(cls, skyline(run.c).map(p => M(p[0], p[1])))); run = null } };
      for (let i = i0; i < i1; i++) { const c = colOf(i); if (!c) { flush(); continue } if (run && run.h === hid(i, jc)) run.c.push(c); else { flush(); run = { h: hid(i, jc), c: [c] } } } flush() };
    const farPar = i => { const nN = [i, jc + 1], h = hid(i, jc), tq = L(i, jc) + fl(i, jc) * FH, nt = isRoom(...nN) ? L(...nN) + fl(...nN) * FH : -Infinity;      // the far parapet, unless something higher (or the same roof of the same house) stands there
      return !(nt > tq + 1e-6 || (isRoom(...nN) && hid(...nN) === h && Math.abs(nt - tq) < 1e-6)) };
    merged('room', i => isRoom(i, jc) ? [cx(i), cx(i) + CM, L(i, jc), L(i, jc) + fl(i, jc) * FH] : null);
    merged('el', i => isRoom(i, jc) && farPar(i) ? [cx(i), cx(i) + CM, L(i, jc) + fl(i, jc) * FH, L(i, jc) + fl(i, jc) * FH + PAR] : null);
    merged('el', i => isYard(i, jc) && hid(i, jc + 1) !== hid(i, jc) ? [cx(i), cx(i) + CM, L(i, jc), L(i, jc) + YARDH] : null);
    for (let i = i0; i < i1; i++) { const h = hid(i, jc), xa = cx(i), xb = xa + CM, Lq = L(i, jc), nN = [i, jc + 1];
      if (isRoom(i, jc)) { const n = fl(i, jc);
        if (isYard(...nN) && hid(...nN) === h) for (let q = 0; q < n; q++) o.push(win('win', xa + CM / 2, Lq + q * FH));
      }
      else if (kd(i, jc) === 'd' && sabAt(i, jc)) o.push(R('exf', xa, Lq + FH, xb, Lq + FH + 2.75)) }
    for (const lf of C.life) { if (lf.t === 'person') o.push(person(lf.kind, X(lf.x), Z(lf.z), K, lf.flip)); else if (lf.t === 'laundry') o.push(laundry(lf.xa, lf.xb, lf.z, M)); else if (lf.t === 'pots') o.push(pots(X(lf.x), Z(lf.z), K, lf.seed)) }
    for (const [xa, xb, za, zb] of C.later) o.push(R('l s d', xa, za, xb, zb));
    o.push(cutSvg(C, M));
    for (const lf of C.life) if (lf.t === 'tree') o.push(roots(X(lf.x), Z(lf.z), K, lf.r, lf.seed), tree(X(lf.x), Z(lf.z), K, lf.h, lf.r, lf.seed));
    o.push(groundLine(C, M));
    // levels, the derb's width, the sabat
    const zs = [0, 3, 6, 9, 12]; for (const z of zs) o.push(`<path class="l t" d="M${f(ox - 2.6)},${f(Z(z))}h2"/>`, text('tx s', ox - 3.4, Z(z) + .6, (z ? '+' : '±') + z.toFixed(2), 1.7, 'end'));
    const low = Math.min(...C.prof.map(p => lev(i0 + Math.round(p[0] / CM), jc) - DAT)); if (low < -1e-6) o.push(`<path class="l t" d="M${f(ox - 2.6)},${f(Z(low))}h2"/>`, text('tx s', ox - 3.4, Z(low) + 2.3, '−' + (-low).toFixed(2), 1.7, 'end'));
    const d0 = C.derb[0]; if (d0) { const y = Z(d0[2] - 1.5); o.push(`<path class="l t ox2" d="M${f(X(d0[0]))},${f(y)}H${f(X(d0[1]))}M${f(X(d0[0]))},${f(y - .9)}v1.8M${f(X(d0[1]))},${f(y - .9)}v1.8"/>`, strip((X(d0[0]) + X(d0[1])) / 2, y + 3.4, T('الدرب · 4.00 م', 'THE DERB · 4.00 m', 'הדרב · 4.00 מ׳'), 2.3, 'mid')) }
    return { svg: o.join(''), X, Z };
  }

  // ====================================================== AXONOMETRIC, cut along A-A ======================================================
  function axo(ox, oy, C) {
    const { i0, i1, j0, j1, jc } = PIECE, W = (i1 - i0) * CM, Hh = (j1 - j0) * CM, yc = (jc - j0 + .5) * CM, o = [], items = [], faces = [];
    const P = (x, y, z) => [ox + (x + y) / R2 * K, oy - ((-x + y) / R2 * SE + z * CE) * K], depth = b => ((b[0] + b[1]) / 2 - (b[2] + b[3]) / 2) / R2 * CE + (b[4] + b[5]) / 2 * SE;
    const inW = (i, j) => i >= i0 && i < i1 && j >= jc && j < j1, rc = (i, j) => { const xa = (i - i0) * CM; return [xa, Math.max((j - j0) * CM, yc), xa + CM, (j - j0 + 1) * CM] };
    const L = (i, j) => lev(i, j) - DAT, room = (i, j) => inW(i, j) && isRoom(i, j), top = (i, j) => L(i, j) + fl(i, j) * FH;
    const quadZ = (cls, r, z) => path(cls, [P(r[0], r[1], z), P(r[2], r[1], z), P(r[2], r[3], z), P(r[0], r[3], z)]);
    const ln = (cls, a, b) => `<path class="${cls}" d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}"/>`;
    const cells = []; for (let j = jc; j < j1; j++) for (let i = i0; i < i1; i++) cells.push([i, j]);
    // the ground of the block: shared ground by kind; the derb is the one exception
    const byLev = (pred) => { const m = new Map(); for (const q of cells) if (pred(...q)) { const z = L(...q); if (!m.has(z)) m.set(z, []); m.get(z).push(rc(...q)) } return m };
    const ground = (cls, pred) => { for (const [z, rs] of byLev(pred)) o.push(`<path class="${cls}" d="${rings(rs).map(r => pd(r.map(p => P(p[0], p[1], z)))).join('')}"/>`) };
    ground('fg', (i, j) => 'aq'.includes(kd(i, j))); ground('gard', (i, j) => kd(i, j) === 'g'); ground('fy', (i, j) => isYard(i, j)); ground('exf', (i, j) => kd(i, j) === 'd');
    // ---- the faces: one rectangle a room side, kept apart only for the order of drawing; lines only on real edges ----
    for (const [i, j] of cells) {
      const [xa, ya, xb, yb] = rc(i, j), h = hid(i, j), Lq = L(i, j), sides = [[1, 0, 'E'], [0, -1, 'S'], [-1, 0, 'W'], [0, 1, 'N']];
      const face = (di, dj, sd, za, zb, more) => faces.push(Object.assign({ pl: di ? 'x' : 'y', c: di ? (di > 0 ? xb : xa) : (dj > 0 ? yb : ya), t0: di ? ya : xa, t1: di ? yb : xb, za, zb, h, sd, i, j, di, dj }, more));
      if (isRoom(i, j)) {
        const tq = top(i, j), n = fl(i, j);
        for (const [di, dj, sd] of sides) {
          if (sd === 'S' && j === jc) continue;                                                  // the cut
          const ni = i + di, nj = j + dj, front = sd === 'E' || sd === 'S'; let za, wk = null;
          if (!inW(ni, nj)) za = Lq;                                                             // the edge of the piece: a plain wall
          else if (isRoom(ni, nj)) { const nt = top(ni, nj); if (nt >= tq - 1e-6) continue; za = Math.max(Lq, nt) }
          else { za = L(ni, nj); wk = wallKind(i, j, di, dj) }
          face(di, dj, sd, za, tq + PAR, { front, cls: front ? (sd === 'E' ? 'fe' : 'fs') : 'fb', wk, half: j === jc && !!di, Lq, n });
        }
        // the roof and the inside of its parapet, where nothing higher stands against it
        const re = [], grow = [xa, ya, xb, yb]; for (const [di, dj, sd] of sides) { const ni = i + di, nj = j + dj, same = room(ni, nj) && hid(ni, nj) === h && Math.abs(top(ni, nj) - tq) < 1e-6; if (same) { grow[di ? (di > 0 ? 2 : 0) : (dj > 0 ? 3 : 1)] += (di + dj) * HAIR; continue }
          const a = di ? [di > 0 ? xb : xa, ya] : [xa, dj > 0 ? yb : ya], b = di ? [di > 0 ? xb : xa, yb] : [xb, dj > 0 ? yb : ya]; re.push(ln('l', P(a[0], a[1], tq), P(b[0], b[1], tq)));
          if ((sd === 'N' || sd === 'W') && !(room(ni, nj) && top(ni, nj) > tq + 1e-6)) face(di, dj, sd, tq, tq + PAR, { front: true, cls: sd === 'N' ? 'fs' : 'fe', par: true }) }
        items.push({ b: [xa, xb, ya, yb, tq, tq], svg: quadZ('fr', grow, tq) + re.join('') });
        // the floors: seen through the cut in the row of A-A, a veil elsewhere
        for (let q = 0; q < n; q++) { const z = Lq + q * FH, cutRow = j === jc; if (!q && !cutRow) continue;
          items.push({ b: [xa, xb, ya, yb, z, z], svg: quadZ(cutRow ? 'fi' : 'fsl', [xa, ya, xb, yb], z) });
          if (cutRow) { const wW = wallKind(i, j, -1, 0), wN = wallKind(i, j, 0, 1), zt = z + FH - SLAB;
            if (wW && !(wW === 'step' && fl(i - 1, j) > q)) items.push({ b: [xa, xa, ya, yb, z, zt], svg: path('fiw', [P(xa, ya, z), P(xa, yb, z), P(xa, yb, zt), P(xa, ya, zt)]) });
            if (wN && !(wN === 'step' && fl(i, j + 1) > q)) items.push({ b: [xa, xb, yb, yb, z, zt], svg: path('fiw', [P(xa, yb, z), P(xb, yb, z), P(xb, yb, zt), P(xa, yb, zt)]) + ln('l t s', P(xa, yb, z), P(xb, yb, z)) }) } }
      } else if (isYard(i, j)) {
        for (const [di, dj, sd] of sides) { const ni = i + di, nj = j + dj; if (sd === 'S' && j === jc) continue;
          if (inW(ni, nj) && (hid(ni, nj) === h || isRoom(ni, nj) || (isYard(ni, nj) && hid(ni, nj) < h))) continue;   // open to its own house · a room's wall stands there · the neighbour's yard wall is drawn once
          face(di, dj, sd, Lq, Lq + YARDH, { front: true, cls: di ? 'fe' : 'fs', yard: true }) }
        const lf = yardLife(i, j);
        if (j > jc && lf === 'tree') items.push({ b: [xa + 1.8, xa + 2.2, ya + 1.8, ya + 2.2, Lq, Lq + 3.3], svg: tree(...P(xa + CM / 2, ya + CM / 2, Lq), K * CE, 3.3, 1.3, i * 31 + j, K * .92) });
        if (j > jc && lf === 'laundry') { const yy = ya + 2.4, MM = (x, z) => P(x, yy, z); items.push({ b: [xa + .3, xb - .3, yy - .05, yy + .05, Lq, Lq + 2.1], svg: laundry(xa + WT + .1, xb - WT - .1, Lq, MM) }) }
      } else if (kd(i, j) === 'd' && sabAt(i, j)) {                                              // the sabat: a room over the derb, the exception goes up with it
        const za = Lq + FH, zb = za + 2.75;
        for (const [di, dj, sd] of sides) { const ni = i + di, nj = j + dj; if (sd === 'S' && j === jc) continue; if (room(ni, nj) && top(ni, nj) >= zb - 1e-6) continue;
          const front = sd === 'E' || sd === 'S'; face(di, dj, sd, room(ni, nj) ? Math.max(za, top(ni, nj)) : za, zb, { front, cls: front ? 'exf' : 'fb', sab: true }) }
        items.push({ b: [xa, xb, ya, yb, zb, zb], svg: quadZ('exf', [xa, ya, xb, yb], zb) });
      }
    }
    // real edges of a face: its top and foot always; its ends only where the same house does not go on in the same wall
    const fk = (fc, t) => fc.pl + '|' + fc.c.toFixed(2) + '|' + fc.h + '|' + (fc.front ? 1 : 0) + '|' + t.toFixed(2), startAt = new Map(), endAt = new Map();
    for (const fc of faces) { startAt.set(fk(fc, fc.t0), fc); endAt.set(fk(fc, fc.t1), fc) }
    for (const fc of faces) {
      const p3 = (t, z) => fc.pl === 'x' ? P(fc.c, t, z) : P(t, fc.c, z), lc = fc.front ? 'l' : 'l t s bk', e0 = endAt.has(fk(fc, fc.t0)) ? HAIR : 0, e1 = startAt.has(fk(fc, fc.t1)) ? HAIR : 0;
      const parts = [path(fc.cls + (fc.front ? '' : ' bk'), [p3(fc.t0 - e0, fc.za), p3(fc.t1 + e1, fc.za), p3(fc.t1 + e1, fc.zb), p3(fc.t0 - e0, fc.zb)])];
      parts.push(ln(lc, p3(fc.t0, fc.zb), p3(fc.t1, fc.zb)), ln(lc, p3(fc.t0, fc.za), p3(fc.t1, fc.za)));
      for (const [t, nb] of [[fc.t0, endAt.get(fk(fc, fc.t0))], [fc.t1, startAt.get(fk(fc, fc.t1))]]) {
        const a = nb ? Math.max(fc.za, nb.za) : 1, b = nb ? Math.min(fc.zb, nb.zb) : 0;
        if (!nb || b <= a + 1e-6) parts.push(ln(lc, p3(t, fc.za), p3(t, fc.zb)));
        else { if (a > fc.za + 1e-6) parts.push(ln(lc, p3(t, fc.za), p3(t, a))); if (b < fc.zb - 1e-6) parts.push(ln(lc, p3(t, b), p3(t, fc.zb))) }
      }
      if (fc.front && fc.wk && !fc.half) {                                                       // openings, by rule
        const op = openings(fc.i, fc.j, fc.di, fc.dj, fc.wk), qd = (u0, u1, z0, z1) => [p3(fc.t0 + u0, z0), p3(fc.t0 + u1, z0), p3(fc.t0 + u1, z1), p3(fc.t0 + u0, z1)], Lq = fc.Lq;
        if (op.door) parts.push(path('op', qd(op.door[0], op.door[1], Lq, Lq + 2.1)));
        if (op.shop) parts.push(path('op', qd(op.shop[0], op.shop[1], Lq, Lq + 2.4)), ln('l t', p3(fc.t0 + op.shop[0] - .2, Lq + 2.8), p3(fc.t0 + op.shop[1] + .2, Lq + 2.8)));
        if (op.win) for (let q = 0; q < fc.n; q++) parts.push(path('op', qd(op.win[0], op.win[1], Lq + q * FH + 1.0, Lq + q * FH + 2.2)), ln('l t', p3(fc.t0 + 2, Lq + q * FH + 1.0), p3(fc.t0 + 2, Lq + q * FH + 2.2)));
        if (op.small) for (let q = op.f0; q < fc.n; q++) parts.push(path('op', qd(op.small[0], op.small[1], Lq + q * FH + 1.5, Lq + q * FH + 2.1)));
      }
      items.push({ b: fc.pl === 'x' ? [fc.c, fc.c, fc.t0, fc.t1, fc.za, fc.zb] : [fc.t0, fc.t1, fc.c, fc.c, fc.za, fc.zb], svg: parts.join('') });
    }
    // people: in the derb and behind the cut, each checked (open ground under the feet, half a metre from every wall, nothing built overhead)
    const stand = (kind, x, y, z, flip) => items.push({ b: [x - .22, x + .22, y - .22, y + .22, z, z + 1.8], svg: person(kind, ...P(x, y, z), K * CE, flip) });
    for (const [i, j] of cells) if (j > jc && kd(i, j) === 'd' && !sabAt(i, j) && (i * 5 + j * 11) % 5 === 0) { const [xa, ya] = rc(i, j), kinds = ['woman', 'old', 'young', 'child']; stand(kinds[(i + j) % 4], xa + 1.7, ya + 2.1, L(i, j), (i + j) % 2 ? 1 : -1); if ((i + j) % 4 === 0) stand('child', xa + 2.5, ya + 1.6, L(i, j), 1) }
    for (const lf of C.life) if (lf.t === 'person') stand(lf.kind, lf.x, yc + (lf.inside ? 1.1 : .9), lf.z, lf.flip);
    for (const t of treesIn(i0, i1, jc + .5, j1)) { const x = (t[0] - i0) * CM, y = (t[1] - j0) * CM, z = L(Math.floor(t[0]), Math.floor(t[1])), hh = 2 + t[2] * 1.9; items.push({ b: [x - .25, x + .25, y - .25, y + .25, z, z + hh], svg: tree(...P(x, y, z), K * CE, hh, t[2], Math.round(t[0] * 97 + t[1] * 131), K * .92) }) }
    // ---- the order: A is behind B when it lies wholly west of it, or wholly north, or wholly below (the eye is south-east and above) ----
    const n = items.length, E = 1e-6, out = Array.from({ length: n }, () => []), deg = new Array(n).fill(0), behind = (a, b) => a[1] <= b[0] + E || a[2] >= b[3] - E || a[5] <= b[4] + E;
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const ab = behind(items[a].b, items[b].b), ba = behind(items[b].b, items[a].b); if (ab && !ba) { out[a].push(b); deg[b]++ } else if (ba && !ab) { out[b].push(a); deg[a]++ } }
    const dep = items.map(it => depth(it.b)), done = new Array(n).fill(false); let left = n, broken = 0;
    while (left) { let pick = -1; for (let k = 0; k < n; k++) if (!done[k] && deg[k] === 0 && (pick < 0 || dep[k] < dep[pick])) pick = k;
      if (pick < 0) { broken++; for (let k = 0; k < n; k++) if (!done[k] && (pick < 0 || dep[k] < dep[pick])) pick = k }
      done[pick] = true; left--; o.push(items[pick].svg); for (const b of out[pick]) deg[b]-- }
    // rooms for later: dashed, over the roofs and in the yards that become rooms
    const lat = []; for (const [i, j] of cells) { const [xa, ya, xb, yb] = rc(i, j), Lq = L(i, j); let za = null, zb = Lq + fm(i, j) * FH;
      if (isRoom(i, j) && fm(i, j) > fl(i, j)) za = top(i, j) + PAR; else if (kd(i, j) === 'l' && hid(i, j) && fm(i, j) > 0) za = Lq; if (za === null) continue; lat.push({ i, j, xa, ya, xb, yb, za, zb, h: hid(i, j) }) }
    const latAt = new Map(lat.map(q => [q.i + ',' + q.j, q])); let ld = '';
    const sgm = (a, b) => { ld += `M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}` };
    for (const q of lat) { const nbr = (di, dj) => { const m = latAt.get((q.i + di) + ',' + (q.j + dj)); return m && m.h === q.h && Math.abs(m.zb - q.zb) < 1e-6 ? m : null }, e = nbr(1, 0), s = nbr(0, -1), w = nbr(-1, 0), nn = nbr(0, 1);
      if (!s) sgm(P(q.xa, q.ya, q.zb), P(q.xb, q.ya, q.zb)); if (!e) sgm(P(q.xb, q.ya, q.zb), P(q.xb, q.yb, q.zb)); if (!nn) sgm(P(q.xb, q.yb, q.zb), P(q.xa, q.yb, q.zb)); if (!w) sgm(P(q.xa, q.yb, q.zb), P(q.xa, q.ya, q.zb));
      if (!s && !e) sgm(P(q.xb, q.ya, q.za), P(q.xb, q.ya, q.zb)); if (!s && !w) sgm(P(q.xa, q.ya, q.za), P(q.xa, q.ya, q.zb)); if (!nn && !e) sgm(P(q.xb, q.yb, q.za), P(q.xb, q.yb, q.zb)) }
    if (ld) o.push(`<path class="l s d" d="${ld}"/>`);
    // ---- the front of the block is the section itself: earth, foundations, slabs and walls in the plane of A-A; the east side of the earth ----
    const M = (x, z) => P(x, yc, z), east = []; for (let j = jc; j < j1; j++) { const [, ya, , yb] = rc(i1 - 1, j), z = L(i1 - 1, j) - (isRoom(i1 - 1, j) ? .32 : isYard(i1 - 1, j) ? .06 : .1); east.push([ya, z], [yb, z]) }
    o.push(path('earth', east.concat([[Hh, C.zB], [yc, C.zB]]).map(p => P(W, p[0], p[1]))), path('l s t', [[east[east.length - 1][0], east[east.length - 1][1]], [Hh, C.zB], [yc, C.zB]].map(p => P(W, p[0], p[1])), false));
    o.push(cutSvg(C, M));
    for (const lf of C.life) { const p = M(lf.x || 0, lf.z || 0);
      if (lf.t === 'tree') o.push(roots(p[0], p[1], K * CE, lf.r, lf.seed), tree(p[0], p[1], K * CE, lf.h, lf.r, lf.seed, K * .92));
      else if (lf.t === 'laundry') o.push(laundry(lf.xa, lf.xb, lf.z, (x, z) => P(x, yc + .6, z)));
      else if (lf.t === 'pots') o.push(pots(...P(lf.x, yc + .5, lf.z), K * CE, lf.seed)) }
    o.push(groundLine(C, M));
    // captions: strips laid on the drawing
    const cap = []; const sb = cells.find(([i, j]) => kd(i, j) === 'd' && sabAt(i, j)); if (sb) { const [xa, ya, xb, yb] = rc(...sb), p = P((xa + xb) / 2, (ya + yb) / 2, L(...sb) + FH + 2.75), q = [p[0] - 30, p[1] - 26]; cap.push(`<path class="l t" d="M${f(p[0])},${f(p[1])}L${f(q[0])},${f(q[1])}"/>`, strip(q[0], q[1] - .4, T('الساباط · غرفة فوق الدرب', 'SABAT · a room over the derb', 'סבאט · חדר מעל הדרב'), 2.3, 'end')) }
    const lt = lat.filter(q => isRoom(q.i, q.j)).sort((a, b) => P(b.xb, b.yb, b.zb)[0] - P(a.xb, a.yb, a.zb)[0])[0]; if (lt) { const p = P(lt.xb, lt.yb, lt.zb), q = [p[0] - 2, p[1] - 13]; cap.push(`<path class="l t" d="M${f(p[0])},${f(p[1])}L${f(q[0])},${f(q[1])}"/>`, strip(q[0], q[1] - .4, T('لاحقًا · العائلة تبني لفوق', 'LATER · the family builds up', 'בהמשך · המשפחה בונה למעלה'), 2.3, 'mid')) }
    const dc = C.derb[0]; if (dc) { const p = P((dc[0] + dc[1]) / 2, yc, dc[2] - 1.9); cap.push(strip(p[0], p[1] + 9, T('الدرب · أرض تتشاركها بيوته', 'THE DERB · the ground its houses share', 'הדרב · הקרקע שבתיו חולקים'), 2.3, 'mid'), `<path class="l t" d="M${f(p[0])},${f(p[1] + 6)}L${f(P((dc[0] + dc[1]) / 2, yc + 1.2, dc[2])[0])},${f(P((dc[0] + dc[1]) / 2, yc + 1.2, dc[2])[1])}"/>`) }
    o.push(cap.join(''));
    return { svg: o.join(''), n, broken };
  }

  // ====================================================== the sheet ======================================================
  const SW = 452, SH = 268, PX = 3;                                                              // mm; px for a mm before any zoom
  const DEFS = `<defs><pattern id="dnEarth" width="1.25" height="1.25" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path class="pe" d="M0,.6H1.25"/></pattern>
<pattern id="dnHard" width=".9" height=".8" patternUnits="userSpaceOnUse"><circle class="ps" cx=".45" cy=".4" r=".27"/></pattern>
<pattern id="dnStip" width="2.4" height="2.4" patternUnits="userSpaceOnUse"><circle class="pdot" cx=".5" cy=".6" r=".09"/><circle class="pdot" cx="1.7" cy=".3" r=".09"/><circle class="pdot" cx="1.2" cy="1.5" r=".09"/><circle class="pdot" cx=".3" cy="2" r=".09"/><circle class="pdot" cx="2.1" cy="1.9" r=".09"/></pattern>
<pattern id="dnDot" width="2" height="2" patternUnits="userSpaceOnUse"><rect width="2" height="2" fill="#fff"/><circle cx="1" cy="1" r=".17" fill="#1A1A1A"/></pattern>
<pattern id="dnHz" width="6" height=".85" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="6" height=".85" fill="#fff"/><path d="M0,.4H6" stroke="#111" stroke-width=".085"/></pattern></defs>`;
  function needle(x, y, r) {                                                                     // north as a compass needle: the sheet is turned -33.3 degrees
    const a = 33.3 * Math.PI / 180, ux = Math.sin(a), uy = -Math.cos(a), px = -uy, py = ux, tip = [x + ux * r, y + uy * r], tail = [x - ux * r, y - uy * r], l = [x + px * r * .17, y + py * r * .17], rr = [x - px * r * .17, y - py * r * .17];
    return path('ink', [tip, l, rr]) + path('pap l t', [tail, l, rr]) + text('tx b', tip[0] + ux * 2.4, tip[1] + uy * 2.4 + .8, 'N', 2.2, 'middle');
  }
  function sheet() {
    const { i0, i1, j0, j1, jc } = PIECE; DAT = Infinity;
    for (let i = i0; i < i1; i++) if (kd(i, jc) === 'd') DAT = Math.min(DAT, lev(i, jc));
    if (!isFinite(DAT)) for (let i = i0; i < i1; i++) { const v = lev(i, jc); if (v !== null) DAT = Math.min(DAT, v) }
    const C = cutData(), PX0 = 28, PY0 = 44, Wm = (i1 - i0) * CM * K, Hm = (j1 - j0) * CM * K, p = plan(PX0, PY0), zTop = 14.2, sTop = PY0 + Hm + 15, s = section(PX0, sTop + zTop * K, C), a = axo(214, 141, C), o = [];
    o.push(`<rect class="pap" width="${SW}" height="${SH}"/>`);
    o.push(text('tx b', PX0, 17, T('قطعة من مخطط السكان', 'A PIECE OF THE RESIDENTS’ SCHEME', 'חלק מתכנית התושבים'), 6.2), text('tx s', PX0, 24.5, T('الحي 1 · درب وبيوته · 44 × 32 م · مخطط، سكشن A–A، أكسونومتري · 1:250', 'neighbourhood 1 · a derb and its houses · 44 × 32 m · plan, section A–A, axonometric · 1:250', 'שכונה 1 · דרב ובתיו · 44 × 32 מ׳ · תכנית, חתך A–A, אקסונומטריה · 1:250'), 2.5));
    o.push(text('tx s', PX0, PY0 - 3.2, T('المخطط · الطابق الأرضي', 'PLAN · the ground floor', 'תכנית · קומת הקרקע'), 2.1), p.svg, needle(PX0 + Wm + 9, PY0 + 9, 5.5));
    o.push(text('tx s', PX0, sTop - 1.5, T('سكشن A–A · النظر نحو الشمال', 'SECTION A–A · looking north', 'חתך A–A · מבט צפונה'), 2.1), s.svg);
    const by = sTop + (zTop - C.zB) * K + 9; let bar = `<path class="l t" d="M${PX0},${f(by)}h${10 * K}M${PX0},${f(by - 1)}v2M${PX0 + 5 * K},${f(by - 1)}v2M${PX0 + 10 * K},${f(by - 1)}v2"/><path class="ink" d="M${PX0},${f(by - .5)}h${5 * K}v1h${-5 * K}z"/>`;
    o.push(bar, text('tx s', PX0, by + 3.6, '0', 1.7, 'middle'), text('tx s', PX0 + 5 * K, by + 3.6, '5', 1.7, 'middle'), text('tx s', PX0 + 10 * K, by + 3.6, '10 m', 1.7, 'middle'));
    o.push(text('tx s', 232, PY0 - 3.2, T('أكسونومتري · مقطوع على A–A: واجهة المجسّم هي السكشن', 'AXONOMETRIC · cut along A–A: the front of the model is the section', 'אקסונומטריה · חתוכה לאורך A–A: חזית המודל היא החתך'), 2.1), a.svg);
    o.push(text('tx s', 232, SH - 13.5, T('من بيانات المخطط (29.11.2026): الغرف، الطوابق، أرقام البيوت، الأبواب، الأحواش، السوابيط، المناسيب، نقاط الشجر.', 'from the scheme’s data (29.11.2026): rooms, floors, house numbers, doors, yards, sabats, levels, tree points.', 'מנתוני התכנית (29.11.2026): חדרים, קומות, מספרי בתים, דלתות, חצרות, סבאטים, מפלסים, נקודות עצים.'), 1.9),
      text('tx s', 232, SH - 10, T('موضوعة بقاعدة، ليست من البيانات: الشبابيك، واجهات الدكاكين، الأساسات، الناس، شجر الأحواش، الغسيل.', 'placed by rule, not data: windows, shop fronts, foundations, people, yard trees, laundry.', 'הוצבו לפי כלל, לא מהנתונים: חלונות, חזיתות חנויות, יסודות, אנשים, עצי חצר, כביסה.'), 1.9),
      text('tx s', 232, SH - 6.5, T('اللوحة مدوّرة −33.3° عن الشمال · المصدر: المؤلفتان', 'sheet turned −33.3° from north · source: the authors', 'הגיליון מסובב −33.3° מהצפון · מקור: המחברות'), 1.9));
    return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SW} ${SH}" width="${SW * PX}" height="${SH * PX}">${DEFS}${o.join('')}</svg>`, info: { items: a.n, broken: a.broken } };
  }

  // ====================================================== the view ======================================================
  const css = document.createElement('style'); css.textContent = `
#drawnView{position:fixed;inset:0;z-index:240;background:#0B0B0B;color:#F3F3ED;font:400 12px/1.5 'Readex Pro','Noto Kufi Arabic',Arial,sans-serif;touch-action:none;user-select:none}
#drawnView[hidden]{display:none}
#drawnView.print{background:#DADAD6;color:#161616}
#drawnView .dnBar{position:absolute;top:0;left:0;right:0;height:42px;display:flex;align-items:center;gap:14px;padding:0 16px;z-index:2;pointer-events:none}
#drawnView .dnBar>*{pointer-events:auto}
#drawnView .dnName{font-weight:600;font-size:13px;white-space:nowrap}
#drawnView .dnTog{display:flex}
#drawnView .dnTog button{background:transparent;border:1px solid #3A3A3A;color:#A6A7AB;font:inherit;font-size:11px;line-height:1;padding:5px 9px;cursor:pointer;margin-inline-start:-1px;white-space:nowrap}
#drawnView .dnTog button:hover{color:#F3F3ED}
#drawnView .dnTog button.on{color:#161616;background:#F3F3ED;border-color:#F3F3ED}
#drawnView.print .dnTog button{border-color:#8C8C89;color:#55554F}
#drawnView.print .dnTog button.on{color:#F3F3ED;background:#161616;border-color:#161616}
#drawnView .dnHint{color:#8C8D91;font-size:11px;white-space:nowrap}
#drawnView .dnX{margin-inline-start:auto;background:transparent;border:0;color:inherit;opacity:.7;font:400 22px/1 Arial,sans-serif;cursor:pointer;padding:4px 8px}
#drawnView .dnX:hover{opacity:1}
#drawnView .dnStage{position:absolute;inset:0;overflow:hidden;cursor:grab}
#drawnView .dnStage.drag{cursor:grabbing}
#drawnView .dnPaper{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform;direction:ltr}
#drawnView .dnLoad{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);color:#8C8D91}
#drawnView svg{display:block;--paper:#0B0B0B;--ink:#F4F4F0;--soft:#8C8C89;--cut:#F4F4F0;--room:#1B1B1B;--exc:#FFC20E;--onexc:#0B0B0B;--strip:#FFC20E;--striptx:#0B0B0B;--elv:#1D1D1D;--elvf:#141414}
#drawnView svg.print{--paper:#FFFFFF;--ink:#111111;--soft:#8A8A8A;--cut:#111111;--room:#FFFFFF;--onexc:#111111;--strip:#111111;--striptx:#FFFFFF;--elv:#FFFFFF;--elvf:#FFFFFF}
#drawnView svg .pap{fill:var(--paper)}#drawnView svg .room{fill:var(--room)}#drawnView svg .cut{fill:var(--cut)}#drawnView svg .ink{fill:var(--ink)}
#drawnView svg .exc{fill:var(--exc)}#drawnView svg .exf{fill:var(--exc);stroke:var(--onexc);stroke-width:.1;stroke-linejoin:round}
#drawnView svg.print .exc,#drawnView svg.print .exf{fill:url(#dnDot)}
#drawnView svg .l{fill:none;stroke:var(--ink);stroke-width:.12;stroke-linejoin:round;stroke-linecap:round}
#drawnView svg .l.t{stroke-width:.08}#drawnView svg .l.s{stroke:var(--soft)}#drawnView svg .l.m{stroke-width:.22}#drawnView svg .l.h{stroke-width:.45;stroke-linecap:butt}#drawnView svg .l.d{stroke-dasharray:.9 .7}
#drawnView svg .l.ox{stroke:var(--onexc)}#drawnView svg .pap.l{fill:var(--paper)}
#drawnView svg .el{fill:var(--elv);stroke:var(--ink);stroke-width:.1;stroke-linejoin:round}#drawnView svg .el.far{fill:var(--elvf);stroke:var(--soft);stroke-width:.08}
#drawnView svg .win{fill:var(--paper);stroke:var(--ink);stroke-width:.09}#drawnView svg .win.far{stroke:var(--soft)}
#drawnView svg .earth{fill:url(#dnEarth)}#drawnView svg .hard{fill:url(#dnHard)}#drawnView svg .gard{fill:url(#dnStip)}#drawnView svg .pave{fill:var(--soft)}
#drawnView svg .pe{fill:none;stroke:var(--soft);stroke-width:.09}#drawnView svg .ps{fill:none;stroke:var(--soft);stroke-width:.07}#drawnView svg .pdot{fill:var(--soft)}
#drawnView svg text{font-family:Arial,'Readex Pro','Noto Kufi Arabic',sans-serif}
#drawnView svg .tx{fill:var(--ink)}#drawnView svg .tx.s{fill:var(--soft)}#drawnView svg .tx.b{font-weight:700}
#drawnView svg .strip rect{fill:var(--strip)}#drawnView svg .strip text{fill:var(--striptx);font-weight:700}
#drawnView svg .pf{fill:var(--paper);stroke:var(--ink);stroke-width:.1;stroke-linejoin:round}#drawnView svg .pl{fill:none;stroke:var(--ink);stroke-width:.08;stroke-linecap:round;stroke-linejoin:round}
#drawnView svg .tc{fill:var(--paper);fill-opacity:.82}#drawnView svg .to{fill:none;stroke:var(--ink);stroke-width:.16;stroke-linejoin:round}
#drawnView svg .ti{fill:none;stroke:var(--soft);stroke-width:.08;stroke-linecap:round}#drawnView svg .tk{fill:var(--paper);stroke:var(--ink);stroke-width:.11;stroke-linejoin:round}
#drawnView svg .tb{fill:none;stroke:var(--ink);stroke-width:.08;stroke-linecap:round}#drawnView svg .tkd{fill:var(--ink)}
#drawnView svg .rtc{fill:none;stroke:var(--paper);stroke-width:.75;stroke-linecap:round}#drawnView svg .rt{fill:none;stroke:var(--ink);stroke-width:.11;stroke-linecap:round;stroke-linejoin:round}
#drawnView svg .op{fill:var(--paper);fill-opacity:.9;stroke:var(--ink);stroke-width:.08;stroke-linejoin:round}
#drawnView svg .fg{fill:#fff;fill-opacity:.035}#drawnView svg .fy{fill:#fff;fill-opacity:.02}
#drawnView svg.ghost .fe{fill:#2C2C2C;fill-opacity:.62}#drawnView svg.ghost .fs{fill:#1A1A1A;fill-opacity:.62}#drawnView svg.ghost .fr{fill:#383838;fill-opacity:.58}
#drawnView svg.ghost .fb{fill:none}#drawnView svg.ghost .fsl{fill:#fff;fill-opacity:.035}#drawnView svg.ghost .fi{fill:#3C3C3C;fill-opacity:.85}#drawnView svg.ghost .fiw{fill:#242424;fill-opacity:.8}
#drawnView svg.solid .fe{fill:#2A2A2A}#drawnView svg.solid .fs{fill:#191919}#drawnView svg.solid .fr{fill:#353535}#drawnView svg.solid .fi{fill:#3C3C3C}#drawnView svg.solid .fiw{fill:#242424}
#drawnView svg.solid .bk,#drawnView svg.solid .fsl{display:none}
#drawnView svg.print .fe,#drawnView svg.print .fr,#drawnView svg.print .fi,#drawnView svg.print .fiw{fill:#fff;fill-opacity:1}#drawnView svg.print .fs{fill:url(#dnHz);fill-opacity:1}
#drawnView svg.print .bk,#drawnView svg.print .fsl{display:none}#drawnView svg.print .fg,#drawnView svg.print .fy{fill:none}
#drawnView svg .dnF{fill:var(--cut)}#drawnView svg g[data-name$="section - earth"] path{fill:url(#dnEarth)}#drawnView svg .strip{stroke:none}
#drawnView svg[data-k="1"] .dnTP .to{stroke-width:.07}#drawnView svg[data-k="1"] .dnTP .ti{stroke-width:.035}#drawnView svg[data-k="4"] .dnTP .to{stroke-width:.045}#drawnView svg[data-k="4"] .dnTP .ti{stroke-width:.022}
#drawnView svg[data-k="1"] .dnTS .to{stroke-width:.08}#drawnView svg[data-k="1"] .dnTS .ti,#drawnView svg[data-k="1"] .dnTS .tb{stroke-width:.04}#drawnView svg[data-k="1"] .dnTS .tk{stroke-width:.06}#drawnView svg[data-k="1"] .dnTS .rt{stroke-width:.05}#drawnView svg[data-k="1"] .dnTS .rtc{stroke-width:.3}
`;
  document.head.appendChild(css);
  let el = null, stage = null, paper = null, nameEl = null, hint = null, loadEl = null, togs = null, st = { s: 1, x: 0, y: 0 }, drag = null, skin = 'site', mode = 'ghost', info = null, cur = '250';
  /* v4, 05.12 (her call: the language on what is ready, a plan and sections, no more): her print sheets 03 (the square 1:1 000) and 05 (her 1:250 frame
     in KARYAN -PLAN: mosque 1, school E101, the boulevard, her section line A-A) in this drawing's language; prep/sq_sheets.py makes them from the sheets. */
  const DIM = { piece: [SW, SH, PX], axo: [841, 594, 2.2], '1000': [594, 841, 2.2], '250': [1994, 1065.99, 1] }, TXT = {};                 // mm, mm, px for a mm
  const getSheet = key => TXT[key] ? Promise.resolve(TXT[key]) : fetch(`data/sq_sheet_${key}.svg?v=1`).then(r => { if (!r.ok) throw new Error(r.status); return r.text() }).then(t => (TXT[key] = t));
  function dress(svg) {                                                                          // trees, roots under the cut tree, people, label strips
    const k = +svg.dataset.k || 1, n = { trees: 0, cut: 0, people: 0 };
    const tp = svg.querySelector('.dnTP'); if (tp) { const o = []; tp.querySelectorAll('circle').forEach((c, i) => o.push(treePlan(+c.getAttribute('cx'), +c.getAttribute('cy'), 1, +c.getAttribute('r'), i * 13 + 5))); n.trees = o.length; tp.innerHTML = `<g style="stroke:none">${o.join('')}</g>` }
    svg.querySelectorAll('circle.dnTS').forEach((c, i) => { const X = +c.getAttribute('cx'), Y = +c.getAttribute('cy'), r = +c.getAttribute('r'); c.insertAdjacentHTML('afterend', `<g class="dnTS" style="stroke:none">${roots(X, Y, k, r, i + 3)}${tree(X, Y, k, +c.dataset.h, r, i + 3, k)}</g>`); c.remove(); n.cut++ });
    const pp = svg.querySelector('.dnPP'); if (pp) { const o = []; if (k > 1) pp.querySelectorAll('circle').forEach(c => o.push(person(c.dataset.kind, +c.getAttribute('cx'), +c.getAttribute('cy'), k, +c.dataset.f))); n.people = o.length; pp.innerHTML = `<g style="stroke:none">${o.join('')}</g>` }
    svg.querySelectorAll('g[data-name$="section - labels"] text').forEach(t => { const a = t.getAttribute('text-anchor'); t.insertAdjacentHTML('afterend', strip(+t.getAttribute('x'), +t.getAttribute('y'), t.textContent, +t.getAttribute('font-size'), a === 'middle' ? 'mid' : a === 'end' ? 'end' : 'start')); t.remove() });
    return n;
  }
  const apply = () => { paper.style.transform = `translate(${st.x}px,${st.y}px) scale(${st.s})` };
  function fit() { const [W, H, px] = DIM[cur], w = stage.clientWidth, h = stage.clientHeight - 42, s = Math.min(w / (W * px), h / (H * px)) * .985; st = { s, x: (w - W * px * s) / 2, y: 42 + (h - H * px * s) / 2 }; apply() }
  function zoomAt(k, cx, cy) { const s = Math.max(.15, Math.min(14, st.s * k)), r = s / st.s; st = { s, x: cx - (cx - st.x) * r, y: cy - (cy - st.y) * r }; apply() }
  function label() {
    nameEl.textContent = cur === 'axo' ? T('السكان · المربع · أكسونومتري 1:1 000 (تجربة)', 'the residents · the square · axonometric 1:1 000 (trial)', 'התושבים · הריבוע · אקסונומטריה 1:1 000 (ניסיון)') : cur === '1000' ? T('السكان · المربع · مخطط وسكشن 1:1 000', 'the residents · the square · plan and section 1:1 000', 'התושבים · הריבוע · תכנית וחתך 1:1 000') : cur === '250' ? T('المسجد والمدرسة والبوليفارد · مخطط وسكشن 1:250', 'the mosque, the school, the boulevard · plan and section 1:250', 'המסגד, בית הספר והשדרה · תכנית וחתך 1:250') : T('الرسم · درب في الحي 1 · 1:250', 'the drawing · a derb of neighbourhood 1 · 1:250', 'השרטוט · דרב בשכונה 1 · 1:250');
    hint.textContent = T('العجلة تكبّر · السحب يحرّك · نقرتان: كل اللوحة', 'wheel zooms · drag moves · double-click: the whole sheet', 'גלגלת מגדילה · גרירה מזיזה · לחיצה כפולה: כל הגיליון');
    togs.innerHTML = `<div class="dnTog"><button type="button" data-skin="site">${T('الموقع', 'site', 'אתר')}</button><button type="button" data-skin="print">${T('الطباعة', 'print', 'הדפסה')}</button></div>` + (cur !== 'piece' ? '' : `<div class="dnTog" data-for="site"><button type="button" data-mode="ghost">${T('شفّاف', 'see-through', 'שקוף')}</button><button type="button" data-mode="solid">${T('مصمت', 'solid', 'אטום')}</button></div>`);
    paint();
  }
  function paint() {
    el.classList.toggle('print', skin === 'print'); const svg = paper.querySelector('svg'); if (svg) svg.setAttribute('class', skin === 'print' ? 'print solid' : cur === 'piece' ? mode : 'site');
    togs.querySelectorAll('[data-skin]').forEach(b => b.classList.toggle('on', b.dataset.skin === skin)); togs.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
    const m = togs.querySelector('[data-for=site]'); if (m) m.style.display = skin === 'site' ? '' : 'none';
  }
  function fitStrips() {                                                                         // a caption strip takes the width of its own words, in any of the three languages
    paper.querySelectorAll('g.strip').forEach(g => { const t = g.querySelector('text'), r = g.querySelector('rect'), w = t.getComputedTextLength() + 2.2, ax = +g.dataset.x, x0 = g.dataset.a === 'end' ? ax - w : g.dataset.a === 'mid' ? ax - w / 2 : ax;
      r.setAttribute('x', f(x0)); r.setAttribute('width', f(w)); t.setAttribute('x', f(x0 + 1.1)) });
  }
  function build() {
    el = document.createElement('div'); el.id = 'drawnView'; el.hidden = true;
    el.innerHTML = `<div class="dnBar"><b class="dnName"></b><span class="dnTogs" style="display:flex;gap:10px"></span><span class="dnHint"></span><button class="dnX" type="button" aria-label="close">×</button></div><div class="dnStage"><div class="dnPaper"></div><div class="dnLoad" hidden>…</div></div>`;
    document.body.appendChild(el);
    stage = el.querySelector('.dnStage'); paper = el.querySelector('.dnPaper'); nameEl = el.querySelector('.dnName'); hint = el.querySelector('.dnHint'); loadEl = el.querySelector('.dnLoad'); togs = el.querySelector('.dnTogs');
    el.querySelector('.dnX').onclick = e => { e.stopPropagation(); close() };
    togs.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); if (b.dataset.skin) skin = b.dataset.skin; if (b.dataset.mode) mode = b.dataset.mode; paint() });
    stage.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); zoomAt(Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * .0016), e.clientX, e.clientY) }, { passive: false });
    stage.addEventListener('pointerdown', e => { if (e.button !== 0) return; e.stopPropagation(); stage.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, px: st.x, py: st.y }; stage.classList.add('drag') });
    stage.addEventListener('pointermove', e => { if (!drag) return; st.x = drag.px + e.clientX - drag.x; st.y = drag.py + e.clientY - drag.y; apply() });
    const up = () => { drag = null; stage.classList.remove('drag') }; stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('dblclick', e => { e.stopPropagation(); fit() });
    for (const t of ['click', 'mousedown', 'contextmenu']) el.addEventListener(t, e => e.stopPropagation());
    addEventListener('resize', () => { if (on()) fit() });
  }
  const on = () => !!el && !el.hidden;
  function render() {
    if (cur === 'piece') { const s = sheet(); info = s.info; paper.innerHTML = s.svg }
    else { if (!TXT[cur]) return; paper.innerHTML = TXT[cur]; const svg = paper.querySelector('svg'), [W, H, px] = DIM[cur]; svg.setAttribute('width', W * px); svg.setAttribute('height', H * px); info = Object.assign({ sheet: cur }, dress(svg)) }
    paint(); fitStrips();
  }
  function open(key) {
    if (DIM[key]) cur = key;
    if (!el) build(); el.hidden = false; label(); fit();
    if (cur === 'piece' ? D : TXT[cur]) { render(); return true }
    paper.innerHTML = ''; info = null; loadEl.textContent = '…'; loadEl.hidden = false;
    (cur === 'piece' ? load() : getSheet(cur)).then(() => { loadEl.hidden = true; if (on()) { render(); fit() } }).catch(() => { loadEl.textContent = T('تعذّر تحميل الرسم', 'the drawing did not load', 'השרטוט לא נטען') });
    return true;
  }
  function close() { if (el) el.hidden = true; if (location.hash === '#drawn') history.replaceState(null, '', location.pathname + location.search) }
  addEventListener('keydown', e => { if (e.key === 'Escape' && on()) { e.stopImmediatePropagation(); close() } }, true);
  addEventListener('casa:lang', () => { if (el) { label(); if (on() && cur === 'piece' && D) render() } });
  addEventListener('hashchange', () => { if (location.hash === '#drawn') open() });
  /* v2, 05.12: not on the window's load event. On the public site a first visit keeps loading for minutes behind the background preloads,
     and the address #drawn (and the data's own preload) waited for all of it. The page's scripts are all there at DOMContentLoaded. */
  const boot = () => { (window.requestIdleCallback || (fn => setTimeout(fn, 2500)))(() => getSheet('250').then(() => getSheet('1000')).catch(() => {}), { timeout: 6000 }); if (location.hash === '#drawn') open() };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot); else boot();
  return { open, close, load, get on() { return on() }, get info() { return info }, get sheet() { return cur }, set(k, v) { if (k === 'skin') skin = v; if (k === 'mode') mode = v; if (el) paint() } };
})();
