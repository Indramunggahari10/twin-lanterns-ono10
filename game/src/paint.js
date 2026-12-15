// Twin Lanterns — procedural scene painting. Every scene is drawn twice from the
// same code: the left picture with no changes, the right with a set of numbered
// changes switched on. A difference is therefore always a real, local edit to the
// picture (a colour, a missing guest, a moved hand), never a pasted overlay.
export const W = 600, H = 360;
const TAU = Math.PI * 2;
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function grad(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); for (const [o, col] of stops) g.addColorStop(o, col); return g; }
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function circ(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function ell(c, x, y, rx, ry, col, rot = 0) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); }
function poly(c, pts, col) { c.fillStyle = col; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); c.fill(); }
function line(c, x0, y0, x1, y1, col, w = 2) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
function curve(c, pts, col, w = 2) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); c.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); c.stroke(); }
function star(c, x, y, r, col, rot = -Math.PI / 2) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r; const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); c.fill(); }
function glow(c, x, y, r, col) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function stars(c, seed, n, ymax, col = 'rgba(255,244,214,.9)') { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * W, y = r() * ymax, s = 0.7 + r() * 1.7; circ(c, x, y, s, col); if (s > 2) star(c, x, y, s * 2.6, 'rgba(255,244,214,.35)'); } }
function lantern(c, x, y, r, col, rib = 'rgba(90,20,20,.35)') {
  glow(c, x, y, r * 2.5, 'rgba(255,190,90,.28)');
  ell(c, x, y, r, r * 0.86, col);
  c.strokeStyle = rib; c.lineWidth = 1.4;
  for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) { c.beginPath(); c.ellipse(x, y, Math.max(2, r * Math.abs(k) + 2), r * 0.86, 0, 0, TAU); c.stroke(); }
  rr(c, x - r * 0.34, y - r * 0.98, r * 0.68, 6, 2); c.fillStyle = '#5b3418'; c.fill();
  rr(c, x - r * 0.3, y + r * 0.82, r * 0.6, 5, 2); c.fill();
  line(c, x, y + r * 0.9, x, y + r * 1.35, '#e8b64c', 2.5);
  circ(c, x, y + r * 1.42, 3.4, '#e8b64c');
}
function cat(c, x, y, s, col = '#2b2135', eye = '#ffd76a') {
  ell(c, x, y, 20 * s, 13 * s, col); circ(c, x + 17 * s, y - 11 * s, 10.5 * s, col);
  poly(c, [[x + 9 * s, y - 18 * s], [x + 12 * s, y - 29 * s], [x + 17 * s, y - 19 * s]], col);
  poly(c, [[x + 19 * s, y - 19 * s], [x + 25 * s, y - 28 * s], [x + 27 * s, y - 16 * s]], col);
  curve(c, [[x - 18 * s, y + 2 * s], [x - 34 * s, y - 6 * s], [x - 30 * s, y - 22 * s]], col, 5 * s);
  circ(c, x + 13.5 * s, y - 12 * s, 1.8 * s, eye); circ(c, x + 21 * s, y - 12 * s, 1.8 * s, eye);
  line(c, x + 24 * s, y - 7 * s, x + 31 * s, y - 8 * s, 'rgba(255,255,255,.7)', 1);
  line(c, x + 24 * s, y - 5 * s, x + 31 * s, y - 3 * s, 'rgba(255,255,255,.7)', 1);
}
function person(c, x, y, s, coat, skin = '#e8b48c', hat = null) {
  poly(c, [[x - 13 * s, y], [x - 8 * s, y - 44 * s], [x + 8 * s, y - 44 * s], [x + 13 * s, y]], coat);
  circ(c, x, y - 54 * s, 10 * s, skin);
  ell(c, x, y - 60 * s, 11 * s, 7 * s, '#3a2a22');
  if (hat) { ell(c, x, y - 63 * s, 17 * s, 4.5 * s, hat); rr(c, x - 10 * s, y - 76 * s, 20 * s, 13 * s, 4 * s); c.fillStyle = hat; c.fill(); }
  line(c, x - 9 * s, y - 38 * s, x - 19 * s, y - 16 * s, coat, 6 * s);
  line(c, x + 9 * s, y - 38 * s, x + 18 * s, y - 20 * s, coat, 6 * s);
}
function crate(c, x, y, w, h, col = '#8a5a33') {
  rr(c, x, y, w, h, 3); c.fillStyle = col; c.fill();
  c.strokeStyle = 'rgba(60,35,15,.55)'; c.lineWidth = 2; c.strokeRect(x + 3, y + 3, w - 6, h - 6);
  line(c, x + 3, y + 3, x + w - 3, y + h - 3, 'rgba(60,35,15,.4)', 2); line(c, x + w - 3, y + 3, x + 3, y + h - 3, 'rgba(60,35,15,.4)', 2);
}
function awning(c, x, y, w, colA, colB) {
  const n = 7, sw = w / n;
  for (let i = 0; i < n; i++) { poly(c, [[x + i * sw, y + 16], [x + i * sw + 8, y], [x + (i + 1) * sw + 8, y], [x + (i + 1) * sw, y + 16]], i % 2 ? colB : colA); circ(c, x + i * sw + sw / 2, y + 16, sw / 2, i % 2 ? colB : colA); }
}
function bulbString(c, x0, y0, x1, y1, sag, n, skip = -1, cols = ['#ffd76a', '#ff9d6a', '#8fe3d0', '#ff8fb3']) {
  curve(c, [[x0, y0], [(x0 + x1) / 2, Math.max(y0, y1) + sag], [x1, y1]], 'rgba(20,16,30,.8)', 2);
  for (let i = 0; i < n; i++) {
    if (i === skip) continue;
    const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag) + t * t * y1;
    line(c, x, y, x, y + 7, 'rgba(20,16,30,.8)', 1.6);
    glow(c, x, y + 12, 15, 'rgba(255,210,110,.35)'); circ(c, x, y + 12, 4.6, cols[i % cols.length]);
  }
}

