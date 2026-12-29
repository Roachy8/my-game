// Everything visual is drawn in code: a jointed figure is painted, then snapped to a limited palette with a hard ink outline.
const INK = '#0d0b12';
const SKIN_R = ['#f4bb92', '#dd9469', '#a85c40'], SKIN_T = ['#f8cfa8', '#e6ab80', '#b5744f'];
const LOOK = {
  ricky: {
    name: 'RICKY', skin: SKIN_R, top: ['#4a4c5a', '#282a34', '#14151c'], leg: ['#3d3f4b', '#20222a', '#101117'],
    T: 57, up: 30, fo: 29, th: 41, sh: 40, arm: [12.5, 12, 9], fore: [9, 10, 6.5], thigh: [18, 17.5, 15], shin: [11, 12.5, 7.5], fist: 8.5, head: 1.02,
    pal: ['#8d9099', '#5f626b', '#3b3d45', '#4b4842', '#2e2c29', '#1b1a18', '#2a211e', '#171212', '#5a4a42', '#c96f5c', '#7c2a2a', '#fff6ea', '#c9b8a8', '#e8a07c']
  },
  terry: {
    name: 'TERRY', skin: SKIN_T, top: ['#46609c', '#293c6e', '#172345'], leg: ['#3d568e', '#243560', '#141e3c'],
    T: 60, up: 31, fo: 31, th: 43, sh: 43, arm: [10, 9.5, 8], fore: [8, 8, 7], thigh: [13.5, 12.5, 10], shin: [10, 10, 9], fist: 7.5, head: .98,
    pal: ['#ffffff', '#d5dbe8', '#a4aec6', '#7a2340', '#4d1428', '#a84560', '#1a1518', '#352b2d', '#54484a', '#2a2126', '#6b6470', '#c96f5c', '#7c2a2a', '#c9c2b0', '#8f8a7c', '#5f3a2a']
  }
};
for (const k in LOOK) { const L = LOOK[k]; L.id = k; L.pal = [INK, ...L.skin, ...L.top, ...L.leg, ...L.pal]; }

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
function pixelate(c, g, L, ink, flash) {
  const w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), d = im.data, out = new Uint32Array(w * h), A = 118, S = L.snap;
  const ik = u32(hex(ink || INK));
  for (let y = 1, i; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    i = y * w + x; const a = d[i * 4 + 3];
    if (a > A) out[i] = flash || S(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
    else if (d[i * 4 - 1] > A || d[i * 4 + 7] > A || d[(i - w) * 4 + 3] > A || d[(i + w) * 4 + 3] > A) out[i] = ik;
  }
  new Uint32Array(d.buffer).set(out); g.putImageData(im, 0, 0);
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
function eyes(g, f, y, x1, x2, w) {
  for (const [x, k] of [[x1, 1], [x2, .8]]) {
    const W = w * k;
    if (f === 3) { ln(g, INK, 1.3, x - 2.5, y - 2, x + 2.5, y + 2); ln(g, INK, 1.3, x + 2.5, y - 2, x - 2.5, y + 2); }
    else if (f === 2) ln(g, INK, 1.5, x - W, y - .5, x, y + 2, x + W, y - .5);
    else if (f === 4) ln(g, INK, 1.6, x - W, y + 1, x, y - 2, x + W, y + 1);
    else { el(g, '#fff6ea', x, y + .3, W, 1.9); el(g, INK, x + 1, y + .2, 1.7, 2); ln(g, INK, 1.4, x - W, y, x, y - 2.8, x + W, y - .6); }
  }
}
function headRicky(g, f) {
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
  eyes(g, f, -3.5, 2, 15, 4.6);
  const a = f === 1 ? 2 : f === 2 ? -1.5 : 0;
  ln(g, '#171212', 2.7, -4, -9.5 - a * .5, 1, -12, 6.5, -8.5 + a); ln(g, '#171212', 2.6, 11.5, -8.5 + a, 15, -11.5, 19, -9.5 - a * .5);
  el(g, d, -5, 0, .7, .7); el(g, d, 5.5, -.5, .6, .6);
  // the cap: crown, panel seam, curved brim
  const crown = [[-21, -7], [-22, -20], [-13, -31], [4, -34], [18, -27], [22, -14], [10, -13.5], [-6, -12]];
  ob(g, crown, 2.4); fb(g, '#1b1a18', crown);
  fb(g, '#2e2c29', [[-15, -13], [-14, -24], [-3, -32], [10, -30], [19, -21], [20, -15], [4, -14]]);
  fb(g, '#4b4842', [[0, -23], [4, -30], [13, -26], [16, -19], [8, -18]]);
  ln(g, '#1b1a18', 1, -2, -33, -7, -22, -5, -13); el(g, '#2e2c29', 0, -33, 2.4, 1.3); el(g, '#8d9099', 13, -21, 1.6, 1.1);
  const brim = [[-4, -15], [8, -20], [24, -19], [37, -11], [38, -6], [28, -9.5], [12, -11.5], [0, -10]];
  ob(g, brim, 2.2); fb(g, '#1b1a18', brim); fb(g, '#4b4842', [[4, -15.5], [12, -18.5], [24, -17], [34, -11], [24, -12.5], [12, -14]]);
}
function headTerry(g, f) {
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
  eyes(g, f, -2.5, 1.5, 13.5, 4.4);
  const a = f === 1 ? 2 : f === 2 ? -1.5 : 0;
  ln(g, '#352b2d', 2.2, -4, -8 - a * .5, 1, -10.6, 6, -8 + a); ln(g, '#352b2d', 2.1, 10.5, -8 + a, 13.5, -10.4, 17, -8.6 - a * .5);
  // hair: short faded sides, full textured top parted with a fringe that falls either side
  fb(g, '#352b2d', [[-17, -16], [-17, -2], [-13, -1], [-11, -8], [-8, -18]]);
  const top = [[-18, -9], [-21, -21], [-15, -33], [-2, -37], [12, -35], [20, -26], [20, -12], [17, -9], [15, -17], [9, -22], [5, -21], [3, -13], [0, -18], [-5, -15], [-9, -10], [-12, -6]];
  ob(g, top, 2.4); fb(g, '#1a1518', top);
  fb(g, '#352b2d', [[-13, -22], [-8, -31], [3, -33], [5, -27], [-2, -24], [-8, -17]]); fb(g, '#352b2d', [[8, -31], [15, -28], [18, -20], [15, -21], [9, -26]]);
  ln(g, '#54484a', 1.4, -9, -25, -5, -31, 1, -31.5); ln(g, '#54484a', 1.2, 10, -30, 15, -27, 16.5, -22);
  ln(g, '#1a1518', 1.6, -4, -36, -2, -39, 1, -39); ln(g, '#1a1518', 1.4, 6, -35, 9, -38, 11, -38);
}

// ---------- the figure ----------
// pose: x,h hip; l torso lean; hd head tilt; hf/hn far+near hand (from neck); ff/fn far+near foot (from ground); r whole rotation; tw spin; dy drop
const KEYS = ['x', 'h', 'l', 'hd', 'hfx', 'hfy', 'hnx', 'hny', 'ffx', 'ffy', 'fnx', 'fny', 'r', 'tw', 'dy'];
function P(o, b) {
  const q = Object.assign({ x: 0, h: 76, l: .12, hd: 0, hfx: 34, hfy: 18, hnx: 15, hny: 22, ffx: 27, ffy: 0, fnx: -25, fny: 0, r: 0, tw: 0, dy: 0, f: 0, op: 0 }, b);
  for (const k in o) { const v = o[k]; if (Array.isArray(v)) { q[k + 'x'] = v[0]; q[k + 'y'] = v[1]; } else q[k] = v; }
  return q;
}
function lerpPose(a, b, t) { const q = { f: t > .4 ? b.f : a.f, op: t > .4 ? b.op : a.op }; for (const k of KEYS) q[k] = a[k] + (b[k] - a[k]) * t; return q; }

function drawFigure(g, L, p, cloth) {
  const R = L.id === 'ricky';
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
      if (R) { // grey marl no-show socks, bare ankles
        const o = [[-8, -1], [-9, 8], [0, 10], [16, 10], [21, 6], [14, 0], [5, -4]]; ob(g, o, 2.2); fb(g, L.skin[1], o);
        fb(g, '#3b3d45', [[-9, 0], [-9, 9], [0, 10], [17, 10], [21, 6], [14, 1], [7, 5], [-2, 5]]); fb(g, '#5f626b', [[-6, 5], [4, 8], [17, 7], [14, 2.5], [7, 6]]);
        for (let i = 0; i < 5; i++) ln(g, i % 2 ? '#8d9099' : '#3b3d45', 1, -5 + i * 4.6, 7.5 - (i % 2) * 1.5, -2.6 + i * 4.6, 7 - (i % 2) * 1.5);
      } else { const o = [[-8, -3], [-9, 9], [2, 9.5], [18, 9.5], [23, 7], [16, 1], [6, -4]]; ob(g, o, 2.2); fb(g, '#1a1518', o); fb(g, '#54484a', [[7, 0], [14, 3], [18, 6], [10, 4]]); }
      g.restore();
    };
    if (R) {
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
    if (R) {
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
  if (R) {
    const o = [[-20, -T + 1], [-8, -T - 4], [8, -T - 4], [19, -T + 2], [25, -T + 14], [27, -30], [29, -16], [24, 7 + sw * .2], [2, 10], [-22, 8 - sw * .2], [-25, -14], [-24, -36], [-27, -T + 14]];
    ob(g, o, 2.4); fb(g, L.top[2], o);
    fb(g, L.top[1], [[-14, -T + 2], [6, -T - 3], [18, -T + 3], [24, -T + 15], [25, -30], [27, -16], [21, 5], [0, 6], [-13, 2], [-16, -20], [-14, -38]]);
    fb(g, L.top[0], [[4, -T + 8], [17, -T + 8], [20, -T + 18], [10, -T + 23], [2, -T + 17]]); fb(g, L.top[0], [[14, -26], [23, -24], [23, -14], [15, -15]]);
    ln(g, L.top[2], 1.5, -12, -T + 25, 3, -T + 30, 18, -T + 24); ln(g, L.top[2], 1.3, -16, -14, -6, -8, 8, -9); ln(g, L.top[2], 1.2, 23, -9, 16, -4, 8, -3); ln(g, L.top[0], 1.1, -8, -30, -10, -22, -6, -16);
  } else {
    const o = [[-20, -T + 3], [-7, -T - 3], [7, -T - 3], [17, -T + 4], [20, -T + 18], [17, -24], [19, -4], [21 + sw * .4, 14], [8 + sw * .6, 17], [-19 + sw, 17], [-20, -2], [-17, -24], [-23, -T + 18]];
    ob(g, o, 2.4); fb(g, L.top[2], o);
    fb(g, L.top[1], [[-13, -T + 3], [6, -T - 2], [16, -T + 5], [19, -T + 18], [15.5, -24], [17, -4], [18 + sw * .4, 12], [6 + sw * .5, 14], [-10 + sw * .7, 13], [-12, -8], [-10, -28], [-15, -T + 18]]);
    // shirt, tie, lapels, button, pocket square
    fb(g, '#d5dbe8', [[-3, -T - 5], [11, -T - 5], [14, -T + 6], [9, -26], [6, -25], [0, -T + 12]]); fb(g, '#ffffff', [[6, -T - 3], [12, -T - 2], [12, -T + 10], [8, -30]]);
    const ty = cloth.tie || [6, -26];
    const tie = [[4, -T + 1], [9, -T + 1], [9, -T + 7], [11, -38], [ty[0] + 3.5, ty[1] - 3], [ty[0], ty[1] + 5], [ty[0] - 3.5, ty[1] - 3], [4.5, -40], [4.5, -T + 7]];
    ob(g, tie, 1.4); fb(g, '#4d1428', tie); ln(g, '#7a2340', 2.4, 7.2, -T + 8, ty[0] + 1, ty[1]); for (let i = 0; i < 3; i++) ln(g, '#a84560', 1, 6 + i * .3, -T + 13 + i * 6, 9, -T + 11 + i * 6);
    fb(g, L.top[0], [[-7, -T - 1], [-1, -T + 2], [6, -25], [4, -22], [-8, -T + 22], [-5, -T + 17], [-12, -T + 12]]); ln(g, INK, 1.1, -2, -T + 2, 0, -T + 18, 6, -24); ln(g, L.top[2], 1.1, -10, -T + 13, -6, -T + 24, 4, -22);
    fb(g, L.top[0], [[12, -T - 1], [16, -T + 6], [15, -T + 18], [9, -26], [11, -T + 14]]); ln(g, INK, 1.1, 12.5, -T, 13, -T + 14, 8, -25);
    ln(g, INK, 1.1, 7, -24, 9, -6, 12 + sw * .4, 14); el(g, INK, 5.5, -18, 1.3, 1.3); ln(g, L.top[2], 1.4, -10, -4, -2, -5); ln(g, '#d5dbe8', 1.6, 14, -T + 21, 17, -T + 20);
  }
  g.restore();

  // neck and head
  const hc = at(R ? 5 : 5, -L.T - (R ? 21 : 24));
  if (R) { capInk(g, at(1, -T + 2), [hc[0] - 3, hc[1] + 10], [11, 11, 11]); capTone(g, at(1, -T + 1), [hc[0] - 3, hc[1] + 10], [11, 11, 11], L.skin); ln(g, L.top[0], 2, ...at(-9, -T + 1), ...at(3, -T + 8), ...at(14, -T + 1)); }
  else { capInk(g, at(2, -T - 2), [hc[0] - 3, hc[1] + 10], [8, 8, 8]); capTone(g, at(2, -T - 1), [hc[0] - 3, hc[1] + 10], [8, 8, 8], L.skin); fb(g, '#ffffff', [at(-7, -T - 5), at(3, -T), at(6, -T + 3), at(1, -T + 5), at(-6, -T + 1)]); fb(g, '#d5dbe8', [at(12, -T - 5), at(8, -T), at(7, -T + 3), at(11, -T + 4), at(14, -T)]); }
  g.save(); g.translate(hc[0], hc[1]); g.rotate(p.l * .35 + p.hd); g.scale(L.head, L.head); (R ? headRicky : headTerry)(g, p.f); g.restore();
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
