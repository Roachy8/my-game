// Plays hundreds of CPU fights with every pairing and checks nothing breaks. Run: node test-rules.mjs [fights per pairing]
import { registerHooks } from 'node:module';
import { readFileSync } from 'fs';
registerHooks({ resolve: (s, c, n) => s.startsWith('fox/') ? { url: new URL(`../${s.slice(4)}.js`, import.meta.url).href, shortCircuit: true } : n(s, c) });
const { Match, CHARS, posed, follow } = await import('../rules.js'), { solve } = await import('../rig.js');
const dims = id => { const b = readFileSync(new URL(`../models/${id}.bin`, import.meta.url)), h = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0))); return { ...h.dims, frames: h.frames, bones: h.bones }; }, D = Object.fromEntries(Object.keys(CHARS).map(i => [i, dims(i)]));
const N = +process.argv[2] || 12, seen = {}, count = {}; let bad = 0, fights = 0, steps = 0, longest = 0; const fail = (...a) => { if (bad++ < 12) console.log('FAIL', ...a); };
for (const a of Object.keys(CHARS)) for (const b of Object.keys(CHARS)) for (const lv of [0, 1, 2]) for (let n = 0; n < N; n++) {
  let over = null, rageHp = null; const m = new Match(a, b, lv, (k, d) => { count[k] = (count[k] || 0) + 1; if (k === 'over') over = d.w; if (k === 'cine') rageHp = { hp: d.d.hp, all: d.a.rgAll }; if (k === 'crash' && rageHp) rageHp.end = 1; }); fights++; let t = 0;
  for (; t < 60 * 60 * 9 && !over; t++) {
    const me = m.F[0]; m.think(me); const want = me.want, dir = me.dir; if (want) me.keep = want; // a second CPU holds the player's controls
    m.step({ x: ((dir - 1) % 3 - 1) * me.face, y: -((dir - 1) / 3 | 0) + 1, guard: false }); if (me.st === 'down' && !me.dead && me.t > 20) m.press(['P', 'K', 'S'][t % 3]);
    for (const f of m.F) { seen[f.st] = (seen[f.st] || 0) + 1; if (![f.x, f.y, f.vx, f.vy, f.hp].every(Number.isFinite)) fail(a, b, 'bad number', f.st); if (f.x < 30 || f.x > 930) fail('left the stage', f.x); if (f.hp < 0) fail('health', f.hp);
      if (t % 3 === 0) { follow(f, posed(f)); const J = solve(f.pose, D[f.id], f.face, (f.x - 480) / 100, f.y / 100); let low = 9; for (const k of D[f.id].bones) { const q = J[k]; for (const v of [q.o, q.x, q.y, q.z]) if (![v.x, v.y, v.z].every(Number.isFinite)) fail(f.id, f.st, k, 'bone is not a number'); for (const v of [q.x, q.y, q.z]) if (Math.abs(Math.hypot(v.x, v.y, v.z) - 1) > .02) fail(f.id, f.st, k, 'bone stretched', Math.hypot(v.x, v.y, v.z)); if (/fore|shin/.test(k)) { const p = J[(k[0] === 'f' ? 'arm' : 'thigh') + k.at(-1)]; const l = Math.hypot(q.o.x - p.o.x, q.o.y - p.o.y, q.o.z - p.o.z), w = k[0] === 'f' ? D[f.id].up : D[f.id].th; if (Math.abs(l - w) > .02) fail(f.id, f.st, k, 'limb length', l, w); } low = Math.min(low, q.o.y); } if (low < -.25) fail(f.id, f.st, 'through the floor', low.toFixed(2)); } }
  }
  if (!over) fail(a, b, lv, 'never finished', m.phase); longest = Math.max(longest, t); steps += t;
}
console.log(`${fights} fights, ${steps} steps, longest ${(longest / 60).toFixed(0)}s, problems: ${bad}`); console.log('states', Object.keys(seen).join(' ')); console.log('events', JSON.stringify(count)); process.exit(bad ? 1 : 0);