/* ---------------- 1 · Lantern Night Market ---------------- */
function market(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#171a3d'], [0.55, '#3b2a5e'], [1, '#6e3a5c']]); c.fillRect(0, 0, W, H);
  stars(c, 11, 90, 170);
  if (v.has(0)) { circ(c, 528, 52, 27, '#f6ead0'); circ(c, 516, 44, 6, '#e2d2ae'); circ(c, 538, 62, 4.5, '#e2d2ae'); }
  else { circ(c, 528, 52, 27, '#f6ead0'); circ(c, 514, 44, 24, '#23204a'); star(c, 548, 30, 6, '#ffe9a8'); }
  glow(c, 528, 52, 62, 'rgba(246,234,208,.22)');
  // rooftops
  poly(c, [[0, 190], [0, 120], [70, 96], [140, 120], [140, 190]], '#241d42');
  poly(c, [[430, 190], [430, 108], [510, 84], [600, 112], [600, 190]], '#201a3e');
  const r = rng(7); for (let i = 0; i < 26; i++) { const x = i < 13 ? 12 + r() * 118 : 442 + r() * 142, y = 118 + r() * 58; rr(c, x, y, 9, 12, 2); c.fillStyle = r() > 0.4 ? 'rgba(255,196,96,.92)' : 'rgba(120,130,190,.5)'; c.fill(); }
  bulbString(c, 8, 74, 300, 58, 44, 11, v.has(1) ? 5 : -1);
  bulbString(c, 300, 58, 594, 80, 40, 11);
  // ground
  c.fillStyle = grad(c, 0, 282, 0, H, [[0, '#4a2c44'], [1, '#2c1c30']]); c.fillRect(0, 282, W, 78);
  const r2 = rng(23); for (let i = 0; i < 60; i++) ell(c, r2() * W, 292 + r2() * 62, 16 + r2() * 20, 5 + r2() * 4, 'rgba(255,190,140,.07)');
  glow(c, 300, 320, 260, 'rgba(255,160,80,.14)');
  // left stall
  rr(c, 44, 196, 196, 96, 6); c.fillStyle = '#5e3a2e'; c.fill();
  rr(c, 52, 206, 180, 52, 4); c.fillStyle = '#7c4a34'; c.fill();
  awning(c, 36, 168, 212, v.has(2) ? '#1f9d8f' : '#d94f4f', '#f6e3c2');
  line(c, 52, 184, 52, 296, '#3c2618', 6); line(c, 232, 184, 232, 296, '#3c2618', 6);
  for (let i = 0; i < 5; i++) { ell(c, 78 + i * 34, 244, 15, 8, ['#ffb347', '#ff7d6a', '#ffd76a', '#9ed67a', '#ff9d6a'][i]); circ(c, 70 + i * 34, 236, 7, '#ffcf7a'); circ(c, 84 + i * 34, 234, 6.4, '#ff9d6a'); }
  lantern(c, 92, 132, 17, '#ffcf5e'); lantern(c, 196, 126, 15, '#ff8fb3');
  // right stall
  rr(c, 368, 196, 196, 96, 6); c.fillStyle = '#54382e'; c.fill();
  rr(c, 376, 206, 180, 52, 4); c.fillStyle = '#6e4634'; c.fill();
  awning(c, 360, 168, 212, '#7a4fd0', '#f6e3c2');
  line(c, 376, 184, 376, 296, '#3c2618', 6); line(c, 556, 184, 556, 296, '#3c2618', 6);
  for (let i = 0; i < 4; i++) { rr(c, 392 + i * 40, 228, 28, 22, 3); c.fillStyle = ['#2e8f86', '#d94f4f', '#e8a13c', '#4f7fd0'][i]; c.fill(); circ(c, 406 + i * 40, 222, 8, '#ffe3ae'); }
  // hanging sign with a fish / a star
  line(c, 452, 96, 452, 116, '#2c1c30', 3);
  rr(c, 414, 116, 76, 46, 8); c.fillStyle = '#f2dfba'; c.fill(); c.strokeStyle = '#8a5a33'; c.lineWidth = 3; c.stroke();
  if (v.has(4)) star(c, 452, 139, 17, '#d94f4f');
  else { ell(c, 448, 139, 19, 10, '#2e8f86'); poly(c, [[464, 139], [478, 128], [478, 150]], '#2e8f86'); circ(c, 438, 136, 2.6, '#fff'); }
  // hero lantern, centre
  line(c, 300, 58, 300, 84, '#2c1c30', 3);
  lantern(c, 300, 118, 30, v.has(3) ? '#9a5fe0' : '#e64545');
  star(c, 300, 118, 11, 'rgba(255,240,200,.92)');
  lantern(c, 258, 96, 14, '#ffb347'); lantern(c, 344, 96, 14, '#5ec8b8');
  // vendor between the stalls
  person(c, 300, 318, 1.15, '#2e7d74', '#e8b48c', v.has(5) ? null : '#e8a13c');
  crate(c, 330, 282, 46, 36); crate(c, 222, 288, 42, 30, '#7c4f2c');
  circ(c, 344, 278, 9, '#ff9d6a'); circ(c, 360, 276, 8, '#ffd76a'); circ(c, 238, 284, 8, '#9ed67a');
  person(c, 128, 330, 0.92, '#8a4fd0'); person(c, 478, 332, 0.92, '#c25e7a');
  if (!v.has(6)) cat(c, 86, 312, 1.05);
  crate(c, 52, 318, 66, 30, '#6e4526');
  for (let i = 0; i < 3; i++) { ell(c, 520 + i * 4, 300 - i * 9, 17, 6, '#dfe9f2'); ell(c, 520 + i * 4, 297 - i * 9, 13, 4, '#9fc6d8'); }
  curve(c, [[512, 268], [506, 252], [514, 240]], 'rgba(255,255,255,.55)', 3);
  curve(c, [[530, 268], [536, 252], [528, 240]], 'rgba(255,255,255,.45)', 3);
}

