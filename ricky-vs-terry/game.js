// Ricky vs Terry - rules, moves, CPU, effects, screens. Runs at a fixed 60 steps a second.
{
const $ = q => document.querySelector(q), rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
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
  chp0: c({ h: 40, l: .5, hn: [6, 46] }, CR), chp: c({ x: 8, h: 80, l: -.08, hf: [36, -54], hn: [-20, 34], ff: [26, 0], fn: [-22, 0], f: 1 }, ST),
  clk: c({ x: -4, l: .1, fn: [68, -4], ff: [10, 0], f: 1 }, CR), cmk: c({ x: -4, h: 40, l: -.1, fn: [86, -4], ff: [8, 0], hn: [-20, 34], f: 1 }, CR),
  chk0: c({ h: 38, l: .5, fn: [-48, -4] }, CR), chk: c({ h: 32, l: -.4, fn: [92, -3], ff: [4, 0], hn: [-36, 40], hf: [20, 34], f: 1 }, CR),
  ju: c({ h: 82, l: .1, ff: [16, -14], fn: [-14, -4], hf: [24, 4], hn: [-10, 10] }, ST), jt: c({ h: 78, l: .3, ff: [30, -40], fn: [-4, -34], hf: [28, 22], hn: [10, 28] }, ST),
  jp: c({ h: 80, l: .5, hn: [54, 44], hf: [-6, 24], ff: [14, -34], fn: [-26, -30], f: 1 }, ST), jl: c({ h: 80, l: .42, hf: [56, 34], ff: [20, -40], fn: [-20, -34], f: 1 }, ST),
  jk: c({ h: 82, l: -.25, fn: [72, -34], ff: [12, -52], hf: [24, 30], hn: [-30, 16], f: 1 }, ST),
  pre: c({ h: 58, l: .3 }, ST),
  bl: c({ x: -6, h: 70, l: -.08, hf: [22, 0], hn: [20, 6], f: 2 }, ST), cbl: c({ h: 42, l: .16, hf: [24, 0], hn: [20, 8], f: 2 }, CR),
  pa: c({ x: 6, l: .1, hf: [44, -4], hn: [30, 14], op: 1, f: 1 }, ST),
  hh: c({ x: -10, l: -.42, hd: -.4, hf: [20, 34], hn: [-20, 30], f: 2 }, ST), hl: c({ x: -8, h: 70, l: .62, hd: .3, hf: [22, 34], hn: [12, 38], f: 2 }, ST), chh: c({ x: -8, h: 42, l: -.05, hd: -.3, hf: [26, 26], hn: [-14, 30], f: 2 }, CR),
  air: c({ h: 78, l: .2, r: -1.15, ff: [34, -20], fn: [10, -8], hf: [40, -10], hn: [20, -26], f: 2 }, ST),
  dn: c({ h: 78, l: 0, r: -1.53, dy: 62, ff: [12, 0], fn: [-6, -8], hf: [18, 40], hn: [-14, 46], hd: -.1, f: 3 }, ST),
  up: c({ h: 40, l: .7, hf: [26, 44], hn: [8, 46] }, CR),
  das: c({ x: 6, h: 68, l: .42, ff: [40, -6], fn: [-40, -6], hn: [-6, 28] }, ST), bda: c({ x: -8, h: 70, l: -.2, ff: [30, -10], fn: [-34, 0] }, ST),
  fb0: c({ x: -8, h: 62, l: .16, hf: [-14, 44], hn: [-28, 46], ff: [34, 0], fn: [-32, 0], op: 1 }, ST), fb: c({ x: 14, h: 64, l: .4, hf: [62, 14], hn: [70, 26], ff: [46, 0], fn: [-38, 0], op: 1, f: 1 }, ST),
  dp0: c({ h: 44, l: .6, hn: [4, 50], hf: [26, 26] }, CR), dp: c({ x: 6, h: 84, l: -.12, hf: [32, -58], hn: [-20, 34], ff: [24, -46], fn: [-8, 0], f: 1 }, ST),
  sp: c({ h: 82, l: -.12, fn: [86, -76], ff: [2, -10], hf: [30, 14], hn: [-34, 12], f: 1 }, ST),
  th0: c({ x: 8, l: .3, hf: [48, 14], hn: [44, 18], op: 1 }, ST), th1: c({ h: 70, l: -.2, hf: [10, -44], hn: [-10, -44], f: 1 }, ST), th2: c({ x: 14, h: 64, l: .6, hf: [54, 34], hn: [44, 40], ff: [44, 0], f: 1 }, ST),
  win: c({ h: 80, l: -.06, hf: [34, -54], hn: [-22, 40], ff: [16, 0], fn: [-16, 0], f: 4 }, ST), win2: c({ h: 81, l: -.02, hn: [18, 24], hf: [12, 12], ff: [14, 0], fn: [-14, 0], f: 4 }, ST),
  ch: c({ h: 58, l: .1, hf: [26, 40], hn: [-22, 40], ff: [36, 0], fn: [-36, 0], f: 1 }, ST),
  cam: c({ h: 66, l: .14, hf: [32, -10], hn: [28, -6], ff: [32, 0], fn: [-30, 0], f: 4 }, ST)
};

// ---------- moves: startup/active/recovery frames, damage, stun, reach box [x0,x1,y0,y1] ----------
const M = (s, a, r, d, hs, bs, box, k, o) => ({ s, a, r, d, hs, bs, box, k, ...o });
const L = { lv: 0, sf: 'L' }, Me = { lv: 1, sf: 'M' }, Hv = { lv: 2, sf: 'H' };
const NORMAL = {
  LP: M(4, 3, 6, 34, 14, 10, [10, 84, 96, 126], ['lp'], L), MP: M(6, 4, 12, 62, 19, 14, [10, 92, 90, 126], ['mp0', 'mp'], Me), HP: M(9, 4, 19, 96, 24, 17, [10, 108, 84, 124], ['hp0', 'hp'], { ...Hv, push: 6 }),
  LK: M(5, 3, 8, 36, 14, 10, [10, 74, 20, 56], ['lk'], L), MK: M(7, 4, 13, 66, 19, 14, [10, 100, 60, 104], ['mk0', 'mk'], Me), HK: M(11, 5, 20, 104, 25, 17, [10, 98, 92, 150], ['hk0', 'hk'], { ...Hv, push: 7 }),
  cLP: M(4, 3, 7, 30, 14, 10, [10, 84, 60, 90], ['clp'], { ...L, cr: 1 }), cMP: M(6, 4, 11, 58, 19, 13, [10, 94, 54, 90], ['cmp0', 'cmp'], { ...Me, cr: 1 }), cHP: M(7, 6, 22, 100, 26, 16, [4, 66, 70, 178], ['chp0', 'chp'], { ...Hv, cr: 1, up: 1 }),
  cLK: M(4, 3, 8, 28, 13, 10, [10, 82, 0, 26], ['clk'], { ...L, cr: 1, low: 1 }), cMK: M(7, 4, 13, 58, 19, 13, [10, 98, 0, 28], ['cmk'], { ...Me, cr: 1, low: 1 }), cHK: M(9, 4, 25, 92, 0, 16, [10, 106, 0, 28], ['chk0', 'chk'], { ...Hv, cr: 1, low: 1, kd: 1, vx: 3, vy: 5 }),
  jLP: M(4, 16, 8, 40, 15, 11, [4, 70, 46, 100], ['jl'], { ...L, air: 1, oh: 1 }), jMP: M(6, 9, 8, 64, 19, 14, [4, 74, 40, 100], ['jp'], { ...Me, air: 1, oh: 1 }), jHP: M(8, 7, 8, 92, 24, 17, [4, 76, 36, 100], ['jp'], { ...Hv, air: 1, oh: 1 }),
  jLK: M(4, 16, 8, 40, 15, 11, [-6, 72, 22, 74], ['jk'], { ...L, air: 1, oh: 1 }), jMK: M(6, 11, 8, 66, 19, 14, [-12, 78, 20, 74], ['jk'], { ...Me, air: 1, oh: 1 }), jHK: M(8, 8, 8, 96, 24, 17, [-6, 86, 22, 76], ['jk'], { ...Hv, air: 1, oh: 1 })
};
const CHARS = {
  ricky: { hp: 1060, walk: 2.35, back: 1.95, v: 'R', col: '#ff8a2b', names: { fire: 'Snag Blast', rise: 'Barbie Flare', spin: 'Sock Cyclone', super: 'Full Tray Barrage', rage: 'Backyard Inferno' } },
  terry: { hp: 1000, walk: 2.75, back: 2.3, v: 'T', col: '#58c8ff', names: { fire: 'Flash Shot', rise: 'Fast Promotion', spin: 'Boardroom Spin', super: 'Long Exposure', rage: 'Final Snapshot' } }
};
// lines from the boys' group chat
const SAY = {
  ricky: { intro: ['Morning boys!', "I'm ready either way haha", "Hell yeh... I'm too old to fight"], hit: ['So goot aye', 'Deow deow!', 'Easy peezy', 'Yerrrp', 'Wtfrack... powerful as'], hurt: ['Wtfrack!', 'Holy moly', 'Omgoot', 'Not today', 'Holy fudge!'], big: ['DEOW DEOW!', 'TOODARLOOT!'], win: ['Toodarloot!', 'Bonus win, ding ding ding', 'So easy', 'Hahaha so goot'], lose: ['OK u win', "I'm tired OK", "I'm going to sleep now haha"] },
  terry: { intro: ['Sup boys', "I'll smash u Ricky", "Where's Ricky?", "It's not a fight"], hit: ['Moit!', 'So goot man', 'Super easy', 'Rekt hahahaha', 'Smashed it all'], hurt: ['Fmlizzle', 'Stop it dude', 'Hurts so bad', 'Awwwww', 'Lies'], big: ['MOITTTTTT!', 'LETS GO!'], win: ['Smashed Ricky', 'This bloke aye', 'I smashed it', "It's rekt now"], lose: ['OK OK u win Ricky', 'Fmlizzle brah', "There's no winner"] }
};
const said = {};
function quip(f, kind, l = 105, force = true) { // never repeats the last line, and leaves gaps during play
  if (!force && (tick - (f.quipAt || -999) < 260 || (f.foe.bub && f.foe.bub.l > 0))) return; f.quipAt = tick;
  const key = f.id + kind, A = SAY[f.id][kind].filter(q => q !== said[key]), t = A[Math.random() * A.length | 0]; said[key] = t; f.bub = { t, l, m: l }; return t;
}
const SPECIAL = id => {
  const R = id === 'ricky';
  return {
    fire: { sp: 1, s: 13, a: 2, r: 27, k: ['fb0', 'fb'], proj: 1 },
    rise: { sp: 1, s: 4, a: R ? 16 : 13, r: 30, d: R ? 48 : 128, hs: 20, bs: 16, box: [-6, 60, 60, 188], k: ['dp0', 'dp'], hits: R ? 3 : 1, gap: 5, inv: R ? 6 : 9, lv: 2, kd: 1, vx: 2.6, vy: 8, rise: 1, chip: 1 },
    spin: { sp: 1, s: 8, a: 34, r: 12, d: R ? 48 : 42, hs: 20, bs: 13, box: [-78, 84, 40, 124], k: ['hk0', 'sp'], hits: 3, gap: 10, lv: 1, spin: 1, chip: 1, kdLast: 1, vx: 3, vy: 6 },
    super: { sp: 2, s: 16, a: 2, r: 34, k: ['ch', 'fb0', 'fb'], proj: 2, inv: 18 },
    rage: { sp: 3, s: 14, a: 24, r: 34, d: 60, hs: 40, bs: 24, box: [0, 78, 30, 140], k: ['ch', 'das'], armour: 1, lv: 2, dash: 9, cine: 1 },
    throw: { s: 4, a: 2, r: 26, k: ['th0'], grab: 1 }
  };
};

