// Reads the fight every frame and puts the right thing in the right hand: held items, thrown things, bikes, the mower,
// the 4WD, wings, beams, big words. Also turns the fight's sparks and bits into 3D ones.
import * as T from 'three';
import * as E from 'fox/engine';
import { prop, chook } from 'fox/props';
const PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), wx = x => (x - 480) / 100, wy = y => (E.FLOOR - y) / 100, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export function makeGear(scene, fx) {
  // ---- a pool per prop. Ask for one each frame with put(); anything not asked for is hidden
  const pool = {}, make = { chook: n => chook(+n[5] || 0), tag: n => fx.tag(n.slice(4)), word: n => word(n.slice(5)) }, G3 = { shades: [] };
  const get = n => { const P = pool[n] || (pool[n] = { l: [], n: 0 }); if (P.n === P.l.length) { const k = n.split(/[:0-9]/)[0], o = (make[k] || prop)(n); o.rotation.order = 'YZX'; scene.add(o); P.l.push(o); } const o = P.l[P.n++]; o.visible = true; o.matrixAutoUpdate = true; return o; };
  const put = (n, x, y, z = 0, o = {}) => { const m = get(n), k = o.k ?? 1, a = -(o.a || 0), f = o.f || 1, ox = (o.ox || 0) * k, oy = (o.oy || 0) * k; m.position.set(x + (ox * Math.cos(a) - oy * Math.sin(a)) * f, y + ox * Math.sin(a) + oy * Math.cos(a), z); m.rotation.set(o.rx || 0, (f < 0 ? PI : 0) + (o.ry || 0), a); m.scale.setScalar(k); return m; }; // a: the 2D game's angle, clockwise when facing right
  const onFrame = (n, J, x, y, z, k = 1) => { const m = get(n), s = k; m.matrixAutoUpdate = false; m.matrix.set(J.x.x * s, J.y.x * s, J.z.x * s, J.o.x + J.x.x * x + J.y.x * y + J.z.x * z, J.x.y * s, J.y.y * s, J.z.y * s, J.o.y + J.x.y * x + J.y.y * y + J.z.y * z, J.x.z * s, J.y.z * s, J.z.z * s, J.o.z + J.x.z * x + J.y.z * y + J.z.z * z, 0, 0, 0, 1); m.matrixWorldNeedsUpdate = true; return m; };

  // ---- chunky lettering for flying insults
  const words = {}, FT = '100px Bungee, Impact, sans-serif';
  function word(key) { if (!words[key]) { const hot = key[0] === '1', s = key.slice(1), c = document.createElement('canvas'), g = c.getContext('2d'); g.font = FT; const w = g.measureText(s).width + 44; c.width = Math.min(1400, w); c.height = 150; const q = c.width / w; g.scale(q, q); bigWord(g, s, w / 2, 75 / q, 96, hot); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; words[key] = { m: new T.MeshBasicMaterial({ map: t, transparent: true, side: T.DoubleSide, toneMapped: false, depthWrite: false }), w: w / 100, h: 1.5 / q }; } const W = words[key], m = new T.Mesh(new T.PlaneGeometry(W.w, W.h), W.m); m.renderOrder = 6; return m; }

  // ---- beams: soft-edged tubes of light
  const beams = Array.from({ length: 6 }, () => { const m = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 18, 1, true), new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color() }, uA: { value: 1 }, uT: { value: 0 } }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying float vE, vY; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); vec3 n = normalize(normalMatrix * normal), a = normalize((modelViewMatrix * vec4(0., 1., 0., 0.)).xyz), v = normalize(p.xyz); v = normalize(v - a * dot(v, a)); vE = abs(dot(n, v)); vY = uv.y; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform vec3 uC; uniform float uA, uT; varying float vE, vY; void main(){ float e = clamp(vE, 0., 1.), k = e * e * (1.4 - .4 * e); k *= .86 + .14 * sin(vY * 46. - uT * 1.9); k *= smoothstep(0., .02, vY) * smoothstep(1., .985, vY); gl_FragColor = vec4(uC * k * uA, 1.);\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; m.renderOrder = 4; m.visible = false; scene.add(m); return m; }); let bn = 0; const up = V(0, 1, 0), d3 = V();
  const beam = (a, b, r, col, al) => { const m = beams[bn++]; if (!m) return; d3.set(b.x - a.x, b.y - a.y, b.z - a.z); const l = d3.length() || .01; m.visible = true; m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); m.quaternion.setFromUnitVectors(up, d3.multiplyScalar(1 / l)); m.scale.set(r, l, r); m.material.uniforms.uC.value.set(col); m.material.uniforms.uA.value = al; m.material.uniforms.uT.value = E.tick; };
  const spot = new T.Mesh(new T.RingGeometry(.86, 1, 40), new T.MeshBasicMaterial({ color: '#ff5a3c', transparent: true, depthWrite: false, toneMapped: false })); spot.rotation.x = -PI / 2; spot.position.y = .012; spot.renderOrder = 3; spot.visible = false; scene.add(spot);

  // ---- loose things in the air
  let fly = [], run = []; const toss = (n, p, o = {}) => fly.push({ n, x: wx(p.x), y: wy(p.y), z: rnd(-.05, .3), vx: p.vx / 100, vy: -p.vy / 100, vz: rnd(-.004, .012), g: (p.g || .3) / 100, l: p.l, a: p.rt || 0, r: p.rv || 0, k: 1, f: 1, ...o });
  const FILL = [['#9c4a2c', .16, .05], ['#e88a8a', .13, .02], ['#8fc070', .11, .025], ['#f28a2c', .15, .025], ['#5fb04a', .15, .015], ['#4f9a45', .1, .02], ['#e0b060', .12, .07]], BOOM = [['gold', '#ffc83a'], ['C', '#b48aff'], ['S', '#48e0a8'], ['J', '#e8b04a'], ['R', '#ff7a1e']], zz = () => rnd(.16, .4);
  G3.part = p => { // one of the 2D game's sparks, bits or puffs, as its 3D equal
    const x = wx(p.x), y = wy(p.y), vx = (p.vx || 0) / 100, vy = -(p.vy || 0) / 100, g = -(p.g || 0) / 100, l = p.l, c = p.c;
    switch (p.k) {
      case 'du': fx.dust(x, 1, rnd(-.1, .3), .05); break;
      case 'star': fx.put({ x, y, z: .36, k: 4, s: p.r * .02, gs: .02, l, c: c[0], rot: p.a, must: 1 }); fx.put({ x, y, z: .32, s: p.r * .036, l, c: c[2] || c[1], a: .7 }); break;
      case 'dot': fx.put({ x, y, z: zz(), vx, vy, g, s: p.r * .034, l, c, a: .95 }); break;
      case 'ring': fx.put({ x, y, z: .24, k: 3, s: .2, gs: .1, l: 18, c, a: .75 }); break;
      case 'sh': fx.put({ x, y, z: zz(), vx, vy, g, dr: .95, k: 1, s: .1 + p.r * .05, l: l + 3, c, aim: 1 }); break;
      case 'swirl': for (let i = 0; i < 7; i++) { const a = p.a + i * .36, R = p.r * .0095; fx.put({ x: x + Math.cos(a) * R, y: y + Math.sin(a) * .03, z: Math.sin(a) * R, vx: -Math.sin(a) * .05, vz: Math.cos(a) * .05, k: 1, s: R * .52, w: 1, l: 7 + i, c: i % 3 ? c : '#ffffff', a: .85, rot: 0 }); } break;
      case 'box': case 'plank': case 'fill': case 'feather': case 'junk': case 'bikebit': {
        if (p.k === 'bikebit' && p.n < 2) { toss('wheel', p, { z: rnd(0, .2) }); break; } const o = { x, y, z: rnd(-.2, .35), vx, vy, vz: rnd(-.02, .025), g: -g || .004, l: l + 26 };
        if (p.k === 'box') { const w = p.w / 100; Object.assign(o, { sx: w, sy: w * .8, sz: w * .9, c: c[1] }); } else if (p.k === 'plank') Object.assign(o, { sx: rnd(.35, .7), sy: .03, sz: .12, c: '#a87b4e' }); else if (p.k === 'fill') { const q = FILL[p.n] || FILL[0], s = p.s || 1; Object.assign(o, { sx: q[1] * s, sy: q[2] * s, sz: q[1] * .7 * s, c: q[0] }); } else if (p.k === 'feather') Object.assign(o, { sx: .1, sy: .008, sz: .035, c: '#fbf6ea', dr: .95, g: .0009 }); else if (p.k === 'junk') Object.assign(o, { sx: .12, sy: .03, sz: .05, c: FILL[(p.n || 0) % 7][0] }); else Object.assign(o, { sx: p.w / 70, sy: .04, sz: .04, c: p.n % 3 ? '#23262f' : '#c3cad8' }); fx.chunk(o); break; }
      case 'item': toss(p.it, p, { f: p.f || 1, a: 0, r: p.rv * (p.f || 1), z: .1 }); break; case 'can': toss('beer', p); break; case 'mic': toss('mic', p, { bounce: .4 }); break; case 'specs': toss('specs' + (Math.random() * 3 | 0), p, { ry: rnd(-1, 1), k: 1.2 }); break; case 'pball': toss('pball', p, { k: p.w || 1, bounce: .7 }); break; case 'card': toss('card' + p.n % 3, p, { ry: rnd(-1, 1) }); break; case 'tag': toss('tag:' + p.s, p, { z: rnd(.3, .5), k: .75 }); break;
      case 'cof': fx.put({ x, y, z: zz(), vx, vy, g, s: p.r * .034, k: 7, l, c, a: .95, add: 0 }); break;
      case 'bolt': { const R = p.r / 100; fx.put({ x: x + Math.cos(p.a) * R / 2, y: y - Math.sin(p.a) * R / 2, z: .34, k: 6, s: .3, w: R / .3, rot: -p.a, l: Math.min(9, l), c, a: .9 }); break; }
      case 'mote': fx.put({ x, y, z: rnd(-.3, .4), vx, vy, k: 1, rot: 1.57, aim: Math.abs(vx) > .01 ? 1 : 0, s: p.r * .05, l, c, a: .8 }); break;
      case 'vp': fx.put({ x, y, z: zz(), vx, vy, dr: p.dr || .98, k: 2, s: p.r * .042, gs: .008, l: l + 8, c: '#d9d6e2', a: .34, add: 0, rot: rnd(0, 6), rv: rnd(-.02, .02) }); break;
      case 'oring': fx.put({ x, y, z: .12, vx, vy, dr: p.dr, k: 3, s: p.r * .016, gs: p.r * .0007, w: .5, l, c: '#f2f0fa', a: .85, add: 0, must: 1 }); fx.put({ x, y, z: .1, vx, vy, dr: p.dr, k: 3, s: p.r * .019, gs: p.r * .0008, w: .5, l, c: '#b8b2cc', a: .5, add: 0 }); break;
      case 'guard': fx.guard(x, y, -p.f); break; case 'au': fx.put({ x, y, z: rnd(-.3, .05), vy, k: 5, s: p.r * .03, l, c: Math.random() < .5 ? '#ff5a1e' : '#ff8a2e', a: .5 }); break; case 'fl': fx.flames(x, y, 1, rnd(.05, .3), 1 + p.r * .05); break;
      case 'in': fx.put({ x, y, z: rnd(-.1, .3), vx: (wx(p.tx) - x) / 14, vy: (wy(p.ty) - y) / 14, k: 1, s: .3, l: 14, c, a: .7, aim: 1 }); break;
      case 'boom': { const q = BOOM.find(q => p[q[0]]); fx.boom(x, y, q ? q[1] : '#58b8ff', p.r / 52); if (p.R || p.r > 60) fx.smoke(x, y, 3, '#5a5560', 1 + p.r / 90); break; }
      case 'code': fx.put({ x, y, z: .4, vy, k: 1, s: .12, l, c: '#3ddc84', a: .9 }); break; case 'scorch': fx.put({ x, y: .04, z: rnd(-.1, .25), s: .3, l: 20, c: '#a457e8', a: .4 }); break;
      case 'spoke': fx.put({ x, y, z: .05, k: 3, s: p.r * .021, l: 8, c, a: .4 }); break; case 'chookrun': run.push({ x, d: p.d, t: 0 }); break;
    }
  };

  // ---- what a fighter or helper is holding
  const hand = (J, f, near) => { const h = J['fist' + ((f > 0) === near ? 'R' : 'L')]; return V(h.o.x + h.y.x * .075, h.o.y + h.y.y * .075, h.o.z + h.y.z * .075); }, mid = (a, b) => V((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), at = (n, p, o) => put(n, p.x, p.y, p.z, o);
  function held(k, J, f, pr) {
    const N = hand(J, f, true), R = hand(J, f, false), M = mid(N, R);
    if (k === 'pillows' || k === 'watches') { const n = k === 'pillows' ? 'pillow' : 'strapwatch'; for (const [h, s] of [[N, J['fist' + (f > 0 ? 'R' : 'L')]], [R, J['fist' + (f > 0 ? 'L' : 'R')]]]) onFrame(n, { o: h, x: s.y, y: s.z, z: s.x }, 0, 0, 0); return; }
    if (k === 'machine') at('machine', M, { f, a: pr, ox: .02, oy: -.06 }); else if (k === 'laptop' || k === 'busted') at(k, N, { f, a: pr, ox: .04 }); else if (k === 'cup' || k === 'empty') at(k, N, { f, a: pr, ox: .04, oy: .05, k: 1.15 }); else if (k === 'banh') at('banh', N, { f, a: pr - .5, k: .8, ox: .1 }); else if (k === 'banhBat') at('banh', N, { f, a: pr, k: 1.5, ox: .25 }); else if (k === 'banhBig') at('banh', M, { f, a: pr, k: 2.3, oy: .06 });
    else if (k === 'gun') at('gun', N, { f, a: pr, k: 1.25, oy: .02 }); else if (k === 'phone') at('smartphone', N, { f, a: .25, oy: .05 }); else if (k === 'vape' || k === 'vapeOn') at(k, N, { f, a: pr, oy: .05, ox: .03 });
  }
  const wings = (f, J, u) => { const w = E.tick * .3, C = J.chest, back = V(C.x.x, C.x.y, C.x.z), U = V(C.y.x, C.y.y, C.y.z), Z = V(C.z.x, C.z.y, C.z.z), g = get('wings'); g.matrixAutoUpdate = true; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(1);
    for (const p of g.w) { const fl = Math.sin(w) * .32 + .12, X = back.clone().multiplyScalar(-.62).addScaledVector(Z, p.s * .8).addScaledVector(U, fl).normalize(), Y = U.clone().addScaledVector(X, -U.dot(X)).normalize(), z = X.clone().cross(Y), s = 1.1 * u; p.matrixAutoUpdate = false; const o = V(C.o.x, C.o.y, C.o.z).addScaledVector(back, -.1).addScaledVector(U, .26).addScaledVector(Z, p.s * .07); p.matrix.set(X.x * s, Y.x * s, z.x * s, o.x, X.y * s, Y.y * s, z.y * s, o.y, X.z * s, Y.z * s, z.z * s, o.z, 0, 0, 0, 1); p.matrixWorldNeedsUpdate = true; }
    onFrame('horns', J.head, .035, G3.hornY, 0, u); onFrame('tail', J.pelvis, -.1, -.02, 0, u); }; G3.hornY = .1;

  G3.draw = () => {
    for (const k in pool) pool[k].n = 0; bn = 0; G3.shades.length = 0; spot.visible = false; const G = E.G, F = E.F, C = G.cine, T0 = E.tick;
    for (const f of F) {
      const J = f.J, m = f.mv, d = f.face, X = wx(f.x); if (!J) continue; const fz = G.freeze > 0 && G.freezeBy === f ? E.FZ - G.freeze : 0, atk = f.st === 'atk' && m, N = hand(J, d, true), R = hand(J, d, false), M = mid(N, R), pr = f.pose.pr, mine = C && C.a === f ? C.k : null;
      const k = E.propOf(f); if (k) held(k, J, d, pr);
      if (atk && m.item && !f.itemGone && f.t > 2 && f.t < m.s + m.a + 9) { const u = clamp((f.t - 2) / (m.s - 2), 0, 1), l = m.k.at(-1); at(m.item, E.LIMB[l] === 'wN' ? N : R, { f: d, k: .35 + .7 * u, a: l === 'chp' ? -1.2 * u + .5 * (1 - u) : 1.1 * (1 - u) - .12, ox: .04 }); }
      if (atk && m.ride && f.t < m.s + m.a + 6) { const b = put('bike', X + d * .04, 0, 0, { f: d, k: clamp(f.t / 10, .2, 1) * 1.3 }); b.spin.forEach(w => w.rotation.z = -f.t * .5); b.crank.rotation.z = -f.t * .42; }
      if (f.id === 'terry') {
        const on = f.L.id === 'devil' ? 1 : 0; f.dk = clamp((f.dk || 0) + (on ? .12 : -.2), 0, 1); if (f.dk > .02) wings(f, J, f.dk);
        if (atk && !(G.freeze > 0) && E.beams(f) && f.t < m.s + m.a + 5) { const fire = f.t >= m.s && f.t < m.s + m.a, w = fire ? clamp((f.t - m.s + 1) / 3, 0, 1) * clamp((m.s + m.a - f.t) / 4, 0, 1) : 0, gx = X + d * (m.laser ? E.stare(f) : E.laserX(f)) / 100; [J.eyeR, J.eyeL].forEach((e, i) => { const o = e.o, b = { x: gx + (m.laser ? 0 : (i ? .07 : -.07)), y: m.laser ? o.y : .02, z: o.z * .7 }; if (fire) { beam(o, b, .085 * w, '#8a34e8', 1); beam(o, b, .032 * w, '#f2dcff', 1); } }); }
      }
      if (f.id === 'song') {
        if (m && m.beam && (fz ? fz > 14 : atk && f.t < m.s + m.a + 10)) { const on = !fz && f.t >= m.s && f.t < m.s + m.a, p = V(M.x + d * .1, M.y, M.z * .5); at('panel', p, { k: 1.05, ry: d * 1.12 }); if (on) { const q = clamp((f.t - m.s) / 4, 0, 1) * clamp((m.s + m.a - f.t) / 6, 0, 1), e = V(p.x + d * 7.6, p.y, p.z), s = V(p.x + d * .08, p.y, p.z), h = (.36 + Math.sin(T0 * 1.1) * .04) * q; beam(s, e, h, '#ff9a1e', .85); beam(s, e, h * .6, '#ffe08a', .9); beam(s, e, h * .3, '#ffffff', 1); beam(V(p.x - d * 1.2, 5.4, -.6), p, .42 * q, '#ffd98a', .3); } }
        if ((m && m.kit && (fz ? fz > 40 : atk && f.t < m.s + m.a + 12)) || (mine === 'bike' && C.t < 110)) { if (mine && C.t > 82) at('bike', M, { f: d, a: -.12, oy: -.12, k: 1.05 }); else { const b = at('bike', N, { f: d, a: pr, ox: .4, oy: -.34, k: 1.05 }); b.spin.forEach(w => w.rotation.z = -T0 * .4); } }
        if (mine === 'bike' && C.fly) put('bike', wx(C.fly.x), C.fly.y / 100, 0, { f: d, a: C.fly.t * .32, oy: -.34, k: 1.05 });
      }
      if (f.id === 'clem') {
        if (atk && m.drone && f.t > 2) { const o = put('flydrone', M.x, M.y + .16, M.z, { f: d, a: -.08, k: 1.15 }); o.spin.forEach((w, i) => w.rotation.y = f.t * 1.3 + i); }
        if (atk && m.crab && f.t > 4 && f.t < m.s + m.a + 4) for (const [p, b] of [[N, 1], [R, .85]]) { const o = .2 + Math.abs(Math.sin(f.t * .52 + b)) * .5, g = at('crab', p, { f: d, k: b * 1.25, ox: .06 }); g.children[0].rotation.set(0, 0, o); g.children[1].rotation.set(PI, 0, o); }
        if (atk && m.lob === 'bin' && f.t < m.s) put('bin', X + d * .78, 0, 0, { f: d, k: clamp(f.t / 6, .2, 1) * 1.1 });
        const ro = mine === 'roast', hold = (m && m.roast && (fz ? fz > 26 : atk)) || (ro && !f.micGone); if (!ro && f.micGone && f.st !== 'win') f.micGone = 0; if (hold) at('mic', N, { f: d, a: ro && C.t > E.RF + 62 ? 1.57 : -.9, ox: -.03 });
        if (m && m.bat && (fz ? fz > 31 : atk && f.t < m.vs + 34)) at('paddle', N, { f: d, a: pr, k: 1.1, ox: .02 }); if (atk && m.serve) at('paddle', N, { f: d, a: pr, k: 1.1, ox: .02 });
        if (f.st === 'win' && f.t > 10) at('glass', R, { f: d, a: .12, oy: .12, k: 1.2 });
      }
    }
    // the helper
    const A = G.al; if (A && A.J) {
      const J = A.J, x = wx(A.x), d = A.face, k = E.propAl(A); if (k) held(k, J, d, A.pose.pr);
      if (A.st === 'in') { spot.visible = true; spot.position.x = wx(A.tx); spot.scale.setScalar(.58 - A.t / 15 * .22); spot.material.color.set(T0 % 6 < 3 ? '#ff5a3c' : '#ffd8c8'); G3.shades.push([x, .5 + A.t * .03, .5]); }
      if (A.id === 'dan' && A.st !== 'out' && !(A.turn > 0)) { const fall = A.st === 'in' || A.mode === 'draw', it = fall ? 'inverter' : A.sw[Math.min(A.k, A.sw.length - 1)].it; at(it, hand(J, d, true), { f: d, a: fall ? 0 : A.pose.pr * (it === 'inverter' ? .8 : 1), k: 1.05, ox: .04 }); if (A.st === 'in') put('conduit', x - d * .42, A.y / 100 + 1.5, 0, { f: d, a: -1.2 }); }
      if (A.id === 'budhi') { const bike = (X, D, s) => { const b = put('bike', X, 0, 0, { f: D, k: 1.3 }); b.spin.forEach(w => w.rotation.z = -A.spin * 3); b.crank.rotation.z = -s; }; if (A.bike) bike(wx(A.bx), A.dir, 0); if (A.st === 'ride' || A.st === 'away') bike(x + A.dir * .04, A.dir, A.spin * 1.4);
        if (A.mower && !(A.turn > 0)) { const q = A.st === 'hop' ? clamp((A.t - 13) / 7, .1, 1) : 1, j = A.st === 'hop' ? Math.max(0, 1 - (A.t - 13) / 8) * .6 : 0; put('mower', x + d * .8, j + (A.st === 'mow' ? Math.abs(Math.sin(T0 * 2.3)) * .012 : 0), 0, { f: d, k: 1.12 * q }); G3.shades.push([x + d * .8, .9, .5]); }
        if (A.st === 'beer' && A.t > 16 && !A.can) at('beer', hand(J, d, false), { f: d, a: -1.9 * clamp((A.t - 48) / 9, 0, 1), oy: .05, k: 1.15 }); }
    }
    if (G.mach) { const M = G.mach, x = wx(M.x), q = M.gone ? Math.max(.01, 1 - M.gone / 30) : 1; put('stand', x, 0, 0, { k: q }); put('machine', x, .29 * q, 0, { k: q }); if (M.t < 52) put(M.t > 34 ? 'cup' : 'empty', x, .29 + .15, .09, { k: .75 }); G3.shades.push([x, 1, .5]); }
    if (C && C.k === 'drop') { const D = C.a.face; for (const b of C.cards || []) put('card' + Math.abs(b.n) % 3, wx(b.x), b.y / 100, .05, { a: b.t * .8 * D, k: 1.1, ry: .4 }); if (C.car) { const c = C.car, r = c.r * D, x = wx(C.at + D * c.o), K = 1.22, g = put('car', x, c.y / 100, -.12, { k: K }); g.rotation.set(0, (D > 0 ? PI : 0) + c.tw * PI, 0); g.position.y += Math.abs(Math.sin(c.r)) * .6; g.rotation.z = c.r * (Math.cos(c.tw * PI) > 0 ? -1 : 1); g.spin.forEach(w => w.rotation.z = c.w); G3.shades.push([x, 2.6 * Math.max(.4, 1 - c.y / 420), .7], [x + .5, 1.6, .5 * Math.max(0, 1 - c.y / 200)], [x - .5, 1.6, .5 * Math.max(0, 1 - c.y / 200)]); } }
    if (C && C.k === 'cheap') { const D = C.d; if (C.t > 76 && C.t < 118) G3.shades.push([wx(D.x), .5 + (C.t - 76) / 42 * 1.4, .7]); (C.tags || []).forEach((q, n) => { if (!D.J) return; const P = D.J.pelvis.o, H = D.J._neck, u = (q.oy / 100 - P.y) / Math.max(.2, H.y - P.y); put('tag:' + q.txt, clamp(P.x + (H.x - P.x) * clamp(u, -.3, 1.3) + q.ox * .006, P.x - .7, P.x + .7), q.oy / 100, .34 + n * .03, { a: q.a, k: (q.t < 6 ? 2.6 - q.t * .27 : 1) * .62 }); }); if (C.pal != null) put('pallet', wx(D.x), C.pal / 100, 0, { ry: .25, a: Math.sin(C.t * .4) * .04, k: 1.12 }); }
    for (const s of E.shots) { // everything in flight
      const x = wx(s.x), y = s.y / 100, d = Math.sign(s.vx) || 1, id = s.own.id, k = s.S ? 1.9 : 1, z = .06; let o;
      if (s.it === 'word') { o = put('word:' + (s.n % 2 ? 0 : 1) + s.txt, x, y, .3, { a: Math.sin(s.t * 1.1) * .06 - .05 * d, k: clamp(s.t / 4, .2, 1) * (s.big ? .62 : s.last ? .42 : .3) }); }
      else if (s.it === 'chook') { o = put('chook0', x, y, z, { f: d, a: Math.sin(s.t * .22) * .3, oy: -.25, k: 1.25 }); o.anim(0, s.t, 0); }
      else if (s.it === 'bag') put('shotbag', x, y, z, { f: d, a: s.t * .16 }); else if (s.it === 'phone') put('shotphone', x, y, z, { f: d, a: s.t * .5 }); else if (s.lob === 'bin') put('bin', x, y, z, { f: d, a: s.t * .2, oy: -.25, k: 1.1 }); else if (s.lob === 'box') put('glassbox', x, y, z, { f: d, a: s.t * .12, ry: .3 }); else if (s.lob === 'bottle') put('aged21', x, y, z, { f: d, a: s.t * .34, ox: -.25, k: 1.1 }); else if (s.lob) put('bomb', x, y, z, { f: d, a: s.t * .16 });
      else if (s.vol === 'pickle') put('pball', x, y, z, { a: s.t * .5, k: 1.3 }); else if (s.vol === 'card') put('card' + s.n % 3, x, y, z, { f: d, a: s.t * .7, k: 1.15 }); else if (s.vol) put('banh', x, y, z, { f: d, a: s.t * .5, k: .9 });
      else if (id === 'james') put('shotcurry', x, y, z, { f: d, a: Math.sin(s.t * .3) * .35 - .1, rx: .5, k: k * 1.05 }); else if (id === 'song') put('shotbank', x, y, z, { f: d, a: Math.sin(s.t * .35) * .2, k: k * 1.1 }); else if (id === 'clem') put('shotclip', x, y, z, { f: d, a: s.t * .62, k: k * 1.05 }); else if (id === 'ricky') put('snag', x, y, z, { f: d, a: s.t * .3, rx: s.t * .1, k }); else put('watch', x, y, z, { f: d, a: s.t * .42, ry: Math.sin(s.t * .2) * .5, k: k * 1.1 });
    }
    for (const p of fly) put(p.n, p.x, p.y, p.z, { f: p.f, a: p.a, ry: p.ry, k: p.k * clamp(p.l / 10, .01, 1) }); for (const c of run) { const o = put('chook0', c.x, Math.abs(Math.sin(c.t * .45)) * .05, .25, { f: c.d, k: 1.1 }); o.anim(0, c.t, 0); }
    for (const k in pool) { const P = pool[k]; for (let i = P.n; i < P.l.length; i++) P.l[i].visible = false; } for (let i = bn; i < beams.length; i++) beams[i].visible = false;
  };

  // ---- once a tick: loose things move, and hands, eyes and shots give off light
  G3.step = () => {
    const G = E.G, t = E.tick; for (const p of fly) { p.l--; p.x += p.vx; p.y += p.vy; p.z += p.vz; p.vy -= p.g; p.a += p.r; if (p.y < .06 && p.vy < 0) { p.y = .06; p.vy *= -(p.bounce || .3); p.vx *= .6; p.r *= .5; } } fly = fly.filter(p => p.l > 0); for (const c of run) { c.t++; c.x += c.d * Math.min(.07, .015 + c.t * .0009); } run = run.filter(c => c.t < 150 && Math.abs(c.x) < 9); if (G.demo) return;
    for (const f of E.F) { const J = f.J, m = f.mv, d = f.face; if (!J) continue; const atk = f.st === 'atk' && m, X = wx(f.x), H = J.head.o;
      if (f.st === 'charge') { for (let i = 0; i < 3; i++) fx.put({ x: X + rnd(-.42, .42), y: rnd(0, 1.2), z: rnd(-.35, .1), vy: rnd(.03, .06), k: 5, s: rnd(.3, .6), gs: -.01, l: rnd(12, 22), c: i ? f.C.col : '#fff2d0', a: .5 }); if (t % 3 === 0) fx.put({ x: X, y: .06, z: 0, s: 1.6, l: 6, c: f.C.col, a: .3 }); }
      if (f.st === 'dizzy') for (let i = 0; i < 4; i++) { const a = t * .11 + i * 1.571; fx.put({ x: H.x + Math.cos(a) * .27, y: H.y + .24 + Math.sin(a) * .02, z: H.z + Math.sin(a) * .27, k: 4, s: .13, l: 2, c: '#ffd23f', a: 1, must: 1 }); }
      if (f.id === 'terry' && atk && E.electric(f) && f.t < m.s + m.a + 6 && !(G.freeze > 0)) { const h = m.low ? J['foot' + (d > 0 ? 'R' : 'L')].o : hand(J, d, E.LIMB[m.k.at(-1)] === 'wN'), on = f.t >= m.s - 2; fx.put({ x: h.x, y: h.y, z: h.z + .08, s: on ? .42 : .26, l: 2, c: '#58c8ff', a: .55 }); if (on && f.zl && t % 2) fx.zig(f.zl, { x: h.x, y: h.y, z: h.z + .06 }, t % 4 === 1 ? '#bfeeff' : '#58c8ff', 7); if (on && t % 3 === 0) { const a = rnd(0, 6.3); fx.zig(h, { x: h.x + Math.cos(a) * .24, y: h.y + Math.sin(a) * .24, z: h.z + .1 }, '#dff6ff', 4); } f.zl = { x: h.x, y: h.y, z: h.z + .06 }; } else f.zl = null;
      if (f.wave && t % 3 === 0) for (const n of [true, false]) { const h = hand(J, d, n), a = rnd(0, 6.3); fx.put({ x: h.x, y: h.y, z: h.z, s: .28, l: 3, c: '#58c8ff', a: .5 }); fx.zig(h, { x: h.x + Math.cos(a) * .2, y: h.y + Math.sin(a) * .2, z: h.z + .1 }, '#dff6ff', 4); }
      if (f.elec > 0 && f.st === 'hit' && !(G.freeze > 0) && t % 2) { const c = J.chest.o, L = [J.head.o, J.fistR.o, J.fistL.o, J.footR.o, J.footL.o], q = L[t % 5]; fx.zig({ x: c.x, y: c.y, z: c.z + .2 }, { x: q.x, y: q.y, z: q.z + .15 }, t % 4 === 1 ? '#ffffff' : '#8fe0ff', 5); }
      if (f.surge > 0 && !(G.freeze > 0)) { const u = f.surge / 40; for (let i = 0; i < 2; i++) { const h = ((1 - u) * 1.3 + i * .7) % 1.5, a = t * .5 + i * 3; fx.put({ x: X + Math.cos(a) * .38, y: h + .1, z: Math.sin(a) * .38, k: 1, s: .3, l: 7, c: '#8fe0ff', a: .8, rot: rnd(-.2, .2) }); } }
      if (f.id === 'terry' && atk && E.beams(f) && !(G.freeze > 0)) { const fire = f.t >= m.s && f.t < m.s + m.a, u = clamp(f.t / m.s, 0, 1); if (f.t < m.s + m.a + 5) for (const e of [J.eyeR.o, J.eyeL.o]) fx.put({ x: e.x, y: e.y, z: e.z, s: fire ? .3 : .22 * u, l: 2, c: '#c78aff', a: 1, must: 1 }); if (fire) { const gx = X + d * (m.laser ? E.stare(f) : E.laserX(f)) / 100, gy = m.laser ? H.y : .06; fx.put({ x: gx, y: gy, z: .1, s: .7, l: 3, c: '#a457e8', a: .8, must: 1 }); fx.put({ x: gx, y: gy, z: .12, k: 4, s: .4, l: 3, c: '#ffffff', rot: t }); if (t % 3 === 0) { const a = rnd(.3, 2.8); fx.zig({ x: gx, y: gy, z: .1 }, { x: gx + Math.cos(a) * .4, y: gy + Math.sin(a) * .4, z: .15 }, '#d9a4ff', 5); } } }
      if (G.freeze > 0 && G.freezeBy === f && E.FZ - G.freeze > 30 && t % 8 === 0) fx.put({ x: X, y: 1 + f.y / 100, z: -.1, k: 3, s: .4, gs: .13, l: 18, c: f.C.col, a: .55 });
    }
    if (!(G.hitstop > 0)) for (const s of E.shots) { const x = wx(s.x), y = s.y / 100, d = Math.sign(s.vx), id = s.own.id, S = s.S ? 1.9 : 1; if (s.it === 'word') continue;
      if (id === 'ricky' && !s.vol && !s.lob && !s.it) { fx.flames(x - d * .12, y, 3, 0, 1.5 * S); if (s.t % 3 === 0) fx.smoke(x - d * .35, y + .05, 1, '#3a3236', .6 * S); fx.put({ x, y, z: -.05, s: .95 * S, l: 3, c: '#ff7a1e', a: .4 }); }
      else { const c = s.lob === 'bomb' ? '#ff7a1e' : { terry: '#ffd96a', james: '#c3dc5a', song: '#ffd23f', clem: '#b48aff', ricky: '#ffb02e' }[id]; fx.put({ x, y, z: -.05, s: (s.lob ? .55 : .75) * S, l: 3, c, a: .26 }); if (s.t % 2 && !s.lob) fx.put({ x: x - d * rnd(.1, .3), y: y + rnd(-.1, .1), z: 0, k: 1, s: rnd(.2, .4), l: 9, c, a: .6 }); if (s.lob === 'bomb') fx.flames(x + .2, y + .24, 1, .05, .5); } }
  };
  G3.clear = () => { fly = []; run = []; }; G3.names = () => Object.keys(pool); G3.warm = l => { for (const k in l) { const P = pool[k] || (pool[k] = { l: [], n: 0 }); P.n = 0; for (let i = 0; i < l[k]; i++) get(k); P.n = 0; } };
  return G3;
}
// chunky raised lettering, shared with the full-screen insults
export function bigWord(g, s, x, y, z, hot) {
  g.save(); g.translate(x, y); g.font = `${z}px Bungee, Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const e = Math.max(3, z * .05); g.strokeStyle = '#150b1c'; g.lineWidth = z * .15; g.strokeText(s, e, e); g.strokeText(s, 0, 0); g.fillStyle = '#7d1a2e'; for (let i = 4; i > 0; i--) g.fillText(s, e * i / 4, e * i / 4);
  const q = g.createLinearGradient(0, -z * .42, 0, z * .42); (hot ? [[0, '#ffffff'], [.35, '#ffe27a'], [.7, '#ff8a1f'], [1, '#e8481f']] : [[0, '#ffffff'], [.55, '#ecdcff'], [1, '#c99aff']]).forEach(p => q.addColorStop(...p)); g.fillStyle = q; g.fillText(s, 0, 0); g.restore();
}
export function drawRoast(g, Q, dir, tick) { // Clem's rage art: words across the whole 1280 x 720 picture
  if (Q.dark > .02) { g.globalAlpha = Q.dark * .42; g.fillStyle = '#12061f'; g.fillRect(-400, -400, 2080, 1520); g.globalAlpha = Q.dark * .3; g.fillStyle = '#c99aff'; for (let i = 0; i < 12; i++) { const y = (i * 137.3) % 720, x = ((tick * (26 + i % 4 * 8) + i * 331) % 1900) - 400; g.fillRect(dir > 0 ? x : 1280 - x - 300, y, 180 + i % 3 * 90, 3 + i % 3 * 2); } g.globalAlpha = 1; }
  for (const w of Q.words) { const u = clamp(w.t / 5, 0, 1), k = u * u, o = clamp((w.t - 17) / 6, 0, 1), m = w.n % 3; let x = 640, y = 385, z = 1; if (m === 0) x -= dir * 1300 * (1 - k); else if (m === 1) z = 3.4 - 2.4 * k; else y -= 760 * (1 - k); if (w.t > 5 && w.t < 11) { z *= 1 + .07 * (11 - w.t) / 6; x += Math.sin(w.t * 2.6) * 9; } x += dir * 1500 * o * o; g.save(); g.translate(x, y); g.rotate((w.n % 2 ? .055 : -.055) * dir); g.scale(z, z); g.globalAlpha = m === 1 ? .25 + .75 * k : 1; w.s.forEach((v, q) => bigWord(g, v, 0, (q - (w.s.length - 1) / 2) * w.z * .98, w.z, w.n % 2 === 0)); g.restore(); }
  if (Q.fin) { const sh = Q.fin.t > 34 ? (Q.fin.t - 34) * .35 : 0; Q.fin.lines.forEach((q, n) => { const t = Q.fin.t - q.at; if (t <= 0) return; const k = clamp(t / 5, 0, 1) ** 2, z = 3.2 - 2.2 * k + (t > 5 && t < 12 ? .06 * (12 - t) / 7 : 0) + sh * .004; g.save(); g.translate(640 + Math.sin(tick * 2.9 + n) * sh, q.y + Math.cos(tick * 2.3 + n * 2) * sh); g.scale(z, z); g.globalAlpha = .2 + .8 * k; bigWord(g, q.s, 0, 0, q.z, 1); g.restore(); }); }
  for (const b of Q.bits) { const k = .45 + .55 * b.l / 62; g.save(); g.translate(b.x, b.y); g.rotate(b.rt); g.scale(k, k); g.globalAlpha = Math.min(1, b.l / 18); bigWord(g, b.ch, 0, 0, b.z, 1); g.restore(); }
}