/* ---------------- 2 · Harbor at Dawn ---------------- */
function harbor(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, 230, [[0, '#2c4a7c'], [0.6, '#e88a6a'], [1, '#ffd9a0']]); c.fillRect(0, 0, W, 232);
  glow(c, 300, 218, 190, 'rgba(255,205,130,.55)'); circ(c, 300, 222, 40, '#ffdf9e');
  const cloud = (x, y, s, col) => { ell(c, x, y, 44 * s, 15 * s, col); ell(c, x - 30 * s, y + 5 * s, 30 * s, 12 * s, col); ell(c, x + 32 * s, y + 5 * s, 32 * s, 12 * s, col); };
  cloud(110, 62, 1, 'rgba(255,205,190,.85)'); cloud(478, 46, 0.85, 'rgba(255,215,200,.8)'); cloud(330, 96, 0.7, 'rgba(255,190,175,.65)');
  const gull = (x, y, s) => { curve(c, [[x - 14 * s, y], [x - 5 * s, y - 8 * s], [x, y]], '#26324e', 2.6 * s); curve(c, [[x, y], [x + 6 * s, y - 8 * s], [x + 15 * s, y]], '#26324e', 2.6 * s); };
  gull(150, 108, 1); gull(205, 84, 0.8); if (!v.has(3)) gull(430, 92, 1.05); gull(492, 122, 0.75);
  // headland + lighthouse
  poly(c, [[0, 232], [0, 196], [120, 176], [196, 232]], '#3d4a6e');
  poly(c, [[470, 232], [540, 190], [600, 206], [600, 232]], '#46557c');
  for (let i = 0; i < 5; i++) { const y = 196 - i * 21, w = 30 - i * 2.4; rr(c, 86 - w / 2, y - 21, w, 21, 2); c.fillStyle = i % 2 ? '#f2ead8' : '#d94f4f'; c.fill(); }
  rr(c, 72, 82, 28, 16, 3); c.fillStyle = '#26324e'; c.fill();
  poly(c, [[68, 82], [86, 64], [104, 82]], '#26324e');
  if (v.has(0)) { poly(c, [[100, 90], [268, 52], [268, 96]], 'rgba(255,236,170,.4)'); circ(c, 86, 90, 7, '#ffeeb0'); }
  else circ(c, 86, 90, 6, '#8fa3c4');
  // cottage
  rr(c, 500, 196, 62, 38, 3); c.fillStyle = '#f0e2c8'; c.fill();
  poly(c, [[494, 198], [531, 172], [568, 198]], '#a8503c');
  rr(c, 512, 208, 14, 14, 2); c.fillStyle = v.has(5) ? '#5a6a8c' : '#ffcf6a'; c.fill();
  rr(c, 538, 208, 14, 26, 2); c.fillStyle = '#6e4526'; c.fill();
  // sea
  c.fillStyle = grad(c, 0, 232, 0, H, [[0, '#3e7fa8'], [1, '#1e4a6e']]); c.fillRect(0, 232, W, 128);
  const r = rng(31); for (let i = 0; i < 70; i++) { const x = r() * W, y = 240 + r() * 112; line(c, x, y, x + 14 + r() * 26, y, `rgba(255,${190 + (r() * 40) | 0},150,${0.12 + r() * 0.3})`, 2); }
  for (let i = 0; i < 9; i++) ell(c, 300 + Math.sin(i * 2.1) * 16, 240 + i * 13, 34 - i * 1.6, 3.4, 'rgba(255,220,160,.5)');
  // sailboat
  const bx = 300, by = 292;
  line(c, bx, by - 118, bx, by - 6, '#5b3a22', 5);
  poly(c, [[bx + 6, by - 114], [bx + 6, by - 18], [bx + 74, by - 18]], '#fdf6e8');
  poly(c, [[bx + 6, by - 84], [bx + 6, by - 60], [bx + 44, by - 60]], v.has(1) ? '#2e9d8f' : '#e64545');
  poly(c, [[bx - 6, by - 104], [bx - 6, by - 18], [bx - 58, by - 18]], '#f6e3c2');
  if (v.has(2)) poly(c, [[bx, by - 118], [bx + 30, by - 110], [bx, by - 100]], '#2e9d8f');
  else { rr(c, bx, by - 120, 28, 15, 2); c.fillStyle = '#e8a13c'; c.fill(); star(c, bx + 14, by - 112, 5.5, '#7c3a10'); }
  poly(c, [[bx - 84, by - 14], [bx + 88, by - 14], [bx + 62, by + 20], [bx - 56, by + 20]], '#8a4a30');
  rr(c, bx - 84, by - 20, 172, 9, 4); c.fillStyle = '#a85f3c'; c.fill();
  person(c, bx - 34, by - 14, 0.62, '#2e7d74');
  ell(c, bx, by + 30, 96, 7, 'rgba(255,255,255,.16)');
  // small boat + buoy + dock crates
  poly(c, [[108, 316], [196, 316], [178, 336], [124, 336]], '#2e7d74');
  line(c, 152, 316, 152, 282, '#5b3a22', 4); poly(c, [[156, 284], [156, 312], [186, 312]], '#fdf6e8');
  ell(c, 452, 322, 20, 9, v.has(4) ? '#2e9d8f' : '#e64545'); rr(c, 446, 298, 12, 18, 3); c.fillStyle = v.has(4) ? '#2e9d8f' : '#e64545'; c.fill();
  circ(c, 452, 294, 5.5, '#ffeeb0'); ell(c, 452, 334, 30, 5, 'rgba(255,255,255,.18)');
  rr(c, 0, 330, 150, 30, 0); c.fillStyle = '#5e3f2a'; c.fill();
  for (let i = 0; i < 6; i++) line(c, 8 + i * 24, 332, 8 + i * 24, 358, 'rgba(30,18,10,.5)', 3);
  crate(c, 18, 298, 38, 32); if (!v.has(6)) crate(c, 58, 306, 34, 24, '#7c4f2c');
  circ(c, 118, 322, 13, '#c9a86a'); c.strokeStyle = '#8a6a3c'; c.lineWidth = 3; c.beginPath(); c.arc(118, 322, 8, 0, TAU); c.stroke();
}

