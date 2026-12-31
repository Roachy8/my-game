// Allan's Shed: baked light from the LED battens, a glossy epoxy floor with live reflections, and the telly
import * as T from 'three';
function foilTexture() { // crinkled silver insulation, drawn once
  const c = document.createElement('canvas'), S = c.width = c.height = 512, g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, S, S); let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 2600; i++) { const x = r() * S, y = r() * S, a = r() * 6.3, l = 4 + r() * 26, w = 2 + r() * 9, v = r(); g.fillStyle = v > .5 ? `rgba(255,255,255,${.05 + r() * .16})` : `rgba(0,0,0,${.04 + r() * .13})`; for (const [ox, oy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); g.lineTo(x + ox + Math.cos(a + 1.2) * w, y + oy + Math.sin(a + 1.2) * w); g.fill(); } }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.NoColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return t;
}
function floorTexture() { // faint flecks and scuffs in the epoxy
  const c = document.createElement('canvas'), S = c.width = c.height = 256, g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, S, S); let s = 9; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 1500; i++) { g.fillStyle = r() > .5 ? `rgba(255,255,255,${r() * .2})` : `rgba(0,0,0,${r() * .2})`; g.fillRect(r() * S, r() * S, 1 + r() * 1.5, 1 + r() * 1.5); } g.strokeStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 14; i++) { const x = r() * S, y = r() * S; g.beginPath(); g.arc(x, y, 20 + r() * 60, r() * 6, r() * 6 + .6); g.stroke(); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.NoColorSpace; return t;
}
async function load(url) {
  const buf = await (await fetch(url)).arrayBuffer(), n = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); let o = 4 + n; const v = H.v, take = (A, c) => { const a = new A(buf, o, c); o += a.byteLength + 3 & ~3; return a; };
  const P = take(Uint16Array, v * 3), N = take(Int8Array, v * 4), C = take(Uint8Array, v * 4), I = take(v > 65535 ? Uint32Array : Uint16Array, H.i), pos = new Float32Array(v * 3); for (let i = 0; i < v * 3; i++) pos[i] = H.lo[i % 3] + P[i] / 65535 * H.span;
  return { H, geo: (a, b) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('aCol', new T.BufferAttribute(C, 4, true)); g.setIndex(new T.BufferAttribute(I.subarray(a, b), 1)); g.boundingSphere = new T.Sphere(new T.Vector3(0, 2, 2), 12); return g; } };
}
export async function buildShed(url, renderer) {
  const { H, geo } = await load(url);
  const grp = new T.Group(), foil = foilTexture(), U = { tFoil: { value: foil }, uGlow: { value: 1.6 }, uDim: { value: 1 } };
  const walls = new T.Mesh(geo(0, H.wallEnd), new T.ShaderMaterial({ uniforms: U, vertexShader: `attribute vec4 aCol; varying vec3 vC, vW, vN; varying float vM; void main(){ vC = aCol.rgb * aCol.rgb * 4.; vM = aCol.a * 4.25; vW = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform sampler2D tFoil; uniform float uGlow, uDim; varying vec3 vC, vW, vN; varying float vM; void main(){ vec3 c = vC; if (vM > 2.5) c = vec3(.96, 1., 1.06) * uGlow; else { c *= uDim; if (vM > .5 && vM < 1.5) { vec3 a = abs(vN); vec2 uv = a.x > .7 ? vW.zy : a.y > .7 ? vW.xz : vW.xy; float t = texture2D(tFoil, uv * .42).r * .65 + texture2D(tFoil, uv * 1.3 + .3).r * .35; float s = abs(fract(uv.x / 1.26) - .5); c *= .42 + 1.16 * t + pow(max(0., t - .56) * 3.4, 2.) * .55; c *= 1. - .28 * smoothstep(.486, .5, s); } else if (vM > 1.5) c *= .92 + .3 * max(0., vN.y); }
      gl_FragColor = vec4(c, 1.);
#include <tonemapping_fragment>


#include <colorspace_fragment>

    }` })); walls.frustumCulled = false; walls.matrixAutoUpdate = false; grp.add(walls);

  // a low-cost reflection for slower phones: one picture of the room, looked up as if from inside the box
  const cubeRT = new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), cube = new T.CubeCamera(.05, 40, cubeRT); cube.position.set(0, 1, 1.4);
  const refl = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 0 }), FU = { tRef: { value: refl.texture }, tCube: { value: cubeRT.texture }, tFleck: { value: floorTexture() }, uMat: { value: new T.Matrix4() }, uPx: { value: new T.Vector2(1, 1) }, uDim: U.uDim, uEye: { value: new T.Vector3() } };
  const floorMat = planar => new T.ShaderMaterial({ defines: planar ? { PLANAR: 1 } : {}, uniforms: FU, vertexShader: `attribute vec4 aCol; varying vec3 vC, vW; varying vec4 vR; uniform mat4 uMat; void main(){ vC = aCol.rgb * aCol.rgb * 4.; vW = position; vR = uMat * vec4(position, 1.); gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform sampler2D tRef, tFleck; uniform samplerCube tCube; uniform vec2 uPx; uniform float uDim; uniform vec3 uEye; varying vec3 vC, vW; varying vec4 vR;
    void main(){ vec3 V = normalize(uEye - vW); float fr = .075 + .72 * pow(1. - max(V.y, 0.), 4.2), fl = texture2D(tFleck, vW.xz * .9).r, f2 = texture2D(tFleck, vW.xz * .23).r; vec3 base = vC * uDim * (.86 + .28 * fl);
      vec2 wob = (vec2(texture2D(tFleck, vW.xz * .11).r, f2) - .5) * .012;
      #ifdef PLANAR
        vec2 uv = vR.xy / vR.w + wob * .6; vec3 r = texture2D(tRef, uv).rgb * .28; r += (texture2D(tRef, uv + uPx * vec2(1.6, .8)).rgb + texture2D(tRef, uv + uPx * vec2(-1.6, .8)).rgb + texture2D(tRef, uv + uPx * vec2(0., -2.2)).rgb + texture2D(tRef, uv + uPx * vec2(0., 2.6)).rgb) * .18;
      #else
        vec3 R = reflect(-V, normalize(vec3(wob.x * 2., 1., wob.y * 2.))); vec3 a = (vec3(6.3, 4.1, 7.2) - vW) / R, b = (vec3(-6.3, 0., -3.7) - vW) / R, m = max(a, b); float t = min(m.x, min(m.y, m.z)); vec3 d = vW + R * t - vec3(0., 1., 1.4); vec3 r = textureLod(tCube, vec3(-d.x, d.yz), 1.2).rgb;
      #endif
      vec3 c = base * (1. - fr * .75) + min(r, vec3(2.4)) * fr * 1.25; float j = min(abs(fract(vW.x / 3.15 + .5) - .5) * 3.15, abs(fract((vW.z + .5) / 3.6) - .5) * 3.6); c *= .9 + .1 * smoothstep(.004, .012, j);
      gl_FragColor = vec4(c, 1.);
#include <tonemapping_fragment>


#include <colorspace_fragment>

    }` });
  const mats = [floorMat(false), floorMat(true)], floor = new T.Mesh(geo(H.wallEnd, H.i), mats[1]); floor.frustumCulled = false; floor.matrixAutoUpdate = false; grp.add(floor);

  // the telly: a coffee show on a loop
  const tc = document.createElement('canvas'); tc.width = 192; tc.height = 112; const tg = tc.getContext('2d'), tt = new T.CanvasTexture(tc); tt.colorSpace = T.SRGBColorSpace; tt.generateMipmaps = false; tt.minFilter = T.LinearFilter;
  const tv = new T.Mesh(new T.PlaneGeometry(1.58, .9), new T.MeshBasicMaterial({ map: tt, color: new T.Color(1.5, 1.5, 1.6) })); tv.position.set(-5.2, 2.42, -3.478); grp.add(tv); let last = -1;
  const el = (c, x, y, a, b) => { tg.fillStyle = c; tg.beginPath(); tg.ellipse(x, y, a, b, 0, 0, 7); tg.fill(); }, box = (c, x, y, w, h) => { tg.fillStyle = c; tg.fillRect(x, y, w, h); };
  function telly(t) { const k = t / 6 | 0; if (k === last) return; last = k; const s = t % 480; box('#2a1838', 0, 0, 192, 112); box('#4a2a62', 0, 0, 192, 46); box('#c8356a', 14, 12, 46, 4); box('#3f7ad8', 72, 12, 46, 4); box('#ffd23f', 130, 12, 46, 4);
    if (s < 270) { box('#7a4a2a', 0, 90, 192, 22); box('#c3ccd5', 52, 28, 88, 20); box('#8b94a0', 56, 48, 80, 34); box('#c23a32', 60, 33, 12, 8); box('#23262d', 86, 48, 20, 8); el('#ffffff', 96, 84, 16, 7); if (s > 50) { box('#5a3214', 91, 56, 2.5, 22); box('#5a3214', 99, 56, 2.5, 22); } for (let i = 0; i < 3; i++) { tg.globalAlpha = .3; el('#ffffff', 84 + i * 12 + Math.sin(t * .05 + i) * 4, 66 - ((t * .3 + i * 14) % 40), 5, 8); tg.globalAlpha = 1; } }
    else { const q = Math.min(1, (s - 270) / 100); el('#ffffff', 96, 58, 52, 44); el('#7a431c', 96, 58, 45, 37); el('#c98a52', 96, 58, 40, 32); tg.globalAlpha = q; for (let i = 4; i > 0; i--) el(i % 2 ? '#fff3e4' : '#c98a52', 96, 60 - i * 2, i * 7, i * 6); tg.globalAlpha = 1; } tt.needsUpdate = true; }

  // mirror pass: the room and the fighters seen from under the floor
  const vc = new T.PerspectiveCamera(), bias = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1), fw = new T.Vector3(), up = new T.Vector3();
  const S = { group: grp, floor, walls, U, FU, step: telly, planar: true, key: ['#fff4e8', 2.1], rim: ['#cfe2ff', 1.15], amb: .85, shade: .42, wall: -3.5, setPlanar(on, w, h) { S.planar = on; floor.material = mats[on ? 1 : 0]; if (on && (refl.width !== w || refl.height !== h)) { refl.setSize(w, h); FU.uPx.value.set(1 / w, 1 / h); } },
    mirror(scene, cam, hide) {
      FU.uEye.value.copy(cam.position); if (!S.planar) return; cam.updateMatrixWorld(); cam.getWorldDirection(fw); up.set(0, 1, 0).applyQuaternion(cam.quaternion);
      vc.position.set(cam.position.x, -cam.position.y, cam.position.z); vc.up.set(up.x, -up.y, up.z); vc.lookAt(vc.position.x + fw.x, vc.position.y - fw.y, vc.position.z + fw.z); vc.projectionMatrix.copy(cam.projectionMatrix); vc.projectionMatrixInverse.copy(cam.projectionMatrixInverse); vc.updateMatrixWorld(); vc.matrixWorldInverse.copy(vc.matrixWorld).invert();
      FU.uMat.value.copy(bias).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse); const sh = renderer.shadowMap.autoUpdate, tm = renderer.toneMapping; renderer.shadowMap.autoUpdate = false; renderer.toneMapping = T.NoToneMapping; for (const h of hide) h.visible = false; floor.visible = false; renderer.setRenderTarget(refl); renderer.clear(); renderer.render(scene, vc); renderer.setRenderTarget(null); for (const h of hide) h.visible = true; floor.visible = true; renderer.shadowMap.autoUpdate = sh; renderer.toneMapping = tm;
    } };
  // pictures of the room for the fighters' own reflections and for the simple floor
  const sc = new T.Scene(); sc.add(grp); telly(0); floor.material = mats[0]; const tm = renderer.toneMapping; renderer.toneMapping = T.NoToneMapping; floor.visible = false; U.uGlow.value = 4; cube.update(renderer, sc); floor.visible = true; U.uGlow.value = 16; const pm = new T.PMREMGenerator(renderer); S.env = pm.fromScene(sc, .015, .1, 40, { position: new T.Vector3(0, 1.2, 1) }).texture; pm.dispose(); U.uGlow.value = 1.6; renderer.toneMapping = tm;
  return S;
}