// ---------- fighters ----------
let F = [], shots = [], parts = [], pops = [], G = null, tick = 0;
const [bufC, bufG] = mk(340, 300); bufC.getContext('2d');
class Fighter {
  constructor(id, side) {
    this.id = id; this.L = LOOK[id]; this.C = CHARS[id]; this.S = SPECIAL(id); this.side = side; this.wins = 0; this.meter = 0; this.trail = [0, 1, 2].map(() => mk(340, 300));
    this.reset();
  }
  reset() {
    this.x = this.side ? 590 : 370; this.y = 0; this.vx = this.vy = 0; this.face = this.side ? -1 : 1; this.hp = this.red = this.C.hp; this.rageUsed = false; this.combo = 0; this.comboDmg = 0; this.juggle = 0;
    this.pose = this.from = ST; this.cloth = { sw: 0, sv: 0, tie: [6, -26], tv: [0, 0] }; this.hist = []; this.btn = {}; this.tap = null; this.guard = false; this.dir = 5; this.pw = 0; this.tapF = -99; this.tapB = -99; this.inv = 0; this.stop = 0; this.flash = 0; this.bub = null; this.wasRage = false; this.set('idle');
    this.ai = { t: 30, dir: 5, hold: 0, block: 0, seen: null, q: [] };
  }
  set(st, o) { this.st = st; this.t = 0; this.from = this.pose; this.mv = null; this.hitN = 0; this.nextHit = 0; Object.assign(this, o || {}); }
  get foe() { return F[1 - this.side]; }
  get rage() { return this.hp > 0 && this.hp <= this.C.hp * RAGE_AT; }
  get ground() { return this.y <= 0; }
  get free() { return this.st === 'idle' || (this.st === 'dash' && this.t > 8); }
  get crouch() { return this.dir <= 3; }
  start(mv, nm) {
    this.set('atk'); this.mv = mv; this.nm = nm; this.touched = 0; this.fired = 0;
    if (mv.inv) this.inv = mv.inv;
    if (mv.sp) {
      Snd.play((mv.sp > 1 ? 'V' : 'v') + this.C.v); if (mv.spin) Snd.play('spin');
      if (mv.sp === 1 && this.side === G.me) pop(this.C.names[nm], this.C.col, this.side);
      if (mv.sp > 1) { G.freeze = 42; G.freezeBy = this; Snd.play('charge'); Snd.play(mv.sp === 3 ? 'rage' : 'charge'); banner(this.C.names[nm], this.C.col, 60, 1); if (mv.sp === 2) this.meter = 0; else this.rageUsed = true; }
    } else if (!mv.grab) Snd.play(mv.lv === 2 ? 'whiffH' : 'whiffL');
  }
}

// ---------- reading the stick: quarter circles and friends ----------
function motion(f, seq, win) { // seq newest-last, tolerant of skipped or extra directions
  let i = seq.length - 1, last = tick;
  for (let k = f.hist.length - 1; k >= 0 && i >= 0; k--) { const [d, t, end] = f.hist[k]; if (last - end > 13 || tick - end > win) return false; if (seq[i].includes(d)) { i--; last = t; } }
  return i < 0;
}
const recent = (f, set, n = 5) => f.hist.some(([d, t, end]) => set.includes(d) && tick - end <= n);
function feed(f, dir) { // dir is relative to facing: 6 forward, 4 back
  const h = f.hist, l = h[h.length - 1];
  if (l && l[0] === dir) l[2] = tick; else {
    h.push([dir, tick, tick]); if (h.length > 24) h.shift();
    if (dir === 6 || dir === 2) f.pw = tick;
    if (dir === 6) { if (tick - f.tapF < 13 && f.st === 'idle' && f.ground) { f.set('dash', { back: 0 }); Snd.play('jump'); } f.tapF = tick; }
    if (dir === 4) { if (tick - f.tapB < 13 && f.st === 'idle' && f.ground) { f.set('dash', { back: 1 }); Snd.play('jump'); } f.tapB = tick; }
  }
  f.dir = dir;
}
// phone "simple" buttons: one tap picks the right move for the moment, and repeated taps flow into a combo
function tapMove(f) {
  const k = f.tap.k, m = f.mv, air = !f.ground;
  if (k === 'X') return f.rage && !f.rageUsed ? 'rage' : f.meter >= METER ? 'super' : null;
  if (k === 'T') return 'throw';
  if (k === 'S') return f.crouch ? 'rise' : f.dir === 5 || f.dir === 8 ? 'fire' : 'spin';
  if (air) return k === 'P' ? 'HP' : 'HK';
  if (f.st === 'atk') { if (!f.touched || m.sp) return null; return m.lv === 0 ? 'M' + k : m.lv === 1 ? 'H' + k : m.up ? 'rise' : k === 'P' ? 'fire' : 'spin'; }
  return (f.crouch ? 'H' : Math.abs(f.foe.x - f.x) > 100 ? 'M' : 'L') + k;
}
function command(f) { // turns buffered buttons + stick history into a move name
  const b = f.btn, on = k => b[k] !== undefined && tick - b[k] <= 6, P_ = ['HP', 'MP', 'LP'].find(on), K_ = ['HK', 'MK', 'LK'].find(on);
  if (f.tap) { if (tick - f.tap.t > 13) f.tap = null; else return tapMove(f); }
  const can = f.rage && !f.rageUsed;
  if (can && f.ground && (on('RAGE') || (on('HP') && on('HK')))) return 'rage';
  if (!P_ && !K_) return null;
  if (P_ && f.ground) {
    if (f.meter >= METER && recent(f, [6]) && motion(f, [[2], [6, 3], [2], [6]], 48)) return 'super';
    if (recent(f, [3, 2], 3) && f.dir !== 5 && f.dir !== 6 && motion(f, [[6], [2], [3]], 26)) return 'rise';
    if (recent(f, [6]) && motion(f, [[2], [6]], 22)) return 'fire';
  }
  if (K_ && f.ground && recent(f, [4]) && motion(f, [[2], [4]], 22)) return 'spin';
  if (f.ground && on('LP') && on('LK')) return 'throw';
  return P_ || K_;
}
function tryAct(f) {
  let c = f.want || command(f); if (!c) return;
  const sp = f.S[c], air = !f.ground;
  const go = (mv, nm) => { f.btn = {}; f.want = null; f.tap = null; f.start(mv, nm); };
  if (sp) {
    if (air) return;
    const m = f.mv, cancel = f.st === 'atk' && m && f.touched && f.t <= m.s + m.a + 8 && (!m.sp || (sp.sp > m.sp && !m.rise));
    if ((f.free && (c !== 'fire' || !shots.some(s => s.own === f))) || (cancel && !sp.grab && (c !== 'fire' || !shots.some(s => s.own === f)))) go(sp, c);
    return;
  }
  const nm = (air ? 'j' : f.crouch ? 'c' : '') + c, mv = NORMAL[nm];
  if (air) { if (f.st === 'jump' && !f.jatk) { const vx = f.vx, vy = f.vy; go(mv, nm); f.vx = vx; f.vy = vy; f.jatk = 1; } return; }
  if (f.free) return go(mv, nm);
  // chains: light > light/medium > heavy, on contact
  const m = f.mv; if (f.st === 'atk' && m && !m.sp && !m.air && !m.grab && f.touched && f.t >= m.s + 2 && f.t <= m.s + m.a + 9 && (mv.lv > m.lv || (mv.lv === 0 && m.lv === 0 && (f.chain || 0) < 3))) { const n = (f.chain || 0) + 1; go(mv, nm); f.chain = n; }
}

