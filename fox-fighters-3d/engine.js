// The fight itself, carried over from the 2D game: moves, hits, supers, rage arts, helpers and the CPU. Runs at a fixed 60 steps a second.
// Nothing here draws. The picture is made in main.js from this state, and sounds go out through hook.
import { PO, ST, CR, P, lerpPose } from 'fox/poses';
export const hook = { play() {}, say() {}, tempo() {}, buzz() {}, result() {} };
const Snd = { play: k => { if (!G || !G.demo) hook.play(k); }, say: (t, big) => { if (big) hook.say(t, 1); }, tempo: v => hook.tempo(v) }; // only the announcer talks. Everybody else gets a speech bubble
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const FZ = 66; // frames the world stops for a super
export const METER = 100, RAGE_AT = .27, STAGE_W = 960, FLOOR = 322; const W = 640;
const LOOK = Object.fromEntries(['ricky', 'terry', 'devil', 'allan', 'budhi', 'james', 'dan', 'song', 'songkit', 'clem'].map(id => [id, { id, name: { devil: 'TERRY', songkit: 'SONG' }[id] || id.toUpperCase() }]));
const CARTON = ['#d9a066', '#b87a44', '#8a5630'], TUBS = ['#8fd0ff', '#4f97d8', '#2a5f9c'], REDS = ['#ff8a6a', '#d9483a', '#962820'];
const ITEMS = {
  steak: { l: 'STEAK!', s: 'puff', c: ['#a8433a', '#f0c8b0', '#7a2a24'] },
  drumstick: { l: 'CHICKEN!', s: 'puff', c: ['#c9782e', '#f0b050', '#fff1e0'] },
  noodles: { l: 'NOODLES!', s: 'splash', c: ['#ffe08a', '#e2571e', '#4f9a45'] },
  seccam: { l: 'SECURITY CAM!', s: 'glitch', c: ['#e8ecf4', '#3b3d45', '#ff3b2e'] },
  latte: { l: '6 SHOT LATTE!', s: 'splash', c: ['#8a5a34', '#e8d0b0', '#cfeaff'] },
  torch: { l: 'TORCH!', s: 'clang', c: ['#fff1a8', '#ffffff', '#5f626b'] },
  battery: { l: 'BATTERY!', s: 'glitch', c: ['#ffd23f', '#bfe4ff', '#3ddc84'] },
  pizza: { l: 'PIZZA!', s: 'puff', c: ['#ffd96a', '#d9483a', '#c98a3c'] },
  whisky: { l: 'WHISKY!', s: 'glass', c: ['#e0a040', '#fff1c4', '#c9782e'] },
  wine: { l: 'WINE!', s: 'glass', c: ['#7a2340', '#2c5c43', '#a84560'] },
  keyboard: { l: 'KEYBOARD!', s: 'clack', c: ['#d5dbe8', '#a4aec6', '#58c8ff'] },
  pho: { l: 'PHO!', s: 'splash', c: ['#e8b36a', '#fff6ea', '#4f9a45'] },
  camera: { l: 'CAMERA!', s: 'shutter', c: ['#ffffff', '#bfe4ff', '#3b3d45'] },
  golf: { l: 'GOLF CLUB!', s: 'clang', c: ['#d5dbe8', '#ffffff', '#4f9a45'] },
  binder: { l: 'CARD BINDER!', s: 'puff', c: ['#3f8fd8', '#ffd23f', '#ffffff'] },
  canteen: { l: 'CANTEEN!', s: 'clang', c: ['#8fd0ff', '#7a7a50', '#d5dbe8'] },
  boot: { l: 'BOOT!', s: 'puff', c: ['#5f626b', '#8a6a4a', '#2f2e33'] },
  spanner: { l: 'SPANNER!', s: 'clang', c: ['#d5dbe8', '#ffffff', '#ffd23f'] },
  curry: { l: 'CURRY!', s: 'splash', c: ['#7a4a1e', '#e0a04a', '#fffaf0'] },
  conduit: { l: '', s: 'clack', c: ['#ff8a2b', '#ffb070', '#ffd23f'] },
  aged21: { l: '21 YEAR OLD!', s: 'glass', c: ['#d98a2c', '#fff1c4', '#1a1518'] },
  inverter: { l: '', s: 'crash', c: ['#e8ecf4', '#58c8ff', '#ffd23f'] },
  bank: { l: 'BATTERY BANK!', s: 'glitch', c: ['#ffd23f', '#58c8ff', '#2b2d38'] },
  phone: { l: 'PHONE!', s: 'glass', c: ['#58c8ff', '#ffffff', '#3b3d45'] },
  bidon: { l: 'DRINK BOTTLE!', s: 'splash', c: ['#8fd0ff', '#ffffff', '#3f8fd8'] },
  helmet: { l: 'HELMET!', s: 'clang', c: ['#ffffff', '#d5dbe8', '#a4aec6'] },
  clip: { l: 'TIDY INSTALL!', s: 'clang', c: ['#d5dbe8', '#ffffff', '#a4aec6'] },
  bag: { l: 'TAKEAWAY!', s: 'splash', c: ['#ffffff', '#4fae5a', '#ffe08a'] },
  paddle: { l: 'PADDLE!', s: 'clack', c: ['#3fc46a', '#ffd23f', '#ffffff'] },
  drone: { l: 'DRONE!', s: 'glitch', c: ['#d5dbe8', '#58c8ff', '#8d9099'] },
  vacuum: { l: 'CHEAP VACUUM!', s: 'crash', c: ['#c4524c', '#d5dbe8', '#8d9099'] },
  minipanel: { l: 'SOLAR PANEL!', s: 'glass', c: ['#3a6fc0', '#a8c8f0', '#d5dbe8'] },
  portafilter: { l: 'PORTAFILTER!', s: 'clang', c: ['#5f3a2a', '#8a5a34', '#d5dbe8'] }
};
const POCKET = { clem: ['clip', 'bag', 'paddle', 'drone', 'vacuum', 'battery', 'noodles'], ricky: ['steak', 'drumstick', 'noodles', 'seccam', 'latte', 'torch', 'battery', 'pizza'], song: ['bank', 'phone', 'bidon', 'helmet', 'minipanel', 'torch', 'battery'], james: ['binder', 'canteen', 'boot', 'spanner', 'curry', 'torch', 'battery'], terry: ['whisky', 'keyboard', 'pho', 'camera', 'golf', 'portafilter', 'wine', 'pizza'] };
export const LIMB = { eh: 'wN', gt: 'wF', vt: 'wN', jlp: 'wF', jmp: 'wN', jhp: 'wN', lp: 'wF', clp: 'wF', jl: 'wF', chp: 'wF', dp: 'wF', mp: 'wN', hp: 'wN', cmp: 'wN', jp: 'wN' };

const M = (s, a, r, d, hs, bs, box, k, o) => ({ s, a, r, d, hs, bs, box, k, ...o });
const L = { lv: 0, sf: 'L' }, Me = { lv: 1, sf: 'M' }, Hv = { lv: 2, sf: 'H' };
const NORMAL = {
  LP: M(4, 3, 6, 34, 14, 10, [10, 84, 96, 126], ['lp'], L), MP: M(6, 4, 12, 62, 19, 14, [10, 92, 90, 126], ['mp0', 'mp'], Me), HP: M(9, 4, 19, 96, 24, 17, [10, 108, 84, 124], ['hp0', 'hp'], { ...Hv, push: 6 }),
  LK: M(5, 3, 8, 36, 14, 10, [10, 74, 20, 56], ['lk'], L), MK: M(7, 4, 13, 66, 19, 14, [10, 100, 60, 104], ['mk0', 'mk'], Me), HK: M(11, 5, 20, 104, 25, 17, [10, 98, 92, 150], ['hk0', 'hk'], { ...Hv, push: 7 }),
  cLP: M(4, 3, 7, 30, 14, 10, [10, 84, 60, 90], ['clp'], { ...L, cr: 1 }), cMP: M(6, 4, 11, 58, 19, 13, [10, 94, 54, 90], ['cmp0', 'cmp'], { ...Me, cr: 1 }), cHP: M(7, 6, 22, 100, 26, 16, [4, 88, 66, 174], ['chp0', 'chp'], { ...Hv, cr: 1, up: 1 }),
  cLK: M(4, 3, 8, 28, 13, 10, [10, 82, 0, 26], ['clk'], { ...L, cr: 1, low: 1 }), cMK: M(7, 4, 13, 58, 19, 13, [10, 98, 0, 28], ['cmk'], { ...Me, cr: 1, low: 1 }), cHK: M(9, 4, 25, 92, 0, 16, [10, 106, 0, 28], ['chk0', 'chk'], { ...Hv, cr: 1, low: 1, kd: 1, vx: 3, vy: 5 }),
  jLP: M(4, 16, 8, 40, 15, 11, [4, 70, 46, 100], ['jl'], { ...L, air: 1, oh: 1 }), jMP: M(6, 9, 8, 64, 19, 14, [4, 74, 40, 100], ['jp'], { ...Me, air: 1, oh: 1 }), jHP: M(8, 7, 8, 92, 24, 17, [4, 76, 36, 100], ['jp'], { ...Hv, air: 1, oh: 1 }),
  jLK: M(4, 16, 8, 40, 15, 11, [-6, 72, 22, 74], ['jk'], { ...L, air: 1, oh: 1 }), jMK: M(6, 11, 8, 66, 19, 14, [-12, 78, 20, 74], ['jk'], { ...Me, air: 1, oh: 1 }), jHK: M(8, 8, 8, 96, 24, 17, [-6, 86, 22, 76], ['jk'], { ...Hv, air: 1, oh: 1 })
};
export const CHARS = {
  ricky: { hp: 1060, walk: 3.1, back: 2.45, v: 'R', col: '#ff8a2b', names: { fire: 'Snag Blast', rise: 'Barbie Flare', spin: 'Pillow Cyclone', vape: 'Vape', super: 'Tech Support', rage: 'Real Dirt Cheap' } },
  terry: { hp: 1000, walk: 3.5, back: 2.85, v: 'T', col: '#58c8ff', names: { fire: 'Watch This', rise: 'Fast Promotion', spin: 'Double Time', alt: 'Butterfly Kick', laser: 'Death Stare', phone: 'Aged 21 Years', volt: 'High Voltage', hook: 'Low Voltage', devil: 'Devil in a Suit', ehook: 'Live Wire', gut: 'Gut Check', twin: 'Split Decision', axe: 'Downsizing', super: 'Double Shot', rage: 'Banh Mi Barrage' } },
  james: { hp: 1040, walk: 3.25, back: 2.6, v: 'J', col: '#c3dc5a', names: { fire: 'Katsu Curry', rise: 'Boot Camp', spin: 'Fire in the Hole', alt: 'Size 12 Boot', super: 'Come Dan!', rage: 'Special Delivery' } },
  song: { hp: 1010, walk: 3.4, back: 2.75, v: 'S', col: '#6ff0a0', names: { fire: 'Bigger Battery', rise: 'Backpedal Flip', spin: 'Breakaway', alt: 'Fresh Frames', phone: 'Dropped Call', super: '104kW Sunbeam', rage: 'Full Kit' } },
  clem: { hp: 1050, walk: 3.15, back: 2.5, v: 'C', col: '#c99aff', names: { fire: 'Paper Clip Install', rise: 'Does It Fly?', spin: 'Flying Chook', crab: 'Crab Mode', serve: 'Pickle Serve', alt: 'Kick the Trash Out', phone: 'Takeaway Drop', super: 'Budhi, Come Now', rage: 'Brutally Honest', heckle: 'Heckle' } }
};
const BG = { ricky: '#e8703a', terry: '#3f8fd8', james: '#6f8a3a', song: '#2a9d78', clem: '#7d55c0' };
// lines from the boys' group chat
export const SAY = {
  ricky: { intro: ['Morning boys!', "I'm ready either way haha", "Hell yeh... I'm too old to fight"], hit: ['So goot aye', 'Deow deow!', 'Easy peezy', 'Yerrrp', 'Wtfrack... powerful as'], hurt: ['Wtfrack!', 'Holy moly', 'Omgoot', 'Not today', 'Holy fudge!'], big: ['DEOW DEOW!', 'TOODARLOOT!'], win: ['Toodarloot!', 'Bonus win, ding ding ding', 'So easy', 'Hahaha so goot'], lose: ['OK u win', "I'm tired OK", "I'm going to sleep now haha"] },
  terry: { intro: ['Sup boys', "I'll smash u Ricky", "Where's Ricky?", "It's not a fight"], hit: ['Moit!', 'So goot man', 'Super easy', 'Rekt hahahaha', 'Smashed it all'], hurt: ['Fmlizzle', 'Stop it dude', 'Hurts so bad', 'Awwwww', 'Lies'], big: ['MOITTTTTT!', 'LETS GO!'], win: ['Smashed Ricky', 'This bloke aye', 'I smashed it', "It's rekt now"], lose: ['OK OK u win Ricky', 'Fmlizzle brah', "There's no winner"] },
  james: { intro: ['Here we go', 'Roger ty', 'Hold up let me check', 'Feel free to chime in'], hit: ['Easy', 'Rip', 'Looks professional', 'Lol this guy', 'Fits like a charm', 'Clean install', 'So huge'], hurt: ['Oof', 'Not good', 'Ewww', 'Level is broken'], big: ['CHEAP MAN PAYS TWICE!', 'U GET WHAT U PAY FOR!'], win: ['Cheap man pays twice', 'Haters gonna hate', 'Smart move', 'The charts say otherwise'], lose: ['Lol fair enough', 'Rip', 'Nope'] },
  clem: { intro: ['But does it fly?', 'This is a safe space', 'Moite'], hit: ['Negud', 'Cooked', 'Rekt', 'Noice man noice', 'Killer combo', 'Return of the paperclip', '6 paperclip jobs in one day'], hurt: ['Does not compute', 'That sucks aye', 'Jimminy', 'Dying man'], big: ["THAT'S A GAME CHANGER!"], win: ['Looks like you were trying to install an inverter', 'Just being brutally honest man', 'Gg man', 'Yolo aye', 'Double it and give it to the next sucka'], lose: ["Gg man I'm rekt then", 'Need to avoid paperclip 3.0', 'No idea aye'] },
  song: { intro: ["Let's do it!", 'Yep, all ready to go', 'Hello'], hit: ['Yep', 'Pro aye', 'True that', 'Rekt today', 'Need a bigger battery'], hurt: ['Damn', 'Lol far out', 'Strange aye', 'Nope'], big: ["LET'S DO IT!"], win: ['Yep', "That's a great idea", "Oh well I'm not too fussed aye", 'That makes heaps of sense now'], lose: ['Oh ok', 'No idea aye', 'Haha nah jokes', "I'll keep that in mind thanks"] }
};
const said = {};
// Clem has something for everybody: spoken roasts, plus w = the short words that fly out and sting
export const ROAST = {
  ricky: { intro: ["You're on dark ages firmware Ricky", 'Pillows? Go back to bed Ricky'], hit: ['Dark ages firmware', 'No wonder, still on 5 min refresh', 'Go lie down Ricky'], win: ['Copy my settings next time Ricky'], w: ['DARK AGES!', 'SLEEPY!', 'OUTDATED!'], last: 'DARK AGES FIRMWARE!' },
  terry: { intro: ['Who wears a suit to a barbecue?', 'Nice watch, still late Terry'], hit: ['Hahaha rekt Terry', 'Stale bread hits harder', 'Iron your shirt Terry'], win: ['Rekt Terry. Any good? Nah'], w: ['REKT TERRY!', 'STALE!', 'OVERDRESSED!'], last: 'OVERCOOKED BANH MI!' },
  james: { intro: ['But does it fly James?', 'Army boots, navy dance moves'], hit: ['One card short of a deck', "It's on an extension cord", 'Your curry fights better'], win: ['Crab mode beats camo mode'], w: ['NO RARES!', 'CAN\'T FLY!', 'BUDGET!'], last: 'EXTENSION CORD SPECIAL!' },
  song: { intro: ['Here comes the troll king', 'Training wheels off today?'], hit: ['Back to training wheels', "Helmet won't help that", 'Need a bigger battery hey'], win: ["I don't owe you a bike"], w: ['TROLL!', 'FLAT TYRE!', 'LOW BATTERY!'], last: 'TRAINING WHEELS!' }
};
const JAB = ['NEGUD!', 'WEAK!', 'NOOB!', 'COOKED!', 'PUNY!'];
function feathers(x, y, d, n) { for (let i = 0; i < n; i++) parts.push({ k: 'feather', x, y, vx: d * rnd(-2, 4), vy: -rnd(1, 5), g: .07, dr: .96, l: rnd(40, 70), m: 70, rt: rnd(0, 6), rv: rnd(-.12, .12) }); }
function heckle(f) { // one insult, thrown as a solid object
  const R = ROAST[f.foe.id], n = f.hkN = (f.hkN ?? (Math.random() * 6 | 0)) + 1, txt = n % 2 && R ? R.w[(n >> 1) % R.w.length] : JAB[(n >> 1) % JAB.length]; f.hkAt = tick;
  shots.push({ own: f, it: 'word', txt, n, x: f.x + f.face * 44, y: 148, vx: f.face * 7.4, dy: 0, t: 0, hits: 1, cd: 0, m: { shot: 1, word: 1, d: 34, hs: 20, bs: 12, lv: 1, chip: 1, sp: 1, push: 2 } }); Snd.play(n % 2 ? 'oC' : 'vC');
}
function quip(f, kind, l = 105, force = true) { // never repeats the last line, and leaves gaps during play
  if (!force && (tick - (f.quipAt || -999) < 260 || (f.foe.bub && f.foe.bub.l > 0))) return; f.quipAt = tick;
  const key = f.id + kind, own = f.id === 'clem' && ROAST[f.foe.id] && ROAST[f.foe.id][kind], A = (own && Math.random() < .75 ? own : SAY[f.id][kind]).filter(q => q !== said[key] && (f.foe.id === 'ricky' || !/ricky/i.test(q))), t = A.length ? A[Math.random() * A.length | 0] : said[key]; if (!t) return; said[key] = t; f.bub = { t, l, m: l }; return t;
}
// James strikes his own way: palm, body shot, hammer blow, shin kick, thrust kick, back-leg stomp
const JAMES_K = { LP: ['jlp'], MP: ['jmp0', 'jmp'], HP: ['jhp0', 'jhp'], LK: ['jlk'], MK: ['jmk0', 'jmk'], HK: ['jhk0', 'jhk'] };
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
  if (f.side !== G.me) { if (f.t === 1) { const q = Math.random(); f.wkT = 12 + Math.random() * (40 - G.level * 9); f.wake = q < .42 ? 'U' : q < .58 ? 'P' : q < .72 ? 'K' : q < .88 ? 'F' : 'B'; f.wkD = Math.random() < .5; } if (f.t > (f.wkT || 20)) rouse(f, f.wake || 'U'); return; }
  if (f.t < 9) return; const k = f.tap && tick - f.tap.t <= 13 ? f.tap.k : null;
  if (k) return rouse(f, k === 'P' || k === 'K' ? k : 'U'); if (f.dir >= 7) return rouse(f, 'U'); const x = (f.dir % 3 === 0 ? 1 : f.dir % 3 === 1 ? -1 : 0) * f.face * (Math.sign(f.foe.x - f.x) || f.face); if (x) rouse(f, x > 0 ? 'F' : 'B'); // forward always means towards the other fighter
}
// Terry's electric set: the wave dash feeds High Voltage (punch) or Low Voltage (kick)
const TERRY = {
  rise: { sp: 1, s: 4, a: 13, r: 30, d: 128, hs: 20, bs: 16, box: [-6, 82, 56, 184], k: ['dp0', 'dp'], hits: 1, inv: 9, lv: 2, kd: 1, vx: 2.6, vy: 8, rise: 1, chip: 1, volt: 1 },
  volt: { sp: 1, s: 7, a: 5, r: 15, d: 86, hs: 26, bs: 20, box: [0, 96, 40, 178], k: ['vt0', 'vt'], lv: 2, kd: 1, vx: 2.1, vy: 9.6, chip: 1, volt: 1 },
  hook: { sp: 1, s: 7, a: 5, r: 20, d: 84, hs: 0, bs: 14, box: [6, 112, 0, 34], k: ['chk0', 'chk'], lv: 2, kd: 1, low: 1, cr: 1, vx: 2.6, vy: 5.6, chip: 1, volt: 1 },
  laser: { sp: 1, s: 17, a: 26, r: 18, d: 42, hs: 24, bs: 13, box: [20, 900, 118, 150], k: ['lz0', 'lz'], hits: 3, gap: 7, lv: 1, chip: 1, kdLast: 1, vx: 5, vy: 6.4, push: 1, laser: 1 },
  devil: { sp: 1, s: 22, a: 30, r: 40, d: 42, hs: 24, bs: 14, box: [0, 290, 0, 120], k: ['dv0', 'dv'], hits: 3, gap: 8, lv: 1, chip: 1, kdLast: 1, vx: 4, vy: 6.4, push: .8, devil: 1, air: 1, inv: 6 },
  ehook: { sp: 1, s: 17, a: 4, r: 15, d: 78, hs: 46, bs: 16, box: [4, 108, 84, 142], k: ['eh0', 'eh'], lv: 2, push: 1.4, chip: 1, volt: 1, back: 1, stun: 1 },
  gut: { sp: 1, s: 12, a: 4, r: 16, d: 80, hs: 44, bs: 15, box: [6, 100, 50, 112], k: ['gt0', 'gt'], lv: 2, push: .8, chip: 1, volt: 1, gut: 1, stun: 1 },
  twin: { sp: 1, s: 9, a: 20, r: 16, d: 50, hs: 26, bs: 14, box: [6, 108, 10, 146], k: ['lk', 'hk'], hits: 2, gap: 12, lv: 1, chip: 1, kdLast: 1, vx: 6, vy: 6, push: .8, twin: 1 },
  axe: { sp: 1, s: 21, a: 4, r: 17, d: 104, hs: 0, bs: 19, box: [10, 104, 0, 176], k: ['ax'], lv: 2, oh: 1, kd: 1, vx: 1.6, vy: 5.4, chip: 1, axe: 1 },
  phone: { sp: 1, s: 9, a: 2, r: 16, k: ['toss0', 'jp'], lob: 'bottle', item: 'aged21', hand: 'wN', air: 1 }
};
export const SPECIAL = id => id === 'terry' ? { ...SHARED(id), ...TERRY } : id === 'song' ? { ...SHARED(id), ...SONG } : id === 'clem' ? { ...SHARED(id), ...CLEM } : SHARED(id);
const SHARED = id => {
  const R = id === 'ricky', J = id === 'james';
  return {
    fire: { sp: 1, s: 13, a: 2, r: 27, k: R ? ['fb0', 'fb'] : ['toss0', 'toss'], proj: 1 },
    ...(id === 'terry' ? { alt: { sp: 1, s: 8, a: 27, r: 11, d: 46, hs: 22, bs: 14, box: [-58, 96, 34, 150], k: ['bk0', 'bk'], hits: 3, gap: 8, lv: 1, bfly: 1, chip: 1, kdLast: 1, vx: 4, vy: 7.5 }, bottle: { sp: 1, s: 16, a: 2, r: 21, k: ['pkt', 'toss0', 'toss'], lob: 'bottle', item: 'aged21', hand: 'wN' } }
      : J ? { alt: { sp: 1, s: 12, a: 5, r: 21, d: 112, hs: 24, bs: 19, box: [6, 122, 56, 128], k: ['bt0', 'bt'], lv: 2, kd: 1, vx: 8.5, vy: 5.4, chip: 1 } } : {}),
    ...(R ? { vape: { sp: 1, s: 32, a: 16, r: 16, d: 74, hs: 25, bs: 16, box: [14, 128, 70, 156], k: ['pocket', 'inh', 'blow'], hits: 2, gap: 9, lv: 1, chip: 1, vape: 1, push: 2 } } : {}),
    rise: { sp: 1, s: 4, a: R ? 16 : 13, r: 30, d: R ? 48 : J ? 120 : 128, hs: 20, bs: 16, box: [-6, 82, 56, 184], k: ['dp0', 'dp'], hits: R ? 3 : 1, gap: 5, inv: R ? 6 : 9, lv: 2, kd: 1, vx: 2.6, vy: 8, rise: 1, chip: 1 },
    spin: J ? { sp: 1, s: 13, a: 2, r: 19, k: ['toss0', 'toss'], lob: 'bomb' } : { sp: 1, s: 8, a: 34, r: 12, d: R ? 48 : 42, hs: 20, bs: 13, box: [-94, 100, 66, 150], k: ['spn0', 'spn'], hits: 3, gap: 10, lv: 1, spin: 1, chip: 1, kdLast: 1, vx: 3, vy: 6 },
    super: R || J ? { sp: 2, s: 3, a: 2, r: 13, k: ['cmd'], inv: 16, summon: 1 }
      : { sp: 2, s: 7, a: 20, r: 32, k: ['mUp', 'mCarry'], inv: 16, d: 60, hs: 40, bs: 24, box: [0, 84, 30, 150], lv: 2, dash: 9.5, chip: 1, cine: 'cafe' },
    rage: J ? { sp: 3, s: 11, a: 28, r: 20, k: ['toss0', 'toss'], armour: 1, lv: 2, inv: 6, volley: 'card', vs: 11 } : { sp: 3, ...(R ? {} : { volley: 'banh', vs: 40 }), s: 14, a: 24, r: R ? 34 : 50, d: 60, hs: 40, bs: 24, box: [0, 78, 30, 140], k: ['ch', 'das'], armour: 1, lv: 2, dash: 9, cine: R ? 'cheap' : 'banh' },
    throw: J ? { s: 9, a: 2, r: 26, k: ['td0'], grab: 1, range: 92, shoot: 6 } : { s: 4, a: 2, r: 26, k: ['th0'], grab: 1 }
  };
};