/* ---------------- 3 · The Glass Greenhouse ---------------- */
function greenhouse(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#bfe6d8'], [0.6, '#e8f4d8'], [1, '#cfe8b8']]); c.fillRect(0, 0, W, H);
  glow(c, 500, 56, 130, 'rgba(255,240,180,.8)'); circ(c, 500, 56, 30, '#ffedb0');
  // glass arch
  c.strokeStyle = 'rgba(70,130,110,.55)'; c.lineWidth = 4;
  for (const x of [40, 130, 220, 310, 400, 490, 560]) { c.beginPath(); c.moveTo(x, 300); c.quadraticCurveTo(300, -70, x === 310 ? 310 : 600 - x, 300); c.stroke(); }
  for (const y of [70, 130, 195]) { c.beginPath(); c.moveTo(14, y + 46); c.quadraticCurveTo(300, y - 66, 586, y + 46); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.16)'; poly(c, [[60, 300], [170, 60], [230, 60], [150, 300]], 'rgba(255,255,255,.16)');
  // distant trees through glass
  for (const [x, s] of [[70, 1], [520, 1.15], [452, 0.8]]) { ell(c, x, 238, 42 * s, 52 * s, 'rgba(90,160,110,.5)'); rr(c, x - 5, 272, 10, 34, 3); c.fillStyle = 'rgba(110,80,50,.6)'; c.fill(); }
  // floor
  c.fillStyle = grad(c, 0, 300, 0, H, [[0, '#a8c98a'], [1, '#7fae62']]); c.fillRect(0, 300, W, 60);
  poly(c, [[252, 360], [282, 302], [330, 302], [368, 360]], '#e6d7b8');
  const leaf = (x, y, s, col, rot) => ell(c, x, y, 16 * s, 6.5 * s, col, rot);
  const plant = (x, y, s, col = '#2e8f5a') => { for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.42; leaf(x + Math.cos(a) * 20 * s, y + Math.sin(a) * 20 * s, s, i % 2 ? col : '#3fae6e', a); } };
  const pot = (x, y, s, col = '#c25e3c') => { poly(c, [[x - 17 * s, y], [x + 17 * s, y], [x + 12 * s, y + 26 * s], [x - 12 * s, y + 26 * s]], col); rr(c, x - 19 * s, y - 6 * s, 38 * s, 8 * s, 3); c.fillStyle = col; c.fill(); };
  // bench with pots
  rr(c, 36, 262, 210, 10, 3); c.fillStyle = '#8a5a33'; c.fill();
  line(c, 52, 272, 52, 306, '#6e4526', 6); line(c, 230, 272, 230, 306, '#6e4526', 6);
  pot(76, 236, 1); plant(76, 228, 0.95);
  pot(140, 236, 1, '#2e7d8f'); plant(140, 228, 0.9, '#2e7d5a');
  if (!v.has(3)) { pot(204, 236, 1, '#e8a13c'); plant(204, 228, 0.85); }
  else { ell(c, 204, 258, 20, 5, 'rgba(90,70,40,.25)'); }
  pot(420, 306, 1.25); plant(420, 296, 1.3);
  pot(512, 312, 1.05, '#7a4fd0'); plant(512, 302, 1.05, '#35855e');
  pot(96, 318, 1.15, '#2e8f86'); plant(96, 308, 1.15);
  // hero flower
  line(c, 300, 306, 300, 196, '#2e7d4a', 6);
  leaf(272, 262, 1.3, '#3fae6e', -0.6); leaf(330, 244, 1.3, '#2e8f5a', 0.5);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8; ell(c, 300 + Math.cos(a) * 34, 168 + Math.sin(a) * 34, 24, 13, v.has(0) ? '#8a5fe0' : '#ff7d9c', a); }
  circ(c, 300, 168, 21, '#ffd76a'); circ(c, 293, 162, 3, '#e8a13c'); circ(c, 307, 174, 3, '#e8a13c'); circ(c, 306, 160, 2.4, '#e8a13c');
  for (const [x, y, col] of [[196, 150, '#ff9d6a'], [408, 132, '#ff8fb3'], [468, 196, '#ffd76a'], [150, 196, '#c39af0']]) {
    line(c, x, y + 60, x, y + 12, '#2e7d4a', 4);
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6; ell(c, x + Math.cos(a) * 15, y + Math.sin(a) * 15, 12, 7, col, a); }
    circ(c, x, y, 9, '#fff3c8');
  }
  // butterfly
  if (!v.has(1)) { const x = 392, y = 84; ell(c, x - 15, y - 8, 17, 10, '#5ec8e8', -0.6); ell(c, x + 15, y - 8, 17, 10, '#5ec8e8', 0.6); ell(c, x - 12, y + 9, 13, 8, '#3a8fd0', 0.5); ell(c, x + 12, y + 9, 13, 8, '#3a8fd0', -0.5); ell(c, x, y, 4, 15, '#26324e'); curve(c, [[x, y - 13], [x - 10, y - 26], [x - 16, y - 28]], '#26324e', 2); curve(c, [[x, y - 13], [x + 10, y - 26], [x + 16, y - 28]], '#26324e', 2); }
  // bird on a branch
  curve(c, [[66, 118], [140, 96], [214, 112]], '#6e4526', 7);
  leaf(96, 102, 0.9, '#3fae6e', -0.5); leaf(178, 100, 0.9, '#2e8f5a', 0.4);
  if (v.has(5)) { ell(c, 148, 88, 17, 12, '#e64545', -0.25); circ(c, 162, 78, 9, '#e64545'); poly(c, [[170, 78], [182, 82], [170, 86]], '#e8a13c'); circ(c, 164, 76, 2, '#26324e'); poly(c, [[132, 92], [112, 104], [134, 102]], '#b03030'); }
  else { ell(c, 148, 88, 17, 12, '#3a8fd0', -0.25); circ(c, 162, 78, 9, '#3a8fd0'); poly(c, [[170, 78], [182, 82], [170, 86]], '#e8a13c'); circ(c, 164, 76, 2, '#26324e'); poly(c, [[132, 92], [112, 104], [134, 102]], '#2c6aa8'); ell(c, 148, 92, 10, 6, '#bfe3f5', -0.25); }
  // watering can
  const wx = 478, wy = 262, wc = v.has(2) ? '#e64545' : '#2e9d8f';
  rr(c, wx - 24, wy - 20, 48, 38, 8); c.fillStyle = wc; c.fill();
  poly(c, [[wx - 24, wy - 8], [wx - 52, wy - 26], [wx - 46, wy - 12], [wx - 24, wy + 6]], wc);
  circ(c, wx - 52, wy - 26, 7, wc);
  c.strokeStyle = wc; c.lineWidth = 6; c.beginPath(); c.arc(wx + 26, wy - 2, 15, -1.2, 1.2); c.stroke();
  line(c, wx - 12, wy - 20, wx + 12, wy - 20, 'rgba(0,0,0,.2)', 4);
  // hanging lantern + mushrooms + snail
  line(c, 300, 26, 300, 52, 'rgba(70,110,90,.7)', 3);
  if (v.has(4)) lantern(c, 300, 72, 16, '#8fa3a0', 'rgba(40,60,55,.4)'); else lantern(c, 300, 72, 16, '#ffd76a', 'rgba(140,90,20,.4)');
  const mush = (x, y, s) => { rr(c, x - 5 * s, y, 10 * s, 14 * s, 4); c.fillStyle = '#f2ead8'; c.fill(); c.beginPath(); c.arc(x, y + 2 * s, 15 * s, Math.PI, 0); c.fillStyle = '#d94f4f'; c.fill(); circ(c, x - 6 * s, y - 6 * s, 2.6 * s, '#fff'); circ(c, x + 5 * s, y - 9 * s, 2 * s, '#fff'); };
  mush(238, 330, 1); mush(262, 338, 0.7); if (!v.has(6)) mush(352, 332, 0.9);
  ell(c, 168, 344, 16, 7, '#a8c98a'); circ(c, 152, 336, 11, '#e8a13c'); c.strokeStyle = '#b87a28'; c.lineWidth = 2.4; c.beginPath(); c.arc(152, 336, 6.5, 0, TAU); c.stroke();
  line(c, 182, 340, 190, 328, '#7fae62', 2.6); circ(c, 191, 327, 2.6, '#26324e');
}