// Clem's Backyard: sunshine baked in, boards drawn per pixel, leaves and grass in a light breeze, and the chooks and the dog going about their day
export async function buildYard(url, renderer, props) {
  const { H, geo } = await load(url), grp = new T.Group(), U = { uDim: { value: 1 }, uT: { value: 0 }, uFog: { value: new T.Color('#b9d4e2') } };
  const walls = new T.Mesh(geo(0, H.wallEnd), new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide, vertexShader: `attribute vec4 aCol; varying vec3 vC; varying float vF; uniform float uT; void main(){ float m = aCol.a * 4.25; vec3 p = position; if (m > .5 && m < 2.5) { float w = m > 1.5 ? .22 * max(0., p.y + .34) : .035; p.x += w * sin(uT * 1.7 + p.x * 1.3 + p.z * .8) + w * .4 * sin(uT * 4.3 + p.y * 7. + p.x * 3.); p.y += w * .3 * sin(uT * 2.3 + p.x * 2.); } vC = aCol.rgb * aCol.rgb * 4.; vec4 v = viewMatrix * vec4(p, 1.); vF = 1. - exp(min(0., v.z + 14.) * .022); gl_Position = projectionMatrix * v; }`,
    fragmentShader: `varying vec3 vC; varying float vF; uniform float uDim; uniform vec3 uFog; void main(){ gl_FragColor = vec4(mix(vC, uFog, vF) * uDim, 1.);
#include <tonemapping_fragment>


#include <colorspace_fragment>

    }` })); walls.frustumCulled = false; walls.matrixAutoUpdate = false; grp.add(walls);
  const FU = { tFleck: { value: floorTexture() }, uDim: U.uDim, uEye: { value: new T.Vector3() } }, floor = new T.Mesh(geo(H.wallEnd, H.i), new T.ShaderMaterial({ uniforms: FU, vertexShader: `attribute vec4 aCol; varying vec3 vC, vW; void main(){ vC = aCol.rgb * aCol.rgb * 4.; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform sampler2D tFleck; uniform float uDim; uniform vec3 uEye; varying vec3 vC, vW; float h(float n){ return fract(sin(n * 91.7) * 4375.5); }
    void main(){ float bx = vW.x / .142, id = floor(bx), f = fract(bx), fw = fwidth(bx); float jo = floor((vW.z + h(id) * 3.6) / 3.6), jz = fract((vW.z + h(id) * 3.6) / 3.6) * 3.6; float r = h(id * 1.7 + jo * 13.1);
      float g1 = texture2D(tFleck, vec2(vW.x * 4.6 + r * 3., vW.z * .23 + r)).r, g2 = texture2D(tFleck, vec2(vW.x * 1.7, vW.z * .11 + r * 5.)).r; vec3 c = vC * vec3(.80, .74, .68) * (.78 + .34 * r) * (.5 + .55 * g1 + .5 * g2); c = mix(c, c * vec3(1.08, .95, .84), h(id + jo * 7.));
      float gap = smoothstep(.035 + fw, .035, min(f, 1. - f)); c *= 1. - gap * .72 * clamp(.12 / fw, .25, 1.); c *= 1. + .12 * smoothstep(.09 + fw, .05, f) * (1. - gap); c *= 1. - .6 * smoothstep(.02, .008, min(jz, 3.6 - jz));
      vec2 q = vec2(min(abs(f - .24), abs(f - .76)) * .142, min(jz, 3.6 - jz) - .05); c *= 1. - .65 * smoothstep(.006, .004, length(q)); vec2 q2 = vec2(q.x, abs(jz - 1.8)); c *= 1. - .65 * smoothstep(.006, .004, length(q2));
      vec3 V = normalize(uEye - vW), R = reflect(-V, vec3(0., 1., 0.)); float fr = .03 + .3 * pow(1. - max(V.y, 0.), 5.), sp = pow(max(0., dot(R, normalize(vec3(.42, .82, .62)))), 40.); c += (vec3(.62, .76, .92) * fr + vec3(1., .9, .7) * sp * .25) * (.4 + .6 * g1) * (1. - gap);
      gl_FragColor = vec4(c * uDim, 1.);
#include <tonemapping_fragment>


#include <colorspace_fragment>

    }` })); floor.frustumCulled = false; floor.matrixAutoUpdate = false; grp.add(floor);
  const sky = new T.Mesh(new T.SphereGeometry(52, 24, 14), new T.ShaderMaterial({ uniforms: { tN: { value: foilTexture() }, uT: U.uT, uDim: U.uDim }, side: T.BackSide, depthWrite: false, vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + vec3(cameraPosition.x, 0., cameraPosition.z), 1.); }`,
    fragmentShader: `uniform sampler2D tN; uniform float uT, uDim; varying vec3 vD; float fb(vec2 p){ return texture2D(tN, p * .13).r * .5 + texture2D(tN, p * .031 + .2).r * .9 + texture2D(tN, p * .37).r * .2; } void main(){ vec3 d = normalize(vD); float y = max(d.y, 0.); vec3 c = mix(vec3(.56, .78, .95), vec3(.07, .27, .7), pow(y, .5)); vec2 p = d.xz / (y + .22) * .9 + uT * .004; float n = smoothstep(.79, 1.06, fb(p)) * smoothstep(.02, .16, y); float l = clamp((fb(p + .06) - fb(p)) * 2.6 + .8, .55, 1.05); c = mix(c, vec3(1.06, 1.05, 1.02) * l, n * .85);
      gl_FragColor = vec4(c * mix(1., uDim, .8), 1.);
#include <tonemapping_fragment>


#include <colorspace_fragment>

    }` })); sky.frustumCulled = false; sky.renderOrder = -1; grp.add(sky);
  // the chooks and the dog
  const Y = -.34, hens = [[-1.2, -3.1, 0], [2.2, -3.6, 1], [4.6, -3.2, 0], [.6, -4.4, 2], [-5.4, -3.4, 1]].map(([x, z, k], i) => { const m = props.chook(k); m.scale.setScalar(.72); grp.add(m); return { m, x, z, d: i % 2 ? 1 : -1, w: 40 + i * 30, go: 0, sp: 0, ph: i, turn: 0 }; }), pup = props.dog(), dog = { x: .8, z: -2.5, d: 1, st: 'sit', t: 0, tx: 0, r: 0, turn: 0 }; grp.add(pup); let last = -1;
  function life(t, big) { if (t === last) return; last = t; U.uT.value = t / 60;
    for (const c of hens) { if (big && c.sp < .02 && Math.random() < .3) { c.sp = .036; c.w = 50 + Math.random() * 40; c.d = Math.random() < .5 ? -1 : 1; c.go = 1; } if (--c.w <= 0) { c.go = !c.go || Math.random() < .25; c.sp = c.go ? .005 + Math.random() * .004 : 0; c.w = c.go ? 70 + Math.random() * 130 : 50 + Math.random() * 110; if (Math.random() < .5) c.d = -c.d; } if (c.go) { c.x += c.d * c.sp; if (c.x < -6.5) c.d = 1; if (c.x > 6.5) c.d = -1; c.ph += c.sp * 40; } c.turn += ((c.d > 0 ? 0 : Math.PI) - c.turn) * .15; const fast = c.sp > .02, pk = !c.go && (t + c.w) % 90 < 34; c.m.position.set(c.x, Y + (fast ? Math.abs(Math.sin(t * .5)) * .07 : 0), c.z); c.m.rotation.y = c.turn; c.m.anim(c.go ? c.ph : 0, fast ? t : 0, pk ? .8 + Math.sin(t * .4) * .3 : 0); }
    const d = dog; d.t++; if (big && d.st !== 'run') { d.st = 'run'; d.r = 2; d.tx = d.x < 0 ? 5 : -5; } if (d.st !== 'sit') { const v = d.st === 'run' ? .05 : d.st === 'walk' ? .015 : .007; d.d = d.tx > d.x ? 1 : -1; d.x += d.d * v; if (Math.abs(d.tx - d.x) < .06) { if (d.st === 'run' && d.r-- > 0) d.tx = d.x < 0 ? 5 : -5; else { d.st = 'sit'; d.t = 0; } } } else if (d.t > 190) { const q = Math.random(); d.t = 0; d.st = q < .3 ? 'run' : q < .7 ? 'walk' : 'sniff'; d.r = 0; d.tx = -5 + Math.random() * 10; } d.turn += ((d.d > 0 ? 0 : Math.PI) - d.turn) * .2; pup.position.set(d.x, Y + (d.st === 'run' ? Math.abs(Math.sin(t * .34)) * .06 : 0), d.z); pup.rotation.y = d.turn; pup.anim(d.st, t); }
  const S = { group: grp, floor, walls, U, FU, step: life, planar: false, key: ['#fff0d2', 3.1], rim: ['#bcdcff', 1.3], amb: .9, shade: .5, wall: -7, setPlanar() {}, mirror(scene, cam) { FU.uEye.value.copy(cam.position); } };
  life(0); const sc = new T.Scene(), tm = renderer.toneMapping; sc.add(grp); renderer.toneMapping = T.NoToneMapping; const pm = new T.PMREMGenerator(renderer); S.env = pm.fromScene(sc, .02, .1, 80, { position: new T.Vector3(0, 1.2, 1) }).texture; pm.dispose(); renderer.toneMapping = tm;
  return S;
}