const SONG = {
  rise: { sp: 1, s: 5, a: 15, r: 30, d: 122, hs: 20, bs: 16, box: [-14, 84, 40, 184], k: ['sm0', 'sm'], hits: 1, inv: 9, lv: 2, kd: 1, vx: 3, vy: 8.6, rise: 1, flip: 1, chip: 1 },
  spin: { sp: 1, s: 15, a: 34, r: 17, d: 104, hs: 24, bs: 18, box: [0, 92, 10, 130], k: ['sm0', 'ride'], lv: 2, kd: 1, vx: 6.4, vy: 6.4, dash: 8.8, ride: 1, chip: 1 },
  alt: { sp: 1, s: 13, a: 2, r: 19, k: ['toss0', 'toss'], lob: 'box' },
  phone: { sp: 1, s: 8, a: 2, r: 16, k: ['toss0', 'jp'], air: 1, item: 'phone', hand: 'wN', drop: 1 },
  super: { sp: 2, s: 12, a: 40, r: 22, d: 72, hs: 26, bs: 13, box: [30, 660, 66, 146], k: ['pan0', 'pan1'], inv: 18, hits: 7, gap: 6, lv: 1, push: .5, chip: 1, kdLast: 1, vx: 5, vy: 7, beam: 1 },
  rage: { sp: 3, s: 14, a: 24, r: 34, d: 60, hs: 40, bs: 24, box: [0, 96, 30, 140], k: ['bn0', 'bn1'], armour: 1, lv: 2, dash: 9, cine: 'bike', kit: 1 }
};
const CLEM = {
  rise: { sp: 1, s: 5, a: 18, r: 30, d: 45, hs: 21, bs: 16, box: [-26, 84, 60, 226], k: ['sm0', 'hang'], hits: 3, gap: 5, inv: 8, lv: 2, kd: 1, vx: 2.8, vy: 8.2, rise: 1, drone: 1, chip: 1 },
  spin: { sp: 1, s: 11, a: 2, r: 18, k: ['toss0', 'toss'], chook: 1 },
  crab: { sp: 1, s: 9, a: 32, r: 15, d: 36, hs: 21, bs: 14, box: [0, 94, 10, 104], k: ['cr0', 'crab'], hits: 4, gap: 8, lv: 1, vx: 4.5, vy: 6.4, dash: 7.6, crab: 1, chip: 1, kdLast: 1 },
  alt: { sp: 1, s: 12, a: 3, r: 20, k: ['bt0', 'bt'], lob: 'bin' },
  heckle: { sp: 1, s: 8, a: 2, r: 15, k: ['rant0', 'rant'], heck: 1 },
  phone: { sp: 1, s: 8, a: 2, r: 16, k: ['toss0', 'jp'], air: 1, item: 'bag', hand: 'wN', drop: 1 },
  serve: { sp: 1, s: 15, a: 26, r: 16, k: ['bat', 'bn1'], serve: 1, bat: 1, vs: 16 },
  super: { sp: 2, s: 3, a: 2, r: 16, k: ['rant0', 'rant'], inv: 16, summon: 1 },
  rage: { sp: 3, s: 16, a: 48, r: 24, k: ['mc0', 'mc1'], armour: 1, inv: 6, roast: 1 }
};
const INSULT = ['NEGUD!', 'NOOB AF!', 'WEAK!', 'COOKED!', 'PUNY!', 'APPRENTICE SPECIAL!', 'REKT!'];
// ---------- fighters ----------
export let F = [], shots = [], parts = [], pops = [], G = null, tick = 0;

class Fighter {
  constructor(id, side) {
    this.id = id; this.L = LOOK[id]; this.C = CHARS[id]; this.S = SPECIAL(id); this.side = side; this.wins = 0; this.meter = 0;
    this.reset();
  }
  reset() {
    this.x = this.side ? 590 : 370; this.y = 0; this.vx = this.vy = 0; this.face = this.side ? -1 : 1; this.hp = this.red = this.C.hp; this.rageUsed = false; this.combo = 0; this.comboDmg = 0; this.juggle = 0;
    this.pose = this.from = ST; this.cloth = { sw: 0, sv: 0, tie: [6, -26], tv: [0, 0] }; this.hist = []; this.tap = null; this.guard = false; this.dir = 5; this.pw = 0; this.tapF = -99; this.tapB = -99; this.inv = 0; this.stop = 0; this.flash = 0; this.bub = null; this.wasRage = false; this.stunM = 0; this.dz = 0; this.arc = []; this.surge = this.elec = this.dv = 0; this.vt = []; this.L = LOOK[this.id]; this.chg = 0; this.set('idle');
    this.ai = { t: 30, dir: 5, hold: 0, block: 0, seen: null, q: [] };
  }
  set(st, o) { this.st = st; this.t = 0; this.from = this.pose; if (Math.abs(this.from.r) > 3.2) { this.from = lerpPose(this.from, this.from, 0); this.from.r -= Math.sign(this.from.r) * Math.PI * 2; } this.mv = null; this.hitN = 0; this.nextHit = 0; Object.assign(this, o || {}); }
  get foe() { return F[1 - this.side]; }
  get rage() { return this.hp > 0 && this.hp <= this.C.hp * RAGE_AT; }
  get worn() { const q = this.hp / this.C.hp; return q > .74 ? 0 : q > .48 ? 1 : q > RAGE_AT ? 2 : 3; }
  get ground() { return this.y <= 0; }
  get free() { return this.st === 'idle' || this.st === 'charge' || (this.st === 'dash' && this.t > (this.wave ? 1 : 8)); }
  get wave() { return this.id === 'terry' && this.st === 'dash' && !this.back; }
  get crouch() { return this.dir <= 3; }
  start(mv, nm) {
    this.set('atk'); this.mv = mv; this.nm = nm; this.touched = 0; this.fired = 0; this.itemGone = 0;
    if (mv.inv) this.inv = mv.inv;
    if (mv.sp) {
      Snd.play((mv.sp > 1 ? 'V' : 'v') + this.C.v); if (mv.spin) Snd.play('spin');
      if (mv.sp === 1 && this.side === G.me) pop(this.C.names[nm], this.C.col, this.side);
      if (mv.cine === 'cheap') { this.bub = { t: 'SO CHEAP!', l: 30, m: 30, shout: 1 }; Snd.say('So cheap!'); }
      if (mv.kit) { this.bub = { t: "LET'S DO IT!", l: 34, m: 34, shout: 1 }; Snd.say("Let's do it!"); }
      if (mv.summon) { const J = this.id === 'james', B = this.id === 'clem'; this.bub = { t: B ? 'BUDHI, COME NOW!' : J ? 'COME DAN!' : 'ALLAN! TECH SUPPORT NOW!', l: 64, m: 64, shout: 1 }; Snd.say(B ? 'Boody, come now!' : J ? 'Come, Dan!' : 'Allan! Tech support, now!'); }
      if (mv.sp > 1) { G.freeze = FZ; G.freezeBy = this; Snd.play('charge'); Snd.play(mv.sp === 3 ? 'rage' : 'charge'); banner(this.C.names[nm], this.C.col, 74, 1); this.trR = mv.sp === 2 ? 1 : 0; if (mv.sp === 2) this.meter = 0; else this.rageUsed = true; }
    } else if (!mv.grab) Snd.play(mv.lv === 2 ? 'whiffH' : 'whiffL');
  }
}