/* ---------------- 4 · Alpine Observatory ---------------- */
function alpine(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#101c3e'], [0.6, '#2c4470'], [1, '#5a7aa8']]); c.fillRect(0, 0, W, H);
  stars(c, 41, 130, 210);
  if (!v.has(6)) star(c, 96, 58, 10, '#ffe9a8');
  circ(c, 536, 54, 24, '#f2ead8'); circ(c, 526, 46, 21, '#16264c');
  // aurora
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(0, 92 + i * 16); c.bezierCurveTo(170, 30 + i * 14, 380, 130 + i * 10, 600, 58 + i * 16); c.lineTo(600, 92 + i * 16); c.bezierCurveTo(380, 160 + i * 10, 170, 62 + i * 14, 0, 124 + i * 16); c.closePath(); c.fillStyle = `rgba(${90 + i * 30},230,180,${0.13 - i * 0.03})`; c.fill(); }
  // mountains
  poly(c, [[-20, 262], [110, 118], [240, 262]], '#3d5a86');
  poly(c, [[76, 156], [110, 118], [146, 158], [126, 146], [110, 162], [94, 144]], '#eef4fb');
  poly(c, [[360, 262], [492, 104], [620, 262]], '#35507c');
  poly(c, [[454, 146], [492, 104], [532, 148], [510, 134], [492, 152], [474, 132]], '#eef4fb');
  poly(c, [[150, 262], [300, 150], [450, 262]], '#2c4470');
  poly(c, [[268, 182], [300, 150], [334, 184], [316, 170], [300, 188], [284, 168]], '#dfeaf6');
  // snowfield
  c.fillStyle = grad(c, 0, 252, 0, H, [[0, '#e8f0fa'], [1, '#b9cfe8']]); c.beginPath(); c.moveTo(0, 268); c.quadraticCurveTo(300, 238, 600, 268); c.lineTo(600, 360); c.lineTo(0, 360); c.fill();
  const r = rng(53); for (let i = 0; i < 46; i++) ell(c, r() * W, 282 + r() * 70, 12 + r() * 22, 3.5, 'rgba(255,255,255,.55)');
  const pine = (x, y, s, snow = true) => { rr(c, x - 4 * s, y - 16 * s, 8 * s, 18 * s, 2); c.fillStyle = '#5b3a22'; c.fill(); for (let i = 0; i < 3; i++) { const w = (40 - i * 10) * s, yy = y - 14 * s - i * 24 * s; poly(c, [[x - w / 2, yy], [x, yy - 34 * s], [x + w / 2, yy]], i % 2 ? '#1f5c46' : '#276e54'); if (snow) poly(c, [[x - w * 0.22, yy - 20 * s], [x, yy - 34 * s], [x + w * 0.22, yy - 20 * s], [x + w * 0.08, yy - 24 * s], [x, yy - 18 * s], [x - w * 0.08, yy - 24 * s]], 'rgba(240,248,255,.92)'); } };
  pine(52, 306, 1.15); pine(104, 318, 0.9); pine(548, 310, 1.2); pine(500, 324, 0.85, !v.has(4));
  // observatory
  rr(c, 238, 216, 124, 74, 6); c.fillStyle = '#8fa3c4'; c.fill();
  rr(c, 238, 216, 124, 14, 6); c.fillStyle = '#7488ac'; c.fill();
  c.beginPath(); c.arc(300, 218, 62, Math.PI, 0); c.fillStyle = '#d7e2f0'; c.fill();
  c.strokeStyle = 'rgba(90,115,155,.6)'; c.lineWidth = 3; c.beginPath(); c.arc(300, 218, 62, Math.PI, 0); c.stroke();
  poly(c, [[288, 160], [312, 160], [318, 218], [282, 218]], '#26324e');
  if (v.has(0)) { line(c, 300, 196, 356, 146, '#e8a13c', 13); circ(c, 360, 142, 11, '#c47f28'); }
  else { line(c, 300, 196, 248, 142, '#e8a13c', 13); circ(c, 244, 138, 11, '#c47f28'); }
  circ(c, 300, 200, 10, '#3d4a6e');
  rr(c, 288, 248, 24, 42, 4); c.fillStyle = '#5b3a22'; c.fill(); circ(c, 306, 270, 2.6, '#ffd76a');
  rr(c, 252, 238, 18, 18, 3); c.fillStyle = '#ffcf6a'; c.fill(); rr(c, 330, 238, 18, 18, 3); c.fillStyle = '#ffcf6a'; c.fill();
  lantern(c, 226, 252, 11, '#ffd76a', 'rgba(140,90,20,.4)'); lantern(c, 376, 252, 11, '#ffd76a', 'rgba(140,90,20,.4)');
  // cabin
  rr(c, 96, 252, 104, 52, 4); c.fillStyle = '#7c4f2c'; c.fill();
  for (let i = 0; i < 4; i++) line(c, 98, 264 + i * 11, 198, 264 + i * 11, 'rgba(50,30,14,.45)', 2.4);
  poly(c, [[86, 254], [148, 216], [210, 254]], '#5b3a22');
  poly(c, [[96, 246], [148, 216], [200, 246], [184, 240], [148, 224], [112, 240]], '#eef4fb');
  rr(c, 176, 222, 14, 24, 2); c.fillStyle = '#8a8f9a'; c.fill();
  const puff = (x, y, s, a) => { circ(c, x, y, 9 * s, `rgba(240,246,252,${a})`); circ(c, x + 9 * s, y + 3 * s, 7 * s, `rgba(240,246,252,${a})`); };
  puff(186, 208, 1, 0.9); puff(196, 190, 1.25, 0.75); if (!v.has(2)) puff(210, 168, 1.55, 0.55);
  rr(c, 112, 266, 20, 20, 3); c.fillStyle = v.has(1) ? '#3d5a86' : '#ffcf6a'; c.fill();
  line(c, 122, 266, 122, 286, '#5b3a22', 2.4); line(c, 112, 276, 132, 276, '#5b3a22', 2.4);
  rr(c, 150, 264, 22, 40, 3); c.fillStyle = '#4a2e18'; c.fill();
  star(c, 161, 278, 6, '#ffd76a');
  // snowman + sled + sign
  circ(c, 452, 318, 24, '#f4f9fd'); circ(c, 452, 282, 16, '#f4f9fd');
  circ(c, 446, 278, 2.2, '#26324e'); circ(c, 458, 278, 2.2, '#26324e');
  poly(c, [[452, 282], [472, 286], [452, 288]], '#e87a2e');
  rr(c, 436, 292, 32, 9, 4); c.fillStyle = v.has(5) ? '#2e9d8f' : '#d94f4f'; c.fill();
  rr(c, 458, 298, 9, 24, 4); c.fillStyle = v.has(5) ? '#2e9d8f' : '#d94f4f'; c.fill();
  circ(c, 452, 312, 2.6, '#26324e'); circ(c, 452, 324, 2.6, '#26324e');
  line(c, 438, 306, 412, 290, '#6e4526', 4); line(c, 466, 306, 490, 288, '#6e4526', 4);
  const sledCol = v.has(3) ? '#7a4fd0' : '#c23b3b';
  rr(c, 150, 326, 74, 9, 4); c.fillStyle = sledCol; c.fill();
  for (let i = 0; i < 4; i++) line(c, 160 + i * 18, 326, 160 + i * 18, 335, 'rgba(0,0,0,.25)', 3);
  curve(c, [[148, 344], [186, 352], [232, 342]], '#8a6a3c', 4); curve(c, [[232, 342], [244, 338], [242, 328]], '#8a6a3c', 4);
  line(c, 160, 335, 158, 345, '#8a6a3c', 4); line(c, 214, 335, 216, 344, '#8a6a3c', 4);
  line(c, 404, 330, 404, 282, '#6e4526', 6);
  if (v.has(6 + 1)) { /* unreachable guard */ }
  poly(c, [[404, 284], [446, 284], [456, 293], [446, 302], [404, 302]], '#8a5a33');
  star(c, 424, 293, 7, '#ffe9a8');
}

