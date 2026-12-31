// Fox Fighters 3D: puts the rules, the fighters, the shed, the camera, the sound and the controls together
import * as T from 'three';
import { PO } from 'fox/poses';
import { Match, CHARS, LIMB, FZ, ROUND, posed, follow } from 'fox/rules';
import { loadFighter, Body } from 'fox/fighter3d';
import { buildShed } from 'fox/stage';
import { makeEffects } from 'fox/effects';
const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a), ease = t => t * t * (3 - 2 * t);
const V = window.V3 || '1', Q = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wx = x => (x - 480) / 100, body = document.body;
const opt = { pick: 'ricky', level: 1, gfx: 'auto', tier: 0 }; try { const s = JSON.parse(localStorage.getItem('ff3d') || '{}'); if (CHARS[s.pick]) opt.pick = s.pick; if ([-1, 0, 1, 2].includes(s.level)) opt.level = s.level; if (['auto', 'high', 'low'].includes(s.gfx)) opt.gfx = s.gfx; if (s.tier >= 0 && s.tier < 4) opt.tier = s.tier; if (s.music === false) Snd.opt.music = false; if (s.sfx === false) Snd.opt.sfx = false; } catch (e) {}
const save = () => { try { localStorage.setItem('ff3d', JSON.stringify({ ...opt, music: Snd.opt.music, sfx: Snd.opt.sfx })); } catch (e) {} };

// ---------- picture ----------
const canvas = $('#screen'); let renderer;
try { renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('#load').textContent = 'This phone or browser has 3D graphics switched off, so the game can\'t start.'; throw e; }
renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.22; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.setClearColor('#0d0b12');
const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 40), key = new T.DirectionalLight('#fff4e8', 2.1), rim = new T.DirectionalLight('#cfe2ff', 1.15);
key.castShadow = true; Object.assign(key.shadow.camera, { left: -3.4, right: 3.4, top: 3.2, bottom: -2.4, near: .5, far: 14 }); key.shadow.normalBias = .018; key.shadow.bias = -.0006; key.shadow.radius = 2.2; scene.add(key, key.target, rim, rim.target);
const catcher = new T.Mesh(new T.PlaneGeometry(13, 8), new T.ShadowMaterial({ opacity: .42 })); catcher.rotation.x = -Math.PI / 2; catcher.position.y = .003; catcher.receiveShadow = true; catcher.renderOrder = 1; scene.add(catcher);
const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(.45, 'rgba(0,0,0,.5)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
const blobs = Array.from({ length: 6 }, () => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: .5, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 2; scene.add(m); return m; });
// four steps from best to lightest. On Auto the game steps down by itself whenever the phone can't hold its pace
const TIERS = [{ px: 2, max: 2.3e6, ref: .5, sh: 1024, fx: 1 }, { px: 1.4, max: 1.3e6, ref: .36, sh: 1024, fx: .8 }, { px: 1, max: .8e6, ref: 0, sh: 512, fx: .6 }, { px: .75, max: .45e6, ref: 0, sh: 0, fx: .45 }];
let tier = 0, W = 1, H = 1, portrait = false, stage, fx, bodies = {}, loaded = false;
function resize() {
  const w = innerWidth, h = innerHeight, D = TIERS[tier]; portrait = h > w * 1.05; const playing = body.classList.contains('playing'), ch = portrait && playing && touch ? Math.round(Math.min(h * .6, w * 1.12)) : h; W = w; H = ch;
  const pr = Math.min(devicePixelRatio || 1, D.px, Math.sqrt(D.max / (w * ch))); renderer.setPixelRatio(pr); renderer.setSize(w, ch); body.style.setProperty('--ch', ch + 'px'); cam.aspect = w / ch; cam.updateProjectionMatrix();
  if (stage) stage.setPlanar(D.ref > 0, Math.round(w * pr * D.ref), Math.round(ch * pr * D.ref));
}
function setTier(n) { tier = clamp(n, 0, 3); const D = TIERS[tier]; if (key.shadow.mapSize.x !== D.sh) { if (D.sh) { key.shadow.mapSize.set(D.sh, D.sh); if (key.shadow.map) { key.shadow.map.dispose(); key.shadow.map = null; } } } key.castShadow = D.sh > 0; catcher.visible = D.sh > 0; if (fx) fx.scale = D.fx; resize(); }

// ---------- sound: every event in the fight has its 2D noise ----------
const S = n => Snd.play(n), buzz = n => { if (touch && navigator.vibrate) try { navigator.vibrate(n); } catch (e) {} };
const SAY = {
  ricky: { intro: ['Morning boys!', "I'm ready either way haha", "Hell yeh... I'm too old to fight"], hit: ['So goot aye', 'Deow deow!', 'Easy peezy', 'Yerrrp', 'Wtfrack... powerful as'], hurt: ['Wtfrack!', 'Holy moly', 'Omgoot', 'Not today', 'Holy fudge!'], win: ['Toodarloot!', 'Bonus win, ding ding ding', 'So easy', 'Hahaha so goot'] },
  terry: { intro: ['Sup boys', "I'll smash u Ricky", "Where's Ricky?", "It's not a fight"], hit: ['Moit!', 'So goot man', 'Super easy', 'Rekt hahahaha', 'Smashed it all'], hurt: ['Fmlizzle', 'Stop it dude', 'Hurts so bad', 'Awwwww', 'Lies'], win: ['Smashed Ricky', 'This bloke aye', 'I smashed it', "It's rekt now"] }
}, said = {}; let quipAt = -999;
function quip(f, kind, l = 100, force = true) { if (!force && G.tick - quipAt < 300) return; quipAt = G.tick; const A = SAY[f.id][kind].filter(q => q !== said[f.id + kind] && (f.foe.id === 'ricky' || !/ricky/i.test(q))); const t = A[Math.random() * A.length | 0]; said[f.id + kind] = t; f.bub = { t, l }; return t; }