// ---------- reading the stick: quarter circles and friends ----------
const recent = (f, set, n = 5) => f.hist.some(([d, t, end]) => set.includes(d) && tick - end <= n);
function feed(f, dir) { // dir is relative to facing: 6 forward, 4 back
  const h = f.hist, l = h[h.length - 1];
  if (l && l[0] === dir) l[2] = tick; else {
    h.push([dir, tick, tick]); if (h.length > 24) h.shift();
    if (dir === 6 || dir === 2) f.pw = tick;
    if (dir === 6) { if ((tick - f.tapF < 13 && f.st === 'idle' && f.ground) || (f.wave && f.t > 5)) { f.set('dash', { back: 0 }); Snd.play('jump'); } f.tapF = tick; }
    if (dir === 4) { if (tick - f.tapB < 13 && f.st === 'idle' && f.ground) { f.set('dash', { back: 1 }); Snd.play('jump'); } f.tapB = tick; }
  }
  f.dir = dir;
}
// the six buttons (P, K, S special, X super or rage, T throw, B block): one tap picks the right move for the moment, and repeated taps flow into a combo
function tapMove(f) {
  const k = f.tap.k, m = f.mv, air = !f.ground;
  if (k === 'X') return ready(f);
  if (k === 'T') return f.S.heckle && !air && Math.abs(f.foe.x - f.x) > 125 ? 'heckle' : 'throw';
  if (f.S.devil) { // Terry's extra directions
    const up = [7, 8, 9].includes(f.dir), chain = f.st === 'atk'; if (k === 'S' && up) return 'devil';
    if (!air && !f.wave && (!chain || (f.touched && !m.sp))) { if (k === 'K' && f.crouch) return 'axe'; if (k === 'P' && f.dir === 4) return 'ehook'; if (f.dir === 6 && !chain && k !== 'S') return k === 'P' ? 'gut' : k === 'K' ? 'twin' : null; }
  }
  if (f.S.serve) { if (k === 'S' && [7, 8, 9].includes(f.dir)) return 'serve'; if (k === 'K' && !air && f.dir === 6 && f.st !== 'atk') return 'crab'; }
  if (k === 'S') return air && f.S.phone ? 'phone' : f.crouch ? f.S.laser ? 'laser' : 'rise' : f.dir === 5 || f.dir === 8 ? 'fire' : [4, 7].includes(f.dir) ? f.S.vape ? 'vape' : 'alt' : 'spin';
  if (f.wave) return k === 'P' ? 'volt' : 'hook';
  if (air) return k === 'P' ? 'HP' : 'HK';
  if (f.st === 'atk') { if (!f.touched || m.sp) return null; return m.lv === 0 ? 'M' + k : m.lv === 1 ? 'H' + k : m.up ? 'rise' : k === 'P' ? 'fire' : 'spin'; }
  return (f.crouch ? 'H' : Math.abs(f.foe.x - f.x) > 100 ? 'M' : 'L') + k;
}
function command(f) { // a tap stays live for a few frames, so slightly early presses still count
  if (f.tap && tick - f.tap.t > 13) f.tap = null; return f.tap ? tapMove(f) : null;
}
function tryAct(f) {
  let c = f.want || command(f); if (!c) return;
  const sp = f.S[c], air = !f.ground;
  if (c === 'volt' && f.wave && f.t <= 7) { // straight out of the dash: the perfect one hits harder and throws them higher
    f.want = null; f.tap = null; f.start({ ...sp, d: 106, vy: 11.2, s: 6, r: 12, best: 1 }, c); if (f.side === G.me) pop('PERFECT!', '#ffffff', f.side); return;
  }
  const go = (mv, nm) => { f.want = null; f.tap = null; f.start(mv, nm); };
  if (sp) {
    if (air) { if (sp.serve && f.st === 'jump' && !f.jatk) { go(sp, c); f.vx = 0; f.vy = Math.min(f.vy, -9); return; } if (sp.air && f.st === 'jump' && !f.jatk && (f.t > 5 || sp.devil)) { const vx = f.vx, vy = f.vy; go(sp, c); f.vx = vx; f.vy = vy; f.jatk = 1; } return; }
    const m = f.mv, cancel = f.st === 'atk' && m && f.touched && f.t <= m.s + m.a + 8 && (!m.sp || (sp.sp > m.sp && !m.rise));
    if ((f.free && (!(sp.proj || sp.lob || sp.chook) || !shots.some(s => s.own === f))) || (cancel && !sp.grab && (!(sp.proj || sp.lob || sp.chook) || !shots.some(s => s.own === f)))) go(cancel && c === 'vape' ? { ...sp, s: 15 } : sp, c); // a quicker puff mid-combo
    return;
  }
  const nm = (air ? 'j' : f.crouch ? 'c' : '') + c, mv = (f.id === 'james' ? NORMAL_J : NORMAL)[nm];
  if (air) { if (f.st === 'jump' && !f.jatk) { const vx = f.vx, vy = f.vy; go(mv, nm); f.vx = vx; f.vy = vy; f.jatk = 1; } return; }
  if (f.free) return go(mv, nm);
  // chains: light > light/medium > heavy, on contact
  const m = f.mv; if (f.st === 'atk' && m && !m.sp && !m.air && !m.grab && f.touched && f.t >= m.s + 2 && f.t <= m.s + m.a + 9 && (mv.lv > m.lv || (mv.lv === 0 && m.lv === 0 && (f.chain || 0) < 3))) {
    const n = (f.chain || 0) + 1, hand = LIMB[mv.k.at(-1)]; let use = mv;
    if (hand) { const bag = POCKET[f.id].filter(q => !(f.used || []).includes(q)), it = bag[Math.random() * bag.length | 0]; f.used = [it, ...(f.used || [])].slice(0, 4); use = { ...mv, item: it, hand, k: [mv.cr ? 'cpkt' : hand === 'wF' ? 'pktF' : 'pkt', mv.k.at(-1)] }; } // never one of the last four
    go(use, nm); f.chain = n;
  }
}