/* ---------------- 5 · The Corner Bookshop ---------------- */
function bookshop(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#4a3226'], [1, '#2e2018']]); c.fillRect(0, 0, W, H);
  glow(c, 300, 150, 300, 'rgba(255,190,110,.16)');
  const shelf = (x, y, w, seed, heroAt = -1, heroCol = '#d94f4f') => {
    rr(c, x - 6, y - 64, w + 12, 72, 4); c.fillStyle = '#5e3f2a'; c.fill();
    const r = rng(seed); let bx = x;
    const cols = ['#a8503c', '#2e7d74', '#e8a13c', '#4f6fb0', '#7a4fd0', '#c25e7a', '#5a8f4a', '#d9c9a8'];
    let i = 0;
    while (bx < x + w - 12) { const bw = 11 + r() * 8, bh = 42 + r() * 14; rr(c, bx, y - bh, bw, bh, 2); c.fillStyle = i === heroAt ? heroCol : cols[(r() * cols.length) | 0]; c.fill(); line(c, bx + 2, y - bh + 8, bx + bw - 2, y - bh + 8, 'rgba(255,240,210,.65)', 2); bx += bw + 2.5; i++; }
    rr(c, x - 8, y, w + 16, 8, 3); c.fillStyle = '#7c5436'; c.fill();
  };
  shelf(28, 108, 168, 61, v.has(0) ? 4 : -1, '#2ee6c8');
  shelf(28, 196, 168, 67); shelf(404, 108, 168, 71); shelf(404, 196, 168, 73);
  // arched window, centre
  rr(c, 238, 36, 124, 168, 58); c.fillStyle = '#1c2c52'; c.fill();
  c.save(); rr(c, 238, 36, 124, 168, 58); c.clip();
  stars(c, 83, 46, 190); circ(c, 326, 74, 17, '#f2ead8'); circ(c, 318, 68, 15, '#1c2c52');
  poly(c, [[238, 204], [282, 150], [330, 204]], '#141f3c'); poly(c, [[300, 204], [344, 162], [362, 204]], '#101a34');
  c.restore();
  c.strokeStyle = '#8a5a33'; c.lineWidth = 7; rr(c, 238, 36, 124, 168, 58); c.stroke();
  line(c, 300, 38, 300, 204, '#8a5a33', 5); line(c, 240, 122, 360, 122, '#8a5a33', 5);
  // clock
  circ(c, 112, 42, 27, '#f2ead8'); c.strokeStyle = '#8a5a33'; c.lineWidth = 5; c.beginPath(); c.arc(112, 42, 27, 0, TAU); c.stroke();
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; line(c, 112 + Math.cos(a) * 21, 42 + Math.sin(a) * 21, 112 + Math.cos(a) * 24.5, 42 + Math.sin(a) * 24.5, '#5b3a22', 2); }
  const ha = v.has(1) ? -0.5 : -2.2, ma = v.has(1) ? 2.4 : 0.9;
  line(c, 112, 42, 112 + Math.cos(ha) * 13, 42 + Math.sin(ha) * 13, '#26324e', 4.4);
  line(c, 112, 42, 112 + Math.cos(ma) * 19, 42 + Math.sin(ma) * 19, '#26324e', 3);
  circ(c, 112, 42, 3.4, '#c23b3b');
  // poster
  rr(c, 452, 22, 74, 52, 4); c.fillStyle = '#f2dfba'; c.fill(); c.strokeStyle = '#8a5a33'; c.lineWidth = 3.4; c.stroke();
  if (v.has(6)) { circ(c, 489, 44, 14, '#e8a13c'); star(c, 489, 44, 8, '#fff3c8'); }
  else { poly(c, [[470, 62], [489, 30], [508, 62]], '#2e7d74'); poly(c, [[481, 44], [489, 30], [497, 44], [489, 39]], '#f4f9fd'); }
  rr(c, 466, 66, 46, 4, 2); c.fillStyle = '#8a5a33'; c.fill();
  // floor + rug
  c.fillStyle = '#3c2a1e'; c.fillRect(0, 300, W, 60);
  for (let i = 0; i < 8; i++) line(c, i * 78, 300, i * 78 - 22, 360, 'rgba(0,0,0,.3)', 3);
  ell(c, 300, 334, 168, 24, '#7a3049'); ell(c, 300, 334, 140, 18, '#93395a'); ell(c, 300, 334, 104, 12, '#7a3049');
  // reading chair + lamp
  rr(c, 240, 238, 92, 62, 16); c.fillStyle = '#2e6e64'; c.fill();
  rr(c, 228, 262, 26, 44, 12); c.fillStyle = '#276258'; c.fill();
  rr(c, 318, 262, 26, 44, 12); c.fillStyle = '#276258'; c.fill();
  rr(c, 252, 252, 68, 34, 10); c.fillStyle = '#37907f'; c.fill();
  rr(c, 268, 258, 36, 26, 6); c.fillStyle = '#e8a13c'; c.fill(); star(c, 286, 271, 8, '#fff3c8');
  line(c, 392, 306, 392, 222, '#3c2a1e', 6); ell(c, 392, 310, 24, 6, '#3c2a1e');
  glow(c, 392, 208, 74, 'rgba(255,205,120,.4)');
  poly(c, [[366, 222], [378, 186], [406, 186], [418, 222]], v.has(2) ? '#7a4fd0' : '#f2c14e');
  circ(c, 392, 216, 7, '#fff0c0');
  // globe
  line(c, 150, 306, 150, 272, '#5b3a22', 6); ell(c, 150, 310, 30, 7, '#5b3a22');
  circ(c, 150, 240, 34, '#4f8fc4');
  ell(c, 136, 228, 15, 10, '#7fae62', -0.4); ell(c, 164, 252, 13, 9, '#7fae62', 0.4); ell(c, 158, 222, 9, 6, '#9ed67a', 0.2);
  if (v.has(3)) ell(c, 128, 256, 12, 8, '#7fae62', 0.5);
  c.strokeStyle = 'rgba(240,248,255,.5)'; c.lineWidth = 2; c.beginPath(); c.ellipse(150, 240, 34, 12, 0, 0, TAU); c.stroke();
  c.beginPath(); c.ellipse(150, 240, 13, 34, 0, 0, TAU); c.stroke();
  // plant + teapot table
  potPlant(c, 486, 286, v.has(4));
  rr(c, 52, 286, 74, 8, 3); c.fillStyle = '#7c5436'; c.fill();
  line(c, 62, 294, 62, 322, '#5e3f2a', 6); line(c, 116, 294, 116, 322, '#5e3f2a', 6);
  ell(c, 84, 272, 19, 14, '#c25e7a'); circ(c, 84, 258, 5, '#93395a');
  poly(c, [[100, 268], [116, 258], [104, 278]], '#c25e7a');
  curve(c, [[64, 266], [50, 260], [52, 246]], '#93395a', 4.4);
  curve(c, [[84, 248], [78, 236], [86, 226]], 'rgba(255,255,255,.6)', 3);
  rr(c, 104, 274, 16, 12, 3); c.fillStyle = '#f2ead8'; c.fill();
  if (!v.has(5)) cat(c, 300, 330, 0.95, '#4a3428', '#ffd76a');
  // ladder
  line(c, 420, 300, 452, 120, '#8a5a33', 6); line(c, 452, 300, 484, 120, '#8a5a33', 6);
  for (let i = 0; i < 6; i++) line(c, 425 + i * 5.4, 272 - i * 27, 457 + i * 5.4, 272 - i * 27, '#a87444', 5);
}
function potPlant(c, x, y, fewer) {
  poly(c, [[x - 20, y], [x + 20, y], [x + 14, y + 30], [x - 14, y + 30]], '#c25e3c');
  rr(c, x - 22, y - 7, 44, 9, 3); c.fillStyle = '#c25e3c'; c.fill();
  const n = fewer ? 4 : 8;
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.4; ell(c, x + Math.cos(a) * 26, y - 12 + Math.sin(a) * 26, 19, 7.5, i % 2 ? '#2e8f5a' : '#3fae6e', a); }
}