// ---------- the match ----------
let G = null, demo = true, paused = false, shake = 0, kick = 0, white = 0, look = null, bannerT = 0, touch = matchMedia('(pointer:coarse)').matches; const meshes = {}, prev = new T.Vector3(), tags = [];
const on = (k, e) => {
  if (demo) return; const f = e.f, dir = e.dir || 1;
  switch (k) {
    case 'round': fx.clear(); { banner('Round ' + e.n, 75); S('gong'); Snd.say('Round, ' + (['one', 'two', 'three', 'four', 'five'][e.n - 1] || e.n) + '!', 1); } break;
    case 'fight': banner('Fight!', 45, 'hot'); S('hitH'); Snd.say('Fight!', 1); break;
    case 'swing': S(e.lv === 2 ? 'whiffH' : 'whiffL'); break;
    case 'special': S('v' + f.C.v); if (f.side === G.me) pop(f, f.C.fire); break;
    case 'fire': S(f.id === 'ricky' ? 'fire' : 'whiffH'); { const x = wx(f.x + f.face * 60); if (f.id === 'ricky') { fx.boom(x, 1.06, '#ff8a2b', .5); fx.flames(x, 1.06, 10, .2, 1.3); } else { fx.boom(x, 1.1, '#ffd96a', .45); } } break;
    case 'jump': S('jump'); fx.dust(wx(f.x), 5); break; case 'land': S('land'); fx.dust(wx(f.x), 6); break; case 'fall': S('fall'); fx.dust(wx(f.x), 10); shake = Math.max(shake, .05); break; case 'rush': fx.dust(wx(f.x), 9); break;
    case 'block': S('block'); fx.guard(wx(e.d.x) + e.d.face * .3, e.y / 100, dir); break;
    case 'hit': { S(['hitL', 'hitM', 'hitH'][e.lv]); if (e.lv || Math.random() < .4) S('o' + e.d.C.v); fx.spark(wx(e.x), e.y / 100, dir, e.lv, e.counter ? '#ff5a3c' : e.a.C.col); shake = Math.max(shake, [.012, .035, .075][e.lv]); kick = Math.max(kick, [0, .03, .07][e.lv] + (e.counter ? .04 : 0)); if (e.d.side === G.me || e.lv === 2) buzz(e.d.side === G.me ? 18 + e.lv * 14 : 14); if (e.counter) pop(e.a, 'Counter'); if (e.lv === 2 && e.d.ground) fx.dust(wx(e.d.x), 6); if (!G.cine && (e.lv === 2 || e.a.combo > 2) && Math.random() < .35) { const w = Math.random() < .5; quip(w ? e.a : e.d, w ? 'hit' : 'hurt', 80, false); }; break; }
    case 'burst': { const s = e.s, x = wx(s.x), y = s.y / 100; if (s.id === 'ricky') { fx.boom(x, y, '#ff7a1e', 1); fx.flames(x, y, 16, .2, 1.7); fx.smoke(x, y, 5); } else { S('clang'); fx.boom(x, y, '#ffd23f', .85); for (let i = 0; i < 12; i++) fx.put({ x, y, z: .3, vx: rnd(-.07, .07), vy: rnd(-.02, .09), g: -.004, k: 4, s: rnd(.05, .12), l: rnd(20, 36), c: i % 2 ? '#ffe48a' : '#e0ad3c', rv: .2 }); } break; }
    case 'rageready': S('rage'); shake = .06; kick = .06; pop(f, 'Rage!'); fx.boom(wx(f.x), .95 + f.y / 100, '#ff4a1e', 1); break;
    case 'ragestart': S('V' + f.C.v); S('charge'); S('rage'); banner(f.C.rage, 74, 'art'); f.bub = { t: 'So cheap!', l: 40, shout: 1 }; break;
    case 'rageflare': S('rage'); S('v' + f.C.v); shake = .05; white = .22; fx.boom(wx(f.x), 1.1, '#ff6a1e', 1.3); fx.flames(wx(f.x), .2, 18, 0, 2); break;
    case 'cine': S('V' + e.a.C.v); break;
    case 'deal': S('kaching'); pop(e.a, e.txt + ' off!', 34); { const m = fx.tag(e.txt); scene.add(m); tags.push({ m, n: tags.length, t: 0 }); } break;
    case 'clearance': S('rise'); pop(e.a, 'Clearance!'); break; case 'beep': S('beeps'); break; case 'drop': S('drop'); break;
    case 'crash': S('crash'); S('V' + e.a.C.v); { const x = wx(e.d.x); fx.boom(x, 1, '#ffb02e', 2); fx.debris(x, .7); fx.dust(x, 26); fx.smoke(x, .5, 10, '#8d8479', 1.8); shake = .17; kick = .12; white = .35; tags.forEach(t => { t.fly = [rnd(-.05, .05), rnd(.04, .1), rnd(0, .06), rnd(-.2, .2)]; }); e.a.bub = { t: 'Real dirt cheap!', l: 95, shout: 1 }; } buzz(60); break;
    case 'ko': S('ko'); S('d' + e.d.C.v); banner('K.O.', 120, 'ko'); shake = .12; white = .4; buzz(80); { const g0 = G; setTimeout(() => { if (G === g0 && G.phase === 'ko') Snd.say('K, O!', 1); }, 1150); } break;
    case 'timeup': banner('Time up', 80); break;
    case 'won': banner(e.draw ? 'Draw' : e.perfect ? 'Perfect!' : e.w.C.name + ' wins', 100); Snd.say(e.draw ? 'Draw!' : e.perfect ? 'Perfect!' : e.w.C.name + ' wins!', 1); if (!e.draw) G.line = quip(e.w, 'win', 125); break;
    case 'over': { const won = e.w.side === G.me; $('#over h2').textContent = e.w.C.name + ' wins!'; $('#over q').textContent = G.line || ''; $('#over p').textContent = won ? `You took it ${e.w.wins} rounds to ${e.w.foe.wins}.` : 'The CPU took this one. Settle the score?'; Snd.tempo(1); show('over'); } break;
  }
};
const bodyOf = f => meshes[f.id][G.F[0].id === G.F[1].id ? f.side : 0];
function newMatch(me, level, isDemo) {
  demo = isDemo; for (const k in meshes) meshes[k].forEach(b => b.mesh.visible = false); tags.splice(0).forEach(t => scene.remove(t.m)); fx.clear(); G = null; const foe = me === 'ricky' ? 'terry' : 'ricky'; const m = new Match(me, foe, level, on); G = m; m.F.forEach(f => { const b = bodyOf(f); b.mesh.visible = true; b.px = null; f.arc = 0; }); look = null; shake = kick = white = 0; hud(true); if (!demo) { quipT = [6, 40]; }
}
let quipT = [];