// ---------- hitting ----------
const hurt = f => f.st === 'kd' || (!f.ground && f.st !== 'atk') ? [-28, 28, f.y + 30, f.y + 140] : f.crouch && f.ground && ['idle', 'block'].includes(f.st) || (f.mv && f.mv.cr) ? [-26, 30, 0, 106] : [-24, 26, f.y, f.y + 158];
function overlap(ax, fc, bx, f) { const x0 = Math.min(ax + fc * bx[0], ax + fc * bx[1]), x1 = Math.max(ax + fc * bx[0], ax + fc * bx[1]), h = hurt(f); return x1 > f.x + h[0] && x0 < f.x + h[1] && bx[3] > h[2] && bx[2] < h[3]; }
function strike(a, d, m, px, py, last) { // returns true if it made contact
  if (d.inv > 0 || ['down', 'getup', 'cine', 'thrown', 'ko'].includes(d.st)) return false;
  if (d.st === 'kd' && (d.juggle >= 4 || d.vy < -9)) return false;
  const isShot = m.shot, guardable = d.ground && ['idle', 'block', 'dash'].includes(d.st);
  if (guardable && d.st !== 'dash' && tick - d.pw <= 7 && [6, 2].includes(d.hist.at(-1)?.[0]) && m.sp !== 3) { // parry: tap toward right before impact
    d.set('parry'); d.pw = -99; d.meter = Math.min(METER, d.meter + 10); G.hitstop = 13; Snd.play('parry'); spark(px, py, 3); pop('PARRY!', '#8ff0ff', d.side); if (!isShot) { a.t = Math.max(a.t, m.s + m.a); a.hitN = 9; } return true;
  }
  const holding = [1, 4].includes(d.dir) || d.ai.block > 0 || d.guard;
  if (guardable && holding && (d.guard || (m.low ? d.crouch : m.oh ? !d.crouch : true))) {
    d.set('block', { stun: m.bs, low: d.crouch }); d.vx = -a.face * (2.6 + (m.lv || 0) * 1.1); G.hitstop = 6; Snd.play('block'); spark(px, py, 2); a.meter = Math.min(METER, a.meter + 2);
    if (m.chip) { d.hp = Math.max(1, d.hp - Math.round(m.d * .12)); }
    return true;
  }
  if (d.st === 'atk' && d.mv.armour && d.t < d.mv.s + 6 && m.sp !== 3) { d.hp = Math.max(1, d.hp - Math.round(m.d * .4)); d.flash = 6; G.hitstop = 7; Snd.play('hitM'); spark(px, py, 1); return true; }
  const juggling = d.st === 'kd', stunned = juggling || d.st === 'hit';
  if (!stunned) { a.combo = 0; a.comboDmg = 0; d.juggle = 0; }
  const counter = d.st === 'atk' && d.t < d.mv.s + d.mv.a && !stunned;
  a.combo++; if (juggling) d.juggle++;
  const scale = [1, 1, .85, .72, .62, .54, .47, .41, .36][Math.min(8, a.combo - 1)], dm = Math.round(m.d * Math.max(scale, m.sp > 1 ? .5 : 0) * (counter ? 1.2 : 1) * (a.rage ? 1.1 : 1));
  d.hp = Math.max(0, d.hp - dm); a.comboDmg += dm; a.comboT = 70; a.meter = Math.min(METER, a.meter + (m.sp > 1 ? 0 : 3 + (m.lv || 0) * 2.5)); d.meter = Math.min(METER, d.meter + 3);
  if (counter) pop('COUNTER', '#ffd23f', a.side);
  const lv = m.lv || 0; Snd.play(['hitL', 'hitM', 'hitH'][lv]); if (lv || Math.random() < .4) Snd.play('o' + d.C.v);
  if (d.side === G.me || lv === 2) buzz(d.side === G.me ? 18 + lv * 14 : 14);
  G.hitstop = [6, 9, 12][lv] + (counter ? 3 : 0); G.shake = [2, 4, 7][lv]; d.flash = 4; spark(px, py, a.id === 'ricky' && m.sp ? 4 : 1, lv, a.face);
  d.face = -a.face || 1;
  if (d.hp > 0 && (lv === 2 || a.combo >= 3) && Math.random() < .5) Math.random() < .5 ? quip(a, 'hit', 80, false) : quip(d, 'hurt', 80, false);
  if (d.hp <= 0) return ko(a, d, lv), true;
  if (m.cine) { cine(a, d); return true; }
  if (juggling || !d.ground || m.kd || (m.kdLast && last)) { d.set('kd'); d.y = Math.max(d.y, 2); d.vy = juggling && !m.kd ? 4.6 : m.vy || 6; d.vx = a.face * (m.vx || 3); }
  else if (m.up) { d.set('kd'); d.y = 2; d.vy = 9.2; d.vx = a.face * 1.5; }
  else { const cr = d.crouch; d.set('hit', { stun: m.hs + (counter ? 3 : 0), how: cr ? 'chh' : m.low || (py < FLOOR - 40 && py > FLOOR - 92) ? 'hl' : 'hh' }); d.vx = a.face * (m.push || 3.2 + lv); }
  if (d.x < 40 || d.x > STAGE_W - 40) a.vx = -a.face * (2 + lv * 1.2);
  return true;
}
function ko(a, d, lv) {
  d.set('kd', { dead: 1 }); d.y = Math.max(d.y, 2); d.vy = 8; d.vx = a.face * 4.4; d.juggle = 9; G.phase = 'ko'; G.pt = 0; G.hitstop = 26; G.shake = 12; G.white = 10; Snd.play('ko'); Snd.play('d' + d.C.v);
  banner('K.O.', '#ffd23f', 120, 2); Snd.say('K O');
}
function cine(a, d) {
  a.set('cine', { lead: 1 }); d.set('cine', { lead: 0 }); G.cine = { a, d, t: 0, tot: 0 }; a.vx = d.vx = 0; a.y = d.y = 0; shots = []; Snd.play('V' + a.C.v);
}
function cineStep() {
  const c = G.cine, { a, d } = c, R = a.id === 'ricky'; c.t++; const t = c.t, dir = a.face, hits = [8, 17, 26, 35, 44, 53], X = clamp(d.x, 190, STAGE_W - 190);
  d.x += (X - d.x) * .3; if (t < 104) a.x += (d.x - dir * 62 - a.x) * .35;
  const smack = (dm, lv) => { d.hp = Math.max(t < 100 ? 1 : 0, d.hp - dm); a.combo++; a.comboDmg += dm; a.comboT = 80; d.flash = 4; d.hitAt = t; G.shake = 3 + lv * 5; Snd.play(['hitL', 'hitM', 'hitH'][lv]); spark(d.x - dir * 14, FLOOR - rnd(70, 130), R ? 4 : 1, lv, dir); };
  if (hits.includes(t)) { smack(22, 1); if (!R) { G.white = 5; Snd.play('shutter'); G.photo = 9; } else flames(d.x, FLOOR, 8); }
  if (t === 66) { Snd.play('charge'); Snd.play('v' + a.C.v); }
  if (t > 66 && t < 104 && t % 2) parts.push({ k: 'in', x: a.x + rnd(-90, 90), y: FLOOR - rnd(0, 190), tx: a.x, ty: FLOOR - 90, l: 14, m: 14, c: a.C.col });
  if (t === 106) { smack(215, 2); G.white = 12; G.shake = 16; G.hitstop = 14; Snd.play(R ? 'fire' : 'shutter'); Snd.play('V' + a.C.v); if (!R) G.photo = 26; else for (let i = 0; i < 5; i++) flames(d.x + rnd(-40, 40), FLOOR, 14); ring(d.x, FLOOR - 90, a.C.col); }
  if (t === 110) { if (d.hp <= 0) { G.cine = null; a.set('idle'); ko(a, d, 2); return; } d.set('kd'); d.y = 4; d.vy = 11; d.vx = dir * 4; d.juggle = 9; }
  if (t === 122) quip(a, 'big', 100);
  if (t >= 150) { a.set('idle'); G.cine = null; }
}

// ---------- effects ----------
function spark(x, y, k, lv = 1, dir = 1) {
  const col = { 1: ['#ffffff', '#ffe27a', '#ff9a2e'], 2: ['#ffffff', '#a8d8ff', '#4a90e0'], 3: ['#ffffff', '#8ff0ff', '#3fd0e8'], 4: ['#fff3b0', '#ffae2e', '#f0481e'] }[k];
  parts.push({ k: 'star', x, y, l: 10 + lv * 3, m: 10 + lv * 3, r: 17 + lv * 10, c: col, a: rnd(0, 6) });
  for (let i = 0; i < 6 + lv * 5; i++) { const a = rnd(0, 6.28), v = rnd(1.5, 4 + lv * 2); parts.push({ k: 'dot', x, y, vx: Math.cos(a) * v + dir * 1.5, vy: Math.sin(a) * v - 1, g: .16, l: rnd(10, 24), m: 24, r: rnd(1, 2.6), c: col[i % 3] }); }
}
const ring = (x, y, c) => parts.push({ k: 'ring', x, y, l: 22, m: 22, c });
function flames(x, y, n) { for (let i = 0; i < n; i++) parts.push({ k: 'fl', x: x + rnd(-14, 14), y: y - rnd(0, 20), vx: rnd(-.8, .8), vy: -rnd(1.5, 5), g: 0, l: rnd(12, 26), m: 26, r: rnd(5, 11) }); }
function dust(x, n = 5) { for (let i = 0; i < n; i++) parts.push({ k: 'du', x: x + rnd(-12, 12), y: FLOOR + rnd(-3, 3), vx: rnd(-1.4, 1.4), vy: -rnd(.1, .7), g: 0, l: 20, m: 20, r: rnd(3, 6) }); }
const buzz = n => { if (touch && navigator.vibrate) try { navigator.vibrate(n); } catch (e) {} };
const pop = (txt, col, side) => { pops = pops.filter(p => p.side !== side); pops.push({ txt, col, side, l: 60 }); };
const banner = (txt, col, l, big) => { G.ban = { txt, col, l, m: l, big }; };