/* ---------------- 6 · Coral Reef Treasure ---------------- */
function reef(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#2e9dc4'], [0.55, '#1e7fa8'], [1, '#14506e']]); c.fillRect(0, 0, W, H);
  for (let i = 0; i < 5; i++) poly(c, [[60 + i * 118, 0], [104 + i * 118, 0], [150 + i * 118, 300], [96 + i * 118, 300]], 'rgba(255,255,220,.07)');
  const r = rng(97); for (let i = 0; i < 80; i++) circ(c, r() * W, r() * 300, 0.8 + r() * 1.8, 'rgba(255,255,255,.35)');
  // sand
  c.beginPath(); c.moveTo(0, 306); c.quadraticCurveTo(300, 282, 600, 308); c.lineTo(600, 360); c.lineTo(0, 360); c.fillStyle = grad(c, 0, 292, 0, H, [[0, '#eed9a8'], [1, '#d9bc7e']]); c.fill();
  const r2 = rng(101); for (let i = 0; i < 40; i++) ell(c, r2() * W, 314 + r2() * 40, 8 + r2() * 14, 2.6, 'rgba(180,145,90,.35)');
  const coral = (x, y, s, col) => { c.strokeStyle = col; c.lineCap = 'round'; const branch = (bx, by, a, len, w, d) => { if (!d) { circ(c, bx, by, w * 0.75, col); return; } const ex = bx + Math.cos(a) * len, ey = by + Math.sin(a) * len; line(c, bx, by, ex, ey, col, w); branch(ex, ey, a - 0.42, len * 0.74, w * 0.72, d - 1); branch(ex, ey, a + 0.38, len * 0.74, w * 0.72, d - 1); }; branch(x, y, -Math.PI / 2, 30 * s, 9 * s, 4); };
  coral(66, 322, 1.15, '#ff7d9c'); coral(540, 326, 1.25, '#ff9d6a'); coral(452, 332, 0.8, '#c39af0');
  const weed = (x, y, s, col = '#2e9d6e') => { for (let i = -1; i <= 1; i++) curve(c, [[x + i * 9 * s, y], [x + i * 14 * s, y - 34 * s], [x + i * 7 * s, y - 62 * s]], col, 6 * s); };
  weed(140, 330, 1); weed(492, 334, 0.9, '#35b57e'); weed(238, 338, 0.75);
  // anemone
  for (let i = 0; i < 14; i++) { const a = Math.PI + i * Math.PI / 13; curve(c, [[196, 322], [196 + Math.cos(a) * 20, 322 + Math.sin(a) * 20], [196 + Math.cos(a) * 30, 322 + Math.sin(a) * 30 - 6]], v.has(5) ? '#5ec8e8' : '#ff8fb3', 5); }
  ell(c, 196, 326, 26, 10, v.has(5) ? '#3a8fd0' : '#d95e8f');
  // fish
  const fish = (x, y, s, col, flip = 1) => { ell(c, x, y, 22 * s, 12 * s, col); poly(c, [[x - 20 * s * flip, y], [x - 36 * s * flip, y - 13 * s], [x - 36 * s * flip, y + 13 * s]], col); ell(c, x + 2 * s * flip, y - 12 * s, 10 * s, 6 * s, col, -0.4 * flip); circ(c, x + 13 * s * flip, y - 3 * s, 3 * s, '#123'); circ(c, x + 14 * s * flip, y - 4 * s, 1.2 * s, '#fff'); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3 * s; c.beginPath(); c.arc(x + 4 * s * flip, y, 10 * s, -1, 1, flip < 0); c.stroke(); };
  fish(120, 92, 1, '#ffb347'); fish(182, 70, 0.8, '#ff8fb3'); fish(96, 140, 0.75, '#5ec8e8');
  fish(430, 84, 0.95, v.has(0) ? '#9a5fe0' : '#ffd76a', -1); fish(496, 126, 0.8, '#ff7d6a', -1); fish(392, 138, 0.7, '#8fe3a0', -1);
  fish(300, 64, 0.85, '#ff9d6a');
  // turtle
  if (!v.has(1)) {
    const x = 300, y = 168;
    ell(c, x - 44, y + 16, 17, 8, '#5a9d6e', 0.6); ell(c, x + 40, y + 20, 17, 8, '#5a9d6e', -0.5);
    ell(c, x, y, 52, 34, '#3f7d54'); ell(c, x, y - 4, 42, 26, '#57a06e');
    for (const [dx, dy] of [[-20, -10], [4, -16], [24, -6], [-8, 6], [16, 10]]) poly(c, [[x + dx - 11, y + dy], [x + dx, y + dy - 9], [x + dx + 11, y + dy], [x + dx, y + dy + 9]], '#2e5c3e');
    circ(c, x + 60, y - 8, 14, '#6eb57e'); circ(c, x + 65, y - 12, 2.6, '#123');
    ell(c, x - 34, y - 22, 16, 7, '#5a9d6e', -0.7);
  }
  // seahorse
  const sx = 512, sy = 216, sc = v.has(6) ? '#ff7d9c' : '#ffb347';
  curve(c, [[sx, sy - 34], [sx + 22, sy - 8], [sx + 4, sy + 22]], sc, 13);
  curve(c, [[sx + 4, sy + 22], [sx - 16, sy + 40], [sx + 2, sy + 48]], sc, 8);
  circ(c, sx - 2, sy - 40, 12, sc); poly(c, [[sx - 12, sy - 42], [sx - 30, sy - 36], [sx - 12, sy - 32]], sc);
  poly(c, [[sx + 8, sy - 50], [sx + 16, sy - 62], [sx + 18, sy - 46]], sc);
  circ(c, sx - 6, sy - 43, 2.4, '#123');
  ell(c, sx + 16, sy - 16, 13, 6, 'rgba(255,255,255,.5)', -0.7);
  // treasure chest
  const cx = 318, cy = 318;
  rr(c, cx - 46, cy - 26, 92, 44, 6); c.fillStyle = '#7c4f2c'; c.fill();
  if (v.has(2)) { rr(c, cx - 46, cy - 52, 92, 28, 12); c.fillStyle = '#8a5a33'; c.fill(); }
  else {
    c.save(); c.translate(cx - 46, cy - 26); c.rotate(-0.62); rr(c, 0, -26, 92, 28, 12); c.fillStyle = '#8a5a33'; c.fill(); c.restore();
    for (let i = 0; i < 9; i++) circ(c, cx - 34 + i * 9, cy - 30 - Math.sin(i * 1.7) * 5, 7, '#ffd76a');
    star(c, cx - 14, cy - 40, 8, '#ff8fb3'); star(c, cx + 18, cy - 42, 7, '#5ec8e8');
    glow(c, cx, cy - 34, 62, 'rgba(255,215,106,.4)');
  }
  rr(c, cx - 8, cy - 30, 16, 24, 4); c.fillStyle = '#e8a13c'; c.fill(); circ(c, cx, cy - 18, 4, '#7c4f10');
  line(c, cx - 46, cy - 4, cx + 46, cy - 4, 'rgba(50,30,14,.5)', 4);
  // starfish + shells + bubbles
  star(c, 116, 338, 17, v.has(3) ? '#5ec8e8' : '#ff9d6a', -Math.PI / 2);
  circ(c, 116, 338, 3, 'rgba(255,255,255,.8)');
  ell(c, 416, 342, 15, 9, '#ffd9e8'); c.strokeStyle = '#d98fb3'; c.lineWidth = 2; for (let i = -2; i <= 2; i++) line(c, 416, 348, 416 + i * 6, 334, '#d98fb3', 1.8);
  const bub = (x, y, r) => { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); circ(c, x - r * 0.35, y - r * 0.35, r * 0.22, 'rgba(255,255,255,.9)'); };
  bub(238, 120, 9); bub(254, 92, 7); bub(242, 62, 5.5);
  if (!v.has(4)) { bub(368, 108, 10); bub(386, 76, 7.5); bub(374, 44, 5.5); }
  // jellyfish
  const jx = 72, jy = 196;
  c.beginPath(); c.arc(jx, jy, 26, Math.PI, 0); c.fillStyle = 'rgba(255,160,200,.75)'; c.fill();
  ell(c, jx, jy, 26, 7, 'rgba(255,140,190,.8)');
  for (let i = -2; i <= 2; i++) curve(c, [[jx + i * 10, jy + 4], [jx + i * 13, jy + 30], [jx + i * 9, jy + 54]], 'rgba(255,170,210,.75)', 4);
  circ(c, jx - 8, jy - 12, 3, 'rgba(255,255,255,.85)'); circ(c, jx + 9, jy - 16, 2.4, 'rgba(255,255,255,.85)');
}

