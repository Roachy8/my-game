// The fight itself: moves, damage, hits, knockdowns, the CPU and the rounds. Numbers come from the 2D game.
// Nothing is drawn or played here: everything worth seeing or hearing goes out through on(name, data), so the rules can be tested on their own.
// Units are the 2D game's: 100 to the metre, 60 steps a second, y is up from the floor.
import { ST, PO, lerpPose } from 'fox/poses';
export const STAGE_W = 960, FZ = 66, RAGE_AT = .27, ROUND = 5940;
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const M = (s, a, r, d, hs, bs, box, k, o) => ({ s, a, r, d, hs, bs, box, k, ...o }), L = { lv: 0 }, Me = { lv: 1 }, Hv = { lv: 2 };
// startup, active and recovery frames, damage, hit stun, block stun, reach [x0, x1, y0, y1], poses
export const NORMAL = {
  LP: M(4, 3, 6, 34, 14, 10, [10, 84, 96, 126], ['lp'], L), MP: M(6, 4, 12, 62, 19, 14, [10, 92, 90, 126], ['mp0', 'mp'], Me), HP: M(9, 4, 19, 96, 24, 17, [10, 108, 84, 124], ['hp0', 'hp'], { ...Hv, push: 6 }),
  LK: M(5, 3, 8, 36, 14, 10, [10, 74, 20, 56], ['lk'], L), MK: M(7, 4, 13, 66, 19, 14, [10, 100, 60, 104], ['mk0', 'mk'], Me), HK: M(11, 5, 20, 104, 25, 17, [10, 98, 92, 150], ['hk0', 'hk'], { ...Hv, push: 7 }),
  cHP: M(7, 6, 22, 100, 26, 16, [4, 88, 66, 174], ['chp0', 'chp'], { ...Hv, cr: 1, up: 1 }), cMP: M(6, 4, 11, 58, 19, 13, [10, 94, 54, 90], ['cmp0', 'cmp'], { ...Me, cr: 1 }), cLK: M(4, 3, 8, 28, 13, 10, [10, 82, 0, 26], ['clk'], { ...L, cr: 1, low: 1 }), cMK: M(7, 4, 13, 58, 19, 13, [10, 98, 0, 28], ['cmk'], { ...Me, cr: 1, low: 1 }),
  cHK: M(9, 4, 25, 92, 0, 16, [10, 106, 0, 28], ['chk0', 'chk'], { ...Hv, cr: 1, low: 1, kd: 1, vx: 3, vy: 5 }),
  jHP: M(8, 7, 8, 92, 24, 17, [4, 76, 36, 100], ['jp'], { ...Hv, air: 1, oh: 1 }), jHK: M(8, 8, 8, 96, 24, 17, [-6, 86, 22, 76], ['jk'], { ...Hv, air: 1, oh: 1 })
};
const WAKE = { // getting up swinging
  P: { s: 11, a: 5, r: 18, d: 68, hs: 25, bs: 14, box: [4, 100, 60, 150], k: ['chp0', 'mp'], lv: 2, push: 5, inv: 13 },
  K: { s: 12, a: 5, r: 21, d: 64, hs: 0, bs: 14, box: [8, 108, 0, 32], k: ['chk0', 'chk'], lv: 2, low: 1, cr: 1, kd: 1, vx: 3, vy: 5, inv: 13 }
};
export const CHARS = {
  ricky: { name: 'Ricky', hp: 1060, walk: 3.1, back: 2.45, v: 'R', col: '#ff8a2b', bg: '#e8703a', fire: 'Snag Blast', rage: 'Real Dirt Cheap', S: { fire: { sp: 1, s: 13, a: 2, r: 27, k: ['fb0', 'fb'], proj: 1, vx: 4.6 }, rage: { sp: 3, s: 14, a: 24, r: 34, d: 60, hs: 40, bs: 24, box: [0, 78, 30, 140], k: ['ch', 'das'], armour: 1, lv: 2, dash: 9, cine: 1 } } },
  terry: { name: 'Terry', hp: 1000, walk: 3.5, back: 2.85, v: 'T', col: '#58c8ff', bg: '#3f8fd8', fire: 'Watch This', S: { fire: { sp: 1, s: 13, a: 2, r: 27, k: ['toss0', 'toss'], proj: 1, vx: 5.3 } } }
};
export const LIMB = { lp: 'wF', mp: 'wN', hp: 'wN', cmp: 'wN', chp: 'wF', jp: 'wN' }; // which limb strikes; anything else is the near foot
const LV = [{ blk: .22, aa: .12, can: .18, gap: 34, sp: .5, rage: .012 }, { blk: .5, aa: .4, can: .5, gap: 21, sp: .85, rage: .035 }, { blk: .78, aa: .75, can: .88, gap: 11, sp: 1.1, rage: .08 }];
export const DEALS = [[9, '10%', 14, 'sl1', 24, 118], [20, '30%', 20, 'sl2', 8, 92], [31, '50%', 28, 'sl1', 14, 142], [42, '70%', 36, 'sl2', -2, 70], [53, '90%', 48, 'sl1', 2, 116]];
const DEAL_SUM = 384, rageHurt = hp => Math.round(50 + hp * .4); // every rage art: 50 plus 40% of what they have left

