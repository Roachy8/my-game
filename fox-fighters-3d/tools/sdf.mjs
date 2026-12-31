// Small sculpting kit: shapes are distance functions, meshed with surface nets and then simplified.
export const V = (x, y, z) => [x, y, z];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
export const smax = (a, b, k) => -smin(-a, -b, k);
export const sphere = (p, c, r) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) - r;
export const ell = (p, c, r) => { const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2], a = Math.hypot(x / r[0], y / r[1], z / r[2]), b = Math.hypot(x / (r[0] * r[0]), y / (r[1] * r[1]), z / (r[2] * r[2])); return b < 1e-6 ? -Math.min(...r) : a * (a - 1) / b; };
export const seg = (p, a, b, ra, rb = ra) => { // tapered capsule
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2], t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1e-9), 0, 1);
  return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t);
};
export const along = (p, a, b) => { const d = sub(b, a), l = len(d); return dot(sub(p, a), d) / l; }; // metres past a, towards b
export const rbox = (p, c, h, r) => { const x = Math.abs(p[0] - c[0]) - h[0] + r, y = Math.abs(p[1] - c[1]) - h[1] + r, z = Math.abs(p[2] - c[2]) - h[2] + r; return Math.hypot(Math.max(x, 0), Math.max(y, 0), Math.max(z, 0)) + Math.min(Math.max(x, y, z), 0) - r; };
// stacked oval slices: rows of [y, half depth, half width, x offset]
export const loft = (p, rows, pow = 2.3) => {
  const y = p[1], n = rows.length; let i = 0; while (i < n - 2 && y > rows[i + 1][0]) i++;
  const A = rows[i], B = rows[i + 1], t = clamp((y - A[0]) / (B[0] - A[0]), 0, 1), s = t * t * (3 - 2 * t) * .5 + t * .5, a = lerp(A[1], B[1], s), b = lerp(A[2], B[2], s), x = p[0] - lerp(A[3] || 0, B[3] || 0, s);
  const q = (Math.abs(x / a) ** pow + Math.abs(p[2] / b) ** pow) ** (1 / pow), d = (q - 1) * Math.min(a, b);
  return Math.max(d, rows[0][0] - y, y - rows[n - 1][0]);
};
// value noise
const H = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647 ^ 0x5bd1e995) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export const noise = (x, y, z) => {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = t => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), w = f(z - Z), L = lerp;
  return L(L(L(H(X, Y, Z), H(X + 1, Y, Z), u), L(H(X, Y + 1, Z), H(X + 1, Y + 1, Z), u), v), L(L(H(X, Y, Z + 1), H(X + 1, Y, Z + 1), u), L(H(X, Y + 1, Z + 1), H(X + 1, Y + 1, Z + 1), u), v), w) * 2 - 1;
};
export const grad = (f, p, e = 6e-4) => norm([f([p[0] + e, p[1], p[2]]) - f([p[0] - e, p[1], p[2]]), f([p[0], p[1] + e, p[2]]) - f([p[0], p[1] - e, p[2]]), f([p[0], p[1], p[2] + e]) - f([p[0], p[1], p[2] - e])]);

export function mesh(f, lo, hi, h) {
  const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / h) + 1), [nx, ny, nz] = n, val = new Float32Array(nx * ny * nz), id = (x, y, z) => x + nx * (y + ny * z);
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) val[id(x, y, z)] = f([lo[0] + x * h, lo[1] + y * h, lo[2] + z * h]);
  const cell = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [];
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    let m = 0; const c = []; for (let k = 0; k < 8; k++) { c[k] = val[id(x + (k & 1), y + (k >> 1 & 1), z + (k >> 2))]; if (c[k] < 0) m |= 1 << k; }
    if (!m || m === 255) continue; let sx = 0, sy = 0, sz = 0, q = 0;
    for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) if ((c[a] < 0) !== (c[b] < 0)) { const t = c[a] / (c[a] - c[b]); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; q++; }
    cell[id(x, y, z)] = P.length / 3; P.push(lo[0] + (x + sx / q) * h, lo[1] + (y + sy / q) * h, lo[2] + (z + sz / q) * h);
  }
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const a = val[id(x, y, z)] < 0;
    const quad = (p, q, r, s, flip) => { if (Math.min(p, q, r, s) < 0) return; flip ? I.push(p, r, q, p, s, r) : I.push(p, q, r, p, r, s); };
    if (a !== val[id(x + 1, y, z)] < 0) quad(cell[id(x, y - 1, z - 1)], cell[id(x, y, z - 1)], cell[id(x, y, z)], cell[id(x, y - 1, z)], !a);
    if (a !== val[id(x, y + 1, z)] < 0) quad(cell[id(x - 1, y, z - 1)], cell[id(x - 1, y, z)], cell[id(x, y, z)], cell[id(x, y, z - 1)], !a);
    if (a !== val[id(x, y, z + 1)] < 0) quad(cell[id(x - 1, y - 1, z)], cell[id(x, y - 1, z)], cell[id(x, y, z)], cell[id(x - 1, y, z)], !a);
  }
  // pull each point exactly onto the surface
  for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) {
    const p = [P[i], P[i + 1], P[i + 2]], e = 4e-4, d = f(p), g = [f([p[0] + e, p[1], p[2]]) - f([p[0] - e, p[1], p[2]]), f([p[0], p[1] + e, p[2]]) - f([p[0], p[1] - e, p[2]]), f([p[0], p[1], p[2] + e]) - f([p[0], p[1], p[2] - e])].map(v => v / (2 * e)), m = Math.max(.25, dot(g, g)), s = clamp(d / m, -h * .5, h * .5);
    for (let j = 0; j < 3; j++) P[i + j] -= g[j] * s;
  }
  return { P: new Float32Array(P), I: new Uint32Array(I) };
}