// ---------- one fighter, one step ----------
function step(f) {
  const o = f.foe; f.t++;
  if (f.inv > 0) f.inv--; if (f.flash > 0) f.flash--; if (f.comboT > 0) f.comboT--; else if (!['hit', 'kd'].includes(o.st)) f.combo = 0;
  if (f.red > f.hp && !['hit', 'kd', 'cine'].includes(f.st)) f.red = Math.max(f.hp, f.red - 8);
  const fc = o.x >= f.x ? 1 : -1, live = G.phase === 'fight';
  if (['idle', 'block', 'parry'].includes(f.st) && f.ground) f.face = fc;
  if (live) tryAct(f);
  switch (f.st) {
    case 'idle':
      f.vx = 0; f.chain = 0; f.jatk = 0;
      if (live) { if (f.dir >= 7) { f.set('jump', { jd: f.dir === 9 ? 1 : f.dir === 7 ? -1 : 0 }); break; } if (f.dir === 6) f.vx = f.C.walk * f.face; if (f.dir === 4) f.vx = -f.C.back * f.face; }
      f.wk = (f.wk || 0) + f.vx * f.face; break;
    case 'dash': f.vx = (f.back ? -6.2 : 7) * f.face * Math.max(0, 1 - f.t / 17); if (f.t === 1) dust(f.x); if (f.t > 16) f.set('idle'); break;
    case 'jump':
      if (f.t < 4) f.vx = 0; else if (f.t === 4) { f.vy = 10.7; f.vx = f.jd * 4.1 * f.face; f.y = 1; Snd.play('jump'); dust(f.x, 4); }
      break;
    case 'atk': {
      const m = f.mv, end = m.s + m.a + m.r; if (f.ground && !m.dash && !m.rise && !m.spin) f.vx *= .78;
      if (!m.air && !m.sp && f.t === m.s - 1 && !m.cr) f.vx = f.face * (1 + (m.lv || 0));
      if (m.rise) { if (f.t === m.s) { f.vy = 9.8; f.y = 1; f.vx = f.face * 2.4; Snd.play('rise'); } if (f.id === 'ricky' && f.t >= m.s && f.t < 26) flames(f.x + f.face * 20, FLOOR - f.y - 90, 2); if (f.t > m.s && f.ground) { if (!f.landed) { f.landed = f.t; f.vx = 0; Snd.play('land'); dust(f.x); } if (f.t - f.landed > 13) { f.landed = 0; f.set('idle'); } break; } }
      if (m.spin) { if (f.t < m.s + m.a) { f.y = f.t < m.s ? 0 : Math.min(20, (f.t - m.s) * 5, (m.s + m.a - f.t) * 4); f.vx = f.t < m.s ? 0 : f.face * 4.1; f.vy = 0; } else { f.y = 0; f.vx *= .6; } }
      if (m.dash) { f.vx = f.t >= m.s && f.t < m.s + m.a && !f.touched ? f.face * m.dash : f.vx * .7; if (f.t >= m.s && f.id === 'ricky') flames(f.x, FLOOR - 40, 2); }
      if (m.proj && f.t === m.s) { const S = m.proj === 2; shots.push({ own: f, x: f.x + f.face * 62, y: 106, vx: f.face * (S ? 6.4 : f.id === 'ricky' ? 4.6 : 5.3), t: 0, S, hits: S ? 5 : 1, cd: 0, m: { shot: 1, d: S ? 78 : 76, hs: 22, bs: 15, lv: S ? 2 : 1, chip: 1, sp: S ? 2 : 1, push: S ? 2 : 5.4 } }); Snd.play(f.id === 'ricky' ? 'fire' : 'flash'); }
      if (m.box && f.t >= m.s && f.t < m.s + m.a && f.hitN < (m.hits || 1) && f.t >= f.nextHit) {
        const bx = [m.box[0], m.box[1], m.box[2] + f.y, m.box[3] + f.y];
        if (overlap(f.x, f.face, bx, o)) { const hx = clamp(o.x - f.face * 12, Math.min(f.x, f.x + f.face * m.box[1]), Math.max(f.x, f.x + f.face * m.box[1])), hy = FLOOR - clamp((bx[2] + bx[3]) / 2, o.y + 20, o.y + 145); if (strike(f, o, m, hx, hy, f.hitN + 1 >= (m.hits || 1))) { f.touched = 1; f.hitN++; f.nextHit = f.t + (m.gap || 99); } }
      }
      if (f.st !== 'atk') break;
      if (m.grab && f.t === m.s && o.ground && Math.abs(o.x - f.x) < 72 && ['idle', 'block', 'dash', 'atk'].includes(o.st) && !(o.mv && o.mv.sp) && !o.inv) { f.set('throwing'); o.set('thrown'); f.combo = 0; o.face = -f.face; Snd.play('v' + f.C.v); break; }
      if (!m.air && !m.rise && f.t >= end) f.set('idle');
      break;
    }
    case 'throwing': f.vx = 0; if (f.t === 20) { const d = Math.min(o.hp - 0, 130); o.set('kd'); o.y = 60; o.vy = 5; o.vx = f.face * 5.4; o.juggle = 9; o.hp = Math.max(0, o.hp - d); f.combo = 1; f.comboDmg = d; f.meter = Math.min(METER, f.meter + 8); Snd.play('hitH'); G.shake = 6; G.hitstop = 6; if (o.hp <= 0) ko(f, o, 2); } if (f.st === 'throwing' && f.t > 40) f.set('idle'); break;
    case 'thrown': f.x += (o.x + o.face * (f.t < 8 ? 40 : 8) - f.x) * .4; f.y = f.t < 6 ? 0 : Math.min(96, (f.t - 6) * 12); f.vy = 0; f.vx = 0; break;
    case 'parry': f.vx = 0; if (f.t > 9) f.set('idle'); break;
    case 'block': f.vx *= .84; if (f.t >= f.stun) f.set('idle'); break;
    case 'hit': f.vx *= .86; if (f.t >= f.stun) { f.set('idle'); } break;
    case 'down': f.vx *= .8; if (!f.dead && f.t > 26) { f.set('getup'); f.inv = 24; } break;
    case 'getup': f.vx = 0; if (f.t > 17) { f.set('idle'); f.inv = 6; } break;
  }
  if (f.y > 0 && !['thrown', 'cine'].includes(f.st) && !(f.st === 'atk' && f.mv.spin)) {
    f.vy -= .56; f.y += f.vy;
    if (f.y <= 0) {
      f.y = 0;
      if (f.st === 'kd') { if (f.vy < -6 && !f.bounced) { f.vy = 3; f.y = 1; f.bounced = 1; } else { f.set('down'); f.bounced = 0; } Snd.play('fall'); dust(f.x, 8); G.shake = Math.max(G.shake, 4); }
      else if (f.st === 'jump' || (f.st === 'atk' && f.mv.air)) { f.set('idle'); f.vx = 0; f.jatk = 0; Snd.play('land'); dust(f.x, 3); }
      f.vy = 0;
    }
  }
  f.x += f.vx;
}
function separate() {
  const [a, b] = F; if (G.cine) return;
  if (![a, b].some(f => ['thrown', 'down', 'kd', 'throwing'].includes(f.st)) && Math.abs(a.y - b.y) < 90) { const d = b.x - a.x, m = 50; if (Math.abs(d) < m) { const p = (m - Math.abs(d)) / 2, s = d < 0 || (d === 0 && a.side) ? -1 : 1; a.x -= s * p; b.x += s * p; } }
  for (const f of F) { f.x = clamp(f.x, 34, STAGE_W - 34); const o = f.foe; if (Math.abs(f.x - o.x) > 560) f.x = o.x + Math.sign(f.x - o.x) * 560; }
}
function shotHit(s, d) { const o = s.own, was = o.face; o.face = Math.sign(s.vx); const hit = strike(o, d, s.m, s.x + o.face * 14, FLOOR - s.y, true); o.face = was; return hit; }
function stepShots() {
  for (const s of shots) {
    s.t++; s.x += s.vx * (s.cd > 0 && s.S ? .25 : 1); if (s.cd > 0) s.cd--;
    if (s.own.id === 'ricky' && s.t % 2 === 0) flames(s.x - Math.sign(s.vx) * 12, FLOOR - s.y + 10, s.S ? 3 : 1);
    if (s.own.id === 'terry' && s.t % 3 === 0) parts.push({ k: 'dot', x: s.x, y: FLOOR - s.y + rnd(-14, 14), vx: -s.vx * .3, vy: 0, g: 0, l: 14, m: 14, r: 2, c: '#c8f2ff' });
    const d = s.own.foe, k = s.S ? 34 : 17;
    if (s.cd <= 0 && overlap(s.x, 1, [-k, k, s.y - k, s.y + k], d) && shotHit(s, d)) { s.own.touched = 1; s.hits--; s.cd = 7; }
    if (Math.abs(s.x - G.cam - W / 2) > 400) s.hits = 0;
  }
  if (shots.length > 1) { const [a, b] = shots; if (a.own !== b.own && Math.abs(a.x - b.x) < 40) { const n = Math.min(a.hits, b.hits); a.hits -= n; b.hits -= n; ring(a.x, FLOOR - a.y, '#ffffff'); Snd.play('hitM'); } }
  shots = shots.filter(s => s.hits > 0);
}

// ---------- CPU ----------
const LV = [{ blk: .22, aa: .12, can: .18, gap: 34, sp: .5, rage: .012 }, { blk: .5, aa: .4, can: .5, gap: 21, sp: .85, rage: .035 }, { blk: .78, aa: .75, can: .88, gap: 11, sp: 1.1, rage: .08 }];
function think(f) {
  const o = f.foe, A = f.ai, D = LV[G.level], dx = Math.abs(o.x - f.x);
  if (G.level < 0 || G.phase !== 'fight') { A.block = 0; f.pw = -99; f.dir = 5; return; }
  f.want = null; f.pw = -99; if (A.block > 0) A.block--;
  if (o.st === 'atk' && o.mv !== A.seen && dx < 150) { A.seen = o.mv; if (Math.random() < D.blk) { A.block = o.mv.s + o.mv.a + 8; A.low = o.mv.low ? Math.random() < .85 : o.mv.oh ? Math.random() < .15 : Math.random() < .4; } }
  if (o.st !== 'atk') A.seen = null;
  const sh = shots.find(s => s.own === o && Math.sign(s.vx) === Math.sign(f.x - s.x) && Math.abs(s.x - f.x) < 120);
  if (sh && A.shot !== sh) { A.shot = sh; if (Math.random() < D.blk + .15) { if (Math.random() < .3 && Math.abs(sh.x - f.x) > 80 && !sh.S) { A.dir = 9; A.hold = 5; } else { A.block = 34; A.low = false; } } }
  if (f.st === 'atk' && f.touched && !A.did) { A.did = 1; if (Math.random() < D.can && !f.mv.sp) { const hit = ['hit', 'kd'].includes(o.st), m = f.mv; if (f.meter >= METER && hit && Math.random() < .5) A.q = ['super']; else if (m.lv < 2 && Math.random() < .55) A.q = [m.lv ? (Math.random() < .5 ? 'HP' : 'cHP') : 'MP']; else A.q = [o.st === 'kd' ? 'rise' : ['fire', 'spin', 'rise'][Math.random() * (hit ? 3 : 1) | 0]]; } }
  if (f.st !== 'atk' || f.t < 3) A.did = 0;
  if (A.q.length && (f.st === 'atk' ? f.t > f.mv.s + 1 : true)) { const q = A.q[0]; if (f.st === 'atk' || f.free) { f.dir = q[0] === 'c' ? 2 : 5; f.want = q.replace(/^c/, ''); if (f.st !== 'atk') A.q = []; else if (f.t > f.mv.s + f.mv.a + 9) A.q = []; } }
  if (A.block > 0) { f.dir = A.low ? 1 : 4; if (!['idle', 'block'].includes(f.st)) f.dir = 5; return; }
  if (o.st === 'jump' && o.y > 40 && o.vy < 0 && dx < 110 && f.free && !A.air) { A.air = 1; if (Math.random() < D.aa) { f.want = Math.random() < .6 ? 'rise' : 'HP'; if (f.want === 'HP') f.dir = 2; return; } }
  if (o.ground) A.air = 0;
  if (f.st === 'jump' && f.vy < 0 && f.y < 95 && dx < 100 && Math.random() < .25) f.want = Math.random() < .5 ? 'HK' : 'HP';
  if (f.free && f.rage && !f.rageUsed && dx < 210 && !['down', 'getup'].includes(o.st) && Math.random() < D.rage) { f.want = 'rage'; return; }
  if (--A.hold > 0) { f.dir = A.dir; return; } f.dir = 5;
  if (--A.t > 0 || !f.free) return; A.t = D.gap * rnd(.5, 1.4);
  const r = Math.random(), go = (d, h) => { A.dir = d; A.hold = h; A.t = h * .8; };
  if (['down', 'getup'].includes(o.st)) return dx > 120 ? go(6, 18) : r < .5 ? go(4, 10) : go(2, 12);
  if (dx > 250) { if (r < .34 * D.sp) f.want = f.meter >= METER && r < .1 ? 'super' : 'fire'; else if (r < .82) go(6, rnd(18, 40)); else go(9, 5); }
  else if (dx > 118) { if (r < .15 * D.sp) f.want = 'fire'; else if (r < .27 * D.sp) f.want = 'spin'; else if (r < .42) go(9, 5); else if (r < .54) { f.dir = 2; f.want = 'HK'; } else if (r < .88) go(6, rnd(10, 26)); else go(4, 14); }
  else { if (r < .2) f.want = 'LP'; else if (r < .36) { f.dir = 2; f.want = 'LK'; } else if (r < .5) f.want = 'MP'; else if (r < .62) { f.dir = 2; f.want = 'MK'; } else if (r < .72 && dx < 70) f.want = 'throw'; else if (r < .8) f.want = 'HP'; else if (r < .86) { f.dir = 2; f.want = 'HK'; } else go(r < .95 ? 4 : 1, 14); }
}