export const SCENES = [
  { id: 'market', title: 'Lantern Night Market', sub: 'Two stalls, one cat, seven quiet changes', paint: market,
    diffs: [[528, 52, 34, 'The moon filled in'], [154, 92, 26, 'A bulb went dark'], [142, 182, 44, 'The awning changed colour'], [300, 118, 40, 'The hero lantern turned violet'], [452, 139, 34, 'The sign swapped its fish for a star'], [300, 244, 34, 'The vendor lost his hat'], [86, 306, 36, 'The cat slipped away']] },
  { id: 'harbor', title: 'Harbor at Dawn', sub: 'First light, last gull, a boat about to leave', paint: harbor,
    diffs: [[150, 76, 44, 'The lighthouse beam switched on'], [322, 220, 38, 'The sail stripe changed colour'], [314, 186, 30, 'The flag became a pennant'], [430, 92, 30, 'A gull flew off'], [452, 314, 32, 'The buoy changed colour'], [519, 215, 26, 'The cottage window went dark'], [75, 318, 32, 'A crate was carried away']] },
  { id: 'greenhouse', title: 'The Glass Greenhouse', sub: 'Everything grows here, including the differences', paint: greenhouse,
    diffs: [[300, 168, 52, 'The great flower turned violet'], [392, 84, 38, 'The butterfly left'], [462, 256, 44, 'The watering can turned red'], [204, 240, 38, 'A potted plant vanished'], [300, 72, 30, 'The hanging lantern went out'], [148, 86, 38, 'The bird changed colour'], [352, 330, 28, 'A mushroom shrank away']] },
  { id: 'alpine', title: 'Alpine Observatory', sub: 'Aurora, snow, and a telescope with opinions', paint: alpine,
    diffs: [[300, 168, 62, 'The telescope swung round'], [122, 276, 30, 'The cabin window went dark'], [204, 180, 40, 'A smoke puff drifted off'], [188, 332, 46, 'The sled changed colour'], [500, 292, 40, 'A pine lost its snow'], [452, 300, 40, 'The snowman swapped his scarf'], [96, 58, 28, 'The brightest star winked out']] },
  { id: 'bookshop', title: 'The Corner Bookshop', sub: 'Warm lamps, cold moonlight, one sleeping cat', paint: bookshop,
    diffs: [[76, 72, 40, 'A book spine glows teal'], [112, 42, 34, 'The clock jumped'], [392, 204, 40, 'The lampshade turned violet'], [132, 252, 36, 'The globe grew a continent'], [486, 252, 46, 'The plant lost half its leaves'], [300, 330, 40, 'The cat left the rug'], [489, 46, 38, 'The poster changed its picture']] },
  { id: 'reef', title: 'Coral Reef Treasure', sub: 'Down where the twin currents meet', paint: reef,
    diffs: [[430, 84, 40, 'A fish turned violet'], [300, 168, 64, 'The turtle swam away'], [318, 292, 56, 'The treasure chest closed'], [116, 338, 30, 'The starfish changed colour'], [376, 80, 42, 'A stream of bubbles stopped'], [196, 316, 42, 'The anemone turned blue'], [512, 210, 44, 'The seahorse blushed pink']] },
];
