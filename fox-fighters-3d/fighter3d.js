// Loads a sculpted fighter and moves its bones
import * as T from 'three';
import { solve } from 'fox/rig';
const lin = v => { v /= 255; return Math.round((v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4) * 65535); }, LIN = Uint16Array.from({ length: 256 }, (_, i) => lin(i));

export function skinMaterial(U) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: 1 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aMat; varying vec4 vMat; varying vec3 vBind;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMat = aMat; vBind = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vMat; varying vec3 vBind; uniform vec3 uRim, uAura; uniform float uFlash, uAuraK;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vMat.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMat.y;')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= vMat.z; reflectedLight.indirectSpecular *= vMat.z * vMat.z; reflectedLight.directDiffuse *= mix(1., vMat.z, .55); reflectedLight.directSpecular *= vMat.z;')
      .replace('#include <opaque_fragment>', `
        vec3 Vd = normalize(vViewPosition); float fr = 1. - clamp(dot(normal, Vd), 0., 1.), upk = .45 + .55 * normal.y;
        outgoingLight += vMat.w * diffuseColor.rgb * vec3(.34, .07, .03) * (.25 + fr * .8) * vMat.z;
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
    this.H = H; this.D = { ...H.dims, frames: H.frames }; this.U = { uRim: { value: new T.Color(.9, 1.05, 1.3) }, uAura: { value: new T.Color(1, .3, .1) }, uFlash: { value: 0 }, uAuraK: { value: 0 } };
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