// ---------- pose for the current moment ----------
const ease = t => t * t * (3 - 2 * t), snap = t => 1 - (1 - t) ** 3;
function posed(f) {
  const t = f.t, to = (p, n, e = snap) => lerpPose(f.from, p, e(clamp(t / n, 0, 1)));
  switch (f.st) {
    case 'atk': case 'cine': if (f.st === 'atk') {
      const m = f.mv, K = m.k.map(k => PO[k]), n = K.length, hit = K[n - 1];
      if (m.rise) { if (t < m.s) return to(K[0], m.s); if (f.landed) return lerpPose(PO.pre, ST, clamp((t - f.landed) / 13, 0, 1)); return f.vy > -1 ? lerpPose(K[0], hit, snap(clamp((t - m.s) / 4, 0, 1))) : lerpPose(hit, PO.jt, clamp((t - 24) / 12, 0, 1)); }
      if (t < m.s) { if (n === 1) return to(hit, m.s); const seg = m.s / (n - 1), i = Math.min(n - 2, t / seg | 0), u = (t - i * seg) / seg; if (i === n - 2 && u > .6) return lerpPose(K[i], hit, (u - .6) / .4 * .8); return lerpPose(i ? K[i - 1] : f.from, K[i], snap(Math.min(1, u * 1.5))); }
      if (m.spin && t < m.s + m.a) { const q = lerpPose(hit, hit, 0); q.tw = (t - m.s) * .62; return q; }
      const over = 2; if (t < m.s + m.a + over) { if (m.dash) { const q = lerpPose(hit, hit, 0); q.hnx = -20; q.hny = 6; return q; } return hit; }
      return lerpPose(hit, m.air ? PO.jt : m.cr && f.dir <= 3 ? CR : ST, ease(clamp((t - m.s - m.a - over) / (m.air ? 10 : m.r - over), 0, 1)));
    } else {
      const C = G.cine; if (!C) return ST; const T = C.t;
      if (f === C.d) return T < 104 ? lerpPose(ST, (C.t / 9 | 0) % 2 ? PO.hl : PO.hh, clamp(1 - (T - (f.hitAt || 0) - 6) / 60, .5, 1)) : PO.hh;
      const seq = f.id === 'ricky' ? ['mp', 'lp', 'hp', 'lk', 'mk', 'chp'] : ['lk', 'mk', 'lp', 'mp', 'hk', 'hp'];
      if (T < 62) { const i = clamp((T - 3) / 9 | 0, 0, 5), u = ((T - 3) % 9) / 9; return lerpPose(i ? PO[seq[i - 1]] : ST, PO[seq[i]], clamp(u * 2.4, 0, 1)); }
      if (T < 98) return lerpPose(PO[seq[5]], f.id === 'ricky' ? PO.ch : PO.cam, snap(clamp((T - 62) / 9, 0, 1)));
      const fin = f.id === 'ricky' ? PO.chp : PO.hk; return T < 104 ? lerpPose(f.id === 'ricky' ? PO.chp0 : PO.hk0, fin, (T - 98) / 6) : lerpPose(fin, ST, ease(clamp((T - 124) / 24, 0, 1)));
    }
    case 'jump': return t < 4 ? to(PO.pre, 4) : f.vy > 3 ? lerpPose(PO.pre, PO.ju, clamp((t - 4) / 5, 0, 1)) : f.vy > -5 ? lerpPose(PO.ju, PO.jt, clamp((3 - f.vy) / 5, 0, 1)) : lerpPose(PO.jt, PO.ju, clamp((-5 - f.vy) / 5, 0, 1));
    case 'dash': return t < 11 ? to(f.back ? PO.bda : PO.das, 4) : lerpPose(f.back ? PO.bda : PO.das, ST, (t - 11) / 6);
    case 'block': return to(f.low ? PO.cbl : PO.bl, 3); case 'parry': return to(PO.pa, 2);
    case 'hit': { const p = PO[f.how]; return t < f.stun * .5 ? to(p, 3) : lerpPose(p, f.how === 'chh' ? CR : ST, ease((t - f.stun * .5) / (f.stun * .5))); }
    case 'kd': { const q = to(PO.air, 6); return q; } case 'thrown': return to(PO.air, 8); case 'down': return to(PO.dn, 6);
    case 'getup': return t < 10 ? lerpPose(PO.dn, PO.up, ease(t / 10)) : lerpPose(PO.up, ST, ease((t - 10) / 8));
    case 'throwing': return t < 6 ? to(PO.th0, 4) : t < 18 ? lerpPose(PO.th0, PO.th1, snap((t - 6) / 12)) : t < 28 ? lerpPose(PO.th1, PO.th2, snap(clamp((t - 18) / 4, 0, 1))) : lerpPose(PO.th2, ST, ease((t - 28) / 12));
    case 'win': { const q = to(f.id === 'ricky' ? PO.win : PO.win2, 14, ease); if (f.id === 'ricky') q.hfy += Math.sin(tick * .2) * 5 * clamp(t / 14, 0, 1); return q; }
  }
  if (f.guard && f.st === 'idle' && G.phase === 'fight') return to(PO.bl, 4);
  // idle, walking, crouching
  const p = lerpPose(f.crouch && G.phase === 'fight' ? CR : ST, ST, 0), b = Math.sin(tick * .13 + f.side), am = f.crouch ? .5 : 1;
  p.h += b * 2.2 * am; p.hfy += b * 2.5; p.hny -= Math.sin(tick * .13 + 1) * 2.2; p.l += b * .018; p.hfx += Math.cos(tick * .13) * 1.6;
  if (f.vx) { const w = f.wk * .058; p.ffx = 27 + Math.sin(w) * 13; p.ffy = -Math.max(0, Math.cos(w)) * 9; p.fnx = -25 - Math.sin(w) * 13; p.fny = -Math.max(0, -Math.cos(w)) * 9; p.h += Math.abs(Math.sin(w)) * 2; }
  return lerpPose(f.from, p, snap(clamp(t / 7, 0, 1)));
}
function clothStep(f) { // tie and jacket tails lag behind the body
  const c = f.cloth, v = f.vx * f.face + (f.pose.x - (f.px || 0)) * .5; f.px = f.pose.x;
  c.sv += (-v * 2.2 - c.sw) * .16; c.sv *= .8; c.sw = clamp(c.sw + c.sv, -11, 9);
  c.tv[0] += (6 - v * 3 - f.pose.l * 6 - c.tie[0]) * .14; c.tv[1] += (-26 + clamp(f.vy * 1.9, -16, 22) * -1 - c.tie[1]) * .14; c.tv[0] *= .84; c.tv[1] *= .84; c.tie[0] = clamp(c.tie[0] + c.tv[0], -20, 32); c.tie[1] = clamp(c.tie[1] + c.tv[1], -58, -16);
}
let paused = false;
function render(f) {
  if (!paused) { f.pose = posed(f); clothStep(f); }
  const fast = !paused && ((f.st === 'atk' && f.mv.sp && !f.mv.proj) || (f.st === 'dash') || (f.st === 'cine' && f.lead));
  if (fast && tick % 3 === 0) { const T = f.trail.pop(); T[1].clearRect(0, 0, 340, 300); T[1].drawImage(bufs[f.side][0], 0, 0); T.x = f.x; T.y = f.y; T.f = f.face; T.l = 14; f.trail.unshift(T); }
  const [cv, g] = bufs[f.side]; g.clearRect(0, 0, 340, 300); g.save(); g.translate(170, 268); g.scale(.95, .95); drawFigure(g, f.L, f.pose, f.cloth); g.restore();
  const aura = f.rage && !f.dead ? (tick >> 2) % 3 === 0 ? '#ff3b2e' : (tick >> 2) % 3 === 1 ? '#8c1420' : INK : f.mv && f.mv.sp > 1 ? f.C.col : INK;
  pixelate(cv, g, f.L, aura, f.flash > 2 ? 0xffffffff : 0);
}
const bufs = [mk(340, 300), mk(340, 300)].map(([c]) => [c, c.getContext('2d', { willReadFrequently: true })]);
const [scene, sg] = mk(W, H), cv = $('#screen'), vg = cv.getContext('2d');
function blit(g, src, x, y, face, a) { g.save(); g.globalAlpha = a; g.translate(Math.round(x), Math.round(FLOOR - y)); g.scale(face, 1); g.drawImage(src, -170, -268); g.restore(); }