class Fighter {
  constructor(m, id, side) { this.m = m; this.id = id; this.C = CHARS[id]; this.side = side; this.wins = 0; this.reset(); }
  reset() {
    this.x = this.side ? 590 : 370; this.y = this.vx = this.vy = 0; this.face = this.side ? -1 : 1; this.hp = this.red = this.C.hp; this.rageUsed = this.wasRage = false; this.combo = this.comboDmg = this.comboT = this.juggle = 0; this.dead = 0; this.lead = 0;
    this.pose = this.from = ST; this.sv = {}; this.tap = null; this.guard = false; this.dir = 5; this.last = 5; this.tapF = this.tapB = -99; this.inv = 0; this.flash = 0; this.chain = 0; this.otg = 0; this.bounced = 0; this.wk = 0; this.turn = 0; this.set('idle');
    this.ai = { t: 30, dir: 5, hold: 0, block: 0, seen: null, q: [] };
  }
  set(st, o) { this.st = st; this.t = 0; this.from = this.pose; if (Math.abs(this.from.r) > 3.2) { this.from = lerpPose(this.from, this.from, 0); this.from.r -= Math.sign(this.from.r) * Math.PI * 2; } this.mv = null; Object.assign(this, o); }
  get foe() { return this.m.F[1 - this.side]; }
  get rage() { return this.hp > 0 && this.hp <= this.C.hp * RAGE_AT; }
  get canRage() { return !!this.C.S.rage && !this.rageUsed && (this.rage || (this.m.level < 0 && this.side === this.m.me)); }
  get ground() { return this.y <= 0; }
  get free() { return this.st === 'idle' || (this.st === 'dash' && this.t > 8); }
  get crouch() { return this.dir <= 3; }
  start(mv, nm) {
    this.set('atk', { mv, nm, touched: 0 }); this.mv = mv; if (mv.inv) this.inv = mv.inv; const m = this.m;
    if (mv.sp === 1) m.on('special', { f: this }); else if (mv.sp === 3) { this.rageUsed = true; m.freeze = FZ; m.freezeBy = this; m.on('ragestart', { f: this }); } else m.on('swing', { f: this, lv: mv.lv });
  }
}

export class Match {
  constructor(me, foe, level, on = () => {}) { this.on = on; this.me = 0; this.level = level; this.round = 0; this.tick = 0; this.hitstop = this.freeze = 0; this.F = [me, foe].map((id, i) => new Fighter(this, id, i)); this.next(); }
  next() { this.round++; this.F.forEach(f => f.reset()); this.shots = []; this.cine = null; this.freeze = this.hitstop = 0; this.time = ROUND; this.phase = 'intro'; this.pt = 0; this.winner = null; this.draw = false; this.on('round', { n: this.round }); }
  // one 60th of a second. input: { x, y, guard } with x and y as -1, 0 or 1 on the screen
  step(input) {
    this.tick++; const me = this.F[this.me];
    this.stick(me, input);
    if (this.freeze > 0) { if (--this.freeze === 0) this.freezeBy.from = this.freezeBy.pose; if (this.freeze === FZ - 31) this.on('rageflare', { f: this.freezeBy }); return; }
    if (this.hitstop > 0) { this.hitstop--; if (me.tap) me.tap.t++; return; }
    if (this.phase === 'ko' && this.pt < 70 && this.tick % 3) return; // slow-motion knockout
    this.flow(); if (this.phase === 'over') { this.F.forEach(f => f.t++); return; }
    if (this.cine) this.stepCine(); else this.think(this.F[1 - this.me]);
    this.F.forEach(f => this.move(f)); this.stepShots(); this.separate();
  }
  press(k) { const f = this.F[this.me]; f.tap = { k, t: this.tick }; }
  stick(f, i) { f.guard = !!i.guard; const x = f.guard ? 0 : Math.sign(i.x) * f.face, y = f.guard ? Math.min(0, -Math.sign(i.y) * 1) : -Math.sign(i.y); this.feed(f, 5 + x + y * 3); }
  feed(f, dir) { // numpad style: 6 towards the opponent, 8 up. Two taps dash
    if (dir !== f.last) { f.last = dir; if (dir === 6) { if (this.tick - f.tapF < 13 && f.st === 'idle' && f.ground) { f.set('dash', { back: 0 }); this.on('jump', { f }); } f.tapF = this.tick; } if (dir === 4) { if (this.tick - f.tapB < 13 && f.st === 'idle' && f.ground) { f.set('dash', { back: 1 }); this.on('jump', { f }); } f.tapB = this.tick; } }
    f.dir = dir;
  }
  // one tap picks the right move for the moment, and repeated taps flow into a combo
  tapMove(f) {
    const k = f.tap.k, m = f.mv, air = !f.ground; if (k === 'X') return f.canRage ? 'rage' : null; if (k === 'S') return air ? null : 'fire'; if (air) return 'H' + k;
    if (f.st === 'atk') return !f.touched || m.sp ? null : m.lv === 0 ? 'M' + k : m.lv === 1 ? 'H' + k : 'fire';
    return (f.crouch ? 'H' : Math.abs(f.foe.x - f.x) > 100 ? 'M' : 'L') + k;
  }
  act(f) {
    if (f.tap && this.tick - f.tap.t > 13) f.tap = null; const c = f.want || (f.tap && this.tapMove(f)); if (!c) return;
    const go = (mv, nm) => { f.want = f.tap = null; f.start(mv, nm); }, sp = f.C.S[c], air = !f.ground, m = f.mv;
    if (sp) { if (air) return; const cancel = f.st === 'atk' && m && f.touched && f.t <= m.s + m.a + 8 && (sp.sp > (m.sp || 0)); if ((f.free || cancel) && !(sp.proj && this.shots.some(s => s.own === f))) go(sp, c); return; }
    const nm = (air ? 'j' : f.crouch ? 'c' : '') + c, mv = NORMAL[nm] || NORMAL[c]; if (!mv) return;
    if (air) { if (f.st === 'jump' && !f.jatk && f.t > 4) { const { vx, vy } = f; go(mv, nm); f.vx = vx; f.vy = vy; f.jatk = 1; } return; }
    if (f.free) return go(mv, nm);
    if (f.st === 'atk' && m && !m.sp && !m.air && f.touched && f.t >= m.s + 2 && f.t <= m.s + m.a + 9 && (mv.lv > m.lv || (!mv.lv && !m.lv && f.chain < 3))) { const n = f.chain + 1; go(mv, nm); f.chain = n; } // light into medium into heavy
  }
  hurtBox(f) { return f.st === 'down' ? f.face > 0 ? [-92, 16, 0, 34] : [-16, 92, 0, 34] : f.st === 'roll' ? [-26, 26, 0, 62] : f.st === 'kd' || (!f.ground && f.st !== 'atk') ? [-28, 28, f.y + 30, f.y + 140] : (f.crouch && f.ground && ['idle', 'block'].includes(f.st)) || (f.mv && f.mv.cr) ? [-26, 30, 0, 106] : [-24, 26, f.y, f.y + 158]; }
  overlap(ax, fc, b, f) { const x0 = Math.min(ax + fc * b[0], ax + fc * b[1]), x1 = Math.max(ax + fc * b[0], ax + fc * b[1]), h = this.hurtBox(f); return x1 > f.x + h[0] && x0 < f.x + h[1] && b[3] > h[2] && b[2] < h[3]; }

