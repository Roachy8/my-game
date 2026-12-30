// Everything visual is drawn in code: a jointed figure is painted, then snapped to a limited palette with a hard ink outline.
const INK = '#0d0b12';
const SKIN_R = ['#f4bb92', '#dd9469', '#a85c40'], SKIN_T = ['#f8cfa8', '#e6ab80', '#b5744f'];
const LOOK = {
  ricky: {
    name: 'RICKY', skin: SKIN_R, top: ['#4a4c5a', '#282a34', '#14151c'], leg: ['#3d3f4b', '#20222a', '#101117'],
    T: 57, up: 30, fo: 29, th: 41, sh: 40, arm: [12.5, 12, 9], fore: [9, 10, 6.5], thigh: [18, 17.5, 15], shin: [11, 12.5, 7.5], fist: 8.5, head: 1.02,
    pal: ['#8d9099', '#5f626b', '#3b3d45', '#4b4842', '#2e2c29', '#1b1a18', '#2a211e', '#171212', '#5a4a42', '#c96f5c', '#7c2a2a', '#fff6ea', '#c9b8a8', '#e8a07c', '#3ddc84', '#35c8e8', '#ffffff', '#cfd8ee', '#8fa3cc']
  },
  terry: {
    name: 'TERRY', skin: SKIN_T, top: ['#46609c', '#293c6e', '#172345'], leg: ['#3d568e', '#243560', '#141e3c'],
    T: 60, up: 31, fo: 31, th: 43, sh: 43, arm: [10, 9.5, 8], fore: [8, 8, 7], thigh: [13.5, 12.5, 10], shin: [10, 10, 9], fist: 7.5, head: .98,
    pal: ['#ffffff', '#d5dbe8', '#a4aec6', '#7a2340', '#4d1428', '#a84560', '#1a1518', '#352b2d', '#54484a', '#2a2126', '#6b6470', '#c96f5c', '#7c2a2a', '#c9c2b0', '#8f8a7c', '#5f3a2a', '#8a5a34', '#e8b34a', '#c4524c', '#4f9a45', '#f08a2c', '#cf8a3c', '#ffe48a', '#1d5a48']
  },
  allan: {
    name: 'ALLAN', skin: ['#f6c8a2', '#e2a47c', '#ad6c4a'], top: ['#45435a', '#252433', '#13121c'], leg: ['#767a88', '#555865', '#383a46'],
    T: 60, up: 31, fo: 31, th: 43, sh: 43, arm: [12, 11.5, 10], fore: [10, 10, 8], thigh: [15.5, 15.5, 14], shin: [9.5, 11, 7], fist: 7.8, head: 1,
    pal: ['#ffffff', '#d5dbe8', '#a4aec6', '#1a1518', '#352b2d', '#54484a', '#c96f5c', '#7c2a2a', '#e2622e', '#bfe4ff', '#3ddc84', '#12351f', '#2a7fff']
  }
};
const BRUISE = ['#6a3f72', '#9a5878', '#c4524c', '#8fd3ff', '#f3dfb8'];
for (const k in LOOK) { const L = LOOK[k]; L.id = k; L.pal = [INK, ...L.skin, ...L.top, ...L.leg, ...L.pal, ...BRUISE]; }

