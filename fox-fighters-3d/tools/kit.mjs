// Small building kit for the stages: flat panels, boxes, tubes and rings with a colour and a material number at every corner
let sd = 11; export const seed = n => sd = n, rn = (a = 0, b = 1) => { sd = (sd * 16807) % 2147483647; return a + (b - a) * sd / 2147483647; }, pick = a => a[rn(0, a.length) | 0];
export const P = [], N = [], A = [], M = [], I = [], hex = h => [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
let col = [1, 1, 1], mat = 0; export const grid = .32;
export const vert = (p, n) => { P.push(...p); N.push(...n); A.push(...col); M.push(mat); return P.length / 3 - 1; };
export const v3 = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
export function quad(o, u, v, g = grid) { // o corner, u and v edges; faces u x v
  const n = nm(cr(u, v)), nu = Math.max(1, Math.round(Math.hypot(...u) / g)), nv = Math.max(1, Math.round(Math.hypot(...v) / g)), b = P.length / 3;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) vert(v3(v3(o, u, i / nu), v, j / nv), n);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i, c = a + nu + 1; I.push(a, a + 1, c + 1, a, c + 1, c); }
}
export const C = (h, m = 0) => { col = hex(h); mat = m; };
export function box(x, y, z, w, h, d, o = {}) { // centre x and z, base y. ry turns it, skip leaves faces out (b back, d down)
  const c = Math.cos(o.ry || 0), s = Math.sin(o.ry || 0), R = p => [x + p[0] * c + p[2] * s, y + p[1], z - p[0] * s + p[2] * c], D = p => [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c], g = o.g || Math.max(.14, Math.min(grid, Math.max(w, h, d) / 2)), W = w / 2, E = d / 2, sk = o.skip || 'bd';
  quad(R([-W, 0, E]), D([w, 0, 0]), D([0, h, 0]), g); quad(R([W, 0, E]), D([0, 0, -d]), D([0, h, 0]), g); quad(R([-W, 0, -E]), D([0, 0, d]), D([0, h, 0]), g); quad(R([-W, h, E]), D([w, 0, 0]), D([0, 0, -d]), g);
  if (!sk.includes('b')) quad(R([W, 0, -E]), D([-w, 0, 0]), D([0, h, 0]), g); if (!sk.includes('d')) quad(R([-W, 0, -E]), D([w, 0, 0]), D([0, 0, d]), g);
}
export function tube(a, b, r, n = 7, r2 = r, caps = 0) { const d = nm(v3(b, a, -1)), u = nm(cr(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), w = cr(d, u), B = P.length / 3; for (let i = 0; i <= n; i++) { const t = i / n * 6.2832, k = v3(u.map(q => q * Math.cos(t)), w, Math.sin(t)); vert(v3(a, k, r), k); vert(v3(b, k, r2), k); if (i) { const q = B + i * 2; I.push(q - 2, q, q + 1, q - 2, q + 1, q - 1); } } if (caps) { const q = vert(b, d), z = P.length / 3; for (let i = 0; i <= n; i++) { const t = i / n * 6.2832; vert(v3(b, v3(u.map(q => q * Math.cos(t)), w, Math.sin(t)), r2), d); if (i) I.push(q, z + i - 1, z + i); } } }
export function ring(c, R, r, n = 26, m = 6) { const B = P.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const a = i / n * 6.2832, b = j / m * 6.2832, k = [Math.cos(a), Math.sin(a), 0], q = v3(k.map(v => v * Math.cos(b)), [0, 0, 1], Math.sin(b)); vert(v3(v3(c, k, R), q, r), q); if (i && j) { const x = B + i * (m + 1) + j, y = x - m - 1; I.push(y - 1, x - 1, x, y - 1, x, y); } } }