  strike(a, d, m, px, py, dir) { // true if it touched, blocked or not
    const lying = d.st === 'down'; if (lying && (d.dead || d.otg > 1 || !m.low)) return false; // only low moves reach the floor, twice at most
    if (d.inv > 0 || ['getup', 'cine'].includes(d.st) || (d.st === 'kd' && (d.dead || d.juggle >= 4 || d.vy < -9))) return false;
    const lv = m.lv || 0, stand = d.ground && ['idle', 'block', 'dash', 'land'].includes(d.st), holding = d.guard || [1, 4].includes(d.dir) || d.ai.block > 0;
    if (stand && holding && (d.guard || (m.low ? d.crouch : m.oh ? !d.crouch : true))) {
      d.set('block', { stun: m.bs, low: d.crouch }); d.vx = dir * (2.6 + lv * 1.1); this.hitstop = 6; if (m.sp === 3) d.hp = Math.max(1, d.hp - 25); else if (m.sp) d.hp = Math.max(1, d.hp - Math.round(m.d * .12)); this.on('block', { a, d, x: px, y: py, dir }); return true;
    }
    if (d.st === 'atk' && d.mv.armour && d.t < d.mv.s + 6 && m.sp !== 3) { d.hp = Math.max(1, d.hp - Math.round(m.d * .4)); d.flash = 6; this.hitstop = 7; this.on('hit', { a, d, x: px, y: py, lv: 1, dir, dmg: 0, m }); return true; }
    const juggling = d.st === 'kd', stunned = juggling || d.st === 'hit' || (lying && d.t < 24); if (!stunned) { a.combo = a.comboDmg = 0; d.juggle = 0; }
    const counter = d.st === 'atk' && d.t < d.mv.s + d.mv.a && !stunned; a.combo++; if (juggling) d.juggle++;
    const scale = [1, 1, .85, .72, .62, .54, .47, .41, .36][Math.min(8, a.combo - 1)]; let dm = Math.round(m.d * (lying ? .6 : 1) * scale * (counter ? 1.2 : 1) * (a.rage ? 1.1 : 1));
    if (m.sp === 3) { a.rgAll = rageHurt(d.hp); dm = Math.min(d.hp - 1, Math.round(a.rgAll * .13)); }
    d.hp = Math.max(0, d.hp - dm); a.comboDmg += dm; a.comboT = 70; this.hitstop = [5, 8, 11][lv] + (counter ? 3 : 0); d.flash = 5; d.face = -dir;
    this.on('hit', { a, d, x: px, y: py, lv, dir, dmg: dm, counter, m });
    if (d.hp <= 0) return this.ko(a, d, dir), true;
    if (m.cine) { a.set('cine', { lead: 1 }); d.set('cine', { lead: 0, hitAt: 0, hitN: 0 }); a.vx = d.vx = a.y = d.y = 0; this.shots = []; const left = a.rgAll - dm; this.cine = { a, d, t: 0, left, per: left / DEAL_SUM, tags: [], pal: null }; this.on('cine', { a, d }); return true; }
    if (lying) { d.otg++; d.set('kd'); d.y = 2; d.vy = 3.6; d.vx = dir * 2; d.juggle = 9; return true; }
    if (juggling || !d.ground || m.kd) { d.set('kd'); d.y = Math.max(d.y, 2); d.vy = juggling && !m.kd ? 4.6 : m.vy || 6; d.vx = dir * (m.vx || 3); }
    else if (m.up) { d.set('kd'); d.y = 2; d.vy = 9.2; d.vx = dir * 1.5; }
    else { const cr = d.crouch; d.set('hit', { stun: m.hs + (counter ? 3 : 0), how: cr ? 'chh' : m.low || (py > 40 && py < 92) ? 'hl' : 'hh' }); d.vx = dir * (m.push || 3.2 + lv); }
    if (d.x < 40 || d.x > STAGE_W - 40) a.vx = -dir * (2 + lv * 1.2); return true;
  }
  ko(a, d, dir = a.face) { d.set('kd', { dead: 1 }); d.y = Math.max(d.y, 2); d.vy = 8; d.vx = dir * 4.4; d.juggle = 9; this.phase = 'ko'; this.pt = 0; this.hitstop = 26; this.on('ko', { a, d }); }