// ---------- palette snapping ----------
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const u32 = ([r, g, b]) => (255 << 24 | b << 16 | g << 8 | r) >>> 0;
function snapper(L) {
  const P = L.pal.map(hex), U = P.map(u32), lut = new Uint32Array(32768);
  return (r, g, b) => {
    const k = (r >> 3) << 10 | (g >> 3) << 5 | b >> 3;
    if (lut[k]) return lut[k];
    let best = 0, bd = 1e9;
    for (let i = 0; i < P.length; i++) { const p = P[i], d = 2 * (p[0] - r) ** 2 + 4 * (p[1] - g) ** 2 + 3 * (p[2] - b) ** 2; if (d < bd) { bd = d; best = i; } }
    return lut[k] = U[best];
  };
}
for (const k in LOOK) LOOK[k].snap = snapper(LOOK[k]);
function pixelate(c, g, L, ink, flash, X = 0, Y = 0, w = c.width, h = c.height) {
  const im = g.getImageData(X, Y, w, h), d = im.data, out = new Uint32Array(w * h), A = 118, S = L.snap;
  const ik = u32(hex(ink || INK));
  for (let y = 1, i; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    i = y * w + x; const a = d[i * 4 + 3];
    if (a > A) out[i] = flash || S(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
    else if (d[i * 4 - 1] > A || d[i * 4 + 7] > A || d[(i - w) * 4 + 3] > A || d[(i + w) * 4 + 3] > A) out[i] = ik;
  }
  new Uint32Array(d.buffer).set(out); g.putImageData(im, X, Y);
}

// ---------- shape helpers ----------
function blob(g, p) {
  g.beginPath(); const n = p.length;
  g.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2);
  for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
  g.closePath();
}
const fb = (g, c, p) => { blob(g, p); g.fillStyle = c; g.fill(); };
const ob = (g, p, w = 2) => { blob(g, p); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); };
function ln(g, c, w, ...p) { g.beginPath(); g.moveTo(p[0], p[1]); if (p.length === 4) g.lineTo(p[2], p[3]); else g.quadraticCurveTo(p[2], p[3], p[4], p[5]); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); }
function el(g, c, x, y, rx, ry, r = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7); g.fillStyle = c; g.fill(); }
function cap(g, ax, ay, bx, by, ra, rm, rb) {
  const t = Math.atan2(by - ay, bx - ax), nx = Math.sin(t), ny = -Math.cos(t), mx = (ax + bx) / 2, my = (ay + by) / 2, q = 2 * rm - (ra + rb) / 2;
  g.beginPath(); g.arc(ax, ay, ra, t + Math.PI / 2, t + Math.PI * 1.5);
  g.quadraticCurveTo(mx + nx * q, my + ny * q, bx + nx * rb, by + ny * rb);
  g.arc(bx, by, rb, t - Math.PI / 2, t + Math.PI / 2);
  g.quadraticCurveTo(mx - nx * q, my - ny * q, ax - nx * ra, ay - ny * ra); g.closePath();
}
function capInk(g, a, b, r) { cap(g, a[0], a[1], b[0], b[1], ...r); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke(); }
function capTone(g, a, b, r, c) {
  const m = r[1], f = (k, o, col) => { cap(g, a[0] + o * m, a[1] - o * m, b[0] + o * m, b[1] - o * m, r[0] * k, r[1] * k, r[2] * k); g.fillStyle = col; g.fill(); };
  f(1, 0, c[2]); f(.8, .17, c[1]); f(.3, .42, c[0]);
}
function ik(a, t, l1, l2, dir) {
  let dx = t[0] - a[0], dy = t[1] - a[1], d = Math.hypot(dx, dy) || .01, m = l1 + l2 - .5;
  if (d > m) { dx *= m / d; dy *= m / d; d = m; }
  const n = Math.abs(l1 - l2) + 6; if (d < n) { dx *= n / d; dy *= n / d; d = n; }
  const e = [a[0] + dx, a[1] + dy], A = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), b = Math.atan2(dy, dx) + dir * A;
  return [[a[0] + l1 * Math.cos(b), a[1] + l1 * Math.sin(b)], e];
}
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------- heads (centre 0,0; facing right in three-quarter view). face: 0 calm 1 shout 2 hurt 3 out 4 grin ----------
// damage tiers: 1 scuffed, 2 black eye and split lip, 3 swollen, sweating and patched up
function bruises(g, d, m) {
  if (d < 1) return; const [P, K, S] = BRUISE;
  el(g, K, m.cx, m.cy, 3.6, 2.4); for (const i of [0, 1, 2]) ln(g, S, .9, m.cx - 4 + i * 2.6, m.cy - 1.5, m.cx - 2.2 + i * 2.6, m.cy + 2);
  if (d > 1) { el(g, K, m.x2 + .4, m.ey + 1, 5, 4.8); el(g, P, m.x2 + .6, m.ey + 1.8, 4, 3.3); el(g, S, m.mx + 4.5, m.my + .6, 1.8, 1.4); }
  if (d > 2) { el(g, K, m.x1 - 1, m.ey + 5, 6.2, 3.4); el(g, S, m.x1 - 2, m.ey + 5.4, 3.4, 1.8); }
}
function sweat(g, d, m) {
  if (d < 3) return; const B = BRUISE;
  g.save(); g.translate(m.x1 - 5, m.ey - 4.5); g.rotate(-.5); g.fillStyle = INK; g.fillRect(-5, -2.3, 10, 4.6); g.fillStyle = B[4]; g.fillRect(-4.3, -1.6, 8.6, 3.2); g.fillStyle = '#c9b8a8'; g.fillRect(-1, -1.2, 2, 2.4); g.restore();
  for (const [x, y] of [[-12, 1], [m.x1 + 6, m.ey - 7], [17, 7]]) { el(g, B[3], x, y, 1.2, 2); el(g, '#ffffff', x - .3, y - .6, .5, .7); }
}
function eyes(g, f, y, x1, x2, w, d = 0) {
  for (const [x, k] of [[x1, 1], [x2, .8]]) {
    const W = w * k; if (d > 1 && x === x2 && f !== 3 && f !== 2) { ln(g, INK, 1.7, x - W, y + .4, x, y + 1.6, x + W, y + .2); continue; }
    if (f === 3) { ln(g, INK, 1.3, x - 2.5, y - 2, x + 2.5, y + 2); ln(g, INK, 1.3, x + 2.5, y - 2, x - 2.5, y + 2); }
    else if (f === 2) ln(g, INK, 1.5, x - W, y - .5, x, y + 2, x + W, y - .5);
    else if (f === 4) ln(g, INK, 1.6, x - W, y + 1, x, y - 2, x + W, y + 1);
    else { el(g, '#fff6ea', x, y + .3, W, 1.9); el(g, INK, x + 1, y + .2, 1.7, 2); ln(g, INK, 1.4, x - W, y, x, y - 2.8, x + W, y - .6); }
  }
}
function headRicky(g, f, dm = 0) {
  const [l, m, d] = SKIN_R;
  // ear and the short hair above it
  el(g, INK, -16.5, 1, 5.4, 7.2); el(g, m, -16.5, 1, 4.2, 6); ln(g, d, 1.3, -18, -2, -14, 0, -17, 4);
  const face = [[-17, -14], [-18, 4], [-14, 17], [-3, 25], [10, 25], [19, 15], [20, 1], [18, -13], [0, -18]];
  ob(g, face, 2.4); fb(g, d, face);
  fb(g, m, [[-11, -14], [-12, 4], [-8, 16], [2, 23], [11, 23], [18, 14], [19.5, 1], [17.5, -13], [3, -18]]);
  fb(g, l, [[-3, -9], [-4, 1], [0, 5], [5, 1], [7, -8]]); fb(g, l, [[12, -8], [15, 3], [18, 2], [18, -8]]);
  el(g, '#e8a07c', -3, 4.5, 4, 2.6); el(g, '#e8a07c', 17, 4.5, 2, 2.4);
  fb(g, '#171212', [[-18, -13], [-17.5, 0], [-13, 1], [-12, -13]]);
  // full beard wrapping the jaw
  const beard = [[-17, -3], [-18, 10], [-15, 22], [-6, 31], [6, 34], [16, 29], [21, 18], [20, 8], [15, 8], [8, 7], [1, 8.5], [-5, 13], [-11, 7], [-13, -2]];
  ob(g, beard, 1.6); fb(g, '#171212', beard);
  fb(g, '#2a211e', [[-10, 14], [-6, 24], [4, 30], [14, 26], [17, 18], [8, 21], [-3, 18]]);
  for (const [x, y, X, Y] of [[-12, 14, -8, 22], [-6, 21, -2, 28], [2, 24, 4, 31], [9, 24, 10, 30], [15, 19, 14, 26]]) ln(g, '#5a4a42', .9, x, y, X, Y);
  // mouth
  if (f === 1 || f === 2) { el(g, INK, 9, 15.5, 6.5, 5); el(g, '#7c2a2a', 9, 16.4, 5.2, 3.4); fb(g, '#fff6ea', [[4, 12.4], [4.5, 14.6], [13.5, 14.6], [14, 12.4]]); }
  else if (f === 4) { fb(g, INK, [[1, 12], [5, 19], [14, 18], [17, 11.5]]); fb(g, '#fff6ea', [[3, 13], [6, 16], [13, 15.6], [15.5, 12.6]]); }
  else { ln(g, '#c96f5c', 2.6, 4, 15.5, 9, 17, 14, 15); ln(g, INK, 1, 3.5, 14.4, 9, 15.4, 15, 14); }
  fb(g, '#171212', [[-1, 13], [2, 7.5], [9, 6.6], [16, 7.5], [19, 13], [14, 11.6], [9, 11.4], [4, 12]]);
  // broad nose
  el(g, d, 10, 4.6, 5.6, 2.9); el(g, m, 10.2, 3, 4.8, 3); el(g, l, 11, 1.4, 2.3, 2.6); el(g, INK, 7.6, 5.7, 1.2, .8); el(g, INK, 12.8, 5.7, 1.1, .8);
  const mk1 = { cx: -4, cy: 4.6, x1: 2, x2: 15, ey: -3.5, mx: 9, my: 15 }; bruises(g, dm, mk1);
  eyes(g, f, -3.5, 2, 15, 4.6, dm); sweat(g, dm, mk1);
  const a = f === 1 ? 2 : f === 2 ? -1.5 : 0;
  ln(g, '#171212', 2.7, -4, -9.5 - a * .5, 1, -12, 6.5, -8.5 + a); ln(g, '#171212', 2.6, 11.5, -8.5 + a, 15, -11.5, 19, -9.5 - a * .5);
  el(g, d, -5, 0, .7, .7); el(g, d, 5.5, -.5, .6, .6);
  // the cap: crown, panel seam, curved brim (knocked askew when hurt)
  g.save(); if (dm > 1) { g.rotate(dm > 2 ? -.13 : -.06); g.translate(0, dm > 2 ? -1.5 : 0); }
  const crown = [[-21, -7], [-22, -20], [-13, -31], [4, -34], [18, -27], [22, -14], [10, -13.5], [-6, -12]];
  ob(g, crown, 2.4); fb(g, '#1b1a18', crown);
  fb(g, '#2e2c29', [[-15, -13], [-14, -24], [-3, -32], [10, -30], [19, -21], [20, -15], [4, -14]]);
  fb(g, '#4b4842', [[0, -23], [4, -30], [13, -26], [16, -19], [8, -18]]);
  ln(g, '#1b1a18', 1, -2, -33, -7, -22, -5, -13); el(g, '#2e2c29', 0, -33, 2.4, 1.3); el(g, '#8d9099', 13, -21, 1.6, 1.1);
  const brim = [[-4, -15], [8, -20], [24, -19], [37, -11], [38, -6], [28, -9.5], [12, -11.5], [0, -10]];
  ob(g, brim, 2.2); fb(g, '#1b1a18', brim); fb(g, '#4b4842', [[4, -15.5], [12, -18.5], [24, -17], [34, -11], [24, -12.5], [12, -14]]);
  if (dm > 1) { ln(g, '#8d9099', 1.3, -10, -24, -4, -28); ln(g, '#8d9099', 1, -9, -20, -5, -23); }
  g.restore();
}
function headTerry(g, f, dm = 0) {
  const [l, m, d] = SKIN_T;
  el(g, INK, -14.5, 2, 5, 7.4); el(g, m, -14.5, 2, 3.8, 6.2); ln(g, d, 1.3, -16, -1, -12.5, 1, -15, 5);
  const face = [[-15, -16], [-15.5, 3], [-12, 16], [-3, 25], [7, 27], [15, 19], [18, 4], [17, -14], [0, -20]];
  ob(g, face, 2.4); fb(g, d, face);
  fb(g, m, [[-9, -16], [-9.5, 3], [-6, 15], [1, 24], [8, 25.5], [14.5, 18], [17.5, 4], [16.5, -14], [3, -20]]);
  fb(g, l, [[-3, -15], [-4, 2], [0, 7], [5, 1], [8, -14]]); fb(g, l, [[11, -13], [13.5, 5], [16.5, 3], [16, -13]]); el(g, l, 7, 21, 3.5, 2);
  // mouth and faint stubble shadow
  if (f === 1 || f === 2) { el(g, INK, 8, 15, 5.4, 4.6); el(g, '#7c2a2a', 8, 16, 4.2, 3); fb(g, '#ffffff', [[4, 11.8], [4.5, 14], [12, 14], [12.4, 11.8]]); }
  else if (f === 4) { fb(g, INK, [[0, 11.5], [4, 18], [12, 17.4], [15.5, 11]]); fb(g, '#ffffff', [[2, 12.4], [5, 16], [11.5, 15.4], [14, 12]]); }
  else { ln(g, '#c96f5c', 2.4, 4, 15.4, 8, 16.6, 12.5, 14.6); ln(g, INK, 1.1, 2.5, 14.2, 8, 15.4, 14, 13.2); }
  ln(g, d, 1, 5, 10.6, 9, 9.6, 13, 10.4);
  el(g, d, 10, 5.4, 4.2, 2.2); el(g, m, 10, 3.8, 3.7, 2.8); el(g, l, 10.8, 1, 1.7, 3.6); el(g, INK, 8.2, 6.3, 1, .7); el(g, INK, 12.2, 6.3, .9, .7);
  // moles: beside the mouth, on the jaw
  el(g, '#5f3a2a', 16, 9.6, 1.25, 1.25); el(g, '#5f3a2a', -3, 11, .9, .9);
  const mk1 = { cx: -4, cy: 6, x1: 1.5, x2: 13.5, ey: -2.5, mx: 8, my: 14.5 }; bruises(g, dm, mk1);
  eyes(g, f, -2.5, 1.5, 13.5, 4.4, dm); sweat(g, dm, mk1);
  const a = f === 1 ? 2 : f === 2 ? -1.5 : 0;
  ln(g, '#352b2d', 2.2, -4, -8 - a * .5, 1, -10.6, 6, -8 + a); ln(g, '#352b2d', 2.1, 10.5, -8 + a, 13.5, -10.4, 17, -8.6 - a * .5);
  // hair: short faded sides, full textured top parted with a fringe that falls either side
  fb(g, '#352b2d', [[-17, -16], [-17, -2], [-13, -1], [-11, -8], [-8, -18]]);
  const top = [[-18, -9], [-21, -21], [-15, -33], [-2, -37], [12, -35], [20, -26], [20, -12], [17, -9], [15, -17], [9, -22], [5, -21], [3, -13], [0, -18], [-5, -15], [-9, -10], [-12, -6]];
  ob(g, top, 2.4); fb(g, '#1a1518', top);
  fb(g, '#352b2d', [[-13, -22], [-8, -31], [3, -33], [5, -27], [-2, -24], [-8, -17]]); fb(g, '#352b2d', [[8, -31], [15, -28], [18, -20], [15, -21], [9, -26]]);
  ln(g, '#54484a', 1.4, -9, -25, -5, -31, 1, -31.5); ln(g, '#54484a', 1.2, 10, -30, 15, -27, 16.5, -22);
  ln(g, '#1a1518', 1.6, -4, -36, -2, -39, 1, -39); ln(g, '#1a1518', 1.4, 6, -35, 9, -38, 11, -38);
  if (dm > 1) for (const [x, y, a, b] of [[-14, -31, -20, -37], [-6, -36, -8, -43], [5, -36, 9, -43], [15, -31, 22, -35], [2, -16, 4, -9]]) ln(g, '#1a1518', 2, x, y, a, b);
  if (dm > 2) for (const [x, y, a, b] of [[-18, -22, -25, -25], [12, -34, 17, -41], [9, -20, 10, -11]]) ln(g, '#1a1518', 1.8, x, y, a, b);
}