function animate() { // bodies, trails, props for this frame
  for (const f of G.F) {
    const b = bodyOf(f), hold = G.hitstop > 0 && f.st === 'hit' && f.t > 2; if (!paused && !hold) follow(f, posed(f)); let p = f.pose; if (f.turn > 0 && !p.tw) p = { ...p, tw: Math.PI * f.turn / 7 };
    const jit = G.hitstop > 0 && ['hit', 'cine', 'kd'].includes(f.st) && !f.lead ? (G.hitstop % 2 ? .012 : -.012) : 0, close = G.freeze > 0 && G.freezeBy === f;
    const J = f.J = b.pose(p, f.face, wx(f.x) + jit, f.y / 100, { look: close ? .25 : f.st === 'win' ? .5 : 0, spread: f.st === 'win' ? .25 : 0, gaze: f.st === 'win' ? .05 : undefined, gazeY: close ? 0 : undefined });
    b.U.uFlash.value = f.flash > 3 ? .07 : f.flash > 0 ? .03 : 0; b.U.uAuraK.value = f.C.S.rage && f.rage && !f.dead && !demo ? .22 + .12 * Math.sin(G.tick * .22) : 0;
    const near = f.face > 0 ? 'R' : 'L', far = f.face > 0 ? 'L' : 'R', m = f.mv, k = m && m.k[m.k.length - 1], limb = k && LIMB[k], hot = m && f.st === 'atk' && m.box && !m.dash && f.t >= m.s - 3 && f.t <= m.s + Math.min(m.a, 5);
    if (!paused) { if (hot) { const fr = limb ? J['fist' + (limb === 'wN' ? near : far)] : J['foot' + near], ax = limb ? fr.y : fr.x; fx.trail(f.side, { x: fr.o.x + ax.x * .1, y: fr.o.y + ax.y * .1, z: fr.o.z + ax.z * .1 }, .1 + (m.lv || 0) * .07, new T.Color(f.C.col).lerp(new T.Color('#fff'), .45)); } else fx.trail(f.side, null); if (f.C.S.rage && f.rage && !f.dead && !demo && G.tick % 2 === 0) fx.aura(wx(f.x), f.y / 100, '#ff5a1e'); if (m && m.dash && f.t >= m.s && f.t < m.s + m.a && !f.touched) fx.flames(wx(f.x), .4 + rnd(0, .9), 3, -.1, 1.6); if (close && FZ - G.freeze > 31 && G.tick % 2) fx.flames(wx(f.x) + rnd(-.4, .4), .1, 2, -.1, 1.4); }
    const B = blobs.slice(f.side * 3, f.side * 3 + 3), pts = [J.footR.o, J.footL.o, J.pelvis.o]; B.forEach((q, i) => { const o = pts[i], h = Math.max(0, i < 2 ? o.y - .09 : o.y - .5), r = i < 2 ? .4 + h * .3 : 1.1 + h * .4; q.position.set(o.x, .005 + i * .0006, o.z); q.scale.set(r, r * (i < 2 ? .8 : .62), 1); q.material.opacity = (i < 2 ? .62 : tier > 2 ? .55 : .32) * Math.max(0, 1 - h * .75); });
    const g = fx.guns[f.side], u = G.cine && f.lead ? G.cine.t < 58 : m && m.cine && f.st === 'atk' && f.t < m.s + m.a ? !close || FZ - G.freeze > 28 : false; g.visible = u; if (u) { const h = J['fist' + near], z = new T.Vector3(h.y.y * h.x.z - h.y.z * h.x.y, h.y.z * h.x.x - h.y.x * h.x.z, h.y.x * h.x.y - h.y.y * h.x.x); g.matrix.set(h.y.x, h.x.x, z.x, h.o.x + h.y.x * .09 + h.x.x * .05, h.y.y, h.x.y, z.y, h.o.y + h.y.y * .09 + h.x.y * .05, h.y.z, h.x.z, z.z, h.o.z + h.y.z * .09 + h.x.z * .05, 0, 0, 0, 1); }
  }
  for (const s of [0, 1]) { const shot = G.shots.find(q => q.own.side === s), id = G.F[s].id, [sn, wa] = fx.shotMeshes[s]; sn.visible = wa.visible = false; if (shot) { const m = id === 'ricky' ? sn : wa, x = wx(shot.x), y = shot.y / 100, d = Math.sign(shot.vx); m.visible = true; m.position.set(x, y, .06); if (id === 'ricky') m.rotation.set(shot.t * .1, 0, -shot.t * .3 * d); else m.rotation.set(0, Math.sin(shot.t * .2) * .5, -shot.t * .42 * d); if (!paused && G.hitstop <= 0) { if (id === 'ricky') { fx.flames(x - d * .12, y, 3, 0, 1.5); if (shot.t % 3 === 0) fx.smoke(x - d * .35, y + .05, 1, '#3a3236', .6); fx.put({ x, y, z: -.05, s: .95, l: 3, c: '#ff7a1e', a: .4 }); } else { fx.put({ x, y, z: -.05, s: .85, l: 3, c: '#ffd96a', a: .32 }); if (shot.t % 2) fx.put({ x: x - d * rnd(.1, .3), y: y + rnd(-.12, .12), vx: -d * .01, k: 4, s: rnd(.06, .15), l: 14, c: '#ffe9a0', rot: rnd(0, 3) }); } } } }
  // price tags stick to the victim, then scatter when the pallet lands
  const c = G.cine; fx.crate.visible = !!(c && c.pal != null); if (fx.crate.visible) { fx.crate.position.set(wx(c.d.x), c.pal / 100, 0); fx.crate.rotation.set(0, .25, Math.sin(c.t * .4) * .04); }
  for (const t of tags) { t.t++; if (!t.fly && c && c.tags[t.n]) { const g = c.tags[t.n], k = Math.min(1, t.t / 6), s = mix(1.7, .68, ease(k)); t.m.position.set(wx(c.d.x + g.ox * 1.15), g.y / 100, .34 + t.n * .03 + (1 - k) * .5); t.m.rotation.set(0, clamp(cam.position.x - t.m.position.x, -2, 2) * .3, g.a); t.m.scale.setScalar(s); } else { if (!t.fly) t.fly = [rnd(-.03, .03), .05, .02, .1]; const v = t.fly; if (!paused) { t.m.position.x += v[0]; t.m.position.y += v[1]; t.m.position.z += v[2]; v[1] -= .004; t.m.rotation.z += v[3]; } if (t.m.position.y < -.4) { scene.remove(t.m); t.dead = 1; } } } for (let i = tags.length; i--;) if (tags[i].dead) tags.splice(i, 1);
}