  // Ricky's rage art: five ever-bigger discounts, a clearance uppercut, then a bulk-buy pallet from the roof
  crack(dm, lv, y) { const c = this.cine, { a, d } = c; dm = Math.min(c.left, Math.round(dm * c.per)); c.left -= dm; d.hp = Math.max(1, d.hp - dm); a.combo++; a.comboDmg += dm; a.comboT = 90; d.flash = 5; d.hitAt = c.t; d.hitN++; this.hitstop = 3 + lv * 3; this.on('hit', { a, d, x: d.x - a.face * 14, y, lv, dir: a.face, dmg: dm, m: { sp: 3 } }); }
  stepCine() {
    const c = this.cine, { a, d } = c, t = ++c.t, dir = a.face; d.x += (clamp(d.x, 210, STAGE_W - 210) - d.x) * .2; if (t < 118) a.x += (d.x - dir * (t < 72 ? 72 : 150) - a.x) * (t < 72 ? .32 : .16);
    const D = DEALS.find(q => q[0] === t); if (D) { const last = D === DEALS[4]; this.crack(D[2], last ? 2 : 1, D[5]); c.tags.push({ txt: D[1], ox: -dir * D[4], y: D[5], a: rnd(-.35, .35), t: 0 }); this.on('deal', { a, d, txt: D[1], n: c.tags.length }); }
    for (const g of c.tags) g.t++;
    if (t === 66) { this.crack(34, 2, 140); this.on('clearance', { a, d }); } if (t === 78) this.on('beep', {}); if (t === 97) this.on('beep', {}); if (t === 104) this.on('drop', {});
    if (t >= 94 && t < 118) c.pal = 150 + 330 * (1 - ((t - 94) / 24) ** 2.4);
    if (t === 118) { c.pal = null; this.crack(204, 2, 130); this.hitstop = 14; this.on('crash', { a, d, tags: c.tags }); c.tags = []; }
    if (t === 122) { d.hp = Math.max(1, d.hp - c.left); a.comboDmg += c.left; c.left = 0; if (d.hp <= 1) { d.hp = 0; this.cine = null; a.set('idle'); return this.ko(a, d); } d.set('kd'); d.y = 4; d.vy = 11.5; d.vx = dir * 4.6; d.juggle = 9; }
    if (t >= 162) { a.set('idle'); this.cine = null; }
  }