// ---------- hitting ----------
const hurt = f => f.st === 'down' ? f.face > 0 ? [-92, 16, 0, 34] : [-16, 92, 0, 34] : f.st === 'roll' ? [-26, 26, 0, 62] : f.wave && f.t > 1 && f.t < 15 ? [-26, 30, 0, 92] : f.st === 'kd' || (!f.ground && f.st !== 'atk') ? [-28, 28, f.y + 30, f.y + 140] : f.crouch && f.ground && ['idle', 'block'].includes(f.st) || (f.mv && f.mv.cr) ? [-26, 30, 0, 106] : [-24, 26, f.y, f.y + 158];
function overlap(ax, fc, bx, f) { const x0 = Math.min(ax + fc * bx[0], ax + fc * bx[1]), x1 = Math.max(ax + fc * bx[0], ax + fc * bx[1]), h = hurt(f); return x1 > f.x + h[0] && x0 < f.x + h[1] && bx[3] > h[2] && bx[2] < h[3]; }
// rage arts all hit equally hard: 40% of whatever health the opponent has when it lands, plus 50. RW is what each finisher's hits add up to, so they share that total out
const rageHurt = hp => Math.round(50 + hp * .4), RW = { cheap: 384, banh: 374, drop: 384, bike: 372, roast: 354 };
function strike(a, d, m, px, py, last) { // returns true if it made contact
  const lying = d.st === 'down'; if (lying && (d.dead || (d.otg || 0) > 1 || !(m.low || m.axe || m.devil || m.lob || m.crab || m.dive || m.mow))) return false; // only low and slamming moves reach the floor, twice at most
  if (d.inv > 0 || ['getup', 'cine', 'thrown', 'ko'].includes(d.st)) return false;
  if (d.st === 'kd' && !m.al && (d.juggle >= 4 || d.vy < -9)) return false;
  const isShot = m.shot, guardable = d.ground && ['idle', 'block', 'dash', 'land'].includes(d.st);
  if (guardable && d.st !== 'dash' && tick - d.pw <= 7 && [6, 2].includes(d.hist.at(-1)?.[0]) && m.sp !== 3) { // parry: tap toward right before impact
    d.set('parry'); d.pw = -99; d.meter = Math.min(METER, d.meter + 10); G.hitstop = 13; Snd.play('parry'); spark(px, py, 3); ring(px, py, '#8ff0ff'); d.tint = 14; G.kick = .1; pop('PARRY!', '#8ff0ff', d.side); if (!isShot) { a.t = Math.max(a.t, m.s + m.a); a.hitN = 9; } return true;
  }
  const holding = [1, 4].includes(d.dir) || d.ai.block > 0 || d.guard;
  if (guardable && holding && (d.guard || (m.low ? d.crouch : m.oh ? !d.crouch : true))) {
    d.set('block', { stun: m.bs, low: d.crouch }); d.vx = -a.face * (2.6 + (m.lv || 0) * 1.1); G.hitstop = 6; Snd.play('block'); parts.push({ k: 'guard', x: d.x + d.face * 26, y: py, f: d.face, l: 13, m: 13 }); spark(px, py, 2, 0); a.meter = Math.min(METER, a.meter + 2);
    if (m.sp === 3) { if (tick - (a.rChip ?? -999) > 90) { a.rChip = tick; d.hp = Math.max(1, d.hp - 25); } } // a blocked rage chips the same for everyone
    else if (m.chip) { d.hp = Math.max(1, d.hp - Math.round(m.d * .12)); }
    return true;
  }
  if (d.st === 'atk' && d.mv.armour && d.t < d.mv.s + 6 && m.sp !== 3) { d.hp = Math.max(1, d.hp - Math.round(m.d * .4)); d.flash = 6; G.hitstop = 7; Snd.play('hitM'); spark(px, py, 1); return true; }
  const juggling = d.st === 'kd', stunned = juggling || d.st === 'hit' || (lying && d.t < 24);
  if (!stunned) { a.combo = 0; a.comboDmg = 0; d.juggle = 0; }
  const counter = d.st === 'atk' && d.t < d.mv.s + d.mv.a && !stunned;
  a.combo++; if (juggling) d.juggle++; if (a.combo === 1) a.stuns = 0; const hs = m.stun && a.stuns++ ? 16 : m.hs;
  const scale = [1, 1, .85, .72, .62, .54, .47, .41, .36][Math.min(8, a.combo - 1)]; let dm = Math.round(m.d * (lying ? .6 : 1) * Math.max(scale, m.sp > 1 ? .5 : 0) * (counter ? 1.2 : 1) * (a.rage ? 1.1 : 1));
  const rg = m.sp === 3 && !m.al; if (rg) { if (tick - (a.rgT ?? -999) > 90) { a.rgT = tick; a.rgAll = rageHurt(d.hp); } dm = m.cine ? Math.min(d.hp - 1, Math.round(a.rgAll * .13)) : Math.round(a.rgAll / 5); }
  d.hp = Math.max(0, d.hp - dm); a.comboDmg += dm; a.comboT = 70; a.meter = Math.min(METER, a.meter + (m.sp > 1 ? 0 : 3 + (m.lv || 0) * 2.5)); d.meter = Math.min(METER, d.meter + 3);
  if (counter) pop('COUNTER', '#ffd23f', a.side);
  const lv = m.lv || 0; Snd.play(['hitL', 'hitM', 'hitH'][lv]); if (lv || Math.random() < .4) Snd.play('o' + d.C.v);
  if (d.side === G.me || lv === 2) buzz(d.side === G.me ? 18 + lv * 14 : 14);
  G.hitstop = [5, 8, 11][lv] + (counter ? 3 : 0); G.shake = [2, 4, 7][lv]; d.flash = 4; spark(px, py, a.id === 'ricky' && m.sp ? 4 : 1, lv, a.face);
  d.face = -a.face || 1;
  if (lv === 2 || counter) { ring(px, py, counter ? '#ff5a3c' : a.C.col); shards(px, py, a.face, counter ? '#ff5a3c' : a.C.col, 9); G.kick = counter ? .16 : .08; if (d.ground) dust(d.x, 7); }
  if (m.item) { // the item does its job, bounces off and makes a mess
    const I = ITEMS[m.item]; Snd.play(I.s); pop(I.l, a.C.col, a.side); a.itemGone = 1; parts.push({ k: 'item', x: px, y: py - 8, vx: a.face * rnd(1, 3.4), vy: -rnd(5, 7.5), g: .36, l: 52, m: 52, rt: 0, rv: a.face * rnd(.16, .3), it: m.item, f: a.face });
    for (let i = 0; i < 14; i++) parts.push({ k: 'cof', x: px, y: py, vx: a.face * rnd(-2, 7), vy: rnd(-6, 1), g: .26, l: rnd(18, 34), m: 34, r: rnd(1.6, 3.6), c: I.c[i % 3] }); if (m.item === "camera") G.white = Math.max(G.white, 4);
  }
  if (a.id === 'terry' && !isShot && electric(a)) shock(d, px, py, a.face, m.volt ? m.best ? 3 : 2 : lv === 2 ? 1 : 0);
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
  if (d.st === 'dizzy') d.stunM = -140; else if (m.sp < 2 || !m.sp) { d.stunM += dm; if (d.stunM > 330) { d.dz = 1; d.stunM = -140; } }
  if (d.hp > 0 && (lv === 2 || a.combo >= 3) && Math.random() < .5) Math.random() < .5 ? quip(a, 'hit', 80, false) : quip(d, 'hurt', 80, false);
  if (d.hp <= 0) { if (m.sp) G.fin = { by: a, l: 100 }; return ko(a, d, lv), true; }
  if (m.cine) { cine(a, d, m.cine); if (rg) { G.cine.left = a.rgAll - dm; G.cine.per = G.cine.left / RW[m.cine]; } return true; }
  if (lying) { d.otg = (d.otg || 0) + 1; d.set('kd'); d.y = 2; d.vy = 3.6; d.vx = a.face * 2; d.juggle = 9; dust(d.x, 8); pop('GROUND HIT', a.C.col, a.side); return true; }
  if (juggling || !d.ground || m.kd || (m.kdLast && last)) { d.set('kd'); d.y = Math.max(d.y, 2); d.vy = juggling && !m.kd ? 4.6 : m.vy || 6; d.vx = a.face * (m.vx || 3); }
  else if (m.up) { d.set('kd'); d.y = 2; d.vy = 9.2; d.vx = a.face * 1.5; }
  else { const cr = d.crouch; if (m.back && hs > 16) { d.elec = hs + 4; Snd.play('buzz'); } d.set('hit', { stun: hs + (counter ? 3 : 0), how: cr ? 'chh' : m.low || (py < FLOOR - 40 && py > FLOOR - 92) ? 'hl' : 'hh' }); d.vx = a.face * (m.push || 3.2 + lv); }
  if (d.x < 40 || d.x > STAGE_W - 40) a.vx = -a.face * (2 + lv * 1.2);
  return true;
}
// ---------- Terry's electricity ----------
const VOLT = ['#ffffff', '#8fe0ff', '#58c8ff'];
export const stare = f => { const o = f.foe, h = hurt(o), d = (o.x - f.x) * f.face, far = Math.max(24, (f.t - f.mv.s) * 52); return d > 0 && h[3] > 118 && h[2] < 150 && !['down', 'getup', 'ko'].includes(o.st) ? Math.min(far, d - 8) : far; };
const DEVC = ['#ffffff', '#d9a4ff', '#a457e8']; export const beams = f => f.st === 'atk' && f.mv && (f.mv.laser || f.mv.devil);
function morph(f, on) { f.L = LOOK[on ? 'devil' : 'terry']; f.dv = on ? 1 : 0; Snd.play(on ? 'devil' : 'puff'); f.surge = on ? 0 : 40; if (!on) Snd.play('zap'); for (let i = 0; i < 12; i++) parts.push({ k: 'vp', x: f.x + rnd(-26, 26), y: FLOOR - f.y - rnd(20, 150), vx: rnd(-2.4, 2.4), vy: -rnd(.2, 1.8), g: 0, l: 22, m: 22, r: rnd(7, 14), dr: .94 }); shards(f.x, FLOOR - f.y - 100, 1, '#a457e8', 7); shards(f.x, FLOOR - f.y - 100, -1, '#a457e8', 7); ring(f.x, FLOOR - f.y - 90, '#a457e8'); }
export const laserX = f => { if (f.mv.devil) return 44 + 184 * clamp((f.t - f.mv.s) / (f.mv.a - 5), 0, 1); const u = clamp((f.t - f.mv.s) / (f.mv.a - 6), 0, 1); return 74 + 270 * u * u * (3 - 2 * u); }; // how far along the ground the beams have swept
export const electric = f => f.id === 'terry' && f.st === 'atk' && f.mv && f.mv.volt;
function shock(d, x, y, dir, n) { // n: 0 jab to 3 perfect uppercut
  d.zap = 12 + n * 9; Snd.play(n > 1 ? 'volt' : 'zap'); G.shake = Math.max(G.shake, 3 + n * 3); if (n > 2) G.white = Math.max(G.white, 2); if (n > 2) { G.hitstop += 4; ring(x, y, '#ffffff'); }
  for (let i = 0; i < 2 + n; i++) parts.push({ k: 'bolt', x, y, a: rnd(0, 6.28), l: 9 + n * 2, m: 9 + n * 2, r: rnd(24, 38 + n * 9), c: VOLT[i % 3], s: rnd(0, 99) }); shards(x, y, dir, '#8fe0ff', 5 + n * 4);
}
function ko(a, d, lv) {
  d.set('kd', { dead: 1 }); d.y = Math.max(d.y, 2); d.vy = 8; d.vx = a.face * 4.4; d.juggle = 9; G.phase = 'ko'; G.pt = 0; G.hitstop = 26; G.shake = 12; G.white = 10; Snd.play('ko'); Snd.play('d' + d.C.v);
  banner('K.O.', '#ffd23f', 120, 2); { const g0 = G; setTimeout(() => { if (G === g0 && G.phase === 'ko') Snd.say('K, O!', 1); }, 1150); } // after the cry has had its moment
}
function cine(a, d, kind) {
  a.set('cine', { lead: 1 }); d.set('cine', { lead: 0 }); d.hitAt = 0; G.cine = { a, d, k: kind, t: 0 }; a.vx = d.vx = 0; a.y = d.y = 0; shots = []; Snd.play('V' + a.C.v);
}
// shared pieces of the scripted supers
function crack(c, dm, lv, x = 14, y = 105) { const { a, d, t } = c, dir = a.face; if (c.per) { dm = Math.min(c.left, Math.round(dm * c.per)); c.left -= dm; } d.hp = Math.max(1, d.hp - dm); a.combo++; a.comboDmg += dm; a.comboT = 90; d.flash = 4; d.hitAt = t; d.hitN2 = (d.hitN2 || 0) + 1; G.shake = 4 + lv * 5; G.kick = .1 + lv * .1; G.hitstop = 3 + lv * 3; Snd.play(['hitL', 'hitM', 'hitH'][lv]); spark(d.x - dir * x, FLOOR - y, 1, lv, dir); shards(d.x, FLOOR - y, dir, a.C.col, 6 + lv * 6); }
function launch(c, vy, vx) { const { a, d } = c; d.x = clamp(d.x, 40, STAGE_W - 40); if (c.left > 0) { d.hp = Math.max(1, d.hp - c.left); a.comboDmg += c.left; c.left = 0; } if (d.hp <= 1) { d.hp = 0; G.cine = null; a.set('idle'); G.fin = { by: a, l: 120 }; ko(a, d, 2); return; } d.set('kd'); d.y = 4; d.vy = vy; d.vx = a.face * vx; d.juggle = 9; }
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
function filling(x, y, dir, n) { for (let i = 0; i < n; i++) parts.push({ k: 'fill', x: x + rnd(-6, 6), y: y + rnd(-8, 8), vx: dir * rnd(-2.5, 7.5), vy: -rnd(1.5, 8.5), g: .3, l: rnd(38, 62), m: 62, rt: rnd(0, 6), rv: rnd(-.3, .3), n: (i + (Math.random() * 7 | 0)) % 7, s: rnd(.8, 1.25) }); }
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
// car keyframes: time, distance past the victim, height, tilt, half-turn
const DRIVE = [[72, 0, 420, 0, 0], [86, 0, 78, 0, 0], [97, 176, 0, -.05, 0], [103, 190, 0, .08, 0], [109, 104, 0, -.03, 0], [116, 186, 0, .06, 0], [123, 102, 0, -.03, 0], [131, 180, 0, .3, 0], [138, 104, 0, 0, 0], [150, 128, 0, 0, 1], [160, 118, 0, 0, 2], [169, 168, 0, .55, 2], [176, 108, 0, 0, 2], [188, 40, 250, .25, 2], [198, 0, 66, 0, 2], [210, 170, 0, 0, 2], [216, 190, 0, .05, 2], [244, 760, 0, -.03, 1]];
const RAMS = [[86, 22, 'crash'], [109, 22, 'horn'], [123, 22, 'crash'], [138, 24, 'clang'], [150, 24, 'skid'], [160, 24, 'skid'], [176, 26, 'crash'], [198, 156, 'crash']];
function drop() { // James: four flicks of monster cards, a second snap, then eight hits from a falling 4WD
  const c = G.cine, { a, d } = c, t = ++c.t, dir = a.face; c.cards = c.cards || []; d.x += (clamp(d.x, dir > 0 ? 250 : 330, STAGE_W - (dir > 0 ? 330 : 250)) - d.x) * .16; a.x += (clamp(d.x - dir * (t < 52 ? 130 : 165), 40, STAGE_W - 40) - a.x) * .16;
  if ([8, 18, 28, 38].includes(t)) { Snd.play('whiffH'); for (const k of [-1, 1]) c.cards.push({ x: a.x + dir * 58, y: 118 + k * 9, s: (d.x - a.x - dir * 66) / 7, vy: k * 1.6, n: t + k, t: 0, hit: k > 0 }); }
  for (const b of c.cards) { b.t++; b.x += b.s; b.y += b.vy; if (b.t === 7) { if (b.hit) { crack(c, 16, 1, 6, b.y); Snd.play('clack'); } parts.push({ k: 'card', x: d.x - dir * 10, y: FLOOR - b.y, vx: -dir * rnd(-1, 4), vy: -rnd(3, 7), g: .24, l: 54, m: 54, rt: rnd(0, 6), rv: rnd(-.3, .3), n: b.n }); } } c.cards = c.cards.filter(b => b.t < 7);
  if (t === 56) { Snd.play('snap'); parts.push({ k: 'star', x: a.x + dir * 58, y: FLOOR - 134, l: 12, m: 12, r: 22, c: ['#ffffff', '#f0ffb0', '#c3dc5a'], a: .3 }); } if (t === 62) Snd.play('beeps'); if (t === 74) Snd.play('drop');
  if (t >= 72) { let i = 1; while (i < DRIVE.length - 1 && t > DRIVE[i][0]) i++; const A = DRIVE[i - 1], B = DRIVE[i], u = clamp((t - A[0]) / (B[0] - A[0]), 0, 1), e = B[2] < A[2] && A[2] > 60 ? u * u : ease(u); c.car = { o: A[1] + (B[1] - A[1]) * e, y: A[2] + (B[2] - A[2]) * e, r: A[3] + (B[3] - A[3]) * e, tw: A[4] + (B[4] - A[4]) * e, w: (c.car ? c.car.w : 0) + (B[1] - A[1]) / (B[0] - A[0]) * -.05 };
    if (t < 202) c.at = d.x; if (c.car.y < 4 && t % 3 === 0) dust(c.at + dir * (c.car.o + 60), 2); }
  const h = RAMS.find(q => q[0] === t); if (h) { const last = t === 198; crack(c, h[1], last ? 2 : 1, 0, last ? 130 : [120, 95, 110][t % 3]); Snd.play(h[2]); G.shake = last ? 18 : 9; dust(d.x, last ? 20 : 6); if (last) { G.white = 9; Snd.play('bomb'); Snd.play('V' + a.C.v); boom(d.x, FLOOR - 70, a, 1.8); } }
  if ([97, 116, 169].includes(t)) Snd.play('engine'); if (t === 216) { Snd.play('engine'); Snd.play('horn'); }
  if (t === 202) launch(c, 11, 3.4); if (t === 214 && G.cine) quip(a, 'big', 100);
  if (t >= 244 && G.cine) { a.set('idle'); G.cine = null; }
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
export const RT = i => 22 + i * 25, RF = 203;
let fitG = null; const wide = (s, size) => { if (typeof document === 'undefined') return s.length * .72 * size; fitG = fitG || document.createElement('canvas').getContext('2d'); fitG.font = '100px Bungee, Impact, sans-serif'; return fitG.measureText(s).width * size / 100; };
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
    if (A.t < 5) A.tx = o.x; if (A.t === 1) Snd.play('drop'); A.x = clamp(A.tx, 40, STAGE_W - 40); A.y = A.t < 5 ? 330 : 330 * (1 - ((A.t - 5) / 10) ** 1.5); parts.push({ k: 'dot', x: A.x + rnd(-14, 14), y: FLOOR - A.y - 150, vx: 0, vy: -3, g: 0, l: 14, m: 14, r: 2.4, c: '#bfe4ff' });
    if (A.t >= 15) { A.y = 0; dust(A.x, 14); G.shake = 9; Snd.play('fall'); ring(A.x, FLOOR - 10, '#bfe4ff'); if (G.phase !== 'fight' || G.cine) return leave(); A.st = 'work'; A.t = 0; if (A.id === 'dan') { f.bub = null; A.bub = { t: 'NUVOLT COMBO!', l: 80, m: 80, shout: 1 }; Snd.say('New volt combo!'); } else if (Math.abs(o.x - A.x) < 58) alHit(A, 50); }
  } else if (A.st === 'work') {
    if (G.phase !== 'fight' || G.cine || ++A.life > 260) return leave();
    const dx = o.x - A.x, want = Math.sign(dx) || A.face, open = !['down', 'getup', 'thrown', 'cine'].includes(o.st) && o.y < 120 && o.inv <= 0;
    if (A.mode === 'draw') { // whip out the laptop
      if (A.t === 3) Snd.play(A.id === 'dan' ? 'glitch' : 'type'); if (A.id !== 'dan' && A.t % 4 === 0) parts.push({ k: 'code', x: A.x + A.face * rnd(16, 60), y: FLOOR - rnd(95, 130), vx: 0, vy: -1.6, g: 0, l: 22, m: 22, c: '#3ddc84', s: Math.random() < .5 ? '1' : '0' });
      if (Math.abs(dx) < 66) A.x -= A.face * 3; if (A.t > 9) A.mode = 'hunt';
    } else if (A.mode === 'hunt') {
      if (want !== A.face && Math.abs(dx) > 8) { A.face = want; A.turn = 8; Snd.play('whiffL'); dust(A.x, 4); }
      A.run = 0; if (A.turn > 0) return;
      if (Math.abs(dx) > 86) { A.run = 1; A.rt = (A.rt || 0) + 1; A.x += A.face * Math.min(8.4, Math.abs(dx) - 78); if (A.rt % 7 === 0) dust(A.x, 2); }
      else if (open) { A.mode = 'swing'; A.mt = 0; A.ok = false; }
    } else {
      const w = A.sw[A.k]; A.mt++; if (A.mt <= w.s) A.x += clamp(o.x - A.face * 70 - A.x, -5, 7.5); if (A.mt === w.s - 3) Snd.play('whiffH');
      if (A.mt === w.s) { A.ok = alHit(A, w.d, w.last); if (A.ok) { Snd.play(w.it ? ITEMS[w.it].s : 'clang'); if (w.it) for (let i = 0; i < 2; i++) parts.push({ k: 'bolt', x: o.x, y: FLOOR - o.y - 118, a: rnd(0, 6.28), l: 11, m: 11, r: rnd(34, 62), c: i ? '#ffd23f' : '#58c8ff', s: rnd(0, 99) }); shards(o.x, FLOOR - o.y - 120, A.face, '#bfe4ff', 5);
        if (w.last) { A.bust = 1; Snd.play('glitch'); G.white = 6; ring(o.x, FLOOR - 120, '#2a7fff'); for (let i = 0; i < 4; i++) parts.push({ k: 'bolt', x: o.x, y: FLOOR - 120, a: rnd(0, 6.28), l: 16, m: 16, r: rnd(60, 110), c: i % 2 ? '#bfe4ff' : '#2a7fff', s: rnd(0, 99) }); for (let i = 0; i < 14; i++) parts.push({ k: 'dot', x: o.x, y: FLOOR - 120, vx: rnd(-6, 6), vy: rnd(-7, 1), g: .3, l: 32, m: 32, r: 2.4, c: ['#d5dbe8', '#1a1518', '#3ddc84'][i % 3] }); } } }
      if (A.mt >= w.e) { if (A.ok && ++A.k >= A.sw.length) return leave(); A.mode = 'hunt'; } // a miss repeats the same swing after re-aiming
    }
    A.x = clamp(A.x, 30, STAGE_W - 30);
  } else { if (A.t === 38) { Snd.play('zoomup'); dust(A.x, 10); } if (A.t > 38) { A.y = (A.t - 38) ** 1.75; A.x -= A.face * 1.6; parts.push({ k: 'vp', x: A.x + rnd(-8, 8), y: FLOOR - A.y - 4, vx: 0, vy: 1.4, g: 0, l: 18, m: 18, r: rnd(5, 9), dr: 1 }); } if (A.y > 420) G.al = null; }
}
const CAFE = [[0, 'mCarry'], [7, 'mUp'], [14, 'mDn'], [25, 'mUp'], [32, 'mDn'], [43, 'mUp'], [50, 'mDn'], [62, 'brew'], [108, 'brew'], [118, 'cupUp'], [127, 'cupBk'], [134, 'spl'], [152, 'spl'], [168, 'st']];
const CHEAP = [[0, 'sl0'], ...DEALS.flatMap(q => [[q[0] - 5, 'sl0'], [q[0], q[3]]]), [60, 'chp0'], [66, 'chp'], [78, 'wave0'], [86, 'wave1'], [92, 'wave0'], [100, 'wave1'], [106, 'wave0'], [114, 'wave0'], [118, 'wave2'], [130, 'wave2'], [140, 'win'], [158, 'win']];
const DROP = [[0, 'toss'], [4, 'toss0'], [8, 'toss'], [14, 'toss0'], [18, 'toss'], [24, 'toss0'], [28, 'toss'], [34, 'toss0'], [38, 'toss'], [50, 'smk'], [55, 'smk'], [57, 'snp'], [66, 'snp'], [78, 'fold'], [206, 'fold'], [218, 'sal'], [240, 'sal']];
const PICK = [[0, 'bn0'], [9, 'bn1'], [15, 'bn0'], [21, 'bn3'], [30, 'bat'], ...SERVE.flatMap((q, i) => [[q - 3, 'bat'], [q, i % 2 ? 'bn3' : 'bn1']]), [122, 'fume'], [134, 'bat'], [148, 'mUp'], [154, 'bigDn'], [172, 'bigDn'], [184, 'toast'], [206, 'toast']];
const MIKE = [[0, 'mc0'], [20, 'mc0'], ...Array.from({ length: 7 }, (_, i) => [[RT(i), 'mc1'], [RT(i) + 12, 'mc1'], [RT(i) + 21, 'mc0']]).flat(), [196, 'mc0'], [RF + 4, 'mc1'], [RF + 58, 'mc1'], [RF + 70, 'mcd'], [RF + 110, 'mcd']];
const BIKE = [[0, 'bn0'], ...CRASH.flatMap(q => [[q[0] - 6, 'bn0'], [q[0], q[2]]]), [90, 'mUp'], [103, 'mUp'], [110, 'bigDn'], [128, 'bigDn'], [140, 'gogg'], [150, 'thumb'], [180, 'thumb']];
const BANH = [[0, 'bn0'], ...BUNS.flatMap(q => [[q[0] - 5, 'bn0'], [q[0], q[2]]]), [78, 'mUp'], [97, 'mUp'], [104, 'bigDn'], [126, 'bigDn'], [144, 'st']];
function poseBudhi(A) {
  const t = A.t, run = (b, k) => { const u = (A.run || 0) * .44, q = lerpPose(PO[b], PO[b], 0); q.h += Math.abs(Math.sin(u)) * 4; q.ffx = 8 + Math.sin(u) * 34; q.ffy = -Math.max(0, Math.cos(u)) * 18; q.fnx = -4 - Math.sin(u) * 34; q.fny = -Math.max(0, -Math.cos(u)) * 18; return q; }; let q, k = .4;
  if (A.st === 'ride' || A.st === 'away') { const a = A.spin * 1.4; q = lerpPose(PO.ride, PO.ride, 0); q.ffx = 3 + Math.cos(a) * 13; q.ffy = -24 + Math.sin(a) * 13; q.fnx = 1 - Math.cos(a) * 13; q.fny = -24 - Math.sin(a) * 13; q.f = 4; k = .8; if (A.st === 'away' && t > 14 && t < 60) { q.hnx = -18; q.hny = -44 + Math.sin(t * .5) * 5; q.l = .5; } }
  else if (A.st === 'hop') { q = t < 10 ? PO.pre : t < 24 ? PO.mw : PO[(t > 25 && t < 30) || (t > 35 && t < 40) ? 'mwp' : 'mw']; k = .45; }
  else if (A.st === 'mow') { q = run('mw'); k = .6; }
  else if (A.st === 'beer') { q = t < 24 ? PO.br0 : t < 48 ? PO.br1 : t < 102 ? PO.br2 : PO.br0; k = .24; if (t > 54 && t < 100) { q = lerpPose(q, q, 0); q.hd += Math.sin(t * .7) * .03; } }
  else q = run('br0');
  const n = lerpPose(A.pose, q, k); n.tw = A.turn > 0 ? Math.PI * A.turn / 7 : 0; n.f = q.f; n.op = q.op; return n;
}

export function poseAl(A) {
  if (A.id === 'budhi') return poseBudhi(A);
  if (A.st === 'in') return PO.drop;
  if (A.st === 'out') return A.t < 8 ? lerpPose(A.pose, PO.pre, .3) : A.t < 30 ? lerpPose(PO.pre, PO.specs, snap(clamp((A.t - 8) / 8, 0, 1))) : A.t < 38 ? lerpPose(PO.specs, PO.pre, (A.t - 30) / 8) : lerpPose(PO.pre, PO.soar, snap(clamp((A.t - 38) / 6, 0, 1)));
  let q, k = .42; const w = A.sw[A.k];
  if (A.mode === 'swing') { q = A.mt < w.s - 2 ? PO[w.w] : A.mt < w.s + 5 || w.last ? PO[w.p] : PO.lap; k = A.mt >= w.s - 2 && A.mt < w.s + 5 ? .8 : .5; }
  else if (A.run) { const u = A.rt * .42; q = lerpPose(PO.lap, PO.lap, 0); q.l = .42; q.h = 74 + Math.abs(Math.sin(u)) * 5; q.ffx = 6 + Math.sin(u) * 36; q.ffy = -Math.max(0, Math.cos(u)) * 20; q.fnx = 2 - Math.sin(u) * 36; q.fny = -Math.max(0, -Math.cos(u)) * 20; q.f = 1; k = .7; }
  else { q = lerpPose(PO.lap, PO.lap, 0); q.h -= Math.abs(Math.sin(tick * .1)) * 4; if (A.mode === 'hunt') { q.h -= 6; q.f = 0; } }
  const n = lerpPose(A.pose, q, k); n.tw = A.turn > 0 ? Math.PI * A.turn / 8 : 0; n.f = q.f; n.op = q.op; return n;
}