function drawShot(g, s) {
  const x = Math.round(s.x - G.cam), y = FLOOR - s.y, d = Math.sign(s.vx), k = s.S ? 1.9 : 1, w = Math.sin(s.t * .9) * 2;
  g.save(); g.translate(x, y); g.scale(d * k, k);
  if (s.own.id === 'ricky') { // a flaming barbecue snag
    for (const [c, r, q] of [['#c22a12', 19, 0], ['#f0641e', 15, 2], ['#ffae2e', 11, 4]]) fb(g, c, [[r, -r * .5], [r * .4, -r], [-r, -r * .8 + w], [-r * 2.3, -r * .5 - w], [-r * 1.5, 0], [-r * 2.6, r * .4 + w], [-r, r * .8], [r * .4, r], [r, r * .5]]);
    g.rotate(s.t * .45); capInk(g, [-10, 0], [10, 0], [6, 6.5, 6]); capTone(g, [-10, 0], [10, 0], [6, 6.5, 6], ['#f0a06a', '#b35a34', '#7a3420']); for (const i of [-7, 0, 7]) ln(g, '#4a1c14', 1.6, i - 2, -4, i + 2, 4);
  } else { // a spinning camera-shutter of light
    el(g, 'rgba(120,214,255,.35)', 0, 0, 23 + w, 23 - w); el(g, '#3aa4e8', 0, 0, 17, 17); el(g, '#a8ecff', 0, 0, 14, 14); g.rotate(s.t * .3);
    for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(5, 0); g.lineTo(14, 2); g.lineTo(8, 11); g.closePath(); g.fillStyle = i % 2 ? '#1f5fa8' : '#3f8fd8'; g.fill(); } el(g, '#ffffff', 0, 0, 5.5, 5.5); ln(g, '#ffffff', 1.5, -26, 0, 26, 0); ln(g, '#ffffff', 1.5, 0, -26, 0, 26);
  } g.restore();
}
function drawParts(g) {
  for (const p of parts) {
    const u = p.l / p.m, x = p.x - G.cam, y = p.y;
    if (p.k === 'dot') { g.fillStyle = p.c; const r = Math.max(1, p.r * u * 1.4); g.fillRect(x - r | 0, y - r | 0, Math.ceil(r * 2), Math.ceil(r * 2)); }
    else if (p.k === 'star') { const R = p.r * (1.25 - u * .4); p.c.slice().reverse().forEach((c, i) => { const q = R * (1 - i * .27) * Math.min(1, u * 1.8); g.beginPath(); for (let k = 0; k < 16; k++) { const a = p.a + k * Math.PI / 8, r = k % 2 ? q * .34 : q * (k % 4 ? .72 : 1.15); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fillStyle = c; g.fill(); }); }
    else if (p.k === 'ring') { g.strokeStyle = p.c; g.lineWidth = 9 * u; g.beginPath(); g.ellipse(x, y, (1 - u) * 130 + 8, (1 - u) * 90 + 6, 0, 0, 7); g.stroke(); }
    else if (p.k === 'fl') el(g, u > .72 ? '#fff3b0' : u > .48 ? '#ffae2e' : u > .24 ? '#f0641e' : '#9c2418', x, y, p.r * u, p.r * u * 1.25);
    else if (p.k === 'du') { g.globalAlpha = u * .7; el(g, '#f0dccb', x, y, p.r * (1.6 - u), p.r * (1.2 - u * .6)); g.globalAlpha = 1; }
    else if (p.k === 'in') { const v = u * u; ln(g, p.c, 2, p.tx + (p.x - p.tx) * v - G.cam, p.ty + (p.y - p.ty) * v, p.tx + (p.x - p.tx) * Math.min(1, v + .12) - G.cam, p.ty + (p.y - p.ty) * Math.min(1, v + .12)); }
  }
}
function drawScene() {
  const g = sg, dark = G.freeze > 0 || G.cine; g.globalAlpha = 1;
  if (dark) { // ink-black stage with racing lines
    const by = G.cine ? G.cine.a : G.freezeBy, R = by.id === 'ricky'; g.fillStyle = R ? '#2a0a10' : '#08142e'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 34; i++) { const y = (i * 53 + 17) % 360, s = 9 + (i * 7) % 14, x = W + 160 - ((tick * s + i * 97) % 900); g.fillStyle = [R ? '#7a1c18' : '#17346e', R ? '#c2401e' : '#2a6cc0', R ? '#ffae2e' : '#8fdcff'][i % 7 === 0 ? 2 : i % 2]; g.fillRect(by.face > 0 ? x : W - x - 120, y, 90 + (i * 31) % 120, 1 + i % 3); }
    g.fillStyle = R ? '#48130f' : '#10275a'; g.fillRect(0, 300, W, 60);
  } else Stage.draw(g, G.cam, tick);
  for (const f of F) { g.globalAlpha = .38; const w = 42 * (1 - Math.min(.55, f.y / 260)) * (f.st === 'down' ? 1.8 : 1); el(g, '#2a1626', f.x - G.cam - (f.st === 'down' ? f.face * 40 : 0), FLOOR + 1, w, 6); g.globalAlpha = 1; }
  for (const f of F) for (const T of f.trail) if (T.l > 0) { blit(g, T[0], T.x - G.cam, T.y, T.f, T.l / 14 * .36); if (!paused) T.l--; }
  const ord = [...F].sort((a, b) => (a.st === 'atk' || a.lead ? 1 : 0) - (b.st === 'atk' || b.lead ? 1 : 0));
  for (const f of ord) { if (f.inv && f.st === 'getup' && tick % 4 < 2) g.globalAlpha = .8; blit(g, bufs[f.side][0], f.x - G.cam + (G.hitstop > 0 && f.flash ? (tick % 2 ? 2 : -2) : 0), f.y, f.face, 1); }
  for (const s of shots) drawShot(g, s); drawParts(g);
  if (G.freeze > 0) { const f = G.freezeBy, x = f.x - G.cam, y = FLOOR - f.y - 100, r = (42 - G.freeze); g.strokeStyle = f.C.col; g.lineWidth = 4; g.beginPath(); g.arc(x, y, Math.max(1, 110 - r * 3), 0, 7); g.stroke(); }
}