  rouse(f, how) { f.otg = 0; f.tap = null; f.face = Math.sign(f.foe.x - f.x) || f.face; if (WAKE[how]) return f.start(WAKE[how], 'wake'); if (how === 'U') { f.set('getup'); f.inv = 24; return; } f.set('roll', { rd: how === 'F' ? 1 : -1 }); f.inv = 17; this.on('jump', { f }); }
  floored(f, live) { // nobody gets up until they choose to
    if (f.dead) return; if (!live || (this.level < 0 && f.side !== this.me)) { if (f.t > 26) this.rouse(f, 'U'); return; }
    if (f.side !== this.me) { if (f.t === 1) { const q = Math.random(); f.wkT = 12 + Math.random() * (40 - this.level * 9); f.wake = q < .42 ? 'U' : q < .58 ? 'P' : q < .72 ? 'K' : q < .88 ? 'F' : 'B'; } if (f.t > f.wkT) this.rouse(f, f.wake); return; }
    if (f.t < 9) return; const k = f.tap && this.tick - f.tap.t <= 13 ? f.tap.k : null; if (k) return this.rouse(f, k === 'P' || k === 'K' ? k : 'U'); if (f.dir >= 7) return this.rouse(f, 'U');
    const x = (f.dir % 3 === 0 ? 1 : f.dir % 3 === 1 ? -1 : 0) * f.face * (Math.sign(f.foe.x - f.x) || f.face); if (x) this.rouse(f, x > 0 ? 'F' : 'B');
  }
  move(f) {
    const o = f.foe, live = this.phase === 'fight'; f.t++; if (f.inv > 0) f.inv--; if (f.flash > 0) f.flash--; if (f.turn > 0) f.turn--; if (f.comboT > 0) f.comboT--; else if (!['hit', 'kd'].includes(o.st)) f.combo = 0;
    if (f.red > f.hp && !['hit', 'kd', 'cine'].includes(f.st)) f.red = Math.max(f.hp, f.red - 8);
    const fc = o.x >= f.x ? 1 : -1; if (['idle', 'block', 'land'].includes(f.st) && f.ground && f.face !== fc) { f.face = fc; f.turn = 7; }
    if (f.C.S.rage && f.rage && live && !f.wasRage && !this.cine) { f.wasRage = true; this.hitstop = Math.max(this.hitstop, 12); this.on('rageready', { f }); }
    if (live) this.act(f);
    switch (f.st) {
      case 'idle': f.vx = 0; f.chain = 0; f.jatk = 0;
        f.prox = live && [4, 1].includes(f.dir) && ((o.st === 'atk' && o.mv.box && o.t < o.mv.s + o.mv.a && Math.abs(o.x - f.x) < 150) || this.shots.some(s => s.own === o && Math.abs(s.x - f.x) < 110));
        if (live) { if (f.dir >= 7) { f.set('jump', { jd: f.dir - 8 }); break; } if (f.dir === 3) f.vx = .95 * f.face; if (f.dir === 1 && !f.prox) f.vx = -.85 * f.face; if (f.dir === 6) f.vx = f.C.walk * f.face; if (f.dir === 4 && !f.prox) f.vx = -f.C.back * f.face; }
        f.wk += f.vx * f.face; break;
      case 'dash': f.vx = f.t < 11 ? f.face * (f.back ? -6.6 : 7.4) : f.vx * .6; if (f.t > 16) f.set('idle'); break;
      case 'land': f.vx *= .5; if (f.t > 3) f.set('idle'); break;
      case 'jump': if (f.t < 4) f.vx = 0; else if (f.t === 4) { f.vy = 13.1; f.vx = f.jd * 4.7 * f.face; f.y = 1; this.on('jump', { f }); } break;
      case 'atk': {
        const m = f.mv; if (f.ground && !m.dash) f.vx *= .78; if (!m.air && !m.sp && f.t === m.s - 1 && !m.cr) f.vx = f.face * (1.8 + (m.lv || 0) * 1.5);
        if (m.dash) { f.vx = f.t >= m.s && f.t < m.s + m.a && !f.touched ? f.face * m.dash : f.vx * .7; if (f.t === m.s) this.on('rush', { f }); }
        if (m.proj && f.t === m.s) { f.vx = -f.face * 2; const s = { own: f, id: f.id, x: f.x + f.face * 62, y: 106, vx: f.face * m.vx, t: 0, m: { sp: 1, d: 76, hs: 22, bs: 15, lv: 1, push: 5.4 } }; this.shots.push(s); this.on('fire', { f, s }); }
        if (m.box && !f.touched && f.t >= m.s && f.t < m.s + m.a) { const b = [m.box[0], m.box[1], m.box[2] + f.y, m.box[3] + f.y]; if (this.overlap(f.x, f.face, b, o)) { const hx = clamp(o.x - f.face * 12, Math.min(f.x, f.x + f.face * m.box[1]), Math.max(f.x, f.x + f.face * m.box[1])), hy = clamp((b[2] + b[3]) / 2, o.y + 20, o.y + 145); if (this.strike(f, o, m, hx, hy, f.face)) f.touched = 1; } }
        if (f.st === 'atk' && !m.air && f.t >= m.s + m.a + m.r) f.set('idle'); break;
      }
      case 'block': f.vx *= .84; if (f.t >= f.stun) f.set('idle'); break;
      case 'hit': f.vx *= .86; if (f.t >= f.stun) f.set('idle'); break;
      case 'down': f.vx *= .8; this.floored(f, live); break;
      case 'roll': f.vx = f.face * f.rd * 7.6 * (1 - .55 * f.t / 27); if (f.t > 27) f.set('idle'); break;
      case 'getup': f.vx = 0; if (f.t > 17) { f.set('idle'); f.inv = 6; } break;
    }
    if (f.y > 0 && f.st !== 'cine') {
      f.vy -= f.st === 'jump' || (f.st === 'atk' && f.mv.air) ? .63 : .56; f.y += f.vy;
      if (f.y <= 0) { f.y = 0; if (f.st === 'kd') { if (f.vy < -6 && !f.bounced) { f.vy = 3; f.y = 1; f.bounced = 1; } else { f.set('down'); f.bounced = 0; } this.on('fall', { f }); if (f.y > 0) { f.x += f.vx; return; } } else { f.set('land'); f.vx = 0; f.jatk = 0; this.on('land', { f }); } f.vy = 0; }
    }
    f.x += f.vx;
  }
  separate() {
    const [a, b] = this.F; if (!this.cine && ![a, b].some(f => ['down', 'kd', 'roll'].includes(f.st)) && Math.abs(a.y - b.y) < 90) { const d = b.x - a.x, m = 50; if (Math.abs(d) < m) { const p = (m - Math.abs(d)) / 2, s = d < 0 || (d === 0 && a.side) ? -1 : 1; a.x -= s * p; b.x += s * p; } }
    for (const f of this.F) { f.x = clamp(f.x, 34, STAGE_W - 34); const o = f.foe; if (Math.abs(f.x - o.x) > 560) f.x = o.x + Math.sign(f.x - o.x) * 560; }
  }
  stepShots() {
    for (const s of this.shots) { s.t++; s.x += s.vx; const d = s.own.foe, dir = Math.sign(s.vx); if (this.overlap(s.x, 1, [-22, 22, s.y - 16, s.y + 16], d) && this.strike(s.own, d, s.m, s.x + dir * 14, s.y, dir)) { s.gone = 1; this.on('burst', { s }); } if (s.x < -60 || s.x > STAGE_W + 60) s.gone = 1; }
    const [p, q] = this.shots; if (p && q && !p.gone && !q.gone && Math.abs(p.x - q.x) < 30) { p.gone = q.gone = 1; this.on('burst', { s: p }); this.on('burst', { s: q }); }
    this.shots = this.shots.filter(s => !s.gone);
  }
  think(f) { // the CPU plays by the same rules, with slower or quicker reactions
    const o = f.foe, A = f.ai, D = LV[this.level], dx = Math.abs(o.x - f.x); if (this.level < 0 || this.phase !== 'fight') { A.block = 0; f.want = null; f.dir = 5; return; }
    f.want = null; if (A.block > 0) A.block--; const R = Math.random;
    if (o.st === 'atk' && o.mv !== A.seen && dx < 150) { A.seen = o.mv; if (R() < D.blk) { A.block = o.mv.s + o.mv.a + 8; A.low = o.mv.low ? R() < .85 : o.mv.oh ? R() < .15 : R() < .4; } } if (o.st !== 'atk') A.seen = null;
    const sh = this.shots.find(s => s.own === o && Math.sign(s.vx) === Math.sign(f.x - s.x) && Math.abs(s.x - f.x) < 120); if (sh && A.shot !== sh) { A.shot = sh; if (R() < D.blk + .15) { if (R() < .3 && Math.abs(sh.x - f.x) > 80) { A.dir = 9; A.hold = 5; } else { A.block = 34; A.low = false; } } }
    if (f.st === 'atk' && f.touched && !A.did) { A.did = 1; if (R() < D.can && !f.mv.sp) { const m = f.mv; A.q = m.lv < 2 ? [m.lv ? (R() < .5 ? 'HP' : 'cHP') : 'MP'] : ['fire']; } } if (f.st !== 'atk' || f.t < 3) A.did = 0;
    if (A.q.length && (f.st !== 'atk' || f.t > f.mv.s + 1) && (f.st === 'atk' || f.free)) { const q = A.q[0]; f.dir = q[0] === 'c' ? 2 : 5; f.want = q.replace(/^c/, ''); if (f.st !== 'atk' || f.t > f.mv.s + f.mv.a + 9) A.q = []; }
    if (A.block > 0) { f.dir = ['idle', 'block'].includes(f.st) ? A.low ? 1 : 4 : 5; return; }
    if (o.st === 'jump' && o.y > 40 && o.vy < 0 && dx < 110 && f.free && !A.air) { A.air = 1; if (R() < D.aa) { f.want = 'HP'; f.dir = 2; return; } } if (o.ground) A.air = 0;
    if (f.st === 'jump' && f.vy < 0 && f.y < 95 && dx < 100 && R() < .25) f.want = R() < .5 ? 'HK' : 'HP';
    if (f.free && f.canRage && dx < 210 && !['down', 'getup'].includes(o.st) && R() < D.rage) { f.want = 'rage'; return; }
    if (--A.hold > 0) { f.dir = A.dir; return; } f.dir = 5; if (--A.t > 0 || !f.free) return; A.t = D.gap * rnd(.5, 1.4);
    const r = R(), go = (d, h) => { A.dir = d; A.hold = h; A.t = h * .8; }, low = w => { f.dir = 2; f.want = w; };
    if (o.st === 'down' && o.otg < 2) { if (dx > 96) return go(6, 9); if (r < .22 + this.level * .16) return low('HK'); } if (['down', 'getup', 'roll'].includes(o.st)) return dx > 120 ? go(6, 18) : r < .5 ? go(4, 10) : go(2, 12);
    if (dx > 250) r < .34 * D.sp ? f.want = 'fire' : r < .82 ? go(6, rnd(18, 40)) : go(9, 5);
    else if (dx > 118) r < .2 * D.sp ? f.want = 'fire' : r < .36 ? go(9, 5) : r < .48 ? low('HK') : r < .86 ? go(6, rnd(10, 26)) : go(4, 14);
    else r < .2 ? f.want = 'LP' : r < .36 ? low('LK') : r < .5 ? f.want = 'MP' : r < .62 ? low('MK') : r < .72 ? f.want = 'MK' : r < .8 ? f.want = 'HP' : r < .86 ? low('HK') : go(r < .95 ? 4 : 1, 14);
  }
  flow() {
    this.pt++; const [a, b] = this.F; if (this.phase === 'intro' && this.pt === 112) { this.phase = 'fight'; this.on('fight', {}); }
    if (this.phase === 'fight') {
      if (this.level >= 0 && !this.cine && --this.time <= 0) { const d = a.hp / a.C.hp - b.hp / b.C.hp; this.phase = 'ko'; this.pt = 60; this.draw = Math.abs(d) < .002; this.winner = d >= 0 ? a : b; this.on('timeup', {}); }
      if (this.level < 0) for (const f of this.F) { if (f.comboT <= 0 && f.st === 'idle' && f.foe.combo === 0 && (f.hp < f.C.hp || f.rageUsed)) { if ((f.idleT = (f.idleT || 0) + 1) > 70) { f.hp = Math.min(f.C.hp, f.hp + 14); f.red = f.hp; f.rageUsed = false; } } else f.idleT = 0; }
    }
    if (this.phase === 'ko' && this.pt === 105) { const w = this.winner = this.winner || this.F.find(f => !f.dead) || a; if (w.ground && w.st !== 'cine') w.set('win'); w.vx = 0; w.wins++; if (this.draw) w.foe.wins++; this.on('won', { w, draw: this.draw, perfect: w.hp >= w.C.hp }); }
    if (this.phase === 'ko' && this.pt === 235) { if (this.F.some(f => f.wins >= 2)) { this.phase = 'over'; this.on('over', { w: a.wins >= b.wins ? a : b }); } else this.next(); }
  }
}

