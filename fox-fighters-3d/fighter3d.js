// Loads a sculpted fighter and moves its bones
import * as T from 'three';
import { solve } from 'fox/rig';
const lin = v => { v /= 255; return Math.round((v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4) * 65535); }, LIN = Uint16Array.from({ length: 256 }, (_, i) => lin(i));

// prints on the cloth, worked out per pixel from where it sits on the body: stripes, camouflage, palms, bike kit, jacket, work shirt
const PRINTS = `
float h3(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.5453); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float ln(float d, float w){ float e = fwidth(d) + 1e-5; return 1. - smoothstep(w - e, w + e, abs(d)); }
vec3 printOn(vec3 c, vec3 p){ float y = p.y - uHip;
  if (uPat == 1) { float f = fract(p.y * 46.), e = fwidth(p.y * 46.); return mix(c, vec3(.36, .37, .5), (smoothstep(.0, e, f) - smoothstep(.26, .26 + e, f)) * clamp(1.4 - e * 1.6, .25, 1.)); }
  if (uPat == 2) { float a = n3(p * vec3(15., 13., 15.)) * .7 + n3(p * 38.) * .3, b = n3(p * vec3(17., 14., 17.) + 9.) * .7 + n3(p * 41. + 3.) * .3; vec3 k = c; k = mix(k, c * vec3(1.75, 1.7, 1.6), smoothstep(.56, .575, b)); k = mix(k, c * vec3(.42, .58, .36), smoothstep(.54, .555, a)); return mix(k, c * vec3(.2, .22, .2), smoothstep(.3, .29, min(a, b + .02))); }
  if (uPat == 3) { vec2 u = vec2(atan(p.z, p.x) * 1.6, p.y * 9.); vec2 i = floor(u), f = fract(u) - .5; float h = h3(vec3(i, 1.)); f += (vec2(h, h3(vec3(i, 2.))) - .5) * .3; float a = h * 6.28; f = vec2(f.x * cos(a) - f.y * sin(a), f.x * sin(a) + f.y * cos(a)); f.y += f.x * f.x * .7; float q = 1. - f.x * f.x / .19, l = q > 0. ? .15 * sqrt(q) : 0.; float leaf = (1. - smoothstep(l - .02, l + .02, abs(f.y))) * smoothstep(-.25, .15, sin(f.x * 48. - abs(f.y) * 40.)) * step(.001, l); leaf = max(leaf, q > 0. ? 1. - smoothstep(.008, .02, abs(f.y)) : 0.); return mix(c, vec3(.2, .21, .25), .7 * leaf * step(.2, h)); }
  if (uPat == 4) { float b = smoothstep(.255, .258, y) - smoothstep(.31, .313, y), d = smoothstep(.318, .321, y) - smoothstep(.34, .343, y); c = mix(c, vec3(1., .145, .045), max(b, step(.3, abs(p.z)))); c = mix(c, vec3(.02, .022, .032), d); return mix(c, vec3(.25), p.x > 0. ? ln(p.z, .0022) : 0.); }
  if (uPat == 5) { float b = (smoothstep(.236, .238, y) - smoothstep(.262, .264, y)); c = mix(c, vec3(.82, .92, .85), b * .95); c = mix(c, vec3(.75), p.x > 0. ? ln(p.z, .004) : 0.); return mix(c, c * .45, max(ln(y - .39 + abs(p.z) * .12, .0022), p.x > 0. ? ln(abs(p.z) - .012, .0014) : 0.)); }
  if (uPat == 6 && p.x > 0.) { float z = abs(p.z), k = ln(z - .014, .0016); vec2 q = abs(vec2(z - .088, y - .375)) - vec2(.036, .04); k = max(k, ln(max(q.x, q.y), .0015)); k = max(k, z < .125 && z > .05 ? ln(y - .397, .0013) : 0.); k = max(k, 1. - smoothstep(.004, .0055, length(vec2(z, mod(y + .02, .085) - .0425)))); return mix(c, c * .4, k); }
  return c; }
`;
export function skinMaterial(U) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: 1 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aMat; varying vec4 vMat; varying vec3 vBind;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMat = aMat; vBind = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vMat; varying vec3 vBind; uniform vec3 uRim, uAura; uniform float uFlash, uAuraK, uDevil, uHip; uniform int uPat;\n' + PRINTS)
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vMat.w > .3 && vMat.w < .7) diffuseColor.rgb = printOn(diffuseColor.rgb, vBind);
        float skinK = step(.75, vMat.w); if (uDevil > 0. && skinK > .5) { float l = dot(diffuseColor.rgb, vec3(.35, .5, .15)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.50, .16, .92) * (l * 1.5 + .04), uDevil); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vMat.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMat.y;')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= vMat.z; reflectedLight.indirectSpecular *= vMat.z * vMat.z; reflectedLight.directDiffuse *= mix(1., vMat.z, .55); reflectedLight.directSpecular *= vMat.z;')
      .replace('#include <opaque_fragment>', `
        vec3 Vd = normalize(vViewPosition); float fr = 1. - clamp(dot(normal, Vd), 0., 1.), upk = .45 + .55 * normal.y;
        outgoingLight += skinK * diffuseColor.rgb * vec3(.34, .07, .03) * (.25 + fr * .8) * vMat.z;
        outgoingLight += uRim * pow(fr, 3.2) * max(0., upk) * vMat.z * (.35 + .65 * diffuseColor.g);
        outgoingLight += uAura * uAuraK * pow(fr, 1.8);
        outgoingLight = mix(outgoingLight, vec3(1.15), uFlash);
        #include <opaque_fragment>`);
  };
  return m;
}
export async function loadFighter(url, renderer) {
  const buf = await (await fetch(url)).arrayBuffer(), n = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); let o = 4 + n; const v = H.v;
  const take = (A, c) => { const a = new A(buf, o, c); o += a.byteLength + 3 & ~3; return a; };
  const P = take(Uint16Array, v * 3), N = take(Int8Array, v * 4), C = take(Uint8Array, v * 4), X = take(Uint8Array, v * 4), BI = take(Uint8Array, v * 4), BW = take(Uint8Array, v * 4), I = take(Uint16Array, H.i);
  const g = new T.BufferGeometry(), pos = new Float32Array(v * 3), col = new Uint16Array(v * 4); for (let i = 0; i < v * 3; i++) pos[i] = H.lo[i % 3] + P[i] / 65535 * H.span; for (let i = 0; i < v * 4; i++) col[i] = i % 4 === 3 ? 65535 : LIN[C[i]];
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('color', new T.BufferAttribute(col, 4, true)); g.setAttribute('aMat', new T.BufferAttribute(X, 4, true)); g.setAttribute('skinIndex', new T.BufferAttribute(BI, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(BW, 4, true)); g.setIndex(new T.BufferAttribute(I, 1));
  return { g, H };
}
export class Body {
  constructor({ g, H }) {
    this.H = H; this.D = { ...H.dims, frames: H.frames }; this.U = { uRim: { value: new T.Color(.9, 1.05, 1.3) }, uAura: { value: new T.Color(1, .3, .1) }, uFlash: { value: 0 }, uAuraK: { value: 0 }, uDevil: { value: 0 }, uHip: { value: H.dims.hipY }, uPat: { value: H.dims.pat || 0 } };
    const mt = skinMaterial(this.U); this.bones = H.bones.map(() => { const b = new T.Bone(); b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false; return b; });
    const inv = H.bones.map(b => { const f = H.frames[b]; return new T.Matrix4().set(f[0], f[3], f[6], f[9], f[1], f[4], f[7], f[10], f[2], f[5], f[8], f[11], 0, 0, 0, 1).invert(); });
    this.mesh = new T.SkinnedMesh(g, mt); this.mesh.bindMode = 'detached'; this.mesh.bind(new T.Skeleton(this.bones, inv), new T.Matrix4()); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; this.live = {}; this.t = Math.random() * 200; this.sway = 0; this.swv = 0;
  }
  pose(p, face, x, y, o = {}) {
    const L = this.live; this.t++; const b = this.t % 210; L.blink = b < 9 ? 1.1 * Math.sin(b / 9 * Math.PI) : 0; Object.assign(L, { gaze: undefined, look: 0, spread: 0, yaw: 0, tilt: 0 }, o);
    const J = this.J = solve(p, this.D, face, x, y, L), nx = J._neck; if (this.px) { const v = (nx.x - this.px.x) * face, u = nx.y - this.px.y; this.swv += (-v * 3.2 - u * 3.4 - this.sway) * .16; this.swv *= .82; this.sway = Math.max(-.12, Math.min(1.5, this.sway + this.swv)); } this.px = nx; L.tie = this.sway + Math.max(0, p.l) * .75;
    this.H.bones.forEach((n, i) => { const f = J[n], s = f.s || 1e-4; this.bones[i].matrixWorld.set(f.x.x * s, f.y.x * s, f.z.x * s, f.o.x, f.x.y * s, f.y.y * s, f.z.y * s, f.o.y, f.x.z * s, f.y.z * s, f.z.z * s, f.o.z, 0, 0, 0, 1); });
    return J;
  }
}