// ---------- heads-up display, drawn at full resolution ----------
const FONT = 'Bungee, Impact, sans-serif';
function text(g, s, x, y, size, col, al = 'left', out = 6) { g.font = `${size}px ${FONT}`; g.textAlign = al; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (out) { g.strokeStyle = '#150b1c'; g.lineWidth = out; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); }
function slab(g, x, y, w, h, k, col) { g.beginPath(); g.moveTo(x + k, y); g.lineTo(x + w + k, y); g.lineTo(x + w - k, y + h); g.lineTo(x - k, y + h); g.closePath(); g.fillStyle = col; g.fill(); }
function gauge(g, f) {
  g.save(); if (f.side) { g.translate(1280, 0); g.scale(-1, 1); }
  const x = 108, y = 34, w = 456, h = 30, r = f.hp / f.C.hp, q = f.red / f.C.hp, rg = f.rage;
  slab(g, x - 6, y - 6, w + 12, h + 12, 6, '#150b1c'); slab(g, x - 2, y - 2, w + 4, h + 4, 5, rg && tick % 20 < 10 ? '#ff3b2e' : '#fff3e4'); slab(g, x, y, w, h, 5, '#4a1626');
  if (q > 0) slab(g, x + w * (1 - q), y, w * q, h, 5, '#e2392e'); if (r > 0) { const c = rg ? (tick % 16 < 8 ? '#ff6a2e' : '#ffb02e') : '#ffd23f'; slab(g, x + w * (1 - r), y, w * r, h, 5, c); slab(g, x + w * (1 - r) + 1, y + 3, Math.max(0, w * r - 2), 8, 2, '#fff1a8'); }
  // super gauge at the foot
  const sy = touch ? 112 : 676, sx = touch ? 130 : 108, sw = touch ? 250 : 330, m = f.meter / METER, full = m >= 1; slab(g, sx - 4, sy - 5, sw + 10, 26, 5, '#150b1c'); slab(g, sx, sy, sw, 16, 4, '#26304f'); if (m > 0) slab(g, sx, sy, sw * m, 16, 4, full ? (tick % 14 < 7 ? '#ffffff' : f.C.col) : f.C.col);
  for (let i = 0; i < 2; i++) { const X = 548 - i * 34, Y = 92; el(g, '#150b1c', X, Y, 13, 13); el(g, i < f.wins ? '#ffd23f' : '#5a4a63', X, Y, 9, 9); }
  g.save(); g.beginPath(); g.rect(14, 14, 78, 78); g.fillStyle = f.id === 'ricky' ? '#e8703a' : '#3f8fd8'; g.fill(); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(faces[f.id], 14, 14, 78, 78); g.restore(); g.strokeStyle = '#150b1c'; g.lineWidth = 5; g.strokeRect(14, 14, 78, 78);
  g.restore();
  const al = f.side ? 'right' : 'left', X = v => f.side ? 1280 - v : v;
  text(g, f.L.name, X(108), 92, 25, '#fff3e4', al); const nameW = g.measureText(f.L.name).width; if (f.side !== G.me) text(g, G.level < 0 ? 'DUMMY' : 'CPU', X(120 + nameW), 93, 16, '#c9b6d8', al, 5);
  text(g, full ? 'SUPER READY' : 'SUPER', X(touch ? 396 : 108), touch ? 121 : 654, 19, full ? f.C.col : '#fff3e4', al, 5);
  if (rg && !f.rageUsed) text(g, 'RAGE', X(16), 122, 26, tick % 14 < 7 ? '#ff5a3c' : '#ffe27a', al, 6);
  if (rg && !f.rageUsed && f.side === G.me && G.phase === 'fight') text(g, touch ? 'TAP RAGE!' : 'SPACE FOR RAGE MOVE', X(touch ? 24 : 108), touch ? 160 : 624, 24, tick % 20 < 10 ? '#ff7a4c' : '#fff1a8', al, 6);
  if (f.combo > 1 && f.comboT > 0) { const p = Math.min(1, (70 - Math.min(70, f.comboT)) / 6); text(g, f.combo + ' HITS', X(24), 205, 50 + (1 - p) * 16, '#ffd23f', al, 9); text(g, f.comboDmg + ' DAMAGE', X(26), 246, 21, '#fff3e4', al, 6); }
}
function bubble(g, f, sx, sy, z) {
  const b = f.bub, a = b.m - b.l, k = Math.min(1, a / 5, b.l / 5), size = touch && innerHeight > innerWidth ? 40 : 31; g.font = `700 ${size}px Barlow, sans-serif`;
  const w = g.measureText(b.t).width + 36, h = size + 22, low = f.st === 'down', hx = (f.x - (low ? f.face * 55 : 0) - G.cam - sx) * z * 2, hy = (FLOOR - (low ? 45 : f.y + (f.crouch && f.st === 'idle' ? 135 : 186)) - sy) * z * 2;
  const y = Math.max(172 + h / 2 + (f.side ? h + 22 : 0), hy - 26 - h / 2 - (f.side && !low ? h + 14 : 0)), x = clamp(hx + (f.x < f.foe.x ? -40 : 40), w / 2 + 14, 1266 - w / 2), tx = clamp(hx, x - w / 2 + 30, x + w / 2 - 30);
  g.save(); g.globalAlpha = k; g.translate(tx, y + h / 2); g.scale(.6 + .4 * k, .6 + .4 * k); g.translate(-tx, -y - h / 2);
  g.beginPath(); const L = x - w / 2, T = y - h / 2, R = x + w / 2, B = y + h / 2, q = 14; g.moveTo(L + q, T); g.arcTo(R, T, R, B, q); g.arcTo(R, B, L, B, q); g.lineTo(tx + 12, B); g.lineTo(tx + (f.x < f.foe.x ? 6 : -6), B + 18); g.lineTo(tx - 12, B); g.arcTo(L, B, L, T, q); g.arcTo(L, T, R, T, q); g.closePath();
  g.fillStyle = '#fff3e4'; g.strokeStyle = '#150b1c'; g.lineWidth = 6; g.lineJoin = 'round'; g.stroke(); g.fill(); g.fillStyle = '#150b1c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.t, x, y + 2); g.restore();
}
function drawHud(g) {
  if (!G.demo) {
    for (const f of F) gauge(g, f);
    g.fillStyle = '#150b1c'; g.fillRect(592, 18, 96, 68); g.strokeStyle = '#fff3e4'; g.lineWidth = 3; g.strokeRect(594, 20, 92, 64); const s = G.level < 0 ? '--' : String(Math.ceil(G.time / 60)).padStart(2, '0'); text(g, s, 640, 55, 48, G.time < 660 && G.level >= 0 ? '#ff5a3c' : '#ffd23f', 'center', 0);
    for (const p of pops) text(g, p.txt, p.side ? 1256 - Math.max(0, p.l - 54) * 14 : 24 + Math.max(0, p.l - 54) * 14, 292, 29, p.col, p.side ? 'right' : 'left', 7);
  }
  if (G.ban) { const b = G.ban, a = b.m - b.l, z = a < 8 ? 2.4 - a / 8 * 1.4 : 1, sz = b.big === 2 ? 170 : b.big ? 74 : 92; g.globalAlpha = Math.min(1, b.l / 8, a / 5); g.save(); g.translate(640, b.big === 1 ? 560 : b.big === 2 ? 330 : 470); g.scale(z, z); if (b.big === 1) slab(g, -520, -48, 1040, 96, 20, '#150b1ccc'); g.transform(1, -.04, -.08, 1, 0, 0); text(g, b.txt, 6, 8, sz, '#150b1c', 'center', 16); text(g, b.txt, 0, 0, sz, b.col, 'center', 14); g.restore(); g.globalAlpha = 1; }
}
function present() {
  const g = vg; g.imageSmoothingEnabled = false; const sh = G.shake > .5 ? G.shake : 0, ox = sh ? rnd(-sh, sh) : 0, oy = sh ? rnd(-sh, sh) * .6 : 0;
  let z = 1, cx = 320, cy = 180; if (G.cine || G.freeze > 0) { const f = G.cine ? (G.cine.a.x + G.cine.d.x) / 2 : G.freezeBy.x, k = G.cine ? clamp(G.cine.t / 10, 0, 1) * clamp((150 - G.cine.t) / 20, 0, 1) : clamp((42 - G.freeze) / 6, 0, 1) * clamp(G.freeze / 6, 0, 1); z = 1 + .38 * k; cx = f - G.cam; cy = 228; }
  G.z = z; const w = W / z, h = H / z, sx = clamp(cx - w / 2, 0, W - w), sy = clamp(cy - h / 2, 0, H - h);
  g.fillStyle = '#150b1c'; g.fillRect(0, 0, 1280, 720); g.drawImage(scene, sx, sy, w, h, Math.round(ox) * 2, Math.round(oy) * 2, 1280, 720);
  if (G.photo > 0) { G.photo--; g.strokeStyle = '#ffffff'; g.lineWidth = 34; g.strokeRect(150, 90, 980, 540); g.lineWidth = 5; for (const [x, y, a, b] of [[210, 150, 1, 1], [1070, 150, -1, 1], [210, 570, 1, -1], [1070, 570, -1, -1]]) { g.beginPath(); g.moveTo(x + a * 60, y); g.lineTo(x, y); g.lineTo(x, y + b * 60); g.stroke(); } }
  if (G.white > 0) { g.globalAlpha = calm ? G.white / 40 : Math.min(.85, G.white / 9); g.fillStyle = '#fff'; g.fillRect(0, 0, 1280, 720); g.globalAlpha = 1; }
  if (!G.demo && !(G.cine && G.cine.t < 120) && !(G.freeze > 0)) for (const f of F) if (f.bub) bubble(g, f, sx, sy, z);
  drawHud(g);
}
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- match flow ----------
function newMatch(me, level, demo) {
  const ids = [me, me === 'ricky' ? 'terry' : 'ricky']; G = { me: 0, level, demo, round: 0, cam: 160, hitstop: 0, shake: 0, white: 0, freeze: 0, photo: 0, time: 5940, phase: 'intro', pt: 0 };
  F = ids.map((id, i) => new Fighter(id, i)); nextRound();
}
function nextRound() {
  G.round++; F.forEach(f => { f.dead = 0; f.landed = 0; f.reset(); }); shots = []; parts = []; pops = []; G.cine = null; G.time = 5940; G.phase = 'intro'; G.pt = 0; G.cam = 160; Snd.tempo(1);
  if (!G.demo) { const fin = F[0].wins && F[1].wins; banner(fin ? 'FINAL ROUND' : 'ROUND ' + G.round, '#fff3e4', 75, 0); Snd.play('gong'); Snd.say(fin ? 'Final round' : 'Round ' + G.round); }
}
function flow() {
  G.pt++;
  if (G.phase === 'intro' && G.round === 1) { if (G.pt === 6) quip(F[0], 'intro', 95); if (G.pt === 34) quip(F[1], 'intro', 100); }
  if (G.phase === 'intro' && G.pt === 85) { G.phase = 'fight'; banner('FIGHT!', '#ff7a3c', 45, 0); Snd.play('hitH'); Snd.say('Fight!'); }
  if (G.phase === 'fight') {
    if (G.level >= 0 && !G.cine && --G.time <= 0) { const [a, b] = F, d = a.hp / a.C.hp - b.hp / b.C.hp; G.phase = 'ko'; G.pt = 60; G.draw = Math.abs(d) < .002; G.timeWin = d >= 0 ? a : b; banner('TIME UP', '#ffd23f', 80, 0); }
    if (G.level < 0) for (const f of F) { if (f.comboT <= 0 && f.st === 'idle' && f.hp < f.C.hp && f.foe.combo === 0) { f.idleT = (f.idleT || 0) + 1; if (f.idleT > 70) { f.hp = Math.min(f.C.hp, f.hp + 14); f.red = f.hp; f.rageUsed = false; } } else f.idleT = 0; F[0].meter = Math.min(METER, F[0].meter + .4); }
    if (F.some(f => f.rage) && F.some(f => f.wins)) Snd.tempo(1.12);
  }
  if (G.phase === 'ko' && G.pt === 105) { const w = G.timeWin || F.find(f => !f.dead) || F[0]; if (w.ground && w.st !== 'cine') w.set('win'); w.vx = 0; w.wins++; if (G.draw) w.foe.wins++; const perf = w.hp >= w.C.hp; banner(G.draw ? 'DRAW' : perf ? 'PERFECT!' : w.L.name + ' WINS', w.C.col, 100, 0); Snd.say(perf ? 'Perfect' : w.L.name + ' wins'); G.last = w; if (!G.draw) { G.line = quip(w, 'win', 125); if (w.foe.dead) quip(w.foe, 'lose', 125); } }
  if (G.phase === 'ko' && G.pt === 235) { G.timeWin = null; G.draw = 0; if (F.some(f => f.wins >= 2)) { G.phase = 'over'; result(); } else nextRound(); }
}
function update() {
  tick++; for (const f of F) if (f.bub && --f.bub.l <= 0) f.bub = null;
  if (G.freeze > 0) { G.freeze--; stepParts(); if (G.ban && --G.ban.l <= 0) G.ban = null; return; }
  if (G.demo) { G.phase = 'demo'; F.forEach(f => { f.dir = 5; step(f); }); return; }
  if (G.white > 0) G.white--; if (G.shake > .5) G.shake *= .86; else G.shake = 0;
  if (G.ban && --G.ban.l <= 0) G.ban = null; pops.forEach(p => p.l--); pops = pops.filter(p => p.l > 0);
  const me = F[G.me]; readInput(me);
  stepParts();
  if (G.hitstop > 0) { G.hitstop--; for (const k in me.btn) me.btn[k]++; if (me.tap) me.tap.t++; return; }
  if (G.phase === 'ko' && G.pt < 70 && tick % 3) return; // slow-motion knockout
  flow(); if (G.phase === 'over') { F.forEach(f => f.t++); return; }
  if (G.cine) { cineStep(); } else think(F[1 - G.me]);
  F.forEach(step); stepShots(); separate();
  const t = clamp((F[0].x + F[1].x) / 2 - W / 2, 0, STAGE_W - W); G.cam += (t - G.cam) * .14; G.cam = Math.round(G.cam * 2) / 2;
}
function stepParts() { for (const p of parts) { p.l--; if (p.vx !== undefined) { p.x += p.vx; p.y += p.vy; p.vy += p.g; } } parts = parts.filter(p => p.l > 0); if (parts.length > 260) parts.splice(0, parts.length - 260); }