// ---------- what each body is doing right now ----------
const ease = t => t * t * (3 - 2 * t), snap = t => 1 - (1 - t) ** 3, u01 = v => clamp(v, 0, 1), CR = PO.cr;
const CHEAP = [[0, 'sl0'], ...DEALS.flatMap(q => [[q[0] - 5, 'sl0'], [q[0], q[3]]]), [60, 'chp0'], [66, 'chp'], [78, 'wave0'], [86, 'wave1'], [92, 'wave0'], [100, 'wave1'], [106, 'wave0'], [114, 'wave0'], [118, 'wave2'], [130, 'wave2'], [140, 'win'], [158, 'win']];
const track = (t, K) => { let i = 1; while (i < K.length - 1 && t > K[i][0]) i++; const [t0, a] = K[i - 1], [t1, b] = K[i], n = Math.min(9, t1 - t0); return lerpPose(PO[a], PO[b], ease(u01((t - (t1 - n)) / n))); };
export function posed(f) {
  const G = f.m, t = f.t, tick = G.tick, to = (p, n, e = snap) => lerpPose(f.from, p, e(u01(t / n)));
  if (G.freeze > 0 && G.freezeBy === f) { const u = FZ - G.freeze, q = u < 30 ? lerpPose(f.from, PO.tug, snap(u01(u / 12))) : lerpPose(PO.tug, PO.gunUp, snap(u01((u - 30) / 7))); if (u > 36) q.h += Math.cos(tick * 3.1) * .5; return q; }
  switch (f.st) {
    case 'land': return to(PO.pre, 3);
    case 'cine': { const c = G.cine; if (!c) return ST; if (f.lead) return track(c.t, CHEAP); const n = c.t - f.hitAt, h = f.hitN % 2 ? PO.hh : PO.hl; if (n < 14) return lerpPose(ST, h, u01(n / 2)); const q = lerpPose(h, PO.dz, ease(u01((n - 14) / 10))); q.x += Math.sin(c.t * .12) * 5; return q; }
    case 'atk': {
      const m = f.mv, K = m.k.map(k => PO[k]), n = K.length, hit = K[n - 1];
      if (t < m.s) { if (n === 1) return to(hit, m.s); const seg = m.s / (n - 1), i = Math.min(n - 2, t / seg | 0), u = (t - i * seg) / seg; if (i === n - 2 && u > .6) return lerpPose(K[i], hit, (u - .6) / .4 * .8); return lerpPose(i ? K[i - 1] : f.from, K[i], snap(Math.min(1, u * 1.5))); }
      if (t < m.s + m.a + 2) { if (m.dash) { const q = lerpPose(hit, hit, 0); q.hnx = -20; q.hny = 6; return q; } return hit; }
      return lerpPose(hit, m.air ? PO.jt : m.cr && f.dir <= 3 ? CR : ST, ease(u01((t - m.s - m.a - 2) / (m.air ? 10 : m.r - 2))));
    }
    case 'jump': if (f.jd && t > 5) { const u = u01((t - 7) / 31), k = Math.min(1, u * 5, (1 - u) * 5), q = lerpPose(PO.ju, PO.jt, k); q.r = f.jd * Math.PI * 2 * ease(u); q.h = 82 - 4 * k; return q; } // forward and back jumps somersault
      return t < 4 ? to(PO.pre, 4) : f.vy > 3 ? lerpPose(PO.pre, PO.ju, u01((t - 4) / 5)) : f.vy > -5 ? lerpPose(PO.ju, PO.jt, u01((3 - f.vy) / 5)) : lerpPose(PO.jt, PO.ju, u01((-5 - f.vy) / 5));
    case 'dash': { const p = f.back ? PO.bda : PO.das; return t < 11 ? to(p, 4) : lerpPose(p, ST, (t - 11) / 6); }
    case 'block': return to(f.low ? PO.cbl : PO.bl, 3);
    case 'hit': { const p = PO[f.how]; return t < f.stun * .5 ? to(p, 3) : lerpPose(p, f.how === 'chh' ? CR : ST, ease((t - f.stun * .5) / (f.stun * .5))); }
    case 'kd': return to(PO.air, 6);
    case 'down': { const q = to(PO.dn, 6); if (!f.dead && t > 20) q.hd += Math.sin(t * .09) * .06; return q; }
    case 'roll': { const u = u01(t / 27), q = t < 4 ? lerpPose(f.from, PO.rl, t / 4) : lerpPose(PO.rl, PO.rl, 0); if (t >= 4) { q.r = f.rd * Math.PI * 2 * u01((t - 3) / 21); q.dy = -Math.max(0, -80 * Math.cos(q.r + .95) - 10); if (u > .88) return lerpPose(PO.rl, ST, (u - .88) / .12); } return q; }
    case 'getup': return t < 10 ? lerpPose(PO.dn, PO.up, ease(t / 10)) : lerpPose(PO.up, ST, ease((t - 10) / 8));
    case 'win': { const q = to(f.id === 'ricky' ? PO.win : PO.win2, 14, ease); if (f.id === 'ricky') q.hfy += Math.sin(tick * .2) * 5 * u01(t / 14); return q; }
  }
  if ((f.guard || f.prox) && f.st === 'idle' && G.phase === 'fight') return to(f.crouch ? PO.cbl : PO.bl, 4);
  if (f.crouch !== f.wasCr) { f.wasCr = f.crouch; f.crT = tick; f.crFrom = f.pose; }
  // breathing and bouncing on the spot, slower and heavier when badly hurt; walking keeps each foot planted
  const worn = f.hp < f.C.hp * RAGE_AT, p = lerpPose(f.crouch && G.phase === 'fight' ? CR : ST, ST, 0), ph = tick * (worn ? .2 : .155) + f.side, b = Math.sin(ph), am = (f.crouch ? .5 : 1) * (worn ? 1.5 : 1);
  p.h += (Math.abs(Math.sin(ph * .5)) * 5 - 3) * am - (worn ? 4 : 0); p.x += Math.sin(ph * .5) * 3 * am; p.hfy += b * 3 + (worn ? 9 : 0); p.hny -= Math.sin(ph + 1) * 2.6 - (worn ? 9 : 0); p.l += b * .024 + (worn ? .1 : 0) + Math.sin(ph * .5) * .035; p.hfx += Math.cos(ph) * 3.6; p.hnx += Math.cos(ph + .9) * 3; p.hd += b * .02; if (worn) p.f = b > 0 ? 1 : 0;
  if (f.vx && f.crouch) { const u = f.wk * .13, w = Math.sin(u); p.ffx += w * 7; p.fnx -= w * 7; p.ffy = -Math.max(0, Math.cos(u)) * 5; p.fny = -Math.max(0, -Math.cos(u)) * 5; }
  else if (f.vx) { const S = f.vx * f.face > 0 ? 46 : 40, u = ((f.wk * .6 / S) % 1 + 1) % 1, foot = q => { q %= 1; if (q < .6) return [S / 2 - S * q / .6, 0]; const k = (q - .6) / .4; return [-S / 2 + S * ease(k), -Math.sin(k * Math.PI) * 11]; }, A = foot(u), B = foot(u + .5); p.ffx = 23 + A[0] * .8; p.ffy = A[1]; p.fnx = -21 + B[0] * .8; p.fny = B[1]; p.h += 1.5 + Math.sin(u * Math.PI * 4 + .6) * 2.6; p.l += f.vx * f.face > 0 ? .08 : -.09; p.hfx += Math.sin(u * 6.28) * 5; p.hnx -= Math.sin(u * 6.28) * 6; }
  if (tick - (f.crT ?? -99) < 5 && t > 5) return lerpPose(f.crFrom, p, snap((tick - f.crT + 1) / 5));
  return lerpPose(f.from, p, snap(u01(t / 5)));
}
const SPR = { x: .42, h: .42, l: .46, hd: .56, hfx: .5, hfy: .5, hnx: .5, hny: .5 };
export function follow(f, q) { // springs give the body weight; strikes land exactly on time
  const v = f.sv, o = f.pose, m = f.mv, hard = f.m.freeze > 0 || f.st === 'cine' || (f.st === 'atk' && f.t >= m.s - 1 && f.t <= m.s + Math.min(m.a, 6)) || Math.abs(o.r - q.r) > 1.5;
  if (hard) { for (const k in SPR) v[k] = 0; return f.pose = q; }
  const n = lerpPose(q, q, 0); for (const k in SPR) { v[k] = ((v[k] || 0) + (q[k] - o[k]) * .82) * SPR[k]; n[k] = o[k] + v[k]; if (!Number.isFinite(n[k])) { v[k] = 0; n[k] = Number.isFinite(q[k]) ? q[k] : ST[k]; } } return f.pose = n;
}
