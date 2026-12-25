'use strict';
/* 24.12.2026 (mother session, for the colleague's existing-state sheet): the frame of alternative 2's three models, 1240 x 1190 m
   (her frame x 45..1285, y -700..490, turned 33.3 deg), drawn on the map as one yellow outline with a soft glow. Its own canvas,
   painted after every map paint, the way beier.js does it. Nothing else on the map changes. */
(() => {
  const A = 33.3 * Math.PI / 180, CA = Math.cos(A), SA = Math.sin(A), at = (x, y) => { const u = x - 520, v = y + 310; return [7590 + u * CA + v * SA, 17400 + u * SA - v * CA] };
  const C = [[45, -700], [1285, -700], [1285, 490], [45, 490]].map(p => at(p[0], p[1]));
  let cv = null, cx = null;
  function draw() {
    if (typeof view === 'undefined' || typeof screen !== 'function') return;
    const hide = document.getElementById('view3d')?.classList.contains('on') && !document.body.classList.contains('kynS');
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'a2frameCanvas'; cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:3;pointer-events:none'; document.body.appendChild(cv); cx = cv.getContext('2d') }
    cv.style.display = hide ? 'none' : 'block'; if (hide) return;
    const mp = document.getElementById('map'); if (mp) { const s = getComputedStyle(mp); cv.style.rotate = s.rotate; cv.style.translate = s.translate; cv.style.clipPath = s.clipPath }   // inside KARYAN the map canvases are turned: this one turns with them
    const d = Math.min(devicePixelRatio || 1, 1.5), W = innerWidth, H = innerHeight; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d) }
    cx.setTransform(d, 0, 0, d, 0, 0); cx.clearRect(0, 0, W, H);
    const q = C.map(p => screen(p[0], p[1])); if (q.every(p => p[0] < 0) || q.every(p => p[0] > W) || q.every(p => p[1] < 0) || q.every(p => p[1] > H)) return;
    cx.beginPath(); q.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.closePath(); cx.lineJoin = 'miter'; cx.strokeStyle = '#FFC20E';
    cx.shadowColor = 'rgba(255,194,14,.9)'; cx.shadowBlur = 22; cx.lineWidth = 3; cx.stroke(); cx.shadowBlur = 8; cx.stroke(); cx.shadowBlur = 0; cx.lineWidth = 2.6; cx.stroke() }
  if (typeof paint === 'function') { const _p = paint; paint = function () { _p.apply(this, arguments); draw() } }
  addEventListener('resize', () => draw()); setTimeout(draw, 800);
})();