// ---------- camera ----------
const sph = (c, r, a, h) => [c + Math.sin(a) * r, h, Math.cos(a) * r];
function lens() { // where the camera wants to be: position, target, field of view, how eagerly it moves
  const [a, b] = G.F, xa = wx(a.x), xb = wx(b.x), mid = (xa + xb) / 2, sep = Math.abs(xa - xb), tall = W < H * 1.15, fov = tall ? 46 : 32, th = Math.tan(fov * Math.PI / 360), top = Math.max(a.y, b.y) / 100;
  if (demo) { const t = performance.now() / 1000, an = calm ? .2 : Math.sin(t * .16) * .55, sx = !gate && !portrait ? .95 : 0; return { p: sph(0, tall ? 5.6 : 4.5, an, 1.35), t: [-sx * Math.cos(an), tall ? .55 : .98, sx * Math.sin(an)], f: tall ? 46 : 33, e: .05 }; }
  const need = Math.max(tall ? 2.9 : touch ? 5.6 : 4.6, sep + (tall ? 1.3 : touch ? 3.3 : 2.3)), dist = clamp(need / 2 / (th * W / H), tall ? 4.2 : 4.3, 9.4), base = { p: [mid * .94, 1.32 + dist * .035 + top * .22, dist], t: [mid, (tall ? .98 : 1.04) + top * .3, 0], f: fov, e: .14 };
  if (calm) return base;
  if (G.freeze > 0) { const f = G.freezeBy, x = wx(f.x), d = f.face, u = FZ - G.freeze; if (u < 31) { const h = f.J ? f.J.head.o : { x, y: 1.6, z: 0 }; return { p: [h.x + d * (1.15 - u * .006), h.y - .05, h.z + 1.0], t: [h.x, h.y - .02, h.z], f: tall ? 34 : 25, e: u < 2 ? 1 : .2 }; } return { p: [x + d * (2.1 - (u - 31) * .012), .5, 2.1 + (u - 31) * .012], t: [x + d * .1, 1.18, 0], f: tall ? 48 : 38, e: u < 33 ? .7 : .2 }; }
  if (G.cine) { const { a: A, d: D, t } = G.cine, x = wx(A.x), y = wx(D.x), m = (x + y) / 2, d = A.face, R = tall ? 3.9 : 2.95;
    if (t < 64) return { p: sph(m, R, d * mix(-1.05, .95, ease(t / 64)), mix(1.7, .95, t / 64)), t: [m, 1.12, 0], f: tall ? 46 : 36, e: t < 2 ? .5 : .24 }; // the big swing round the pair
    if (t < 78) return { p: [y + d * 1.0, .45, 2.5], t: [m, 1.35, 0], f: 40, e: .3 }; if (t < 95) return { p: [x + d * .55, 1.0, 2.35], t: [x - d * .12, 1.3, 0], f: tall ? 42 : 34, e: .3 };
    if (t < 118) return { p: [y + d * .9, .3, 3.1], t: [y, mix(2.3, 1.2, (t - 95) / 23), 0], f: tall ? 56 : 48, e: t < 97 ? .8 : .25 }; if (t < 148) return { p: [m - d * .5, 1.2, tall ? 4.6 : 4.9], t: [m, 1.15, 0], f: tall ? 52 : 40, e: .3 }; return base; }
  if (G.phase === 'ko' && G.pt < 60 && G.time > 0) { const D = G.F.find(f => f.dead); if (D) { const x = mix(wx(D.x), mid, .4); return { p: [x + D.face * .7, .85, tall ? 4.4 : 3.9], t: [x, .85 + D.y / 260, 0], f: fov, e: .1 }; } }
  if (G.phase === 'ko' && G.pt >= 105 && G.winner && !G.draw) { const x = wx(G.winner.x); return { p: [x + G.winner.face * .8, 1.25, tall ? 4 : 3.1], t: [x, 1.15, 0], f: fov, e: .06 }; }
  if (G.phase === 'intro' && G.round === 1 && G.pt < 70) { const k = ease(G.pt / 70); return { p: [mix(-3.2, base.p[0], k), mix(.7, base.p[1], k), mix(3.4, base.p[2], k)], t: base.t, f: fov, e: G.pt < 2 ? 1 : .3 }; }
  return base;
}
function moveCam() {
  const L = lens(); if (!look) look = { p: [...L.p], t: [...L.t], f: L.f }; const e = paused ? 0 : L.e; for (let i = 0; i < 3; i++) { look.p[i] += (L.p[i] - look.p[i]) * e; look.t[i] += (L.t[i] - look.t[i]) * e; } look.f += (L.f - look.f) * e; look.p[1] = clamp(look.p[1], .22, 4.3); look.p[0] = clamp(look.p[0], -5.8, 5.8);
  const sk = calm ? shake * .25 : shake, k = calm ? 0 : kick; cam.position.set(look.p[0] + rnd(-sk, sk), look.p[1] + rnd(-sk, sk) * .7, look.p[2]); cam.position.lerp(prev.set(...look.t), k); cam.lookAt(...look.t); cam.fov = look.f; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const cx = clamp(look.t[0], -3, 3); key.position.set(cx + 1.4, 5.6, 3.7); key.target.position.set(cx, .4, 0); rim.position.set(cx - 1.5, 3.4, -4); rim.target.position.set(cx, 1, 0); stage.U.uDim.value += ((G.freeze > 0 || G.cine ? .38 : 1) - stage.U.uDim.value) * .12;
}

