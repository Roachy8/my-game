// Sculpts Ricky and Terry from the 2D game's colours and proportions, and writes models/<name>.bin
// Run: npm i three three-mesh-bvh meshoptimizer && node characters.mjs [ricky|terry]
import { writeFileSync, existsSync } from 'fs';
import { MeshoptSimplifier } from 'meshoptimizer';
import { V, add, sub, mul, dot, len, norm, cross, clamp, lerp, sstep, smin, smax, sphere, ell, seg, along, rbox, loft, noise, grad, mesh } from './sdf.mjs';
await MeshoptSimplifier.ready;

const SPEC = {
  ricky: { T: .57, up: .30, fo: .29, th: .41, sh: .40, skin: '#e2a078', skin2: '#c27a55', sW: .205, hW: .095, headK: 1.2 },
  terry: { T: .60, up: .31, fo: .31, th: .43, sh: .43, skin: '#eeb98f', skin2: '#cf9068', sW: .195, hW: .088, headK: 1.14 }
};
const BONES = ['pelvis', 'chest', 'neck', 'head', 'armR', 'foreR', 'fistR', 'openR', 'armL', 'foreL', 'fistL', 'openL', 'thighR', 'shinR', 'footR', 'thighL', 'shinL', 'footL', 'jaw', 'lid', 'browR', 'browL', 'mShut', 'mOpen', 'mGrin', 'tie', 'eyeR', 'eyeL'];
const B = Object.fromEntries(BONES.map((b, i) => [b, i]));
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], clamp(t, 0, 1)));