function track2(t, K) { let i = 1; while (i < K.length - 1 && t > K[i][0]) i++; const [t0, a] = K[i - 1], [t1, b] = K[i], n = Math.min(9, t1 - t0); return lerpPose(PO[a], PO[b], ease(clamp((t - (t1 - n)) / n, 0, 1))); }

function cineStep() {
  if (G.cine.k === 'cafe') return cafe(); if (G.cine.k === 'banh') return banh(); if (G.cine.k === 'drop') return drop(); if (G.cine.k === 'bike') return bike(); if (G.cine.k === 'pickle') return pickle(); if (G.cine.k === 'roast') return roast();
  return cheap();
}

// ---------- effects ----------
function spark(x, y, k, lv = 1, dir = 1) {
  const col = { 1: ['#ffffff', '#ffe27a', '#ff9a2e'], 2: ['#ffffff', '#a8d8ff', '#4a90e0'], 3: ['#ffffff', '#8ff0ff', '#3fd0e8'], 4: ['#fff3b0', '#ffae2e', '#f0481e'] }[k];
  parts.push({ k: 'star', x, y, l: 10 + lv * 3, m: 10 + lv * 3, r: 17 + lv * 10, c: col, a: rnd(0, 6) });
  for (let i = 0; i < 6 + lv * 5; i++) { const a = rnd(0, 6.28), v = rnd(1.5, 4 + lv * 2); parts.push({ k: 'dot', x, y, vx: Math.cos(a) * v + dir * 1.5, vy: Math.sin(a) * v - 1, g: .16, l: rnd(10, 24), m: 24, r: rnd(1, 2.6), c: col[i % 3] }); }
}
const ring = (x, y, c) => parts.push({ k: 'ring', x, y, l: 22, m: 22, c });
function shards(x, y, dir, c, n) { for (let i = 0; i < n; i++) { const a = rnd(-.95, .95), v = rnd(5, 12); parts.push({ k: 'sh', x, y, vx: Math.cos(a) * v * dir, vy: Math.sin(a) * v, g: .05, l: rnd(8, 16), m: 16, r: rnd(2, 4.5), c: i % 3 ? c : '#ffffff' }); } }
function boom(x, y, by, k) { parts.push({ k: 'boom', x, y, l: 20, m: 20, r: 40 * k, R: by.id === 'ricky', J: by.id === 'james', S: by.id === 'song', C: by.id === 'clem' }); ring(x, y, by.C.col); if (by.id === 'ricky') flames(x, y + 14, 10); }
function flames(x, y, n) { for (let i = 0; i < n; i++) parts.push({ k: 'fl', x: x + rnd(-14, 14), y: y - rnd(0, 20), vx: rnd(-.8, .8), vy: -rnd(1.5, 5), g: 0, l: rnd(12, 26), m: 26, r: rnd(5, 11) }); }
function dust(x, n = 5) { for (let i = 0; i < n; i++) parts.push({ k: 'du', x: x + rnd(-12, 12), y: FLOOR + rnd(-3, 3), vx: rnd(-1.4, 1.4), vy: -rnd(.1, .7), g: 0, l: 20, m: 20, r: rnd(3, 6) }); }
const buzz = n => hook.buzz(n);
const pop = (txt, col, side) => { pops = pops.filter(p => p.side !== side); pops.push({ txt, col, side, l: 60 }); };
const banner = (txt, col, l, big) => { G.ban = { txt, col, l, m: l, big }; };

