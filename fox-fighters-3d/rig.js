// Turns one of the 2D game's side-on poses into a full 3D skeleton: hips and chest twist with the hands and feet,
// arms and legs are solved from where the fists and shoes need to be. No drawing in here.
const V = (x = 0, y = 0, z = 0) => ({ x, y, z }), sub = (a, b) => V(a.x - b.x, a.y - b.y, a.z - b.z), add = (a, b, k = 1) => V(a.x + b.x * k, a.y + b.y * k, a.z + b.z * k);
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z, cross = (a, b) => V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x), len = a => Math.hypot(a.x, a.y, a.z) || 1e-6, norm = a => { const l = len(a); return V(a.x / l, a.y / l, a.z / l); };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const frame = (o, y, xh) => { y = norm(y); let x = norm(add(xh, y, -dot(xh, y))); return { o, x, y, z: cross(x, y) }; }; // y is exact, x as close as it can be
const turn = (f, a) => { const c = Math.cos(a), s = Math.sin(a); return { o: f.o, y: f.y, x: V(f.x.x * c + f.z.x * s, f.x.y * c + f.z.y * s, f.x.z * c + f.z.z * s), z: V(f.z.x * c - f.x.x * s, f.z.y * c - f.x.y * s, f.z.z * c - f.x.z * s) }; }; // about y
const nod = (f, a) => { const c = Math.cos(a), s = Math.sin(a); return { o: f.o, z: f.z, x: V(f.x.x * c - f.y.x * s, f.x.y * c - f.y.y * s, f.x.z * c - f.y.z * s), y: V(f.y.x * c + f.x.x * s, f.y.y * c + f.x.y * s, f.y.z * c + f.x.z * s) }; }; // about z: positive tips forward
const roll = (f, a) => { const c = Math.cos(a), s = Math.sin(a); return { o: f.o, x: f.x, y: V(f.y.x * c + f.z.x * s, f.y.y * c + f.z.y * s, f.y.z * c + f.z.z * s), z: V(f.z.x * c - f.y.x * s, f.z.y * c - f.y.y * s, f.z.z * c - f.y.z * s) }; }; // about x
const at = (f, x, y, z) => V(f.o.x + f.x.x * x + f.y.x * y + f.z.x * z, f.o.y + f.x.y * x + f.y.y * y + f.z.y * z, f.o.z + f.x.z * x + f.y.z * y + f.z.z * z);
function ik(a, t, l1, l2, pole) { // two-bone reach: returns the middle joint, the end and the bend direction
  let d = sub(t, a), D = len(d); const m = l1 + l2 - .004, n = Math.abs(l1 - l2) + .09; const q = clamp(D, n, m); d = V(d.x / D, d.y / D, d.z / D); D = q;
  const A = (l1 * l1 + D * D - l2 * l2) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - A * A)); let p = add(pole, d, -dot(pole, d)); p = norm(p);
  return { mid: add(add(a, d, A), p, h), end: add(a, d, D), p };
}