// ---------- heads-up display ----------
const HU = [0, 1].map(i => { const r = $('#hud' + i), q = s => r.querySelector(s); return { r, hp: q('.hp'), red: q('.red'), name: q('.nm'), pips: [...r.querySelectorAll('.pip')], face: q('canvas'), combo: q('.combo'), pop: q('.pop'), rg: q('.rg'), c: {} }; }), clock = $('#clock'), bub = [$('#bub0'), $('#bub1')], flash = $('#flash');
const put = (o, k, v, f) => { if (o[k] !== v) { o[k] = v; f(v); } }, v3 = new T.Vector3(), pops = [0, 0];
function pop(f, t, l = 60) { HU[f.side].pop.textContent = t; HU[f.side].pop.style.color = f.C.col; HU[f.side].pop.classList.remove('in'); void HU[f.side].pop.offsetWidth; HU[f.side].pop.classList.add('in'); pops[f.side] = l; }
function banner(t, l, k = '') { const b = $('#banner'); b.textContent = t; b.className = ''; b.style.fontSize = `min(${{ ko: portrait ? '26vw' : '26vh', art: portrait ? '9vw' : '8.5vh' }[k] || (portrait ? '13vw' : '13vh')}, ${(88 / t.length / .98).toFixed(1)}vw)`; void b.offsetWidth; b.className = 'in ' + k; bannerT = l; }
function hud(reset) {
  if (reset) { HU.forEach((u, i) => { const f = G.F[i]; u.c = {}; u.name.innerHTML = f.C.name + (i === G.me ? '' : `<i>${G.level < 0 ? 'Dummy' : 'CPU'}</i>`); const g = u.face.getContext('2d'); if (faces[f.id]) { g.clearRect(0, 0, 160, 160); g.drawImage(faces[f.id], 0, 0, 160, 160); } u.face.style.background = f.C.bg; u.pop.classList.remove('in'); u.combo.textContent = ''; }); $('#banner').className = ''; bub.forEach(b => b.hidden = true); clock.c = {}; return; }
  G.F.forEach((f, i) => { const u = HU[i], c = u.c, rg = !!f.C.S.rage && f.rage && !f.dead; put(c, 'h', (f.hp / f.C.hp).toFixed(3), v => u.hp.style.transform = `scaleX(${v})`); put(c, 'r', (f.red / f.C.hp).toFixed(3), v => u.red.style.transform = `scaleX(${v})`); put(c, 'w', f.wins, v => u.pips.forEach((p, k) => p.classList.toggle('on', k < v))); put(c, 'g', rg, v => u.r.classList.toggle('rage', v)); put(c, 'ready', f.canRage && G.phase === 'fight', v => u.rg.hidden = !v || f.side !== G.me); put(c, 'co', f.combo > 1 && f.comboT > 0 ? f.combo + '|' + f.comboDmg : '', v => { const [n, d] = v.split('|'); u.combo.innerHTML = v ? `${n} hits<small>${d} damage</small>` : ''; }); if (pops[i] > 0 && --pops[i] === 0) u.pop.classList.remove('in');
    const b = bub[i], q = f.bub; if (q && !paused && --q.l <= 0) f.bub = null; if (f.bub && f.J) { const h = f.J.head.o; v3.set(h.x, h.y + .36, h.z).project(cam); const x = clamp((v3.x + 1) / 2 * W, 90, W - 90), y = clamp((1 - v3.y) / 2 * H, 134 + i * 34, H - 60); b.hidden = false; put(b, 'tx', f.bub.t, v => b.firstChild.textContent = v); b.classList.toggle('shout', !!f.bub.shout); b.style.transform = `translate(${x.toFixed(0)}px,${y.toFixed(0)}px) translate(-50%,-100%)`; } else if (!b.hidden) b.hidden = true; });
  put(clock.c, 't', G.level < 0 ? '--' : String(Math.ceil(G.time / 60)).padStart(2, '0'), v => clock.textContent = v); if (bannerT > 0 && --bannerT === 0) $('#banner').className = ''; put(flash.c || (flash.c = {}), 'o', (calm ? white * .3 : white).toFixed(2), v => flash.style.opacity = v);
  const me = G.F[G.me]; put(body.st || (body.st = {}), 'cr', me.canRage, v => body.classList.toggle('canrage', v)); put(body.st, 'cut', G.freeze > 0 || !!G.cine, v => body.classList.toggle('cut', v)); put(body.st, 'no', !me.C.S.rage, v => body.classList.toggle('norage', v));
}
const faces = {};
function portraits() { // photograph each fighter's head once for the health bars and the menu
  const was = [renderer.getPixelRatio(), ...renderer.getSize(new T.Vector2())]; renderer.setPixelRatio(1); renderer.setSize(320, 320, false); const c2 = new T.PerspectiveCamera(20, 1, .1, 20); for (const o of scene.children) { o.wasV = o.visible; o.visible = !!o.isLight; } renderer.setClearAlpha(0); key.position.set(1.6, 4, 3.4); key.target.position.set(0, 1.5, 0); rim.position.set(-2, 3, -2); scene.updateMatrixWorld();
  for (const id in meshes) { const b = meshes[id][0]; b.t = 40; for (let i = 0; i < 40; i++) { b.t = 40; b.pose({ ...PO.st, h: 80, l: 0, f: 4 }, 1, 0, 0, { gaze: 0 }); } b.mesh.visible = true; const h = b.J.head.o; c2.position.set(h.x + 1.35, h.y - .02, 1.05); c2.lookAt(h.x + .02, h.y - .01, 0); renderer.render(scene, c2); const c = document.createElement('canvas'); c.width = c.height = 320; c.getContext('2d').drawImage(canvas, 0, 0); faces[id] = c; b.mesh.visible = false; const k = $(`.card[data-id=${id}] canvas`); k.getContext('2d').drawImage(c, 0, 0, k.width, k.height); }
  for (const o of scene.children) o.visible = o.wasV; renderer.setClearAlpha(1); renderer.setPixelRatio(was[0]); renderer.setSize(was[1], was[2], false);
}