// ---------- one fighter, one step ----------
function step(f) {
  const o = f.foe; f.t++;
  if (f.inv > 0) f.inv--; if (f.flash > 0) f.flash--; if (f.comboT > 0) f.comboT--; else if (!['hit', 'kd'].includes(o.st)) f.combo = 0;
  if (f.red > f.hp && !['hit', 'kd', 'cine'].includes(f.st)) f.red = Math.max(f.hp, f.red - 8);
  const fc = o.x >= f.x ? 1 : -1, live = G.phase === 'fight';
  if (['idle', 'block', 'parry', 'land', 'charge'].includes(f.st) && f.ground && f.face !== fc) { f.face = fc; f.turn = 7; }
  if (f.id === 'clem' && live && !G.cine && !G.demo && ['idle', 'jump'].includes(f.st) && !f.guard && !['down', 'cine', 'air', 'dizzy'].includes(o.st) && Math.abs(o.x - f.x) > 120 && tick - (f.hkAt ?? tick - 200) > 330) heckle(f); // he can't help himself
  if (f.zap > 0) { f.zap--; if (f.zap % 3 === 0) parts.push({ k: 'bolt', x: f.x + rnd(-20, 20), y: FLOOR - f.y - rnd(30, 140), a: rnd(0, 6.28), l: 7, m: 7, r: rnd(22, 44), c: VOLT[f.zap % 2], s: rnd(0, 99) }); }
  if (f.elec > 0) { if (f.st !== 'hit') f.elec = 0; else { f.elec--; if (f.elec % 4 === 0) parts.push({ k: 'bolt', x: f.x + rnd(-14, 14), y: FLOOR - rnd(4, 150), a: rnd(0, 6.28), l: 8, m: 8, r: rnd(26, 52), c: VOLT[f.elec % 3], s: rnd(0, 99) }); if (f.elec % 9 === 0) parts.push({ k: 'vp', x: f.x + rnd(-10, 10), y: FLOOR - 160, vx: rnd(-.5, .5), vy: -1.4, g: 0, l: 26, m: 26, r: rnd(4, 8), dr: .97 }); } }
  if (f.surge > 0) f.surge--; // arcs circle him for a moment after the change back
  if (f.id === 'terry') { if (beams(f)) { if (f.t === (f.mv.devil ? 3 : 4)) morph(f, 1); } else if (f.dv) morph(f, 0); if (f.dv) { f.cloth.grow = Math.min(1, (f.cloth.grow || 0) + .12); f.cloth.beat = f.mv.devil ? f.t * .42 : Math.sin(f.t * .16) * .7 + .5; } else f.cloth.grow = 0; }
  if (f.turn > 0) f.turn--; if (f.L === LOOK.songkit && f.st !== 'atk' && f.st !== 'cine' && live && f.t > 40) f.L = LOOK.song;
  if (f.tint > 0) f.tint--; if (f.stunM > 0 && !['hit', 'kd'].includes(f.st)) f.stunM -= 1.3; else if (f.stunM < 0) f.stunM++;
  if (f.rage && live && !f.wasRage && !G.cine && f.st !== 'thrown') { f.wasRage = true; G.hitstop = Math.max(G.hitstop, 12); G.shake = 8; G.kick = .2; Snd.play('rage'); ring(f.x, FLOOR - f.y - 90, '#ff3b2e'); ring(f.x, FLOOR - f.y - 90, '#ffb02e'); shards(f.x, FLOOR - 90, 1, '#ff5a3c', 9); shards(f.x, FLOOR - 90, -1, '#ff5a3c', 9); pop('RAGE!', '#ff5a3c', f.side); }
  if (f.rage && !f.dead && tick % 2 === 0) parts.push({ k: 'au', b: 1, x: f.x + rnd(-32, 32), y: FLOOR - f.y - rnd(0, 130), vx: 0, vy: -rnd(1.4, 3.4), g: 0, l: rnd(12, 24), m: 24, r: rnd(5, 10) });
  if (live) tryAct(f);
  switch (f.st) {
    case 'idle':
      f.vx = 0; f.chain = 0; f.jatk = 0;
      if (f.dz && live && f.t > 1) { f.dz = 0; f.set('dizzy'); Snd.play('fall'); pop('DIZZY!', '#ffe27a', o.side); break; }
      f.prox = live && [4, 1].includes(f.dir) && ((o.st === 'atk' && o.mv.box && o.t < o.mv.s + o.mv.a && Math.abs(o.x - f.x) < 150) || shots.some(s => s.own === o && Math.abs(s.x - f.x) < 110));
      if (live && f.chg && f.meter < METER) { f.set('charge'); break; }
      if (live) { if (f.dir >= 7) { f.set('jump', { jd: f.dir === 9 ? 1 : f.dir === 7 ? -1 : 0, hi: f.side === G.me && recent(f, [1, 2, 3], 9) }); break; } if (f.dir === 3) f.vx = .95 * f.face; if (f.dir === 1 && !f.prox) f.vx = -.85 * f.face; if (f.dir === 6) f.vx = f.C.walk * f.face; if (f.dir === 4 && !f.prox) f.vx = -f.C.back * f.face; }
      f.wk = (f.wk || 0) + f.vx * f.face; break;
    case 'dash': { if (f.wave) { const n = 19; f.vx = f.face * 9.2 * Math.max(0, 1 - (f.t / n) ** 2.2); if (f.t === 1) { dust(f.x, 6); Snd.play('slick'); f.waves = tick - (f.waveAt || -99) < 24 ? f.waves + 1 : 0; f.waveAt = tick; } f.waveAt = tick; if (f.t % 2) parts.push({ k: 'dot', x: f.x + rnd(-22, 22), y: FLOOR - rnd(2, 20), vx: -f.face * rnd(1, 4), vy: -rnd(0, 1.6), g: 0, l: 13, m: 13, r: rnd(1.4, 2.8), c: f.t % 4 === 1 ? '#ffffff' : '#58c8ff' }); if (f.t % 5 === 2) parts.push({ k: 'bolt', x: f.x - f.face * 12, y: FLOOR - 8, a: f.face > 0 ? 3.3 : -.16, l: 8, m: 8, r: rnd(34, 58), c: '#8fe0ff', s: rnd(0, 99) }); if (f.t > n) f.set('idle'); break; } const n = f.back ? 16 : 14; f.vx = (f.back ? -7.4 : 8.6) * f.face * Math.max(0, 1 - f.t / n) ** .8; if (f.t === 1) { dust(f.x, 7); Snd.play('whiffL'); if (f.back) f.inv = 5; } if (f.t > n) f.set('idle'); break; }
    case 'charge': {
      f.vx = 0; if (!f.chg || !live) { f.set('idle'); break; } const full = f.meter >= METER; f.meter = Math.min(METER, f.meter + .56); if (!full && f.meter >= METER) { Snd.play('full'); ring(f.x, FLOOR - 90, f.C.col); shards(f.x, FLOOR - 90, 1, f.C.col, 8); shards(f.x, FLOOR - 90, -1, f.C.col, 8); G.white = Math.max(G.white, 2); }
      if (f.t % 22 === 1) Snd.play('power'); if (f.t % 2) parts.push({ k: 'mote', x: f.x + rnd(-58, 58), y: FLOOR - rnd(0, 26), vx: 0, vy: -rnd(2, 5), g: 0, l: rnd(16, 30), m: 30, r: rnd(1.5, 3.4), c: Math.random() < .4 ? '#ffffff' : f.C.col }); if (f.t % 5 === 0) parts.push({ k: 'du', x: f.x + rnd(-50, 50), y: FLOOR, vx: rnd(-2.4, 2.4), vy: -rnd(.2, 1.2), g: 0, l: 18, m: 18, r: rnd(3, 6) });
      if (f.t % 17 === 0) parts.push({ k: 'bolt', x: f.x + rnd(-14, 14), y: FLOOR - rnd(50, 130), a: rnd(0, 6.28), l: 9, m: 9, r: rnd(30, 54), c: Math.random() < .5 ? '#ffffff' : f.C.col, s: rnd(0, 99) }); if (f.t > 8) G.shake = Math.max(G.shake, 1.1); break; }
    case 'land': f.vx *= .5; if (f.t > (f.hard || 3)) f.set('idle'); break;
    case 'dizzy': f.vx = 0; if (f.t > (f.side === G.me ? 120 : 85) || !live) f.set('idle'); break;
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
      else if (m.summon && f.t === m.s) G.al = { L: LOOK[f.id === 'james' ? 'dan' : 'allan'], id: f.id === 'james' ? 'dan' : 'allan', sw: f.id === 'james' ? SWING_DAN : SWING, st: 'in', t: 0, by: f, x: o.x, y: 400, tx: o.x, face: f.face, pose: PO.drop, cloth: { sw: 0, d: 0 }, turn: 0, k: 0, mt: 0, life: 0, mode: 'draw' };
      if (m.vape) {
        if (f.t === 13) Snd.play('inhale'); if (f.t === m.s) { Snd.play('puff'); f.hp = Math.max(1, f.hp - 28); f.flash = 3; pop('-28', '#ff7a6a', f.side); }
        // the show: big slow rings first, then small quick ones that shoot through the middle of them
        const o_ = [[0, 25, 3.1], [5, 21, 3.7], [10, 17, 4.6], [15, 10, 7.4], [19, 8, 8.2]].find(q => f.t === m.s + q[0]); if (o_) { parts.push({ k: 'oring', x: f.x + f.face * 50, y: FLOOR - 136, vx: f.face * o_[2], vy: -.12, g: 0, l: 46, m: 46, r: o_[1], dr: .972, s: rnd(0, 6) }); if (o_[0]) Snd.play('whiffL'); }
        if (f.t >= m.s && f.t < m.s + m.a && f.t % 3 === 0) parts.push({ k: 'vp', x: f.x + f.face * 48, y: FLOOR - 136 + rnd(-3, 3), vx: f.face * rnd(1, 2.6), vy: -rnd(.1, .7), g: -.012, l: rnd(12, 20), m: 26, r: rnd(3, 6), dr: .93 });
      }
      if (m.shoot && f.t < m.s) f.vx = f.face * m.shoot;
      if (m.bfly) { const u = clamp((f.t - m.s) / m.a, 0, 1), on = f.t >= m.s && f.t < m.s + m.a; f.y = on ? Math.sin(u * Math.PI) * 44 + .5 : 0; f.vy = 0; f.vx = on ? f.face * 5 : f.vx * .5; if (on && f.t % 3 === 0) parts.push({ k: 'swirl', x: f.x, y: FLOOR - f.y - 86, a: f.t * .5, r: 74, l: 13, m: 13, c: f.C.col }); if (f.t === m.s || f.t === m.s + 13) Snd.play('whiffH'); if (f.t === m.s + m.a) { Snd.play('land'); dust(f.x, 6); } }
      if (m.drop && f.t === m.s) { f.itemGone = 1; shots.push({ own: f, it: m.item, x: f.x + f.face * 40, y: f.y + 104, vx: f.face * 7.6, dy: 4.6, t: 0, hits: 1, cd: 0, m: { shot: 1, d: 70, hs: 24, bs: 15, lv: 1, chip: 1, sp: 1, push: 3, ...(m.item === 'bag' ? { bag: 1, d: 78 } : {}) } }); Snd.play('whiffH'); }
      if (m.beam) { if (f.t === m.s) { Snd.play('beam'); G.white = 5; Snd.play('v' + f.C.v); } if (f.t >= m.s && f.t < m.s + m.a) { G.shake = Math.max(G.shake, 3.4); if (f.t % 18 === 0) Snd.play('beam'); for (let i = 0; i < 2; i++) parts.push({ k: 'mote', x: f.x + f.face * rnd(80, 420), y: FLOOR - 106 + rnd(-30, 30), vx: f.face * rnd(3, 8), vy: rnd(-1, 1), g: 0, l: 14, m: 14, r: rnd(1.5, 3.6), c: i ? '#ffffff' : '#ffd23f' }); } }
      if (m.chook && f.t === m.s) { shots.push({ own: f, it: 'chook', x: f.x + f.face * 56, y: 118, y0: 112, vx: f.face * 6.6, t: 0, hits: 1, cd: 0, m: { shot: 1, chook: 1, d: 82, hs: 25, bs: 16, lv: 1, chip: 1, sp: 1, push: 5 } }); Snd.play('chook'); Snd.play('whiffH'); feathers(f.x + f.face * 50, FLOOR - 112, f.face, 4); }
      if (m.heck && f.t === m.s) heckle(f);
      if (m.serve && f.t >= m.s && f.t < m.s + 27 && (f.t - m.s) % 9 === 0) { const i = (f.t - m.s) / 9; Snd.play('pock'); shots.push({ own: f, vol: 'pickle', n: i, x: f.x + f.face * 70, y: [120, 98, 76][i], vx: f.face * 10, t: 0, hits: 1, cd: 0, m: { shot: 1, pk: 1, d: 40, hs: 26, bs: 14, lv: i > 1 ? 1 : 0, chip: 1, sp: 1, push: 1.6 } }); }
      if (m.roast) { if (f.t === 4) Snd.play('mic'); if (f.t >= m.s && f.t < m.s + 48 && (f.t - m.s) % 12 === 0) { const i = (f.t - m.s) / 12; shots.push({ own: f, it: 'word', big: 1, txt: [INSULT[0], (ROAST[o.id] || { w: JAB }).w[0], INSULT[3], INSULT[2]][i], n: i, x: f.x + f.face * 80, y: [112, 92, 120, 80][i], vx: f.face * 11, t: 0, hits: 1, cd: 0, m: { shot: 1, word: 1, d: 48, hs: 40, bs: 18, lv: 2, chip: 1, sp: 3, push: 3, cine: 'roast' } }); Snd.play('slam'); Snd.play(i % 2 ? 'oC' : 'vC'); G.shake = Math.max(G.shake, 7); } }
      if (m.proj && f.id === 'clem' && f.t === m.s && tick - (f.clipAt ?? -999) > 420) { f.clipAt = f.quipAt = tick; f.bub = { t: ['Looks like you need cable management!', 'Looks like a paper clip to me', 'Return of the paperclip'][(f.clipN = (f.clipN ?? -1) + 1) % 3], l: 80, m: 80 }; }
      if (m.drone) { if (f.t === m.s) { Snd.play('whirr'); f.bub = { t: 'But does it fly?', l: 46, m: 46 }; f.quipAt = tick; } if (f.t % 4 === 0) parts.push({ k: 'dot', x: f.x + rnd(-40, 60), y: FLOOR - f.y - 180, vx: 0, vy: rnd(3, 6), g: 0, l: 12, m: 12, r: 1.6, c: '#ffffff' }); }
      if (m.crab && f.t >= m.s && f.t < m.s + m.a) { f.vx = f.touched ? f.face * 3 : f.vx; if (f.t % 6 === 0) Snd.play('snip'); if (f.t % 3 === 0) dust(f.x - f.face * 30, 1); }
      if (m.devil) { // up on the wings, sweep the beams from under him out to 45 degrees, glide down
        if (f.t < 2) { f.y0 = f.y; if (f.t) dust(f.x, 8); } if (f.t < m.s + m.a + 3) { const u = clamp((f.t - 3) / 15, 0, 1); f.y = Math.max(.1, f.y0 + (66 - f.y0) * (1 - (1 - u) ** 3) + Math.sin(f.t * .3) * 3 * u); f.vy = 0; f.vx *= .6; } else { f.vy = Math.max(f.vy, -4.6); } if (f.t % 15 === 5) Snd.play('flap');
      }
      if (m.dive) { if (f.t === m.s) { f.y = 1; f.vy = 6; f.vx = f.face * 9.2; Snd.play('whiffH'); dust(f.x, 6); } else if (f.touched) f.vx *= .8; if (f.y > 0 && f.t % 3 === 0) parts.push({ k: 'dot', x: f.x - f.face * 50, y: FLOOR - f.y - rnd(20, 60), vx: -f.face * 2, vy: 0, g: 0, l: 12, m: 12, r: 1.8, c: '#ffffff' }); }
      if (m.back) { if (f.t < 9) f.vx = -f.face * 5.2; else if (f.t >= m.s - 4 && f.t < m.s + 2) f.vx = f.face * 8.4; if (f.t === 2) dust(f.x, 3); }
      if (m.gut && f.t >= m.s - 5 && f.t < m.s) f.vx = f.face * 3.6; if (m.twin && [m.s - 2, m.s + 10].includes(f.t)) { f.vx = f.face * 5; Snd.play('whiffH'); }
      if (m.axe) { if (f.t === m.s - 3) Snd.play('whiffH'); if (f.t >= m.s - 6 && f.t < m.s) f.vx = f.face * 4; if (f.t === m.s + 1) { const X = f.x + f.face * 74; dust(X, 9); G.shake = Math.max(G.shake, 6); Snd.play('land'); for (let i = 0; i < 7; i++) parts.push({ k: 'box', x: X, y: FLOOR - 3, vx: rnd(-4, 4), vy: -rnd(2, 6), g: .4, l: 30, m: 30, rt: rnd(0, 6), rv: rnd(-.3, .3), c: ['#cbb3a8', '#a98f88', '#8d9099'], w: rnd(4, 8) }); } }
      if (m.volt && !m.rise && f.t === m.s) { Snd.play('volt'); if (!m.low && !m.back && !m.gut) { f.vx = f.face * 5; G.shake = Math.max(G.shake, 3); } }
      if (m.laser || m.devil) { if (f.t === 3) Snd.play('charge'); if (f.t === m.s) Snd.play('v' + f.C.v); if (f.t >= m.s && f.t < m.s + m.a) { if (m.laser) { if ((f.t - m.s) % 11 === 0) Snd.play('laser'); G.shake = Math.max(G.shake, 2); parts.push({ k: 'dot', x: f.x + f.face * stare(f), y: FLOOR - 138, vx: -f.face * rnd(0, 5), vy: rnd(-4, 3), g: .2, l: 18, m: 18, r: rnd(1.5, 3.2), c: DEVC[f.t % 3] }); } else { const X = f.x + f.face * laserX(f); if ((f.t - m.s) % 11 === 0) Snd.play('laser'); G.shake = Math.max(G.shake, 2.6); parts.push({ k: 'scorch', x: X, y: FLOOR + 1, vx: 0, vy: 0, g: 0, l: 46, m: 46, r: 13 }); parts.push({ k: 'dot', x: X, y: FLOOR - 4, vx: rnd(-3, 3), vy: -rnd(2, 7), g: .3, l: 22, m: 22, r: rnd(1.5, 3.4), c: DEVC[f.t % 3] }); if (f.t % 4 === 0) parts.push({ k: 'du', x: X, y: FLOOR, vx: rnd(-1, 1), vy: -rnd(1, 2.2), g: 0, l: 22, m: 22, r: rnd(4, 8) }); } } }
      if (m.ride) { if (f.t === 4) { Snd.play('bell'); dust(f.x, 5); } if (f.t >= m.s && f.t < m.s + m.a) { if (f.t % 9 === 0) Snd.play('freewheel'); if (f.t % 3 === 0) dust(f.x - f.face * 40, 1); } }
      if (m.lob && f.t === m.s) { const B = m.lob === 'bottle'; f.itemGone = 1; shots.push({ own: f, lob: m.lob, x: f.x + f.face * (m.lob === 'bin' ? 84 : 52), y: m.lob === 'bin' ? 44 : 140 + f.y * .8, vx: f.face * (B ? 7.2 : m.lob === 'bin' ? 7.4 : m.lob === 'box' ? 5.2 : 4.6), vy: B ? 4 : m.lob === 'bin' ? 3.6 : 5.4, t: 0, hits: 1, cd: 0, m: { shot: 1, lob: 1, d: B ? 94 : 96, hs: 26, bs: 18, lv: 2, chip: 1, sp: 1, ...(B ? { push: 6 } : { kd: 1, vx: 3.4, vy: 8.6 }) } }); Snd.play('whiffH'); }
      if (m.volley && f.t >= m.vs && f.t < m.vs + 25 && (f.t - m.vs) % 6 === 0) {
        const i = (f.t - m.vs) / 6, C = m.volley === 'card'; shots.push({ own: f, vol: m.volley, n: i, x: f.x + f.face * 64, y: [118, 98, 132, 108, 122][i], vx: f.face * 9.6, t: 0, hits: 1, cd: 0, m: { shot: 1, d: C ? 60 : 46, hs: C ? 40 : 22, bs: 15, lv: C ? 2 : 1, chip: 1, sp: 3, push: 2.4, ...(C ? { cine: 'drop' } : {}) } }); Snd.play('whiffH'); if (i === 0) Snd.play('v' + f.C.v); }
      if (m.proj && f.t === m.s) { const S = m.proj === 2; ring(f.x + f.face * 58, FLOOR - 106, f.C.col); shards(f.x + f.face * 50, FLOOR - 106, f.face, f.C.col, S ? 16 : 7); f.vx = -f.face * (S ? 5 : 2); if (S) { G.shake = 9; G.white = 5; G.kick = .2; } shots.push({ own: f, x: f.x + f.face * 62, y: 106, vx: f.face * (S ? 6.4 : f.id === 'ricky' ? 4.6 : 5.3), t: 0, S, hits: S ? 5 : 1, cd: 0, m: { shot: 1, d: S ? 78 : 76, hs: 22, bs: 15, lv: S ? 2 : 1, chip: 1, sp: S ? 2 : 1, push: S ? 2 : 5.4 } }); Snd.play(f.id === 'ricky' ? 'fire' : 'whiffH'); }
      if (m.box && f.t >= m.s && f.t < m.s + m.a && f.hitN < (m.hits || 1) && f.t >= f.nextHit) {
        const bx = [m.box[0], m.box[1], m.box[2] + f.y, m.box[3] + f.y];
        if (overlap(f.x, f.face, m.devil ? [laserX(f) - 70, laserX(f) + 20, 0, 118] : m.laser ? [20, Math.max(24, (f.t - m.s) * 52), 118, 150] : bx, o)) { const hx = clamp(o.x - f.face * 12, Math.min(f.x, f.x + f.face * m.box[1]), Math.max(f.x, f.x + f.face * m.box[1])), hy = FLOOR - clamp((bx[2] + bx[3]) / 2, o.y + 20, o.y + 145); if (strike(f, o, m, hx, hy, f.hitN + 1 >= (m.hits || 1))) { f.touched = 1; f.hitN++; f.nextHit = f.t + (m.gap || 99); } }
      }
      if (f.st !== 'atk') break;
      if (m.grab && f.t === m.s && o.ground && Math.abs(o.x - f.x) < (m.range || 72) && ['idle', 'block', 'dash', 'atk'].includes(o.st) && !(o.mv && o.mv.sp) && !o.inv) { f.set('throwing'); o.set('thrown'); f.combo = 0; o.face = -f.face; Snd.play('v' + f.C.v); break; }
      if (!m.air && !m.rise && f.t >= end) f.set('idle');
      break;
    }
    case 'throwing': f.vx = 0; if (f.t === 20) { const d = Math.min(o.hp - 0, f.id === 'james' ? 150 : 130); o.set('kd'); o.y = 60; o.vy = 5; o.vx = f.face * 5.4; o.juggle = 9; o.hp = Math.max(0, o.hp - d); f.combo = 1; f.comboDmg = d; f.meter = Math.min(METER, f.meter + 8); Snd.play('hitH'); G.shake = 6; G.hitstop = 6; if (o.hp <= 0) ko(f, o, 2); } if (f.st === 'throwing' && f.t > 40) f.set('idle'); break;
    case 'thrown': f.x += (o.x + o.face * (f.t < 8 ? 40 : 8) - f.x) * .4; f.y = f.t < 6 ? 0 : Math.min(96, (f.t - 6) * 12); f.vy = 0; f.vx = 0; break;
    case 'parry': f.vx = 0; if (f.t > 9) f.set('idle'); break;
    case 'block': f.vx *= .84; if (f.t >= f.stun) f.set('idle'); break;
    case 'hit': f.vx *= .86; if (f.t >= f.stun) { f.set('idle'); } break;
    case 'down': f.vx *= .8; floored(f, live); break;
    case 'roll': { const n = 27; f.vx = f.face * f.rd * 7.6 * (1 - .55 * f.t / n); if (f.t % 6 === 1) dust(f.x, 2); if (f.rd > 0 && live && f.t > 4 && (f.side === G.me ? f.tap && f.tap.k === 'P' && tick - f.tap.t <= 13 : f.wkD && f.t === 13)) { f.tap = null; f.face = Math.sign(o.x - f.x) || f.face; f.start(WAKE.D, 'dive'); Snd.play('v' + f.C.v); break; } if (f.t > n) f.set('idle'); break; }
    case 'getup': f.vx = 0; if (f.t > 17) { f.set('idle'); f.inv = 6; } break;
  }
  if (f.y > 0 && !['thrown', 'cine'].includes(f.st) && !(f.st === 'atk' && (f.mv.spin || f.mv.bfly || (f.mv.devil && f.t < f.mv.s + f.mv.a + 3)))) {
    f.vy -= f.st === 'jump' || (f.st === 'atk' && f.mv.air) ? .63 : .56; f.y += f.vy;
    if (f.y <= 0) {
      f.y = 0;
      if (f.st === 'kd') { if (f.vy < -6 && !f.bounced) { f.vy = 3; f.y = 1; f.bounced = 1; } else { f.set('down'); f.bounced = 0; } Snd.play('fall'); dust(f.x, 8); G.shake = Math.max(G.shake, 4); }
      else if (f.st === 'jump' || (f.st === 'atk' && f.mv.air)) { f.hard = f.mv && f.mv.dive ? 15 : 3; f.set('land'); f.vx = 0; f.jatk = 0; Snd.play('land'); dust(f.x, 5); }
      f.vy = 0;
    }
  }
  f.x += f.vx;
}
function separate() {
  const [a, b] = F; if (G.cine) return;
  if (![a, b].some(f => ['thrown', 'down', 'kd', 'throwing', 'roll'].includes(f.st)) && Math.abs(a.y - b.y) < 90) { const d = b.x - a.x, m = 50; if (Math.abs(d) < m) { const p = (m - Math.abs(d)) / 2, s = d < 0 || (d === 0 && a.side) ? -1 : 1; a.x -= s * p; b.x += s * p; } }
  for (const f of F) { f.x = clamp(f.x, 34, STAGE_W - 34); const o = f.foe; if (Math.abs(f.x - o.x) > 560) f.x = o.x + Math.sign(f.x - o.x) * 560; }
}
function shotHit(s, d) { const o = s.own, was = o.face; o.face = Math.sign(s.vx); const hit = strike(o, d, s.m, s.x + o.face * 14, FLOOR - s.y, true); o.face = was; return hit; }
function stepShots() {
  for (const s of shots) {
    if (s.lob) { // lobbed: bombs bounce twice then go off, bottles smash on the first thing they meet
      const B = s.lob === 'bottle', d = s.own.foe; s.t++; s.vy -= B ? .34 : .4; s.x = clamp(s.x + s.vx, 20, STAGE_W - 20); s.y += s.vy; let floor = false;
      if (s.y < 14 && s.vy < 0) { s.y = 14; if (B) floor = true; else { s.vy *= -.55; s.vx *= .62; Snd.play('block'); dust(s.x, 2); } } if (s.lob === 'bomb' && s.t % 2) parts.push({ k: 'dot', x: s.x + 12, y: FLOOR - s.y - 20, vx: rnd(-1, 1), vy: -rnd(.4, 2), g: .1, l: 10, m: 10, r: 1.8, c: s.t % 4 === 1 ? '#ffd23f' : '#ff8a2b' });
      if (s.lob === 'box' && s.y <= 14.1) floor = true; const met = overlap(s.x, 1, [-15, 15, s.y - 15, s.y + 15], d) && d.inv <= 0; if (!met && !floor && s.t < (B ? 90 : 62)) continue;
      s.hits = 0; const X = s.x, Y = FLOOR - s.y;
      if (B) { Snd.play('glass'); Snd.play('splash'); G.shake = Math.max(G.shake, 5); for (let i = 0; i < 26; i++) parts.push({ k: i % 2 ? 'sh' : 'cof', x: X, y: Y, vx: rnd(-7, 7), vy: rnd(-8, 1), g: .3, l: rnd(18, 40), m: 40, r: rnd(2, 5), c: ['#fff1c4', '#e8a84a', '#ffffff', '#c97a24'][i % 4] }); ring(X, Y, '#ffd96a'); }
      else if (s.lob === 'bin') { Snd.play('crash'); Snd.play('crunch'); G.shake = Math.max(G.shake, 9); parts.push({ k: 'boom', x: X, y: Y - 10, l: 22, m: 22, r: 58, C: 1 }); ring(X, Y, s.own.C.col); dust(X, 8); for (let i = 0; i < 16; i++) parts.push({ k: 'junk', x: X + rnd(-14, 14), y: Y - rnd(0, 30), vx: rnd(-7, 7), vy: -rnd(3, 11), g: .36, l: rnd(46, 74), m: 74, rt: rnd(0, 6), rv: rnd(-.3, .3), n: i }); }
      else if (s.lob === 'box') { Snd.play('bomb'); Snd.play('glass'); G.shake = Math.max(G.shake, 9); parts.push({ k: 'boom', x: X, y: Y - 10, l: 22, m: 22, r: 62, S: 1 }); ring(X, Y, '#bfe4ff'); for (let i = 0; i < 18; i++) parts.push({ k: 'specs', x: X + rnd(-10, 10), y: Y - rnd(0, 20), vx: rnd(-7, 7), vy: -rnd(3, 11), g: .32, l: rnd(48, 76), m: 76, rt: rnd(0, 6), rv: rnd(-.35, .35), n: i }); for (let i = 0; i < 6; i++) parts.push({ k: 'box', x: X, y: Y, vx: rnd(-5, 5), vy: -rnd(2, 7), g: .4, l: 34, m: 34, rt: rnd(0, 6), rv: rnd(-.3, .3), c: CARTON, w: rnd(8, 15) }); }
      else { Snd.play('bomb'); G.shake = Math.max(G.shake, 10); G.white = Math.max(G.white, 3); parts.push({ k: 'boom', x: X, y: Y - 14, l: 24, m: 24, r: 74, R: 1 }); flames(X, Y, 16); dust(X, 10); for (let i = 0; i < 8; i++) parts.push({ k: 'vp', x: X + rnd(-26, 26), y: Y - rnd(10, 60), vx: rnd(-1.5, 1.5), vy: -rnd(.6, 2.4), g: 0, l: rnd(26, 44), m: 44, r: rnd(9, 16), dr: .96 }); }
      const R = B ? 34 : 66; if (overlap(X, 1, [-R, R, 0, s.y + (B ? 24 : 84)], d)) { s.vx = d.x === X ? s.own.face : Math.sign(d.x - X); if (B && met) s.vx = Math.sign(d.x - s.own.x) || 1; if (shotHit(s, d)) s.own.touched = 1; } continue;
    }
    if (s.dy) { s.y -= s.dy; if (s.y < 8 && s.it === 'bag') { s.hits = 0; Snd.play('splash'); noodle(s.x, FLOOR - 8, Math.sign(s.vx)); continue; } if (s.y < 8) { s.hits = 0; Snd.play('glass'); shards(s.x, FLOOR - 6, Math.sign(s.vx), '#bfe4ff', 8); continue; } }
    if (s.own.id === 'song' && !s.it && s.t % 2 === 0) parts.push({ k: s.t % 6 ? 'dot' : 'bolt', x: s.x, y: FLOOR - s.y + rnd(-10, 10), vx: -s.vx * .3, vy: rnd(-1, 1), g: 0, l: 11, m: 11, r: s.t % 6 ? 2 : 24, a: rnd(0, 6.28), s: rnd(0, 99), c: s.t % 4 ? '#ffd23f' : '#58c8ff' });
    if (s.it === 'chook') { s.y = s.y0 + Math.sin(s.t * .22) * 15; if (s.t % 9 === 0) feathers(s.x, FLOOR - s.y, -Math.sign(s.vx), 1); if (s.t % 26 === 0) Snd.play('chook'); }
    s.t++; s.x += s.vx * (s.cd > 0 && s.S ? .25 : 1); if (s.cd > 0) s.cd--;
    if (s.own.id === 'james' && !s.vol && s.t % 2 === 0) parts.push({ k: 'cof', x: s.x - Math.sign(s.vx) * 16, y: FLOOR - s.y + 4, vx: -s.vx * .1, vy: rnd(-1, 1), g: .24, l: 20, m: 20, r: rnd(1.6, 3.2), c: ['#7a4a1e', '#a86a2c', '#fffaf0'][s.t % 3] });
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
  if (o.st === 'atk' && o.mv !== A.seen && (dx < 150 || o.mv.laser)) { A.seen = o.mv; if (o.mv.laser) { if (Math.random() < D.blk + .1) { A.dir = 2; A.hold = 46; } } else if (Math.random() < D.blk) { A.block = o.mv.s + o.mv.a + 8; A.low = o.mv.low ? Math.random() < .85 : o.mv.oh ? Math.random() < .15 : Math.random() < .4; } }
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
  if (f.wave) { f.dir = 5; if (f.t > 7 && dx < 112) f.want = Math.random() < .7 ? 'volt' : 'hook'; else if (f.t > 9 && dx < 330 && Math.random() < .3) f.set('dash', { back: 0 }); return; }
  if (--A.hold > 0) { f.dir = A.dir; return; } f.dir = 5;
  if (--A.t > 0 || !f.free) return; A.t = D.gap * rnd(.5, 1.4);
  const r = Math.random(), go = (d, h) => { A.dir = d; A.hold = h; A.t = h * .8; };
  if (o.st === 'down' && (o.otg || 0) < 2 && G.phase === 'fight') { if (dx > 96) return go(6, 9); if (r < .22 + G.level * .16) { if (f.S.axe) f.want = 'axe'; else { f.dir = 2; f.want = 'HK'; } return; } }
  if (['down', 'getup', 'roll'].includes(o.st)) return dx > 120 ? go(6, 18) : r < .5 ? go(4, 10) : go(2, 12);
  if (dx > 230 && f.meter < 85 && r > .9 - G.level * .03) { A.chg = 45 + Math.random() * 60; return; }
  if (f.id === 'clem' && Math.random() < .3 * D.sp) { if (dx < 230) { f.want = Math.random() < .6 ? 'crab' : 'serve'; return; } if (dx < 420) { f.want = 'serve'; return; } }
  if (f.id === 'terry' && Math.random() < .3 * D.sp) { if (dx < 112) { f.want = ['ehook', 'gut', 'axe', 'twin'][Math.random() * 4 | 0]; return; } if (dx > 90 && dx < 290 && Math.random() < .35) { f.want = 'devil'; return; } }
  if (f.id === 'terry' && dx > 105 && dx < 320 && Math.random() < .2 + G.level * .08) { f.set('dash', { back: 0 }); return; }
  if (dx > 250) { if (r < .34 * D.sp) f.want = f.meter >= METER && r < .1 && f.id !== 'terry' ? 'super' : 'fire'; else if (r < .82) go(6, rnd(18, 40)); else go(9, 5); }
  else if (dx > 118) { if (f.meter >= METER && dx < 200 && r < .16) f.want = 'super'; else if (r < .15 * D.sp) f.want = 'fire'; else if (r < .27 * D.sp) f.want = f.S.laser && Math.random() < .4 ? 'laser' : f.S.alt && Math.random() < .5 ? 'alt' : 'spin'; else if (r < .42) go(9, 5); else if (r < .54) { f.dir = 2; f.want = 'HK'; } else if (r < .88) go(6, rnd(10, 26)); else go(4, 14); }
  else { if (r < .2) f.want = 'LP'; else if (r < .36) { f.dir = 2; f.want = 'LK'; } else if (r < .5) f.want = 'MP'; else if (r < .62) { f.dir = 2; f.want = 'MK'; } else if (r < .72 && dx < 70) f.want = 'throw'; else if (r < .77) f.want = 'HP'; else if (r < .8) f.want = f.S.vape && f.hp > 250 ? 'vape' : f.S.alt ? 'alt' : 'HP'; else if (r < .86) { f.dir = 2; f.want = 'HK'; } else go(r < .95 ? 4 : 1, 14); }
}

// ---------- pose for the current moment ----------
const ease = t => t * t * (3 - 2 * t), snap = t => 1 - (1 - t) ** 3;
export function posed(f) {
  const S0 = f.id === 'james' ? PO.stJ : f.id === 'song' ? PO.stS : f.id === 'clem' ? PO.stC : ST;
  const t = f.t, to = (p, n, e = snap) => lerpPose(f.from, p, e(clamp(t / n, 0, 1)));
  if (G.freeze > 0 && G.freezeBy === f) { // the wind-up while the world is stopped
    if (f.id === 'james' && f.mv && f.mv.sp === 3) { const u = FZ - G.freeze; return u < 34 ? lerpPose(f.from, PO.smk, snap(clamp(u / 10, 0, 1))) : lerpPose(PO.smk, PO.snp, snap(clamp((u - 34) / 3, 0, 1))); }
    const u = FZ - G.freeze, R = f.id !== 'terry', su = f.mv && f.mv.sp === 2, A = f.id === 'clem' ? PO[su ? 'rant0' : 'fume'] : f.id === 'song' ? PO[su ? 'pan0' : 'thumb'] : PO[R ? su ? 'call' : 'tug' : 'knot'], B = f.id === 'clem' ? PO[su ? 'rant' : 'mc1'] : f.id === 'song' ? PO[su ? 'pan1' : 'gogg'] : PO[R ? su ? 'cmd' : 'gunUp' : su ? 'mUp' : 'bun'], q = u < 30 ? lerpPose(f.from, A, snap(clamp(u / 12, 0, 1))) : lerpPose(A, B, snap(clamp((u - 30) / 7, 0, 1)));
    if (u > 36) { q.x += Math.sin(tick * 2.4) * .9; q.h += Math.cos(tick * 3.1) * .6; } return q;
  }
  switch (f.st) {
    case 'land': return to(PO.pre, 3);
    case 'charge': { const q = to(PO.pwr, 9), k = clamp(t / 10, 0, 1); q.x += Math.sin(tick * 2.3) * .8 * k; q.h += Math.cos(tick * 2.9) * .7 * k; return q; }
    case 'dizzy': { const q = to(PO.dz, 12, ease), w = clamp(t / 12, 0, 1); q.x += Math.sin(t * .09) * 9 * w; q.l += Math.sin(t * .09 + .8) * .14 * w; q.hd += Math.sin(t * .13) * .22 * w; return q; }
    case 'atk': case 'cine': if (f.st === 'atk') {
      const m = f.mv, K = m.k.map(k => PO[k]), n = K.length, hit = K[n - 1];
      if (m.axe) { // the straight leg swings up to vertical, hangs, then drops like an axe
        const q = lerpPose(PO.ax, PO.ax, 0), up = snap(clamp(t / 8, 0, 1)), dn = clamp((t - m.s + 3) / 4, 0, 1) ** 1.5, a = Math.PI * (.12 + .9 * up) - Math.PI * .62 * dn, out = clamp((t - m.s - m.a - 4) / 12, 0, 1); q.l = -.62 * up + 1 * dn; q.hd = .3 * up - .3 * dn; q.h = 82 - 12 * dn; q.fnx = -4; q.fny = 0; q.ffx = q.x + 8 + Math.sin(a) * 85; q.ffy = Math.min(0, 9 - q.h + Math.cos(a) * 85); q.hnx = -36 + 10 * dn; return t < 5 ? lerpPose(f.from, q, t / 5) : out ? lerpPose(q, S0, ease(out)) : q;
      }
      if (m.twin && t >= m.s) { const u = t - m.s; if (u < 7) return PO.lk; if (u < 11) return lerpPose(PO.lk, PO.hk0, (u - 7) / 4); if (u < 20) return lerpPose(PO.hk0, PO.hk, snap(clamp((u - 11) / 2, 0, 1))); }
      if (m.devil) { const L = m.s + m.a; if (t < 5) return to(PO.dv0, 5); const q = t < L ? lerpPose(PO.dv0, PO.dv, snap(clamp((t - 5) / 9, 0, 1))) : lerpPose(PO.dv, PO.jt, clamp((t - L) / 18, 0, 1) * .6); q.ffy += Math.sin(t * .2) * 4; q.fny -= Math.sin(t * .2) * 4; return q; }
      if (m.flip && t >= m.s && !f.landed) { const u = clamp((t - m.s) / 32, 0, 1), q = lerpPose(hit, PO.jt, clamp((u - .55) / .3, 0, 1)); q.r = -Math.PI * 2 * (1 - (1 - u) ** 1.35); return q; }
      if (m.rise) { if (t < m.s) return to(K[0], m.s); if (f.landed) return lerpPose(PO.pre, S0, clamp((t - f.landed) / 13, 0, 1)); return f.vy > -1 ? lerpPose(K[0], hit, snap(clamp((t - m.s) / 4, 0, 1))) : lerpPose(hit, PO.jt, clamp((t - 24) / 12, 0, 1)); }
      if (t < m.s) { if (n === 1) return to(hit, m.s); const seg = m.s / (n - 1), i = Math.min(n - 2, t / seg | 0), u = (t - i * seg) / seg; if (i === n - 2 && u > .6) return lerpPose(K[i], hit, (u - .6) / .4 * .8); return lerpPose(i ? K[i - 1] : f.from, K[i], snap(Math.min(1, u * 1.5))); }
      if (m.ride && t >= m.s - 3 && t < m.s + m.a + 4) { const q = lerpPose(PO.ride, PO.ride, 0), a = t * .42; q.ffx = 3 + Math.cos(a) * 13; q.ffy = -24 + Math.sin(a) * 13; q.fnx = 1 - Math.cos(a) * 13; q.fny = -24 - Math.sin(a) * 13; q.h += Math.sin(a * 2) * 1.2; return q; }
      if (m.crab && t >= m.s && t < m.s + m.a) { const q = lerpPose(PO.crab, PO.crab, 0), a = t * .8; q.ffx += Math.sin(a) * 9; q.ffy = -Math.max(0, Math.cos(a)) * 9; q.fnx += Math.sin(a) * 9; q.fny = -Math.max(0, -Math.cos(a)) * 9; q.h += Math.sin(a * 2) * 2; const k = Math.sin(t * 1.05) * 9; q.hfx += k; q.hnx -= k; return q; }
      if (m.serve && t >= m.s && t < m.s + 27) { const u = ((t - m.s) % 9) / 9; return u < .4 ? PO.bn1 : lerpPose(PO.bn1, PO.bat, (u - .4) / .6); }
      if (m.roast && t >= m.s && t < m.s + 50) { const u = ((t - m.s) % 12) / 12; return u < .45 ? PO.mc1 : lerpPose(PO.mc1, PO.mc0, (u - .45) / .55 * .8); }
      if (m.rant && t >= m.s && t < m.s + 88) { const u = ((t - m.s) % 12) / 12, n = (t - m.s) / 12 | 0, q = lerpPose(PO.rant, PO.rant0, u < .45 ? 0 : (u - .45) / .55 * .7); if (n % 2) { const [a, b] = [q.hfx, q.hfy]; q.hfx = q.hnx; q.hfy = q.hny; q.hnx = a; q.hny = b; } q.f = 1; return q; }
      if (m.kit && t >= m.s && t < m.s + m.a + 2) return hit;
      if (m.bfly && t < m.s + m.a) { const q = lerpPose(hit, hit, 0), u = (t - m.s) / m.a; q.tw = u * Math.PI * 4; q.ffy += Math.sin(u * 12.6) * 34; q.fny -= Math.sin(u * 12.6) * 34; return q; }
      if (m.volley && t >= m.vs - 6 && t < m.vs + 28) { const u = ((t - m.vs + 6) % 6) / 6; return t < m.vs ? lerpPose(hit, PO.toss0, snap(u)) : u < .5 ? PO.toss : lerpPose(PO.toss, PO.toss0, (u - .5) * 2); }
      if (m.volley && m.volley !== 'card' && t >= m.vs + 28) return lerpPose(PO.toss, S0, ease(clamp((t - m.vs - 28) / 18, 0, 1)));
      if (m.spin && t < m.s + m.a) { const q = lerpPose(hit, hit, 0); q.tw = (t - m.s) * .62; return q; }
      const over = 2; if (t < m.s + m.a + over) { if (m.dash) { const q = lerpPose(hit, hit, 0); q.hnx = -20; q.hny = 6; return q; } return hit; }
      return lerpPose(hit, m.air ? PO.jt : m.cr && f.dir <= 3 ? CR : S0, ease(clamp((t - m.s - m.a - over) / (m.air ? 10 : m.r - over), 0, 1)));
    } else {
      const C = G.cine; if (!C) return S0; const T = C.t;
      if (f === C.a) return track2(T, { cafe: CAFE, banh: BANH, cheap: CHEAP, drop: DROP, bike: BIKE, pickle: PICK, roast: MIKE }[C.k]);
      const n = T - (f.hitAt || 0), hp_ = (f.hitN2 || 0) % 2 ? PO.hh : PO.hl; if (n < 14) return lerpPose(S0, hp_, clamp(n / 2, 0, 1)); const q = lerpPose(hp_, PO.dz, ease(clamp((n - 14) / 10, 0, 1))); q.x += Math.sin(T * .12) * 5; return q;
    }
    case 'jump': if (f.jd && t > 5) { // forward and back jumps somersault
        const n = f.hi ? 38 : 31, u = clamp((t - 7) / n, 0, 1), k = Math.min(1, u * 5, (1 - u) * 5), q = lerpPose(PO.ju, PO.jt, k); q.r = f.jd * Math.PI * 2 * ease(u); q.h = 82 - 4 * k; return q; }
      return t < 4 ? to(PO.pre, 4) : f.vy > 3 ? lerpPose(PO.pre, PO.ju, clamp((t - 4) / 5, 0, 1)) : f.vy > -5 ? lerpPose(PO.ju, PO.jt, clamp((3 - f.vy) / 5, 0, 1)) : lerpPose(PO.jt, PO.ju, clamp((-5 - f.vy) / 5, 0, 1));
    case 'dash': if (f.wave) { const u = clamp(t / 19, 0, 1), q = lerpPose(PO.wv0, PO.wv1, ease(clamp((t - 3) / 9, 0, 1))); return t < 4 ? to(q, 4) : u > .8 ? lerpPose(q, S0, (u - .8) / .2) : q; } return t < 11 ? to(f.back ? PO.bda : PO.das, 4) : lerpPose(f.back ? PO.bda : PO.das, S0, (t - 11) / 6);
    case 'block': return to(f.low ? PO.cbl : PO.bl, 3); case 'parry': return to(PO.pa, 2);
    case 'hit': { if (f.elec > 0 && f.t > 2) { const q = lerpPose(PO.jolt, PO.jolt, 0), j = n => Math.sin(tick * 2.7 + n * 2.1) * 3; q.x += j(0); q.hfx += j(1) * 1.4; q.hfy += j(2) * 1.6; q.hnx += j(3) * 1.4; q.hny += j(4) * 1.6; q.hd += j(5) * .02; return lerpPose(f.from, q, clamp((f.t - 2) / 4, 0, 1)); } const p = PO[f.how]; return t < f.stun * .5 ? to(p, 3) : lerpPose(p, f.how === 'chh' ? CR : S0, ease((t - f.stun * .5) / (f.stun * .5))); }
    case 'kd': { const q = to(PO.air, 6); return q; } case 'thrown': return to(PO.air, 8); case 'down': { const q = to(PO.dn, 6); if (!f.dead && t > 20) q.hd += Math.sin(t * .09) * .06; return q; }
    case 'roll': { const u = clamp(t / 27, 0, 1), q = t < 4 ? lerpPose(f.from, PO.rl, t / 4) : lerpPose(PO.rl, PO.rl, 0); if (t >= 4) { q.r = f.rd * Math.PI * 2 * clamp((t - 3) / 21, 0, 1); q.dy = -Math.max(0, -80 * Math.cos(q.r + .95) - 10); if (u > .88) { const v = lerpPose(PO.rl, S0, (u - .88) / .12); return v; } } return q; }
    case 'getup': return t < 10 ? lerpPose(PO.dn, PO.up, ease(t / 10)) : lerpPose(PO.up, S0, ease((t - 10) / 8));
    case 'throwing': if (f.id === 'james') return t < 5 ? to(PO.td0, 4) : t < 18 ? lerpPose(PO.td0, PO.td1, snap((t - 5) / 13)) : t < 30 ? lerpPose(PO.td1, PO.td2, snap(clamp((t - 18) / 4, 0, 1))) : lerpPose(PO.td2, S0, ease((t - 30) / 10));
      return t < 6 ? to(PO.th0, 4) : t < 18 ? lerpPose(PO.th0, PO.th1, snap((t - 6) / 12)) : t < 28 ? lerpPose(PO.th1, PO.th2, snap(clamp((t - 18) / 4, 0, 1))) : lerpPose(PO.th2, S0, ease((t - 28) / 12));
    case 'win': { const q = to(f.id === 'ricky' ? PO.win : f.id === 'james' ? PO.sal : f.id === 'song' ? PO.thumb : f.id === 'clem' ? PO.toast : PO.win2, 14, ease); if (f.id === 'ricky') q.hfy += Math.sin(tick * .2) * 5 * clamp(t / 14, 0, 1); return q; }
  }
  if ((f.guard || f.prox) && f.st === 'idle' && G.phase === 'fight') return to(f.crouch ? PO.cbl : PO.bl, 4);
  // idle, walking, crouching
  if (f.crouch !== f.wasCr) { f.wasCr = f.crouch; f.crT = tick; f.crFrom = f.pose; } // ducking and standing get their own quick blend
  const hurtN = G.demo ? 0 : f.worn, w0 = hurtN > 2 ? .2 : .155, p = lerpPose(f.crouch && G.phase === 'fight' ? CR : S0, S0, 0), ph = tick * w0 + f.side, b = Math.sin(ph), am = (f.crouch ? .5 : f.id === 'james' && !f.vx ? .35 : 1) * (hurtN > 2 ? 1.5 : 1);
  p.h += (Math.abs(Math.sin(ph * .5)) * 7 - 4) * am - (hurtN > 2 ? 4 : 0); p.x += Math.sin(ph * .5) * 3.6 * am; if (!f.crouch) { p.fny = -Math.max(0, Math.sin(ph * .5)) * 3; p.ffy = -Math.max(0, -Math.sin(ph * .5)) * 2.4; } p.hfy += b * 3 + (hurtN > 2 ? 9 : 0); p.hny -= Math.sin(ph + 1) * 2.6 - (hurtN > 2 ? 9 : 0); p.l += b * .024 + (hurtN > 2 ? .1 : 0); p.hfx += Math.cos(ph) * 3.6; p.hnx += Math.cos(ph + .9) * 3; p.l += Math.sin(ph * .5) * .035; p.hd += b * .02;
  if (hurtN > 2) p.f = Math.sin(ph) > 0 ? 1 : 0;
  if (f.vx && f.crouch) { const u = f.wk * .13, w = Math.sin(u); p.ffx += w * 7; p.fnx -= w * 7; p.ffy = -Math.max(0, Math.cos(u)) * 5; p.fny = -Math.max(0, -Math.cos(u)) * 5; p.h += Math.abs(w) * 2.4; p.x += w * 1.6; }
  else if (f.vx) { // planted steps: each foot stays put on the ground while the body passes over it, then swings through
    const S = f.vx * f.face > 0 ? 46 : 40, u = ((f.wk * .6 / S) % 1 + 1) % 1, foot = q => { q %= 1; if (q < .6) return [S / 2 - S * q / .6, 0]; const k = (q - .6) / .4; return [-S / 2 + S * ease(k), -Math.sin(k * Math.PI) * 11]; }, A = foot(u), B = foot(u + .5);
    p.ffx = 23 + A[0] * .8; p.ffy = A[1]; p.fnx = -21 + B[0] * .8; p.fny = B[1]; p.h += 1.5 + Math.sin(u * Math.PI * 4 + .6) * 3.4; p.x += Math.sin(u * Math.PI * 2) * 2.5; p.l += f.vx * f.face > 0 ? .08 : -.09; p.hfx += Math.sin(u * 6.28) * 5; p.hnx -= Math.sin(u * 6.28) * 6; p.hfy += Math.cos(u * 6.28) * 2.5; p.hny -= Math.cos(u * 6.28) * 3;
  }
  if (tick - (f.crT || -99) < 5 && t > 5) return lerpPose(f.crFrom, p, snap((tick - f.crT + 1) / 5));
  return lerpPose(f.from, p, snap(clamp(t / 5, 0, 1)));
}
const SPR = { x: .42, h: .42, l: .46, hd: .56, hfx: .5, hfy: .5, hnx: .5, hny: .5 };
export function follow(f, q) {
  const v = f.sv || (f.sv = {}), o = f.pose, m = f.mv, hard = G.freeze > 0 || G.demo || f.st === 'cine' || f.st === 'thrown' || (f.st === 'atk' && f.t >= m.s - 1 && f.t <= m.s + Math.min(m.a, 6)) || Math.abs(o.r - q.r) > 1.5;
  if (f.turn > 0 && !q.tw) { q = lerpPose(q, q, 0); q.tw = Math.PI * f.turn / 7; }
  if (hard) { for (const k in SPR) v[k] = 0; return q; }
  const n = lerpPose(q, q, 0); for (const k in SPR) { v[k] = ((v[k] || 0) + (q[k] - o[k]) * .82) * SPR[k]; n[k] = o[k] + v[k]; if (!Number.isFinite(n[k])) { v[k] = 0; n[k] = Number.isFinite(q[k]) ? q[k] : ST[k]; } } return n; // a bad number can never stick to a body
}

// ---------- match flow ----------
export function newMatch(me, level, demo, foe) {
  const others = Object.keys(CHARS).filter(k => k !== me), ids = [me, others.includes(foe) ? foe : demo ? others[0] : others[Math.random() * others.length | 0]]; G = { me: 0, level, demo, round: 0, cam: 160, hitstop: 0, shake: 0, white: 0, freeze: 0, time: 5940, phase: 'intro', pt: 0 };
  F = ids.map((id, i) => new Fighter(id, i)); nextRound();
}
function nextRound() {
  G.round++; F.forEach(f => { f.dead = 0; f.landed = 0; f.reset(); }); shots = []; parts = []; pops = []; G.cine = null; G.fin = null; G.al = null; G.roast = null; G.mach = null; G.time = 5940; G.phase = 'intro'; G.pt = 0; G.cam = 160; Snd.tempo(1);
  if (!G.demo) { banner('ROUND ' + G.round, '#fff3e4', 75, 0); Snd.play('gong'); Snd.say('Round, ' + (['one', 'two', 'three', 'four', 'five'][G.round - 1] || G.round) + '!', 1); }
}
function flow() {
  G.pt++;
  if (G.phase === 'intro' && G.round === 1) { if (G.pt === 6) quip(F[0], 'intro', 95); if (G.pt === 34) quip(F[1], 'intro', 100); }
  if (G.phase === 'intro' && G.pt === 112) { G.phase = 'fight'; banner('FIGHT!', '#ff7a3c', 45, 0); Snd.play('hitH'); Snd.say('Fight!', 1); }
  if (G.phase === 'fight') {
    if (G.level >= 0 && !G.cine && --G.time <= 0) { const [a, b] = F, d = a.hp / a.C.hp - b.hp / b.C.hp; G.phase = 'ko'; G.pt = 60; G.draw = Math.abs(d) < .002; G.timeWin = d >= 0 ? a : b; banner('TIME UP', '#ffd23f', 80, 0); }
    if (G.level < 0) for (const f of F) { if (f.comboT <= 0 && f.st === 'idle' && f.hp < f.C.hp && f.foe.combo === 0) { f.idleT = (f.idleT || 0) + 1; if (f.idleT > 70) { f.hp = Math.min(f.C.hp, f.hp + 14); f.red = f.hp; f.rageUsed = false; } } else f.idleT = 0; F[0].meter = Math.min(METER, F[0].meter + .4); }
    if (F.some(f => f.rage) && F.some(f => f.wins)) Snd.tempo(1.12);
  }
  if (G.phase === 'ko' && G.pt === 105) { const w = G.timeWin || F.find(f => !f.dead) || F[0]; if (w.ground && w.st !== 'cine') w.set('win'); w.vx = 0; w.wins++; if (G.draw) w.foe.wins++; const perf = w.hp >= w.C.hp; banner(G.draw ? 'DRAW' : perf ? 'PERFECT!' : w.L.name + ' WINS', w.C.col, 100, 0); { const nm = w.L.name[0] + w.L.name.slice(1).toLowerCase(); Snd.say(G.draw ? 'Draw!' : perf ? 'Perfect!' : nm + ' wins!', 1); } G.last = w; if (!G.draw) { G.line = quip(w, 'win', 125); if (w.foe.dead) quip(w.foe, 'lose', 125); } }
  if (G.phase === 'ko' && G.pt === 235) { G.timeWin = null; G.draw = 0; if (F.some(f => f.wins >= 2)) { G.phase = 'over'; hook.result(); } else nextRound(); }
}
export function update() {
  tick++; if (G.al && G.al.bub && !(G.freeze > 0) && --G.al.bub.l <= 0) G.al.bub = null; if (!(G.freeze > 0)) for (const f of F) if (f.bub && --f.bub.l <= 0) f.bub = null;
  if (G.fin && --G.fin.l <= 0) G.fin = null;
  if (G.freeze > 0) { if (--G.freeze === 0) G.freezeBy.from = G.freezeBy.pose; const u = FZ - G.freeze, f = G.freezeBy; if (u === 31) { if (f.mv && f.mv.kit) { f.L = LOOK.songkit; Snd.play('bell'); shards(f.x, FLOOR - 100, 1, '#ffffff', 14); shards(f.x, FLOOR - 100, -1, f.C.col, 14); ring(f.x, FLOOR - 100, '#ffffff'); } Snd.play('rage'); Snd.play('v' + f.C.v); G.shake = 6; G.white = 4; } if (u === 34 && f.id === 'james' && f.mv.sp === 3) { Snd.play('snap'); G.white = 6; parts.push({ k: 'star', x: f.x + f.face * 56, y: FLOOR - 136, l: 16, m: 16, r: 26, c: ['#ffffff', '#f0ffb0', '#c3dc5a'], a: .4 }); ring(f.x + f.face * 56, FLOOR - 136, '#c3dc5a'); } if (u > 31 && tick % 2 && !(f.id === 'james' && f.mv.sp === 3)) parts.push({ k: 'in', x: f.x + rnd(-150, 150), y: FLOOR - rnd(0, 230), tx: f.x, ty: FLOOR - f.y - 95, l: 14, m: 14, c: f.C.col }); if (f.id === 'clem' && f.mv.sp === 3 && tick % 3 === 0) for (const q of [-1, 1]) parts.push({ k: 'vp', x: f.x + q * 24, y: FLOOR - 160, vx: q * rnd(1.4, 3), vy: -rnd(.6, 1.6), g: 0, l: 22, m: 22, r: rnd(5, 10), dr: .95 }); if (u > 34 && f.id === 'ricky') flames(f.x + rnd(-30, 30), FLOOR, 2); if (G.shake > .5) G.shake *= .9; if (G.white > 0) G.white--; if (G.ban && --G.ban.l <= 0) G.ban = null; return; }
  if (G.demo) { G.phase = 'demo'; F.forEach(f => { f.dir = 5; step(f); }); return; }
  if (G.white > 0) G.white--; if (G.shake > .5) G.shake *= .86; else G.shake = 0;
  if (G.ban && --G.ban.l <= 0) G.ban = null; pops.forEach(p => p.l--); pops = pops.filter(p => p.l > 0);
  const me = F[G.me]; readInput(me);
  if (G.hitstop > 0) { G.hitstop--; if (me.tap) me.tap.t++; return; }
  if (G.phase === 'ko' && G.pt < 70 && tick % 3) return; // slow-motion knockout
  flow(); if (G.phase === 'over') { F.forEach(f => f.t++); return; }
  stepAl(); if (G.mach && !G.cine && ++G.mach.t > 0) { if ((G.mach.gone = (G.mach.gone || 0) + 1) > 30) G.mach = null; }
  if (G.cine) { cineStep(); for (const f of F) f.x = clamp(f.x, 20, STAGE_W - 20); } else think(F[1 - G.me]);
  F.forEach(step); stepShots(); separate(); stepRoast();
  const t = clamp((F[0].x + F[1].x) / 2 - W / 2, 0, STAGE_W - W); G.cam += (t - G.cam) * .2; G.cam = Math.round(G.cam * 2) / 2;
}

// what a helper or fighter has in hand right now
export const propAl = A => A.id === 'dan' || A.id === 'budhi' ? null : A.st === 'work' ? (A.bust ? 'busted' : 'laptop') : A.st === 'out' && A.t < 8 && A.bust ? 'busted' : null;
export function propOf(f) {
  if (f.id === 'song' || f.id === 'clem') return null; // his bike, panel and phone are drawn in front
  const m = f.mv, T = f.id === 'terry'; if (G.freeze > 0 && G.freezeBy === f && m && m.sp === 2) return T ? (FZ - G.freeze > 28 ? 'machine' : null) : 'phone';
  if (f.id === 'ricky' && m && m.sp === 3 && (G.freeze > 0 ? G.freezeBy === f && FZ - G.freeze > 28 : f.st === 'atk' && f.t < m.s + m.a)) return 'gun';
  if (T && m && m.sp === 3) { if (G.freeze > 0) return G.freezeBy === f && FZ - G.freeze > 28 ? 'banh' : null; if (f.st === 'atk') return f.t < m.vs - 6 ? 'banhBat' : f.t < m.vs + 26 && (f.t < m.vs || (f.t - m.vs) % 6 > 2) ? 'banh' : null; }
  if (f.st === 'atk' && m && m.spin) return f.t > 2 && f.t < m.s + m.a + 7 ? T ? 'watches' : 'pillows' : null;
  if (f.st === 'atk' && m) { if (m.sp === 2) return T ? (f.t < m.s + m.a + 14 ? 'machine' : null) : 'phone'; if (m.vape && f.t > 7) return f.t > 13 && f.t < m.s ? 'vapeOn' : 'vape'; }
  if (f.st === 'cine' && f.lead && G.cine) { const { k, t } = G.cine; if (k === 'cafe') return t < 58 ? 'machine' : t > 108 ? (t < 132 ? 'cup' : 'empty') : null; if (k === 'cheap') return t < 58 ? 'gun' : null; if (k === 'banh') return t < 72 ? 'banhBat' : t < 104 ? 'banhBig' : null; }
  return null;
}
export const takeParts = () => { const q = parts; parts = []; return q; };
export const ready = f => G.level < 0 && f.side === G.me ? f.trR ? 'rage' : f.meter >= METER ? 'super' : null : f.rage && !f.rageUsed ? 'rage' : f.meter >= METER ? 'super' : null; // what the Super button does right now. Training takes turns, so both can be tried
export const press = k => { const f = F[G.me]; if (f.st === 'dizzy') f.t += 7; f.tap = { k, t: tick }; };
export const pad = { x: 0, y: 0, guard: false, charge: false };
function readInput(f) {
  const hx = pad.charge; if (!hx) f.arm = 0; else if (!f.wasX) f.arm = ready(f) ? 0 : 1; f.wasX = hx; f.xT = hx && f.arm ? (f.xT || 0) + 1 : 0; f.chg = f.xT > 7; // a tap fires, a hold charges
  f.guard = pad.guard; const x = f.guard ? 0 : Math.sign(pad.x) * f.face, y = f.guard ? 0 : Math.sign(pad.y); feed(f, 5 + x - y * 3);
}
export const idle = () => { tick++; F.forEach(f => { f.t++; f.dir = 5; }); }; // the menu: they just stand there breathing
export const setSpot = (i, x, face) => { F[i].x = x; F[i].face = face; };
export { rouse, ease, snap };