// D: the model's measurements in metres. face: +1 looks along +x. Returns { bone: {o,x,y,z,s} } in world space
export function solve(p, D, face, X, Y, live = {}) {
  const C = .01, ext = clamp((p.hfx - p.hnx) * .0115, -1.35, 1.15);
  const cYaw = clamp(.42 + ext, -.75, 1.25) + (live.yaw || 0), pYaw = clamp(.38 + (p.ffx - p.fnx) * .0048, -.35, .85) * (1 - ss(0, 40, -p.fny) * .8);
  const cr = Math.cos(p.r), sr = Math.sin(p.r), ct = Math.cos(p.tw), st = Math.sin(p.tw), hipX = p.x * C, hipH = p.h * C;
  // pose space (x forward, y up, z towards the camera) to the world, through the roll, the spin and the facing
  const P = v => { let x = v.x - hipX, y = v.y - hipH, z = v.z, a = x * cr + y * sr, b = -x * sr + y * cr; const u = a * ct - z * st, w = a * st + z * ct; return V(X + face * (u + hipX), Y + b + hipH - p.dy * C, w); };
  const Dn = v => { const a = v.x * cr + v.y * sr, b = -v.x * sr + v.y * cr; return V(face * (a * ct - v.z * st), b, a * st + v.z * ct); };
  const near = face > 0 ? 'R' : 'L', far = face > 0 ? 'L' : 'R', out = {};
  const hip = V(hipX, hipH, 0), lp = p.l * .45, upP = V(Math.sin(lp), Math.cos(lp), 0), low = D.chestY - D.hipY, chest = add(hip, upP, low), neckT = V(hipX + D.T * Math.sin(p.l), hipH + D.T * Math.cos(p.l), 0), upC = norm(sub(neckT, chest)), neck = add(chest, upC, D.T - low);
  const fw = a => V(Math.cos(a), 0, Math.sin(a));
  const pel = frame(hip, upP, fw(pYaw)), che = frame(chest, upC, fw(cYaw));
  const W = (f, s = 1) => { const x = Dn(f.x), y = Dn(f.y); return { o: P(f.o), x, y, z: cross(x, y), s }; };
  out.pelvis = W(pel); out.chest = W(che);
  // side: +1 near the camera, -1 far
  const lat = (f, k) => norm(cross(f.x, f.y)); // points to the near side in pose space
  const cz = lat(che), pz = lat(pel), shUp = clamp((-Math.min(p.hfy, p.hny) - 10) * .0012, 0, .05);
  const limb = (k, side, hx, hy, fx, fy) => {
    const sh = add(add(neck, upC, -.11 + shUp), cz, D.sW * k), e = ss(18, 72, Math.abs(hx)), high = ss(0, -50, hy);
    const spread = (live.spread || 0), tgt = V(neck.x + hx * C, neck.y - hy * C, k * (mix(.115, .035, e) + spread * .16 + high * .06));
    const pole = V(-.45 - .2 * high, -1 + .9 * high, k * (.42 + .35 * e + spread)), A = ik(sh, tgt, D.up, D.fo, pole);
    const wsh = P(sh), wel = P(A.mid), wwr = P(A.end), yu = norm(sub(wel, wsh)), yf = norm(sub(wwr, wel)); let n = cross(yf, yu); const back = Dn(A.p); if (len(n) < .06) n = cross(yu, back); n = norm(n);
    const fu = { o: wsh, y: yu, z: n, x: cross(yu, n) }, ff = { o: wel, y: yf, z: n, x: cross(yf, n) }, sd = side === 'R' ? 1 : -1;
    out['arm' + side] = { ...fu, s: 1 }; out['fore' + side] = { ...turn(ff, sd * .5 * e), s: 1 }; const h = turn({ ...ff, o: wwr }, sd * (1.25 * e * (1 - high) - .15)); const op = p.op && !live.fist;
    out['fist' + side] = { ...h, s: op ? 0 : 1 }; out['open' + side] = { ...h, s: op ? 1 : 0 };
    // legs
    const lift = ss(0, 45, -fy), hj = add(hip, pz, D.hW * k), an = V(fx * C, .09 - fy * C, k * mix(.125, .05, lift)), kp = V(1, .15, k * (k > 0 ? .5 : .18) * (1 - lift * .5)), G = ik(hj, an, D.th, D.sh, kp);
    const wh = P(hj), wk = P(G.mid), wa = P(G.end), yt = norm(sub(wk, wh)), ys = norm(sub(wa, wk)); let m = cross(yt, ys); const fwd = Dn(G.p); if (len(m) < .06) m = cross(fwd, yt); m = norm(m);
    out['thigh' + side] = { o: wh, y: yt, z: m, x: cross(yt, m), s: 1 }; const sx = cross(ys, m); out['shin' + side] = { o: wk, y: ys, z: m, x: sx, s: 1 };
    const flat = 1 - clamp(-fy / 16, 0, 1), up = norm(add(V(-ys.x * (1 - flat), -ys.y * (1 - flat), -ys.z * (1 - flat)), Dn(V(0, 1, 0)), flat + .001)), toe = k > 0 ? .75 : .1, ft = norm(add(V(sx.x * (1 - flat), sx.y * (1 - flat), sx.z * (1 - flat)), Dn(fw(toe)), flat));
    const F = frame(wa, up, ft); const point = lift * (1 - flat) * .25; out['foot' + side] = { ...nod(F, point), s: 1 };
  };
  limb(1, near, p.hnx, p.hny, p.fnx, p.fny); limb(-1, far, p.hfx, p.hfy, p.ffx, p.ffy);
  // neck and head: looks at the opponent, turned a touch to the camera
  const hl = p.l * .35 + p.hd, hy = .5 + (live.look || 0), nk = frame(neck, V(Math.sin((p.l + hl) / 2), Math.cos((p.l + hl) / 2), 0), fw((cYaw + hy) / 2)), hd = D.head, hf0 = frame(V(), V(Math.sin(hl), Math.cos(hl), 0), fw(hy));
  const off = [hd[0], hd[1] - D.neckY]; hf0.o = add(add(neck, nk.y, off[1]), hf0.x, off[0]); out.neck = W(nk); const H = roll(W(hf0), (live.tilt || 0) * face); H.s = 1; out.head = H;
  out._neck = P(neck);
  // the face: jaw, lids, brows and which mouth is showing
  const f = p.f, K = D.headK, bind = D.frames, hb = bind.head, put = (b, g = x => x, s = 1) => { const q = bind[b]; out[b] = { ...g({ o: at(H, q[9] - hb[9], q[10] - hb[10], q[11] - hb[11]), x: H.x, y: H.y, z: H.z }), s }; };
  const E = live.face || (live.face = { jaw: 0, lid: 0, brow: 0, up: 0 }), go = (k, v, r = .35) => E[k] += (v - E[k]) * r;
  go('jaw', f === 1 ? .2 : f === 2 ? .13 : f === 3 ? .08 : 0); go('lid', f === 3 ? 1.12 : f === 2 ? .82 : f === 4 || f === 5 ? .24 : f === 1 ? .02 : .12, .5); go('brow', f === 1 ? .34 : f === 2 ? -.34 : f === 4 ? -.12 : f === 3 ? -.2 : .13); go('up', f === 4 ? .007 : f === 2 ? .003 : f === 1 ? -.003 : -.001);
  const lid = Math.max(E.lid, live.blink || 0);
  put('jaw', q => nod(q, E.jaw)); put('lid', q => nod(q, lid)); for (const b of ['eyeR', 'eyeL']) put(b, q => turn(nod(q, live.gazeY || .02), -(live.gaze ?? .24) * face));
  put('browR', q => { q = roll(q, -E.brow); q.o = add(q.o, H.y, E.up * K); return q; }); put('browL', q => { q = roll(q, E.brow); q.o = add(q.o, H.y, E.up * K); return q; });
  const grin = f === 4 || f === 5, open = f === 1 || f === 2; put('mGrin', q => q, grin ? 1 : 0); put('mOpen', q => q, open ? (f === 2 ? .8 : 1) : 0); put('mShut', q => q, grin || open ? 0 : 1);
  const tb = D.frames.tie, cb = D.frames.chest; out.tie = { ...nod({ o: at(out.chest, tb[9] - cb[9], tb[10] - cb[10], tb[11] - cb[11]), x: out.chest.x, y: out.chest.y, z: out.chest.z }, -(live.tie || 0)), s: 1 };
  return out;
}
export const point = at;