// Allan: side-swept fringe, black rectangular glasses, moustache and chin stubble
function headAllan(g, f) {
  const [l, m, d] = LOOK.allan.skin;
  el(g, INK, -15, 2, 5, 7.2); el(g, m, -15, 2, 3.8, 6); ln(g, d, 1.3, -16.5, -1, -13, 1, -15.5, 5);
  const face = [[-16, -16], [-16.5, 4], [-13, 17], [-3, 26], [8, 26.5], [16, 18], [18.5, 4], [17, -14], [0, -20]];
  ob(g, face, 2.4); fb(g, d, face); fb(g, m, [[-10, -16], [-10.5, 4], [-7, 16], [1, 24.5], [9, 25], [15, 17], [18, 4], [16.5, -14], [3, -20]]);
  fb(g, l, [[-5, -16], [-5, -8], [4, -7], [13, -8], [15, -15], [4, -19]]); fb(g, l, [[-5, 5], [0, 10], [4, 5]]); el(g, l, 15.5, 6, 1.8, 2.6);
  // stubble: moustache and chin
  for (let i = 0; i < 9; i++) ln(g, '#54484a', .9, 1 + i * 1.7, 10.4 + Math.abs(i - 4.5) * .45, .6 + i * 1.8, 12 + Math.abs(i - 4.5) * .45); fb(g, d, [[1, 20], [6, 19], [12, 19.6], [10, 25], [3, 25]]); for (let i = 0; i < 6; i++) ln(g, '#352b2d', 1, 2 + i * 1.6, 21, 2.6 + i * 1.4, 24.4);
  if (f === 1 || f === 2) { el(g, INK, 8, 15.6, 6, 4.4); el(g, '#7c2a2a', 8, 16.8, 4.6, 2.6); fb(g, '#ffffff', [[3, 12.4], [4, 15], [12.6, 15], [13.4, 12.4]]); }
  else if (f === 4) { fb(g, INK, [[-1, 12], [3, 18.6], [13, 18], [16.5, 11.4]]); fb(g, '#ffffff', [[1, 12.8], [4.4, 16.4], [12, 16], [15, 12.4]]); }
  else { ln(g, '#c96f5c', 2.4, 3.5, 15.4, 8, 16.6, 13, 14.8); ln(g, INK, 1, 3, 14.4, 8, 15.2, 14, 13.8); }
  el(g, d, 10, 6, 4.8, 2.4); el(g, m, 10, 4.4, 4.2, 2.8); el(g, l, 10.8, 2, 1.9, 3.4); el(g, INK, 8, 7, 1, .7); el(g, INK, 12.3, 7, .9, .7);
  eyes(g, f === 4 ? 0 : f, -1.5, 1.2, 14, 4);
  ln(g, '#352b2d', 2.2, -5, -8.4, 0, -10.6, 6, -8.6); ln(g, '#352b2d', 2.1, 11, -8.6, 14.5, -10.4, 18, -8.6);
  // glasses
  g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(-5, -5.4, 12.6, 8.6); g.strokeRect(10.4, -5.4, 9, 8.6); ln(g, INK, 2.2, 7.6, -3.4, 10.4, -3.4); ln(g, INK, 2.4, -5, -3.6, -14, -2.4); ln(g, '#e2622e', 1.4, -10, -2.6, -14, -1.8); ln(g, '#bfe4ff', 1.1, -3.4, 1, 0, -3.8); ln(g, '#bfe4ff', 1, 12, 1, 14.4, -3.8);
  fb(g, '#352b2d', [[-18, -17], [-17.5, -2], [-14, -1], [-12, -8], [-9, -18]]);
  const top = [[-18.5, -9], [-21, -22], [-14, -33], [0, -36.5], [13, -33], [20, -24], [19.5, -11], [16.5, -14], [14, -21], [6, -23], [-3, -21], [-6, -13], [-9, -9], [-10, -15], [-13, -7]];
  ob(g, top, 2.4); fb(g, '#1a1518', top); fb(g, '#352b2d', [[-15, -22], [-7, -31], [6, -32], [14, -27], [4, -27], [-7, -23]]); ln(g, '#54484a', 1.3, -11, -26, -2, -32, 8, -30.5); ln(g, '#54484a', 1.1, -10, -22, -1, -27.5, 10, -26.5); ln(g, '#1a1518', 1.4, 6, -34, 10, -38, 13, -36);
}
// ---------- hand props (all generic, no brands) ----------
function machineArt(g) { // a chrome box of an espresso machine: 58 wide, standing on 0
  const box = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  box(INK, -30, -44, 60, 44); box('#a4aec6', -28, -42, 56, 38); box('#d5dbe8', -28, -42, 56, 12); box('#ffffff', -28, -42, 56, 3); box('#6b6470', -28, -8, 56, 6); box(INK, -23, -26, 46, 18); box('#352b2d', -21, -24, 42, 16);
  box(INK, -9, -30, 18, 9); box('#d5dbe8', -8, -30, 16, 7); box('#5f3a2a', 8, -26, 15, 4); el(g, INK, -19, -35, 5, 5); el(g, '#ffffff', -19, -35, 3.8, 3.8); ln(g, '#c4524c', 1.2, -19, -35, -17, -37); box('#e8b34a', 14, -37, 9, 4); ln(g, '#ffffff', 1.8, 25, -28, 28, -12); box('#ffffff', -24, -49, 8, 6); box('#ffffff', -13, -49, 8, 6); box('#a4aec6', -24, -45, 19, 2);
}
function banhArt(g) { // crusty roll split along its length, stuffed with pate, pork, pickles and herbs; 60 long
  const roll = [[-31, -2], [-25, -10], [0, -13], [25, -10], [31, -2], [27, 7], [0, 11], [-27, 7]]; ob(g, roll, 3); fb(g, '#8a5a34', roll);
  fb(g, '#cf8a3c', [[-29, 0], [-24, -9], [0, -12], [24, -9], [29, 0], [0, 1]]); fb(g, '#e8b34a', [[-23, -5], [-16, -9.5], [2, -11], [17, -9], [21, -6], [0, -6.5]]);
  for (const x of [-15, -4, 7, 18]) ln(g, '#8a5a34', 1.5, x - 3, -10, x + 2, -4.5);
  fb(g, '#fff1dc', [[-28, 0], [0, -2.5], [28, 0], [0, 5]]); ln(g, '#c4524c', 3, -23, 1.6, 0, 3, 23, 1.6);
  for (let i = 0; i < 9; i++) { const x = -23 + i * 5.7; ln(g, i % 3 === 0 ? '#ffffff' : '#f08a2c', 1.9, x, 1.6, x + 4, -2.6 - (i % 2) * 1.6); }
  for (let i = 0; i < 7; i++) el(g, '#4f9a45', -21 + i * 7, 2.2 + (i % 2) * 1.6, 3.4, 1.8, i);
}
function gunArt(g) { // handheld price-sticker gun
  const q = (c, p) => { g.beginPath(); p.forEach(a => g.lineTo(a[0], a[1])); g.closePath(); g.fillStyle = c; g.fill(); };
  q(INK, [[-9, -13], [20, -13], [25, -4], [22, 4], [5, 4], [3, 15], [-9, 15]]); q('#c4524c', [[-7, -11], [18, -11], [22, -4], [20, 2], [3, 2], [1, 13], [-7, 13]]); q('#fff6ea', [[-3, -8], [11, -8], [11, -3], [-3, -3]]); q('#3b3d45', [[4, 3], [9, 3], [7, 10], [4, 10]]); ln(g, '#e8a07c', 1.8, -5, -9.6, 15, -9.6); q('#fff6ea', [[20, -2], [27, 0], [25, 6], [19, 4]]);
}
function tagArt(g, txt, k = 1) { // starburst discount sticker
  g.save(); g.scale(k, k); const star = (R, c) => { g.beginPath(); for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14, q = i % 2 ? R * .84 : R; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fillStyle = c; g.fill(); };
  star(17, INK); star(15.4, '#ffd23f'); star(12.4, '#d92a1e'); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${txt.length > 3 ? 7 : 9.5}px Impact, "Arial Black", sans-serif`; g.fillText(txt, 0, txt.length > 3 ? 0 : -2); if (txt.length < 4) { g.font = '900 5.4px Impact, "Arial Black", sans-serif'; g.fillText('OFF', 0, 6); } g.restore();
}
function boxArt(g, w, h, c, label) { const B = (q, x, y, a, b) => { g.fillStyle = q; g.fillRect(x, y, a, b); }; B(INK, -w / 2, -h / 2, w, h); B(c[1], -w / 2 + 1.5, -h / 2 + 1.5, w - 3, h - 3); B(c[0], -w / 2 + 1.5, -h / 2 + 1.5, w - 3, 3); B(c[2], -w / 2 + 1.5, h / 2 - 4, w - 3, 2.5); B('#f3dfb8', -3, -h / 2 + 1.5, 6, h - 3); if (label) { B('#ffffff', -w / 2 + 5, -4, w - 10, 9); g.fillStyle = '#d92a1e'; g.font = '900 8px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 0, 1); } }
const CARTON = ['#d9a066', '#b87a44', '#8a5630'], TUBS = ['#8fd0ff', '#4f97d8', '#2a5f9c'], REDS = ['#ff8a6a', '#d9483a', '#962820'];
function palletArt(g) { // a bulk-buy pallet, stacked and shrink-wrapped, 130 wide, standing on 0
  g.fillStyle = INK; g.fillRect(-66, -15, 132, 15); for (const x of [-64, -9, 46]) { g.fillStyle = '#8a5630'; g.fillRect(x, -9, 18, 8); } g.fillStyle = '#d9a066'; g.fillRect(-64, -13.5, 128, 4.5); g.fillStyle = '#b87a44'; g.fillRect(-64, -2.8, 128, 2);
  const S = [[-41, -31, CARTON, 'BULK'], [0, -31, TUBS, 'X 48'], [41, -31, CARTON, 'BULK'], [-41, -62, REDS, 'X 96'], [0, -62, CARTON, 'VALUE'], [41, -62, TUBS, 'X 48'], [-20, -93, CARTON, 'BULK'], [21, -93, REDS, 'CHEAP']];
  for (const [x, y, c, l] of S) { g.save(); g.translate(x, y); boxArt(g, 41, 31, c, l); g.restore(); }
  g.fillStyle = 'rgba(230,245,255,.16)'; g.fillRect(-62, -78, 124, 63); g.save(); g.translate(0, -52); g.rotate(-.12); tagArt(g, '90%', 1.9); g.restore();
}
function pillowArt(g) { // plump pillow gripped by one end, 52 long
  const o = [[-4, -6], [6, -19], [28, -16], [50, -20], [48, 0], [51, 19], [28, 16], [6, 18], [-4, 6]]; ob(g, o, 2.6); fb(g, '#8fa3cc', o); fb(g, '#cfd8ee', [[-2, -6], [7, -17], [28, -14.5], [48, -17], [46, 0], [47, 13], [27, 11], [6, 13]]); fb(g, '#ffffff', [[8, -14], [27, -12], [43, -14], [41, -2], [26, 3], [9, 1]]);
  for (const y of [-7, 0, 7]) ln(g, '#8fa3cc', 1.1, 10, y, 27, y + 1.5, 44, y); ln(g, '#8fa3cc', 1.6, -1, -3, 5, 0, -1, 4);
}
function watchArt(g) { // the same plain gold watch he throws, held by the strap
  for (let i = 0; i < 9; i++) { const x = 2 + i * 4.6; if (i > 2 && i < 6) continue; g.fillStyle = INK; g.fillRect(x - .8, -6, 5.6, 12); g.fillStyle = '#e8b34a'; g.fillRect(x + .4, -4.6, 3.4, 9.2); g.fillStyle = '#ffe48a'; g.fillRect(x + .4, -1.7, 3.4, 3.4); }
  el(g, INK, 22.5, 0, 11, 11); el(g, '#e8b34a', 22.5, 0, 9.6, 9.6); el(g, '#ffe48a', 21.8, -.8, 8, 8); el(g, '#1d5a48', 22.5, 0, 6.6, 6.6); ln(g, '#ffffff', 1.4, 22.5, 0, 22.5, -4.4); ln(g, '#ffffff', 1.4, 22.5, 0, 25.6, 1.6);
}
// ---------- things that come out of pockets: gripped at 0,0 and pointing along +x, about 50 long ----------
const RB = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const bottle = (g, glass, hi, liq, lab) => { ob(g, [[-4, -4], [14, -5], [20, -11], [50, -11], [54, 0], [50, 11], [20, 11], [14, 5], [-4, 4]], 3); fb(g, glass, [[-4, -4], [14, -5], [20, -11], [50, -11], [54, 0], [50, 11], [20, 11], [14, 5], [-4, 4]]); fb(g, liq, [[24, -1], [50, -2], [51, 8], [24, 9]]); RB(g, lab, 26, -7, 16, 14); RB(g, INK, 29, -3, 10, 1.6); RB(g, INK, 29, 1, 7, 1.6); ln(g, hi, 1.8, 18, -7, 48, -8.5); RB(g, INK, -8, -5, 7, 10); RB(g, '#e8b34a', -7, -4, 5, 8); };
const ITEMS = {
  steak: { l: 'STEAK!', s: 'puff', c: ['#a8433a', '#f0c8b0', '#7a2a24'], d(g) { const o = [[0, -7], [14, -19], [36, -20], [52, -8], [48, 9], [30, 19], [10, 15], [0, 5]]; ob(g, o, 3); fb(g, '#f0c8b0', o); fb(g, '#a8433a', [[4, -5], [15, -15], [35, -16], [47, -6], [43, 6], [29, 14], [12, 11], [4, 3]]); fb(g, '#c8604e', [[12, -11], [32, -13], [40, -6], [24, -2], [12, -4]]); for (const x of [14, 24, 34]) ln(g, '#5c201c', 2.4, x, 8, x + 7, -11); el(g, '#fff1e0', 12, 5, 3.4, 2.6); } },
  drumstick: { l: 'CHICKEN!', s: 'puff', c: ['#c9782e', '#f0b050', '#fff1e0'], d(g) { ln(g, INK, 9, -4, 0, 18, 0); ln(g, '#fff1e0', 5.6, -4, 0, 18, 0); el(g, INK, -7, -3, 4.6, 4.2); el(g, INK, -7, 3, 4.6, 4.2); el(g, '#fff1e0', -7, -3, 3.2, 2.8); el(g, '#fff1e0', -7, 3, 3.2, 2.8); const o = [[12, -5], [24, -17], [44, -16], [53, 0], [44, 16], [24, 16], [12, 5]]; ob(g, o, 3); fb(g, '#9c5420', o); fb(g, '#c9782e', [[14, -5], [25, -15], [43, -14], [50, -1], [40, 9], [24, 10]]); fb(g, '#f0b050', [[24, -11], [38, -11], [43, -4], [30, -3]]); for (const [x, y] of [[27, 5], [36, 3], [44, 5], [21, 2]]) el(g, '#9c5420', x, y, 1.6, 1.3); } },
  noodles: { l: 'NOODLES!', s: 'splash', c: ['#ffe08a', '#e2571e', '#4f9a45'], d(g) { g.translate(24, 0); g.rotate(.35); const o = [[-19, -15], [19, -15], [14, 20], [-14, 20]]; g.beginPath(); o.forEach(p => g.lineTo(...p)); g.closePath(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#d92a1e'; g.fill(); RB(g, '#ffffff', -17, -4, 33, 9); RB(g, '#ffd23f', -15.6, 8, 31, 3); el(g, INK, 0, -15, 21, 6.4); el(g, '#ffffff', 0, -15, 19, 4.8); el(g, '#e2571e', 0, -15, 16, 3.4); for (let i = 0; i < 5; i++) ln(g, '#ffe08a', 2.4, -12 + i * 5, -15, -14 + i * 6, -25 - i % 2 * 5, -8 + i * 5, -16); ln(g, INK, 3.6, 6, -15, 22, -38); ln(g, '#d9a066', 2, 6, -15, 22, -38); ln(g, INK, 3.6, 11, -15, 28, -35); ln(g, '#d9a066', 2, 11, -15, 28, -35); } },
  seccam: { l: 'SECURITY CAM!', s: 'glitch', c: ['#e8ecf4', '#3b3d45', '#ff3b2e'], d(g) { RB(g, INK, -8, -7, 12, 14); RB(g, '#a4aec6', -6, -5, 8, 10); ln(g, INK, 8, 0, 0, 14, 0); ln(g, '#d5dbe8', 4.6, 0, 0, 14, 0); RB(g, INK, 10, -14, 40, 28); RB(g, '#e8ecf4', 12, -12, 36, 24); RB(g, '#ffffff', 12, -12, 36, 6); RB(g, '#a4aec6', 12, 8, 36, 4); RB(g, INK, 46, -11, 9, 22); el(g, '#2f4f8c', 51, 0, 4, 7.6); el(g, '#bfe4ff', 50.4, -3, 1.4, 2); el(g, '#ff3b2e', 18, 1, 2.4, 2.4); } },
  latte: { l: '6 SHOT LATTE!', s: 'splash', c: ['#8a5a34', '#e8d0b0', '#cfeaff'], d(g) { g.translate(24, 0); g.rotate(.3); const p = (c, a) => { g.beginPath(); a.forEach(q => g.lineTo(...q)); g.closePath(); g.fillStyle = c; g.fill(); }; ln(g, INK, 5, 3, -20, 9, -42); ln(g, '#3ddc84', 2.6, 3, -20, 9, -42); p(INK, [[-19, -23], [19, -23], [14, 24], [-14, 24]]); p('#e8d0b0', [[-16.5, -20], [16.5, -20], [12, 22], [-12, 22]]); p('#a8703e', [[-15.6, -6], [15.6, -6], [12, 22], [-12, 22]]); p('#6b3f20', [[-13.8, 9], [13.8, 9], [12, 22], [-12, 22]]); for (const [x, y] of [[-8, -10], [5, -12], [-2, 0], [8, 2]]) { RB(g, '#cfeaff', x - 4, y - 4, 8, 8); RB(g, '#ffffff', x - 3, y - 3, 4, 3); } RB(g, INK, -21, -26, 42, 6); RB(g, '#ffffff', -19, -24.6, 38, 3); g.fillStyle = '#ffffff'; g.font = '900 13px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.fillText('x6', 0, 17); } },
  torch: { l: 'TORCH!', s: 'clang', c: ['#fff1a8', '#ffffff', '#5f626b'], d(g) { g.globalAlpha *= .5; g.fillStyle = '#fff1a8'; g.beginPath(); g.moveTo(48, -9); g.lineTo(92, -27); g.lineTo(92, 27); g.lineTo(48, 9); g.fill(); g.globalAlpha *= 2; RB(g, INK, -9, -8, 44, 16); RB(g, '#3b3d45', -7, -6, 42, 12); RB(g, '#5f626b', -7, -6, 42, 4); for (let i = 0; i < 6; i++) RB(g, INK, -4 + i * 5, -6, 1.8, 12); RB(g, INK, 32, -12, 17, 24); RB(g, '#5f626b', 34, -10, 12, 20); RB(g, '#ffd23f', 45, -9, 4, 18); RB(g, '#ff5a3c', 22, -9, 6, 4); } },
  battery: { l: 'BATTERY!', s: 'glitch', c: ['#ffd23f', '#bfe4ff', '#3ddc84'], d(g) { RB(g, INK, 2, -17, 46, 34); RB(g, '#2c5c43', 4, -15, 42, 30); RB(g, '#3f9a62', 4, -15, 42, 7); RB(g, INK, 47, -9, 7, 18); RB(g, '#d5dbe8', 47, -7, 5, 14); g.beginPath(); [[28, -9], [16, 3], [24, 3], [20, 13], [34, -1], [26, -1]].forEach(p => g.lineTo(...p)); g.closePath(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#ffd23f'; g.fill(); } },
  pizza: { l: 'PIZZA!', s: 'puff', c: ['#ffd96a', '#d9483a', '#c98a3c'], d(g) { const p = (c, a) => { g.beginPath(); a.forEach(q => g.lineTo(...q)); g.closePath(); g.fillStyle = c; g.fill(); }; p(INK, [[-6, 0], [44, -25], [56, -21], [56, 21], [44, 25]]); p('#ffd96a', [[0, 0], [44, -21], [44, 21]]); p('#ffe9a8', [[8, -3], [42, -19], [42, -8]]); ob(g, [[43, -23], [53, -21], [54, 0], [53, 21], [43, 23]], 2.4); fb(g, '#c98a3c', [[43, -23], [53, -21], [54, 0], [53, 21], [43, 23]]); for (const [x, y] of [[36, -9], [34, 9], [21, 1]]) { el(g, '#962820', x, y, 5.4, 5.2); el(g, '#d9483a', x - .6, y - .6, 4.2, 4); } el(g, '#4f9a45', 27, -6, 2.6, 1.6, .6); el(g, '#4f9a45', 40, 1, 2.6, 1.6, 2); ln(g, '#ffd96a', 3, 20, 9, 20, 20); } },
  whisky: { l: 'WHISKY!', s: 'glass', c: ['#e0a040', '#fff1c4', '#c9782e'], d(g) { bottle(g, '#e8c27a', '#ffffff', '#c9782e', '#fff3e0'); } },
  wine: { l: 'WINE!', s: 'glass', c: ['#7a2340', '#2c5c43', '#a84560'], d(g) { bottle(g, '#2c5c43', '#8fd0a0', '#1c3b34', '#f3dfb8'); } },
  keyboard: { l: 'KEYBOARD!', s: 'clack', c: ['#d5dbe8', '#a4aec6', '#58c8ff'], d(g) { RB(g, INK, -4, -14, 66, 28); RB(g, '#54596b', -2, -12, 62, 24); for (let y = 0; y < 3; y++) for (let x = 0; x < 9; x++) RB(g, (x * 7 + y * 5) % 11 === 0 ? '#58c8ff' : '#e8ecf4', 1 + x * 6.5, -9.6 + y * 6.6, 5, 4.6); RB(g, '#e8ecf4', 14, 9, 24, 2.4); } },
  pho: { l: 'PHO!', s: 'splash', c: ['#e8b36a', '#fff6ea', '#4f9a45'], d(g) { g.translate(26, 2); g.rotate(.22); fb(g, INK, [[-28, -10], [28, -10], [22, 12], [8, 21], [-8, 21], [-22, 12]]); fb(g, '#ffffff', [[-25, -8], [25, -8], [19, 10], [7, 18], [-7, 18], [-19, 10]]); ln(g, '#3a6fc0', 2.6, -21, 1, 0, 8, 21, 1); el(g, INK, 0, -9, 28, 8); el(g, '#ffffff', 0, -9, 26, 6.4); el(g, '#c98d4a', 0, -9, 22.5, 4.8); for (let i = 0; i < 4; i++) ln(g, '#fff6ea', 2, -15 + i * 7, -9, -10 + i * 7, -14, -6 + i * 7, -8); el(g, '#a8604e', 9, -10, 6, 2.4); el(g, '#4f9a45', -9, -12, 5, 2, .3); el(g, '#4f9a45', 1, -7.4, 3.6, 1.6, 2.8); } },
  camera: { l: 'CAMERA!', s: 'shutter', c: ['#ffffff', '#bfe4ff', '#3b3d45'], d(g) { RB(g, INK, 0, -16, 36, 32); RB(g, '#3b3d45', 2, -14, 32, 28); RB(g, '#5f626b', 2, -14, 32, 6); RB(g, INK, 8, -21, 14, 7); RB(g, '#ff5a3c', 26, -17, 5, 4); RB(g, INK, 33, -13, 16, 26); RB(g, '#23252e', 33, -11, 14, 22); RB(g, '#8d9099', 38, -11, 2.4, 22); el(g, INK, 49, 0, 5, 12); el(g, '#4f97d8', 49.6, 0, 3.4, 8.6); el(g, '#ffffff', 49, -4, 1.2, 2.4); } },
  golf: { l: 'GOLF CLUB!', s: 'clang', c: ['#d5dbe8', '#ffffff', '#4f9a45'], d(g) { ln(g, INK, 5.6, -8, 0, 62, 0); ln(g, '#d5dbe8', 2.8, 6, 0, 62, 0); ln(g, '#c4524c', 4.2, -8, 0, 10, 0); const o = [[56, -5], [66, -5], [74, 8], [72, 19], [60, 18], [56, 8]]; ob(g, o, 3); fb(g, '#a4aec6', o); fb(g, '#ffffff', [[58, -3], [65, -3], [70, 8], [62, 10]]); } },
  portafilter: { l: 'PORTAFILTER!', s: 'clang', c: ['#5f3a2a', '#8a5a34', '#d5dbe8'], d(g) { ln(g, INK, 11, -6, 0, 24, 0); ln(g, '#5f3a2a', 7.6, -6, 0, 24, 0); ln(g, '#a8703e', 2, -5, -2, 20, -2); RB(g, INK, 24, -13, 32, 24); RB(g, '#a4aec6', 26, -11, 28, 20); RB(g, '#ffffff', 26, -11, 28, 5); RB(g, '#5f3a2a', 28, -14, 24, 4); RB(g, INK, 32, 10, 6, 9); RB(g, INK, 43, 10, 6, 9); } }
};
const POCKET = { ricky: ['steak', 'drumstick', 'noodles', 'seccam', 'latte', 'torch', 'battery', 'pizza'], terry: ['whisky', 'keyboard', 'pho', 'camera', 'golf', 'portafilter', 'wine', 'pizza'] };
function cupArt(g, full) { fb(g, INK, [[-9, -8], [9, -8], [8, 5], [0, 9], [-8, 5]]); fb(g, '#ffffff', [[-7.5, -7], [7.5, -7], [6.5, 4], [0, 7], [-6.5, 4]]); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(8, -1, 4, -1.4, 1.6); g.stroke(); el(g, INK, 0, -7, 8, 2.8); el(g, full ? '#8a5a34' : '#d5dbe8', 0, -7, 6.8, 2); if (full) el(g, '#ffffff', 0, -7, 2.6, .9); }
function laptopArt(g, busted) {
  const q = (c, p) => { g.beginPath(); p.forEach(a => g.lineTo(a[0], a[1])); g.closePath(); g.fillStyle = c; g.fill(); };
  q(INK, [[-6, -40], [44, -40], [44, -4], [-6, -4]]); q('#a4aec6', [[-4, -38], [42, -38], [42, -5], [-4, -5]]); q('#12351f', [[-1, -35], [39, -35], [39, -8], [-1, -8]]);
  if (busted) { q('#2a7fff', [[-1, -35], [39, -35], [39, -8], [-1, -8]]); for (const [a, b] of [[4, -34], [36, -30], [30, -9], [2, -12]]) ln(g, '#ffffff', 1.4, 18, -21, a, b); } else for (let i = 0; i < 6; i++) ln(g, '#3ddc84', 1.8, 3 + (i % 3) * 3, -31 + i * 4, 18 + (i * 13) % 17, -31 + i * 4);
  q(INK, [[-10, -4], [46, -4], [52, 6], [-6, 6]]); q('#d5dbe8', [[-7, -3], [45, -3], [49, 4], [-4, 4]]); q('#54484a', [[-3, -2], [42, -2], [44, 1.5], [-1, 1.5]]);
}
function drawProp(g, k, wN, wF, pr) {
  if (k === 'pillows' || k === 'watches') { for (const [w, d] of [[wN, -1], [wF, 1]]) { g.save(); g.translate(w[0] + d * 4, w[1]); g.scale(d, 1); g.rotate(-.12); if (k === 'pillows') pillowArt(g); else { g.scale(1.25, 1.25); watchArt(g); } g.restore(); } return; }
  g.save();
  if (k === 'machine') { g.translate((wN[0] + wF[0]) / 2 + 2, (wN[1] + wF[1]) / 2 + 6); g.rotate(pr); machineArt(g); }
  else if (k === 'laptop' || k === 'busted') { g.translate(wN[0] + 4, wN[1]); g.rotate(pr); laptopArt(g, k === 'busted'); }
  else if (k === 'cup' || k === 'empty') { g.translate(wN[0] + 5, wN[1] - 7); g.rotate(pr); cupArt(g, k === 'cup'); }
  else if (k === 'banh') { g.translate(wN[0] + 8, wN[1] - 2); g.rotate(pr - .5); g.scale(.8, .8); banhArt(g); }
  else if (k === 'banhBig') { g.translate((wN[0] + wF[0]) / 2 + 2, (wN[1] + wF[1]) / 2 - 14); g.rotate(pr); g.scale(2.3, 2.3); banhArt(g); }
  else if (k === 'gun') { g.translate(wN[0] + 3, wN[1] - 3); g.rotate(pr); gunArt(g); }
  else if (k === 'phone') { g.translate(wN[0] + 1, wN[1] - 6); g.rotate(.25); g.fillStyle = INK; g.fillRect(-5, -14, 10, 22); g.fillStyle = '#5f626b'; g.fillRect(-3.6, -12, 7, 18); }
  else if (k === 'vape' || k === 'vapeOn') { g.translate(wN[0] + 6, wN[1] - 6); g.rotate(pr); g.fillStyle = INK; g.fillRect(-4.5, -9, 9, 19); g.fillRect(-2.5, -15, 5, 7); g.fillStyle = '#35c8e8'; g.fillRect(-3, -7.5, 6, 16); g.fillStyle = '#8d9099'; g.fillRect(-1.3, -14, 2.6, 6); if (k === 'vapeOn') { g.fillStyle = '#fff6ea'; g.fillRect(-2, 3, 4, 3); } }
  g.restore();
}

// ---------- the figure ----------
// pose: x,h hip; l torso lean; hd head tilt; hf/hn far+near hand (from neck); ff/fn far+near foot (from ground); r whole rotation; tw spin; dy drop
const KEYS = ['x', 'h', 'l', 'hd', 'hfx', 'hfy', 'hnx', 'hny', 'ffx', 'ffy', 'fnx', 'fny', 'r', 'tw', 'dy', 'pr'];
function P(o, b) {
  const q = Object.assign({ x: 0, h: 76, l: .12, hd: 0, hfx: 34, hfy: 18, hnx: 15, hny: 22, ffx: 27, ffy: 0, fnx: -25, fny: 0, r: 0, tw: 0, dy: 0, pr: 0, f: 0, op: 0 }, b);
  for (const k in o) { const v = o[k]; if (Array.isArray(v)) { q[k + 'x'] = v[0]; q[k + 'y'] = v[1]; } else q[k] = v; }
  return q;
}
function lerpPose(a, b, t) { const q = { f: t > .4 ? b.f : a.f, op: t > .4 ? b.op : a.op }; for (const k of KEYS) q[k] = a[k] + (b[k] - a[k]) * t; return q; }

function drawFigure(g, L, p, cloth) {
  const R = L.id === 'ricky', A = L.id === 'allan', D = cloth.d || 0;
  g.save(); g.lineJoin = 'round';
  g.translate(0, p.dy);
  const hip = [p.x, -p.h];
  if (p.r) { g.translate(hip[0], hip[1]); g.rotate(p.r); g.translate(-hip[0], -hip[1]); }
  if (p.tw) { let c = Math.cos(p.tw); if (Math.abs(c) < .4) c = c < 0 ? -.4 : .4; g.translate(p.x, 0); g.scale(c, 1); g.translate(-p.x, 0); }
  const s = Math.sin(p.l), c = Math.cos(p.l), at = (x, y) => [hip[0] + x * c - y * s, hip[1] + x * s + y * c];
  const neck = at(0, -L.T), sF = at(11, -L.T + 11), sN = at(R ? -14 : -12, -L.T + 11);
  const [eF, wF] = ik(sF, [neck[0] + p.hfx, neck[1] + p.hfy], L.up, L.fo, 1), [eN, wN] = ik(sN, [neck[0] + p.hnx, neck[1] + p.hny], L.up, L.fo, 1);
  const hF = at(7, 0), hN = at(-8, 0);
  const [kF, aF] = ik(hF, [p.ffx, p.ffy - 9], L.th, L.sh, -1), [kN, aN] = ik(hN, [p.fnx, p.fny - 9], L.th, L.sh, -1);

  const leg = (h, k, a, fy) => {
    let sx = a[0] - k[0], sy = a[1] - k[1], q = Math.atan2(-sx, sy); if (fy > -14) q *= Math.max(0, Math.min(1, -fy / 14));
    const foot = () => {
      g.save(); g.translate(a[0], a[1]); g.rotate(q);
      if (A) { const o = [[-9, -4], [-10, 9], [2, 10], [19, 10], [23, 6], [15, 0], [6, -4]]; ob(g, o, 2.2); fb(g, '#d5dbe8', o); fb(g, '#ffffff', [[-7, -2], [-7, 5], [6, 5], [18, 6], [14, 1], [5, -3]]); ln(g, '#54484a', 1.4, 5, 0, 9, 3); ln(g, '#a4aec6', 2, -8, 8.4, 20, 8.4); }
      else if (R) { // grey marl no-show socks, bare ankles
        const o = [[-8, -1], [-9, 8], [0, 10], [16, 10], [21, 6], [14, 0], [5, -4]]; ob(g, o, 2.2); fb(g, L.skin[1], o);
        fb(g, '#3b3d45', [[-9, 0], [-9, 9], [0, 10], [17, 10], [21, 6], [14, 1], [7, 5], [-2, 5]]); fb(g, '#5f626b', [[-6, 5], [4, 8], [17, 7], [14, 2.5], [7, 6]]);
        for (let i = 0; i < 5; i++) ln(g, i % 2 ? '#8d9099' : '#3b3d45', 1, -5 + i * 4.6, 7.5 - (i % 2) * 1.5, -2.6 + i * 4.6, 7 - (i % 2) * 1.5);
      } else { const o = [[-8, -3], [-9, 9], [2, 9.5], [18, 9.5], [23, 7], [16, 1], [6, -4]]; ob(g, o, 2.2); fb(g, '#1a1518', o); fb(g, '#54484a', [[7, 0], [14, 3], [18, 6], [10, 4]]); }
      g.restore();
    };
    if (R || A) {
      const e = mix(h, k, .86); capInk(g, h, k, [14, 13, 11]); capInk(g, k, a, L.shin); foot();
      capTone(g, h, k, [14, 13, 11], L.skin); capTone(g, k, a, L.shin, L.skin); ln(g, L.skin[2], 1.2, k[0] + 3, k[1] + 5, k[0] + 7, k[1] + 1);
      capInk(g, h, e, L.thigh); capTone(g, h, e, L.thigh, L.leg);
    } else {
      foot(); capInk(g, h, k, L.thigh); capInk(g, k, a, L.shin); capTone(g, k, a, L.shin, L.leg); capTone(g, h, k, L.thigh, L.leg);
      ln(g, L.leg[0], 1, k[0] + 3, k[1] + 3, a[0] + 4, a[1] - 2);
    }
  };
  const arm = (sh, e, w, far) => {
    const q = Math.atan2(w[1] - e[1], w[0] - e[0]), F = L.fist;
    const hand = () => {
      g.save(); g.translate(w[0] + Math.cos(q) * F * .7, w[1] + Math.sin(q) * F * .7); g.rotate(q);
      if (p.op) {
        for (const a of [-.6, -.2, .2, .6]) { capInk(g, [0, 0], [Math.cos(a) * F * 1.7, Math.sin(a) * F * 1.7], [2.6, 2.4, 2]); }
        el(g, INK, 0, 0, F + 1, F); el(g, L.skin[1], 0, 0, F, F * .9);
        for (const a of [-.6, -.2, .2, .6]) capTone(g, [0, 0], [Math.cos(a) * F * 1.7, Math.sin(a) * F * 1.7], [2.6, 2.4, 2], L.skin);
      } else {
        const o = [[-F, -F * .8], [F * .7, -F], [F * 1.15, 0], [F * .7, F], [-F, F * .8]]; ob(g, o, 2.2); fb(g, L.skin[2], o);
        fb(g, L.skin[1], [[-F, -F * .8], [F * .7, -F], [F * 1.1, 0], [F * .4, F * .5], [-F, F * .4]]); fb(g, L.skin[0], [[-2, -F * .8], [F * .8, -F * .9], [F * .7, -F * .2], [0, -F * .2]]);
        ln(g, L.skin[2], 1.1, F * .1, F * .1, F * .8, F * .1); ln(g, L.skin[2], 1, F * .3, F * .5, F * .8, F * .5);
      }
      g.restore();
    };
    capInk(g, sh, e, L.arm); capInk(g, e, w, L.fore); hand();
    if (A) { capTone(g, sh, e, L.arm, L.top); capTone(g, e, mix(e, w, .86), L.fore, L.top); capTone(g, mix(e, w, .84), mix(e, w, .97), [7, 7, 7], [L.top[1], L.top[2], INK]); ln(g, L.top[2], 1.2, e[0] - 4, e[1] - 4, e[0] + 1, e[1], e[0] + 4, e[1] - 3); }
    else if (R) {
      capTone(g, e, w, L.fore, L.skin); capTone(g, sh, e, [11, 11, 9], L.skin);
      const m = mix(sh, e, .62); capInk(g, sh, m, [14, 14, 13]); capTone(g, sh, m, [14, 14, 13], L.top); capTone(g, mix(e, w, .05), w, L.fore, L.skin);
    } else {
      capTone(g, sh, e, L.arm, L.top); const k = mix(e, w, .84); capTone(g, e, k, [8, 8.2, 7.4], L.top);
      capTone(g, mix(e, w, .84), mix(e, w, .97), [5.4, 5.4, 5.4], ['#ffffff', '#d5dbe8', '#a4aec6']);
      if (far) capTone(g, mix(e, w, .97), mix(e, w, 1.03), [5.2, 5.2, 5.2], ['#c9c2b0', '#8f8a7c', '#6b6470']);
      ln(g, L.top[2], 1.2, e[0] - 3, e[1] - 4, e[0] + 1, e[1], e[0] + 4, e[1] - 3);
    }
  };

  arm(sF, eF, wF, true);
  leg(hF, kF, aF, p.ffy); leg(hN, kN, aN, p.fny);

  // torso, in its own leaning frame
  g.save(); g.translate(hip[0], hip[1]); g.rotate(p.l); const T = L.T, sw = cloth.sw || 0;
  if (A) { // black pullover hoodie with an IT SUPPORT print
    const o = [[-21, -T + 1], [-8, -T - 4], [8, -T - 4], [18, -T + 3], [23, -T + 15], [21, -24], [23, -6], [21, 9], [2, 11], [-20, 9], [-22, -8], [-20, -28], [-25, -T + 15]];
    ob(g, o, 2.4); fb(g, L.top[2], o); fb(g, L.top[1], [[-14, -T + 2], [6, -T - 3], [17, -T + 4], [21, -T + 15], [19, -24], [21, -6], [18, 6], [0, 8], [-13, 6], [-15, -12], [-13, -36]]);
    fb(g, L.top[0], [[6, -T + 8], [16, -T + 8], [18, -T + 14], [10, -T + 16]]); ln(g, INK, 1.4, -14, 4, 2, 6, 19, 4); fb(g, L.top[2], [[-8, -14], [12, -14], [17, 1], [-13, 1]]); ln(g, L.top[0], 1.2, -8, -13, -12, 0); ln(g, L.top[0], 1.2, 12, -13, 16, 0);
    g.save(); if (cloth.flip) { g.translate(4, 0); g.scale(-1, 1); } g.transform(1, 0, -.03, 1, 0, 0); g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = '900 17px Impact, "Arial Black", sans-serif'; g.fillText('IT', 2, -T + 34); g.font = '900 7.4px Impact, "Arial Black", sans-serif'; g.fillText('SUPPORT', 2, -T + 42); g.restore();
  } else if (R) {
    const o = [[-20, -T + 1], [-8, -T - 4], [8, -T - 4], [19, -T + 2], [25, -T + 14], [27, -30], [29, -16], [24, 7 + sw * .2], [2, 10], [-22, 8 - sw * .2], [-25, -14], [-24, -36], [-27, -T + 14]];
    ob(g, o, 2.4); fb(g, L.top[2], o);
    fb(g, L.top[1], [[-14, -T + 2], [6, -T - 3], [18, -T + 3], [24, -T + 15], [25, -30], [27, -16], [21, 5], [0, 6], [-13, 2], [-16, -20], [-14, -38]]);
    fb(g, L.top[0], [[4, -T + 8], [17, -T + 8], [20, -T + 18], [10, -T + 23], [2, -T + 17]]); fb(g, L.top[0], [[14, -26], [23, -24], [23, -14], [15, -15]]);
    ln(g, L.top[2], 1.5, -12, -T + 25, 3, -T + 30, 18, -T + 24); ln(g, L.top[2], 1.3, -16, -14, -6, -8, 8, -9); ln(g, L.top[2], 1.2, 23, -9, 16, -4, 8, -3); ln(g, L.top[0], 1.1, -8, -30, -10, -22, -6, -16);
    const rip = (x, y, w) => { fb(g, L.skin[2], [[x, y], [x + w * .5, y - 3], [x + w, y + 1], [x + w * .6, y + 4], [x + w * .2, y + 3]]); fb(g, L.skin[1], [[x + 2, y + .5], [x + w * .5, y - 1.5], [x + w - 2, y + 1], [x + w * .5, y + 2.6]]); };
    if (D > 0) { ln(g, '#5f626b', 3, 2, -22, 9, -26); ln(g, '#5f626b', 2, 4, -17, 9, -19); } if (D > 1) { rip(8, -T + 26, 13); ln(g, '#8d9099', 2, -9, -12, -2, -15); } if (D > 2) { rip(-6, -25, 15); rip(12, -9, 11); }
  } else {
    const o = [[-20, -T + 3], [-7, -T - 3], [7, -T - 3], [17, -T + 4], [20, -T + 18], [17, -24], [19, -4], [21 + sw * .4, 14], [8 + sw * .6, 17], [-19 + sw, 17], [-20, -2], [-17, -24], [-23, -T + 18]];
    ob(g, o, 2.4); fb(g, L.top[2], o);
    fb(g, L.top[1], [[-13, -T + 3], [6, -T - 2], [16, -T + 5], [19, -T + 18], [15.5, -24], [17, -4], [18 + sw * .4, 12], [6 + sw * .5, 14], [-10 + sw * .7, 13], [-12, -8], [-10, -28], [-15, -T + 18]]);
    // shirt, tie, lapels, button, pocket square
    fb(g, '#d5dbe8', [[-3, -T - 5], [11, -T - 5], [14, -T + 6], [9, -26], [6, -25], [0, -T + 12]]); fb(g, '#ffffff', [[6, -T - 3], [12, -T - 2], [12, -T + 10], [8, -30]]);
    const ty = cloth.tie || [6, -26], lo = D > 2 ? 9 : D > 1 ? 5 : 0; if (D > 1) fb(g, L.skin[1], [[1, -T - 4], [10, -T - 4], [8, -T + 6], [5, -T + 12]]);
    const tie = [[4, -T + 1 + lo], [9, -T + 1 + lo], [9, -T + 7 + lo], [11, -38], [ty[0] + 3.5, ty[1] - 3], [ty[0], ty[1] + 5], [ty[0] - 3.5, ty[1] - 3], [4.5, -40], [4.5, -T + 7 + lo]];
    ob(g, tie, 1.4); fb(g, '#4d1428', tie); ln(g, '#7a2340', 2.4, 7.2, -T + 8 + lo, ty[0] + 1, ty[1]); for (let i = 0; i < 3; i++) ln(g, '#a84560', 1, 6 + i * .3, -T + 13 + lo + i * 5, 9, -T + 11 + lo + i * 5);
    fb(g, L.top[0], [[-7, -T - 1], [-1, -T + 2], [6, -25], [4, -22], [-8, -T + 22], [-5, -T + 17], [-12, -T + 12]]); ln(g, INK, 1.1, -2, -T + 2, 0, -T + 18, 6, -24); ln(g, L.top[2], 1.1, -10, -T + 13, -6, -T + 24, 4, -22);
    fb(g, L.top[0], [[12, -T - 1], [16, -T + 6], [15, -T + 18], [9, -26], [11, -T + 14]]); ln(g, INK, 1.1, 12.5, -T, 13, -T + 14, 8, -25);
    ln(g, INK, 1.1, 7, -24, 9, -6, 12 + sw * .4, 14); el(g, INK, 5.5, -18, 1.3, 1.3); ln(g, L.top[2], 1.4, -10, -4, -2, -5); ln(g, '#d5dbe8', 1.6, 14, -T + 21, 17, -T + 20);
    if (D > 0) { ln(g, '#a4aec6', 2.6, -9, -20, -3, -24); ln(g, '#a4aec6', 1.8, -8, -15, -4, -17); }
    if (D > 1) { fb(g, '#d5dbe8', [[-14, 4], [-6, 1], [1, 5], [-6, 8]]); fb(g, '#ffffff', [[-11, 4], [-6, 2.6], [-2, 5], [-6, 6]]); }
    if (D > 2) { fb(g, '#d5dbe8', [[-13, -T + 27], [-6, -T + 24], [-3, -T + 31], [-9, -T + 34]]); ln(g, '#a4aec6', 2.4, 10, 3, 15, 0); }
  }
  g.restore();

  // neck and head
  const hc = at(R ? 5 : 5, -L.T - (R ? 21 : 24));
  if (A) { // hood bunched behind the neck, drawstrings in front
    const hd = [at(-17, -T - 2), at(-15, -T - 13), at(-3, -T - 14), at(12, -T - 8), at(14, -T + 1), at(5, -T + 7), at(-9, -T + 6)]; ob(g, hd, 2.2); fb(g, L.top[1], hd); fb(g, L.top[2], [at(-9, -T - 8), at(9, -T - 7), at(10, -T + 1), at(3, -T + 4), at(-7, -T + 2)]);
    capTone(g, at(2, -T - 3), [hc[0] - 3, hc[1] + 10], [8, 8, 8], L.skin); ln(g, '#ffffff', 1.2, ...at(1, -T + 5), ...at(0, -T + 17)); ln(g, '#ffffff', 1.2, ...at(8, -T + 4), ...at(9, -T + 15));
  } else if (R) { capInk(g, at(1, -T + 2), [hc[0] - 3, hc[1] + 10], [11, 11, 11]); capTone(g, at(1, -T + 1), [hc[0] - 3, hc[1] + 10], [11, 11, 11], L.skin); ln(g, L.top[0], 2, ...at(-9, -T + 1), ...at(3, -T + 8), ...at(14, -T + 1)); }
  else { capInk(g, at(2, -T - 2), [hc[0] - 3, hc[1] + 10], [8, 8, 8]); capTone(g, at(2, -T - 1), [hc[0] - 3, hc[1] + 10], [8, 8, 8], L.skin); fb(g, '#ffffff', [at(-7, -T - 5), at(3, -T), at(6, -T + 3), at(1, -T + 5), at(-6, -T + 1)]); fb(g, '#d5dbe8', [at(12, -T - 5), at(8, -T), at(7, -T + 3), at(11, -T + 4), at(14, -T)]); }
  g.save(); g.translate(hc[0], hc[1]); g.rotate(p.l * .35 + p.hd); g.scale(L.head, L.head); (A ? headAllan : R ? headRicky : headTerry)(g, p.f, D); g.restore();
  if (cloth.prop) drawProp(g, cloth.prop, wN, wF, p.pr);
  arm(sN, eN, wN, false);
  g.restore();
  return { wF, wN, aN, aF };
}

// ---------- stage: a Brisbane-ish backyard at sundown ----------
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: false })]; };
const STAGE_W = 960, FLOOR = 322;
const Stage = (() => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const [sky, s] = mk(700, 260), [far, f] = mk(780, 260), [mid, m] = mk(960, 290);
  // sky in flat dithered bands
  const bands = ['#2a2358', '#4a2d6e', '#7a3a78', '#b54b70', '#e76d5a', '#f99a52', '#ffc969', '#ffe3a0'], bh = 29;
  bands.forEach((c, i) => { s.fillStyle = c; s.fillRect(0, i * bh, 700, bh + 60); if (i) for (let y = 0; y < 8; y++) for (let x = (y % 2) * (y < 4 ? 2 : 1); x < 700; x += y < 4 ? 4 : 2) s.fillRect(x, i * bh - 8 + y, 1, 1); });
  el(s, '#fff1c4', 470, 172, 34, 34); el(s, '#ffffff', 470, 172, 27, 27);
  for (let i = 0; i < 9; i++) { const x = rnd() * 700, y = 30 + rnd() * 110, w = 50 + rnd() * 90; for (let k = 0; k < 7; k++) el(s, ['#c65a78', '#ef8468', '#ffb87a'][k % 3], x + (rnd() - .5) * w, y + k * 1.6, w * (.2 + rnd() * .3), 3 + rnd() * 3); }
  // skyline, river hills and an arched bridge
  for (let i = 0; i < 40; i++) { const x = i * 20 + rnd() * 8, h = 22 + rnd() * 30 + 70 * Math.exp(-(((x - 270) / 110) ** 2)) * (.5 + rnd() * .7), w = 13 + rnd() * 13; f.fillStyle = i % 2 ? '#5a3468' : '#6c3d6f'; f.fillRect(x, 206 - h, w, h + 60); f.fillStyle = '#8d4e78'; f.fillRect(x + w - 3, 206 - h, 3, h); if (i % 5 === 0) f.fillRect(x + w / 2, 194 - h, 1, 12); f.fillStyle = '#ffd37a'; for (let y = 212 - h; y < 200; y += 6) for (let q = x + 2; q < x + w - 4; q += 4) if (rnd() > .62) f.fillRect(q | 0, y | 0, 2, 2); }
  f.strokeStyle = '#3f2756'; f.lineWidth = 3; f.beginPath(); f.moveTo(480, 200); f.quadraticCurveTo(560, 200, 590, 138); f.quadraticCurveTo(650, 196, 710, 138); f.quadraticCurveTo(735, 200, 800, 200); f.stroke(); f.lineWidth = 1.5; for (let x = 490; x < 780; x += 12) { f.beginPath(); f.moveTo(x, 205); f.lineTo(x, x < 590 ? 200 - Math.max(0, x - 520) * .8 : x < 710 ? 145 + 24 * Math.sin((x - 590) / 120 * Math.PI) : 146 + (x - 710) * .8); f.stroke(); } f.fillStyle = '#3f2756'; f.fillRect(470, 203, 320, 5);
  fb(f, '#43295a', [[-20, 215], [90, 190], [220, 208], [400, 194], [560, 212], [700, 198], [800, 212], [800, 280], [-20, 280]]);
  // mid layer: fence, shrubs, palms
  const palm = (x, y, h, k) => { m.strokeStyle = '#4a2b33'; m.lineWidth = 7; m.beginPath(); m.moveTo(x, y); m.quadraticCurveTo(x + 6 * k, y - h / 2, x + 14 * k, y - h); m.stroke(); m.strokeStyle = '#8b4d42'; m.lineWidth = 2; m.stroke(); for (let i = 0; i < 9; i++) { const a = -Math.PI + i * Math.PI / 8, X = x + 14 * k, Y = y - h, r = 46 + (i % 3) * 8, ex = X + Math.cos(a) * r, ey = Y + Math.sin(a) * r * .55 + 24; for (const [c, w, o] of [['#1c3b34', 9, 0], ['#2f6b48', 5, -2], ['#7fae54', 1.5, -4]]) { m.strokeStyle = c; m.lineWidth = w; m.lineCap = 'round'; m.beginPath(); m.moveTo(X, Y); m.quadraticCurveTo((X + ex) / 2, Math.min(Y, ey) - 16 + o, ex, ey + o); m.stroke(); } } };
  for (let i = 0; i < 26; i++) { const x = i * 38; for (let k = 0; k < 5; k++) el(m, ['#1f4038', '#2c5c43', '#42774a'][k % 3], x + (rnd() - .5) * 34, 206 - rnd() * 24, 14 + rnd() * 10, 11 + rnd() * 6); }
  palm(560, 230, 130, 1); palm(625, 234, 92, -1); palm(930, 234, 120, -1);
  for (let x = 0; x < 960; x += 15) { m.fillStyle = '#6d3f39'; m.fillRect(x, 200, 14, 82); m.fillStyle = (x / 15) % 3 ? '#a05f48' : '#8f523f'; m.fillRect(x + 1, 201, 12, 80); m.fillStyle = '#c98058'; m.fillRect(x + 11, 201, 2, 80); m.fillStyle = '#6d3f39'; for (let k = 0; k < 2; k++) m.fillRect(x + 3 + rnd() * 5 | 0, 208 + rnd() * 60 | 0, 3, 1); }
  m.fillStyle = '#5a332f'; m.fillRect(0, 216, 960, 3); m.fillRect(0, 262, 960, 3); m.fillStyle = '#d9925f'; m.fillRect(0, 198, 960, 4);
  // white patio house with the dark kitchen inside
  m.fillStyle = '#2b2430'; m.fillRect(0, 34, 306, 250); m.fillStyle = '#e9d6cc'; m.fillRect(0, 62, 296, 222); m.fillStyle = '#c9a9a6'; m.fillRect(0, 62, 296, 8); m.fillStyle = '#fff3e4'; m.fillRect(288, 62, 8, 222);
  m.fillStyle = '#23202a'; m.fillRect(26, 92, 236, 192); m.fillStyle = '#ffd9a0'; m.fillRect(32, 98, 224, 186); m.fillStyle = '#f2bd84'; m.fillRect(32, 98, 224, 12);
  m.fillStyle = '#3a3640'; m.fillRect(40, 118, 208, 36); m.fillStyle = '#57525e'; for (let i = 0; i < 6; i++) m.fillRect(41 + i * 35, 119, 32, 33); m.fillStyle = '#fff7e6'; m.fillRect(40, 154, 208, 3);
  for (const [x, c, h] of [[60, '#5c8a4a', 20], [74, '#d29a3c', 17], [84, '#8f4a30', 19], [170, '#e8e8ee', 13], [186, '#c94d4d', 10]]) { m.fillStyle = c; m.fillRect(x, 206 - h, 7, h); m.fillRect(x + 2, 200 - h, 3, 7); }
  m.fillStyle = '#fffaf0'; m.fillRect(46, 206, 176, 7); m.fillStyle = '#2b2831'; m.fillRect(50, 213, 168, 71); m.fillStyle = '#413c48'; m.fillRect(52, 215, 80, 69); m.fillRect(135, 215, 81, 69);
  m.fillStyle = '#23202a'; m.fillRect(141, 98, 5, 186); m.fillStyle = '#3a3543'; m.fillRect(0, 34, 314, 14); m.fillStyle = '#58506a'; m.fillRect(0, 34, 314, 4);
  // barbecue
  m.fillStyle = '#1c1a22'; m.fillRect(330, 236, 4, 44); m.fillRect(396, 236, 4, 44); m.fillStyle = '#34303c'; m.fillRect(326, 220, 80, 22); m.fillStyle = '#5c5768'; m.fillRect(326, 220, 80, 3); fb(m, '#24212b', [[326, 220], [328, 194], [402, 194], [406, 220]]); fb(m, '#4a4556', [[334, 212], [338, 198], [394, 198], [398, 210]]); m.fillStyle = '#c9c4d2'; m.fillRect(350, 212, 32, 3); for (let i = 0; i < 4; i++) el(m, '#e2574a', 338 + i * 18, 232, 3, 3); m.fillStyle = '#8a5a3e'; m.fillRect(406, 220, 22, 4);
  // rotary clothesline
  m.strokeStyle = '#c9c4d2'; m.lineWidth = 3; m.beginPath(); m.moveTo(780, 282); m.lineTo(780, 140); m.stroke(); m.lineWidth = 1.5; for (const [x, y] of [[-84, -10], [84, -10], [-46, -24], [46, -24]]) { m.beginPath(); m.moveTo(780, 156); m.lineTo(780 + x, 150 + y); m.stroke(); } m.lineWidth = 1; for (const k of [1, .7]) { m.beginPath(); m.moveTo(780 - 84 * k, 140 + 8 * (1 - k)); m.lineTo(780 + 84 * k, 140 + 8 * (1 - k)); m.lineTo(780 + 46 * k, 126 + 14 * (1 - k)); m.lineTo(780 - 46 * k, 126 + 14 * (1 - k)); m.closePath(); m.stroke(); }
  const tee = (x, y, c, d) => { fb(m, c, [[x, y], [x + 26, y], [x + 32, y + 12], [x + 25, y + 13], [x + 25, y + 38], [x + 2, y + 38], [x + 2, y + 13], [x - 6, y + 12]]); m.fillStyle = d; m.fillRect(x + 4, y + 14, 3, 20); }; tee(704, 142, '#c93a3f', '#8d2230'); tee(746, 142, '#3a5fa8', '#24407c'); m.fillStyle = '#f7ead8'; m.fillRect(800, 142, 44, 50); m.fillStyle = '#dcbfae'; m.fillRect(806, 142, 4, 50); m.fillRect(826, 142, 5, 50);
  // esky
  m.fillStyle = '#b33342'; m.fillRect(450, 252, 48, 28); m.fillStyle = '#e25a56'; m.fillRect(450, 252, 48, 5); m.fillStyle = '#fff3e4'; m.fillRect(446, 244, 56, 10); m.fillStyle = '#d9c1b4'; m.fillRect(446, 251, 56, 3);

  // --- live extras ---
  function roo(g, x, y, t, k) { const b = Math.abs(Math.sin(t * .09 + k)) * 5; g.save(); g.translate(x, y - b); const D = '#5e3327', M = '#a8623f', H = '#d9925f'; fb(g, D, [[-14, 0], [-34, 10], [-44, 12], [-20, -6]]); const o = [[-16, 4], [-17, -20], [-6, -44], [6, -44], [12, -20], [12, 4]]; ob(g, o, 2); fb(g, M, o); fb(g, H, [[0, 0], [0, -30], [8, -34], [10, -8]]); const h = [[-8, -46], [-6, -62], [6, -64], [20, -54], [19, -47], [4, -44]]; fb(g, D, [[-6, -60], [-10, -80], [-3, -76], [0, -60]]); fb(g, M, [[0, -60], [2, -82], [8, -76], [6, -60]]); ob(g, h, 2); fb(g, M, h); g.fillStyle = INK; g.fillRect(2, -59, 13, 5); g.fillStyle = '#8fd3ff'; g.fillRect(4, -58, 3, 2); ln(g, D, 5, 4, -30, 14, -26 - b, 20, -34 - b * 2); g.restore(); }
  function ibis(g, x, y, t) { const b = Math.sin(t * .13) * 2; g.fillStyle = '#2f5a3c'; g.fillRect(x - 15, y - 34, 30, 34); g.fillStyle = '#437a50'; g.fillRect(x - 13, y - 32, 5, 32); g.fillStyle = '#d8b83a'; g.fillRect(x - 17, y - 39, 34, 6); ln(g, '#3a2a30', 1.6, x - 3, y - 39, x - 3, y - 50); ln(g, '#3a2a30', 1.6, x + 3, y - 39, x + 3, y - 50); fb(g, '#f4e9df', [[x - 16, y - 52], [x - 4, y - 66], [x + 12, y - 58], [x + 6, y - 48]]); ln(g, '#241c24', 3, x - 12, y - 52, x - 20, y - 50); ln(g, '#241c24', 3, x + 8, y - 58, x + 14, y - 66, x + 9, y - 74 + b); ln(g, '#241c24', 2, x + 10, y - 75 + b, x + 24, y - 73 + b, x + 25, y - 62 + b); }
  function draw(g, cam, t) {
    const k = cam / (STAGE_W - 640);
    g.drawImage(sky, -Math.round(k * 60), 0); g.drawImage(far, -Math.round(k * 140), 0); g.drawImage(mid, -Math.round(k * 320), 0);
    const mx = -Math.round(k * 320);
    for (let i = 0; i < 7; i++) { const a = (t * .5 + i * 14) % 98; g.globalAlpha = .3 * (1 - a / 98); el(g, '#ffe9d6', mx + 366 + Math.sin(a * .08 + i) * 7, 192 - a, 4 + a * .13, 4 + a * .11); } g.globalAlpha = 1;
    // festoon lights
    for (let q = 0; q < 4; q++) { const x0 = mx + 300 + q * 165; ln(g, '#2b2036', 1.4, x0, 62, x0 + 82, 118, x0 + 165, 62); for (let i = 1; i < 8; i++) { const u = i / 8, x = x0 + 165 * u, y = 62 + 112 * u * (1 - u) + 3; g.globalAlpha = .28; el(g, '#ffd37a', x, y, 7 + Math.sin(t * .05 + i + q), 7); g.globalAlpha = 1; el(g, (i + q) % 3 ? '#fff1c4' : '#ff9a6a', x, y, 2.6, 3); } }
    ibis(g, mx + 540, 284, t); roo(g, mx + 650, 282, t, 0); roo(g, mx + 698, 284, t, 1.4); 
    // tiled patio in moving perspective
    const F0 = 280; g.fillStyle = '#b39a98'; g.fillRect(0, F0, 640, 80); g.fillStyle = '#9b8389'; g.fillRect(0, F0, 640, 5); g.fillStyle = '#c7afa6'; g.fillRect(0, 316, 640, 44);
    g.strokeStyle = '#8a727c'; g.lineWidth = 1; for (const y of [287, 296, 309, 328, 353]) { g.beginPath(); g.moveTo(0, y + .5); g.lineTo(640, y + .5); g.stroke(); }
    for (let x = -300; x < STAGE_W + 300; x += 64) { const a = x - 320 - k * 320, b = x * 1.0 - cam - 320; g.beginPath(); g.moveTo(320 + a * .82, F0); g.lineTo(320 + b * 1.5, 360); g.stroke(); }
    g.fillStyle = '#ffd9a0'; g.globalAlpha = .16; g.beginPath(); g.moveTo(mx + 30, F0); g.lineTo(mx + 258, F0); g.lineTo(mx + 330, 360); g.lineTo(mx - 60, 360); g.fill(); g.globalAlpha = 1;
  }
  return { draw };
})();
