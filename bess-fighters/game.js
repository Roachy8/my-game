// BESS Fighters - rules, moves, CPU, effects, screens. Runs at a fixed 60 steps a second.
{
const MX = (() => {
  const HI = 1.57079632673412561417, LO = 6.07710050650619224932e-11, hyp = Math.sqrt;
  const S = (x, z = x * x) => x + x * z * (-1.66666666666666324348e-1 + z * (8.33333333332248946124e-3 + z * (-1.98412698298579493134e-4 + z * (2.75573137070700676789e-6 + z * (-2.50507602534068634195e-8 + z * 1.58969099521155010221e-10)))));
  const C = (x, z = x * x) => 1 - z / 2 + z * z * (4.16666666666666019037e-2 + z * (-1.38888888888741095749e-3 + z * (2.48015872894767294178e-5 + z * (-2.75573143513906633035e-7 + z * (2.08757232129817482790e-9 - z * 1.13596475577881948265e-11)))));
  const turn = (x, o) => { const k = Math.round(x / 1.5707963267948966), v = x - k * HI - k * LO, q = ((k + o) % 4 + 4) % 4; return q === 0 ? S(v) : q === 1 ? C(v) : q === 2 ? -S(v) : -C(v); };
  const at = x => { if (x < 0) return -at(-x); if (x > 1) return Math.PI / 2 - at(1 / x); if (x > .2679491924311227) return Math.PI / 6 + at((x * 1.7320508075688772 - 1) / (x + 1.7320508075688772)); let z = -x * x, t = x, a = x; for (let i = 3; i < 29; i += 2) { t *= z; a += t / i; } return a; };
  const ln = x => { let k = 0; while (x > 1.5) { x /= 2; k++; } while (x < .75) { x *= 2; k--; } const y = (x - 1) / (x + 1), z = y * y; let t = y, a = y; for (let i = 3; i < 31; i += 2) { t *= z; a += t / i; } return 2 * a + k * .6931471805599453; };
  const ex = x => { let k = 0; while (Math.abs(x) > .25) { x /= 2; k++; } let t = 1, a = 1; for (let i = 1; i < 14; i++) { t *= x / i; a += t; } while (k--) a *= a; return a; };
  return { sin: x => turn(x, 0), cos: x => turn(x, 1), hypot: (x, y) => hyp(x * x + y * y), pow: (x, y) => x <= 0 ? 0 : ex(y * ln(x)), random: Math.random,
    atan2: (y, x) => x > 0 ? at(y / x) : x < 0 ? at(y / x) + (y < 0 ? -Math.PI : Math.PI) : y > 0 ? Math.PI / 2 : y < 0 ? -Math.PI / 2 : 0 };
})();
const $ = q => document.querySelector(q), rnd = (a, b) => a + MX.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const FZ = 66; // frames the world stops for a super
const W = 640, H = 360, HP = 1000, METER = 100, RAGE_AT = .27;

// ---------- poses ----------
const ST = P({}), CR = P({ h: 44, l: .34, hf: [32, 20], hn: [18, 24], ff: [30, 0], fn: [-26, 0] });
const c = (o, b) => P(o, b);
const PO = {
  st: ST, cr: CR,
  lp: c({ x: 5, l: .2, hf: [74, 10], f: 1 }, ST),
  mp0: c({ x: -3, l: 0, hn: [-20, 24], hf: [30, 14] }, ST), mp: c({ x: 12, l: .34, hn: [70, 12], hf: [12, 26], ff: [38, 0], fn: [-30, 0], f: 1 }, ST),
  hp0: c({ x: -8, h: 70, l: -.18, hn: [-32, 6], hf: [34, 10] }, ST), hp: c({ x: 22, h: 70, l: .46, hn: [80, 6], hf: [-4, 34], ff: [48, 0], fn: [-36, 0], f: 1 }, ST),
  lk: c({ x: 2, l: -.1, fn: [60, -36], ff: [6, 0], f: 1 }, ST),
  mk0: c({ h: 78, l: -.08, fn: [18, -52], ff: [4, 0] }, ST), mk: c({ x: 6, h: 78, l: -.36, fn: [84, -82], ff: [4, 0], hf: [18, 30], hn: [-22, 30], f: 1 }, ST),
  hk0: c({ x: -4, h: 74, l: .2, fn: [-40, -34], ff: [12, 0], hf: [28, 24], hn: [-26, 16] }, ST), hk: c({ x: 12, h: 80, l: -.6, fn: [84, -124], ff: [6, 0], hf: [16, 34], hn: [-34, 22], f: 1 }, ST),
  clp: c({ l: .4, hf: [72, 12], f: 1 }, CR), cmp0: c({ hn: [-14, 26] }, CR), cmp: c({ x: 10, l: .5, hn: [72, 6], hf: [10, 26], f: 1 }, CR),
  wv0: c({ x: 4, h: 42, l: .74, hd: -.4, hf: [30, 28], hn: [12, 34], ff: [36, 0], fn: [-36, 0] }, CR), wv1: c({ x: 8, h: 60, l: .4, hd: -.18, hf: [34, 22], hn: [-14, 34], ff: [16, -5], fn: [-22, 0] }, CR),
  vt0: c({ x: 4, h: 46, l: .5, hd: -.2, hf: [30, 24], hn: [-26, 44], ff: [30, 0], fn: [-32, 0] }, CR), vt: c({ x: 24, h: 76, l: .17, hd: -.36, hf: [-24, 36], hn: [104, -22], ff: [44, 0], fn: [-40, 0], f: 1 }, ST),
  lz0: c({ h: 72, l: -.16, hd: -.2, hf: [22, 44], hn: [-24, 42], ff: [26, 0], fn: [-28, 0], f: 0 }, ST), lz: c({ x: 4, h: 70, l: .14, hd: -.05, hf: [18, 48], hn: [-32, 38], ff: [32, 0], fn: [-30, 0], f: 1 }, ST),
  mw: c({ x: -8, h: 73, l: .42, hd: -.18, hf: [40, 26], hn: [36, 30], ff: [28, 0], fn: [-34, 0], f: 4 }, ST), mwp: c({ x: -10, h: 70, l: .1, hd: -.05, hf: [38, 26], hn: [-30, 8], ff: [30, 0], fn: [-32, 0], f: 1 }, ST),
  br0: c({ h: 81, l: 0, hf: [26, 24], hn: [-16, 44], ff: [13, 0], fn: [-13, 0], f: 4 }, ST), br1: c({ h: 81, l: 0, hd: .1, hf: [34, 6], hn: [22, 8], ff: [13, 0], fn: [-13, 0], f: 4 }, ST), br2: c({ x: 2, h: 80, l: -.26, hd: -.62, hf: [26, -22], hn: [-20, 38], ff: [17, 0], fn: [-13, 0], f: 0 }, ST),
  mc0: c({ x: -4, h: 78, l: -.2, hd: -.2, hf: [22, 34], hn: [26, -6], ff: [24, 0], fn: [-24, 0], f: 0 }, ST), mc1: c({ x: 8, h: 70, l: .3, hd: .04, hf: [60, -8], hn: [33, -4], ff: [36, 0], fn: [-32, 0], f: 1 }, ST), mcd: c({ h: 82, l: -.08, hd: -.1, hf: [26, 40], hn: [52, 2], ff: [14, 0], fn: [-14, 0], f: 5, op: 1 }, ST),
  rl: c({ x: 0, h: 36, l: .95, hd: .55, hf: [20, 26], hn: [8, 30], ff: [26, -8], fn: [2, -6] }, CR), dive: c({ x: 4, h: 50, l: 1.28, hd: -.95, hf: [60, -6], hn: [56, 10], ff: [-64, -44], fn: [-74, -32], f: 1 }, ST),
  dv0: c({ h: 58, l: .3, hf: [26, 34], hn: [-22, 36], ff: [24, 0], fn: [-24, 0], f: 1 }, CR), dv: c({ x: 2, h: 82, l: .3, hd: .16, hf: [44, 30], hn: [-40, 24], ff: [22, -16], fn: [-22, -8], f: 1 }, ST),
  eh0: c({ x: -10, h: 68, l: -.22, hd: .06, hf: [30, 20], hn: [-40, 12], ff: [24, 0], fn: [-34, 0] }, ST), eh: c({ x: 20, h: 68, l: .36, hd: -.1, hf: [-8, 32], hn: [62, -4], ff: [44, 0], fn: [-32, 0], f: 1 }, ST),
  gt0: c({ x: -2, h: 58, l: .3, hf: [-30, 40], hn: [26, 22], ff: [26, 0], fn: [-30, 0] }, ST), gt: c({ x: 20, h: 56, l: .52, hd: -.3, hf: [70, 16], hn: [-14, 32], ff: [46, 0], fn: [-40, 0], f: 1 }, ST),
  ax: c({ x: 8, h: 80, l: -.22, hf: [26, 26], hn: [-30, 30], ff: [2, 0], fn: [30, -20], f: 1 }, ST), jolt: c({ x: -4, h: 82, l: -.16, hd: -.34, hf: [48, 4], hn: [-46, 6], ff: [18, 0], fn: [-18, 0], f: 1, op: 1 }, ST),
  chp0: c({ h: 40, l: .5, hn: [6, 46] }, CR), chp: c({ x: 15, h: 77, l: .24, hd: -.18, hf: [47, -44], hn: [-20, 34], ff: [26, 0], fn: [-22, 0], f: 1 }, ST),
  clk: c({ x: -4, l: .1, fn: [68, -4], ff: [10, 0], f: 1 }, CR), cmk: c({ x: -4, h: 40, l: -.1, fn: [86, -4], ff: [8, 0], hn: [-20, 34], f: 1 }, CR),
  chk0: c({ h: 38, l: .5, fn: [-48, -4] }, CR), chk: c({ h: 32, l: -.4, fn: [92, -3], ff: [4, 0], hn: [-36, 40], hf: [20, 34], f: 1 }, CR),
  ju: c({ h: 82, l: .1, ff: [16, -14], fn: [-14, -4], hf: [24, 4], hn: [-10, 10] }, ST), jt: c({ h: 78, l: .3, ff: [30, -40], fn: [-4, -34], hf: [28, 22], hn: [10, 28] }, ST),
  jp: c({ h: 80, l: .5, hn: [54, 44], hf: [-6, 24], ff: [14, -34], fn: [-26, -30], f: 1 }, ST), jl: c({ h: 80, l: .42, hf: [56, 34], ff: [20, -40], fn: [-20, -34], f: 1 }, ST),
  jk: c({ h: 82, l: -.25, fn: [72, -34], ff: [12, -52], hf: [24, 30], hn: [-30, 16], f: 1 }, ST),
  pre: c({ h: 58, l: .3 }, ST),
  bl: c({ x: -6, h: 70, l: -.08, hf: [22, 0], hn: [20, 6], f: 2 }, ST), cbl: c({ h: 42, l: .16, hf: [24, 0], hn: [20, 8], f: 2 }, CR),
  pa: c({ x: 6, l: .1, hf: [44, -4], hn: [30, 14], op: 1, f: 1 }, ST),
  wnd: c({ x: -24, h: 62, l: .62, hd: .24, hf: [8, 48], hn: [16, 42], ff: [18, 0], fn: [-34, 0], f: 2 }, ST),
  hh: c({ x: -10, l: -.42, hd: -.4, hf: [20, 34], hn: [-20, 30], f: 2 }, ST), hl: c({ x: -8, h: 70, l: .62, hd: .3, hf: [22, 34], hn: [12, 38], f: 2 }, ST), chh: c({ x: -8, h: 42, l: -.05, hd: -.3, hf: [26, 26], hn: [-14, 30], f: 2 }, CR),
  air: c({ h: 78, l: .2, r: -1.15, ff: [34, -20], fn: [10, -8], hf: [40, -10], hn: [20, -26], f: 2 }, ST),
  dn: c({ h: 78, l: 0, r: -1.53, dy: 62, ff: [12, 0], fn: [-6, -8], hf: [18, 40], hn: [-14, 46], hd: -.1, f: 3 }, ST),
  up: c({ h: 40, l: .7, hf: [26, 44], hn: [8, 46] }, CR),
  stp: c({ x: 8, h: 82, l: .24, hd: -.1, hf: [34, 4], hn: [16, 14], ff: [36, -7], fn: [-20, -3] }, ST), bst: c({ x: -10, h: 80, l: -.24, hd: .12, hf: [30, 6], hn: [18, 14], ff: [24, -3], fn: [-36, -7] }, ST),
  das: c({ x: 6, h: 68, l: .42, ff: [40, -6], fn: [-40, -6], hn: [-6, 28] }, ST), bda: c({ x: -8, h: 70, l: -.2, ff: [30, -10], fn: [-34, 0] }, ST),
  fb0: c({ x: -8, h: 62, l: .16, hf: [-14, 44], hn: [-28, 46], ff: [34, 0], fn: [-32, 0], op: 1 }, ST), fb: c({ x: 14, h: 64, l: .4, hf: [62, 14], hn: [70, 26], ff: [46, 0], fn: [-38, 0], op: 1, f: 1 }, ST),
  dp0: c({ h: 44, l: .6, hn: [4, 50], hf: [26, 26] }, CR), dp: c({ x: 12, h: 82, l: .26, hd: -.2, hf: [48, -44], hn: [-20, 34], ff: [24, -46], fn: [-8, 0], f: 1 }, ST),
  sp: c({ h: 82, l: -.12, fn: [86, -76], ff: [2, -10], hf: [30, 14], hn: [-34, 12], f: 1 }, ST),
  th0: c({ x: 8, l: .3, hf: [48, 14], hn: [44, 18], op: 1 }, ST), th1: c({ h: 70, l: -.2, hf: [10, -44], hn: [-10, -44], f: 1 }, ST), th2: c({ x: 14, h: 64, l: .6, hf: [54, 34], hn: [44, 40], ff: [44, 0], f: 1 }, ST),
  win: c({ h: 80, l: -.06, hf: [34, -54], hn: [-22, 40], ff: [16, 0], fn: [-16, 0], f: 4 }, ST), win2: c({ h: 81, l: -.02, hn: [18, 24], hf: [12, 12], ff: [14, 0], fn: [-14, 0], f: 4 }, ST),
  ch: c({ h: 58, l: .1, hf: [26, 40], hn: [-22, 40], ff: [36, 0], fn: [-36, 0], f: 1 }, ST),
  tug: c({ h: 74, l: .04, hf: [40, -28], hn: [-20, 38], ff: [30, 0], fn: [-30, 0], f: 0 }, ST), pow: c({ h: 60, l: -.04, hf: [28, 34], hn: [-24, 36], ff: [38, 0], fn: [-38, 0], f: 1 }, ST),
  knot: c({ h: 79, l: -.03, hn: [12, 14], hf: [22, 40], ff: [16, 0], fn: [-18, 0], f: 0 }, ST), lens: c({ h: 66, l: .1, hf: [36, -12], hn: [30, -8], ff: [34, 0], fn: [-32, 0], f: 4 }, ST),
  call: c({ h: 78, l: .02, hn: [-15, -11], hf: [30, 40], ff: [20, 0], fn: [-20, 0], f: 0 }, ST), cmd: c({ x: 6, h: 72, l: .16, hf: [66, 2], hn: [-15, -11], ff: [32, 0], fn: [-30, 0], f: 1 }, ST),
  toss0: c({ x: -8, h: 70, l: -.24, hn: [-34, -16], hf: [38, 10], ff: [30, -8], fn: [-28, 0], op: 1 }, ST), toss: c({ x: 18, h: 68, l: .44, hn: [68, 12], hf: [-8, 34], ff: [46, 0], fn: [-34, -4], op: 1, f: 1 }, ST),
  mUp: c({ h: 78, l: -.1, hn: [-26, -44], hf: [36, -46], ff: [24, 0], fn: [-26, 0], pr: -.25, f: 1 }, ST), mDn: c({ x: 18, h: 64, l: .55, hn: [44, 24], hf: [54, 22], ff: [44, 0], fn: [-34, 0], pr: .75, f: 1 }, ST), mCarry: c({ x: 6, h: 68, l: .3, hn: [34, 12], hf: [46, 12], ff: [38, 0], fn: [-34, 0], pr: .1, f: 1 }, ST),
  bun: c({ h: 66, l: .06, hn: [34, -6], hf: [46, 16], ff: [34, 0], fn: [-32, 0], f: 4 }, ST), bigDn: c({ x: 20, h: 64, l: .5, hn: [66, 8], hf: [74, 4], ff: [46, 0], fn: [-36, 0], op: 1, f: 1 }, ST),
  spn0: c({ h: 62, l: .1, hf: [30, 34], hn: [-26, 34], ff: [22, 0], fn: [-22, 0] }, ST), spn: c({ h: 81, l: 0, hf: [68, 8], hn: [-62, 8], ff: [9, 0], fn: [-9, 0], f: 1 }, ST),
  pkt: c({ x: -4, h: 72, l: .1, hn: [-8, 54], hf: [32, 18], f: 4 }, ST), pktF: c({ x: -2, h: 72, l: .12, hf: [14, 52], hn: [16, 24], f: 4 }, ST), cpkt: c({ hn: [-8, 38], f: 4 }, CR),
rp0: c({ x: -2, h: 33, l: .72, hd: -.35, hf: [22, 34], hn: [8, 44], ff: [12, 0], fn: [34, -3] }, CR), rp: c({ x: -8, h: 31, l: -.2, hd: .12, hf: [28, 26], hn: [-34, 42], ff: [2, 0], fn: [94, -3], f: 1 }, CR),
  cb0: c({ x: 2, h: 46, l: .5, hd: -.2, hf: [30, 24], hn: [-34, 26], ff: [34, 0], fn: [-28, 0] }, CR), cb: c({ x: 24, h: 70, l: .42, hd: -.12, hf: [-10, 34], hn: [82, -4], ff: [50, 0], fn: [-38, 0], f: 1 }, ST),
  bt0: c({ x: -6, h: 78, l: -.12, fn: [22, -74], ff: [2, 0], hf: [24, 22], hn: [-8, 26] }, ST), bt: c({ x: 16, h: 78, l: -.34, fn: [96, -88], ff: [6, 0], hf: [14, 32], hn: [-26, 26], f: 1 }, ST),
  smk: c({ h: 78, l: 0, hf: [42, -12], hn: [14, 34], ff: [18, 0], fn: [-18, 0], f: 5 }, ST), snp: c({ h: 78, l: .03, hf: [47, -4], hn: [14, 34], ff: [18, 0], fn: [-18, 0], f: 5 }, ST), cocky: c({ h: 95, l: -.05, hd: -.2, hf: [9, 38], hn: [20, 31], ff: [12, 0], fn: [-11, 0], f: 6 }, ST), fold: c({ h: 79, l: -.04, hf: [10, 37], hn: [22, 31], ff: [17, 0], fn: [-17, 0], f: 5 }, ST), sal: c({ h: 81, l: -.03, hf: [35, -27], hn: [-14, 44], ff: [9, 0], fn: [-9, 0], f: 4 }, ST),
  bn0: c({ x: -6, h: 72, l: -.2, hn: [-30, -6], hf: [30, 14], pr: -2.1 }, ST), bn1: c({ x: 18, h: 69, l: .4, hn: [50, 12], hf: [-6, 34], ff: [44, 0], fn: [-34, 0], pr: .05, f: 1 }, ST), bn2: c({ x: 16, h: 60, l: .46, hn: [46, 30], hf: [-4, 34], ff: [44, 0], fn: [-34, 0], pr: .3, f: 1 }, ST), bn3: c({ x: 14, h: 79, l: -.04, hn: [38, -26], hf: [-10, 34], ff: [32, 0], fn: [-28, 0], pr: -.75, f: 1 }, ST),
  stJ: c({ x: -3, h: 79, l: .02, hd: .05, hf: [40, 33], hn: [15, 38], ff: [21, 0], fn: [-29, 0], op: 1, f: 0 }, ST),
  jlp: c({ x: 8, h: 76, l: .16, hf: [72, 14], hn: [12, 34], ff: [32, 0], fn: [-30, 0], op: 1, f: 0 }, ST), jmp0: c({ x: -4, h: 68, l: .1, hn: [-24, 40], hf: [36, 26] }, ST), jmp: c({ x: 18, h: 66, l: .42, hn: [62, 26], hf: [8, 30], ff: [40, 0], fn: [-34, 0], f: 1 }, ST),
  jhp0: c({ x: -6, h: 79, l: -.2, hn: [-22, -36], hf: [38, 16] }, ST), jhp: c({ x: 26, h: 66, l: .62, hd: -.2, hn: [70, 22], hf: [-10, 30], ff: [50, 0], fn: [-38, 0], f: 1 }, ST),
  jlk: c({ x: 4, h: 74, l: -.16, fn: [64, -24], ff: [4, 0], hf: [30, 26], hn: [-6, 34], op: 1 }, ST), jmk0: c({ h: 78, l: -.1, fn: [26, -64], ff: [2, 0], hf: [30, 26], hn: [4, 32], op: 1 }, ST), jmk: c({ x: 12, h: 78, l: -.44, fn: [92, -78], ff: [2, 0], hf: [16, 34], hn: [-14, 32], op: 1 }, ST),
  jhk0: c({ x: -4, h: 72, l: .34, fn: [-34, -46], ff: [10, 0], hf: [34, 28], hn: [2, 36] }, ST), jhk: c({ x: 20, h: 76, l: -.72, fn: [90, -108], ff: [4, 0], hf: [22, 40], hn: [-28, 34], f: 1 }, ST),
  td0: c({ x: 18, h: 46, l: 1.02, hd: -.5, hf: [44, 44], hn: [36, 50], ff: [46, 0], fn: [-44, 0], op: 1, f: 1 }, ST), td1: c({ x: 4, h: 76, l: -.16, hf: [16, -34], hn: [-16, -36], ff: [26, 0], fn: [-26, 0], f: 1 }, ST), td2: c({ x: 26, h: 44, l: 1.0, hd: -.3, hf: [50, 40], hn: [40, 46], ff: [54, 0], fn: [-34, 0], f: 1 }, ST),
  stC: c({ x: 2, h: 72, l: .16, hf: [36, 30], hn: [22, 22], ff: [30, 0], fn: [-28, 0], f: 0 }, ST), stS: c({ x: 1, h: 76, l: .1, hf: [32, 24], hn: [13, 17], ff: [24, 0], fn: [-27, 0], f: 0 }, ST), thumb: c({ h: 81, l: -.04, hf: [48, 2], hn: [-12, 44], ff: [13, 0], fn: [-13, 0], f: 4 }, ST), pwr: c({ h: 64, l: -.06, hd: -.08, hf: [32, 38], hn: [-30, 38], ff: [34, 0], fn: [-34, 0], f: 1 }, ST),
  sm0: c({ h: 48, l: .3, hf: [26, 34], hn: [-20, 36], ff: [22, 0], fn: [-24, 0] }, CR), sm: c({ h: 82, l: -.3, hd: .2, hf: [24, 34], hn: [-26, 26], ff: [34, -34], fn: [80, -96], f: 1 }, ST),
  ride: c({ x: -20, h: 98, l: .8, hd: -.5, hf: [44, 32], hn: [40, 34], ff: [6, -14], fn: [2, -30], f: 4 }, ST), pan0: c({ h: 74, l: -.08, hf: [34, 10], hn: [18, 40], ff: [28, 0], fn: [-28, 0] }, ST), pan1: c({ x: 4, h: 68, l: .16, hf: [46, 0], hn: [40, 42], ff: [38, 0], fn: [-34, 0], f: 1 }, ST),
  gogg: c({ h: 79, l: 0, hf: [34, -16], hn: [-18, 42], ff: [18, 0], fn: [-18, 0], f: 4 }, ST),
  fume: c({ h: 74, l: .1, hd: .12, hf: [30, 40], hn: [-22, 42], ff: [30, 0], fn: [-30, 0], f: 1 }, ST), bat: c({ h: 74, l: -.1, hf: [36, 14], hn: [-14, -30], ff: [30, 0], fn: [-28, 0], pr: -1.1, f: 1 }, ST), hang: c({ h: 78, l: -.06, hf: [20, -52], hn: [-2, -54], ff: [22, 22], fn: [-4, 26], f: 4 }, ST),
  cr0: c({ h: 46, l: .3, hf: [40, 4], hn: [-8, 14], ff: [36, 0], fn: [-36, 0], op: 1 }, CR), crab: c({ h: 48, l: .36, hd: -.2, hf: [58, 6], hn: [46, 26], ff: [40, 0], fn: [-38, 0], f: 1, op: 1 }, CR), toast: c({ h: 81, l: -.05, hd: -.06, hf: [40, -10], hn: [-10, 44], ff: [14, 0], fn: [-14, 0], f: 4 }, ST),
  rant0: c({ h: 78, l: -.12, hf: [28, -22], hn: [-16, 40], ff: [22, 0], fn: [-24, 0], f: 5 }, ST), rant: c({ x: 6, h: 72, l: .24, hf: [58, 0], hn: [-20, 34], ff: [34, 0], fn: [-30, 0], f: 1 }, ST),
  gunUp: c({ h: 70, l: .02, hn: [34, -8], hf: [26, 38], ff: [32, 0], fn: [-30, 0], pr: -.5, f: 4 }, ST),
  shv: c({ x: 6, h: 66, l: .42, hn: [44, 6], hf: [48, -6], ff: [30, 0], fn: [-44, 0], op: 1, f: 1 }, ST), sl0: c({ x: -6, h: 72, l: -.2, hn: [-30, -4], hf: [32, 12], pr: -1 }, ST), sl1: c({ x: 18, h: 70, l: .4, hn: [64, 4], hf: [-6, 34], ff: [44, 0], fn: [-34, 0], pr: .1, f: 1 }, ST), sl2: c({ x: 16, h: 62, l: .5, hn: [60, 26], hf: [-2, 34], ff: [44, 0], fn: [-34, 0], pr: .3, f: 1 }, ST),
  wave0: c({ h: 78, l: -.06, hf: [30, -54], hn: [-16, 38], ff: [20, 0], fn: [-22, 0], op: 1, f: 1 }, ST), wave1: c({ h: 72, l: .1, hf: [58, -22], hn: [-16, 38], ff: [28, 0], fn: [-26, 0], op: 1, f: 1 }, ST), wave2: c({ x: 6, h: 64, l: .3, hf: [56, 34], hn: [-18, 36], ff: [36, 0], fn: [-30, 0], op: 1, f: 1 }, ST),
  brew: c({ h: 74, l: .2, hn: [48, 22], hf: [40, 34], f: 4 }, ST), cupUp: c({ h: 80, l: -.05, hn: [50, 2], hf: [16, 38], ff: [16, 0], fn: [-16, 0], f: 4 }, ST), cupBk: c({ x: -8, h: 72, l: -.2, hn: [-30, 14], hf: [36, 10], ff: [30, 0], fn: [-28, 0] }, ST), spl: c({ x: 18, h: 68, l: .4, hn: [70, 4], hf: [-6, 34], ff: [46, 0], fn: [-34, 0], pr: 1.25, f: 1 }, ST),
  drop: c({ h: 84, l: .05, hn: [-34, -34], hf: [38, -34], ff: [12, 0], fn: [-10, -22], f: 1 }, ST), lap: c({ h: 78, l: .08, hn: [18, 34], hf: [44, 30], ff: [18, 0], fn: [-18, 0], f: 4 }, ST),
  lp0: c({ x: -8, h: 70, l: -.2, hn: [-32, 6], hf: [32, 12], pr: -1.5 }, ST), lp1: c({ x: 18, h: 68, l: .4, hn: [58, 16], hf: [-6, 34], ff: [44, 0], fn: [-34, 0], pr: .25, f: 1 }, ST), lp2: c({ x: 14, h: 80, l: -.08, hn: [40, -38], hf: [-8, 36], ff: [34, 0], fn: [-28, 0], pr: -.5, f: 1 }, ST), lp3: c({ h: 82, l: -.24, hn: [-10, -54], hf: [20, -30], pr: -1.1, f: 1 }, ST), lp4: c({ x: 22, h: 60, l: .66, hn: [50, 34], hf: [30, 40], ff: [48, 0], fn: [-36, 0], pr: .9, f: 1 }, ST),
  specs: c({ h: 80, l: 0, hn: [-10, 40], hf: [46, -4], ff: [14, 0], fn: [-14, 0], f: 4 }, ST), soar: c({ h: 84, l: .06, hf: [34, -54], hn: [-14, 34], ff: [2, 0], fn: [-12, -12], f: 4 }, ST),
  pocket: c({ h: 77, l: .06, hn: [-4, 54], hf: [30, 30], f: 0 }, ST), inh: c({ x: -4, h: 80, l: -.16, hd: -.12, hn: [27, 5], hf: [18, 40], ff: [18, 0], fn: [-20, 0], pr: -.8, f: 0 }, ST), blow: c({ x: 10, h: 70, l: .32, hd: .06, hn: [-6, 34], hf: [24, 34], ff: [36, 0], fn: [-30, 0], f: 1 }, ST),
  stk: c({ h: 80, l: .06, hd: .1, hf: [44, -44], hn: [-42, -38], ff: [34, -16], fn: [-32, -8], f: 2, op: 1 }, ST), flk0: c({ h: 79, l: 0, hf: [44, -38], hn: [-12, 42], ff: [20, 0], fn: [-20, 0], f: 4 }, ST), flk1: c({ x: 4, h: 76, l: .12, hf: [54, 8], hn: [-14, 40], ff: [26, 0], fn: [-22, 0], f: 4 }, ST),
  clp0: c({ h: 70, l: -.12, hf: [58, -20], hn: [-56, -12], ff: [36, 0], fn: [-34, 0], op: 1, f: 1 }, ST), clp1: c({ x: 8, h: 68, l: .3, hf: [62, 10], hn: [58, 14], ff: [40, 0], fn: [-34, 0], op: 1, f: 1 }, ST), stm0: c({ h: 80, l: -.16, ff: [32, -52], fn: [-10, 0], hf: [36, -8], hn: [-34, -4], f: 1 }, ST), stm1: c({ x: 8, h: 62, l: .3, ff: [48, 0], fn: [-34, 0], hf: [30, 40], hn: [-28, 38], f: 1 }, ST),
  roar: c({ h: 66, l: -.18, hd: -.24, hf: [52, 26], hn: [-50, 24], ff: [38, 0], fn: [-38, 0], f: 1 }, ST),
  dz: c({ h: 71, l: .3, hd: .25, hf: [20, 48], hn: [2, 50], ff: [22, 0], fn: [-20, 0], f: 2 }, ST),
  lgc: c({ x: -10, h: 70, l: .5, hd: .36, hf: [30, 66], hn: [20, 70], ff: [0, 0], fn: [26, -48], f: 2 }, ST),
  cam: c({ h: 66, l: .14, hf: [32, -10], hn: [28, -6], ff: [32, 0], fn: [-30, 0], f: 4 }, ST)
};

// ---------- moves: startup/active/recovery frames, damage, stun, reach box [x0,x1,y0,y1] ----------
const M = (s, a, r, d, hs, bs, box, k, o) => ({ s, a, r, d, hs, bs, box, k, ...o });
const L = { lv: 0, sf: 'L' }, Me = { lv: 1, sf: 'M' }, Hv = { lv: 2, sf: 'H' };
const NORMAL = {
  LP: M(4, 3, 6, 34, 14, 10, [10, 84, 96, 126], ['lp'], L), MP: M(6, 4, 11, 62, 19, 14, [10, 92, 90, 126], ['mp0', 'mp'], Me), HP: M(9, 4, 17, 96, 24, 17, [10, 108, 84, 124], ['hp0', 'hp'], { ...Hv, push: 6 }),
  LK: M(6, 3, 8, 36, 14, 10, [10, 74, 20, 56], ['lk'], L), MK: M(8, 4, 13, 66, 19, 14, [10, 100, 60, 104], ['mk0', 'mk'], Me), HK: M(12, 5, 19, 104, 25, 17, [10, 98, 92, 150], ['hk0', 'hk'], { ...Hv, push: 7 }),
  cLP: M(4, 3, 7, 30, 14, 10, [10, 84, 60, 90], ['clp'], { ...L, cr: 1 }), cMP: M(6, 4, 11, 58, 19, 13, [10, 94, 54, 90], ['cmp0', 'cmp'], { ...Me, cr: 1 }), cHP: M(7, 6, 22, 100, 26, 16, [4, 88, 66, 174], ['chp0', 'chp'], { ...Hv, cr: 1, up: 1 }),
  cLK: M(5, 3, 9, 28, 13, 10, [10, 82, 0, 26], ['clk'], { ...L, cr: 1, low: 1 }), cMK: M(8, 4, 13, 58, 19, 13, [10, 98, 0, 28], ['cmk'], { ...Me, cr: 1, low: 1 }), cHK: M(10, 4, 26, 92, 0, 16, [10, 106, 0, 28], ['chk0', 'chk'], { ...Hv, cr: 1, low: 1, kd: 1, vx: 3, vy: 5 }),
  jLP: M(4, 16, 8, 40, 15, 11, [4, 70, 46, 100], ['jl'], { ...L, air: 1, oh: 1 }), jMP: M(6, 9, 8, 64, 19, 14, [4, 74, 40, 100], ['jp'], { ...Me, air: 1, oh: 1 }), jHP: M(7, 7, 8, 92, 24, 17, [4, 76, 36, 100], ['jp'], { ...Hv, air: 1, oh: 1 }),
  jLK: M(6, 16, 9, 40, 15, 11, [-6, 72, 22, 74], ['jk'], { ...L, air: 1, oh: 1 }), jMK: M(8, 11, 9, 66, 19, 14, [-12, 78, 20, 74], ['jk'], { ...Me, air: 1, oh: 1 }), jHK: M(9, 8, 10, 96, 24, 17, [-6, 86, 22, 76], ['jk'], { ...Hv, air: 1, oh: 1 })
};
// Arbess's normals: punches come with something off his desk, kicks leave a rubber stamp behind
const PM_HAND = { LP: 'redpen', MP: 'clipboard', HP: 'gantt', cLP: 'stickies', cMP: 'budget', cHP: 'megaphone', jLP: 'deadline', jMP: 'deadline', jHP: 'deadline' }, PM_KICK = { LK: ['SCOPE CREEP!', 'REVISED'], MK: ['FOLLOW-UP!', 'URGENT'], HK: ['KICK-OFF MEETING!', 'APPROVED'], cLK: ['CUT THE RED TAPE!', 'REJECTED'], cMK: ['CUT THE RED TAPE!', 'REJECTED'], cHK: ['CUT THE RED TAPE!', 'REJECTED'], jLK: ['DROP-IN MEETING!', 'OVERDUE'], jMK: ['DROP-IN MEETING!', 'OVERDUE'], jHK: ['DROP-IN MEETING!', 'OVERDUE'] };
const LAUNCH = { allan: ['bank', 'Power Bank'], ricky: ['steak', 'Sirloin Uppercut'], terry: ['golf', 'Tee Off'], james: ['spanner', 'Torque Up'], song: ['helmet', 'Heads Up'], clem: ['paddle', 'Lob Shot'], arbess: ['megaphone', 'Toolbox Talk'], dan: ['torch', 'Lights Up'], energex: ['hotstick', 'Power Trip'], vince: ['shaker', 'Shake It Up'], shin: ['neckpillow', 'Extra Legroom'] };
const NSET = {}; // made on first use, once the pose tables exist
const TUNE = { allan: { plus: 'MP', heavy: 1 }, ricky: { plus: 'MP', heavy: 1 }, terry: { plus: 'MK', quick: 1 }, james: { plus: 'MP', heavy: 1 }, song: { plus: 'MK', quick: 1 }, clem: { plus: 'MP', quick: 1 }, arbess: { plus: 'MK', heavy: 1 }, vince: { plus: 'MP' }, shin: { plus: 'MK', quick: 1 }, energex: { plus: 'MP', quick: 1 }, dan: { plus: 'MK' } };
function normals(id) {
  if (NSET[id]) return NSET[id]; let T = { ...(id === 'james' ? NORMAL_J : id === 'allan' ? NORMAL_A : NORMAL) };
  if (id === 'arbess') T = Object.fromEntries(Object.entries(T).map(([k, m]) => { if (PM_KICK[k]) return [k, { ...m, pm: PM_KICK[k] }]; const l = m.k.at(-1), hand = LIMB[l]; return [k, { ...m, item: PM_HAND[k], hand, k: m.air ? m.k : [m.cr ? 'cpkt' : hand === 'wF' ? 'pktF' : 'pkt', l] }]; }));
  T.cHP = { ...NORMAL.cHP, item: LAUNCH[id][0], hand: 'wF', k: ['cpkt', 'chp'], launch: LAUNCH[id][1] };
  const U = TUNE[id] || {}, tw = (k, o) => { T[k] = { ...T[k], ...o, box: o.box || T[k].box }; }; // quick ones get a faster medium, big hitters a slower, longer heavy, and everyone one slow normal that is +2 on block
  if (U.quick) { tw('MP', { s: 5, r: 10 }); tw('MK', { s: 7, r: 12 }); }
  if (U.heavy) { tw('HP', { s: 11, d: T.HP.d + 12, box: [10, T.HP.box[1] + 14, T.HP.box[2], T.HP.box[3]], push: 8 }); tw('HK', { s: 13, d: T.HK.d + 10, box: [10, T.HK.box[1] + 12, T.HK.box[2], T.HK.box[3]], push: 9 }); }
  tw(U.plus, { s: T[U.plus].s + 2, bs: T[U.plus].bs + (U.plus === 'MP' ? 3 : U.quick ? 4 : 6), plusOB: 1 });
  return NSET[id] = T;
}
const CHARS = {
  ricky: { hp: 1020, walk: 3.1, back: 2.45, v: 'R', col: '#ff8a2b', names: { fire: 'Snag Blast', rise: 'Barbie Flare', spin: 'Pillow Cyclone', vape: 'Vape', super: 'Tech Support', rage: 'Old School' } },
  terry: { hp: 1070, walk: 3.5, back: 2.85, v: 'T', col: '#58c8ff', names: { fire: 'Watch This', rise: 'Fast Promotion', spin: 'Double Time', alt: 'Rug Pull', follow: 'Closing Bell', laser: 'Death Stare', phone: 'Aged 21 Years', volt: 'High Voltage', hook: 'Low Voltage', devil: 'Devil in a Suit', ehook: 'Live Wire', gut: 'Gut Check', twin: 'Split Decision', axe: 'Downsizing', super: 'Double Shot', rage: 'Banh Mi Barrage' } },
  james: { hp: 1045, walk: 3.25, back: 2.6, v: 'J', col: '#c3dc5a', names: { fire: 'Katsu Curry', rise: 'Boot Camp', spin: 'Fire in the Hole', alt: 'Size 12 Boot', super: 'Chain of Command', rage: 'Off-Road Rage' } },
  song: { hp: 1080, walk: 3.4, back: 2.75, v: 'S', col: '#6ff0a0', names: { fire: 'Bigger Battery', rise: 'Backpedal Flip', spin: 'Breakaway', alt: 'Fresh Frames', phone: 'Dropped Call', super: '104kW Sunbeam', rage: 'Full Kit' } },
  clem: { hp: 1070, walk: 3.15, back: 2.5, v: 'C', col: '#c99aff', names: { fire: 'Paper Clip Install', rise: 'Does It Fly?', spin: 'Flying Chook', crab: 'Crab Mode', serve: 'Pickle Serve', alt: 'Kick the Trash Out', phone: 'Takeaway Drop', super: 'Budhi, Come Now', rage: 'Brutally Honest', heckle: 'Heckle' } },
  arbess: { hp: 990, walk: 3.2, back: 2.55, v: 'A', col: '#ff6a5c', names: { fire: 'Energised', rise: 'Transmission Tower', spin: 'Cable Drum', alt: 'Transformer Drop', phone: 'Paperwork', super: 'Nuvolt Combo', rage: "Captain's Orders" } },
  vince: { hp: 1075, walk: 3.3, back: 2.65, v: 'I', col: '#ffa8c0', names: { fire: 'Read the Chart', rise: 'One More Rep', spin: 'Sled Push', alt: 'Puff Test', phone: 'Medium Rare', super: 'Wrist Check', rage: 'Well Done' } },
  allan: { hp: 1080, walk: 3.2, back: 2.55, v: 'J', col: '#2a7fff', boss: 1, names: { fire: 'Torch Throw', rise: 'Step Up', spin: 'Three Phase', alt: 'Steel Cap Kick', super: 'Big Cat Energy', rage: 'Latte Art', shin: 'Measure Twice', cut: 'Cut Once' } },
  shin: { hp: 1085, walk: 3.3, back: 2.65, v: 'H', col: '#9db0ff', names: { fire: 'Reply All', rise: 'Power Up', spin: 'Bullet Train', alt: 'Driverless', phone: 'Carry-On', super: 'Conference Call', rage: 'Window Seat' } },
  energex: { hp: 1110, walk: 3.35, back: 2.7, v: 'E', col: '#fff05a', names: { fire: 'Defect Notice', rise: 'Volt Stick', spin: 'Exclusion Zone', alt: 'Lock Out, Tag Out', phone: 'Meter Reading', super: 'Non-Compliant', rage: 'Lights Out' } },
  dan: { hp: 985, walk: 3.3, back: 2.65, v: 'D', col: '#ffcf3a', names: { fire: 'Loose Wires', rise: 'Short Circuit', spin: 'Conduit Spin', alt: 'Arc Flash', phone: 'Tripped Breaker', super: 'Call Sergie', rage: 'Nuvolt Home Install' } }
};
const BG = { allan: '#24304a', vince: '#b5607e', shin: '#3c4796', energex: '#56607a', ricky: '#e8703a', terry: '#3f8fd8', james: '#6f8a3a', song: '#2a9d78', clem: '#7d55c0', arbess: '#a83a3c', dan: '#c4861f' };
// lines from the boys' group chat
const SAY = {
  allan: { intro: ['Mind your step, this yard is live', 'Welcome to my shed', 'Hold my coffee', 'Got my torch, got my phone, got my power bank. Ready'], hit: ['Earthed', 'Measure twice, hit once', 'Tripped', 'Sanded down'], hurt: ['Not the power bank!', 'Rude', 'Watch the glasses'], win: ['Time for a whisky', 'Built that myself', 'Substation is energised', 'Back to the shed'], lose: ['Back to the drawing board', 'Fair enough', 'Need a coffee'], big: ['Lights out', 'Stepping you down', 'Fully energised'] },
  ricky: { intro: ['Morning boys!', "I'm ready either way haha", "Hell yeh... I'm too old to fight"], hit: ['So goot aye', 'Deow deow!', 'Easy peezy', 'Yerrrp', 'Wtfrack... powerful as'], hurt: ['Wtfrack!', 'Holy moly', 'Omgoot', 'Not today', 'Holy fudge!'], big: ['DEOW DEOW!', 'TOODARLOOT!'], win: ['Toodarloot!', 'Bonus win, ding ding ding', 'So easy', 'Hahaha so goot'], lose: ['OK u win', "I'm tired OK", "I'm going to sleep now haha"] },
  terry: { intro: ['Sup boys', "I'll smash u Ricky", "Where's Ricky?", "It's not a fight"], hit: ['Moit!', 'So goot man', 'Super easy', 'Rekt hahahaha', 'Smashed it all'], hurt: ['Fmlizzle', 'Stop it dude', 'Hurts so bad', 'Awwwww', 'Lies'], big: ['MOITTTTTT!', 'LETS GO!'], win: ['Smashed Ricky', 'This bloke aye', 'I smashed it', "It's rekt now"], lose: ['OK OK u win Ricky', 'Fmlizzle brah', "There's no winner"] },
  james: { intro: ['Here we go', 'Roger ty', 'Hold up let me check', 'Feel free to chime in'], hit: ['Easy', 'Rip', 'Looks professional', 'Lol this guy', 'Fits like a charm', 'Clean install', 'So huge'], hurt: ['Oof', 'Not good', 'Ewww', 'Level is broken'], big: ['CHEAP MAN PAYS TWICE!', 'U GET WHAT U PAY FOR!'], win: ['Cheap man pays twice', 'Haters gonna hate', 'Smart move', 'The charts say otherwise'], lose: ['Lol fair enough', 'Rip', 'Nope'] },
  arbess: { intro: ["I've got a substation to build", 'Let me just finish this call', 'Got five minutes before my next meeting', 'Quick catch-up?'], hit: ['Energised!', 'Commissioned', 'Stand clear, live gear', 'Per my last email', 'Noted', 'Approved', 'Action item, done', "Let's take that offline"], hurt: ['That outage was not approved', "That's out of scope", 'Not in the plan', "I'm calm. I'm calm.", 'Unbelievable'], big: ['SWITCH IT ON!', 'DEADLINE!', 'SIGNED OFF!'], win: ['Substation delivered, on budget', 'Meeting adjourned', 'Delivered ahead of schedule', "Let's circle back never"], lose: ['Reschedule this', "I'll be working from home", 'Escalating this'] },
  vince: { intro: ['I never joke about steak', 'You need an eye test, right?', "I'll get you some glasses", 'Keen for a good steak after this'], hit: ['Man, so good', 'So good ay', 'Bargains', 'Game changer, man', 'Too explosive', "That's insane", 'One less thing to wash', "I'm sold", 'Worth it?'], hurt: ['Damn son', 'I got rekt', 'Man, serious?', 'What happened?', 'Not the rollie!', 'Ah ok, fair enough'], big: ['WORTH IT, MAN!', 'SO GOOD AY!', 'MOIT!'], win: ["Best steak I've ever made", 'That was quick', "Gonna def reverse sear some steaks", 'Sweet as'], lose: ['Gg ay', 'Nuuuuuu', 'Time to throw in bin'] },
  shin: { intro: ['I just got off a call from the US', "Hang on, I've got Melbourne on the other line", 'What was the purpose of this call?', "Probably I'm the biggest flight risk"], hit: ['Makes sense', 'Sounds like a plan', "What's the use case?", 'Correct', 'Oh true, nice', 'Work to create more work', "I'll ping you offline", 'Evaluate for safety first'], hurt: ['Damn man', 'Dammit', 'Oof', 'Bugger', "I'm on a call here", 'Nah, one game at a time'], big: ['REPLY ALL!', 'COUNT ME IN!', 'GOOD CALL!'], win: ['Right, full day of meetings', 'Safe flight', 'Back from the mines Friday', 'Almost close to no engagement'], lose: ['Childhood trauma, best teacher ever', 'So tired', 'Gg. Any good whisky?'] },
  energex: { intro: ['Electrical safety inspection, open up', 'Who signed off on this?', 'Right, show me your switchboard'], hit: ['Fail', 'Writing that one up', "That's a defect", 'Where is your certificate?', 'Not to standard', 'Stand clear, please'], hurt: ['Hey! Extra fine for that', 'That goes in the report', 'Mind the hat!', 'Obstructing an inspector!'], big: ['DISCONNECTED!', 'FAILED!'], win: ['You have ten business days to fix that', "Power stays off until it's fixed", 'Inspection complete'], lose: ['Fine, you pass. This time', "I'll be back with paperwork"] },
  dan: { intro: ['Dan from Nuvolt, here about the solar', 'Nuvolt! Someone order a battery?', 'Who did the last install here?', 'Smoko in ten, make it quick', 'Righto, isolate the mains'], hit: ['Watts up!', 'Tested and tagged', "That's up to code", 'Clip it and zip it', 'Bit of voltage drop there', 'Peak output, that', 'Another Nuvolt job done', 'Courtesy of Nuvolt', "You're export limited mate"], hurt: ['Who turned that on?!', 'That was meant to be isolated!', 'Dodgy neutral!', 'Tripped my RCD', 'Resistance is futile'], big: ['FULLY COMMISSIONED!', 'SYSTEM ONLINE!', 'POWERED BY NUVOLT!'], win: ['Should have called Nuvolt', 'Nuvolt. Solar, batteries, uppercuts', 'Tell your neighbours: Nuvolt', 'Plenty of sun up there mate', "Invoice is on its way", "Your old inverter was undersized anyway"], lose: ['Blew a fuse', 'Grid outage', 'Zero export', 'Battery flat, going home'] },
  clem: { intro: ['But does it fly?', 'This is a safe space', 'Moite'], hit: ['Negud', 'Cooked', 'Rekt', 'Noice man noice', 'Killer combo', 'Return of the paperclip', '6 paperclip jobs in one day'], hurt: ['Does not compute', 'That sucks aye', 'Jimminy', 'Dying man'], big: ["THAT'S A GAME CHANGER!"], win: ['Looks like you were trying to install an inverter', 'Just being brutally honest man', 'Gg man', 'Yolo aye', 'Double it and give it to the next sucka'], lose: ["Gg man I'm rekt then", 'Need to avoid paperclip 3.0', 'No idea aye'] },
  song: { intro: ["Let's do it!", 'Yep, all ready to go', 'Hello'], hit: ['Yep', 'Pro aye', 'True that', 'Rekt today', 'Need a bigger battery'], hurt: ['Damn', 'Lol far out', 'Strange aye', 'Nope'], big: ["LET'S DO IT!"], win: ['Yep', "That's a great idea", "Oh well I'm not too fussed aye", 'That makes heaps of sense now'], lose: ['Oh ok', 'No idea aye', 'Haha nah jokes', "I'll keep that in mind thanks"] }
};
const said = {};
// Clem has something for everybody: spoken roasts, plus w = the short words that fly out and sting
const ROAST = {
  ricky: { intro: ["You're on dark ages firmware Ricky", 'Pillows? Go back to bed Ricky'], hit: ['Dark ages firmware', 'No wonder, still on 5 min refresh', 'Go lie down Ricky'], win: ['Copy my settings next time Ricky'], w: ['DARK AGES!', 'SLEEPY!', 'OUTDATED!'], last: 'DARK AGES FIRMWARE!' },
  terry: { intro: ['Who wears a suit to a barbecue?', 'Nice watch, still late Terry'], hit: ['Hahaha rekt Terry', 'Stale bread hits harder', 'Iron your shirt Terry'], win: ['Rekt Terry. Any good? Nah'], w: ['REKT TERRY!', 'STALE!', 'OVERDRESSED!'], last: 'OVERCOOKED BANH MI!' },
  james: { intro: ['But does it fly James?', 'Army boots, navy dance moves'], hit: ['One card short of a deck', "It's on an extension cord", 'Your curry fights better'], win: ['Crab mode beats camo mode'], w: ['NO RARES!', 'CAN\'T FLY!', 'BUDGET!'], last: 'EXTENSION CORD SPECIAL!' },
  song: { intro: ['Here comes the troll king', 'Training wheels off today?'], hit: ['Back to training wheels', "Helmet won't help that", 'Need a bigger battery hey'], win: ["I don't owe you a bike"], w: ['TROLL!', 'FLAT TYRE!', 'LOW BATTERY!'], last: 'TRAINING WHEELS!' },
  arbess: { intro: ['Put the phone down mate', 'Is this meeting an email?'], hit: ['Left on hold', 'Another meeting Arbess?', 'Reply all that'], win: ['Your call is important to us Arbess'], w: ['ON HOLD!', 'MICROMANAGER!', 'VOICEMAIL!'], last: 'COULD HAVE BEEN AN EMAIL!' },
  vince: { intro: ['You need your own eye test Vince', 'Rollie on, still waits for half price steak'], hit: ['Was that on special?', 'Overcooked', 'Got a gift card for that?'], win: ['Done like a dinner, hey Vince'], w: ['HALF PRICE!', 'OVERCOOKED!', 'GYM BRO!'], last: 'WELL DONE STEAK!' },
  shin: { intro: ['Put the phone down Shin', 'Another meeting? Could be an email'], hit: ['Should have been an email', 'You are on mute', 'Reply all to this'], win: ['Meeting over, Shin'], w: ['ON MUTE!', 'NO SIGNAL!', 'DELAYED!'], last: 'FLIGHT CANCELLED!' },
  energex: { intro: ['Is that hat big enough?', 'Here to read the meter?'], hit: ['Blackout again?', 'My bill hits harder', 'Estimated reading, that'], win: ['Power restored by 5pm hey'], w: ['BLACKOUT!', 'SURCHARGE!', 'ON HOLD!'], last: 'SCHEDULED OUTAGE!' },
  dan: { intro: ['Look, the paper clip installer', 'Nice slippers Dan'], hit: ['Return of the paperclip', 'Failed inspection', 'Extension cord special'], win: ['Looks like you were trying to install an inverter'], w: ['PAPER CLIP!', 'DODGY WIRING!', 'FISH FEET!'], last: 'FAILED INSPECTION!' }
};
const JAB = ['NEGUD!', 'WEAK!', 'NOOB!', 'COOKED!', 'PUNY!'];
function feathers(x, y, d, n) { for (let i = 0; i < n; i++) parts.push({ k: 'feather', x, y, vx: d * rnd(-2, 4), vy: -rnd(1, 5), g: .07, dr: .96, l: rnd(40, 70), m: 70, rt: rnd(0, 6), rv: rnd(-.12, .12) }); }
function heckle(f) { // one insult, thrown as a solid object
  const R = ROAST[f.foe.id], n = f.hkN = (f.hkN ?? (MX.random() * 6 | 0)) + 1, txt = n % 2 && R ? R.w[(n >> 1) % R.w.length] : JAB[(n >> 1) % JAB.length]; f.hkAt = tick;
  shots.push({ own: f, it: 'word', txt, n, x: f.x + f.face * 44, y: 148, vx: f.face * 7.4, dy: 0, t: 0, hits: 1, cd: 0, m: { shot: 1, word: 1, d: 34, hs: 20, bs: 12, lv: 1, chip: 1, sp: 1, push: 2 } }); Snd.play(n % 2 ? 'oC' : 'vC');
}
const MASTER = { win: ['Too easy boys', 'Certified', 'Run it back?'], intro: ['Back again?', 'I have been practising'], big: ['Textbook'] }; // mastery 3 unlocks these
function quip(f, kind, l = 105, force = true) { // never repeats the last line, and leaves gaps during play
  if (!force && (tick - (f.quipAt || -999) < 260 || (f.foe.bub && f.foe.bub.l > 0))) return; f.quipAt = tick;
  const key = f.id + kind, own = f.id === 'clem' && ROAST[f.foe.id] && ROAST[f.foe.id][kind], A = (own && MX.random() < .75 ? own : f.mst >= 3 && MASTER[kind] ? [...(SAY[f.id][kind] || []), ...MASTER[kind]] : SAY[f.id][kind] || []).filter(q => q !== said[key] && (f.foe.id === 'ricky' || !/ricky/i.test(q))), t = A.length ? A[MX.random() * A.length | 0] : said[key]; said[key] = t; f.bub = { t, l, m: l }; return t;
}
// James strikes his own way: palm, body shot, hammer blow, shin kick, thrust kick, back-leg stomp
const JAMES_K = { LP: ['jlp'], MP: ['jmp0', 'jmp'], HP: ['jhp0', 'jhp'], LK: ['jlk'], MK: ['jmk0', 'jmk'], HK: ['jhk0', 'jhk'] };
// Allan hits like a wrestler: hook, overhead club, high knee, thrust kick, gut shot. Slower to start, heavier when they land
const ALLAN_K = { MP: [['eh0', 'eh'], { s: 7, d: 72 }], HP: [['mUp', 'bigDn'], { d: 108, box: [10, 100, 60, 150] }], MK: [['sm0', 'sm'], { s: 9, d: 76, box: [10, 84, 60, 130] }], HK: [['jmk0', 'jmk'], { d: 110, push: 9 }], LP: [['lp'], { d: 38 }], LK: [['lk'], { d: 40 }], cMP: [['gt0', 'gt'], { d: 64 }] };
const NORMAL_A = Object.fromEntries(Object.entries(NORMAL).map(([k, m]) => [k, ALLAN_K[k] ? { ...m, k: ALLAN_K[k][0], ...ALLAN_K[k][1] } : m]));
// and crouching kick is his own string: three stepping low kicks, then stop for a leg-clutch stun or finish with a punch that sends them away
const LOWK = [M(6, 3, 10, 30, 15, 11, [10, 84, 0, 28], ['clk'], { lv: 0, sf: 'L', cr: 1, low: 1, shin: 1, call: 'MEASURE!' }), M(8, 3, 11, 34, 16, 11, [10, 94, 0, 28], ['cmk'], { lv: 1, sf: 'M', cr: 1, low: 1, shin: 2, call: 'TWICE!' }), M(9, 4, 19, 44, 40, 8, [10, 100, 0, 30], ['chk0', 'chk'], { lv: 1, sf: 'M', cr: 1, low: 1, shin: 3, clutch: 1, call: 'CUT!' })],
  LOWK_P = M(12, 4, 22, 96, 0, 14, [10, 110, 70, 140], ['hp0', 'hp'], { lv: 2, sf: 'H', kd: 1, vx: 7.6, vy: 6, clear: 1, call: 'CUT ONCE!' });
const NORMAL_J = Object.fromEntries(Object.entries(NORMAL).map(([k, m]) => [k, JAMES_K[k] ? { ...m, k: JAMES_K[k] } : m]));
// what anybody can do from the floor
const WAKE = {
  P: { s: 11, a: 5, r: 18, d: 68, hs: 25, bs: 14, box: [4, 100, 60, 150], k: ['chp0', 'mp'], lv: 2, push: 5, inv: 13 },
  K: { s: 12, a: 5, r: 21, d: 64, hs: 0, bs: 14, box: [8, 108, 0, 32], k: ['chk0', 'chk'], lv: 2, low: 1, cr: 1, kd: 1, vx: 3, vy: 5, inv: 13 },
  D: { s: 4, a: 20, r: 20, d: 84, hs: 0, bs: 17, box: [0, 84, 0, 84], k: ['dive'], lv: 2, kd: 1, vx: 5, vy: 5, air: 1, dive: 1 }
};
function rouse(f, how) { // getting up: U stand, P punch, K kick, F and B roll
  f.otg = 0; f.tap = null; if (how === 'P' || how === 'K') { f.face = Math.sign(f.foe.x - f.x) || f.face; f.start(WAKE[how], 'wake' + how); Snd.play('v' + f.C.v); return; }
  if (how === 'U') { f.set('getup'); f.inv = 24; return; }
  f.face = Math.sign(f.foe.x - f.x) || f.face; f.set('roll', { rd: how === 'F' ? 1 : -1 }); f.inv = 17; Snd.play('jump'); dust(f.x, 5);
}
function floored(f, live) { // nobody stands up until they choose to, except the practice dummy
  if (f.dead) return; if (!live || (G.level < 0 && f.side !== G.me)) { if (f.t > 26) rouse(f, 'U'); return; }
  if (!human(f)) { if (f.t === 1) { const q = MX.random(); f.wkT = 12 + MX.random() * (40 - G.level * 9); f.wake = q < .42 ? 'U' : q < .58 ? 'P' : q < .72 ? 'K' : q < .88 ? 'F' : 'B'; f.wkD = MX.random() < .5; } if (f.t > (f.wkT || 20)) rouse(f, f.wake || 'U'); return; }
  if (f.t < 9) return; const k = f.tap && tick - f.tap.t <= 13 ? f.tap.k : null;
  if (k) return rouse(f, k === 'P' || k === 'K' ? k : 'U'); if (f.dir >= 7) return rouse(f, 'U'); const x = (f.dir % 3 === 0 ? 1 : f.dir % 3 === 1 ? -1 : 0) * f.face * (Math.sign(f.foe.x - f.x) || f.face); if (x) rouse(f, x > 0 ? 'F' : 'B'); // forward always means towards the other fighter
}
// Terry's electric set: the wave dash feeds High Voltage (punch) or Low Voltage (kick)
const TERRY = {
  rise: { sp: 1, s: 4, a: 13, r: 30, d: 128, hs: 20, bs: 16, box: [-6, 82, 56, 184], k: ['dp0', 'dp'], hits: 1, inv: 9, lv: 2, kd: 1, vx: 2.6, vy: 8, rise: 1, chip: 1, volt: 1 },
  volt: { sp: 1, s: 6, a: 5, r: 15, d: 90, hs: 26, bs: 20, box: [0, 134, 40, 214], k: ['vt0', 'vt'], lv: 2, kd: 1, vx: 2.1, vy: 12, chip: 1, volt: 1, ew: 1 },
  hook: { sp: 1, s: 9, a: 5, r: 21, d: 84, hs: 0, bs: 14, box: [6, 112, 0, 34], k: ['chk0', 'chk'], lv: 2, kd: 1, low: 1, cr: 1, vx: 2.6, vy: 5.6, chip: 1, volt: 1 },
  laser: { sp: 1, s: 17, a: 26, r: 18, d: 42, hs: 24, bs: 13, box: [20, 900, 118, 150], k: ['lz0', 'lz'], hits: 3, gap: 7, lv: 1, chip: 1, kdLast: 1, vx: 5, vy: 6.4, push: 1, laser: 1 },
  devil: { sp: 1, s: 22, a: 30, r: 40, d: 42, hs: 24, bs: 14, box: [0, 290, 0, 120], k: ['dv0', 'dv'], hits: 3, gap: 8, lv: 1, chip: 1, kdLast: 1, vx: 4, vy: 6.4, push: .8, devil: 1, air: 1, inv: 6 },
  ehook: { sp: 1, s: 16, a: 4, r: 16, d: 78, hs: 46, bs: 16, box: [4, 108, 84, 142], k: ['eh0', 'eh'], lv: 2, push: 1.4, chip: 1, volt: 1, back: 1, stun: 1 },
  gut: { sp: 1, s: 10, a: 4, r: 15, d: 80, hs: 44, bs: 15, box: [6, 100, 50, 112], k: ['gt0', 'gt'], lv: 2, push: .8, chip: 1, volt: 1, gut: 1, stun: 1 },
  twin: { sp: 1, s: 13, a: 20, r: 17, d: 50, hs: 26, bs: 14, box: [6, 108, 10, 146], k: ['lk', 'hk'], hits: 2, gap: 12, lv: 1, chip: 1, kdLast: 1, vx: 6, vy: 6, push: .8, twin: 1 },
  axe: { sp: 1, s: 19, a: 4, r: 18, d: 104, hs: 0, bs: 19, box: [10, 104, 0, 176], k: ['ax'], lv: 2, oh: 1, kd: 1, vx: 1.6, vy: 5.4, chip: 1, axe: 1 },
  phone: { sp: 1, s: 9, a: 2, r: 16, k: ['toss0', 'jp'], lob: 'bottle', item: 'aged21', hand: 'wN', air: 1 }
};
// every rage art opens the same way: one lunging punch or kick. Block it and that's all it was. Get caught and you're in the film
const LUNGE = { allan: ['hp0', 'hp', 'latte'], ricky: ['hp0', 'hp', 'chun'], terry: ['hk0', 'hk', 'banh'], james: ['jhk0', 'jhk', 'cruise'], song: ['hk0', 'hk', 'bike', { kit: 1 }], clem: ['hp0', 'hp', 'roast'], arbess: ['hp0', 'hp', 'bush'], dan: ['hp0', 'hp', 'install'], energex: ['hp0', 'hp', 'crew'], vince: ['hp0', 'hp', 'fryer'], shin: ['hk0', 'hk', 'plane'] };
const lunge = ([a, b, cine, x]) => ({ sp: 3, s: 5, a: 22, r: 36, d: 60, hs: 40, bs: 22, box: [0, 94, 30, 156], k: [a, b], armour: 1, lv: 2, dash: 13, lunge: 1, free: 1, cine, ...x });
const SPECIAL = id => ({ ...SPECIAL0(id), rage: lunge(LUNGE[id]) });
const SPECIAL0 = id => id === 'vince' ? { ...SHARED(id), ...VINCE } : id === 'shin' ? { ...SHARED(id), ...SHIN } : id === 'energex' ? { ...SHARED(id), ...ENERGEX } : id === 'terry' ? { ...SHARED(id), ...TERRY } : id === 'song' ? { ...SHARED(id), ...SONG } : id === 'clem' ? { ...SHARED(id), ...CLEM } : id === 'arbess' ? { ...SHARED(id), ...ARBESS } : id === 'dan' ? { ...SHARED(id), ...DAN } : id === 'allan' ? { ...SHARED(id), alt: { sp: 1, s: 13, a: 5, r: 19, d: 104, hs: 24, bs: 19, box: [6, 122, 56, 128], k: ['bt0', 'bt'], lv: 2, kd: 1, vx: 7.5, vy: 5.4, chip: 1, hv: 2 }, rise: { ...SHARED(id).rise, hv: 1 }, super: MASK } : SHARED(id);
// Allan's super: on goes the leopard head and he runs them down. It's a grab, so blocking does nothing, but it goes over anyone ducking, and it catches jumpers too
const MASK = { sp: 2, s: 6, a: 26, r: 30, k: ['bt0', 'th0'], inv: 16, d: 58, hs: 40, bs: 24, box: [0, 96, 108, 178], lv: 2, dash: 10, nab: 1, cine: 'chain', free: 1, mask: 1 };
const SHARED = id => {
  const R = id === 'ricky', J = id === 'james';
  return {
    fire: { sp: 1, s: 13, a: 2, r: 27, k: R ? ['fb0', 'fb'] : ['toss0', 'toss'], proj: 1 },
    ...(id === 'terry' ? { alt: { sp: 1, s: 15, a: 5, r: 24, d: 64, hs: 34, bs: 17, box: [4, 122, 0, 40], k: ['rp0', 'rp'], lv: 1, low: 1, cr: 1, chip: 1, push: 2, sweep: 1 }, follow: { sp: 1, s: 8, a: 4, r: 23, d: 86, hs: 0, bs: 16, box: [4, 112, 46, 150], k: ['cb0', 'cb'], lv: 2, kd: 1, vx: 4.6, vy: 7.8, chip: 1, bell: 1 }, bottle: { sp: 1, s: 16, a: 2, r: 21, k: ['pkt', 'toss0', 'toss'], lob: 'bottle', item: 'aged21', hand: 'wN' } }
      : J ? { alt: { sp: 1, s: 13, a: 5, r: 19, d: 112, hs: 24, bs: 19, box: [6, 122, 56, 128], k: ['bt0', 'bt'], lv: 2, kd: 1, vx: 8.5, vy: 5.4, chip: 1 } } : {}),
    ...(R ? { vape: { sp: 1, s: 32, a: 16, r: 16, d: 74, hs: 25, bs: 16, box: [14, 128, 70, 156], k: ['pocket', 'inh', 'blow'], hits: 2, gap: 9, lv: 1, chip: 1, vape: 1, push: 2 } } : {}),
    rise: { sp: 1, s: 4, a: R ? 16 : 13, r: 30, d: R ? 43 : J ? 126 : 128, hs: 20, bs: 16, box: [-6, 82, 56, 184], k: ['dp0', 'dp'], hits: R ? 3 : 1, gap: 5, inv: R ? 6 : 9, lv: 2, kd: 1, vx: 2.6, vy: 8, rise: 1, chip: 1 },
    spin: J ? { sp: 1, s: 13, a: 2, r: 19, k: ['toss0', 'toss'], lob: 'bomb' } : { sp: 1, s: 8, a: 34, r: 12, d: R ? 43 : 42, hs: 20, bs: 13, box: [-94, 100, 66, 150], k: ['spn0', 'spn'], hits: 3, gap: 10, lv: 1, spin: 1, chip: 1, kdLast: 1, vx: 3, vy: 6 },
    super: J ? { sp: 2, s: 8, a: 22, r: 30, k: ['td0'], inv: 16, d: 58, hs: 40, bs: 24, box: [0, 84, 20, 150], lv: 2, dash: 9.4, chip: 1, cine: 'drill', free: 1 }
      : R ? { sp: 2, s: 3, a: 2, r: 18, k: ['cmd'], inv: 16, summon: 1 }
      : { sp: 2, s: 7, a: 20, r: 32, k: ['mUp', 'mCarry'], inv: 16, d: 60, hs: 40, bs: 24, box: [0, 84, 30, 150], lv: 2, dash: 9.5, chip: 1, cine: 'cafe' },
    rage: J ? { sp: 3, s: 24, a: 42, r: 26, k: ['snp'], armour: 1, inv: 28, d: 60, hs: 40, bs: 24, box: [0, 122, 0, 150], lv: 2, dash: 12.5, cine: 'cruise', drive: 1, free: 1 } : { sp: 3, ...(R ? {} : { volley: 'banh', vs: 31 }), s: 5, a: 24, r: R ? 34 : 50, d: 60, hs: 40, bs: 24, box: [0, 78, 30, 140], k: ['ch', 'das'], armour: 1, lv: 2, dash: 13, cine: R ? 'cheap' : 'banh' },
    throw: J ? { s: 9, a: 2, r: 26, k: ['td0'], grab: 1, range: 92, shoot: 6 } : { s: 5, a: 2, r: 26, k: ['th0'], grab: 1 }
  };
};

const SONG = {
  rise: { sp: 1, s: 5, a: 15, r: 30, d: 122, hs: 20, bs: 16, box: [-14, 84, 40, 184], k: ['sm0', 'sm'], hits: 1, inv: 9, lv: 2, kd: 1, vx: 3, vy: 8.6, rise: 1, flip: 1, chip: 1 },
  spin: { sp: 1, s: 15, a: 34, r: 13, d: 104, hs: 24, bs: 22, box: [0, 92, 10, 130], k: ['sm0', 'ride'], lv: 2, kd: 1, vx: 6.4, vy: 6.4, dash: 8.8, ride: 1, chip: 1 },
  alt: { sp: 1, s: 13, a: 2, r: 19, k: ['toss0', 'toss'], lob: 'box' },
  phone: { sp: 1, s: 8, a: 2, r: 16, k: ['toss0', 'jp'], air: 1, item: 'phone', hand: 'wN', drop: 1 },
  super: { sp: 2, s: 12, a: 40, r: 22, d: 72, hs: 26, bs: 13, box: [30, 660, 66, 146], k: ['pan0', 'pan1'], inv: 18, hits: 7, gap: 6, lv: 1, push: .5, chip: 1, kdLast: 1, vx: 5, vy: 7, beam: 1 },
  rage: { sp: 3, s: 5, a: 24, r: 34, d: 60, hs: 40, bs: 24, box: [0, 96, 30, 140], k: ['bn0', 'bn1'], armour: 1, lv: 2, dash: 13, cine: 'bike', kit: 1 }
};
// Arbess works in an office until he doesn't
const ARBESS = {
  fire: { sp: 1, s: 13, a: 2, r: 27, k: ['call', 'cmd'], proj: 1, bay: 1 },
  rise: { sp: 1, s: 4, a: 13, r: 30, d: 128, hs: 20, bs: 16, box: [-6, 82, 56, 184], k: ['dp0', 'dp'], hits: 1, inv: 9, lv: 2, kd: 1, vx: 2.6, vy: 8, rise: 1, chip: 1, tower: 1 },
  spin: { sp: 1, s: 12, a: 26, r: 15, d: 50, hs: 23, bs: 14, box: [0, 118, 14, 122], k: ['sl0', 'shv'], hits: 2, gap: 9, lv: 1, vx: 5, vy: 6.4, dash: 7.6, chip: 1, kdLast: 1, drum: 1, free: 1 },
  alt: { sp: 1, s: 18, a: 4, r: 23, d: 104, hs: 0, bs: 19, box: [4, 118, 0, 176], k: ['lp3', 'lp4'], lv: 2, oh: 1, kd: 1, vx: 2.4, vy: 6.4, chip: 1, pack: 1, axe: 0 },
  phone: { sp: 1, s: 8, a: 2, r: 16, k: ['toss0', 'jp'], air: 1, item: 'ream', hand: 'wN', drop: 1 },
  super: { sp: 2, s: 3, a: 2, r: 18, k: ['cmd'], inv: 16, summon: 1 },
  rage: { sp: 3, s: 5, a: 24, r: 34, d: 60, hs: 40, bs: 24, box: [0, 88, 30, 150], k: ['roar', 'das'], armour: 1, lv: 2, dash: 13, cine: 'smash', bulk: 1 }
};
// Dan: licensed electrician, everything he touches is live
const DAN = {
  rise: { sp: 1, s: 4, a: 13, r: 30, d: 120, hs: 20, bs: 16, box: [-6, 86, 56, 188], k: ['dp0', 'dp'], hits: 1, inv: 9, lv: 2, kd: 1, vx: 2.6, vy: 8, rise: 1, chip: 1, live: 1 },
  alt: { sp: 1, s: 15, a: 5, r: 18, d: 80, hs: 46, bs: 16, box: [4, 128, 80, 146], k: ['mp0', 'mp'], lv: 2, push: 1.4, chip: 1, live: 1, stun: 1, wire: 1 },
  phone: { sp: 1, s: 8, a: 2, r: 16, k: ['toss0', 'jp'], air: 1, item: 'breaker', hand: 'wN', drop: 1 },
  super: { sp: 2, s: 3, a: 2, r: 18, k: ['cmd'], inv: 16, summon: 1 },
  rage: { sp: 3, s: 6, a: 26, r: 34, d: 60, hs: 40, bs: 24, box: [0, 78, 40, 150], k: ['th0'], armour: 1, lv: 2, dash: 13, cine: 'install', nab: 1, free: 1 }
};
// Energex: an electrical inspector with a clipboard, a padlock and no patience
const ENERGEX = {
  rise: { sp: 1, s: 4, a: 13, r: 30, d: 122, hs: 20, bs: 16, box: [-6, 88, 56, 196], k: ['dp0', 'dp'], hits: 1, inv: 9, lv: 2, kd: 1, vx: 2.6, vy: 8, rise: 1, chip: 1, stick: 1 },
  spin: { sp: 1, s: 12, a: 26, r: 13, d: 52, hs: 23, bs: 14, box: [0, 118, 14, 122], k: ['sl0', 'shv'], hits: 2, gap: 9, lv: 1, vx: 5, vy: 6.4, dash: 7.6, chip: 1, kdLast: 1, fence: 1, free: 1 },
  alt: { sp: 1, s: 17, a: 4, r: 21, d: 104, hs: 0, bs: 19, box: [4, 116, 0, 176], k: ['lp3', 'lp4'], lv: 2, oh: 1, kd: 1, vx: 2.4, vy: 6.4, chip: 1, lock: 1, axe: 0 },
  phone: { sp: 1, s: 8, a: 2, r: 16, k: ['toss0', 'jp'], air: 1, item: 'smartmeter', hand: 'wN', drop: 1 },
  super: { sp: 2, s: 9, a: 54, r: 20, k: ['toss0', 'toss'], inv: 16, fines: 1 }
};
// Vince: optometrist by day, gym by arvo, steak by night
const VINCE = {
  rise: { sp: 1, s: 4, a: 13, r: 30, d: 124, hs: 20, bs: 16, box: [-6, 84, 56, 190], k: ['dp0', 'dp'], hits: 1, inv: 9, lv: 2, kd: 1, vx: 2.6, vy: 8, rise: 1, chip: 1, curl: 1 },
  spin: { sp: 1, s: 12, a: 26, r: 15, d: 52, hs: 23, bs: 14, box: [0, 118, 14, 122], k: ['sl0', 'shv'], hits: 2, gap: 9, lv: 1, vx: 5, vy: 6.4, dash: 7.6, chip: 1, kdLast: 1, sled: 1, free: 1 },
  alt: { sp: 1, s: 15, a: 5, r: 18, d: 80, hs: 46, bs: 16, box: [4, 128, 80, 152], k: ['mp0', 'mp'], lv: 2, push: 1.4, chip: 1, stun: 1, puff: 1 },
  phone: { sp: 1, s: 8, a: 2, r: 16, k: ['toss0', 'jp'], air: 1, item: 'hotsteak', hand: 'wN', drop: 1 },
  super: { sp: 2, s: 8, a: 22, r: 30, k: ['hp0', 'hp'], inv: 16, d: 58, hs: 40, bs: 24, box: [0, 84, 20, 150], lv: 2, dash: 9.4, chip: 1, cine: 'ticks', free: 1 }
};
// Shin: two phones, one seat by the window
const SHIN = {
  rise: { sp: 1, s: 4, a: 13, r: 30, d: 122, hs: 20, bs: 16, box: [-6, 84, 56, 188], k: ['dp0', 'dp'], hits: 1, inv: 9, lv: 2, kd: 1, vx: 2.6, vy: 8, rise: 1, chip: 1, powerup: 1 },
  spin: { sp: 1, s: 12, a: 26, r: 15, d: 50, hs: 23, bs: 14, box: [0, 122, 14, 122], k: ['sl0', 'das'], hits: 2, gap: 9, lv: 1, vx: 5, vy: 6.4, dash: 7.8, chip: 1, kdLast: 1, train: 1, free: 1 },
  alt: { sp: 1, s: 15, a: 2, r: 26, k: ['call', 'cmd'], haul: 1 },
  phone: { sp: 1, s: 8, a: 2, r: 16, k: ['toss0', 'jp'], air: 1, item: 'suitcase', hand: 'wN', drop: 1 },
  super: { sp: 2, s: 8, a: 22, r: 30, k: ['hk0', 'hk'], inv: 16, d: 58, hs: 40, bs: 24, box: [0, 84, 20, 150], lv: 2, dash: 9.4, chip: 1, cine: 'confcall', free: 1 }
};
const CLEM = {
  rise: { sp: 1, s: 5, a: 18, r: 30, d: 45, hs: 21, bs: 16, box: [-26, 84, 60, 226], k: ['sm0', 'hang'], hits: 3, gap: 5, inv: 8, lv: 2, kd: 1, vx: 2.8, vy: 8.2, rise: 1, drone: 1, chip: 1 },
  spin: { sp: 1, s: 11, a: 2, r: 18, k: ['toss0', 'toss'], chook: 1 },
  crab: { sp: 1, s: 9, a: 32, r: 15, d: 36, hs: 21, bs: 14, box: [0, 94, 10, 104], k: ['cr0', 'crab'], hits: 4, gap: 8, lv: 1, vx: 4.5, vy: 6.4, dash: 7.6, crab: 1, chip: 1, kdLast: 1 },
  alt: { sp: 1, s: 12, a: 3, r: 20, k: ['bt0', 'bt'], lob: 'bin' },
  heckle: { sp: 1, s: 8, a: 2, r: 15, k: ['rant0', 'rant'], heck: 1 },
  phone: { sp: 1, s: 8, a: 2, r: 16, k: ['toss0', 'jp'], air: 1, item: 'bag', hand: 'wN', drop: 1 },
  serve: { sp: 1, s: 15, a: 26, r: 16, k: ['bat', 'bn1'], serve: 1, bat: 1, vs: 16 },
  super: { sp: 2, s: 3, a: 2, r: 18, k: ['rant0', 'rant'], inv: 16, summon: 1 },
  rage: { sp: 3, s: 6, a: 48, r: 24, k: ['mc0', 'mc1'], armour: 1, inv: 6, roast: 1 }
};
const INSULT = ['NEGUD!', 'NOOB AF!', 'WEAK!', 'COOKED!', 'PUNY!', 'APPRENTICE SPECIAL!', 'REKT!'];
// ---------- fighters ----------
const mucking = f => G.phase === 'ko' && !f.dead && f.foe.dead && !G.timeWin && !G.draw && human(f) && G.pt >= 8 && G.pt < POSE, canAct = f => G.phase === 'fight' || mucking(f), POSE = 165, poseAt = w => human(w) && w.foe.dead && !G.timeWin ? POSE : 105;
const human = f => !!G.net || !!G.duo || (f.side === G.me && !G.sim);
let F = [], shots = [], parts = [], pops = [], G = null, tick = 0;
const [bufC, bufG] = mk(340, 300); bufC.getContext('2d');
class Fighter {
  constructor(id, side) {
    this.id = id; this.L = LOOK[id]; this.C = CHARS[id]; this.S = SPECIAL(id); this.side = side; this.wins = 0; this.meter = 0; this.cbUsed = false; this.trail = [0, 1, 2].map(() => mk(340, 300));
    this.reset();
  }
  reset() {
    this.x = this.side ? 590 : 370; this.y = 0; this.vx = this.vy = 0; this.face = this.side ? -1 : 1; this.hp = this.red = this.C.hp; this.rageUsed = false; this.combo = 0; this.comboDmg = 0; this.juggle = 0;
    this.pose = this.from = ST; this.cloth = { sw: 0, sv: 0, tie: [6, -26], tv: [0, 0] }; this.hist = []; this.tap = null; this.L = this.alt ? altLook(this.id) : LOOK[this.id]; this.guard = false; this.dir = 5; this.pw = 0; this.tapF = -99; this.tapB = -99; this.inv = 0; this.stop = 0; this.flash = 0; this.bub = null; this.wasRage = false; this.arc = []; this.surge = this.elec = this.dv = 0; this.vt = []; this.L = this.alt ? altLook(this.id) : LOOK[this.id]; this.chg = 0; this.set('idle');
    this.ai = { t: 30, dir: 5, hold: 0, block: 0, seen: null, q: [] };
  }
  set(st, o) { this.st = st; this.t = 0; this.from = this.pose; if (Math.abs(this.from.r) > 3.2) { this.from = lerpPose(this.from, this.from, 0); this.from.r -= Math.sign(this.from.r) * Math.PI * 2; } this.mv = null; this.hitN = 0; this.nextHit = 0; Object.assign(this, o || {}); }
  get foe() { return F[1 - this.side]; }
  get rage() { return this.hp > 0 && this.hp <= this.C.hp * RAGE_AT; }
  get worn() { const q = this.hp / this.C.hp; return q > .74 ? 0 : q > .48 ? 1 : q > RAGE_AT ? 2 : 3; }
  get ground() { return this.y <= 0; }
  get free() { return this.st === 'idle' || this.st === 'charge' || (this.st === 'dash' && this.t > (this.wave ? 1 : 7)); }
  get wave() { return this.id === 'terry' && this.st === 'dash' && !this.back && this.t < 20; }
  get crouch() { return this.dir <= 3; }
  start(mv, nm) {
    this.set('atk'); this.mv = mv; this.nm = nm; this.touched = 0; this.fired = 0; this.itemGone = 0; this.nearAt = null;
    if (mv.inv) this.inv = mv.inv;
    if (mv.sp) {
      Snd.play((mv.sp > 1 ? 'V' : 'v') + this.C.v); if (mv.spin) Snd.play('spin');
      if (mv.sp === 1 && this.side === G.me) pop(this.C.names[nm], this.C.col, this.side);
      if (mv.cine === 'cheap') { this.bub = { t: 'SO CHEAP!', l: 30, m: 30, shout: 1 }; Snd.say('So cheap!'); }
      if (mv.kit) { this.bub = { t: "LET'S DO IT!", l: 34, m: 34, shout: 1 }; Snd.say("Let's do it!"); }
      if (mv.summon) { const [t, v] = { ricky: ['ALLAN! TECH SUPPORT NOW!', 'Allan! Tech support, now!'], clem: ['BUDHI, COME NOW!', 'Boody, come now!'], arbess: ['COME DAN!', 'Come, Dan!'], dan: ['SERGIE! GET DOWN HERE!', 'Sergie! Get down here!'] }[this.id]; this.bub = { t, l: 64, m: 64, shout: 1 }; Snd.say(v); }
      if (mv.mask) { this.bub = { t: 'RRRAAAWR!', l: 40, m: 40, shout: 1 }; Snd.say('Roar!'); Snd.play('roar'); } if (mv.cine === 'drill') { this.bub = { t: 'DROP AND GIVE ME TWENTY!', l: 40, m: 40, shout: 1 }; Snd.say('Drop and give me twenty!'); } if (mv.cine === 'install') { this.bub = { t: 'COME HERE, QUICK JOB!', l: 44, m: 44, shout: 1 }; Snd.say('Come here, quick job!'); }
      this.hold = mv.sp > 1 && this.combo > 0 && this.comboT > 0 && plusOn(this, mv) ? mv.s + (mv.a || 0) + (mv.summon ? 70 : 6) : 0; if (this.hold) this.comboT = 90;
      if (mv.sp > 1) { G.freeze = FZ; G.freezeBy = this; Snd.play('charge'); Snd.play(mv.sp === 3 ? 'rage' : 'charge'); banner(this.C.names[nm], this.C.col, 74, 1); if (mv.sp === 2) this.meter = 0; else { this.rageUsed = true; G.rageT = tick; const o = this.foe; o.late = 0; o.open = human(o) && tick - (o.hitP ?? -99) < 30 && (o.st === 'atk' ? !(o.mv.sp > 1) : !(o.guard || [1, 4].includes(o.dir))) ? 1 : 0; if (!human(o) && G.level >= 0 && !o.open) { const A = o.ai, D = LV[G.level], q = MX.random(); A.seen = mv; A.q = []; if (0) { } else if (q < D.blk) { A.block = mv.s + mv.a + 14; A.low = false; } else if (q < D.blk + .35) o.open = 1; } } }
    } else if (!mv.grab) Snd.play(mv.lv === 2 ? 'whiffH' : 'whiffL');
  }
}

// ---------- combo strings: the same four for everyone, each ending in its own finisher ----------
const FIN = {
  PPPK: { s: 9, a: 5, r: 20, d: 122, hs: 0, bs: 17, box: [0, 118, 40, 190], k: ['hk0', 'sp'], lv: 2, up: 1, call: 'SEND IT!' },
  PPKK: { s: 10, a: 5, r: 19, d: 140, hs: 0, bs: 17, box: [0, 124, 40, 160], k: ['jmk0', 'jmk'], twirl: 1, lv: 2, kd: 1, vx: 7.4, vy: 7.6, call: 'FOUR ON THE FLOOR!' },
  PKK: { s: 10, a: 5, r: 15, d: 118, hs: 40, bs: 16, box: [0, 120, 40, 160], k: ['mk0', 'bt'], lv: 2, stun: 1, push: 1.2, call: 'QUICK SMOKO!' },
  KKPP: { s: 11, a: 5, r: 19, d: 140, hs: 0, bs: 18, box: [0, 118, 0, 176], k: ['lp3', 'lp4'], lv: 2, kd: 1, vx: 1.4, vy: 10.4, bounce: 1, call: 'BOOTS AND ALL!' }
}, NEXT = { PP: 'MP', PPP: 'HP', PPK: 'MK', PK: 'MK', KK: 'MK', KKP: 'MP', KKK: 'HK' };
// each fighter's own two strings on top of the shared four: K P K is the easy one, P K P P the hard one (its last link has a tight window and pays more)
const SF = (k, d, o) => ({ s: 10, a: 5, r: 18, d, hs: 0, bs: 17, box: [0, 120, 30, 170], k, lv: 2, ...o });
const SIG = {
  allan: [SF(['lp3', 'lp4'], 134, { kd: 1, vx: 1.8, vy: 7.4, bounce: 1, call: 'TRIPPED!' }), SF(['bt0', 'bt'], 150, { hs: 44, stun: 1, wire: 1, push: 1.2, hv: 2, call: 'FULL LOAD!' })],
  ricky: [SF(['mUp', 'bigDn'], 132, { kd: 1, vx: 2, vy: 7.4, bounce: 1, call: 'BULK BUY!' }), SF(['dp0', 'dp'], 150, { up: 1, call: 'CLEARANCE SALE!' })],
  terry: [SF(['hk0', 'ax'], 132, { kd: 1, vx: 1.6, vy: 7, bounce: 1, call: 'MARKET CRASH!' }), SF(['eh0', 'eh'], 146, { hs: 44, stun: 1, wire: 1, push: 1.2, call: 'HOSTILE TAKEOVER!' })],
  james: [SF(['td1', 'td2'], 136, { kd: 1, vx: -5.6, vy: 8.4, call: 'SANDBAGGED!' }), SF(['jmk0', 'jmk'], 152, { kd: 1, vx: 8.4, vy: 6.4, twirl: 1, call: 'FULL SEND!' })],
  song: [SF(['chk0', 'chk'], 128, { low: 1, kd: 1, vx: 3, vy: 5.6, box: [0, 112, 0, 40], call: 'DOWNHILL!' }), SF(['flk0', 'flk1'], 150, { up: 1, call: 'SPRINT FINISH!' })],
  clem: [SF(['stm0', 'stm1'], 124, { hs: 44, stun: 1, push: 1.2, call: 'DINKED!' }), SF(['jhp0', 'jhp'], 152, { kd: 1, vx: 1.8, vy: 7.4, bounce: 1, call: 'ERNE!' })],
  arbess: [SF(['gt0', 'gt'], 130, { up: 1, call: 'ESCALATED!' }), SF(['wave1', 'wave2'], 148, { hs: 44, stun: 1, wire: 1, push: 1.2, call: 'SIGNED OFF!' })],
  vince: [SF(['jhp0', 'jhp'], 132, { kd: 1, vx: 1.8, vy: 7.4, bounce: 1, call: 'DROP SET!' }), SF(['sl1', 'sl2'], 148, { hs: 44, stun: 1, push: 1.2, call: 'PERSONAL BEST!' })],
  shin: [SF(['bt0', 'bt'], 130, { kd: 1, vx: 7.2, vy: 6.4, twirl: 1, call: 'EXPRESS SERVICE!' }), SF(['cb0', 'cb'], 148, { hs: 44, stun: 1, push: 1.2, call: 'DELAYED DEPARTURE!' })],
  energex: [SF(['eh0', 'eh'], 128, { hs: 44, stun: 1, wire: 1, push: 1.2, call: 'ISOLATED!' }), SF(['hk0', 'ax'], 152, { kd: 1, vx: 1.6, vy: 7, bounce: 1, call: 'SHUT DOWN!' })],
  dan: [SF(['lz0', 'lz'], 128, { hs: 44, stun: 1, wire: 1, live: 1, push: 1.2, call: 'LIVE WIRE!' }), SF(['chk0', 'chk'], 150, { low: 1, kd: 1, vx: 2, vy: 7, bounce: 1, box: [0, 112, 0, 40], call: 'EARTH FAULT!' })]
};
const STR = {}; // every fighter's string table: the shared four, then their two
const strings = id => STR[id] || (STR[id] = { FIN: { ...FIN, KPK: { ...SIG[id][0], sig: 1 }, PKPP: { ...SIG[id][1], sig: 2, tight: 1 } }, NEXT: { ...NEXT, KP: 'MP', PKP: 'HP' } });
const string = (f, k) => { const q = (f.seq || '') + k, T = strings(f.id); return (!f.crouch || f.foe.st === 'kd') && (T.FIN[q] || T.NEXT[q]) ? '#' + q : null; };
// someone in the air gets hit from below: rising punch, a knee, or both fists over the top on a heavy
const upw = (f, mv, key) => { const o = f.foe; if (!(o.st === 'kd' && o.y > 40 && f.ground) || mv.sp || mv.air || !mv.k) return mv; const pk = ['pkt', 'pktF', 'cpkt'].includes(mv.k[0]) ? mv.k[0] : null;
  const [a, b] = key === 'K' ? ['mk0', 'mk0'] : mv.lv === 2 ? ['mUp', 'bigDn'] : ['chp0', 'chp']; return { ...mv, k: pk ? [pk, b] : [a, b], upw: 1 }; };
function shinOn(f, c) { // Allan's stepping low kicks: each one only comes out once the last has touched, so a blocked one can be stopped
  const m = f.mv, n = c[1] === 'P' ? 4 : +c[1];
  if (n === 1) { if (!(f.free || f.st === 'idle' || f.st === 'walk' || (f.st === 'atk' && m && !m.sp && f.touched && f.t <= m.s + m.a + 9))) { if (f.st !== 'atk') f.want = f.tap = null; return; } }
  else { if (!(f.st === 'atk' && m && m.shin === n - 1)) { f.want = f.tap = null; return; } if (!f.touched || f.t < m.s + m.a) { if (f.t > m.s + m.a + 12) f.want = f.tap = null; else if (f.tap) f.tap.t = tick; return; } if (f.t > m.s + m.a + 12) { f.want = f.tap = null; return; } }
  f.want = f.tap = null; f.start(n === 4 ? LOWK_P : LOWK[n - 1], n === 4 ? 'cut' : 'shin'); f.chain = n; f.seq = ''; f.vx = f.face * (n === 4 ? 2.6 : 3.4); if (n > 1) dust(f.x, 3);
}
function stringOn(f, c) { // the next hit of a string, stepping in so it always reaches
  const m = f.mv, q = c.slice(1), T = normals(f.id), ST_ = strings(f.id); if (!(f.st === 'atk' && m && !m.sp && !m.grab && f.touched && f.t >= m.s + 2 && f.t <= m.s + m.a + 10)) return;
  const e = ST_.FIN[q]; if (e && e.tight && f.t > m.s + m.a + 3) return; // the hard one: late is too late
  const perfect = e && f.t <= m.s + 4, mv = e ? { ...e, k: e.k || T.HK.k, ...(f.id === 'arbess' && !e.sig ? { pm: [null, 'SIGNED OFF'] } : {}), ...(perfect ? { perfect: 1 } : {}) } : T[ST_.NEXT[q]], n = (f.chain || 0) + 1, hand = !e && !mv.item && LIMB[mv.k.at(-1)]; let use = mv;
  if (hand) { const bag = POCKET[f.id].filter(q => !(f.used || []).includes(q)), it = bag[MX.random() * bag.length | 0]; f.used = [it, ...(f.used || [])].slice(0, 4); use = { ...mv, item: it, hand, k: [hand === 'wF' ? 'pktF' : 'pkt', mv.k.at(-1)] }; }
  if (!e) use = upw(f, use, q.at(-1)); f.want = f.tap = null; f.start(use, q); f.chain = n; f.seq = q; f.vx = f.face * clamp((Math.abs(f.foe.x - f.x) - 64) / 4.5, 0, 8);
  if (e) { Snd.play('v' + f.C.v); f.finT = 1; }
}
// a long combo should look huge without ending the round by itself, so damage tapers once it has done its share. Rage arts keep their own fixed total
const taper = (a, dm) => a.comboDmg > 560 ? Math.max(1, Math.round(dm * .15)) : a.comboDmg > 380 ? Math.max(1, Math.round(dm * .45)) : dm;
// ---------- chaining supers and rage arts ----------
const caught = o => ['hit', 'kd'].includes(o.st) && !o.dead;
// frames the opponent still can't act for, against what the move needs to get there
function plusOn(f, mv) {
  const o = f.foe; if (!caught(o) || o.thrown) return false; const gap = Math.max(0, Math.abs(o.x - f.x) - 88), need = mv.s + (mv.summon || mv.fines || mv.beam ? 9 : gap / (mv.dash || 9)) + 1;
  if (o.st === 'hit') return o.stun - o.t >= need; return !o.away && o.juggle < 9 && gap < 130 && (o.vy + MX.pow(Math.max(0, o.vy * o.vy + 1.12 * o.y), .5)) / .56 >= need; // in the air: time until they land
}
function hang(f) { // the link was good, so they stay put until it reaches them
  if (!(f.hold > 0)) return; f.hold--; const o = f.foe, m = f.mv; if (G.cine || !caught(o) || f.st === 'hit' || f.st === 'kd' || (f.st === 'atk' && m.sp < 2) || (f.st === 'atk' && !m.summon && f.t > m.s + (m.a || 0)) || (f.st !== 'atk' && !(G.al && G.al.by === f))) { f.hold = 0; return; }
  if (o.st === 'kd') { if (o.y < 30) { o.y += (34 - o.y) * .3; o.vy = 0; } else if (o.y > 52) { o.y += (44 - o.y) * .22; o.vy = 0; } o.vy = Math.max(o.vy, 0); o.vx *= .8; } else if (o.st === 'hit') o.stun = Math.max(o.stun, o.t + 5);
}
function linkOut(C) { // once a super has thrown them in the air, any attack button cuts the ending short and carries on
  const { a, d } = C; if (C.up == null || G.phase !== 'fight' || d.dead) return false;
  if (C.rel) { a.x += clamp(d.x - a.face * 74 - a.x, -26, 26); d.vx = 0; d.vy = .5; d.y += (46 - d.y) * .25; if (--C.rel === 0) { if (G.car && G.car.by === a) { G.car.drv = 0; G.car.st = 'leave'; } a.y = 0; a.set('idle'); a.vx = 0; G.cine = null; d.juggle = 0; d.vy = 5.4; a.comboT = 70; a.tap = { k: C.key, t: tick }; } return true; }
  const w = C.t - C.up; if (w < 5 || d.st !== 'kd') return false;
  if (!reads(a) && G.level >= 0 && w === 9 && MX.random() < LV[G.level].can) a.tap = { k: (a.rage && !a.rageUsed) || a.meter >= METER ? 'X' : MX.random() < .6 ? 'P' : 'S', t: tick };
  if (a.tap && tick - a.tap.t < 9 && 'PKSX'.includes(a.tap.k) && (a.tap.k !== 'X' || (a.rage && !a.rageUsed) || a.meter >= METER)) { C.key = a.tap.k; C.rel = 8; a.face = Math.sign(d.x - a.x) || a.face; for (let i = 0; i < 5; i++) dust(a.x, 3); pop('LINK!', '#ffffff', a.side); Snd.play('link'); }
  return false;
}
// ---------- the combo counter: its colour climbs with every single hit, and the letters come alive while the combo does ----------
const RANK = [[3, 'WARMING UP'], [6, 'COOKING'], [10, 'FERAL'], [15, 'UNHINGED'], [21, 'ELECTRIC'], [30, 'FULLY CHARGED']], HUE = [[2, '#ffe14a'], [4, '#ffb52e'], [7, '#ff7a2e'], [10, '#ff3b3b'], [14, '#ff3fa4'], [18, '#c45bff'], [22, '#7d86ff'], [26, '#28e0ff'], [30, '#5dffa0']];
const rankOf = n => RANK.reduce((k, q, i) => n >= q[0] ? i : k, -1);
const mixC = (a, b, t) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), q = s => Math.round((A >> s & 255) + ((B >> s & 255) - (A >> s & 255)) * t); return '#' + (q(16) << 16 | q(8) << 8 | q(0)).toString(16).padStart(6, '0'); };
const hueOf = n => { const i = Math.max(0, HUE.findIndex((q, i) => i === HUE.length - 1 || n < HUE[i + 1][0])), a = HUE[i], b = HUE[Math.min(i + 1, HUE.length - 1)]; return a === b ? a[1] : mixC(a[1], b[1], clamp((n - a[0]) / (b[0] - a[0]), 0, 1)); };
const frenzy = i => { const L = ['#ffb52e', '#ff3fa4', '#a45bff', '#28e0ff', '#5dffa0'], t = (tick * .03 + i) % 5, a = t | 0; return mixC(L[a], L[(a + 1) % 5], t - a); };
const HT = { k: -1, n: 0, pop: 0, up: 0 }; let bestCombo = 0; try { bestCombo = +localStorage.foxCombo || 0; } catch (e) {}
const heatFor = () => G.demo ? null : G.net ? (F[0].combo > F[1].combo ? F[0] : F[1]) : F[G.me];
function heatTick() { // looks and sounds only: nothing in here touches the fight
  const f = heatFor(); if (!f) { HT.k = -1; HT.n = 0; return; } const n = f.combo, live = n > 1 && (f.comboT > 0 || G.cine), k = live ? rankOf(n) : -1;
  if (live && n > HT.n) { Snd.play('n' + Math.min(9, n - 2)); HT.pop = 10; } if (k > HT.k) { HT.up = 26; Snd.play('tier'); }
  if (!live && HT.n > 4 && HT.n > bestCombo && F.indexOf(f) === G.me) { bestCombo = HT.n; try { localStorage.foxCombo = bestCombo; } catch (e) {} pop('NEW BEST! ' + HT.n + ' HITS', '#ffd23f', f.side); }
  HT.n = live ? n : 0; HT.k = k; if (HT.pop > 0) HT.pop--; if (HT.up > 0) HT.up--;
}
function alive(g, s, x, y, z, n, al, amp) { // one letter at a time: a wave runs through the word, and a glint chases it
  g.font = `${z}px ${FONT}`; const L = [...s], w = L.map(c => g.measureText(c).width), W0 = w.reduce((a, b) => a + b, 0), base = hueOf(n), top = n >= 30, sh = (tick * .32) % (L.length + 9) - 2; let X = al === 'right' ? x - W0 : x; const at = [];
  L.forEach((c, i) => { const u = calm ? 0 : 1; at.push([c, X + w[i] / 2, y + u * MX.sin(tick * .2 - i * .75) * amp, u * MX.sin(tick * .17 - i * .9) * amp * .012, top ? frenzy(i * .35) : base, u * Math.max(0, 1 - Math.abs(sh - i) / 1.4)]); X += w[i]; });
  for (const pass of [0, 1]) for (const [c, X, Y, r, col, gl] of at) { if (c === ' ') continue; g.save(); g.translate(X, Y); g.rotate(r); const k = 1 + gl * .1; g.scale(k, k); if (pass) text(g, c, 0, 0, z, gl > 0 ? mixC(col, '#ffffff', gl * .75) : col, 'center', 0); else text(g, c, 0, 0, z, '#150b1c', 'center', 9); g.restore(); }
}
function heatHud(g, f, X, al) {
  const n = f.combo, k = rankOf(n), mine = heatFor() === f, z = 50 + Math.max(0, k) * 5 + (mine ? HT.pop * 2.2 : 0);
  alive(g, n + ' HITS', X(24), 205, z, n, al, 2 + Math.max(0, k) * 1.5); text(g, f.comboDmg + ' DAMAGE', X(26), 246, 21, '#fff3e4', al, 6);
  if (k >= 0) alive(g, RANK[k][1] + '!', X(26), 284, 30 + (mine ? HT.up * .5 : 0), n, al, 1.5 + k * .7);
}
// ---------- reading the stick: quarter circles and friends ----------
const recent = (f, set, n = 5) => f.hist.some(([d, t, end]) => set.includes(d) && tick - end <= n);
function feed(f, dir) {
  if (G.phase === 'intro') dir = 5; // hands off until the round starts // dir is relative to facing: 6 forward, 4 back
  const h = f.hist, l = h[h.length - 1];
  if (l && l[0] === dir) l[2] = tick; else {
    h.push([dir, tick, tick]); if (h.length > 24) h.shift();
    if (dir === 6 || dir === 2) f.pw = tick;
    const ok = canAct(f) && f.ground && (['idle', 'land'].includes(f.st) || (f.st === 'dash' && !f.wave && f.t > 8)); // two flicks, up to a third of a second apart
    if (dir === 6) { if (f.wave) f.again = 1; else if (f.st === 'atk' && f.mv && f.mv.ew && f.touched && tick - f.tapF < 21) { f.wq = tick; f.tapF = -99; } else if (ok && (tick - f.tapF < 21 || (f.id === 'terry' && tick - (f.waveAt ?? -99) < 16))) { f.set('dash', { back: 0, again: 0 }); Snd.play('jump'); f.tapF = -99; } else f.tapF = tick; }
    if (dir === 4) { if (ok && tick - f.tapB < 21) { f.set('dash', { back: 1, again: 0 }); Snd.play('jump'); f.tapB = -99; } else f.tapB = tick; }
  }
  f.dir = dir;
}
// the six buttons (P, K, S special, X super or rage, T throw, B block): one tap picks the right move for the moment, and repeated taps flow into a combo
function tapMove(f) {
  const k = f.tap.k, m = f.mv, air = !f.ground; if (k === 'P' && f.st === 'atk' && m.sweep) return 'follow';
  if (f.id === 'allan' && !air) { const on = f.st === 'atk' && m && m.shin; if (k === 'K' && on && m.shin < 3) return '~' + (m.shin + 1); if (k === 'P' && on && m.shin === 3) return '~P'; if (k === 'K' && f.crouch && !on && f.foe.st !== 'kd') return '~1'; }
  if (k === 'X') return f.rage && !f.rageUsed ? 'rage' : f.meter >= METER ? 'super' : null;
  if (k === 'T') return f.S.heckle && !air && Math.abs(f.foe.x - f.x) > 125 ? 'heckle' : 'throw';
  if (f.S.devil) { // Terry's extra directions
    const up = [7, 8, 9].includes(f.dir), chain = f.st === 'atk'; if (k === 'S' && up) return 'devil';
    if (!air && !f.wave && (!chain || (f.touched && !m.sp && !m.up && f.foe.st !== 'kd'))) { if (k === 'K' && f.crouch) return 'axe'; if (k === 'P' && f.dir === 4) return 'ehook'; if (f.dir === 6 && !chain && k !== 'S') return k === 'P' ? 'gut' : k === 'K' ? 'twin' : null; }
  }
  if (f.S.serve) { if (k === 'S' && [7, 8, 9].includes(f.dir)) return 'serve'; if (k === 'K' && !air && f.dir === 6 && f.st !== 'atk') return 'crab'; }
  if (k === 'S') return air && f.S.phone ? 'phone' : f.crouch ? f.S.laser ? 'laser' : 'rise' : f.dir === 5 || f.dir === 8 ? 'fire' : [4, 7].includes(f.dir) ? f.S.vape ? 'vape' : 'alt' : 'spin';
  if (f.wave) return k === 'P' ? 'volt' : 'hook';
  if (air) return k === 'P' ? 'HP' : 'HK';
  if (f.st === 'atk') { if (!f.touched || m.sp) return null; if (m.up && f.foe.st === 'kd') return '^' + k; const q = 'PK'.includes(k) && string(f, k); if (q) return q; return m.lv === 0 ? 'M' + k : m.lv === 1 ? 'H' + k : m.up ? 'rise' : k === 'P' ? 'fire' : 'spin'; }
  return (f.crouch ? 'H' : Math.abs(f.foe.x - f.x) > 100 ? 'M' : 'L') + k;
}
function command(f) { // a tap stays live for a few frames, so slightly early presses still count
  if (f.tap && tick - f.tap.t > 13) f.tap = null; return f.tap ? tapMove(f) : null;
}
function tryAct(f) {
  if (f.shove) { f.shove--; f.x = clamp(f.x + (f.foe.x > STAGE_W / 2 ? -8 : 8), 40, STAGE_W - 40); if (f.shove) return; }
  if (f.wq) { // flicked forward during the uppercut: the next wave dash starts the moment he can move, and a punch tapped with it waits for the dash
    if (f.ground && (f.st === 'idle' || (f.st === 'atk' && f.mv.ew && f.t > f.mv.s + 6)) && f.foe.st === 'kd') { f.wq = 0; f.set('dash', { back: 0, again: 0 }); Snd.play('jump'); return; }
    if (tick - f.wq > 24 || !(f.st === 'atk' && f.mv.ew)) f.wq = 0; else { if (f.tap) f.tap.t = tick; return; }
  }
  let c = f.want || command(f); if (!c) return; if (G.phase === 'ko' && ((f.S[c] && f.S[c].sp > 1) || c === 'heckle')) { f.want = f.tap = null; return; }
  const sp = f.S[c], air = !f.ground;
  if (c === 'volt' && f.wave && f.t <= 7) { // straight out of the dash: the perfect one hits harder and throws them higher
    f.want = null; f.tap = null; f.start({ ...sp, d: 102, vy: 12.6, s: 6, r: 12, best: 1 }, c); if (f.side === G.me) pop('PERFECT!', '#ffffff', f.side); return;
  }
  const go = (mv, nm) => { f.want = null; f.tap = null; if (mv.devil) mv = f.combo > 0 && caught(f.foe) ? { ...mv, s: 15 } : { ...mv, s: 42, a: 44, r: 34, hits: 1, far: 1 }; f.start(mv, nm); };
  if (c[0] === '#') return stringOn(f, c);
  if (c[0] === '~') return shinOn(f, c);
  if (c[0] === '^') { // they're in the air: come straight out of the launcher and start a fresh string on them
    const m = f.mv; if (f.st !== 'atk' || !m || !m.up || !f.touched) { f.want = null; return; } if (f.t < m.s + 8) { if (f.tap) f.tap.t = tick; return; }
    const k = c[1], T = normals(f.id); go(upw(f, T[k === 'P' ? 'LP' : 'MK'], k), k); f.chain = 1; f.seq = k; f.vx = f.face * clamp((Math.abs(f.foe.x - f.x) - 62) / 4, 0, 8); return;
  }
  if (c === 'follow') { // the punch waits for the leg to come through, so an early press is never lost
    const m = f.st === 'atk' && f.mv; if (!m || !m.sweep) f.want = f.tap = null; else if (f.t >= m.s + m.a + 2 && f.t <= m.s + m.a + 17) { go(sp, c); f.foe.elec = 0; } else if (f.tap) f.tap.t = tick; return;
  }
  if (sp && (sp.sp === 2 ? f.meter < METER : sp.sp === 3 && (f.rageUsed || !f.rage))) { f.want = f.tap = null; if (f.ai) f.ai.q = []; return; }
  if (sp) {
    if (air) { if (sp.serve && f.st === 'jump' && !f.jatk) { go(sp, c); f.vx = 0; f.vy = Math.min(f.vy, -9); return; } if (sp.air && f.st === 'jump' && !f.jatk && (f.t > 5 || sp.devil)) { const vx = f.vx, vy = f.vy; go(sp, c); f.vx = vx; f.vy = vy; f.jatk = 1; } return; }
    const m = f.mv, cancel = f.st === 'atk' && m && f.touched && f.t <= m.s + m.a + 8 && (!m.sp || (sp.sp > m.sp && !m.rise)), link = sp.sp > 1 && f.combo > 0 && f.comboT > 0 && caught(f.foe) && f.ground && (f.free || (f.st === 'atk' && m && !((m.sp || 0) >= sp.sp) && !m.grab && f.t > m.s));
    const mash = cancel && sp.sp === 1 && f.tap && 'PK'.includes(f.tap.k);
    if ((f.free && (!(sp.proj || sp.lob || sp.chook) || !shots.some(s => s.own === f))) || link || (cancel && !sp.grab && (!(sp.proj || sp.lob || sp.chook) || !shots.some(s => s.own === f)))) { go(cancel && c === 'vape' ? { ...sp, s: 15 } : sp, c); if (mash) f.mashAt = tick; } // a quicker puff mid-combo
    return;
  }
  const nm = (air ? 'j' : f.crouch ? 'c' : '') + c, mv = normals(f.id)[nm]; if (!mv) { f.want = f.tap = null; return; } // a move this fighter doesn't have
  if (air) { if (f.st === 'jump' && !f.jatk) { const vx = f.vx, vy = f.vy; go(mv, nm); f.vx = vx; f.vy = vy; f.jatk = 1; } return; }
  if (f.free) { go(mv, nm); f.seq = f.crouch ? '' : nm.at(-1); return; }
  // chains: light > light/medium > heavy, on contact
  const m = f.mv; if (f.st === 'atk' && m && !m.sp && !m.air && !m.grab && f.touched && f.t >= m.s + 2 && f.t <= m.s + m.a + 9 && (mv.lv > m.lv || (mv.lv === 0 && m.lv === 0 && (f.chain || 0) < 3))) {
    const n = (f.chain || 0) + 1, hand = !mv.item && LIMB[mv.k.at(-1)]; let use = mv;
    if (hand) { const bag = POCKET[f.id].filter(q => !(f.used || []).includes(q)), it = bag[MX.random() * bag.length | 0]; f.used = [it, ...(f.used || [])].slice(0, 4); use = { ...mv, item: it, hand, k: [mv.cr ? 'cpkt' : hand === 'wF' ? 'pktF' : 'pkt', mv.k.at(-1)] }; } // never one of the last four
    const q = f.seq || ''; go(upw(f, use, nm.at(-1)), nm); f.chain = n; f.seq = f.crouch || !q ? '' : q + nm.at(-1);
  }
}

// ---------- hitting ----------
const hurt = f => f.st === 'down' ? f.face > 0 ? [-92, 16, 0, 34] : [-16, 92, 0, 34] : f.st === 'roll' ? [-26, 26, 0, 62] : f.wave && f.t > 1 && f.t < 15 ? [-26, 30, 0, 92] : f.st === 'kd' || (!f.ground && f.st !== 'atk') ? [-28, 28, f.y + 30, f.y + 140] : f.crouch && f.ground && ['idle', 'block'].includes(f.st) || (f.mv && f.mv.cr) ? [-26, 30, 0, f.mv && f.mv.sweep && f.t > 2 ? 72 : 106] : [-24, 26, f.y, f.y + 158];
function overlap(ax, fc, bx, f) { const x0 = Math.min(ax + fc * bx[0], ax + fc * bx[1]), x1 = Math.max(ax + fc * bx[0], ax + fc * bx[1]), h = hurt(f); return x1 > f.x + h[0] && x0 < f.x + h[1] && bx[3] > h[2] && bx[2] < h[3]; }
// rage arts: 45% of the bar on a full-health opponent, a bigger share of what's left on a low one (anyone under about 15% goes down), and less after a long combo (5% a hit before it, never below 60%, except on someone nearly out). RW is what each finisher's hits add up to, so they share that total out
let rageF = (hp, max, prior) => { const p = hp / max, k = p < .2 ? 1 : Math.max(.6, 1 - .05 * prior); return Math.round(max * (.1 + .35 * p) * k); }; const rageHurt = (d, a) => rageF(d.hp, d.C.hp, Math.max(0, a.combo - 1)), RW = { cheap: 384, banh: 374, cruise: 384, bike: 372, roast: 354, smash: 384, install: 384, latte: 472, crew: 374, fryer: 374, plane: 374, bush: 374, chun: 374 };
// how a body goes up: a spin off the big kicks, folded over a body shot, otherwise the plain tumble
const air_ = (m, a, d) => m.spin || m.twirl || (m.kd && (m.vx || 0) >= 5) ? 'spin' : !m.kd && !m.up && (m.lv || 0) >= 1 && !m.shot && a.ground && d.y < 90 && a.combo % 2 ? 'fold' : 'air';
function strike(a, d, m, px, py, last) { // returns true if it made contact
  if (m.lunge && human(d) && (d.late || (d.st === 'atk' && (d.guard || [1, 4].includes(d.dir))))) { d.late = 0; G.late = tick; }
  if (d.dead) return false;
  const lying = d.st === 'down'; if (lying && (d.dead || (d.otg || 0) > 1 || !(m.low || m.axe || m.devil || m.lob || m.crab || m.dive || m.mow))) return false; // only low and slamming moves reach the floor, twice at most
  if ((d.inv > 0 && !(m.sp === 3 && d.st === 'atk')) || ['getup', 'cine', 'thrown', 'ko'].includes(d.st)) return false;
  if (d.st === 'kd' && d.away && m.sp > 1 && !m.al) return false; // knocked clear: too late for a big one
  if (d.st === 'kd' && !m.al && !(m.sp > 1) && (d.juggle >= 5 || d.vy < (m.ew ? -13 : -11))) return false;
  const isShot = m.shot, ray = !isShot && (m.laser || m.devil), guardable = !ray && d.ground && ['idle', 'block', 'dash', 'land'].includes(d.st);
  if (guardable && d.st !== 'dash' && tick - d.pw <= 7 && [6, 2].includes(d.hist.at(-1)?.[0]) && m.sp !== 3) { // parry: tap toward right before impact
    d.set('parry'); d.pw = -99; d.meter = Math.min(METER, d.meter + 10); G.hitstop = 13; Snd.play('parry'); spark(px, py, 3); ring(px, py, '#8ff0ff'); d.tint = 14; G.kick = .1; pop('PARRY!', '#8ff0ff', d.side); if (!isShot) { a.t = Math.max(a.t, m.s + m.a); a.hitN = 9; } return true;
  }
  const still_ = human(d) && !G.demo && ['idle', 'block'].includes(d.st) && d.dir === 5 && !d.crouch && !m.low && !(d.tap && tick - d.tap.t <= 13) && !d.want; // no stick, no buttons: hands come up by themselves, only now
  const holding = [1, 4].includes(d.dir) || d.ai.block > 0 || d.guard || still_;
  if (guardable && holding && !d.open && !m.nab && (d.guard || (m.low ? d.crouch : m.oh ? !d.crouch : true))) {
    if (G.level < 0 && a.side === G.me && !isShot) G.fd = { nm: a.nm, s: m.s, dm: 0, how: 'BLOCK', t: tick }; if (d.side === G.me && G.stats) G.stats.blocks++;
    d.set('block', { stun: m.bs, low: d.crouch }); d.vx = -a.face * (2.6 + (m.lv || 0) * 1.1); G.hitstop = 6; for (const q of F) q.jolt0 = 0; d.jolt0 = 6; Snd.play('block'); parts.push({ k: 'guard', x: d.x + d.face * 26, y: py, f: d.face, l: 13, m: 13 }); spark(px, py, 2, 0); a.meter = Math.min(METER, a.meter + 2);
    if (m.sp === 3) { if (tick - (a.rChip ?? -999) > 90) { a.rChip = tick; d.hp = Math.max(1, d.hp - 25); } } // a blocked rage chips the same for everyone
    else if (m.chip) { d.hp = Math.max(1, d.hp - Math.round(m.d * .12)); }
    return true;
  }
  if (d.st === 'atk' && d.mv.armour && d.t < d.mv.s + (d.mv.sp === 3 ? d.mv.a : 6) && m.sp !== 3) { d.hp = Math.max(1, d.hp - Math.round(m.d * .4)); d.flash = 6; G.hitstop = 7; Snd.play('hitM'); spark(px, py, 1); return true; }
  const juggling = d.st === 'kd', stunned = juggling || d.st === 'hit' || (lying && d.t < 24);
  const solo = ray && !stunned; if (solo) m = { ...m, kd: 1, d: 104, vx: 5.4, vy: 6.4 };
  if (!stunned) { a.combo = 0; a.comboDmg = 0; d.juggle = 0; a.cs = a.cr = 0; } if (m.sp > 1) { a.hold = 0; if (m.sp === 3) a.cr = 1; else a.cs = 1; } if (a.finT && !isShot && m.call) { a.finT = 0; pop(m.perfect ? 'PERFECT! ' + m.call : m.call, m.perfect ? '#ffd23f' : '#ffffff', a.side); if (m.perfect) { a.meter = Math.min(METER, a.meter + 12); Snd.play('link'); } }
  d.away = !m.up && (m.kd || (m.kdLast && last)) && (m.vx || 3) > 2.5 && !(m.sp > 1) ? 1 : 0; const counter = d.st === 'atk' && d.t < d.mv.s + d.mv.a && !stunned;
  a.combo++; if (juggling) d.juggle++; if (!human(d) && G.level >= 0 && !d.cbUsed && a.combo === 4 && MX.random() < [0, .15, .35][G.level]) d.ai.cbAt = tick + 3 + (MX.random() * 6 | 0); if (a.combo === 1) a.stuns = a.ew = 0; const weak = (a.ew || 0) >= 2 && !(m.sp > 1) ? .5 : 1; if (m.ew) { a.ew = (a.ew || 0) + 1; m = { ...m, vx: [2.2, 4, 9][Math.min(a.ew, 3) - 1], vy: a.ew === 1 ? m.vy : Math.max(6.4, MX.pow(1.12 * Math.max(20, 165 - d.y), .5)) }; if (a.ew > 1) pop(a.ew === 2 ? 'DOUBLE VOLTAGE!' : 'TRIPLE VOLTAGE!', a.C.col, a.side); } const hs = m.stun && a.stuns++ ? 16 : m.hs;
  const scale = [1, 1, .85, .72, .62, .54, .47, .41, .36][Math.min(8, a.combo - 1)]; let dm = Math.round(m.d * (lying ? .6 : 1) * Math.max(scale, m.sp > 1 ? .5 : 0) * weak * (counter ? 1.2 : 1) * (a.rage ? 1.1 : 1));
  if (m.perfect) dm = Math.round(dm * 1.2); if (m.sp === 1 && tick - (a.mashAt ?? -999) < 70 && (isShot || (a.st === 'atk' && a.mv && a.mv.sp === 1))) dm = Math.max(1, Math.round(dm * .3)); // a special that only came out because a button was mashed hits soft
  if (G.twist === 'double' && m.sp !== 3) dm *= 2;
  dm = taper(a, dm); const rg = m.sp === 3 && !m.al; if (rg) { if (tick - (a.rgT ?? -999) > 90) { a.rgT = tick; a.rgAll = rageHurt(d, a); } dm = m.cine ? Math.min(d.hp - 1, Math.round(a.rgAll * .13)) : Math.round(a.rgAll / 5); }
  if (!G.demo) { const S = G.stats || (G.stats = { best: 0, strings: 0, sig: 0, perfect: 0, thrown: 0, blocks: 0, taken: 0 }); if (a.side === G.me) { S.best = Math.max(S.best, a.combo); if (m.call) { S.strings++; if (m.sig) S.sig++; if (m.perfect) S.perfect++; } } else S.taken = Math.max(S.taken, a.combo); } trialCheck(a, m);
  if (G.level < 0 && a.side === G.me) G.fd = { nm: a.nm, s: isShot ? null : m.s, dm, how: 'HIT', t: tick, combo: a.combo, total: a.comboDmg + dm };
  d.hp = Math.max(0, d.hp - dm); a.comboDmg += dm; a.comboT = 70; a.meter = Math.min(METER, a.meter + (m.sp > 1 ? 0 : 3 + (m.lv || 0) * 2.5)); d.meter = Math.min(METER, d.meter + 3);
  const wind = counter && d.ground && !m.kd && !m.up && !m.cine && !(m.kdLast && last) && !(m.sp > 1); if (counter) pop(wind ? 'COUNTER! WINDED!' : 'COUNTER!', '#ffd23f', a.side);
  if (m.stun && m.call && d.hp > dm) { G.freeHit = { by: a, t: tick }; parts.push({ k: 'stamp', x: d.x, y: FLOOR - 190, vx: 0, vy: -.3, g: 0, l: 40, m: 40, r: 0, t: 'FREE HIT!', a: -.08 }); }
  const lv = m.lv || 0; Snd.play(['hitL', 'hitM', 'hitH'][lv]); if (lv || MX.random() < .4) Snd.play('o' + d.C.v);
  if (d.side === G.me || lv === 2) buzz(d.side === G.me ? 18 + lv * 14 : 14);
  const big = (!!m.call && !m.up) || m.sp > 1 || (a.combo >= 4 && !!(m.kd || m.stun) && !m.up); G.hitstop = (big ? 14 : m.up && a.combo > 1 ? 9 : Math.max(3, [3, 5, 7][lv] - (a.combo > 2 ? 1 : 0) - (a.combo > 5 ? 1 : 0))) + (counter ? 3 : 0); G.shake = big ? 8 : [2, 3, 5][lv]; if (big) G.kick = Math.max(G.kick || 0, .12); d.flash = 4; for (const q of F) q.jolt0 = 0; d.jolt0 = G.hitstop; spark(px, py, a.id === 'ricky' && m.sp ? 4 : 1, lv, a.face);
  d.face = -a.face || 1;
  if (lv === 2 || counter) { if (!m.ew) ring(px, py, counter ? '#ff5a3c' : a.C.col); shards(px, py, a.face, counter ? '#ff5a3c' : a.C.col, 9); G.kick = counter ? .16 : .08; if (d.ground) dust(d.x, 7); }
  if (m.pm) { if (m.pm[0]) pop(m.pm[0], a.C.col, a.side); Snd.play('clack'); parts.push({ k: 'stamp', x: px + a.face * 6, y: py - 12, vx: 0, vy: 0, g: 0, l: 30, m: 30, r: 0, t: m.pm[1], a: a.face * -.2 }); }
  if (m.item) { // the item does its job, bounces off and makes a mess
    const I = ITEMS[m.item]; Snd.play(I.s); if (a.combo < 3) pop(I.l, a.C.col, a.side); a.itemGone = 1; parts.push({ k: 'item', x: px, y: py - 8, vx: -a.face * rnd(2.4, 4.6), vy: -rnd(7.5, 10), g: .36, l: 52, m: 52, rt: 0, rv: a.face * rnd(.16, .3), it: m.item, f: a.face });
    for (let i = 0; i < 14; i++) parts.push({ k: 'cof', x: px, y: py, vx: a.face * rnd(-2, 7), vy: rnd(-6, 1), g: .26, l: rnd(18, 34), m: 34, r: rnd(1.6, 3.6), c: I.c[i % 3] }); if (m.item === "camera") G.white = Math.max(G.white, 4);
  }
  if (a.id === 'terry' && !isShot && electric(a)) shock(d, px, py, a.face, m.volt ? m.best ? 3 : 2 : lv === 2 ? 1 : 0);
  if (a.id === 'dan' && !m.al && (m.live || (isShot && m.sp))) { shock(d, px, py, a.face, m.wire ? 2 : 1); }
  if (a.id === 'allan' && m.hv) shock(d, px, py, a.face, m.hv); if (m.shin) { pop(m.call, a.C.col, a.side); Snd.play('clack'); }
  if (a.id === 'vince' || a.id === 'shin') { const st = a.id === 'vince' ? m.sled ? 'PERSONAL BEST' : m.puff ? 'BLINK!' : m.curl ? '+1 REP' : isShot && !m.al ? m.steak ? 'SIZZLE' : 'BLURRY' : null : m.train ? 'ON TIME' : m.powerup ? 'LEVEL UP' : isShot && !m.al ? m.haul ? 'AUTONOMOUS' : m.bagged ? 'OVERSIZE' : 'SENT' : null;
    if (m.sled || m.curl || m.haul || m.train) Snd.play('clang'); if (m.train || m.haul) Snd.play('slam'); if (m.puff) { Snd.play('puff'); for (let i = 0; i < 9; i++) parts.push({ k: 'vp', x: px, y: py - 20, vx: a.face * rnd(1, 7), vy: rnd(-2.4, 2), g: 0, l: 26, m: 26, r: rnd(5, 11), dr: .92 }); } if (isShot && !m.al && !m.haul) Snd.play(m.steak ? 'steam' : m.bagged ? 'slam' : 'clack');
    if (m.haul) { G.shake = Math.max(G.shake, 7); for (let i = 0; i < 12; i++) parts.push({ k: 'dot', x: px, y: py - 20, vx: a.face * rnd(-2, 6), vy: -rnd(2, 8), g: .36, l: rnd(26, 46), m: 46, r: rnd(2, 5), c: ['#7a5a44', '#a8805e', '#4a3020'][i % 3] }); } if (isShot && !m.al && a.id === 'shin' && !m.haul && !m.bagged) papers(px, py, a.face, 7); if (m.powerup) for (let i = 0; i < 8; i++) parts.push({ k: 'bolt', x: px, y: py, a: i * .78, l: 13, m: 13, r: 50 + i % 3 * 20, c: i % 2 ? '#ffffff' : '#9db0ff', s: i * 9 });
    if (st) parts.push({ k: 'stamp', x: px + a.face * 6, y: py - 14, vx: 0, vy: 0, g: 0, l: 32, m: 32, r: 0, t: st, a: a.face * -.2 }); }
  if (a.id === 'energex') { const st = m.lock ? 'LOCKED OUT' : m.fence ? 'NO ENTRY' : isShot && !m.al ? m.sp === 2 ? m.kd ? 'FAILED!' : null : 'DEFECT' : m.lunge ? 'NON-COMPLIANT' : null; if (isShot && !m.al) { Snd.play('clack'); papers(px, py, a.face, m.sp === 2 ? 4 : 10); } if (m.stick) shock(d, px, py, a.face, 2); if (m.lock || m.fence) Snd.play('clang'); if (st) parts.push({ k: 'stamp', x: px + a.face * 6, y: py - 14, vx: 0, vy: 0, g: 0, l: 32, m: 32, r: 0, t: st, a: a.face * -.2 }); }
  if (m.pack) { Snd.play('slam'); G.shake = Math.max(G.shake, 10); shock(d, px, py, a.face, 2); } if (m.tower) shock(d, px, py, a.face, 1); if (m.drum) { Snd.play('clang'); G.shake = Math.max(G.shake, 6); } if (isShot && a.id === 'arbess' && !m.al) { if (m.ream) { Snd.play('clang'); papers(px, py, a.face, 16); } else if (!m.cine) shock(d, px, py, a.face, 1); }
  if (m.axe) { Snd.play('axe'); G.shake = Math.max(G.shake, 12); }
  if (a.id === 'terry' && m.devil) { d.zap = 10; Snd.play('zap'); shards(px, py, a.face, '#d9a4ff', 8); }
  if (a.id === 'terry' && m.laser) { d.zap = 16; Snd.play('zap'); shards(px, py, a.face, '#8fe0ff', 7); }
  if (m.spin) { const R = a.id === 'ricky'; if (!R) Snd.play('clang'); else Snd.play('puff'); for (let i = 0; i < (R ? 14 : 9); i++) parts.push(R ? { k: 'cof', x: px, y: py, vx: a.face * rnd(-2, 5), vy: rnd(-4, 1.5), g: .05, dr: .95, l: rnd(30, 55), m: 55, r: rnd(2, 4), c: i % 3 ? '#ffffff' : '#cfd8ee' } : { k: 'dot', x: px, y: py, vx: a.face * rnd(-2, 7), vy: rnd(-6, 1), g: .25, l: rnd(16, 30), m: 30, r: 2.4, c: i % 2 ? '#ffe48a' : '#e0ad3c' }); }
  if (counter) for (let i = 0; i < 3; i++) parts.push({ k: 'bolt', x: px, y: py, a: rnd(0, 6.28), l: 13, m: 13, r: rnd(50, 95), c: i ? '#ffd23f' : '#ff5a3c', s: rnd(0, 99) });
  if (isShot && !m.al && !m.lob && a.id === 'james' && m.sp < 3) { Snd.play('splash'); for (let i = 0; i < 22; i++) parts.push({ k: 'cof', x: px, y: py, vx: a.face * rnd(-2, 7), vy: rnd(-6, 1), g: .26, l: rnd(20, 38), m: 38, r: rnd(2, 5), c: ['#7a4a1e', '#a86a2c', '#e0a04a', '#fffaf0'][i % 4] }); }
  if (isShot && !m.al && !m.lob && a.id === 'clem') { if (m.chook) { Snd.play('chook'); Snd.play('puff'); feathers(px, py, a.face, 16); parts.push({ k: 'chookrun', x: px, y: FLOOR - 26, vx: -a.face * 1.5, vy: 0, g: 0, l: 150, m: 150, d: -a.face }); } else if (m.word) { Snd.play('hitM'); G.shake = Math.max(G.shake, 6); shards(px, py, a.face, '#ffd23f', 7); } else if (m.bag) { Snd.play('splash'); noodle(px, py, a.face); } else if (m.pk) { Snd.play('pock'); pball(px, py, a.face); } else { Snd.play('clang'); shards(px, py, a.face, '#d5dbe8', 10); } }
  if (isShot && !m.al && !m.lob && a.id === 'song') { Snd.play('glitch'); for (let i = 0; i < 4; i++) parts.push({ k: 'bolt', x: px, y: py, a: rnd(0, 6.28), l: 14, m: 14, r: rnd(40, 78), c: i % 2 ? '#ffd23f' : '#58c8ff', s: rnd(0, 99) }); }
  if (isShot && a.id === 'terry' && m.sp === 3) filling(px, py, a.face, 10);
  if (isShot && !m.al && !m.lob) { boom(px, py, a, 1); if (a.id === 'terry' && m.sp < 3) { parts.at(-2).k === 'boom' && (parts.at(-2).gold = 1); parts.at(-1).c = '#ffd23f'; Snd.play('clang'); shards(px, py, a.face, '#ffd23f', 8); } }
  if (d.hp > 0 && (lv === 2 || a.combo >= 3) && a.combo < 2 && MX.random() < .5) MX.random() < .5 ? quip(a, 'hit', 80, false) : quip(d, 'hurt', 80, false); // talk waits until the combo is over
  if (d.hp <= 0) { if (m.sp) G.fin = { by: a, l: 100 }; return ko(a, d, lv), true; }
  if (m.cine) { cine(a, d, m.cine === 'chain' && d.y > 24 ? 'airchain' : m.cine); if (rg) { G.cine.left = a.rgAll - dm; G.cine.per = G.cine.left / RW[m.cine]; } return true; }
  if (lying) { d.otg = (d.otg || 0) + 1; d.set('kd'); d.y = 2; d.vy = 3.6; d.vx = a.face * 2; d.juggle = 9; dust(d.x, 8); pop('GROUND HIT', a.C.col, a.side); return true; }
  if (juggling || !d.ground || m.kd || (m.kdLast && last)) { d.set('kd'); d.y = Math.max(d.y, 2); d.vy = juggling && !m.kd ? (m.sp ? 4.6 : 5.6) * clamp(1 - (d.y - 60) / 90, .2, 1) : (m.vy || 6) * (juggling && !(m.sp > 1) ? clamp(1 - (d.y - 50) / 110, .45, 1) : 1); d.air = air_(m, a, d); if (m.bounce) d.bnc = 1; d.vx = a.face * (m.vx || 3); if (m.ew) { if (a.ew > 2) { d.juggle = 9; d.away = 1; if (Math.abs(d.x - a.x) < 200 && (d.x < 150 || d.x > STAGE_W - 150)) a.shove = 16; } } }
  else if (m.up) { d.set('kd', { air: 'air' }); d.y = 2; d.vy = 10.2; d.vx = a.face * 1; d.juggle = 0; if (m.launch) pop(m.launch.toUpperCase() + '!', a.C.col, a.side); Snd.play('rise'); for (let i = 0; i < 6; i++) parts.push({ k: 'du', x: d.x + rnd(-20, 20), y: FLOOR, vx: rnd(-2, 2), vy: -rnd(1, 4), g: 0, l: 20, m: 20, r: rnd(3, 7) }); }
  else { const cr = d.crouch; if ((m.back || m.wire) && hs > 16) { d.elec = hs + 4; Snd.play('buzz'); } d.set('hit', { stun: wind ? 48 : hs, hitAt0: tick, how: m.clutch ? 'lgc' : wind || (m.puff && hs > 16) ? 'wnd' : cr ? 'chh' : m.low || (py < FLOOR - 40 && py > FLOOR - 92) ? 'hl' : 'hh' }); d.vx = a.face * (wind ? 1.6 : m.push || 3.2 + lv); if (wind) { Snd.play('o' + d.C.v); Snd.play('puff'); G.hitstop += 4; for (let i = 0; i < 7; i++) parts.push({ k: 'vp', x: d.x + d.face * 26, y: FLOOR - 118, vx: d.face * rnd(1, 3.6), vy: rnd(-1.4, .8), g: 0, l: 22, m: 22, r: rnd(4, 8), dr: .93 }); } }
  if (solo) { d.juggle = 9; d.away = 1; d.otg = 2; a.combo = 0; a.comboT = 0; a.hitN = 9; }
  if (m.clear) { d.juggle = 9; d.away = 1; d.otg = 2; } if (m.clutch && d.st === 'hit') { Snd.play('o' + d.C.v); if (d.bub == null) d.bub = { t: 'MY SHIN!', l: 34, m: 34 }; }
  if (d.x < 40 || d.x > STAGE_W - 40) a.vx = -a.face * (2 + lv * 1.2);
  return true;
}
// ---------- Terry's electricity ----------
const VOLT = ['#ffffff', '#8fe0ff', '#58c8ff'];
const stare = f => { const o = f.foe, h = hurt(o), d = (o.x - f.x) * f.face, far = Math.max(24, (f.t - f.mv.s) * 52); return d > 0 && h[3] > 118 && h[2] < 150 && !['down', 'getup', 'ko'].includes(o.st) ? Math.min(far, d - 8) : far; };
const DEVC = ['#ffffff', '#d9a4ff', '#a457e8'], beams = f => f.st === 'atk' && f.mv && (f.mv.laser || f.mv.devil);
function morph(f, on) { f.L = LOOK[on ? 'devil' : 'terry']; f.dv = on ? 1 : 0; Snd.play(on ? 'devil' : 'puff'); f.surge = on ? 0 : 40; if (!on) Snd.play('zap'); for (let i = 0; i < 12; i++) parts.push({ k: 'vp', x: f.x + rnd(-26, 26), y: FLOOR - f.y - rnd(20, 150), vx: rnd(-2.4, 2.4), vy: -rnd(.2, 1.8), g: 0, l: 22, m: 22, r: rnd(7, 14), dr: .94 }); shards(f.x, FLOOR - f.y - 100, 1, '#a457e8', 7); shards(f.x, FLOOR - f.y - 100, -1, '#a457e8', 7); ring(f.x, FLOOR - f.y - 90, '#a457e8'); }
const laserX = f => { if (f.mv.far) return 246 + 480 * clamp((f.t - f.mv.s - 7) / 30, 0, 1) ** 1.3; if (f.mv.devil) return 44 + 184 * clamp((f.t - f.mv.s) / (f.mv.a - 5), 0, 1); const u = clamp((f.t - f.mv.s) / (f.mv.a - 6), 0, 1); return 74 + 270 * u * u * (3 - 2 * u); }; // how far along the ground the beams have swept
const electric = f => f.id === 'terry' && f.st === 'atk' && f.mv && f.mv.volt;
function shock(d, x, y, dir, n) { // n: 0 jab to 3 perfect uppercut
  d.zap = 12 + n * 9; Snd.play(n > 1 ? 'volt' : 'zap'); G.shake = Math.max(G.shake, 3 + n * 3); if (n > 2) G.white = Math.max(G.white, 2); if (n > 2) { G.hitstop += 4; ring(x, y, '#ffffff'); }
  for (let i = 0; i < 2 + n; i++) parts.push({ k: 'bolt', x, y, a: rnd(0, 6.28), l: 9 + n * 2, m: 9 + n * 2, r: rnd(24, 38 + n * 9), c: VOLT[i % 3], s: rnd(0, 99) }); shards(x, y, dir, '#8fe0ff', 5 + n * 4);
}
function ko(a, d, lv) {
  d.set('kd', { dead: 1 }); d.y = Math.max(d.y, 2); d.vy = 8; d.vx = a.face * 4.4; d.juggle = 9; G.perf = a.hp >= a.C.hp; G.phase = 'ko'; G.pt = 0; G.hitstop = 26; G.shake = 12; G.white = 10; Snd.play('ko'); Snd.play('d' + d.C.v);
  banner('K.O.', '#ffd23f', 120, 2); { const g0 = G; setTimeout(() => { if (G === g0 && G.phase === 'ko') Snd.say('K, O!', 1); }, 1150); } // after the cry has had its moment
}
const BEAT = 52; // the punch hangs, the screen goes black, the title drops, then the film starts
function cine(a, d, kind) {
  a.mvWas = a.mv; const y0 = d.y; a.set('cine', { lead: 1 }); d.set('cine', { lead: 0 }); d.hitAt = 0; const lg = a.mvWas && a.mvWas.lunge; G.cine = { a, d, k: kind, t: 0, y0, ...(lg ? { beat: BEAT, hit: a.mvWas.k[1], film: 1, pre: kind === 'cruise' ? 40 : 0 } : {}) }; a.vx = d.vx = 0; a.y = d.y = 0; shots = []; Snd.play('V' + a.C.v); a.tap = null; a.hold = 0;
}
// shared pieces of the scripted supers
function crack(c, dm, lv, x = 14, y = 105) { const { a, d, t } = c, dir = a.face; if (c.per) { dm = Math.min(c.left, Math.round(dm * c.per)); c.left -= dm; } else dm = taper(a, dm); d.hp = Math.max(1, d.hp - dm); a.combo++; a.comboDmg += dm; a.comboT = 90; d.flash = 4; d.hitAt = t; d.hitN2 = (d.hitN2 || 0) + 1; G.shake = 4 + lv * 5; G.kick = .1 + lv * .1; G.hitstop = 3 + lv * 3; Snd.play(['hitL', 'hitM', 'hitH'][lv]); spark(d.x - dir * x, FLOOR - y, 1, lv, dir); shards(d.x, FLOOR - y, dir, a.C.col, 6 + lv * 6); }
function launch(c, vy, vx) { const { a, d } = c; d.x = clamp(d.x, 40, STAGE_W - 40); if (c.left > 0) { d.hp = Math.max(1, d.hp - c.left); a.comboDmg += c.left; c.left = 0; } if (d.hp <= 1) { d.hp = 0; const ra = c.film; G.cine = null; a.set('idle'); if (ra) { d.set('kd', { dead: 1 }); G.end = { a, d, t: c.k === 'plane' ? END.stare - 1 : 0, t0: tick }; if (c.k === 'plane') d.flown = 1; for (const f of F) f.bub = f.tap = null; if (a.L === LOOK.arbrage) a.L = LOOK.arbess; G.ban = null; G.fin = null; return; } G.fin = { by: a, l: 120 }; ko(a, d, 2); return; } d.set('kd'); d.y = 4; d.vy = vy; d.vx = a.face * vx; d.juggle = 9; d.away = 0; c.up = c.t; }
function cafe() { // Terry: machine smashes, then a fresh coffee to the face
  const c = G.cine, { a, d } = c, t = ++c.t, dir = a.face; d.x += (clamp(d.x, 200, STAGE_W - 200) - d.x) * .2;
  if (t < 172) a.x += (d.x - dir * (t < 56 ? 70 : t < 124 ? 128 : 92) - a.x) * .22;
  if ([14, 32, 50].includes(t)) { crack(c, 46, t === 50 ? 2 : 1, 8, t === 50 ? 120 : 140); Snd.play('clang'); }
  if (t === 58) G.mach = { x: a.x + dir * 58, t: 0, f: dir, by: a }; if (t === 60) { Snd.play('fall'); dust(d.x - dir * 66, 6); }
  if (G.mach) { G.mach.t++; G.mach.x += (d.x - dir * 66 - G.mach.x) * .3; }
  if (t === 72) Snd.play('steam'); if (t > 72 && t < 112 && t % 2) parts.push({ k: 'vp', x: d.x - dir * 66 + rnd(-24, 24), y: FLOOR - 72, vx: rnd(-.5, .5), vy: -rnd(1, 2.4), g: 0, l: rnd(12, 24), m: 24, r: rnd(4, 9), dr: .98 });
  if (t === 114) { Snd.play('pick'); quip(a, 'hit', 40); a.bub.t = 'So goot man'; }
  if (t === 131) { Snd.play('splash'); Snd.play('v' + a.C.v); }
  if (t > 129 && t < 140) for (let i = 0; i < 6; i++) parts.push({ k: 'cof', x: a.x + dir * 66, y: FLOOR - 128 + rnd(-6, 6), vx: dir * rnd(4, 11), vy: rnd(-4.5, 1), g: .3, l: rnd(18, 34), m: 34, r: rnd(2.5, 6), c: ['#5f3a2a', '#8a5a34', '#c98d54', '#fff1dc'][i % 4] });
  if (t === 136) { crack(c, 175, 2, 6, 135); G.white = 6; boom(d.x, FLOOR - 130, a, 1.3); for (let i = 0; i < 12; i++) parts.push({ k: 'vp', x: d.x + rnd(-20, 20), y: FLOOR - rnd(90, 160), vx: rnd(-1.4, 1.4), vy: -rnd(.6, 2.6), g: 0, l: rnd(20, 36), m: 36, r: rnd(7, 14), dr: .97 }); }
  if (t === 141) { G.mach && (G.mach.gone = 1); launch(c, 10, 4.4); } if (t === 156 && G.cine) quip(a, 'big', 80);
  if (t >= 172 && G.cine) { a.set('idle'); G.cine = null; }
}
function filling(x, y, dir, n) { for (let i = 0; i < n; i++) parts.push({ k: 'fill', x: x + rnd(-6, 6), y: y + rnd(-8, 8), vx: dir * rnd(-2.5, 7.5), vy: -rnd(1.5, 8.5), g: .3, l: rnd(38, 62), m: 62, rt: rnd(0, 6), rv: rnd(-.3, .3), n: (i + (MX.random() * 7 | 0)) % 7, s: rnd(.8, 1.25) }); }
const BUNS = [[9, 24, 'bn1', 120], [20, 24, 'bn2', 88], [31, 26, 'bn1', 128], [42, 28, 'bn3', 148], [53, 28, 'bn1', 118], [64, 30, 'bn2', 92]];
function banh() { // the rush is hit 1, six swings of the same banh mi, then it bursts over their head for hit 8
  const c = G.cine, { a, d } = c, t = ++c.t, dir = a.face; d.x += (clamp(d.x, 210, STAGE_W - 210) - d.x) * .2; a.x += (d.x - dir * (t < 72 ? 88 : t < 96 ? 112 : 82) - a.x) * .28;
  if (t === 1) filling(d.x - dir * 10, FLOOR - 110, dir, 8);
  const q = BUNS.find(q => q[0] === t); if (q) { crack(c, q[1], 1, 8, q[3]); Snd.play('crunch'); filling(d.x - dir * 8, FLOOR - q[3], dir, 9 + (t / 11 | 0)); } if (BUNS.some(q => q[0] === t + 3)) Snd.play('whiffH');
  if (t === 76) Snd.play('charge'); if (t > 76 && t < 98 && t % 2) parts.push({ k: 'in', x: a.x + rnd(-110, 110), y: FLOOR - rnd(60, 270), tx: a.x, ty: FLOOR - 205, l: 14, m: 14, c: '#ffd23f' });
  if (t === 104) { crack(c, 214, 2, 2, 140); G.white = 9; G.shake = 16; Snd.play('crunch'); Snd.play('splash'); Snd.play('VT'); boom(d.x, FLOOR - 140, a, 1.5); parts.at(-2).gold = 1; filling(d.x, FLOOR - 145, dir, 26); filling(d.x, FLOOR - 145, -dir, 14); }
  if (t === 108) launch(c, 11.5, 5); if (t === 122 && G.cine) quip(a, 'big', 90);
  if (t >= 148 && G.cine) { a.set('idle'); G.cine = null; }
}
// Allan is a real partner, not a cutscene: he lands, finds the opponent, turns round if he has to, runs in and swings,
// while Ricky is free to attack at the same time. Every hit from either of them feeds the same combo.
const SWING = [
  { w: 'lp0', p: 'lp1', s: 8, e: 13, d: 40 }, { w: 'lp0', p: 'lp1', s: 8, e: 13, d: 40 }, { w: 'pre', p: 'lp2', s: 8, e: 14, d: 44 }, { w: 'lp0', p: 'lp1', s: 8, e: 13, d: 40 },
  { w: 'pre', p: 'lp2', s: 8, e: 15, d: 50 }, { w: 'lp3', p: 'lp4', s: 14, e: 30, d: 200, last: 1 }];
const SWING_DAN = [ // eight hits, swapping between orange conduit and the inverter
  { w: 'lp0', p: 'lp1', s: 8, e: 12, d: 36, it: 'conduit' }, { w: 'lp0', p: 'lp1', s: 7, e: 12, d: 36, it: 'conduit' }, { w: 'lp3', p: 'lp4', s: 9, e: 14, d: 40, it: 'inverter' }, { w: 'pre', p: 'lp2', s: 8, e: 12, d: 40, it: 'conduit' },
  { w: 'lp0', p: 'lp1', s: 7, e: 12, d: 42, it: 'conduit' }, { w: 'lp0', p: 'lp1', s: 9, e: 14, d: 48, it: 'inverter' }, { w: 'pre', p: 'lp2', s: 7, e: 13, d: 50, it: 'conduit' }, { w: 'lp3', p: 'lp4', s: 16, e: 32, d: 210, it: 'inverter', last: 1 }];
const SWING_SERG = [ // Sergie: screwdriver in, loose wires round the ears, repeat
  { w: 'mp0', p: 'mp', s: 7, e: 11, d: 36, it: 'driver' }, { w: 'lp0', p: 'lp1', s: 7, e: 12, d: 36, it: 'wires' }, { w: 'mp0', p: 'mp', s: 7, e: 11, d: 40, it: 'driver' }, { w: 'pre', p: 'lp2', s: 8, e: 12, d: 40, it: 'wires' },
  { w: 'hp0', p: 'hp', s: 8, e: 12, d: 42, it: 'driver' }, { w: 'lp0', p: 'lp1', s: 7, e: 12, d: 48, it: 'wires' }, { w: 'pre', p: 'lp2', s: 7, e: 13, d: 50, it: 'driver' }, { w: 'lp3', p: 'lp4', s: 16, e: 32, d: 210, it: 'wires', last: 1 }];
const HELP = { ricky: ['allan', SWING], arbess: ['dan', SWING_DAN], dan: ['sergie', SWING_SERG] };
const skyBolt = x => { parts.push({ k: 'sky', x, y: 0, l: 16, m: 16, s: rnd(0, 99) }); Snd.play('thunder'); G.white = Math.max(G.white, 5); G.shake = Math.max(G.shake, 11); ring(x, FLOOR - 10, '#ffffff'); shards(x, FLOOR - 40, 1, '#8fe0ff', 9); shards(x, FLOOR - 40, -1, '#ffe48a', 9); };
function alHit(A, d, last) {
  const f = A.by, o = f.foe, face = f.face, vx = f.vx; f.face = A.face;
  const ok = overlap(A.x, A.face, [-26, 104, 10, 175], o) && strike(f, o, { shot: 1, al: 1, sp: 2, d, hs: 27, bs: 15, lv: last ? 2 : 1, chip: 1, push: 1.4, ...(last ? { kd: 1, vx: 4.6, vy: 10 } : {}) }, o.x - A.face * 10, FLOOR - o.y - (last ? 130 : 118), true);
  f.face = face; f.vx = vx; return ok;
}
const DEALS = [[9, '10%', 14, 'sl1', 24, 118], [20, '30%', 20, 'sl2', 8, 92], [31, '50%', 28, 'sl1', 14, 142], [42, '70%', 36, 'sl2', -2, 70], [53, '90%', 48, 'sl1', 2, 116]];
function cheap() { // Ricky: the rush is hit 1, five ever-bigger discounts, a clearance uppercut, then a bulk-buy pallet for hit 8
  const c = G.cine, { a, d } = c, t = ++c.t, dir = a.face; c.tags = c.tags || []; d.x += (clamp(d.x, 210, STAGE_W - 210) - d.x) * .2;
  if (t < 118) a.x += (d.x - dir * (t < 72 ? 72 : 150) - a.x) * (t < 72 ? .32 : .16);
  const i = DEALS.findIndex(q => q[0] === t);
  if (i >= 0) { const [, txt, dm, , ox, oy] = DEALS[i]; crack(c, dm, i > 3 ? 2 : 1, 10, oy); Snd.play('kaching'); c.tags.push({ txt, ox: -dir * ox, oy, a: rnd(-.35, .35), t: 0 }); pops = pops.filter(p => p.side !== a.side); pops.push({ txt: txt + ' OFF!', col: '#ffd23f', side: a.side, l: 34 }); }
  for (const g of c.tags) g.t++;
  if (t === 66) { crack(c, 34, 2, 6, 140); Snd.play('rise'); pop('CLEARANCE!', '#ff7a3c', a.side); }
  if (t === 78 || t === 97) Snd.play('beeps'); if (t === 84) Snd.play('v' + a.C.v);
  if (t >= 94 && t < 118) { const k = (t - 94) / 24; c.pal = 150 + 190 * (1 - k ** 2.4); } if (t === 104) Snd.play('drop');
  if (t === 118) {
    c.pal = null; crack(c, 204, 2, 0, 130); G.white = 9; G.shake = 18; G.hitstop = 14; Snd.play('crash'); Snd.play('V' + a.C.v); boom(d.x, FLOOR - 100, a, 1.7); ring(d.x, FLOOR - 20, '#ffd23f'); dust(d.x, 20);
    for (let k = 0; k < 9; k++) parts.push({ k: 'box', x: d.x + rnd(-50, 50), y: FLOOR - rnd(80, 190), vx: rnd(-6, 6), vy: -rnd(3, 9), g: .42, l: rnd(44, 62), m: 62, rt: rnd(0, 6), rv: rnd(-.2, .2), c: [CARTON, TUBS, REDS][k % 3], w: rnd(22, 36) });
    for (let k = 0; k < 6; k++) parts.push({ k: 'plank', x: d.x + rnd(-50, 50), y: FLOOR - rnd(20, 90), vx: rnd(-7, 7), vy: -rnd(3, 8), g: .42, l: rnd(36, 54), m: 54, rt: rnd(0, 6), rv: rnd(-.3, .3) });
    for (const g of c.tags) parts.push({ k: 'tag', x: d.x + g.ox, y: FLOOR - g.oy, vx: rnd(-4, 4), vy: -rnd(2, 6), g: .22, l: 58, m: 58, rt: g.a, rv: rnd(-.15, .15), s: g.txt }); c.tags = [];
  }
  if (t === 122) launch(c, 11.5, 4.6);
  if (t === 134 && G.cine) { a.bub = { t: 'REAL DIRT CHEAP!', l: 90, m: 90, shout: 1 }; a.quipAt = tick; Snd.say('Real dirt cheap!'); }
  if (t >= 162 && G.cine) { a.set('idle'); G.cine = null; }
}
// ---------- James's super: a chain of throws, called out like a drill ----------
const THR = [8, 34, 60, 86], HUP = ['ONE!', 'TWO!', 'THREE!', 'FOUR!'];
function flung(p, r, dy, u = 1) { const q = lerpPose(PO[p], PO[p], 0); q.r = r; q.dy = dy; q.hfx += MX.sin(tick * .7) * 6; q.hnx -= MX.sin(tick * .7) * 6; return q; }
function drill() {
  const c = G.cine, { a, d } = c, t = ++c.t; if (t < 122) a.x += (clamp(a.x, 170, STAGE_W - 170) - a.x) * .2; const n = THR.findLastIndex(q => t >= q);
  if (t < THR[0]) { d.x += (a.x + a.face * 46 - d.x) * .35; c.vp = null; }
  else if (t < 112) { // over the top, into the floor, turn round, pick him up, go again
    const q = t - THR[n]; if (q === 0) { d.face = -a.face; Snd.play('v' + a.C.v); } const u = clamp(q / 14, 0, 1), e = u * u * (3 - 2 * u);
    if (q <= 14) { d.x = a.x + a.face * 50 * MX.cos(Math.PI * e); d.y = MX.sin(Math.PI * e) * 112; c.vp = flung('air', -(1.53 + Math.PI * 2) * e, 62 * e); if (q === 4) Snd.play('whiffH'); }
    if (q === 14) { crack(c, 36, 1, 0, 30); Snd.play('fall'); Snd.play('slam'); G.shake = 11; dust(d.x, 12); ring(d.x, FLOOR - 6, a.C.col); pops = pops.filter(p => p.side !== a.side); pops.push({ txt: HUP[n], col: '#e4f58a', side: a.side, l: 30 }); buzz(16); }
    if (q > 14) { d.y = Math.max(0, MX.sin((q - 14) / 6 * Math.PI) * 16 * (q < 20 ? 1 : 0)); c.vp = flung('dn', PO.dn.r, 62); if (q === 17) { a.face = -a.face; a.turn = 7; } if (q > 20) { const k = (q - 20) / 6; d.face = -a.face; d.x = a.x + a.face * (50 - 4 * k); c.vp = lerpPose(PO.dn, PO.hh, clamp(k, 0, 1)); } }
  } else if (t < 162) { // up on the shoulders for the helicopter
    const u = clamp((t - 112) / 10, 0, 1); if (t === 112) { d.face = -a.face; Snd.play('VJ'); } d.x += (a.x - d.x) * .4; d.y = 96 * ease(u); const s = (t - 122) * .36; c.vp = flung('air', -1.53 * u, 0); if (t > 122) c.vp.tw = s;
    if (t > 122) { if (t % 3 === 0) parts.push({ k: 'swirl', x: a.x, y: FLOOR - 176, a: s, r: 104, l: 12, m: 12, c: a.C.col }); if (t % 9 === 0) Snd.play('whiffH'); } if ([132, 143, 154].includes(t)) { crack(c, 13, 0, 0, 178); G.hitstop = 0; }
  } else if (t < 196) { // straight up. Time for a salute
    if (t === 163) { Snd.play('zoomup'); Snd.play('v' + a.C.v); dust(a.x, 8); } if (t === 170) { a.bub = { t: 'ATTENTION!', l: 26, m: 26, shout: 1 }; Snd.say('Attention!'); } const u = clamp((t - 162) / 32, 0, 1); d.x = a.x + a.face * 30 * u; d.y = 96 + MX.sin(u * Math.PI) * 280 + 14 * u; c.vp = flung('air', -1.53 - u * Math.PI * 4, 0); if (t === 182) Snd.play('drop');
  } else if (t < 202) { const u = (t - 196) / 5; d.x = a.x + a.face * (30 + 26 * u); d.y = 110 * (1 - u * u); c.vp = flung('air', -1.53, 62 * u); if (t === 196) Snd.play('whiffH'); }
  if (t === 201) { d.y = 0; crack(c, 174, 2, 0, 30); G.white = 8; G.shake = 19; G.hitstop = 14; Snd.play('bomb'); Snd.play('slam'); Snd.play('VJ'); boom(d.x, FLOOR - 40, a, 1.7); dust(d.x, 22); ring(d.x, FLOOR - 8, '#ffffff'); for (let i = 0; i < 12; i++) parts.push({ k: 'box', x: d.x, y: FLOOR - 4, vx: rnd(-7, 7), vy: -rnd(3, 9), g: .4, l: 40, m: 40, rt: rnd(0, 6), rv: rnd(-.3, .3), c: ['#cbb3a8', '#a98f88', '#8d9099'], w: rnd(5, 11) }); }
  if (t === 206) { c.vp = null; launch(c, 8, 4.4); } if (t === 222 && G.cine) { a.bub = { t: 'DISMISSED!', l: 70, m: 70, shout: 1 }; a.quipAt = tick; Snd.say('Dismissed!'); }
  if (t >= 250 && G.cine) { a.set('idle'); G.cine = null; }
}
// ---------- Allan's super: the leopard head goes on and the isolation procedure comes out ----------
// three throws, each called like a switching step, then up on the shoulders and down for the last one. Caught in the air it's one big slam worth the same
const CHT = [12, 40, 68], CHC = ['ISOLATE!', 'EARTH!', 'TEST!'], CHD = [34, 38, 42], CHF = 170;
function chain() {
  const c = G.cine, { a, d } = c, t = ++c.t; if (t < 150) a.x += (clamp(a.x, 180, STAGE_W - 180) - a.x) * .2; const n = CHT.findLastIndex(q => t >= q);
  if (t === 2) { a.bub = { t: 'GOT YOU!', l: 24, m: 24, shout: 1 }; Snd.play('clang'); }
  if (t < CHT[0]) { d.x += (a.x + a.face * 56 - d.x) * .35; c.vp = lerpPose(PO.hh, PO.hh, 0); }
  else if (t < 96) { // over the top and into the floor, three ways
    const q = t - CHT[n], H = [104, 70, 150][n], spin = n === 1; if (q === 0) { d.face = -a.face; Snd.play('v' + a.C.v); } const u = clamp(q / 14, 0, 1), e = u * u * (3 - 2 * u);
    if (q <= 14) { d.x = a.x + a.face * 50 * MX.cos(Math.PI * e); d.y = MX.sin(Math.PI * e) * H; c.vp = flung('air', -(1.53 + Math.PI * (spin ? 4 : 2)) * e, 62 * e); if (spin) c.vp.tw = e * 6; if (q === 4) Snd.play('whiffH'); }
    if (q === 14) { crack(c, CHD[n], n === 2 ? 2 : 1, 0, 30); Snd.play('fall'); Snd.play('slam'); G.shake = 10 + n * 2; dust(d.x, 12); ring(d.x, FLOOR - 6, a.C.col); if (n === 1) shock(d, d.x, FLOOR - 30, a.face, 1); pops = pops.filter(p => p.side !== a.side); pops.push({ txt: CHC[n], col: '#ffd23f', side: a.side, l: 30 }); buzz(16); }
    if (q > 14) { d.y = Math.max(0, MX.sin((q - 14) / 6 * Math.PI) * 16 * (q < 20 ? 1 : 0)); c.vp = flung('dn', PO.dn.r, 62); if (q === 17) { a.face = -a.face; a.turn = 7; } if (q > 20) { const k = (q - 20) / 6; d.face = -a.face; d.x = a.x + a.face * (50 - 4 * k); c.vp = lerpPose(PO.dn, PO.hh, clamp(k, 0, 1)); } }
  } else if (t < 122) { // up over his head, held there
    const u = ease(clamp((t - 96) / 12, 0, 1)); if (t === 96) { d.face = -a.face; Snd.play('VJ'); a.bub = { t: 'ENERGISE!', l: 30, m: 30, shout: 1 }; Snd.say('Energise!'); } d.x += (a.x - d.x) * .4; d.y = 118 * u; c.vp = flung('air', -1.53 * u - Math.PI * u, 0); if (t > 108 && t % 4 === 0) parts.push({ k: 'bolt', x: a.x + rnd(-40, 40), y: FLOOR - rnd(140, 260), a: rnd(0, 6.28), l: 10, m: 10, r: rnd(30, 60), c: VOLT[t % 3], s: rnd(0, 99) });
  } else if (t < 140) { // jump and bring them down
    const u = (t - 122) / 18; if (t === 122) { Snd.play('jump'); dust(a.x, 10); } a.y = MX.sin(u * Math.PI) * 70; d.x = a.x + a.face * 20 * u; d.y = a.y + 118 * (1 - u * u); c.vp = flung('air', -Math.PI * 1.5, 0); if (t === 130) Snd.play('whiffH');
  }
  if (t === 140) { a.y = 0; d.y = 0; crack(c, CHF, 2, 0, 30); G.white = 8; G.shake = 20; G.hitstop = 14; Snd.play('bomb'); Snd.play('slam'); Snd.play('volt'); boom(d.x, FLOOR - 40, a, 1.7); dust(d.x, 22); ring(d.x, FLOOR - 8, '#ffffff'); ring(d.x, FLOOR - 8, '#58c8ff'); skyBolt(d.x); shock(d, d.x, FLOOR - 40, a.face, 3); }
  if (t === 145) { c.vp = null; launch(c, 8, 4.4); } if (t === 160 && G.cine) { a.bub = { t: 'ISOLATED AND EARTHED', l: 70, m: 70, shout: 1 }; a.quipAt = tick; }
  if (t >= 196 && G.cine) { a.set('idle'); G.cine = null; }
}
function airchain() { // caught mid-air: he goes up after them, turns them over and drives them down
  const c = G.cine, { a, d } = c, t = ++c.t, H = Math.max(60, Math.min(170, c.y0 || 90)); if (t < 80) a.x += (clamp(a.x, 160, STAGE_W - 160) - a.x) * .2;
  if (t === 1) { a.bub = { t: 'NOT IN MY YARD!', l: 30, m: 30, shout: 1 }; Snd.play('jump'); Snd.play('clang'); d.face = -a.face; }
  if (t < 14) { const u = ease(t / 14); a.y = H * u * .9; d.y = H + 10 * u; d.x += (a.x + a.face * 20 - d.x) * .4; c.vp = flung('air', -1.53 - Math.PI * u, 0); }
  else if (t < 34) { const u = (t - 14) / 20; if (t === 14) { Snd.play('whiffH'); Snd.play('v' + a.C.v); } a.y = H * .9 * (1 - u * u); d.y = a.y + 60 * (1 - u); d.x = a.x + a.face * 16; c.vp = flung('air', -Math.PI * 1.5 - u * Math.PI * 2, 0); c.vp.tw = u * 4; if (t % 3 === 0) parts.push({ k: 'swirl', x: a.x, y: FLOOR - a.y - 90, a: t * .4, r: 80, l: 10, m: 10, c: a.C.col }); }
  if (t === 34) { a.y = d.y = 0; crack(c, CHD.reduce((p, q) => p + q, 0) + CHF, 2, 0, 30); G.white = 9; G.shake = 21; G.hitstop = 15; Snd.play('bomb'); Snd.play('slam'); Snd.play('volt'); boom(d.x, FLOOR - 30, a, 1.8); dust(d.x, 24); ring(d.x, FLOOR - 8, '#ffffff'); skyBolt(d.x); shock(d, d.x, FLOOR - 40, a.face, 3); pops.push({ txt: 'GROUNDED!', col: '#ffd23f', side: a.side, l: 40 }); }
  if (t === 40) { c.vp = null; launch(c, 9, 4); } if (t === 56 && G.cine) { a.bub = { t: 'STAY DOWN', l: 60, m: 60, shout: 1 }; a.quipAt = tick; }
  if (t >= 90 && G.cine) { a.set('idle'); G.cine = null; }
}
// ---------- James's rage: his old silver 4WD turns up, he hops in, and nobody is safe ----------
const inCar = f => !!(G.car && G.car.by === f && G.car.drv);
function driveIn(f, m) { // the run-up: it rolls in from behind him, stops, he climbs in and floors it
  if (f.t === 2) { G.car = { by: f, x: f.x - f.face * 620, face: f.face, y: 0, r: 0, tw: 0, w: 0, drv: 0, pun: 0, v: 0, st: 'in' }; Snd.play('engine'); } const C = G.car; if (!C || C.by !== f || C.st === 'leave') return;
  if (f.t < 16) C.x += (f.x - f.face * 36 - C.x) * .26; if (f.t === 10) { Snd.play('skid'); dust(f.x, 8); } if (f.t === 16) { C.drv = 1; Snd.play('clang'); Snd.play('horn'); dust(f.x, 6); f.bub = { t: 'GET IN, WE\'RE GOING BUSH!', l: 40, m: 40, shout: 1 }; Snd.say("We're going bush!"); }
  if (f.t >= 16) { C.x = f.x - f.face * 36; if (f.t < m.s) { C.x += MX.sin(f.t * 2.4) * 1.6; if (f.t % 2) parts.push({ k: 'vp', x: C.x - f.face * 158, y: FLOOR - 26, vx: -f.face * rnd(1, 3), vy: -rnd(.2, 1), g: 0, l: 22, m: 22, r: rnd(5, 10), dr: .95 }); } }
  if (f.t === m.s) { Snd.play('engine'); Snd.play('skid'); } if (f.t >= m.s && f.t < m.s + m.a && f.t % 2 === 0) dust(C.x - f.face * 90, 2); if (f.t === m.s + m.a + 8) { C.drv = 0; C.st = 'leave'; Snd.play('clang'); dust(f.x, 6); }
}
function stepCar() {
  const C = G.car; if (!C) return; const f = C.by, px = C.px ?? C.x; if (C.st !== 'leave' && !(f.st === 'atk' && f.mv.drive) && !(G.cine && G.cine.k === 'cruise')) { C.st = 'leave'; C.drv = 0; C.y = C.r = C.tw = 0; }
  if (C.st === 'leave') { C.v = Math.min(15, C.v + .7); C.x += C.face * C.v; if (tick % 3 === 0) dust(C.x - C.face * 100, 1); if ((C.x - (C.face > 0 ? G.cam + W + 240 : G.cam - 240)) * C.face > 0) { G.car = null; return; } }
  C.w += (C.x - px) * C.face / 36; C.px = C.x;
}
// time, car centre past the victim, height, tilt, half-turns
const RIDE = [[0, -164, 0, 0, 0], [12, -164, 0, 0, 0], [24, -262, 0, .02, 0], [31, -158, 0, -.05, 0], [41, -270, 0, .03, 0], [47, -158, 0, -.05, 0], [57, -150, 0, 0, 0], [65, -66, 0, .05, 1], [75, -66, 0, -.04, 2], [85, -66, 0, .05, 3], [94, -80, 0, 0, 4], [101, -98, 0, 0, 4], [127, -98, 0, 0, 4], [144, -430, 0, .03, 4], [150, -440, 0, .05, 4], [160, -156, 0, -.12, 4], [172, -96, 0, -.02, 4], [230, -96, 0, 0, 4]];
const RAM = [[31, 24, 'crash'], [47, 26, 'crash'], [65, 26, 'skid'], [75, 26, 'skid'], [85, 28, 'skid'], [104, 22, 0], [112, 22, 0], [120, 26, 0], [160, 184, 'crash']], SLAPS = [104, 112, 120];
function cruise() { // the bull bar is hit 1: two rams, a donut with three tail swipes, three slaps out the window, one long run-up
  const c = G.cine, { a, d } = c, t = ++c.t, dir = a.face, C = G.car || (G.car = { by: a, x: a.x - dir * 36, face: dir, y: 0, r: 0, tw: 0, w: 0, drv: 1, pun: 0, v: 0, st: 'in' }); if (t < 160) { d.x += (clamp(d.x, dir > 0 ? 340 : 300, STAGE_W - (dir > 0 ? 300 : 340)) - d.x) * .1; if (t < 12) d.x += dir * 5; c.at = d.x; }
  let i = 1; while (i < RIDE.length - 1 && t > RIDE[i][0]) i++; const A = RIDE[i - 1], B = RIDE[i], u = clamp((t - A[0]) / (B[0] - A[0]), 0, 1), hit = RAM.some(q => q[0] === B[0]), e = hit && B[4] === A[4] ? u * u : ease(u), m = n => A[n] + (B[n] - A[n]) * e;
  if (C.st !== 'leave') { C.x = c.at + dir * m(1); C.y = m(2); C.r = m(3); C.tw = m(4); if (t < 178) C.drv = 1; } C.pun = Math.max(0, ...SLAPS.map(q => 1 - Math.abs(t - q) / 4)); a.x = clamp(t < 178 ? C.x + dir * 36 : a.x, 40, STAGE_W - 40);
  if ([14, 34, 128].includes(t)) Snd.play('engine'); if ([57, 70, 152].includes(t)) Snd.play('horn'); if (t > 56 && t < 96 && t % 2) dust(C.x + rnd(-90, 90), 2); if (t > 144 && t < 160) { dust(C.x - dir * 100, 2); if (t === 146) Snd.play('skid'); }
  if (SLAPS.includes(t + 3)) Snd.play('whiffH');
  const h = RAM.find(q => q[0] === t); if (h) { const last = t === 160; crack(c, h[1], last ? 2 : 1, 4, last ? 80 : h[2] ? 70 : 128); if (h[2]) Snd.play(h[2]); G.shake = last ? 19 : h[2] ? 9 : 5; if (h[2]) dust(d.x, last ? 20 : 6); if (last) { G.white = 8; G.hitstop = 14; Snd.play('bomb'); Snd.play('VJ'); boom(d.x, FLOOR - 80, a, 1.8); } }
  if (t === 163) launch(c, 13, 5.4); if (t === 178) { C.drv = 0; a.x = clamp(C.x + dir * 60, 40, STAGE_W - 40); Snd.play('clang'); dust(a.x, 7); } if (t === 192) { C.st = 'leave'; Snd.play('horn'); Snd.play('engine'); if (G.cine) quip(a, 'big', 90); }
  if (t >= 226 && G.cine) { a.set('idle'); G.cine = null; }
}
function drawCar(g) {
  const C = G.car; if (!C || G.demo) return; let k = MX.cos(C.tw * Math.PI); if (Math.abs(k) < .32) k = k < 0 ? -.32 : .32; const x = C.x - G.cam; g.globalAlpha = .4; el(g, '#10140a', x, FLOOR + 4, 156 * Math.max(.4, Math.abs(k)), 9); g.globalAlpha = 1;
  g.save(); g.translate(x, FLOOR + 5 - C.y); g.scale(C.face * k * 1.5, 1.5); g.translate(-58, 0); g.rotate(C.r); g.translate(58, MX.sin(tick * .9) * .5); cruiserArt(g, tick, C.w, C.drv, C.pun, C.pun > .2 ? 1 : 5, C.by.worn); g.restore();
}
// ---------- Arbess's rage: the shirt goes, the muscles arrive ----------
const SMASH = [[10, 24, 'mp0', 'mp', 124], [22, 24, 'hp0', 'hp', 130], [34, 28, 'gt0', 'gt', 84], [46, 30, 'chp0', 'chp', 142], [62, 30, 'clp0', 'clp1', 120], [78, 34, 'stm0', 'stm1', 26]];
function calm_(f) { f.L = LOOK.arbess; Snd.play('puff'); for (let i = 0; i < 10; i++) parts.push({ k: 'vp', x: f.x + rnd(-34, 34), y: FLOOR - f.y - rnd(30, 170), vx: rnd(-1.8, 1.8), vy: -rnd(.4, 2), g: 0, l: 28, m: 28, r: rnd(7, 14), dr: .95 }); }
function papers(x, y, dir, n) { for (let i = 0; i < n; i++) parts.push({ k: 'paper', x: x + rnd(-10, 10), y: y - rnd(0, 20), vx: dir * rnd(-3, 6), vy: -rnd(2, 8), g: .13, dr: .965, l: rnd(56, 90), m: 90, rt: rnd(0, 6), rv: rnd(-.14, .14) }); }
function smash() { // the shoulder charge is hit 1, then six more, then both fists from orbit for hit 8
  const c = G.cine, { a, d } = c, t = ++c.t, dir = a.face; if (t < 114) d.x += (clamp(d.x, 220, STAGE_W - 220) - d.x) * .2; if (t < 140) a.x += (d.x - dir * (t < 56 ? 102 : t < 84 ? 114 : 92) - a.x) * .26;
  const q = SMASH.find(q => q[0] === t); if (SMASH.some(q => q[0] === t + 3)) Snd.play('whiffH'); if (q) { crack(c, q[1], t > 40 ? 2 : 1, 6, q[4]); Snd.play(t === 62 ? 'thunder' : 'slam'); G.shake = 7 + t * .09; if (t === 62) { ring(d.x - dir * 20, FLOOR - 120, '#ffffff'); ring(d.x, FLOOR - 120, '#ff8a5c'); } if (t === 78) { ring(a.x + dir * 40, FLOOR - 4, '#ffcf9a'); dust(a.x + dir * 40, 16); } if (t % 4 === 2) Snd.play('v' + a.C.v); }
  if (t > 78 && t < 114) { const u = (t - 78) / 36; d.y = MX.sin(clamp(u * 1.15, 0, 1) * Math.PI) * 54; } if (t === 92) { Snd.play('roar'); Snd.play('jump'); dust(a.x, 14); } if (t >= 92 && t < 114) a.y = MX.sin((t - 92) / 22 * Math.PI) * 120;
  if (t === 114) { a.y = d.y = 0; crack(c, 214, 2, 0, 70); G.white = 8; G.shake = 21; G.hitstop = 15; Snd.play('bomb'); Snd.play('crash'); Snd.play('VA'); boom(d.x, FLOOR - 70, a, 1.9); ring(d.x, FLOOR - 6, '#ffffff'); ring(d.x, FLOOR - 6, '#ff8a5c'); dust(d.x, 24); for (let i = 0; i < 16; i++) parts.push({ k: 'box', x: d.x + rnd(-40, 40), y: FLOOR - 4, vx: rnd(-8, 8), vy: -rnd(4, 12), g: .42, l: rnd(40, 60), m: 60, rt: rnd(0, 6), rv: rnd(-.3, .3), c: ['#cbb3a8', '#a98f88', '#8d9099'], w: rnd(6, 16) }); }
  if (t === 118) launch(c, 12, 5); if (t === 136 && G.cine) { Snd.play('roar'); a.bub = { t: 'RAAAAARGH!', l: 26, m: 26, shout: 1 }; G.shake = 6; }
  if (t === 166 && a.L === LOOK.arbrage) calm_(a); if (t === 174 && G.cine) { a.bub = { t: 'Sorry. Long day.', l: 90, m: 90 }; a.quipAt = tick; }
  if (t >= 200 && G.cine) { a.set('idle'); G.cine = null; }
}
// ---------- Dan's rage: a quick home battery and inverter install, with the customer in it ----------
const JOB = [[64, 20, 'zip', 'Just hold still for me'], [76, 20, 'zip', 'Nice and snug'], [92, 28, 'clack', 'Righty tighty'], [108, 34, 'zap', 'Testing, testing...'], [124, 34, 'clack', "That'll never come off"], [140, 24, 'whiffH', 'Now THAT is cable management'], [176, 224, 'thunder', 0]];
const INST = [[0, 'st'], [40, 'fold'], [56, 'lp0'], [64, 'lp1'], [70, 'lp0'], [76, 'lp1'], [84, 'mp0'], [92, 'mp'], [100, 'flk0'], [108, 'flk1'], [116, 'lp3'], [124, 'lp4'], [132, 'lp0'], [140, 'lp2'], [152, 'st'], [164, 'flk0'], [172, 'flk0'], [176, 'flk1'], [186, 'flk1'], [196, 'thumb'], [214, 'thumb']];
function install() {
  const c = G.cine, { a, d } = c, t = ++c.t, dir = a.face; if (t < 30) { d.x += (a.x + dir * 44 - d.x) * .4; if (t === 2) Snd.play('fall'); if (t === 12) Snd.play('drop'); } if (t === 1) c.say = null;
  if (t === 36) { Snd.play('lever'); Snd.play('hum'); c.say = { s: 'Won\'t take long, just a quick install', t: 0 }; } if (c.say) c.say.t++; if (t % 40 === 0 && t > 40 && t < 200) Snd.play('hum');
  const h = JOB.find(q => q[0] === t); if (h) { const last = t === 176; crack(c, h[1], last ? 2 : 1, 0, 110); parts = []; Snd.play(h[2]); G.shake = last ? 16 : 5; c.zap = last ? 40 : h[2] === 'zap' ? 14 : c.zap || 0; if (h[3]) c.say = { s: h[3], t: 0 }; if (last) { G.white = 6; Snd.play('volt'); Snd.play('bomb'); Snd.play('d' + d.C.v); c.say = { s: 'FULLY COMMISSIONED!', t: 0, big: 1 }; Snd.say('Fully commissioned!'); } else if (t % 8 === 4) Snd.play('o' + d.C.v); }
  if (c.zap > 0) c.zap--; if (t === 154) { c.say = { s: 'Righto, power on!', t: 0 }; Snd.say('Righto, power on!'); Snd.play('charge'); } if (t === 108 || t === 176) Snd.play('lever');
  if (t === 222) { launch(c, 11.5, 5.4); if (G.cine) { d.zap = 60; boom(d.x, FLOOR - 100, a, 1.3); Snd.play('zap'); for (let i = 0; i < 10; i++) parts.push({ k: 'vp', x: d.x + rnd(-20, 20), y: FLOOR - rnd(60, 160), vx: rnd(-1.4, 1.4), vy: -rnd(.6, 2.6), g: 0, l: 34, m: 34, r: rnd(7, 13), dr: .97 }); } } if (t === 230 && G.cine) { a.bub = { t: ['Invoice is in the mail', "That's a ten year warranty, that", "Don't forget to rate us five stars"][(a.jobs = (a.jobs ?? -1) + 1) % 3], l: 100, m: 100 }; a.quipAt = tick; }
  if (t >= 262 && G.cine) { a.set('idle'); G.cine = null; }
}
function noodle(x, y, d) { for (let i = 0; i < 18; i++) parts.push({ k: i % 3 ? 'cof' : 'junk', n: 3, x, y, vx: d * rnd(-3, 6), vy: -rnd(1, 7), g: .3, l: rnd(22, 44), m: 44, r: rnd(2, 4.4), rt: rnd(0, 6), rv: rnd(-.3, .3), c: ['#ffe08a', '#c98a3c', '#4fae5a'][i % 3] }); }
function pball(x, y, d, w) { parts.push({ k: 'pball', w: w || 1, x, y, vx: -d * rnd(1, 6), vy: -rnd(4, 10), g: .36, l: rnd(50, 80), m: 80, rt: 0, rv: rnd(-.3, .3) }); }
const SERVE = Array.from({ length: 12 }, (_, i) => 46 + i * 6), LOBS = [120, 96, 140, 78, 126, 108, 146, 88, 130, 112, 142, 122];
function pickle() { // Clem: the charge is hit 1, two paddle swats, he hops back and drills a dozen balls, then one enormous overhead smash
  const c = G.cine, { a, d } = c, t = ++c.t, dir = a.face; if (!c.balls) c.balls = []; d.x += (clamp(d.x, 250, STAGE_W - 250) - d.x) * .2; if (t < 172) a.x += (d.x - dir * (t < 28 ? 92 : 196) - a.x) * (t < 28 ? .28 : .2);
  if (t === 9 || t === 21) { crack(c, 22, 1, 7, t === 9 ? 124 : 146); Snd.play('clack'); Snd.play('pock'); } if (t === 29) { Snd.play('jump'); dust(a.x, 7); Snd.play('vC'); }
  const i = SERVE.indexOf(t); if (i >= 0) { Snd.play('pock'); c.balls.push({ x: a.x + dir * 74, y: 126, tx: d.x - dir * 14, ty: LOBS[i], n: 0, w: 1 }); parts.push({ k: 'star', x: a.x + dir * 70, y: FLOOR - 126, l: 7, m: 7, r: 15, c: ['#ffffff', '#f2ff9a', '#c9e84a'], a: t }); }
  if (t === 128) Snd.play('charge'); if (t > 128 && t < 150 && t % 2) parts.push({ k: 'in', x: a.x + rnd(-120, 120), y: FLOOR - rnd(120, 320), tx: a.x + dir * 34, ty: FLOOR - 250, l: 14, m: 14, c: '#f2ff9a' });
  if (t === 154) { Snd.play('VC'); Snd.play('pock'); Snd.play('clang'); G.shake = 9; G.white = 4; c.balls.push({ x: a.x + dir * 50, y: 232, tx: d.x - dir * 10, ty: 128, n: 0, w: 3.4 }); }
  for (const b of c.balls) { b.n++; b.px = b.x; b.py = b.y; const k = 1 / Math.max(1, 6 - b.n); b.x += (b.tx - b.x) * k; b.y += (b.ty - b.y) * k; if (b.n >= 6) { const big = b.w > 1; b.dead = 1; crack(c, big ? 212 : 9, big ? 2 : 1, big ? 0 : 3, b.ty); if (big) { G.white = 9; G.shake = 18; G.hitstop = 13; Snd.play('bomb'); Snd.play('hitH'); boom(d.x, FLOOR - 128, a, 1.7); for (let j = 0; j < 14; j++) pball(d.x + rnd(-14, 14), FLOOR - rnd(90, 160), j % 2 ? 1 : -1, rnd(.7, 1.3)); shards(d.x, FLOOR - 128, dir, '#c9e84a', 18); c.end = t; } else pball(b.x, FLOOR - b.y, dir); } } c.balls = c.balls.filter(b => !b.dead);
  if (c.end && t === c.end + 4) { launch(c, 11.5, 5.4); } if (c.end && t === c.end + 14 && G.cine) { quip(a, 'big', 90); if (a.bub) a.bub.shout = 1; }
  if (t >= 206 && G.cine) { a.set('idle'); G.cine = null; }
}
// Brutally Honest: seven insults slam across the whole screen, then a personal one stacks up, fills everything and shatters
const RT = i => 22 + i * 25, RF = 203;
let fitG; const wide = (s, size) => { fitG = fitG || mk(8, 8)[1]; fitG.font = `100px ${FONT}`; return fitG.measureText(s).width * size / 100; };
const fit = (s, w, h) => Math.min(h, 100 * w / wide(s, 100));
function roast() {
  const c = G.cine, { a, d } = c, t = ++c.t, dir = a.face, R = ROAST[d.id] || { w: JAB, last: 'ABSOLUTELY COOKED!' }, L = [R.w[1], INSULT[1], INSULT[0], R.w[2], INSULT[5], R.w[0], INSULT[6]];
  d.x += (clamp(d.x, 230, STAGE_W - 230) - d.x) * .2; if (t < 240) a.x += (d.x - dir * 172 - a.x) * .2; if (t === 1) { G.roast = { words: [], bits: [], fin: null, dark: 0, c }; Snd.play('mic'); }
  const i = L.findIndex((q, n) => t === RT(n)); if (i >= 0) { { const two = L[i].length > 10 && L[i].includes(' '), q = two ? L[i].split(' ') : [L[i]], ls = q.length > 2 ? [q.slice(0, -1).join(' '), q.at(-1)] : q; G.roast.words.push({ s: ls, n: i, t: 0, z: Math.min(...ls.map(v => fit(v, 1190, two ? 250 : 330))) }); } Snd.play(i % 2 ? 'oC' : 'vC'); Snd.play('whiffH'); if (i % 2 === 0) Snd.say(L[i].toLowerCase()); }
  const j = L.findIndex((q, n) => t === RT(n) + 5); if (j >= 0) { crack(c, 20, 1, 6, [130, 100, 146][j % 3]); Snd.play('slam'); G.shake = 12; dust(d.x, 4); buzz(16); }
  if (t === RF - 8) { Snd.play('charge'); Snd.play('mic'); }
  if (t === RF) { const W = R.last.split(' '), Q = []; for (const w of W) if (Q.length && (w.length < 4 || Q.at(-1).length < 5) && Q.at(-1).length + w.length < 11) Q[Q.length - 1] += ' ' + w; else Q.push(w); const h = 610 / Q.length, z = Q.map(q => fit(q, 1230, h * 1.02)), H = z.reduce((p, q) => p + q * .92, 0); let y = 372 - H / 2; G.roast.fin = { t: 0, lines: Q.map((q, n) => { const o = { s: q, z: z[n], y: y + z[n] * .46, at: n * 9 }; y += z[n] * .92; return o; }) }; Snd.say(R.last.toLowerCase()); Snd.play('VC'); }
  if (G.roast && G.roast.fin && G.roast.fin.lines.some(q => RF + q.at + 5 === t)) { Snd.play('slam'); G.shake = 15; buzz(24); }
  if (t === RF + 52) { // it all comes down on them
    for (const q of G.roast.fin.lines) { let x = 640 - wide(q.s, q.z) / 2; for (const ch of q.s) { const w = wide(ch, q.z); if (ch !== ' ') G.roast.bits.push({ ch, x: x + w / 2, y: q.y, z: q.z, vx: (x + w / 2 - 640) * .022 + dir * 6 + rnd(-5, 5), vy: rnd(-17, -3), rt: 0, rv: rnd(-.13, .13), l: 62 }); x += w; } } G.roast.fin = null; G.roast.words = [];
    crack(c, 214, 2, 0, 120); G.shake = 20; G.hitstop = 12; Snd.play('bomb'); Snd.play('crash'); Snd.play('glass'); boom(d.x, FLOOR - 120, a, 1.8); dust(d.x, 14); shards(d.x, FLOOR - 120, dir, '#ffd23f', 20);
  }
  if (t === RF + 56) { launch(c, 11.5, 6); a.dropMic = 26; } 
  if (t >= RF + 100 && G.cine) { a.set('idle'); G.cine = null; }
}
function stepRoast() { // runs on after the scene is over so the last letters can finish falling
  for (const f of F) if (f.dropMic > 0 && --f.dropMic === 0) { parts.push({ k: 'mic', x: f.x + f.face * 48, y: FLOOR - 118, vx: f.face * .6, vy: 0, g: .42, l: 110, m: 110, rt: 0, rv: .12 }); f.micGone = 1; f.bub = { t: 'Just being brutally honest man', l: 110, m: 110 }; f.quipAt = tick; }
  const Q = G.roast; if (!Q) return; for (const w of Q.words) w.t++; Q.words = Q.words.filter(w => w.t < 23); if (Q.fin) Q.fin.t++;
  const on = G.cine && G.cine === Q.c && Q.c.t > 12 && Q.c.t < RF + 52; Q.dark += ((on ? 1 : 0) - Q.dark) * .16; for (const b of Q.bits) { b.x += b.vx; b.y += b.vy; b.vy += .95; b.rt += b.rv; b.l--; } Q.bits = Q.bits.filter(b => b.l > 0 && b.y < 900); if (G.cine !== Q.c && !Q.bits.length && Q.dark < .02) G.roast = null;
}
function bigWord(g, s, z, hot) { // chunky raised lettering
  g.font = `${z}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const e = Math.max(5, z * .055);
  g.strokeStyle = '#150b1c'; g.lineWidth = z * .15; g.strokeText(s, e, e); g.strokeText(s, 0, 0); g.fillStyle = '#7d1a2e'; for (let i = 4; i > 0; i--) g.fillText(s, e * i / 4, e * i / 4);
  const q = g.createLinearGradient(0, -z * .42, 0, z * .42); (hot ? [[0, '#ffffff'], [.35, '#ffe27a'], [.7, '#ff8a1f'], [1, '#e8481f']] : [[0, '#ffffff'], [.55, '#ecdcff'], [1, '#c99aff']]).forEach(p => q.addColorStop(...p)); g.fillStyle = q; g.fillText(s, 0, 0);
}
function drawRoast(g) { // drawn on the full 1280x720 picture, above the fight
  const Q = G.roast; if (!Q || G.freeze > 0) return; const dir = Q.c.a.face; g.save();
  if (Q.dark > .02) { g.globalAlpha = Q.dark * .5; g.fillStyle = '#12061f'; g.fillRect(0, 0, 1280, 720); g.globalAlpha = Q.dark * .5; g.fillStyle = '#c99aff'; for (let i = 0; i < 12; i++) { const y = (i * 137.3) % 720, x = ((tick * (26 + i % 4 * 8) + i * 331) % 1900) - 400; g.fillRect(dir > 0 ? x : 1280 - x - 300, y, 180 + i % 3 * 90, 3 + i % 3 * 2); } g.globalAlpha = 1; }
  for (const w of Q.words) { // even: from Clem's side; every third: out of the screen; the rest: from above
    const u = clamp(w.t / 5, 0, 1), k = u * u, o = clamp((w.t - 17) / 6, 0, 1), m = w.n % 3; let x = 640, y = 385, z = 1, rt = (w.n % 2 ? .055 : -.055) * dir; if (m === 0) x -= dir * 1300 * (1 - k); else if (m === 1) z = 3.4 - 2.4 * k; else y -= 760 * (1 - k); if (w.t > 5 && w.t < 11) { z *= 1 + .07 * (11 - w.t) / 6; x += MX.sin(w.t * 2.6) * 9; } x += dir * 1500 * o * o; g.save(); g.translate(x, y); g.rotate(rt); g.scale(z, z); g.globalAlpha = m === 1 ? .25 + .75 * k : 1; w.s.forEach((v, q) => { g.save(); g.translate(0, (q - (w.s.length - 1) / 2) * w.z * .98); bigWord(g, v, w.z, w.n % 2 === 0); g.restore(); }); g.restore();
  }
  if (Q.fin) { const sh = Q.fin.t > 34 ? (Q.fin.t - 34) * .35 : 0; for (const [n, q] of Q.fin.lines.entries()) { const t = Q.fin.t - q.at; if (t <= 0) continue; const k = clamp(t / 5, 0, 1) ** 2, z = 3.2 - 2.2 * k + (t > 5 && t < 12 ? .06 * (12 - t) / 7 : 0) + sh * .004; g.save(); g.translate(640 + MX.sin(tick * 2.9 + n) * sh, q.y + MX.cos(tick * 2.3 + n * 2) * sh); g.scale(z, z); g.globalAlpha = .2 + .8 * k; bigWord(g, q.s, q.z, 1); g.restore(); } }
  for (const b of Q.bits) { g.save(); g.translate(b.x, b.y); g.rotate(b.rt); g.globalAlpha = Math.min(1, b.l / 18); const k = .45 + .55 * b.l / 62; g.scale(k, k); bigWord(g, b.ch, b.z, 1); g.restore(); }
  g.restore();
}
const CRASH = [[10, 22, 'bn1', 120], [22, 22, 'bn2', 90], [34, 24, 'bn1', 128], [46, 24, 'bn3', 146], [58, 26, 'bn1', 116], [70, 28, 'bn2', 96]];
function bike() { // Song in full kit: the charge is hit 1, six swings of the bike, then he throws it and it shatters for hit 8
  const c = G.cine, { a, d } = c, t = ++c.t, dir = a.face; d.x += (clamp(d.x, 220, STAGE_W - 220) - d.x) * .2; if (t < 118) a.x += (d.x - dir * (t < 78 ? 98 : 168) - a.x) * (t < 78 ? .28 : .14);
  const q = CRASH.find(q => q[0] === t); if (q) { crack(c, q[1], 1, 6, q[3]); Snd.play('clang'); if (t % 4 === 2) Snd.play('bell'); } if (CRASH.some(q => q[0] === t + 3)) Snd.play('whiffH');
  if (t === 82) Snd.play('charge'); if (t === 96) Snd.play('bell'); if (t > 82 && t < 104 && t % 2) parts.push({ k: 'in', x: a.x + rnd(-120, 120), y: FLOOR - rnd(60, 280), tx: a.x, ty: FLOOR - 205, l: 14, m: 14, c: a.C.col });
  if (t === 110) { Snd.play('VS'); Snd.play('whiffH'); G.shake = 6; c.fly = { x: a.x + dir * 70, y: 150, s: (d.x - a.x - dir * 74) / 9, t: 0 }; } if (c.fly) { c.fly.t++; c.fly.x += c.fly.s; c.fly.y -= 2; }
  if (t === 119) {
    c.fly = null; crack(c, 226, 2, 0, 128); G.white = 9; G.shake = 18; G.hitstop = 14; Snd.play('crash'); Snd.play('glass'); Snd.play('clang'); boom(d.x, FLOOR - 120, a, 1.6); dust(d.x, 12);
    for (let i = 0; i < 12; i++) parts.push({ k: 'bikebit', n: i, w: rnd(9, 24), x: d.x + rnd(-14, 14), y: FLOOR - rnd(80, 160), vx: i < 2 ? (i ? 7 : -5) : rnd(-7, 8), vy: -rnd(3, 11), g: .4, l: rnd(64, 96), m: 96, rt: rnd(0, 6), rv: rnd(-.3, .3) }); shards(d.x, FLOOR - 120, dir, '#d5dbe8', 20);
  }
  if (t === 123) { const line = () => { a.bub = { t: 'YOU OWE ME A NEW BIKE!', l: 120, m: 120, shout: 1 }; a.quipAt = tick; Snd.say('You owe me a new bike!'); }; launch(c, 11.5, 5); line(); }
  if (t >= 190 && G.cine) { a.set('idle'); G.cine = null; }
}
// Budhi: rides in, mows four rows straight through them, "Jobs done mate", one beer, rides off. Only the mower hurts.
function stepBudhi(A) {
  const f = A.by, o = f.foe, D = A.dir, go = st => { A.st = st; A.t = 0; }; A.t++; if (A.turn > 0) A.turn--; const lo = 46, hi = STAGE_W - 46;
  if (A.st === 'ride') {
    const stop = clamp(o.x - D * 150, 70, STAGE_W - 70), left = (stop - A.x) * D; A.vx = left < 90 ? Math.max(2.4, left * .11) : 11.5; A.x += D * A.vx; A.spin += A.vx * .05; if (A.t % 12 === 1) Snd.play('freewheel'); if (A.t % 4 === 0) dust(A.x - D * 46, 1);
    if (left < 4 || A.t > 150) { A.bx = A.x; A.bike = 1; Snd.play('bell'); dust(A.x, 9); go('hop'); }
  } else if (A.st === 'hop') { // off the bike, out comes the mower, one pull of the cord
    if (A.t < 12) A.x += D * 2.6; if (A.t === 14) { A.mower = 1; Snd.play('drop'); Snd.play('clang'); dust(A.x + D * 60, 9); shards(A.x + D * 60, FLOOR - 40, D, '#ff9a5a', 8); } if (A.t === 26 || A.t === 36) Snd.play('pull');
    if (A.t > 36 && A.t % 3 === 0) parts.push({ k: 'vp', x: A.x + D * 72, y: FLOOR - 40, vx: -D * rnd(.5, 2), vy: -rnd(1, 2.4), g: 0, l: 24, m: 24, r: rnd(4, 8), dr: .96 }); if (A.t > 44) { go('mow'); aim(); }
  } else if (A.st === 'mow') {
    const live = G.phase === 'fight' && !G.cine; if (A.t % 7 === 1) Snd.play('mower'); if (A.turn > 0) return;
    A.x += A.face * 9.5; A.run = (A.run || 0) + 1; for (let i = 0; i < 2; i++) parts.push({ k: 'cof', x: A.x + A.face * 40, y: FLOOR - rnd(2, 12), vx: -A.face * rnd(1, 7), vy: -rnd(2, 7), g: .28, l: rnd(18, 34), m: 34, r: rnd(1.6, 3.4), c: ['#4fae5a', '#7fd06a', '#2c7a3c'][i + A.run % 2] }); if (A.run % 4 === 0) parts.push({ k: 'vp', x: A.x + A.face * 60, y: FLOOR - 46, vx: -A.face * 1.4, vy: -1.6, g: 0, l: 20, m: 20, r: rnd(4, 7), dr: .96 });
    const last = A.pass === 3 && (A.x + A.face * 60 - o.x) * A.face > 6; if (live && !A.done && (A.cd = (A.cd || 0) - 1) <= 0 && overlap(A.x, A.face, [28, 104, 0, 110], o)) {
      const by = f.face; f.face = A.face; const hit = strike(f, o, { shot: 1, al: 1, sp: 2, mow: 1, d: last ? 215 : 34, hs: 44, bs: 18, lv: last ? 2 : 1, chip: 1, push: .3, ...(last ? { kd: 1, vx: 4.8, vy: 10.5 } : {}) }, o.x - A.face * 8, FLOOR - (last ? 90 : 34), last); f.face = by;
      if (hit) { A.n++; A.cd = last ? 99 : 6; if (last) A.done = 1; Snd.play(last ? 'crash' : 'clack'); G.shake = Math.max(G.shake, last ? 13 : 4); for (let i = 0; i < (last ? 22 : 7); i++) parts.push({ k: 'cof', x: o.x, y: FLOOR - rnd(10, 60), vx: rnd(-6, 6), vy: -rnd(2, 9), g: .3, l: rnd(20, 40), m: 40, r: rnd(2, 4), c: ['#4fae5a', '#7fd06a', '#2c7a3c'][i % 3] }); }
    }
    if ((A.end - A.x) * A.face <= 0 || (A.x - (A.face > 0 ? hi : lo)) * A.face > 0) { if (++A.pass > 3 || !live) { A.mower = 0; Snd.play('puff'); for (let i = 0; i < 6; i++) parts.push({ k: 'vp', x: A.x + A.face * rnd(30, 90), y: FLOOR - rnd(6, 50), vx: rnd(-1.4, 1.4), vy: -rnd(.4, 1.6), g: 0, l: 24, m: 24, r: rnd(7, 13), dr: .95 }); go('beer'); } else aim(1); }
  } else if (A.st === 'beer') { // jobs done mate
    if (A.t === 6) { A.bub = { t: 'Jobs done mate', l: 78, m: 78, shout: 0 }; Snd.say('Jobs done, mate'); } if (A.t === 34) { Snd.play('canopen'); for (let i = 0; i < 10; i++) parts.push({ k: 'dot', x: A.x + A.face * 40, y: FLOOR - 128, vx: rnd(-2, 2), vy: -rnd(1, 5), g: .24, l: 20, m: 20, r: rnd(1, 2.4), c: i % 2 ? '#ffffff' : '#ffe08a' }); }
    if (A.t > 52 && A.t < 98 && A.t % 9 === 0) Snd.play('gulp'); if (A.t === 106) { A.can = 1; Snd.play('oC'); Snd.play('clack'); parts.push({ k: 'can', x: A.x - A.face * 10, y: FLOOR - 130, vx: -A.face * 3, vy: -5, g: .34, l: 80, m: 80, rt: 0, rv: -A.face * .3 }); } if (A.t > 118) go('walk');
  } else if (A.st === 'walk') { const d = A.bx - A.x; if (Math.abs(d) > 8 && A.t < 140) { if (Math.sign(d) !== A.face) { A.face = Math.sign(d); A.turn = 6; } A.x += Math.sign(d) * Math.min(8.6, Math.abs(d)); A.run = (A.run || 0) + 1; if (A.run % 8 === 0) dust(A.x, 1); } else { A.x = A.bx; A.face = D; A.bike = 0; Snd.play('bell'); go('away'); } }
  else { A.vx = Math.min(12.5, 1 + A.t * .32); A.x += D * A.vx; A.spin += A.vx * .05; if (A.t % 12 === 1) Snd.play('freewheel'); if (A.t % 4 === 0) dust(A.x - D * 46, 1); if ((A.x - (D > 0 ? G.cam + W + 110 : G.cam - 110)) * D > 0) G.al = null; }
  function aim(turn) { const want = turn ? -A.face : D; if (want !== A.face) { A.face = want; A.turn = 7; dust(A.x, 5); } A.end = clamp(o.x + want * 130, lo, hi); if (turn) A.cd = 0; }
}
function stepAl() {
  const A = G.al; if (!A) return; if (A.id === 'budhi') return stepBudhi(A); const f = A.by, o = f.foe; A.t++; if (A.turn > 0) A.turn--;
  const leave = () => { A.st = 'out'; A.t = 0; };
  if (A.st === 'in') {
    if (A.t < 5) A.tx = o.x; const SG = A.id === 'sergie'; if (A.t === 1) Snd.play(SG ? 'charge' : 'drop'); A.x = clamp(A.tx, 40, STAGE_W - 40); A.y = SG ? A.t < 13 ? 400 : 0 : A.t < 5 ? 330 : 330 * (1 - ((A.t - 5) / 10) ** 1.5); if (SG) { if (A.t % 3 === 0) parts.push({ k: 'bolt', x: A.x + rnd(-40, 40), y: FLOOR - 4, a: -1.57 + rnd(-.5, .5), l: 8, m: 8, r: rnd(20, 60), c: VOLT[A.t % 3], s: rnd(0, 99) }); if (A.t === 13) skyBolt(A.x); } else parts.push({ k: 'dot', x: A.x + rnd(-14, 14), y: FLOOR - A.y - 150, vx: 0, vy: -3, g: 0, l: 14, m: 14, r: 2.4, c: '#bfe4ff' });
    if (A.t >= 15) { A.y = 0; dust(A.x, 14); G.shake = 9; Snd.play('fall'); ring(A.x, FLOOR - 10, '#bfe4ff'); if (G.phase !== 'fight' || G.cine) return leave(); A.st = 'work'; A.t = 0; if (A.id === 'dan') { f.bub = null; A.bub = { t: 'NUVOLT COMBO!', l: 80, m: 80, shout: 1 }; Snd.say('New volt combo!'); } else if (SG) { f.bub = null; A.bub = { t: 'DID SOMEONE CALL A SPARKY?', l: 86, m: 86, shout: 1 }; Snd.say('Did someone call a sparky?'); if (Math.abs(o.x - A.x) < 58) alHit(A, 50); } else if (Math.abs(o.x - A.x) < 58) alHit(A, 50); }
  } else if (A.st === 'work') {
    if (G.phase !== 'fight' || G.cine || ++A.life > 260) return leave();
    const dx = o.x - A.x, want = Math.sign(dx) || A.face, open = !['down', 'getup', 'thrown', 'cine'].includes(o.st) && o.y < 120 && o.inv <= 0;
    if (A.mode === 'draw') { // whip out the laptop
      if (A.t === 3) Snd.play(A.id === 'allan' ? 'type' : 'glitch'); if (A.id === 'allan' && A.t % 4 === 0) parts.push({ k: 'code', x: A.x + A.face * rnd(16, 60), y: FLOOR - rnd(95, 130), vx: 0, vy: -1.6, g: 0, l: 22, m: 22, c: '#3ddc84', s: MX.random() < .5 ? '1' : '0' });
      if (Math.abs(dx) < 66) A.x -= A.face * 3; if (A.t > 9) A.mode = 'hunt';
    } else if (A.mode === 'hunt') {
      if (want !== A.face && Math.abs(dx) > 8) { A.face = want; A.turn = 8; Snd.play('whiffL'); dust(A.x, 4); }
      A.run = 0; if (A.turn > 0) return;
      if (Math.abs(dx) > 86) { A.run = 1; A.rt = (A.rt || 0) + 1; A.x += A.face * Math.min(8.4, Math.abs(dx) - 78); if (A.rt % 7 === 0) dust(A.x, 2); }
      else if (open) { A.mode = 'swing'; A.mt = 0; A.ok = false; }
    } else {
      const w = A.sw[A.k]; A.mt++; if (A.mt <= w.s) A.x += clamp(o.x - A.face * 70 - A.x, -5, 7.5); if (A.mt === w.s - 3) Snd.play('whiffH');
      if (A.mt === w.s) { A.ok = alHit(A, w.d, w.last); if (A.ok) { Snd.play(w.it ? ITEMS[w.it].s : 'clang'); if (w.it) for (let i = 0; i < 2; i++) parts.push({ k: 'bolt', x: o.x, y: FLOOR - o.y - 118, a: rnd(0, 6.28), l: 11, m: 11, r: rnd(34, 62), c: i ? '#ffd23f' : '#58c8ff', s: rnd(0, 99) }); shards(o.x, FLOOR - o.y - 120, A.face, '#bfe4ff', 5); if (A.id === 'sergie') { o.zap = w.last ? 34 : 10; if (w.it === 'wires') Snd.play('zap'); }
        if (w.last) { A.bust = 1; Snd.play('glitch'); G.white = 6; ring(o.x, FLOOR - 120, '#2a7fff'); for (let i = 0; i < 4; i++) parts.push({ k: 'bolt', x: o.x, y: FLOOR - 120, a: rnd(0, 6.28), l: 16, m: 16, r: rnd(60, 110), c: i % 2 ? '#bfe4ff' : '#2a7fff', s: rnd(0, 99) }); for (let i = 0; i < 14; i++) parts.push({ k: 'dot', x: o.x, y: FLOOR - 120, vx: rnd(-6, 6), vy: rnd(-7, 1), g: .3, l: 32, m: 32, r: 2.4, c: ['#d5dbe8', '#1a1518', '#3ddc84'][i % 3] }); } } }
      if (A.mt >= w.e) { if (A.ok && ++A.k >= A.sw.length) return leave(); A.mode = 'hunt'; } // a miss repeats the same swing after re-aiming
    }
    A.x = clamp(A.x, 30, STAGE_W - 30);
  } else if (A.id === 'sergie') { if (A.t === 12) A.bub = { t: 'Power restored', l: 40, m: 40 }; if (A.t >= 40) { skyBolt(A.x); G.al = null; } } else { if (A.t === 38) { Snd.play('zoomup'); dust(A.x, 10); } if (A.t > 38) { A.y = (A.t - 38) ** 1.75; A.x -= A.face * 1.6; parts.push({ k: 'vp', x: A.x + rnd(-8, 8), y: FLOOR - A.y - 4, vx: 0, vy: 1.4, g: 0, l: 18, m: 18, r: rnd(5, 9), dr: 1 }); } if (A.y > 420) G.al = null; }
}
const CAFE = [[0, 'mCarry'], [7, 'mUp'], [14, 'mDn'], [25, 'mUp'], [32, 'mDn'], [43, 'mUp'], [50, 'mDn'], [62, 'brew'], [108, 'brew'], [118, 'cupUp'], [127, 'cupBk'], [134, 'spl'], [152, 'spl'], [168, 'st']];
const CHEAP = [[0, 'sl0'], ...DEALS.flatMap(q => [[q[0] - 5, 'sl0'], [q[0], q[3]]]), [60, 'chp0'], [66, 'chp'], [78, 'wave0'], [86, 'wave1'], [92, 'wave0'], [100, 'wave1'], [106, 'wave0'], [114, 'wave0'], [118, 'wave2'], [130, 'wave2'], [140, 'win'], [158, 'win']];
const DRILLK = [[0, 'td0'], ...THR.flatMap(q => [[q, 'td0'], [q + 7, 'td1'], [q + 14, 'td2'], [q + 20, 'td2']]), [114, 'td0'], [122, 'td1'], [160, 'td1'], [166, 'win'], [170, 'sal'], [184, 'sal'], [190, 'td1'], [195, 'td1'], [200, 'td2'], [216, 'td2'], [226, 'sal'], [250, 'sal']];
const CRUK = [[0, 'smk'], [178, 'pre'], [188, 'sal'], [230, 'sal']], SMAK = [[0, 'hp'], [6, 'mp0'], ...SMASH.flatMap(q => [[q[0] - 5, q[2]], [q[0], q[3]], [q[0] + 3, q[3]]]), [90, 'pre'], [98, 'mUp'], [109, 'mUp'], [114, 'bigDn'], [130, 'bigDn'], [140, 'roar'], [160, 'roar'], [170, 'st'], [200, 'st']];
const CREWK = [[0, 'hp'], [16, 'st'], [250, 'st'], [262, 'fold'], [306, 'fold']];
const INSK = [[0, 'hp'], [9, 'th0'], [20, 'th0'], [216, 'fold'], [226, 'thumb'], [262, 'thumb']];
const CHAINK = [[0, 'th0'], ...CHT.flatMap(q => [[q, 'th0'], [q + 7, 'th1'], [q + 14, 'th2'], [q + 20, 'th2']]), [92, 'th0'], [100, 'mUp'], [120, 'mUp'], [132, 'mUp'], [140, 'bigDn'], [150, 'bigDn'], [164, 'pow'], [196, 'pow']], AIRK = [[0, 'th0'], [10, 'th1'], [24, 'mUp'], [34, 'bigDn'], [46, 'bigDn'], [60, 'pow'], [90, 'pow']], LATK = [[0, 'hp'], [14, 'st'], [400, 'st']];
const PICK = [[0, 'bn0'], [9, 'bn1'], [15, 'bn0'], [21, 'bn3'], [30, 'bat'], ...SERVE.flatMap((q, i) => [[q - 3, 'bat'], [q, i % 2 ? 'bn3' : 'bn1']]), [122, 'fume'], [134, 'bat'], [148, 'mUp'], [154, 'bigDn'], [172, 'bigDn'], [184, 'toast'], [206, 'toast']];
const MIKE = [[0, 'mc0'], [20, 'mc0'], ...Array.from({ length: 7 }, (_, i) => [[RT(i), 'mc1'], [RT(i) + 12, 'mc1'], [RT(i) + 21, 'mc0']]).flat(), [196, 'mc0'], [RF + 4, 'mc1'], [RF + 58, 'mc1'], [RF + 70, 'mcd'], [RF + 110, 'mcd']];
const BIKE = [[0, 'bn0'], ...CRASH.flatMap(q => [[q[0] - 6, 'bn0'], [q[0], q[2]]]), [90, 'mUp'], [103, 'mUp'], [110, 'bigDn'], [128, 'bigDn'], [140, 'gogg'], [150, 'thumb'], [180, 'thumb']];
const BANH = [[0, 'bn0'], ...BUNS.flatMap(q => [[q[0] - 5, 'bn0'], [q[0], q[2]]]), [78, 'mUp'], [97, 'mUp'], [104, 'bigDn'], [126, 'bigDn'], [144, 'st']];
function poseBudhi(A) {
  const t = A.t, run = (b, k) => { const u = (A.run || 0) * .44, q = lerpPose(PO[b], PO[b], 0); q.h += Math.abs(MX.sin(u)) * 4; q.ffx = 8 + MX.sin(u) * 34; q.ffy = -Math.max(0, MX.cos(u)) * 18; q.fnx = -4 - MX.sin(u) * 34; q.fny = -Math.max(0, -MX.cos(u)) * 18; return q; }; let q, k = .4;
  if (A.st === 'ride' || A.st === 'away') { const a = A.spin * 1.4; q = lerpPose(PO.ride, PO.ride, 0); q.ffx = 3 + MX.cos(a) * 13; q.ffy = -24 + MX.sin(a) * 13; q.fnx = 1 - MX.cos(a) * 13; q.fny = -24 - MX.sin(a) * 13; q.f = 4; k = .8; if (A.st === 'away' && t > 14 && t < 60) { q.hnx = -18; q.hny = -44 + MX.sin(t * .5) * 5; q.l = .5; } }
  else if (A.st === 'hop') { q = t < 10 ? PO.pre : t < 24 ? PO.mw : PO[(t > 25 && t < 30) || (t > 35 && t < 40) ? 'mwp' : 'mw']; k = .45; }
  else if (A.st === 'mow') { q = run('mw'); k = .6; }
  else if (A.st === 'beer') { q = t < 24 ? PO.br0 : t < 48 ? PO.br1 : t < 102 ? PO.br2 : PO.br0; k = .24; if (t > 54 && t < 100) { q = lerpPose(q, q, 0); q.hd += MX.sin(t * .7) * .03; } }
  else q = run('br0');
  const n = lerpPose(A.pose, q, k); n.tw = A.turn > 0 ? Math.PI * A.turn / 7 : 0; n.f = q.f; n.op = q.op; return n;
}
function swoosh(g, f) {
  const m = f.mv, e = f.t - m.s + 2; if (e < 0 || e > 19) return; const head = clamp(e / 4, .12, 1), tail = clamp((e - 7) / 12, 0, .96), fade = clamp((20 - e) / 9, 0, 1), W_ = f.J.wN, sd = tick >> 1;
  const A = [f.x - G.cam - f.face * 26, FLOOR - f.y - 1], C = [f.x - G.cam + f.face * W_[0] * .95, FLOOR - f.y + W_[1] * .95], B = [f.x - G.cam + f.face * 222, FLOOR - f.y - 34], N = 22;
  const at = (q, k, amp) => { const a = (1 - q) * (1 - q), b = 2 * q * (1 - q), c = q * q, x = a * A[0] + b * B[0] + c * C[0], y = a * A[1] + b * B[1] + c * C[1], z = (MX.sin(q * 41 + sd * 2.3 + k * 7) + MX.sin(q * 97 + sd * 4.1 + k * 3) * .7) * amp * MX.sin(Math.PI * clamp(q, .04, .97)); return [x + f.face * z * .9, y - z * .5]; };
  const run = (k, amp, w, col) => { g.strokeStyle = col; for (let i = 0; i < N; i++) { const q0 = i / N, q1 = (i + 1) / N; if (q1 > head || q0 < tail) continue; g.lineWidth = w * (.35 + .65 * MX.sin(Math.PI * clamp(q0 * .8 + .12, 0, 1))); g.beginPath(); g.moveTo(...at(q0, k, amp)); g.lineTo(...at(q1, k, amp)); g.stroke(); } };
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = fade * .22; run(0, 3, 22, '#3a6cff'); g.globalAlpha = fade * .45; run(0, 5, 11, '#4a8cff'); g.globalAlpha = fade * .8; run(1, 9, 3, '#58c8ff'); run(2, 11, 2, '#8fdcff'); g.globalAlpha = fade; run(0, 6, 6.5, '#7fd4ff'); run(0, 6, 3, '#ffffff');
  for (let i = 0; i < 5; i++) { const q = .18 + i * .16 + (sd % 3) * .03; if (q > head || q < tail) continue; const p = at(q, 0, 6), an = -1.2 + q * 1.3 + MX.sin(sd * 1.7 + i * 5) * .8, L = 13 + (sd * 7 + i * 11) % 15; g.globalAlpha = fade * .85; g.strokeStyle = i % 2 ? '#ffffff' : '#7fd4ff'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(...p); g.lineTo(p[0] + f.face * MX.cos(an) * L * .5 + 3, p[1] - MX.sin(an) * L * .5 - 3); g.lineTo(p[0] + f.face * MX.cos(an) * L, p[1] - MX.sin(an) * L); g.stroke(); }
  if (head >= 1) { g.globalAlpha = fade * .5; el(g, '#58c8ff', C[0], C[1], 15, 15); g.globalAlpha = fade * .85; el(g, '#eafaff', C[0], C[1], 5, 5); }
  g.restore();
}
function budhiGear(g, front) {
  const A = G.al; if (!A || A.id !== 'budhi') return; const x = A.x - G.cam;
  if (!front) {
    if (A.bike) { g.save(); g.translate(A.bx - G.cam, FLOOR + 1); g.scale(A.dir * 1.3, 1.3); g.rotate(-.05); bikeArt(g, A.spin * 3, 0); g.restore(); }
    if (A.st === 'ride' || A.st === 'away') { g.save(); g.translate(x + A.dir * 4, FLOOR + 2); g.scale(A.dir * 1.3, 1.3); bikeArt(g, A.spin * 3, A.spin * 1.4); g.restore(); }
  } else {
    if (A.mower && !(A.turn > 0)) { const k = A.st === 'hop' ? clamp((A.t - 13) / 7, .1, 1) : 1, j = A.st === 'hop' ? Math.max(0, 1 - (A.t - 13) / 8) * 60 : 0; g.save(); g.translate(x + A.face * 80, FLOOR + 2 - j); g.scale(A.face * 1.12 * k, 1.12 * k); g.rotate(j * -.02); mowerArt(g, A.run || A.t, A.st === 'mow' || A.t > 36); g.restore(); }
    if (A.st === 'beer' && A.t > 16 && !A.can && A.wF) { const u = clamp((A.t - 48) / 9, 0, 1); g.save(); g.translate(x + A.face * A.wF[0], FLOOR + A.wF[1] - 5); g.scale(A.face * 1.1, 1.1); g.rotate(-1.9 * u); beerArt(g, A.t > 34); g.restore(); }
  }
}
function poseAl(A) {
  if (A.id === 'budhi') return poseBudhi(A);
  if (A.st === 'in') return PO.drop;
  if (A.st === 'out') return A.t < 8 ? lerpPose(A.pose, PO.pre, .3) : A.t < 30 ? lerpPose(PO.pre, PO.specs, snap(clamp((A.t - 8) / 8, 0, 1))) : A.t < 38 ? lerpPose(PO.specs, PO.pre, (A.t - 30) / 8) : lerpPose(PO.pre, PO.soar, snap(clamp((A.t - 38) / 6, 0, 1)));
  let q, k = .42; const w = A.sw[A.k];
  if (A.mode === 'swing') { q = A.mt < w.s - 2 ? PO[w.w] : A.mt < w.s + 5 || w.last ? PO[w.p] : PO.lap; k = A.mt >= w.s - 2 && A.mt < w.s + 5 ? .8 : .5; }
  else if (A.run) { const u = A.rt * .42; q = lerpPose(PO.lap, PO.lap, 0); q.l = .42; q.h = 74 + Math.abs(MX.sin(u)) * 5; q.ffx = 6 + MX.sin(u) * 36; q.ffy = -Math.max(0, MX.cos(u)) * 20; q.fnx = 2 - MX.sin(u) * 36; q.fny = -Math.max(0, -MX.cos(u)) * 20; q.f = 1; k = .7; }
  else { q = lerpPose(PO.lap, PO.lap, 0); q.h -= Math.abs(MX.sin(tick * .1)) * 4; if (A.mode === 'hunt') { q.h -= 6; q.f = 0; } }
  const n = lerpPose(A.pose, q, k); n.tw = A.turn > 0 ? Math.PI * A.turn / 8 : 0; n.f = q.f; n.op = q.op; return n;
}
const propAl = A => A.id !== 'allan' ? null : A.st === 'work' ? (A.bust ? 'busted' : 'laptop') : A.st === 'out' && A.t < 8 && A.bust ? 'busted' : null;
function track2(t, K) { let i = 1; while (i < K.length - 1 && t > K[i][0]) i++; const [t0, a] = K[i - 1], [t1, b] = K[i], n = Math.min(9, t1 - t0); return lerpPose(PO[a], PO[b], ease(clamp((t - (t1 - n)) / n, 0, 1))); }
function propOf(f) {
  if (f.id === 'song' || f.id === 'clem' || f.id === 'james' || f.id === 'energex' || f.id === 'vince' || f.id === 'shin' || (G.cine && G.cine.beat > 0)) return null; // his bike, panel and phone are drawn in front
  const m = f.mv, T = f.id === 'terry'; if (G.freeze > 0 && G.freezeBy === f && m && m.sp === 2) return T ? (FZ - G.freeze > 28 ? 'machine' : null) : 'phone';
  if (f.id === 'ricky' && m && m.sp === 3 && (G.freeze > 0 ? G.freezeBy === f && FZ - G.freeze > 28 : f.st === 'atk' && f.t < m.s + m.a)) return 'gun';
  if (T && m && m.sp === 3) { if (G.freeze > 0) return G.freezeBy === f && FZ - G.freeze > 28 ? 'banh' : null; return null; }
  if (f.st === 'atk' && m && m.spin) return f.t > 2 && f.t < m.s + m.a + 7 ? T ? 'watches' : f.id === 'dan' ? 'conduits' : 'pillows' : null;
  if (f.st === 'atk' && m) { if (m.sp === 2) return T ? (f.t < m.s + m.a + 14 ? 'machine' : null) : 'phone'; if (m.vape && f.t > 7) return f.t > 13 && f.t < m.s ? 'vapeOn' : 'vape'; }
  if (f.st === 'cine' && f.lead && G.cine) { const { k, t } = G.cine; if (k === 'cafe') return t < 58 ? 'machine' : t > 108 ? (t < 132 ? 'cup' : 'empty') : null; if (k === 'cheap') return t < 58 ? 'gun' : null; if (k === 'banh') return t < 72 ? 'banhBat' : t < 104 ? 'banhBig' : null; }
  return null;
}
function cineStep() {
  const c = G.cine; if (c.beat > 0) { c.beat--; const u = BEAT - c.beat, { a, d } = c; if (u < 16) d.x = clamp(d.x + a.face * (1.6 - u * .1), 40, STAGE_W - 40); if (u === 1) { Snd.play('bomb'); G.shake = 14; boom(d.x - a.face * 4, FLOOR - 124, a, .55); } if (u === 18) { parts = []; Snd.play('slam'); Snd.play('hum'); } if (u === 22) { Snd.play('rage'); Snd.play('V' + a.C.v); buzz(30); } return; }
  if (c.pre > 0) return carIn(c); if (c.k === 'crew') return crew(); if (c.k === 'ticks') return ticks(); if (c.k === 'confcall') return confcall(); if (c.k === 'fryer') return fryer(); if (c.k === 'plane') return plane(); if (c.k === 'bush') return bushcap(); if (c.k === 'chun') return chun();
  if (G.cine.k === 'cafe') return cafe(); if (G.cine.k === 'banh') { if (c.film && !(c.sh < 0)) { c.sh = c.sh || 0; return shop(c); } return banh(); } if (G.cine.k === 'drill') return drill(); if (G.cine.k === 'chain') return chain(); if (G.cine.k === 'airchain') return airchain(); if (G.cine.k === 'latte') return latte(); if (G.cine.k === 'cruise') return cruise(); if (G.cine.k === 'smash') return smash(); if (G.cine.k === 'install') return install(); if (G.cine.k === 'bike') return bike(); if (G.cine.k === 'pickle') return pickle(); if (G.cine.k === 'roast') return roast();
  return cheap();
}

// ---------- effects ----------
function spark(x, y, k, lv = 1, dir = 1) {
  const col = { 1: ['#ffffff', '#ffe27a', '#ff9a2e'], 2: ['#ffffff', '#a8d8ff', '#4a90e0'], 3: ['#ffffff', '#8ff0ff', '#3fd0e8'], 4: ['#fff3b0', '#ffae2e', '#f0481e'] }[k];
  parts.push({ k: 'star', x, y, l: 10 + lv * 3, m: 10 + lv * 3, r: 17 + lv * 10, c: col, a: rnd(0, 6) }); if (lv >= 1 || k === 3) parts.push({ k: 'streak', x, y, l: 7 + lv * 2, m: 7 + lv * 2, n: 7 + lv * 4, R: 40 + lv * 26, a: rnd(0, 6), c: col[0], c2: col[2], dir }); if (lv === 2) parts.push({ k: 'ring', x, y, l: 14, m: 14, c: col[1] });
  for (let i = 0; i < 6 + lv * 5; i++) { const a = rnd(0, 6.28), v = rnd(1.5, 4 + lv * 2); parts.push({ k: 'dot', x, y, vx: MX.cos(a) * v + dir * 1.5, vy: MX.sin(a) * v - 1, g: .16, l: rnd(10, 24), m: 24, r: rnd(1, 2.6), c: col[i % 3] }); }
}
const ring = (x, y, c) => parts.push({ k: 'ring', x, y, l: 22, m: 22, c });
function shards(x, y, dir, c, n) { for (let i = 0; i < n; i++) { const a = rnd(-.95, .95), v = rnd(5, 12); parts.push({ k: 'sh', x, y, vx: MX.cos(a) * v * dir, vy: MX.sin(a) * v, g: .05, l: rnd(8, 16), m: 16, r: rnd(2, 4.5), c: i % 3 ? c : '#ffffff' }); } }
function boom(x, y, by, k) { parts.push({ k: 'boom', x, y, l: 20, m: 20, r: 40 * k, R: by.id === 'ricky' || by.id === 'arbess', J: by.id === 'james', S: by.id === 'song', C: by.id === 'clem' }); ring(x, y, by.C.col); if (by.id === 'ricky') flames(x, y + 14, 10); }
function flames(x, y, n) { for (let i = 0; i < n; i++) parts.push({ k: 'fl', x: x + rnd(-14, 14), y: y - rnd(0, 20), vx: rnd(-.8, .8), vy: -rnd(1.5, 5), g: 0, l: rnd(12, 26), m: 26, r: rnd(5, 11) }); }
function dust(x, n = 5) { for (let i = 0; i < n; i++) parts.push({ k: 'du', x: x + rnd(-12, 12), y: FLOOR + rnd(-3, 3), vx: rnd(-1.4, 1.4), vy: -rnd(.1, .7), g: 0, l: 20, m: 20, r: rnd(3, 6) }); }
const buzz = n => { if (touch && navigator.vibrate) try { navigator.vibrate(n); } catch (e) {} };
const pop = (txt, col, side) => { pops = pops.filter(p => p.side !== side); pops.push({ txt, col, side, l: 60 }); };
const banner = (txt, col, l, big) => { G.ban = { txt, col, l, m: l, big }; };

// ---------- getting out: a grab answered with a grab, and the once-a-match Circuit Breaker ----------
function breakThrow(a, d) {
  d.tap = null; d.y = 0; d.face = -a.face; a.set('block', { stun: 14, low: false }); d.set('block', { stun: 14, low: false }); a.vx = -a.face * 7; d.vx = a.face * 7; a.combo = 0;
  const X = (a.x + d.x) / 2; G.hitstop = 9; Snd.play('parry'); Snd.play('clack'); spark(X, FLOOR - 110, 3); ring(X, FLOOR - 110, '#ffffff'); pop('THROW BREAK!', '#ffffff', d.side);
}
function breaker(f) { // knocks the attacker clear and ends the combo, once per match
  const o = f.foe, X = (f.x + o.x) / 2, Y = FLOOR - Math.max(f.y, o.y) - 96; f.cbUsed = true; f.tap = null; f.ai.cbAt = 0;
  o.combo = o.comboT = o.comboDmg = 0; o.hold = 0; o.set('kd', { air: 'spin' }); o.y = Math.max(o.y, 10); o.vy = 6.4; o.vx = Math.sign(o.x - f.x || -f.face) * 7.5; o.juggle = 9; o.away = 1; o.elec = 0;
  f.combo = 0; f.elec = f.zap = 0; f.juggle = 0; f.hold = 0; f.inv = 34; f.vx = 0; if (f.ground) { f.y = 0; f.set('idle'); } else { f.set('jump', { jd: 0, hi: false }); f.t = 6; f.jatk = 1; f.vy = Math.min(f.vy, 2); }
  G.hitstop = 16; G.white = 3; G.shake = 12; G.kick = .22; Snd.play('volt'); Snd.play('parry'); Snd.play('v' + f.C.v);
  ring(X, Y, '#8ff0ff'); ring(X, Y, '#ffffff'); shards(X, Y, 1, '#8ff0ff', 12); shards(X, Y, -1, '#ffffff', 12); for (let i = 0; i < 10; i++) parts.push({ k: 'bolt', x: X, y: Y, a: i * .63, l: 16, m: 16, r: 60 + i % 3 * 24, c: VOLT[i % 3], s: i * 11 }); o.zap = 24;
  pop('CIRCUIT BREAKER!', '#8ff0ff', f.side); banner('CIRCUIT BREAKER', '#8ff0ff', 40);
}
const reads = f => human(f) || !!(G.drive && G.drive.own(f)); // a person (or a test script) is pressing the buttons
const canBreak = f => !f.cbUsed && !f.dead && !G.cine && !(G.freeze > 0) && G.phase === 'fight' && ['hit', 'kd'].includes(f.st) && f.foe.combo >= 3 && f.foe.comboT > 0 && !f.foe.dead && !(f.foe.st === 'atk' && f.foe.mv && f.foe.mv.sp > 1);
// ---------- one fighter, one step ----------
function step(f) {
  const o = f.foe; f.t++;
  if (f.inv > 0) f.inv--; if (f.flash > 0) f.flash--; if (f.comboT > 0) f.comboT--; else if (!['hit', 'kd'].includes(o.st)) f.combo = 0;
  if (f.red > f.hp && !['hit', 'kd', 'cine'].includes(f.st)) f.red = Math.max(f.hp, f.red - 8);
  const fc = o.x >= f.x ? 1 : -1, live = canAct(f);
  if (['idle', 'block', 'parry', 'land', 'charge'].includes(f.st) && f.ground && f.face !== fc) { f.face = fc; f.turn = 7; }
  if (f.id === 'clem' && live && !G.cine && !G.demo && ['idle', 'jump'].includes(f.st) && !f.guard && !['down', 'cine', 'air'].includes(o.st) && Math.abs(o.x - f.x) > 120 && tick - (f.hkAt ?? tick - 200) > 330) heckle(f); // he can't help himself
  if (f.zap > 0) { f.zap--; if (f.zap % 3 === 0) parts.push({ k: 'bolt', x: f.x + rnd(-20, 20), y: FLOOR - f.y - rnd(30, 140), a: rnd(0, 6.28), l: 7, m: 7, r: rnd(22, 44), c: VOLT[f.zap % 2], s: rnd(0, 99) }); }
  if (f.elec > 0) { if (f.st !== 'hit') f.elec = 0; else { f.elec--; if (f.elec % 4 === 0) parts.push({ k: 'bolt', x: f.x + rnd(-14, 14), y: FLOOR - rnd(4, 150), a: rnd(0, 6.28), l: 8, m: 8, r: rnd(26, 52), c: VOLT[f.elec % 3], s: rnd(0, 99) }); if (f.elec % 9 === 0) parts.push({ k: 'vp', x: f.x + rnd(-10, 10), y: FLOOR - 160, vx: rnd(-.5, .5), vy: -1.4, g: 0, l: 26, m: 26, r: rnd(4, 8), dr: .97 }); } }
  if (f.surge > 0) f.surge--; // arcs circle him for a moment after the change back
  if (f.id === 'terry') { if (beams(f)) { if (f.t === (f.mv.devil ? 3 : 4)) morph(f, 1); } else if (f.dv) morph(f, 0); if (f.dv) { f.cloth.grow = Math.min(1, (f.cloth.grow || 0) + .12); f.cloth.beat = f.mv.devil ? f.t * .42 : MX.sin(f.t * .16) * .7 + .5; } else f.cloth.grow = 0; }
  if (f.turn > 0) f.turn--; if (f.L === LOOK.songkit && f.st !== 'atk' && f.st !== 'cine' && live && f.t > 40) f.L = LOOK.song;
  if (f.L === LOOK.arbrage) { if (!(f.st === 'atk' && f.mv.bulk) && f.st !== 'cine') calm_(f); else if (tick % 5 === 0) for (const q of [-1, 1]) parts.push({ k: 'vp', x: f.x + q * 26, y: FLOOR - f.y - 176, vx: q * rnd(.8, 2), vy: -rnd(1, 2.2), g: 0, l: 20, m: 20, r: rnd(4, 8), dr: .96 }); }
  if (f.tint > 0) f.tint--;
  if (f.rage && live && !f.wasRage && !G.cine && f.st !== 'thrown') { f.wasRage = true; G.hitstop = Math.max(G.hitstop, 12); G.shake = 8; G.kick = .2; Snd.play('rage'); ring(f.x, FLOOR - f.y - 90, '#ff3b2e'); ring(f.x, FLOOR - f.y - 90, '#ffb02e'); shards(f.x, FLOOR - 90, 1, '#ff5a3c', 9); shards(f.x, FLOOR - 90, -1, '#ff5a3c', 9); pop('RAGE!', '#ff5a3c', f.side); }
  if (f.rage && !f.dead && tick % 2 === 0) parts.push({ k: 'au', b: 1, x: f.x + rnd(-32, 32), y: FLOOR - f.y - rnd(0, 130), vx: 0, vy: -rnd(1.4, 3.4), g: 0, l: rnd(12, 24), m: 24, r: rnd(5, 10) });
  if (canBreak(f) && (reads(f) ? f.tap && f.tap.k === 'X' && tick - f.tap.t <= 8 : f.ai.cbAt && tick >= f.ai.cbAt)) breaker(f);
  if (live) tryAct(f);
  switch (f.st) {
    case 'idle':
      f.vx = 0; f.chain = 0; f.jatk = 0;
      f.prox = live && [4, 1].includes(f.dir) && ((o.st === 'atk' && o.mv.box && o.t < o.mv.s + o.mv.a && Math.abs(o.x - f.x) < 150) || shots.some(s => s.own === o && Math.abs(s.x - f.x) < 110));
      if (live && G.phase === 'fight' && f.chg && f.meter < METER) { f.set('charge'); break; }
      if (live) { if (f.dir >= 7) { f.set('jump', { jd: f.dir === 9 ? 1 : f.dir === 7 ? -1 : 0, hi: human(f) && recent(f, [1, 2, 3], 9) }); break; } if (f.dir === 3) f.vx = .95 * f.face; if (f.dir === 1 && !f.prox) f.vx = -.85 * f.face; if (f.dir === 6) f.vx = f.C.walk * f.face; if (f.dir === 4 && !f.prox) f.vx = -f.C.back * f.face; }
      f.wk = (f.wk || 0) + f.vx * f.face; break;
    case 'dash': { if (f.wave) { const n = 19; f.vx = f.face * 9.2 * Math.max(0, 1 - MX.pow(f.t / n, 2.2)); if (f.ew && f.foe.st === 'kd') f.vx = f.face * clamp(((f.foe.x - f.x) * f.face - 52) / 3, 0, Math.abs(f.vx)); if (f.t === 1) { dust(f.x, 6); Snd.play('slick'); f.waves = tick - (f.waveAt || -99) < 24 ? f.waves + 1 : 0; f.waveAt = tick; } f.waveAt = tick; if (f.t % 2) parts.push({ k: 'dot', x: f.x + rnd(-22, 22), y: FLOOR - rnd(2, 20), vx: -f.face * rnd(1, 4), vy: -rnd(0, 1.6), g: 0, l: 13, m: 13, r: rnd(1.4, 2.8), c: f.t % 4 === 1 ? '#ffffff' : '#58c8ff' }); if (f.t % 5 === 2) parts.push({ k: 'bolt', x: f.x - f.face * 12, y: FLOOR - 8, a: f.face > 0 ? 3.3 : -.16, l: 8, m: 8, r: rnd(34, 58), c: '#8fe0ff', s: rnd(0, 99) }); if (f.again && f.t > 8) { f.set('dash', { back: 0, again: 0 }); Snd.play('jump'); break; } if (f.t > n) f.set('idle'); break; } const n = f.back ? 17 : 15, run = !f.back && f.dir === 6 && live && !(f.foe.ground && (f.foe.x - f.x) * f.face > 0 && Math.abs(f.foe.x - f.x) < 78) && f.x > 24 && f.x < STAGE_W - 24; f.vx = (f.back ? -13 : 13.6) * f.face * MX.pow(Math.max(0, 1 - f.t / n), 1.35); if (run && f.t > 5) { f.vx = f.face * Math.max(7.4, Math.abs(f.vx)); if (f.t > n && f.t % 9 === 0) { dust(f.x - f.face * 12, 2); Snd.play('land'); } } if (f.t === 1) { dust(f.x, 7); Snd.play('whiffL'); if (f.back) f.inv = 5; } if (f.t > n && !run) f.set('idle'); break; }
    case 'charge': {
      f.vx = 0; if (!f.chg || !live) { f.set('idle'); break; } const full = f.meter >= METER; f.meter = Math.min(METER, f.meter + .56); if (!full && f.meter >= METER) { Snd.play('full'); ring(f.x, FLOOR - 90, f.C.col); shards(f.x, FLOOR - 90, 1, f.C.col, 8); shards(f.x, FLOOR - 90, -1, f.C.col, 8); G.white = Math.max(G.white, 2); }
      if (f.t % 22 === 1) Snd.play('power'); if (f.t % 2) parts.push({ k: 'mote', x: f.x + rnd(-58, 58), y: FLOOR - rnd(0, 26), vx: 0, vy: -rnd(2, 5), g: 0, l: rnd(16, 30), m: 30, r: rnd(1.5, 3.4), c: MX.random() < .4 ? '#ffffff' : f.C.col }); if (f.t % 5 === 0) parts.push({ k: 'du', x: f.x + rnd(-50, 50), y: FLOOR, vx: rnd(-2.4, 2.4), vy: -rnd(.2, 1.2), g: 0, l: 18, m: 18, r: rnd(3, 6) });
      if (f.t % 17 === 0) parts.push({ k: 'bolt', x: f.x + rnd(-14, 14), y: FLOOR - rnd(50, 130), a: rnd(0, 6.28), l: 9, m: 9, r: rnd(30, 54), c: MX.random() < .5 ? '#ffffff' : f.C.col, s: rnd(0, 99) }); if (f.t > 8) G.shake = Math.max(G.shake, 1.1); break; }
    case 'land': f.vx *= .5; if (f.t > (f.hard || 3)) f.set('idle'); break;
    case 'jump':
      if (f.t < 4) f.vx = 0; else if (f.t === 4) { f.vy = f.hi ? 15.2 : 13.1; f.vx = f.jd * (f.hi ? 5.3 : 4.7) * f.face; f.y = 1; Snd.play('jump'); dust(f.x, f.hi ? 10 : 5); }
      break;
    case 'atk': {
      const m = f.mv, end = m.s + m.a + m.r; if (f.ground && !m.dash && !m.rise && !m.spin) f.vx *= .78;
      if (!m.air && !m.sp && f.t === m.s - 1 && !m.cr) f.vx = f.face * (1.8 + (m.lv || 0) * 1.5);
      if (m.rise) { if (f.t === m.s) { f.vy = 9.6; f.y = 1; f.vx = f.face * 3.9; Snd.play('rise'); } if (f.t >= m.s && f.t < 26) { if (f.id === 'ricky') flames(f.x + f.face * 26, FLOOR - f.y - 120, 3); if (m.flip) { if (f.t % 3 === 0) parts.push({ k: 'spoke', x: f.x + f.face * 8, y: FLOOR - f.y - 84, a: -f.t * .3, r: 74, l: 12, m: 12, c: f.C.col }); } else if (f.t % 4 === 0) parts.push({ k: 'swirl', x: f.x + f.face * 10, y: FLOOR - f.y - 60, a: f.t * .8, r: 46, l: 16, m: 16, c: f.C.col }); } if (f.t > m.s && f.ground) { if (!f.landed) { f.landed = f.t; f.vx = 0; Snd.play('land'); dust(f.x); } if (f.t - f.landed > 13) { f.landed = 0; f.set('idle'); } break; } }
      if (m.spin) { if (f.t >= m.s && f.t < m.s + m.a && f.t % 3 === 0) parts.push({ k: 'swirl', x: f.x, y: FLOOR - f.y - 118, a: f.t * .62, r: 92, l: 12, m: 12, c: f.C.col }); if (f.t < m.s + m.a) { f.y = f.t < m.s ? 0 : Math.min(7, (f.t - m.s) * 2, (m.s + m.a - f.t) * 2); f.vx = f.t < m.s ? 0 : f.face * 4.1; f.vy = 0; } else { f.y = 0; f.vx *= .6; } }
      if (m.dash) { f.vx = f.t >= m.s && f.t < m.s + m.a && !f.touched ? f.face * m.dash : f.vx * .7; if (m.volley !== 'card' && m.volley && f.touched && f.t < m.vs) { if (f.touched === 1) { f.touched = 2; dust(f.x, 6); Snd.play('jump'); } f.vx = -f.face * 6.4; } if (f.t >= m.s && f.id === 'ricky') flames(f.x, FLOOR - 40, 2); if (f.t === m.s) dust(f.x, 9); }
      if (m.summon && f.t === m.s && f.id === 'clem') { G.al = { L: LOOK.budhi, id: 'budhi', st: 'ride', t: 0, by: f, x: f.face > 0 ? G.cam - 90 : G.cam + W + 90, y: 0, face: f.face, dir: f.face, pose: PO.ride, cloth: { sw: 0, d: 0 }, turn: 0, spin: 0, pass: 0, n: 0 }; Snd.play('bell'); }
      else if (m.summon && f.t === m.s) G.al = { L: LOOK[HELP[f.id][0]], id: HELP[f.id][0], sw: HELP[f.id][1], st: 'in', t: 0, by: f, x: o.x, y: 400, tx: o.x, face: f.face, pose: PO.drop, cloth: { sw: 0, d: 0 }, turn: 0, k: 0, mt: 0, life: 0, mode: 'draw' };
      if (m.vape) {
        if (f.t === 13) Snd.play('inhale'); if (f.t === m.s) { Snd.play('puff'); f.hp = Math.max(1, f.hp - 28); f.flash = 3; pop('-28', '#ff7a6a', f.side); }
        // the show: big slow rings first, then small quick ones that shoot through the middle of them
        const o_ = [[0, 25, 3.1], [5, 21, 3.7], [10, 17, 4.6], [15, 10, 7.4], [19, 8, 8.2]].find(q => f.t === m.s + q[0]); if (o_) { parts.push({ k: 'oring', x: f.x + f.face * 50, y: FLOOR - 136, vx: f.face * o_[2], vy: -.12, g: 0, l: 46, m: 46, r: o_[1], dr: .972, s: rnd(0, 6) }); if (o_[0]) Snd.play('whiffL'); }
        if (f.t >= m.s && f.t < m.s + m.a && f.t % 3 === 0) parts.push({ k: 'vp', x: f.x + f.face * 48, y: FLOOR - 136 + rnd(-3, 3), vx: f.face * rnd(1, 2.6), vy: -rnd(.1, .7), g: -.012, l: rnd(12, 20), m: 26, r: rnd(3, 6), dr: .93 });
      }
      if (m.shoot && f.t < m.s) f.vx = f.face * m.shoot;
      if (m.sweep) { const on = f.t > 4 && f.t < m.s + m.a; if (on) f.vx = f.touched ? 0 : f.face * 4.6; if (f.t === 5) { Snd.play('whiffH'); dust(f.x, 4); } if (f.t >= m.s - 6 && f.t < m.s + m.a && f.t % 3 === 0) parts.push({ k: 'swirl', x: f.x + f.face * 10, y: FLOOR - 8, a: f.t * .55, r: 88, l: 12, m: 12, c: f.C.col }); if (f.t >= m.s && f.t < m.s + 4) parts.push({ k: 'du', x: f.x + f.face * rnd(50, 110), y: FLOOR, vx: f.face * rnd(1, 3), vy: -rnd(.4, 1.4), g: 0, l: 18, m: 18, r: rnd(3, 7) }); }
      if (m.bell && f.t >= m.s - 5 && f.t < m.s) f.vx = f.face * 6;
      if (m.drop && f.t === m.s) { f.itemGone = 1; shots.push({ own: f, it: m.item, x: f.x + f.face * 40, y: f.y + 104, vx: f.face * 7.6, dy: 4.6, t: 0, hits: 1, cd: 0, m: { shot: 1, d: 70, hs: 24, bs: 15, lv: 1, chip: 1, sp: 1, push: 3, ...(m.item === 'bag' ? { bag: 1, d: 78 } : m.item === 'ream' ? { ream: 1, d: 76 } : m.item === 'hotsteak' ? { d: 76, steak: 1 } : m.item === 'suitcase' ? { d: 76, bagged: 1 } : m.item === 'breaker' || m.item === 'smartmeter' ? { d: 74, hs: 28 } : {}) } }); Snd.play('whiffH'); }
      if (m.drive) driveIn(f, m);
      if (m.bay || m.tower) { if (f.t === 1) { f.yx = f.x; Snd.play('lever'); dust(f.x + f.face * (m.bay ? -34 : 58), 9); G.shake = Math.max(G.shake, 4); } if (m.bay && f.t === 8) Snd.play('hum'); if (m.tower && f.t === m.s) Snd.play('zap'); }
      if (m.fines) { if (f.t === 1) { f.bub = { t: 'YOUR HOME INSTALL IS NON-COMPLIANT!', l: 84, m: 84, shout: 1 }; Snd.say('Your home install is non compliant!', 0, 1); } if (f.t >= m.s && f.t < m.s + 54 && (f.t - m.s) % 6 === 0) { const i = (f.t - m.s) / 6, z = i === 8; shots.push({ own: f, it: 'fine', n: i, x: f.x + f.face * 58, y: [120, 100, 132, 110, 92, 126, 104, 118, 108][i], vx: f.face * 12.5, t: 0, hits: 1, cd: 0, m: { shot: 1, d: z ? 88 : 52, hs: 27, bs: 14, lv: z ? 2 : i % 2, chip: 1, sp: 2, push: .7, ...(z ? { kd: 1, vx: 5.6, vy: 7.6 } : {}) } }); Snd.play('whiffH'); if (z) Snd.play('VE'); } }
      if (m.fence && f.t >= m.s && f.t < m.s + m.a) { if ((f.t - m.s) % 7 === 0) Snd.play('clack'); if (f.t % 4 === 0) dust(f.x + f.face * 60, 2); }
      if (m.stick && f.t === m.s) Snd.play('zap');
      if (m.sled && f.t >= m.s && f.t < m.s + m.a) { if ((f.t - m.s) % 7 === 0) Snd.play('land'); if (f.t % 3 === 0) dust(f.x + f.face * 50, 2); }
      if (m.train) { if (f.t === m.s - 6) Snd.play('zoomup'); if (f.t >= m.s && f.t < m.s + m.a && f.t % 3 === 0) { dust(f.x - f.face * 40, 2); if (f.t % 6 === 0) Snd.play('whiffL'); } }
      if (m.puff) { if (f.t >= m.s - 5 && f.t < m.s) f.vx = f.face * 3.4; if (f.t === m.s - 6) Snd.play('beeps'); if (f.t === m.s) { Snd.play('puff'); Snd.play('whiffH'); for (let i = 0; i < 10; i++) parts.push({ k: 'vp', x: f.x + f.face * 92, y: FLOOR - 118 + rnd(-5, 5), vx: f.face * rnd(3, 11), vy: rnd(-1.3, 1.3), g: 0, l: rnd(12, 22), m: 22, r: rnd(3, 8), dr: .88 }); } }
      if (m.powerup && f.t < 14) { if (f.t === 2) { Snd.play('charge'); ring(f.x, FLOOR - 90, '#9db0ff'); } for (let i = 0; i < 2; i++) parts.push({ k: 'dot', x: f.x + rnd(-34, 34), y: FLOOR - f.y - rnd(0, 60), vx: 0, vy: -rnd(4, 9), g: 0, l: 16, m: 16, r: rnd(1.6, 3.4), c: i ? '#ffffff' : '#9db0ff' }); }
      if (m.curl && f.t === m.s) { Snd.play('clang'); }
      if (m.haul) { if (f.t === 4) Snd.play('beeps'); if (f.t === m.s) { Snd.play('engine'); dust(f.x + f.face * 60, 5); shots.push({ own: f, it: 'haul', x: f.x + f.face * 66, y: 30, vx: f.face * 4.2, t: 0, big: 1, hits: 1, cd: 0, m: { shot: 1, d: 84, hs: 30, bs: 17, lv: 2, chip: 1, sp: 1, push: 5, haul: 1 } }); } }
      if (m.lock) { if (f.t === m.s - 3) Snd.play('whiffH'); if (f.t >= m.s - 6 && f.t < m.s) f.vx = f.face * 4.4; if (f.t === m.s + 1) { dust(f.x + f.face * 82, 9); Snd.play('clang'); Snd.play('land'); G.shake = Math.max(G.shake, 8); } }
      if (m.drum && f.t >= m.s && f.t < m.s + m.a) { if ((f.t - m.s) % 8 === 0) Snd.play('land'); if (f.t % 4 === 0) dust(f.x + f.face * 50, 2); }
      if (m.pack) { if (f.t === m.s - 3) Snd.play('whiffH'); if (f.t >= m.s - 6 && f.t < m.s) f.vx = f.face * 4.4; if (f.t === m.s + 1) { dust(f.x + f.face * 84, 8); Snd.play('land'); Snd.play('zap'); G.shake = Math.max(G.shake, 8); for (let i = 0; i < 5; i++) parts.push({ k: 'bolt', x: f.x + f.face * 84, y: FLOOR - 8, a: -.3 - i * .6, l: 12, m: 12, r: 30 + i % 3 * 14, c: VOLT[i % 3], s: i * 17 }); } }
      if (m.wire && f.t >= m.s - 5 && f.t < m.s) { f.vx = f.face * 3.4; if (f.t === m.s - 4) Snd.play('buzz'); }
      if (m.beam) { if (f.t === m.s) { Snd.play('beam'); G.white = 5; Snd.play('v' + f.C.v); } if (f.t >= m.s && f.t < m.s + m.a) { G.shake = Math.max(G.shake, 3.4); if (f.t % 18 === 0) Snd.play('beam'); for (let i = 0; i < 2; i++) parts.push({ k: 'mote', x: f.x + f.face * rnd(80, 420), y: FLOOR - 106 + rnd(-30, 30), vx: f.face * rnd(3, 8), vy: rnd(-1, 1), g: 0, l: 14, m: 14, r: rnd(1.5, 3.6), c: i ? '#ffffff' : '#ffd23f' }); } }
      if (m.chook && f.t === m.s) { shots.push({ own: f, it: 'chook', x: f.x + f.face * 56, y: 118, y0: 112, vx: f.face * 6.6, t: 0, hits: 1, cd: 0, m: { shot: 1, chook: 1, d: 82, hs: 25, bs: 16, lv: 1, chip: 1, sp: 1, push: 5 } }); Snd.play('chook'); Snd.play('whiffH'); feathers(f.x + f.face * 50, FLOOR - 112, f.face, 4); }
      if (m.heck && f.t === m.s) heckle(f);
      if (m.serve && f.t >= m.s && f.t < m.s + 27 && (f.t - m.s) % 9 === 0) { const i = (f.t - m.s) / 9; Snd.play('pock'); shots.push({ own: f, vol: 'pickle', n: i, x: f.x + f.face * 70, y: [120, 98, 76][i], vx: f.face * 10, t: 0, hits: 1, cd: 0, m: { shot: 1, pk: 1, d: 40, hs: 26, bs: 14, lv: i > 1 ? 1 : 0, chip: 1, sp: 1, push: 1.6 } }); }
      if (m.roast) { if (f.t === 4) Snd.play('mic'); if (f.t >= m.s && f.t < m.s + 48 && (f.t - m.s) % 12 === 0) { const i = (f.t - m.s) / 12; shots.push({ own: f, it: 'word', big: 1, txt: [INSULT[0], (ROAST[o.id] || { w: JAB }).w[0], INSULT[3], INSULT[2]][i], n: i, x: f.x + f.face * 80, y: [112, 92, 120, 80][i], vx: f.face * 14, t: 0, hits: 1, cd: 0, m: { shot: 1, word: 1, d: 48, hs: 40, bs: 18, lv: 2, chip: 1, sp: 3, push: 3, cine: 'roast' } }); Snd.play('slam'); Snd.play(i % 2 ? 'oC' : 'vC'); G.shake = Math.max(G.shake, 7); } }
      if (m.proj && f.id === 'clem' && f.t === m.s && tick - (f.clipAt ?? -999) > 420) { f.clipAt = f.quipAt = tick; f.bub = { t: ['Looks like you need cable management!', 'Looks like a paper clip to me', 'Return of the paperclip'][(f.clipN = (f.clipN ?? -1) + 1) % 3], l: 80, m: 80 }; }
      if (m.drone) { if (f.t === m.s) { Snd.play('whirr'); f.bub = { t: 'But does it fly?', l: 46, m: 46 }; f.quipAt = tick; } if (f.t % 4 === 0) parts.push({ k: 'dot', x: f.x + rnd(-40, 60), y: FLOOR - f.y - 180, vx: 0, vy: rnd(3, 6), g: 0, l: 12, m: 12, r: 1.6, c: '#ffffff' }); }
      if (m.crab && f.t >= m.s && f.t < m.s + m.a) { f.vx = f.touched ? f.face * 3 : f.vx; if (f.t % 6 === 0) Snd.play('snip'); if (f.t % 3 === 0) dust(f.x - f.face * 30, 1); }
      if (m.devil) { // up on the wings, sweep the beams from under him out to 45 degrees, glide down
        if (f.t < 2) { f.y0 = f.y; if (f.t) dust(f.x, 8); } if (f.t < m.s + m.a + 3) { const u = clamp((f.t - 3) / 15, 0, 1); f.y = Math.max(.1, f.y0 + ((m.far ? 98 : 66) - f.y0) * (1 - (1 - u) * (1 - u) * (1 - u)) + MX.sin(f.t * .3) * 3 * u); f.vy = 0; f.vx *= .6; } else { f.vy = Math.max(f.vy, -4.6); } if (f.t % 15 === 5) Snd.play('flap');
      }
      if (m.dive) { if (f.t === m.s) { f.y = 1; f.vy = 6; f.vx = f.face * 9.2; Snd.play('whiffH'); dust(f.x, 6); } else if (f.touched) f.vx *= .8; if (f.y > 0 && f.t % 3 === 0) parts.push({ k: 'dot', x: f.x - f.face * 50, y: FLOOR - f.y - rnd(20, 60), vx: -f.face * 2, vy: 0, g: 0, l: 12, m: 12, r: 1.8, c: '#ffffff' }); }
      if (m.back) { if (f.t < 9) f.vx = -f.face * 5.2; else if (f.t >= m.s - 4 && f.t < m.s + 2) f.vx = f.face * 8.4; if (f.t === 2) dust(f.x, 3); }
      if (m.gut && f.t >= m.s - 5 && f.t < m.s) f.vx = f.face * 3.6; if (m.twin && [m.s - 2, m.s + 10].includes(f.t)) { f.vx = f.face * 5; Snd.play('whiffH'); }
      if (m.axe) { if (f.t === m.s - 3) Snd.play('whiffH'); if (f.t >= m.s - 6 && f.t < m.s) f.vx = f.face * 4; if (f.t === m.s + 1) { const X = f.x + f.face * 74; dust(X, 9); G.shake = Math.max(G.shake, 6); Snd.play('land'); for (let i = 0; i < 7; i++) parts.push({ k: 'box', x: X, y: FLOOR - 3, vx: rnd(-4, 4), vy: -rnd(2, 6), g: .4, l: 30, m: 30, rt: rnd(0, 6), rv: rnd(-.3, .3), c: ['#cbb3a8', '#a98f88', '#8d9099'], w: rnd(4, 8) }); } }
      if (m.volt && !m.rise && f.t === m.s) { Snd.play('volt'); if (!m.low && !m.back && !m.gut) { f.vx = f.face * (f.ew && f.foe.st === 'kd' ? clamp(((f.foe.x - f.x) * f.face - 52) / 4, 0, 5) : 5); G.shake = Math.max(G.shake, 3); } }
      if (m.laser || m.devil) { if (f.t === 3 || (m.far && f.t === 22)) Snd.play('charge'); if (m.far && f.t > 14 && f.t < m.s) { const X = f.x + f.face * 246; if (f.t % 3 === 0) parts.push({ k: 'dot', x: X + rnd(-16, 16), y: FLOOR - 2, vx: 0, vy: -rnd(1, 3), g: 0, l: 14, m: 14, r: rnd(1.5, 3), c: DEVC[f.t % 3] }); } if (f.t === m.s) Snd.play('v' + f.C.v); if (f.t >= m.s && f.t < m.s + m.a) { if (m.laser) { if ((f.t - m.s) % 11 === 0) Snd.play('laser'); G.shake = Math.max(G.shake, 2); parts.push({ k: 'dot', x: f.x + f.face * stare(f), y: FLOOR - 138, vx: -f.face * rnd(0, 5), vy: rnd(-4, 3), g: .2, l: 18, m: 18, r: rnd(1.5, 3.2), c: DEVC[f.t % 3] }); } else { const X = f.x + f.face * laserX(f); if ((f.t - m.s) % 11 === 0) Snd.play('laser'); G.shake = Math.max(G.shake, 2.6); parts.push({ k: 'scorch', x: X, y: FLOOR + 1, vx: 0, vy: 0, g: 0, l: 46, m: 46, r: 13 }); parts.push({ k: 'dot', x: X, y: FLOOR - 4, vx: rnd(-3, 3), vy: -rnd(2, 7), g: .3, l: 22, m: 22, r: rnd(1.5, 3.4), c: DEVC[f.t % 3] }); if (f.t % 4 === 0) parts.push({ k: 'du', x: X, y: FLOOR, vx: rnd(-1, 1), vy: -rnd(1, 2.2), g: 0, l: 22, m: 22, r: rnd(4, 8) }); } } }
      if (m.ride) { if (f.t === 4) { Snd.play('bell'); dust(f.x, 5); } if (f.t >= m.s && f.t < m.s + m.a) { if (f.t % 9 === 0) Snd.play('freewheel'); if (f.t % 3 === 0) dust(f.x - f.face * 40, 1); } }
      if (m.lob && f.t === m.s) { const B = m.lob === 'bottle'; f.itemGone = 1; shots.push({ own: f, lob: m.lob, x: f.x + f.face * (m.lob === 'bin' ? 84 : 52), y: m.lob === 'bin' ? 44 : 140 + f.y * .8, vx: f.face * (B ? 7.2 : m.lob === 'bin' ? 7.4 : m.lob === 'box' ? 5.2 : 4.6), vy: B ? 4 : m.lob === 'bin' ? 3.6 : 5.4, t: 0, hits: 1, cd: 0, m: { shot: 1, lob: 1, d: B ? 94 : 96, hs: 26, bs: 18, lv: 2, chip: 1, sp: 1, ...(B ? { push: 6 } : { kd: 1, vx: 3.4, vy: 8.6 }) } }); Snd.play('whiffH'); }
      if (m.volley && f.t >= m.vs && f.t < m.vs + 25 && (f.t - m.vs) % 6 === 0) {
        const i = (f.t - m.vs) / 6, C = m.volley === 'card'; shots.push({ own: f, vol: m.volley, n: i, x: f.x + f.face * 64, y: [118, 98, 132, 108, 122][i], vx: f.face * 9.6, t: 0, hits: 1, cd: 0, m: { shot: 1, d: C ? 60 : 46, hs: C ? 40 : 22, bs: 15, lv: C ? 2 : 1, chip: 1, sp: 3, push: 2.4, ...(C ? { cine: 'drop' } : {}) } }); Snd.play('whiffH'); if (i === 0) Snd.play('v' + f.C.v); }
      if (m.proj && f.t === m.s) { const S = m.proj === 2; ring(f.x + f.face * 58, FLOOR - 106, f.C.col); shards(f.x + f.face * 50, FLOOR - 106, f.face, f.C.col, S ? 16 : 7); f.vx = -f.face * (S ? 5 : 2); if (S) { G.shake = 9; G.white = 5; G.kick = .2; } shots.push({ own: f, x: f.x + f.face * 62, y: 106, vx: f.face * (S ? 6.4 : f.id === 'ricky' ? 4.6 : 5.3), t: 0, S, hits: S ? 5 : 1, cd: 0, m: { shot: 1, d: S ? 78 : 76, hs: 22, bs: 15, lv: S ? 2 : 1, chip: 1, sp: S ? 2 : 1, push: S ? 2 : 5.4 } }); Snd.play(f.id === 'ricky' ? 'fire' : f.id === 'arbess' ? 'zap' : 'whiffH'); }
      if (m.box && f.t >= m.s && f.t < m.s + m.a && f.hitN < (m.hits || 1) && f.t >= f.nextHit) {
        const bx = [m.box[0], m.box[1], m.box[2] + f.y, m.box[3] + f.y]; if (o.st === 'kd' && !m.sp && f.ground && f.combo > 0) { bx[1] += 12; bx[2] = Math.min(bx[2], 40); bx[3] = Math.max(bx[3], 205); } // punches and kicks reach up to someone already in the air
        if (overlap(f.x, f.face, m.far ? [laserX(f) - 24, laserX(f) + 26, 0, 92] : m.devil ? [laserX(f) - 70, laserX(f) + 20, 0, 118] : m.laser ? [20, Math.max(24, (f.t - m.s) * 52), 118, 150] : bx, o)) { const hx = clamp(o.x - f.face * 12, Math.min(f.x, f.x + f.face * m.box[1]), Math.max(f.x, f.x + f.face * m.box[1])), hy = FLOOR - clamp((bx[2] + bx[3]) / 2, o.y + 20, o.y + 145); if (strike(f, o, m, hx, hy, f.hitN + 1 >= (m.hits || 1))) { f.touched = 1; f.hitN++; f.nextHit = f.t + (m.gap || 99); } }
      }
      if (f.st !== 'atk') break;
      if (m.grab && f.t === m.s && o.ground && Math.abs(o.x - f.x) < (m.range || 72) && ['idle', 'block', 'dash', 'atk'].includes(o.st) && !(o.mv && o.mv.sp) && !o.inv) { f.set('throwing'); o.set('thrown', { tech: !human(o) && G.level >= 0 && MX.random() < [.08, .25, .45][G.level] ? 4 + (MX.random() * 4 | 0) : 0 }); f.combo = 0; o.face = -f.face; Snd.play('v' + f.C.v); break; }
      if (!m.air && !m.rise && f.t >= end) f.set('idle');
      break;
    }
    case 'throwing': f.vx = 0; if (f.t === 20) { if (o.side === G.me && G.stats) G.stats.thrown++; const d = Math.min(o.hp - 0, f.id === 'james' ? 150 : 130); o.set('kd'); o.y = 60; o.vy = 5; o.vx = f.face * 5.4; o.juggle = 9; o.hp = Math.max(0, o.hp - d); f.combo = 1; f.comboDmg = d; f.meter = Math.min(METER, f.meter + 8); Snd.play('hitH'); G.shake = 6; G.hitstop = 6; if (o.hp <= 0) ko(f, o, 2); } if (f.st === 'throwing' && f.t > 40) f.set('idle'); break;
    case 'thrown': if (f.t <= 8 && G.phase === 'fight' && (reads(f) ? f.tap && f.tap.k === 'T' && tick - f.tap.t <= 11 : f.tech && f.t === f.tech)) { breakThrow(o, f); break; } f.x += (o.x + o.face * (f.t < 8 ? 40 : 8) - f.x) * .4; f.y = f.t < 6 ? 0 : Math.min(96, (f.t - 6) * 12); f.vy = 0; f.vx = 0; break;
    case 'parry': f.vx = 0; if (f.t > 9) f.set('idle'); break;
    case 'block': f.vx *= .84; if (f.t >= f.stun) f.set('idle'); break;
    case 'hit': f.vx *= .86; if (f.how === 'wnd' && f.t % 15 === 8) { Snd.play('whiffL'); for (let i = 0; i < 3; i++) parts.push({ k: 'vp', x: f.x + f.face * 34, y: FLOOR - 104, vx: f.face * rnd(1, 2.2), vy: rnd(-.6, .4), g: 0, l: 16, m: 16, r: rnd(3, 6), dr: .93 }); } if (f.t >= f.stun) { f.set('idle'); } break;
    case 'down': f.vx *= .8; floored(f, live); break;
    case 'roll': { const n = 27; f.vx = f.face * f.rd * 7.6 * (1 - .55 * f.t / n); if (f.t % 6 === 1) dust(f.x, 2); if (f.rd > 0 && live && f.t > 4 && (human(f) ? f.tap && f.tap.k === 'P' && tick - f.tap.t <= 13 : f.wkD && f.t === 13)) { f.tap = null; f.face = Math.sign(o.x - f.x) || f.face; f.start(WAKE.D, 'dive'); Snd.play('v' + f.C.v); break; } if (f.t > n) f.set('idle'); break; }
    case 'getup': f.vx = 0; if (f.t > 17) { f.set('idle'); f.inv = 6; } break;
  }
  if (f.st === 'kd' && !f.dead && !f.away && !G.cine && f.y > 96 && f.vy > 0) f.vy *= .55; // juggled: held down where the camera can keep them in view
  if (f.y > 0 && !['thrown', 'cine'].includes(f.st) && !(f.st === 'atk' && (f.mv.spin || (f.mv.devil && f.t < f.mv.s + f.mv.a + 3)))) {
    f.vy -= f.st === 'jump' || (f.st === 'atk' && f.mv.air) ? .63 : .56; f.y += f.vy;
    if (f.y <= 0) {
      f.y = 0;
      if (f.st === 'kd') { if (f.bnc && !f.bounced) { f.vy = 6.2; f.y = 1; f.bounced = 1; f.bnc = 0; f.air = 'spin'; dust(f.x, 16); ring(f.x, FLOOR - 4, '#ffffff'); G.shake = Math.max(G.shake, 9); Snd.play('slam'); } else if (f.vy < -6 && !f.bounced) { f.vy = 3; f.y = 1; f.bounced = 1; } else { f.set('down'); f.bounced = 0; f.bnc = 0; } Snd.play('fall'); dust(f.x, 8); G.shake = Math.max(G.shake, 4); }
      else if (f.st === 'jump' || (f.st === 'atk' && f.mv.air)) { f.hard = f.mv && f.mv.dive ? 15 : 3; f.set('land'); f.vx = 0; f.jatk = 0; Snd.play('land'); dust(f.x, 5); }
      f.vy = 0;
    }
  }
  f.x += f.vx;
}
// ---------- Maccas: take a hit at either end of the dining room and you go out through the window, unhurt, into the car park ----------
function smashCheck() {
  if (Stage.id !== 'maccas' || G.zone || G.demo || G.cine || G.al || G.car || G.roast || G.freeze > 0 || !(G.phase === 'fight' || (G.phase === 'ko' && G.pt < 60))) return;
  for (const d of F) { const a = d.foe, dir = d.x <= 35 ? -1 : d.x >= STAGE_W - 35 ? 1 : 0; if (!dir || !['hit', 'kd'].includes(d.st) || d.vx * dir < 1 || (a.st === 'atk' && a.mv.sp > 1) || a.st === 'cine') continue;
    G.smash = { a, d, dir, t: 0 }; a.set('idle'); a.y = a.vx = a.vy = 0; a.hold = 0; a.tap = d.tap = null; a.face = dir; d.face = -dir; d.vx = 0; d.elec = d.zap = 0; shots = []; Snd.play('crack'); G.shake = 6; return; }
}
function stepSmash() {
  const s = G.smash, { a, d, dir } = s, t = ++s.t, glass = (x, n, v) => { for (let i = 0; i < n; i++) parts.push({ k: 'gl', x: x + rnd(-10, 10), y: FLOOR - rnd(4, 196), vx: dir * rnd(.2, v) * rnd(.3, 1), vy: -rnd(-2, 4.4), g: .34, l: rnd(30, 62), m: 62, r: rnd(1.4, 4) * (i % 6 ? 1 : 2), rt: rnd(0, 6), rv: rnd(-.3, .3), c: i % 4 }); };
  a.t++; d.t++; if (d.flash > 0) d.flash--; if (G.fin) G.fin.l = Math.max(G.fin.l, 2);
  if (t === 8) { Snd.play('smash'); Snd.play('o' + d.C.v); G.shake = 11; G.white = 1; buzz(40); d.set('kd'); d.y = Math.max(d.y, 14); d.vy = 4.6; glass(d.x + dir * 8, 84, 9); pop('OUT THE WINDOW!', '#8fe0ff', a.side); }
  if (t < 20) a.x -= dir * Math.max(0, 5 - t * .25); // room to see it happen
  if (t > 8 && t < 54) { d.x += dir * (t < 24 ? 1.7 : 10); d.y = Math.max(4, d.y + d.vy); d.vy -= .3; if (t % 5 === 0) glass(d.x, 3, 5); }
  if (t < 54) { G.cam += ((dir > 0 ? STAGE_W - W + 92 : -92) - G.cam) * .13; G.cam = Math.round(G.cam * 2) / 2; } // look out past the end of the room
  const run = (v) => { a.x += dir * v; if (t % 9 === 0) { Snd.play('land'); dust(a.x - dir * 14, 2); } };
  if (t === 27) { a.set('run'); a.face = dir; } if (t >= 27 && t < 54) run(Math.min(8.2, (t - 26) * .9)); // and straight out after them
  if (t === 54) { // cut: the car park, both already out there, nothing carried over from inside
    G.zone = 1; G.wet = null; parts = []; pops = []; G.shake = 0; const L = dir > 0; d.x = L ? 480 : 480; d.y = 92; d.vy = 0; d.vx = dir * 3; d.set('kd'); a.y = 0; a.set('run'); for (const f of F) f.trail.forEach(T => { T.l = 0; }); G.cam = clamp(d.x - dir * 75 - W / 2, 0, STAGE_W - W); a.x = dir > 0 ? G.cam - 70 : G.cam + W + 70; glass(d.x - dir * 20, 26, 7); }
  if (t > 62 && a.st === 'run') { run(7.4); if ((d.x - a.x) * dir < 138) { a.set('idle'); dust(a.x + dir * 16, 6); } }
  if (t > 54 && d.st === 'kd') { d.x += d.vx; d.y += d.vy; d.vy -= .42; if (d.y <= 0) { if (!s.b) { s.b = 1; d.y = 1; d.vy = 2.6; d.vx *= .6; } else { d.y = d.vx = d.vy = 0; d.set('down'); d.otg = 2; } Snd.play('fall'); dust(d.x, 9); G.shake = Math.max(G.shake, 6); } }
  if (t > 90 && d.st === 'down' && a.st === 'idle') { G.smash = null; d.t = Math.min(d.t, 10); }
}
function separate() {
  const [a, b] = F; if (G.cine) return;
  if (![a, b].some(f => ['thrown', 'down', 'kd', 'throwing', 'roll'].includes(f.st)) && Math.abs(a.y - b.y) < 90) { const d = b.x - a.x, m = 50; if (Math.abs(d) < m) { const p = (m - Math.abs(d)) / 2, s = d < 0 || (d === 0 && a.side) ? -1 : 1; a.x -= s * p; b.x += s * p; } }
  for (const f of F) f.x = clamp(f.x, 34, STAGE_W - 34);
  const far = Math.abs(a.x - b.x) - 560; if (far > 0 && !a.flown && !b.flown) { // as far apart as the screen can show: whoever moved away is held there, the other one isn't touched
    const s = Math.sign(b.x - a.x), oa = Math.max(0, ((a.lx ?? a.x) - a.x) * s), ob = Math.max(0, (b.x - (b.lx ?? b.x)) * s), sum = oa + ob, e = Math.min(far, sum), left = far - e; a.x += s * ((sum ? e * oa / sum : 0) + left / 2); b.x -= s * ((sum ? e * ob / sum : 0) + left / 2);
  }
  a.lx = a.x; b.lx = b.x;
}
function shotHit(s, d) { const o = s.own, was = o.face; o.face = Math.sign(s.vx); const hit = strike(o, d, s.m, s.x + o.face * 14, FLOOR - s.y, true); o.face = was; return hit; }
// twenty-one years in the barrel, gone in a second: it goes everywhere, runs across the floor, then slowly dries up
const MALT = ['#e8a84a', '#c9782e', '#f0b45a', '#fff1c4', '#a85a1a'];
function whisky(x, y, d, floor) {
  for (let i = 0; i < 58; i++) { const a = rnd(0, 6.28), v = rnd(1.5, 9.5); parts.push({ k: 'malt', x: x + rnd(-5, 5), y: y + rnd(-5, 5), vx: MX.cos(a) * v + d * rnd(0, 2.6), vy: floor ? -rnd(1, 10) : MX.sin(a) * v * .8 - rnd(0, 4), g: .34, l: 110, m: 110, r: rnd(1.2, 4.6), z: rnd(-5, 26), c: MALT[i % 5] }); }
  for (let i = 0; i < 20; i++) parts.push({ k: 'gl', x, y, vx: rnd(-6, 6) + d * 1.5, vy: -rnd(1, 8), g: .34, l: rnd(40, 70), m: 70, r: rnd(1.6, 5.4), rt: rnd(0, 6), rv: rnd(-.35, .35), c: 4 + i % 3 });
  const B = []; for (let i = 0; i < 9; i++) B.push([rnd(-34, 34) + d * 8, rnd(-4, 5), rnd(9, 24), rnd(2, 4.6)]); wet({ x, y: FLOOR + 5, B, l: 480, m: 480, w: floor ? 0 : 16, n: rnd(0, 99) | 0 });
}
function wet(p) { (G.wet = G.wet || []).push(p); if (G.wet.length > 90) G.wet.splice(0, G.wet.length - 90); }
function stepWet() { // drops that reach the floor leave a spot where they land
  for (const p of parts) if (p.k === 'malt' && p.vy > 0 && p.y >= FLOOR + p.z * .6) { p.l = 0; if (p.r > 1.9) wet({ x: p.x, y: FLOOR + p.z * .6, r: p.r * 1.5, l: 200 + p.r * 50, m: 200 + p.r * 50, w: 0 }); }
  if (!G.wet) return; for (const p of G.wet) { if (p.w > 0) p.w--; else p.l--; } G.wet = G.wet.filter(p => p.l > 0);
}
function drawWet(g) {
  if (!G.wet) return; for (const p of G.wet) { if (p.w > 0) continue; const x = p.x - G.cam, age = p.m - p.l, dry = Math.min(1, p.l / (p.m * .7)), k = Math.min(1, .25 + age / 22) * (.55 + .45 * dry); g.globalAlpha = .78 * dry;
    if (p.B) { const all = (c, gr, dy) => { g.fillStyle = c; g.beginPath(); for (const [bx, by, rx, ry] of p.B) { g.moveTo(x + bx * k + rx * k + gr, p.y + by * k + dy); g.ellipse(x + bx * k, p.y + by * k + dy, Math.max(.5, rx * k + gr), Math.max(.4, ry * k + gr * .5), 0, 0, 6.3); } g.fill(); }; all('#8f4c12', 1.4, .6); all('#d08a34', -.6, 0); g.globalAlpha = .7 * dry; for (const [bx, by, rx, ry] of p.B.slice(0, 5)) el(g, '#ffe2a6', x + bx * k - rx * .25, p.y + by * k - ry * .3, rx * .34 * k, ry * .26 * k);
      for (let i = 0; i < 9; i++) { const a = (p.n + i * 37) % 97 / 97, b = (p.n + i * 61) % 89 / 89, X = x + (a - .5) * 96, Y = p.y + (b - .4) * 13, q = 1.2 + (i % 3) * .8; g.globalAlpha = Math.min(1, dry * 1.4); fb(g, '#7a3f10', [[X - q, Y + q * .8], [X + q, Y + q * .8], [X + q * .2, Y - q]]); fb(g, i % 2 ? '#fff1c4' : '#f0c27a', [[X - q * .7, Y + q * .4], [X + q * .7, Y + q * .4], [X + q * .1, Y - q * .7]]); } }
    else { el(g, '#8f4c12', x, p.y + .5, p.r * 1.5 * k + .8, p.r * .5 * k + .5); el(g, '#d9953e', x, p.y, p.r * 1.5 * k, p.r * .46 * k); }
  } g.globalAlpha = 1;
}
function stepShots() {
  for (const s of shots) {
    if (s.lob) { // lobbed: bombs bounce twice then go off, bottles smash on the first thing they meet
      const B = s.lob === 'bottle', d = s.own.foe; s.t++; s.vy -= B ? .34 : .4; s.x = clamp(s.x + s.vx, 20, STAGE_W - 20); s.y += s.vy; let floor = false;
      if (s.y < 14 && s.vy < 0) { s.y = 14; if (B) floor = true; else { s.vy *= -.55; s.vx *= .62; Snd.play('block'); dust(s.x, 2); } } if (s.lob === 'bomb' && s.t % 2) parts.push({ k: 'dot', x: s.x + 12, y: FLOOR - s.y - 20, vx: rnd(-1, 1), vy: -rnd(.4, 2), g: .1, l: 10, m: 10, r: 1.8, c: s.t % 4 === 1 ? '#ffd23f' : '#ff8a2b' });
      if (s.lob === 'box' && s.y <= 14.1) floor = true; const met = overlap(s.x, 1, [-15, 15, s.y - 15, s.y + 15], d) && d.inv <= 0; if (!met && !floor && s.t < (B ? 90 : 62)) continue;
      s.hits = 0; const X = s.x, Y = FLOOR - s.y;
      if (B) { Snd.play('glass'); Snd.play('splash'); G.shake = Math.max(G.shake, 6); whisky(X, Y, Math.sign(s.vx) || 1, floor); ring(X, Y, '#ffd96a'); }
      else if (s.lob === 'bin') { Snd.play('crash'); Snd.play('crunch'); G.shake = Math.max(G.shake, 9); parts.push({ k: 'boom', x: X, y: Y - 10, l: 22, m: 22, r: 58, C: 1 }); ring(X, Y, s.own.C.col); dust(X, 8); for (let i = 0; i < 16; i++) parts.push({ k: 'junk', x: X + rnd(-14, 14), y: Y - rnd(0, 30), vx: rnd(-7, 7), vy: -rnd(3, 11), g: .36, l: rnd(46, 74), m: 74, rt: rnd(0, 6), rv: rnd(-.3, .3), n: i }); }
      else if (s.lob === 'box') { Snd.play('bomb'); Snd.play('glass'); G.shake = Math.max(G.shake, 9); parts.push({ k: 'boom', x: X, y: Y - 10, l: 22, m: 22, r: 62, S: 1 }); ring(X, Y, '#bfe4ff'); for (let i = 0; i < 18; i++) parts.push({ k: 'specs', x: X + rnd(-10, 10), y: Y - rnd(0, 20), vx: rnd(-7, 7), vy: -rnd(3, 11), g: .32, l: rnd(48, 76), m: 76, rt: rnd(0, 6), rv: rnd(-.35, .35), n: i }); for (let i = 0; i < 6; i++) parts.push({ k: 'box', x: X, y: Y, vx: rnd(-5, 5), vy: -rnd(2, 7), g: .4, l: 34, m: 34, rt: rnd(0, 6), rv: rnd(-.3, .3), c: CARTON, w: rnd(8, 15) }); }
      else { Snd.play('bomb'); G.shake = Math.max(G.shake, 10); G.white = Math.max(G.white, 3); parts.push({ k: 'boom', x: X, y: Y - 14, l: 24, m: 24, r: 74, R: 1 }); flames(X, Y, 16); dust(X, 10); for (let i = 0; i < 8; i++) parts.push({ k: 'vp', x: X + rnd(-26, 26), y: Y - rnd(10, 60), vx: rnd(-1.5, 1.5), vy: -rnd(.6, 2.4), g: 0, l: rnd(26, 44), m: 44, r: rnd(9, 16), dr: .96 }); }
      const R = B ? 34 : 66; if (overlap(X, 1, [-R, R, 0, s.y + (B ? 24 : 84)], d)) { s.vx = d.x === X ? s.own.face : Math.sign(d.x - X); if (B && met) s.vx = Math.sign(d.x - s.own.x) || 1; if (shotHit(s, d)) s.own.touched = 1; } continue;
    }
    if (s.dy) { s.y -= s.dy; if (s.y < 12 && (s.it === 'hotsteak' || s.it === 'suitcase')) { s.hits = 0; const st = s.it === 'hotsteak'; Snd.play(st ? 'steam' : 'slam'); dust(s.x, 6); if (st) for (let i = 0; i < 8; i++) parts.push({ k: 'vp', x: s.x + rnd(-16, 16), y: FLOOR - 8, vx: rnd(-.6, .6), vy: -rnd(.8, 2.6), g: 0, l: 26, m: 26, r: rnd(5, 10), dr: .97 }); parts.push({ k: 'item', x: s.x, y: FLOOR - 16, vx: Math.sign(s.vx) * 2.4, vy: -5, g: .36, l: 30, m: 30, rt: 0, rv: Math.sign(s.vx) * .2, it: s.it, f: Math.sign(s.vx) }); continue; } if (s.y < 8 && s.it === 'bag') { s.hits = 0; Snd.play('splash'); noodle(s.x, FLOOR - 8, Math.sign(s.vx)); continue; } if (s.y < 8 && s.it === 'ream') { s.hits = 0; Snd.play('puff'); papers(s.x, FLOOR - 8, Math.sign(s.vx), 14); continue; } if (s.y < 8 && s.it === 'breaker') { s.hits = 0; Snd.play('zap'); for (let i = 0; i < 4; i++) parts.push({ k: 'bolt', x: s.x, y: FLOOR - 6, a: -rnd(.4, 2.7), l: 12, m: 12, r: rnd(26, 50), c: VOLT[i % 3], s: rnd(0, 99) }); continue; } if (s.y < 8) { s.hits = 0; Snd.play('glass'); shards(s.x, FLOOR - 6, Math.sign(s.vx), '#bfe4ff', 8); continue; } }
    if (s.own.id === 'song' && !s.it && s.t % 2 === 0) parts.push({ k: s.t % 6 ? 'dot' : 'bolt', x: s.x, y: FLOOR - s.y + rnd(-10, 10), vx: -s.vx * .3, vy: rnd(-1, 1), g: 0, l: 11, m: 11, r: s.t % 6 ? 2 : 24, a: rnd(0, 6.28), s: rnd(0, 99), c: s.t % 4 ? '#ffd23f' : '#58c8ff' });
    if (s.it === 'chook') { s.y = s.y0 + MX.sin(s.t * .22) * 15; if (s.t % 9 === 0) feathers(s.x, FLOOR - s.y, -Math.sign(s.vx), 1); if (s.t % 26 === 0) Snd.play('chook'); }
    s.t++; s.x += s.vx * (s.cd > 0 && s.S ? .25 : 1); if (s.cd > 0) s.cd--;
    if (s.own.id === 'james' && !s.vol && s.t % 2 === 0) parts.push({ k: 'cof', x: s.x - Math.sign(s.vx) * 16, y: FLOOR - s.y + 4, vx: -s.vx * .1, vy: rnd(-1, 1), g: .24, l: 20, m: 20, r: rnd(1.6, 3.2), c: ['#7a4a1e', '#a86a2c', '#fffaf0'][s.t % 3] });
    if (s.own.id === 'dan' && !s.it && s.t % 3 === 0) parts.push({ k: 'bolt', x: s.x + rnd(-16, 16), y: FLOOR - s.y + rnd(-14, 14), a: rnd(0, 6.28), l: 8, m: 8, r: rnd(16, 34), c: s.t % 2 ? '#ffd23f' : '#8fe0ff', s: rnd(0, 99) });
    if (s.own.id === 'ricky' && s.t % 2 === 0) flames(s.x - Math.sign(s.vx) * 12, FLOOR - s.y + 10, s.S ? 3 : 1);
    if (s.own.id === 'terry' && !s.vol && s.t % 3 === 0) parts.push({ k: 'dot', x: s.x, y: FLOOR - s.y + rnd(-14, 14), vx: -s.vx * .3, vy: 0, g: 0, l: 14, m: 14, r: 2, c: s.t % 2 ? '#ffe48a' : '#ffffff' });
    const d = s.own.foe, k = s.S || s.big ? 34 : 17;
    if (s.cd <= 0 && !s.past && overlap(s.x, 1, [-k, k, s.y - k, s.y + k], d) && shotHit(s, d)) { s.own.touched = 1; if (s.it === 'word') s.past = 1; else s.hits--; s.cd = 7; } // insults go straight through, so you can read them on the way out
    if (Math.abs(s.x - G.cam - W / 2) > 400) s.hits = 0;
  }
  if (shots.length > 1) { const [a, b] = shots; if (a.own !== b.own && !a.past && !b.past && Math.abs(a.x - b.x) < 40) { const n = Math.min(a.hits, b.hits); a.hits -= n; b.hits -= n; ring(a.x, FLOOR - a.y, '#ffffff'); Snd.play('hitM'); } }
  shots = shots.filter(s => s.hits > 0);
}

// ---------- CPU ----------
const LV = [{ blk: .22, aa: .12, can: .18, gap: 34, sp: .5, rage: .012 }, { blk: .5, aa: .4, can: .5, gap: 21, sp: .85, rage: .035 }, { blk: .78, aa: .75, can: .88, gap: 11, sp: 1.1, rage: .08 }];
function think(f) {
  const o = f.foe, A = f.ai, D = LV[G.level], dx = Math.abs(o.x - f.x);
  f.chg = A.chg > 0 && dx > 150 && !shots.some(s => s.own === o) && G.phase === 'fight' ? (A.chg--, 1) : (A.chg = 0); if (f.chg) { f.dir = 5; f.want = null; return; }
  if (G.level < 0 || G.phase !== 'fight') { A.block = 0; f.pw = -99; f.dir = 5; return; }
  f.want = null; f.pw = -99; if (A.block > 0) A.block--;
  // it remembers: the same move three times in the last six and it's expecting it
  if (o.st === 'atk' && A.logged !== tick - o.t && o.t < 3) { A.logged = tick - o.t; const L = A.log || (A.log = []); L.push(o.nm); if (L.length > 6) L.shift(); A.read = L.filter(q => q === o.nm).length >= 3 ? o.nm : null; if (A.read && MX.random() < [.3, .7, .95][G.level]) A.expect = o.nm; else A.expect = null; }
  const readIt = A.expect && o.st === 'atk' && o.nm === A.expect;
  if (readIt && (o.mv.proj || o.mv.lob || o.mv.chook) && o.t < o.mv.s + 4 && f.free && f.ground && dx > 150 && dx < 420 && !A.hop) { A.hop = o.mv; A.dir = 9; A.hold = 8; f.dir = 9; return; } // jumps the fireball it saw coming
  if (o.st !== 'atk') A.hop = null;
  if (o.st === 'atk' && o.mv !== A.seen && readIt && dx < 180 && !(o.mv.proj || o.mv.lob)) { A.seen = o.mv; A.block = o.mv.s + o.mv.a + 10; A.low = !!o.mv.low; }
  // punish: it blocked something slow to recover, so it hits back the moment it can move
  if (f.st === 'block' && o.st === 'atk' && o.mv && !A.pun) A.pun = o.mv;
  if (A.pun && f.free && f.ground) { const m = A.pun; A.pun = null; const left = o.st === 'atk' && o.mv === m ? (m.rise ? o.landed ? 13 - (o.t - o.landed) : 30 : m.s + m.a + m.r - o.t) : 0;
    if (left >= 5 && MX.random() < [.2, .6, .92][G.level] + (A.read ? .1 : 0)) { f.dir = 5; f.face = Math.sign(o.x - f.x) || f.face; if (dx < 125 && left >= 9) { f.want = G.level > 0 && MX.random() < .6 ? 'rise' : 'MP'; if (f.want === 'MP') A.q = ['#PP']; } else if (dx < 100) f.want = 'LP'; else if (left >= 16) f.want = 'fire'; A.block = 0; return; } }
  if (o.st === 'atk' && o.mv !== A.seen && (dx < 150 || o.mv.laser || o.mv.devil)) { A.seen = o.mv; A.under = 0; if (o.mv.far) { A.under = MX.random() < [.35, .6, .85][G.level] ? 1 : 0; A.block = 0; } else if (o.mv.laser) { if (MX.random() < D.blk + .1) { A.dir = 2; A.hold = 46; } } else if (MX.random() < D.blk) { A.block = o.mv.s + o.mv.a + 8; A.low = o.mv.nab ? MX.random() < .55 + G.level * .18 : o.mv.low ? MX.random() < .85 : o.mv.oh ? MX.random() < .15 : MX.random() < .4; } }
  if (o.st !== 'atk') A.seen = null;
  if (A.under && o.st === 'atk' && o.mv.far && o.t < o.mv.s + 30 && (f.st === 'idle' || f.st === 'dash')) { if (dx > 64 && dx < 470) { if (f.st === 'idle') f.set('dash', { back: 0, again: 0 }); f.dir = 6; } return; }
  const sh = shots.find(s => s.own === o && Math.sign(s.vx) === Math.sign(f.x - s.x) && Math.abs(s.x - f.x) < 120);
  if (sh && A.shot !== sh) { A.shot = sh; const knew = A.read && A.read === A.logN; if (MX.random() < D.blk + .15 + (A.read ? .25 : 0)) { if (MX.random() < (A.read ? .55 + G.level * .15 : .3) && Math.abs(sh.x - f.x) > 80 && !sh.S) { A.dir = 9; A.hold = 5; } else { A.block = 34; A.low = false; } } }
  if (f.st === 'atk' && f.touched && !A.did) { A.did = 1; const FT = strings(f.id).FIN, str = f.seq && !f.mv.sp && !FT[f.seq] && Object.keys(FT).filter(q => q.startsWith(f.seq)), caughtO = caught(o); if (f.mv.up && o.st === 'kd' && MX.random() < [.3, .65, .92][G.level]) A.q = ['^P']; else if (f.rage && !f.rageUsed && caughtO && f.combo > 1 && MX.random() < .1 + G.level * .2) A.q = ['rage']; else if (str && str.length && caughtO && MX.random() < [.16, .4, .62][G.level]) A.q = ['#' + str[MX.random() * str.length | 0].slice(0, f.seq.length + 1)]; else if (MX.random() < D.can && !f.mv.sp) { const hit = ['hit', 'kd'].includes(o.st), m = f.mv; if (f.meter >= METER && hit && MX.random() < .5) A.q = ['super']; else if (m.lv < 2 && MX.random() < .55) A.q = [m.lv ? (MX.random() < .5 ? 'HP' : 'cHP') : 'MP']; else A.q = [o.st === 'kd' ? 'rise' : ['fire', 'spin', 'rise'][MX.random() * (hit ? 3 : 1) | 0]]; } }
  if (f.st !== 'atk' || f.t < 3) A.did = 0; if (f.st === 'atk' && f.mv.sweep && f.t === f.mv.s + f.mv.a && MX.random() < (f.touched && o.st === 'hit' ? .55 + .15 * G.level : .25)) f.want = 'follow';
  if (A.q.length && (f.st === 'atk' ? f.t > f.mv.s + 1 : true)) { const q = A.q[0]; if (f.st === 'atk' || f.free) { f.dir = q[0] === 'c' ? 2 : 5; f.want = q.replace(/^c/, ''); if (f.st !== 'atk') A.q = []; else if (f.t > f.mv.s + f.mv.a + 9) A.q = []; } }
  if (A.block > 0) { f.dir = A.low ? 1 : 4; if (!['idle', 'block'].includes(f.st)) f.dir = 5; return; }
  if (o.st === 'jump' && o.y > 40 && o.vy < 0 && dx < 110 && f.free && !A.air) { A.air = 1; if (MX.random() < D.aa) { f.want = MX.random() < .6 ? 'rise' : 'HP'; if (f.want === 'HP') f.dir = 2; return; } }
  if (o.ground) A.air = 0;
  if (f.st === 'jump' && f.vy < 0 && f.y < 95 && dx < 100 && MX.random() < (A.read ? .45 + G.level * .2 : .25)) f.want = MX.random() < .5 ? 'HK' : 'HP';
  if (f.free && f.rage && !f.rageUsed && dx < 210 && !['down', 'getup'].includes(o.st) && MX.random() < D.rage) { f.want = 'rage'; return; }
  if (f.st === 'atk' && f.mv.ew && f.touched && !A.el && o.st === 'kd' && (f.ew || 0) < 3) { A.el = MX.random() < [.08, .3, .65][G.level] ? 1 : 2; } if (A.el === 1 && o.st === 'kd' && !o.away && (f.st === 'idle' || (f.st === 'atk' && f.mv.ew && f.touched && f.t > f.mv.s + 9))) { A.el = 3; f.set('dash', { back: 0, again: 0 }); return; } if (A.el === 3 && f.wave) { f.dir = 5; if (f.t > 2 && dx < 128) { f.want = 'volt'; A.el = 0; } return; } if (A.el && f.st !== 'atk' && !f.wave) A.el = 0;
  if (f.wave) { f.dir = 5; if (f.t > 6 && dx < 128) f.want = MX.random() < .7 ? 'volt' : 'hook'; else if (f.t > 9 && dx < 330 && MX.random() < .3) f.set('dash', { back: 0 }); return; }
  if (o.st === 'hit' && o.how === 'wnd' && f.free && dx < 230) { if (A.wd !== o.hitAt0) { A.wd = o.hitAt0; A.wg = MX.random() < [.3, .7, .95][G.level]; } if (A.wg) { if (dx > 96) { f.dir = 6; if (f.st === 'idle' && f.id !== 'terry') f.set('dash', { back: 0, again: 0 }); } else if (MX.random() < .5) { f.dir = 2; f.want = 'HP'; } else { f.dir = 5; f.want = MX.random() < .6 ? 'LP' : 'LK'; } return; } }
  if (--A.hold > 0) { f.dir = A.dir; return; } f.dir = 5;
  if (--A.t > 0 || !f.free) return; A.t = D.gap * rnd(.5, 1.4);
  const r = MX.random(), go = (d, h) => { A.dir = d; A.hold = h; A.t = h * .8; };
  if (o.st === 'down' && (o.otg || 0) < 2 && G.phase === 'fight') { if (dx > 96) return go(6, 9); if (r < .22 + G.level * .16) { if (f.S.axe) f.want = 'axe'; else { f.dir = 2; f.want = 'HK'; } return; } }
  if (['down', 'getup', 'roll'].includes(o.st)) return dx > 120 ? go(6, 18) : r < .5 ? go(4, 10) : go(2, 12);
  if (A.read && G.level >= 0 && dx > 130 && MX.random() < [.3, .65, .9][G.level]) { // it has seen the same move over and over: walk it down instead of trading
    const out = shots.find(s => s.own === o); if (out && Math.abs(out.x - f.x) < 150) { if (MX.random() < .6) return go(9, 5); A.block = 30; A.low = false; return; }
    if (f.id !== 'terry' && dx > 200 && MX.random() < .4) { f.set('dash', { back: 0, again: 0 }); return; } return go(6, rnd(10, 20)); }
  if (dx > 230 && f.meter < 85 && r > .9 - G.level * .03) { A.chg = 45 + MX.random() * 60; return; }
  if (f.id === 'clem' && MX.random() < .3 * D.sp) { if (dx < 230) { f.want = MX.random() < .6 ? 'crab' : 'serve'; return; } if (dx < 420) { f.want = 'serve'; return; } }
  if (f.id === 'terry' && MX.random() < .3 * D.sp) { if (dx < 112) { f.want = ['ehook', 'gut', 'axe', 'twin'][MX.random() * 4 | 0]; return; } if (dx > 210 && dx < 560 && MX.random() < .35) { f.want = 'devil'; return; } }
  if (f.id === 'terry' && dx > 105 && dx < 320 && MX.random() < .2 + G.level * .08) { f.set('dash', { back: 0 }); return; }
  if (f.id !== 'terry' && G.phase === 'fight' && MX.random() < .1 && (dx > 150 || dx < 85)) { f.set('dash', { back: dx < 85 ? 1 : 0, again: 0 }); if (dx > 230) { A.dir = 6; A.hold = 14 + MX.random() * 16; A.t = A.hold; } return; }
  if (dx > 250) { if (r < .34 * D.sp) f.want = f.meter >= METER && r < .1 && !['terry', 'james'].includes(f.id) ? 'super' : 'fire'; else if (r < .82) go(6, rnd(18, 40)); else go(9, 5); }
  else if (dx > 118) { if (f.meter >= METER && dx < 200 && r < .16) f.want = 'super'; else if (r < .15 * D.sp) f.want = 'fire'; else if (r < .27 * D.sp) f.want = f.S.laser && MX.random() < .4 ? 'laser' : f.S.alt && MX.random() < .5 ? 'alt' : 'spin'; else if (r < .42) go(9, 5); else if (r < .54) { f.dir = 2; f.want = 'HK'; } else if (r < .88) go(6, rnd(10, 26)); else go(4, 14); }
  else { if (r < .2) f.want = 'LP'; else if (r < .36) { f.dir = 2; f.want = 'LK'; } else if (r < .5) f.want = 'MP'; else if (r < .62) { f.dir = 2; f.want = 'MK'; } else if (r < .72 && dx < 70) f.want = 'throw'; else if (r < .77) f.want = 'HP'; else if (r < .8) f.want = f.S.vape && f.hp > 250 ? 'vape' : f.S.alt ? 'alt' : 'HP'; else if (r < .86) { f.dir = 2; f.want = 'HK'; } else go(r < .95 ? 4 : 1, 14); }
}

// ---------- rage arts catch anyone who presses a button instead of blocking ----------
function caughtOut(taps) { // from the moment the screen stops until the rush is over
  const a = F.find(f => f.st === 'atk' && f.mv && f.mv.sp === 3), o = a && a.foe; for (const f of F) if (f !== o) f.open = 0; if (!a) return; const m = a.mv;
  if (G.cine || a.touched || a.t > m.s + (m.a || 0)) { o.open = 0; return; }
  const n = G.net && G.net.now[o.side], g = G.net ? n && n.g : human(o) && !!(guardOn || held.B || held.pad), k = G.net ? n && n.tap : human(o) && o.tap && o.tap.t > G.rageT && o.tap.k; if (k && k !== 'B') o.open = 1;
  if (o.open && taps) { if (human(o) && (g || [1, 4].includes(o.dir))) o.late = 1; o.guard = false; o.dir = 5; o.ai.block = 0; o.chg = 0; if (o.tap && o.tap.k === 'X') o.tap = null; if (o.want === 'rage' || o.want === 'super') o.want = null; }
}

// ---------- pose for the current moment ----------
const ease = t => t * t * (3 - 2 * t), snap = t => 1 - (1 - t) * (1 - t) * (1 - t);
const RUN = [P({ h: 82, l: .34, hf: [36, 12], hn: [-22, 36], ff: [44, -12], fn: [-40, -26], f: 1 }), P({ h: 76, l: .3, hf: [-14, 38], hn: [34, 14], ff: [-38, -24], fn: [40, -10], f: 1 })];
function posed(f) {
  const S0 = f.id === 'james' ? PO.stJ : f.id === 'song' ? PO.stS : f.id === 'clem' ? PO.stC : ST;
  const t = f.t, to = (p, n, e = snap) => lerpPose(f.from, p, e(clamp(t / n, 0, 1)));
  if (G.freeze > 0 && G.freezeBy === f) { // the wind-up while the world is stopped
    if (f.id === 'james' && f.mv && f.mv.sp === 3) { const u = FZ - G.freeze; return u < 34 ? lerpPose(f.from, PO.smk, snap(clamp(u / 10, 0, 1))) : lerpPose(PO.smk, PO.snp, snap(clamp((u - 34) / 3, 0, 1))); }
    const u = FZ - G.freeze, R = f.id !== 'terry', su = f.mv && f.mv.sp === 2, A = f.id === 'james' ? PO.sal : f.id === 'arbess' && !su ? PO.fume : f.id === 'dan' && !su ? PO.gogg : f.id === 'vince' ? PO[su ? 'wchk' : 'fume'] : f.id === 'shin' ? PO.cst : f.id === 'energex' ? PO.fume : f.id === 'clem' ? PO[su ? 'rant0' : 'fume'] : f.id === 'song' ? PO[su ? 'pan0' : 'thumb'] : PO[R ? su ? 'call' : 'tug' : 'knot'], B = f.id === 'james' ? PO.td0 : f.id === 'arbess' && !su ? PO.hp0 : f.id === 'dan' && !su ? PO.hp0 : f.id === 'vince' ? PO.hp0 : f.id === 'shin' ? PO[su ? 'cp0' : 'ck0'] : f.id === 'energex' ? PO[su ? 'cmd' : 'hp0'] : f.id === 'clem' ? PO[su ? 'rant' : 'mc1'] : f.id === 'song' ? PO[su ? 'pan1' : 'gogg'] : PO[R ? su ? 'cmd' : 'gunUp' : su ? 'mUp' : 'bun'], q = u < 30 ? lerpPose(f.from, A, snap(clamp(u / 12, 0, 1))) : lerpPose(A, B, snap(clamp((u - 30) / 7, 0, 1)));
    if (u > 36) { q.x += MX.sin(tick * 2.4) * .9; q.h += MX.cos(tick * 3.1) * .6; } return q;
  }
  switch (f.st) {
    case 'land': return to(PO.pre, 3);
    case 'charge': { const q = to(PO.pwr, 9), k = clamp(t / 10, 0, 1); q.x += MX.sin(tick * 2.3) * .8 * k; q.h += MX.cos(tick * 2.9) * .7 * k; return q; }
    case 'atk': case 'cine': if (f.st === 'atk') {
      const m = f.mv, K = m.k.map(k => PO[k]), n = K.length, hit = K[n - 1];
      if (m.lunge) { // carry the wind-up in, then let it go the moment they're in range
        const near = f.touched || t >= m.s + m.a - 6; if (t < m.s) return to(K[0], m.s); if (!near) { const q = lerpPose(K[0], hit, .18); q.l += .1; return q; } if (f.nearAt == null || f.nearAt > t) f.nearAt = t; const u = t - f.nearAt; return t < m.s + m.a + 12 ? lerpPose(K[0], hit, snap(clamp(u / 3, 0, 1))) : lerpPose(hit, S0, ease(clamp((t - m.s - m.a - 12) / (m.r - 12), 0, 1)));
      }
      if (m.axe) { // the straight leg swings up to vertical, hangs, then drops like an axe
        const q = lerpPose(PO.ax, PO.ax, 0), up = snap(clamp(t / 8, 0, 1)), dn = clamp((t - m.s + 3) / 4, 0, 1) ** 1.5, a = Math.PI * (.12 + .9 * up) - Math.PI * .62 * dn, out = clamp((t - m.s - m.a - 4) / 12, 0, 1); q.l = -.62 * up + 1 * dn; q.hd = .3 * up - .3 * dn; q.h = 82 - 12 * dn; q.fnx = -4; q.fny = 0; q.ffx = q.x + 8 + MX.sin(a) * 85; q.ffy = Math.min(0, 9 - q.h + MX.cos(a) * 85); q.hnx = -36 + 10 * dn; return t < 5 ? lerpPose(f.from, q, t / 5) : out ? lerpPose(q, S0, ease(out)) : q;
      }
      if (m.twin && t >= m.s) { const u = t - m.s; if (u < 7) return PO.lk; if (u < 11) return lerpPose(PO.lk, PO.hk0, (u - 7) / 4); if (u < 20) return lerpPose(PO.hk0, PO.hk, snap(clamp((u - 11) / 2, 0, 1))); }
      if (m.devil) { const L = m.s + m.a; if (t < 5) return to(PO.dv0, 5); const q = t < L ? lerpPose(PO.dv0, PO.dv, snap(clamp((t - 5) / 9, 0, 1))) : lerpPose(PO.dv, PO.jt, clamp((t - L) / 18, 0, 1) * .6); q.ffy += MX.sin(t * .2) * 4; q.fny -= MX.sin(t * .2) * 4; return q; }
      if (m.flip && t >= m.s && !f.landed) { const u = clamp((t - m.s) / 32, 0, 1), q = lerpPose(hit, PO.jt, clamp((u - .55) / .3, 0, 1)); q.r = -Math.PI * 2 * (1 - (1 - u) ** 1.35); return q; }
      if (m.rise) { if (t < m.s) return to(K[0], m.s); if (f.landed) return lerpPose(PO.pre, S0, clamp((t - f.landed) / 13, 0, 1)); return f.vy > -1 ? lerpPose(K[0], hit, snap(clamp((t - m.s) / 4, 0, 1))) : lerpPose(hit, PO.jt, clamp((t - 24) / 12, 0, 1)); }
      if (m.sweep && t < 5) return to(PO.rp0, 5); if (t < m.s && !m.sweep) { if (n === 1) return to(hit, m.s); const seg = m.s / (n - 1), i = Math.min(n - 2, t / seg | 0), u = (t - i * seg) / seg; if (i === n - 2 && u > .6) return lerpPose(K[i], hit, (u - .6) / .4 * .8); return lerpPose(i ? K[i - 1] : f.from, K[i], snap(Math.min(1, u * 1.5)) * (i === 0 && !m.sp ? 1.08 : 1)); }
      if (m.ride && t >= m.s - 3 && t < m.s + m.a + 4) { const q = lerpPose(PO.ride, PO.ride, 0), a = t * .42; q.ffx = 3 + MX.cos(a) * 13; q.ffy = -24 + MX.sin(a) * 13; q.fnx = 1 - MX.cos(a) * 13; q.fny = -24 - MX.sin(a) * 13; q.h += MX.sin(a * 2) * 1.2; return q; }
      if (m.crab && t >= m.s && t < m.s + m.a) { const q = lerpPose(PO.crab, PO.crab, 0), a = t * .8; q.ffx += MX.sin(a) * 9; q.ffy = -Math.max(0, MX.cos(a)) * 9; q.fnx += MX.sin(a) * 9; q.fny = -Math.max(0, -MX.cos(a)) * 9; q.h += MX.sin(a * 2) * 2; const k = MX.sin(t * 1.05) * 9; q.hfx += k; q.hnx -= k; return q; }
      if (m.serve && t >= m.s && t < m.s + 27) { const u = ((t - m.s) % 9) / 9; return u < .4 ? PO.bn1 : lerpPose(PO.bn1, PO.bat, (u - .4) / .6); }
      if (m.roast && t >= m.s && t < m.s + 50) { const u = ((t - m.s) % 12) / 12; return u < .45 ? PO.mc1 : lerpPose(PO.mc1, PO.mc0, (u - .45) / .55 * .8); }
      if (m.rant && t >= m.s && t < m.s + 88) { const u = ((t - m.s) % 12) / 12, n = (t - m.s) / 12 | 0, q = lerpPose(PO.rant, PO.rant0, u < .45 ? 0 : (u - .45) / .55 * .7); if (n % 2) { const [a, b] = [q.hfx, q.hfy]; q.hfx = q.hnx; q.hfy = q.hny; q.hnx = a; q.hny = b; } q.f = 1; return q; }
      if (m.kit && t >= m.s && t < m.s + m.a + 2) return hit;
      if (m.sweep && t >= 5 && t < m.s) { const u = (t - 5) / (m.s - 5), q = lerpPose(PO.rp0, PO.rp, ease(clamp((u - .35) / .65, 0, 1))); q.tw = u * Math.PI * 2; return q; }
      if (m.fines && t >= m.s && t < m.s + 54) { const n = (t - m.s) / 6 | 0, u = ((t - m.s) % 6) / 6, q = u < .5 ? lerpPose(PO.toss, PO.toss, 0) : lerpPose(PO.toss, PO.toss0, (u - .5) * 1.6); if (n % 2) { const [a, b] = [q.hfx, q.hfy]; q.hfx = q.hnx; q.hfy = q.hny; q.hnx = a; q.hny = b; } q.f = 1; return q; }
      if (m.volley && t >= m.vs - 6 && t < m.vs + 28) { const u = ((t - m.vs + 6) % 6) / 6; return t < m.vs ? lerpPose(hit, PO.toss0, snap(u)) : u < .5 ? PO.toss : lerpPose(PO.toss, PO.toss0, (u - .5) * 2); }
      if (m.volley && m.volley !== 'card' && t >= m.vs + 28) return lerpPose(PO.toss, S0, ease(clamp((t - m.vs - 28) / 18, 0, 1)));
      if (m.spin && t < m.s + m.a) { const q = lerpPose(hit, hit, 0); q.tw = (t - m.s) * .62; return q; }
      const over = 2; if (t < m.s + m.a + over) { if (m.dash && !m.free) { const q = lerpPose(hit, hit, 0); q.hnx = -20; q.hny = 6; return q; } const prev = n > 1 ? K[n - 2] : S0, u = t - m.s; return m.sp || m.air ? hit : lerpPose(prev, hit, 1 + .14 * Math.max(0, Math.sin(Math.min(1, u / 4) * Math.PI))); }
      return lerpPose(hit, m.air ? PO.jt : m.cr && f.dir <= 3 ? CR : S0, ease(clamp((t - m.s - m.a - over) / (m.air ? 10 : m.r - over), 0, 1)));
    } else {
      const C = G.cine; if (!C) return S0; const T = C.t;
      if (C.beat > 0) { const u = BEAT - C.beat; if (f === C.a) { const q = lerpPose(PO[C.hit], PO[C.hit], 0); if (u < 14) q.x += MX.sin(u * 2.7) * 1.4; return q; } const q = lerpPose(PO.hh, PO.hh, 0); q.x -= Math.min(u, 14) * .9; q.l -= Math.min(u, 14) * .012; q.hd -= .14; return q; }
      if (C.pre > 0) { if (f === C.a) return PO.snp; const q = lerpPose(PO.dz, PO.dz, 0); q.x += MX.sin(C.pre * .16) * 6; return q; }
      if (f === C.a) { const q = track2(T, { cafe: CAFE, banh: BANH, cheap: CHEAP, drill: DRILLK, cruise: CRUK, smash: SMAK, install: INSK, chain: CHAINK, airchain: AIRK, latte: LATK, crew: CREWK, ticks: TICKK, confcall: CALLK, fryer: FRYK, plane: PLANEK, bush: BUSHK, chun: CHUNK, bike: BIKE, pickle: PICK, roast: MIKE }[C.k]); if (C.k === 'drill' && T > 122 && T < 160) q.tw = (T - 122) * .36; if (C.k === 'smash' && T > 134 && T < 162) { q.x += MX.sin(tick * 2.6) * 1.6; q.h += MX.sin(tick * .4) * 2; } return q; }
      if (C.vp) return C.vp;
      const n = T - (f.hitAt || 0), hp_ = (f.hitN2 || 0) % 2 ? PO.hh : PO.hl; if (n < 14) return lerpPose(S0, hp_, clamp(n / 2, 0, 1)); const q = lerpPose(hp_, PO.dz, ease(clamp((n - 14) / 10, 0, 1))); q.x += MX.sin(T * .12) * 5; return q;
    }
    case 'jump': if (f.jd && t > 5) { // forward and back jumps somersault
        const n = f.hi ? 38 : 31, u = clamp((t - 7) / n, 0, 1), k = Math.min(1, u * 5, (1 - u) * 5), q = lerpPose(PO.ju, PO.jt, k); q.r = f.jd * Math.PI * 2 * ease(u); q.h = 82 - 4 * k; return q; }
      return t < 4 ? to(PO.pre, 4) : f.vy > 3 ? lerpPose(PO.pre, PO.ju, clamp((t - 4) / 5, 0, 1)) : f.vy > -5 ? lerpPose(PO.ju, PO.jt, clamp((3 - f.vy) / 5, 0, 1)) : lerpPose(PO.jt, PO.ju, clamp((-5 - f.vy) / 5, 0, 1));
    case 'dash': if (f.wave) { const u = clamp(t / 19, 0, 1), q = lerpPose(PO.wv0, PO.wv1, ease(clamp((t - 3) / 7, 0, 1))); if (f.waves % 2) { const [a, b] = [q.ffx, q.ffy]; q.ffx = -q.fnx; q.ffy = q.fny; q.fnx = -a; q.fny = b; } return t < 4 ? to(q, 4) : u > .8 ? lerpPose(q, S0, (u - .8) / .2) : q; } if (!f.back && f.dir === 6 && t > 9) { const u = MX.sin(t * .42) * .5 + .5; return t < 15 ? lerpPose(PO.stp, RUN[1], (t - 9) / 6) : lerpPose(RUN[0], RUN[1], u); } return t < 9 ? to(f.back ? PO.bst : PO.stp, 3) : lerpPose(f.back ? PO.bst : PO.stp, S0, ease(clamp((t - 9) / 6, 0, 1)));
    case 'block': return to(f.low ? PO.cbl : PO.bl, 3); case 'parry': return to(PO.pa, 2);
    case 'run': { const u = MX.sin(t * .42) * .5 + .5; return lerpPose(RUN[0], RUN[1], u); }
    case 'hit': { if (f.elec > 0 && f.t > 2) { const q = lerpPose(PO.jolt, PO.jolt, 0), j = n => MX.sin(tick * 2.7 + n * 2.1) * 3; q.x += j(0); q.hfx += j(1) * 1.4; q.hfy += j(2) * 1.6; q.hnx += j(3) * 1.4; q.hny += j(4) * 1.6; q.hd += j(5) * .02; return lerpPose(f.from, q, clamp((f.t - 2) / 4, 0, 1)); } if (f.how === 'wnd') { const q = lerpPose(PO.wnd, PO.wnd, 0), h = MX.sin(t * .42); q.l += h * .06; q.h -= h * 2.4; q.hd += h * .07; return t < f.stun - 8 ? lerpPose(f.from, q, snap(clamp(t / 4, 0, 1))) : lerpPose(q, S0, ease((t - f.stun + 8) / 8)); } const p = PO[f.how]; return t < f.stun * .5 ? to(p, 3) : lerpPose(p, f.how === 'chh' ? CR : S0, ease((t - f.stun * .5) / (f.stun * .5))); }
    case 'kd': { if (f.air === 'fold' && !f.dead) { const q = to(PO.wnd, 4); q.r = -.5; return q; } const q = to(PO.air, 6); if (f.air === 'spin' && !f.dead) q.r = -Math.min(t, 40) * .2; return q; } case 'thrown': return to(PO.air, 8); case 'down': { const q = to(PO.dn, 6); if (!f.dead && t > 20) q.hd += MX.sin(t * .09) * .06; return q; }
    case 'roll': { const u = clamp(t / 27, 0, 1), q = t < 4 ? lerpPose(f.from, PO.rl, t / 4) : lerpPose(PO.rl, PO.rl, 0); if (t >= 4) { q.r = f.rd * Math.PI * 2 * clamp((t - 3) / 21, 0, 1); q.dy = -Math.max(0, -80 * MX.cos(q.r + .95) - 10); if (u > .88) { const v = lerpPose(PO.rl, S0, (u - .88) / .12); return v; } } return q; }
    case 'getup': return t < 10 ? lerpPose(PO.dn, PO.up, ease(t / 10)) : lerpPose(PO.up, S0, ease((t - 10) / 8));
    case 'throwing': if (f.id === 'james') return t < 5 ? to(PO.td0, 4) : t < 18 ? lerpPose(PO.td0, PO.td1, snap((t - 5) / 13)) : t < 30 ? lerpPose(PO.td1, PO.td2, snap(clamp((t - 18) / 4, 0, 1))) : lerpPose(PO.td2, S0, ease((t - 30) / 10));
      return t < 6 ? to(PO.th0, 4) : t < 18 ? lerpPose(PO.th0, PO.th1, snap((t - 6) / 12)) : t < 28 ? lerpPose(PO.th1, PO.th2, snap(clamp((t - 18) / 4, 0, 1))) : lerpPose(PO.th2, S0, ease((t - 28) / 12));
    case 'win': { if (f.mst >= 2 && f.side === G.me && G.round % 2 === 0) { const q = to(PO.pow, 14, ease); q.hfy += MX.sin(tick * .2) * 4 * clamp(t / 14, 0, 1); return q; } const q = to(f.id === 'ricky' ? PO.win : f.id === 'james' ? PO.sal : f.id === 'song' ? PO.thumb : f.id === 'clem' ? PO.toast : f.id === 'dan' ? PO.thumb : f.id === 'energex' ? PO.fold : f.id === 'vince' ? PO.wchk : f.id === 'shin' ? PO.cst : f.id === 'arbess' ? PO.call : f.id === 'terry' ? PO.cocky : PO.win2, 14, ease); if (f.id === 'ricky') q.hfy += MX.sin(tick * .2) * 5 * clamp(t / 14, 0, 1); return q; }
  }
  if ((f.guard || f.prox) && f.st === 'idle' && canAct(f)) return to(f.crouch ? PO.cbl : PO.bl, 4);
  // idle, walking, crouching
  if (f.crouch !== f.wasCr) { f.wasCr = f.crouch; f.crT = tick; f.crFrom = f.pose; } // ducking and standing get their own quick blend
  const hurtN = G.demo ? 0 : f.worn, w0 = hurtN > 2 ? .2 : .155, p = lerpPose(f.crouch && canAct(f) ? CR : S0, S0, 0), ph = tick * w0 + f.side, b = MX.sin(ph), am = (f.crouch ? .5 : f.id === 'james' && !f.vx ? .35 : 1) * (hurtN > 2 ? 1.5 : 1);
  p.h += (Math.abs(MX.sin(ph * .5)) * 7 - 4) * am - (hurtN > 2 ? 4 : 0); p.x += MX.sin(ph * .5) * 3.6 * am; if (!f.crouch) { p.fny = -Math.max(0, MX.sin(ph * .5)) * 3; p.ffy = -Math.max(0, -MX.sin(ph * .5)) * 2.4; } p.hfy += b * 3 + (hurtN > 2 ? 9 : 0); p.hny -= MX.sin(ph + 1) * 2.6 - (hurtN > 2 ? 9 : 0); p.l += b * .024 + (hurtN > 2 ? .1 : 0); p.hfx += MX.cos(ph) * 3.6; p.hnx += MX.cos(ph + .9) * 3; p.l += MX.sin(ph * .5) * .035; p.hd += b * .02;
  if (hurtN > 2) p.f = MX.sin(ph) > 0 ? 1 : 0;
  if (f.vx && f.crouch) { const u = f.wk * .13, w = MX.sin(u); p.ffx += w * 7; p.fnx -= w * 7; p.ffy = -Math.max(0, MX.cos(u)) * 5; p.fny = -Math.max(0, -MX.cos(u)) * 5; p.h += Math.abs(w) * 2.4; p.x += w * 1.6; }
  else if (f.vx) { // planted steps: each foot stays put on the ground while the body passes over it, then swings through
    const S = f.vx * f.face > 0 ? 46 : 40, u = ((f.wk * .6 / S) % 1 + 1) % 1, foot = q => { q %= 1; if (q < .6) return [S / 2 - S * q / .6, 0]; const k = (q - .6) / .4; return [-S / 2 + S * ease(k), -MX.sin(k * Math.PI) * 11]; }, A = foot(u), B = foot(u + .5);
    p.ffx = 23 + A[0] * .8; p.ffy = A[1]; p.fnx = -21 + B[0] * .8; p.fny = B[1]; p.h += 1.5 + MX.sin(u * Math.PI * 4 + .6) * 3.4; p.x += MX.sin(u * Math.PI * 2) * 2.5; p.l += f.vx * f.face > 0 ? .08 : -.09; p.hfx += MX.sin(u * 6.28) * 5; p.hnx -= MX.sin(u * 6.28) * 6; p.hfy += MX.cos(u * 6.28) * 2.5; p.hny -= MX.cos(u * 6.28) * 3;
  }
  if (tick - (f.crT || -99) < 5 && t > 5) return lerpPose(f.crFrom, p, snap((tick - f.crT + 1) / 5));
  return lerpPose(f.from, p, snap(clamp(t / 5, 0, 1)));
}
function clothStep(f) { // tie and jacket tails lag behind the body
  const c = f.cloth, v = f.vx * f.face + (f.pose.x - (f.px || 0)) * .5; f.px = f.pose.x;
  c.sv += (-v * 2.2 - c.sw) * .16; c.sv *= .8; c.sw = clamp(c.sw + c.sv, -11, 9);
  c.tv[0] += (6 - v * 3 - f.pose.l * 6 - c.tie[0]) * .14; c.tv[1] += (-26 + clamp(f.vy * 1.9, -16, 22) * -1 - c.tie[1]) * .14; c.tv[0] *= .84; c.tv[1] *= .84; c.tie[0] = clamp(c.tie[0] + c.tv[0], -20, 32); c.tie[1] = clamp(c.tie[1] + c.tv[1], -58, -16);
}
const SPR = { x: .42, h: .42, l: .46, hd: .56, hfx: .5, hfy: .5, hnx: .5, hny: .5 };
function follow(f, q) {
  const v = f.sv || (f.sv = {}), o = f.pose, m = f.mv, hard = G.freeze > 0 || G.demo || f.st === 'cine' || f.st === 'thrown' || (f.st === 'atk' && f.t >= m.s - 1 && f.t <= m.s + Math.min(m.a, 6)) || Math.abs(o.r - q.r) > 1.5;
  if (f.turn > 0 && !q.tw) { q = lerpPose(q, q, 0); q.tw = Math.PI * f.turn / 7; }
  if (hard) { for (const k in SPR) v[k] = 0; return q; }
  const n = lerpPose(q, q, 0); for (const k in SPR) { v[k] = ((v[k] || 0) + (q[k] - o[k]) * .82) * SPR[k]; n[k] = o[k] + v[k]; if (!Number.isFinite(n[k])) { v[k] = 0; n[k] = Number.isFinite(q[k]) ? q[k] : ST[k]; } } return n; // a bad number can never stick to a body
}
let paused = false;
// how hard this device is finding it. When drawing can't keep up, each fighter is repainted every other frame (they take turns), which nearly halves the heaviest job
let flip = 0, lite = 0, paceW = 6, paceG = 16, paceN = 0;
function pace(gap, work) { if (gap > 400 || gap <= 0) return; paceW += (work - paceW) * .05; paceG += (gap - paceG) * .05; paceN++; if (!lite && paceN > 40 && paceG > 20.5 && paceW > 9) { lite = 1; paceN = 0; } else if (lite && paceN > 600 && paceW < 5) { lite = 0; paceN = 0; } }
function maskOn(f) { // the leopard head goes on for the super and comes off once it's over
  if (f.id !== 'allan') return; const c = G.cine, on = !!(!G.demo && ((f.st === 'atk' && f.mv && f.mv.mask) || (c && c.a === f && (c.k === 'chain' || c.k === 'airchain'))));
  if (on === !!f.L.cat) return; f.L = on ? catLook(f.L) : f.L.base; if (!paused) { Snd.play('puff'); for (let i = 0; i < 8; i++) parts.push({ k: 'vp', x: f.x + rnd(-24, 24), y: FLOOR - f.y - rnd(130, 180), vx: rnd(-1.6, 1.6), vy: -rnd(.4, 1.8), g: 0, l: 20, m: 20, r: rnd(6, 11), dr: .94 }); }
}
function render(f) {
  maskOn(f);
  f.cloth.rch = f.st === 'atk' && f.mv && f.mv.ew ? clamp((f.t - f.mv.s + 3) / 3, 0, 1) * clamp((f.mv.s + f.mv.a + f.mv.r - f.t) / 8, 0, 1) : 0;
  if (!paused) { if (!(G.hitstop > 0 && f.st === 'hit' && f.t > 2)) f.pose = follow(f, posed(f)); clothStep(f); }
  const fast = !paused && !inCar(f) && ((f.st === 'atk' && f.mv.sp && !f.mv.proj) || (f.st === 'dash') || (f.st === 'cine' && f.lead));
  if (fast && tick % 3 === 0) { const T = f.trail.pop(); T[1].clearRect(0, 0, 340, 300); T[1].drawImage(bufs[f.side][0], 0, 0); T.x = f.x; T.y = f.y; T.f = f.face; T.l = 14; f.trail.unshift(T); }
  f.cloth.d = G.demo ? 0 : f.worn; f.cloth.prop = G.demo ? null : propOf(f); if (G.close) { f.fresh = 0; return; } if (lite && !paused && f.fresh && f.J && f.flash <= 2 && !(f.wasFlash) && (flip ^ f.side) && !(f.t < 2 && f.st !== 'idle')) return; f.fresh = 1; f.wasFlash = f.flash > 2 || f.tint > 6;
  const [bc, g] = bufs[f.side]; g.clearRect(0, 0, 340, 300); g.save(); g.translate(170, 268); g.scale(.95, .95); f.cloth.flip = f.face < 0; const J = f.J = drawFigure(g, f.L, f.pose, f.cloth); g.restore();
  if (!paused && G.hitstop <= 0) { const V = f.vt || (f.vt = []); for (const q of V) q.l--; while (V.length && V[0].l <= 0) V.shift(); if (electric(f) && f.t > 2 && f.t <= f.mv.s + f.mv.a + 3) { const p = J[f.mv.low ? 'aN' : LIMB[f.mv.k.at(-1)] || 'wF']; V.push({ x: f.x + f.face * p[0] * .95, y: FLOOR - f.y + p[1] * .95, l: 13 }); } }
  if (f.st === 'atk' && f.mv.item) { const h = J[f.mv.hand]; f.hand = [h[0] * .95, h[1] * .95]; }
  if (!paused && f.st === 'atk' && f.mv.box && !f.mv.dash && !electric(f) && G.hitstop <= 0) { const m = f.mv, k = m.k.at(-1); if (f.t >= m.s - 3 && f.t <= m.s + (m.rise ? 14 : Math.min(m.a, 5)) && !m.spin && !m.flip && !m.laser && !m.devil && !m.beam && !m.ride) { const p = J[LIMB[k] || 'aN']; f.arcHot = !!m.sp; f.arcW = 5 + (m.lv || 0) * 3.5; f.arc.push({ x: f.x + f.face * p[0] * .95, y: FLOOR - f.y + p[1] * .95, l: 9 }); } }
  pixelate(bc, g, f.L, auraOf(f), f.flash > 2 ? 0xffffffff : f.tint > 6 ? 0xfffff0b0 : 0, 40, 26, 262, 262); if (f.flash <= 2) shade(g, 40, 26, 262, 262);
}
let SHG = null; function shade(g, x, y, w, h) { // light from above, shadow underneath, a warm rim on the edge: only where the fighter is drawn
  if (!SHG) { SHG = g.createLinearGradient(0, y, 0, y + h); SHG.addColorStop(0, 'rgba(255,244,222,.13)'); SHG.addColorStop(.45, 'rgba(255,244,222,0)'); SHG.addColorStop(.8, 'rgba(30,10,50,.1)'); SHG.addColorStop(1, 'rgba(30,10,50,.26)'); }
  g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = SHG; g.fillRect(x, y, w, h); g.restore(); }
const [alC] = mk(340, 300), alG = alC.getContext('2d', { willReadFrequently: true });
function renderAl() { const A = G.al; if (!A) return; if (!paused) A.pose = poseAl(A); A.cloth.prop = propAl(A); A.cloth.flip = A.face < 0; if (G.close) return; alG.clearRect(0, 0, 340, 300); alG.save(); alG.translate(170, 268); alG.scale(.95, .95); const J = drawFigure(alG, A.L, A.pose, A.cloth); A.hand = [J.wN[0] * .95, J.wN[1] * .95]; A.wF = [J.wF[0] * .95, J.wF[1] * .95]; alG.restore(); pixelate(alC, alG, A.L, INK, 0, 40, 26, 262, 262); }
const auraOf = f => f.rage && !f.dead ? (tick >> 2) % 3 === 0 ? '#ff3b2e' : (tick >> 2) % 3 === 1 ? '#ffb02e' : '#8c1420' : f.st === 'charge' || (f.mv && f.mv.sp > 1) ? f.C && tick % 4 < 2 && f.st === 'charge' ? '#ffffff' : f.C.col : INK;
// close-ups redraw the fighters at full detail for whatever the camera can see, so zooming in never looks blocky
const [clC] = mk(512, 288), clG = clC.getContext('2d', { willReadFrequently: true });
const jolt = f => G.hitstop > 0 && f.jolt0 > 0 && !calm ? (tick % 2 ? 1 : -1) * (1 + 2 * Math.min(1, G.hitstop / f.jolt0)) : 0; // the one who got hit shakes, hard at first, then settling
function closeUp(g, f, v) {
  const k = 512 / v.w; clG.clearRect(0, 0, 512, 288); clG.save(); clG.translate((f.x - G.cam + jolt(f) - v.x) * k, (FLOOR - f.y - v.y) * k); clG.scale(f.face * k * .95, k * .95); f.J = drawFigure(clG, f.L, f.pose, f.cloth); clG.restore();
  pixelate(clC, clG, f.L, auraOf(f), f.flash > 2 ? 0xffffffff : 0); if (f.flash <= 2) { const y0 = (FLOOR - f.y - v.y) * k; clG.save(); clG.globalCompositeOperation = 'source-atop'; const q = clG.createLinearGradient(0, y0 - 170 * k, 0, y0); q.addColorStop(0, 'rgba(255,244,222,.13)'); q.addColorStop(.45, 'rgba(255,244,222,0)'); q.addColorStop(.8, 'rgba(30,10,50,.1)'); q.addColorStop(1, 'rgba(30,10,50,.26)'); clG.fillStyle = q; clG.fillRect(0, 0, 512, 288); clG.restore(); } g.drawImage(clC, 0, 0, 1280, 720);
}
const bufs = [mk(340, 300), mk(340, 300)].map(([c]) => [c, c.getContext('2d', { willReadFrequently: true })]);
const [scene, sg] = mk(W, H), cv = $('#screen'), vg = cv.getContext('2d');
function blit(g, src, x, y, face, a) { g.save(); g.globalAlpha = a; g.translate(Math.round(x), Math.round(FLOOR - y)); g.scale(face, 1); g.drawImage(src, -170, -268); g.restore(); }

function drawShot(g, s) {
  const x = Math.round(s.x - G.cam), y = FLOOR - s.y, d = Math.sign(s.vx), k = s.S ? 1.9 : s.own.id === 'terry' ? 1.25 : 1, w = MX.sin(s.t * .9) * 2;
  g.save(); g.translate(x, y); g.scale(d * k, k);
  if (s.it === 'bag') { g.rotate(s.t * .16); g.translate(0, -26); bagArt(g); }
  else if (s.it === 'chook') { g.scale(1.15, 1.15); g.rotate(MX.sin(s.t * .22) * .22); chookArt(g, s.t); }
  else if (s.it === 'word') { g.scale(d, 1); const z = clamp(s.t / 4, .2, 1) * (s.big ? 2.3 : s.last ? 1.5 : 1.05); for (let i = 2; i > 0; i--) { g.globalAlpha = .3 / i; text(g, s.txt, -d * i * 14, 0, 25 * z, s.own.C.col, 'center', 0); } g.globalAlpha = 1; g.rotate(MX.sin(s.t * 1.1) * .06 - .05 * d); text(g, s.txt, 0, 0, 25 * z, s.n % 2 ? '#ffffff' : '#ffd23f', 'center', 6); }
  else if (s.lob === 'bin') { g.scale(d, 1); g.rotate(s.t * .2 * d); binArt(g, s.t > 6); }
  else if (s.own.id === 'clem' && !s.vol) { for (let i = 0; i < 3; i++) { g.globalAlpha = .5 - i * .13; g.strokeStyle = i % 2 ? '#ffffff' : s.own.C.col; g.lineWidth = 3.4 - i; g.beginPath(); g.arc(-i * 9, 0, 27 - i * 3 + w, s.t * .5 + i, s.t * .5 + i + 3.6); g.stroke(); } g.globalAlpha = 1; g.rotate(s.t * .62); g.scale(.98, .98); clipArt(g); }
  if (s.it === 'bag' || s.it === 'word' || s.it === 'chook' || s.lob === 'bin' || (s.own.id === 'clem' && !s.vol)) { /* drawn above */ }
  else if (s.it === 'phone') { g.rotate(s.t * .5); phoneArt(g); }
  else if (s.it === 'hotsteak' || s.it === 'suitcase' || s.it === 'ream' || s.it === 'breaker' || s.it === 'smartmeter') { g.rotate(s.t * .3); g.translate(-24, 0); ITEMS[s.it].d(g); }
  else if (s.it === 'haul') { g.scale(d, 1); g.scale(d, 1); g.translate(0, 30 + (s.t % 6 < 3 ? 0 : -1)); g.scale(1.12, 1.12); for (let i = 0; i < 3; i++) { g.globalAlpha = .35; el(g, '#d8c8b4', -66 - i * 15 - s.t % 5 * 2, -6 - i * 3, 9 + i * 3, 6 + i * 2); } g.globalAlpha = 1; truckArt(g, s.t); }
  else if (s.own.id === 'vince') { g.scale(d, 1); const L = 'EFPTOZLD'[(s.n ?? (s.n = (s.own.chartN = (s.own.chartN ?? -1) + 1))) % 8], z = 34 * clamp(s.t / 5, .5, 1); g.globalAlpha = .28; for (let i = 1; i < 4; i++) RB(g, '#ffffff', -d * i * 15 - z * .5, -z * .6 + i * 3, z, z * 1.2 - i * 6); g.globalAlpha = 1; g.rotate(MX.sin(s.t * .22) * .12); chartArt(g, L, z); }
  else if (s.own.id === 'shin') { g.scale(d, 1); el(g, 'rgba(157,176,255,.32)', 0, 0, 40 + w, 30 - w); g.globalAlpha = .3; for (let i = 1; i < 4; i++) RB(g, i % 2 ? '#ffffff' : '#9db0ff', -d * (22 + i * 14) - 9, -8 + (i % 2) * 8, 18, 4); g.globalAlpha = 1; g.rotate(MX.sin(s.t * .3) * .14); mailArt(g, 1.05); }
  else if (s.own.id === 'energex') { const z = s.it === 'fine'; g.globalAlpha = .3; for (let i = 1; i < 4; i++) RB(g, i % 2 ? '#ffffff' : '#ffe14a', -20 - i * 15, -8 + (i % 2) * 6, 18, 4); g.globalAlpha = 1; g.scale(d, 1); g.rotate(MX.sin(s.t * .5 + (s.n || 0)) * .3 + (z ? 0 : s.t * .32 * d)); g.scale(z ? 1.12 : 1.05, z ? 1.12 : 1.05); g.translate(-24, 0); noticeArt(g, z ? s.n % 2 : 0); }
  else if (s.own.id === 'arbess') boltArt(g, s.t, d);
  else if (s.own.id === 'dan') { el(g, 'rgba(255,210,63,.28)', 0, 0, 34 + w, 28 - w); g.rotate(s.t * .32); coilArt(g, s.t); }
  else if (s.lob === 'box') { g.scale(d, 1); g.rotate(s.t * .12 * d); glassBoxArt(g); }
  else if (s.own.id === 'song') { el(g, 'rgba(255,210,63,.3)', 0, 0, 30 + w, 22 - w); g.rotate(MX.sin(s.t * .35) * .2); g.scale(1.1, 1.1); bankArt(g, s.t); }
  else if (s.lob) { g.scale(1 / k, 1 / k); if (s.lob === 'bottle') { g.rotate(s.t * .34); g.translate(-22, 0); ITEMS.aged21.d(g); } else { g.scale(d, 1); g.rotate(s.t * .16 * d); bombArt(g, s.t); } }
  else if (s.vol) { g.scale(1 / k, 1 / k); for (let i = 1; i < 4; i++) { g.globalAlpha = .28 / i; el(g, s.vol === 'card' ? '#c3dc5a' : '#ffd96a', -i * 15, 0, 20, 6); } g.globalAlpha = 1; g.rotate(s.t * (s.vol === 'card' ? .7 : .5)); if (s.vol === 'pickle') { g.scale(1.25, 1.25); ballArt(g); } else if (s.vol === 'card') { g.scale(1.15, 1.15); monCard(g, s.n); } else { g.scale(.9, .9); banhArt(g); } }
  else if (s.own.id === 'james') { g.rotate(MX.sin(s.t * .3) * .35 - .1); g.scale(1.05, 1.05); curryArt(g); }
  else if (s.own.id === 'allan') { // his torch, thrown end over end with the beam still on
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = .35; el(g, '#fff1a8', 0, 0, 30 + w, 26 - w); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.rotate(s.t * .45);
    g.globalAlpha = .45; g.fillStyle = '#fff6c8'; g.beginPath(); g.moveTo(16, -6); g.lineTo(80, -26); g.lineTo(80, 26); g.lineTo(16, 6); g.fill(); g.globalAlpha = 1; g.translate(-22, 0); ITEMS.torch.d(g);
  } else if (s.own.id === 'ricky') { // a flaming barbecue snag
    for (const [c, r, q] of [['#c22a12', 19, 0], ['#f0641e', 15, 2], ['#ffae2e', 11, 4]]) fb(g, c, [[r, -r * .5], [r * .4, -r], [-r, -r * .8 + w], [-r * 2.3, -r * .5 - w], [-r * 1.5, 0], [-r * 2.6, r * .4 + w], [-r, r * .8], [r * .4, r], [r, r * .5]]);
    g.rotate(s.t * .45); capInk(g, [-10, 0], [10, 0], [6, 6.5, 6]); capTone(g, [-10, 0], [10, 0], [6, 6.5, 6], ['#f0a06a', '#b35a34', '#7a3420']); for (const i of [-7, 0, 7]) ln(g, '#4a1c14', 1.6, i - 2, -4, i + 2, 4);
  } else { // a hurled gold dress watch, bracelet and all
    el(g, 'rgba(255,214,110,.3)', 0, 0, 24 + w, 22 - w); for (let i = 1; i < 4; i++) { g.globalAlpha = .4 / i; el(g, '#ffd96a', -i * 11, w, 14 - i * 2, 9 - i * 2); } g.globalAlpha = 1; g.rotate(s.t * .5);
    for (const d2 of [-1, 1]) for (let i = 0; i < 4; i++) { g.save(); g.translate(d2 * MX.sin(i * .22) * 3, d2 * (12 + i * 5)); g.rotate(-d2 * i * .16); g.fillStyle = INK; g.fillRect(-7 + i * .5, -3, 14 - i, 6); g.fillStyle = '#b98a2c'; g.fillRect(-6 + i * .5, -2, 12 - i, 4); g.fillStyle = '#ffe48a'; g.fillRect(-2.4, -2, 4.8, 4); g.restore(); }
    el(g, INK, 0, 0, 12, 12); el(g, '#e0ad3c', 0, 0, 10.8, 10.8); el(g, '#fff1b8', -1, -1, 9.4, 9.4); el(g, '#1d5a48', 0, 0, 7.8, 7.8); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillStyle = '#ffe9a8'; g.fillRect(MX.cos(a) * 6.3 - .7, MX.sin(a) * 6.3 - .7, 1.4, 1.4); } ln(g, '#ffffff', 1.3, 0, 0, 0, -5); ln(g, '#ffffff', 1.3, 0, 0, 3.4, 1.6); el(g, '#e0ad3c', 12, 0, 2, 2);
  } g.restore();
}
// swing trails: a tapered ribbon through the last few positions of the striking fist or foot
const LIMB = { eh: 'wN', gt: 'wF', vt: 'wN', jlp: 'wF', jmp: 'wN', jhp: 'wN', lp: 'wF', clp: 'wF', jl: 'wF', chp: 'wF', dp: 'wF', mp: 'wN', hp: 'wN', cmp: 'wN', jp: 'wN' };
function drawArcs(g) {
  for (const f of F) {
    f.arc = f.arc.filter(q => paused || --q.l > 0); const A = f.arc, n = A.length; if (n < 2) continue;
    const hot = f.arcHot; for (const [k, c, al] of [[1, hot ? f.C.col : '#ffe9c8', .5], [.5, '#ffffff', .75]]) {
      g.globalAlpha = al; g.fillStyle = c; g.beginPath(); const L = [], R = [];
      for (let i = 0; i < n; i++) { const p = A[i], q = A[Math.min(n - 1, i + 1)], o = A[Math.max(0, i - 1)], a = MX.atan2(q.y - o.y, q.x - o.x), w = (hot ? 15 : f.arcW) * k * (i / (n - 1)) * (p.l / 9); L.push([p.x - G.cam + MX.sin(a) * w, p.y - MX.cos(a) * w]); R.unshift([p.x - G.cam - MX.sin(a) * w, p.y + MX.cos(a) * w]); }
      for (const p of [...L, ...R]) g.lineTo(p[0], p[1]); g.closePath(); g.fill();
    } g.globalAlpha = 1;
  }
}
function rays(g, x, y, c1, c2, n, sp) { const R = 800; for (let i = 0; i < n; i++) { const a = tick * sp + i * Math.PI * 2 / n, w = Math.PI / n * (.55 + .3 * MX.sin(i * 7)); g.fillStyle = i % 2 ? c1 : c2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + MX.cos(a - w) * R, y + MX.sin(a - w) * R); g.lineTo(x + MX.cos(a + w) * R, y + MX.sin(a + w) * R); g.fill(); } }
function drawParts(g, back) {
  for (const p of parts) {
    if (!!p.b !== !!back) continue;
    const u = p.l / p.m, x = p.x - G.cam, y = p.y;
    if (p.k === 'dot') { g.fillStyle = p.c; const r = Math.max(1, p.r * u * 1.4); g.fillRect(x - r | 0, y - r | 0, Math.ceil(r * 2), Math.ceil(r * 2)); }
    else if (p.k === 'streak') { const e = 1 - p.l / p.m; g.lineCap = 'round'; for (let i = 0; i < p.n; i++) { const a = p.a + i * 6.283 / p.n + (i % 2) * .2, r0 = p.R * (.25 + e * .8), r1 = p.R * (.55 + e * 1.1) * (i % 3 ? 1 : 1.35); g.strokeStyle = i % 2 ? p.c2 : p.c; g.lineWidth = (1 - e) * (i % 3 ? 3 : 5) + .5; g.beginPath(); g.moveTo(x + MX.cos(a) * r0, y + MX.sin(a) * r0); g.lineTo(x + MX.cos(a) * r1, y + MX.sin(a) * r1); g.stroke(); } g.lineCap = 'butt'; }
    else if (p.k === 'star') { const R = p.r * (1.25 - u * .4); p.c.slice().reverse().forEach((c, i) => { const q = R * (1 - i * .27) * Math.min(1, u * 1.8); g.beginPath(); for (let k = 0; k < 16; k++) { const a = p.a + k * Math.PI / 8, r = k % 2 ? q * .34 : q * (k % 4 ? .72 : 1.15); g.lineTo(x + MX.cos(a) * r, y + MX.sin(a) * r); } g.closePath(); g.fillStyle = c; g.fill(); }); }
    else if (p.k === 'sky') { let X = x + MX.sin(p.s) * 60, Y = -10; g.lineCap = 'round'; const P2 = [[X, Y]]; for (let i = 1; i < 9; i++) { const q = i / 8; P2.push([X + (x - X) * q + (i < 8 ? MX.sin(p.s + i * 71 + (p.l >> 2) * 7) * 24 : 0), Y + (FLOOR - Y) * q]); } for (const [w, c, al] of [[30, '#58c8ff', .25], [15, '#8fe0ff', .6], [6, '#ffffff', 1]]) { g.globalAlpha = al * Math.min(1, u * 1.8); g.strokeStyle = c; g.lineWidth = w * (.3 + u * .7); g.lineJoin = 'round'; g.beginPath(); P2.forEach(q => g.lineTo(...q)); g.stroke(); } for (const i of [2, 4, 5]) zig(g, P2[i][0], P2[i][1], P2[i][0] + MX.sin(p.s + i) * 80, P2[i][1] + 60, 3 * u, '#bff0ff', p.s + i); g.globalAlpha = 1; }
    else if (p.k === 'ring') { g.strokeStyle = p.c; g.lineWidth = 9 * u; g.beginPath(); g.ellipse(x, y, (1 - u) * 130 + 8, (1 - u) * 90 + 6, 0, 0, 7); g.stroke(); }
    else if (p.k === 'fl') el(g, u > .72 ? '#fff3b0' : u > .48 ? '#ffae2e' : u > .24 ? '#f0641e' : '#9c2418', x, y, p.r * u, p.r * u * 1.25);
    else if (p.k === 'du') { g.globalAlpha = u * .7; el(g, '#f0dccb', x, y, p.r * (1.6 - u), p.r * (1.2 - u * .6)); g.globalAlpha = 1; }
    else if (p.k === 'vp') { const R = p.r * (1.9 - u * 1.2); g.globalAlpha = Math.min(.72, u * 1.1); el(g, '#b9b4cc', x, y + 1.5, R, R * .86); el(g, '#ece9f4', x - 1, y - 1, R * .82, R * .7); el(g, '#ffffff', x - 2, y - 2, R * .42, R * .34); g.globalAlpha = 1; }
    else if (p.k === 'oring') { // a rolling smoke torus seen nearly side-on, widening as it goes
      const q = 1 - u, R = p.r * (.45 + q * 1.15), rx = R * .42, w = R * .36 * (1 - q * .45), wob = 1 + MX.sin(p.s + p.l * .35) * .05; g.globalAlpha = Math.min(.95, u * 1.9); g.lineCap = 'round';
      for (const [c, k, ox, oy] of [['#8f89a8', 1.25, 0, 1.4], ['#c9c5dc', 1, 0, 0], ['#ffffff', .45, -1, -1.2]]) { g.strokeStyle = c; g.lineWidth = Math.max(1, w * k); g.beginPath(); g.ellipse(x + ox, y + oy, rx * wob, R / wob, 0, 0, 7); g.stroke(); }
      for (let i = 0; i < 5; i++) { const a = p.s + i * 1.26 + p.l * .16; el(g, i % 2 ? '#ffffff' : '#dcd9ea', x + MX.cos(a) * rx, y + MX.sin(a) * R, w * .5, w * .42); } g.globalAlpha = 1; }
    else if (p.k === 'malt') { const a = MX.atan2(p.vy, p.vx), q = Math.min(3, 1 + MX.hypot(p.vx, p.vy) * .22); el(g, '#7a3f10', x, y, p.r * q + .9, p.r * .72 + .9, a); el(g, p.c, x, y, p.r * q, p.r * .72, a); el(g, '#fff6e0', x, y - p.r * .3, p.r * .5, p.r * .22, a); }
    else if (p.k === 'cof') { const d = MX.atan2(p.vy, p.vx); el(g, p.c, x, y, p.r * 1.7, p.r * .8, d); el(g, 'rgba(255,241,220,.7)', x, y - p.r * .3, p.r * .6, p.r * .25, d); }
    else if (p.k === 'stamp') { const k = .74 + Math.max(0, p.l - 24) * .14; g.save(); g.globalAlpha = Math.min(1, u * 3); g.translate(x, y); g.rotate(p.a); g.scale(k, k); g.font = '900 15px Impact, "Arial Black", sans-serif'; const w = g.measureText(p.t).width + 14; RB(g, INK, -w / 2 - 2, -14, w + 4, 28); RB(g, '#fff6ea', -w / 2, -12, w, 24); g.strokeStyle = '#d92a2a'; g.lineWidth = 2.4; g.strokeRect(-w / 2 + 3, -9, w - 6, 18); g.fillStyle = '#d92a2a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.t, 0, 1); g.restore(); }
    else if (p.k === 'gl') { g.save(); g.globalAlpha = Math.min(1, u * 5); g.translate(x, Math.min(y, FLOOR - 2)); g.rotate(p.rt); const r = p.r; fb(g, '#3d6f8f', [[-r, r * .7], [r * 1.1, r * .3], [r * .1, -r]]); g.beginPath(); g.moveTo(-r * .7, r * .5); g.lineTo(r * .8, r * .2); g.lineTo(r * .1, -r * .75); g.closePath(); g.fillStyle = ['#ffffff', '#dff3ff', '#a9d8f2', '#c9ecff', '#fff1c4', '#f0c27a', '#ffffff'][p.c]; g.fill(); g.restore(); }
    else if (p.k === 'box' || p.k === 'plank' || p.k === 'tag' || p.k === 'item' || p.k === 'card' || p.k === 'fill' || p.k === 'specs' || p.k === 'bikebit' || p.k === 'pball' || p.k === 'junk' || p.k === 'feather' || p.k === 'can' || p.k === 'mic' || p.k === 'paper') { g.save(); g.globalAlpha = Math.min(1, u * 4); g.translate(x, Math.min(y, FLOOR - 4)); g.rotate(p.rt); if (p.k === 'box') boxArt(g, p.w, p.w * .8, p.c); else if (p.k === 'tag') tagArt(g, p.s, 1.15); else if (p.k === 'card') monCard(g, p.n); else if (p.k === 'specs') glassesArt(g, p.n); else if (p.k === 'pball') ballArt(g, p.w || 1); else if (p.k === 'can') beerArt(g, 1); else if (p.k === 'paper') { g.scale(1, .45 + .55 * Math.abs(MX.sin(p.l * .17 + p.x))); RB(g, INK, -8, -10, 16, 20); RB(g, '#ffffff', -6.6, -8.6, 13.2, 17.2); for (const y of [-5, -1, 3]) RB(g, '#a4aec6', -4.4, y, 9, 1.4); } else if (p.k === 'mic') { g.scale(1.2, 1.2); micArt(g); if (p.l === 95 && !paused) { p.l--; Snd.play('micdrop'); } } else if (p.k === 'feather') { const o = [[-8, 0], [-2, -3.4], [8, -1], [-2, 3]]; ob(g, o, 1.8); fb(g, '#ffffff', o); ln(g, '#a4aec6', 1, -9, 1, 5, -.6); } else if (p.k === 'junk') { const n = p.n % 5; if (n === 0) { g.scale(.5, .5); clipArt(g); } else if (n === 1) { el(g, INK, 0, 0, 9, 8); el(g, '#e6dfcf', 0, 0, 7.4, 6.4); ln(g, '#a89f8c', 1.2, -4, -2, 0, 2, 4, -1); } else if (n === 2) { RB(g, INK, -6, -10, 12, 20); RB(g, '#c4524c', -4.6, -8.6, 9.2, 17); RB(g, '#d5dbe8', -4.6, -8.6, 9.2, 3); } else if (n === 3) { ln(g, INK, 6, -9, 0, 9, 0); ln(g, '#ffe08a', 3.4, -9, 0, 9, 0); el(g, '#5f3a2a', 9, 0, 2, 2); } else { const o = [[-10, -6], [8, -9], [11, 5], [-7, 9]]; ob(g, o, 2.4); fb(g, '#2f2b33', o); fb(g, '#565260', [[-6, -4], [4, -6], [2, 0], [-6, 2]]); } } else if (p.k === 'bikebit') { if (p.n < 2) { g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.ellipse(0, 0, 19, p.n ? 15 : 18, 0, 0, 7); g.stroke(); for (let i = 0; i < 6; i++) ln(g, '#a4aec6', 1, 0, 0, MX.cos(i * 1.05) * 16, MX.sin(i * 1.05) * 14); } else { ln(g, INK, 7, -p.w, 0, p.w, 0); ln(g, '#2f323c', 4, -p.w, 0, p.w, 0); ln(g, '#6a6e7c', 1.2, -p.w, -1.4, p.w, -1.4); } } else if (p.k === 'fill') { g.scale(p.s, p.s); fillArt(g, p.n); } else if (p.k === 'item') { g.scale(p.f * .95, .95); g.translate(-24, 0); ITEMS[p.it].d(g); } else { g.fillStyle = INK; g.fillRect(-20, -4, 40, 8); g.fillStyle = '#d9a066'; g.fillRect(-18.5, -2.5, 37, 5); } g.restore(); }
    else if (p.k === 'code') { g.globalAlpha = Math.min(1, u * 2); g.fillStyle = p.c; g.font = '700 13px monospace'; g.textAlign = 'center'; g.fillText(p.s, x, y); g.globalAlpha = 1; }
    else if (p.k === 'scorch') { g.globalAlpha = u; el(g, '#150b1c', x, y, p.r, 3); if (u > .55) { g.globalAlpha = (u - .55) * 2.2; el(g, '#bff0ff', x, y, p.r * .8, 1.8); } g.globalAlpha = 1; }
    else if (p.k === 'chookrun') { const a = 150 - p.l; p.vx = p.d * Math.min(7, 1.5 + a * .09); g.save(); g.translate(x, y - Math.abs(MX.sin(a * .45)) * 5); g.scale(p.d * 1.1, 1.1); chookArt(g, a, 1); g.restore(); }
    else if (p.k === 'mote') { const q = p.r * (.4 + u); g.fillStyle = p.c; g.fillRect(x - q / 2, y - q * 2, q, q * 4); }
    else if (p.k === 'spoke') { g.globalAlpha = u; g.strokeStyle = p.c; g.lineWidth = 6 * u + 1; g.beginPath(); g.arc(x, y, p.r, 0, 7); g.stroke(); for (let i = 0; i < 9; i++) { const a = p.a + i * .7; ln(g, '#ffffff', 1.4, x + MX.cos(a) * 10, y + MX.sin(a) * 10, x + MX.cos(a) * p.r, y + MX.sin(a) * p.r); } g.globalAlpha = 1; }
    else if (p.k === 'sh') { const d = MX.hypot(p.vx, p.vy) || 1, ux = p.vx / d, uy = p.vy / d, q = p.r * u, L = 9 + d * 2.4 * u; g.fillStyle = p.c; g.beginPath(); g.moveTo(x + ux * L * .4, y + uy * L * .4); g.lineTo(x - uy * q, y + ux * q); g.lineTo(x - ux * L, y - uy * L); g.lineTo(x + uy * q, y - ux * q); g.fill(); }
    else if (p.k === 'au') { g.globalAlpha = Math.min(.75, u * 1.2); { const X = x + MX.sin(p.l * .4) * 3, q = p.r * (.25 + u * .5), H_ = p.r * (1.4 + u * 1.3); fb(g, u > .6 ? '#ffb02e' : u > .3 ? '#f0381e' : '#7c1420', [[X, y - H_], [X + q * 1.6, y], [X, y + q * 1.8], [X - q * 1.6, y]]); } g.globalAlpha = 1; }
    else if (p.k === 'guard') { g.lineCap = 'round'; for (const [r, w, c] of [[30, 9, '#2f6fd0'], [30, 4, '#d8f0ff'], [40 + (1 - u) * 14, 2, '#8fd0ff']]) { g.globalAlpha = Math.min(1, u * 1.6); g.strokeStyle = c; g.lineWidth = w * u + .5; g.beginPath(); g.arc(x - p.f * 22, y, r, p.f > 0 ? -.85 : Math.PI - .85, p.f > 0 ? .85 : Math.PI + .85); g.stroke(); } g.globalAlpha = 1; }
    else if (p.k === 'bolt') { g.strokeStyle = p.c; g.lineWidth = 3.5 * u + .5; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(x, y); for (let i = 1; i < 6; i++) { const q = p.r * i / 5, z = MX.sin(p.s + i * 91 + (p.l >> 1) * 5) * 12; g.lineTo(x + MX.cos(p.a) * q - MX.sin(p.a) * z, y + MX.sin(p.a) * q + MX.cos(p.a) * z); } g.stroke(); }
    else if (p.k === 'boom') { const q = 1 - u, C = p.gold ? ['#8a5a14', '#e0ad3c', '#ffe48a', '#ffffff'] : p.C ? ['#5a34a0', '#c99aff', '#f0e0ff', '#ffffff'] : p.S ? ['#1f7a5a', '#58c8ff', '#d8fff0', '#ffffff'] : p.J ? ['#4f5a1e', '#a86a2c', '#f0d98a', '#ffffff'] : p.R ? ['#9c2418', '#f0641e', '#ffd23f', '#ffffff'] : ['#1f5fa8', '#58c8ff', '#c8f2ff', '#ffffff']; C.forEach((c, i) => { const r = p.r * (1 - i * .2) * Math.min(1, q * 3.2 + .3), hole = r * Math.max(0, q * 1.5 - .4 + i * .08); if (hole >= r) return; g.fillStyle = c; g.beginPath(); for (let k = 0; k <= 20; k++) { const a = k * Math.PI / 10, z = r * (k % 2 ? .82 : 1.12); g.lineTo(x + MX.cos(a) * z, y + MX.sin(a) * z); } g.closePath(); g.moveTo(x + hole, y); g.arc(x, y, hole, 0, 7, true); g.fill('evenodd'); }); }
    else if (p.k === 'swirl') { g.globalAlpha = u; g.strokeStyle = p.c; g.lineWidth = 7 * u + 1; g.beginPath(); g.ellipse(x, y, p.r, p.r * .26, 0, p.a, p.a + 2.6); g.stroke(); g.lineWidth = 2.5 * u; g.strokeStyle = '#fff'; g.beginPath(); g.ellipse(x, y, p.r * .93, p.r * .23, 0, p.a + .4, p.a + 2.6); g.stroke(); g.globalAlpha = 1; }
    else if (p.k === 'in') { const v = u * u; ln(g, p.c, 2, p.tx + (p.x - p.tx) * v - G.cam, p.ty + (p.y - p.ty) * v, p.tx + (p.x - p.tx) * Math.min(1, v + .12) - G.cam, p.ty + (p.y - p.ty) * Math.min(1, v + .12)); }
  }
}
const MOTE = Array.from({ length: 26 }, (_, i) => ({ x: (i * 197) % 960, y: 40 + (i * 83) % 250, z: .2 + (i % 5) * .2, s: 1 + (i % 3) }));
function motes_(g) { g.save(); for (const m of MOTE) { const x = ((m.x - G.cam * m.z + tick * .15 * m.z) % 700 + 700) % 700 - 30, y = m.y + Math.sin(tick * .02 + m.x) * 6; g.globalAlpha = .1 + m.z * .16; g.fillStyle = '#fff3e4'; g.fillRect(x, y, m.s, m.s); } g.restore(); }
function drawScene() {
  const g = sg, fin = G.fin && G.fin.l > 0, dark = G.freeze > 0 || G.cine || fin; g.globalAlpha = 1;
  if (dark) { // ink-black stage with racing lines
    const by = G.cine ? G.cine.a : G.freeze > 0 ? G.freezeBy : G.fin.by, C3 = (r, t, j, s, q) => ({ ricky: r, arbess: r, james: j, song: s, clem: q })[by.id] || t; g.fillStyle = C3('#2a0a10', '#08142e', '#141a08', '#04201c', '#160a2a'); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 34; i++) { const y = (i * 53 + 17) % 360, s = 9 + (i * 7) % 14, x = W + 160 - ((tick * s + i * 97) % 900); g.fillStyle = [C3('#7a1c18', '#17346e', '#3a4a16', '#0e4a40', '#2c1656'), C3('#c2401e', '#2a6cc0', '#7d9a2c', '#1f9a78', '#6a40b8'), C3('#ffae2e', '#8fdcff', '#e4f58a', '#c8fff0', '#ecdcff')][i % 7 === 0 ? 2 : i % 2]; g.fillRect(by.face > 0 ? x : W - x - 120, y, 90 + (i * 31) % 120, 1 + i % 3); }
    const u = G.freeze > 0 ? FZ - G.freeze : 99, px = (fin && !G.cine && !(G.freeze > 0) ? by.foe : by).x - G.cam;
    if (fin && !G.cine && !(G.freeze > 0)) { rays(g, px, 200, C3('#e2571e', '#2a7fd8', '#8fb03a', '#26b08a', '#7a4ad0'), C3('#ffc23f', '#a8ecff', '#e4f58a', '#c8fff0', '#ecdcff'), 18, .012); } else if (u > 28) { g.globalAlpha = .55; rays(g, px, FLOOR - by.y - 110, C3('#8c2416', '#17407e', '#3f5218', '#0f5a4a', '#3a2070'), C3('#d8541e', '#2f86d8', '#8aa632', '#23a583', '#7848c8'), 16, .03); g.globalAlpha = 1; }
    g.fillStyle = C3('#48130f', '#10275a', '#232d0e', '#08302a', '#1c0e38'); g.fillRect(0, 300, W, 60);
  } else { Stage.see(G, F); Stage.draw(g, G.cam, tick); if (!calm && !G.demo) motes_(g); }
  drawWet(g); for (const f of F) { if (f.flown) continue; g.globalAlpha = .38; const w = 42 * (1 - Math.min(.55, f.y / 260)) * (f.st === 'down' ? 1.8 : 1); el(g, '#2a1626', f.x - G.cam - (f.st === 'down' ? f.face * 40 : 0), FLOOR + 1, w, 6); g.globalAlpha = 1; }
  drawParts(g, true); if (!dark) for (const f of F) if (f.st === 'charge') aura(g, f);
  drawCar(g); if (G.close) return;
  for (const f of F) if (f.st === 'atk' && f.mv.ride && f.t < f.mv.s + f.mv.a + 6) { const k = clamp(f.t / 10, .2, 1); g.save(); g.translate(f.x - G.cam + f.face * 4, FLOOR + 2); g.scale(f.face * k * 1.3, k * 1.3); if (f.t >= f.mv.s && f.t < f.mv.s + f.mv.a && !f.touched) for (let i = 0; i < 4; i++) ln(g, 'rgba(255,255,255,.6)', 2, -62, -14 - i * 24, -108 - (tick * 9 + i * 17) % 40, -14 - i * 24); bikeArt(g, f.t * .5, f.t * .42); g.restore(); }
  for (const f of F) for (const T of f.trail) if (T.l > 0) { blit(g, T[0], T.x - G.cam, T.y, T.f, T.l / 14 * .36); if (!paused) T.l--; }
  const ord = [...F].sort((a, b) => (a.st === 'atk' || a.lead ? 1 : 0) - (b.st === 'atk' || b.lead ? 1 : 0));
  yard(g); for (const f of ord) { if (inCar(f) || f.flown) continue; if (f.inv && f.st === 'getup' && tick % 4 < 2) g.globalAlpha = .8; blit(g, bufs[f.side][0], f.x - G.cam + jolt(f), f.y, f.face, 1); }
  if (G.boxes && G.level < 0) drawBoxes(g);
  budhiGear(g, 0); if (G.al) blit(g, alC, G.al.x - G.cam, G.al.y, G.al.face, 1); budhiGear(g, 1); for (const f of F) if (f.J && f.st === 'atk' && f.mv && f.mv.ew) swoosh(g, f);
  drawFront(g);
}
// Clem's props: drone overhead, glowing crab claws, the bin before the boot, the paddle and its balls, and his celebration glass
function micArt(g) { ln(g, INK, 8, -14, 0, 8, 0); ln(g, '#3b3d45', 5, -13, 0, 8, 0); ln(g, '#8d9099', 1.4, -12, -1.4, 7, -1.4); RB(g, INK, 5, -6, 5, 12); RB(g, '#ffd23f', 6, -4.6, 3, 9.2); el(g, INK, 15, 0, 8, 7.4); el(g, '#8d9099', 15, 0, 6.2, 5.8); el(g, '#d5dbe8', 14, -1.8, 3.4, 2.4); for (const q of [-3, 0, 3]) ln(g, '#5f626b', 1, 12 + q, -4, 16 + q, 4); }
function allanProps(g) { // a glass of whisky to win with
  for (const f of F) if (f.id === 'allan' && f.J && f.st === 'win' && f.t > 10) { const X = p => f.x - G.cam + f.face * p[0] * .95, Y = p => FLOOR - f.y + p[1] * .95, w = f.J.wF; g.save(); g.translate(X(w) + f.face * 4, Y(w) - 10); g.scale(f.face, 1); RB(g, INK, -11, -22, 22, 24); RB(g, '#dff3ff', -9, -20, 18, 20); RB(g, '#e0a040', -9, -10, 18, 10); RB(g, '#fff1c4', -9, -10, 18, 2); RB(g, '#ffffff', -7, -18, 3, 14); RB(g, '#eef8ff', -5, -12, 8, 6); g.restore(); }
}
function clemProps(g) {
  for (const f of F) if (f.id === 'clem' && f.J) {
    const m = f.mv, fz = G.freeze > 0 && G.freezeBy === f ? FZ - G.freeze : 0, c = G.cine && G.cine.k === 'pickle' && G.cine.a === f ? G.cine : null, X = p => f.x - G.cam + f.face * p[0] * .95, Y = p => FLOOR - f.y + p[1] * .95, { wN, wF } = f.J, atk = f.st === 'atk' && m;
    if (atk && m.drone && f.t > 2) { g.save(); const hx = (X(wN) + X(wF)) / 2, hy = (Y(wN) + Y(wF)) / 2 - 44; for (const p of [wN, wF]) { ln(g, INK, 5, X(p), Y(p) - 4, hx + (X(p) - hx) * .8, hy + 6); ln(g, '#8d9099', 2.4, X(p), Y(p) - 4, hx + (X(p) - hx) * .8, hy + 6); } g.translate(hx, hy); g.scale(f.face * 1.15, 1.15); g.rotate(-.08); droneArt(g, f.t); g.restore(); }
    if (atk && m.crab && f.t > 4 && f.t < m.s + m.a + 4) for (const [p, b] of [[wN, 1], [wF, .85]]) { const o = .2 + Math.abs(MX.sin(f.t * .52 + b)) * .5; g.save(); g.translate(X(p) + f.face * 9, Y(p)); g.scale(f.face * b * 1.2, b * 1.2); for (const q of [-1, 1]) { g.save(); g.rotate(q * o); const s = [[-8, q * 2], [2, q * 15], [22, q * 14], [36, q * 1], [20, q * 4], [6, q * 2]]; ob(g, s, 3); fb(g, '#d9483a', s); fb(g, '#ff8a6a', [[0, q * 7], [8, q * 12], [20, q * 11], [12, q * 7]]); g.restore(); } g.restore(); }
    if (atk && m.lob === 'bin' && f.t < m.s) { const k = clamp(f.t / 6, .2, 1); g.save(); g.translate(f.x - G.cam + f.face * 78, FLOOR - 32 * k); g.scale(f.face * k, k); binArt(g); g.restore(); }
    { const ro = G.cine && G.cine.k === 'roast' && G.cine.a === f, hold = (m && m.roast && (fz ? fz > 26 : f.st === 'atk')) || (ro && !f.micGone && !G.cine.beat); if (!ro && f.micGone && f.st !== 'win') f.micGone = 0; if (hold) { g.save(); g.translate(X(wN), Y(wN)); g.scale(f.face, 1); g.rotate(ro && G.cine.t > RF + 62 ? 1.57 : -.9); micArt(g); g.restore(); } }
    if ((m && m.bat && (fz ? fz > 31 : f.st === 'atk' && f.t < m.vs + 34)) || (c && c.t < 172)) { g.save(); g.translate(X(wN), Y(wN)); g.scale(f.face * 1.1, 1.1); g.rotate(f.pose.pr); g.translate(4, 0); paddleArt(g); g.restore(); }
    if (c && c.balls) { if (c.t > 128 && c.t < 154) { const u = (c.t - 128) / 26; g.save(); g.translate(f.x - G.cam + f.face * 40, FLOOR - 150 - MX.sin(u * Math.PI * .62) * 90); g.rotate(c.t * .3); ballArt(g, 1 + u * 2.4); g.restore(); }
      for (const b of c.balls) { const x = b.x - G.cam, y = FLOOR - b.y; if (b.px) for (const [col, w] of [['rgba(201,232,74,.35)', 13 * b.w], ['rgba(255,255,255,.6)', 5 * b.w]]) ln(g, col, w, x - (b.x - b.px) * 1.6, y + (b.y - b.py) * 1.6, x, y); g.save(); g.translate(x, y); g.rotate(c.t); ballArt(g, 1.2 * b.w); g.restore(); } }
    if (f.st === 'win' && f.t > 10) { g.save(); g.translate(X(wF) + f.face * 4, Y(wF) - 8); g.scale(f.face, 1); g.rotate(.12); ln(g, INK, 4, 0, 2, 0, -8); el(g, INK, 0, -21, 12, 15); el(g, '#d5dbe8', 0, -21, 10, 13); el(g, '#ffffff', -4, -24, 2.4, 6); RB(g, '#e0a040', -8.6, -17, 17, 6); el(g, '#e0a040', 0, -12.6, 6.6, 4); el(g, INK, 0, -34, 9, 2.6); el(g, '#bfe4ff', 0, -34, 7, 1.4); g.restore(); }
  }
}
// live current round Terry's fists, and the twin beams from his eyes
function zig(g, x, y, X, Y, w, c, s, n = 6) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(x, y); const dx = X - x, dy = Y - y, L = MX.hypot(dx, dy) || 1; for (let i = 1; i < n; i++) { const z = MX.sin(s + i * 83.7) * Math.min(11, L * .22); g.lineTo(x + dx * i / n - dy / L * z, y + dy * i / n + dx / L * z); } g.lineTo(X, Y); g.stroke(); }
function boltTrail(g, f, k) { // lightning strung along everywhere the fist has just been
  const V = f.vt, P = [], c = i => V[clamp(i, 0, V.length - 1)]; for (let i = 0; i < V.length - 1; i++) { const a = c(i - 1), b = c(i), d = c(i + 1), e = c(i + 2), n = clamp(MX.hypot(d.x - b.x, d.y - b.y) / 9 | 0, 1, 7); for (let j = 0; j < n; j++) { const t = j / n, z = (p, q, r, s) => .5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t * t * t); P.push({ x: z(a.x, b.x, d.x, e.x) - G.cam, y: z(a.y, b.y, d.y, e.y), l: b.l + (d.l - b.l) * t }); } } P.push({ x: V.at(-1).x - G.cam, y: V.at(-1).y, l: V.at(-1).l });
  const n = P.length, sd = tick >> 1; if (n < 2) return; g.lineCap = 'round';
  for (const [w, col, al, amp, s] of [[9, '#2a7fff', .2, 0, 0], [2.6, '#58c8ff', .8, 12, 1.3], [2.2, '#8fe0ff', .95, 9, 2.1], [1.3, '#ffffff', 1, 6, 3.7]]) { let q = null; for (let i = 0; i < n; i++) { const p = P[i], a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], L = MX.hypot(b.x - a.x, b.y - a.y) || 1, u = p.l / 13, j = i === n - 1 ? 0 : MX.sin(i * 2.4 * s + sd * 3.1 + s) * amp * k * (.5 + .5 * (1 - u)), o = [p.x - (b.y - a.y) / L * j, p.y + (b.x - a.x) / L * j]; if (q) { g.globalAlpha = al * u; ln(g, col, w * k * (.35 + .65 * u), q[0], q[1], o[0], o[1]); } q = o; } }
  g.globalAlpha = 1;
}
function terryProps(g) {
  for (const f of F) if (f.id === 'terry' && f.J && !(G.freeze > 0)) {
    const m = f.mv, X = p => f.x - G.cam + f.face * p[0] * .95, Y = p => FLOOR - f.y + p[1] * .95, J = f.J, sd = tick >> 1;
    if (f.vt && f.vt.length > 1) boltTrail(g, f, m && m.best ? 1.35 : 1);
    if (electric(f) && f.t < m.s + m.a + 6) { // a small charge held in the fist; the current itself runs along the path it takes
      const on = f.t >= m.s - 2, hand = m.low ? 'aN' : LIMB[m.k.at(-1)] || 'wF', x = X(J[hand]), y = Y(J[hand]), R = (on ? 9 : 6) * (m.best ? 1.3 : 1) + MX.sin(tick * 1.7);
      g.globalAlpha = .3; el(g, '#58c8ff', x, y, R * 1.7, R * 1.7); g.globalAlpha = .8; el(g, '#e6faff', x, y, R * .6, R * .6); g.globalAlpha = 1;
    }
    if (f.wave) for (const p of [J.wN, J.wF]) { const x = X(p), y = Y(p), a = sd * 1.9; g.globalAlpha = .4; el(g, '#58c8ff', x, y, 12, 12); g.globalAlpha = 1; zig(g, x, y, x + MX.cos(a) * 18, y + MX.sin(a) * 18, 2, '#ffffff', sd, 4); }
    if (beams(f) && f.t < m.s + m.a + 5) {
      const E = [J.e1, J.e2].map(p => [X(p), Y(p)]), u = clamp(f.t / m.s, 0, 1), fire = f.t >= m.s && f.t < m.s + m.a, w = fire ? clamp((f.t - m.s + 1) / 3, 0, 1) * clamp((m.s + m.a - f.t) / 4, 0, 1) : 0, gx = f.x - G.cam + f.face * (m.laser ? stare(f) : laserX(f)), gy = m.laser ? (E[0][1] + E[1][1]) / 2 : FLOOR - 2;
      if (fire) for (const [i, [x, y]] of E.entries()) { const tx = gx + (m.laser ? 0 : (i ? 7 : -7) * f.face), ty = m.laser ? y : gy; for (const [c, k, al] of [['#6a2fa8', 13, .35], ['#a457e8', 8, .8], ['#ffffff', 3.4, 1]]) { g.globalAlpha = al; ln(g, c, (k + MX.sin(tick * 1.9 + i) * 1.2) * w, x, y, tx, ty); } g.globalAlpha = 1; }
      if (fire) { g.globalAlpha = .55; el(g, '#a457e8', gx, gy, 30 * w, 13 * w); g.globalAlpha = 1; el(g, '#ffffff', gx, gy, 16 * w, 6 * w); for (let i = 0; i < 4; i++) zig(g, gx, gy, gx + MX.cos(sd + i * 1.6) * 34, gy - Math.abs(MX.sin(sd * 1.3 + i)) * 34, 2, i % 2 ? '#ffffff' : '#d9a4ff', sd + i * 9, 5); }
      for (const [x, y] of E) { const q = fire ? 1.25 : u; g.globalAlpha = .45; el(g, '#a457e8', x, y, 11 * q, 8 * q); g.globalAlpha = 1; el(g, '#f0d8ff', x, y, 5.4 * q, 3.8 * q); el(g, '#ffffff', x, y, 3.2 * q, 2.4 * q); if (!fire && u > .5) { ln(g, '#ffffff', 1.6, x - 16 * u, y, x + 16 * u, y); ln(g, '#ffffff', 1.2, x, y - 9 * u, x, y + 9 * u); } }
    }
  }
}
function elecProps(g) { // the current from Live Wire running through whoever it caught
  for (const f of F) if (f.surge > 0 && f.J && !(G.freeze > 0)) {
    const u = f.surge / 40, x = f.x - G.cam, y0 = FLOOR - f.y, fade = Math.min(1, u * 2.2) * Math.min(1, (1 - u) * 6);
    for (let i = 0; i < 3; i++) { // three thin rings climbing round the outside of him, brighter in front than behind
      const h = 18 + ((1 - u) * 118 + i * 48) % 140, rx = 40 - h * .07, th = (1 - u) * 11 + i * 2.1; let px = 0, py = 0;
      for (let k = 0; k <= 12; k++) { const q = th + k * .17, j = MX.sin(k * 2.9 + (tick >> 1) * 2.3 + i) * 2.6 * MX.sin(k / 12 * Math.PI), X = x + MX.cos(q) * (rx + j), Y = y0 - h + MX.sin(q) * 8 + j; if (k) { g.globalAlpha = fade * (MX.sin(q) > 0 ? .8 : .18) * (.35 + .65 * k / 12); ln(g, '#8fe0ff', 2.2, px, py, X, Y); ln(g, '#ffffff', .9, px, py, X, Y); } px = X; py = Y; }
    }
    g.globalAlpha = 1;
  }
  for (const f of F) if (f.elec > 0 && f.st === 'hit' && f.J && !(G.freeze > 0)) {
    const J = f.J, X = p => f.x - G.cam + f.face * p[0] * .95, Y = p => FLOOR - f.y + p[1] * .95, h = J.e1, c = [f.pose.x, -f.pose.h - 30], sd = tick >> 1;
    for (const [i, [p, q]] of [[h, c], [c, J.wN], [c, J.wF], [c, J.aN], [c, J.aF]].entries()) { zig(g, X(p), Y(p), X(q), Y(q), 5, 'rgba(88,200,255,.5)', sd * 3 + i * 5, 7); zig(g, X(p), Y(p), X(q), Y(q), 2, i % 2 ? '#ffffff' : '#bff0ff', sd * 3 + i * 5, 7); }
    for (const p of [J.wN, J.wF]) { const a = sd * 1.7; zig(g, X(p), Y(p), X(p) + MX.cos(a) * 22, Y(p) + MX.sin(a) * 22, 2, '#8fe0ff', sd, 4); }
  }
}
// what Arbess and Dan have in their hands
// ---------- Arbess builds substations, so his specials are made of one ----------
const strut = (g, w, ...p) => { ln(g, INK, w + 3, ...p); ln(g, '#9aa4b8', w, ...p); ln(g, '#dfe6f2', w * .3, ...p); };
function bushing(g, x, y, h, c = '#a5532f') { // a stack of porcelain sheds with a metal cap, standing on x, y
  RB(g, INK, x - 3.5, y - h - 6, 7, h + 6); for (let i = 0, n = Math.round(h / 6); i < n; i++) { const Y = y - 3 - i * 6, r = i % 2 ? 6 : 8; el(g, INK, x, Y, r + 1.8, 4); el(g, c, x, Y, r, 2.6); el(g, '#e79a6c', x - r * .3, Y - .8, r * .4, 1); } RB(g, INK, x - 4, y - h - 9, 8, 7); RB(g, '#dfe6f2', x - 2.6, y - h - 7.6, 5.2, 4);
}
function warn(g, x, y, k) { g.save(); g.translate(x, y); g.scale(k, k); ob(g, [[0, -10], [11, 9], [-11, 9]], 3); fb(g, '#ffd23f', [[0, -10], [11, 9], [-11, 9]]); fb(g, INK, [[2, -5], [-4, 3], [-.5, 3], [-2, 8], [4, 0], [.6, 0]]); g.restore(); }
function tankArt(g) { // a power transformer, middle of the tank at 0,0
  for (const x of [-19, 0, 19]) bushing(g, x, -22, 20); RB(g, INK, -46, -18, 92, 38); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const x = s * (36 + i * 0) + (s < 0 ? -8 : 0) + i * 3 - 1; RB(g, i % 2 ? '#7d8aa3' : '#aab6cc', x, -15, 2.4, 32); }
  RB(g, INK, -35, -25, 70, 52); RB(g, '#6f8f86', -32, -22, 64, 46); RB(g, '#93b5aa', -32, -22, 64, 7); RB(g, '#53706a', -32, 17, 64, 7); for (const x of [-22, 21]) RB(g, '#53706a', x - 1, -14, 2, 30); warn(g, 0, 3, 1); RB(g, INK, -38, 26, 76, 6); RB(g, '#4a5164', -36, 27, 72, 3);
}
function drumArt(g) { // a timber cable drum, end on
  el(g, INK, 0, 0, 58, 58); el(g, '#c98f4e', 0, 0, 54, 54); g.save(); g.beginPath(); g.arc(0, 0, 54, 0, 7); g.clip(); for (let i = -3; i < 4; i++) { RB(g, i % 2 ? '#d9a463' : '#bd8342', -56, i * 16 - 8, 112, 16); RB(g, '#7c5024', -56, i * 16 - 9, 112, 2); } g.restore();
  g.strokeStyle = '#7c5024'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 51, 0, 7); g.stroke(); el(g, INK, 0, 0, 25, 25); el(g, '#d92a2a', 0, 0, 22, 22); g.lineWidth = 2.4; for (const r of [18, 13.5]) { g.strokeStyle = '#8a1414'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } el(g, INK, 0, 0, 9, 9); el(g, '#aab6cc', 0, 0, 6, 6);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; el(g, INK, Math.cos(a) * 39, Math.sin(a) * 39, 4.4, 4.4); el(g, '#dfe6f2', Math.cos(a) * 39, Math.sin(a) * 39, 2.6, 2.6); }
}
function pylonArt(g) { // a lattice tower standing on 0,0, 206 high
  const W = y => 30 - 24 * Math.min(1, y / 170); for (const s of [-1, 1]) { strut(g, 4, s * 30, 0, s * 6, -170); strut(g, 3.4, s * 6, -170, 0, -206); }
  const L = [0, 42, 78, 108, 134, 154, 170]; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1]; ln(g, INK, 4.4, -W(a), -a, W(b), -b); ln(g, INK, 4.4, W(a), -a, -W(b), -b); ln(g, '#b7c1d3', 2, -W(a), -a, W(b), -b); ln(g, '#8791a6', 2, W(a), -a, -W(b), -b); ln(g, INK, 4, -W(b), -b, W(b), -b); ln(g, '#dfe6f2', 1.8, -W(b), -b, W(b), -b); }
  for (const [y, w] of [[184, 30], [156, 42], [126, 36]]) for (const s of [-1, 1]) { strut(g, 3, 0, -y - 8, s * w, -y); strut(g, 2.6, 0, -y + 4, s * w, -y); for (let i = 0; i < 3; i++) { el(g, INK, s * w, -y + 5 + i * 5, 5.2, 3.2); el(g, '#a5532f', s * w, -y + 5 + i * 5, 3.8, 1.9); } } warn(g, 0, -56, .8);
}
function bayArt(g, live, sd) { // a switchyard bay: steel gantry, transformer, insulators and busbar. Floor at 0
  for (const x of [-66, 66]) { strut(g, 4, x - 8, 0, x, -176); strut(g, 4, x + 8, 0, x, -176); for (let i = 0; i < 5; i++) ln(g, '#7d8aa3', 2, x - 7 + i, -i * 32 - 4, x + 6 - i, -i * 32 - 32); }
  strut(g, 4, -72, -176, 72, -176); strut(g, 4, -72, -160, 72, -160); for (let i = 0; i < 9; i++) ln(g, '#aab6cc', 2, -68 + i * 15.2, i % 2 ? -176 : -160, -68 + (i + 1) * 15.2, i % 2 ? -160 : -176);
  for (const x of [-38, 0, 38]) { ln(g, INK, 4, x, -158, x, -124); for (let i = 0; i < 4; i++) { el(g, INK, x, -152 + i * 7, 8.4, 4.4); el(g, '#a5532f', x, -152 + i * 7, 6.8, 2.8); } } ln(g, INK, 7, -58, -122, 60, -122); ln(g, live ? '#dff6ff' : '#e0803a', 4, -58, -122, 60, -122);
  g.save(); g.translate(0, -42); g.scale(1.3, 1.3); tankArt(g); g.restore(); if (live) { const T = [-25, 0, 25]; T.forEach((x, i) => { zig(g, x, -104, x * 1.5, -124, 5, 'rgba(88,200,255,.6)', sd + i * 7, 5); zig(g, x, -104, x * 1.5, -124, 2, '#ffffff', sd + i * 7, 5); }); zig(g, 58, -122, 76, -104, 2.4, '#8fe0ff', sd * 2, 5); }
}
function boltArt(g, t, d) { // what comes out of it: a ball of live current with an insulator caught in the middle
  const s = t >> 1; el(g, 'rgba(88,200,255,.22)', 0, 0, 34 + s % 2 * 4, 30 - s % 2 * 3); for (let i = 0; i < 3; i++) { zig(g, -16, (i - 1) * 7, -62 - i * 9, (i - 1) * 16, 4 - i, ['rgba(88,200,255,.7)', '#8fe0ff', '#ffffff'][i], s * 3 + i * 5, 7); } el(g, '#58c8ff', 0, 0, 20, 20); el(g, '#dff6ff', 0, 0, 15, 15);
  g.save(); g.rotate(t * .45); g.translate(0, 15); g.scale(1.05, 1.05); bushing(g, 0, 0, 24); g.restore(); for (let i = 0; i < 4; i++) { const a = s * 1.9 + i * 1.6; zig(g, Math.cos(a) * 14, Math.sin(a) * 14, Math.cos(a + .5) * 34, Math.sin(a + .5) * 34, 2.2, i % 2 ? '#ffffff' : '#8fe0ff', s + i, 5); }
}
function yard(g) { // everything that comes up out of the ground, behind the fighters
  for (const f of F) if (f.id === 'arbess' && f.st === 'atk' && !(G.freeze > 0) && !G.close) {
    const m = f.mv, up = (x, h, k, art) => { if (k <= 0) return; g.save(); g.translate(x - G.cam, FLOOR); g.beginPath(); g.rect(-130, -300, 260, 303); g.clip(); g.translate(0, h * (1 - k)); g.scale(f.face, 1); art(); g.restore(); };
    if (m.bay) up(f.yx - f.face * 34, 195, Math.min(f.t / 8, 1, (m.s + m.a + m.r - f.t) / 7), () => bayArt(g, f.t >= 8 && f.t < m.s + 14, tick >> 1));
    if (m.tower) up(f.yx + f.face * 62, 275, Math.min(Math.max(0, (f.t - 1) / 6), 1, (m.s + m.a + 20 - f.t) / 8), () => { g.scale(1.3, 1.3); pylonArt(g); if (f.t < m.s + m.a + 6) for (let i = 0; i < 3; i++) { const a = (tick >> 1) * 2 + i * 2.1; zig(g, 0, -200, Math.cos(a) * 36, -200 + Math.sin(a) * 30, 2.4, i % 2 ? '#ffffff' : '#8fe0ff', tick + i, 5); } });
  }
}
function vsProps(g) {
  tickFx(g); for (const f of F) if ((f.id === 'vince' || f.id === 'shin') && f.J && !f.flown) {
    const fz = G.freeze > 0 && G.freezeBy === f, m = f.mv, atk = f.st === 'atk' && m && !fz, X = p => f.x - G.cam + f.face * p[0] * .95, Y = p => FLOOR - f.y + p[1] * .95, { wN, wF } = f.J, hold = (p, r, k, d) => { g.save(); g.translate(X(p), Y(p)); g.scale(f.face * k, k); g.rotate(r); d(); g.restore(); }, c = G.cine && !G.cine.beat && G.cine.a === f ? G.cine : null;
    if (f.id === 'shin') { if ((c && c.k === 'confcall') || (fz && m && m.sp > 1 && FZ - G.freeze > 8) || (f.st === 'win' && f.t > 8)) hold([wN[0] + 1, wN[1] - 8], .2, .72, () => phoneArt(g)); if (atk && m.haul && f.t > 2 && f.t < m.s + 12) hold([wF[0], wF[1] - 8], .1, .7, () => phoneArt(g)); }
    if (!atk) continue; const e = f.t - m.s - m.a, z = clamp((f.t - 2) / 6, 0, 1), al = e > 0 ? clamp(1 - e / 14, 0, 1) : 1;
    if (m.sled && f.t > 2) { g.save(); g.globalAlpha = al; g.translate(f.x - G.cam + f.face * (e > 0 ? 82 + e * 7 : 46 + 36 * z), FLOOR + 1); if (f.t > m.s && e < 6) for (let i = 0; i < 3; i++) ln(g, 'rgba(255,255,255,.55)', 2, -f.face * 56, -24 - i * 28, -f.face * (80 + (tick * 9 + i * 19) % 30), -24 - i * 28); g.scale(f.face * z, z); sledArt(g); g.restore(); }
    if (m.train && f.t > 3) { g.save(); g.globalAlpha = al * .94; g.translate(f.x - G.cam + f.face * (e > 0 ? 108 + e * 12 : 60 + 48 * z), FLOOR + 1); for (let i = 0; i < 5; i++) ln(g, i % 2 ? '#9db0ff' : '#ffffff', 2.4, -f.face * 200, -18 - i * 22, -f.face * (250 + (tick * 17 + i * 31) % 70), -18 - i * 22); g.scale(f.face * z, z); g.beginPath(); g.rect(-172, -130, 220, 140); g.clip(); trainArt(g, tick); g.restore(); }
    if (m.puff && f.t > 2 && f.t < m.s + m.a + 8) { hold([wN[0] + 4, wN[1]], 0, .95, () => { g.translate(0, 18); puffArt(g); }); if (f.t >= m.s - 1 && f.t < m.s + 5) { const x = X(wN) + f.face * 46, y = Y(wN) - 8; g.globalAlpha = .6; g.fillStyle = '#e8f6ff'; g.beginPath(); g.moveTo(x, y - 3); g.lineTo(x + f.face * 62, y - 20); g.lineTo(x + f.face * 62, y + 20); g.lineTo(x, y + 3); g.fill(); g.globalAlpha = 1; } }
    if (m.curl && f.t < 28) hold(wF, 0, .92, () => { g.translate(-14, 0); ITEMS.dumbbell.d(g); });
  }
}
function workProps(g) {
  for (const f of F) if ((f.id === 'arbess' || f.id === 'dan' || f.id === 'energex') && f.J && f.st === 'atk' && !(G.freeze > 0)) {
    const m = f.mv, X = p => f.x - G.cam + f.face * p[0] * .95, Y = p => FLOOR - f.y + p[1] * .95, { wN, wF } = f.J, on = f.t > 2 && f.t < m.s + (m.a || 0) + 8, hold = (p, r, k, d) => { g.save(); g.translate(X(p), Y(p)); g.scale(f.face * k, k); g.rotate(r); d(); g.restore(); };
    if (m.drum && f.t > 2) { const e = f.t - m.s - m.a, z = clamp((f.t - 2) / 6, 0, 1), x = f.x - G.cam + f.face * (e > 0 ? 74 + e * 8 : 40 + 34 * z); g.save(); if (e > 0) g.globalAlpha = clamp(1 - e / 14, 0, 1); g.translate(x, FLOOR - 58 * z); if (f.t > m.s && e < 6) for (let i = 0; i < 3; i++) ln(g, 'rgba(255,255,255,.55)', 2, -f.face * 62, -30 + i * 28, -f.face * (84 + (tick * 9 + i * 19) % 30), -30 + i * 28); g.scale(z, z); g.rotate(x / 58); drumArt(g); g.restore(); }
    if (m.fence && f.t > 2) { const e = f.t - m.s - m.a, z = clamp((f.t - 2) / 6, 0, 1), x = f.x - G.cam + f.face * (e > 0 ? 70 + e * 7 : 34 + 36 * z); g.save(); if (e > 0) g.globalAlpha = clamp(1 - e / 14, 0, 1); g.translate(x, FLOOR + 2); g.scale(z * 1.12, z * 1.12); g.rotate(f.face * .05 * MX.sin(f.t * 1.3)); fenceArt(g); g.restore(); }
    if (m.lock && on) hold(wN, f.pose.pr - .9, .95, () => lockArt(g));
    if (m.stick && f.t < 26) { hold(wF, -1.35, 1, () => ITEMS.hotstick.d(g)); if (f.t >= m.s) { const x = X(wF) + f.face * 16, y = Y(wF) - 76; for (let i = 0; i < 2; i++) zig(g, x, y, x + MX.cos(tick + i * 2) * 26, y + MX.sin(tick + i * 2) * 26, 2.2, i ? '#ffffff' : '#8fe0ff', tick + i, 5); } }
    if (m.pack && on) hold(wN, f.pose.pr + .5, 1.12, () => { g.translate(8, -8); tankArt(g); });
    if (m.wire && on) { hold(wN, -.05, 1, () => ITEMS.wires.d(g)); if (f.t >= m.s - 5) for (let i = 0; i < 3; i++) { const x = X(wN) + f.face * 62, y = Y(wN), a = (tick >> 1) * 2.1 + i * 2; zig(g, x, y, x + MX.cos(a) * 28, y + MX.sin(a) * 28, 2.2, i % 2 ? '#ffffff' : '#ffd23f', tick + i, 5); } }
    if (m.rise && f.id === 'dan' && f.t < 26) { hold(wF, -1.35, 1, () => ITEMS.driver.d(g)); if (f.t > m.s) { const x = X(wF), y = Y(wF) - 50; zig(g, x, y, x + MX.cos(tick) * 24, y + MX.sin(tick) * 24, 2.2, '#ffd23f', tick, 5); } }
  }
}
// ---------- James: the kick lands, he clicks his fingers, and the old wagon turns up ----------
function carIn(c) {
  c.pre--; const { a } = c, u = 40 - c.pre, to = a.x - a.face * 36; if (u === 1) { Snd.play('snap'); Snd.play('engine'); G.car = { by: a, x: to - a.face * 560, face: a.face, y: 0, r: 0, tw: 0, w: 0, drv: 0, pun: 0, v: 0, st: 'in' }; }
  const C = G.car; if (!C) return; C.x += (to - C.x) * .17; if (u === 14) { Snd.play('skid'); dust(a.x, 8); } if (u === 26) { C.drv = 1; Snd.play('clang'); Snd.play('horn'); dust(a.x, 6); a.bub = { t: "GET IN, WE'RE GOING BUSH!", l: 40, m: 40, shout: 1 }; Snd.say("We're going bush!"); } if (u > 26 && u % 2) parts.push({ k: 'vp', x: C.x - a.face * 158, y: FLOOR - 26, vx: -a.face * rnd(1, 3), vy: -rnd(.2, 1), g: 0, l: 22, m: 22, r: rnd(5, 10), dr: .95 });
}
// ---------- Energex: the lights go out, and when one comes back on you are not alone ----------
const BASH = [[136, 0, 'slam', 'DEFECT'], [148, 3, 'clang', null], [159, 1, 'clack', 'UNSAFE'], [169, 6, 'slam', null], [178, 2, 'clang', 'NO PERMIT'], [187, 5, 'clack', null], [196, 4, 'zap', 'NON-COMPLIANT'], [206, 7, 'slam', 'FINED']];
// [look, x, y, size, facing, what they brought]: back row first, she is the last one
const RING = [['crew0', 350, 566, .8, 1, 'tagout'], ['crew1', 520, 540, .74, 1, 'clipboard'], ['crew2', 772, 540, .74, -1, 'torch'], ['crew3', 934, 566, .8, -1, 'spanner'], ['crew1', 150, 676, 1, 1, 'hotstick'], ['crew2', 1130, 676, 1, -1, 'hardhat'], ['crew0', 900, 694, 1.04, -1, 'meter'], ['energex', 372, 694, 1.02, 1, 'finebook']];
const MATES = {}; function mate(L, k) { // each of them is drawn once per pose and kept
  const id = L + k; if (MATES[id]) return MATES[id]; const [c, g] = mk(260, 270); g.save(); g.translate(120, 232); const p = lerpPose(PO[k], PO[k], 0); if (k === 'st') p.f = 0; const J = drawFigure(g, LOOK[L], p, { sw: 0, d: 0 }); g.restore(); pixelate(c, g, LOOK[L]); return MATES[id] = { c, h: J.wF, n: J.wN };
}
function crew() {
  const c = G.cine, { a, d } = c, t = ++c.t, dir = a.face; if (t < 24) d.x += (clamp(a.x + dir * 90, 60, STAGE_W - 60) - d.x) * .2;
  if (t === 1) { Snd.play('lever'); c.say = null; c.stamps = []; } if (t === 14) Snd.play('drop'); if (t === 34) { Snd.play('clang'); Snd.play('hum'); } if (t === 42) { c.say = { s: 'Hello? Who turned the lights off?', t: 0 }; } if (c.say) c.say.t++;
  if ([78, 83, 88, 93, 98].includes(t)) { Snd.play('land'); G.shake = 3; } if (t === 106) { Snd.play('charge'); Snd.play('lever'); G.shake = 7; c.say = { s: 'Oh no', t: 0 }; } if (t === 116) { c.say = { s: 'SURPRISE INSPECTION!', t: 0, big: 1 }; Snd.say('Surprise inspection!', 0, 1); Snd.play('VE'); }
  const h = BASH.find(q => q[0] === t); if (h) { crack(c, 20, 1, 0, 110); parts = []; Snd.play(h[2]); G.shake = 8; c.hitT = t; c.from = h[1]; if (h[3]) c.stamps.push({ s: h[3], t: 0, n: c.stamps.length }); if (t % 3 === 0) Snd.play('o' + d.C.v); } for (const q of c.stamps) q.t++;
  if (t === 218) { Snd.play('charge'); c.say = null; } if (t === 236) { crack(c, 214, 2, 0, 110); parts = []; G.shake = 20; G.white = 5; G.hitstop = 14; c.hitT = t; Snd.play('bomb'); Snd.play('crash'); Snd.play('d' + d.C.v); c.say = { s: 'DISCONNECTED!', t: 0, big: 1 }; Snd.say('Disconnected!', 0, 1); } if (t === 262) { Snd.play('lever'); Snd.play('hum'); }
  if (t === 274) { launch(c, 11.5, 5); if (G.cine) { papers(d.x, FLOOR - 100, dir, 26); boom(d.x, FLOOR - 100, a, 1.3); a.bub = { t: 'Your report is in the mail', l: 90, m: 90 }; a.quipAt = tick; } }
  if (t >= 312 && G.cine) { a.set('idle'); G.cine = null; }
}
function drawCrew(g, ox, oy) {
  const c = G.cine, t = c.t, { a, d } = c; for (let i = 0; i < 2; i++) { const n = (t * 2 + i) % 24; if (t < 30 && t > 2) mate(RING[n % 8][0], ['st', 'hp0', 'hp'][n / 8 | 0]); } // got the dark to get everybody ready
  const over = t >= 262 ? clamp((284 - t) / 14, 0, 1) : 1; if (over <= 0) return false; g.globalAlpha = t < 14 ? .75 + t / 56 : over; g.fillStyle = '#05040a'; g.fillRect(0, 0, 1280, 720); g.globalAlpha = 1; if (t < 34 || t >= 262) return true;
  const lit = clamp((t - 104) / 8, 0, 1), k = 2.5, X = 640, Y = 650, warm = t < 40 ? (t % 4 < 2 ? .5 : 1) : 1, strike = q => clamp(1 - Math.abs(t - q) / 7, 0, 1), end = clamp((t - 226) / 10, 0, 1) * clamp((252 - t) / 10, 0, 1);
  g.save(); g.beginPath(); g.rect(0, 0, 1280, 720); g.clip(); g.translate(ox * 2, oy * 2);
  if (lit) { g.globalAlpha = lit; const w = g.createLinearGradient(0, 0, 0, 720); w.addColorStop(0, '#0d1222'); w.addColorStop(1, '#2a3350'); g.fillStyle = w; g.fillRect(-20, -20, 1320, 760); g.strokeStyle = '#1a2138'; g.lineWidth = 14; for (const x of [90, 420, 860, 1190]) { g.beginPath(); g.moveTo(x - 60, 560); g.lineTo(x, 60); g.lineTo(x + 60, 560); g.moveTo(x - 90, 150); g.lineTo(x + 90, 150); g.moveTo(x - 40, 380); g.lineTo(x + 40, 380); g.stroke(); } g.lineWidth = 5; for (const y of [150, 172]) { g.beginPath(); g.moveTo(-20, y); g.quadraticCurveTo(255, y + 70, 420, y); g.quadraticCurveTo(640, y + 80, 860, y); g.quadraticCurveTo(1030, y + 60, 1300, y); g.stroke(); } g.fillStyle = '#161c30'; g.fillRect(-20, 560, 1320, 200); g.globalAlpha = lit * .9; crewBadge(g, 640, 318, 270); g.globalAlpha = 1; }
  g.globalAlpha = .2 * warm; g.fillStyle = '#fff3c0'; g.beginPath(); g.moveTo(X - 40, -30); g.lineTo(X + 40, -30); g.lineTo(X + 230, Y + 14); g.lineTo(X - 230, Y + 14); g.fill(); g.globalAlpha = .34 * warm; el(g, '#fff3c0', X, Y + 6, 236, 40); g.globalAlpha = .5 * warm; el(g, '#fffbe6', X, Y + 6, 150, 24); g.globalAlpha = 1;
  const who = i => { // one of the ring: a glint of tape first, then the whole person
    const [L, x, y, z, fc, it] = RING[i], on = clamp((t - 76 - (i * 3 % 8) * 3) / 4, 0, 1), q = Math.max(...BASH.filter(h => h[1] === i).map(h => strike(h[0])), end), wind = BASH.some(h => h[1] === i && t > h[0] - 15 && t < h[0] - 5) || (t > 214 && t < 230), S = mate(L, q > .45 ? 'hp' : wind ? 'hp0' : 'st'), bob = MX.sin(t * .14 + i * 1.9) * 3, px = x + (X - fc * (i > 3 ? 200 : 118) - x) * q * .82, py = y + (Y - y) * q * (i > 3 ? .3 : .8) + bob, K = k * z * (1 + q * .1);
    if (lit > 0) { g.save(); g.globalAlpha = lit; el(g, 'rgba(0,0,0,.45)', px, py + 4 - bob, 74 * z, 15 * z); g.translate(px, py); g.scale(fc * K, K); g.imageSmoothingEnabled = false; g.drawImage(S.c, -120, -232); if (it) { g.save(); g.translate(S.h[0], S.h[1]); g.rotate(q > .45 ? -.1 : -.8); ITEMS[it].d(g); g.restore(); } g.restore(); }
    if (lit < 1 && on) { g.save(); g.globalAlpha = on * (1 - lit) * (.75 + .25 * MX.sin(t * .4 + i)); g.translate(x, y); g.scale(fc * k * z, k * z); for (const [a1, b1, w1, h1] of [[-14, -107, 34, 5], [-14, -88, 34, 5], [-32, -34, 14, 3.4], [-32, -24, 14, 3.4], [20, -34, 14, 3.4], [20, -24, 14, 3.4]]) RB(g, '#dfe8ff', a1, b1, w1, h1); g.globalAlpha *= .5; RB(g, '#ffffff', -20, -186, 52, 3); g.restore(); }
  };
  for (const i of [1, 2, 0, 3]) who(i);
  { const hit = c.hitT ? clamp(1 - (t - c.hitT) / 9, 0, 1) : 0, src = RING[c.from ?? 7], look = t < 104 ? (t % 40 < 20 ? 1 : -1) : c.hitT ? -Math.sign(src[1] - X) * -1 : t % 16 < 8 ? 1 : -1, p = hit > 0 || (c.hitT && t - c.hitT < 26) ? lerpPose((d.hitN2 || 0) % 2 ? PO.hh : PO.hl, PO.dz, clamp((t - c.hitT - 6) / 12, 0, 1)) : lerpPose(ST, ST, 0); if (!c.hitT) { p.f = 2; p.hd += MX.sin(t * .16) * .12; if (t > 104) { p.h -= 8; p.hfx = 24; p.hfy = -10; p.hnx = 6; p.hny = -8; p.op = 1; p.x += MX.sin(t * 1.6) * 1.6; } }
    if (t > 236) { p.h = Math.max(40, p.h - (t - 236) * 1.6); p.hd += .2; } p.x -= hit * 7; figBig(g, d.L, p, { ...d.cloth, d: d.worn }, X, Y, k, look, 0);
    if (hit > .1) { const z = t >= 236 ? 1.9 : 1, R1 = (70 * hit + 26) * z, px = X + Math.sign(src[1] - X) * 40 * (t >= 236 ? 0 : 1), py = Y - 270; for (const [q, col] of [[1, '#ff9a2e'], [.7, '#ffe27a'], [.4, '#ffffff']]) { g.beginPath(); for (let i = 0; i < 16; i++) { const an = i * Math.PI / 8 + c.hitT, rr = R1 * q * (i % 2 ? .4 : 1); g.lineTo(px + MX.cos(an) * rr, py + MX.sin(an) * rr); } g.closePath(); g.fillStyle = col; g.fill(); } } }
  for (const i of [4, 5, 6, 7]) who(i);
  for (const q of c.stamps || []) { const u = clamp(q.t / 5, 0, 1), z = 2 - u, P = [[470, 160, -.12], [1010, 180, .14], [210, 400, .1], [1060, 400, -.12], [760, 150, -.05]][q.n % 5]; g.save(); g.globalAlpha = u; g.translate(P[0], P[1]); g.rotate(P[2]); g.scale(z, z); g.font = '900 44px Impact, "Arial Black", sans-serif'; const w = g.measureText(q.s).width + 36; RB(g, INK, -w / 2 - 5, -37, w + 10, 74); RB(g, '#fff6ea', -w / 2, -32, w, 64); g.strokeStyle = '#d92a2a'; g.lineWidth = 6; g.strokeRect(-w / 2 + 7, -25, w - 14, 50); g.fillStyle = '#d92a2a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(q.s, 0, 2); g.restore(); }
  const v = g.createRadialGradient(X, 380, 260, X, 380, 800); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.8)'); g.fillStyle = v; g.fillRect(-20, -20, 1320, 760);
  if (c.say) { const u = clamp(c.say.t / 6, 0, 1); if (c.say.big) { if (c.say.t < (t < 200 ? 22 : 26)) { g.save(); g.translate(640, 330); g.rotate(-.05); const q = 2.2 - 1.2 * u; g.scale(q, q); bigWord(g, c.say.s, fit(c.say.s, 1120, 130), 1); g.restore(); } } else if (c.say.t < 34) speech(g, c.say.s, X, 186, 34, u, X); }
  g.restore(); return true;
}
// ---------- every rage art is a film: black bars, a title card, no way out ----------
// ---------- the finisher: when a rage art takes the last of their health, it ends like a film ----------
const END = { flight: 30, stare: 104, blow: 172, hit: 196, hero: 218, done: 352 }, ABGR = h => { const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
const LAST = { allan: ['LIGHTS|OUT', 'Lights out.'], ricky: ['TOODARLOOT!', 'Toodarloot!'], terry: ["IT'S REKT NOW", "It's wrecked now."], james: ['CHEAP MAN PAYS TWICE', 'Cheap man pays twice.'], song: ["LET'S|DO IT", "Let's do it."], clem: ['COOKED', 'Cooked.'], arbess: ['MEETING ADJOURNED', 'Meeting adjourned.'], energex: ['INSPECTION COMPLETE', 'Inspection complete.'], vince: ['DONE LIKE A DINNER', 'Done like a dinner.'], shin: ['MEETING OVER', 'Meeting over.'], dan: ['FULLY COMMISSIONED', 'Fully commissioned.'] };
const FINAL = { allan: ['mp0', 'mp'], ricky: ['fb0', 'fb'], terry: ['eh0', 'eh'], james: ['dp0', 'dp'], song: ['pre', 'jk'], clem: ['dp0', 'dp'], arbess: ['toss0', 'toss'], energex: ['pre', 'jk'], vince: ['mUp', 'mDn'], shin: ['ck0', 'ck'], dan: ['mc0', 'mc1'] }, STAND = { allan: 'fold', ricky: 'win', terry: 'cocky', james: 'sal', song: 'thumb', clem: 'toast', dan: 'thumb', energex: 'fold', arbess: 'call', vince: 'wchk', shin: 'cst' };
function stepEnd() { // runs on the same clock for both players, so online stays together
  const c = G.end, { a, d } = c, me = F[G.me]; let t = ++c.t; G.hitstop = 0; G.white = 0;
  if (!G.net && !G.sim && me.tap && me.tap.t > c.t0 + 45 && t > 45 && t < END.hero) { t = c.t = END.hero; me.tap = null; } // a tap skips ahead to the last shot
  if (t === 1) { Snd.play('bomb'); Snd.play('crack'); G.shake = 16; buzz(40); } if (t === END.flight) { Snd.play('zoomup'); Snd.play('d' + d.C.v); } if (t === END.stare) { Snd.play('ann'); Snd.play('charge'); } if (t === END.stare + 22) { Snd.play('rage'); Snd.say(LAST[a.id][1]); }
  if (d.flown && t === END.blow) t = c.t = END.hero; if (t === END.blow) { Snd.play('whiffH'); Snd.play('V' + a.C.v); } if (t === END.hit) { Snd.play((FINX[a.id] || FINX.ricky)[3]); Snd.play('slam'); Snd.play('smash'); G.shake = 22; buzz(70); } if (t === END.hero) { Snd.play('ann'); Snd.play('roar'); } if (t === END.hero + 26) { Snd.play('ko'); Snd.play('slam'); G.shake = 14; buzz(50); } if (t === END.hero + 44) Snd.say('K, O!', 1);
  if (t >= END.done) { G.end = null; G.lift = 16; a.set('idle'); a.y = a.vx = 0; d.set('down', { dead: 1 }); d.y = d.vx = d.vy = 0; d.x = clamp(d.x, 60, STAGE_W - 60); G.perf = a.hp >= a.C.hp; G.phase = 'ko'; G.pt = 40; G.shake = 0; shots = []; parts = []; G.al = null; }
}
// every fighter's finish has its own weather and its own last blow: [theme, sky top, sky low, sound on the hit, title under the K.O.]
const FINX = { ricky: ['flame', '#1a0604', '#ff6a1a', 'bomb', 'WELL DONE'], terry: ['bolt', '#050a1e', '#2a7fff', 'thunder', 'MARKET CLOSED'], james: ['dust', '#140c04', '#c98a3c', 'crash', 'OFF ROAD'], song: ['sun', '#0b0a16', '#ffd23f', 'beam', 'FULL CHARGE'], clem: ['balls', '#0c0616', '#c99aff', 'glass', 'GAME, SET, MATCH'], arbess: ['grid', '#060812', '#ff6a5c', 'volt', 'POWER RESTORED'], vince: ['plates', '#120610', '#ffa8c0', 'clang', 'NEW PERSONAL BEST'], shin: ['clouds', '#050818', '#9db0ff', 'zoomup', 'NOW DEPARTING'], energex: ['dark', '#000000', '#fff05a', 'slam', 'LIGHTS OUT'], dan: ['arc', '#04060c', '#ffcf3a', 'zap', 'LIVE'], allan: ['beans', '#0e0804', '#c98a3c', 'crash', 'EXTRA SHOT'] };
function weather(g, id, t, k = 1, fx = 0) { // the fighter's own stuff, filling the air through the finish
  const [th] = FINX[id] || ['flame'], col = (CHARS[id] || {}).col || '#ffffff', h = (i, q) => noi(i * 5.13 + q, q * 2.7), S = (x, y, r, c, a = 1) => { g.globalAlpha = a * k; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  g.save();
  if (th === 'flame') for (let i = 0; i < 60; i++) { const p = (t * (.01 + h(i, 1) * .012) + h(i, 2)) % 1, x = h(i, 3) * 1400 - 60 + Math.sin(t * .05 + i) * 30; S(x, 760 - p * 820, 2 + h(i, 4) * 6 * (1 - p), i % 3 ? '#ff9a2e' : '#ffe27a', 1 - p); }
  else if (th === 'bolt') { for (let i = 0; i < 3; i++) if ((t + i * 17) % 41 < 3) { g.globalAlpha = k; g.strokeStyle = i ? '#8fdcff' : '#ffffff'; g.lineWidth = 5 - i; g.beginPath(); let x = 200 + h(i, t >> 4) * 900, y = -10; g.moveTo(x, y); while (y < 720) { x += (h(y, i + t) - .5) * 120; y += 40 + h(x, y) * 50; g.lineTo(x, y); } g.stroke(); } for (let i = 0; i < 40; i++) { const p = (t * .02 + h(i, 5)) % 1; S(h(i, 6) * 1280, p * 720, 1.5, '#bfe4ff', .6); } }
  else if (th === 'dust') for (let i = 0; i < 28; i++) { const p = (t * (.004 + h(i, 7) * .006) + h(i, 8)) % 1, x = 1400 - p * 1600, y = 480 + h(i, 9) * 240; S(x, y, 30 + h(i, 10) * 80, i % 2 ? '#8a5a2c' : '#c98a3c', .22); }
  else if (th === 'sun') { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = -1.9 + i * .12 + Math.sin(t * .01 + i) * .03; g.globalAlpha = .12 * k; g.fillStyle = '#ffe27a'; g.beginPath(); g.moveTo(1180, -40); g.lineTo(1180 + Math.cos(a - .04) * 1800, -40 - Math.sin(a - .04) * -1800); g.lineTo(1180 + Math.cos(a + .04) * 1800, -40 - Math.sin(a + .04) * -1800); g.fill(); } g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 16; i++) { const p = (t * .006 + h(i, 11)) % 1; g.globalAlpha = k * .8; g.save(); g.translate(h(i, 12) * 1280, p * 760 - 20); g.rotate(t * .02 + i); g.fillStyle = '#1f3a78'; g.fillRect(-14, -9, 28, 18); g.strokeStyle = '#8fb4dc'; g.lineWidth = 1.5; g.strokeRect(-14, -9, 28, 18); g.beginPath(); g.moveTo(0, -9); g.lineTo(0, 9); g.stroke(); g.restore(); } }
  else if (th === 'balls') for (let i = 0; i < 30; i++) { const p = (t * (.008 + h(i, 13) * .01) + h(i, 14)) % 1, x = h(i, 15) * 1300, y = -30 + p * 800, r = 7 + h(i, 16) * 9; S(x, y, r, '#e4f58a', .95); g.globalAlpha = k * .8; g.fillStyle = '#8aa632'; for (let q = 0; q < 3; q++) { g.beginPath(); g.arc(x + Math.cos(q * 2.1 + i) * r * .5, y + Math.sin(q * 2.1 + i) * r * .5, 1.6, 0, 7); g.fill(); } }
  else if (th === 'grid') { g.globalAlpha = .5 * k; g.strokeStyle = '#ff9a7a'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-20, 120 + i * 60); g.quadraticCurveTo(640, 220 + i * 60, 1300, 120 + i * 60); g.stroke(); } for (let i = 0; i < 4; i++) { const p = (t * .012 + i * .25) % 1, x = -20 + p * 1320, y = 120 + i * 60 + Math.sin(p * 3.14) * 100; S(x, y, 10, '#ffffff', .9); S(x, y, 22, col, .3); } }
  else if (th === 'plates') for (let i = 0; i < 12; i++) { const p = (t * (.005 + h(i, 17) * .006) + h(i, 18)) % 1; g.save(); g.globalAlpha = k * .9; g.translate(1400 - p * 1600, 120 + h(i, 19) * 480); g.rotate(t * .05 * (i % 2 ? 1 : -1)); const r = 26 + h(i, 20) * 30; g.fillStyle = '#1a1518'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = '#8d9099'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#d5dbe8'; g.beginPath(); g.arc(0, 0, r * .22, 0, 7); g.fill(); g.restore(); }
  else if (th === 'clouds') for (let i = 0; i < 14; i++) { const p = (t * (.006 + h(i, 21) * .01) + h(i, 22)) % 1, x = 1500 - p * 1900, y = 80 + h(i, 23) * 560; for (let q = 0; q < 4; q++) S(x + q * 46, y + (q % 2) * 10, 40 - q * 5, '#e9ecff', .2); }
  else if (th === 'dark') { g.globalAlpha = .55 * k; g.fillStyle = '#000000'; g.fillRect(-60, -60, 1400, 840); g.globalCompositeOperation = 'lighter'; const a = Math.sin(t * .03) * .5, v = g.createRadialGradient(640 + Math.cos(a) * 400, 360, 0, 640 + Math.cos(a) * 400, 360, 260); v.addColorStop(0, 'rgba(255,240,90,.45)'); v.addColorStop(1, 'rgba(255,240,90,0)'); g.globalAlpha = k; g.fillStyle = v; g.fillRect(-60, -60, 1400, 840); g.globalCompositeOperation = 'source-over'; }
  else if (th === 'arc') for (let i = 0; i < 5; i++) { if ((t + i * 7) % 13 > 5) continue; g.globalAlpha = k; g.strokeStyle = i % 2 ? '#ffcf3a' : '#ffffff'; g.lineWidth = 3; g.beginPath(); let x = h(i, 24 + (t >> 3)) * 1280, y = h(i, 25 + (t >> 3)) * 720; g.moveTo(x, y); for (let q = 0; q < 7; q++) { x += (h(q, i + t) - .5) * 160; y += (h(i, q + t) - .5) * 160; g.lineTo(x, y); } g.stroke(); }
  else if (th === 'beans') { for (let i = 0; i < 34; i++) { const p = (t * (.007 + h(i, 30) * .009) + h(i, 31)) % 1; g.save(); g.globalAlpha = k * .9; g.translate(h(i, 32) * 1300, -30 + p * 800); g.rotate(t * .04 * (i % 2 ? 1 : -1) + i); const r = 9 + h(i, 33) * 8; g.fillStyle = '#4a2a12'; g.beginPath(); g.ellipse(0, 0, r, r * .68, 0, 0, 7); g.fill(); g.strokeStyle = '#c98a3c'; g.lineWidth = 2; g.beginPath(); g.moveTo(-r * .7, 0); g.quadraticCurveTo(0, r * .3, r * .7, 0); g.stroke(); g.restore(); } for (let i = 0; i < 6; i++) { const p = (t * .004 + i / 6) % 1; S(200 + i * 180, 760 - p * 860, 60 + p * 50, '#fff6ea', .07); } }
  else if (th === 'code') { g.font = `18px monospace`; for (let i = 0; i < 46; i++) { const p = (t * (.01 + h(i, 26) * .012) + h(i, 27)) % 1, x = (i * 29) % 1280; for (let q = 0; q < 6; q++) { g.globalAlpha = k * (1 - q / 6) * .8; g.fillStyle = q ? '#2a7fff' : '#d8ecff'; g.fillText(String.fromCharCode(48 + ((i * 7 + q * 13 + (t >> 2)) % 42)), x, (p * 900 - q * 20) - 60); } } }
  g.restore(); g.globalAlpha = 1;
}
function lastBlow(g, id, x, y, h) { // the one big thing that happens when the last hit lands, h runs 0 to 1
  const [th] = FINX[id] || ['flame'], col = (CHARS[id] || {}).col || '#ffffff', e = 1 - (1 - h) ** 3; g.save();
  if (th === 'flame') { for (const [r, c] of [[1, '#ff5a1a'], [.72, '#ffb52e'], [.42, '#fff3c4']]) { g.globalAlpha = (1 - h) * .9; g.fillStyle = c; g.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, R = (340 + noi(i, 3) * 160) * e * r; g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R * .75); } g.fill(); } }
  else if (th === 'bolt' || th === 'arc') { g.globalAlpha = 1 - h; g.strokeStyle = '#ffffff'; for (let k = 0; k < 3; k++) { g.lineWidth = 16 - k * 5; g.beginPath(); let X = x + (k - 1) * 60, Y = -20; g.moveTo(X, Y); while (Y < y) { X += (noi(Y, k) - .5) * 90; Y += 50; g.lineTo(X, Y); } g.stroke(); g.strokeStyle = th === 'arc' ? '#ffcf3a' : '#8fdcff'; } }
  else if (th === 'dust') { g.globalAlpha = 1 - h; g.fillStyle = '#2a1608'; for (let i = 0; i < 16; i++) { const a = -3.1 + i * .2, l = 420 * e; g.save(); g.translate(x + Math.cos(a) * l * (.4 + noi(i, 4) * .6), y + 180 + Math.sin(a) * l * .5); g.rotate(i + h * 4); g.fillRect(-14, -10, 28, 20); g.restore(); } g.strokeStyle = '#2a1608'; g.lineWidth = 8; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(x, y + 200); g.lineTo(x + Math.cos(i * .7) * 380 * e, y + 200 + Math.sin(i * .7) * 60 * e); g.stroke(); } }
  else if (th === 'sun') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - h * .8; const v = g.createLinearGradient(0, 0, 1280, 0); v.addColorStop(0, 'rgba(255,226,122,0)'); v.addColorStop(.5, 'rgba(255,255,220,1)'); v.addColorStop(1, 'rgba(255,226,122,0)'); g.fillStyle = v; g.fillRect(-60, y - 90 * (1 - h) - 20, 1400, 180 * (1 - h) + 40); }
  else if (th === 'balls' || th === 'clouds') { g.globalAlpha = 1 - h; g.strokeStyle = th === 'balls' ? '#e4f58a' : '#ffffff'; for (let i = 0; i < 4; i++) { g.lineWidth = 12 - i * 2.5; g.beginPath(); g.ellipse(x, y, (200 + i * 120) * e, (150 + i * 90) * e, 0, 0, 7); g.stroke(); } if (th === 'balls') for (let i = 0; i < 22; i++) { const a = i * .285, l = 520 * e; g.save(); g.translate(x + Math.cos(a) * l, y + Math.sin(a) * l * .7); g.rotate(a); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, -4); g.lineTo(34, 0); g.lineTo(0, 4); g.fill(); g.restore(); } }
  else if (th === 'grid') { for (let i = 0; i < 40; i++) { const a = noi(i, 5) * 6.283, l = (200 + noi(i, 6) * 500) * e; g.globalAlpha = 1 - h; g.fillStyle = i % 2 ? '#ffffff' : col; g.fillRect(x + Math.cos(a) * l, y + Math.sin(a) * l * .7, 6, 6); } g.globalAlpha = (1 - h) * .8; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 160 * (1 - h), 0, 7); g.fill(); }
  else if (th === 'plates') { g.globalAlpha = 1 - h; g.strokeStyle = '#0a0408'; g.lineWidth = 7; for (let i = 0; i < 12; i++) { const a = i * .52; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 180 * e + noi(i, 7) * 40, y + Math.sin(a) * 180 * e); g.lineTo(x + Math.cos(a) * 520 * e, y + Math.sin(a) * 520 * e); g.stroke(); } }
  else if (th === 'dark') { g.globalAlpha = 1 - h; g.fillStyle = '#fff8c0'; g.fillRect(-60, -60, 1400, 840); }
  else if (th === 'beans') { g.globalAlpha = (1 - h) * .9; g.fillStyle = '#fff6ea'; for (let i = 0; i < 20; i++) { const a = i * .314 + .1, l = (260 + noi(i, 8) * 300) * e; g.beginPath(); g.ellipse(x + Math.cos(a) * l, y + Math.sin(a) * l * .7, 30 * (1 - h) + 8, 18 * (1 - h) + 6, a, 0, 7); g.fill(); } g.strokeStyle = '#fff6ea'; g.lineWidth = 30 * (1 - h) + 4; g.beginPath(); g.ellipse(x, y, 230 * e, 160 * e, 0, 0, 7); g.stroke(); g.fillStyle = '#fff6ea'; for (const q of [-1, 1]) { g.beginPath(); g.ellipse(x + q * 80 * e, y - 50 * e, 24 * e, 18 * e, 0, 0, 7); g.fill(); } g.beginPath(); g.ellipse(x, y + 30 * e, 120 * e, 60 * e, 0, .15 * Math.PI, .85 * Math.PI); g.stroke(); }
  else if (th === 'code') { g.globalAlpha = (1 - h) * .85; g.fillStyle = '#1a4fd0'; g.fillRect(-60, -60, 1400, 840); g.globalAlpha = 1 - h; text(g, ':(', 200, 220, 160, '#ffffff', 'left', 0); text(g, 'YOUR FIGHTER RAN INTO A PROBLEM', 200, 400, 38, '#ffffff', 'left', 0); }
  g.restore(); g.globalAlpha = 1;
}
let fireW; function fireWall(g, col, t, y, h, al) { // the fighter's own colour burning along the bottom of the frame
  if (!fireW) { fireW = document.createElement('canvas'); fireW.width = 128; fireW.height = 48; } const q = fireW.getContext('2d'), im = q.createImageData(128, 48), n = parseInt(col.slice(1), 16), C = [n >> 16, n >> 8 & 255, n & 255]; for (let Y = 0; Y < 48; Y++) for (let X = 0; X < 128; X++) { const u = 1 - Y / 48, v = noi(X * .07, Y * .09 + t * .07) * .6 + noi(X * .17 + 9, Y * .17 + t * .13) * .4, k = clamp((v * 1.5 - .1 - u) * 1.9, 0, 1), i = (Y * 128 + X) * 4, w = clamp(k * 2 - 1.35, 0, .8); for (let j = 0; j < 3; j++) im.data[i + j] = C[j] + (255 - C[j]) * w; im.data[i + 3] = 255 * Math.min(1, k * 1.5); } q.putImageData(im, 0, 0); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al; g.imageSmoothingEnabled = true; g.drawImage(fireW, 0, y - h, 1280, h); g.restore();
}
function skyline(g, id, y, t, c, hi) { // what stands behind each winner: c the dark shape, hi the light in it
  const B = (x, Y, w, h, q = c) => { g.fillStyle = q; g.fillRect(x, Y, w, h); }, T = p => { g.fillStyle = c; g.beginPath(); p.forEach(v => g.lineTo(...v)); g.fill(); }, L = (w, p, q = c) => { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); p.forEach(v => g.lineTo(...v)); g.stroke(); }, sag = (x0, x1, Y, d) => { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, Y); g.quadraticCurveTo((x0 + x1) / 2, Y + d, x1, Y); g.stroke(); };
  if (id === 'terry' || id === 'energex') { for (let i = 0; i < 17; i++) { const w = 62 + (i * 37) % 46, h = 90 + (i * 71) % 190, x = i * 80 - 30; B(x, y - h, w, h + 4); if (i % 4 === 1) B(x + w / 2 - 2, y - h - 40, 4, 42); for (let r = 0; r < h / 22 - 1; r++) for (let k = 0; k < w / 16 - 1; k++) { const lit = (i * 7 + r * 5 + k * 3) % 4 < 2, off = id === 'energex' && t > 22 + i * 5; if (lit && !off) B(x + 8 + k * 16, y - h + 12 + r * 22, 8, 11, hi); } } }
  if (id === 'arbess' || id === 'energex') for (const [x, k] of id === 'arbess' ? [[130, 1.2], [470, .8], [800, .9], [1140, 1.3]] : [[90, .9], [1190, .9]]) { const h = 330 * k; L(6, [[x - 46 * k, y], [x - 12 * k, y - h * .7], [x, y - h], [x + 12 * k, y - h * .7], [x + 46 * k, y]]); for (let i = 0; i < 6; i++) { const p = i / 6, q = (i + 1) / 6, w = v => (46 - 34 * v) * k, H = v => y - h * .7 * v; L(3, [[x - w(p), H(p)], [x + w(q), H(q)]]); L(3, [[x + w(p), H(p)], [x - w(q), H(q)]]); } for (const [v, w] of [[.7, 70], [.84, 54]]) L(5, [[x - w * k, y - h * v], [x + w * k, y - h * v]]); }
  if (id === 'arbess') { for (const s of [-60, 60]) { sag(130 + s, 470 + s * .7, y - 250, 60); sag(470 + s, 800 + s, y - 196, 50); sag(800 + s, 1140 + s, y - 240, 60); } for (let i = 0; i < 9; i++) { B(560 + i * 22, y - 64 - (i % 3) * 14, 12, 90); } }
  if (id === 'james') { T([[0, y], [0, y - 120], [140, y - 210], [260, y - 130], [420, y - 290], [560, y - 150], [700, y - 220], [860, y - 120], [1040, y - 310], [1180, y - 170], [1280, y - 230], [1280, y]]); for (let i = 0; i < 20; i++) T([[i * 68 - 20, y], [i * 68 + 4, y - 60 - (i * 31) % 40], [i * 68 + 28, y]]); }
  if (id === 'ricky') { for (let i = 0; i < 5; i++) { const x = 20 + i * 262, h = 250; for (const q of [0, 200]) B(x + q, y - h, 12, h); for (let r = 0; r < 3; r++) { B(x, y - 76 - r * 80, 212, 10); for (let k = 0; k < 3; k++) if ((i + r * 2 + k) % 4) { B(x + 18 + k * 62, y - 76 - r * 80 - 44 + (k % 2) * 8, 52, 44 - (k % 2) * 8); } } } T([[0, y - 330], [640, y - 440], [1280, y - 330], [1280, y - 352], [640, y - 466], [0, y - 352]]); }
  if (id === 'vince') { for (let i = 0; i < 6; i++) { const x = i * 240 - 60, h = 88 + (i * 37) % 40; B(x + 20, y - h, 176, h + 2); T([[x, y - h], [x + 60, y - h - 60], [x + 156, y - h - 60], [x + 216, y - h]]); if (i !== 3) { B(x + 50, y - h + 26, 30, 28, hi); B(x + 130, y - h + 26, 30, 28, (i + (t / 40 | 0)) % 3 ? hi : c); } } B(700, y - 54, 86, 30); g.beginPath(); g.fillStyle = c; g.arc(743, y - 54, 43, Math.PI, 0); g.fill(); B(714, y - 26, 6, 28); B(766, y - 26, 6, 28); B(708, y - 46, 70, 5, hi); for (let i = 0; i < 9; i++) { const p = (t * .007 + i * .111) % 1, al = g.globalAlpha; g.globalAlpha = al * (1 - p) * .75; g.fillStyle = c; g.beginPath(); g.arc(743 + Math.sin(i + t * .03) * 22 * p + p * 60, y - 90 - p * 260, 14 + p * 44, 0, 7); g.fill(); g.globalAlpha = al; } }
  if (id === 'shin') { T([[120, y], [470, y - 250], [560, y - 330], [600, y - 322], [640, y - 334], [690, y - 326], [780, y - 250], [1200, y]]); const S = [[504, y - 281], [560, y - 330], [600, y - 322], [640, y - 334], [690, y - 326], [744, y - 282], [710, y - 262], [680, y - 286], [650, y - 250], [618, y - 284], [586, y - 254], [552, y - 284], [528, y - 262]]; g.fillStyle = '#fff3e4'; g.beginPath(); S.forEach(v => g.lineTo(...v)); g.fill(); for (let i = 0; i < 14; i++) B(i * 98 - 20, y - 34 - (i * 31) % 40, 60 + i % 3 * 16, 80); for (const q of [150, 236]) B(q, y - 150, 13, 152); B(116, y - 158, 168, 14); B(130, y - 126, 140, 9); const X = 1260 - (t * 2.2) % 1500; B(X - 30, 92, 96, 9); T([[X + 2, 96], [X + 34, 96], [X + 50, 128]]); T([[X + 48, 92], [X + 68, 70], [X + 68, 96]]); }
  if (id === 'song' || id === 'dan') for (let i = 0; i < (id === 'song' ? 7 : 0); i++) { const x = i * 200 - 40; T([[x, y - 26], [x + 44, y - 128], [x + 190, y - 128], [x + 146, y - 26]]); B(x + 88, y - 60, 10, 62); for (let k = 1; k < 4; k++) L(2, [[x + k * 36.5, y - 26], [x + 44 + k * 36.5, y - 128]], hi); L(2, [[x + 22, y - 77], [x + 168, y - 77]], hi); }
  if (id === 'allan') { for (let i = 0; i < 6; i++) { const x = i * 230 - 20; B(x, y - 80, 120, 80); B(x + 20, y - 112, 80, 34); for (let k = 0; k < 3; k++) B(x + 30 + k * 26, y - 140, 8, 30); B(x + 20, y - 60, 10, 10, (i + (t >> 4)) % 3 ? hi : c); } for (const x of [120, 600, 1080]) { T([[x - 60, y], [x - 8, y - 300], [x + 8, y - 300], [x + 60, y]]); B(x - 90, y - 250, 180, 10); B(x - 70, y - 200, 140, 10); } }
  if (id === 'clem' || id === 'dan') for (let i = 0; i < 6; i++) { const x = i * 226 - 40, h = 96 + (i * 29) % 34; B(x + 18, y - h, 168, h + 2); T([[x, y - h], [x + 52, y - h - 74], [x + 152, y - h - 74], [x + 204, y - h]]); B(x + 44, y - h + 30, 28, 30, hi); B(x + 128, y - h + 30, 28, 30, (i + (t / 30 | 0)) % 5 ? hi : c); if (id === 'dan') for (let k = 0; k < 3; k++) { g.fillStyle = hi; g.globalAlpha *= .6; g.beginPath(); g.moveTo(x + 58 + k * 30, y - h - 12); g.lineTo(x + 70 + k * 26, y - h - 62); g.lineTo(x + 92 + k * 26, y - h - 62); g.lineTo(x + 84 + k * 30, y - h - 12); g.fill(); g.globalAlpha /= .6; } else if (i % 2) { B(x + 200, y - 150, 10, 150); g.fillStyle = c; g.beginPath(); g.arc(x + 205, y - 170, 46, 0, 7); g.fill(); } }
}
let silC; const NOG = { drawImage() {} }, sil = c => { if (!silC) { silC = document.createElement('canvas'); silC.width = 512; silC.height = 288; } const q = silC.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 512, 288); q.drawImage(clC, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = c; q.fillRect(0, 0, 512, 288); return silC; }; // one drawing of a fighter, reused as its own shadow
function drawEnd(g) {
  const c = G.end, { a, d } = c, t = c.t, col = a.C.col, sh = G.shake > .5 && !calm ? G.shake : 0, U = (p, q) => clamp((t - p) / (q - p), 0, 1), out = u => 1 - (1 - u) ** 3, blk = ABGR('#0a0408'), cl = { ...d.cloth, d: 3 }, ac = { ...a.cloth, d: a.worn }, hx = (i, k) => noi(i * 7.31 + k, k * 3.7);
  const rays = (x, y, n, sp, al, q = col) => { g.save(); g.globalAlpha = al; g.fillStyle = q; for (let i = 0; i < n; i++) { const an = i / n * 6.283 + sp, w = .03 + hx(i, 1) * .07; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an - w) * 1500, y + Math.sin(an - w) * 1500); g.lineTo(x + Math.cos(an + w) * 1500, y + Math.sin(an + w) * 1500); g.fill(); } g.restore(); };
  const shaft = (x, y, r, q, al) => { const v = g.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, q); v.addColorStop(1, q + '00'); g.globalAlpha = al; g.fillStyle = v; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };
  g.save(); g.imageSmoothingEnabled = false; g.fillStyle = '#07040a'; g.fillRect(0, 0, 1280, 720); g.translate((Math.random() - .5) * sh * 2, (Math.random() - .5) * sh * 1.4); let bars = 74;
  if (t < END.flight) { // 1: everything stops. Two black shapes and a wall of colour
    const u = U(0, END.flight), z = 1.02 + out(u) * .12, jx = Math.min(t, 6); g.translate(700, 360); g.scale(z, z); g.rotate(-.05 + u * .02); g.translate(-700, -360); g.fillStyle = '#22060f'; g.fillRect(-200, -200, 1700, 1200); rays(742, 300, 22, .2 + t * .004, .9); rays(742, 300, 13, -.1 - t * .006, .75, '#ffffff'); shaft(742, 300, 430, '#ffffff', .95); weather(g, a.id, t, .5);
    figBig(g, d.L, PO.hh, cl, 872 + jx * 5, 700, 3.05, -1, blk); figBig(g, a.L, PO[FINAL[a.id][1]], ac, 505, 700, 3.05, 1, blk);
    g.strokeStyle = '#ffffff'; g.lineJoin = 'miter'; for (let i = 0; i < 9; i++) { const an = i * .698 + hx(i, 2), l = (90 + hx(i, 3) * 330) * out(U(1, 9)); g.lineWidth = 9 - i % 3 * 3; g.beginPath(); g.moveTo(742, 300); g.lineTo(742 + Math.cos(an) * l * .5 + hx(i, 4) * 40 - 20, 300 + Math.sin(an) * l * .5 + hx(i, 5) * 40 - 20); g.lineTo(742 + Math.cos(an) * l, 300 + Math.sin(an) * l); g.stroke(); }
  } else if (t < END.stare) { // 2: through the air, slowly
    const u = U(END.flight, END.stare), v = u < .14 ? u * 2.6 : u < .86 ? .364 + (u - .14) * .36 : .623 + (u - .86) * 2.69, sky = g.createLinearGradient(0, 0, 0, 720), FX = FINX[a.id] || FINX.ricky; sky.addColorStop(0, FX[1]); sky.addColorStop(.55, mixC(FX[1], FX[2], .45)); sky.addColorStop(1, FX[2]); g.fillStyle = sky; g.fillRect(-60, -60, 1400, 840); shaft(980, 690, 620, '#fff0c8', .55);
    for (let i = 0; i < 9; i++) { const y = 90 + i * 66, s = 1 + i * .28, x = 1400 - ((v * 900 * s + i * 331) % 1900); g.globalAlpha = .1 + i * .012; g.fillStyle = i % 2 ? '#ffffff' : col; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x + k * 90, y + k * 8, 170 - k * 30, 11 + i, 0, 0, 7); g.fill(); } } g.globalAlpha = 1;
    const X = 330 + v * 620, Y = 390 - Math.sin(v * 3.14) * 34, q = lerpPose(PO.air, PO.air, 0); q.r = 0; q.l = -.3; q.hd = -.5; q.hfx += Math.sin(t * .09) * 9; q.hny += Math.cos(t * .08) * 9; q.ffx += Math.sin(t * .07) * 10; q.fnx -= Math.sin(t * .06) * 10; q.f = 3; figBig(NOG, d.L, q, cl, 640, 582, 2.6, -1); const gh = sil(col);
    weather(g, a.id, t, .9); for (let k = 4; k >= 0; k--) { const w = v - k * .045; g.save(); g.globalAlpha = k ? .3 - k * .055 : 1; g.translate(330 + w * 620, 390 - Math.sin(Math.max(0, w) * 3.14) * 34); g.rotate(-.75 + w * 2.1); g.translate(-640, -360); g.drawImage(k ? gh : clC, 0, 0, 1280, 720); g.restore(); }
    for (let i = 0; i < 34; i++) { const s = .4 + hx(i, 6) * 1.5, x = X + (hx(i, 7) - .5) * 900 - v * 260 * s + 90, y = Y + (hx(i, 8) - .5) * 620 - v * 70 * s, r = 2 + hx(i, 9) * (i % 9 ? 7 : 26); g.globalAlpha = i % 9 ? .9 : .35; g.save(); g.translate(x, y); g.rotate(t * .03 * s + i); g.fillStyle = i % 3 ? '#fff0c8' : col; g.fillRect(-r, -r * .5, r * 2, r); g.restore(); } g.globalAlpha = 1;
  } else if (t < END.blow) { // 3: the look
    const u = U(END.stare, END.blow), k = 7 + out(u) * .9, hy = a.id === 'terry' ? 156 : a.id === 'arbess' || a.id === 'dan' ? 148 : 145; g.fillStyle = '#0a0510'; g.fillRect(-60, -60, 1400, 840); shaft(330, 420, 760, col, .55); weather(g, a.id, t, .6); fireWall(g, col, t, 720, 430, .85);
    const q = lerpPose(PO.pow, PO.pow, 0); q.h = 72; q.l = .1; q.hd = .04; q.f = u > .3 ? 1 : 0; figBig(g, a.L, q, ac, 330, 372 + hy * k, k, 1); const sd = g.createLinearGradient(120, 0, 700, 0); sd.addColorStop(0, 'rgba(6,3,10,.72)'); sd.addColorStop(.5, 'rgba(6,3,10,.1)'); sd.addColorStop(1, 'rgba(6,3,10,0)'); g.fillStyle = sd; g.fillRect(-60, -60, 800, 840); fireWall(g, col, t * 1.3 + 40, 740, 210, .8);
    for (let i = 0; i < 26; i++) { const p = (t * (.006 + hx(i, 11) * .01) + hx(i, 12)) % 1; g.globalAlpha = (1 - p) * .9; g.fillStyle = i % 3 ? col : '#ffffff'; const r = 2 + hx(i, 13) * 5; g.fillRect(hx(i, 14) * 1400 - 60 + Math.sin(t * .05 + i) * 20, 730 - p * 760, r, r); } g.globalAlpha = 1;
    bars = 74 + (1 - out(U(END.stare + 10, END.stare + 24))) * 226; // the slit opens
    const w = U(END.stare + 22, END.stare + 30), s = LAST[a.id][0], W = s.includes('|') ? [] : s.split(' '), ls = W.length ? [] : s.split('|'); for (const m of W) if (ls.length && (ls.at(-1) + m).length < 10) ls[ls.length - 1] += ' ' + m; else ls.push(m); if (w > 0) { const z = Math.min(...ls.map(m => fit(m, 560, 128))); ls.forEach((m, i) => { const e = out(clamp(w * 1.6 - i * .3, 0, 1)); g.save(); g.globalAlpha = e; g.translate(925 + (1 - e) * 240, 372 + (i - (ls.length - 1) / 2) * z * 1.02); g.rotate(-.05); g.scale(1 + u * .05, 1 + u * .05); bigWord(g, m, z, 1); g.restore(); }); }
  } else if (t < END.hero) { // 4: the last one
    const u = U(END.blow, END.hit), h = U(END.hit, END.hero), hit = t >= END.hit, gy = 636; g.fillStyle = '#12060f'; g.fillRect(-60, -60, 1400, 840); g.save(); g.translate(640, 360); g.rotate(-.12); for (let i = 0; i < 46; i++) { const y = -560 + i * 25, l = 260 + hx(i, 15) * 700, x = 1000 - ((t * (60 + hx(i, 16) * 60) + i * 417) % 2600); g.globalAlpha = .2 + hx(i, 17) * .5; g.fillStyle = i % 4 ? col : '#ffffff'; g.fillRect(x, y, l, 3 + hx(i, 18) * 15); } g.restore(); g.globalAlpha = 1;
    weather(g, a.id, t, .7); if (hit) { rays(790, 340, 24, t * .01, .85 * (1 - h * .5)); shaft(790, 340, 520 + h * 200, '#ffffff', 1 - h * .6); }
    const ax_ = hit ? 500 + out(h) * 50 : -260 + u ** 1.6 * 760, da = hit ? PO[FINAL[a.id][1]] : u < .7 ? PO.das : lerpPose(PO.das, PO[FINAL[a.id][0]], (u - .7) / .3); if (!hit) { figBig(NOG, a.L, da, ac, 640, gy, 3, 1); const gh = sil(col); for (let k = 3; k > 0; k--) { g.globalAlpha = .28 - k * .06; g.drawImage(gh, ax_ - k * 90 - 640, 0, 1280, 720); } } g.globalAlpha = 1;
    g.save(); if (hit) { g.translate(870 + h ** .8 * 430, 380 - Math.sin(h * 2) * 110); g.rotate(.5 + h * 1.5); g.translate(-640, -360); } else { g.translate(0, -150 * (1 - u) ** 2); } figBig(g, d.L, hit ? { ...PO.air, r: 0, l: -.3, hd: -.5, f: 3 } : PO.hh, cl, hit ? 640 : 850, hit ? 590 : gy, hit ? 2.8 : 3, -1, t - END.hit < 3 && hit ? 0xffffffff : 0); g.restore(); figBig(g, a.L, da, ac, ax_, gy, 3, 1); if (hit) lastBlow(g, a.id, 790, 340, h * .8);
    if (hit) { const e = out(h); g.strokeStyle = '#ffffff'; for (const [r, w] of [[520, 26], [330, 16]]) { g.globalAlpha = 1 - h; g.lineWidth = w * (1 - h) + 1; g.beginPath(); g.ellipse(790, 340, r * e, r * e * .7, -.2, 0, 7); g.stroke(); } for (let i = 0; i < 34; i++) { const an = hx(i, 21) * 6.28, l = (200 + hx(i, 22) * 560) * e, r = 5 + hx(i, 23) * 17; g.globalAlpha = 1 - h * .8; g.save(); g.translate(790 + Math.cos(an) * l, 340 + Math.sin(an) * l * .8); g.rotate(an); g.fillStyle = i % 3 ? col : '#ffffff'; g.beginPath(); g.moveTo(r * 2.4, 0); g.lineTo(-r, -r * .5); g.lineTo(-r, r * .5); g.fill(); g.restore(); } g.globalAlpha = clamp(.7 - (t - END.hit) * .11, 0, .7); g.fillStyle = '#ffffff'; g.fillRect(-60, -60, 1400, 840); g.globalAlpha = 1; }
  } else { // 5: and then it's quiet
    const s = t - END.hero, u = U(END.hero, END.done), z = 1.34 - out(Math.min(1, s / 120)) * .32, gy = 520; g.save(); g.translate(420, 480); g.scale(z, z); g.translate(-420, -480); const sky = g.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, '#0a0614'); sky.addColorStop(.6, '#3b0f26'); sky.addColorStop(1, '#a8351f'); g.fillStyle = sky; g.fillRect(-100, -100, 1500, 700); const sx = 420, sy = 350 - u * 26; g.save(); g.globalCompositeOperation = 'lighter'; rays(sx, sy, 18, t * .0016, .1); g.restore(); shaft(sx, sy, 560, col, .75); const sun = g.createLinearGradient(0, sy - 235, 0, sy + 235); sun.addColorStop(0, '#fffbe8'); sun.addColorStop(1, col); g.fillStyle = sun; g.beginPath(); g.arc(sx, sy, 235, 0, 7); g.fill();
    g.globalAlpha = 1; skyline(g, a.id, gy, s, '#1a0a1a', '#ffcf7a'); const gr = g.createLinearGradient(0, gy, 0, 740); gr.addColorStop(0, '#5a1c22'); gr.addColorStop(.25, '#260d1a'); gr.addColorStop(1, '#0a0510'); g.fillStyle = gr; g.fillRect(-100, gy, 1500, 300); g.fillStyle = col; for (let i = 0; i < 12; i++) { g.globalAlpha = .34 * (1 - i / 12); const w = 210 - i * 9 + Math.sin(t * .08 + i * 2) * 16; g.fillRect(sx - w, gy + 6 + i * 13, w * 2, 3 + i * .4); } g.globalAlpha = 1;
    // cracked ground where they came down, then the two of them: black against the light until the dust thins
    g.strokeStyle = '#0a0408'; if (!d.flown) for (let i = 0; i < 11; i++) { const an = i * .571, l = 90 + hx(i, 31) * 150; g.lineWidth = 6 - i % 3 * 1.6; g.beginPath(); g.moveTo(905, 622); g.lineTo(905 + Math.cos(an) * l * .5 + hx(i, 32) * 24, 622 + Math.sin(an) * l * .13); g.lineTo(905 + Math.cos(an) * l, 622 + Math.sin(an) * l * .24); g.stroke(); }
    const dark = .9 - out(U(END.hero + 20, END.hero + 100)) * .62, duo_ = (L, p, q, x, y, k, f) => { figBig(NOG, L, p, q, x, y, k, f); g.drawImage(sil(col), -5, -4, 1280, 720); g.drawImage(clC, 0, 0, 1280, 720); g.globalAlpha = dark; g.drawImage(sil('#0a0408'), 0, 0, 1280, 720); g.globalAlpha = 1; }; const wp_ = lerpPose(PO[STAND[a.id] || 'win2'], PO[STAND[a.id] || 'win2'], 0); wp_.h += Math.sin(t * .05) * .8; wp_.f = 4; g.globalAlpha = .5; g.fillStyle = '#05020a'; g.beginPath(); g.ellipse(420, 607, 120, 15, 0, 0, 7); if (!d.flown) g.ellipse(905, 617, 210, 16, 0, 0, 7); g.fill(); g.globalAlpha = 1; duo_(a.L, wp_, { ...ac, sw: Math.sin(t * .07) * 7 }, 420, 604, 2.35, 1); if (!d.flown) duo_(d.L, PO.dn, cl, 830, 614, 2.2, -1); else { const q = Math.abs(Math.sin(t * .06)) * 26 + 10; g.fillStyle = '#ffffff'; for (const [p, b] of [[q, q * .1], [q * .1, q]]) { g.beginPath(); g.moveTo(690 - p, 150); g.lineTo(690, 150 - b); g.lineTo(690 + p, 150); g.lineTo(690, 150 + b); g.fill(); } }
    if (!d.flown) for (let i = 0; i < 8; i++) { const p = Math.min(1, s / 70), r = 60 + i * 16 + p * 130; g.globalAlpha = (1 - p) * .5; g.fillStyle = i % 2 ? '#a0584a' : '#5a2630'; g.beginPath(); g.ellipse(905 + (i - 3.5) * 74 * (1 + p), 640 - p * 30, r, r * .42, 0, 0, 7); g.fill(); } g.restore();
    weather(g, a.id, t, s < 60 ? .9 - s / 100 : .35); if (s < 50 && !d.flown) lastBlow(g, a.id, 905, 600, .35 + s / 77); for (let i = 0; i < 44; i++) { const p = (t * (.003 + hx(i, 41) * .006) + hx(i, 42)) % 1, r = 2 + hx(i, 43) * 5; g.globalAlpha = Math.sin(p * 3.14) * .9; g.fillStyle = i % 4 ? '#ffb45a' : col; g.fillRect(hx(i, 44) * 1380 - 40 + Math.sin(t * .03 + i) * 34, 700 - p * 680, r, r); } g.globalAlpha = 1;
    const k = U(END.hero + 26, END.hero + 34); if (k > 0) { const q = 1 + (1 - out(k)) * 2.6 + (s - 26) * .0006; g.save(); g.globalAlpha = Math.min(1, k * 2); g.translate(930, 236); g.rotate(-.06); g.scale(q, q); bigWord(g, 'K.O.', 236, 1); g.restore(); const m = out(U(END.hero + 46, END.hero + 60)), nm = a.L.name + '  ·  ' + a.C.names.rage.toUpperCase() + '  ·  ' + (FINX[a.id] || FINX.ricky)[4]; if (m > 0) { g.save(); g.globalAlpha = m; g.translate(930 + (1 - m) * 120, 392); g.rotate(-.06); text(g, nm, 0, 0, Math.min(34, fit(nm, 600, 34)), '#fff3e4', 'center', 8); g.fillStyle = col; g.fillRect(-250 * m, 27, 500 * m, 5); g.restore(); } }
  }
  g.restore(); g.fillStyle = '#000000'; g.fillRect(0, 0, 1280, bars); g.fillRect(0, 720 - bars, 1280, bars); if (t < 5) { g.globalAlpha = .6 - t * .12; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1280, 720); g.globalAlpha = 1; }
  const f = U(END.done - 16, END.done); if (f > 0) { g.globalAlpha = f; g.fillStyle = '#000000'; g.fillRect(0, 0, 1280, 720); g.globalAlpha = 1; }
}
function film(g) {
  const c = G.cine; if (!c || !c.film) { FILM.v = 0; return; } const u = BEAT - (c.beat || 0), out = c.up != null ? clamp((c.t - c.up) / 14, 0, 1) : 0; FILM.v += (1 - out - FILM.v) * .2; const h = 58 * clamp(FILM.v, 0, 1);
  if (c.beat > 0) {
    if (u < 18) { const k = u / 18; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = c.a.C.col; for (let i = 0; i < 16; i++) { const an = i * .3927 + .2, r0 = 260 + (1 - k) * 120, w = .035 + (i % 3) * .016; g.globalAlpha = .3; g.beginPath(); g.moveTo(640 + MX.cos(an) * r0, 360 + MX.sin(an) * r0); g.lineTo(640 + MX.cos(an - w) * 900, 360 + MX.sin(an - w) * 900); g.lineTo(640 + MX.cos(an + w) * 900, 360 + MX.sin(an + w) * 900); g.fill(); } g.restore(); }
    else { // cut to black: his colour rips across, the name slams in
      const k = clamp((u - 18) / 8, 0, 1), o = clamp((BEAT - u) / 6, 0, 1), e = 1 - (1 - k) ** 3, nm = c.a.C.names.rage.toUpperCase(), z = fit(nm, 1100, 150); g.globalAlpha = 1; g.fillStyle = '#07040a'; g.fillRect(0, 0, 1280, 720); g.save(); g.globalAlpha = o; g.translate(640, 366); g.rotate(-.07); const dir = c.a.face; g.fillStyle = c.a.C.col; g.fillRect(dir > 0 ? -900 : 900 - 1800 * e, -112, 1800 * e, 224); g.fillStyle = '#150b1c'; g.fillRect(dir > 0 ? -900 : 900 - 1800 * e, -96, 1800 * e, 192); g.translate(MX.sin(u) * 3 * (1 - k) + (1 - e) * -dir * 500, 6); const q = 1 + (1 - e) * .8 + (u - 18) * .002; g.scale(q, q); bigWord(g, nm, z, 1); g.restore(); }
  }
  g.fillStyle = '#000000'; g.fillRect(0, 0, 1280, h); g.fillRect(0, 720 - h, 1280, h);
}
const FILM = { v: 0 };
// ---------- Vince's super: he checks the time, and every tick of it hurts ----------
Object.assign(PO, { wchk: P({ h: 80, l: .02, hd: .06, hn: [33, 13], hf: [16, 36], ff: [18, 0], fn: [-20, 0], f: 0 }), wbk0: P({ x: -6, h: 68, l: -.3, hn: [-38, -18], hf: [30, 20], ff: [30, 0], fn: [-30, 0], f: 0 }), wbk: P({ x: 18, h: 70, l: .4, hn: [74, -18], hf: [-20, 30], ff: [44, 0], fn: [-34, 0], f: 1 }),
  cst: P({ h: 79, l: .02, hn: [-15, -11], hf: [26, 34], ff: [20, 0], fn: [-22, 0], f: 0 }), cp0: P({ x: -4, h: 72, l: -.08, hn: [-15, -11], hf: [-10, 28], ff: [28, 0], fn: [-26, 0], f: 0 }), cp: P({ x: 16, h: 70, l: .3, hn: [-15, -11], hf: [74, 4], ff: [44, 0], fn: [-34, 0], f: 1 }), cup: P({ x: 12, h: 79, l: .14, hn: [-15, -11], hf: [46, -44], ff: [24, 0], fn: [-22, 0], f: 1 }), ck0: P({ h: 72, l: .1, hn: [-15, -11], hf: [20, 20], ff: [6, 0], fn: [-34, -12], f: 0 }), ck: P({ x: 2, h: 80, l: -.34, hn: [-15, -11], hf: [26, 24], ff: [-4, 0], fn: [86, -62], f: 1 }), cel: P({ x: 20, h: 66, l: .48, hn: [-15, -11], hf: [34, -20], ff: [46, 0], fn: [-32, 0], f: 0 }),
  sit: P({ h: 47, l: -.1, hf: [34, 18], hn: [28, 22], ff: [34, -4], fn: [26, -2], f: 0 }), sitT: P({ h: 47, l: .2, hd: .06, hf: [44, -6], hn: [22, 24], ff: [34, -4], fn: [26, -2], f: 4 }) });
const TICKS = [[13, 'mp', 112], [24, 'hp', 126], [35, 'mk', 92], [45, 'hp', 126], [54, 'mp', 110], [62, 'jmp', 104]], TICKK = [[0, 'hp'], [5, 'wchk'], [9, 'mp0'], ...TICKS.flatMap(q => [[q[0], q[1]], [q[0] + 3, q[1]], [q[0] + 7, 'mp0']]), [74, 'wchk'], [94, 'wchk'], [99, 'wbk0'], [105, 'wbk0'], [108, 'wbk'], [124, 'wbk'], [134, 'wchk'], [172, 'wchk']];
function ticks() {
  const c = G.cine, { a, d } = c, t = ++c.t, dir = a.face; d.x += (clamp(d.x, 170, STAGE_W - 170) - d.x) * .2; if (t < 150) a.x += (d.x - dir * (t < 70 ? 74 : t < 98 ? 96 : 80) - a.x) * .24;
  if (t === 1) c.n = 0; const q = TICKS.find(q => q[0] === t); if (q) { crack(c, 28, 1, 8, q[2]); Snd.play('clack'); c.n++; c.tk = t; } if (t === 76) { Snd.play('clack'); a.bub = { t: 'Oh. That was quick', l: 30, m: 30 }; } if (t === 86) { Snd.play('clack'); Snd.play('charge'); }
  if (t === 94) { G.white = 3; Snd.play('flash'); ring(a.x + dir * 22, FLOOR - 120, '#fff6c8'); } if (t === 108) { crack(c, 145, 2, 4, 132); c.tk = t; c.n = 12; G.white = 6; G.shake = 15; Snd.play('clang'); Snd.play('slam'); Snd.play('VI'); boom(d.x, FLOOR - 132, a, 1.3); shards(d.x, FLOOR - 132, dir, '#ffe48a', 16); }
  if (t === 112) { launch(c, 10.5, 5); if (G.cine) { a.bub = { t: 'WORTH IT, MAN!', l: 60, m: 60, shout: 1 }; a.quipAt = tick; } } if (t >= 158 && G.cine) { a.set('idle'); G.cine = null; }
}
// ---------- Shin's super: a conference call he never hangs up on ----------
const CALLS = [[12, 'cp', 122], [22, 'ck', 130], [31, 'cp', 110], [39, 'cup', 140], [47, 'cel', 116], [54, 'ck', 130], [60, 'cp', 120], [66, 'cup', 140]], CALLK = [[0, 'hk'], [5, 'cst'], [8, 'cp0'], ...CALLS.flatMap(q => [[q[0], q[1]], [q[0] + 2, q[1]], [q[0] + 5, q[1] === 'cel' || q[1] === 'cup' ? 'ck0' : 'cp0']]), [76, 'cst'], [98, 'cst'], [102, 'ck0'], [106, 'ck'], [120, 'ck'], [130, 'cst'], [180, 'cst']];
const TALK = { 2: 'Yep, still here', 24: "What's the use case?", 50: 'Evaluate for safety first' };
function confcall() {
  const c = G.cine, { a, d } = c, t = ++c.t, dir = a.face; d.x += (clamp(d.x, 170, STAGE_W - 170) - d.x) * .2; if (t < 150) a.x += (d.x - dir * (t < 72 ? 76 : 92) - a.x) * .24; if (t === 1) Snd.play('beeps');
  if (TALK[t]) a.bub = { t: TALK[t], l: 24, m: 24 }; const q = CALLS.find(q => q[0] === t); if (q) { crack(c, 20, t % 2, 8, q[2]); if (t % 3 === 0) Snd.play('type'); } if (t === 78) { a.bub = { t: 'Sorry, one sec', l: 24, m: 24 }; Snd.play('clack'); } if (t === 99) Snd.play('whiffH');
  if (t === 106) { crack(c, 153, 2, 4, 136); G.white = 6; G.shake = 15; Snd.play('slam'); Snd.play('VH'); boom(d.x, FLOOR - 134, a, 1.3); } if (t === 110) { launch(c, 10.5, 5.4); if (G.cine) { a.bub = { t: "I'LL PING YOU OFFLINE", l: 64, m: 64, shout: 1 }; a.quipAt = tick; } } if (t >= 158 && G.cine) { a.set('idle'); G.cine = null; }
}
function tickFx(g) { // the dial hanging over the fight while he's counting
  const c = G.cine; if (!c || c.k !== 'ticks' || c.t > 126 || c.beat) return; const { d, a, t } = c, x = (d.x + a.x) / 2 - G.cam, y = FLOOR - 128, k = clamp(t / 8, 0, 1) * clamp((126 - t) / 12, 0, 1), R = 96 + clamp(1 - (t - (c.tk || -99)) / 8, 0, 1) * 9; g.save(); g.globalAlpha = .55 * k; g.translate(x, y); g.strokeStyle = '#ffe48a'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, R - 9, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { const n = i * Math.PI / 6 - Math.PI / 2, on = i <= (c.n || 0); g.fillStyle = on ? '#ffffff' : '#b98a2c'; g.save(); g.rotate(n); g.fillRect(R - 24, -2, 13, i % 3 ? 3 : 5.4); g.restore(); } const h = -Math.PI / 2 + (c.n || 0) * Math.PI / 6; ln(g, '#ffffff', 4, 0, 0, Math.cos(h) * (R - 22), Math.sin(h) * (R - 22)); el(g, '#ffe48a', 0, 0, 5, 5); g.restore();
}
// ---------- shared by both films ----------
const boomStar = (g, x, y, r, s) => { for (const [q, col] of [[1, '#ff9a2e'], [.7, '#ffe27a'], [.4, '#ffffff']]) { g.beginPath(); for (let i = 0; i < 16; i++) { const an = i * Math.PI / 8 + s, rr = r * q * (i % 2 ? .4 : 1); g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } g.closePath(); g.fillStyle = col; g.fill(); } };
const bolt_ = (g, x0, y0, x1, y1, s, w = 4) => { for (const [lw, c] of [[w * 2.4, 'rgba(88,200,255,.5)'], [w, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x0, y0); for (let i = 1; i < 7; i++) { const u = i / 7, j = (q => q - Math.floor(q))(Math.sin(s * 12.9 + i * 78.2) * 437.5) - .5; g.lineTo(x0 + (x1 - x0) * u + j * 46, y0 + (y1 - y0) * u - j * 38); } g.lineTo(x1, y1); g.stroke(); } };
const bigSay = (g, c, top) => { if (!c.say) return; const u = clamp(c.say.t / 6, 0, 1); if (c.say.t > (c.say.m || 34)) return; if (c.say.big) { g.save(); g.translate(640, c.say.y || 200); g.rotate(-.05); const q = 2 - u; g.scale(q, q); bigWord(g, c.say.s, fit(c.say.s, 1100, c.say.z || 130), 1); g.restore(); } else speech(g, c.say.s, c.say.x, c.say.y || top, 32, u, c.say.x); };
const hurtPose = (d, t, hitT) => hitT ? lerpPose((d.hitN2 || 0) % 2 ? PO.hh : PO.hl, PO.dz, clamp((t - hitT - 6) / 12, 0, 1)) : lerpPose(ST, ST, 0);
// ---------- Vince's rage art: well done ----------
const FRY = [[126, 'MY', 'bn1'], [136, 'MY', 'bn2'], [147, 'BEAUTIFUL', 'bn1'], [157, 'BEAUTIFUL', 'bn3'], [168, 'STEAK', 'bn2'], [178, 'STEAK', 'bn1'], [189, 'IS', 'bn3'], [199, 'IS', 'bn2']], FRYK = [[0, 'hp'], [14, 'wchk'], [250, 'wchk'], [300, 'wchk']];
function fryer() {
  const c = G.cine, { a, d } = c, t = ++c.t, dir = a.face; if (c.say) c.say.t++; if (t < 24) d.x += (clamp(a.x + dir * 90, 60, STAGE_W - 60) - d.x) * .2;
  if (t === 1) Snd.play('lever'); if (t === 22) { Snd.play('beeps'); c.say = { s: 'Gonna be so good', x: 420, y: 176, t: 0, m: 26 }; } if (t === 50) { Snd.play('clack'); Snd.play('steam'); } if (t === 54) Snd.play('glitch'); if (t === 58) { c.say = { s: 'NUUUUUU', big: 1, t: 0, m: 30, y: 212 }; Snd.play('dI'); }
  if (t === 92) { c.say = { s: 'I never joke about steak.', x: 470, y: 176, t: 0, m: 24 }; Snd.say('I never joke about steak'); Snd.play('hum'); } if (t === 112) { Snd.play('zap'); Snd.play('volt'); Snd.play('crack'); G.shake = 12; c.snap = t; buzz(40); }
  const h = FRY.find(q => q[0] === t); if (h) { crack(c, 20, 1, 0, 110); parts = []; Snd.play(t % 2 ? 'clang' : 'slam'); Snd.play('zap'); G.shake = 9; c.hitT = t; c.hk = h[2]; if (!c.say || c.say.s !== h[1]) { c.say = { s: h[1], big: 1, t: 0, m: 20, y: 206, z: 140 }; Snd.say(h[1].toLowerCase()); } if (t % 3 === 0) Snd.play('o' + d.C.v); } if (FRY.some(q => q[0] === t + 4)) Snd.play('whiffH');
  if (t === 210) { Snd.play('charge'); Snd.play('hum'); c.say = null; } if (t === 232) { crack(c, 214, 2, 0, 110); parts = []; G.shake = 22; G.white = 5; G.hitstop = 14; c.hitT = t; Snd.play('bomb'); Snd.play('thunder'); Snd.play('crash'); Snd.play('d' + d.C.v); c.say = { s: 'RUINED!', big: 1, t: 0, m: 30, y: 216, z: 180 }; Snd.say('Ruined!', 1); }
  if (t === 264) { launch(c, 11.5, 5); if (G.cine) { boom(d.x, FLOOR - 100, a, 1.3); a.bub = { t: 'Time to throw in bin', l: 80, m: 80 }; a.quipAt = tick; } } if (t >= 300 && G.cine) { a.set('idle'); G.cine = null; }
}
let kitC; function paintKitchen() {
  const [c, g] = mk(1280, 720), B = (q, x, y, w, h) => { g.fillStyle = q; g.fillRect(x, y, w, h); }, I = (q, x, y, w, h, o = 4) => { B(INK, x - o, y - o, w + o * 2, h + o * 2); B(q, x, y, w, h); };
  B('#33405a', 0, 0, 1280, 720); for (let y = 250; y < 440; y += 34) for (let x = -20 + (y / 34 % 2 | 0) * 32; x < 1280; x += 64) { B('#4a5a78', x, y, 60, 30); B('#5a6c8c', x, y, 60, 5); } I('#2a2430', 30, 60, 330, 150); I('#2a2430', 900, 60, 350, 150); for (const x of [34, 144, 254]) { I('#5c4434', x, 66, 100, 138, 3); B('#74583f', x, 66, 100, 8); B('#d5b98a', x + 84, 150, 6, 30); } for (const x of [906, 1022, 1138]) { I('#5c4434', x, 66, 106, 138, 3); B('#74583f', x, 66, 106, 8); B('#d5b98a', x + 8, 150, 6, 30); }
  I('#0d1630', 440, 70, 380, 170, 8); const s = g.createLinearGradient(0, 70, 0, 240); s.addColorStop(0, '#0d1630'); s.addColorStop(1, '#2c3f70'); g.fillStyle = s; g.fillRect(440, 70, 380, 170); for (let i = 0; i < 26; i++) B('#ffe9a8', 446 + (i * 97) % 368, 150 + (i * 37) % 84, 4, 5); el(g, '#fff6d8', 760, 108, 20, 20); B('#c9d2e0', 626, 70, 8, 170); B('#c9d2e0', 440, 236, 380, 8);
  I('#dfe3ea', 0, 436, 1280, 26); B('#ffffff', 0, 436, 1280, 7); I('#3a4a66', 0, 466, 1280, 130); for (let x = 10; x < 1280; x += 160) { I('#4a5c7c', x, 478, 146, 108, 3); B('#5f7396', x, 478, 146, 7); B('#dfe3ea', x + 54, 498, 38, 6); } I('#9a7a58', 0, 600, 1280, 130); for (let x = -60; x < 1280; x += 150) { B('#84664a', x, 600, 4, 120); B('#a88866', x + 4, 600, 146, 4); }
  I('#c3cbd6', 1080, 250, 190, 350); B('#e8ecf4', 1080, 250, 190, 12); B(INK, 1080, 370, 190, 5); B('#8d98ac', 1094, 290, 8, 60); B('#8d98ac', 1094, 400, 8, 110); I('#16181d', 560, 300, 74, 110); B('#d5dbe8', 566, 306, 62, 26); for (const x of [700, 760]) { I('#8d98ac', x, 380, 40, 56, 3); B('#c3cbd6', x + 4, 384, 8, 48); } return c;
}
function drawFryer(g, ox, oy) {
  const c = G.cine, t = c.t, { a, d } = c, over = t >= 250 ? clamp((268 - t) / 14, 0, 1) : 1; if (over <= 0) return false; g.globalAlpha = t < 12 ? .8 + t / 60 : over; g.fillStyle = '#05040a'; g.fillRect(0, 0, 1280, 720); g.globalAlpha = 1; if (t < 14 || t >= 254) return true; kitC = kitC || paintKitchen(); const fl = c.snap && t - c.snap < 60 && t % 9 < 3, k = 2.5, Y = 664;
  g.save(); g.beginPath(); g.rect(0, 0, 1280, 720); g.clip(); g.translate(ox * 2, oy * 2); const z = t < 50 ? 1 + (t - 14) * .002 : t > 112 ? 1.06 : 1.07; g.translate(640, 400); g.scale(z, z); g.translate(-640, -400); g.globalAlpha = clamp((t - 14) / 10, 0, 1); g.drawImage(kitC, 0, 0); g.globalAlpha = 1;
  const held = t >= 104, fx = 300, fy = 382; if (!held) { g.save(); g.translate(fx, fy); g.scale(1.1, 1.1); fryerArt(g); g.restore(); } g.lineCap = 'round';
  // the lead: socket on the splashback, plug end whipping about once it goes
  RB(g, INK, 96, 300, 44, 56); RB(g, '#ffffff', 100, 304, 36, 48); if (!c.snap) { for (const [w, q] of [[11, INK], [6, '#3a3f4a']]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.moveTo(118, 328); const ex = held ? 420 : fx - 40, ey = held ? 330 : fy + 30; g.quadraticCurveTo((118 + ex) / 2, held ? 340 : 440, ex, ey); g.stroke(); } } else { for (let i = 0; i < 2; i++) bolt_(g, 118, 328, 118 + Math.cos(t + i * 2) * 110, 328 + Math.sin(t * 1.3 + i) * 90, t + i * 9, 3); }
  // smoke off dinner
  if (t > 46 && t < 126) for (let i = 0; i < 9; i++) { const p = ((t * .016 + i * .111) % 1); g.globalAlpha = (1 - p) * .5; el(g, '#3a3a44', fx + Math.sin(i * 2 + t * .05) * 26, fy - 60 - p * 250, 22 + p * 46, 18 + p * 38); } g.globalAlpha = 1;
  const Xa = t < 104 ? 430 : t < 124 ? 470 + (t - 104) * 6 : 590, Xd = 850, hit = c.hitT ? clamp(1 - (t - c.hitT) / 9, 0, 1) : 0, last = t >= 206;
  { const p = hurtPose(d, t, c.hitT); if (!c.hitT) { p.f = t > 92 ? 2 : 0; p.hd += Math.sin(t * .13) * .06; if (t > 104) { p.hfx = 26; p.hfy = -8; p.hnx = 12; p.hny = -4; p.op = 1; p.x += Math.sin(t * 1.5) * 1.5; } } if (t > 232) { p.h = Math.max(42, p.h - (t - 232) * 1.8); } p.x -= hit * 8; figBig(g, d.L, p, { ...d.cloth, d: d.worn }, Xd, Y, k, -1, hit > .7 ? ABGR('#dff6ff') : 0); if (hit > .2 || (c.hitT && t % 7 < 2)) for (let i = 0; i < 2; i++) bolt_(g, Xd - 60 + i * 90, 300 + i * 90, Xd + 50 - i * 70, 560 - i * 60, t + i * 5, 3); }
  let pose; if (t < 50) { pose = lerpPose(PO.cst, PO.wchk, .5); pose.f = 4; } else if (t < 92) { pose = lerpPose(PO.pre, PO.th1, clamp((t - 56) / 7, 0, 1)); pose.f = 2; pose.op = 1; pose.x += Math.sin(t * 1.2) * 1.4; } else if (t < 104) { pose = lerpPose(PO.pow, PO.pow, 0); pose.f = 1; } else if (t < 120) pose = lerpPose(PO.pow, PO.mUp, clamp((t - 104) / 8, 0, 1)); else if (last) pose = t < 228 ? lerpPose(PO.bn1, PO.mUp, clamp((t - 206) / 8, 0, 1)) : lerpPose(PO.mUp, PO.mDn, clamp((t - 228) / 4, 0, 1)); else { const n = FRY.find(q => q[0] >= t - 3) || FRY[7], u = t - n[0]; pose = lerpPose(PO.bn0, PO[n[2]], u < 0 ? clamp(1 + u / 4, 0, 1) : 1); } if (t > 92) pose.f = 1;
  { const A = figBig(g, a.L, pose, { ...a.cloth, d: a.worn }, Xa, Y, k, 1), J = A([0, 0])[2], m = A([(J.wN[0] + J.wF[0]) / 2, (J.wN[1] + J.wF[1]) / 2]); if (held) { const r = clamp((t - 104) / 8, .3, 1), sw = last ? clamp((t - 228) / 4, 0, 1) * 1.5 - .3 : c.hitT && hit > 0 ? .35 : -.25; g.save(); g.translate(m[0] + 22 * r + (c.hitT ? 24 : 0), m[1] - 24 * (1 - sw * .5)); g.rotate(sw); g.scale(1.22, 1.22); fryerArt(g, { hot: c.snap }); g.restore(); if (c.snap) { const ex = m[0] - 90 + Math.sin(t * .5) * 46, ey = m[1] + 120 + Math.cos(t * .7) * 30; for (const [w, q] of [[11, INK], [6, '#3a3f4a']]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.moveTo(m[0], m[1] + 20); g.quadraticCurveTo(m[0] - 20, m[1] + 130, ex, ey); g.stroke(); } bolt_(g, ex, ey, ex + Math.cos(t * 1.7) * 76, ey + Math.sin(t * 2.1) * 70, t, 3.4); for (let i = 0; i < 3; i++) { const n = t * .9 + i * 2.1; bolt_(g, m[0] + 20, m[1] - 20, m[0] + 20 + Math.cos(n) * 130, m[1] - 20 + Math.sin(n) * 120, t + i * 3, 2.6); } } } }
  if (hit > .1) boomStar(g, Xd - 54, last ? 330 : 380, (80 * hit + 30) * (last ? 2 : 1), c.hitT);
  if (t >= 52 && t < 90) { // the steak, or its remains
    const u = clamp((t - 52) / 5, 0, 1) * clamp((90 - t) / 5, 0, 1); g.save(); g.globalAlpha = u; g.fillStyle = 'rgba(8,4,10,.72)'; g.fillRect(-20, -20, 1320, 760); g.translate(640, 440); const q = .8 + u * .2 + (t - 52) * .004; g.scale(q, q); el(g, INK, 0, 40, 330, 150); el(g, '#dfe3ea', 0, 34, 322, 142); el(g, '#ffffff', 0, 26, 250, 104); g.save(); g.scale(6, 6); g.translate(-27, 5); sizzle(g, 1); g.restore(); for (let i = 0; i < 12; i++) { const p = (t * .02 + i * .083) % 1; g.globalAlpha = (1 - p) * .55 * u; el(g, '#55525e', Math.sin(i * 1.7 + t * .04) * 170, -40 - p * 330, 34 + p * 60, 26 + p * 44); } for (let i = 0; i < 10; i++) { const p = (t * .03 + i * .1) % 1; g.globalAlpha = (1 - p) * u; RB(g, i % 2 ? '#ff8a2b' : '#ffd23f', Math.cos(i * 2.3) * 190, 20 - p * 220, 7, 7); } g.restore(); }
  if (fl) { g.globalAlpha = .18; g.fillStyle = '#bfe8ff'; g.fillRect(-20, -20, 1320, 760); g.globalAlpha = 1; } if (c.snap) { const v = g.createRadialGradient(640, 400, 300, 640, 400, 800); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,4,20,.72)'); g.fillStyle = v; g.fillRect(-20, -20, 1320, 760); } bigSay(g, c, 150); g.restore(); return true;
}
// ---------- Allan's rage art: latte art at home, then everything on the bench ----------
// t: when it leaves the bench, what it is, where it sits on the bench, damage when it lands
const BENCH = [[226, 'jug', 380, 22], [236, 'grinder', 140, 22], [246, 'sugar', 650, 22], [254, 'mug', 596, 22], [262, 'kettle', 530, 22], [270, 'toaster', 60, 22]], LATTE = { splash: 176, mach: 204, mHit: 214, final: 312 };
function latte() {
  const c = G.cine, { a, d } = c, t = ++c.t; if (c.say) c.say.t++; if (t === 1) { c.fly = []; c.drops = []; c.gone = {}; parts = []; } if (t < 24) d.x += (clamp(a.x + a.face * 90, 60, STAGE_W - 60) - d.x) * .2;
  if (t === 4) Snd.play('hum'); if (t === 24 || t === 30) Snd.play('steam'); if (t === 44) Snd.play('splash'); if (t === 62) Snd.play('beeps');
  if (t === 100) { c.say = { s: 'Perfect.', x: 560, y: 190, t: 0, m: 22 }; } if (t === 140) { c.say = { s: 'Looks nice.', x: 900, y: 180, t: 0, m: 26 }; Snd.say('Looks nice'); } if (t === 164) { c.say = { s: 'Thanks. It is.', x: 520, y: 190, t: 0, m: 14 }; }
  const hit = (dm, lv, s1, s2) => { crack(c, dm, lv, 0, 120); parts = []; c.hitT = t; G.shake = 6 + lv * 5; Snd.play(s1); if (s2) Snd.play(s2); if (t % 3 === 0) Snd.play('o' + d.C.v); };
  if (t === LATTE.splash) { hit(60, 2, 'splash', 'hitH'); c.say = { s: 'HOT!', big: 1, t: 0, m: 22, y: 210 }; Snd.play('d' + d.C.v); for (let i = 0; i < 26; i++) c.drops.push({ x: 880 + rnd(-30, 50), y: 250 + rnd(-30, 40), vx: rnd(-3, 7), vy: rnd(-9, 1), l: rnd(26, 46), r: rnd(4, 10), c: ['#7a4a1e', '#a86a2c', '#fff6ea'][i % 3] }); }
  if (t === LATTE.mach - 10) { Snd.play('clang'); c.say = { s: 'NOT EVEN A THANK YOU?', big: 1, t: 0, m: 20, y: 160, z: 100 }; Snd.play('V' + a.C.v); } if (t === LATTE.mach) { Snd.play('whiffH'); c.fly.push({ it: 'machine', x0: 0, y0: 0, t0: t, t1: LATTE.mHit, from: 'hand' }); c.gone.machine = 1; }
  if (t === LATTE.mHit) { hit(90, 2, 'crash', 'clang'); G.white = 5; G.hitstop = 10; Snd.play('steam'); for (let i = 0; i < 14; i++) c.drops.push({ x: 880 + rnd(-40, 40), y: 300 + rnd(-40, 40), vx: rnd(-6, 8), vy: rnd(-10, -2), l: rnd(30, 50), r: rnd(3, 7), c: ['#d5dbe8', '#8d98ac', '#a86a2c'][i % 3] }); }
  for (const [t0, it, x] of BENCH) { if (t === t0) { Snd.play('whiffH'); c.fly.push({ it, x0: x, y0: 470, t0, t1: t0 + 9 }); c.gone[it] = 1; } if (t === t0 + 9) hit(22, 1, it === 'mug' || it === 'sugar' ? 'glass' : 'clang', it === 'kettle' ? 'steam' : 0); }
  if (t === 282) { c.say = { s: 'Not the whisky.', x: 560, y: 180, t: 0, m: 24 }; Snd.say('Not the whisky'); } if (t === 300) { Snd.play('roar'); Snd.play('V' + a.C.v); c.say = { s: 'OUT OF MY KITCHEN!', big: 1, t: 0, m: 20, y: 170, z: 110 }; Snd.say('Out of my kitchen!'); }
  if (t === LATTE.final) { hit(190, 2, 'bomb', 'crash'); G.white = 8; G.hitstop = 14; G.shake = 22; Snd.play('slam'); Snd.play('d' + d.C.v); }
  for (const q of c.drops) { q.x += q.vx; q.y += q.vy; q.vy += .5; q.l--; } c.drops = c.drops.filter(q => q.l > 0);
  if (t === 326) { launch(c, 11.5, 5.4); if (G.cine) { boom(d.x, FLOOR - 100, a, 1.3); a.bub = { t: 'Now I need another coffee', l: 90, m: 90 }; a.quipAt = tick; } } if (t >= 360 && G.cine) { a.set('idle'); G.cine = null; }
}
const KIT = { // what's on Allan's bench, drawn standing on 0
  machine(g) { RB(g, INK, -64, -138, 128, 140); RB(g, '#c9d2e0', -60, -134, 120, 132); RB(g, '#eef2f8', -60, -134, 120, 12); RB(g, '#8d98ac', -60, -14, 120, 12); RB(g, INK, -50, -118, 100, 30); RB(g, '#1f2430', -46, -114, 92, 22); for (const x of [-26, 14]) { el(g, INK, x + 6, -103, 10, 10); el(g, '#ffffff', x + 6, -103, 8, 8); ln(g, '#d92a2a', 2, x + 6, -103, x + 11, -108); } el(g, '#3ddc84', 38, -103, 3, 3); RB(g, INK, -16, -84, 32, 18); RB(g, '#8d98ac', -12, -80, 24, 10); RB(g, INK, -46, -72, 56, 10); RB(g, '#2a2430', -44, -70, 52, 6); ln(g, INK, 6, 52, -86, 70, -40); ln(g, '#d5dbe8', 3, 52, -86, 70, -40); RB(g, INK, -40, -22, 80, 8); for (let i = 0; i < 6; i++) RB(g, '#8d98ac', -36 + i * 13, -20, 8, 4); },
  cup(g, full = 1) { RB(g, INK, -22, -34, 44, 36); RB(g, '#fff6ea', -19, -31, 38, 31); RB(g, '#e8dccb', -19, -8, 38, 8); for (const [w, q] of [[9, INK], [4, '#fff6ea']]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.arc(24, -18, 9, -1.3, 1.3); g.stroke(); } if (full) { el(g, INK, 0, -32, 21, 5); el(g, '#a8642c', 0, -32, 18, 3.6); el(g, '#fff6ea', 0, -32, 8, 2); } },
  jug(g) { fb(g, INK, [[-20, 2], [-24, -44], [-16, -50], [20, -50], [34, -58], [24, -42], [20, 2]]); fb(g, '#d5dbe8', [[-17, -1], [-20, -42], [18, -46], [26, -52], [18, -40], [17, -1]]); RB(g, '#ffffff', -13, -40, 5, 34); for (const [w, q] of [[9, INK], [4, '#aab4c6']]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.arc(-24, -24, 11, 1.8, 4.5); g.stroke(); } },
  grinder(g) { RB(g, INK, -24, -50, 48, 52); RB(g, '#2a2430', -21, -47, 42, 46); RB(g, '#c9d2e0', -8, -36, 16, 8); fb(g, INK, [[-26, -50], [26, -50], [18, -96], [-18, -96]]); fb(g, '#bfe4ff', [[-22, -53], [22, -53], [15, -92], [-15, -92]]); for (let i = 0; i < 12; i++) el(g, '#5a3418', -12 + (i % 4) * 8, -60 - (i / 4 | 0) * 9, 3.6, 2.6, .5); RB(g, INK, -20, -104, 40, 10); },
  sugar(g) { RB(g, INK, -20, -44, 40, 46); RB(g, '#dff3ff', -17, -41, 34, 40); for (let i = 0; i < 6; i++) RB(g, '#ffffff', -13 + (i % 3) * 10, -12 - (i / 3 | 0) * 11, 8, 8); RB(g, INK, -22, -54, 44, 12); RB(g, '#8a5a2c', -19, -51, 38, 7); },
  mug(g) { RB(g, INK, -19, -36, 38, 38); RB(g, '#2a7fff', -16, -33, 32, 32); RB(g, '#ffd23f', -16, -20, 32, 5); for (const [w, q] of [[9, INK], [4, '#2a7fff']]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.arc(21, -18, 9, -1.3, 1.3); g.stroke(); } },
  kettle(g) { fb(g, INK, [[-30, 2], [-32, -34], [-18, -56], [18, -56], [32, -34], [30, 2]]); fb(g, '#e8eef6', [[-27, -1], [-29, -33], [-16, -52], [16, -52], [29, -33], [27, -1]]); ln(g, INK, 9, -18, -56, 0, -76, 18, -56); ln(g, '#3b3d45', 5, -18, -56, 0, -76, 18, -56); fb(g, INK, [[28, -26], [52, -46], [54, -40], [30, -14]]); RB(g, '#ffffff', -20, -40, 6, 30); },
  toaster(g) { RB(g, INK, -40, -52, 80, 54); RB(g, '#d92a2a', -37, -49, 74, 48); RB(g, '#ff6a5c', -37, -49, 74, 8); for (const x of [-24, 6]) { RB(g, INK, x, -52, 20, 6); RB(g, '#e0a040', x + 2, -64, 16, 14); RB(g, '#c9782e', x + 2, -64, 16, 4); } RB(g, INK, 30, -30, 14, 6); },
  whisky(g) { g.save(); g.rotate(-Math.PI / 2); g.scale(1.9, 1.9); g.translate(0, 0); ITEMS.whisky.d(g); g.restore(); }
};
let homeC, benchC; function paintHome() { // Allan's place at night: timber shelves he built, his tools on the wall, the substation lit up out the window
  const [c, g] = mk(1280, 720), B = (q, x, y, w, h) => { g.fillStyle = q; g.fillRect(x, y, w, h); }, I = (q, x, y, w, h, o = 4) => { B(INK, x - o, y - o, w + o * 2, h + o * 2); B(q, x, y, w, h); };
  const s = g.createLinearGradient(0, 0, 0, 600); s.addColorStop(0, '#3a2c26'); s.addColorStop(1, '#5a4434'); g.fillStyle = s; g.fillRect(0, 0, 1280, 600); for (let x = 0; x < 1280; x += 90) B('#4a382e', x, 0, 3, 600);
  I('#0b1224', 760, 70, 330, 250, 8); const n = g.createLinearGradient(0, 70, 0, 320); n.addColorStop(0, '#0b1224'); n.addColorStop(1, '#22304e'); g.fillStyle = n; g.fillRect(760, 70, 330, 250);
  for (let i = 0; i < 30; i++) B('#ffe9a8', 766 + (i * 83) % 318, 80 + (i * 29) % 90, 2, 2);
  g.strokeStyle = '#05070c'; g.lineWidth = 4; for (const x of [800, 1010]) { g.beginPath(); g.moveTo(x - 30, 320); g.lineTo(x, 150); g.lineTo(x + 30, 320); g.moveTo(x - 24, 200); g.lineTo(x + 24, 200); g.moveTo(x - 18, 236); g.lineTo(x + 18, 236); g.stroke(); } g.beginPath(); g.moveTo(800, 160); g.quadraticCurveTo(905, 190, 1010, 160); g.stroke();
  B('#05070c', 770, 250, 310, 70); for (let i = 0; i < 5; i++) { B('#05070c', 790 + i * 58, 222, 40, 30); B(i % 2 ? '#ffd23f' : '#ffb02e', 796 + i * 58, 262, 6, 6); } for (let i = 0; i < 8; i++) B('#ff9a2e', 780 + i * 38, 244, 3, 3);
  B('#c9a070', 920, 70, 8, 250); B('#c9a070', 760, 190, 330, 8);
  for (const y of [110, 220]) { I('#a8743e', 40, y, 380, 18, 3); B('#c98f4e', 40, y, 380, 5); for (const x of [60, 390]) I('#7a5230', x, y + 18, 12, 30, 3); }
  for (const [x, col] of [[70, '#e0a040'], [118, '#c9782e'], [166, '#f0c070'], [214, '#a8642c']]) { I(col, x, 64, 30, 46, 3); I('#fff3e0', x + 8, 44, 14, 20, 3); B('#ffffff', x + 4, 70, 5, 30); } // whisky on the top shelf
  for (let i = 0; i < 5; i++) { I(['#2a7fff', '#ffd23f', '#3ddc84', '#ff6a5c', '#fff6ea'][i], 76 + i * 64, 176, 40, 44, 3); }
  I('#7a5a3e', 1120, 90, 140, 250, 4); for (let i = 0; i < 40; i++) B('#5a3e28', 1128 + (i % 8) * 17, 98 + (i / 8 | 0) * 48, 4, 4); // the pegboard: saw, hammer, square, chisels
  g.lineCap = 'round'; for (const [w, q] of [[9, INK], [4, '#d5dbe8']]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.moveTo(1140, 120); g.lineTo(1150, 240); g.stroke(); g.beginPath(); g.moveTo(1190, 110); g.lineTo(1190, 200); g.moveTo(1176, 110); g.lineTo(1206, 110); g.stroke(); g.beginPath(); g.moveTo(1226, 110); g.lineTo(1226, 200); g.lineTo(1250, 200); g.stroke(); }
  for (let i = 0; i < 3; i++) { I('#c98f4e', 1136 + i * 30, 270, 10, 30, 3); B('#d5dbe8', 1136 + i * 30, 300, 10, 24); }
  I('#fff3c4', 560, 0, 10, 110, 2); el(g, INK, 565, 124, 44, 22); el(g, '#ffd98a', 565, 120, 40, 18); { const v = g.createRadialGradient(565, 160, 10, 565, 300, 420); v.addColorStop(0, 'rgba(255,220,150,.28)'); v.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = v; g.fillRect(0, 0, 1280, 720); }
  I('#8a6a4a', 0, 600, 1280, 130); for (let x = -40; x < 1280; x += 130) { B('#725638', x, 600, 4, 120); B('#9a7a58', x + 4, 600, 126, 4); } return c;
}
function paintBench() { // the bench front, over Allan's legs: butcher block top he made himself, cupboards under
  const [c, g] = mk(1280, 720), B = (q, x, y, w, h) => { g.fillStyle = q; g.fillRect(x, y, w, h); }, I = (q, x, y, w, h, o = 4) => { B(INK, x - o, y - o, w + o * 2, h + o * 2); B(q, x, y, w, h); };
  I('#c98f4e', 0, 470, 780, 22); for (let x = 0; x < 780; x += 26) B(x / 26 % 2 ? '#b57a3c' : '#d9a060', x, 472, 24, 18); B('#e8b878', 0, 470, 780, 4);
  I('#2f3a4e', 0, 496, 760, 224); for (let x = 12; x < 740; x += 184) { I('#3c4a62', x, 512, 168, 188, 3); B('#4a5a76', x, 512, 168, 6); B('#d5dbe8', x + 74, 530, 20, 6); } return c;
}
function drawLatte(g, ox, oy) {
  const c = G.cine, t = c.t, { a, d } = c, over = t >= 316 ? clamp((330 - t) / 12, 0, 1) : 1; if (over <= 0) return false; g.globalAlpha = t < 12 ? .8 + t / 60 : over; g.fillStyle = '#05040a'; g.fillRect(0, 0, 1280, 720); g.globalAlpha = 1; if (t < 14 || t >= 320) return true;
  homeC = homeC || paintHome(); benchC = benchC || paintBench(); const k = 2.5, Y = 664, gone = c.gone || {};
  g.save(); g.beginPath(); g.rect(0, 0, 1280, 720); g.clip(); g.translate(ox * 2, oy * 2);
  if (t >= 60 && t < 112) { // the close-up: a smiley face poured into the crema
    const u = clamp((t - 62) / 40, 0, 1), z = .9 + (t - 60) * .005; g.fillStyle = '#120a06'; g.fillRect(-20, -20, 1320, 760); g.translate(640, 390); g.scale(z, z);
    el(g, INK, 0, 60, 460, 200); el(g, '#e8e2d8', 0, 54, 450, 192); el(g, '#cfc6b8', 0, 54, 320, 136); for (const [w, q] of [[34, INK], [22, '#f4efe6']]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.ellipse(330, 10, 60, 40, 0, -1.4, 1.4); g.stroke(); }
    el(g, INK, 0, 0, 300, 160); el(g, '#f4efe6', 0, 0, 290, 152); el(g, '#5a3418', 0, 6, 252, 130); el(g, '#a8642c', 0, 6, 238, 120); el(g, '#c98a4e', -40, -20, 120, 50, .2);
    g.lineCap = 'round'; g.strokeStyle = '#fff6ea'; g.lineWidth = 26; g.beginPath(); g.ellipse(0, 6, 160, 84, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(u * 1.7, 0, 1)); g.stroke();
    if (u > .55) { const e = clamp((u - .55) / .15, 0, 1); el(g, '#fff6ea', -56, -18, 20 * e, 15 * e); el(g, '#fff6ea', 56, -18, 20 * e, 15 * e); }
    if (u > .72) { g.lineWidth = 20; g.beginPath(); g.ellipse(0, 18, 92, 44, 0, .2 * Math.PI, .2 * Math.PI + .6 * Math.PI * clamp((u - .72) / .22, 0, 1)); g.stroke(); }
    if (u < .96) { const px = u < .55 ? Math.cos(-Math.PI / 2 + Math.PI * 2 * u * 1.7) * 160 : u < .72 ? (u < .63 ? -56 : 56) : Math.cos(.2 * Math.PI + .6 * Math.PI * (u - .72) / .22) * 92, py = u < .55 ? 6 + Math.sin(-Math.PI / 2 + Math.PI * 2 * u * 1.7) * 84 : u < .72 ? -18 : 18 + Math.sin(.2 * Math.PI + .6 * Math.PI * (u - .72) / .22) * 44; g.lineWidth = 14; g.strokeStyle = '#fff6ea'; g.beginPath(); g.moveTo(px + 30, -520); g.lineTo(px, py); g.stroke(); }
    g.restore(); bigSay(g, c, 150); return true;
  }
  g.globalAlpha = clamp((t - 14) / 10, 0, 1); g.drawImage(homeC, 0, 0); g.globalAlpha = 1;
  const hit = c.hitT ? clamp(1 - (t - c.hitT) / 9, 0, 1) : 0, fin = t >= 300, Xd = t < 112 ? 1500 : t < 136 ? 1500 - (t - 112) / 24 * 580 : 920;
  // Allan, behind the bench
  let pose, Xa = 470, Ya = Y; if (t < 44) pose = lerpPose(PO.brew, PO.brew, 0); else if (t < 112) pose = lerpPose(PO.cupUp, PO.cupUp, 0); else if (t < LATTE.splash - 6) { pose = lerpPose(PO.st, PO.st, 0); pose.f = t > 160 ? 4 : 0; } else if (t < LATTE.splash + 8) pose = lerpPose(PO.cupUp, PO.spl, clamp((t - LATTE.splash + 6) / 5, 0, 1)); else if (t < LATTE.mach) pose = lerpPose(PO.mUp, PO.mUp, 0); else if (t < 222) pose = lerpPose(PO.mUp, PO.toss, clamp((t - LATTE.mach) / 4, 0, 1)); else if (t < 276) { const q = BENCH.find(b => b[0] >= t - 3) || BENCH[5], v = t - q[0]; pose = v < 0 ? lerpPose(PO.toss, PO.toss0, clamp(1 + v / 4, 0, 1)) : lerpPose(PO.toss0, PO.toss, clamp(v / 3, 0, 1)); pose.f = 1; } else if (!fin) { pose = lerpPose(PO.pow, PO.pow, 0); pose.f = 0; } else { const u = clamp((t - 300) / 12, 0, 1); pose = lerpPose(PO.bt0, PO.bt, u); Xa = 470 + 360 * ease(u); Ya = Y - MX.sin(u * Math.PI) * 60; pose.f = 1; }
  const A = figBig(g, a.L, pose, { ...a.cloth, d: a.worn }, Xa, Ya, k, 1), J = A([0, 0])[2], hand = A(J.wN), hf = A(J.wF), mid = [(hand[0] + hf[0]) / 2, (hand[1] + hf[1]) / 2];
  if (!fin) g.drawImage(benchC, 0, 0); else { g.globalAlpha = 1; g.drawImage(benchC, 0, 0); }
  // what's still on the bench
  const put = (it, x, y = 470, r = 0, s = 1) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); KIT[it](g); g.restore(); };
  if (!gone.machine && t < LATTE.mach - 14) put('machine', 250); for (const [, it, x] of BENCH) if (!gone[it]) put(it, x); if (t < 276 || t > 296) put('whisky', 720, 466); if (t < 176 && t >= 112) put('cup', 560);
  if (t < 112) put('cup', hand[0] + 6, hand[1] + 18); if (t >= 44 && t < 60) { put('jug', hf[0], hf[1] + 30, .9); g.strokeStyle = '#fff6ea'; g.lineWidth = 8; g.beginPath(); g.moveTo(hf[0] + 34, hf[1] - 10); g.lineTo(hand[0] + 6, hand[1]); g.stroke(); }
  if (t >= LATTE.splash - 6 && t < LATTE.splash + 2) put('cup', hand[0], hand[1] + 10, -.6 * clamp((t - LATTE.splash + 6) / 6, 0, 1));
  if (t >= LATTE.mach - 14 && t < LATTE.mach) put('machine', mid[0], mid[1] + 40, -.1, .9); if (t >= 276 && t <= 296) put('whisky', hand[0] + 10, hand[1] + 24, .2);
  // them
  if (t >= 112) { const p = hurtPose(d, t, c.hitT); if (!c.hitT) { const w = t < 136 ? MX.sin(t * .5) : 0; p.l += t >= 136 ? .32 : 0; p.hd += t >= 136 ? .22 : 0; p.x += w * 3; p.ffx += w * 12; p.fnx -= w * 12; p.f = t > 136 ? 4 : 0; } if (fin && t > LATTE.final) p.h = Math.max(40, p.h - (t - LATTE.final) * 3); p.x -= hit * 8; figBig(g, d.L, p, { ...d.cloth, d: d.worn }, Xd + (fin && t > LATTE.final ? (t - LATTE.final) * 14 : 0), Y, k, -1, hit > .7 ? ABGR('#fff0d0') : 0); }
  // flying kit
  for (const q of c.fly || []) { if (t > q.t1) continue; const u = clamp((t - q.t0) / (q.t1 - q.t0), 0, 1), x0 = q.from ? mid[0] : q.x0, y0 = q.from ? mid[1] + 40 : q.y0, x = x0 + (Xd - 40 - x0) * u, y = y0 + (330 - y0) * u - MX.sin(u * Math.PI) * 120; put(q.it, x, y, u * 8, q.it === 'machine' ? .9 : 1.1); }
  for (const q of c.drops || []) el(g, q.c, q.x, q.y, q.r, q.r * .8);
  if (hit > .1) boomStar(g, Xd - 50, fin ? 330 : 360, (80 * hit + 30) * (fin ? 2 : 1), c.hitT);
  g.globalAlpha = 1; if (t < 84) { g.globalAlpha = clamp((84 - t) / 8, 0, 1) * clamp((t - 16) / 8, 0, 1); slab(g, 360, 598, 560, 48, 12, '#150b1ce0'); text(g, 'MEANWHILE, AT ALLAN\'S PLACE...', 640, 623, 24, '#ffd23f', 'center', 5); g.globalAlpha = 1; }
  bigSay(g, c, 150); g.restore(); return true;
}
// ---------- Shin's rage art: window seat ----------
const AISLE = [[128, 'mp'], [138, 'hk'], [148, 'cup'], [157, 'hp'], [166, 'mk'], [174, 'mp'], [182, 'cel'], [190, 'hk']], PLANEK = [[0, 'hk'], [14, 'cst'], [300, 'cst']];
function plane() {
  const c = G.cine, { a, d } = c, t = ++c.t, dir = a.face; if (c.say) c.say.t++; if (t < 24) d.x += (clamp(a.x + dir * 90, 90, STAGE_W - 90) - d.x) * .2; if (t === 2) Snd.play('hum'); if (t === 16) Snd.play('beeps');
  if (t === 24) c.say = { s: 'Oh hey! Is this seat taken?', x: 800, y: 190, t: 0, m: 26 }; if (t === 52) c.say = { s: 'So what are we watching?', x: 800, y: 190, t: 0, m: 24 }; if (t === 78) { c.say = { s: "I'm on a call.", x: 480, y: 212, t: 0, m: 16 }; Snd.play('type'); } if (t === 96) { c.say = { s: 'STOP ANNOYING ME', big: 1, t: 0, m: 24, y: 212 }; Snd.say('Stop annoying me.'); Snd.play('VH'); Snd.play('ann'); G.shake = 8; }
  const h = AISLE.find(q => q[0] === t); if (h) { crack(c, 20, 1, 0, 110); parts = []; Snd.play(t % 2 ? 'hitH' : 'slam'); G.shake = 9; c.hitT = t; if (t % 3 === 0) Snd.play('o' + d.C.v); } if (t === 150) Snd.play('beeps');
  if (t === 200) { Snd.play('clang'); Snd.play('crash'); G.shake = 14; c.door = t; c.say = { s: 'This is your stop.', x: 440, y: 212, t: 0, m: 26 }; } if (t > 200 && t % 9 === 0) Snd.play('whiffH'); if (t === 228) { crack(c, 214, 2, 0, 110); parts = []; G.shake = 22; G.white = 5; G.hitstop = 12; c.hitT = t; Snd.play('bomb'); Snd.play('d' + d.C.v); } if (t === 243) c.gone = d.hp - Math.max(0, c.left || 0) <= 1 ? 1 : 0; if (c.gone && t === 332) Snd.play('zap'); if (t === 246) { c.say = { s: 'SAFE FLIGHT', big: 1, t: 0, m: 40, y: 214, z: 130 }; Snd.say('Safe flight.'); } if (t === 262) Snd.play(c.gone ? 'zoomup' : 'fall');
  if (t === (c.gone ? 348 : 300)) { launch(c, -7, 0); if (!G.end) { G.cine = null; a.set('idle'); d.y = 330; d.vy = -9; d.away = 1; G.lift = 10; Snd.play('zoomup'); a.bub = { t: 'Anyway, where were we?', l: 84, m: 84 }; a.quipAt = tick; } }
}
function cabin(g, t, door, back) { // a slice of the plane: back wall first, then the near row of seats
  if (back) { g.fillStyle = '#cfd8e4'; g.fillRect(-40, -40, 1360, 800); g.fillStyle = '#e8eef6'; g.fillRect(-40, 150, 1360, 260); g.fillStyle = '#aebacb'; g.fillRect(-40, 408, 1360, 8);
    for (let i = 0; i < 7; i++) { const x = 30 + i * 186; RB(g, INK, x - 54, 168, 108, 148); g.fillStyle = '#f6f9fd'; g.fillRect(x - 50, 172, 100, 140); g.save(); g.beginPath(); g.roundRect(x - 36, 184, 72, 116, 30); g.clip(); const s = g.createLinearGradient(0, 184, 0, 300); s.addColorStop(0, '#2f7fd8'); s.addColorStop(1, '#bfe0f8'); g.fillStyle = s; g.fillRect(x - 40, 180, 80, 124); for (let j = 0; j < 3; j++) el(g, '#ffffff', x - 60 + ((j * 77 + 400 - t * 5 + i * 31) % 160 + 160) % 160, 250 + j * 20, 34, 11); g.restore(); }
    RB(g, INK, -40, 40, 1360, 96); g.fillStyle = '#f0f4fa'; g.fillRect(-40, 44, 1360, 88); for (let i = 0; i < 6; i++) { RB(g, '#aebacb', 20 + i * 216, 52, 4, 74); RB(g, '#8d98ac', 110 + i * 216, 114, 46, 7); } g.fillStyle = '#4a5878'; g.fillRect(-40, 610, 1360, 150); g.fillStyle = '#5a6a8e'; for (let i = 0; i < 20; i++) g.fillRect(i * 70 - 30, 622, 34, 6);
    if (door) { RB(g, INK, 1010, 120, 230, 500); g.save(); g.beginPath(); g.rect(1022, 132, 206, 480); g.clip(); const s = g.createLinearGradient(0, 130, 0, 610); s.addColorStop(0, '#2f7fd8'); s.addColorStop(1, '#dff0fb'); g.fillStyle = s; g.fillRect(1022, 132, 206, 480); for (let j = 0; j < 7; j++) el(g, '#ffffff', 1000 + ((j * 97 + 900 - t * 16) % 320 + 320) % 320, 210 + j * 58, 60, 17); g.restore(); } }
  else for (const x of [150, 1130]) seat(g, x, 690);
}
function seat(g, x, y) { RB(g, INK, x - 84, y - 300, 62, 262); RB(g, '#2c3f7a', x - 79, y - 295, 52, 252); RB(g, '#3f58a0', x - 79, y - 295, 16, 252); RB(g, INK, x - 82, y - 312, 58, 58); RB(g, '#ffffff', x - 77, y - 307, 48, 48); RB(g, INK, x - 70, y - 92, 150, 50); RB(g, '#33488a', x - 65, y - 87, 140, 40); RB(g, '#4a64b4', x - 65, y - 87, 140, 10); RB(g, INK, x - 50, y - 46, 12, 48); RB(g, INK, x + 46, y - 46, 12, 48); }
function drawPlane(g, ox, oy) {
  const c = G.cine, t = c.t, { a, d } = c; g.globalAlpha = t < 12 ? .8 + t / 60 : 1; g.fillStyle = '#05040a'; g.fillRect(0, 0, 1280, 720); g.globalAlpha = 1; if (t < 14) return true; const k = 2.5;
  g.save(); g.beginPath(); g.rect(0, 0, 1280, 720); g.clip(); g.translate(ox * 2, oy * 2);
  if (t < 244) { const sit = t < 112, turb = Math.sin(t * .31) * (c.door ? 6 : 2); g.translate(0, turb); if (c.door) g.rotate(Math.sin(t * .17) * .012); g.globalAlpha = clamp((t - 14) / 8, 0, 1); cabin(g, t, c.door, 1);
    const hit = c.hitT ? clamp(1 - (t - c.hitT) / 9, 0, 1) : 0, cl = { ...d.cloth, d: d.worn };
    if (sit) { for (const x of [490, 790]) seat(g, x, 690); const up = t > 94 ? clamp((t - 94) / 6, 0, 1) : 0, p = lerpPose(PO.sit, PO.sit, 0); p.f = t > 72 ? 1 : 0; p.hd = t > 76 ? .1 : .02; if (t < 92) { p.hnx = -15; p.hny = -11; } const q = lerpPose(PO.sit, PO.sitT, t < 76 ? .5 + .5 * Math.sin(t * .2) : clamp((92 - t) / 10, 0, 1)); q.f = t > 94 ? 2 : 4; if (t > 94) q.l = -.24; figBig(g, d.L, q, cl, 790, 664, k, -1); const S = figBig(g, a.L, p, { ...a.cloth, d: a.worn }, 490, 664 - up * 10, k, 1), J = S([0, 0])[2]; if (t < 92) { const w = S(J.wN); g.save(); g.translate(w[0], w[1] - 10); g.scale(1.9, 1.9); g.rotate(.2); phoneArt(g); g.restore(); } const m = S(J.wF); g.save(); g.translate(m[0] - 6, m[1] + 12); g.scale(2, 2); ITEMS.laptop2.d(g); g.restore(); }
    else { const flying = t >= 228, u = clamp((t - 228) / 14, 0, 1), Xd = flying ? 800 + u * 420 : c.door ? 800 + Math.sin(t * 1.2) * 4 : 790, n = AISLE.find(q => q[0] >= t - 3) || AISLE[7], v = t - n[0], pz = t < 124 ? lerpPose(PO.pre, PO.pow, clamp((t - 112) / 8, 0, 1)) : t < 196 ? lerpPose(PO[/k/.test(n[1]) ? 'hk0' : 'hp0'], PO[n[1]], v < 0 ? clamp(1 + v / 4, 0, 1) : 1) : t < 222 ? lerpPose(PO.pow, PO.cst, clamp((t - 204) / 8, 0, 1)) : lerpPose(PO.hk0, PO.hk, clamp((t - 224) / 4, 0, 1)); if (t > 112 && t < 222) pz.f = t > 204 ? 0 : 1;
      if (t > 120) for (let i = 0; i < 7; i++) { const s = (i * 83.7) % 1280, f = (t * (6 + i) + i * 190) % 900; g.save(); g.translate(c.door ? (s + t * 22) % 1400 : s, c.door ? 180 + (i * 61) % 380 : f - 60); g.rotate(t * .08 + i); g.scale(1.3, 1.3); ITEMS[['manga', 'passport', 'neckpillow', 'highball', 'suitcase', 'laptop2', 'manga'][i]].d(g); g.restore(); }
      const p = hurtPose(d, t, c.hitT); if (!c.hitT) { p.f = 2; p.hfx = 24; p.hfy = -10; p.hnx = 8; p.hny = -6; p.op = 1; } p.x -= hit * 8; if (flying) { g.save(); g.translate(Xd, 400 - Math.sin(u * 3) * 60); g.rotate(u * 1.8); g.scale(1 - u * .25, 1 - u * .25); g.translate(-640, -360); figBig(g, d.L, { ...PO.air, r: 0, l: -.3, f: 3 }, cl, 640, 560, 2.3, -1); g.restore(); } else figBig(g, d.L, p, cl, Xd, 664, k, -1); figBig(g, a.L, pz, { ...a.cloth, d: a.worn }, t < 124 ? 500 + (t - 112) * 5 : flying ? 640 : 570, 664, k, 1); if (hit > .1) boomStar(g, flying ? 800 : 740, flying ? 340 : 380, (80 * hit + 30) * (flying ? 1.9 : 1), c.hitT); if (c.door) for (let i = 0; i < 16; i++) { const y = 120 + (i * 53) % 520, x = (t * (34 + i % 5 * 9) + i * 173) % 1700 - 300; g.globalAlpha = .5; g.fillStyle = '#ffffff'; g.fillRect(x, y, 180, 3); } g.globalAlpha = 1; }
    cabin(g, t, 0, 0); }
  else { const u = clamp((t - 244) / (c.gone ? 96 : 56), 0, 1); skyShot(g, a, d, u, t, c.gone); }
  bigSay(g, c, 170); g.restore(); const o = clamp((t - (c.gone ? 340 : 290)) / 8, 0, 1); if (o > 0) { g.globalAlpha = o; g.fillStyle = '#05040a'; g.fillRect(0, 0, 1280, 720); g.globalAlpha = 1; } return true;
}
function planeArt(g) { // ours, no airline: nose to the left, centred on 0
  const b = [[-190, 2], [-170, -18], [-120, -30], [150, -28], [214, -14], [220, -4], [150, 20], [-120, 26], [-172, 18]]; fb(g, '#22406a', [[140, -24], [196, -96], [226, -96], [212, -12]]); ob(g, b, 4); fb(g, '#f6f9fd', b); fb(g, '#c9d6e6', [[-170, 12], [-120, 22], [150, 16], [214, -2], [150, 6], [-120, 10]]); fb(g, '#ff8a4a', [[-60, -28], [150, -26], [212, -13], [150, -14]]); g.beginPath(); g.moveTo(140, -26); g.lineTo(192, -98); g.lineTo(224, -98); g.lineTo(210, -14); g.closePath(); g.fillStyle = INK; g.fill(); g.beginPath(); g.moveTo(148, -26); g.lineTo(195, -93); g.lineTo(218, -93); g.lineTo(205, -16); g.closePath(); g.fillStyle = '#ff8a4a'; g.fill(); for (let x = -130; x < 140; x += 18) RB(g, '#22406a', x, -12, 9, 9); fb(g, '#22406a', [[-180, -8], [-160, -18], [-144, -14], [-152, -6]]); g.beginPath(); g.moveTo(-30, 8); g.lineTo(40, 8); g.lineTo(112, 92); g.lineTo(78, 92); g.closePath(); g.fillStyle = INK; g.fill(); g.beginPath(); g.moveTo(-20, 11); g.lineTo(36, 11); g.lineTo(104, 88); g.lineTo(82, 88); g.closePath(); g.fillStyle = '#aebacb'; g.fill(); RB(g, INK, 4, 34, 46, 22); RB(g, '#e8eef6', 7, 37, 40, 16);
}
function skyShot(g, a, d, u, t, gone) { // outside. gone: they never come down
  const s = g.createLinearGradient(0, 0, 0, 720); s.addColorStop(0, '#1c5fc0'); s.addColorStop(.6, '#6fb4f0'); s.addColorStop(1, '#e8f4fc'); g.fillStyle = s; g.fillRect(-40, -40, 1360, 800); for (let i = 0; i < 12; i++) { const x = ((i * 211 + 1600 + t * (gone ? 2 : 6) * (1 + i % 3)) % 1700) - 200, y = gone ? 420 + (i * 67) % 300 : (i * 137 - t * 9 * (1 + i % 2) + 9000) % 900 - 60; g.globalAlpha = .75; el(g, '#ffffff', x, y, 130 + i % 4 * 30, 30); el(g, '#ffffff', x + 40, y - 20, 70, 30); } g.globalAlpha = 1;
  g.save(); g.translate(gone ? 330 - u * 560 : 400 - u * 520, gone ? 250 - u * 60 : 210 - u * 150); g.rotate(-.06); g.scale(1.5, 1.5); planeArt(g); g.restore();
  const w = gone ? 1 - u : 1, sc = gone ? Math.max(.015, (1 - u) ** 2 * 1.1) : .8 + u * .5, x = gone ? 560 + u * 470 : 690 + u * 150, y = gone ? 430 - Math.sin(u * 2.3) * 250 : 250 + u * 300; if (!gone || u < .93) { g.save(); g.translate(x, y); g.rotate(t * (gone ? .34 : .11)); g.scale(sc, sc); g.translate(-640, -360); figBig(g, d.L, { ...PO.air, r: 0, l: -.3, hd: -.3, f: 3, hfx: 30 + Math.sin(t * .5) * 24, hnx: -26 - Math.cos(t * .6) * 20 }, { ...d.cloth, d: 3 }, 640, 560, 2.3, -1); g.restore(); }
  if (gone && u >= .9) { const q = clamp((u - .9) / .1, 0, 1), r = Math.sin(q * 3.14) * 120; g.fillStyle = '#ffffff'; for (const [p, b] of [[r, r * .07], [r * .07, r]]) { g.beginPath(); g.moveTo(x - p, y); g.lineTo(x, y - b); g.lineTo(x + p, y); g.lineTo(x, y + b); g.fill(); } } if (!gone) for (let i = 0; i < 22; i++) { g.globalAlpha = .5; g.fillStyle = '#ffffff'; g.fillRect((i * 97) % 1280, 900 - (t * (26 + i % 5 * 7) + i * 131) % 1100, 3, 130); } g.globalAlpha = 1;
}
// ---------- Terry's rage art opens at the pork roll shop: he runs in, asks nicely, runs out, and then it's your problem ----------
const SHOP = 232; let shopO, shopI;
function shop(c) {
  const t = ++c.sh, { a } = c; if (c.say) c.say.t++; if (t === 2) Snd.play('bell'); if (t > 10 && t < 52 && t % 7 === 0) Snd.play('land'); if (t === 54) { Snd.play('whiffH'); Snd.play('bell'); }
  if (t === 66) { c.say = { s: 'Can I have 1 banh mi?', x: 420, y: 176, t: 0, m: 46 }; Snd.play('v' + a.C.v); Snd.say('Can I have one banh mi?'); } if (t === 114) { c.say = { s: 'One banh mi! Here you go!', x: 890, y: 176, t: 0, m: 34 }; Snd.play('pick'); Snd.play('crunch'); } if (t === 142) { Snd.play('clack'); c.say = null; } if (t === 148) { c.say = { s: 'So goot!', x: 590, y: 262, t: 0, m: 16 }; } if (t === 166) Snd.play('whiffH'); if (t === 176) { Snd.play('crash'); G.shake = 8; } if (t > 168 && t < 216 && t % 6 === 0) Snd.play('land'); if (t === 190) Snd.play('VT'); if (t === 214) Snd.play('zoomup');
  if (t >= SHOP) { c.sh = -1; c.say = null; G.lift = 10; G.shake = 0; }
}
const PX = (w, h) => { const [c, g] = mk(w, h); return [c, g, (q, x, y, W, H) => { g.fillStyle = q; g.fillRect(x, y, W, H); }, (q, x, y, W, H, o = 4) => { g.fillStyle = INK; g.fillRect(x - o, y - o, W + o * 2, H + o * 2); g.fillStyle = q; g.fillRect(x, y, W, H); }, (s, x, y, z, q, f = '900') => { g.font = `${f} ${z}px Barlow, "Arial Black", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = q; g.fillText(s, x, y); }]; };
function shopSign(g, W, k) { // x and y start at the top left of the board
  const t = (s, y, z, q, f) => { g.font = `${f} ${z * k}px Barlow, "Arial Black", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = q; const w = g.measureText(s).width, m = W - 26 * k; g.save(); g.translate(W / 2, y * k); if (w > m) g.scale(m / w, 1); g.fillText(s, 0, 0); g.restore(); };
  t('Scotts Rd Darra', 26, 37, '#1f2f8a', 'italic 900'); t('Pork Rolls & Take Away', 69, 52, '#d8202a', 'italic 900'); t('VIETNAMESE PORK ROLLS - BÁNH MÌ THỊT ĐỦ LOẠI', 111, 23, '#2a3a86', '800'); t('OPEN 7 DAYS', 141, 26, '#d8202a', '900');
}
function paintShop() {
  const [c, g, B, I] = PX(1280, 720);
  B('#d9d2b4', 0, 0, 1280, 720); B('#8d9a76', 0, 0, 1280, 74); B('#a3b08a', 0, 0, 1280, 10); I('#3a3d42', 470, 0, 270, 62); for (let x = 480; x < 740; x += 20) B('#c9ccd0', x, 0, 5, 62); B('#c9ccd0', 470, 28, 270, 5);
  // next door, left: awning, a blue painted pillar, a shop bench
  I('#8b8f92', 0, 250, 168, 320); for (let y = 262; y < 560; y += 12) B('#7b7f82', 0, y, 168, 2); fb(g, INK, [[-20, 200], [60, 206], [230, 262], [230, 280], [-20, 236]]); fb(g, '#5d6266', [[-20, 206], [60, 211], [222, 264], [222, 274], [-20, 230]]); I('#9a7448', 0, 470, 150, 20); I('#b58a58', 0, 480, 140, 90); for (let y = 490; y < 566; y += 18) B('#8a6238', 0, y, 140, 3); I('#3f86b0', 184, 250, 40, 324); B('#5fa4c8', 184, 250, 10, 324); B('#e8e2c6', 236, 250, 60, 324);
  // right: a shut roller door
  I('#c3c8cc', 1046, 250, 250, 324); for (let y = 258; y < 574; y += 13) { B('#a4aab0', 1046, y, 250, 3); B('#dde1e4', 1046, y + 3, 250, 2); } B('#e8e2c6', 960, 250, 78, 324); I('#3f6f4a', 988, 500, 46, 82); B('#5c8f66', 988, 500, 46, 10);
  // the way in: lit ceiling, shelves, warmer, drinks fridge, steps and rails
  I('#3b3230', 300, 250, 656, 266, 6); { const v = g.createLinearGradient(0, 250, 0, 516); v.addColorStop(0, '#f6e6c0'); v.addColorStop(.5, '#cdb894'); v.addColorStop(1, '#8a7a68'); g.fillStyle = v; g.fillRect(300, 250, 656, 266); } for (const x of [400, 520, 640]) { B('#fffbe8', x, 300, 60, 7); g.globalAlpha = .25; fb(g, '#fffbe8', [[x, 307], [x + 60, 307], [x + 110, 420], [x - 50, 420]]); g.globalAlpha = 1; }
  I('#6a6f76', 330, 330, 60, 184, 3); for (let y = 340; y < 500; y += 30) for (let i = 0; i < 4; i++) B(['#d8323a', '#e8b23a', '#4a8a5a', '#3f7ac4'][(i + y / 30 | 0) % 4], 335 + i * 13, y, 10, 20);
  I('#d5dbe0', 430, 392, 300, 124, 3); B('#eef2f4', 430, 392, 300, 12); I('#39312e', 470, 334, 150, 56, 3); B('#ffce72', 474, 338, 142, 20); for (let i = 0; i < 8; i++) el(g, '#b8702c', 484 + i * 17, 372, 9, 6);
  I('#a8202a', 770, 300, 150, 214, 4); B('#c8343c', 770, 300, 150, 26); I('#20262e', 782, 332, 126, 172, 2); for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) { B(['#e8862c', '#3f9a5a', '#d8323a', '#e8d23a', '#3f7ac4'][(i + r * 2) % 5], 788 + i * 17, 342 + r * 41, 11, 26); B('#ffffff', 788 + i * 17, 350 + r * 41, 11, 6); }
  for (let i = 0; i < 4; i++) { I('#b9bdc0', 292 - i * 9, 516 + i * 21, 672 + i * 18, 18, 3); B('#d5d9dc', 292 - i * 9, 516 + i * 21, 672 + i * 18, 5); } for (const x of [420, 838]) for (const [w, q] of [[12, INK], [7, '#d9dee2']]) { g.strokeStyle = q; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, 590); g.lineTo(x, 424); g.lineTo(x + (x < 600 ? 34 : -34), 424); g.stroke(); }
  // under the awning: the small sign, then the big one out front
  I('#ffffff', 262, 196, 734, 52, 4); g.save(); g.translate(262, 196); g.font = 'italic 900 32px Barlow, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#d8202a'; g.fillText('Pork Rolls & Take Away', 367, 28); g.restore();
  g.globalAlpha = .28; B('#1a1420', 0, 246, 1280, 26); g.globalAlpha = 1; I('#eef0f2', 206, 30, 800, 162, 6); B('#ffffff', 206, 30, 800, 150); g.save(); g.translate(206, 30); shopSign(g, 800, 1); g.restore();
  // pebbled footpath, a grate and the red and blue bench
  B('#a89a86', 0, 594, 1280, 126); B('#8d8070', 0, 594, 1280, 5); for (let i = 0; i < 420; i++) { const x = (i * 193) % 1280, y = 602 + (i * 71) % 118; B(['#bdae98', '#94866f', '#c9bca6', '#85775f'][i % 4], x, y, 5, 3); } I('#6f665a', 120, 640, 130, 20, 3); for (let x = 128; x < 246; x += 12) B('#4f483e', x, 643, 5, 14); for (const x of [1160, 1262]) I('#2f5fb0', x, 600, 14, 62, 3); for (const y of [540, 562, 592]) I('#c4302c', 1136, y, 160, 15, 3); return c;
}
function paintInside() {
  const [c, g, B, I, W] = PX(1280, 720); B('#efe6cc', 0, 0, 1280, 720); for (let y = 250; y < 560; y += 42) for (let x = 0; x < 1280; x += 62) { B('#f8f2e0', x + 2, y + 2, 58, 38); B('#ffffff', x + 2, y + 2, 58, 5); } B('#c9bd9c', 0, 244, 1280, 6);
  I('#1d2a22', 520, 92, 700, 132, 7); W('BÁNH MÌ', 616, 118, 25, '#ffd23f'); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = 752 + i * 160, y = 116 + j * 36; W(['PORK ROLL', 'BBQ PORK', 'CHICKEN', 'MEATBALL', 'TOFU', 'EGG', 'SPRING ROLL', 'RICE PAPER', 'ICED COFFEE'][i * 3 + j], x, y, 19, '#fff3e4'); } el(g, '#c98a44', 620, 180, 66, 20); el(g, '#f0c888', 612, 173, 50, 8); for (let i = 0; i < 6; i++) ln(g, '#8a5a2c', 4, 576 + i * 17, 188, 588 + i * 17, 168);
  I('#a8202a', 20, 170, 210, 430, 6); B('#c8343c', 20, 170, 210, 44); W('COLD DRINKS', 125, 193, 23, '#ffffff'); I('#1d242c', 36, 226, 178, 362, 3); for (let r = 0; r < 5; r++) { for (let i = 0; i < 7; i++) { const x = 44 + i * 24, y = 238 + r * 70; B(['#e8862c', '#3f9a5a', '#d8323a', '#e8d23a', '#3f7ac4', '#f2efe8'][(i * 2 + r) % 6], x, y + 12, 17, 42); B(INK, x + 5, y + 2, 7, 10); B('#ffffff', x, y + 25, 17, 11); } B('#5f6a74', 36, 294 + r * 70, 178, 5); } g.globalAlpha = .12; fb(g, '#ffffff', [[60, 226], [120, 226], [70, 588], [36, 588], [36, 400]]); g.globalAlpha = 1;
  B('#b5a98e', 0, 600, 1280, 120); for (let x = -200; x < 1400; x += 110) { g.strokeStyle = '#9c9078'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 60, 600); g.lineTo(x, 720); g.stroke(); } B('#9c9078', 0, 650, 1280, 3); return c;
}
function counterFront(g) { // in front of her: steel top, warmer full of rolls, laminate face
  const B = (q, x, y, w, h) => { g.fillStyle = q; g.fillRect(x, y, w, h); }, I = (q, x, y, w, h, o = 5) => { B(INK, x - o, y - o, w + o * 2, h + o * 2); B(q, x, y, w, h); }; I('#c4302c', 640, 500, 660, 200); B('#d84a44', 640, 500, 660, 12); I('#ffffff', 700, 542, 300, 110, 4); g.save(); g.translate(700, 542); shopSign(g, 300, .7); g.restore(); I('#dfe4e8', 622, 474, 680, 28); B('#ffffff', 622, 474, 680, 7);
  I('#39312e', 1040, 330, 250, 142); B('#5a3d22', 1046, 336, 240, 130); B('#ffce72', 1046, 336, 240, 16); for (let r = 0; r < 2; r++) { for (let i = 0; i < 5; i++) { el(g, INK, 1076 + i * 48, 392 + r * 50, 25, 14); el(g, '#c98a44', 1076 + i * 48, 391 + r * 50, 22, 11); el(g, '#f0c888', 1072 + i * 48, 387 + r * 50, 14, 4); } B('#8d9298', 1046, 406 + r * 50, 240, 5); } g.globalAlpha = .2; fb(g, '#ffffff', [[1060, 336], [1110, 336], [1080, 466], [1046, 466], [1046, 400]]); g.globalAlpha = 1;
}
function shopLady(t) { // our own character: hair up in a bun, red apron, always quick. Drawn small then blown up so she matches everyone else
  clG.clearRect(0, 0, 512, 288); const g = clG, give = clamp((t - 112) / 10, 0, 1) * (1 - clamp((t - 150) / 8, 0, 1)), talk = t > 114 && t < 142 && t % 10 < 5, nod = Math.sin(t * .12) * 1.2; g.save(); g.translate(346, 194 + nod * .5); const S = ['#f3c49c', '#d99a6e', '#a8683f'], H = '#1a1518', H2 = '#3b3038', A = '#c4302c', A2 = '#8f1f20';
  const limb = (p, w, a, b) => { g.lineCap = g.lineJoin = 'round'; for (const [W, q] of [[w + 5, INK], [w, b], [w - 4, a]]) { g.strokeStyle = q; g.lineWidth = W; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[2], p[3], p[4], p[5]); g.stroke(); } };
  limb([26, -34, 44, -16, 30, 4], 15, '#fff6ea', '#d8cfc0'); const body = [[-27, -44], [-10, -52], [12, -52], [28, -44], [30, -16], [28, 20], [-28, 20], [-31, -16]]; ob(g, body, 3); fb(g, '#d8cfc0', body); fb(g, '#fff6ea', [[-20, -44], [0, -50], [22, -44], [24, -10], [22, 20], [-20, 20], [-23, -14]]); const ap = [[-16, -40], [16, -40], [19, -18], [25, 20], [-25, 20], [-19, -18]]; ob(g, ap, 2); fb(g, A2, ap); fb(g, A, [[-12, -38], [15, -38], [18, -18], [23, 20], [-18, 20], [-14, -16]]); for (const s of [-1, 1]) ln(g, A, 4, s * 13, -40, s * 10, -52); el(g, '#f0c888', 1, -20, 9, 4.4); ln(g, '#8a5a2c', 1.4, -4, -18, -2, -23); ln(g, '#8a5a2c', 1.4, 1, -18, 3, -23);
  // neck and head
  limb([0, -48, 0, -56, 0, -62], 13, S[0], S[1]); g.save(); g.translate(-1, -80 + nod); g.rotate(-.05 - give * .04); el(g, INK, 9, -30, 14, 13); el(g, H, 9, -30, 12, 11); el(g, H2, 6, -33, 6, 4); const hb = [[-23, 4], [-25, -12], [-16, -27], [2, -31], [20, -25], [26, -8], [23, 8], [16, 14], [-18, 12]]; ob(g, hb, 3); fb(g, H, hb); const fc = [[-20, -10], [-10, -17], [10, -17], [19, -8], [20, 6], [14, 18], [3, 25], [-7, 24], [-17, 15], [-21, 3]]; ob(g, fc, 1.6); fb(g, S[1], fc); fb(g, S[0], [[-18, -10], [-8, -16], [8, -16], [14, -7], [15, 6], [9, 17], [0, 22], [-7, 21], [-15, 13], [-19, 3]]);
  fb(g, H, [[-21, -4], [-22, -16], [-12, -26], [4, -28], [18, -20], [22, -4], [16, -12], [6, -17], [-4, -14], [-14, -13]]); ln(g, H2, 2, -14, -20, -4, -25, 8, -22); for (const x of [-10.5, 5]) { ln(g, INK, 2.2, x - 4, -1, x, -4, x + 4.4, -1.4); el(g, '#3a2418', x + .2, .2, 2, 2.4); el(g, '#ffffff', x - .6, -.6, .7, .7); ln(g, H, 2, x - 4.4, -8, x, -9.8, x + 4.4, -8); el(g, '#eaa088', x - 2, 8, 4, 2.2); } ln(g, S[2], 1.4, -4, 3, -6, 8, -2, 8.6); if (talk) { el(g, INK, -2, 14.4, 5, 3.8); el(g, '#c4524c', -2, 15.6, 3.4, 2); RB(g, '#ffffff', -5, 11.6, 6.4, 1.8); } else { ln(g, INK, 1.8, -8, 12.6, -2, 17, 5, 12.4); } g.restore();
  const hx = -30 - give * 48, hy = -8 - give * 26; limb([-25, -36, -42, -10 - give * 14, hx, hy], 15, '#fff6ea', '#d8cfc0'); el(g, INK, hx - 3, hy, 8.4, 8); el(g, S[0], hx - 3, hy, 6.4, 6); g.restore(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.restore(); return [(346 + hx - 3) * 2.5, (194 + nod * .5 + hy) * 2.5, give];
}
const runPose = (t, v = .5) => { const u = Math.sin(t * v) * .5 + .5, q = lerpPose(RUN[0], RUN[1], u); q.h += Math.abs(Math.cos(t * v)) * 5; return q; };
const rollAt = (g, x, y, r, k) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k); banhArt(g); g.restore(); };
function drawShop(g, ox, oy) {
  const c = G.cine, t = c.sh, { a } = c, k01 = (p, q) => clamp((t - p) / (q - p), 0, 1), cl = { ...a.cloth, d: a.worn }; shopO = shopO || paintShop(); shopI = shopI || paintInside(); g.save(); g.imageSmoothingEnabled = false; g.translate(ox * 2, oy * 2);
  if (t < 56) { // outside: he comes down the footpath and up the steps
    const u = k01(10, 50), z = 1 + k01(0, 56) * .05; g.translate(640, 60); g.scale(z, z); g.translate(-640, -18); g.drawImage(shopO, 0, 0); const up = k01(38, 52), X = -120 + u * 750, Y = 650 - up * 108, k = 2.15 - up * .4; if (u > 0) { g.globalAlpha = .3; el(g, '#1a1420', X, Y, 70, 9); g.globalAlpha = 1 - k01(51, 56); const p = runPose(t); p.f = 1; figBig(g, a.L, p, cl, X, Y, k, 1); g.globalAlpha = 1; } if (t > 12 && t < 40) for (let i = 0; i < 3; i++) { g.globalAlpha = .5; RB(g, '#ffffff', X - 190 - i * 34, Y - 250 + i * 80, 90, 5); } g.globalAlpha = 1;
  } else if (t < 170) { // at the counter
    g.drawImage(shopI, 0, 0); const L = shopLady(t); g.drawImage(clC, 0, 0, 1280, 720); counterFront(g); const got = t >= 142, go = k01(156, 170), inn = 1 - (1 - k01(56, 66)) ** 2, X = (-160 + inn * 540) - go * 620; let p;
    if (t < 66) p = runPose(t); else if (go > 0) p = runPose(t, .55); else if (got) p = lerpPose(PO.pre, PO.mUp, k01(142, 149)); else { p = lerpPose(ST, t < 112 ? { ...ST, hfx: 44, hfy: -6 + Math.sin(t * .35) * 3, l: .1, h: 80 } : { ...ST, hfx: 62, hfy: -2, hnx: 50, hny: 4, l: .16, h: 78 }, k01(t < 112 ? 66 : 120, t < 112 ? 74 : 130)); p.hd = (p.hd || 0) + Math.sin(t * .2) * .03; } p.f = go > 0 ? 1 : got ? 5 : t < 112 && t > 66 && t % 12 < 6 ? 1 : 4; p.op = got && !go ? 1 : 0;
    if (!got && L[2] > .1) rollAt(g, L[0] - 42 * L[2], L[1] - 8, -.06, 2.1 * L[2]); g.globalAlpha = .3; el(g, '#1a1420', X, 694, 100, 11); g.globalAlpha = 1; const A = figBig(g, a.L, p, cl, X, 690, 2.55, go > 0 ? -1 : 1), J = A([0, 0])[2], m = A([(J.wN[0] + J.wF[0]) / 2, (J.wN[1] + J.wF[1]) / 2]); if (got) { const e = go > 0 ? A(J.wF) : [m[0] + 6, m[1] - 34]; rollAt(g, e[0], e[1], go > 0 ? .2 : -.12 + Math.sin(t * .5) * .05, 2.2); if (t < 156) for (let i = 0; i < 9; i++) { const an = i * .698 + t * .03, r = 120 + (t - 142) * 6; g.globalAlpha = .8 * (1 - k01(142, 156)); g.strokeStyle = '#ffd23f'; g.lineWidth = 6; g.beginPath(); g.moveTo(e[0] + Math.cos(an) * r, e[1] + Math.sin(an) * r * .7); g.lineTo(e[0] + Math.cos(an) * (r + 46), e[1] + Math.sin(an) * (r + 46) * .7); g.stroke(); } g.globalAlpha = 1; }
  } else { // back out the door, straight down the lens
    const u = k01(172, 224), e = u * u, z = 1.05 - u * .05; g.save(); g.translate(640, 60); g.scale(z, z); g.translate(-640, -18); g.drawImage(shopO, 0, 0); g.restore(); const k = 1.5 + e * 3.1, X = 600 + e * 170, Y = 560 + u * 90 + e * 330; for (let i = 0; i < 22; i++) { const an = i * .2856 + .1, r = 330 + (i * 53 + t * 24) % 260; g.globalAlpha = .55 * u; g.strokeStyle = i % 3 ? '#ffffff' : '#ffd23f'; g.lineWidth = 5; g.beginPath(); g.moveTo(640 + Math.cos(an) * r, 380 + Math.sin(an) * r * .7); g.lineTo(640 + Math.cos(an) * (r + 190), 380 + Math.sin(an) * (r + 190) * .7); g.stroke(); } g.globalAlpha = 1;
    const p = runPose(t, .5); p.f = 1; p.hfx = 34; p.hfy = -52; g.globalAlpha = .3; el(g, '#1a1420', X, Y, 46 * k, 5 * k); g.globalAlpha = 1; const A = figBig(g, a.L, p, cl, X, Y, k, 1), h = A(A([0, 0])[2].wF); rollAt(g, h[0] + 8 * k, h[1] - 6 * k, -.35 + Math.sin(t * .5) * .08, .9 * k); }
  g.restore(); if (c.say && c.say.t <= (c.say.m || 30)) speech(g, c.say.s, c.say.x, c.say.y, 34, clamp(c.say.t / 6, 0, 1), c.say.x);
  const o = t < 8 ? 1 - t / 8 : t > 50 && t < 62 ? 1 - Math.abs(t - 56) / 6 : t > 164 && t < 178 ? 1 - Math.abs(t - 171) / 7 : t > SHOP - 10 ? (t - SHOP + 10) / 10 : 0; if (o > 0) { g.globalAlpha = clamp(o, 0, 1); g.fillStyle = '#05040a'; g.fillRect(0, 0, 1280, 720); g.globalAlpha = 1; } return true;
}
// ---------- Arbess's rage art: the lights go out, the bush comes up, and the captain is already walking towards you ----------
const DRILL = [[132, 'LEFT!', 'mp0', 'mp'], [142, 'LEFT!', 'clp0', 'clp1'], [153, 'RIGHT!', 'hp0', 'hp'], [163, 'RIGHT!', 'gt0', 'gt'], [174, 'LEFT!', 'hk0', 'hk'], [184, 'LEFT!', 'mp0', 'mp'], [195, 'RIGHT!', 'chp0', 'chp'], [205, 'RIGHT!', 'hp0', 'hp']], BUSHK = [[0, 'hp'], [14, 'call'], [320, 'call']];
function bushcap() {
  const c = G.cine, { a, d } = c, t = ++c.t, dir = a.face; if (c.say) c.say.t++; if (t < 24) d.x += (clamp(a.x + dir * 90, 60, STAGE_W - 60) - d.x) * .2;
  if (t === 2) Snd.play('lever'); if (t === 18) Snd.play('steam'); if (t === 28) c.say = { s: 'Uh... where are we?', x: 860, y: 190, t: 0, m: 28 }; if (t === 52) { Snd.play('crack'); Snd.play('crunch'); } if (t > 56 && t < 98 && t % 14 === 0) Snd.play('land');
  if (t === 100) { c.say = { s: 'CAPTAIN ARBESS', big: 1, t: 0, m: 24, y: 556, z: 108 }; Snd.play('slam'); Snd.play('gong'); G.shake = 6; } if (t === 114) { Snd.play('VA'); } if (t === 126) { c.say = null; Snd.play('whiffH'); }
  const h = DRILL.find(q => q[0] === t); if (h) { crack(c, 20, 1, 0, 110); parts = []; Snd.play(t % 2 ? 'hitH' : 'slam'); G.shake = 9; c.hitT = t; if (!c.say || c.say.s !== h[1]) { c.say = { s: h[1], big: 1, t: 0, m: 19, y: 560, z: 118 }; Snd.say(h[1].slice(0, -1).toLowerCase()); } if (t % 3 === 0) Snd.play('o' + d.C.v); } if (DRILL.some(q => q[0] === t + 4)) Snd.play('whiffH');
  if (t === 218) { c.say = { s: 'About... face.', x: 470, y: 186, t: 0, m: 18 }; Snd.play('charge'); } if (t === 240) { crack(c, 214, 2, 0, 110); parts = []; G.shake = 22; G.white = 5; G.hitstop = 14; c.hitT = t; Snd.play('bomb'); Snd.play('crash'); Snd.play('d' + d.C.v); c.say = { s: 'DISMISSED!', big: 1, t: 0, m: 30, y: 556, z: 130 }; Snd.say('Dismissed!', 1); }
  if (t === 272) { launch(c, 11.5, 5); if (G.cine) { boom(d.x, FLOOR - 100, a, 1.3); a.bub = { t: 'Right. Back to work', l: 80, m: 80 }; a.quipAt = tick; } } if (t >= 306 && G.cine) { a.set('idle'); G.cine = null; }
}
let bushC;
function paintBush() { // three layers: dawn and far gums, the middle trunks, and the ferns in front
  const mkL = f => { const [c, g] = mk(1400, 720); f(g, (q, x, y, w, h) => { g.fillStyle = q; g.fillRect(x, y, w, h); }); return c; }, H = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  const gum = (g, x, w, top, C, lean = 0) => { const P_ = o => [[x - w * .75 - o, 616], [x - w * .5 - o, 560], [x - w * .42 - o + lean * .4, 330], [x - w * .34 - o + lean, top], [x + w * .34 + o + lean, top], [x + w * .42 + o + lean * .4, 330], [x + w * .5 + o, 560], [x + w * .8 + o, 616]], poly = (q, p) => { g.fillStyle = q; g.beginPath(); p.forEach(v => g.lineTo(...v)); g.fill(); }; if (C[3]) poly(C[3], P_(4)); poly(C[0], P_(0)); g.save(); g.beginPath(); P_(0).forEach(v => g.lineTo(...v)); g.clip(); for (let i = 0; i < 16; i++) { const y = top + H(i, x) * (600 - top), h = 30 + H(i, x + 1) * 90; g.fillStyle = i % 2 ? C[1] : C[2]; g.beginPath(); g.ellipse(x + (H(i, x + 2) - .5) * w + lean * (1 - (y - top) / 600), y, w * .16, h, .04, 0, 7); g.fill(); } g.fillStyle = C[1]; g.globalAlpha = .7; g.fillRect(x + w * .16 + lean * .5, top, w * .14, 620 - top); g.restore(); };
  const leaves = (g, x, y, r, C, n) => { for (let i = 0; i < n; i++) { const a = H(i, x) * 6.28, k = Math.sqrt(H(i, y)) * r; g.fillStyle = C[i % C.length]; g.beginPath(); g.ellipse(x + Math.cos(a) * k * 1.5, y + Math.sin(a) * k * .7, 30 + H(i, 3) * 26, 10 + H(i, 4) * 10, H(i, 5) * 1.2 - .6, 0, 7); g.fill(); } };
  const fern = (g, x, y, k, C) => { for (let i = 0; i < 9; i++) { const a = -2.9 + i * .33, l = (70 + H(i, x) * 50) * k; g.strokeStyle = INK; g.lineWidth = 9 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .6, y + Math.sin(a) * l, x + Math.cos(a) * l * 1.2, y + Math.sin(a) * l * .7); g.stroke(); } for (let i = 0; i < 9; i++) { const a = -2.9 + i * .33, l = (70 + H(i, x) * 50) * k; for (let j = 1; j < 9; j++) { const u = j / 9, px = x + 2 * (1 - u) * u * Math.cos(a) * l * .6 + u * u * Math.cos(a) * l * 1.2, py = y + 2 * (1 - u) * u * Math.sin(a) * l + u * u * Math.sin(a) * l * .7; g.fillStyle = C[(i + j) % 3]; g.beginPath(); g.ellipse(px, py, 15 * k * (1.1 - u * .7), 5 * k, a + 1.1, 0, 7); g.fill(); g.beginPath(); g.ellipse(px, py, 15 * k * (1.1 - u * .7), 5 * k, a - 1.1, 0, 7); g.fill(); } } };
  const far = mkL((g, B) => { const s = g.createLinearGradient(0, 0, 0, 620); s.addColorStop(0, '#7fa08c'); s.addColorStop(.5, '#d8d9a8'); s.addColorStop(1, '#a8b88a'); g.fillStyle = s; g.fillRect(0, 0, 1400, 720); const v = g.createRadialGradient(640, 250, 10, 640, 250, 520); v.addColorStop(0, '#fff8d0'); v.addColorStop(1, '#fff8d000'); g.fillStyle = v; g.fillRect(0, 0, 1400, 720); for (let i = 0; i < 20; i++) gum(g, 30 + i * 72 + H(i, 1) * 30, 16 + H(i, 2) * 14, -20, [['#a3b494', '#afbf9f', '#97a988'], ['#8fa383', '#9db090', '#849a79']][i % 2], (H(i, 3) - .5) * 60); for (let i = 0; i < 14; i++) leaves(g, i * 110, 50 + H(i, 6) * 60, 90, ['#8aa37c', '#7b966e', '#9ab18a'], 14); B('#8f9f6a', 0, 560, 1400, 160); for (let i = 0; i < 24; i++) leaves(g, i * 62, 556, 40, ['#7d9160', '#8c9f6c', '#6f8355'], 5); });
  const mid = mkL((g, B) => { for (const [x, w, l] of [[70, 62, 30], [330, 48, -26], [1010, 54, 22], [1290, 74, -34]]) { gum(g, x, w, -20, ['#c9bda6', '#e6dcc6', '#9a8870', '#2b2a24'], l); } for (let i = 0; i < 9; i++) leaves(g, i * 180 - 20, 14 + H(i, 9) * 34, 110, ['#3f6142', '#50764f', '#2f4d36'], 20); const s = g.createLinearGradient(0, 586, 0, 720); s.addColorStop(0, '#6a5b3c'); s.addColorStop(1, '#4a3d2a'); g.fillStyle = s; g.fillRect(0, 592, 1400, 128); B('#3a3022', 0, 590, 1400, 4); for (let i = 0; i < 240; i++) { g.save(); g.translate(H(i, 11) * 1400, 600 + H(i, 12) * 118); g.rotate(H(i, 13) * 6); g.fillStyle = ['#8a6a3c', '#a3824a', '#5f4c2e', '#6f7a44', '#b0663a'][i % 5]; g.beginPath(); g.ellipse(0, 0, 10, 3, 0, 0, 7); g.fill(); g.restore(); } for (const x of [180, 470, 830, 1150]) fern(g, x, 606, .7, ['#4f7a48', '#62904f', '#3d6340']); g.fillStyle = INK; g.beginPath(); g.ellipse(930, 612, 120, 24, 0, 0, 7); g.fill(); g.fillStyle = '#7a6448'; g.beginPath(); g.ellipse(930, 610, 115, 19, 0, 0, 7); g.fill(); g.fillStyle = '#94795a'; g.beginPath(); g.ellipse(930, 605, 110, 9, 0, 0, 7); g.fill(); });
  const near = mkL(g => { for (const [x, k] of [[20, 1.9], [210, 1.2], [1130, 1.3], [1330, 2]]) fern(g, x, 740, k, ['#2f5138', '#3f6a44', '#254230']); gum(g, -30, 130, -20, ['#4a4636', '#5d5844', '#363226', INK], 20); gum(g, 1420, 130, -20, ['#4a4636', '#5d5844', '#363226', INK], -20); }); return [far, mid, near];
}
function drawBush(g, ox, oy) {
  const c = G.cine, t = c.t, { a, d } = c, over = t >= 256 ? clamp((276 - t) / 14, 0, 1) : 1; if (over <= 0) return false; g.globalAlpha = t < 12 ? .8 + t / 60 : over; g.fillStyle = '#05040a'; g.fillRect(0, 0, 1280, 720); g.globalAlpha = 1; if (t < 14 || t >= 262) return true; bushC = bushC || paintBush(); const k = 2.5, Y = 664, hit = c.hitT ? clamp(1 - (t - c.hitT) / 9, 0, 1) : 0, last = t >= 216, k01 = (p, q) => clamp((t - p) / (q - p), 0, 1);
  g.save(); g.beginPath(); g.rect(0, 0, 1280, 720); g.clip(); g.translate(ox * 2, oy * 2); const pan = Math.sin(t * .012) * 24, z = t < 126 ? 1 + t * .0006 : 1.07; g.translate(640, 420); g.scale(z, z); g.translate(-640, -420); g.globalAlpha = k01(14, 26); g.drawImage(bushC[0], -60 + pan * .3, 0); g.globalAlpha = k01(14, 26) * .5; g.fillStyle = '#fff6c8'; for (let i = 0; i < 6; i++) { const x = 360 + i * 110 + Math.sin(t * .01 + i) * 12; g.globalAlpha = k01(14, 26) * (.1 + .05 * Math.sin(t * .03 + i * 2)); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 46, 0); g.lineTo(x - 90, 620); g.lineTo(x - 210, 620); g.fill(); } g.globalAlpha = k01(14, 26); g.drawImage(bushC[1], -60 + pan * .6, 0); g.globalAlpha = 1;
  const L = LOOK.arbarmy, walk = k01(54, 98), Xa = t < 98 ? 90 + walk * 410 : t < 126 ? 500 : t < 132 ? 500 + (t - 126) * 15 : 590, Xd = 850, ka = t < 98 ? 1.75 + walk * .75 : k, Ya = t < 98 ? 612 + walk * 52 : Y;
  { const p = hurtPose(d, t, c.hitT); if (!c.hitT) { p.f = t > 52 ? 2 : 0; p.hd += Math.sin(t * .1) * (t < 54 ? .16 : .03); if (t > 104) { p.hfx = 26; p.hfy = -6; p.hnx = 12; p.hny = -2; p.op = 1; p.x += Math.sin(t * 1.3); } } if (t > 240) p.h = Math.max(42, p.h - (t - 240) * 1.8); p.x -= hit * 8; g.globalAlpha = .35; el(g, '#1a1a10', Xd, Y + 2, 92, 10); g.globalAlpha = 1; figBig(g, d.L, p, { ...d.cloth, d: d.worn }, Xd, Y, k, -1, 0); }
  if (t > 54) { let p; if (t < 98) { const u = Math.sin(t * .24); p = P({ h: 82 - Math.abs(u) * 2, l: .02, hf: [18 + u * 12, 44], hn: [-6 - u * 12, 46], ff: [u * 30, u > 0 ? -5 : 0], fn: [-u * 30, u < 0 ? -5 : 0], f: 0 }); } else if (t < 126) { p = lerpPose(PO.sal, PO.sal, 0); p.f = t > 112 ? 1 : 0; } else if (last) p = t < 236 ? lerpPose(PO.pre, PO.hk0, k01(218, 230)) : lerpPose(PO.hk0, PO.hk, k01(236, 240)); else { const n = DRILL.find(q => q[0] >= t - 4) || DRILL[7], u = t - n[0]; p = lerpPose(PO[n[2]], PO[n[3]], u < 0 ? clamp(1 + u / 4, 0, 1) : 1); } if (t > 126) p.f = 1;
    g.globalAlpha = .35; el(g, '#1a1a10', Xa, Ya + 2, 36 * ka, 4 * ka); g.globalAlpha = 1; if (t < 92) { figBig(NOG, a.L === L ? L : L, p, { ...a.cloth, d: 0 }, Xa, Ya, ka, 1); g.drawImage(clC, 0, 0, 1280, 720); g.globalAlpha = .88 * (1 - k01(66, 92)); g.drawImage(sil('#141a12'), 0, 0, 1280, 720); g.globalAlpha = 1; } else figBig(g, L, p, { ...a.cloth, d: 0 }, Xa, Ya, ka, 1); }
  if (hit > .1) boomStar(g, Xd - 54, last ? 350 : 380, (80 * hit + 30) * (last ? 2 : 1), c.hitT); g.drawImage(bushC[2], -60 + pan * 1.6, 0);
  for (let i = 0; i < 16; i++) { const p = (t * (.004 + i % 4 * .0016) + i * .071) % 1, x = (i * 197 + t * (1.2 + i % 3) + Math.sin(t * .04 + i) * 30) % 1400 - 60; g.save(); g.translate(x, p * 760 - 20); g.rotate(t * .05 + i); g.fillStyle = ['#8a9a4a', '#a3824a', '#6f8a4a'][i % 3]; g.beginPath(); g.ellipse(0, 0, 11, 3.4, 0, 0, 7); g.fill(); g.restore(); }
  for (let i = 0; i < 5; i++) { const x = ((i * 330 + t * .7) % 1700) - 220; g.globalAlpha = .13; el(g, '#f4f6e4', x, 560 + i % 2 * 50, 240, 34); } g.globalAlpha = 1; bigSay(g, c, 176); g.restore(); return true;
}
// ---------- Ricky's rage art: an old courtyard, paper lanterns, and a master who would rather finish his tea ----------
Object.assign(PO, { wc0: P({ h: 79, l: -.04, hn: [-10, 44], hf: [-4, 46], ff: [12, 0], fn: [-12, 0], f: 0 }), wcg: P({ h: 74, l: -.03, hn: [47, -3], hf: [25, 9], ff: [18, 0], fn: [-16, 0], f: 0 }), wca: P({ x: 8, h: 74, l: .05, hn: [72, -4], hf: [20, 8], ff: [30, 0], fn: [-22, 0], f: 1 }), wcb: P({ x: 8, h: 74, l: .05, hn: [18, 8], hf: [72, -4], ff: [30, 0], fn: [-22, 0], f: 1 }), wcp: P({ x: 12, h: 72, l: .1, hn: [70, 8], hf: [66, -14], ff: [34, 0], fn: [-26, 0], f: 1 }), wce: P({ x: 22, h: 74, l: .14, hn: [26, -14], hf: [10, 14], ff: [34, 0], fn: [-24, 0], f: 1 }), wck: P({ x: 2, h: 76, l: -.1, hn: [40, -2], hf: [22, 10], ff: [-6, 0], fn: [66, -24], f: 1 }), wco: P({ x: 14, h: 73, l: .06, hn: [57, -2], hf: [4, 20], ff: [30, 0], fn: [-24, 0], f: 0 }), wcx: P({ x: 26, h: 70, l: .2, hn: [78, -2], hf: [-14, 24], ff: [44, 0], fn: [-36, 0], f: 1 }) });
const WCH = [[126, 'wcp'], [138, 'wce'], [150, 'wck'], [164, 'wca'], [170, 'wcb'], [176, 'wca'], [182, 'wcb'], [188, 'wca']], CHUNK = [[0, 'hp'], [14, 'wcg'], [320, 'wcg']];
function chun() {
  const c = G.cine, { a, d } = c, t = ++c.t, dir = a.face; if (c.say) c.say.t++; if (t < 24) d.x += (clamp(a.x + dir * 90, 60, STAGE_W - 60) - d.x) * .2;
  if (t === 2) Snd.play('gong'); if (t === 24) c.say = { s: 'Where did the stage go?', x: 860, y: 190, t: 0, m: 26 }; if (t === 52) c.say = { s: 'Shh. My tea was still warm.', x: 450, y: 190, t: 0, m: 30 }; if (t === 84) { c.say = { s: 'MASTER RICKY', big: 1, t: 0, m: 34, y: 556, z: 118 }; Snd.play('gong'); Snd.play('slam'); G.shake = 5; } if (t === 90) Snd.play('whiffH'); if (t === 100) { Snd.play('whiffL'); Snd.play('vR'); }
  const h = WCH.find(q => q[0] === t); if (h) { crack(c, 20, t < 160 ? 1 : t % 2, 0, 110); parts = []; Snd.play(t < 160 ? 'slam' : t % 4 ? 'hitM' : 'hitH'); if (t >= 160) G.hitstop = 2; G.shake = t < 160 ? 9 : 5; c.hitT = t; if (t % 3 === 0) Snd.play('o' + d.C.v); } if (WCH.some(q => q[0] === t + 4)) Snd.play('whiffH'); if (t > 190 && t < 204 && t % 3 === 0) { Snd.play('hitL'); G.shake = 4; c.hitT = t; }
  if (t === 212) { c.say = { s: 'One inch.', x: 500, y: 190, t: 0, m: 22 }; Snd.play('charge'); } if (t === 240) { crack(c, 214, 2, 0, 110); parts = []; G.shake = 22; G.white = 5; G.hitstop = 14; c.hitT = t; Snd.play('bomb'); Snd.play('thunder'); Snd.play('VR'); Snd.play('d' + d.C.v); c.say = { s: 'OLD SCHOOL!', big: 1, t: 0, m: 30, y: 556, z: 120 }; Snd.say('Old school!', 1); }
  if (t === 272) { launch(c, 11.5, 5); if (G.cine) { boom(d.x, FLOOR - 100, a, 1.3); a.bub = { t: "Tea's still warm", l: 80, m: 80 }; a.quipAt = tick; } } if (t >= 306 && G.cine) { a.set('idle'); G.cine = null; }
}
let yardC; const lantern = (g, x, y, k, t) => { const s = Math.sin(t * .03 + x) * .07; g.save(); g.translate(x, y); g.rotate(s); ln(g, INK, 3, 0, -60 * k, 0, -24 * k); const v = g.createRadialGradient(0, 0, 4, 0, 0, 110 * k); v.addColorStop(0, 'rgba(255,170,70,.5)'); v.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = v; g.fillRect(-120 * k, -120 * k, 240 * k, 240 * k); RB(g, INK, -12 * k, -29 * k, 24 * k, 58 * k); el(g, INK, 0, 0, 34 * k, 27 * k); el(g, '#b8241c', 0, 0, 31 * k, 24 * k); el(g, '#e8472a', 0, 0, 20 * k, 23 * k); el(g, '#ff9a4a', 0, 0, 9 * k, 21 * k); RB(g, '#d9a63a', -11 * k, -28 * k, 22 * k, 6 * k); RB(g, '#d9a63a', -11 * k, 22 * k, 22 * k, 6 * k); for (const q of [-5, 0, 5]) ln(g, '#d9a63a', 2, q * k, 29 * k, (q + s * 40) * k, 52 * k); g.restore(); };
function paintYard() { // dusk over a kung fu hall: tiled roof, lattice doors, brick, a moon gate, a training post and a plum tree
  const [c, g] = mk(1400, 720), B = (q, x, y, w, h) => { g.fillStyle = q; g.fillRect(x, y, w, h); }, I = (q, x, y, w, h, o = 4) => { B(INK, x - o, y - o, w + o * 2, h + o * 2); B(q, x, y, w, h); }, poly = (q, p, w = 0) => { g.beginPath(); p.forEach(v => g.lineTo(...v)); g.closePath(); if (w) { g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = w; g.stroke(); } g.fillStyle = q; g.fill(); };
  const s = g.createLinearGradient(0, 0, 0, 420); s.addColorStop(0, '#3b3458'); s.addColorStop(.55, '#c26a4a'); s.addColorStop(1, '#f0b46a'); g.fillStyle = s; g.fillRect(0, 0, 1400, 720); el(g, '#ffe6b0', 1120, 190, 64, 64); for (const [x, y, w] of [[1010, 236, 170], [1180, 150, 130], [90, 120, 150]]) { g.globalAlpha = .4; el(g, '#f7cfa0', x, y, w, 9); g.globalAlpha = 1; } poly('#8a5a5c', [[820, 420], [900, 300], [960, 340], [1060, 250], [1150, 330], [1240, 280], [1400, 380], [1400, 460], [820, 460]]);
  // side wall with a round gate
  I('#8f8a82', 880, 330, 560, 272, 4); for (let y = 336; y < 600; y += 17) for (let x = 880 + (y / 17 | 0) % 2 * 20; x < 1400; x += 40) { B(['#a29c92', '#99938a', '#aba59b'][(x * 3 + y) % 3 | 0], x, y, 37, 14); } for (let x = 870; x < 1400; x += 26) { el(g, INK, x + 13, 328, 15, 11); el(g, '#4f5a5c', x + 13, 326, 12, 8); } B(INK, 866, 312, 540, 12); B('#5f6c6e', 866, 314, 540, 7);
  el(g, INK, 1160, 490, 118, 118); el(g, '#c9c2b4', 1160, 490, 111, 111); el(g, INK, 1160, 490, 97, 97); g.save(); g.beginPath(); g.arc(1160, 490, 93, 0, 7); g.clip(); const q = g.createLinearGradient(0, 390, 0, 600); q.addColorStop(0, '#f0b46a'); q.addColorStop(1, '#8a6a58'); g.fillStyle = q; g.fillRect(1060, 390, 210, 220); for (let i = 0; i < 7; i++) { ln(g, '#3f5a44', 8, 1080 + i * 27, 600, 1084 + i * 26, 390); for (let j = 0; j < 4; j++) { el(g, '#557a56', 1092 + i * 27, 420 + j * 42 + i % 2 * 16, 16, 4, .5); } } g.restore(); B('#8f8a82', 1040, 596, 240, 8);
  // the hall
  I('#5a2420', 120, 236, 720, 366, 5); for (const x of [132, 320, 620, 806]) { I('#8f2a22', x, 236, 24, 366, 3); B('#c4473a', x, 236, 7, 366); } for (const x of [166, 354, 486, 654]) { const w = x === 354 || x === 486 ? 122 : 142; I('#3a1c16', x, 300, w, 300, 3); B('#f4cf8a', x + 8, 308, w - 16, 176); for (let i = 1; i < 6; i++) { B('#5a2a1e', x + 8 + i * (w - 16) / 6 - 2, 308, 4, 176); } for (let j = 1; j < 7; j++) B('#5a2a1e', x + 8, 308 + j * 25 - 2, w - 16, 4); I('#6f3026', x + 8, 496, w - 16, 94, 2); B('#8f4434', x + 16, 504, w - 32, 78); }
  I('#1d1a1c', 372, 232, 216, 56, 4); B('#d9a63a', 372, 232, 216, 4); B('#d9a63a', 372, 284, 216, 4); g.font = '900 42px "Noto Serif CJK SC", "Songti SC", SimSun, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f0c75a'; g.fillText('武 館', 480, 262);
  poly('#3f4a4c', [[40, 236], [150, 120], [810, 120], [920, 236], [960, 214], [940, 246], [20, 246], [0, 214]], 9); for (let i = 0; i < 34; i++) { const x = 64 + i * 25.4, u = (x - 480) / 440; g.strokeStyle = i % 2 ? '#566466' : '#33403f'; g.lineWidth = 9; g.beginPath(); g.moveTo(480 + u * 330, 124); g.lineTo(x, 232); g.stroke(); } B(INK, 140, 106, 680, 20); B('#6b7a7a', 144, 109, 672, 10); for (let i = 0; i < 34; i++) { el(g, INK, 64 + i * 25.4, 240, 12, 10); el(g, '#7a8a88', 64 + i * 25.4, 239, 9, 7); }
  // flagstones, plum tree, training post, tea table
  const f = g.createLinearGradient(0, 600, 0, 720); f.addColorStop(0, '#9a8c7c'); f.addColorStop(1, '#766a5e'); g.fillStyle = f; g.fillRect(0, 602, 1400, 118); B(INK, 0, 600, 1400, 4); for (const y of [622, 650, 686]) B('#6a5e52', 0, y, 1400, 2.5); for (let i = -6; i < 24; i++) { g.strokeStyle = '#6a5e52'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(700 + (i * 92 - 700) * .86, 604); g.lineTo(i * 92, 720); g.stroke(); }
  for (const [w, k] of [[26, INK], [18, '#3a2a26']]) { g.strokeStyle = k; g.lineCap = g.lineJoin = 'round'; g.lineWidth = w; g.beginPath(); g.moveTo(40, 612); g.lineTo(56, 500); g.lineTo(34, 400); g.lineTo(80, 300); g.stroke(); g.lineWidth = w * .5; g.beginPath(); g.moveTo(52, 470); g.lineTo(140, 400); g.lineTo(196, 410); g.moveTo(40, 410); g.lineTo(-20, 340); g.moveTo(66, 330); g.lineTo(150, 268); g.lineTo(210, 282); g.stroke(); } for (let i = 0; i < 70; i++) { const v = Math.sin(i * 78.2) * 437.5, u = v - Math.floor(v), w = Math.sin(i * 12.9) * 43758.5, z = w - Math.floor(w), x = -10 + u * 230, y = 250 + z * 180; el(g, INK, x, y, 9, 8); el(g, ['#f7b8c4', '#ef8ea4', '#ffdbe0'][i % 3], x, y, 7, 6.4); }
  I('#8a5a34', 950, 372, 36, 232, 4); B('#b57e4a', 950, 372, 12, 232); for (const [y, l, r] of [[420, 52, 1], [444, 52, -1], [498, 40, 1]]) { ln(g, INK, 16, 968, y, 968 - l * 1.3, y - 8 * r); ln(g, '#c99058', 9, 968, y, 968 - l * 1.3, y - 8 * r); } ln(g, INK, 18, 966, 540, 926, 578); ln(g, '#a8723e', 11, 966, 540, 926, 578); return c;
}
function drawYard(g, ox, oy) {
  const c = G.cine, t = c.t, { a, d } = c, over = t >= 256 ? clamp((276 - t) / 14, 0, 1) : 1; if (over <= 0) return false; g.globalAlpha = t < 12 ? .8 + t / 60 : over; g.fillStyle = '#05040a'; g.fillRect(0, 0, 1280, 720); g.globalAlpha = 1; if (t < 14 || t >= 262) return true; yardC = yardC || paintYard(); const k = 2.5, Y = 664, hit = c.hitT ? clamp(1 - (t - c.hitT) / 9, 0, 1) : 0, k01 = (p, q) => clamp((t - p) / (q - p), 0, 1), inch = t >= 206 && t < 240, L = LOOK.rickychun;
  g.save(); g.beginPath(); g.rect(0, 0, 1280, 720); g.clip(); g.translate(ox * 2, oy * 2); const z = inch ? 1.07 + k01(206, 236) * .22 : t < 126 ? 1 + t * .0006 : 1.07; g.translate(700, 400); g.scale(z, z); g.translate(-700, -400); g.globalAlpha = k01(14, 26); g.drawImage(yardC, -50 + Math.sin(t * .012) * 14, 0); for (const [x, y, q] of [[250, 262, .9], [660, 262, .9], [1030, 318, .7]]) lantern(g, x, y, q, t); g.globalAlpha = 1;
  const Xa = t < 100 ? 430 : t < 126 ? 430 + k01(100, 122) * 130 : t > 212 && t < 240 ? 590 - k01(206, 214) * 6 : 590, Xd = 850 - (t > 120 ? 20 : 0) + k01(200, 214) * 34;
  { const p = c.hitT && t >= 160 ? lerpPose(PO.hh, PO.dz, clamp((t - c.hitT - 6) / 12, 0, .45)) : hurtPose(d, t, c.hitT); if (!c.hitT) { p.f = t > 84 ? 2 : 0; p.hd += Math.sin(t * .1) * (t < 54 ? .14 : .03); } p.x -= hit * 7; if (t > 240) { p.x -= Math.min(40, (t - 240) * 4); p.h = Math.max(48, p.h - (t - 240) * 1.2); } g.globalAlpha = .35; el(g, '#1a1016', Xd, Y + 2, 92, 10); g.globalAlpha = 1; figBig(g, d.L, p, { ...d.cloth, d: d.worn }, Xd, Y, k, -1, 0); }
  { let p; if (t < 84) { p = lerpPose(PO.wc0, PO.wc0, 0); p.h += Math.sin(t * .07) * .7; p.f = t > 52 && t % 10 < 5 && t < 80 ? 1 : 0; } else if (t < 124) { p = lerpPose(PO.wc0, PO.wcg, snap(k01(90, 98))); if (t > 100 && t < 122) { const u = Math.sin(t * .55) * 3; p.ffx += u; p.fnx += u; } } else if (inch) p = lerpPose(PO.wcg, PO.wco, k01(206, 216)); else if (t >= 240) p = lerpPose(PO.wco, PO.wcx, k01(240, 243)); else if (t > 188) p = PO[(t >> 1) % 2 ? 'wca' : 'wcb']; else { const n = WCH.find(q => q[0] >= t - 4) || WCH[7], u = t - n[0]; p = lerpPose(PO.wcg, PO[n[1]], u < 0 ? clamp(1 + u / (t < 160 ? 4 : 3), 0, 1) : 1); }
    g.globalAlpha = .35; el(g, '#1a1016', Xa, Y + 2, 92, 10); g.globalAlpha = 1; const A = figBig(g, L, p, { ...a.cloth, d: 0, sw: 0 }, Xa, Y, k, 1), J = A([0, 0])[2];
    if (t >= 162 && t < 206) for (let i = 0; i < 9; i++) { const y = 352 + Math.sin(i * 2.4 + t * 1.9) * 54, x = 690 + ((i * 37 + t * 31) % 110); g.globalAlpha = .5; el(g, INK, x, y, 23, 19); el(g, '#f3c9a4', x, y, 19, 15); RB(g, '#ffffff', x - 96, y - 3, 74, 5); } g.globalAlpha = 1;
    if (inch) { const e = A(J.wN), q = k01(216, 238); for (let i = 0; i < 14; i++) { const an = i * .449 + t * .05, r = (1 - ((t * .05 + i * .07) % 1)) * 190 + 24; g.globalAlpha = .75 * q; g.fillStyle = i % 2 ? '#ffd23f' : '#ffffff'; g.fillRect(e[0] + Math.cos(an) * r, e[1] + Math.sin(an) * r, 7, 7); } g.globalAlpha = 1; } }
  if (hit > .1) boomStar(g, t >= 240 ? 800 : 770, 366 + (t >= 162 && t < 206 ? Math.sin(t * 2.3) * 44 : 0), (80 * hit + 30) * (t >= 240 ? 2.1 : t >= 162 ? .7 : 1), c.hitT);
  if (t >= 240 && t < 256) { const u = (t - 240) / 16; g.strokeStyle = '#ffffff'; for (const [R0, w] of [[560, 20], [320, 12]]) { g.globalAlpha = 1 - u; g.lineWidth = w * (1 - u) + 1; g.beginPath(); g.ellipse(790, 366, R0 * u, R0 * u * .72, 0, 0, 7); g.stroke(); } g.globalAlpha = 1; }
  for (let i = 0; i < 18; i++) { const p = (t * (.004 + i % 4 * .0013) + i * .0571) % 1; g.save(); g.translate((i * 197 + t * (1.5 + i % 3) + (t >= 240 ? (t - 240) * 30 : 0)) % 1400 - 60, p * 760 - 20); g.rotate(t * .05 + i); g.fillStyle = i % 2 ? '#f7b8c4' : '#ef8ea4'; g.beginPath(); g.ellipse(0, 0, 8, 4.4, 0, 0, 7); g.fill(); g.restore(); }
  { const v = g.createRadialGradient(640, 380, 340, 640, 380, 820); v.addColorStop(0, 'rgba(40,14,10,0)'); v.addColorStop(1, `rgba(30,8,10,${inch ? .85 : .5})`); g.fillStyle = v; g.fillRect(-60, -60, 1400, 840); } bigSay(g, c, 176); g.restore(); return true;
}
// ---------- the garage ----------
let garC; const CABLE = ['#ff8a2b', '#8d9099', '#1f2430', '#d92a2a', '#2a6cc0', '#2f9a55'];
function cable(g, c, w, p) { for (const [k, col] of [[w + 5, INK], [w, c], [w * .3, 'rgba(255,255,255,.45)']]) { g.beginPath(); g.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(p[i][0], p[i][1], i === p.length - 2 ? p[i + 1][0] : (p[i][0] + p[i + 1][0]) / 2, i === p.length - 2 ? p[i + 1][1] : (p[i][1] + p[i + 1][1]) / 2); g.strokeStyle = col; g.lineWidth = k; g.lineCap = g.lineJoin = 'round'; g.stroke(); } }
function paintGarage() {
  const [c, g] = mk(1280, 720), B = (q, x, y, w, h) => { g.fillStyle = q; g.fillRect(x, y, w, h); }, I = (q, x, y, w, h, o = 5) => { B(INK, x - o, y - o, w + o * 2, h + o * 2); B(q, x, y, w, h); };
  B('#c9beac', 0, 0, 1280, 720); for (let y = 0; y < 590; y += 34) for (let x = (y / 34 % 2) * -44; x < 1280; x += 88) { B(['#b98f74', '#c0977b', '#b2866b', '#bb9378'][(x * 7 + y * 3 + 9999) % 4 | 0], x + 2, y + 2, 84, 30); B('#cfa88c', x + 2, y + 2, 84, 4); }
  B('#8a6a56', 0, 584, 1280, 8); B('#a9a59f', 0, 592, 1280, 128); B('#b9b5ae', 0, 592, 1280, 14); for (const [x, y, w] of [[90, 640, 130], [420, 690, 180], [860, 650, 90], [1080, 700, 150]]) B('#98948e', x, y, w, 4); g.globalAlpha = .4; el(g, '#5f5a55', 180, 668, 90, 14); g.globalAlpha = 1;
  // left: roller door edge, wheelie bin, a bike on the wall
  B(INK, 0, 0, 96, 592); for (let y = 0; y < 592; y += 26) { B('#e6e2da', 0, y, 88, 22); B('#c3beb4', 0, y + 18, 88, 5); } B('#6b7078', 88, 0, 12, 592);
  // switchboard, its door hanging open, the big red main switch
  I('#8d959e', 176, 170, 168, 236, 6); I('#5f6772', 192, 186, 136, 204, 4); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { I(i % 3 === 2 ? '#e8ecf4' : '#2b303a', 200 + i * 21, 200 + r * 62, 15, 42, 2); B(r ? '#ffd23f' : '#3ddc84', 204 + i * 21, 208 + r * 62, 7, 9); } B(INK, 118, 160, 50, 256); B('#a4aab2', 122, 164, 42, 248); B('#c3c9d0', 122, 164, 10, 248); I('#ffd23f', 126, 250, 34, 30, 2); g.beginPath(); [[146, 254], [134, 268], [142, 268], [138, 278], [152, 263], [144, 263]].forEach(p => g.lineTo(...p)); g.closePath(); g.fillStyle = INK; g.fill();
  // inverter in the middle of the wall
  I('#54596b', 556, 86, 216, 170, 7); I('#eef2f7', 560, 80, 200, 164, 0); B('#ffffff', 560, 80, 200, 20); B('#cfd6df', 560, 226, 200, 18); I(INK, 610, 116, 100, 58, 3); for (let i = 0; i < 7; i++) B(INK, 578 + i * 25, 244, 16, 16); for (let i = 0; i < 9; i++) B('#b9c2cd', 580 + i * 19, 204, 10, 14);
  // battery tower
  I('#dfe5ec', 958, 214, 190, 384, 7); for (let i = 0; i < 6; i++) { B('#f7fafc', 962, 220 + i * 63, 182, 54); B('#c3cbd6', 962, 268 + i * 63, 182, 7); B(INK, 958, 276 + i * 63, 190, 3); I('#ffffff', 972, 230 + i * 63, 40, 28, 2); for (let k = 0; k < 4; k++) B('#8d959e', 976, 234 + i * 63 + k * 6, 24 + k % 2 * 8, 2); } I('#c3cbd6', 950, 190, 206, 26, 6);
  // shelf of leftovers and a proud little certificate
  I('#8a5a34', 1010, 118, 240, 14, 5); I('#d9a066', 1030, 62, 66, 50, 4); B('#b57e46', 1060, 62, 8, 50); I('#2f8a48', 1108, 78, 40, 34, 4); el(g, INK, 1194, 90, 27, 27); el(g, '#ff8a2b', 1194, 90, 22, 22); el(g, INK, 1194, 90, 12, 12); el(g, '#b98f74', 1194, 90, 8, 8); I('#ffffff', 420, 96, 92, 66, 5); B('#ffd23f', 428, 104, 76, 5); for (let i = 0; i < 4; i++) B('#a4aab2', 436, 118 + i * 9, 60 - i * 8, 4); el(g, '#d92a2a', 492, 148, 8, 8);
  I('#14243f', 122, 452, 214, 86, 6); B('#ffb02e', 122, 526, 214, 12); wordmark(g, 229, 480, 38, '#ffffff'); g.font = `17px ${FONT}`; g.fillStyle = '#ffd23f'; g.fillText('ON THE JOB', 229, 511);
  // ladder, toolbox, offcuts
  for (const [w, q] of [[13, INK], [7, '#ffb02e']]) { ln(g, q, w, 1216, 260, 1180, 640); ln(g, q, w, 1240, 260, 1276, 640); } for (let i = 0; i < 5; i++) { ln(g, INK, 12, 1208 - i * 7, 320 + i * 66, 1248 + i * 6, 320 + i * 66); ln(g, '#ffd98a', 6, 1208 - i * 7, 320 + i * 66, 1248 + i * 6, 320 + i * 66); } I('#d92a2a', 236, 622, 150, 58, 6); B('#ff6a5c', 236, 622, 150, 10); B(INK, 286, 598, 50, 9); B(INK, 286, 598, 8, 24); B(INK, 328, 598, 8, 24); B('#ffd23f', 300, 644, 24, 14);
  g.lineCap = 'round'; cable(g, '#8d9099', 13, [[344, 230], [450, 224], [470, 300], [560, 250]]); cable(g, '#ff8a2b', 14, [[772, 180], [880, 150], [930, 160], [990, 190]]); return c;
}
function speech(g, s, x, y, size, k, tx) { g.save(); g.font = `700 ${size}px Barlow, sans-serif`; const w = g.measureText(s).width + 44, h = size + 26, L = x - w / 2, T = y - h / 2, R = x + w / 2, B = y + h / 2, q = 14; g.globalAlpha = clamp(k * 2, 0, 1); g.translate(x, y); g.scale(.6 + .4 * k, .6 + .4 * k); g.translate(-x, -y); g.beginPath(); g.moveTo(L + q, T); g.arcTo(R, T, R, B, q); g.arcTo(R, B, L, B, q); g.lineTo(tx + 14, B); g.lineTo(tx, B + 22); g.lineTo(tx - 14, B); g.arcTo(L, B, L, T, q); g.arcTo(L, T, R, T, q); g.closePath(); g.fillStyle = '#fff3e4'; g.strokeStyle = '#150b1c'; g.lineWidth = 6; g.lineJoin = 'round'; g.stroke(); g.fill(); g.fillStyle = '#150b1c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + 2); g.restore(); }
function figBig(g, L, p, cl, x, y, k, face, flash = 0) { clG.clearRect(0, 0, 512, 288); clG.save(); clG.translate(x / 2.5, y / 2.5); clG.scale(face * k / 2.5, k / 2.5); const J = drawFigure(clG, L, p, { ...cl, flip: face < 0, prop: null }); clG.restore(); pixelate(clC, clG, L, INK, flash); g.drawImage(clC, 0, 0, 1280, 720); return q => [x + face * q[0] * k, y + q[1] * k, J]; }
function drawGarage(g, ox, oy) { // returns true while it is covering the stage
  if (G.cine && !G.cine.beat && !(G.freeze > 0)) { if (G.cine.k === 'crew') return drawCrew(g, ox, oy); if (G.cine.k === 'banh' && G.cine.sh > 0) return drawShop(g, ox, oy); if (G.cine.k === 'fryer') return drawFryer(g, ox, oy); if (G.cine.k === 'plane') return drawPlane(g, ox, oy); if (G.cine.k === 'bush') return drawBush(g, ox, oy); if (G.cine.k === 'chun') return drawYard(g, ox, oy); if (G.cine.k === 'latte') return drawLatte(g, ox, oy); }
  const c = G.cine; if (!c || c.k !== 'install' || c.beat || G.freeze > 0) return false; const t = c.t, lit = t >= 36 && t < 206, black = t < 22 ? clamp((t - 8) / 14, 0, 1) : t < 206 ? 1 : clamp((226 - t) / 14, 0, 1); if (black <= 0) return false;
  g.globalAlpha = black; g.fillStyle = '#07040a'; g.fillRect(0, 0, 1280, 720); g.globalAlpha = 1; if (!lit) { if (t >= 206 && t < 216) return true; return black > .6; }
  garC = garC || paintGarage(); const { a, d } = c, z = c.zap || 0, on = z > 0 && tick % 22 < 5; g.save(); g.beginPath(); g.rect(0, 0, 1280, 720); g.clip(); g.translate(ox * 2, oy * 2); g.globalAlpha = clamp((t - 34) / 8, .35, 1); g.drawImage(garC, 0, 0);
  const pw = t >= 176; g.fillStyle = pw ? '#3ddc84' : t >= 108 ? '#ffb02e' : '#2b303a'; g.fillRect(613, 119, 94, 52); g.font = `22px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#10140a'; g.fillText(pw ? '10.0kW' : t >= 108 ? 'FAULT' : 'OFF', 660, 147); for (let i = 0; i < 6; i++) { g.fillStyle = pw && t > 178 + (5 - i) * 3 ? '#3ddc84' : i > 3 && t > 108 ? '#ffb02e' : '#59606c'; g.fillRect(1108, 238 + i * 63, 26, 12); }
  { const down = t >= 176; g.save(); g.translate(262, 372); g.fillStyle = INK; g.fillRect(-34, -14, 68, 26); g.fillStyle = '#3b3d45'; g.fillRect(-30, -10, 60, 18); g.rotate(down ? .9 : -.9); g.fillStyle = INK; g.fillRect(-8, -54, 16, 56); g.fillStyle = '#d92a2a'; g.fillRect(-5, -51, 10, 50); g.restore(); }
  const k = 2.5, X = 800, Y = 652, w = q => MX.sin(tick * .21 + q) * (z ? 5 : 2.4), tight = t < 64 ? 0 : t < 76 ? 1 : 2, vp = lerpPose(z > 0 ? PO.jolt : PO.stk, PO.stk, z > 0 ? .5 : 0); vp.hfx += w(0); vp.hfy += w(1); vp.hnx -= w(2); vp.hny += w(3); vp.ffx += w(4) * .6; vp.fnx -= w(5) * .6; vp.hd += w(6) * .02; vp.l += w(7) * .008; vp.f = t > 60 && Math.floor(t / 14) % 2 ? 1 : 2; const hn = c.d.hitAt, jab = clamp(1 - (t - hn) / 7, 0, 1); vp.x += jab * 6;
  const sag = i => MX.sin(tick * .13 + i * 1.7) * 6; // the mess behind him
  cable(g, CABLE[1], 11, [[586, 256], [560, 420 + sag(0)], [700, 560], [900, 520 + sag(1)], [960, 560]]); cable(g, CABLE[2], 9, [[612, 256], [620, 470], [760, 380 + sag(2)], [890, 300], [958, 330]]); cable(g, CABLE[4], 8, [[330, 330], [470, 470 + sag(3)], [640, 520], [820, 620], [960, 600]]); cable(g, CABLE[0], 13, [[640, 256], [700, 330 + sag(4)], [880, 420], [860, 300], [960, 260]]); cable(g, CABLE[5], 7, [[664, 256], [690, 420], [940, 470 + sag(5)], [900, 380], [958, 420]]);
  const P = figBig(g, d.L, vp, { ...d.cloth, d: d.worn }, X, Y, k, -1, on ? 0xfffff0b8 : 0), J = P([0, 0])[2], at = q => { const v = P(q); return [v[0], v[1]]; }, wF = at(J.wF), wN = at(J.wN), aF = at(J.aF), aN = at(J.aN), hc = at(J.hc), mid = [X - vp.x * k, Y - (vp.h + 28) * k];
  const loop = (p, rx, ry, c1, W, r = 0) => { for (const [lw, col] of [[W + 5, INK], [W, c1], [W * .3, 'rgba(255,255,255,.45)']]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.ellipse(p[0], p[1], rx, ry, r, -.25, Math.PI + .25); g.stroke(); } };
  cable(g, CABLE[0], 13, [[686, 256], [660, 150], [wF[0] - 20, wF[1] - 60], wF, [wF[0] - 66, wF[1] + 110], [mid[0] - 60, mid[1] - 10], [mid[0], mid[1] + 10]]); cable(g, CABLE[3], 9, [[720, 256], [800, 130], [wN[0], wN[1] - 50], wN, [980, 300], [990, 340]]); cable(g, CABLE[1], 11, [[560, 600], [aF[0] - 70, aF[1] + 10], aF, [aN[0] - 60, aN[1] - 60 + sag(6)], aN, [960, 540]]);
  loop([mid[0], mid[1] - 34], 74, 20, CABLE[0], 13, .12); loop([mid[0], mid[1] + 6], 70, 19, CABLE[2], 10, -.1); if (tight > 0) loop([mid[0] + 4, mid[1] + 46], 66, 18, CABLE[1], 12, .08); if (tight > 1) loop([mid[0], mid[1] - 64], 72, 17, CABLE[3], 9, -.14);
  for (const [i, p] of [wF, wN, [mid[0] - 40, mid[1] - 16], [mid[0] + 34, mid[1] + 14], aF, aN].entries()) if (i < 2 + tight * 2) { g.fillStyle = INK; g.fillRect(p[0] - 11, p[1] - 13, 22, 26); g.fillStyle = '#ffffff'; g.fillRect(p[0] - 7, p[1] - 9, 14, 18); g.fillStyle = INK; g.fillRect(p[0] - 3, p[1] - 4, 6, 8); g.fillStyle = '#ffffff'; g.fillRect(p[0] + 8, p[1] - 3, 16, 5); } // cable ties
  if (t >= 140) { g.save(); g.translate(hc[0], hc[1] + 18 * k * .55); g.rotate(-.08); g.fillStyle = INK; g.fillRect(-52, -17, 104, 34); g.fillStyle = '#3ddc84'; g.fillRect(-48, -13, 96, 26); g.fillStyle = '#ffd23f'; g.fillRect(-48, -4, 96, 8); g.restore(); } // the tape
  if (z > 0) for (let i = 0; i < 9; i++) { const q = [wF, wN, aF, aN, hc, mid][i % 6], e = [[660, 250], [958, 300], mid, [600, 260], [958, 480], hc][(i + (tick >> 2)) % 6]; zig(g, q[0], q[1], e[0], e[1], 7, 'rgba(88,200,255,.5)', (tick >> 1) + i * 5, 9); zig(g, q[0], q[1], e[0], e[1], 3, i % 2 ? '#ffffff' : '#ffe48a', (tick >> 1) + i * 5, 9); }
  // Dan at work: he turns to the board for the switches
  const board = (t >= 98 && t < 112) || t >= 152, dx = board ? 400 : t < 56 ? 470 : 520, D = c.gx = (c.gx ?? 420) + (dx - (c.gx ?? 420)) * (paused ? 0 : .16), dp = track2(t, INST), PD = figBig(g, a.L, dp, { ...a.cloth, d: a.worn }, D, 676, k, board && t < 190 ? -1 : 1), JD = PD([0, 0])[2], hw = PD(JD.wN), tool = t > 54 && t < 80 ? 'pliers' : t > 80 && t < 98 ? 'driver' : t > 112 && t < 130 ? 'conduit' : t > 130 && t < 148 ? 'tape' : null;
  if (tool) { g.save(); g.translate(hw[0], hw[1]); g.scale(k, k); g.rotate(tool === 'conduit' ? dp.pr : -.05); ITEMS[tool].d(g); g.restore(); }
  if (jab > 0 && t !== 176) { const x = mid[0] - 60, y = mid[1] - 40, R = 70 * jab + 20; for (const [q, col] of [[1, '#ff9a2e'], [.7, '#ffe27a'], [.4, '#ffffff']]) { g.beginPath(); for (let i = 0; i < 16; i++) { const an = i * Math.PI / 8 + t, rr = R * q * (i % 2 ? .4 : 1); g.lineTo(x + MX.cos(an) * rr, y + MX.sin(an) * rr); } g.closePath(); g.fillStyle = col; g.fill(); } }
  g.globalAlpha = 1; if (t < 84) { g.globalAlpha = clamp((84 - t) / 8, 0, 1); slab(g, 360, 598, 560, 48, 12, '#150b1ce0'); text(g, "MEANWHILE, ON A NUVOLT JOB...", 640, 623, 24, '#ffd23f', 'center', 5); g.globalAlpha = 1; }
  if (c.say) { const u = clamp(c.say.t / 6, 0, 1); if (c.say.big) { g.save(); g.translate(640, 330); g.rotate(-.05); const q = 2.2 - 1.2 * u; g.scale(q, q); bigWord(g, c.say.s, fit(c.say.s, 1120, 130), 1); g.restore(); } else if (c.say.t < 60) speech(g, c.say.s, clamp(D + 60, 300, 900), 226, 34, u, D + 10); }
  g.restore(); return true;
}
function songProps(g) {
  for (const f of F) if (f.id === 'song' && f.J) {
    const m = f.mv, fz = G.freeze > 0 && G.freezeBy === f ? FZ - G.freeze : 0, c = G.cine && G.cine.k === 'bike' && G.cine.a === f ? G.cine : null, X = p => f.x - G.cam + f.face * p[0] * .95, Y = p => FLOOR - f.y + p[1] * .95, { wN, wF } = f.J;
    if (m && m.beam && (fz ? fz > 14 : f.st === 'atk' && f.t < m.s + m.a + 10)) {
      const x = (X(wN) + X(wF)) / 2 + f.face * 10, y = (Y(wN) + Y(wF)) / 2, on = !fz && f.t >= m.s && f.t < m.s + m.a;
      if (on) { const p = clamp((f.t - m.s) / 4, 0, 1) * clamp((m.s + m.a - f.t) / 6, 0, 1), L = f.face * 760, h = (34 + MX.sin(tick * 1.1) * 5) * p; g.globalAlpha = .3; g.fillStyle = '#fff1a8'; g.beginPath(); g.moveTo(x - f.face * 170, -10); g.lineTo(x - f.face * 60, -10); g.lineTo(x + f.face * 8, y + 34); g.lineTo(x - f.face * 8, y - 34); g.fill(); for (const [al, k, col] of [[.45, 1.35, '#ff9a2e'], [.85, 1, '#ffd23f'], [1, .62, '#fff1a8'], [1, .3, '#ffffff']]) { g.globalAlpha = al; g.fillStyle = col; g.beginPath(); g.moveTo(x, y - h * k * .7); for (let i = 1; i <= 12; i++) g.lineTo(x + L * i / 12, y - h * k + MX.sin(i * 2.1 + tick * .9) * 4 * p); for (let i = 12; i >= 1; i--) g.lineTo(x + L * i / 12, y + h * k + MX.sin(i * 1.7 - tick * .8) * 4 * p); g.lineTo(x, y + h * k * .7); g.fill(); } g.globalAlpha = 1; }
      g.save(); g.translate(x, y); g.scale(f.face * 1.1, 1.1); panelArt(g); if (on || fz > 30) { g.globalAlpha = .5; el(g, '#fff1a8', 6, 0, 14, 44); } g.restore();
    }
    if (c && !c.beat && c.t < 110) { const big = c && c.t > 82; g.save(); if (big) { g.translate((X(wN) + X(wF)) / 2, (Y(wN) + Y(wF)) / 2 + 12); g.scale(f.face, 1); g.rotate(-.12); } else { g.translate(X(wN), Y(wN)); g.scale(f.face, 1); g.rotate(f.pose.pr); g.translate(40, 34); g.rotate(-.1); } bikeArt(g, tick * .4); g.restore(); }
    if (c && c.fly) { const b = c.fly; for (let i = 2; i >= 0; i--) { g.save(); g.globalAlpha = i ? .25 : 1; g.translate(b.x - G.cam - b.s * i * .8, FLOOR - b.y); g.scale(f.face, 1); g.rotate((b.t - i * .6) * .32); g.translate(0, 34); bikeArt(g, b.t); g.restore(); } }
  }
}
// charging: a tall flame of the fighter's own colour, three layers deep, flickering round them
function aura(g, f) {
  const u = clamp(f.t / 12, 0, 1), x = f.x - G.cam, full = f.meter >= METER, H1 = (172 + MX.sin(tick * .5) * 8 + (full ? 18 : 0)) * u;
  g.globalAlpha = .5 * u; el(g, f.C.col, x, FLOOR + 1, 84 + MX.sin(tick * .4) * 6, 10); for (const [k, al, col, sp] of [[1.5, .4, f.C.col, .23], [1.26, .62, f.C.col, .31], [1.04, .55, '#fff6d8', .39]]) {
    g.globalAlpha = al * u; g.fillStyle = col; g.beginPath(); g.moveTo(x - 46 * k, FLOOR + 4); const n = 9; for (let i = 0; i <= n; i++) { const a = i / n, side = -54 * k + 108 * k * a, arch = MX.sin(a * Math.PI) ** .6, tip = H1 * k * (.42 + arch * .66) + MX.sin(tick * sp + i * 2.3) * 15, nx = side + 54 * k / n; g.lineTo(x + side * (1.06 - arch * .12), FLOOR - tip * .62); g.lineTo(x + nx * (.82 - arch * .1) + MX.sin(tick * .3 + i) * 5, FLOOR - tip - 14); } g.lineTo(x + 46 * k, FLOOR + 4); g.fill(); } g.globalAlpha = 1;
}
function drawFront(g) {
  { const f = F[G.me]; if (!G.demo && G.phase === 'fight' && f.st === 'down' && !f.dead && f.t > 34) { g.globalAlpha = clamp((f.t - 34) / 14, 0, 1); text(g, '↑ up   → roll   punch   kick', clamp(f.x - G.cam - f.face * 40, 120, W - 120), FLOOR - 62, 11, '#fff3e4', 'center', 4); g.globalAlpha = 1; } }
  songProps(g); vsProps(g); clemProps(g); allanProps(g); terryProps(g); elecProps(g); workProps(g);
  if (G.al && G.al.sw && G.al.sw[0].it && G.al.st !== 'out' && G.al.hand && !(G.al.turn > 0) && !G.close) { const A = G.al, fall = A.st === 'in' || A.mode === 'draw', it = fall ? A.id === 'dan' ? 'inverter' : 'driver' : A.sw[Math.min(A.k, A.sw.length - 1)].it; g.save(); g.translate(A.x - G.cam + A.face * A.hand[0], FLOOR - A.y + A.hand[1]); g.scale(A.face * 1.05, 1.05); g.rotate(fall ? 0 : A.pose.pr * (it === 'inverter' ? .8 : 1)); g.translate(4, 0); ITEMS[it].d(g); g.restore(); if (A.st === 'in' && A.id === 'dan') { g.save(); g.translate(A.x - G.cam - A.face * 42, FLOOR - A.y - 150); g.rotate(-1.2 * A.face); ITEMS.conduit.d(g); g.restore(); } }
  for (const f of F) if (f.st === 'atk' && f.mv.item && f.hand && !f.itemGone && f.t > 2 && f.t < f.mv.s + f.mv.a + 9) { // held item, popping up to full size as it leaves the pocket
    const m = f.mv, u = clamp((f.t - 2) / (m.s - 2), 0, 1), k = .35 + .7 * u, up = m.k.at(-1) === 'chp'; g.save(); g.translate(f.x - G.cam + f.face * f.hand[0], FLOOR - f.y + f.hand[1]); g.scale(f.face * k, k); g.rotate(up ? -1.2 * u + .5 * (1 - u) : 1.1 * (1 - u) - .12); g.translate(6, 0); ITEMS[m.item].d(g); g.restore();
  }
  if (G.mach) { const M = G.mach; g.save(); g.translate(M.x - G.cam, FLOOR); g.globalAlpha = M.gone ? Math.max(0, 1 - M.gone / 30) : 1; g.fillStyle = INK; g.fillRect(-31, -30, 62, 31); for (let i = 0; i < 3; i++) { g.fillStyle = '#2f78c2'; g.fillRect(-29, -28 + i * 9.6, 58, 7.4); g.fillStyle = '#5aa6ea'; g.fillRect(-29, -28 + i * 9.6, 58, 2); } g.translate(0, -30); machineArt(g); if (M.t > 14 && M.t < 50) { g.fillStyle = '#5f3a2a'; g.fillRect(-2.6, -22, 1.8, 9); g.fillRect(1.2, -22, 1.8, 9); } if (M.t < 52) { g.translate(0, -12); g.scale(.75, .75); cupArt(g, M.t > 34); } g.restore(); }
  if (G.cine && G.cine.k === 'cheap') { const { d, tags, pal, t } = G.cine;
    if (t > 76 && t < 118) { const k = (t - 76) / 42; g.globalAlpha = .25 + k * .35; el(g, '#1a0a14', d.x - G.cam, FLOOR + 2, 22 + k * 62, 4 + k * 7); g.globalAlpha = 1; }
    for (const q of tags || []) { const lean = d.pose.l * d.face * (q.oy - 76), k = q.t < 6 ? 2.6 - q.t * .24 : 1.15; g.save(); g.translate(d.x - G.cam + d.pose.x * d.face + lean * .9 + q.ox, FLOOR - q.oy + Math.abs(lean) * .12); g.rotate(q.a); tagArt(g, q.txt, k); g.restore(); }
    if (pal != null) { g.save(); g.translate(d.x - G.cam, FLOOR - pal); for (let i = -3; i < 4; i++) ln(g, 'rgba(255,255,255,.5)', 2, i * 20, -125 - Math.abs(i) * 6, i * 20, -190 + Math.abs(i) * 9); palletArt(g); g.restore(); } }
  if (G.al && G.al.st === 'in') { const x = G.al.tx - G.cam, k = G.al.t / 15; g.strokeStyle = tick % 4 < 2 ? '#ff5a3c' : '#ffffff'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, FLOOR, 58 - k * 22, 9 - k * 3, 0, 0, 7); g.stroke(); }
  drawArcs(g); for (const s of shots) drawShot(g, s); drawParts(g);
  if (G.freeze > 0) { const f = G.freezeBy, u = FZ - G.freeze, x = f.x - G.cam, y = FLOOR - f.y - 100; if (u > 30) for (let i = 0; i < 2; i++) { const r = ((u - 30) * 7 + i * 60) % 170; g.globalAlpha = 1 - r / 170; g.strokeStyle = f.C.col; g.lineWidth = 6; g.beginPath(); g.arc(x, y, r + 1, 0, 7); g.stroke(); } g.globalAlpha = 1; }
}

// ---------- heads-up display, drawn at full resolution ----------
const FONT = 'Bungee, Impact, sans-serif';
function text(g, s, x, y, size, col, al = 'left', out = 6) { g.font = `${size}px ${FONT}`; g.textAlign = al; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (out) { g.strokeStyle = '#150b1c'; g.lineWidth = out; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); }
function slab(g, x, y, w, h, k, col) { g.beginPath(); g.moveTo(x + k, y); g.lineTo(x + w + k, y); g.lineTo(x + w - k, y + h); g.lineTo(x - k, y + h); g.closePath(); g.fillStyle = col; g.fill(); }
// the bars are painted once, then only cut to length each frame
const BX = 116, BY = 41, BW = 448, BH = 26, BK = -11, NOI = Float32Array.from({ length: 4096 }, (_, i) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); });
const noi = (x, y) => { const X = Math.floor(x), Y = Math.floor(y); let u = x - X, v = y - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = X & 63, b = (X + 1) & 63, c = (Y & 63) << 6, d = ((Y + 1) & 63) << 6, p = NOI[c + a], q = NOI[d + a]; return (p + (NOI[c + b] - p) * u) * (1 - v) + (q + (NOI[d + b] - q) * u) * v; };
let BARS = null; const blaze = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = 168; c.height = 24; return c; });
function paintBars() {
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
  const fill = stops => cv(BW + 22, BH, g => { const m = g.createImageData(BW + 22, BH), C = stops.map(h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16))); for (let y = 0; y < BH; y++) for (let x = 0; x < m.width; x++) { const e = Math.abs((y + .5) / BH * 2 - 1), n = noi(x * .035, y * .42) * .6 + noi(x * .16 + 9, y * .8) * .4, v = clamp(e ** 2.6 * .85 + (n - .5) * .62 + .2 + (n > .74 ? (n - .74) * 1.6 : 0), 0, .999) * (C.length - 1), a = v | 0, t = v - a, i = (y * m.width + x) * 4; for (let k = 0; k < 3; k++) m.data[i + k] = C[a][k] + (C[a + 1][k] - C[a][k]) * t; m.data[i + 3] = 255; } g.putImageData(m, 0, 0); });
  const rim = (glow, a, b) => cv(BW + 80, BH + 60, g => { g.translate(40, 30); const sh = (o, c) => slab(g, -o, -o, BW + 2 * o, BH + 2 * o, BK - o * .25, c); g.shadowColor = glow; g.shadowBlur = 20; sh(4, glow); g.shadowBlur = 9; sh(4, glow); g.shadowBlur = 0; sh(6, '#150b1c'); sh(4, b); sh(2.6, a); sh(.6, '#150b1c'); });
  const hot = ['#c92a12', '#e0431a', '#ee6424', '#ffa13a', '#ffd95e', '#fff6bd'];
  BARS = { fill: fill(hot), low: fill(['#f0641a', '#ff7f26', '#ff9636', '#ffb04e', '#ffd28a']), dead: fill(['#2b0610', '#360813', '#420b18', '#4d0e1d']), tex: cv(BW + 22, BH, g => { const m = g.createImageData(BW + 22, BH); for (let y = 0; y < BH; y++) for (let x = 0; x < m.width; x++) { const e = Math.abs((y + .5) / BH * 2 - 1), v = (noi(x * .035, y * .42) * .6 + noi(x * .16 + 9, y * .8) * .4 - .5) * .9 + e ** 2.6 * .75 - .16, i = (y * m.width + x) * 4; m.data[i] = m.data[i + 1] = m.data[i + 2] = v > 0 ? 255 : 10; m.data[i + 3] = 255 * clamp(Math.abs(v), 0, .8); } g.putImageData(m, 0, 0); }), rim: rim('#ff9a1e', '#fff0a0', '#ffb52e'), rage: rim('#ff1f5a', '#ffb0bc', '#e8224a') };
}
const LIT = [-1, -1], SWEEP = 14; // the tick each bar caught fire
function flameBar(c, front, surge) { // wisps streaming back from the middle of the screen: thin bright threads inside a red haze
  const g = c.getContext('2d'), w = c.width, h = c.height, m = g.createImageData(w, h), t = tick * .05; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (h - y) / h, wy = (noi(x * .045 + t * 1.6, t * .7) - .5) * 9, sx = x + y * .9, n = noi(sx * .05 + t * 2.2, (y + wy) * .17 + t * .5), d = 1 - Math.abs(2 * noi(sx * .07 + t * 2.9 + 30, (y + wy) * .2 + t * .8 + 11) - 1), age = (x / w - front) * 5, grow = clamp(age, 0, 1), head = front > -.05 ? Math.exp(-Math.abs(age - .25) * 3) : 0, top = Math.max(.01, (.5 + surge * .5 + .5 * noi(x * .06 + t * 1.9, 40)) * (.25 + .75 * grow)), body = clamp(1 - u / top, 0, 1) * Math.min(1, u * 7 + .25), ends = Math.min(1, x / 12, (w - x) / 8) * (grow > 0 ? .35 + .65 * grow : 0), haze = clamp(n * (1.5 + surge * .8) - .25 + head * .7, 0, 1) * body * ends, hot = clamp(d ** (5 - surge * 2) * (1.25 + surge * .5) - .12 + head * 1.1, 0, 1) * Math.min(1, body * 1.7) * ends, i = (y * w + x) * 4; m.data[i] = 168 + 87 * Math.min(1, haze * .7 + hot); m.data[i + 1] = 8 + 190 * hot ** 2; m.data[i + 2] = 34 + 30 * haze + 120 * hot; m.data[i + 3] = 255 * Math.min(1, haze * 2.1 + hot) ; } g.putImageData(m, 0, 0);
}
const halo_ = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = 60; c.height = 62; return c; });
function flameFace(c, k, surge) { // the same fire climbing the portrait: thick round the frame and up from the bottom, thin over the face
  const g = c.getContext('2d'), w = c.width, h = c.height, m = g.createImageData(w, h), t = tick * .05; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const ex = Math.min(x - 5, w - 6 - x), ey = Math.min(y - 3, h - 6 - y), e = Math.min(ex, ey), ring_ = e < 0 ? clamp(1 + e / 3.2, 0, 1) : clamp(1 - e / (3.4 + surge * 3), 0, 1), up = clamp(1 - (h - 5 - y) / (5 + surge * 8 + 7 * noi(x * .17 + 50, t * 2)), 0, 1) * clamp((ex + 6) / 6, 0, 1) * clamp((h - y) / 5, 0, 1), body = Math.min(1, Math.max(ring_, up * .95)) * k, wx = (noi(t * .9, y * .11 - t * -1.5) - .5) * 7, n = noi((x + wx) * .14, y * .1 + t * 2.6), d = 1 - Math.abs(2 * noi((x + wx) * .17 + 30, y * .1 + t * 3.3 + 9) - 1), haze = clamp(n * (1.6 + surge * .6) - .3, 0, 1) * body, hot = clamp(d ** 5 * 1.25 - .15, 0, 1) * body, i = (y * w + x) * 4; m.data[i] = 168 + 87 * Math.min(1, haze * .7 + hot); m.data[i + 1] = 8 + 190 * hot ** 2; m.data[i + 2] = 42 + 34 * haze + 120 * hot; m.data[i + 3] = 255 * Math.min(1, haze * 1.7 + hot); } g.putImageData(m, 0, 0);
}
const gem = (g, x, y, w, h, k, rim, fillc) => { slab(g, x - 5, y - 5, w + 10, h + 10, k * 1.14, '#150b1c'); slab(g, x - 3, y - 3, w + 6, h + 6, k * 1.08, rim); slab(g, x, y, w, h, k, fillc); };
const cham = (g, x, y, w, h, c) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + w - c, y); g.lineTo(x + w, y + c); g.lineTo(x + w, y + h); g.lineTo(x + c, y + h); g.lineTo(x, y + h - c); g.closePath(); };
function gauge(g, f) {
  if (!BARS) paintBars(); g.save(); if (f.side) { g.translate(1280, 0); g.scale(-1, 1); }
  const x = BX, y = BY, w = BW, h = BH, r = clamp(f.hp / f.C.hp, 0, 1), q = clamp(f.red / f.C.hp, 0, 1), rg = f.rage, pu = .5 + .5 * Math.sin(tick * .16);
  const cut = (a, b, im, al = 1) => { if (b <= a) return; g.save(); g.globalAlpha = al; g.beginPath(); g.moveTo(x + a + BK, y); g.lineTo(x + b + BK, y); g.lineTo(x + b - BK, y + h); g.lineTo(x + a - BK, y + h); g.clip(); if (typeof im === 'string') { g.fillStyle = im; g.fillRect(x - 11, y, w + 22, h); } else g.drawImage(im, x - 11, y); g.restore(); };
  // catching fire: lit at the timer end, racing out to the portrait, then settling
  if (!rg || G.demo) LIT[f.side] = -1; else if (LIT[f.side] < 0 || tick < LIT[f.side]) LIT[f.side] = tick;
  const age = rg ? LIT[f.side] < 0 ? 999 : tick - LIT[f.side] : 0, run = clamp(age / SWEEP, 0, 1), front = rg ? 1 - run ** 1.35 * 1.3 : 2, surge = rg ? clamp(1 - (age - SWEEP) / 46, 0, 1) * Math.min(1, age / 6) : 0, fx = x - 11 + (w + 22) * front, hit = rg && age >= SWEEP * .84, slam = hit ? clamp(1 - (age - SWEEP * .84) / 26, 0, 1) : 0;
  const side_ = (a, b, d) => { if (b <= a) return; g.save(); g.beginPath(); g.rect(a, 0, b - a, 130); g.clip(); d(); g.restore(); };
  if (rg) { if (tick % 2 === 0 || age < SWEEP + 8) flameBar(blaze[f.side], front, surge); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .35 + pu * .2 + surge * .3; g.drawImage(blaze[f.side], x - 14, y - 46, w + 38, 62); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  side_(x - 40, fx, () => g.drawImage(BARS.rim, x - 40, y - 30)); side_(Math.max(x - 40, fx), x + w + 40, () => g.drawImage(BARS.rage, x - 40, y - 30)); cut(0, w, rg ? BARS.dead : '#2a0d1a'); if (q > r) cut(w * (1 - q), w * (1 - r), rg ? '#b98f98' : '#fff1d6', rg ? .6 : .85);
  cut(w * (1 - r), w, rg ? BARS.low : BARS.fill); if (r > 0 && r < 1) { const X = x + w * (1 - r); g.lineCap = 'butt'; g.strokeStyle = '#fffbe0'; g.lineWidth = 3; g.beginPath(); g.moveTo(X + BK, y); g.lineTo(X - BK, y + h); g.stroke(); }
  if (rg) { g.globalCompositeOperation = 'source-over'; g.save(); g.beginPath(); g.rect(x - 40, 0, w + 80, y - 1); g.clip(); g.drawImage(blaze[f.side], x - 18, y - 42, w + 26, 44); g.restore();
    if (age < SWEEP + 8 && fx > x - 60) { g.save(); g.globalCompositeOperation = 'lighter'; const k = Math.min(1, age / 4); for (const [R, c] of [[62, 'rgba(255,40,80,.5)'], [34, 'rgba(255,150,120,.7)'], [14, 'rgba(255,255,255,1)']]) { const q = g.createRadialGradient(fx, y - 3, 0, fx, y - 3, R * k); q.addColorStop(0, c); q.addColorStop(1, 'rgba(255,40,80,0)'); g.fillStyle = q; g.fillRect(fx - R, y - 3 - R, R * 2, R * 2); } for (let i = 0; i < 12; i++) { const a = (age * 1.3 + i * 5.3) % 16, v = noi(i * 7.7, 3) - .5; g.globalAlpha = 1 - a / 16; g.strokeStyle = i % 3 ? '#ff6a7a' : '#ffffff'; g.lineWidth = 2.2; const X = fx + a * (5 + i % 4 * 1.6), Y = y - 4 + v * a * 5 + a * a * .07; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + 9, Y + v * 7); g.stroke(); } g.restore(); }
    if (age < 7) { g.globalAlpha = .7 * (1 - age / 7); slab(g, x - 3, y - 3, w + 6, h + 6, BK, '#ffffff'); g.globalAlpha = 1; } }
  // super gauge at the foot
  const sy = touch ? 112 : 676, sx = touch ? 130 : 108, sw = touch ? 250 : 330, m = f.meter / METER, full = m >= 1; { const gl = full ? .3 + .2 * Math.sin(tick * .2) : 0; if (gl) { for (let i = 3; i > 0; i--) { g.globalAlpha = gl * .4; slab(g, sx - 5 - i * 4, sy - 5 - i * 4, sw + 10 + i * 8, 26 + i * 8, -8 - i, f.C.col); } g.globalAlpha = 1; }
    gem(g, sx, sy, sw, 16, -7, full ? '#fff3c4' : '#8fb4dc', '#101a30'); if (m > 0) { const e = sw * Math.min(1, m); g.save(); g.beginPath(); g.moveTo(sx - 7, sy); g.lineTo(sx + e - 7, sy); g.lineTo(sx + e + 7, sy + 16); g.lineTo(sx + 7, sy + 16); g.clip(); g.fillStyle = f.C.col; g.fillRect(sx - 8, sy, sw + 16, 16); g.globalAlpha = .6; g.drawImage(BARS.tex, sx - 8, sy, sw + 16, 16); if (full) { g.globalAlpha = .22 + .22 * Math.sin(tick * .2); g.fillStyle = '#ffffff'; g.fillRect(sx - 8, sy, sw + 16, 16); } g.restore(); if (!full) { g.strokeStyle = '#ffffff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(sx + e - 7, sy); g.lineTo(sx + e + 7, sy + 16); g.stroke(); } } }
  for (let i = 0; i < 2; i++) { const won = i < f.wins; if (won) { g.globalAlpha = .35; slab(g, 536 - i * 42 - 8, 86 - 8, 26 + 16, 11 + 16, -8, '#ff9a1e'); g.globalAlpha = 1; } gem(g, 536 - i * 42, 86, 26, 11, -5, won ? '#fff0a0' : '#8a6a3c', won ? '#ffb52e' : '#2a0d1a'); if (won) slab(g, 536 - i * 42, 87, 22, 3, -1.4, '#fff6bd'); }
  { const rg = hit; const a = rg ? '#ff3d70' : '#ffb52e', b = rg ? '#ffc2cf' : '#fff0a0'; g.globalAlpha = rg ? .35 + pu * .2 : .22; for (let i = 3; i > 0; i--) { cham(g, 13 - i * 3, 13 - i * 3, 80 + i * 6, 80 + i * 6, 13 + i); g.fillStyle = rg ? '#ff1f5a' : '#ff9a1e'; g.globalAlpha *= .7; g.fill(); } g.globalAlpha = 1; cham(g, 8, 8, 90, 90, 15); g.fillStyle = '#150b1c'; g.fill(); cham(g, 10, 10, 86, 86, 14); g.fillStyle = a; g.fill(); cham(g, 11.5, 11.5, 83, 83, 13.5); g.fillStyle = b; g.fill(); cham(g, 14, 14, 78, 78, 12); g.fillStyle = '#150b1c'; g.fill();
    g.save(); cham(g, 15.5, 15.5, 75, 75, 11); g.clip(); g.fillStyle = BG[f.id]; g.fillRect(14, 14, 78, 78); g.imageSmoothingEnabled = false; g.drawImage(faces[f.id][G.demo ? 0 : f.worn], 14 + (f.flash ? (tick % 2 ? 4 : -4) : 0), 14, 78, 78); if (rg) { g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(200,10,60,${.05 + pu * .1})`; g.fillRect(14, 14, 78, 78); } g.restore();
    if (hit) { const a = age - SWEEP * .84; if (tick % 2 === 0 || a < 12) flameFace(halo_[f.side], clamp(a / 9, 0, 1), surge); g.drawImage(halo_[f.side], 1, 1, 104, 106); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .22 + surge * .25; g.drawImage(halo_[f.side], -2, -3, 110, 116); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    if (slam > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = slam ** 1.5 * .55; cham(g, 15, 15, 76, 76, 11); g.fillStyle = '#ffd0d8'; g.fill(); g.globalAlpha = slam; g.strokeStyle = '#ff5a80'; g.lineWidth = 2 + slam * 7; const o = (1 - slam) * 34; cham(g, 9 - o, 9 - o, 88 + o * 2, 88 + o * 2, 15 + o * .4); g.stroke(); g.restore(); } }
  g.restore();
  const al = f.side ? 'right' : 'left', X = v => f.side ? 1280 - v : v;
  text(g, f.L.name, X(122), 93, 25, '#fff3e4', al); const nameW = g.measureText(f.L.name).width; if (G.net || f.side !== G.me) text(g, G.net ? G.net.names[f.side] : G.level < 0 ? 'DUMMY' : 'CPU', X(134 + nameW), 94, G.net ? 21 : 16, G.net ? '#ffd23f' : '#c9b6d8', al, 5);
  text(g, full ? 'SUPER READY' : 'SUPER', X(touch ? 396 : 108), touch ? 121 : 654, 19, full ? f.C.col : '#fff3e4', al, 5);
  if (!G.demo && !f.cbUsed) { const live = canBreak(f) && f.side === G.me; text(g, live ? (touch ? 'TAP SUPER TO BREAK!' : GP.on ? 'TRIANGLE TO BREAK!' : 'SPACE TO BREAK!') : 'BREAKER', X(touch ? 396 : 300), touch ? 146 : 654, live ? 21 : 16, live ? (tick % 12 < 6 ? '#8ff0ff' : '#ffffff') : '#8fb4dc', al, 5); }
  if (rg && !f.rageUsed) text(g, 'RAGE', X(12), 121, 26, tick % 14 < 7 ? '#ff3d70' : '#ffd3dc', al, 6);
  if (rg && !f.rageUsed && f.side === G.me && G.phase === 'fight') text(g, touch ? 'TAP RAGE!' : 'SPACE FOR RAGE MOVE', X(touch ? 24 : 108), touch ? 160 : 624, 24, tick % 20 < 10 ? '#ff7a4c' : '#fff1a8', al, 6);
  if (f.combo > 1 && f.comboT > 0 && !(f.bub && f.bub.shout)) { heatHud(g, f, X, al); }
}
function bubble(g, f, sx, sy, z, fz) {
  const b = f.bub, a = b.m - b.l, k = Math.min(1, a / 5, b.l / 5), size = (touch && innerHeight > innerWidth ? 40 : 31) * (b.shout ? 1.35 : 1); g.font = `700 ${size}px Barlow, sans-serif`;
  const w = g.measureText(b.t).width + 36, h = size + 22, low = f.st === 'down', hx = (f.x - (low ? f.face * 55 : 0) - G.cam - sx) * z * 2, hy = (FLOOR - (low ? 45 : f.y + (f.crouch && f.st === 'idle' ? 135 : 186)) - sy) * z * 2;
  const y = fz ? 170 : Math.max(172 + h / 2 + (f.side ? h + 22 : 0), hy - 26 - h / 2 - (f.side && !low ? h + 14 : 0)), x = fz ? clamp(hx + f.face * 330, w / 2 + 14, 1266 - w / 2) : clamp(hx + (f.x < f.foe.x ? -40 : 40), w / 2 + 14, 1266 - w / 2), tx = clamp(hx, x - w / 2 + 30, x + w / 2 - 30);
  g.save(); g.globalAlpha = k; g.translate(tx, y + h / 2); g.scale(.6 + .4 * k, .6 + .4 * k); g.translate(-tx, -y - h / 2);
  g.beginPath(); const L = x - w / 2, T = y - h / 2, R = x + w / 2, B = y + h / 2, q = 14; g.moveTo(L + q, T); g.arcTo(R, T, R, B, q); g.arcTo(R, B, L, B, q); g.lineTo(tx + 12, B); g.lineTo(tx + (f.x < f.foe.x ? 6 : -6), B + 18); g.lineTo(tx - 12, B); g.arcTo(L, B, L, T, q); g.arcTo(L, T, R, T, q); g.closePath();
  g.fillStyle = '#fff3e4'; g.strokeStyle = '#150b1c'; g.lineWidth = 6; g.lineJoin = 'round'; g.stroke(); g.fill(); g.fillStyle = '#150b1c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.t, x, y + 2); g.restore();
}
function drawHud(g) {
  if (!G.demo) {
    for (const f of F) gauge(g, f);
    { const late = G.time < 660 && G.level >= 0, tz = (o, c) => { g.beginPath(); g.moveTo(586 - o * 1.25, 16 - o); g.lineTo(694 + o * 1.25, 16 - o); g.lineTo(680 + o, 84 + o); g.lineTo(600 - o, 84 + o); g.closePath(); g.fillStyle = c; g.fill(); }; g.globalAlpha = .12; for (const o of [16, 12, 8]) tz(o, late ? '#ff1f5a' : '#ff9a1e'); g.globalAlpha = 1; tz(5, '#150b1c'); tz(3, late ? '#e8224a' : '#ffb52e'); tz(1.6, late ? '#ffb0bc' : '#fff0a0'); tz(0, '#1a0d1c'); g.globalAlpha = .5; g.fillStyle = '#3a1626'; g.beginPath(); g.moveTo(593, 50); g.lineTo(687, 50); g.lineTo(680, 84); g.lineTo(600, 84); g.fill(); g.globalAlpha = 1; } const s = G.level < 0 ? '--' : String(Math.ceil(G.time / 60)).padStart(2, '0'); text(g, s, 640, 55, 48, G.time < 660 && G.level >= 0 ? '#ff5a3c' : '#ffd23f', 'center', 0);
    if (G.level < 0) { trainHud(g); if (!G.net) trialHud(g); }
    for (const p of pops) text(g, p.txt, p.side ? 1256 - Math.max(0, p.l - 54) * 14 : 24 + Math.max(0, p.l - 54) * 14, HT.n > 1 && heatFor() === F[p.side] ? HT.k >= 0 ? 332 : 292 : 292, 29, p.col, p.side ? 'right' : 'left', 7);
  }
  drawBanner(g);
}
// training: who gets to move first after the hit or block
function frameWatch(q) {
  const a = F[G.me], d = a.foe; if (tick - q.t > 120) { q.adv = '?'; return; } if (d.st === 'kd' || d.st === 'down') { q.adv = 'KD'; return; }
  if (q.af == null && (a.free || a.st === 'block')) q.af = tick; if (q.df == null && (d.free || d.st === 'atk')) q.df = tick; if (q.af != null && q.df != null) q.adv = q.df - q.af;
}
function trainHud(g) {
  const q = G.fd; if (!q || tick - q.t > 240) return; const adv = typeof q.adv === 'number' ? (q.adv > 0 ? '+' : '') + q.adv : q.adv || '...';
  const line = `${q.nm}   ${q.s != null ? 'STARTS ' + q.s : 'PROJECTILE'}   ON ${q.how} ${adv}   ${q.how === 'HIT' ? 'DAMAGE ' + q.dm + (q.combo > 1 ? '  (' + q.total + ' COMBO)' : '') : ''}`;
  g.fillStyle = 'rgba(21,11,28,.72)'; g.fillRect(340, 600, 600, 34); text(g, line, 640, 617, 18, typeof q.adv === 'number' ? q.adv > 0 ? '#5dffa0' : q.adv < 0 ? '#ff7a6a' : '#fff3e4' : '#fff3e4', 'center', 4);
  text(g, G.boxes ? 'H: HIDE BOXES' : 'H: SHOW HITBOXES', 640, 646, 14, '#c9b6d8', 'center', 4);
}
function drawBoxes(g) { // training only: red is where the move hits, blue is where you can be hit
  for (const f of F) { const h = hurt(f); g.strokeStyle = 'rgba(80,170,255,.9)'; g.lineWidth = 1; g.strokeRect(f.x + h[0] - G.cam, FLOOR - h[3], h[1] - h[0], h[3] - h[2]);
    const m = f.st === 'atk' && f.mv; if (m && m.box && f.t >= m.s && f.t < m.s + m.a) { const b = m.box, x0 = f.x + f.face * b[0], x1 = f.x + f.face * b[1]; g.fillStyle = 'rgba(255,60,60,.35)'; g.fillRect(Math.min(x0, x1) - G.cam, FLOOR - f.y - b[3], Math.abs(x1 - x0), b[3] - b[2]); } }
}
function drawBanner(g) {
  if (G.ban) { const b = G.ban, a = b.m - b.l, z = a < 8 ? 2.4 - a / 8 * 1.4 : 1, sz = b.big === 2 ? 170 : b.big ? 74 : 92; g.globalAlpha = Math.min(1, b.l / 8, a / 5); g.save(); g.translate(640, b.big === 1 ? G.freeze > 0 && G.freezeBy.id === 'james' && G.freezeBy.mv.sp === 3 ? 612 : 560 : b.big === 2 ? 330 : 470); g.scale(z, z); if (b.big === 1) slab(g, -520, -48, 1040, 96, 20, '#150b1ccc'); g.transform(1, -.04, -.08, 1, 0, 0); text(g, b.txt, 6, 8, sz, '#150b1c', 'center', 16); text(g, b.txt, 0, 0, sz, b.col, 'center', 14); g.restore(); g.globalAlpha = 1; }
}
function lens() { // where the camera wants to be, eased every frame
  let z = 1, x = 320, y = 180, e = .16; const sx = f => f.x - G.cam;
  if (G.freeze > 0) { const f = G.freezeBy, u = FZ - G.freeze; if (u < 50) { z = u < 30 ? 2.6 : 2.15; x = sx(f) + f.face * 8; y = FLOOR - f.y - (u < 30 ? 142 : 112); e = u < 30 ? .24 : .3; if (u >= 30 && f.id === 'terry' && f.mv.sp === 2) { z = 1.75; y = FLOOR - 165; } if (f.id === 'james' && f.mv.sp === 3) { z = 3.3; x = sx(f) + f.face * 20; y = FLOOR - f.y - 138; e = .22; } } else e = .26; }
  else if (G.cine && G.cine.beat > 0) { const { a, d, beat } = G.cine, u = BEAT - beat; z = 1.7 + Math.min(u, 16) * .055; x = (sx(a) + sx(d)) / 2; y = FLOOR - 112; e = .34; }
  else if (G.cine && G.cine.pre > 0) { z = 1.12; x = (sx(G.cine.a) + sx(G.cine.d)) / 2; y = 190; e = .3; }
  else if (G.cine) { const { a, d, t } = G.cine, mid = (sx(a) + sx(d)) / 2;
    if (G.cine.k === 'cafe') { const m = sx(d) - a.face * 66; if (t < 56) { z = 1.55; x = mid; y = 205; } else if (t < 108) { z = 1.85; x = m - a.face * 18; y = 222; e = .12; } else if (t < 128) { z = 2; x = sx(a) + a.face * 24; y = FLOOR - 142; e = .22; } else if (t < 150) { z = 1.45; x = mid; y = 205; e = .35; } }
    else if (G.cine.k === 'banh') { if (t < 82) { z = 1.55; x = mid; y = 208; } else if (t < 107) { z = 1.75; x = sx(a) + a.face * 14; y = 168; e = .2; } else if (t < 140) { z = 1.28; x = mid; y = 190; e = .4; } }
    else if (G.cine.k === 'roast') { if (t < 20) { z = 1.8; x = sx(a) + a.face * 14; y = FLOOR - 150; e = .2; } else if (t < RF + 60) { z = 1.12; x = mid; y = 195; e = .2; } else { z = 1.45; x = sx(a) + a.face * 14; y = FLOOR - 128; e = .12; } }
    else if (G.cine.k === 'pickle') { if (t < 30) { z = 1.45; x = mid; y = 205; } else if (t < 122) { z = 1.22; x = mid; y = 200; e = .2; } else if (t < 152) { z = 1.7; x = sx(a) + a.face * 14; y = 165; e = .18; } else if (t < 186) { z = 1.15; x = mid; y = 185; e = .4; } }
    else if (G.cine.k === 'bike') { if (t < 78) { z = 1.45; x = mid; y = 205; } else if (t < 108) { z = 1.55; x = sx(a) + a.face * 14; y = 168; e = .2; } else if (t < 146) { z = 1.2; x = mid; y = 190; e = .4; } else if (t < 180) { z = 1.7; x = sx(a) + a.face * 20; y = FLOOR - 140; e = .16; } }
    else if (G.cine.k === 'drill') { if (t < 112) { z = 1.3; x = sx(a); y = 196; } else if (t < 162) { z = 1.45; x = sx(a); y = 178; e = .2; } else if (t < 196) { z = 1; e = .3; } else if (t < 214) { z = 1.3; x = mid; y = 205; e = .4; } else { z = 1.7; x = sx(a) + a.face * 14; y = FLOOR - 135; e = .14; } }
    else if (G.cine.k === 'chain') { if (t < 96) { z = 1.25; x = sx(a); y = 196; } else if (t < 146) { z = 1.3; x = sx(a); y = 170; e = .2; } else { z = 1.65; x = sx(a) + a.face * 14; y = FLOOR - 135; e = .14; } }
    else if (G.cine.k === 'airchain') { if (t < 40) { z = 1.2; x = mid; y = 160; e = .25; } else { z = 1.6; x = sx(a) + a.face * 14; y = FLOOR - 135; e = .14; } }
    else if (G.cine.k === 'cruise') { if (t < 96) { z = 1.04; x = sx(d); y = 190; } else if (t < 126) { z = 1.45; x = sx(d) - a.face * 40; y = FLOOR - 118; e = .22; } else if (t < 176) { z = 1; e = .3; } else { z = 1.35; x = sx(a); y = 200; e = .14; } }
    else if (G.cine.k === 'smash') { if (t < 84) { z = 1.4; x = mid; y = 200; } else if (t < 116) { z = 1.05; x = mid; y = 180; e = .3; } else if (t < 136) { z = 1.25; x = sx(d); y = 205; e = .4; } else { z = 1.75; x = sx(a) + a.face * 12; y = FLOOR - 140; e = .13; } }
    else if (G.cine.k === 'install') { if (t < 40) { z = 1.9; x = mid; y = FLOOR - 125; e = .2; } else if (t < 214) z = 1; else { z = 1.45; x = sx(a) + a.face * 20; y = FLOOR - 125; e = .2; } }
    else if (t < 72) { z = 1.6; x = mid; y = 208; } else if (t < 98) { z = 1.75; x = sx(a) + a.face * 14; y = 190; e = .18; } else if (t < 118) { z = 1.02; x = mid; y = 180; e = .3; } else if (t < 142) { z = 1.28; x = sx(d); y = 200; e = .4; } }
  else if (G.smash) { const { d, dir, t } = G.smash; z = t < 54 ? 1.28 : 1; x = t < 54 ? 320 + dir * 120 : 320; y = t < 54 ? 205 : 180; e = t === 54 ? 1 : .2; }
  else if (G.phase === 'ko' && G.pt < 40 && !G.timeWin) { const d = F.find(f => f.dead); if (d) { z = 1.55; x = sx(d); y = FLOOR - Math.min(190, d.y + 80); e = .2; } }
  else if (!G.demo && G.phase === 'fight') { const a = F[0].combo >= F[1].combo ? F[0] : F[1], d = a.foe;
    if (a.combo > 1 && a.comboT > 30 && d.st !== 'down' && d.st !== 'getup') { const n = a.combo, top = Math.max(a.y, d.y); z = Math.max(1, Math.min(1.2 + Math.min(n - 2, 6) * .055, 640 / (Math.abs(a.x - d.x) + 200), 360 / (top + 205))); x = (sx(a) + sx(d)) / 2; G.keep = [Math.min(sx(a), sx(d)) - 62, Math.max(sx(a), sx(d)) + 62]; y = FLOOR - 88 - top * .5; if (top > 30) { const head = FLOOR - top - 168, room = y - head + 44; if (room > 0) z = Math.max(1, Math.min(z, H / (2 * room))); y = Math.min(y, head - 44 + H / (2 * z)); } e = top > 30 ? .26 : .2; } else e = .09; }
  if (calm) z = Math.min(z, 1.3);
  if (G.vz === undefined) { G.vz = 1; G.vx = 320; G.vy = 180; } if (!paused) { G.vz += (z - G.vz) * e; G.vx += (x - G.vx) * e; G.vy += (y - G.vy) * e; G.kick = (G.kick || 0) * .82; }
  if (z === 1 && Math.abs(G.vz - 1) < .012) G.vz = 1; if (!paused && G.keep) { const hw = W / G.vz / 2, [lo, hi] = G.keep; if (hi - lo < hw * 2) G.vx = clamp(G.vx, hi - hw, lo + hw); G.keep = null; } const q = G.vz, Z = G.kick > .01 && !calm ? q + G.kick : q, w = W / Z, h = H / Z;
  G.view = { w, h, x: clamp(G.vx - w / 2, 0, W - w), y: clamp(G.vy - h / 2, 0, H - h) }; G.vzNow = Z; G.close = Z > 1.32 && !G.demo;
}
function present() {
  const g = vg; if (G.vs) return drawVs(g); if (G.end) return drawEnd(g); g.imageSmoothingEnabled = false; const sh = G.shake > .5 ? G.shake : 0, ox = sh ? rnd(-sh, sh) : 0, oy = sh ? rnd(-sh, sh) * .6 : 0;
  const { x: sx, y: sy, w, h } = G.view, z = G.vzNow;
  g.fillStyle = '#150b1c'; g.fillRect(0, 0, 1280, 720); g.drawImage(scene, sx, sy, w, h, Math.round(ox) * 2, Math.round(oy) * 2, 1280, 720);
  if (G.close) { // fighters, then sparks on top, all through the zoomed lens
    const o = [...F].sort((a, b) => (a === G.freezeBy && G.freeze > 0 || a.lead ? 1 : 0) - (b === G.freezeBy && G.freeze > 0 || b.lead ? 1 : 0)); g.save(); g.translate(Math.round(ox) * 2, Math.round(oy) * 2); for (const f of o) if (!inCar(f)) closeUp(g, f, G.view); if (G.al) closeUp(g, G.al, G.view); g.scale(z * 2, z * 2); g.translate(-sx, -sy); drawFront(g);
    if (G.freeze > 0) { const f = G.freezeBy, u = FZ - G.freeze, k = clamp(1 - Math.abs(u - 24) / 9, 0, 1); if (k > 0) { const x = f.x - G.cam + f.face * 15, y = FLOOR - f.y - (f.id === 'terry' ? 164 : 153); g.fillStyle = '#ffffff'; for (const [a, b] of [[34, 1.6], [1.6, 24]]) { g.beginPath(); g.moveTo(x - a * k, y); g.lineTo(x, y - b * k); g.lineTo(x + a * k, y); g.lineTo(x, y + b * k); g.fill(); } } }
    g.restore();
  }
  const bar = clamp((z - 1.5) / .7, 0, 1) * 74; if (bar > 0) { g.fillStyle = '#08040c'; g.fillRect(0, 0, 1280, bar); g.fillRect(0, 720 - bar, 1280, bar); }
  const garage = drawGarage(g, ox, oy); film(g);
  if (G.white > 0) { g.globalAlpha = calm ? G.white / 40 : Math.min(.85, G.white / 9); g.fillStyle = '#fff'; g.fillRect(0, 0, 1280, 720); g.globalAlpha = 1; }
  if (!G.demo && !garage && !(G.freeze > 0)) { const busy = F.some(q => q.combo > 1 && q.comboT > 0); for (const f of F) if (f.bub && !(busy && !f.bub.shout)) bubble(g, f, sx, sy, z); const A = G.al; if (A && A.bub) bubble(g, { bub: A.bub, st: '', x: A.x, y: A.y + 6, face: A.face, side: 0, foe: A.by.foe }, sx, sy, z); }
  if (G.freeze > 0 && G.freezeBy.bub && FZ - G.freeze > 20) bubble(g, G.freezeBy, sx, sy, z, 1);
  drawRoast(g); if (G.roast && G.roast.fin) return; // the last one gets the whole screen
  if (G.cine && G.cine.sh > 0) { /* the shop gets the whole picture */ } else if (!(G.freeze > 0 || (G.cine && z > 1.9))) drawHud(g); else drawBanner(g);
  if (G.net && G.net.watch && !G.cine) { g.fillStyle = tick % 60 < 40 ? '#ff4a3c' : '#7d1f1c'; g.beginPath(); g.arc(590, 701, 6, 0, 7); g.fill(); text(g, 'WATCHING', 602, 706, 16, '#fff3e4', 'left', 5); }
  if (G.net && Net.on && Net.on.crowd && !G.cine) { // who's in the stands
    if (!G.net.w || tick - G.net.wt >= 30 || tick < G.net.wt) { G.net.w = Net.on.crowd(); G.net.wt = tick; } const L = G.net.w; if (L.length) { const t = L.slice(0, 3).join(', ') + (L.length > 3 ? ' +' + (L.length - 3) : ''); g.globalAlpha = .9; g.font = `18px ${FONT}`; const w = g.measureText(t).width, x = 640 - w / 2 + 13, y = 680; text(g, t, x, y, 18, '#e9dcf2', 'left', 4); g.lineWidth = 2; g.strokeStyle = '#e9dcf2'; g.fillStyle = '#150b1c'; g.beginPath(); g.ellipse(x - 17, y, 10, 6, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e9dcf2'; g.beginPath(); g.arc(x - 17, y, 3, 0, 7); g.fill(); g.globalAlpha = 1; }
  }
  if (G.net && Net.on && Net.on.info && !G.cine) { if (tick % 30 === 0 || !G.net.q) G.net.q = Net.on.info(); const q = G.net.q, ms = Math.round(q.ping), c = ms < 110 && !q.relay ? '#3ddc84' : ms < 220 ? '#ffd23f' : '#ff6a5c'; text(g, `${ms} ms${q.relay ? ' (backup link)' : ''}`, 640, 706, 16, c, 'center', 5); }
  if (G.late && tick - G.late < 46) { const u = tick - G.late, k = Math.min(1, u / 7), e = 1 - (1 - k) ** 3; g.save(); g.globalAlpha = Math.min(1, k * 2, (46 - u) / 9); g.translate(640, 176); g.rotate(-.05); const q = 2.4 - 1.4 * e + u * .002; g.scale(q, q); g.font = `92px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#150b1c'; g.lineWidth = 18; g.strokeText('TOO LATE!', 0, 0); g.strokeStyle = '#ffd3dc'; g.lineWidth = 7; g.strokeText('TOO LATE!', 0, 0); const c = g.createLinearGradient(0, -40, 0, 40); c.addColorStop(0, '#ff7a9a'); c.addColorStop(.5, '#ff1f5a'); c.addColorStop(1, '#8c0a2c'); g.fillStyle = c; g.fillText('TOO LATE!', 0, 0); g.restore(); }
  if (G.lift > 0) { g.globalAlpha = G.lift-- / 16; g.fillStyle = '#000000'; g.fillRect(0, 0, 1280, 720); g.globalAlpha = 1; } // up from black
}
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- match flow ----------
function newMatch(me, level, demo, foe) {
  const others = Object.keys(CHARS).filter(k => k !== me), pool = roster().filter(k => k !== me), ids = [me, others.includes(foe) ? foe : demo ? pool[0] : pool[MX.random() * pool.length | 0]]; G = { me: 0, level, demo, round: 0, cam: 160, hitstop: 0, shake: 0, white: 0, freeze: 0, time: 5940, phase: 'intro', pt: 0 };
  F = ids.map((id, i) => new Fighter(id, i)); nextRound();
}
// ---------- online: the same fight on two screens ----------
const lucky = (net, fn) => { const real = MX.random; MX.random = () => (net.seed = (net.seed * 16807) % 2147483647) / 2147483647; try { fn(); } finally { MX.random = real; } };
function netMatch(o) {
  goBig(); letGo(); Snd.init(); if (o.score) Snd.play('begin'); paused = false; stall(null); $('#onlinenote').hidden = true; for (const k in said) delete said[k]; for (const k in held) held[k] = 0; Stage.id = o.stage; Snd.stage(o.stage); tick = 0;
  G = { me: o.side, level: 1, demo: false, net: { seed: o.seed, now: [], names: o.names, watch: !!o.watch }, novs: !!o.score, round: 0, cam: 160, hitstop: 0, shake: 0, white: 0, freeze: 0, time: 5940, phase: 'intro', pt: 0 };
  lucky(G.net, () => { F = o.fighters.map((id, i) => new Fighter(id, i)); if (o.score) { F[0].wins = o.score[0]; F[1].wins = o.score[1]; G.round = o.score[2] - 1; } nextRound(); }); if (o.score) banner('ROUND RESTARTED', '#ffd23f', 75, 0); show(null); document.body.classList.toggle('watching', !!o.watch); Snd.music(G.vs ? 'versus' : true, true); $('#pausebtn').textContent = o.watch ? 'Menu' : 'Moves'; if (document.activeElement) document.activeElement.blur();
}
function netStep() {
  const N = G.net; N.now = Net.on.turn(sample()); lucky(N, update); if (G.net !== N) return; let h = N.seed; const mix = v => { h = Math.imul(h ^ Math.round(v * 256), 16777619) ^ h >>> 13; };
  for (const f of F) { mix(f.x); mix(f.y); mix(f.vx); mix(f.vy); mix(f.hp); mix(f.t); mix(f.meter); mix(f.wins); mix(f.combo); mix(f.foe.juggle || 0); mix(f.st.length); } mix(shots.length); mix(G.time); mix(G.pt); Net.on.after(h | 0);
}
const stall = t => { const n = $('#stall'); if (n.hidden === !t && n.textContent === (t || '')) return; n.textContent = t || ''; n.hidden = !t; };
// ---------- the versus screen: runs on the match clock, so online both phones see it together ----------
const VS = 232; let vsBg;
function stepVs() {
  const t = VS - G.vs; if (G.shake > .5) G.shake *= .84; if (t === 0) { Snd.play('whiffH'); vsBg = null; } if (t === 30) { Snd.play('slam'); Snd.play('clang'); G.shake = calm ? 0 : 15; buzz(40); } if (t === 62) Snd.play('v' + F[0].C.v); if (t === 84) Snd.play('v' + F[1].C.v); if (t === VS - 24) { Snd.play('whiffH'); Snd.play('zoomup'); }
  if (!G.net && G.vsSkip && t > 24 && G.vs > 24) G.vs = 25; for (const f of F) f.tap = f.want = null; if (--G.vs <= 0) { G.vs = 0; G.shake = 0; callRound(); Snd.music(G.vs ? 'versus' : true, true); }
}
for (const n of ['pointerdown', 'keydown']) addEventListener(n, () => { if (G && G.vs && !paused) G.vsSkip = 1; });
function drawVs(g) {
  const t = VS - G.vs, U = (p, q) => clamp((t - p) / (q - p), 0, 1), out = u => 1 - (1 - u) ** 3, back = u => u >= 1 ? 1 : 1 + 2.1 * (u - 1) ** 3 + 1.1 * (u - 1) ** 2, go = U(VS - 24, VS) ** 2, sh = G.shake > .5 ? G.shake : 0;
  if (!vsBg) { const [a, h] = mk(640, 360); Stage.see(null, F); Stage.ALL[Stage.id].draw(h, 160, 60); const [c, q] = mk(160, 90); q.imageSmoothingQuality = 'high'; q.drawImage(a, 0, 0, 160, 90); vsBg = c; }
  g.save(); g.imageSmoothingEnabled = true; g.fillStyle = '#0a0610'; g.fillRect(0, 0, 1280, 720); g.translate((Math.random() - .5) * sh * 2, (Math.random() - .5) * sh * 1.4);
  for (const k of [0, 1]) { // one slanted half each, in the fighter's own colour
    const f = F[k], s = k ? 1 : -1, e = out(U(0, 16)), dx = s * ((1 - e) * 760 + go * 860), col = BG[f.id], P_ = o => { g.beginPath(); if (k) { g.moveTo(708 + o, -40); g.lineTo(1400, -40); g.lineTo(1400, 760); g.lineTo(572 + o, 760); } else { g.moveTo(-120, -40); g.lineTo(708 - o, -40); g.lineTo(572 - o, 760); g.lineTo(-120, 760); } g.closePath(); };
    g.save(); g.translate(dx, 0); P_(4); g.fillStyle = '#150b1c'; g.fill(); P_(11); g.clip(); g.fillStyle = col; g.fillRect(-140, -60, 1560, 840); g.globalAlpha = .2; g.drawImage(vsBg, -40, -20, 1360, 765); g.globalAlpha = 1;
    { const cx = k ? 950 : 330; g.globalAlpha = .17; g.fillStyle = '#ffffff'; for (let i = 0; i < 16; i++) { const an = i * .3927 + t * .0022 * s, w = .07; g.beginPath(); g.moveTo(cx, 360); g.lineTo(cx + Math.cos(an - w) * 1200, 360 + Math.sin(an - w) * 1200); g.lineTo(cx + Math.cos(an + w) * 1200, 360 + Math.sin(an + w) * 1200); g.fill(); } g.globalAlpha = 1; }
    for (let i = 0; i < 12; i++) { const l = 130 + i * 37 % 260, v = 9 + i * 7 % 13, x = ((i * 331 + t * v) % 1700) - 300; g.globalAlpha = .16; g.fillStyle = i % 3 ? '#ffffff' : f.C.col; g.fillRect(k ? 1280 - x - l : x, 40 + i * 57, l, 3 + i % 3 * 2); } g.globalAlpha = 1;
    { const v = g.createLinearGradient(0, 380, 0, 720); v.addColorStop(0, '#0a061000'); v.addColorStop(1, '#0a0610d8'); g.fillStyle = v; g.fillRect(-140, 380, 1560, 380); }
    const u = back(U(8 + k * 4, 28 + k * 4)), L = LOCK[f.id], w = U(50 + k * 22, 60 + k * 22), q = lerpPose(lerpPose(P({ h: 79, l: .03, ff: [20, 0], fn: [-20, 0], ...BUST[f.id] }), P({ ff: [20, 0], fn: [-20, 0], ...BUST[f.id], ...L[0], h: 76 }), Math.sin(U(50 + k * 22, 62 + k * 22) * 3.14)), P({ ff: [24, 0], fn: [-22, 0], ...BUST[f.id], ...L[1], h: 78 }), snap(U(58 + k * 22, 64 + k * 22))); q.f = w >= 1 ? L[1].f : 0; q.h += Math.sin(t * .09 + k) * 1.3;
    g.imageSmoothingEnabled = false; const kk = 4.25, top = { terry: 158, energex: 150, ricky: 150, dan: 150 }[f.id] || 147; figBig(g, f.L, q, { ...f.cloth, d: 0, sw: Math.sin(t * .08) * 4 }, (k ? 975 : 305) + s * (1 - u) * 620 + s * 6 * Math.sin(t * .011), 318 + top * kk, kk, -s, 0); g.imageSmoothingEnabled = true;
    { const n = out(U(36 + k * 8, 48 + k * 8)), nm = f.L.name, z = fit(nm, 430, 104), x = k ? 1236 : 44, tag = G.net ? G.net.names[k] : k === G.me ? 'YOU' : G.level < 0 ? 'DUMMY' : 'CPU'; if (n > 0) { g.save(); g.globalAlpha = n; g.translate((1 - n) * s * 300, 0); g.font = `italic ${z}px ${FONT}`; g.textAlign = k ? 'right' : 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.strokeStyle = '#150b1c'; g.lineWidth = 18; g.strokeText(nm, x, 644); g.fillStyle = f.C.col; g.fillText(nm, x, 649); g.fillStyle = '#ffffff'; g.fillText(nm, x, 644); text(g, tag.toUpperCase(), x + s * -3, 680, 25, f.C.col, k ? 'right' : 'left', 7); g.restore(); } }
    g.restore();
  }
  { const e = out(U(0, 16)), dx = go; if (e > .9 && dx < .05) { g.strokeStyle = '#ffe9b0'; g.lineWidth = 5; g.beginPath(); g.moveTo(708, -40); g.lineTo(572, 760); g.stroke(); } }
  const v = U(22, 30); if (v > 0 && go < 1) { const hit = t - 30, z = v < 1 ? 5 - 4 * v * v : 1 + Math.max(0, .16 - hit * .02) + Math.sin(t * .08) * .012; // VS comes down on the beat
    if (hit >= 0 && hit < 26) { g.strokeStyle = '#ffffff'; for (const [R0, lw] of [[620, 20], [380, 12]]) { const e = out(hit / 26); g.globalAlpha = 1 - hit / 26; g.lineWidth = lw * (1 - hit / 26) + 1; g.beginPath(); g.ellipse(640, 330, R0 * e, R0 * e * .7, 0, 0, 7); g.stroke(); } g.globalAlpha = 1; }
    if (hit >= 0) for (let i = 0; i < 7; i++) { const an = i * .9 + (t >> 2) * 1.7, l = 110 + (i * 53 + (t >> 2) * 37) % 90; g.strokeStyle = i % 2 ? '#ffffff' : '#ffd23f'; g.globalAlpha = (1 - go) * .8; g.lineWidth = 3; g.beginPath(); g.moveTo(640 + Math.cos(an) * 90, 330 + Math.sin(an) * 70); g.lineTo(640 + Math.cos(an + .2) * l * .8, 330 + Math.sin(an + .2) * l * .62); g.lineTo(640 + Math.cos(an) * l * 1.15, 330 + Math.sin(an) * l * .9); g.stroke(); }
    g.save(); g.globalAlpha = Math.min(1, v * 1.5) * (1 - go); g.translate(640, 330); g.rotate(-.08); g.scale(z * (1 + go * 2), z * (1 + go * 2)); bigWord(g, 'VS', 176, 1); g.restore(); }
  { const n = out(U(66, 78)) * (1 - go); if (n > 0) { const nm = Stage.ALL[Stage.id].name.toUpperCase(); g.save(); g.globalAlpha = n; g.translate(640, 54 - (1 - n) * 70); g.font = `30px ${FONT}`; const w = g.measureText(nm).width + 76; g.fillStyle = '#150b1c'; g.beginPath(); g.moveTo(-w / 2 + 14, -27); g.lineTo(w / 2 + 14, -27); g.lineTo(w / 2 - 14, 27); g.lineTo(-w / 2 - 14, 27); g.fill(); g.fillStyle = '#ffd23f'; g.fillRect(-w / 2 - 10, 22, w - 6, 5); text(g, nm, 0, 1, 30, '#fff3e4', 'center', 0); g.restore(); } }
  g.restore(); const h = t - 30; if (h >= 0 && h < 9) { g.globalAlpha = (calm ? .15 : .5) * (1 - h / 9); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1280, 720); g.globalAlpha = 1; } const o = t < 8 ? 1 - t / 8 : U(VS - 10, VS); if (o > 0) { g.globalAlpha = o; g.fillStyle = '#000000'; g.fillRect(0, 0, 1280, 720); g.globalAlpha = 1; } if (G.vs === 1) G.lift = 14;
}
function nextRound() {
  G.round++; F.forEach(f => { f.dead = 0; f.flown = 0; f.landed = 0; f.reset(); }); shots = []; parts = []; pops = []; G.cine = null; G.end = null; G.fin = null; G.al = null; G.roast = null; G.mach = null; G.car = null; G.smash = null; G.zone = 0; G.wet = null; G.time = 5940; G.phase = 'intro'; G.pt = 0; G.cam = 160; Snd.tempo(1);
  if (G.twist === 'rage') for (const f of F) f.hp = f.red = Math.round(f.C.hp * .26);
  if (!G.demo) { if (G.round === 1 && !G.novs) { G.vs = VS; G.vsSkip = 0; } else callRound(); }
}
function callRound() {
  { const fin = F[0].wins && F[1].wins; banner(fin ? 'FINAL ROUND' : 'ROUND ' + G.round, '#fff3e4', 75, 0); Snd.play('gong'); Snd.say(fin ? 'Final round!' : 'Round, ' + (['one', 'two', 'three', 'four', 'five'][G.round - 1] || G.round) + '!', 1); }
}
function flow() {
  G.pt++;
  if (G.phase === 'intro' && G.round === 1) { if (G.pt === 6) quip(F[0], 'intro', 95); if (G.pt === 34) quip(F[1], 'intro', 100); }
  if (G.phase === 'intro' && G.pt === 112) { banner('FIGHT!', '#ff7a3c', 45, 0); Snd.play('hitH'); Snd.say('Fight!', 1); }
  if (G.phase === 'intro' && G.pt >= 157) { G.phase = 'fight'; for (const f of F) { f.tap = f.want = null; f.tapF = f.tapB = f.pw = -99; } } // the word has gone: go
  if (G.phase === 'fight') {
    if (G.level >= 0 && !G.cine && --G.time <= 0) { const [a, b] = F, d = a.hp / a.C.hp - b.hp / b.C.hp; G.phase = 'ko'; G.pt = 60; G.draw = Math.abs(d) < .002; G.timeWin = d >= 0 ? a : b; banner('TIME UP', '#ffd23f', 80, 0); }
    if (G.level < 0) for (const f of F) { if (f.comboT <= 0 && f.st === 'idle' && f.hp < f.C.hp && f.foe.combo === 0) { f.idleT = (f.idleT || 0) + 1; if (f.idleT > 70) { f.hp = Math.min(f.C.hp, f.hp + 14); f.red = f.hp; f.rageUsed = false; } } else f.idleT = 0; F[0].meter = Math.min(METER, F[0].meter + .4); }
    if (F.some(f => f.rage) && F.some(f => f.wins)) Snd.tempo(1.12); if (G.twist === 'meter') for (const f of F) f.meter = METER;
  }
  const champ = G.phase === 'ko' ? G.timeWin || F.find(f => !f.dead) || F[0] : null;
  if (champ && G.pt === poseAt(champ)) { const w = champ; if (human(w) && w.foe.dead) { w.tap = w.want = null; w.vy = Math.min(0, w.vy); if (w.st !== 'cine') w.set('win'); } if (w.ground && w.st !== 'cine') w.set('win'); w.vx = 0; w.wins++; if (G.draw) w.foe.wins++; const perf = w.foe.dead ? G.perf : w.hp >= w.C.hp; banner(G.draw ? 'DRAW' : perf ? 'PERFECT!' : w.L.name + ' WINS', w.C.col, 100, 0); { const nm = w.L.name[0] + w.L.name.slice(1).toLowerCase(); Snd.say(G.draw ? 'Draw!' : perf ? 'Perfect!' : nm + ' wins!', 1); } G.last = w; if (!G.draw) { G.line = quip(w, 'win', 125); if (w.foe.dead) quip(w.foe, 'lose', 125); } }
  if (champ && G.pt === poseAt(champ) + 130) { G.timeWin = null; G.draw = 0; if (F.some(f => f.wins >= (G.twist === 'sudden' ? 1 : 2))) { G.phase = 'over'; result(); } else nextRound(); }
}
function update() {
  if (G.vs) return stepVs();
  tick++; if (G.al && G.al.bub && !(G.freeze > 0) && --G.al.bub.l <= 0) G.al.bub = null; if (!(G.freeze > 0)) for (const f of F) if (f.bub && --f.bub.l <= 0) f.bub = null;
  if (G.fin && --G.fin.l <= 0) G.fin = null;
  if (G.freeze > 0 && !G.freezeBy.mv) G.freeze = 0;
  if (G.freeze > 0) { caughtOut(0); if (--G.freeze === 0) G.freezeBy.from = G.freezeBy.pose; const u = FZ - G.freeze, f = G.freezeBy; if (u === 31) { if (f.mv && f.mv.kit) { f.L = LOOK.songkit; Snd.play('bell'); shards(f.x, FLOOR - 100, 1, '#ffffff', 14); shards(f.x, FLOOR - 100, -1, f.C.col, 14); ring(f.x, FLOOR - 100, '#ffffff'); } if (f.mv && f.mv.bulk) { f.L = LOOK.arbrage; Snd.play('roar'); papers(f.x, FLOOR - 110, 1, 5); for (let i = 0; i < 14; i++) parts.push({ k: 'box', x: f.x + rnd(-20, 20), y: FLOOR - rnd(80, 150), vx: rnd(-7, 7), vy: -rnd(1, 7), g: .3, l: 40, m: 40, rt: rnd(0, 6), rv: rnd(-.3, .3), c: ['#ffffff', '#e9e6df', '#b9b6b4'], w: rnd(5, 12) }); ring(f.x, FLOOR - 100, '#ff5a3c'); } Snd.play('rage'); Snd.play('v' + f.C.v); G.shake = 6; G.white = 4; } if (u === 34 && f.id === 'james' && f.mv.sp === 3) { Snd.play('snap'); G.white = 6; parts.push({ k: 'star', x: f.x + f.face * 56, y: FLOOR - 136, l: 16, m: 16, r: 26, c: ['#ffffff', '#f0ffb0', '#c3dc5a'], a: .4 }); ring(f.x + f.face * 56, FLOOR - 136, '#c3dc5a'); } if (u > 31 && tick % 2 && !(f.id === 'james' && f.mv.sp === 3)) parts.push({ k: 'in', x: f.x + rnd(-150, 150), y: FLOOR - rnd(0, 230), tx: f.x, ty: FLOOR - f.y - 95, l: 14, m: 14, c: f.C.col }); if (f.id === 'clem' && f.mv.sp === 3 && tick % 3 === 0) for (const q of [-1, 1]) parts.push({ k: 'vp', x: f.x + q * 24, y: FLOOR - 160, vx: q * rnd(1.4, 3), vy: -rnd(.6, 1.6), g: 0, l: 22, m: 22, r: rnd(5, 10), dr: .95 }); if (u > 34 && f.id === 'ricky') flames(f.x + rnd(-30, 30), FLOOR, 2); if (G.shake > .5) G.shake *= .9; if (G.white > 0) G.white--; stepParts(); if (G.ban && --G.ban.l <= 0) G.ban = null; return; }
  if (G.demo) { G.phase = 'demo'; F.forEach(f => { f.dir = 5; step(f); }); return; }
  if (G.white > 0) G.white--; if (G.shake > .5) G.shake *= .86; else G.shake = 0;
  if (G.ban && --G.ban.l <= 0) G.ban = null; pops.forEach(p => p.l--); pops = pops.filter(p => p.l > 0);
  const me = F[G.me]; if (G.net) F.forEach((f, i) => act(f, G.net.now[i])); else if (G.drive) F.forEach(f => { const q = G.drive(f); if (q) act(f, q); }); else if (G.duo) F.forEach(f => act(f, sampleDuo(f.side))); else readInput(me);
  stepParts();
  if (G.end) { stepEnd(); return; }
  if (G.hitstop > 0) { G.hitstop--; for (const f of F) if (f.flash > 0) f.flash--; for (const f of G.net ? F : F.filter(reads)) if (f.tap) f.tap.t++; return; }
  if (G.smash) { stepSmash(); return; }
  if (G.phase === 'ko' && G.pt < (G.timeWin ? 70 : 26) && tick % 3) return; // slow-motion knockout
  flow(); if (G.phase === 'over') { F.forEach(f => f.t++); return; }
  stepAl(); if (G.mach && !G.cine && ++G.mach.t > 0) { if ((G.mach.gone = (G.mach.gone || 0) + 1) > 30) G.mach = null; }
  if (G.cine) { if (!linkOut(G.cine)) cineStep(); } else if (!G.net && !G.duo) { for (const f of F) if ((f.side !== G.me || G.sim) && !(G.drive && G.drive.own(f))) think(f); }
  caughtOut(1); (tick & 1 ? F : [F[1], F[0]]).forEach(step); if (G.fd && G.fd.adv == null) frameWatch(G.fd); F.forEach(hang); stepCar(); stepShots(); separate(); stepRoast(); smashCheck();
  const t = clamp((F[0].x + F[1].x) / 2 - W / 2, 0, STAGE_W - W); G.cam += (t - G.cam) * .2; G.cam = Math.round(G.cam * 2) / 2;
}
function stepParts() { for (const p of parts) { p.l--; if (p.vx !== undefined) { if (p.rv) { p.rt += p.rv; if (p.y > FLOOR - 6 && p.vy > 0) { p.vy *= -.35; p.vx *= .6; p.rv *= .5; } } if (p.dr) { p.vx *= p.dr; p.vy *= p.dr; } p.x += p.vx; p.y += p.vy; p.vy += p.g; } } stepWet(); parts = parts.filter(p => p.l > 0); if (parts.length > 260) parts.splice(0, parts.length - 260); }

// ---------- input: keyboard, gamepad, touch ----------
const held = {}, stick = { x: 0, y: 0 }; let touch = matchMedia('(pointer:coarse)').matches;
const MAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', KeyJ: 'P', KeyK: 'K', KeyL: 'S', KeyU: 'T', KeyI: 'B', KeyO: 'X', Space: 'X' };
const press = k => { if (G && G.net) { if (Net.on && G.phase !== 'over' && $('#pause').hidden) Net.on.tap(k); return; } if (G && !G.demo && !paused) { F[G.me].tap = { k, t: tick }; F[G.me].hitP = F[G.me].hitK; F[G.me].hitK = tick; } };
// same screen: player 1 on the left of the keyboard, player 2 on the arrows and the usual letters
const MAP1 = { KeyA: 'l', KeyD: 'r', KeyW: 'u', KeyS: 'd', KeyF: 'P', KeyG: 'K', KeyH: 'S', KeyR: 'T', KeyY: 'B', KeyT: 'X' }, MAP2 = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', KeyJ: 'P', KeyK: 'K', KeyL: 'S', KeyU: 'T', KeyI: 'B', KeyO: 'X', Enter: 'X' };
const HD = [{}, {}], DP = [{ x: 0, y: 0, b: [] }, { x: 0, y: 0, b: [] }];
function sampleDuo(i) { const h = HD[i], p = DP[i]; let x = (h.r ? 1 : 0) - (h.l ? 1 : 0) + p.x, y = (h.d ? 1 : 0) - (h.u ? 1 : 0) + p.y; const g = !!(h.B || p.b[5]); if (g) x = y = 0; return { x: Math.sign(x), y: Math.sign(y), g, h: !!(h.X || p.b[3] || p.b[7]) }; }
const pressDuo = (i, k) => { if (G && G.duo && !paused && G.phase !== 'over') { F[i].tap = { k, t: tick }; F[i].hitP = F[i].hitK; F[i].hitK = tick; } };
addEventListener('keydown', e => {
  if (G && G.duo && !G.demo && G.phase !== 'over' && !paused) { const i = MAP1[e.code] ? 0 : MAP2[e.code] ? 1 : -1, m = i ? MAP2[e.code] : MAP1[e.code]; if (i >= 0) { e.preventDefault(); if (e.repeat) return; if (/[lrudBX]/.test(m)) HD[i][m] = 1; if (/[A-Z]/.test(m) && m !== 'B') pressDuo(i, m); return; } }
  const m = MAP[e.code], playing = G && !G.demo && G.phase !== 'over';
  if ((e.code === 'Escape' || e.code === 'KeyP') && playing) { pause(G.net ? $('#pause').hidden : !paused, 1); e.preventDefault(); return; }
  if (e.code === 'KeyH' && playing && G.level < 0 && !G.net) { G.boxes = !G.boxes; return; }
  if (!m || !playing || paused) return; e.preventDefault(); if (e.repeat) return;
  if (/[lrudBX]/.test(m)) held[m] = 1; if (/[A-Z]/.test(m) && m !== 'B') press(m);
});
addEventListener('keyup', e => { const m = MAP[e.code]; if (m) held[m] = 0; if (MAP1[e.code]) HD[0][MAP1[e.code]] = 0; if (MAP2[e.code]) HD[1][MAP2[e.code]] = 0; });
// controllers: read once a frame. Square punch, cross kick, circle special, triangle or R2 super, L1 or L2 grab, R1 block, Options pause
const GP = { on: false, x: 0, y: 0, b: [], id: null, wait: 0 }, GPK = { 0: 'K', 1: 'S', 2: 'P', 3: 'X', 4: 'T', 6: 'T', 7: 'X' };
function readPad(gp) { // everything in the standard order, even from browsers that hand a DualSense over raw
  const raw = gp.mapping !== 'standard' && /054c|dualsense|dualshock|wireless controller/i.test(gp.id), B = gp.buttons.map(q => q.pressed || q.value > .5), b = raw ? [B[1], B[2], B[0], B[3], B[4], B[5], B[6], B[7], B[8], B[9], B[10], B[11]] : B, ax = gp.axes, st = v => Math.abs(v || 0) > .45 ? Math.sign(v) : 0;
  let x = st(ax[0]), y = st(ax[1]); if (raw && ax.length > 9 && ax[9] !== 0 && ax[9] >= -1.05 && ax[9] <= 1.05) { const h = Math.round((ax[9] + 1) * 3.5); x = [0, 1, 1, 1, 0, -1, -1, -1][h] || x; y = [-1, -1, 0, 1, 1, 1, 0, -1][h] || y; }
  if (!raw) { x = (b[15] ? 1 : 0) - (b[14] ? 1 : 0) || x; y = (b[13] ? 1 : 0) - (b[12] ? 1 : 0) || y; }
  return { x, y, b: b.map(Boolean) };
}
function readInput(f) { const s = sample(); act(f, s); }
function sample() {
  let x = (held.r ? 1 : 0) - (held.l ? 1 : 0) + stick.x, y = (held.d ? 1 : 0) - (held.u ? 1 : 0) + stick.y;
  x += GP.x; y += GP.y; held.pad = GP.on && GP.b[5]; held.padX = GP.on && (GP.b[3] || GP.b[7]);
  const busy = G.net && !$('#pause').hidden, g = !busy && !!(guardOn || held.B || held.pad); if (g || busy) x = y = 0;
  return { x: Math.sign(x), y: Math.sign(y), g, h: !busy && !!(held.X || held.padX || superOn) };
}
function act(f, s) {
  if (s.tap) { f.tap = { k: s.tap, t: tick }; f.hitP = f.hitK; f.hitK = tick; }
  const hx = s.h; if (!hx) f.arm = 0; else if (!f.wasX) f.arm = f.meter < METER && !(f.rage && !f.rageUsed) ? 1 : 0; f.wasX = hx; f.xT = hx && f.arm ? (f.xT || 0) + 1 : 0; f.chg = f.xT > 7; // a tap fires, a hold charges
  f.guard = s.g; feed(f, 5 + s.x * f.face - s.y * 3);
}
// touch: the stick appears under the left thumb wherever it lands, and trails the thumb if it slides away
const zone = $('#zone'), pad = $('#pad'), nub = $('#nub'); let padId = null, cx = 0, cy = 0;
const padMove = e => {
  let dx = e.clientX - cx, dy = e.clientY - cy, d = MX.hypot(dx, dy); const R = pad.offsetWidth / 2, far = R * .95;
  if (d > far) { cx += dx * (1 - far / d); cy += dy * (1 - far / d); dx *= far / d; dy *= far / d; d = far; place(); }
  if (d < Math.max(11, R * .22)) stick.x = stick.y = 0;
  else { const a = Math.round(MX.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4; stick.x = Math.round(MX.cos(a)); stick.y = Math.round(MX.sin(a)); }
  nub.style.transform = `translate(${dx * .7}px,${dy * .7}px)`;
};
const place = () => { const r = zone.getBoundingClientRect(); pad.style.left = cx - r.left - pad.offsetWidth / 2 + 'px'; pad.style.top = cy - r.top - pad.offsetHeight / 2 + 'px'; pad.style.bottom = 'auto'; };
const padEnd = e => { if (e && e.pointerId !== padId) return; padId = null; stick.x = stick.y = 0; nub.style.transform = ''; pad.style.left = pad.style.top = pad.style.bottom = ''; pad.classList.remove('on'); };
zone.addEventListener('pointerdown', e => { e.preventDefault(); if (padId !== null) return; padId = e.pointerId; try { zone.setPointerCapture(padId); } catch (x) {} cx = e.clientX; cy = e.clientY; place(); pad.classList.add('on'); padMove(e); });
zone.addEventListener('pointermove', e => { if (e.pointerId === padId) padMove(e); });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(n, padEnd);
// buttons: the nearest one to the thumb wins, so near misses count, and a thumb can roll from one to the next
const pads = $('#btns'), fingers = new Map(); let guardOn = false, superOn = false;
const nearest = e => { let best = null, bd = 1e9; for (const b of pads.querySelectorAll('button')) { if (!b.offsetParent) continue; const r = b.getBoundingClientRect(), dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right), dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom), d = MX.hypot(dx, dy) + MX.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) * .01; if (d < bd) { bd = d; best = b; } } return bd < 34 ? best : null; };
const syncBtns = () => { const on = new Set(fingers.values()); guardOn = superOn = false; for (const b of pads.querySelectorAll('button')) { b.classList.toggle('on', on.has(b)); if (on.has(b) && b.dataset.t === 'B') guardOn = true; if (on.has(b) && b.dataset.t === 'X') superOn = true; } };
const hitBtn = b => { if (!b || !G || G.demo || paused) return; if (b.dataset.t !== 'B') press(b.dataset.t); };
pads.addEventListener('pointerdown', e => { e.preventDefault(); try { pads.setPointerCapture(e.pointerId); } catch (x) {} const b = nearest(e); fingers.set(e.pointerId, b); hitBtn(b); syncBtns(); });
pads.addEventListener('pointermove', e => { if (!fingers.has(e.pointerId)) return; const b = nearest(e); if (b && b !== fingers.get(e.pointerId)) { fingers.set(e.pointerId, b); hitBtn(b); syncBtns(); } });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pads.addEventListener(n, e => { fingers.delete(e.pointerId); syncBtns(); });
const letGo = () => { padEnd(); fingers.clear(); syncBtns(); };
for (const n of ['touchstart', 'touchmove']) $('#touch').addEventListener(n, e => e.preventDefault(), { passive: false });
for (const n of ['gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
document.addEventListener('contextmenu', e => { if (e.target.closest('#touch')) e.preventDefault(); });

// ---------- screens ----------
let wasAt = null, pick = 'ricky', rival = 'terry', level = 1, arena = 'shed';
try { const s = JSON.parse(localStorage.getItem('rvt') || '{}'); if (CHARS[s.pick]) pick = s.pick; if (CHARS[s.rival] || s.rival === 'any') rival = s.rival; if (rival === pick) rival = 'any'; if ([0, 1, 2].includes(s.level)) level = s.level; if (Stage.ALL[s.arena] || s.arena === 'any') arena = s.arena; if (s.music === false) Snd.opt.music = false; if (s.sfx === false) Snd.opt.sfx = false; } catch (e) {}
const save = () => { try { localStorage.setItem('rvt', JSON.stringify({ pick, rival, level, arena, music: Snd.opt.music, sfx: Snd.opt.sfx })); } catch (e) {} };
// ---------- what the game remembers between visits: wins, trial stars, Allan, the daily best, scores against mates ----------
const PROG = (() => { let p = {}; try { p = JSON.parse(localStorage.getItem('bessProg') || '{}') || {}; } catch (e) {} return { wins: {}, stars: {}, rivals: {}, daily: {}, alt: true, ...p }; })();
const keep = () => { try { localStorage.setItem('bessProg', JSON.stringify(PROG)); } catch (e) {} };
const roster = () => Object.keys(CHARS); // Allan is open from the start now, and still waits at the end of Arcade
const mastery = id => { const w = PROG.wins[id] || 0, st = (PROG.stars[id] || []).filter(Boolean).length; return Math.max(w >= 25 ? 3 : w >= 10 ? 2 : w >= 3 ? 1 : 0, st >= 7 ? 2 : st >= 4 ? 1 : 0); };
const RIVAL = { ricky: 'terry', terry: 'ricky', james: 'song', song: 'james', clem: 'arbess', arbess: 'dan', dan: 'energex', energex: 'dan', vince: 'shin', shin: 'vince', allan: 'ricky' };
let LAD = null, DAY = null; // the arcade run in progress, and today's challenge
function startLadder() { // eight fights: six of the others getting harder, your rival, then Allan in his shed
  const rv = RIVAL[pick] || 'terry', pool = Object.keys(CHARS).filter(k => k !== pick && k !== rv && k !== 'allan').sort(() => Math.random() - .5).slice(0, 6), boss = pick === 'allan' ? 'ricky' : 'allan';
  const stages = Object.keys(Stage.ALL); LAD = { me: pick, list: [...pool, rv === boss ? pool[0] : rv, boss], lv: [0, 0, 1, 1, 1, 2, 2, 2], st: [...pool.map(() => stages[Math.random() * stages.length | 0]), stages[Math.random() * stages.length | 0], 'shed'], i: 0 };
  ladderFight();
}
function ladderFight() { const i = LAD.i; bout = [LAD.me, LAD.list[i], Stage.ALL[LAD.st[i]] ? LAD.st[i] : Object.keys(Stage.ALL)[0]]; wipe(begin); }
const TWISTS = [['double', 'Double damage'], ['meter', 'Super always ready'], ['sudden', 'One round, sudden death'], ['rage', 'Everyone starts in rage']];
function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function startDaily() { // the same match-up and twist for everyone today
  const key = today(); let h = 2166136261; for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; const r = () => (h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) / 4294967296;
  const ids = Object.keys(CHARS), a = ids[r() * ids.length | 0], b = ids.filter(k => k !== a)[r() * (ids.length - 1) | 0], stages = Object.keys(Stage.ALL), st = stages[r() * stages.length | 0], tw = TWISTS[r() * TWISTS.length | 0];
  DAY = { key, a, b, st, tw: tw[0], name: tw[1], lv: 2 }; mode = 'daily'; bout = [a, b, st]; pick = a; wipe(begin);
}
const dailyScore = () => { const me = F[G.me]; return Math.round(me.hp / me.C.hp * 5000 + G.time / 6 + (G.stats ? G.stats.best * 120 + G.stats.perfect * 250 : 0)); };
// combo trials in training: the shared four, your two, then the full launch route
const TRIALS = id => { const T = strings(id).FIN; return [['PPPK', T.PPPK.call], ['PPKK', T.PPKK.call], ['PKK', T.PKK.call], ['KKPP', T.KKPP.call], ['KPK', T.KPK.call], ['PKPP', T.PKPP.call + ' (tight timing on the last hit)'], ['LAUNCH', 'Launch route: P, P, P, K, then P, P, K, K while they are in the air']]; };
function trialCheck(a, m) {
  if (G.level >= 0 || a.side !== G.me || !m.call) return; const L = TRIALS(a.id), st = PROG.stars[a.id] || (PROG.stars[a.id] = []), i = G.trial ?? Math.max(0, L.findIndex((_, k) => !st[k])), [q] = L[i] || [];
  const done = q === 'LAUNCH' ? a.nm === 'PPKK' && a.combo >= 8 : a.nm === q; if (!done) return;
  if (!st[i]) { st[i] = 1; keep(); } pop('TRIAL CLEAR!', '#ffd23f', a.side); Snd.play('tier'); G.trialT = tick; const nx = L.findIndex((_, k) => k > i && !st[k]); G.trial = nx >= 0 ? nx : (i + 1) % L.length;
}
const keyOf = k => (document.body.classList.contains('padon') ? { P: '□', K: '✕' } : touch ? { P: 'Punch', K: 'Kick' } : { P: 'J', K: 'K' })[k] || k;
function trialHud(g) {
  const f = F[G.me], st = PROG.stars[f.id] || [], L = TRIALS(f.id), i = G.trial ?? Math.max(0, L.findIndex((_, k) => !st[k])), [q, nm] = L[i]; const keys = q === 'LAUNCH' ? 'P P P K, then P P K K' : [...q].join(' ');
  g.fillStyle = 'rgba(21,11,28,.72)'; g.fillRect(360, 112, 560, 62); text(g, `TRIAL ${i + 1} OF ${L.length}:  ${keys.replace(/[PK]/g, c => keyOf(c))}`, 640, 132, 20, tick - (G.trialT ?? -99) < 50 ? '#5dffa0' : '#fff3e4', 'center', 4);
  text(g, nm, 640, 156, 15, '#c9b6d8', 'center', 4); text(g, L.map((_, k) => st[k] ? '★' : '☆').join(' '), 640, 190, 20, '#ffd23f', 'center', 4);
}
function gradeOf(won) { const me = F[G.me], s = G.stats || {}; if (!won) return me.wins ? 'C' : 'D'; const h = me.hp / me.C.hp; return G.perf || (h > .6 && (s.best || 0) >= 5) ? 'S' : h > .35 ? 'A' : 'B'; }
function tipOf() { const s = G.stats || {}, me = F[G.me];
  if ((s.thrown || 0) >= 2) return 'Tip: press Grab the moment they grab you to break it.'; if ((s.taken || 0) >= 6 && !me.cbUsed) return 'Tip: caught in a long combo? Press Super to use your Circuit Breaker, once a match.';
  if (!s.strings) return 'Tip: learned strings hit harder than mashing. Try ' + keyOf('P') + ' ' + keyOf('P') + ' ' + keyOf('P') + ' ' + keyOf('K') + '.'; if (!s.sig) return 'Tip: try your own string, ' + keyOf('K') + ' ' + keyOf('P') + ' ' + keyOf('K') + ', or the harder ' + keyOf('P') + ' ' + keyOf('K') + ' ' + keyOf('P') + ' ' + keyOf('P') + '.';
  if (!s.perfect) return 'Tip: press the last hit of a string just as the one before lands. That is a perfect link, with extra damage.'; if ((s.blocks || 0) < 4) return 'Tip: block, then hit back while they recover. Blocked specials leave them open.'; return 'Tip: after a stun string the next hit is free. Follow it with a launcher.'; }
const faces = {};
for (const id in CHARS) faces[id] = [0, 1, 2, 3].map(d => { const [c] = mk(52, 52), g = c.getContext('2d', { willReadFrequently: true }); g.save(); g.translate(id === 'terry' ? 26 : 23, 32); { const q = id === 'energex' ? .76 : .92; if (id === 'energex') g.translate(1, 5); g.scale(q, q); } HEAD[id](g, d > 2 ? 1 : 0, d); g.restore(); pixelate(c, g, LOOK[id]); return c; });
// portraits: still on the card until you point at one, then each runs his own little routine. [frame, pose changes]
const BUST = { allan: { hf: [30, 28], hn: [10, 40] }, vince: { hf: [34, 30], hn: [12, 38] }, shin: { hf: [30, 26], hn: [8, 40] }, energex: { hf: [36, 28], hn: [8, 42] }, ricky: { hf: [40, 14], hn: [16, 26] }, terry: { hf: [30, 34], hn: [10, 40] }, james: { hf: [10, 37], hn: [24, 31] }, song: { hf: [50, 6], hn: [4, 42] }, clem: { hf: [34, 22], hn: [2, 44] }, arbess: { hf: [30, 34], hn: [6, 42] }, dan: { hf: [44, 16], hn: [4, 42] } };
const ALIVE = {
  allan: [[0, { f: 0 }], [40, { f: 1, hd: .08 }], [60, { hf: [50, 10], l: .14, f: 1 }], [90, { f: 0 }], [150, { f: 0 }]],
  vince: [[0, { f: 0 }], [26, { hf: [30, 8], hn: [32, 14], hd: .14, f: 0 }], [58, { hf: [30, 8], hn: [32, 12], hd: .16, f: 0 }], [72, { hf: [22, -22], hn: [2, 42], hd: -.06, f: 4 }], [100, { hf: [24, -26], hn: [2, 42], hd: -.1, f: 4 }], [116, { hf: [48, 12], hd: .04, f: 1 }], [130, { f: 0 }], [150, { f: 0 }]],
  shin: [[0, { f: 0 }], [22, { hf: [34, 4], hd: .15, f: 0 }], [60, { hf: [34, 2], hd: .18, f: 0 }], [72, { hf: [34, 6], hd: -.08, f: 0 }], [84, { hf: [48, -4], l: .08, f: 1 }], [96, { hf: [44, 2], l: .05, f: 1 }], [112, { hf: [28, 34], hn: [-4, 42], hd: -.06, f: 4 }], [140, { f: 4 }], [150, { f: 0 }]],
  energex: [[0, { f: 0 }], [26, { hf: [40, 6], hd: .12, f: 0 }], [44, { hf: [42, 2], hd: .16, f: 0 }], [58, { hf: [46, 8], hd: -.12, f: 2 }], [74, { hf: [54, 0], l: .12, f: 1 }], [84, { hf: [46, -4], l: .06, f: 1 }], [94, { hf: [55, 2], l: .13, f: 1 }], [116, { hf: [34, -14], hn: [6, 42], hd: -.08, f: 4 }], [150, { f: 0 }]],
  arbess: [[0, { f: 4 }], [24, { hn: [-13, -9], hd: .06, f: 0 }], [58, { hn: [-13, -9], hd: -.06, f: 1 }], [80, { hd: .1, f: 2 }], [88, { h: 50, l: -.02, hf: [30, -32], hn: [-4, 46], hd: -.04, f: 0 }], [122, { h: 50, l: -.02, hf: [30, -32], hn: [-4, 46], hd: -.04, f: 0 }], [132, { h: 60, f: 4 }], [150, { f: 4 }]],
  dan: [[0, { f: 4 }], [30, { hf: [36, -8], hd: -.12, f: 4 }], [42, { hf: [30, -12], hd: -.16, f: 0 }], [56, { hf: [36, -8], hd: -.1, f: 4 }], [76, { hf: [52, 8], hn: [40, 18], l: .12, f: 1 }], [86, { hf: [46, 2], hn: [46, 12], l: .1, f: 1 }], [96, { hf: [54, 10], hn: [40, 18], l: .13, f: 1 }], [116, { hf: [48, 2], hn: [4, 42], hd: -.06, f: 4 }], [150, { f: 4 }]],
  clem: [[0, { f: 4 }], [30, { hf: [30, 10], hd: .12, f: 4 }], [62, { hf: [30, 8], hd: .14, f: 4 }], [76, { hf: [54, 6], l: .16, f: 1 }], [86, { hf: [44, 0], l: .1, f: 1 }], [96, { hf: [56, 8], l: .18, f: 1 }], [114, { h: 63, hd: -.14, f: 4 }], [122, { h: 58, hd: -.1, f: 4 }], [130, { h: 63, hd: -.14, f: 4 }], [150, { f: 4 }]],
  ricky: [[0, { f: 4 }], [40, { f: 5, hd: .1 }], [52, { hf: [24, 22], l: -.08, f: 1 }], [58, { hf: [66, 0], l: .2, f: 1 }], [66, { hf: [30, 20], hn: [58, 2], l: .16, f: 1 }], [76, { f: 1 }], [92, { f: 4, hd: -.12 }], [130, { f: 4 }], [150, { f: 4 }]],
  terry: [[0, { f: 4 }], [36, { hf: [22, 12], hn: [16, 16], hd: .06, f: 0 }], [48, { hf: [22, 20], hn: [16, 12], hd: -.1, f: 0 }], [60, { hf: [22, 12], hn: [16, 20], hd: .08, f: 4 }], [82, { hf: [40, -6], hn: [10, 40], hd: .18, f: 5 }], [112, { hf: [40, -6], hn: [10, 40], hd: .18, f: 5 }], [128, { f: 4, hd: -.1 }], [150, { f: 4 }]],
  james: [[0, { f: 5 }], [40, { f: 0, hd: -.14 }], [62, { f: 0, hd: .14 }], [80, { hf: [44, -8], l: -.05, f: 5 }], [94, { hf: [46, -14], l: -.05, f: 5 }], [98, { hf: [50, 0], l: .1, hd: .1, f: 5 }], [120, { hf: [48, -2], f: 5 }], [136, { f: 5 }], [150, { f: 5 }]],
  song: [[0, { f: 4 }], [34, { hf: [50, 0], hd: .12, f: 4 }], [46, { hf: [52, 12], hd: -.06, f: 4 }], [58, { hf: [50, 0], hd: .12, f: 1 }], [80, { hf: [26, -34], hn: [-16, 36], h: 66, l: -.08, hd: -.1, f: 1 }], [104, { hf: [28, -38], hn: [-16, 36], h: 66, l: -.08, hd: -.1, f: 4 }], [122, { f: 4 }], [150, { f: 4 }]]
};
const gate = $('#menu').classList; let mode = 'cpu', step_ = 'home', who = 'me', lobbied = false, duo = null, bout = null, busy = false, hot = null, bt = 0, drawn = ''; const still = matchMedia('(prefers-reduced-motion:reduce)');
// locked in: wind up, throw it, hold it. [wind-up, the pose they freeze on]
const LOCK = {
  allan: [{ hf: [16, 20], hn: [-22, 14], l: -.14, h: 58, f: 0 }, { hf: [52, -4], hn: [-18, 34], l: .12, h: 60, f: 1 }],
  vince: [{ hf: [14, 22], hn: [-20, 16], l: -.14, h: 58, f: 0 }, { hf: [46, -10], hn: [-20, 34], l: .12, h: 60, f: 1 }],
  shin: [{ hf: [14, 18], hn: [-22, 18], l: -.14, h: 58, f: 0 }, { hf: [50, 2], hn: [-20, 36], l: .12, h: 60, f: 0 }],
  energex: [{ hf: [16, 20], hn: [-22, 16], l: -.14, h: 58, f: 0 }, { hf: [49, -8], hn: [-18, 34], l: .12, h: 60, f: 1 }],
  ricky: [{ hf: [18, 16], hn: [-24, 8], l: -.16, h: 58, f: 0 }, { hf: [50, -6], hn: [4, 32], l: .16, h: 60, f: 1 }],
  terry: [{ hf: [24, 40], hn: [4, 44], l: .2, h: 52, f: 0 }, { hf: [35, -45], hn: [4, 36], l: .04, h: 66, hd: -.1, f: 1 }],
  james: [{ hf: [14, 10], hn: [-18, 14], l: -.14, h: 58, f: 5 }, { hf: [48, -2], hn: [30, 28], l: .12, h: 58, op: 1, f: 5 }],
  song: [{ hf: [16, 24], hn: [-20, 24], l: -.12, h: 56, f: 0 }, { hf: [44, -26], hn: [-20, 32], l: .08, h: 64, f: 1 }],
  clem: [{ hf: [10, 8], hn: [-26, 20], l: -.16, h: 58, f: 0 }, { hf: [49, 4], hn: [18, 30], l: .14, h: 58, f: 1 }],
  arbess: [{ hf: [26, 36], hn: [4, 40], l: .16, h: 50, f: 0 }, { hf: [38, -34], hn: [-32, -28], l: -.04, h: 64, hd: -.12, f: 1 }],
  dan: [{ hf: [18, 6], hn: [-20, 20], l: -.14, h: 58, f: 0 }, { hf: [48, -22], hn: [-24, 34], l: .04, h: 60, f: 1 }]
};
function bust(id, face, t = -1, c = $('#bust-' + id), held = null) {
  const g = c.getContext('2d', { willReadFrequently: true }), base = { h: 60, l: .02, ...BUST[id] }; let q = P({ ...base, f: id === 'james' && face ? 5 : face }), cl = {};
  if (t >= 0) {
    const K = ALIVE[id], w = t % 150; let i = 0; while (i < K.length - 2 && w >= K[i + 1][0]) i++; let u = clamp((w - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1); u = u * u * (3 - 2 * u); q = lerpPose(P({ ...base, ...K[i][1] }), P({ ...base, ...K[i + 1][1] }), u); q.f = (u > .5 ? K[i + 1] : K[i])[1].f;
    const k = Math.min(1, t / 12); q.h += (MX.sin(t * .13) * 1.6 + MX.sin(k * Math.PI) * 5) * k; q.l += MX.sin(t * .065) * .02; cl = { sw: MX.sin(t * .1) * 4, sv: 0, tie: [6 + MX.sin(t * .1) * 5, -26], tv: [0, 0] };
  }
  if (held !== null) { const B = P(base), [w, z] = LOCK[id].map(k => P({ ...base, ...k })), e = u => 1 - (1 - u) ** 3; q = held < 11 ? lerpPose(B, w, e(held / 11)) : held < 17 ? lerpPose(w, z, e((held - 11) / 6)) : lerpPose(z, z, 0); if (held >= 17 && held < 27) { const k = (27 - held) / 10; q.x += MX.sin(held * 2.4) * 2.6 * k; q.hfx += 7 * k * k; } q.f = (held < 11 ? LOCK[id][0] : LOCK[id][1]).f; cl = { sw: held < 28 ? MX.sin(held * .4) * 6 : 0, sv: 0, tie: [10, -20], tv: [0, 0] }; }
  cl.flip = c.id === 'vfoe'; const LK = id === 'arbess' && t >= 0 && t % 150 > 83 && t % 150 < 129 ? LOOK.arbarmy : LOOK[id]; g.clearRect(0, 0, c.width, c.height); g.save(); g.translate((id === 'terry' ? 112 : 104) + (c.width - 230) / 2, 330); g.scale(1.75, 1.75); drawFigure(g, LK, q, cl); g.restore(); pixelate(c, g, LK);
}
// behind the menus: one dark installation, seen close up. Sun on the panels, power down the cable, through the inverter and into the battery stack. The camera moves along it as you go deeper
const makeIn = $('#online'), fireC = $('#fire'), fireG = fireC.getContext('2d'); let flare = .9, ft = 0;
const WW = 2400, WH = 1440, SUN = [430, 200], INV = [1560, 360, 300, 410], BAT = [1990, 400, 300, 168, 5];
const VIEW = { gate: [800, 560, 1560, 900, .3], home: [700, 640, 1180, 720, .4], opts: [1440, 850, 860, 540, .56], me: [1690, 640, 900, 560, .47], foe: [1870, 900, 860, 540, .47], set: [2130, 900, 720, 470, .46], online: [1400, 800, 1000, 620, .72] };
const shot_ = { x: 330, y: 300, z: 0, d: .2, on: 0 };
const wire_ = (...c) => { const o = []; let L = 0; for (const [a, b, d, e] of c) for (let i = o.length ? 1 : 0; i <= 50; i++) { const t = i / 50, u = 1 - t, p = [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * d[k] + t * t * t * e[k]); if (o.length) L += Math.hypot(p[0] - o[o.length - 1][0], p[1] - o[o.length - 1][1]); o.push([p[0], p[1], L]); } return o; };
const DC = wire_([[1235, 880], [1330, 960], [1290, 1060], [1420, 1060]], [[1420, 1060], [1580, 1060], [1640, 1010], [1640, 770]]), AC = wire_([[1780, 770], [1780, 1010], [1800, 1180], [1900, 1180]], [[1900, 1180], [1950, 1180], [1950, 1150], [2000, 1150]]);
const along = (P, l) => { let a = 0, b = P.length - 1; while (b - a > 1) { const m = a + b >> 1; P[m][2] < l ? a = m : b = m; } const p = P[a], q = P[b], t = clamp((l - p[2]) / (q[2] - p[2] || 1), 0, 1); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
const PQ = [[250, 690], [1120, 500], [1440, 850], [120, 1330]], pan = (u, v) => { v = v * (.72 + .28 * v); const a = 1 - u, b = 1 - v; return [0, 1].map(k => (PQ[0][k] * a + PQ[1][k] * u) * b + (PQ[3][k] * a + PQ[2][k] * u) * v); };
const quad = (g, a, b, c, d) => { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); };
const make = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const glowOf = rgb => make(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [o, a] of [[0, 1], [.12, .72], [.3, .3], [.6, .08], [1, 0]]) q.addColorStop(o, `rgba(${rgb},${a})`); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
let ART = null;
function paintArt() {
  const GOLD = glowOf('255,186,84'), CYAN = glowOf('96,222,255'), LIME = glowOf('120,255,150'), WHITE = glowOf('255,246,224');
  const beam = make(96, 384, (g, w, h) => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = y / h, half = .1 + .38 * v, q = (x / w - .5) / half, a = Math.exp(-q * q * 5) * Math.min(1, v * 9) * (1 - v) ** 1.25, i = (y * w + x) * 4; im.data[i] = 255; im.data[i + 1] = 206 - v * 40; im.data[i + 2] = 130 - v * 50; im.data[i + 3] = a * 255; } g.putImageData(im, 0, 0); });
  const lin = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
  const back = make(WW / 12, WH / 12, (g, w, h) => { // far away, so soft: painted tiny and blown up
    g.scale(1 / 12, 1 / 12); g.fillStyle = lin(g, 0, 0, WW, WH * .7, [0, '#a8541c'], [.2, '#5a2b2c'], [.42, '#1e2038'], [.7, '#0c1424'], [1, '#070b15']); g.fillRect(0, 0, WW, WH);
    for (const [x, y, r, c] of [[620, 420, 60, '#ffb45a'], [900, 300, 40, '#ff9a4a'], [1120, 380, 54, '#c86a3a'], [1330, 240, 36, '#8a5a5a'], [760, 180, 34, '#ffcf8a'], [2330, 260, 60, '#1c4a66'], [1480, 180, 40, '#3a4668']]) { g.globalAlpha = .3; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.globalAlpha = 1;
    g.fillStyle = '#0b101c'; g.beginPath(); g.moveTo(0, 640); g.lineTo(520, 520); g.lineTo(900, 560); g.lineTo(1180, 440); g.lineTo(1300, 500); g.lineTo(1300, WH); g.lineTo(0, WH); g.fill();
    g.fillStyle = lin(g, 1300, 0, WW, 0, [0, '#1b2740'], [.5, '#111a2c'], [1, '#0b1220']); g.fillRect(1300, 0, 1100, WH); g.fillStyle = lin(g, 0, 1240, 0, WH, [0, '#0a101b'], [1, '#05080f']); g.fillRect(1300, 1240, 1100, 200);
  });
  const base = make(WW, WH, g => {
    g.imageSmoothingQuality = 'high'; g.drawImage(back, 0, 0, WW, WH);
    for (let x = 1400; x < WW; x += 170) { g.fillStyle = '#05080f'; g.globalAlpha = .4; g.fillRect(x, 0, 4, 1240); g.fillStyle = '#5b78a8'; g.globalAlpha = .1; g.fillRect(x + 4, 0, 2, 1240); } g.globalAlpha = 1;
    // the panel: thick frame, cells, bus bars, and the sun coming off the near corner
    const at = (u, v) => pan(u, v), lo = p => [p[0] + 6, p[1] + 46];
    g.fillStyle = '#04070d'; quad(g, at(0, 1), at(1, 1), lo(lo(at(1, 1))), lo(lo(at(0, 1)))); g.fill();
    g.fillStyle = lin(g, 120, 0, 1440, 0, [0, '#8d97a8'], [.4, '#5c687c'], [1, '#2c3648']); quad(g, at(0, 1), at(1, 1), lo(at(1, 1)), lo(at(0, 1))); g.fill();
    g.fillStyle = lin(g, 250, 600, 1400, 1100, [0, '#fff0cf'], [.3, '#aab4c4'], [1, '#48556b']); quad(g, at(0, 0), at(1, 0), at(1, 1), at(0, 1)); g.fill();
    const NX = 12, NY = 7;
    for (let k = 0; k < 2; k++) { const a = k * .5 + .009, b = k * .5 + .491; g.fillStyle = '#060b18'; quad(g, at(a, .022), at(b, .022), at(b, .98), at(a, .98)); g.fill(); }
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
      const k = i / (NX / 2) | 0, a0 = k * .5 + .014, w = .472 / (NX / 2), q = i % (NX / 2), u = a0 + q * w, v0 = .032 + j * .134, v1 = v0 + .127, c = at(u + w / 2, v0 + .06), d = clamp(1 - Math.hypot(c[0] - 430, c[1] - 700) / 1050, 0, 1), m = (r, s) => Math.round(r + (s - r) * d ** 1.5);
      g.fillStyle = `rgb(${m(9, 74)},${m(24, 92)},${m(66, 150)})`; quad(g, at(u + .002, v0), at(u + w - .002, v0), at(u + w - .002, v1), at(u + .002, v1)); g.fill();
      g.strokeStyle = `rgba(${m(120, 255)},${m(170, 226)},${m(230, 190)},${.16 + d * .3})`; g.lineWidth = 1.6; for (const z of [.25, .5, .75]) { g.beginPath(); g.moveTo(...at(u + w * z, v0)); g.lineTo(...at(u + w * z, v1)); g.stroke(); }
      g.lineWidth = .8; for (let z = 1; z < 7; z++) { g.globalAlpha = .45; g.beginPath(); g.moveTo(...at(u + .002, v0 + .127 * z / 7)); g.lineTo(...at(u + w - .002, v0 + .127 * z / 7)); g.stroke(); } g.globalAlpha = 1;
    }
    // cables, clipped to the wall
    for (const P of [DC, AC]) for (const [c, w, o] of [['#03050a', 34, 7], ['#1a2233', 26, 0], ['#3a475e', 7, -7]]) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1] + o) : g.moveTo(p[0], p[1] + o)); g.stroke(); }
    const body = (x, y, w, h, r) => { g.fillStyle = '#02040a'; g.globalAlpha = .55; g.beginPath(); g.roundRect(x + 14, y + 20, w, h, r); g.fill(); g.globalAlpha = 1; g.fillStyle = lin(g, x, y, x + w, y + h, [0, '#75829a'], [.12, '#46536a'], [.55, '#27324a'], [1, '#141c2c']); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.strokeStyle = '#a9bad0'; g.globalAlpha = .5; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + 2, y + h - r); g.lineTo(x + 2, y + r); g.quadraticCurveTo(x + 2, y + 2, x + r, y + 2); g.lineTo(x + w - r, y + 2); g.stroke(); g.globalAlpha = 1; };
    { const [x, y, w, h] = INV; body(x, y, w, h, 20); g.fillStyle = '#03070f'; g.beginPath(); g.roundRect(x + 34, y + 46, w - 68, 150, 10); g.fill(); g.strokeStyle = '#0a111e'; g.lineWidth = 7; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(x + 48, y + 250 + i * 19); g.lineTo(x + w - 48, y + 250 + i * 19); g.stroke(); } for (const q of [80, 220]) { g.fillStyle = '#0a101b'; g.fillRect(x + q - 22, y + h - 4, 44, 26); g.fillStyle = '#3a475e'; g.fillRect(x + q - 22, y + h - 4, 44, 4); } }
    { const [x, y, w, h, n] = BAT; for (let i = 0; i < n; i++) { const Y = y + i * (h + 4); body(x, Y, w, h, 10); g.fillStyle = '#0a101b'; g.fillRect(x + 20, Y + h - 30, w - 40, 5); g.fillStyle = '#03070f'; g.beginPath(); g.roundRect(x + 34, Y + 48, w - 68, 54, 6); g.fill(); } body(x, y - 62, w, 58, 12); g.fillStyle = '#0a101b'; g.fillRect(x - 6, y + n * (h + 4), w + 12, 22); }
  });
  ART = { base, beam, GOLD, CYAN, LIME, WHITE };
}
const motes = Array.from({ length: 34 }, (_, i) => { const r = k => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; return { x: r(1), y: r(2), s: 2 + r(3) ** 3 * 16, v: .3 + r(4) * .8, p: r(5) * 6.28 }; });
function stepFire() {
  if (!ART) paintArt(); const W = innerWidth, H = innerHeight, q = Math.min(1, 960 / Math.max(W, H)), w = Math.round(W * q), h = Math.round(H * q), g = fireG; if (fireC.width !== w || fireC.height !== h) { fireC.width = w; fireC.height = h; }
  const t = ft += 1 / 30, beat = still.matches ? 0 : Snd.beat, c = shot_, on = makeIn.hidden ? gate.contains('gate') ? 'gate' : step_ === 'pick' ? who === 'foe' ? 'foe' : 'me' : step_ : 'online', V = VIEW[on] || VIEW.home; flare *= .94;
  // in close: fill the screen with the shot, never past the edge of the picture
  const tall = h > w, Z = Math.max(w / V[2], h / (V[3] * (tall ? 1.45 : 1))), k = !c.on || still.matches ? 1 : .055; if (!c.on) { c.z = Z * (still.matches ? 1 : 1.25); c.x = V[0]; c.y = V[1]; c.d = V[4]; c.on = 1; }
  const far = Math.min(1, Math.hypot(V[0] - c.x, V[1] - c.y) / 700); c.x += (V[0] - c.x) * k; c.y += (V[1] - c.y) * k; c.z += (Z * (1 - far * .16) - c.z) * k; c.d += (V[4] - c.d) * k;
  const z = Math.max(c.z * (1 + .025 * Math.sin(t * .23)), w / WW, h / WH), hw = w / z / 2, hh = h / z / 2, X = clamp(c.x + Math.sin(t * .19) * 26, hw, WW - hw), Y = clamp(c.y + Math.cos(t * .16) * 16, hh, WH - hh);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(ART.base, X - hw, Y - hh, hw * 2, hh * 2, 0, 0, w, h);
  g.setTransform(z, 0, 0, z, w / 2 - X * z, h / 2 - Y * z); g.globalCompositeOperation = 'lighter';
  const L = X - hw, R = X + hw, T = Y - hh, B = Y + hh, glow = (s, x, y, r, a) => { if (a < .01 || x + r < L || x - r > R || y + r < T || y - r > B) return; g.globalAlpha = Math.min(1, a); g.drawImage(s, x - r, y - r, r * 2, r * 2); };
  // the sun and its rays, turning slowly through the haze
  const pulse = 1 + beat * .1 + flare * .35;
  if (L < 1700) {
    for (let i = 0; i < 6; i++) { const a = -1.2 + i * .24 + Math.sin(t * .13 + i * 1.7) * .05, l = 1500 + 260 * Math.sin(i * 2.4), ww = 210 + 120 * Math.sin(i * 1.9 + t * .2); g.save(); g.translate(...SUN); g.rotate(a); g.globalAlpha = clamp((.25 + .15 * Math.sin(t * .5 + i * 2.1)) * pulse, 0, 1); g.drawImage(ART.beam, -ww / 2, 0, ww, l); g.restore(); }
    glow(ART.GOLD, SUN[0], SUN[1], 640 * pulse, .75); glow(ART.WHITE, SUN[0], SUN[1], 230 * pulse, 1);
    // light sliding over the glass, and each row handing its power on
    g.save(); quad(g, pan(0, 0), pan(1, 0), pan(1, 1), pan(0, 1)); g.clip(); const s = (t * .11) % 1.5 - .25; for (const [d, wd, a] of [[0, .09, .17], [.13, .03, .12]]) { g.globalAlpha = a * pulse; g.fillStyle = '#ffe2b0'; quad(g, pan(s + d + .1, 0), pan(s + d + wd + .1, 0), pan(s + d + wd - .14, 1), pan(s + d - .14, 1)); g.fill(); } glow(ART.GOLD, 520, 760, 420, .34 * pulse);
    for (let j = 0; j < 7; j++) { const v = .0955 + j * .134, u = (t * .2 + j * .29) % 1.25; for (let n = 0; n < 9; n++) { const p = u - n * .012; if (p > 0 && p < 1) glow(ART.CYAN, ...pan(p, v), 30 - n * 2, .5 - n * .05); } } g.restore();
  }
  // power in the cables
  for (const [P, S, n, sp, col] of [[DC, ART.GOLD, 4, 250, '#ffa63d'], [AC, ART.LIME, 3, 210, '#5dffa0']]) { const len = P[P.length - 1][2]; if (P === DC ? R < 1150 : R < 1650) continue; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = col; g.lineCap = 'round'; g.globalAlpha = .1; g.lineWidth = 30; g.stroke(); g.globalAlpha = .5; g.lineWidth = 3.5; g.stroke(); for (let i = 0; i < n; i++) { const a = (t * sp + i * len / n) % len; for (let m = 0; m < 14; m++) { const l = a - m * 11; if (l > 0) glow(m ? S : ART.WHITE, ...along(P, l), (m ? 46 : 34) - m * 2, (.62 - m * .042) * (1 + flare * .4)); } } }
  if (R > INV[0] - 200) { // the inverter turning it into something useful
    const [x, y, ww] = INV; glow(ART.CYAN, x + ww / 2, y + 120, 330, .2 * pulse); g.save(); g.beginPath(); g.rect(x + 38, y + 50, ww - 76, 142); g.clip(); g.strokeStyle = '#2a7f9c'; g.lineWidth = 1; g.globalAlpha = .35; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(x + 34 + i * 29, y + 46); g.lineTo(x + 34 + i * 29, y + 196); g.stroke(); } for (const [lw, a, ph] of [[13, .16, 0], [4, .95, 0], [3, .3, 2.1]]) { g.strokeStyle = '#6fe6ff'; g.lineWidth = lw; g.globalAlpha = a; g.beginPath(); for (let i = 0; i <= 58; i++) { const Xx = x + 34 + i * 4, Yy = y + 121 + Math.sin(i * .22 - t * 3.2 + ph) * 44; i ? g.lineTo(Xx, Yy) : g.moveTo(Xx, Yy); } g.stroke(); } g.restore();
    for (let i = 0; i < 3; i++) glow(ART.LIME, x + ww / 2 - 30 + i * 30, y + 222, 16, .5 + .5 * Math.sin(t * 4 - i * 1.3));
  }
  if (R > BAT[0] - 250) { // and the stack filling from the bottom up
    const [x, y, ww, hh_, n] = BAT, full = clamp((t * .075) % 1.25, 0, 1) * n * 8, done = (t * .075) % 1.25 > 1; glow(ART.LIME, x + ww / 2, y + n * hh_ - full / 8 * hh_ * .8, 430, .16 * pulse + (done ? .1 : 0));
    for (let i = 0; i < n; i++) { const Yy = y + (n - 1 - i) * (hh_ + 4) + 56, f = clamp(full - i * 8, 0, 8), bw = (ww - 84) / 8; for (let b = 0; b < 8; b++) { const a = clamp(f - b, 0, 1); g.globalAlpha = .06 + a * (.62 + (done ? .2 * Math.sin(t * 6) : 0) + beat * .12); g.fillStyle = '#58ef92'; g.fillRect(x + 42 + b * bw, Yy, bw - 5, 38); } if (f > 0) glow(ART.LIME, x + 42 + f * bw, Yy + 19, f < 8 ? 74 : 40, f < 8 ? .6 : .14); }
  }
  // dust hanging in the light, out of focus
  g.setTransform(1, 0, 0, 1, 0, 0); for (const m of motes) { const px = ((m.x + t * .006 * m.v - X / 2600 * (.5 + m.s / 16)) % 1 + 1) % 1 * w, py = ((m.y - t * .009 * m.v - Y / 1900 * (.5 + m.s / 16)) % 1 + 1) % 1 * h, r = m.s * h / 420; g.globalAlpha = clamp((.13 + .1 * Math.sin(t * .8 + m.p)) * (1 + flare), 0, 1); g.drawImage(X > 1550 ? ART.CYAN : ART.GOLD, px - r, py - r, r * 2, r * 2); }
  // then bring the lights down, most of all in the middle, so the menu always wins
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; const dim = clamp(c.d - flare * .12, 0, .9); g.fillStyle = `rgba(5,8,16,${dim})`; g.fillRect(0, 0, w, h); const vg = g.createRadialGradient(w / 2, h * .56, Math.min(w, h) * .1, w / 2, h * .5, Math.hypot(w, h) * .56); vg.addColorStop(0, 'rgba(5,8,16,.3)'); vg.addColorStop(.5, 'rgba(5,8,16,.08)'); vg.addColorStop(1, 'rgba(3,5,10,.72)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
}
{ const sc = document.querySelector('.card.soon'); if (sc) { const b = document.createElement('button'); b.className = 'card'; b.dataset.id = 'allan'; b.innerHTML = '<canvas id="bust-allan" width="230" height="230"></canvas><b>Allan</b><i></i>'; sc.replaceWith(b); } }
let sized = '';
function stepBusts() {
  if (!makeIn.hidden && fireC.parentNode !== makeIn) makeIn.prepend(fireC); else if (makeIn.hidden && fireC.parentNode === makeIn) $('#menu').prepend(fireC);
  if (($('#menu').hidden && makeIn.hidden) || ++bt % 2) return; const now_ = [innerWidth, innerHeight, step_, who, makeIn.hidden, gate.contains('gate')].join(); if (!still.matches || sized !== now_) { sized = now_; stepFire(); } if ($('#menu').hidden) return;
  if ((step_ !== 'pick' && step_ !== 'set') || duo) return; faceOff(); if (still.matches) return;
  BIG.forEach((q, k) => { if (q.h !== null) { if (q.h < 30) { q.h += 2; if (q.h === 12) { Snd.play('whiffH'); const v = document.querySelectorAll('.vcard')[k]; v.classList.remove('struck'); void v.offsetWidth; v.classList.add('struck'); } bust(q.id, 4, -1, $(k ? '#vfoe' : '#vme'), q.h); } } else if (q.id && q.id !== 'any') bust(q.id, 4, q.t += 2, $(k ? '#vfoe' : '#vme')); }); if (step_ === 'set' && (tt += 2) % 4 === 0) tour();
}
document.querySelectorAll('.card:not(.soon)').forEach(b => {
  b.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') hot = b.dataset.id; }); b.addEventListener('pointerleave', () => { hot = null; });
  b.addEventListener('focus', () => { if (b.matches(':focus-visible')) hot = b.dataset.id; }); b.addEventListener('blur', () => { hot = null; }); b.addEventListener('click', () => { if (touch) hot = null; flare = Math.max(flare, .55); });
});
// the menu is three short steps: how to play, who's fighting, then where and how hard. One grid does both picks
const ORDER = { home: 0, opts: 1, pick: 1, set: 2 }, LEVELS = ['Easy', 'Normal', 'Hard'], AREN = ['any', ...Object.keys(Stage.ALL)], placeOf = id => id === 'any' ? 'Random' : Stage.ALL[id].name, anyStage = () => { const L = Object.keys(Stage.ALL).filter(k => k !== wasAt); return wasAt = L[Math.random() * L.length | 0]; }, nameOf = id => id === 'any' ? 'Random' : LOOK[id].name[0] + LOOK[id].name.slice(1).toLowerCase();
function go(s, w = 'me') {
  const step_was = step_;
  $('#menu').classList.toggle('bk', ORDER[s] + (w === 'foe') / 2 < ORDER[step_] + (who === 'foe') / 2); if (s === step_ && w !== who) { const h = $('#ask'); h.classList.remove('nudge'); void h.offsetWidth; h.classList.add('nudge'); } if (s !== 'set') duo = null; if (s !== 'home' || w !== 'x') bout = null;
  step_ = s; who = w; hot = null; for (const e of document.querySelectorAll('#menu .step')) e.hidden = !e.dataset.step.split(' ').includes(s); fpick = s === 'pick' && w === 'foe' && step_was === 'set' ? rival : null; tapped = null; const mc = $('#menu').classList; mc.toggle('picking', s === 'pick'); mc.toggle('setting', s === 'set'); mc.toggle('foeturn', w === 'foe' && s === 'pick'); $('#menu h1').hidden = $('#cog').hidden = s !== 'home'; $('#menu').scrollTop = 0; menu();
  const f = s === 'home' ? '#quick' : s === 'pick' ? '#cards .card[data-id=' + (w === 'foe' && rival !== 'any' ? rival : pick) + ']' : s === 'set' ? '#go' : '[data-step=opts] .sback'; if (!gate.contains('gate')) $(f).focus({ preventScroll: true });
}
const later = (ms, f) => { busy = true; setTimeout(() => { busy = false; f(); }, still.matches ? 0 : ms); };
function chosen(b, f, ms = 230) { // the thing you tapped flashes, everything around it gets out of the way, then the next screen comes in
  if (busy) return; const box = b.closest('.step'); box.classList.add('leaving'); b.classList.add('picked'); later(ms, () => { box.classList.remove('leaving'); b.classList.remove('picked'); f(); });
}
function wipe(f) { // a slash across the screen, with the fight behind it
  if (busy) return; const w = $('#wipe'); if (still.matches) return f(); w.hidden = false; w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); Snd.play('whiffH'); busy = true; setTimeout(() => { busy = false; f(); }, 260); setTimeout(() => { w.hidden = true; w.classList.remove('go'); }, 640);
}
function quick() { // shuffle the lot, land on a match-up, go
  if (busy) return; mode = 'cpu'; const ids = roster(), any = L => L[Math.random() * L.length | 0], deal = () => { const a = any(ids); return [a, any(ids.filter(q => q !== a)), any(AREN.slice(1))]; }, end = deal(); let n = 0;
  duo = end; go('set'); $('#menu').classList.add('roll'); $('#rollto').textContent = ''; busy = true;
  const land = () => { duo = bout = end; menu(); [0, 1].forEach(k => bust(end[k], 4, -1, $(k ? '#vfoe' : '#vme'), 40)); $('#menu').classList.add('landed'); $('#rollto').textContent = Stage.ALL[end[2]].name; Snd.play('hitH'); setTimeout(() => { busy = false; wipe(() => { begin(); duo = null; $('#menu').classList.remove('roll', 'landed'); }); }, 850); };
  const spin1 = () => { if (++n > 13 || still.matches) return land(); duo = deal(); faceOff(); Snd.play('move'); setTimeout(spin1, 45 + n * 6); }; spin1();
}
function choose(m) { mode = m; go('pick'); }
function back() { if (busy) return; Snd.play('move'); if (step_ === 'set') go('pick', 'foe'); else if (step_ === 'pick' && who === 'foe') go('pick'); else if (step_ === 'pick' && mode === 'online' && lobbied) Net.open(); else go('home'); }
function took(id) { // a tap on a card
  Snd.init(); Snd.play('move');
  if (who === 'me') { if (rival === id) rival = pick !== id ? pick : 'any'; pick = id; save(); if (mode === 'online') { menu(); return Net.open(); } if (mode === 'arcade') return startLadder(); return go('pick', 'foe'); }
  if (id === pick) return go('pick'); rival = id; save(); go('set');
}
const [tourC, tourG] = mk(640, 360); let tt = 0; // the real stage, live, with the camera wandering up and down it
function dice(c) { // the Random tile: a slice of every stage with a question mark over the lot
  const g = c.getContext('2d'), K = Object.keys(Stage.ALL), w = c.width / K.length, [q] = mk(240, 105); K.forEach((k, i) => { Stage.thumb(q, k); g.save(); g.beginPath(); g.moveTo(i * w + 9, 0); g.lineTo(i * w + w + 9, 0); g.lineTo(i * w + w - 9, c.height); g.lineTo(i * w - 9, c.height); g.clip(); g.drawImage(q, 120 - w / 2 - 12, 0, w + 24, 105, i * w - 12, 0, w + 24, c.height); g.restore(); }); g.fillStyle = 'rgba(18,9,26,.42)'; g.fillRect(0, 0, c.width, c.height); g.font = `86px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#150b1c'; g.strokeText('?', c.width / 2, c.height / 2 + 4); g.fillStyle = '#ffd23f'; g.fillText('?', c.width / 2, c.height / 2 + 4);
}
const reel = (box, on) => { // stills only, painted once: the big picture above does the moving
  if (!box.childElementCount) for (const id of AREN) { const b = document.createElement('button'), c = document.createElement('canvas'), n = document.createElement('b'); b.type = 'button'; b.dataset.g = id; c.width = 240; c.height = 105; c.setAttribute('aria-hidden', 'true'); n.textContent = placeOf(id); b.append(c, n); Stage.see(null, []); if (id === 'any') dice(c); else Stage.thumb(c, id); b.addEventListener('click', () => on(id)); box.append(b); }
  for (const b of box.children) { const me = b.dataset.g === arena; if (me && b.getAttribute('aria-pressed') !== 'true') box.scrollTo({ left: b.offsetLeft - box.offsetLeft - (box.clientWidth - b.offsetWidth) / 2, behavior: still.matches ? 'auto' : 'smooth' }); b.setAttribute('aria-pressed', me); }
};
const toStage = id => { if (id === arena) return; Snd.init(); Snd.play('move'); const c = $('#ststage'); c.classList.remove('nx', 'pv'); void c.offsetWidth; c.classList.add(AREN.indexOf(id) > AREN.indexOf(arena) ? 'nx' : 'pv'); arena = id; save(); menu(); };
function tour(el = $('#ststage canvas')) { const q = el.getContext('2d'); Stage.see(null, [{ id: pick }, { id: rival }]); const any = arena === 'any', K = Object.keys(Stage.ALL), at = any ? K[(still.matches ? 0 : tt / 42 | 0) % K.length] : arena; Stage.ALL[at].draw(tourG, still.matches ? 160 : 160 - Math.cos(tt * .011) * 150, still.matches ? 60 : tt); q.drawImage(tourC, 0, 42, 640, 280, 0, 0, 640, 280); if (any) { q.fillStyle = 'rgba(14,7,22,.5)'; q.fillRect(0, 0, 640, 280); q.font = `170px ${FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = 24; q.strokeStyle = '#150b1c'; q.strokeText('?', 320, 138); q.fillStyle = '#ffd23f'; q.fillText('?', 320, 138); } }
const BIG = [{ id: 0, t: 0, h: null }, { id: 0, t: 0, h: null }], locked = k => step_ === 'set' || (k ? !!tapped && who === 'foe' : who === 'foe' || !!tapped); let tapped = null, fpick = null, thumbs = false;
// who the two big spots show: the shuffle, the final pair, or whoever is being looked at while you choose
const bigs = () => duo ? duo : step_ === 'set' ? [pick, rival] : who === 'me' ? [tapped || hot || pick, null] : [pick, tapped || (hot !== pick && hot) || fpick];
function faceOff() {
  const V = document.querySelectorAll('.vcard'); bigs().slice(0, 2).forEach((id, k) => { const B = BIG[k], c = $(k ? '#vfoe' : '#vme'); const lk = !!id && id !== 'any' && !duo && locked(k); if (lk && (B.h === null || B.id !== id)) { B.h = still.matches ? 40 : 0; if (B.id === id && still.matches) bust(id, 4, -1, c, 40); } else if (!lk) B.h = null; if (B.id === id && B.m === mode) return; B.id = id; B.m = mode; B.t = -2; const blank = !id, any = id === 'any';
    V[k].querySelector('b').textContent = blank ? 'Opponent' : nameOf(id); V[k].style.setProperty('--c', BG[id] || '#565560'); if (k) V[1].querySelector('u').textContent = mode === 'online' ? 'Online' : mode === 'duo' ? 'Player 2' : 'CPU'; V[k].classList.toggle('none', blank); V[k].classList.toggle('any', any || blank);
    if (blank || any) { const g = c.getContext('2d'); g.clearRect(0, 0, 340, 230); g.fillStyle = blank ? '#8d7a9c' : '#ffd23f'; g.font = `150px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 170, 112); } else if (duo) { const g = c.getContext('2d'); g.clearRect(0, 0, 340, 230); g.drawImage($('#bust-' + id), 55, 0); } else bust(id, 4, -1, c, B.h);
    if (!duo) { c.classList.remove('swap'); void c.offsetWidth; c.classList.add('swap'); } });
}
function menu() {
  const second = who === 'foe' && step_ === 'pick', F_ = tapped && second ? tapped : fpick; if (!thumbs) { thumbs = true; for (const id in BUST) bust(id, CHARS[id] ? 0 : 4); }
  document.querySelectorAll('.card:not(.soon)').forEach(b => { const id = b.dataset.id, me = second && id === pick, foe = second && !me && id === F_; b.classList.toggle('me', me); b.classList.toggle('foe', foe); b.setAttribute('aria-pressed', me || foe); b.querySelector('i').textContent = me ? (mode === 'duo' ? 'P1' : 'You') : foe ? (mode === 'duo' ? 'P2' : 'CPU') : ''; const lv = mastery(id); let sb = b.querySelector('.mst'); if (lv && !sb) { sb = document.createElement('s'); sb.className = 'mst'; b.appendChild(sb); } if (sb) sb.textContent = lv ? 'LV ' + lv : ''; });
  $('#ask').textContent = step_ === 'set' ? 'Pick your stage' : second ? mode === 'train' ? 'Pick who to train on' : 'Now pick your opponent' : 'Pick your fighter'; $('#any').style.visibility = second ? 'visible' : 'hidden';
  if (arena !== 'any') { Stage.id = arena; Snd.stage(arena); }
  $('#ststage b').textContent = placeOf(arena); $('#stlevel b').textContent = LEVELS[level]; $('#stlevel').hidden = mode === 'train' || mode === 'duo'; if (drawn !== arena) { drawn = arena; $('#ststage .pips').innerHTML = AREN.map(k => `<i${k === arena ? ' class="on"' : ''}></i>`).join(''); } if (step_ === 'set') { reel($('#streel'), toStage); tour(); }
  faceOff();
  document.querySelectorAll('[data-snd]').forEach(b => { const on = Snd.opt[b.dataset.snd]; b.setAttribute('aria-pressed', on); b.textContent = (b.dataset.snd === 'music' ? 'Music ' : 'Sound ') + (on ? 'on' : 'off'); });
}
// whatever has focus in a menu is always drawn as selected, even when the browser decides a mouse user doesn't need the ring (it used to vanish after clicking back to the menu)
addEventListener('focusin', e => { const t = e.target; if (t && t.classList && t.matches('button')) { for (const q of document.querySelectorAll('.sel')) q.classList.remove('sel'); t.classList.add('sel'); } });
addEventListener('focusout', e => { const t = e.target; if (t && t.classList) t.classList.remove('sel'); });
function show(id) { for (const s of ['menu', 'pause', 'over', 'online']) $('#' + s).hidden = s !== id; document.body.classList.toggle('playing', !id); if (id === 'pause' || id === 'over') $('#' + id + ' button').focus({ preventScroll: true }); }
const goBig = () => { // Android: fill the screen and turn it sideways. iPhones ignore this, so the turn-your-phone hint covers them.
  const d = document.documentElement; if (!touch || !d.requestFullscreen) return;
  try { Promise.resolve(document.fullscreenElement || d.requestFullscreen({ navigationUI: 'hide' })).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => {}); } catch (e) {}
};
const ALTL = {}, hue = (h, d) => { const n = parseInt(h.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; const a = [[r, g, b], [b, r, g], [g, b, r]][d]; return '#' + a.map(v => v.toString(16).padStart(2, '0')).join(''); };
const altLook = id => ALTL[id] || (ALTL[id] = { ...LOOK[id], top: LOOK[id].top.map(c => hue(c, 1)), leg: LOOK[id].leg.map(c => hue(c, 2)), pal: [...LOOK[id].pal, ...LOOK[id].top.map(c => hue(c, 1)), ...LOOK[id].leg.map(c => hue(c, 2))] });
function begin() { let [a, b, g] = bout || [pick, rival, arena]; if (g === 'any') g = anyStage(); goBig(); letGo(); Snd.init(); save(); Stage.id = g; Snd.stage(g); newMatch(a, mode === 'train' ? -1 : mode === 'arcade' && LAD ? LAD.lv[LAD.i] : mode === 'daily' && DAY ? DAY.lv : mode === 'duo' ? 1 : level, false, b); G.duo = mode === 'duo' ? 1 : 0; G.twist = mode === 'daily' && DAY ? DAY.tw : null; G.arcade = mode === 'arcade' && !!LAD; if (G.twist) banner(DAY.name.toUpperCase(), '#ffd23f', 140, 0); if (G.arcade && LAD.list[LAD.i] === 'allan') { F[1].hp = F[1].red = F[1].C.hp = Math.round(CHARS.allan.hp * 1.1); } for (const f of F) { f.mst = mastery(f.id); if ((f.side === G.me && f.mst && PROG.alt) || (f.side && F[0].id === f.id)) { f.alt = 1; f.L = altLook(f.id); } } paused = false; show(null); Snd.music(G.vs ? 'versus' : true, true); if (document.activeElement) document.activeElement.blur(); }
function home() { if (unlockedNow) { location.reload(); return; } LAD = null; DAY = null; document.body.classList.remove('watching'); $('#again').hidden = false; paused = false; $('#pausebtn').textContent = 'Pause'; flare = .9; sized = ''; newMatch('ricky', 1, true); bout = null; show('menu'); go('home'); if (Snd.live) Snd.music('menu', true); else Snd.music(false); }
// browsers keep a page silent until the first tap, click or key, so the select theme starts on that
// so the first thing you see is a title screen: that one tap brings the music in and the fighters with it
let onEnter = null; function enter() { if (!gate.contains('gate')) return; gate.remove('gate'); $('#start').hidden = true; flare = 1; Snd.init(); Snd.music('menu'); if (onEnter) onEnter(); }
$('#start').addEventListener('click', enter); addEventListener('keydown', e => { if (gate.contains('gate') && !['Tab', 'Shift', 'Control', 'Alt', 'Meta', 'F5', 'F11', 'F12'].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); enter(); } });
for (const n of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, () => { if (!$('#menu').hidden || !$('#online').hidden) { Snd.init(); Snd.music('menu'); } });
document.addEventListener('visibilitychange', () => Snd.sleep(document.hidden));
function pause(on, by) { if (G && G.net) { if (!by || G.phase === 'over') return; letGo(); for (const k in held) held[k] = 0; if (on) $('#moves').innerHTML = moves(F[G.me].id); $('#pause .home').textContent = 'Leave game'; $('#livenote').hidden = false; show(on ? 'pause' : null); return; } $('#pause .home').textContent = 'Quit to menu'; $('#livenote').hidden = true; if (on === paused || !G || G.demo || G.phase === 'over') return; paused = on; for (const k in held) held[k] = 0; letGo(); if (!on) Snd.init(); if (on) { $('#moves').innerHTML = moves(F[G.me].id); } show(on ? 'pause' : null); Snd.music(on ? false : G.vs ? 'versus' : true); }
function result() { const w = G.last, won = w.side === G.me; const W = !!(G.net && G.net.watch); $('#again').disabled = false; $('#again').hidden = W; $('#onlinenote').hidden = !W; if (W) $('#onlinenote').textContent = 'Stick around. If they go again, it starts here by itself.'; $('#over .home').textContent = G.net ? 'Back to lobby' : 'Change fighter'; $('#over h2').textContent = w.L.name[0] + w.L.name.slice(1).toLowerCase() + ' wins!'; $('#over q').textContent = G.line || ''; $('#over p').textContent = W ? G.net.names[w.side] + ' took it ' + w.wins + ' rounds to ' + w.foe.wins + '.' : won ? 'You took it ' + F[G.me].wins + ' rounds to ' + F[1 - G.me].wins + '.' : G.net ? G.net.names[w.side] + ' took this one. Settle the score?' : 'The CPU took this one. Settle the score?'; Snd.tempo(1); afterMatch(w, won, W); show('over'); }
let unlockedNow = false;
function afterMatch(w, won, W) { // the grade, the scores that last, and what comes next
  const me = F[G.me], S = G.stats || {}, rep_ = $('#report'), lad = $('#ladder'), again = $('#again'), P = $('#over p'); lad.hidden = true; rep_.hidden = !!W; again.textContent = G.net ? 'Rematch' : 'Rematch'; $('#over .home').textContent = G.net ? 'Back to lobby' : G.arcade ? 'Quit arcade' : 'Change fighter';
  if (G.duo) P.textContent = (w.side ? 'Player 2' : 'Player 1') + ' took it ' + w.wins + ' rounds to ' + w.foe.wins + '.';
  if (!W) { $('#grade').textContent = G.duo ? '' : gradeOf(won); const rows = [['Best combo', (S.best || 0) + ' hits'], ['Strings landed', S.strings || 0], ['Perfect links', S.perfect || 0], ['Health left', Math.round(me.hp / me.C.hp * 100) + '%']]; $('#facts').innerHTML = rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join(''); $('#tip').textContent = G.duo ? '' : tipOf(); }
  if (won && !G.net && !G.duo && G.level >= 0) { PROG.wins[me.id] = (PROG.wins[me.id] || 0) + 1; keep(); }
  if (G.net && !W) { const nm = G.net.names[1 - G.me] || 'them', r = PROG.rivals[nm] || (PROG.rivals[nm] = [0, 0]); r[won ? 0 : 1]++; keep(); P.textContent += ' ' + (r[0] > r[1] ? `You lead ${nm} ${r[0]} to ${r[1]}.` : r[0] < r[1] ? `${nm} leads you ${r[1]} to ${r[0]}.` : `You and ${nm} are level at ${r[0]} all.`); }
  if (G.twist && DAY) { if (won) { const sc = dailyScore(), best = Math.max(PROG.daily[DAY.key] || 0, sc); PROG.daily[DAY.key] = best; keep(); P.textContent = `Daily score ${sc.toLocaleString()}. Your best today: ${best.toLocaleString()}.`; } else P.textContent = 'Today: ' + DAY.name + '. Win it to post a score.'; again.textContent = 'Try again'; }
  if (G.arcade && LAD) { if (won) LAD.i++; const done = LAD.i >= LAD.list.length, nm = id => CHARS[id] ? LOOK[id].name[0] + LOOK[id].name.slice(1).toLowerCase() : id;
    lad.innerHTML = LAD.list.map((id, i) => `<li class="${i < LAD.i ? 'done' : i === LAD.i ? 'now' : ''}">${i + 1}. ${nm(id)}${i === LAD.list.length - 1 ? ' (boss)' : i === LAD.list.length - 2 ? ' (rival)' : ''}</li>`).join(''); lad.hidden = false;
    if (done) { const beat = LAD.list.at(-1) === 'allan'; if (beat && !PROG.allan) { PROG.allan = true; keep(); P.textContent = 'You beat Allan in his own shed. Arcade cleared.'; } else P.textContent = 'Arcade cleared with ' + nm(LAD.me) + '!'; PROG.arcade = PROG.arcade || {}; PROG.arcade[LAD.me] = 1; keep(); again.textContent = 'Arcade again'; LAD.done = 1; }
    else again.textContent = won ? `Next fight (${LAD.i + 1} of ${LAD.list.length})` : 'Try again'; }
}
function moves(id) {
  const n = CHARS[id].names;
  const k = document.body.classList.contains('padon') ? { P: '□', K: '✕', S: '○', X: '△ or R2', T: 'L1', B: 'R1' } : touch ? { P: 'Punch', K: 'Kick', S: 'Special', X: 'Super', T: 'Grab', B: 'Block' } : { P: 'J', K: 'K', S: 'L', X: 'O or Space', T: 'U', B: 'I' };
  const row = ([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`, alt = n.vape || n.alt, seq = (...q) => q.join(', '), sec = (t, l) => `<section><h3>${t}</h3><dl>${l.map(row).join('')}</dl></section>`;
  return sec('Moves', [[n.fire, k.S], [n.spin, `→ + ${k.S}`], [alt + (n.vape ? ' (costs a little health)' : n.follow ? ' (ducking leg sweep)' : ''), `← + ${k.S}`], ...(n.follow ? [[n.follow + ' (punch after it)', `${n.alt}, then ${k.P}`]] : []), [n.laser ? n.laser + " (can't be blocked: duck it)" : n.rise, `↓ + ${k.S}`], ...(n.phone ? [[n.phone, n.devil || n.serve ? `Jump, let go of ↑, ${k.S}` : `Jump, ${k.S}`]] : []), ...(n.serve ? [[n.serve, `Hold ↑ + ${k.S}`], [n.crab, `→ + ${k.K}`]] : []), ...(n.heckle ? [[n.heckle + ' (insults hurt)', `${k.T} from a distance`]] : []), ...(n.volt ? [['Wave dash', '→ → (keep tapping → to chain)'], [n.volt, `Wave dash, ${k.P}`], [n.hook, `Wave dash, ${k.K}`]] : []), [LAUNCH[id][1] + ' (launches them)', `↓ + ${k.P}`], ...(n.axe ? [[n.devil + " (can't be blocked: run under him)", `Hold ↑ + ${k.S}`], [n.ehook, `← + ${k.P}`], [n.gut, `→ + ${k.P}`], [n.twin, `→ + ${k.K}`], [n.axe + ' (axe kick)', `↓ + ${k.K}`]] : (id === 'allan' ? [[n.shin + ' (three low kicks, stepping in)', `↓ + ${k.K}, ${k.K}, ${k.K}`], ['Stop after the third', 'They hold their shin: combo them'], [n.cut + ' (sends them away)', `After the third kick, ${k.P}`]] : [['Sweep', `↓ + ${k.K}`]])), [id === 'james' ? 'Takedown (lunges in)' : 'Grab', k.T], ['Block', `Hold ${k.B}, hold ←, or stand still`], [n.super + (id === 'allan' ? ' (full gauge, a grab: duck under it. Catches jumpers too)' : ' (full gauge)'), k.X], [n.rage + ` (low health, opens with a ${/^j?hk/.test(LUNGE[id][1]) ? 'kick' : 'punch'})`, k.X], ['Charge the gauge', `Hold ${touch ? 'Charge' : k.X}`], ...(id === 'arbess' ? [['Punches', 'Red pen, clipboard, Gantt chart, then megaphone (↓) or deadline (in the air)'], ['Kicks', 'Stamped and signed off']] : []), ['Run', '→ → and hold'], ['Dash', n.volt ? '← ← to hop back' : '→ → to step in, ← ← to hop back'], ['Against a rage art', 'Block the first punch or kick. If it lands, you wear the lot'], ['High jump', '↓ then ↑'], ['Parry', 'Tap → just before a hit'], ['Counter', 'Hit them mid-attack and they lose their wind, wide open for a combo']])
    + '<div>' + sec('Blocking', [['Stand still, press nothing', 'Blocks standing attacks'], ['Hold ←', 'Blocks standing attacks'], ['Hold ↙', 'Blocks low attacks'], ['Hold ' + k.B, 'Blocks high and low'], ['Grabs', "Can't be blocked, but press " + k.T + ' as they grab you to break it'], ['Circuit Breaker (once a match)', 'Press ' + k.X + ' while caught in a combo of 3 or more hits']]) + '<br>' + sec('When knocked down', [['Stand up', '↑'], ['Get up swinging', k.P], ['Get up with a sweep', k.K], ['Roll forward', '→'], ['Diving tackle', `→, then ${k.P} while rolling`], ['Roll away', '←'], ['Hit someone on the floor', `↓ + ${k.K}`]])
    + '<br>' + sec('Combos', [['Air start', seq(`Jump, ${k.K}`, `${k.P} x3`)], ['Send it (launches)', `${k.P} x3, ${k.K}`], ['Four on the floor (knocks away)', `${k.P} x2, ${k.K} x2`], ['Quick smoko (stuns)', `${k.P}, ${k.K} x2`], ['Boots and all (big bounce)', `${k.K} x2, ${k.P} x2`], [strings(id).FIN.KPK.call.replace(/!$/, '') + ' (yours)', `${k.K}, ${k.P}, ${k.K}`], [strings(id).FIN.PKPP.call.replace(/!$/, '') + ' (yours, tight last hit)', `${k.P}, ${k.K}, ${k.P}, ${k.P}`], ['Perfect link (extra damage)', 'Press the last hit of a string just as the one before lands'], ['Extend it', `Super or rage straight after a hit that leaves them reeling or launched (not one that knocks them away), then attack again while they're in the air`], ['Basic', `${k.P} x3, then ${k.S}`], ...(n.volt ? [['Wired up', seq(`← + ${k.P}`, `${k.P} x3`)], ['Board meeting', seq(`→ + ${k.P}`, `${k.P} x2`, `↓ + ${k.K}`)], ['Lightning storm (up to 3, each throws them further)', `Wave dash, ${k.P}, → →, ${k.P}, → →, ${k.P}`], ['Storm finish', seq('Wave dash', k.P, `${k.P}`)]] : []), ['Kick rush', `${k.K} x4`], ['Launch combo', seq(`↓ + ${k.P}`, `${k.P} x3`, k.K)], ['Launch out of punches', seq(`${k.P} x2`, `↓ + ${k.P}`, `${k.P} x2`, `${k.K} x2`)], ['Knockdown', seq(k.P, k.P, `↓ + ${k.K}`)], [alt + ' finish', seq(`${k.P} x3`, `← + ${k.S}`, ...(n.follow ? [k.P] : []))], [n.spin + ' finish', seq(`${k.P} x3`, `→ + ${k.S}`)], ['Big one (full gauge)', seq(`${k.P} x3`, k.S, k.X)]]) + '</div>';
}
document.querySelectorAll('.card:not(.soon)').forEach(b => b.addEventListener('click', () => { if (busy) return; Snd.init(); if (who === 'foe' && b.dataset.id === pick) return took(b.dataset.id); Snd.play('chosen'); { const v = 'v' + CHARS[b.dataset.id].v; setTimeout(() => Snd.play(v), 190); } tapped = b.dataset.id; faceOff(); chosen(b, () => took(b.dataset.id), who === 'foe' ? 720 : 520); })); $('#any').addEventListener('click', () => { if (!busy) { Snd.init(); Snd.play('chosen'); took('any'); } });
const tapMode = (q, f) => $(q).addEventListener('click', () => { if (busy) return; Snd.init(); Snd.play('move'); chosen($(q), f); }); tapMode('#cpu', () => choose('cpu')); tapMode('#arcade', () => choose('arcade')); tapMode('#duo', () => choose('duo')); tapMode('#daily', startDaily); tapMode('#train', () => choose('train')); $('#cog').addEventListener('click', () => { if (busy) return; Snd.init(); Snd.play('move'); go('opts'); }); $('#quick').addEventListener('click', () => { if (busy) return; Snd.init(); Snd.play('move'); chosen($('#quick'), quick); });
document.querySelectorAll('.sback').forEach(b => b.addEventListener('click', back)); addEventListener('keydown', e => { if (e.code === 'Escape' && !$('#menu').hidden && !gate.contains('gate') && step_ !== 'home' && !busy) { e.preventDefault(); back(); } });
const spin = (q, f) => { for (const b of document.querySelectorAll(q + ' button')) b.addEventListener('click', () => { Snd.init(); Snd.play('move'); f(+b.dataset.d); save(); menu(); }); $(q + ' .mid0').addEventListener('click', () => $(q + ' [data-d="1"]').click()); };
$('#ststage canvas').addEventListener('click', () => $('#ststage [data-d="1"]').click()); spin('#ststage', d => { const c = $('#ststage'); c.classList.remove('nx', 'pv'); void c.offsetWidth; c.classList.add(d > 0 ? 'nx' : 'pv'); arena = AREN[(AREN.indexOf(arena) + d + AREN.length) % AREN.length]; }); spin('#stlevel', d => { level = (level + d + 3) % 3; });
document.querySelectorAll('[data-snd]').forEach(b => b.addEventListener('click', () => { const asleep = !Snd.live; Snd.init(); if (!asleep || !Snd.opt[b.dataset.snd]) Snd.set(b.dataset.snd, !Snd.opt[b.dataset.snd]); save(); menu(); }));
if (!document.documentElement.requestFullscreen) $('#full').hidden = true;
$('#go').addEventListener('click', () => { Snd.init(); wipe(begin); }); $('#again').addEventListener('click', () => { if (!G.net && mode === 'arcade' && LAD) return LAD.done ? startLadder() : ladderFight(); if (!G.net && mode === 'daily' && DAY) return wipe(begin); if (!G.net) return begin(); if (Net.on) { $('#again').disabled = true; Net.on.again(); } }); $('#resume').addEventListener('click', () => pause(false, 1)); $('#pausebtn').addEventListener('click', () => pause(true, 1));
document.querySelectorAll('.home').forEach(b => b.addEventListener('click', () => { if (G.net) return Net.leave(); const again = !$('#over').hidden, m = mode; home(); if (again) choose(m); }));
$('#full').addEventListener('click', () => { const d = document; try { (d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen()).catch(() => {}); } catch (e) {} });
addEventListener('blur', () => pause(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !touch) { touch = true; document.body.classList.add('touch'); } });
document.body.classList.toggle('touch', touch);

let last = 0, acc = 0; const superBtn = $('#btns .sx');
const makeBox = $('#ocreate');
function frame(now) {
  if (!makeIn.hidden && !makeBox.hidden && !still.matches && (tt += 1) % 2 === 0) tour($('#oprev'));
  requestAnimationFrame(frame); const gap = now - last || 0, MAX = G.net ? 12 : 5; let dt = Math.min(G.net ? 200 : 85, gap), n = 0; last = now; const w0 = performance.now();
  for (const hz of [16.667, 8.333, 33.333]) if (Math.abs(dt - hz) < hz * .2) { dt = hz; break; }
  if (!paused && G.net && G.net.watch && Net.on && Net.on.rush && Net.on.rush()) { // a late seat: play it through without drawing or sound until it's level with the players
    const keep = [Snd.play, Snd.say, Snd.music], t0 = performance.now(); stall('Catching up to the live fight...'); Snd.play = Snd.say = Snd.music = () => {}; try { while (Net.on && G.net && Net.on.rush() && performance.now() - t0 < 24) netStep(); } finally { [Snd.play, Snd.say, Snd.music] = keep; } acc = 0; if (Net.on && Net.on.rush && !Net.on.rush()) { stall(null); if (G.phase !== 'over') Snd.music(G.vs ? 'versus' : true, true); } n = 1;
  }
  acc += dt; while (acc >= 16.2 && n < MAX) { if (!paused) { if (!G.net) update(); else if (Net.on && Net.on.ready()) netStep(); else { acc = Math.min(acc, 16.667); n = Math.max(n, 1); acc -= 16.667; break; } } acc -= 16.667; n++; } if (n === MAX) acc = 0;
  if (!n) return; heatTick(); stepBusts(); lens(); flip ^= 1; F.forEach(render); renderAl(); drawScene(); present(); pace(gap, performance.now() - w0);
  const me = F[G.me], cr = !G.demo && me.rage && !me.rageUsed, cs = !G.demo && me.meter >= METER; document.body.classList.toggle('canrage', cr); document.body.classList.toggle('film', !!(G.end || G.vs || (G.cine && G.cine.sh > 0))); document.body.classList.toggle('cansuper', cs);
  const lab = cr ? 'Rage!' : cs ? 'Super' : 'Charge'; if (superBtn.textContent !== lab) superBtn.textContent = lab;
}
home(); requestAnimationFrame(frame);
Net.init({ start: netMatch, stall, show, home, stop() { stall(null); home(); }, note(t) { $('#onlinenote').textContent = t; $('#onlinenote').hidden = false; }, score: () => [F[0].wins, F[1].wins, G.round], over: () => !!G && G.phase === 'over', onEnter(f) { onEnter = f; },
  ids: Object.keys(CHARS), stages: Object.entries(Stage.ALL).map(([k, v]) => [k, v.name]), label: id => Object.hasOwn(CHARS, id) ? LOOK[id].name[0] + LOOK[id].name.slice(1).toLowerCase() : null, stage: id => Object.hasOwn(Stage.ALL, id) ? Stage.ALL[id].name : null,
  face: id => faces[id] && faces[id][0], pick: () => pick, press: (b, f) => chosen(b, f), thumb: (c, id) => { arena = id; tour(c); }, reel: (box, on) => reel(box, on), choose(from) { show('menu'); lobbied = from === true; choose('online'); }, arena: () => arena, venue: () => arena === 'any' ? anyStage() : arena, setArena(id) { arena = id; save(); } });
let padShake = 0;
const padMode = on => { if (document.body.classList.contains('padon') !== on) document.body.classList.toggle('padon', on); };
function padPanel() { return ['pause', 'over', 'online', 'menu'].map(q => $('#' + q)).find(e => !e.hidden) || null; }
function padMoveTo(box, dx, dy) { // to the nearest thing in that direction
  const L = [...box.querySelectorAll('button,input')].filter(e => !e.disabled && !e.readOnly && e.offsetParent && getComputedStyle(e).visibility !== 'hidden'), cur = document.activeElement, C = e => { const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2, q.width / 2, q.height / 2]; }; if (!L.length) return;
  let best = null; if (!L.includes(cur)) best = L.find(e => e.classList.contains('main')) || L[0]; else { const [x, y, w, h] = C(cur); let bd = 1e9; for (const e of L) { if (e === cur) continue; const [X, Y, W, H] = C(e), ax = dx ? (X - x) * dx : (Y - y) * dy, gap = dx ? Math.max(0, Math.abs(Y - y) - h - H) : Math.max(0, Math.abs(X - x) - w - W), off = dx ? Math.abs(Y - y) : Math.abs(X - x); if (ax < 6) continue; const d = ax + gap * 4 + off * .6; if (d < bd) { bd = d; best = e; } } }
  if (!best || best === cur) return; best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); if (best.dataset.id && best.classList.contains('card')) hot = best.dataset.id; Snd.play('move');
}
function padTick() {
  requestAnimationFrame(padTick); let all = []; try { all = navigator.getGamepads ? [...navigator.getGamepads()].filter(q => q && q.connected !== false) : []; } catch (e) {}
  if (!all.length) { if (GP.on) { GP.on = false; GP.x = GP.y = 0; GP.b = []; padMode(false); if (G && !G.demo && !G.net && G.phase !== 'over') pause(true, 1); } return; } // it died or got unplugged mid-fight: hold everything
  if (G && G.duo && !G.demo && gate && !gate.contains('gate') && !padPanel()) { const P_ = all.sort((a, b) => a.index - b.index).map(readPad); const slots = P_.length >= 2 ? [0, 1] : [1]; slots.forEach((side, n) => { const q = P_[n], was = DP[side].b; DP[side].x = q.x; DP[side].y = q.y; DP[side].b = q.b; if (!paused) for (const i in GPK) if (q.b[i] && !was[i]) pressDuo(side, GPK[i]); if (q.b[9] && !was[9]) pause(!paused, 1); }); GP.on = true; padMode(true); return; }
  const R_ = all.map(q => [q, readPad(q)]), busy_ = R_.find(([, q]) => q.b.some(Boolean) || q.x || q.y); if (busy_ && busy_[0].index !== GP.id) { GP.id = busy_[0].index; GP.b = []; }
  const [gp, q] = R_.find(([e]) => e.index === GP.id) || R_[0], was = GP.b, hit = i => q.b[i] && !was[i], px = GP.x, py = GP.y; GP.x = q.x; GP.y = q.y; GP.b = q.b; GP.on = true; const any = q.b.some((v, i) => v && !was[i]) || ((q.x || q.y) && !(px || py)); if (any) { padMode(true); if (G && G.vs && !paused) G.vsSkip = 1; }
  if (!gate.contains('gate')) { if (any) Snd.init(); } else { if (hit(0) || hit(1) || hit(2) || hit(3) || hit(9)) enter(); GP.wait = performance.now() + 250; return; }
  const live = G && !G.demo && G.phase !== 'over', box = padPanel(), now = performance.now(); if (GP.box !== box) { GP.box = box; GP.wait = now + (box && box.id === 'over' ? 900 : 200); } // mashing at the bell never presses Rematch by accident
  if (live && hit(9)) { pause(G.net ? $('#pause').hidden : !paused, 1); return; }
  if (!box) { if (live && !paused) { for (const i in GPK) if (hit(i)) press(GPK[i]); if (G.shake > padShake + 5 && gp.vibrationActuator && gp.vibrationActuator.playEffect) { try { const v = Math.min(1, G.shake / 20); const z = gp.vibrationActuator.playEffect('dual-rumble', { duration: 70 + v * 130, strongMagnitude: v * .7, weakMagnitude: v * .5 }); if (z && z.catch) z.catch(() => {}); } catch (e) {} } padShake = G.shake; } return; }
  if (now < GP.wait) return;
  if (q.x || q.y) { const fresh = q.x !== px || q.y !== py; if (fresh || now > GP.rep) { padMoveTo(box, q.y ? 0 : q.x, q.y); GP.rep = now + (fresh ? 340 : 120); } }
  const el_ = document.activeElement; if (hit(0)) { if (el_ && el_ !== document.body && box.contains(el_) && el_.offsetParent) { if (el_.tagName === 'BUTTON') el_.click(); else padMoveTo(box, 0, 1); } else padMoveTo(box, 0, 1); }
  else if (hit(1)) { if (box.id === 'pause') pause(false, 1); else if (box.id === 'menu') { if (step_ !== 'home') back(); } else { const e = [...box.querySelectorAll(box.id === 'over' ? '.home' : '.oback,#ohome')].find(v => v.offsetParent); if (e) e.click(); } }
}
requestAnimationFrame(padTick); addEventListener('pointerdown', e => { if (e.pointerType === 'touch') padMode(false); }, true); addEventListener('keydown', e => { if (e.isTrusted) padMode(false); }, true);
window.__rvt = { setRage(fn) { rageF = fn; }, CHARS, VINCE, SHIN, PO, film(i) { const a = F[i], d = F[1 - i]; d.set('kd', { dead: 1 }); G.end = { a, d, t: 0, t0: tick }; }, get LAD() { return LAD; }, jump(i) { LAD.i = i; ladderFight(); }, fig(g, id, p) { return drawFigure(g, LOOK[id], typeof p === 'string' ? PO[p] : p, { sw: 0, sv: 0, tie: [6, -26], tv: [0, 0], d: 0 }); }, nrm: normals, get G() { return G; }, get F() { return F; }, get shots() { return shots; }, update, quip, shoot(q) { paused = q; }, HT, get tick() { return tick; }, tap(i, k) { F[i].tap = { k, t: tick }; }, sim(a, b, lv, seed, max, drive, watch) { let q = seed; const real = MX.random; MX.random = () => (q = (q * 16807) % 2147483647) / 2147483647; const snd = Snd.play, say = Snd.say; Snd.play = Snd.say = () => {}; try { pick = a; newMatch(a, lv, false, b); G.vs = 0; G.sim = 1; G.drive = drive || null; show(null); paused = true; const st = { fr: 0, max: 0, sup: 0, rage: 0, maxD: [0, 0], dmg: [0, 0], by: [{}, {}] }; let hp = F.map(f => f.hp); while (G.phase !== 'over' && st.fr++ < max) { update(); if (watch) watch(F, G, st); F.forEach((f, i) => { if (f.combo > st.max) st.max = f.combo; if (f.comboDmg > st.maxD[i]) st.maxD[i] = f.comboDmg; if (f.st === 'atk' && f.t === 1 && !(G.freeze > 0)) st.by[i][f.nm] = (st.by[i][f.nm] || 0) + 1; const o = 1 - i; if (F[o].hp < hp[o]) st.dmg[i] += hp[o] - F[o].hp; }); hp = F.map(f => f.hp); } st.w = F.map(f => f.wins); return st; } finally { MX.random = real; Snd.play = snd; Snd.say = say; } }, look(a, b, lv, seed, drive, g) { let q = seed; MX.random = () => (q = (q * 16807) % 2147483647) / 2147483647; Snd.play = Snd.say = () => {}; pick = a; if (g) Stage.id = g; newMatch(a, lv, false, b); G.vs = 0; G.sim = 1; G.drive = drive || null; show(null); paused = false; }, draw() { heatTick(); lens(); flip ^= 1; F.forEach(render); renderAl(); drawScene(); present(); }, netMatch, netStep, play(a, b, g, l, vs) { pick = a; rival = b; arena = g; mode = l < 0 ? 'train' : 'cpu'; level = Math.max(0, l); Stage.id = g; Snd.stage(g); begin(); if (!vs) { G.vs = 0; callRound(); } } };
}