function build(id) {
  const S = SPEC[id], R = id === 'ricky', parts = [];
  const hipY = S.th + S.sh + .09, neckY = hipY + S.T, shY = neckY - .11, a45 = Math.SQRT1_2;
  const frames = {}, fr = (b, o, y = [0, 1, 0], x = [1, 0, 0]) => frames[b] = { o, x, y, z: cross(x, y) };
  const J = {}; // joints
  for (const [s, k] of [['R', 1], ['L', -1]]) {
    const d = [0, -a45, a45 * k], sh = [0, shY, S.sW * k], el = add(sh, mul(d, S.up)), wr = add(el, mul(d, S.fo));
    J['sh' + s] = sh; J['el' + s] = el; J['wr' + s] = wr; J['d' + s] = d;
    fr('arm' + s, sh, d); fr('fore' + s, el, d); fr('fist' + s, wr, d); fr('open' + s, wr, d);
    const hp = [0, hipY, S.hW * k], kn = [0, hipY - S.th, S.hW * k], an = [0, .09, S.hW * k]; J['hp' + s] = hp; J['kn' + s] = kn; J['an' + s] = an;
    fr('thigh' + s, hp, [0, -1, 0]); fr('shin' + s, kn, [0, -1, 0]); fr('foot' + s, an);
  }
  const chestY = hipY + .2; fr('pelvis', [0, hipY, 0]); fr('chest', [0, chestY, 0]); fr('neck', [0, neckY, 0]);
  const K = S.headK, hc = [.03, neckY + (R ? .172 : .19), 0]; fr('head', hc);
  const hp = p => mul(sub(p, hc), 1 / K), hw = q => add(hc, mul(q, K)); // head space, metres before scaling
  const eyeC = [.076, .008, .0335], eyeR = .0195;
  fr('jaw', hw([.0, -.03, 0])); fr('lid', hw([eyeC[0], eyeC[1], 0])); fr('eyeR', hw(eyeC)); fr('eyeL', hw([eyeC[0], eyeC[1], -eyeC[2]])); fr('browR', hw([.09, .038, .036])); fr('browL', hw([.09, .038, -.036]));
  const mouthC = [.1, R ? -.076 : -.073, 0]; for (const m of ['mShut', 'mOpen', 'mGrin']) fr(m, hw(mouthC)); fr('tie', [.12, neckY - .16, 0]);

  // --- which bones move a point
  const torso = (arm = true, leg = 0) => p => {
    const w = [], c = sstep(hipY + .02, hipY + .3, p[1]); w.push([B.chest, c], [B.pelvis, 1 - c]);
    if (arm) for (const [s, k] of [['R', 1], ['L', -1]]) if (p[2] * k > .08) { const a = Math.max(sstep(S.sW - .075, S.sW + .06, p[2] * k) * sstep(shY - .19, shY - .07, p[1]), sstep(S.sW + .02, S.sW + .06, p[2] * k)); if (a > 0) { for (const q of w) q[1] *= 1 - a; w.push([B['arm' + s], a]); } }
    if (leg) for (const [s, k] of [['R', 1], ['L', -1]]) { const a = sstep(hipY + .03, hipY - .16, p[1]) * sstep(-.03, .05, p[2] * k) * leg; if (a > 0) { for (const q of w) q[1] *= 1 - a; w.push([B['thigh' + s], a]); } }
    return w;
  };
  const armW = s => p => { const t = along(p, J['el' + s], J['wr' + s]), a = sstep(-.055, .055, t); return [[B['arm' + s], 1 - a], [B['fore' + s], a]]; };
  const legW = s => p => { const k = s === 'R' ? 1 : -1, t = hipY - p[1], th = sstep(-.06, .1, t) * lerp(sstep(-.035, .04, p[2] * k), 1, sstep(.05, .15, t)), sh = sstep(S.th - .06, S.th + .06, t); return [[B.pelvis, 1 - th], [B['thigh' + s], th * (1 - sh)], [B['shin' + s], th * sh]]; };
  const one = b => () => [[B[b], 1]];
  // f shape, c colour, w bones, h grid size, r roughness, lo/hi box, tri target
  const part = (n, f, c, w, h, box, o = {}) => parts.push({ n, f, c: typeof c === 'string' ? (x => () => x)(hex(c)) : c, w, h, box, r: .7, m: 0, s: 0, k: .35, ...o });
  const box = (c, h) => [sub(c, h), add(c, h)], both = f => { f('R', 1); f('L', -1); };
  const hbox = (lo, hi) => { const a = hw(lo), b = hw(hi); return [a, b]; };
  const sk = hex(S.skin), sk2 = hex(S.skin2), ink = hex('#1a1518');

  // ===== head =====
  const face = q => {
    const z = Math.abs(q[2]), p = [q[0], q[1], z]; let d;
    if (R) { d = ell(p, [-.014, .036, 0], [.106, .1, .089]); d = smin(d, ell(p, [.016, -.042, 0], [.086, .094, .084]), .045); d = smin(d, ell(p, [-.045, -.045, 0], [.06, .07, .066]), .05); d = smin(d, ell(p, [.058, -.102, 0], [.038, .03, .042]), .04); d = smin(d, ell(p, [.0, -.07, .052], [.042, .04, .026]), .04); d = smin(d, ell(p, [.058, -.026, .05], [.034, .03, .031]), .03); }
    else { d = ell(p, [-.014, .038, 0], [.103, .1, .083]); d = smin(d, ell(p, [.02, -.042, 0], [.08, .095, .071]), .045); d = smin(d, ell(p, [-.045, -.04, 0], [.055, .066, .058]), .05); d = smin(d, ell(p, [.066, -.114, 0], [.028, .024, .03]), .04); d = smin(d, ell(p, [.004, -.078, .044], [.04, .036, .02]), .04); d = smin(d, ell(p, [.06, -.02, .044], [.026, .02, .023]), .03); }
    d = smin(d, seg(p, [.089, .032, .014], [.066, .034, .058], .012, .009), .022);
    d = smax(d, -sphere(p, [.102, .006, .035], .021), .022);
    d = smin(d, seg(p, [.09, .024, 0], [.115, -.024, 0], .0085, R ? .0155 : .0138), .016); d = smin(d, ell(p, [.103, -.03, R ? .0165 : .0135], R ? [.013, .0105, .0115] : [.012, .009, .0098]), .01);
    d = smax(d, -ell(p, [.109, -.0395, .0085], [.006, .004, .0042]), .004);
    d = smin(d, ell(p, [.083, -.066, 0], [.022, .02, .03]), .022);
    // ears
    const e = [p[0] + .006, p[1] + .002, z - (R ? .089 : .083)], ex = e[0] * .94 - e[1] * .34, ey = e[1] * .94 + e[0] * .34, eq = [ex, ey, e[2] + ex * .55];
    let er = ell(eq, [0, 0, 0], [.0215, .035, .0095]); er = smax(er, -ell(eq, [.002, .003, .0085], [.0125, .023, .0068]), .006); er = smin(er, ell(eq, [.012, -.004, .003], [.005, .008, .005]), .006); d = smin(d, er, .008);
    return d;
  };
  const surf = {}, sx = z => { const i = Math.round(Math.abs(z) * 2000); if (surf[i] !== undefined) return surf[i]; let x = .16; for (let n = 0, d; n < 90 && (d = face([x, mouthC[1] - .004, i / 2000])) > .0002; n++) x -= d * .8; return surf[i] = x - mouthC[0]; }; // how far out the skin is at mouth height
  const skinC = q => { // soft painted warmth: cheeks, nose, ears, under the brow
    const z = Math.abs(q[2]); let c = sk; const g = (x, y, zz, r) => Math.exp(-((q[0] - x) ** 2 + (q[1] - y) ** 2 + (z - zz) ** 2) / (r * r));
    c = mix(c, hex('#d9694f'), .3 * g(.07, -.026, .05, .026) + .24 * g(.118, -.028, 0, .018) + .35 * g(-.006, 0, .09, .03)); c = mix(c, sk2, .55 * g(.085, .02, .034, .02) + .3 * g(.06, -.13, 0, .04) + .35 * g(.1, -.045, 0, .012));
    c = mix(c, hex('#fff0d8'), .16 * g(.09, .06, 0, .04));
    if (!R) { // faint stubble, and his moles
      const st = Math.max(sstep(-.036, -.045, q[1]) * sstep(-.068, -.056, q[1]) * sstep(.04, .028, z) * sstep(.05, .08, q[0]), .8 * sstep(-.1, -.115, q[1]) * sstep(.035, .02, z) * sstep(.03, .06, q[0])); c = mix(c, hex('#4d3a34'), st * .45);
      for (const [x, y, zz, r] of [[.093, -.054, .033, .0034], [.052, -.075, .064, .0032]]) if (Math.hypot(q[0] - x, q[1] - y, q[2] - zz) < r * 1.7) c = hex('#5f3a2a');
    } return c;
  };
  const jawW = p => { const q = hp(p), a = sstep(-.05, -.1, q[1]) * sstep(-.03, .05, q[0]); return [[B.head, 1 - a], [B.jaw, a]]; };
  part('face', p => K * face(hp(p)), p => skinC(hp(p)), jawW, .0052, hbox([-.13, -.15, -.12], [.14, .15, .12]), { r: .52, s: 1, k: .34 });
  both((s, k) => {
    const c = hw([eyeC[0], eyeC[1], eyeC[2] * k]);
    part('eye' + s, p => sphere(p, c, eyeR * K), p => { const d = norm(sub(p, c)), look = norm([1, -.03, .1 * k * 0]), a = Math.acos(clamp(dot(d, look), -1, 1)); return mix(hex('#f7f1ea'), hex('#c9a79c'), sstep(.7, 1.1, a)); }, one('eye' + s), .0022, box(c, [.03, .03, .03]), { r: .12, k: .6 });
    const look = norm([1, -.03, 0]), cap = (w, u) => p => { const d = sub(p, c), r = len(d); return Math.max(Math.abs(r - (eyeR + u - .001) * K) - .001 * K, (Math.acos(clamp(dot(d, look) / r, -1, 1)) - w) * r); };
    part('iris' + s, cap(.47, .0007), p => { const d = sub(p, c), a = Math.acos(clamp(dot(d, look) / len(d), -1, 1)); return mix(hex('#6e4125'), hex('#1d0f0a'), sstep(.3, .47, a)); }, one('eye' + s), .0018, box(add(c, [.02, 0, 0]), [.018, .018, .018]), { r: .12, k: .8, d: .7 }); part('pupil' + s, cap(.22, .0013), '#08070a', one('eye' + s), .0016, box(add(c, [.02, 0, 0]), [.018, .012, .012]), { r: .1, k: .8, d: .7 });
    part('glint' + s, p => sphere(p, add(c, mul(norm([.95, .3, .16]), eyeR * K)), .0036), '#ffffff', one('eye' + s), .0016, box(add(c, mul(norm([.95, .3, .16]), eyeR * K)), [.008, .008, .008]), { r: .1, k: .5, glow: 1 });
    // upper lid with a dark lash edge. It swings down over the eye to blink
    const lidN = norm([-.36, 1, 0]), low = norm([-.3, -1, 0]);
    part('lid' + s, p => { const d = sub(p, c), r = len(d); return Math.max(Math.abs(r - (eyeR + .0016) * K) - .0014 * K, -(dot(d, lidN) - .0065 * K)); }, p => mix(sk, sk2, .45), one('lid'), .0022, box(c, [.034, .034, .034]), { r: .55, s: 1 });
    part('lash' + s, p => { const d = sub(p, c), r = len(d); return Math.max(Math.abs(r - (eyeR + .0024) * K) - .0022 * K, Math.abs(dot(d, lidN) - .0058 * K) - .0019 * K, -d[0]); }, '#120c10', one('lid'), .0017, box(c, [.034, .034, .034]), { r: .6 });
    part('lower' + s, p => { const d = sub(p, c), r = len(d); return Math.max(Math.abs(r - (eyeR + .001) * K) - .0013 * K, -(dot(d, low) - .012 * K)); }, p => mix(sk, sk2, .5), one('head'), .0022, box(c, [.034, .034, .034]), { r: .55, s: 1 });
    // brow
    const th = R ? .0068 : .0052, bz = [[.1005, .034, .0135], [.0985, .0425, .034], [.078, .037, .059]].map(q => hw([q[0], q[1], q[2] * k]));
    part('brow' + s, p => Math.min(smin(seg(p, bz[0], bz[1], th * K * .95, th * K), seg(p, bz[1], bz[2], th * K, th * K * .35), .006)) + .0009 * noise(p[0] * 330, p[1] * 120, p[2] * 330), R ? '#171212' : '#2a2122', one('brow' + s), .0028, box(bz[1], [.045, .03, .045]), { r: .85 });
  });
  // mouths: only one is visible at a time
  const lipC = R ? '#b9604f' : '#c56f60', M = q => hw(add(mouthC, q)), mb = box(M([.004, 0, 0]), [.05, .05, .055]);
  const arc = (p, w, up, r0, x = .007) => { let d = 9; const n = 6; for (let i = 0; i < n; i++) { const g = t => { const u = t * 2 - 1; return M([x - .0065 + sx(w * u), up * u * u, w * u]); }; const u = Math.abs((i + .5) / n * 2 - 1); d = Math.min(d, seg(p, g(i / n), g((i + 1) / n), r0 * K * (1 - .45 * u))); } return d; };
  part('lipLow', p => arc(add(p, [0, .0052 * K, 0]), .019, .004, .0052), lipC, one('mShut'), .0022, mb, { r: .4, s: 1 }); part('lipTop', p => arc(sub(p, [0, .002 * K, 0]), .022, .003, .0038, .006), mix(hex(lipC), hex('#6a2a26'), .25) && (() => mix(hex(lipC), hex('#6a2a26'), .28)), one('mShut'), .0022, mb, { r: .45, s: 1 });
  part('lipLine', p => arc(p, .0235, .0035, .0017, .0102), '#4a1d1c', one('mShut'), .0015, mb, { r: .8 });
  const cavity = (p, c, r, cut) => { const q = hp(p); q[0] -= sx(q[2]); return K * Math.max(ell(q, add(mouthC, c), r), cut ? q[1] - cut : -9); };
  part('gape', p => cavity(p, [-.006, -.012, 0], [.0085, .025, .028]), '#4a1216', one('mOpen'), .0028, mb, { r: .5 }); part('gapeLip', p => { const q = sub(hp(p), mouthC), y = q[1] + .012, a = Math.atan2(y / .025, q[2] / .028), t = [.0005 + sx(q[2]), .025 * Math.sin(a), .028 * Math.cos(a)]; return K * (Math.hypot(q[0] - t[0], y - t[1], q[2] - t[2]) - .0042); }, lipC, one('mOpen'), .0024, mb, { r: .42, s: 1 });
  part('gapeTeeth', p => Math.max(cavity(p, [-.005, -.012, 0], [.0088, .0235, .0262]), K * -(hp(p)[1] - mouthC[1] - .001)), '#fbf6ee', one('mOpen'), .0022, mb, { r: .3 }); part('tongue', p => K * ell(sub(hp(p), [sx(0), 0, 0]), add(mouthC, [-.006, -.027, 0]), [.0098, .0085, .017]), '#c8565a', one('mOpen'), .0026, mb, { r: .4 });
  const smile = (q, w, hgt) => { const u = clamp(q[2] / w, -1, 1), mid = .011 * u * u - .002, x = -.001 + sx(q[2]); return [q[0] - x, q[1] - mid, u]; };
  part('grin', p => { const q = sub(hp(p), mouthC), [x, y, u] = smile(q, .03); return K * Math.max(Math.hypot(x / .006, y / (.0115 * Math.sqrt(Math.max(.02, 1 - u * u)))) - 1, -9) * .006 + Math.max(0, Math.abs(q[2]) - .03) * K; }, p => { const q = sub(hp(p), mouthC), [, y] = smile(q, .03); return y > -.0045 ? hex('#fffaf2') : hex('#5a1a1c'); }, one('mGrin'), .0017, mb, { r: .28, k: .8 });
  part('grinLip', p => { const q = sub(hp(p), mouthC), [x, y, u] = smile(q, .03), h = .0115 * Math.sqrt(Math.max(0, 1 - u * u)); return K * (Math.hypot(x + .001, Math.min(Math.abs(y - h), Math.abs(y + h)), Math.max(0, Math.abs(q[2]) - .03)) - .0031); }, lipC, one('mGrin'), .002, mb, { r: .42, s: 1 });

  if (R) {
    const strand = q => .0022 * noise(q[2] * 190 + q[0] * 90, q[1] * 34, q[0] * 120) + .0016 * noise(q[2] * 420, q[1] * 60, q[0] * 420), bc = q => mix(hex('#1a1313'), hex('#4a362c'), .38 + .55 * noise(q[2] * 210 + q[0] * 90, q[1] * 30, q[0] * 130));
    part('beard', p => { // wraps the jaw from the sideburns, full at the chin
      const q = hp(p), z = Math.abs(q[2]), full = .0065 + .013 * sstep(-.05, -.12, q[1]), line = lerp(-.012, -.05, sstep(-.0, .066, q[0])) + (q[0] > .066 ? (q[0] - .066) * .3 : 0);
      let d = face([q[0], q[1], q[2]]) - full; d = smin(d, ell(q, [.066, -.137, 0], [.043, .046, .05]), .03); d = smax(d, q[1] - line + (q[0] < .004 ? -(.004 - q[0]) * 1.1 : 0), .009); d = smax(d, -(q[0] + .017) + Math.max(0, -.03 - q[1]) * .1, .01);
      d = smax(d, -ell(q, [mouthC[0] + .012, mouthC[1] - .006, 0], [.034, .0175, .0275]), .008); d = smax(d, -(q[1] + .155 + q[0] * .5) - .04, .02); return K * (d + strand(q)) * .85;
    }, p => bc(hp(p)), jawW, .0046, hbox([-.045, -.215, -.12], [.15, .02, .12]), { r: .82, k: .3 });
    part('tache', p => { const q = hp(p), z = Math.abs(q[2]), a = [.111, -.0505, .002], b = [.104, -.054, .02], c = [.086, -.074, .041], t = [q[0], q[1], z]; return K * (smin(seg(t, a, b, .0075, .0082), seg(t, b, c, .0082, .0062), .008) + strand(q)) * .85; }, p => bc(hp(p)), one('head'), .0034, hbox([.06, -.1, -.065], [.135, -.03, .065]), { r: .82 });
    part('side', p => { const q = hp(p), z = Math.abs(q[2]); let d = face(q) - .0045; d = smax(d, q[0] - .022 + q[1] * .15, .004); d = smax(d, -(q[1] + .02 + Math.max(0, q[0]) * .4 - Math.max(0, -q[0]) * .28), .006); d = smax(d, -ell([q[0], q[1], z], [-.002, -.004, .09], [.026, .036, .03]), .004); return K * (d + strand(q) * .5) * .9; }, p => bc(hp(p)), one('head'), .0052, hbox([-.135, -.07, -.11], [.05, .08, .11]), { r: .85 });
    // black cap, plain, curved brim
    const crown = q => ell(q, [-.012, .04, 0], [.12, .112, .101]), tilt = q => q[1] - .046 - q[0] * .16;
    part('cap', p => { const q = hp(p), a = Math.atan2(q[2], q[0] + .012), seam = Math.min(...[0, 1, 2, 3, 4, 5, 6].map(i => Math.abs(a - (-Math.PI + i * Math.PI / 3)))) * Math.hypot(q[0] + .012, q[2]); let d = crown(q) + .0013 * Math.exp(-((seam / .0022) ** 2)) - .0015 * noise(q[0] * 30, q[1] * 30, q[2] * 30); d = smax(d, -tilt(q), .004); d = smin(d, sphere(q, [-.012, .153, 0], .0068), .003); return K * d; }, p => { const q = hp(p); return tilt(q) < .013 ? hex('#1d1c20') : mix(hex('#2b2a2f'), hex('#3a393f'), .5 + .5 * noise(q[0] * 40, q[1] * 40, q[2] * 40)); }, one('head'), .0055, hbox([-.14, .02, -.11], [.12, .17, .11]), { r: .78, k: .3 });
    part('brim', p => { const q = hp(p), y = q[1] - .064 - (q[0] - .09) * .12 + 4.6 * q[2] * q[2] + Math.max(0, q[0] - .09) ** 2 * 2.6, r = Math.hypot((q[0] - .075) / .1, q[2] / .09); return K * Math.max(Math.abs(y) - .0042, (r - 1) * .085, .06 - q[0]) * .8; }, p => { const q = hp(p), y = q[1] - .064 - (q[0] - .09) * .12 + 4.6 * q[2] * q[2] + Math.max(0, q[0] - .09) ** 2 * 2.6; return y < -.001 ? hex('#17161a') : hex('#2d2c31'); }, one('head'), .0034, hbox([.05, -.03, -.1], [.21, .075, .1]), { r: .7, k: .5 });
  } else {
    // short faded sides, then a thick textured top that parts and falls either side of the forehead
    const locks = []; let sd = 7; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (const k of [1, -1]) for (let i = 0; i < 15; i++) { // parted down the middle, each side sweeping out and down like a curtain
      const u = i / 14, j = rn() - .5, A = [.066 - .15 * u, .131 + .012 * Math.sin(u * 2.6), .003 * k], C = [.1 - .165 * u, .156 - .012 * u + j * .006, (.052 + .012 * u) * k], E = [.069 - .15 * u + j * .008, .05 - .012 * u + rn() * .012 + (i < 2 ? .012 : 0), (.086 + .008 * Math.sin(u * 3)) * k];
      const pt = t => [0, 1, 2].map(j => A[j] * (1 - t) ** 2 + 2 * C[j] * t * (1 - t) + E[j] * t * t), r0 = .0165 + rn() * .004; locks.push({ s: [0, 1, 2, 3, 4].map(j => [pt(j / 5), pt((j + 1) / 5), r0 * (1 - .75 * (j / 5) ** 2.4), r0 * (1 - .75 * ((j + 1) / 5) ** 2.4)]), t: rn() });
    }
    const shell = q => { let d = face(q) - .009; d = smin(d, ell(q, [-.026, .066, 0], [.1, .078, .088]), .012); d = smax(d, .05 + q[0] * .25 - q[1], .01); return smax(d, q[0] - .05, .01); };
    const top = q => { let d = shell(q); for (const L of locks) for (const [a, b, r, s] of L.s) { const e = seg(q, a, b, r, s); if (e < d + .012) d = smin(d, e, .0062); } return d; };
    const hc2 = q => { let b = 9, t = 0; for (const L of locks) for (const [a, c, r, s] of L.s) { const e = seg(q, a, c, r, s); if (e < b) { b = e; t = L.t; } } return mix(hex('#17120f'), hex('#4a3a34'), t * .5 + .25 * noise(q[0] * 260, q[1] * 60, q[2] * 260) + .1); };
    part('hair', p => K * (top(hp(p)) + .0008 * noise(hp(p)[0] * 200, hp(p)[1] * 80, hp(p)[2] * 200)) * .9, p => hc2(hp(p)), one('head'), .0046, hbox([-.15, .02, -.12], [.15, .185, .12]), { r: .42, k: .4 });
    part('fade', p => { const q = hp(p), z = Math.abs(q[2]); let d = face(q) - .0035; d = smax(d, q[0] - .03 + q[1] * .1, .004); d = smax(d, -(q[1] + .03 - Math.max(0, -q[0]) * .25 - (q[0] > -.02 ? .01 : 0)), .006); d = smax(d, -ell([q[0], q[1], z], [-.002, -.004, .086], [.0255, .037, .03]), .004); return K * d * .9; }, p => mix(hex('#5b443a'), hex('#1f1816'), sstep(-.03, .05, hp(p)[1]) + .2 * noise(p[0] * 500, p[1] * 500, p[2] * 500)), one('head'), .0052, hbox([-.135, -.07, -.105], [.05, .1, .105]), { r: .8 });
  }

  // ===== body =====
  const N0 = [-.005, neckY - .05, 0], N1 = hw([-.004, -.07, 0]), nr = R ? .086 : .061;
  part('neck', p => { let d = seg(p, N0, N1, nr * 1.08, nr); d = smin(d, ell(p, [-.01, neckY - .02, 0], [R ? .085 : .05, .045, R ? .14 : .075]), .05); return d; }, p => mix(sk, sk2, .3), p => { const t = sstep(neckY - .02, neckY + .1, p[1]); return p[1] < neckY + .02 ? [[B.chest, 1 - t], [B.neck, t]] : [[B.chest, (1 - t)], [B.neck, t]]; }, .012, box([0, neckY + .05, 0], [.12, .16, .16]), { r: .55, s: 1 });
  const yy = y => hipY + y, folds = (p, a, k = 1) => a * (noise(p[0] * 9 * k + 3, p[1] * 17 * k, p[2] * 9 * k) + .5 * noise(p[0] * 21 * k, p[1] * 31 * k + 9, p[2] * 21 * k));
  // arms: skin with a hint of muscle
  const arm = (s, k, ra) => { const d = J['d' + s], a = J['sh' + s], e = J['el' + s], w = J['wr' + s], at = t => add(e, mul(d, t)); return p => { let v = seg(p, a, e, ra[0], ra[1]); v = smin(v, ell2(p, add(add(a, mul(d, S.up * .58)), [.012, 0, 0]), d, [ra[0] * 1.0, .085]), .03); v = smin(v, seg(p, e, w, ra[1] * .96, ra[2]), .02); return smin(v, ell2(p, add(at(S.fo * .28), [.006, 0, 0]), d, [ra[1] * 1.12, .085]), .03); }; };
  const ell2 = (p, c, d, [r, l]) => { const q = sub(p, c), t = dot(q, d), rr = Math.sqrt(Math.max(0, dot(q, q) - t * t)), a = Math.hypot(rr / r, t / l), b = Math.hypot(rr / (r * r), t / (l * l)); return b < 1e-6 ? -r : a * (a - 1) / b; };
  // hands: a = along the forearm, t = thumb side, n = palm side. Fists and open hands both exist, one is shown
  const HK = R ? 1.34 : 1.2, hand = (s, k, open) => {
    const F = frames['fist' + s], loc = p => { const d = sub(p, F.o); return [dot(d, F.y) / HK, dot(d, F.x) / HK, dot(d, F.z) * k / HK]; }, G = [];
    for (let i = 0; i < 4; i++) { const t = .027 - i * .0178, r = [.0098, .0102, .0098, .0086][i], l = [.96, 1.04, 1, .82][i];
      if (open) { const sp = (1.5 - i) * .075, dir = [Math.cos(sp), Math.sin(sp), .14]; const a0 = [.078, t, -.002], a1 = add(a0, mul(dir, .036 * l)), a2 = add(a1, mul([dir[0], dir[1], .3], .026 * l)), a3 = add(a2, mul([dir[0], dir[1], .45], .02 * l)); G.push([a0, a1, r, r * .95], [a1, a2, r * .95, r * .9], [a2, a3, r * .9, r * .78]); }
      else { const b = .085 - Math.abs(i - 1.2) * .0032; G.push([[b - .012, t, -.014], [b, t, .016], r * 1.12, r * 1.05], [[b, t, .016], [b - .022, t, .034], r * 1.05, r], [[b - .022, t, .034], [b - .034, t, .02], r, r * .9]); } }
    const Th = open ? [[[.024, .026, .004], [.05, .05, .012], .014, .0118], [[.05, .05, .012], [.079, .06, .016], .0118, .0095]] : [[[.022, .024, .008], [.05, .041, .026], .0145, .012], [[.05, .041, .026], [.071, .017, .042], .012, .0102]];
    const f = p => { const q = loc(p); let d = rbox(q, [.044, 0, 0], [.038, .037, .0165], .014); d = smin(d, seg(q, [-.03, 0, 0], [.02, 0, 0], .0215, .025), .02); for (const [a, b, r, u] of G) d = smin(d, seg(q, a, b, r, u), .0042); for (const [a, b, r, u] of Th) d = smin(d, seg(q, a, b, r, u), .008); return d * HK; };
    part((open ? 'open' : 'fist') + s, f, p => { const q = loc(p), kn = Math.exp(-(((q[0] - .082) / .014) ** 2) - (((q[2] + .012) / .014) ** 2)); return mix(sk, hex('#d07a5c'), .16 + .3 * kn); }, one((open ? 'open' : 'fist') + s), .0058, box(add(F.o, mul(F.y, .06 * HK)), [.13, .13, .13]), { r: .55, s: 1, k: .4 });
  };
  both((s, k) => { hand(s, k, false); hand(s, k, true); });
  const legs = (s, k, a) => { const h = J['hp' + s], n = J['kn' + s], q = J['an' + s]; return { h, n, q }; };

  if (R) {
    both((s, k) => {
      const f = arm(s, k, [.07, .058, .041]); part('arm' + s, f, p => { const t = along(p, J['el' + s], J['wr' + s]); return mix(sk, sk2, .18 + .1 * noise(p[0] * 20, p[1] * 20, p[2] * 20) - .1 * sstep(0, .2, t)); }, armW(s), .0105, [V(-.13, J['wr' + s][1] - .06, k > 0 ? .19 : J.wrL[2] - .06), V(.13, shY + .02, k > 0 ? J.wrR[2] + .06 : -.19)], { r: .55, s: 1 });
      const { h, n, q } = legs(s, k), calf = add(n, [-.022, -.13, 0]);
      part('leg' + s, p => { let d = seg(p, add(h, [0, -.12, 0]), n, .088, .066); d = smin(d, ell(p, add(n, [.022, .005, 0]), [.052, .06, .052]), .03); d = smin(d, seg(p, n, q, .058, .041), .02); return smin(d, ell(p, calf, [.062, .115, .058]), .03); }, p => mix(sk, sk2, .2 + .35 * Math.exp(-(((p[1] - n[1]) / .05) ** 2)) * (p[0] > 0 ? 1 : 0)), legW(s), .0115, [V(-.13, .07, h[2] - .12), V(.13, hipY - .1, h[2] + .12)], { r: .58, s: 1 });
      // grey marl no-show socks
      part('sock' + s, p => { let d = seg(p, [-.03, .046, h[2]], [.13, .034, h[2] + .012 * k], .049, .034); d = smin(d, seg(p, add(q, [0, .015, 0]), [.0, .05, h[2]], .043, .048), .03); d = smin(d, ell(p, [.125, .03, h[2]], [.062, .034, .05]), .03); return smax(d, .004 - p[1], .008); }, p => p[1] > .082 - p[0] * .12 + .012 * noise(p[0] * 9, 0, p[2] * 9) * 0 ? mix(sk, sk2, .2) : mix(hex('#4c5059'), hex('#8d9099'), .4 + 1.1 * noise(p[0] * 260, p[1] * 260, p[2] * 260)), one('foot' + s), .0082, [V(-.12, -.01, h[2] - .1), V(.22, .16, h[2] + .1)], { r: .92, k: .5 });
    });
    const T0 = [[yy(-.09), .16, .197, .012], [yy(.06), .168, .197, .02], [yy(.2), .162, .2, .02], [yy(.36), .142, .21, .008], [yy(.455), .115, .195, -.002], [yy(.52), .088, .14, -.006], [yy(.575), .07, .095, -.008]];
    part('tee', p => {
      let d = loft(p, T0, 2.25); d = smin(d, ell(p, [.05, yy(.4), .075], [.09, .075, .09]), .05); d = smin(d, ell(p, [.05, yy(.4), -.075], [.09, .075, .09]), .05); d = smin(d, ell(p, [.075, yy(.08), 0], [.11, .15, .15]), .06);
      for (const s of ['R', 'L']) { const a = J['sh' + s], dr = J['d' + s], t = along(p, a, J['el' + s]); let sl = seg(p, add(a, mul(dr, -.02)), add(a, mul(dr, .26)), .086, .1); sl = smin(sl, sphere(p, a, .092), .03); sl = smax(sl, t - .2 - .006 * noise(p[0] * 14, 3, p[2] * 14), .008); d = smin(d, sl, .05); }
      d = smax(d, -sphere(p, [.035, neckY + .035, 0], .088), .012); d = smax(d, yy(-.085) - p[1] + .012 * noise(p[0] * 8, 1, p[2] * 8), .008);
      return d * .85 + folds(p, .0042) * sstep(.0, .12, neckY - p[1]) + .006 * Math.sin(p[1] * 62 + Math.abs(p[2]) * 26 + p[0] * 14) * Math.exp(-(((p[1] - yy(.17)) / .07) ** 2)) * .5;
    }, p => { const n = sphere(p, [.035, neckY + .035, 0], .088); return n < .014 ? hex('#1c1d23') : mix(hex('#2a2c34'), hex('#3a3c46'), .4 + .5 * noise(p[0] * 7, p[1] * 7, p[2] * 7)); }, torso(true, .55), .0118, [V(-.26, yy(-.12), -.42), V(.29, neckY + .06, .42)], { r: .88, k: .3, d: .55 });
    both((s, k) => { const { h, n } = legs(s, k); part('short' + s, p => { let d = seg(p, add(h, [.004, .02, -.004 * k]), add(h, [.008, -.4, .012 * k]), .112, .108); d = smin(d, ell(p, [-.02, hipY + .0, .02 * k], [.15, .13, .16]), .06); d = smax(d, hipY - .345 - p[1] + .008 * noise(p[0] * 12, 2, p[2] * 12), .008); d = smax(d, -.012 - p[2] * k, .01); return d * .9 + folds(p, .005, 1.1); }, p => p[1] < hipY - .328 ? hex('#191a20') : mix(hex('#23252d'), hex('#31333d'), .4 + .5 * noise(p[0] * 8, p[1] * 8, p[2] * 8)), legW(s), .0122, [V(-.2, hipY - .38, k > 0 ? -.03 : -.24), V(.2, hipY + .15, k > 0 ? .24 : .03)], { r: .9, k: .3 }); });
  } else {
    const top = hex('#2c447c'), lite = hex('#3a5795'), dark = hex('#1f3262');
    const cloth = p => mix(mix(dark, top, .75), lite, .25 + .35 * noise(p[0] * 7, p[1] * 7, p[2] * 7));
    both((s, k) => {
      const d = J['d' + s], a = J['sh' + s], e = J['el' + s], w = J['wr' + s];
      part('sleeve' + s, p => { let v = seg(p, add(a, mul(d, .1)), e, .06, .056); v = smin(v, seg(p, e, w, .055, .045), .02); const t = along(p, a, w); v = smax(v, t - (S.up + S.fo - .045), .006); v = smax(v, .13 - t, .02); const el = t - S.up; return v * .92 + folds(p, .003, 1.4) + .004 * Math.sin(el * 105) * Math.exp(-((el / .07) ** 2)) * (.6 + .4 * Math.sign(p[0])); }, cloth, armW(s), .0098, [V(-.1, w[1] - .02, k > 0 ? .2 : w[2] - .05), V(.1, shY + .02, k > 0 ? w[2] + .05 : -.2)], { r: .66, k: .35 });
      part('cuff' + s, p => { const t = along(p, e, w); return Math.max(seg(p, e, add(w, mul(d, .1)), .04, .039), t - S.fo + .012, S.fo - .08 - t); }, '#f4f6fa', one('fore' + s), .007, box(add(w, mul(d, -.04)), [.08, .08, .08]), { r: .6 });
      if (s === 'L') { const F = frames.foreL, c = add(w, mul(d, .006)), rad = p => { const q = sub(p, c), t = dot(q, d); return [Math.sqrt(Math.max(0, dot(q, q) - t * t)), t, q]; }; part('band', p => { const [r, t] = rad(p); return Math.max(Math.abs(r - .0345) - .0035, Math.abs(t) - .009) + .0006 * Math.sin(Math.atan2(dot(sub(p, c), F.x), dot(sub(p, c), F.z)) * 26); }, '#cfd4dc', one('foreL'), .0038, box(c, [.06, .06, .06]), { r: .25, m: 1 }); const fc = add(c, mul(F.z, .036)); part('dial', p => { const q = sub(p, fc), t = dot(q, F.z), r = Math.sqrt(Math.max(0, dot(q, q) - t * t)); return Math.max(r - .0185, Math.abs(t) - .0055); }, p => { const q = sub(p, fc), t = dot(q, F.z), r = Math.sqrt(Math.max(0, dot(q, q) - t * t)); return r < .0135 ? hex('#1d3a6a') : hex('#e4e7ec'); }, one('foreL'), .0026, box(fc, [.03, .03, .03]), { r: .22, m: .9 }); }
      const { h, n, q } = legs(s, k);
      part('trouser' + s, p => { let v = seg(p, add(h, [.004, .01, 0]), n, .095, .07); v = smin(v, seg(p, n, add(q, [.004, .0, 0]), .068, .06), .03); v = smin(v, ell(p, [-.014, hipY + .01, .02 * k], [.12, .11, .135]), .05); v = smax(v, .068 + p[0] * .16 - p[1], .006); v = smax(v, -.01 - p[2] * k, .01); const kn = p[1] - n[1], cr = Math.exp(-(((p[2] - h[2]) / .008) ** 2)) * (p[0] > 0 ? 1 : .6) * sstep(hipY - .05, hipY - .2, p[1]); return v * .92 + folds(p, .0032, 1.2) - .0045 * cr + .0035 * Math.sin(kn * 90) * Math.exp(-((kn / .06) ** 2)) + .004 * Math.sin(p[1] * 110) * Math.exp(-(((p[1] - .12) / .05) ** 2)); }, p => cloth(p), legW(s), .0115, [V(-.16, .05, k > 0 ? -.03 : -.22), V(.16, hipY + .14, k > 0 ? .22 : .03)], { r: .68, k: .33 });
      part('shoe' + s, p => { let v = seg(p, [-.035, .045, h[2]], [.14, .034, h[2] + .01 * k], .043, .032); v = smin(v, ell(p, [.03, .06, h[2]], [.075, .045, .043]), .03); v = smin(v, ell(p, [.15, .028, h[2] + .008 * k], [.066, .03, .038]), .03); v = smax(v, .014 - p[1], .004); const so = smax(seg([p[0], 0, p[2]], [-.035, 0, h[2]], [.165, 0, h[2] + .01 * k], .044, .039), Math.abs(p[1] - .009) - .009, .004); return Math.min(v, so); }, p => p[1] < .017 ? hex('#0f0d0e') : mix(hex('#221a1b'), hex('#3a2c2a'), .5 + .5 * noise(p[0] * 12, p[1] * 12, p[2] * 12)), one('foot' + s), .0072, [V(-.13, -.01, h[2] - .08), V(.24, .13, h[2] + .08)], { r: .2, k: .5 });
    });
    const sh = [[yy(-.06), .1, .14, 0], [yy(.18), .098, .145, .004], [yy(.36), .112, .165, .004], [yy(.46), .092, .15, 0], [yy(.54), .074, .092, 0], [yy(.6), .066, .072, 0]];
    part('shirt', p => { let d = loft(p, sh, 2.2); d = smin(d, ell(p, [.05, yy(.36), 0], [.082, .13, .14]), .05); return smax(d, -.03 - p[0], .01); }, '#f1f4f9', torso(false), .011, [V(-.04, yy(0), -.17), V(.17, neckY + .02, .17)], { r: .7 });
    part('collar', p => { const y = p[1] - neckY, r = Math.hypot(p[0] + .002, p[2] * .94), rr = .0745 - y * .2, up = y - .012 + p[0] * .32; let d = smax(Math.abs(r - rr) - .0045, Math.abs(up) - .03, .005); if (p[0] > 0) d = smax(d, .012 + Math.max(0, -y + .03) * .42 - Math.abs(p[2]), .004); for (const k of [1, -1]) { const z = p[2] * k, pl = (p[0] - .076) * .88 + (y + .022) * .4 + (z - .03) * .26, a = y + .022; d = smin(d, smax(smax(Math.abs(pl) - .0035, Math.abs(z - .034 + a * .3) - .02, .004), Math.abs(a) - .026, .005), .004); } return d * .9; }, '#ffffff', p => [[B.chest, .75], [B.neck, .25]], .0036, box([0, neckY, 0], [.12, .09, .12]), { r: .62, d: .7, k: .5 });
    // burgundy tie with fine stripes: the knot stays put, the blade swings
    const ty = p => p[1] - neckY, fx = y => .078 + sstep(0, -.2, y) * .058 - sstep(-.24, -.45, y) * .012, tieC = p => { const s = Math.sin((p[1] + p[2] * .8) * 210); return s > .72 ? hex('#a84560') : hex('#6b1c36'); };
    part('knot', p => { const y = ty(p), w = .0165 + (y + .02) * .3; return Math.max(Math.abs(p[2]) - w, Math.abs(y + .02) - .023, Math.abs(p[0] - .08) - .013) * .8; }, '#5d1730', one('chest'), .0042, box([.083, neckY - .02, 0], [.04, .05, .04]), { r: .5 });
    part('tie', p => { const y = ty(p), w = .013 + sstep(-.04, -.3, y) * .022 - Math.max(0, -.345 - y) * .8; return Math.max(Math.abs(p[2]) - w, Math.abs(p[0] - fx(y)) - .0052 - .003 * (1 - (p[2] / .036) ** 2), y + .035, -.39 - y) * .8; }, tieC, p => { const a = sstep(-.12, -.26, ty(p)); return [[B.chest, 1 - a], [B.tie, a]]; }, .0052, [V(.04, neckY - .42, -.06), V(.18, neckY, .06)], { r: .48, k: .5 });
    const Jk = [[yy(-.17), .148, .19, -.004], [yy(-.04), .138, .176, 0], [yy(.13), .122, .163, .006], [yy(.3), .138, .186, .006], [yy(.42), .122, .19, 0], [yy(.5), .092, .14, -.004], [yy(.56), .072, .09, -.01]];
    const vee = y => y > yy(.17) ? .004 + (y - yy(.17)) * .205 : y < yy(.12) ? .004 + (yy(.12) - y) ** 1.6 * 1.5 : .001, body = p => { let d = loft(p, Jk, 2.3); d = smin(d, ell(p, [.05, yy(.36), .07], [.082, .1, .09]), .05); d = smin(d, ell(p, [.05, yy(.36), -.07], [.082, .1, .09]), .05); for (const s of ['R', 'L']) { const a = J['sh' + s], dr = J['d' + s], t = along(p, a, J['el' + s]); let sl = seg(p, add(a, mul(dr, -.03)), add(a, mul(dr, .2)), .075, .068); sl = smax(sl, t - .16, .014); d = smin(d, sl, .045); } return d; };
    part('jacket', p => { let d = body(p); if (p[0] > 0) d = smax(d, vee(p[1]) - Math.abs(p[2]), .004); d = smax(d, p[1] - neckY - .012 + Math.max(0, p[0]) * .3, .006); const vent = p[0] < -.05 && p[1] < yy(-.02) ? .003 - Math.abs(p[2]) : -9; return Math.max(d, vent) * .88 + folds(p, .0028, 1.2) * sstep(.02, .1, neckY - p[1]) + .004 * Math.sin(p[1] * 80 + Math.abs(p[2]) * 40) * Math.exp(-(((p[1] - yy(.13)) / .045) ** 2)) * .6; }, p => { const s = Math.abs(Math.abs(p[2]) - .098) < .035 && p[0] > .05 && Math.abs(p[1] - yy(-.03)) < .004; return s ? dark : cloth(p); }, torso(true, .5), .0095, [V(-.18, yy(-.2), -.38), V(.19, neckY + .05, .38)], { r: .66, k: .34, d: .55 });
    part('lapel', p => { const z = Math.abs(p[2]), y = p[1], e = z - vee(y); let w = .044 * sstep(yy(.16), yy(.34), y) + .004; const notch = y > yy(.43) && y < yy(.45) ? .02 : 0; if (y > yy(.44)) w -= .01 + (y - yy(.44)) * .1; return Math.max(Math.abs(body(p) - .0035) - .0042, -e - .001, e - w + notch, yy(.165) - y, y - neckY - .004, .0 - p[0]) * .8; }, p => mix(lite, hex('#4b6bb0'), .3), torso(false), .0042, [V(0, yy(.14), -.14), V(.2, neckY + .03, .14)], { r: .5, k: .45, d: .5 });
    part('button', p => { const c = [.133, yy(.142), .012]; return Math.max(Math.hypot(p[1] - c[1], p[2] - c[2]) - .0095, Math.abs(p[0] - c[0]) - .012); }, '#14182a', torso(false), .004, box([.133, yy(.142), .012], [.03, .03, .03]), { r: .3 });
    part('square', p => { const c = [.128, yy(.37), -.098]; return Math.max(Math.abs(p[2] - c[2]) - .022, Math.abs(p[1] - c[1] - Math.abs(p[2] - c[2]) * .4) - .0095, Math.abs(body(p) - .002) - .004); }, '#ffffff', torso(false), .0042, [V(.02, yy(.33), -.14), V(.18, yy(.41), -.06)], { r: .6 });
    part('belt', p => Math.max(Math.abs(ell([p[0], 0, p[2]], [-.006, 0, 0], [.122, 9, .148])) - .006, Math.abs(p[1] - yy(.075)) - .018), '#1a1214', one('pelvis'), .0078, box([0, yy(.075), 0], [.16, .04, .18]), { r: .35 });
  }

  // ===== mesh everything, bake soft shading, pack =====
  const out = { p: [], n: [], c: [], x: [], bi: [], bw: [], i: [] }; let total = 0;
  const near = p => { let d = 9; for (const q of parts) { if (q.glow || /^m|iris|pupil|gape|grin|tongue|lip|open|lid|lash/.test(q.n)) continue; const [a, b] = q.box; if (p[0] < a[0] - .05 || p[1] < a[1] - .05 || p[2] < a[2] - .05 || p[0] > b[0] + .05 || p[1] > b[1] + .05 || p[2] > b[2] + .05) continue; d = Math.min(d, q.f(p)); } return d; };
  for (const q of parts) {
    const m = mesh(q.f, q.box[0], q.box[1], q.h); if (!m.I.length) { console.log('EMPTY', q.n); continue; }
    const want = Math.max(90, Math.floor(m.I.length / 3 * q.k * (q.d || .36))) * 3, [idx, err] = MeshoptSimplifier.simplify(m.I, m.P, 3, want, .02, []);
    const map = new Map(), base = out.p.length / 3;
    for (const v of idx) {
      if (!map.has(v)) {
        map.set(v, base + map.size); const p = [m.P[v * 3], m.P[v * 3 + 1], m.P[v * 3 + 2]], n = grad(q.f, p, q.h * .35); let ao = 1; if (!q.glow) { let o = 0, k = 1; for (const s of [.008, .02, .045, .085]) { o += Math.max(0, s - near(add(p, mul(n, s)))) * k / s; k *= .62; } ao = clamp(1 - o * .42, .22, 1); }
        out.p.push(...p); out.n.push(...n); out.c.push(...q.c(p)); out.x.push(q.r, q.m, q.glow ? 1 : ao, q.s);
        let w = q.w(p).filter(e => e[1] > .004).sort((a, b) => b[1] - a[1]).slice(0, 4); const t = w.reduce((a, b) => a + b[1], 0); w = w.map(e => [e[0], e[1] / t]); while (w.length < 4) w.push([0, 0]); out.bi.push(...w.map(e => e[0])); let u = w.map(e => Math.round(e[1] * 255)); u[0] += 255 - u.reduce((a, b) => a + b, 0); out.bw.push(...u);
      } out.i.push(map.get(v));
    } total += idx.length / 3; if (process.argv.includes('-v')) console.log(q.n.padEnd(10), m.I.length / 3, '->', idx.length / 3);
  }
  const nv = out.p.length / 3, head = { v: nv, i: out.i.length, bones: BONES, lo: [-.7, -.1, -.8], span: 2.3, dims: { T: S.T, up: S.up, fo: S.fo, th: S.th, sh: S.sh, sW: S.sW, hW: S.hW, hipY, neckY, chestY, head: hc, headK: K, tieO: frames.tie.o }, frames: Object.fromEntries(BONES.map(b => [b, [...frames[b].x, ...frames[b].y, ...frames[b].z, ...frames[b].o].map(v => +v.toFixed(5))])) };
  if (nv > 65535) throw Error('too many vertices ' + nv);
  let js = JSON.stringify(head); while ((js.length + 4) % 4) js += ' '; const J8 = Buffer.from(js), P16 = new Uint16Array(nv * 3), N8 = new Int8Array(nv * 4), C8 = new Uint8Array(nv * 4), X8 = new Uint8Array(nv * 4);
  for (let v = 0; v < nv; v++) { for (let k = 0; k < 3; k++) { P16[v * 3 + k] = Math.round((out.p[v * 3 + k] - head.lo[k]) / head.span * 65535); N8[v * 4 + k] = Math.round(out.n[v * 3 + k] * 127); C8[v * 4 + k] = Math.round(clamp(out.c[v * 3 + k], 0, 1) * 255); } for (let k = 0; k < 4; k++) X8[v * 4 + k] = Math.round(out.x[v * 4 + k] * 255); }
  const L = Buffer.alloc(4); L.writeUInt32LE(J8.length); const pad = b => { const x = Buffer.from(b.buffer, b.byteOffset, b.byteLength); return x.length % 4 ? Buffer.concat([x, Buffer.alloc(4 - x.length % 4)]) : x; };
  const file = Buffer.concat([L, J8, ...[P16, N8, C8, X8, new Uint8Array(out.bi), new Uint8Array(out.bw), new Uint16Array(out.i)].map(pad)]);
  writeFileSync(new URL(`../models/${id}.bin`, import.meta.url), file); console.log(id, nv, 'verts', total, 'tris', file.length, 'bytes');
}
for (const id of process.argv.slice(2).filter(a => SPEC[a]).length ? process.argv.slice(2).filter(a => SPEC[a]) : Object.keys(SPEC)) { console.time(id); build(id); console.timeEnd(id); }