// ---------- input: keyboard, gamepad, touch ----------
const held = {}, stick = { x: 0, y: 0 }; let touch = matchMedia('(pointer:coarse)').matches;
const MAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', KeyU: 'LP', KeyI: 'MP', KeyO: 'HP', KeyJ: 'LK', KeyK: 'MK', KeyL: 'HK', Space: 'RAGE' };
const press = k => { if (G && !G.demo && !paused) F[G.me].btn[k] = tick; };
addEventListener('keydown', e => {
  const m = MAP[e.code], playing = G && !G.demo && G.phase !== 'over';
  if ((e.code === 'Escape' || e.code === 'KeyP') && playing) { pause(!paused); e.preventDefault(); return; }
  if (!m || !playing || paused) return; e.preventDefault(); if (e.repeat) return;
  if (m.length === 1) held[m] = 1; else press(m);
});
addEventListener('keyup', e => { const m = MAP[e.code]; if (m && m.length === 1) held[m] = 0; });
const padWas = {};
function readInput(f) {
  let x = (held.r ? 1 : 0) - (held.l ? 1 : 0) + stick.x, y = (held.d ? 1 : 0) - (held.u ? 1 : 0) + stick.y;
  const gp = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null;
  if (gp) { const b = i => gp.buttons[i] && gp.buttons[i].pressed; x += (b(15) ? 1 : 0) - (b(14) ? 1 : 0) + (Math.abs(gp.axes[0]) > .45 ? Math.sign(gp.axes[0]) : 0); y += (b(13) ? 1 : 0) - (b(12) ? 1 : 0) + (Math.abs(gp.axes[1]) > .45 ? Math.sign(gp.axes[1]) : 0);
    ['LK', 'MK', 'LP', 'MP', 'RAGE', 'HP', 'RAGE', 'HK'].forEach((k, i) => { if (b(i) && !padWas[i]) press(k); padWas[i] = b(i); }); }
  f.guard = guardOn; if (guardOn) x = y = 0;
  x = Math.sign(x) * f.face; y = Math.sign(y); feed(f, 5 + x - y * 3);
}
// touch: the stick appears under the left thumb wherever it lands, and trails the thumb if it slides away
const zone = $('#zone'), pad = $('#pad'), nub = $('#nub'); let padId = null, cx = 0, cy = 0;
const padMove = e => {
  let dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy); const R = pad.offsetWidth / 2, far = R * .95;
  if (d > far) { cx += dx * (1 - far / d); cy += dy * (1 - far / d); dx *= far / d; dy *= far / d; d = far; place(); }
  if (d < Math.max(11, R * .22)) stick.x = stick.y = 0;
  else { const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4; stick.x = Math.round(Math.cos(a)); stick.y = Math.round(Math.sin(a)); }
  nub.style.transform = `translate(${dx * .7}px,${dy * .7}px)`;
};
const place = () => { const r = zone.getBoundingClientRect(); pad.style.left = cx - r.left - pad.offsetWidth / 2 + 'px'; pad.style.top = cy - r.top - pad.offsetHeight / 2 + 'px'; pad.style.bottom = 'auto'; };
const padEnd = e => { if (e && e.pointerId !== padId) return; padId = null; stick.x = stick.y = 0; nub.style.transform = ''; pad.style.left = pad.style.top = pad.style.bottom = ''; pad.classList.remove('on'); };
zone.addEventListener('pointerdown', e => { e.preventDefault(); if (padId !== null) return; padId = e.pointerId; try { zone.setPointerCapture(padId); } catch (x) {} cx = e.clientX; cy = e.clientY; place(); pad.classList.add('on'); padMove(e); });
zone.addEventListener('pointermove', e => { if (e.pointerId === padId) padMove(e); });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(n, padEnd);
// buttons: the nearest one to the thumb wins, so near misses count, and a thumb can roll from one to the next
const pads = $('#btns'), fingers = new Map(); let guardOn = false;
const nearest = e => { let best = null, bd = 1e9; for (const b of pads.querySelectorAll('button')) { if (!b.offsetParent) continue; const r = b.getBoundingClientRect(), dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right), dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom), d = Math.hypot(dx, dy) + Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) * .01; if (d < bd) { bd = d; best = b; } } return bd < 34 ? best : null; };
const syncBtns = () => { const on = new Set(fingers.values()); guardOn = false; for (const b of pads.querySelectorAll('button')) { b.classList.toggle('on', on.has(b)); if (on.has(b) && b.dataset.t === 'B') guardOn = true; } };
const hitBtn = b => { if (!b || !G || G.demo || paused) return; const f = F[G.me]; if (b.dataset.k) press(b.dataset.k); else if (b.dataset.t !== 'B') f.tap = { k: b.dataset.t, t: tick }; };
pads.addEventListener('pointerdown', e => { e.preventDefault(); try { pads.setPointerCapture(e.pointerId); } catch (x) {} const b = nearest(e); fingers.set(e.pointerId, b); hitBtn(b); syncBtns(); });
pads.addEventListener('pointermove', e => { if (!fingers.has(e.pointerId)) return; const b = nearest(e); if (b && b !== fingers.get(e.pointerId)) { fingers.set(e.pointerId, b); hitBtn(b); syncBtns(); } });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pads.addEventListener(n, e => { fingers.delete(e.pointerId); syncBtns(); });
const letGo = () => { padEnd(); fingers.clear(); syncBtns(); };
for (const n of ['touchstart', 'touchmove']) $('#touch').addEventListener(n, e => e.preventDefault(), { passive: false });
for (const n of ['gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
document.addEventListener('contextmenu', e => { if (e.target.closest('#touch')) e.preventDefault(); });

// ---------- screens ----------
let pick = 'ricky', level = 1, simple = true;
try { const s = JSON.parse(localStorage.getItem('rvt') || '{}'); if (CHARS[s.pick]) pick = s.pick; if ([-1, 0, 1, 2].includes(s.level)) level = s.level; if (s.simple === false) simple = false; if (s.music === false) Snd.opt.music = false; if (s.sfx === false) Snd.opt.sfx = false; } catch (e) {}
const save = () => { try { localStorage.setItem('rvt', JSON.stringify({ pick, level, simple, music: Snd.opt.music, sfx: Snd.opt.sfx })); } catch (e) {} };
const faces = {};
for (const id in LOOK) { const [c, g0] = mk(52, 52), g = c.getContext('2d', { willReadFrequently: true }); g.save(); g.translate(id === 'ricky' ? 23 : 26, 32); g.scale(.92, .92); (id === 'ricky' ? headRicky : headTerry)(g, 0); g.restore(); pixelate(c, g, LOOK[id]); faces[id] = c; }
function bust(id, face) { const c = $('#bust-' + id), g = c.getContext('2d', { willReadFrequently: true }); g.clearRect(0, 0, c.width, c.height); g.save(); g.translate(id === 'ricky' ? 104 : 112, 330); g.scale(1.75, 1.75); drawFigure(g, LOOK[id], P(id === 'ricky' ? { h: 60, l: .02, hf: [40, 14], hn: [16, 26], f: face } : { h: 60, l: .02, hf: [30, 34], hn: [10, 40], f: face }), {}); g.restore(); pixelate(c, g, LOOK[id]); }
function menu() {
  document.body.classList.toggle('simple', simple); document.querySelectorAll('[data-ctl]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.ctl === 'simple') === simple));
  document.querySelectorAll('.card').forEach(b => { const on = b.dataset.id === pick; b.setAttribute('aria-pressed', on); bust(b.dataset.id, on ? 4 : 0); b.querySelector('i').textContent = on ? 'You' : 'CPU'; });
  document.querySelectorAll('#levels button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.l === level));
  document.querySelectorAll('[data-snd]').forEach(b => { const on = Snd.opt[b.dataset.snd]; b.setAttribute('aria-pressed', on); b.textContent = (b.dataset.snd === 'music' ? 'Music ' : 'Sound ') + (on ? 'on' : 'off'); });
}
function show(id) { for (const s of ['menu', 'pause', 'over']) $('#' + s).hidden = s !== id; document.body.classList.toggle('playing', !id); if (id === 'pause' || id === 'over') $('#' + id + ' button').focus({ preventScroll: true }); }
const goBig = () => { // Android: fill the screen and turn it sideways. iPhones ignore this, so the turn-your-phone hint covers them.
  const d = document.documentElement; if (!touch || !d.requestFullscreen) return;
  try { Promise.resolve(document.fullscreenElement || d.requestFullscreen({ navigationUI: 'hide' })).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => {}); } catch (e) {}
};
function begin() { goBig(); letGo(); Snd.init(); Snd.play('pick'); save(); newMatch(pick, level, false); paused = false; show(null); Snd.music(true, true); if (document.activeElement) document.activeElement.blur(); }
function home() { Snd.music(false); paused = false; newMatch('ricky', 1, true); show('menu'); menu(); }
function pause(on) { if (on === paused || !G || G.demo || G.phase === 'over') return; paused = on; for (const k in held) held[k] = 0; letGo(); if (!on) Snd.init(); if (on) { $('#moves').innerHTML = moves(F[G.me].id); } show(on ? 'pause' : null); Snd.music(!on); }
function result() { const w = G.last, won = w.side === G.me; $('#over h2').textContent = w.L.name === 'RICKY' ? 'Ricky wins!' : 'Terry wins!'; $('#over q').textContent = G.line || ''; $('#over p').textContent = won ? 'You took it ' + F[G.me].wins + ' rounds to ' + F[1 - G.me].wins + '.' : 'The CPU took this one. Settle the score?'; Snd.tempo(1); show('over'); }
function moves(id) {
  const n = CHARS[id].names;
  if (touch && simple) return [['Punch or Kick', 'Keep tapping to run a combo'], [n.fire, 'Special'], [n.spin, 'Hold → or ← + Special'], [n.rise, 'Hold ↓ + Special'], ['Launcher, then ' + n.rise, 'Hold ↓ + Punch, Punch'], ['Sweep', 'Hold ↓ + Kick'], [n.super, 'Super, when it lights up'], [n.rage + ' (low health)', 'Rage, when it glows red'], ['Block', 'Hold Block, or hold back'], ['Jump and dash', 'Push ↑, or flick → →']].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
  const r = [[n.fire, '↓ ↘ → + punch'], [n.rise, '→ ↓ ↘ + punch'], [n.spin, '↓ ↙ ← + kick'], [n.super + ' (super, full gauge)', '↓ ↘ → ↓ ↘ → + punch'], [n.rage + ' (rage, health flashing)', touch ? 'Rage button' : 'Space, or O + L together'], ['Throw', touch ? 'LP + LK' : 'U + J, up close'], ['Parry', 'Tap → just before a hit'], ['Dash', '→ → or ← ←'], ['Easy combo', 'LP, MP, HP, then ↓ ↘ → + punch'], ['Launcher combo', '↓ + HP, then → ↓ ↘ + punch']];
  return r.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
}
document.querySelectorAll('.card').forEach(b => b.addEventListener('click', () => { pick = b.dataset.id; Snd.init(); Snd.play('move'); Snd.play('v' + CHARS[pick].v); save(); menu(); }));
document.querySelectorAll('#levels button').forEach(b => b.addEventListener('click', () => { level = +b.dataset.l; Snd.init(); Snd.play('move'); save(); menu(); }));
document.querySelectorAll('[data-snd]').forEach(b => b.addEventListener('click', () => { Snd.init(); Snd.set(b.dataset.snd, !Snd.opt[b.dataset.snd]); save(); menu(); }));
document.querySelectorAll('[data-ctl]').forEach(b => b.addEventListener('click', () => { simple = b.dataset.ctl === 'simple'; Snd.init(); Snd.play('move'); save(); menu(); if (paused) $('#moves').innerHTML = moves(F[G.me].id); }));
if (!document.documentElement.requestFullscreen) $('#full').hidden = true;
$('#go').addEventListener('click', begin); $('#again').addEventListener('click', begin); $('#resume').addEventListener('click', () => pause(false)); $('#pausebtn').addEventListener('click', () => pause(true));
document.querySelectorAll('.home').forEach(b => b.addEventListener('click', home));
$('#full').addEventListener('click', () => { const d = document; try { (d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen()).catch(() => {}); } catch (e) {} });
addEventListener('blur', () => pause(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !touch) { touch = true; document.body.classList.add('touch'); } });
document.body.classList.toggle('touch', touch);

let last = 0, acc = 0; const superBtn = $('#btns .sx');
function frame(now) {
  requestAnimationFrame(frame); acc += Math.min(60, now - last || 0); last = now; let n = 0;
  while (acc >= 16.6 && n < 3) { if (!paused) update(); acc -= 16.6; n++; } if (n === 3) acc = 0;
  if (!n) return; F.forEach(render); drawScene(); present();
  const me = F[G.me], cr = !G.demo && me.rage && !me.rageUsed, cs = !G.demo && me.meter >= METER; document.body.classList.toggle('canrage', cr); document.body.classList.toggle('cansuper', cs);
  const lab = cr ? 'Rage!' : 'Super'; if (superBtn.textContent !== lab) superBtn.textContent = lab;
}
home(); requestAnimationFrame(frame);
window.__rvt = { get G() { return G; }, get F() { return F; }, get shots() { return shots; }, update, quip };
}