// ---------- controls ----------
const held = {}, stick = { x: 0, y: 0 }, MAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', KeyJ: 'P', KeyK: 'K', KeyL: 'S', KeyI: 'B', KeyO: 'X', Space: 'X' }, playing = () => G && !demo && G.phase !== 'over';
const press = k => { if (playing() && !paused) G.press(k); };
addEventListener('keydown', e => { const m = MAP[e.code]; if ((e.code === 'Escape' || e.code === 'KeyP') && playing()) { pause(!paused); e.preventDefault(); return; } if (!m || !playing() || paused) return; e.preventDefault(); if (e.repeat) return; if (/[lrudB]/.test(m)) held[m] = 1; if (/[PKSX]/.test(m)) press(m); }); addEventListener('keyup', e => { const m = MAP[e.code]; if (m) held[m] = 0; });
const padWas = {};
function input() {
  let x = (held.r ? 1 : 0) - (held.l ? 1 : 0) + stick.x, y = (held.d ? 1 : 0) - (held.u ? 1 : 0) + stick.y, gd = held.B || guardOn; const gp = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null;
  if (gp) { const b = i => gp.buttons[i] && gp.buttons[i].pressed; x += (b(15) ? 1 : 0) - (b(14) ? 1 : 0) + (Math.abs(gp.axes[0]) > .45 ? Math.sign(gp.axes[0]) : 0); y += (b(13) ? 1 : 0) - (b(12) ? 1 : 0) + (Math.abs(gp.axes[1]) > .45 ? Math.sign(gp.axes[1]) : 0);['K', 'S', 'P', 'X'].forEach((k, i) => { if (b(i) && !padWas[i]) press(k); padWas[i] = b(i); }); gd = gd || b(5) || b(7); }
  return { x: Math.sign(x), y: Math.sign(y), guard: gd };
}
// the stick appears wherever the left thumb lands and trails it if it slides away
const zone = $('#zone'), pad = $('#pad'), nub = $('#nub'); let padId = null, cx = 0, cy = 0, guardOn = false;
const place = () => { const r = zone.getBoundingClientRect(); pad.style.left = cx - r.left - pad.offsetWidth / 2 + 'px'; pad.style.top = cy - r.top - pad.offsetHeight / 2 + 'px'; pad.style.bottom = 'auto'; };
const padMove = e => { let dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy); const R = pad.offsetWidth / 2, far = R * .95; if (d > far) { cx += dx * (1 - far / d); cy += dy * (1 - far / d); dx *= far / d; dy *= far / d; d = far; place(); } if (d < Math.max(11, R * .22)) stick.x = stick.y = 0; else { const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4; stick.x = Math.round(Math.cos(a)); stick.y = Math.round(Math.sin(a)); } nub.style.transform = `translate(${dx * .7}px,${dy * .7}px)`; };
const padEnd = e => { if (e && e.pointerId !== padId) return; padId = null; stick.x = stick.y = 0; nub.style.transform = pad.style.left = pad.style.top = pad.style.bottom = ''; pad.classList.remove('on'); };
zone.addEventListener('pointerdown', e => { e.preventDefault(); if (padId !== null) return; padId = e.pointerId; try { zone.setPointerCapture(padId); } catch (x) {} cx = e.clientX; cy = e.clientY; place(); pad.classList.add('on'); padMove(e); }); zone.addEventListener('pointermove', e => { if (e.pointerId === padId) padMove(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(n, padEnd);
// the button nearest the thumb wins, so near misses count
const pads = $('#btns'), fingers = new Map(), nearest = e => { let best = null, bd = 1e9; for (const b of pads.children) { if (!b.offsetParent) continue; const r = b.getBoundingClientRect(), dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right), dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom), d = Math.hypot(dx, dy) + Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) * .01; if (d < bd) { bd = d; best = b; } } return bd < 34 ? best : null; };
const sync = () => { const on = new Set(fingers.values()); guardOn = false; for (const b of pads.children) { b.classList.toggle('on', on.has(b)); if (on.has(b) && b.dataset.t === 'B') guardOn = true; } }, hitBtn = b => { if (b && b.dataset.t !== 'B') press(b.dataset.t); };
pads.addEventListener('pointerdown', e => { e.preventDefault(); try { pads.setPointerCapture(e.pointerId); } catch (x) {} const b = nearest(e); fingers.set(e.pointerId, b); hitBtn(b); sync(); }); pads.addEventListener('pointermove', e => { if (!fingers.has(e.pointerId)) return; const b = nearest(e); if (b && b !== fingers.get(e.pointerId)) { fingers.set(e.pointerId, b); hitBtn(b); sync(); } }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pads.addEventListener(n, e => { fingers.delete(e.pointerId); sync(); });
const letGo = () => { for (const k in held) held[k] = 0; padEnd(); fingers.clear(); sync(); };
for (const n of ['touchstart', 'touchmove']) $('#touch').addEventListener(n, e => e.preventDefault(), { passive: false }); for (const n of ['gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault()); document.addEventListener('contextmenu', e => { if (e.target.closest('#touch')) e.preventDefault(); });

// ---------- screens ----------
let gate = true;
function show(id) { for (const s of ['menu', 'pause', 'over']) $('#' + s).hidden = s !== id; body.classList.toggle('playing', !id); body.classList.toggle('inmenu', id === 'menu'); resize(); }
function menu() { $$('.card').forEach(b => { const me = b.dataset.id === opt.pick; b.setAttribute('aria-pressed', me); b.querySelector('i').textContent = me ? 'You' : 'CPU'; }); $$('#levels button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.l === opt.level)); $$('[data-snd]').forEach(b => { const k = b.dataset.snd; b.textContent = (k === 'music' ? 'Music ' : 'Sound ') + (Snd.opt[k] ? 'on' : 'off'); b.setAttribute('aria-pressed', Snd.opt[k]); }); $$('[data-gfx]').forEach(b => b.textContent = 'Graphics: ' + opt.gfx); const c = CHARS[opt.pick]; $('#tip').textContent = opt.level < 0 ? (c.rage ? `Practice on a dummy that never hits back. ${c.rage} is always ready.` : 'Practice on a dummy that never hits back.') : c.rage ? `Special: ${c.fire}. Rage art when you're nearly beaten: ${c.rage}.` : `Special: ${c.fire}. Terry's rage art comes after this test.`; }
const goBig = () => { const d = document.documentElement; if (touch && d.requestFullscreen && !document.fullscreenElement) d.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {}); };
function begin() { goBig(); letGo(); Snd.init(); S('begin'); save(); paused = false; Snd.tempo(1); newMatch(opt.pick, opt.level, false); show(null); Snd.music(true, true); slow = -90; }
function home() { paused = false; newMatch(opt.pick, 1, true); show('menu'); menu(); Snd.music('menu', true); }
function pause(v) { if (v === paused || !playing()) return; paused = v; letGo(); show(v ? 'pause' : null); Snd.music(!v); if (v) { try { speechSynthesis.cancel(); } catch (e) {} moves(); } else Snd.init(); slow = -30; }
function moves() { const c = CHARS[opt.pick], k = touch ? { P: 'Punch', K: 'Kick', S: 'Special', X: 'Rage', B: 'Block' } : { P: 'J', K: 'K', S: 'L', X: 'O or Space', B: 'I' }; $('#moves').innerHTML = [[c.fire, k.S], ...(c.rage ? [[`${c.rage} (${G.level < 0 ? 'always ready in Training' : 'once a round, at low health'})`, k.X]] : []), ['Combo', `${k.P}, ${k.P}, ${k.P}, ${k.S}`], ['Launcher', `↓ + ${k.P}`], ['Sweep', `↓ + ${k.K}`], ['Block', `Hold ${k.B}, or hold back`], ['Dash', 'Forward twice, or back twice'], ['Get up', `↑, ${k.P}, ${k.K}, or roll with ← →`]].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join(''); }
function enter() { if (!gate || !loaded) return; gate = false; body.classList.remove('gate'); $('#start').hidden = true; Snd.init(); Snd.music('menu'); }
$('#start').addEventListener('click', enter); addEventListener('keydown', e => { if (gate) { enter(); e.preventDefault(); } });
$$('.card').forEach(b => b.addEventListener('click', () => { opt.pick = b.dataset.id; Snd.init(); S('move'); S('v' + CHARS[opt.pick].v); save(); newMatch(opt.pick, 1, true); menu(); })); $$('#levels button').forEach(b => b.addEventListener('click', () => { opt.level = +b.dataset.l; Snd.init(); S('move'); save(); menu(); }));
$$('[data-snd]').forEach(b => b.addEventListener('click', () => { Snd.init(); Snd.set(b.dataset.snd, !Snd.opt[b.dataset.snd]); save(); menu(); })); $$('[data-gfx]').forEach(b => b.addEventListener('click', () => { opt.gfx = { auto: 'high', high: 'low', low: 'auto' }[opt.gfx]; opt.tier = 0; setTier(opt.gfx === 'low' ? 2 : 0); slow = -60; save(); menu(); }));
$('#go').addEventListener('click', begin); $('#again').addEventListener('click', begin); $('#resume').addEventListener('click', () => pause(false)); $('#pausebtn').addEventListener('click', () => pause(true)); $$('.home').forEach(b => b.addEventListener('click', home));
$('#full').addEventListener('click', () => { const d = document; try { (d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen()).catch(() => {}); } catch (e) {} }); if (!document.documentElement.requestFullscreen) $('#full').hidden = true;
addEventListener('blur', () => pause(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); }); addEventListener('resize', resize); addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !touch) { touch = true; body.classList.add('touch'); resize(); } }); body.classList.toggle('touch', touch);
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); pause(true); }); 

// ---------- every frame ----------
let last = 0, acc = 0, slow = -120, sum = 0, cnt = 0, fps = 60, over = 0;
function step() {
  if (demo) { G.tick++; G.F.forEach(f => { f.t++; f.x = f.side ? 555 : 405; f.face = f.side ? -1 : 1; }); }
  else { G.step(input()); if (G.phase === 'intro' && G.round === 1) { if (G.pt === quipT[0]) quip(G.F[0], 'intro', 95); if (G.pt === quipT[1]) quip(G.F[1], 'intro', 95); } if (G.phase === 'fight' && G.F.some(f => f.rage) && G.F.some(f => f.wins)) Snd.tempo(1.12); }
  if (!(G.hitstop > 6)) fx.step(); shake = shake > .002 ? shake * .86 : 0; kick *= .84; white = white > .02 ? white * .84 : 0;
}
function draw(dry) { animate(); moveCam(); if (!demo) hud(); if (dry === 1) return; fx.draw(); stage.telly(G.tick); stage.mirror(scene, cam, [catcher, ...blobs]); renderer.render(scene, cam); }
function frame(now) {
  requestAnimationFrame(frame); const raw = now - last || 0; let dt = Math.min(60, raw), n = 0; last = now; for (const hz of [16.667, 8.333, 11.111, 33.333]) if (Math.abs(dt - hz) < hz * .15) { dt = hz; break; }
  if (!paused || demo) { acc += dt; while (acc >= 16.2 && n < 3) { step(); acc -= 16.667; n++; } if (n === 3) acc = 0; } else n = paused === true ? (paused = 1, 1) : 0; if (!n) return; draw();
  // pace check: about a second of frames, averaged. Too slow means one step down in quality
  if (raw > 1500 || document.hidden) { sum = cnt = 0; return; } slow += raw > 60 ? 8 : 1; if (slow < 0) return; sum += Math.min(raw, 250); if (++cnt >= 50 || (sum > 2200 && cnt > 7)) { const av = sum / cnt; fps = 1000 / av; sum = cnt = 0; if (opt.gfx === 'auto' && av > 19.6 && tier < 3 && !Q.has('q')) { if (++over > 1 || av > 26) { over = 0; setTier(tier + 1); opt.tier = tier; save(); slow = -40; } } else over = 0; if (Q.has('fps')) $('#fps').textContent = `${fps.toFixed(0)} fps, quality ${4 - tier} of 4, ${W}x${H} at ${renderer.getPixelRatio().toFixed(2)}, ${(renderer.info.render.triangles / 1000).toFixed(0)}k`; }
}
(async () => {
  try {
    const u = f => `models/${f}.bin?v=${V}`, [r, t] = await Promise.all([loadFighter(u('ricky')), loadFighter(u('terry')), document.fonts ? Promise.race([document.fonts.load('40px Bungee'), new Promise(r => setTimeout(r, 1500))]).catch(() => {}) : 0]);
    for (const [id, m] of [['ricky', r], ['terry', t]]) meshes[id] = [new Body(m)]; for (const k in meshes) meshes[k].forEach(b => { b.mesh.visible = false; scene.add(b.mesh); });
    stage = await buildShed(u('shed'), renderer); scene.environment = stage.env; scene.environmentIntensity = .85; portraits(); scene.add(stage.group); fx = makeEffects(scene); fx.guns = [0, 1].map(() => { const g = fx.gun(); g.matrixAutoUpdate = false; g.visible = false; scene.add(g); return g; }); fx.shotMeshes = [0, 1].map(() => [fx.snag(), fx.watch()].map(m => { m.visible = false; m.traverse(o => o.castShadow = true); scene.add(m); return m; })); fx.crate = fx.pallet(); fx.crate.visible = false; scene.add(fx.crate);
    setTier(Q.has('q') ? +Q.get('q') : opt.gfx === 'low' ? 2 : opt.gfx === 'high' ? 0 : opt.tier); home(); if (renderer.compileAsync) { const vis = []; scene.traverse(o => { if (!o.visible) { vis.push(o); o.visible = true; } }); renderer.compile(scene, cam); vis.forEach(o => o.visible = false); }
    loaded = true; $('#load').hidden = true; $('#start').hidden = false; last = performance.now(); requestAnimationFrame(frame);
  } catch (e) { console.error(e); $('#load').textContent = 'The game didn\'t load properly. Check your connection and refresh the page.'; }
})();
window.__ff3 = { cam, get G() { return G; }, get tier() { return tier; }, get fps() { return fps; }, setTier, step, draw, enter, begin, opt, renderer, hold(v) { paused = v; }, get loaded() { return loaded; } };
