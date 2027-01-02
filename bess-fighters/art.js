// Everything visual is drawn in code: a jointed figure is painted, then snapped to a limited palette with a hard ink outline.
const INK = '#0d0b12';
const SKIN_R = ['#f4bb92', '#dd9469', '#a85c40'], SKIN_T = ['#f8cfa8', '#e6ab80', '#b5744f'];
const LOOK = {
  ricky: {
    name: 'RICKY', skin: SKIN_R, top: ['#4a4c5a', '#282a34', '#14151c'], leg: ['#3d3f4b', '#20222a', '#101117'],
    T: 57, up: 30, fo: 29, th: 41, sh: 40, arm: [12.5, 12, 9], fore: [9, 10, 6.5], thigh: [18, 17.5, 15], shin: [11, 12.5, 7.5], fist: 8.5, head: 1.02,
    pal: ['#8d9099', '#5f626b', '#3b3d45', '#4b4842', '#2e2c29', '#1b1a18', '#2a211e', '#171212', '#5a4a42', '#c96f5c', '#7c2a2a', '#fff6ea', '#c9b8a8', '#e8a07c', '#3ddc84', '#35c8e8', '#ffffff', '#cfd8ee', '#8fa3cc']
  },
  rickychun: { // Master Ricky: long dark gown with knotted buttons, white cuffs, cloth shoes
    name: 'RICKY', skin: SKIN_R, top: ['#3d4560', '#262c42', '#151928'], leg: ['#3a3a44', '#24242c', '#131318'],
    T: 57, up: 30, fo: 29, th: 41, sh: 40, arm: [14, 14, 12.4], fore: [12.4, 13, 12], thigh: [17, 16.5, 14], shin: [11.5, 11.5, 9], fist: 8.5, head: 1.02,
    pal: ['#8d9099', '#5f626b', '#3b3d45', '#4b4842', '#2e2c29', '#1b1a18', '#2a211e', '#171212', '#5a4a42', '#c96f5c', '#7c2a2a', '#fff6ea', '#c9b8a8', '#e8a07c', '#ffffff', '#d5dbe8', '#a4aec6', '#ffe4cc', '#525d80', '#d9a63a']
  },
  terry: {
    name: 'TERRY', skin: SKIN_T, top: ['#46609c', '#293c6e', '#172345'], leg: ['#3d568e', '#243560', '#141e3c'],
    T: 60, up: 31, fo: 31, th: 43, sh: 43, arm: [10, 9.5, 8], fore: [8, 8, 7], thigh: [13.5, 12.5, 10], shin: [10, 10, 9], fist: 7.5, head: .98,
    pal: ['#ec9c7e', '#a87a62', '#b8605c', '#dc8880', '#4a3c3c', '#7a6c68', '#3a221c', '#2a1a18', '#ffffff', '#d5dbe8', '#a4aec6', '#7a2340', '#4d1428', '#a84560', '#1a1518', '#352b2d', '#54484a', '#2a2126', '#6b6470', '#c96f5c', '#7c2a2a', '#c9c2b0', '#8f8a7c', '#5f3a2a', '#8a5a34', '#e8b34a', '#c4524c', '#4f9a45', '#f08a2c', '#cf8a3c', '#ffe48a', '#1d5a48']
  },
  devil: { // Terry when the lasers come out: same suit, purple everything else
    name: 'TERRY', skin: ['#c79af2', '#8f58cc', '#51288a'], top: ['#46609c', '#293c6e', '#172345'], leg: ['#3d568e', '#243560', '#141e3c'],
    T: 60, up: 31, fo: 31, th: 43, sh: 43, arm: [10.6, 10, 8.4], fore: [8.6, 8.6, 7.4], thigh: [13.5, 12.5, 10], shin: [10, 10, 9], fist: 8.4, head: 1,
    pal: ['#ffffff', '#d5dbe8', '#a4aec6', '#7a2340', '#4d1428', '#a84560', '#1a1518', '#352b2d', '#54484a', '#2a2126', '#6b6470', '#7c2a2a', '#c9c2b0', '#8f8a7c', '#3a1660', '#6a2fa8', '#a457e8', '#230c3c', '#ffd23f', '#fff1a8']
  },
  allan: {
    name: 'ALLAN', skin: ['#f6c8a2', '#e2a47c', '#ad6c4a'], top: ['#45435a', '#252433', '#13121c'], leg: ['#767a88', '#555865', '#383a46'],
    T: 60, up: 31, fo: 31, th: 43, sh: 43, arm: [12, 11.5, 10], fore: [10, 10, 8], thigh: [15.5, 15.5, 14], shin: [9.5, 11, 7], fist: 7.8, head: 1,
    pal: ['#ffffff', '#d5dbe8', '#a4aec6', '#1a1518', '#352b2d', '#54484a', '#c96f5c', '#7c2a2a', '#e2622e', '#bfe4ff', '#3ddc84', '#12351f', '#2a7fff']
  },
  budhi: { // Clem's mate: black Lycra with palm prints, black specs, hair tied back
    name: 'BUDHI', skin: ['#eab488', '#c98a5c', '#8f5836'], top: ['#4a4658', '#26232f', '#131119'], leg: ['#4a4658', '#26232f', '#131119'],
    T: 60, up: 31, fo: 31, th: 43, sh: 43, arm: [10.5, 10, 8.4], fore: [8.4, 8.4, 7], thigh: [13.5, 12.5, 11], shin: [9, 10, 6.8], fist: 7.6, head: 1,
    pal: ['#ffffff', '#d5dbe8', '#a4aec6', '#1a1518', '#352b2d', '#54484a', '#c96f5c', '#7c2a2a', '#f0a060', '#ffd6a0', '#8d9099', '#fff6ea', '#5f626b']
  },
  james: {
    name: 'JAMES', skin: ['#fbd3b8', '#eaab8a', '#b9735a'], top: ['#474a55', '#272931', '#14151b'], leg: ['#a3a28e', '#7a7a69', '#4d4d43'],
    T: 59, up: 30, fo: 30, th: 42, sh: 42, arm: [13, 13, 9.5], fore: [9.5, 10.5, 7], thigh: [16.5, 15.5, 13], shin: [12.5, 12, 9], fist: 8.4, head: 1,
    pal: ['#8d9099', '#5f626b', '#3b3d45', '#26272d', '#17181c', '#7a5236', '#4f3222', '#a5673c', '#cc8f58', '#c96f5c', '#7c2a2a', '#ffffff', '#6f9ab0', '#3f7f7c', '#c4524c', '#4a5668', '#d99a3c', '#2f2e33', '#d5dbe8']
  },
  dan: {
    name: 'DAN', skin: ['#efb088', '#d08a60', '#97573c'], top: ['#8fb8f4', '#5f8fdc', '#3b62a8'], leg: ['#a89a94', '#83766f', '#574c48'],
    T: 58, up: 30, fo: 29, th: 41, sh: 40, arm: [12.5, 12, 9], fore: [9, 9.8, 6.8], thigh: [17, 16.5, 15], shin: [10.5, 12, 7.5], fist: 8.2, head: 1,
    pal: ['#f3e4c6', '#dcc49a', '#a88c62', '#5c3b28', '#3d261a', '#8a5a3c', '#c96f5c', '#7c2a2a', '#ffffff', '#d9e2ea', '#e8b34a', '#7a2c40', '#51192a', '#3ddc84', '#1f2430', '#8d8f5e', '#5c5d3c', '#c9c79a', '#f0d24a']
  },
  sergie: { // Dan's right-hand sparky: the same work shirt and shorts, tan boots, dark wavy hair and a proper moustache
    name: 'SERGIE', skin: ['#f6cda6', '#dda077', '#a5694a'], top: ['#8fb8f4', '#5f8fdc', '#3b62a8'], leg: ['#a89a94', '#83766f', '#574c48'],
    T: 60, up: 31, fo: 30, th: 43, sh: 43, arm: [11, 10.5, 8.6], fore: [8.6, 9, 6.6], thigh: [15.5, 15, 13.5], shin: [9.8, 11, 7.2], fist: 7.8, head: 1,
    pal: ['#1f1714', '#3a2a24', '#5e463a', '#c96f5c', '#7c2a2a', '#ffffff', '#d5dbe8', '#c08a4c', '#8a5a2c', '#5a3a1c', '#1f2430', '#f0d24a', '#3ddc84', '#a4aec6']
  },
  trang: { // front row of the crowd: long auburn hair, white tee, blue jeans
    name: 'TRANG', skin: ['#fbdcc0', '#ecb891', '#b67d5a'], top: ['#ffffff', '#ece9ee', '#bdb8c6'], leg: ['#8fb0cf', '#5f84ab', '#3c5a80'],
    T: 54, up: 28.5, fo: 28, th: 42, sh: 42, arm: [9, 8.4, 6.8], fore: [6.8, 6.8, 5], thigh: [15, 13.5, 11], shin: [10.5, 10.5, 9.5], fist: 6.2, head: .94,
    pal: ['#2f1814', '#5f2c20', '#8a4630', '#b86a48', '#d9607a', '#8a3040', '#1a1518', '#352b2d', '#a4aec6', '#d5dbe8']
  },
  energex: { // electrical inspector: yellow and grey hi-vis, reflective tape, hard hat with a sun brim, leather gloves
    name: 'ENERGEX', face: ['#f8cba4', '#e0a078', '#a5694a'], skin: ['#f8cba4', '#e0a078', '#a5694a'], top: ['#ffdc55', '#f7b718', '#b97f0c'], leg: ['#8b92a0', '#666d7b', '#404653'], glove: ['#f3ead6', '#d3c6a8', '#94866a'],
    T: 56, up: 29.5, fo: 29, th: 42, sh: 42, arm: [9.6, 9, 7.6], fore: [7.8, 7.8, 6.6], thigh: [16.4, 14.2, 10.4], shin: [9.4, 10, 8], fist: 6.8, head: .95,
    pal: ['#3fae78', '#e4b04a', '#e09a5a', '#a83a4c', '#d9586a', '#f29aa0', '#6a2230', '#5a1f2a', '#fff0dc', '#f5ab90', '#14243f', '#ffd23f', '#eef0ea', '#c9ccc4', '#8f938c', '#8b92a0', '#666d7b', '#404653', '#ffffff', '#cfd4de', '#c6ccd8', '#e4e8f0', '#2f7a5c', '#1b4c3a', '#15161d', '#4c5468', '#8c98b4', '#a86c3c', '#7a4a26', '#50301a', '#d92a2a', '#a83238', '#5a2a1a', '#8f4826', '#c06c38', '#c0505a', '#8a2f38', '#fff6ea', '#e07a66']
  },
  crew0: { crew: 1, name: 'CREW', skin: ['#e2a878', '#bd7f52', '#80512f'], top: ['#ffdc55', '#f7b718', '#b97f0c'], leg: ['#8b92a0', '#666d7b', '#404653'], glove: ['#f3ead6', '#d3c6a8', '#94866a'],
    T: 59, up: 30.5, fo: 30, th: 42.5, sh: 42.5, arm: [13, 12.6, 10], fore: [10, 10, 8.4], thigh: [16.5, 15, 12.5], shin: [12, 12, 10.6], fist: 8.6, head: 1,
    pal: ['#14243f', '#ffd23f', '#eef0ea', '#c9ccc4', '#8f938c', '#8b92a0', '#666d7b', '#404653', '#ffffff', '#cfd4de', '#c6ccd8', '#e4e8f0', '#2f7a5c', '#1b4c3a', '#15161d', '#4c5468', '#8c98b4', '#a86c3c', '#7a4a26', '#50301a', '#d92a2a', '#a83238', '#1d1512', '#d8c49a', '#a8925f', '#3b4258', '#23283a', '#58627c']
  },
  crew1: { crew: 1, name: 'CREW', skin: ['#f8cfa8', '#e0a47c', '#a56c4c'], top: ['#ffdc55', '#f7b718', '#b97f0c'], leg: ['#8b92a0', '#666d7b', '#404653'], glove: ['#f3ead6', '#d3c6a8', '#94866a'],
    T: 59, up: 30.5, fo: 30, th: 42.5, sh: 42.5, arm: [13, 12.6, 10], fore: [10, 10, 8.4], thigh: [16.5, 15, 12.5], shin: [12, 12, 10.6], fist: 8.6, head: 1,
    pal: ['#14243f', '#ffd23f', '#eef0ea', '#c9ccc4', '#8f938c', '#8b92a0', '#666d7b', '#404653', '#ffffff', '#cfd4de', '#c6ccd8', '#e4e8f0', '#2f7a5c', '#1b4c3a', '#15161d', '#4c5468', '#8c98b4', '#a86c3c', '#7a4a26', '#50301a', '#d92a2a', '#a83238', '#a8622c', '#d8c49a', '#a8925f', '#3b4258', '#23283a', '#58627c']
  },
  crew2: { crew: 1, name: 'CREW', skin: ['#a8714a', '#7d4d30', '#52301d'], top: ['#ffdc55', '#f7b718', '#b97f0c'], leg: ['#8b92a0', '#666d7b', '#404653'], glove: ['#f3ead6', '#d3c6a8', '#94866a'],
    T: 59, up: 30.5, fo: 30, th: 42.5, sh: 42.5, arm: [13, 12.6, 10], fore: [10, 10, 8.4], thigh: [16.5, 15, 12.5], shin: [12, 12, 10.6], fist: 8.6, head: 1,
    pal: ['#14243f', '#ffd23f', '#eef0ea', '#c9ccc4', '#8f938c', '#8b92a0', '#666d7b', '#404653', '#ffffff', '#cfd4de', '#c6ccd8', '#e4e8f0', '#2f7a5c', '#1b4c3a', '#15161d', '#4c5468', '#8c98b4', '#a86c3c', '#7a4a26', '#50301a', '#d92a2a', '#a83238', '#17100e', '#d8c49a', '#a8925f', '#3b4258', '#23283a', '#58627c']
  },
  crew3: { crew: 1, name: 'CREW', skin: ['#f3c49c', '#d59a70', '#96633f'], top: ['#ffdc55', '#f7b718', '#b97f0c'], leg: ['#8b92a0', '#666d7b', '#404653'], glove: ['#f3ead6', '#d3c6a8', '#94866a'],
    T: 59, up: 30.5, fo: 30, th: 42.5, sh: 42.5, arm: [13, 12.6, 10], fore: [10, 10, 8.4], thigh: [16.5, 15, 12.5], shin: [12, 12, 10.6], fist: 8.6, head: 1,
    pal: ['#14243f', '#ffd23f', '#eef0ea', '#c9ccc4', '#8f938c', '#8b92a0', '#666d7b', '#404653', '#ffffff', '#cfd4de', '#c6ccd8', '#e4e8f0', '#2f7a5c', '#1b4c3a', '#15161d', '#4c5468', '#8c98b4', '#a86c3c', '#7a4a26', '#50301a', '#d92a2a', '#a83238', '#8d8f96', '#d8c49a', '#a8925f', '#3b4258', '#23283a', '#58627c']
  },
  vince: { // pale pink linen shirt worn open at the neck, olive chinos, aviators
    name: 'VINCE', skin: ['#efb482', '#d39163', '#945a3c'], top: ['#f6e6e4', '#e2c9c9', '#b0939a'], leg: ['#8a7c4c', '#655a36', '#3e3724'],
    T: 59, up: 30.5, fo: 30, th: 43, sh: 43, arm: [13.6, 13, 9.4], fore: [10.2, 11, 7], thigh: [15.6, 14.6, 11.6], shin: [11, 10.8, 9], fist: 8.2, head: .97,
    pal: ['#121118', '#2b2b36', '#5a6074', '#262228', '#4c3c38', '#a8584e', '#cf8272', '#d98a78', '#c9c4c4', '#7c2a2a', '#a4aec6', '#16181d', '#343b46', '#8d98ac', '#98a4b4', '#b98058', '#1a1518', '#54484a', '#6b6470', '#ffd23f', '#b98a2c', '#1b4c3a', '#fff6c8']
  },
  shin: { // orange spray jacket over a cream tee, dark blue jeans
    name: 'SHIN', skin: ['#f0b688', '#d79a6c', '#9a6242'], top: ['#ff8a4a', '#ee5724', '#a83418'], leg: ['#5a7088', '#37495e', '#1e2a3a'],
    T: 59, up: 30.5, fo: 30, th: 43, sh: 43, arm: [13, 12.6, 10.6], fore: [10.4, 10.2, 8.4], thigh: [16.6, 15.2, 12.6], shin: [12, 11.6, 9.6], fist: 8.4, head: 1,
    pal: ['#15121a', '#262228', '#3f3840', '#5c5458', '#3a2418', '#e6a294', '#ffd9b8', '#bd8459', '#fff6ea', '#a85a50', '#cf8276', '#c9c4c4', '#7c2a2a', '#5a3322', '#4a3020', '#232a44', '#c9ae76', '#f3e0ac', '#fff0c8', '#8d94a4', '#d5dbe8', '#1a1518', '#54484a', '#6b6470', '#8d8474']
  },
  arbess: { // white knitted polo, grey-green chinos, black boots and a sports watch
    name: 'ARBESS', skin: ['#ebb181', '#d19663', '#925c3a'], top: ['#ffffff', '#e9e6df', '#b9b6b4'], leg: ['#8f8d80', '#6b6a60', '#44443e'],
    T: 59, up: 30.5, fo: 30, th: 42, sh: 42, arm: [13, 12.6, 9.4], fore: [9.4, 10.4, 7], thigh: [16, 15, 12.5], shin: [12, 11.6, 9.6], fist: 8.4, head: 1.02,
    pal: ['#4a352c', '#7d5840', '#9a5148', '#d08070', '#2e1a14', '#5a6272', '#98a4b4', '#15121a', '#2a2c36', '#8d9099', '#d5d2cc', '#c96f5c', '#7c2a2a', '#5a3322', '#54484a', '#a4aec6']
  },
  arbarmy: { // Captain Arbess: camouflage shirt and trousers, slouch hat, tan boots
    name: 'ARBESS', skin: ['#ebb181', '#d19663', '#925c3a'], top: ['#a3a06c', '#7f8050', '#555a36'], leg: ['#a3a06c', '#7f8050', '#555a36'], camo: 1,
    T: 59, up: 30.5, fo: 30, th: 42, sh: 42, arm: [13.4, 13, 10.6], fore: [10.8, 10.6, 8.6], thigh: [17, 16, 13], shin: [12.6, 12, 10.4], fist: 8.4, head: 1.02,
    pal: ['#4a352c', '#7d5840', '#9a5148', '#d08070', '#2e1a14', '#5a6272', '#98a4b4', '#15121a', '#2a2c36', '#8d9099', '#d5d2cc', '#c96f5c', '#7c2a2a', '#5a3322', '#54484a', '#a4aec6', '#c9a877', '#a8855a', '#76583a', '#c2a06c', '#99794c', '#6b5232', '#ffd23f', '#22301f', '#ffffff', '#1f2f6a', '#c4302c', '#7a4a26', '#a86c3c', '#50301a']
  },
  arbrage: { // Arbess once he has properly lost it
    name: 'ARBESS', skin: ['#ff9a6c', '#d9543c', '#852420'], top: ['#ffffff', '#e9e6df', '#b9b6b4'], leg: ['#8f8d80', '#6b6a60', '#44443e'], bulk: 1,
    T: 68, up: 35, fo: 35, th: 43, sh: 42, arm: [22, 21, 15], fore: [15, 18, 11], thigh: [21, 20, 15], shin: [14, 14.5, 10], fist: 13, head: 1.02,
    pal: ['#4a1a1c', '#7a2622', '#2e1a14', '#5a6272', '#98a4b4', '#15121a', '#2a2c36', '#8d9099', '#d5d2cc', '#c96f5c', '#7c2a2a', '#5a1a1a', '#54484a', '#ffcf9a', '#b03a30']
  },
  song: {
    name: 'SONG', skin: ['#f6c39a', '#db9a6e', '#a36240'], top: ['#a6f2ae', '#63cf78', '#38935a'], leg: ['#8089a0', '#5b6479', '#3c4356'],
    T: 59, up: 30.5, fo: 30, th: 42, sh: 42, arm: [12.5, 12, 9], fore: [9, 9.8, 6.6], thigh: [16, 15.5, 14], shin: [10.5, 12, 7.2], fist: 8, head: 1,
    pal: ['#ffffff', '#d5dbe8', '#a4aec6', '#1a1518', '#352b2d', '#5e5656', '#c96f5c', '#7c2a2a', '#8d9099', '#26272d']
  },
  songkit: {
    name: 'SONG', skin: ['#f6c39a', '#db9a6e', '#a36240'], top: ['#565a68', '#262832', '#12131a'], leg: ['#4a4e5c', '#20222b', '#101118'],
    T: 59, up: 30.5, fo: 30, th: 42, sh: 42, arm: [11, 10.5, 8.6], fore: [8.6, 9, 7], thigh: [14.5, 13.5, 10.5], shin: [10, 11, 7.6], fist: 8, head: 1,
    pal: ['#ffffff', '#d5dbe8', '#a4aec6', '#1a1518', '#352b2d', '#c96f5c', '#7c2a2a', '#ff5a3c', '#ffb02e', '#8a1f2a', '#8d9099']
  },
  clem: {
    name: 'CLEM', skin: ['#f8c59c', '#e0a074', '#a8663f'], top: ['#3fc46a', '#17904a', '#0b5a34'], leg: ['#ffffff', '#e6dfcf', '#a89f8c'],
    T: 60, up: 31, fo: 30, th: 42, sh: 42, arm: [14, 13.5, 11.5], fore: [11.5, 11.5, 9], thigh: [17.5, 17, 16], shin: [11.5, 13, 7.8], fist: 8.6, head: 1.06,
    pal: ['#d5dbe8', '#a4aec6', '#8d9099', '#1a1518', '#2f2b33', '#565260', '#c96f5c', '#7c2a2a', '#2c3260', '#1b1f42', '#0e6b3c', '#d92a2a', '#ffd23f']
  }
};
const BRUISE = ['#6a3f72', '#9a5878', '#c4524c', '#8fd3ff', '#f3dfb8'];
for (const k in LOOK) { const L = LOOK[k]; L.id = k; L.pal = [INK, ...L.skin, ...L.top, ...L.leg, ...L.pal, ...BRUISE]; }

// ---------- palette snapping ----------
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const u32 = ([r, g, b]) => (255 << 24 | b << 16 | g << 8 | r) >>> 0;
function snapper(L) {
  const P = L.pal.map(hex), U = P.map(u32), lut = new Uint32Array(32768);
  return (r, g, b) => {
    const k = (r >> 3) << 10 | (g >> 3) << 5 | b >> 3;
    if (lut[k]) return lut[k];
    let best = 0, bd = 1e9;
    for (let i = 0; i < P.length; i++) { const p = P[i], d = 2 * (p[0] - r) ** 2 + 4 * (p[1] - g) ** 2 + 3 * (p[2] - b) ** 2; if (d < bd) { bd = d; best = i; } }
    return lut[k] = U[best];
  };
}
for (const k in LOOK) LOOK[k].snap = snapper(LOOK[k]);
// Allan's big cat mask for his super: same fighter underneath, a leopard head on top
const CATPAL = ['#f0b040', '#f8d882', '#c07a22', '#8a4e16', '#3a2210', '#fff3e4', '#e8c8a0', '#e0607a', '#5a1020', '#c8e84a'];
function catLook(L) { if (L.cat) return L; if (!L.catV) { const q = { ...L, cat: 1, base: L, pal: [...L.pal, ...CATPAL] }; q.snap = snapper(q); L.catV = q; } return L.catV; }

let PXB = new Uint32Array(0);
function pixelate(c, g, L, ink, flash, X = 0, Y = 0, w = c.width, h = c.height) {
  const im = g.getImageData(X, Y, w, h), d = im.data, N = w * h, q = new Uint32Array(d.buffer), out = PXB.length === N ? PXB.fill(0) : (PXB = new Uint32Array(N)), A = 118, AA = 119 * 16777216, S = L.snap;
  const ik = u32(hex(ink || INK)); // q holds whole pixels, alpha in the top byte, so one comparison settles most of them
  for (let y = 1; y < h - 1; y++) for (let i = y * w + 1, e = i + w - 2; i < e; i++) {
    const v = q[i]; if (v >= AA) out[i] = flash || S(v & 255, v >> 8 & 255, v >> 16 & 255);
    else if (q[i - 1] >= AA || q[i + 1] >= AA || q[i - w] >= AA || q[i + w] >= AA) out[i] = ik;
  }
  if (L.camo && !flash) { const T = L.camoT || (L.camoT = L.top.map(c => u32(hex(c)))), M = L.camoM || (L.camoM = [['#a3a06c', '#7f8050', '#555a36'], ['#7f9a5c', '#5c7844', '#3c5230'], ['#9a7c54', '#75593a', '#4e3b27'], ['#4f6340', '#37492f', '#253322'], ['#c9bd8c', '#a39a68', '#736d48']].map(r => r.map(c => u32(hex(c))))); // patches of green, brown and sand that stay put on the cloth
    let bx = 0, by = 0, n = 0; for (let i = 0; i < out.length; i += 7) if (out[i]) { bx += i % w; by += i / w | 0; n++; } bx = n ? bx / n | 0 : 0; by = n ? by / n | 0 : 0;
    for (let y = 1, i; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { i = y * w + x; const k = T.indexOf(out[i]); if (k < 0) continue; const X_ = (x - bx) * .11, Y_ = (y - by) * .16, v = Math.sin(X_ * 1.3 + Math.sin(Y_ * 1.1) * 1.7) + Math.sin(Y_ * 1.5 + X_ * .6 + 2) + Math.sin((X_ - Y_) * .9 + 4) * .8, q = Math.sin(X_ * 2.3 + Y_ * .7 + 1) + Math.sin(Y_ * 2.6 - X_ + 3); out[i] = M[v > 1.05 ? 1 : v < -1.15 ? 3 : q > 1.05 ? 2 : q < -1.35 ? 4 : 0][k]; } }
  q.set(out); g.putImageData(im, X, Y);
}

// ---------- shape helpers ----------
function blob(g, p) { if (WARP) p = p.map(wp);
  g.beginPath(); const n = p.length;
  g.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2);
  for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
  g.closePath();
}
const fb = (g, c, p) => { blob(g, p); g.fillStyle = c; g.fill(); };
const ob = (g, p, w = 2) => { blob(g, p); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); };
function ln(g, c, w, ...p) { if (WARP) for (let i = 0; i < p.length; i += 2) p[i] += WARP(p[i + 1]); g.beginPath(); g.moveTo(p[0], p[1]); if (p.length === 4) g.lineTo(p[2], p[3]); else g.quadraticCurveTo(p[2], p[3], p[4], p[5]); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); }
function el(g, c, x, y, rx, ry, r = 0) { x += wx(y); g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7); g.fillStyle = c; g.fill(); }
function cap(g, ax, ay, bx, by, ra, rm, rb) {
  const t = Math.atan2(by - ay, bx - ax), nx = Math.sin(t), ny = -Math.cos(t), mx = (ax + bx) / 2, my = (ay + by) / 2, q = 2 * rm - (ra + rb) / 2;
  g.beginPath(); g.arc(ax, ay, ra, t + Math.PI / 2, t + Math.PI * 1.5);
  g.quadraticCurveTo(mx + nx * q, my + ny * q, bx + nx * rb, by + ny * rb);
  g.arc(bx, by, rb, t - Math.PI / 2, t + Math.PI / 2);
  g.quadraticCurveTo(mx - nx * q, my - ny * q, ax - nx * ra, ay - ny * ra); g.closePath();
}
function capInk(g, a, b, r) { cap(g, a[0], a[1], b[0], b[1], ...r); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke(); }
function capTone(g, a, b, r, c) {
  const m = r[1], f = (k, o, col) => { cap(g, a[0] + o * m, a[1] - o * m, b[0] + o * m, b[1] - o * m, r[0] * k, r[1] * k, r[2] * k); g.fillStyle = col; g.fill(); };
  f(1, 0, c[2]); f(.8, .17, c[1]); f(.3, .42, c[0]);
}
function ik(a, t, l1, l2, dir) {
  let dx = t[0] - a[0], dy = t[1] - a[1], d = Math.hypot(dx, dy) || .01, m = l1 + l2 - .5;
  if (d > m) { dx *= m / d; dy *= m / d; d = m; }
  const n = Math.abs(l1 - l2) + 6; if (d < n) { dx *= n / d; dy *= n / d; d = n; }
  const e = [a[0] + dx, a[1] + dy], A = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), b = Math.atan2(dy, dx) + dir * A;
  return [[a[0] + l1 * Math.cos(b), a[1] + l1 * Math.sin(b)], e];
}
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------- heads (centre 0,0; facing right in three-quarter view). face: 0 calm 1 shout 2 hurt 3 out 4 grin ----------
// damage tiers: 1 scuffed, 2 black eye and split lip, 3 swollen, sweating and patched up
function bruises(g, d, m) {
  if (d < 1) return; const [P, K, S] = BRUISE;
  el(g, K, m.cx, m.cy, 3.6, 2.4); for (const i of [0, 1, 2]) ln(g, S, .9, m.cx - 4 + i * 2.6, m.cy - 1.5, m.cx - 2.2 + i * 2.6, m.cy + 2);
  if (d > 1) { el(g, K, m.x2 + .4, m.ey + 1, 5, 4.8); el(g, P, m.x2 + .6, m.ey + 1.8, 4, 3.3); el(g, S, m.mx + 4.5, m.my + .6, 1.8, 1.4); }
  if (d > 2) { el(g, K, m.x1 - 1, m.ey + 5, 6.2, 3.4); el(g, S, m.x1 - 2, m.ey + 5.4, 3.4, 1.8); }
}
function sweat(g, d, m) {
  if (d < 3) return; const B = BRUISE;
  g.save(); g.translate(m.x1 - 5, m.ey - 4.5); g.rotate(-.5); g.fillStyle = INK; g.fillRect(-5, -2.3, 10, 4.6); g.fillStyle = B[4]; g.fillRect(-4.3, -1.6, 8.6, 3.2); g.fillStyle = '#c9b8a8'; g.fillRect(-1, -1.2, 2, 2.4); g.restore();
  for (const [x, y] of [[-12, 1], [m.x1 + 6, m.ey - 7], [17, 7]]) { el(g, B[3], x, y, 1.2, 2); el(g, '#ffffff', x - .3, y - .6, .5, .7); }
}
function eyes(g, f, y, x1, x2, w, d = 0) {
  for (const [x, k] of [[x1, 1], [x2, .8]]) {
    const W = w * k; if (d > 1 && x === x2 && f !== 3 && f !== 2) { ln(g, INK, 1.7, x - W, y + .4, x, y + 1.6, x + W, y + .2); continue; }
    if (f === 3) { ln(g, INK, 1.3, x - 2.5, y - 2, x + 2.5, y + 2); ln(g, INK, 1.3, x + 2.5, y - 2, x - 2.5, y + 2); }
    else if (f === 2) ln(g, INK, 1.5, x - W, y - .5, x, y + 2, x + W, y - .5);
    else if (f === 4) ln(g, INK, 1.6, x - W, y + 1, x, y - 2, x + W, y + 1);
    else { el(g, '#fff6ea', x, y + .3, W, 1.9); el(g, INK, x + 1, y + .2, 1.7, 2); ln(g, INK, 1.4, x - W, y, x, y - 2.8, x + W, y - .6); }
  }
}
function headRicky(g, f, dm = 0, bare) {
  const [l, m, d] = SKIN_R;
  // ear and the short hair above it
  el(g, INK, -16.5, 1, 5.4, 7.2); el(g, m, -16.5, 1, 4.2, 6); ln(g, d, 1.3, -18, -2, -14, 0, -17, 4);
  const face = [[-17, -14], [-18, 4], [-14, 17], [-3, 25], [10, 25], [19, 15], [20, 1], [18, -13], [0, -18]];
  ob(g, face, 2.4); fb(g, d, face);
  fb(g, m, [[-11, -14], [-12, 4], [-8, 16], [2, 23], [11, 23], [18, 14], [19.5, 1], [17.5, -13], [3, -18]]);
  fb(g, l, [[-3, -9], [-4, 1], [0, 5], [5, 1], [7, -8]]); fb(g, l, [[12, -8], [15, 3], [18, 2], [18, -8]]);
  el(g, '#e8a07c', -3, 4.5, 4, 2.6); el(g, '#e8a07c', 17, 4.5, 2, 2.4);
  fb(g, '#171212', [[-18, -13], [-17.5, 0], [-13, 1], [-12, -13]]);
  // full beard wrapping the jaw
  const beard = [[-17, -3], [-18, 10], [-15, 22], [-6, 31], [6, 34], [16, 29], [21, 18], [20, 8], [15, 8], [8, 7], [1, 8.5], [-5, 13], [-11, 7], [-13, -2]];
  ob(g, beard, 1.6); fb(g, '#171212', beard);
  fb(g, '#2a211e', [[-10, 14], [-6, 24], [4, 30], [14, 26], [17, 18], [8, 21], [-3, 18]]);
  for (const [x, y, X, Y] of [[-12, 14, -8, 22], [-6, 21, -2, 28], [2, 24, 4, 31], [9, 24, 10, 30], [15, 19, 14, 26]]) ln(g, '#5a4a42', .9, x, y, X, Y);
  // mouth
  if (f === 1 || f === 2) { el(g, INK, 9, 15.5, 6.5, 5); el(g, '#7c2a2a', 9, 16.4, 5.2, 3.4); fb(g, '#fff6ea', [[4, 12.4], [4.5, 14.6], [13.5, 14.6], [14, 12.4]]); }
  else if (f === 4) { fb(g, INK, [[1, 12], [5, 19], [14, 18], [17, 11.5]]); fb(g, '#fff6ea', [[3, 13], [6, 16], [13, 15.6], [15.5, 12.6]]); }
  else { ln(g, '#c96f5c', 2.6, 4, 15.5, 9, 17, 14, 15); ln(g, INK, 1, 3.5, 14.4, 9, 15.4, 15, 14); }
  fb(g, '#171212', [[-1, 13], [2, 7.5], [9, 6.6], [16, 7.5], [19, 13], [14, 11.6], [9, 11.4], [4, 12]]);
  // broad nose
  el(g, d, 10, 4.6, 5.6, 2.9); el(g, m, 10.2, 3, 4.8, 3); el(g, l, 11, 1.4, 2.3, 2.6); el(g, INK, 7.6, 5.7, 1.2, .8); el(g, INK, 12.8, 5.7, 1.1, .8);
  const mk1 = { cx: -4, cy: 4.6, x1: 2, x2: 15, ey: -3.5, mx: 9, my: 15 }; bruises(g, dm, mk1);
  eyes(g, f, -3.5, 2, 15, 4.6, dm); sweat(g, dm, mk1);
  const a = f === 1 ? 2 : f === 2 ? -1.5 : 0;
  ln(g, '#171212', 2.7, -4, -9.5 - a * .5, 1, -12, 6.5, -8.5 + a); ln(g, '#171212', 2.6, 11.5, -8.5 + a, 15, -11.5, 19, -9.5 - a * .5);
  el(g, d, -5, 0, .7, .7); el(g, d, 5.5, -.5, .6, .6);
  if (bare) { // no cap: a shining dome, and the hair at the sides standing straight out like wings
    const fl = (q, b) => { g.beginPath(); q.forEach(v => g.lineTo(...v)); g.closePath(); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 3.4; g.stroke(); g.fillStyle = '#171212'; g.fill(); for (const e of b) ln(g, '#5a4a42', 1.2, ...e); };
    fl([[17, -7], [20, -16], [27, -20], [25, -25], [33, -27], [30, -32], [37, -37], [27, -37], [20, -32], [16, -22], [15, -12]], [[18, -14, 21, -24, 29, -32], [20, -19, 24, -26, 31, -34]]);
    const dome = [[-17, -8], [-19, -20], [-12, -32], [2, -37], [15, -33], [21, -22], [20, -9], [10, -12.6], [0, -13], [-10, -12]]; ob(g, dome, 2.4); fb(g, m, dome); fb(g, l, [[-3, -14], [-5, -27], [3, -34], [13, -30], [18, -20], [17, -12]]); el(g, '#ffe4cc', 6, -28, 5, 3); ln(g, d, 1, -1, -17, 7, -18.4, 15, -16.6); fb(g, m, [[-13, -12], [-4, -15], [10, -15], [18, -12], [18, -8], [-12, -8]]);
    fl([[-13, 1], [-12, -9], [-10, -17], [-13, -25], [-19, -33], [-27, -38], [-38, -41], [-31, -34], [-41, -33], [-33, -28], [-42, -23], [-32, -20], [-37, -13], [-27, -13], [-28, -6], [-21, -7], [-18, 0]], [[-14, -12, -19, -24, -32, -35], [-15, -8, -22, -19, -36, -30], [-16, -5, -22, -13, -34, -19]]); ln(g, '#171212', 2.7, -4, -9.5 - a * .5, 1, -12, 6.5, -8.5 + a); ln(g, '#171212', 2.6, 11.5, -8.5 + a, 15, -11.5, 19, -9.5 - a * .5); return;
  }
  // the cap: crown, panel seam, curved brim (knocked askew when hurt)
  g.save(); if (dm > 1) { g.rotate(dm > 2 ? -.13 : -.06); g.translate(0, dm > 2 ? -1.5 : 0); }
  const crown = [[-21, -7], [-22, -20], [-13, -31], [4, -34], [18, -27], [22, -14], [10, -13.5], [-6, -12]];
  ob(g, crown, 2.4); fb(g, '#1b1a18', crown);
  fb(g, '#2e2c29', [[-15, -13], [-14, -24], [-3, -32], [10, -30], [19, -21], [20, -15], [4, -14]]);
  fb(g, '#4b4842', [[0, -23], [4, -30], [13, -26], [16, -19], [8, -18]]);
  ln(g, '#1b1a18', 1, -2, -33, -7, -22, -5, -13); el(g, '#2e2c29', 0, -33, 2.4, 1.3); el(g, '#8d9099', 13, -21, 1.6, 1.1);
  const brim = [[-4, -15], [8, -20], [24, -19], [37, -11], [38, -6], [28, -9.5], [12, -11.5], [0, -10]];
  ob(g, brim, 2.2); fb(g, '#1b1a18', brim); fb(g, '#4b4842', [[4, -15.5], [12, -18.5], [24, -17], [34, -11], [24, -12.5], [12, -14]]);
  if (dm > 1) { ln(g, '#8d9099', 1.3, -10, -24, -4, -28); ln(g, '#8d9099', 1, -9, -20, -5, -23); }
  g.restore();
}
function headDevil(g, f, dm = 0) {
  const [l, m, d] = LOOK.devil.skin, e = [[-13, -5], [-27, -15], [-20, 2], [-13, 9]]; ob(g, e, 2.2); fb(g, m, e); fb(g, d, [[-14, -2], [-22, -9], [-17, 2]]); // long pointed ear
  headTerry(g, 0, dm, LOOK.devil.skin);
  for (const [x, y, k] of [[-9, -30, 1], [11, -32, .86]]) { // smooth horns sweeping up and back
    const P = q => q.map(([a, b]) => [x + a * k, y + b * k]), o = P([[-5, 5], [-9, -8], [-16, -19], [-26, -27], [-9, -25], [3, -13], [6, 4]]); g.beginPath(); o.forEach(p => g.lineTo(...p)); g.closePath(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#8f8a7c'; g.fill(); g.fillStyle = '#c9c2b0'; g.beginPath(); P([[0, 3], [-3, -9], [-11, -20], [-22, -26], [-9, -23], [2, -12], [5, 3]]).forEach(p => g.lineTo(...p)); g.fill();
  }
  for (const [x, w] of [[1.8, 6], [13.6, 5]]) { fb(g, INK, [[x - w, -5.4], [x + w, -3.4], [x + w - 1, 1.4], [x - w + 2, 1]]); fb(g, '#ffd23f', [[x - w + 1.6, -4], [x + w - 1, -2.4], [x + w - 2, .4], [x - w + 3, 0]]); el(g, '#fff1a8', x, -1.8, 1.8, 1.2); }
  ln(g, INK, 3.2, -6, -9.5, 1, -8, 7, -4.4); ln(g, INK, 3, 18.4, -9.6, 14, -8, 10, -4.4);
  fb(g, INK, [[-1, 11.4], [4, 19], [12, 18.6], [16.6, 11]]); fb(g, '#7c2a2a', [[3, 15], [6, 18], [11, 17.6], [14, 14.4]]); for (const x of [2.4, 12.8]) fb(g, '#ffffff', [[x - 2, 11.8], [x, 17.4], [x + 2, 11.8]]); ln(g, '#ffffff', 1.8, 4.6, 12.8, 11, 12.6); // fangs
  ln(g, d, 1.3, -4, 6, -7, 13); ln(g, d, 1.2, 17, 6, 16.4, 10);
}
// bat wings and an arrow tail, drawn behind the body. w opens and beats them, u is how far they have grown
function devilWings(g, at, L, w, u) {
  g.save(); const hipB = at(-8, 2), z = Math.sin(w * 1.3) * 7, tail = [[hipB[0], hipB[1]], [hipB[0] - 26, hipB[1] + 14], [hipB[0] - 48 - z, hipB[1] - 4], [hipB[0] - 58, hipB[1] - 32 + z]]; if (u > .3) { for (const [q, c] of [[9, INK], [5, '#6a2fa8'], [1.8, '#a457e8']]) { g.lineWidth = q; g.strokeStyle = c; g.lineCap = 'round'; g.beginPath(); g.moveTo(...tail[0]); g.bezierCurveTo(...tail[1], ...tail[2], ...tail[3]); g.stroke(); } const [x, y] = tail[3], a = [[x - 9, y + 3], [x - 1, y - 16], [x + 9, y + 1], [x, y - 2]]; ob(g, a, 2.4); fb(g, '#6a2fa8', a); }
  for (const [rx, ry, d, k, dark] of [[6, 10, 1, .78, 1], [-12, 12, -1, 1, 0]]) {
    const [x, y] = at(rx, -L.T + ry), W = Math.sin(w); g.save(); g.translate(x, y); g.scale(d * k * u, k * u); g.rotate(-.16 - W * .34);
    const o = [[0, -4], [26, -50 - W * 6], [62, -66], [112, -62 + W * 10], [98, -34], [90, -8 + W * 6], [76, -20], [62, 12], [48, -4], [30, 26], [18, 6], [0, 12]]; g.beginPath(); o.forEach(p => g.lineTo(...p)); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.fillStyle = dark ? '#3a1660' : '#6a2fa8'; g.fill();
    g.fillStyle = dark ? '#230c3c' : '#3a1660'; for (const q of [[[26, -44], [62, -58], [76, -20], [62, 10], [48, -6]], [[8, 0], [24, -36], [30, 22], [18, 4]]]) { g.beginPath(); q.forEach(p => g.lineTo(...p)); g.fill(); }
    for (const [a, b] of [[90, -8 + W * 6], [62, 12], [30, 26]]) ln(g, INK, 3, 28, -50 - W * 6, a, b); for (const [q, c] of [[8, INK], [4.4, dark ? '#6a2fa8' : '#a457e8']]) { ln(g, c, q, 0, 0, 27, -50 - W * 6, 62, -65, 111, -61 + W * 10); } const h = [[24, -50 - W * 6], [22, -66 - W * 6], [32, -54 - W * 6]]; ob(g, h, 2); fb(g, '#c9c2b0', h); g.restore();
  }
  g.restore();
}
function headTerry(g, f, dm = 0, sk = SKIN_T) { // centre-parted hair falling either side, narrow eyes, soft straight brows, flushed cheeks, a mole beside the mouth
  const [l, m, d] = sk, dv = sk !== SKIN_T, H = '#1a1518', H2 = '#352b2d', H3 = '#54484a', H4 = '#7a6c68', BR = dv ? '#2a2126' : '#4a3c3c', U = dv ? '#51288a' : '#b8605c', V = dv ? '#a870d8' : '#dc8880', K = dv ? '#a868d8' : '#ec9c7e', ST2 = dv ? '#7a48b4' : '#a87a62';
  const nape = [[-18, -14], [-19.4, 0], [-18.2, 8], [-15.4, 11], [-13, 6], [-12, -8]]; ob(g, nape, 2.2); fb(g, H, nape);
  el(g, INK, -15.6, 3.4, 5, 8.3); const face = [[-15.4, -18], [-16.8, 3], [-15.6, 14], [-9.6, 22.8], [0, 27.2], [8.8, 27.6], [15.8, 22.4], [19, 12], [18.8, 0], [17.6, -16], [0, -23]];
  ob(g, face, 2.4); fb(g, d, face); fb(g, m, [[-10.4, -18], [-12.4, 3], [-11, 13], [-5.4, 21], [2, 25.4], [9, 26], [14.4, 21], [17.8, 11.4], [18.2, 0], [17, -16], [3, -23]]);
  fb(g, l, [[-5, -14], [-6, -8], [2, -6.6], [9, -7], [16, -9], [16, -16], [6, -21]]); el(g, l, 7.6, 22.8, 4.4, 2); el(g, m, -15.6, 3.4, 3.6, 6.8); ln(g, d, 1.4, -16.8, -1, -13.6, 2, -16, 7);
  el(g, K, -5, 7, 4.4, 2.5); el(g, K, 17, 6.2, 1.7, 3); el(g, l, -4.6, 3.4, 3.6, 1.2);
  // light stubble: top lip and the point of the chin
  for (const [x, y] of [[2.4, 12.2], [4.6, 11.4], [7, 11.8], [12.2, 11.4], [14.4, 12], [1.2, 14], [16, 13.6], [4, 23.6], [6.6, 24.6], [9.2, 24.8], [11.6, 23.8], [7.8, 22.8]]) el(g, ST2, x, y, .85, .6);
  if (f === 1 || f === 2) { el(g, U, 8.6, 17, 6.6, 5.2); el(g, INK, 8.6, 17, 5.2, 4); el(g, '#7c2a2a', 8.6, 18.2, 4, 2.4); fb(g, '#ffffff', [[4.2, 14.2], [5, 16], [12.4, 16], [13, 14.2]]); ln(g, V, 1.7, 5.2, 21.4, 8.6, 22, 12, 21.2); }
  else if (f === 4) { fb(g, U, [[-1.4, 12.4], [3, 19], [8.8, 20.8], [14, 18.8], [17.4, 12]]); fb(g, INK, [[-.2, 12.8], [3.6, 17.8], [8.8, 19.2], [13.4, 17.6], [16.2, 12.6]]); fb(g, '#ffffff', [[1.6, 13.4], [4.4, 16.6], [8.8, 17.6], [12.6, 16.4], [14.8, 13]]); ln(g, V, 1.4, 5, 20, 8.8, 20.8, 12.4, 19.8); ln(g, d, 1.2, -4, 9.6, -2.8, 12.6); }
  else if (f === 6) { fb(g, U, [[2.4, 17.2], [6.4, 15], [9, 15.4], [12, 13.8], [17.6, 11.2], [14.4, 16.4], [9, 18.6], [5, 18.6]]); fb(g, V, [[4, 17.4], [9, 17.2], [14, 15.2], [12, 18.6], [8.6, 20], [5.6, 19.4]]); ln(g, INK, 1.3, 2, 17.2, 9, 16.8, 13.6, 14.8); ln(g, INK, 1.3, 13.6, 14.8, 17.4, 11); ln(g, d, 1.2, 18, 8.8, 18.6, 12); ln(g, d, 1.1, -3.4, 10.6, -.6, 15); }
  else { fb(g, U, [[1.6, 16.6], [6, 13.8], [8.8, 14.8], [11.4, 13.8], [15.4, 16], [12, 17.6], [5.4, 17.8]]); fb(g, V, [[3, 16.8], [8.8, 17], [14.4, 16.4], [12, 19.6], [8.6, 20.4], [5.4, 19.6]]); ln(g, INK, 1, 1.4, 16.4, 8.8, 16.8, 15.6, 15.8); }
  // long straight nose, rounded at the tip
  fb(g, d, [[7.2, -5], [6, 3], [5, 7.4], [8, 9.6], [13, 9.4], [15, 7.4], [13.4, 3]]); fb(g, m, [[8, -6], [7.2, 3], [6.2, 6.6], [9, 8.4], [12.6, 8.2], [14.2, 6.4], [12.8, 2], [12, -6]]); fb(g, l, [[9.4, -6], [9.2, 5], [11, 6.8], [12.8, 5], [11.8, -6]]); el(g, l, 10.8, 5.2, 2.2, 2.1); el(g, INK, 8, 8.7, 1.1, .7); el(g, INK, 12.8, 8.6, 1, .7);
  el(g, dv ? '#2a1244' : '#3a221c', -2.8, 13, 1.25, 1.25); el(g, ST2, -7.4, 18.4, .8, .8);
  const mk1 = { cx: -4, cy: 7, x1: 1.6, x2: 14.8, ey: -1.8, mx: 8.6, my: 16.4 }; bruises(g, dm, mk1);
  if (f === 0 || f === 1 || f === 5) for (const [x, W, far] of [[1.6, 4.6, 0], [14.8, 3.6, 1]]) { // narrow, single lid
    if (far && dm > 1) { ln(g, INK, 1.7, x - W, -1.4, x, -.2, x + W, -1.6); continue; }
    fb(g, '#fff6ea', [[x - W + .2, -.8], [x - 1, -3.2], [x + W - .8, -2.6], [x + W, -.6], [x, 1.1]]); el(g, '#2a1a18', x + 1.1, -1, 1.7, 1.9); ln(g, INK, 1.4, x - W - .2, -.8, x - .6, -3.8, x + W + .2, -2); ln(g, d, .9, x - W + 1.4, 1.6, x + .4, 2.2, x + W - .6, 1.4); }
  else if (f === 6) for (const [x, W] of [[1.6, 4.8], [14.8, 3.7]]) { // heavy lids, eyes slid down at whoever is on the floor
    fb(g, '#fff6ea', [[x - W + .4, -.6], [x + W - .4, -1], [x + W - .6, .8], [x, 1.7], [x - W + 1.4, .9]]); el(g, '#2a1a18', x + 1.3, .3, 1.6, 1.3); fb(g, m, [[x - W, -.9], [x - 1, -4], [x + W - .6, -3.6], [x + W + .2, -1.2], [x, -.9]]); ln(g, INK, 1.9, x - W - .4, -.5, x, -1, x + W + .4, -1.2); ln(g, d, 1, x - W + 1, -3, x + W - 1, -3.6); ln(g, d, .9, x - W + 1.6, 2.4, x + W - .8, 2.2); }
  else eyes(g, f, -1.8, 1.6, 14.8, 4.2, dm);
  sweat(g, dm, mk1); const a = f === 1 ? 2.2 : f === 2 ? -1.5 : 0;
  if (f === 6) { ln(g, BR, 2.6, -3.8, -6.4, 1, -6.8, 6, -4.8); ln(g, BR, 2.4, 11.2, -8.2, 14.6, -11.4, 18.2, -9.6); } else { ln(g, BR, 2.5, -3.6, -7 - a * .5, .6, -8.6, 6, -7.2 + a); ln(g, BR, 2.3, 11.6, -7.2 + a, 15, -8.6, 18, -7.2 - a * .5); }
  // hair: full on top, split at the parting, swept down over the temples
  const far = [[6.6, -22], [6.6, -30.4], [11, -35], [16.4, -34], [20.6, -27.4], [21.4, -18], [20.4, -10], [19, -5.6], [17.6, -11], [15.8, -11.4], [13.6, -17], [10, -20.4]], near = [[7.4, -22.6], [6.4, -30.6], [2, -35.8], [-7, -37], [-14.4, -33.6], [-19.2, -26], [-20.2, -14], [-18.6, -5], [-16.8, -1.4], [-13.4, -.8], [-12.6, -8], [-10.6, -13.6], [-7.6, -16.4], [-5.4, -12.4], [-3, -17.6], [2, -20]];
  for (const q of [far, near]) { g.lineJoin = 'round'; for (const [w, c] of [[4.6, INK], [0, H]]) { g.beginPath(); q.forEach(p => g.lineTo(...p)); g.closePath(); if (w) { g.lineWidth = w; g.strokeStyle = c; g.stroke(); } else { g.fillStyle = c; g.fill(); } } }
  fb(g, H2, [[4, -24], [2.6, -31], [-6, -33.6], [-13, -30.4], [-16.6, -23], [-15.4, -14], [-11, -16], [-4, -21]]); fb(g, H2, [[9, -24], [11, -31], [15.6, -30.6], [18.6, -25], [18.8, -16], [15, -20]]);
  for (const [c, w, ...q] of [[H3, 1.5, 4.6, -26, -5, -28.4, -14, -17.6], [H3, 1.4, 4, -29.4, -6, -32, -15.4, -24], [H3, 1.2, 3.6, -22.8, -3, -23, -8.6, -17.6], [H4, 1.2, 1, -31, -6, -31.6, -11.6, -27.4], [H3, 1.3, 9, -26.4, 14, -28, 18.2, -18], [H4, 1.1, 10.6, -31, 15, -31, 18, -25], [H, 2, 6.8, -22, 6.6, -28, 6.8, -32], [H, 1.4, 2, -35, -2, -39, -7, -39.4], [H, 1.3, 9.6, -34, 12.6, -38, 17, -37.4], [H, 1.2, -12, -34, -17, -36, -19, -34]]) ln(g, c, w, ...q);
  if (dm > 1) for (const [x, y, X, Y] of [[-13, -33, -18, -38], [-5, -36, -8, -42], [14, -34, 19, -40], [4, -18, 5, -10]]) ln(g, H, 2, x, y, X, Y);
  if (dm > 2) for (const [x, y, X, Y] of [[-19, -24, -24, -27], [19, -28, 24, -32], [10, -18, 11, -11]]) ln(g, H, 1.8, x, y, X, Y);
}

// Clem: broad round face, big grin, heavy straight brows, thick black hair swept forward in spikes
function headClem(g, f, dm = 0) {
  const [l, m, d] = LOOK.clem.skin, H = '#1a1518', H2 = '#2f2b33', H3 = '#565260';
  el(g, INK, -16.5, 2, 5.4, 7.8); el(g, m, -16.5, 2, 4.2, 6.6); ln(g, d, 1.4, -18, -2, -14, 1, -17, 6);
  const face = [[-17, -16], [-18, 4], [-16.5, 16], [-9, 25], [2, 29], [11, 27.5], [18.4, 19], [20, 5], [17.6, -14], [0, -20]];
  ob(g, face, 2.4); fb(g, d, face); fb(g, m, [[-12, -16], [-13, 4], [-11.5, 15], [-5, 23.4], [3, 27.2], [10.6, 26], [17.4, 18], [19.4, 5], [17, -14], [3, -20]]);
  fb(g, l, [[-5, -14], [-6, -4], [0, -1], [5, -5], [8, -14]]); el(g, l, -3, 7.6, 5.4, 4); el(g, l, 16.4, 6.6, 2.6, 4); el(g, l, 6.6, 23.2, 4.6, 1.9); ln(g, d, 1.1, -8, 24, 0, 27, 6, 26.8);
  if (f === 1 || f === 2) { el(g, INK, 7.6, 16.4, 7, 5); el(g, '#7c2a2a', 7.6, 17.8, 5.4, 3); fb(g, '#ffffff', [[1.8, 13], [2.6, 15.8], [12.8, 15.8], [13.6, 13]]); }
  else if (f === 4 || f === 5) { fb(g, INK, [[-3, 11.4], [1.4, 18.2], [7.4, 20], [13.4, 18], [17.4, 10.8]]); fb(g, '#ffffff', [[-.8, 12.8], [2.6, 16.6], [7.4, 17.8], [12.6, 16.4], [15.6, 12.2]]); ln(g, d, .8, 4, 13.6, 4.2, 16.6); ln(g, d, .8, 8.2, 13.8, 8.2, 17); ln(g, d, .8, 12, 13.4, 11.8, 16); ln(g, d, 1.4, -5.4, 8.6, -4.6, 12.8); ln(g, d, 1.2, 18.8, 8.4, 18.6, 11.6); ln(g, '#c96f5c', 1.6, 4, 20.8, 8, 21.6, 12, 20.4); }
  else { ln(g, '#c96f5c', 2.8, 2.6, 16.6, 7.6, 18.2, 13, 16); ln(g, INK, 1.2, .8, 15.4, 7.6, 16.4, 14.6, 14.4); }
  el(g, d, 10.4, 6.6, 6, 2.7); el(g, m, 10.4, 5, 5.4, 3.4); el(g, l, 11, 2.6, 2.6, 3.4); el(g, INK, 8, 7.8, 1.2, .8); el(g, INK, 13, 7.8, 1.1, .8);
  el(g, d, -4.6, 17.4, .8, .8); el(g, d, 2.4, 24.2, .8, .8);
  const mk1 = { cx: -5, cy: 7, x1: 1, x2: 14.6, ey: -2.4, mx: 8, my: 16 }; bruises(g, dm, mk1);
  if (f === 4 || f === 5) for (const [x, W] of [[1, 5], [14.8, 3.9]]) { fb(g, '#fff6ea', [[x - W + 1, -1.6], [x, -3.4], [x + W - .6, -1.8], [x, -.6]]); el(g, INK, x + .8, -1.9, 1.7, 1.4); ln(g, INK, 1.7, x - W, -1.2, x, -4.6, x + W, -1.6); ln(g, d, 1, x - W + 1.6, 1.4, x, 2, x + W - 1, 1); } else eyes(g, f, -2.4, 1, 14.6, 4.6, dm);
  const a = f === 1 ? 2.4 : f === 2 ? -1.5 : 0; ln(g, H, 3.2, -5.4, -8.4 - a * .5, 0, -10.8, 6.4, -8 + a); ln(g, H, 3, 10.6, -8 + a, 14.6, -10.6, 19, -8.6 - a * .5); sweat(g, dm, mk1);
  fb(g, H2, [[-19, -18], [-19.4, -3], [-16.6, 0], [-14, -3], [-13, -9], [-10, -19]]); ln(g, H3, 1, -17.4, -13, -17, -5);
  g.save(); g.translate(0, -14); g.scale(1, .87); g.translate(0, 14);
  const top = [[-19.6, -8], [-23, -20], [-20, -31], [-23, -36], [-14, -36], [-11, -42], [-3, -39], [4, -43], [9, -38], [18, -37], [22, -30], [30, -24], [25, -21], [27.6, -14], [20, -16.6], [17.4, -12], [12, -17.6], [7, -13.6], [3, -18.4], [-4, -14.6], [-8, -17], [-12, -8]];
  ob(g, top, 2.4); g.beginPath(); top.forEach(p => g.lineTo(...p)); g.closePath(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); g.fillStyle = H; g.fill();
  for (const q of [[[-17, -20], [-12, -34], [-4, -36], [-9, -24]], [[-5, -21], [2, -36], [10, -34], [4, -24]], [[8, -22], [14, -33], [22, -26], [18, -20]]]) fb(g, H2, q);
  for (const [x, y, q, w, X, Y] of [[-13, -19, -10, -30, -3, -35], [-3, -20, 2, -31, 10, -34], [5, -20, 11, -29, 19, -30], [13, -20, 18, -24, 25, -23]]) ln(g, H3, 1.3, x, y, q, w, X, Y);
  g.restore();
  if (dm > 1) for (const [x, y, X, Y] of [[-16, -33, -22, -41], [0, -40, -2, -48], [13, -37, 18, -44]]) ln(g, H, 2.4, x, y, X, Y);
}
// ---------- Clem's gear ----------
function clipArt(g) { // the group's favourite install: an inverter whose grey conduit has been bent round into a giant paper clip
  for (const [w, c] of [[9.4, INK], [6.2, '#8d9099'], [2, '#d5dbe8']]) { g.save(); if (w < 3) g.translate(-.6, -1.3); g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(-14, 7); g.lineTo(17, 7); g.arc(17, 0, 7, Math.PI / 2, -Math.PI / 2, true); g.lineTo(-17, -7); g.arc(-17, 3.5, 10.5, -Math.PI / 2, Math.PI / 2, true); g.lineTo(21, 14); g.arc(21, -1, 15, Math.PI / 2, -Math.PI / 2, true); g.lineTo(-10, -16); g.stroke(); g.restore(); }
  for (const [x, y] of [[4, -16], [12, 14], [-8, 14], [2, -7]]) { RB(g, INK, x - 3.4, y - 5.4, 6.8, 10.8); RB(g, '#d5dbe8', x - 2.2, y - 4.2, 4.4, 8.4); } // couplings
  RB(g, INK, -34, -27, 27, 23); RB(g, '#d5dbe8', -32, -25, 23, 19); RB(g, '#ffffff', -32, -25, 23, 5); RB(g, INK, -27, -19, 13, 8); RB(g, '#3ddc84', -25.6, -17.6, 10, 5); // the inverter
}
function paddleArt(g) { // pickleball paddle, gripped at 0, face out to 50
  RB(g, INK, -11, -5, 26, 10); RB(g, '#3b3d45', -9, -3.4, 22, 6.8); for (let i = 0; i < 4; i++) ln(g, '#8d9099', 1.2, -7 + i * 5, -3, -4 + i * 5, 3);
  const o = [[12, -6], [18, -17], [44, -18], [53, -11], [53, 11], [44, 18], [18, 17], [12, 6]]; ob(g, o, 3.4); fb(g, '#0b5a34', o); fb(g, '#3fc46a', [[17, -8], [21, -14], [43, -15], [49, -9], [49, 9], [43, 15], [21, 14], [17, 8]]); fb(g, '#ffd23f', [[24, -14.4], [32, -15], [27, 14.6], [20, 13]]); ln(g, '#ffffff', 2, 38, -12, 46, -7);
}
function ballArt(g, k = 1) { el(g, INK, 0, 0, 8.4 * k, 8.4 * k); el(g, '#c9e84a', 0, 0, 6.8 * k, 6.8 * k); el(g, '#f2ff9a', -2 * k, -2.4 * k, 3.4 * k, 2.8 * k); for (const [x, y] of [[-3.4, 1.6], [0, -.6], [3.4, 1], [.4, 3.8], [2.6, -3.6]]) el(g, '#5c7a1e', x * k, y * k, 1.1 * k, 1.1 * k); }
function bagArt(g) { // knotted takeaway bag with green leaves, held by the handles at 0,0
  const o = [[-5, -2], [-9, 14], [-19, 24], [-21, 44], [-13, 53], [13, 53], [21, 44], [19, 24], [9, 14], [5, -2]]; ob(g, o, 2.8); fb(g, '#d5dbe8', o); fb(g, '#ffffff', [[-3, 0], [-6, 15], [-16, 26], [-17, 42], [2, 48], [14, 40], [12, 24], [5, 14], [3, 0]]); ln(g, '#a4aec6', 1.4, 0, 6, -4, 18, -6, 28); ln(g, '#a4aec6', 1.2, 3, 8, 8, 20, 9, 30);
  for (const [x, y, a] of [[-7, 34, -.5], [6, 38, .6], [-1, 27, .1], [2, 46, 1.2]]) { el(g, '#4fae5a', x, y, 5, 2.2, a); ln(g, '#2c7a3c', .8, x - 3.6 * Math.cos(a), y - 3.6 * Math.sin(a), x + 3.6 * Math.cos(a), y + 3.6 * Math.sin(a)); }
}
function binArt(g, open) { // kerbside wheelie bin, 50 tall, centred on 0
  RB(g, INK, -21, -24, 42, 50); g.fillStyle = '#2f7a46'; g.beginPath(); [[-19, -20], [19, -20], [16, 24], [-16, 24]].forEach(p => g.lineTo(...p)); g.fill(); RB(g, '#4fae5a', -17, -18, 9, 40); for (const x of [-3, 6]) RB(g, '#1d5a34', x, -14, 2.4, 34); g.save(); if (open) { g.translate(-20, -24); g.rotate(-1.1); g.translate(20, 24); } RB(g, INK, -24, -32, 48, 11); RB(g, '#e8b34a', -22, -30, 44, 7); RB(g, '#ffe48a', -22, -30, 44, 2.4); g.restore(); el(g, INK, -14, 25, 7, 7); el(g, '#5f626b', -14, 25, 3.2, 3.2);
}
function droneArt(g, t = 0) { // four-rotor camera drone, 96 wide, grips hang under the middle
  for (const x of [-40, 40]) { ln(g, INK, 7, 0, 0, x, -7); ln(g, '#8d9099', 3.6, 0, 0, x, -7); RB(g, INK, x - 4, -14, 8, 11); const w = 24 * Math.abs(Math.cos(t * 1.3)) + 5; g.globalAlpha = .35; el(g, '#bfe4ff', x, -16, 26, 4); g.globalAlpha = 1; ln(g, INK, 4, x - w, -16, x + w, -16); ln(g, '#d5dbe8', 1.8, x - w, -16, x + w, -16); }
  const o = [[-19, -8], [19, -8], [23, 2], [13, 10], [-13, 10], [-23, 2]]; ob(g, o, 3); fb(g, '#d5dbe8', o); fb(g, '#ffffff', [[-16, -6], [15, -6], [18, 0], [-18, 0]]); el(g, INK, 9, 7, 5.4, 5.4); el(g, '#58c8ff', 9.6, 7, 3, 3); el(g, t % 10 < 5 ? '#ff3b2e' : '#3ddc84', -12, 3, 2, 2);
}
// the leopard mask: an original big-cat head, mouth open in a roar. f 1 and 2 roar wider
function headCat(g, f) {
  const [fu, lt, dk, dd, sp, wh, cr, tg, mo, ey] = CATPAL, o = f === 1 || f === 2 || f === 4 ? 9 : 5;
  for (const [x, y, s] of [[-17, -31, .9], [4, -36, 1]]) { const e = [[x - 8 * s, y + 8], [x - 2 * s, y - 10 * s], [x + 9 * s, y + 6]]; ob(g, e, 2.4); fb(g, fu, e); fb(g, tg, [[x - 4 * s, y + 5], [x - 1 * s, y - 4 * s], [x + 5 * s, y + 4]]); }
  const ruff = [[-26, 4], [-24, 26], [-16, 22], [-10, 31], [-2, 24], [5, 31], [11, 22], [8, 14], [-6, 16], [-20, 10]]; ob(g, ruff, 2.4); fb(g, lt, ruff); fb(g, cr, [[-20, 14], [-16, 21], [-10, 27], [-3, 21], [4, 26], [6, 18], [-8, 18]]);
  const jaw = [[12, 9], [36, 8 + o], [35, 14 + o], [24, 20 + o * .5], [10, 20], [4, 14]]; ob(g, jaw, 2.4); fb(g, fu, jaw); fb(g, wh, [[18, 12 + o * .6], [34, 10 + o], [33, 14 + o], [24, 18 + o * .5], [16, 17]]);
  fb(g, mo, [[13, 9], [38, 3], [36, 9 + o], [20, 12 + o * .4]]); el(g, tg, 27, 8 + o * .6, 7, 2.6 + o * .2, -.12);
  for (const [x, y, h] of [[33, 4, 6], [23, 6.6, 5]]) { fb(g, '#ffffff', [[x - 2, y], [x + 2, y - .4], [x, y + h]]); } for (const [x, y, h] of [[32, 8 + o, -5], [24, 10 + o * .6, -4]]) fb(g, '#ffffff', [[x - 2, y], [x + 2, y + .4], [x, y + h]]);
  const top = [[-25, 8], [-26, -10], [-20, -26], [-8, -35], [6, -37], [18, -32], [26, -22], [30, -13], [38, -9], [41, -2], [38, 4], [30, 5], [14, 9], [4, 14], [-8, 16], [-20, 12]]; ob(g, top, 2.6); fb(g, fu, top);
  fb(g, lt, [[-6, -30], [6, -33], [17, -29], [24, -20], [27, -12], [14, -14], [2, -20], [-8, -22]]); fb(g, dk, [[-24, 4], [-25, -10], [-20, -20], [-16, -6], [-14, 8]]);
  fb(g, wh, [[22, -6], [36, -8], [40, -2], [37, 3], [28, 4], [20, 4]]); fb(g, cr, [[14, 2], [22, -2], [26, 3], [16, 8]]);
  fb(g, '#2a1a14', [[34, -11], [40, -8], [41, -3], [36, -4]]); ln(g, '#2a1a14', 1.4, 38, -3, 37, 2);
  for (const [x, y] of [[-14, -18], [-4, -26], [6, -28], [-18, -4], [-8, -12], [3, -18], [-10, 4], [14, -24], [-20, -14], [-2, -4], [10, -12]]) { el(g, sp, x, y, 3.4, 2.7, .3); el(g, dd, x + .3, y, 1.8, 1.3, .3); }
  for (const [x, y] of [[18, -20], [22, -14], [16, -16]]) el(g, sp, x, y, 1, 1);
  fb(g, ey, [[13, -17], [19, -21], [26, -18], [19, -14.5]]); ln(g, INK, 1.6, 19.5, -20.4, 19.5, -15); ln(g, sp, 2.6, 11, -20, 19, -24, 27, -19.5); ln(g, sp, 1.6, 26, -16, 32, -11);
  for (const y of [-1, 2, 5]) ln(g, '#ffffff', .8, 33, y, 44, y * 1.6 - 2);
}
// Allan: side-swept fringe, black rectangular glasses, moustache and chin stubble
function headAllan(g, f) {
  const [l, m, d] = LOOK.allan.skin;
  el(g, INK, -15, 2, 5, 7.2); el(g, m, -15, 2, 3.8, 6); ln(g, d, 1.3, -16.5, -1, -13, 1, -15.5, 5);
  const face = [[-16, -16], [-16.5, 4], [-13, 17], [-3, 26], [8, 26.5], [16, 18], [18.5, 4], [17, -14], [0, -20]];
  ob(g, face, 2.4); fb(g, d, face); fb(g, m, [[-10, -16], [-10.5, 4], [-7, 16], [1, 24.5], [9, 25], [15, 17], [18, 4], [16.5, -14], [3, -20]]);
  fb(g, l, [[-5, -16], [-5, -8], [4, -7], [13, -8], [15, -15], [4, -19]]); fb(g, l, [[-5, 5], [0, 10], [4, 5]]); el(g, l, 15.5, 6, 1.8, 2.6);
  // stubble: moustache and chin
  for (let i = 0; i < 9; i++) ln(g, '#54484a', .9, 1 + i * 1.7, 10.4 + Math.abs(i - 4.5) * .45, .6 + i * 1.8, 12 + Math.abs(i - 4.5) * .45); fb(g, d, [[1, 20], [6, 19], [12, 19.6], [10, 25], [3, 25]]); for (let i = 0; i < 6; i++) ln(g, '#352b2d', 1, 2 + i * 1.6, 21, 2.6 + i * 1.4, 24.4);
  if (f === 1 || f === 2) { el(g, INK, 8, 15.6, 6, 4.4); el(g, '#7c2a2a', 8, 16.8, 4.6, 2.6); fb(g, '#ffffff', [[3, 12.4], [4, 15], [12.6, 15], [13.4, 12.4]]); }
  else if (f === 4) { fb(g, INK, [[-1, 12], [3, 18.6], [13, 18], [16.5, 11.4]]); fb(g, '#ffffff', [[1, 12.8], [4.4, 16.4], [12, 16], [15, 12.4]]); }
  else { ln(g, '#c96f5c', 2.4, 3.5, 15.4, 8, 16.6, 13, 14.8); ln(g, INK, 1, 3, 14.4, 8, 15.2, 14, 13.8); }
  el(g, d, 10, 6, 4.8, 2.4); el(g, m, 10, 4.4, 4.2, 2.8); el(g, l, 10.8, 2, 1.9, 3.4); el(g, INK, 8, 7, 1, .7); el(g, INK, 12.3, 7, .9, .7);
  eyes(g, f === 4 ? 0 : f, -1.5, 1.2, 14, 4);
  ln(g, '#352b2d', 2.2, -5, -8.4, 0, -10.6, 6, -8.6); ln(g, '#352b2d', 2.1, 11, -8.6, 14.5, -10.4, 18, -8.6);
  // glasses
  g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(-5, -5.4, 12.6, 8.6); g.strokeRect(10.4, -5.4, 9, 8.6); ln(g, INK, 2.2, 7.6, -3.4, 10.4, -3.4); ln(g, INK, 2.4, -5, -3.6, -14, -2.4); ln(g, '#e2622e', 1.4, -10, -2.6, -14, -1.8); ln(g, '#bfe4ff', 1.1, -3.4, 1, 0, -3.8); ln(g, '#bfe4ff', 1, 12, 1, 14.4, -3.8);
  fb(g, '#352b2d', [[-18, -17], [-17.5, -2], [-14, -1], [-12, -8], [-9, -18]]);
  const top = [[-18.5, -9], [-21, -22], [-14, -33], [0, -36.5], [13, -33], [20, -24], [19.5, -11], [16.5, -14], [14, -21], [6, -23], [-3, -21], [-6, -13], [-9, -9], [-10, -15], [-13, -7]];
  ob(g, top, 2.4); fb(g, '#1a1518', top); fb(g, '#352b2d', [[-15, -22], [-7, -31], [6, -32], [14, -27], [4, -27], [-7, -23]]); ln(g, '#54484a', 1.3, -11, -26, -2, -32, 8, -30.5); ln(g, '#54484a', 1.1, -10, -22, -1, -27.5, 10, -26.5); ln(g, '#1a1518', 1.4, 6, -34, 10, -38, 13, -36);
}
// a plain curved-brim cap in any colour: c = [light, base, dark]
function capHat(g, c, dm, dy = 0) {
  g.save(); g.translate(0, dy); if (dm > 1) g.rotate(dm > 2 ? -.12 : -.06);
  const crown = [[-20, -7], [-21, -19], [-13, -30], [3, -33], [17, -27], [21, -14], [10, -13.5], [-6, -12]]; ob(g, crown, 2.4); fb(g, c[2], crown);
  fb(g, c[1], [[-15, -13], [-14, -23], [-3, -31], [10, -29], [18, -21], [19, -15], [4, -14]]); fb(g, c[0], [[0, -23], [4, -29], [12, -26], [15, -19], [8, -18]]); ln(g, c[2], 1, -2, -32, -7, -22, -5, -13); el(g, c[1], 0, -32, 2.2, 1.2);
  const brim = [[-4, -15], [8, -20], [23, -19], [35, -11.5], [36, -7], [27, -10], [12, -12], [0, -10.5]]; ob(g, brim, 2.2); fb(g, c[2], brim); fb(g, c[1], [[4, -15.5], [12, -18.5], [24, -17], [33, -11.4], [24, -12.8], [12, -14.4]]); g.restore();
}
// James: square jaw, fair skin, light eyes, short brown sides, ginger moustache and goatee, black cap. face 5 is the smirk.
function headJames(g, f, dm = 0) {
  const [l, m, d] = LOOK.james.skin;
  el(g, INK, -15.5, 1.5, 5.2, 7); el(g, m, -15.5, 1.5, 4, 5.8); ln(g, d, 1.3, -17, -2, -13, 0, -16, 5);
  const face = [[-16, -15], [-17, 4], [-14, 17], [-5, 25], [8, 27], [16, 21], [19, 6], [17.5, -13], [0, -18]];
  ob(g, face, 2.4); fb(g, d, face); fb(g, m, [[-11, -15], [-11.5, 4], [-9, 16], [0, 24], [9, 25.5], [15, 19], [18.5, 5], [17, -13], [3, -18]]);
  fb(g, l, [[-5, -10], [-5, 3], [0, 7], [5, 1], [7, -9]]); fb(g, l, [[11.5, -9], [14, 4], [17, 3], [17, -9]]); el(g, '#eaab8a', -3, 7, 4, 2);
  fb(g, '#4f3222', [[-17.5, -14], [-17, 0], [-13.5, 1], [-12, -13]]); ln(g, '#7a5236', 1.3, -15.5, -12, -15, -2);
  // goatee and moustache
  fb(g, '#a5673c', [[1, 20], [5, 18.6], [12, 18.6], [15, 20.5], [13, 27], [7, 29], [2, 26.5]]); fb(g, '#cc8f58', [[4, 20.6], [11, 20], [11, 24], [6, 25.4]]); for (const x of [3, 6.5, 10, 13]) ln(g, '#7a5236', .9, x, 21.5, x - .3, 27);
  if (f === 1 || f === 2) { el(g, INK, 8.6, 16, 6, 4.4); el(g, '#7c2a2a', 8.6, 17, 4.6, 2.8); fb(g, '#ffffff', [[3.6, 13], [4.4, 15.4], [13, 15.4], [13.6, 13]]); }
  else if (f === 4) { fb(g, INK, [[0, 13], [4, 19], [13, 18.4], [16.5, 12.4]]); fb(g, '#ffffff', [[2, 13.8], [5, 17], [12, 16.6], [15, 13.4]]); }
  else if (f === 5) { ln(g, INK, 1.8, 2, 16.6, 9, 17.6, 17, 12.2); ln(g, '#c96f5c', 1.8, 4, 18.4, 9, 19, 14, 16); ln(g, d, 1.3, 17.6, 9.4, 19, 12, 17, 14); }
  else { ln(g, '#c96f5c', 2.2, 4, 16.8, 9, 17.8, 14, 16.4); ln(g, INK, 1.1, 3, 15.6, 9, 16.4, 15, 15.2); }
  fb(g, '#a5673c', [[-.5, 14.6], [2, 10], [8.5, 8.6], [15.5, 9.8], [18, 14], [13, 12.8], [8.6, 12.4], [4, 13.4]]); fb(g, '#cc8f58', [[4, 11], [9, 9.8], [14, 11], [9, 11.6]]);
  el(g, d, 10.6, 5, 4.6, 2.3); el(g, m, 10.6, 3.2, 4, 2.9); el(g, l, 11.4, .6, 1.9, 3.8); el(g, INK, 8.6, 6, 1, .7); el(g, INK, 12.9, 6, .9, .7);
  const mk1 = { cx: -4, cy: 6, x1: 1.6, x2: 14.4, ey: -3, mx: 8.6, my: 15.5 }; bruises(g, dm, mk1); eyes(g, f === 5 ? 0 : f, -3, 1.6, 14.4, 4.3, dm);
  if (dm < 2 && [0, 1, 5].includes(f)) { el(g, '#6f9ab0', 1.9, -2.9, .9, 1.1); } if (f === 5) { ln(g, m, 2, -2.6, -5, 1.6, -4.8, 5.6, -4.8); ln(g, INK, 1.2, -2.6, -3.9, 1.6, -4, 5.6, -3.6); }
  const a = f === 1 ? 2 : f === 2 ? -1.5 : 0; ln(g, '#7a5236', 2.3, -4, -8.4 - a * .5, 1, -10.6, 6.4, -8.2 + a); ln(g, '#7a5236', 2.2, 11, -8.2 + a - (f === 5 ? 3 : 0), 14.6, -10.6 - (f === 5 ? 3 : 0), 18.4, -8.6 - a * .5 - (f === 5 ? 1.5 : 0));
  sweat(g, dm, mk1); capHat(g, ['#5f626b', '#26272d', '#17181c'], dm);
}
// Dan: beige cap, clear round glasses, curls behind the ears, brown moustache and stubble
function headDan(g, f, dm = 0) {
  const [l, m, d] = LOOK.dan.skin;
  for (const [x, y, R] of [[-19, 0, 5], [-21, 6, 5.4], [-18, 12, 5], [-16, -6, 5]]) { el(g, INK, x, y, R + 1.2, R + 1.2); } for (const [x, y, R] of [[-19, 0, 5], [-21, 6, 5.4], [-18, 12, 5], [-16, -6, 5]]) { el(g, '#3d261a', x, y, R, R); el(g, '#5c3b28', x + .8, y - 1, R * .62, R * .55); ln(g, '#8a5a3c', 1, x - 2, y + 1, x, y - 2, x + 2.5, y); }
  el(g, INK, -14.5, 2, 4.8, 6.6); el(g, m, -14.5, 2, 3.6, 5.4);
  const face = [[-15, -15], [-16, 5], [-12, 18], [-2, 25.5], [9, 26], [16.5, 18], [19, 4], [17.5, -13], [0, -18]];
  ob(g, face, 2.4); fb(g, d, face); fb(g, m, [[-10, -15], [-11, 5], [-7, 17], [1, 24], [9.5, 24.5], [15.5, 17], [18.4, 4], [17, -13], [3, -18]]); fb(g, l, [[-4, -10], [-5, 3], [0, 6], [5, 1], [7, -9]]); fb(g, l, [[12, -9], [14.4, 3], [17, 2], [17, -9]]);
  for (let i = 0; i < 26; i++) { const a = -2.75 + i * .098, R = 17 + (i % 3) * 1.6; ln(g, i % 2 ? '#8a5a3c' : '#5c3b28', 1, 3 - Math.cos(a + 1.5) * R * .82, 8 + Math.abs(Math.sin(a + 3.05)) * 15 + (i % 3), 3 - Math.cos(a + 1.5) * R * .82 + .5, 10.6 + Math.abs(Math.sin(a + 3.05)) * 15 + (i % 3)); }
  if (f === 1 || f === 2) { el(g, INK, 8.6, 15.8, 6, 4.4); el(g, '#7c2a2a', 8.6, 17, 4.6, 2.6); fb(g, '#ffffff', [[3.6, 12.6], [4.4, 15.2], [13, 15.2], [13.6, 12.6]]); }
  else { fb(g, INK, [[0, 13], [4, 18.6], [13, 18], [16.5, 12.4]]); fb(g, '#ffffff', [[2, 13.8], [5, 16.8], [12, 16.4], [15, 13.4]]); }
  fb(g, '#5c3b28', [[-1.5, 14.4], [1, 9.4], [8.6, 8], [16, 9.2], [19, 14], [13, 12.8], [8.6, 12.4], [4, 13.4]]); ln(g, '#8a5a3c', 1.2, 3, 11, 8.6, 9.8, 14, 11);
  el(g, d, 10.6, 4.8, 4.6, 2.3); el(g, m, 10.6, 3, 4, 2.9); el(g, l, 11.4, .6, 1.8, 3.6);
  eyes(g, f === 4 ? 0 : f, -2.6, 1.4, 14.4, 4); ln(g, '#5c3b28', 2.2, -4, -8.6, 1, -10.4, 6, -8.4); ln(g, '#5c3b28', 2.1, 11, -8.4, 14.6, -10.2, 18, -8.4);
  g.strokeStyle = '#d9e2ea'; g.lineWidth = 1.7; for (const [x, R] of [[1.4, 6.6], [14.6, 5]]) { g.beginPath(); g.ellipse(x, -2.2, R, 6, 0, 0, 7); g.stroke(); } ln(g, '#d9e2ea', 1.6, 8, -3, 9.8, -3); ln(g, '#d9e2ea', 1.6, -5, -3, -13, -1.6); ln(g, '#ffffff', 1.1, -2, -.5, .5, -5.5);
  { const q = { cx: -4, cy: 6, x1: 1.4, x2: 14.4, ey: -2.6, mx: 8.6, my: 15 }; bruises(g, dm, q); sweat(g, dm, q); if (dm > 1) { ln(g, '#ffffff', 1, 12, -6, 15, -2, 13.6, 2); ln(g, '#ffffff', 1, 15, -2, 18, -4); } }
  capHat(g, ['#f3e4c6', '#dcc49a', '#a88c62'], dm);
}
// Sergie: long face, thick dark wavy hair swept back off the forehead, heavy moustache
function headSergie(g, f) {
  const [l, m, d] = LOOK.sergie.skin, H = '#1f1714', H2 = '#3a2a24', H3 = '#5e463a';
  const back = [[-16, -20], [-24, -10], [-25, 4], [-20, 14], [-14, 10], [-11, -8]]; ob(g, back, 2.4); fb(g, H, back); ln(g, H3, 1.2, -20, -8, -22, 2, -18, 9);
  el(g, INK, -14.5, 2, 5, 7.2); el(g, m, -14.5, 2, 3.8, 6); ln(g, d, 1.3, -16, -1, -12.5, 1, -15, 5);
  const face = [[-15, -16], [-15.5, 4], [-11.5, 17], [-2.5, 26], [8, 27.4], [15.5, 19], [18, 4], [17, -14], [0, -20]];
  ob(g, face, 2.4); fb(g, d, face); fb(g, m, [[-9, -16], [-9.5, 4], [-5.6, 16], [1.4, 25], [9, 26], [15, 18], [17.5, 4], [16.5, -14], [3, -20]]); fb(g, l, [[-3, -14], [-4, 2], [0, 7], [5, 1], [8, -13]]); fb(g, l, [[11, -12], [13.5, 5], [16.5, 3], [16, -12]]); el(g, l, 7.5, 22, 3.4, 1.9);
  if (f === 1 || f === 2) { el(g, INK, 8.4, 17, 5.4, 4.2); el(g, '#7c2a2a', 8.4, 18, 4.2, 2.6); fb(g, '#ffffff', [[4, 14], [4.6, 16.2], [12.4, 16.2], [13, 14]]); }
  else if (f === 4) { fb(g, INK, [[1, 14.4], [4.6, 19.4], [12.4, 19], [15.6, 13.8]]); fb(g, '#ffffff', [[3, 15], [5.4, 17.8], [11.6, 17.4], [14, 14.6]]); }
  else { ln(g, '#c96f5c', 2.2, 5, 17.6, 9, 18.6, 13, 17.2); ln(g, INK, 1.1, 4, 16.4, 9, 17.2, 14, 16); }
  fb(g, H, [[-.6, 15.4], [1.6, 10.6], [8.6, 9], [15.4, 10.4], [18, 14.8], [13, 13.8], [8.6, 13.2], [4, 14.4]]); ln(g, H3, 1.1, 3, 12, 8.6, 10.6, 14, 12);
  el(g, d, 10.4, 5.6, 4.4, 2.2); el(g, m, 10.4, 3.8, 3.8, 2.8); el(g, l, 11.2, 1, 1.8, 3.6); el(g, INK, 8.6, 6.5, 1, .7); el(g, INK, 12.6, 6.5, .9, .7);
  fb(g, m, [[-10, -12], [-8, -25], [6, -28], [18, -22], [17.6, -10], [4, -8]]); fb(g, l, [[-2, -12], [2, -20], [9, -20], [8, -11]]); ln(g, INK, 2, 18, -22, 17.6, -12);
  eyes(g, f === 4 ? 0 : f, -2.5, 1.5, 14, 4.2); ln(g, H, 2.8, -4, -8.2, 1, -10.4, 6.4, -8); ln(g, H, 2.6, 10.8, -8, 14.4, -10, 18, -8.4);
  const top = [[-18, -4], [-21, -18], [-17, -31], [-6, -37], [8, -36], [18, -29], [20, -18], [17, -13], [14, -21], [6, -25], [-2, -22], [-8, -14], [-12, -5]]; ob(g, top, 2.4); fb(g, H, top);
  fb(g, H2, [[-15, -14], [-13, -28], [-3, -33], [-9, -22]]); fb(g, H2, [[0, -31], [10, -32], [16, -25], [8, -27]]); ln(g, H3, 1.4, -14, -17, -10, -28, 1, -33); ln(g, H3, 1.3, -9, -18, -4, -27, 8, -31); ln(g, H3, 1.2, 4, -25, 12, -30, 17, -22); ln(g, H, 2, 15, -21, 20, -16, 18, -8);
}
// Arbess: broad cheeks, strong level brows, short black hair brushed up and forward. sk and mad swap in the furious version
function headVince(g, f, D = 0) { // traced from his photos: short brushed-up hair with set-back corners, tall forehead, ears that stand out, square tapered jaw, big aviators
  const [l, m, d] = LOOK.vince.skin, H = '#121118', H2 = '#2b2b36', H3 = '#5a6074', F1 = '#262228', F2 = '#4c3c38', M1 = '#b98058';
  const ear = [[-14.6, -4], [-19, -5], [-23.4, -2.6], [-24, 2.4], [-21.4, 8], [-17.6, 11.8], [-14.4, 10.6]]; ob(g, ear, 2.2); fb(g, m, ear); fb(g, d, [[-16, -1.6], [-20, -2], [-21, 1.4], [-18.6, 6.6], [-16, 6.6]]); ln(g, l, 1.3, -22.4, -1.6, -22.6, 2.4, -20.4, 7);
  const face = [[-17, -22], [-17, -4], [-16, 7], [-15, 14], [-13.6, 19.6], [-9.4, 23.6], [-2, 27.6], [1.4, 30.6], [5, 32.2], [12.6, 32.2], [15.8, 30.4], [17.8, 25.4], [20, 20.4], [20.9, 11], [21, 0], [20.4, -22], [2, -31]];
  ob(g, face, 2.4); fb(g, d, face); fb(g, m, [[-14.6, -22], [-14.6, -4], [-13.2, 7], [-12, 13], [-10.4, 17.6], [-6.4, 21.2], [.4, 25], [3, 28.4], [6, 30.2], [12, 30.2], [14.8, 28.6], [16.8, 24.4], [19.2, 19.6], [20.2, 11], [20.4, 0], [19.8, -22], [3, -31]]);
  fb(g, l, [[-10.4, -23], [-11, -13], [-3, -10], [9, -10.6], [18, -13], [17.4, -24], [5, -27.6]]); fb(g, l, [[-9.6, 7.4], [-4, 7.8], [-.6, 10.6], [-3.4, 14], [-8, 12.4]]); fb(g, l, [[16.4, 6.4], [19.6, 5.4], [19, 11], [16.6, 11.4]]); fb(g, l, [[3.8, 24.4], [8.8, 23.8], [13.8, 24.2], [12.8, 28.4], [5.2, 28.6]]); fb(g, M1, [[-12, 9], [-7.4, 12], [-3.4, 17], [-2, 21.4], [-6.6, 20], [-11, 16.6]]); ln(g, l, 1.3, -11.4, 18.6, -6.2, 22.6, .6, 26);
  // mouth
  if (f === 4 || f === 5) { const M = [[-1.4, 12.4], [3.4, 14], [8.4, 14.4], [13.4, 13.6], [17.4, 11.6], [15.8, 17.6], [11.4, 21], [6.8, 21.2], [2, 18.6]]; ob(g, M, .9); fb(g, '#a8584e', M); fb(g, '#ffffff', [[.2, 13.5], [4, 15], [8.6, 15.3], [13.2, 14.5], [16.2, 12.9], [14.4, 16.8], [11, 18.6], [7, 18.8], [3, 17]]); for (const x of [4.4, 7.4, 10.4, 13]) ln(g, '#c9c4c4', .7, x, 15.4, x, 18.2); ln(g, '#d98a78', 1.5, 5, 20.4, 8.8, 21, 12.4, 19.8); ln(g, d, 1.5, .6, 8.6, -3.2, 11.6, -4, 16, -2.4, 19); ln(g, d, 1.3, 16.8, 8, 19, 11, 18.6, 15); ln(g, M1, 1.2, -6.4, 9.4, -7.6, 14); }
  else if (f === 1 || f === 2) { el(g, INK, 8.6, 18, 5.8, 4.5); el(g, '#7c2a2a', 8.6, 19.2, 4.3, 2.6); fb(g, '#ffffff', [[4, 14.9], [4.8, 17], [12.4, 17], [13.2, 14.9]]); ln(g, d, 1.2, .4, 9, -1.4, 13.6); }
  else if (f === 3) { fb(g, INK, [[2.6, 18], [6, 15.8], [10, 16.6], [14, 16], [12, 20.4], [5.6, 20.4]]); ln(g, '#ffffff', 1.3, 5, 17.6, 12, 17.6); }
  else { fb(g, '#a8584e', [[1, 17], [5.8, 15.2], [8.6, 15.9], [11.4, 15], [16, 16.6], [12, 19.2], [5.4, 19.3]]); fb(g, '#cf8272', [[3.8, 17.5], [8.6, 17.7], [13.6, 17.2], [11.4, 19.6], [8.6, 20.2], [5.8, 19.6]]); ln(g, INK, 1.1, 1, 17, 8.6, 17.1, 15.8, 16.4); ln(g, M1, 1.3, 1, 9.6, -1.4, 13.4); ln(g, M1, 1.2, 5.4, 22.6, 8.6, 23, 11.4, 22.4); }
  // nose: straight bridge, neat rounded tip
  fb(g, M1, [[10.4, 0], [14, 7], [12.6, 11], [8.4, 11.9], [3.6, 10.8], [3.8, 8.4]]); fb(g, m, [[7, -3], [12, 6], [11.8, 9.6], [8, 10.4], [4.6, 9.4], [5.4, 6]]); fb(g, l, [[7.6, -4], [7, 5], [9.4, 8.6], [11, 6.4], [10, -4]]); el(g, INK, 5.8, 10.8, 1.1, .65); el(g, INK, 11, 10.8, 1, .65);
  const mk = { cx: -6, cy: 12, x1: 0, x2: 15, ey: -1, mx: 8, my: 17.6 }; bruises(g, Math.min(D, 1), mk); if (D > 1) el(g, BRUISE[2], 13.4, 18, 1.9, 1.4); sweat(g, D, mk);
  const up = f === 1 ? 1.8 : f === 2 ? -1.2 : 0; ln(g, H, 2.5, -8.6, -10 - up * .4, -2.6, -12.2, 4, -10.8 + up); ln(g, H, 2.3, 10.8, -11 + up, 15.4, -12.6, 20, -10.6);
  // aviators, a touch tilted the way he wears them
  g.save(); if (D > 2 || f === 3) { g.translate(0, 2.4); g.rotate(.12); }
  ln(g, INK, 2.8, -9, -6, -20, -3.4); ln(g, '#a4aec6', 1.2, -10.4, -5.8, -19.4, -3.7);
  const L1 = [[-10.4, -7.4], [-4, -8.6], [3, -8], [4.8, -5], [3.8, .6], [0, 5], [-4.4, 6.4], [-8.6, 3.6], [-10.6, -2]], L2 = [[9.2, -8.2], [15, -9.2], [20.6, -8.6], [22.2, -5], [21.4, .4], [18.6, 4], [14.8, 3.8], [11, .4], [9, -4.4]];
  ln(g, INK, 1.9, -3, -9, 7, -9.7, 16, -9.6); ln(g, INK, 1.4, 4.4, -4, 6.8, -5.4, 9.4, -4.2);
  for (const q of [L1, L2]) { ob(g, q, 1.5); fb(g, '#16181d', q); } fb(g, '#343b46', [[-8.8, -5.8], [-1, -7], [-4, -1.4], [-8.8, .6]]); fb(g, '#343b46', [[11, -6.6], [17.4, -7.6], [15, -2.4], [11.6, -2]]); ln(g, '#8d98ac', 1.3, -7.6, -4.6, -3, -5.8); ln(g, '#8d98ac', 1.1, 12, -5.6, 15.4, -6.3); ln(g, '#5a6074', 1.1, -5, 4, -.6, 2.8, 2, -.4);
  if (D > 1) { ln(g, '#a4aec6', 1, 2, -6, -1, -2, 1, 1, -2, 4.6); ln(g, '#a4aec6', 1, -1, -2, -6, -.6); } if (D > 2) { ln(g, '#a4aec6', 1, 20, -6, 16, -3, 17.6, 2); ln(g, '#a4aec6', 1, 16, -3, 12.6, -1.4); } g.restore();
  // hair: clipped tight at the side, short on top and brushed up off the forehead
  const hair = [[-16, -3], [-20, -5.4], [-21.6, -12], [-21.6, -22], [-19.4, -29.6], [-15, -34], [-13, -37.4], [-9.4, -37.6], [-6.4, -40.4], [-2, -39.8], [1, -41.6], [5, -40], [9, -40.2], [11.6, -37.2], [15.4, -35], [17, -31.6], [20, -28], [20.6, -23], [22, -18], [21, -11], [19.4, -12], [18.6, -18], [16.2, -23.6], [12.6, -26.4], [8, -24.8], [3, -25.2], [-2.6, -25], [-8, -24.6], [-11.6, -23], [-12, -17.4], [-15, -12.6], [-14.6, -7]];
  const P = q => { g.beginPath(); q.forEach(e => g.lineTo(...e)); g.closePath(); }; P(hair); g.lineJoin = 'round'; g.lineWidth = 4.2; g.strokeStyle = INK; g.stroke(); g.fillStyle = H; g.fill();
  g.save(); P(hair); g.clip(); fb(g, F2, [[-24, -2], [-24, -13], [-16, -14], [-11, -14], [-13, -1]]); fb(g, F1, [[-24, -8], [-24, -19], [-17, -21], [-10, -20], [-11, -11], [-17, -8]]); for (let i = 0; i < 6; i++) ln(g, F2, .8, -20.6 + i * 1.5, -13, -20 + i * 1.5, -17.4); g.restore();
  fb(g, H2, [[-15, -25], [-13.6, -32], [-6, -36.4], [3, -37.8], [11, -34.8], [16, -28.6], [12, -29], [6, -28], [-2, -28.4], [-9, -27.4]]);
  for (const [c, w, ...q] of [[H3, 1.4, -9, -26.4, -12, -29, -13.4, -32.6], [H3, 1.4, -3.4, -27, -7, -31, -8, -35.6], [H3, 1.4, 3, -27, .4, -32, .4, -37.4], [H3, 1.4, 9, -27, 7.4, -32, 8, -37], [H3, 1.3, 14, -27.6, 13, -31, 14, -34], ['#98a4b4', 1, -1.6, -31.6, -3.6, -36], ['#98a4b4', 1, 5, -31.6, 4.4, -37]]) ln(g, c, w, ...q);
}
function headShin(g, f, D = 0) { // short sides, choppy black top swept across, high cheekbones running down to a neat chin, straight thick brows, calm dark eyes
  const [l, m, d] = LOOK.shin.skin, H = '#15121a', H2 = '#262228', H3 = '#3f3840', H4 = '#5c5458', U = '#a85a50', V = '#cf8276', M1 = '#bd8459', grin = f === 4 || f === 5;
  const P = q => { g.beginPath(); q.forEach(e => g.lineTo(...e)); g.closePath(); }, poly = (c, q, w) => { P(q); if (w) { g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = w; g.stroke(); } g.fillStyle = c; g.fill(); };
  const sw = (c, w, ...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); };
  // cropped back of the head, tucked in behind the ear
  const back = [[-9, -32], [-15, -27], [-18.4, -19], [-19, -10], [-17.6, -2], [-15.4, 5], [-12.4, 9], [-9, 6]]; ob(g, back, 2.4); fb(g, H, back);
  const ear = [[-10, -5.4], [-15, -8], [-19.4, -6], [-20.2, -.8], [-18.4, 4.4], [-15.6, 8.8], [-12, 9.6], [-9, 6]]; ob(g, ear, 2); fb(g, m, ear); fb(g, l, [[-13, -6.4], [-17.2, -6], [-18.8, -2], [-17.4, 2.4], [-16.8, -2.6]]); sw(d, 1.5, -13.4, -3.4, -17.4, -3.6, -16, .8, -15.4, 3.4, -14, 5);
  // face: widest at the cheekbone, then a clean diagonal into the chin
  const face = [[-12.6, -23], [-13, -8], [-13.8, -1], [-14.2, 5], [-13.8, 11.4], [-12, 17.4], [-8, 22.6], [-2.2, 26.6], [4, 29], [10.4, 29.4], [15.6, 27.4], [19, 22], [21, 14.8], [22, 7], [21.8, 1], [20.8, -4], [20.8, -9], [19.6, -23], [4, -30]];
  ob(g, face, 2.3); fb(g, d, face); fb(g, m, [[-11, -23], [-11.4, -8], [-12, -1], [-12.2, 4.6], [-11.6, 10.4], [-9.6, 16], [-5.6, 21], [-.2, 24.6], [5, 27], [10.4, 27.6], [14.8, 25.6], [18.2, 20.8], [20.2, 14.4], [21.2, 7], [21, 1], [20, -4], [20, -9], [18.8, -23], [5, -29]]);
  fb(g, l, [[-5.6, -18], [-5, -12.6], [1, -13], [9, -11.4], [17, -13], [17.4, -18], [9, -24], [1, -22]]); fb(g, l, [[-10.6, 2], [-6, 1.9], [-.6, 3.6], [.4, 6], [-3.4, 8], [-7.4, 7.4], [-10.2, 5]]); fb(g, l, [[17.6, 3], [20.4, 2], [20, 7.4], [17.8, 8.6]]); fb(g, l, [[6, 22.8], [10, 22.2], [13.4, 22.8], [12.6, 25.6], [7.4, 25.8]]);
  // mouth
  if (f === 1 || f === 2) { el(g, INK, 9.2, 17, 6, 4.7); el(g, '#7c2a2a', 9.2, 17.8, 4.8, 3.3); fb(g, '#ffffff', [[4.6, 13.9], [5.4, 15.9], [13, 15.9], [13.8, 13.9], [9.2, 12.9]]); sw(U, 1.3, 4.4, 20, 9.2, 23, 14, 20); }
  else if (f === 3) { fb(g, INK, [[3, 17], [6.4, 14.9], [10.4, 15.5], [14.4, 15.1], [12.4, 19.4], [6, 19.4]]); ln(g, '#ffffff', 1.3, 5.4, 16.4, 12.4, 16.4); }
  else { const k = grin ? 1.1 : 0; fb(g, U, [[3, 16.4 - k * .3], [6.6, 14.9], [9.4, 14.5], [12.4, 14.8], [16, 15.9], [12.6, 17], [6.4, 17.2]]); fb(g, V, [[5, 16.8], [9.6, 17], [14.2, 16.4], [12.2, 18.9], [9.6, 19.4], [7, 19]]); sw(INK, 1.35, 1.8, 17 - k, 5.6, 17.3, 9.6, 16.8); sw(INK, 1.35, 9.6, 16.8, 13.4, 16.9, 16.6, 16.3 - k * .3); sw(M1, 1.3, 6.8, 21.2, 9.6, 22, 12.4, 21.2); if (grin) sw(M1, 1.2, 1, 13.2, -.2, 14.6, .5, 16.2); }
  // nose: straight bridge, rounded tip, soft wings
  fb(g, M1, [[11.6, -4], [14, 2], [17, 5.8], [17.4, 9], [14.4, 11.2], [9.4, 12], [4.6, 11.2], [2, 9], [2.6, 6.4], [5.4, 4]]); fb(g, m, [[6.8, -6], [12.4, 1], [15.4, 6], [15, 8.6], [9.4, 10.4], [4.2, 9.2], [3.6, 7], [6.2, 3]]); fb(g, l, [[8.2, -7], [7.4, 1], [6.6, 5], [8.4, 8.2], [11.6, 7.6], [12.4, 4.4], [11, -2], [10.6, -7]]); el(g, '#ffd9b8', 9.4, 5.2, 1.5, 1.2); el(g, INK, 6, 10.4, 1.5, .75); el(g, INK, 13.2, 10.4, 1.35, .7); sw(d, 1, 2.6, 7.4, 2, 9.2, 3.2, 10.2); sw(d, .9, 16.6, 7.4, 17, 9, 16, 10);
  const mk = { cx: -4, cy: 9, x1: 1, x2: 16, ey: -1.4, mx: 9, my: 16.4 }; bruises(g, D, mk);
  // eyes: almond, outer corners lifted, big dark irises, a clean fold above
  if (f === 2 || f === 3) eyes(g, f, -1.6, 1, 16, 4.6, D);
  else for (const [x, w, k] of [[.8, 5.2, 1], [16.2, 3.7, -1]]) { const y = -1.2, s = grin ? .9 : f === 1 ? .92 : 1, X = q => x + q * k * (w / 5.2);
    if (D > 1 && k < 0) { ln(g, INK, 1.7, x - w, y, x, y + 1, x + w, y - .4); continue; }
    fb(g, '#fff6ea', [[X(-4.8), y - .9], [X(-2.4), y - 2.1 * s], [X(.8), y - 2.5 * s], [X(3.6), y - 1.5 * s], [X(4.8), y + .5], [X(1.6), y + 1.4 * s], [X(-2), y + 1.1 * s]]); el(g, '#3a2418', x + .5, y - .5, 2.5, 2.1 * s); el(g, INK, x + .5, y - .5, 1.7, 1.6 * s); el(g, '#ffffff', x + 1.3, y - 1.2, .7, .65);
    sw(INK, 1.6, X(-5.4), y - 1.1, X(-2.4), y - 3.4 * s, X(1), y - 2.7 * s, X(3.4), y - 2.2 * s, X(4.8), y - .1); sw(M1, .9, X(-4), y - 3.8, X(0), y - 5.1, X(3.8), y - 3.4); sw(M1, .8, X(-3), y + 2.6, X(.4), y + 3.2, X(3.4), y + 2.2); }
  // brows: thick, nearly straight, sitting low
  const a = f === 1 ? 1.9 : f === 2 || f === 3 ? -1.4 : 0; fb(g, H, [[-7.2, -6.4 - a * .4], [-5.6, -9 - a * .3], [-1.6, -10.3], [3, -9.6 + a * .5], [6.5, -8.2 + a], [6.4, -5.8 + a], [3, -6.9 + a * .5], [-1.4, -7.6], [-4.8, -7 - a * .2]]); fb(g, H, [[12.1, -8 + a], [14.8, -9.6 + a * .5], [17.8, -10], [20.4, -8.4], [21.2, -6.2 - a * .4], [19, -7], [16.8, -7.2], [14.4, -6.8 + a * .5], [12.2, -5.6 + a]]); sweat(g, D, mk);
  // hair: short faded side with a neat sideburn, then the thick choppy top thrown across from the part
  const side = [[-9.4, -5], [-10.2, -1.6], [-12, -1.2], [-12.4, -6.4], [-14.4, -8.8], [-17.6, -8], [-19, -12], [-19, -18], [-17, -25], [-12, -30], [-5, -31], [-5, -24], [-8.4, -17.4], [-9.2, -10]];
  const top = [[-9, -13], [-10.6, -18.6], [-15.4, -21.8], [-18, -26.6], [-15.6, -31], [-10.6, -33.6], [-9.4, -36.6], [-4.4, -36.2], [.4, -38.4], [5, -36.8], [11.4, -37.6], [14.6, -34.6], [19, -33.4], [20.6, -29.4], [23.6, -26.4], [23.2, -21.6], [24, -16.6], [22, -12.6], [20.6, -8], [19.2, -13], [16.6, -18], [12, -20.4], [14, -16.6], [8.6, -19.4], [4.4, -22.6], [5, -18.6], [-.2, -21.6], [-3.6, -22.6], [-6.2, -19.4], [-7.6, -15]];
  poly(H, side, 3.6); poly(H, top, 4); poly(H, side); poly(H, top);
  poly(H2, [[-12, -5], [-16.6, -9.4], [-18.6, -14], [-17.6, -21], [-13, -25], [-10, -20.6], [-10.6, -11]]); for (const q of [[-16.4, -12.6, -15.4, -9.8], [-15.8, -17.4, -14, -12.6], [-14, -20.4, -12.4, -14.6], [-12.4, -9, -11.6, -4.6]]) ln(g, H3, 1, ...q);
  // light catching the strands as they sweep from the part over to the far side
  for (const q of [[-10, -24, -7, -31, 0, -33], [-5, -25, 0, -31.4, 9, -31.6], [1, -25.4, 7, -30, 15, -28], [8, -24, 14, -27, 19, -20]]) sw(H2, 3, ...q); for (const q of [[-9, -25, -5, -31.4, 1, -33], [-3, -26, 2, -31, 10, -31], [4, -26, 10, -28.6, 16.6, -25], [12, -24, 17, -24, 20.4, -16.4]]) sw(H3, 1.3, ...q); for (const q of [[-4.6, -31.4, -1, -33.8, 3, -33.8], [6.6, -30.6, 10.4, -30.8, 13.6, -28.8]]) sw(H4, 1, ...q);
  for (const q of [[-5, -21.6, -3, -27, 3, -30], [1, -21.6, 4, -26, 9, -28], [8.6, -19.6, 11, -23.6, 16, -24.6]]) sw(H, 1.4, ...q); if (D > 1) for (const [x, y, X, Y] of [[12, -19, 13, -12.6], [3, -19, 1, -13], [-15, -31, -21, -34]]) ln(g, H, 1.9, x, y, X, Y);
}
function headArbess(g, f, dm = 0, sk = LOOK.arbess.skin, mad) { // slicked side-swept quiff over a tight fade, broad square face, full lips, mole on the left cheek
  const [l, m, d] = sk, H = '#15121a', H2 = '#2a2c36', H3 = '#5a6272', H4 = '#98a4b4', F1 = mad ? '#4a1a1c' : '#4a352c', F2 = mad ? '#852420' : '#7d5840', U = mad ? '#7a2622' : '#9a5148', V = mad ? '#ff9a6c' : '#d08070';
  g.save(); g.translate(0, 26); g.scale(1.05, .93); g.translate(0, -26);
  el(g, INK, -17.4, 3, 5.6, 8.4); el(g, m, -17.4, 3, 4.3, 7); ln(g, d, 1.5, -19, -1, -15, 1.6, -18, 7);
  const face = [[-17.6, -22], [-18.6, 2], [-17.6, 14], [-12.6, 23], [-3, 27.6], [7, 28.4], [15, 25], [20, 16.6], [21, 4], [19.4, -20], [0, -26]];
  ob(g, face, 2.4); fb(g, d, face); fb(g, m, [[-12.6, -22], [-14, 2], [-13, 13.4], [-8, 21.6], [0, 25.8], [8, 26.8], [14.6, 23.4], [19.4, 15.6], [20.4, 4], [18.8, -20], [3, -26]]);
  fb(g, l, [[-7, -19], [-8, -12], [0, -10], [8, -10.4], [16, -12], [16, -19], [4, -22]]); el(g, l, -5, 9.4, 5.4, 4.2); el(g, l, 17.4, 9, 2.4, 3.6); el(g, l, 8, 24.6, 4.6, 1.6);
  if (mad && f !== 3) { fb(g, INK, [[-2.6, 13], [.6, 21.4], [7.8, 23], [15.2, 21], [18.2, 12.4]]); fb(g, '#ffffff', [[-.6, 14], [1.4, 17], [14.8, 16.6], [16.4, 13.4]]); fb(g, '#ffffff', [[2, 18.8], [3.8, 21.4], [12.4, 21], [14.4, 18.4]]); for (const x of [4, 8, 12]) ln(g, INK, .9, x, 14, x, 21.4); }
  else if (f === 1 || f === 2) { el(g, U, 8.4, 17.6, 7.6, 5.8); el(g, INK, 8.4, 17.4, 5.9, 4.3); el(g, '#7c2a2a', 8.4, 18.6, 4.6, 2.6); fb(g, '#ffffff', [[3.4, 14.4], [4.2, 16.4], [12.8, 16.4], [13.4, 14.4]]); ln(g, V, 1.8, 4.4, 22.4, 8.4, 23.2, 12.4, 22.2); }
  else if (f === 4 || f === 5) { fb(g, U, [[-3, 11.8], [1.8, 20.2], [8.4, 22.2], [14.6, 20], [18.8, 11.4]]); fb(g, INK, [[-1.6, 12.6], [2.6, 18.8], [8.4, 20.2], [14, 18.6], [17.4, 12.2]]); fb(g, '#ffffff', [[.6, 13.4], [3.6, 17.4], [8.4, 18.4], [13, 17.2], [15.8, 13]]); ln(g, V, 1.5, 4.4, 21, 8.6, 21.8, 12.6, 20.8); ln(g, d, 1.3, -5.6, 9.6, -5, 14); ln(g, d, 1.1, 20, 9, 19.6, 13); }
  else { fb(g, U, [[-.4, 17.4], [4.6, 13], [8.6, 14], [12.2, 12.8], [16.8, 16.8], [12, 18.6], [5, 18.8]]); fb(g, V, [[2.4, 17.2], [8.6, 17], [14.6, 16.8], [12, 20.4], [8.4, 21.2], [4.8, 20.4]]); ln(g, INK, 1.1, .8, 16.8, 8.4, 17, 15.8, 16.2); }
  el(g, d, 10.6, 7.4, 6.3, 3); el(g, m, 10.6, 5.6, 5.7, 3.7); el(g, l, 11, 3.4, 2.7, 3); fb(g, l, [[9.4, -3], [9.2, 4], [12.6, 4], [12.2, -3]]); el(g, INK, 7.8, 8.6, 1.4, .9); el(g, INK, 13.4, 8.6, 1.3, .9);
  el(g, '#2e1a14', 17.6, 10, 1.1, 1.1); el(g, F2, -9, -5.6, .8, .8);
  const mk1 = { cx: -5, cy: 8, x1: 1, x2: 15.4, ey: -1.6, mx: 8, my: 17 }; bruises(g, dm, mk1);
  if (mad && f !== 3) { for (const [x, W] of [[1, 4.8], [15.2, 3.8]]) { el(g, '#ffffff', x, -.8, W, 2); el(g, '#7c2a2a', x + 1, -.8, 1.6, 1.8); } ln(g, H, 4, -6, -9, .8, -7, 7, -3.4); ln(g, H, 3.8, 11, -3.6, 15, -6.8, 20, -8.4); for (const q of [[-8, -11, -6, -14, -9, -17], [12, -12, 14, -15, 12, -18]]) ln(g, d, 1.6, ...q); }
  else { eyes(g, f === 5 ? 0 : f, -1.6, 1, 15.4, 5, dm); if (f !== 3 && f !== 2 && f !== 4) { el(g, '#5a3322', 2, -1.4, 2.3, 2.3); el(g, INK, 2, -1.4, 1.4, 1.6); if (dm < 2) { el(g, '#5a3322', 16.2, -1.4, 1.9, 2.1); el(g, INK, 16.2, -1.4, 1.2, 1.5); } ln(g, INK, 1.5, -4, -1.8, 1, -4.4, 6, -2.2); } const a = f === 1 ? 2.4 : f === 2 ? -1.5 : 0; ln(g, F1, 3.3, -6.4, -6.6 - a * .5, -.6, -9, 5.8, -7 + a); ln(g, F1, 3.1, 11.4, -7 + a, 16, -9, 20.2, -6.8 - a * .5); ln(g, H, 1.7, -3, -8 - a * .3, 1, -8.6, 5.4, -7 + a); ln(g, H, 1.6, 11.8, -7 + a, 15.6, -8.6, 18.8, -7.4); } sweat(g, dm, mk1);
  // the fade: skin, then stubble, then the length on top
  const side = [[-14.4, -.4], [-18.4, -2], [-20.4, -12], [-20, -24], [-14, -31], [-6, -28], [-9.6, -20], [-11.4, -10]]; ob(g, [[-17, -4], [-20.4, -12], [-20, -24], [-14, -31], [-6, -28], [-10, -16]], 2.2); fb(g, F2, side); fb(g, F1, [[-17.4, -9], [-20, -14], [-19.6, -24], [-14, -31], [-6, -28], [-9.6, -21], [-11.8, -13]]);
  for (let i = 0; i < 5; i++) ln(g, F2, .9, -18.6 + i * 1.9, -13 - i * 1.7, -17.8 + i * 1.9, -18 - i * 1.7); fb(g, F1, [[18.6, -9], [20.6, -10], [21, -21], [18.6, -20]]);
  const top = [[-16.6, -23], [-19.4, -27], [-17, -31], [-18, -34.4], [-11, -34.6], [-7, -38], [0, -37], [6, -41], [12, -39.6], [19, -40], [20.6, -35.6], [25, -32], [23, -27], [23.6, -22], [19.6, -18.6], [15, -21], [7, -22.6], [-2, -21.6], [-9, -20.8], [-13.6, -21.4]];
  ob(g, top, 2.4); g.beginPath(); top.forEach(q => g.lineTo(...q)); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 1.8; g.strokeStyle = INK; g.stroke(); g.fillStyle = H; g.fill();
  fb(g, H2, [[-14, -25], [-10, -31.6], [0, -34.6], [10, -37], [18, -36], [20.6, -28], [12, -30], [2, -28.4], [-7, -24.4]]);
  for (const [c, w, ...q] of [[H3, 1.7, 18, -22.6, 13, -31, 0, -30.4], [H3, 1.5, 21, -27, 17, -35.4, 4, -35], [H3, 1.4, 10, -24, 3, -27, -11, -24.4], [H4, 1.5, 17, -28.4, 11, -33.4, 1, -32.6], [H4, 1.1, 20, -33.4, 16, -37.4, 8, -37.4], [H4, 1.1, 4, -25.8, -3, -27.4, -12, -27], [H3, 1.2, -3, -31.6, -9, -31.8, -14, -30]]) ln(g, c, w, ...q);
  if (dm > 1) for (const [x, y, X, Y] of [[17, -22, 22, -13], [12, -23, 14, -15], [-8, -36, -13, -41]]) ln(g, H, 2, x, y, X, Y); // slick no more
  g.restore();
}
const wordmark = (g, x, y, s, c, o) => { g.font = `900 ${s}px "Arial Black", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (o) { g.lineJoin = 'round'; g.lineWidth = s * .3; g.strokeStyle = o; g.strokeText('NUVOLT', x, y); } g.fillStyle = c; g.fillText('NUVOLT', x, y); }; // Dan's work, in plain lettering
// Trang: soft oval face, big smile, side-parted auburn hair falling straight past the shoulders
function headTrang(g, f) {
  const [l, m, d] = LOOK.trang.skin, H = '#2f1814', H2 = '#5f2c20', H3 = '#8a4630', H4 = '#b86a48';
  const back = [[-17, -20], [-23, -4], [-24, 20], [-26, 44], [-22, 62], [-12, 66], [-5, 58], [-4, 30], [-8, 8]]; ob(g, back, 2.4); fb(g, H, back); fb(g, H2, [[-19, -10], [-21, 18], [-22, 44], [-17, 58], [-10, 58], [-8, 30], [-11, 6]]); for (const [x, y, X, Y] of [[-17, 0, -19, 52], [-13, 10, -14, 58], [-10, 14, -9, 52]]) ln(g, H3, 1.4, x, y, (x + X) / 2 - 2, 28, X, Y);
  const fr = [[15, -14], [21, 0], [21, 18], [18, 32], [13, 26], [14, 8]]; ob(g, fr, 2.2); fb(g, H, fr); ln(g, H3, 1.3, 18, -4, 19, 12, 17, 26);
  const face = [[-13.5, -16], [-14.4, 2], [-11, 14], [-3, 23], [6, 25], [13, 18.6], [16.6, 4], [15.6, -14], [0, -20]]; ob(g, face, 2.2); fb(g, d, face); fb(g, m, [[-9, -16], [-9.6, 2], [-6.4, 13], [0, 21.6], [6.6, 23.6], [12.4, 17.6], [16, 4], [15, -14], [3, -20]]); fb(g, l, [[-3, -14], [-4, 2], [1, 6], [5, 1], [8, -13]]); el(g, l, 6.4, 20, 3, 1.6);
  g.globalAlpha *= .4; el(g, '#d9607a', -3.6, 7, 3.6, 2.2); el(g, '#d9607a', 14, 7, 2, 2); g.globalAlpha /= .4;
  if (f === 1) { el(g, INK, 7.4, 14.4, 5.4, 4.6); el(g, '#8a3040', 7.4, 15.6, 4, 2.8); fb(g, '#ffffff', [[3, 11.4], [4, 13.4], [11, 13.4], [12, 11.4]]); } else { fb(g, '#d9607a', [[0, 10.6], [3.6, 17], [7.6, 18.6], [11.6, 16.8], [14.6, 10]]); fb(g, '#ffffff', [[1.8, 11.6], [4.4, 15.2], [7.6, 16], [11, 14.8], [13, 11]]); }
  el(g, d, 9.4, 5, 3.2, 1.6); el(g, m, 9.4, 3.8, 2.8, 2); el(g, l, 10, 1.4, 1.4, 3);
  if (f === 4) { ln(g, INK, 1.8, -3, -1.6, 1.4, -4.2, 5.6, -1.6); ln(g, INK, 1.7, 10.6, -1.6, 13.4, -4, 16, -1.8); } else { for (const [x, W] of [[1.4, 4], [13.2, 3]]) { el(g, '#fff6ea', x, -2.2, W, 2.1); el(g, INK, x + .8, -2.2, 1.8, 2.1); ln(g, INK, 1.7, x - W - .6, -2.4, x, -5.2, x + W, -3); } } ln(g, H2, 1.7, -3.4, -8, 1, -9.8, 5.4, -8.2); ln(g, H2, 1.6, 10.4, -8.2, 13.4, -9.6, 16, -8.2);
  const top = [[-15, 6], [-18, -10], [-15, -25], [-4, -32], [8, -31], [16, -24], [18, -10], [17, 0], [14, -11], [9, -20], [3, -21], [-4, -15], [-9, -6], [-11, 6]]; ob(g, top, 2.3); fb(g, H, top); fb(g, H2, [[-14, -8], [-11, -22], [-2, -28], [3, -24], [-6, -16], [-11, -4]]); fb(g, H2, [[6, -28], [13, -23], [15, -12], [10, -20]]); ln(g, H4, 1.4, -12, -12, -8, -23, 0, -27); ln(g, H3, 1.3, 8, -26, 13, -21, 14.6, -13); ln(g, H3, 1.2, -14, 2, -14.6, -10, -11, -18);
}
const headCaptain = (g, f, dm) => { // his own face under a slouch hat: soft crown, wide brim, one side pinned up
  headArbess(g, f, dm); const C1 = '#c9a877', C2 = '#a8855a', C3 = '#76583a', p = (c, q, w) => { g.beginPath(); q.forEach(v => g.lineTo(...v)); g.closePath(); g.lineJoin = 'round'; if (w) { g.strokeStyle = INK; g.lineWidth = w; g.stroke(); } g.fillStyle = c; g.fill(); };
  const up = [[-20, -17], [-33, -21], [-35, -36], [-27, -49], [-15, -47], [-13, -26]]; ob(g, up, 3); fb(g, C3, up); fb(g, C2, [[-20, -19], [-31, -23], [-32, -36], [-26, -46], [-18, -44], [-16, -26]]);
  const cr = [[-20, -18], [-21, -34], [-16, -46], [-4, -50], [3, -47], [12, -50], [21, -43], [24, -30], [24, -17]]; ob(g, cr, 3); fb(g, C2, cr); fb(g, C1, [[-4, -22], [-6, -40], [3, -44], [13, -47], [19, -41], [21, -30], [21, -20]]); ln(g, C3, 2, -6, -47, 2, -40, 12, -47);
  p(C3, [[-22, -27], [24, -27], [25, -17], [-22, -17]], 3); for (let i = 0; i < 3; i++) ln(g, i % 2 ? '#c2a06c' : '#99794c', 1.8, -21, -25 + i * 3.2, 2, -23.4 + i * 3.2, 24, -25 + i * 3.2);
  const br = [[-22, -17], [-10, -21], [14, -21], [32, -17], [43, -10], [34, -9.4], [18, -12], [-6, -12.4], [-20, -11]]; ob(g, br, 3); fb(g, C2, br); fb(g, C1, [[-16, -17], [-4, -20], [14, -20], [30, -16.4], [38, -11.6], [26, -13.6], [8, -15.4], [-10, -15]]); el(g, INK, -25, -34, 4.4, 4.4); el(g, '#ffd23f', -25, -34, 3, 3); ln(g, INK, 1.5, -19, -10, -17, 10, -10, 23);
};
const headArbRage = (g, f, dm) => headArbess(g, f, dm, LOOK.arbrage.skin, 1);
// Budhi: slim face, high forehead, a huge laugh, black square glasses, hair pulled back with strands escaping
function headBudhi(g, f) {
  const [l, m, d] = LOOK.budhi.skin, H = '#1a1518', H2 = '#352b2d', H3 = '#54484a';
  const tail = [[-14, -16], [-24, -14], [-33, -4], [-34, 10], [-28, 18], [-27, 6], [-21, 0], [-14, -4]]; ob(g, tail, 2.4); fb(g, H, tail); ln(g, H3, 1.3, -20, -10, -28, -2, -30, 8); el(g, INK, -19, -10, 3.6, 5); el(g, '#7c2a2a', -19, -10, 2.2, 3.6); // hair tie
  el(g, INK, -15, 2, 5, 7.6); el(g, m, -15, 2, 3.8, 6.4); ln(g, d, 1.3, -16.5, -2, -13, 1, -15.5, 6);
  const face = [[-15.5, -18], [-16, 3], [-12.5, 17], [-3, 26], [7.4, 27.4], [15, 19], [18, 4], [16.6, -17], [1, -25]];
  ob(g, face, 2.4); fb(g, d, face); fb(g, m, [[-10, -18], [-10.6, 3], [-7, 16], [1, 25], [8.4, 26], [14.4, 18], [17.4, 4], [16, -16], [3, -24]]); fb(g, l, [[-5, -19], [-5, 0], [0, 5], [5, 0], [9, -19]]); el(g, l, 7, 23, 3.4, 1.7); el(g, l, 4, -17, 5, 3.4);
  if (f === 1 || f === 2 || f === 4) { fb(g, INK, [[-2.4, 10], [2, 20.4], [8.4, 22], [14, 19.4], [17.4, 9.4]]); fb(g, '#7c2a2a', [[2.6, 16], [5, 19.6], [10, 20.2], [13.4, 17]]); fb(g, '#fff6ea', [[-.4, 11], [2.6, 14.8], [8, 15.8], [13.4, 14.4], [15.8, 10.6]]); ln(g, '#c96f5c', 1.5, 3.4, 22.4, 8.4, 23.6, 13, 21.4); ln(g, d, 1.3, -4.6, 7.4, -3.8, 12); }
  else { fb(g, INK, [[0, 12.4], [4, 17.6], [12, 17.2], [15.8, 11.8]]); fb(g, '#fff6ea', [[2, 13.2], [5, 16], [11.4, 15.6], [14, 12.8]]); }
  el(g, d, 10, 5.4, 5, 2.4); el(g, m, 10, 3.8, 4.4, 3); el(g, l, 10.8, 1.2, 2, 3.4); el(g, INK, 8, 6.5, 1, .7); el(g, INK, 12.4, 6.5, .9, .7); el(g, d, -5, -11, .8, .8);
  if (f === 1 || f === 4) { for (const x of [1.2, 14.2]) ln(g, INK, 1.9, x - 3.8, -2, x, -4.2, x + 3.6, -2); } else eyes(g, f, -2.8, 1.2, 14.2, 4);
  ln(g, H, 2.4, -4, -10.4, 1, -12.6, 6, -10.6); ln(g, H, 2.3, 11, -10.6, 14, -12.4, 17.4, -10.8);
  g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2.5; for (const o of [[[-6, -8.4], [7.4, -8], [6.6, 1.8], [2, 3.4], [-4.4, 2.2]], [[10.2, -8], [19.6, -8.2], [18.8, 1.8], [14.8, 3.2], [10.6, 1.8]]]) { g.beginPath(); o.forEach(p => g.lineTo(...p)); g.closePath(); g.globalAlpha = .2; g.fillStyle = '#ffffff'; g.fill(); g.globalAlpha = 1; g.stroke(); } ln(g, INK, 2.4, 7, -6, 10.4, -6); ln(g, INK, 2.4, -6, -6.6, -15, -4); ln(g, '#ffffff', 1.1, -3, -1, 0, -6.4); ln(g, '#ffffff', 1.1, 13, -1, 15, -6);
  const top = [[-19, -4], [-21, -18], [-15, -30], [-3, -35], [9, -33], [17, -26], [18, -17], [13, -22], [5, -25], [-4, -23], [-10, -15], [-12, -5]]; ob(g, top, 2.4); fb(g, H, top);
  fb(g, H2, [[-15, -14], [-11, -27], [-1, -31], [-7, -22]]); fb(g, H2, [[1, -30], [10, -30], [15, -24], [6, -26]]); ln(g, H3, 1.2, -14, -18, -8, -27, 2, -31); ln(g, H3, 1.2, -9, -20, -2, -26, 8, -29);
  for (const q of [[-17, -4, -19, 6, -17, 14], [-13, -28, -19, -31, -24, -29], [-2, -34, -7, -38, -13, -37], [7, -33, 12, -37, 18, -35], [16, -22, 20, -14, 18, -5]]) ln(g, H, 1.5, ...q);
}
// a push mower: wheels on 0, deck about 60 long, the handle reaches back to -58,-76
function mowerArt(g, t = 0, on) {
  const j = on ? Math.sin(t * 2.3) * 1.1 : 0; g.save(); g.translate(0, j);
  for (const [w, c] of [[7, INK], [3.6, '#8d9099']]) { g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.beginPath(); g.moveTo(-18, -20); g.lineTo(-50, -70); g.lineTo(-61, -77); g.stroke(); } ln(g, INK, 8, -64, -79, -54, -72); ln(g, '#c4524c', 4.6, -63, -78.4, -55, -72.8);
  const o = [[-31, -8], [-29, -22], [-14, -27], [20, -26], [33, -17], [35, -6]]; ob(g, o, 3); fb(g, '#a83420', o); fb(g, '#e8481f', [[-27, -13], [-25, -21], [-12, -25], [18, -24], [30, -16], [30, -12]]); ln(g, '#ff9a5a', 2, -20, -22, 16, -22.6);
  RB(g, INK, -14, -45, 32, 21); RB(g, '#3b3d45', -12, -43, 28, 17); RB(g, '#5f626b', -12, -43, 28, 5); for (let i = 0; i < 4; i++) ln(g, INK, 1.6, -7 + i * 6, -36, -7 + i * 6, -28); RB(g, INK, -5, -52, 14, 9); RB(g, '#8d9099', -3, -50, 10, 5); RB(g, INK, 17, -38, 10, 8); RB(g, '#a4aec6', 18, -36.4, 7.6, 4.6);
  g.restore(); for (const x of [-22, 25]) { el(g, INK, x, -8, 9.4, 9.4); el(g, '#5f626b', x, -8, 6.4, 6.4); el(g, '#d5dbe8', x, -8, 2.6, 2.6); ln(g, INK, 1.8, x, -8, x + Math.cos(t * .5) * 6, -8 + Math.sin(t * .5) * 6); }
}
function beerArt(g, open) { RB(g, INK, -6.6, -11, 13.2, 22); RB(g, '#2f9a55', -5, -9, 10, 18); RB(g, '#7fe0a0', -5, -9, 3, 18); RB(g, '#fff6ea', -5, -3, 10, 7); el(g, '#ffd23f', 0, .5, 2.4, 2.4); RB(g, '#d5dbe8', -4.6, -10.4, 9.2, 2.4); if (open) el(g, INK, 1, -10.4, 2, .9); }
function chookArt(g, t = 0, run) { // a very offended chicken, facing right
  const w = Math.sin(t * (run ? .5 : 1.1)); if (run) for (const s of [1, -1]) { const a = Math.sin(t * .9) * s * .8; ln(g, INK, 4.4, -1, 12, -1 + Math.sin(a) * 12, 24); ln(g, '#ff8a1f', 2.2, -1, 12, -1 + Math.sin(a) * 12, 24, 4 + Math.sin(a) * 12, 24); } else { ln(g, INK, 4.4, -6, 11, -16, 19); ln(g, '#ff8a1f', 2.2, -6, 11, -16, 19, -20, 17); ln(g, INK, 4.4, 0, 12, -8, 22); ln(g, '#ff8a1f', 2.2, 0, 12, -8, 22, -12, 21); }
  const b = [[-27, -13], [-19, -3], [-12, -8], [4, -9], [9, -22], [18, -25], [22, -15], [18, -2], [13, 10], [-3, 15], [-18, 9], [-26, 0]]; ob(g, b, 2.8); fb(g, '#d5cbb8', b); fb(g, '#ffffff', [[-22, -8], [-12, -3], [4, -5], [11, -20], [18, -22], [19, -13], [14, -1], [9, 7], [-6, 9], [-18, 4]]);
  const c = [[9, -23], [7, -31], [12, -29], [14, -34], [17, -29], [21, -31], [19, -23]]; ob(g, c, 2); fb(g, '#d92a2a', c); fb(g, INK, [[20, -20], [32, -16], [20, -12]]); fb(g, '#ff8a1f', [[21, -18.6], [29, -16], [21, -14]]); if (!run || w > 0) fb(g, '#ffc53a', [[21, -13.6], [28, -11], [20, -10.6]]); el(g, '#d92a2a', 21, -8, 2.4, 4); el(g, '#ffffff', 16, -19, 3, 3.2); el(g, INK, 17, -19, 1.5, 1.9);
  g.save(); g.translate(-3, -2); g.rotate(run ? w * .2 : w * .9 - .5); const q = [[4, -3], [-8, -20], [-24, -25], [-20, -15], [-25, -11], [-16, -5], [-17, 1], [-4, 6]]; ob(g, q, 2.6); fb(g, '#d5cbb8', q); fb(g, '#fff6ea', [[2, -3], [-8, -16], [-19, -21], [-14, -10], [-10, -2], [-3, 3]]); g.restore();
}
// Song: tanned, big grin, light moustache, dark quiff with a stray flick. kit = white helmet and red-lens riding glasses
function headSong(g, f, dm = 0, kit) {
  const [l, m, d] = LOOK.song.skin;
  el(g, INK, -15, 1.5, 5, 7); el(g, m, -15, 1.5, 3.8, 5.8); ln(g, d, 1.3, -16.5, -2, -13, 0, -15.5, 5);
  const face = [[-16, -16], [-16.5, 4], [-13, 17], [-3, 25.5], [8, 26.5], [16, 18.5], [18.6, 4], [17, -14], [0, -20]];
  ob(g, face, 2.4); fb(g, d, face); fb(g, m, [[-10.5, -16], [-11, 4], [-7.5, 16], [1, 24], [9, 25], [15, 17.6], [18, 4], [16.6, -14], [3, -20]]);
  fb(g, l, [[-4, -14], [-5, 2], [0, 7], [5, 1], [8, -13]]); fb(g, l, [[11.5, -12], [14, 4], [17, 3], [16.6, -12]]); el(g, l, 7.5, 21.5, 3.6, 2);
  for (let i = 0; i < 6; i++) ln(g, d, .9, 2 + i * 2, 22.4, 2.4 + i * 1.9, 24.4);
  if (f === 1 || f === 2) { el(g, INK, 8.4, 15.6, 6, 4.6); el(g, '#7c2a2a', 8.4, 16.8, 4.6, 2.8); fb(g, '#ffffff', [[3.4, 12.4], [4.2, 15], [12.8, 15], [13.4, 12.4]]); }
  else { fb(g, INK, [[-1, 12], [3.4, 19], [13, 18.4], [16.8, 11.4]]); fb(g, '#ffffff', [[1, 13], [4.8, 16.6], [12, 16.2], [15.2, 12.4]]); ln(g, d, 1.2, -3, 10, -1.6, 13); ln(g, d, 1.2, 18, 9.4, 17.6, 12.4); }
  fb(g, '#5e5656', [[.5, 11], [3, 9], [8.4, 8.4], [14, 8.8], [16.6, 10.4], [12, 10.6], [8.4, 10.4], [4, 11]]);
  el(g, d, 10.2, 5, 4.6, 2.3); el(g, m, 10.2, 3.4, 4, 2.8); el(g, l, 11, .8, 1.8, 3.6); el(g, INK, 8.2, 6, 1, .7); el(g, INK, 12.4, 6, .9, .7);
  const mk1 = { cx: -4, cy: 6, x1: 1.4, x2: 14, ey: -3, mx: 8.4, my: 15 }; bruises(g, dm, mk1); eyes(g, f === 4 ? 0 : f, -3, 1.4, 14, 4.2, dm);
  const a = f === 1 ? 2 : f === 2 ? -1.5 : 0; ln(g, '#352b2d', 2.3, -4.4, -8.4 - a * .5, 1, -10.8, 6.2, -8.4 + a); ln(g, '#352b2d', 2.2, 10.8, -8.4 + a, 14.4, -10.6, 18, -8.8 - a * .5); sweat(g, dm, mk1);
  if (kit) { // vented white helmet, strap and wraparound lenses
    ln(g, INK, 3, -13, -8, -11, 10, -2, 23); ln(g, '#352b2d', 1.4, -13, -8, -11, 10, -2, 23);
    const v = [[-6, -8], [6, -9], [19, -8], [21, -2], [16, 3.4], [9, 0], [3, 3.6], [-5, 2]]; ob(g, v, 2.2); fb(g, '#8a1f2a', v); fb(g, '#ff5a3c', [[-4, -6.6], [6, -7.6], [18, -6.6], [18, -2], [8, -3], [-3, -2]]); fb(g, '#ffb02e', [[0, -6], [6, -6.6], [4, -3], [0, -3.4]]); fb(g, '#ffffff', [[13, -6], [16, -6], [14.6, -3.6], [12.4, -3.6]]); ln(g, INK, 2.6, -6, -4, -14, -2.6);
    const h = [[-21, -8], [-23, -20], [-14, -33], [4, -37], [19, -29], [22, -13], [10, -13], [-6, -11]]; ob(g, h, 2.6); fb(g, '#a4aec6', h); fb(g, '#d5dbe8', [[-17, -12], [-17, -22], [-7, -33], [7, -34], [18, -26], [20, -15], [4, -14.4]]); fb(g, '#ffffff', [[-4, -24], [2, -34], [14, -29], [18, -19], [8, -19]]);
    for (const [x, y, X, Y] of [[-14, -17, -5, -30], [-5, -16, 4, -31], [6, -16.4, 13, -27]]) { ln(g, INK, 4.4, x, y, X, Y); ln(g, '#352b2d', 2, x, y, X, Y); } return;
  }
  fb(g, '#352b2d', [[-18, -17], [-17.6, -2], [-14, -1], [-12, -8], [-9, -19]]); ln(g, '#5e5656', 1, -16, -12, -15.4, -4);
  ln(g, '#1a1518', 1.8, -17, -28, -23, -31, -28, -30); ln(g, '#1a1518', 1.5, -18, -24, -24, -26, -29, -24);
  const top = [[-18.5, -10], [-21, -22], [-15, -34], [0, -39], [15, -37], [22, -29], [19.6, -17], [17, -14], [8, -17.5], [-3, -17], [-9, -14], [-12, -7]]; ob(g, top, 2.4); fb(g, '#1a1518', top);
  fb(g, '#352b2d', [[-14, -22], [-7, -33], [6, -36], [17, -31], [8, -29], [-6, -22]]); for (const [x, y, q, w, X, Y] of [[-11, -20, -4, -31, 9, -34], [-6, -18.4, 2, -27, 15, -30], [2, -18, 9, -24, 18, -26]]) ln(g, '#5e5656', 1.2, x, y, q, w, X, Y);
}
const headKit = (g, f, dm) => headSong(g, f, dm, true);
// ---------- Song's gear (all our own, no brands) ----------
function bikeArt(g, spin = 0, cr = 0) { // black road bike: wheels on 0, about 120 long, facing right
  const W = [[-36, -23], [36, -23]]; for (const [x, y] of W) { g.lineWidth = 7; g.strokeStyle = INK; g.beginPath(); g.arc(x, y, 21, 0, 7); g.stroke(); g.lineWidth = 2; g.strokeStyle = '#5f626b'; g.beginPath(); g.arc(x, y, 19.4, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const a = spin + i * Math.PI / 4; ln(g, '#a4aec6', .9, x, y, x + Math.cos(a) * 18, y + Math.sin(a) * 18); } el(g, INK, x, y, 3, 3); }
  const T = [[-36, -23, -4, -21], [-36, -23, -14, -58], [-4, -21, -14, -58], [-4, -21, 27, -56], [-13, -55, 26, -61], [27, -63, 36, -23]]; for (const t of T) ln(g, INK, 7.4, ...t); for (const t of T) ln(g, '#2f323c', 4.4, ...t); for (const t of T.slice(2, 5)) ln(g, '#6a6e7c', 1.3, t[0], t[1] - 1.4, t[2], t[3] - 1.4);
  ln(g, INK, 14, -2, -23, 25, -54); ln(g, '#2f323c', 11, -2, -23, 25, -54); ln(g, '#4a4e5a', 1.4, -5.4, -26, 20.6, -56);
  { const M = g.getTransform(), back = M.a * M.d - M.b * M.c < 0; g.save(); g.translate(13.4, -40.6); g.rotate(Math.atan2(-31, 27)); if (back) g.scale(-1, 1); g.font = '900 10.6px "Arial Black", Barlow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const k = 34 / g.measureText('GLANT').width; g.scale(k, 1); g.fillStyle = '#ffffff'; g.fillText('GLANT', 0, .6); g.restore(); } // the lettering always reads forwards, whichever way he's riding
  ln(g, INK, 5, -14, -58, -16, -68); ln(g, INK, 7, -25, -70, -8, -69); ln(g, '#3b3d45', 3.4, -24, -70.6, -9, -69.8); ln(g, INK, 5.4, 26, -62, 28, -70); ln(g, INK, 5.6, 27, -70, 40, -70, 42, -62); ln(g, INK, 5.6, 42, -62, 42, -54, 33, -54); ln(g, '#8d9099', 1.6, 28, -71, 39, -71);
  el(g, INK, -4, -21, 8, 8); el(g, '#8d9099', -4, -21, 5.6, 5.6); el(g, INK, -4, -21, 2, 2); ln(g, '#8d9099', 1.2, -36, -26.6, -4, -27); ln(g, '#8d9099', 1.2, -36, -19.4, -4, -15); for (const k of [0, Math.PI]) { const a = cr + k; ln(g, INK, 4, -4, -21, -4 + Math.cos(a) * 11, -21 + Math.sin(a) * 11); ln(g, INK, 4, -8 + Math.cos(a) * 11, -21 + Math.sin(a) * 11, Math.cos(a) * 11, -21 + Math.sin(a) * 11); }
}
function bankArt(g, t = 0) { const B = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }; B(INK, -21, -13, 42, 26); B('#2b2d38', -19, -11, 38, 22); B('#4a4e5e', -19, -11, 38, 5); B(INK, 19, -6, 5, 12); B('#a4aec6', 20, -4, 3, 8); for (let i = 0; i < 4; i++) B(i <= (t >> 2) % 5 ? '#3ddc84' : '#1d4030', -14 + i * 7, 3, 5, 4); g.beginPath(); [[2, -9], [-6, 0], [-1, 0], [-4, 6], [6, -3], [1, -3]].forEach(p => g.lineTo(p[0], p[1] - 1)); g.closePath(); g.fillStyle = '#ffd23f'; g.fill(); }
function phoneArt(g) { const B = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }; B(INK, -11, -20, 22, 40); B('#3b3d45', -9.4, -18.4, 18.8, 36.8); B('#58c8ff', -8, -15, 16, 30); B('#bfe4ff', -8, -15, 16, 9); B('#ffffff', -5, -3, 10, 2); B('#ffffff', -5, 1, 7, 2); el(g, '#3ddc84', -3.6, 10, 2.8, 2.8); el(g, '#ff5a3c', 3.8, 10, 2.8, 2.8); }
function glassesArt(g, n = 0) { const c = ['#1a1518', '#c4524c', '#8a5a34', '#2a6cc0', '#e8b34a', '#7a5ac8'][n % 6]; for (const x of [-7, 7]) { el(g, 'rgba(191,228,255,.75)', x, 0, 5.6, 4.6); g.strokeStyle = INK; g.lineWidth = 3.8; g.beginPath(); g.ellipse(x, 0, 6, 5, 0, 0, 7); g.stroke(); g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.ellipse(x, 0, 6, 5, 0, 0, 7); g.stroke(); } ln(g, c, 2, -2, -1, 0, -3, 2, -1); ln(g, c, 2, -13, -1, -17, -5); ln(g, c, 2, 13, -1, 17, -5); }
function glassBoxArt(g) { const B = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }; B(INK, -23, -17, 46, 34); B('#d9a066', -21, -15, 42, 30); B('#f0c890', -21, -15, 42, 7); B('#b87a44', -21, 10, 42, 5); B('#f3dfb8', -3, -15, 6, 30); B('#ffffff', -17, -5, 34, 13); g.save(); g.translate(0, 1.4); g.scale(.72, .72); glassesArt(g, 0); g.restore(); }
function panelArt(g) { // solar panel held edge-on to the viewer in three-quarter view
  const q = (c, p) => { g.beginPath(); p.forEach(a => g.lineTo(a[0], a[1])); g.closePath(); g.fillStyle = c; g.fill(); }; q(INK, [[-13, -44], [17, -52], [17, 44], [-13, 40]]); q('#d5dbe8', [[-11, -42], [15, -49], [15, 41], [-11, 38]]); q('#1f3f78', [[-8, -38], [12, -44], [12, 37], [-8, 34]]); q('#3a6fc0', [[-8, -38], [12, -44], [12, -20], [-8, -14]]); for (let i = 1; i < 5; i++) ln(g, '#a8c8f0', 1.1, -8, -38 + i * 14.4, 12, -44 + i * 16.2); ln(g, '#a8c8f0', 1.1, 2, -41, 2, 35);
}
// ---------- James's gear ----------
function curryArt(g) { // katsu curry on a plate
  el(g, INK, 0, 0, 30, 14); el(g, '#ffffff', 0, -.6, 28, 12); el(g, '#d5dbe8', 0, 1.4, 24, 9); fb(g, '#fffaf0', [[-21, -1], [-16, -9], [-4, -9], [0, 0], [-6, 6], [-17, 5]]); fb(g, '#7a4a1e', [[-3, -8], [12, -9], [22, -2], [18, 7], [3, 9], [-6, 4]]); fb(g, '#a86a2c', [[0, -6], [12, -7], [18, -2], [8, 1]]); el(g, '#e08a34', 13, 2, 3, 2); el(g, '#e8c25a', 6, 5, 3, 2);
  for (let i = 0; i < 4; i++) { const x = -15 + i * 6.4, o = [[x, -14], [x + 6, -15], [x + 8, -2], [x + 2, 0]]; ob(g, o, 2); fb(g, '#b8702a', o); fb(g, '#e0a04a', [[x + 1, -13], [x + 5, -14], [x + 6, -6], [x + 2, -5]]); } el(g, '#d92a3a', -19, -1, 4, 2.6);
}
function bombArt(g, t = 0) { el(g, INK, 0, 0, 14.5, 14.5); el(g, '#2b2d38', 0, 0, 12.8, 12.8); el(g, '#565a6c', -4, -4.4, 5, 4); el(g, '#ffffff', -5, -5.4, 1.8, 1.4); g.save(); g.rotate(.5); g.fillStyle = INK; g.fillRect(-6, -19, 12, 7); g.fillStyle = '#8d9099'; g.fillRect(-4.4, -17.4, 8.8, 4.4); g.restore(); ln(g, INK, 4, 8, -14, 14, -24, 21, -20); ln(g, '#d9a066', 2, 8, -14, 14, -24, 21, -20); const q = 4 + Math.sin(t * 1.3) * 1.8; el(g, '#f0641e', 21, -20, q + 2.6, q + 2.6); el(g, '#ffd23f', 21, -20, q, q); el(g, '#fff', 21, -20, q * .45, q * .45); }
function monCard(g, n) { // made-up monster trading cards: Boltgrub, Mudlump and Kelpwing
  const C = [['#3f8fd8', '#d9ecff'], ['#c4524c', '#ffe4d0'], ['#3f9a62', '#dcf5dc']][n % 3], B = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  B(INK, -12, -17, 24, 34); B('#e8ecf4', -10.6, -15.6, 21.2, 31.2); B(C[0], -9, -14, 18, 28); B(C[1], -7.4, -10, 14.8, 11.4); B('#ffffff', -7.4, 4, 14.8, 8); B(INK, -6, 5.6, 10, 1.2); B(INK, -6, 8.4, 7, 1.2); B('#ffd23f', 4, -13, 4, 2);
  if (n % 3 === 0) { for (let i = 0; i < 3; i++) el(g, i % 2 ? '#2a5f9c' : '#7a5ac8', -4 + i * 4, -3 - i, 3, 3); el(g, '#fff', 5, -6, 1.2, 1.2); ln(g, '#ffd23f', 1.4, 4, -8, 7, -10); }
  else if (n % 3 === 1) { fb(g, '#7a4a30', [[-6, 0], [-5, -7], [0, -9], [5, -7], [6, 0]]); el(g, '#fff', 0, -4, 2.6, 2.6); el(g, INK, .6, -4, 1.2, 1.2); }
  else { fb(g, '#2c8f7a', [[-7, -8], [0, -4], [7, -8], [3, 0], [-3, 0]]); el(g, '#ffd23f', 0, -4, 1.4, 1.4); }
}
function suvArt(g, t, spin = 0) { // a big unbranded boxy 4WD with a ribbon on the roof: about 200 long, wheels on 0
  const q = (c, p) => { g.beginPath(); p.forEach(a => g.lineTo(a[0], a[1])); g.closePath(); g.fillStyle = c; g.fill(); }, B = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  B(INK, -109, -70, 14, 36); B('#3b3d45', -107, -68, 10, 32); el(g, '#5f626b', -102, -52, 3.6, 9); // rear spare
  q(INK, [[-97, -20], [-97, -78], [-88, -101], [34, -101], [52, -68], [92, -63], [101, -54], [101, -18]]); q('#2f323c', [[-94, -22], [-94, -77], [-86, -98], [32, -98], [50, -65], [90, -60], [98, -52], [98, -20]]); q('#565a68', [[-94, -62], [50, -62], [90, -58], [96, -52], [-94, -54]]); B('#1c1e25', -94, -30, 192, 9);
  q(INK, [[-86, -66], [-82, -92], [-48, -92], [-48, -66]]); q(INK, [[-43, -66], [-43, -92], [-6, -92], [-6, -66]]); q(INK, [[-1, -66], [-1, -92], [27, -92], [43, -66]]); q('#7fb4d8', [[-83, -68], [-80, -90], [-50, -90], [-50, -68]]); q('#7fb4d8', [[-41, -68], [-41, -90], [-8, -90], [-8, -68]]); q('#9fd0ee', [[1, -68], [1, -90], [26, -90], [39, -68]]); for (const x of [-72, -30, 10]) q('rgba(255,255,255,.55)', [[x, -69], [x + 9, -89], [x + 15, -89], [x + 6, -69]]);
  for (const x of [-45.5, -3.5]) B(INK, x, -92, 2, 68); B('#a4aec6', -38, -58, 10, 3); B('#a4aec6', 6, -58, 10, 3); B('#8d9099', -84, -105, 108, 3.4); for (const x of [-80, -30, 18]) B(INK, x, -103, 4, 5);
  B(INK, 87, -57, 13, 13); B('#fff1a8', 89, -55, 10, 9); B('#ff5a3c', -97, -62, 5, 14); B('#8d9099', 92, -34, 11, 12); B('#c9c4d2', -60, -24, 104, 4);
  for (const x of [-58, 58]) { el(g, INK, x, -19, 25, 24); el(g, '#23242b', x, -19, 21, 21); el(g, '#8d9099', x, -19, 12.5, 12.5); el(g, '#d5dbe8', x, -19, 10.5, 10.5); for (let i = 0; i < 6; i++) { const a = spin + i * Math.PI / 3; ln(g, '#54596b', 2.6, x, -19, x + Math.cos(a) * 9.6, -19 + Math.sin(a) * 9.6); } el(g, INK, x, -19, 2.6, 2.6); }
  for (const d of [-1, 1]) { const o = [[-28, -102], [-28 + d * 10, -120], [-28 + d * 27, -119], [-28 + d * 25, -106]]; ob(g, o, 3); fb(g, '#d92a2a', o); ln(g, '#8d1a22', 1.6, -28, -103, -28 + d * 20, -113); } B(INK, -33, -109, 10, 9); B('#ff5a4a', -31.5, -107.5, 7, 6);
}
// ---------- hand props (all generic, no brands) ----------
function machineArt(g) { // a chrome box of an espresso machine: 58 wide, standing on 0
  const box = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  box(INK, -30, -44, 60, 44); box('#a4aec6', -28, -42, 56, 38); box('#d5dbe8', -28, -42, 56, 12); box('#ffffff', -28, -42, 56, 3); box('#6b6470', -28, -8, 56, 6); box(INK, -23, -26, 46, 18); box('#352b2d', -21, -24, 42, 16);
  box(INK, -9, -30, 18, 9); box('#d5dbe8', -8, -30, 16, 7); box('#5f3a2a', 8, -26, 15, 4); el(g, INK, -19, -35, 5, 5); el(g, '#ffffff', -19, -35, 3.8, 3.8); ln(g, '#c4524c', 1.2, -19, -35, -17, -37); box('#e8b34a', 14, -37, 9, 4); ln(g, '#ffffff', 1.8, 25, -28, 28, -12); box('#ffffff', -24, -49, 8, 6); box('#ffffff', -13, -49, 8, 6); box('#a4aec6', -24, -45, 19, 2);
}
function banhArt(g) { // crusty roll split along its length, stuffed with pate, pork, pickles and herbs; 60 long
  const roll = [[-31, -2], [-25, -10], [0, -13], [25, -10], [31, -2], [27, 7], [0, 11], [-27, 7]]; ob(g, roll, 3); fb(g, '#8a5a34', roll);
  fb(g, '#cf8a3c', [[-29, 0], [-24, -9], [0, -12], [24, -9], [29, 0], [0, 1]]); fb(g, '#e8b34a', [[-23, -5], [-16, -9.5], [2, -11], [17, -9], [21, -6], [0, -6.5]]);
  for (const x of [-15, -4, 7, 18]) ln(g, '#8a5a34', 1.5, x - 3, -10, x + 2, -4.5);
  fb(g, '#fff1dc', [[-28, 0], [0, -2.5], [28, 0], [0, 5]]); ln(g, '#c4524c', 3, -23, 1.6, 0, 3, 23, 1.6);
  for (let i = 0; i < 9; i++) { const x = -23 + i * 5.7; ln(g, i % 3 === 0 ? '#ffffff' : '#f08a2c', 1.9, x, 1.6, x + 4, -2.6 - (i % 2) * 1.6); }
  for (let i = 0; i < 7; i++) el(g, '#4f9a45', -21 + i * 7, 2.2 + (i % 2) * 1.6, 3.4, 1.8, i);
}
function gunArt(g) { // handheld price-sticker gun
  const q = (c, p) => { g.beginPath(); p.forEach(a => g.lineTo(a[0], a[1])); g.closePath(); g.fillStyle = c; g.fill(); };
  q(INK, [[-9, -13], [20, -13], [25, -4], [22, 4], [5, 4], [3, 15], [-9, 15]]); q('#c4524c', [[-7, -11], [18, -11], [22, -4], [20, 2], [3, 2], [1, 13], [-7, 13]]); q('#fff6ea', [[-3, -8], [11, -8], [11, -3], [-3, -3]]); q('#3b3d45', [[4, 3], [9, 3], [7, 10], [4, 10]]); ln(g, '#e8a07c', 1.8, -5, -9.6, 15, -9.6); q('#fff6ea', [[20, -2], [27, 0], [25, 6], [19, 4]]);
}
function tagArt(g, txt, k = 1) { // starburst discount sticker
  g.save(); g.scale(k, k); const star = (R, c) => { g.beginPath(); for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14, q = i % 2 ? R * .84 : R; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fillStyle = c; g.fill(); };
  star(17, INK); star(15.4, '#ffd23f'); star(12.4, '#d92a1e'); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${txt.length > 3 ? 7 : 9.5}px Impact, "Arial Black", sans-serif`; g.fillText(txt, 0, txt.length > 3 ? 0 : -2); if (txt.length < 4) { g.font = '900 5.4px Impact, "Arial Black", sans-serif'; g.fillText('OFF', 0, 6); } g.restore();
}
function boxArt(g, w, h, c, label) { const B = (q, x, y, a, b) => { g.fillStyle = q; g.fillRect(x, y, a, b); }; B(INK, -w / 2, -h / 2, w, h); B(c[1], -w / 2 + 1.5, -h / 2 + 1.5, w - 3, h - 3); B(c[0], -w / 2 + 1.5, -h / 2 + 1.5, w - 3, 3); B(c[2], -w / 2 + 1.5, h / 2 - 4, w - 3, 2.5); B('#f3dfb8', -3, -h / 2 + 1.5, 6, h - 3); if (label) { B('#ffffff', -w / 2 + 5, -4, w - 10, 9); g.fillStyle = '#d92a1e'; g.font = '900 8px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 0, 1); } }
const CARTON = ['#d9a066', '#b87a44', '#8a5630'], TUBS = ['#8fd0ff', '#4f97d8', '#2a5f9c'], REDS = ['#ff8a6a', '#d9483a', '#962820'];
function palletArt(g) { // a bulk-buy pallet, stacked and shrink-wrapped, 130 wide, standing on 0
  g.fillStyle = INK; g.fillRect(-66, -15, 132, 15); for (const x of [-64, -9, 46]) { g.fillStyle = '#8a5630'; g.fillRect(x, -9, 18, 8); } g.fillStyle = '#d9a066'; g.fillRect(-64, -13.5, 128, 4.5); g.fillStyle = '#b87a44'; g.fillRect(-64, -2.8, 128, 2);
  const S = [[-41, -31, CARTON, 'BULK'], [0, -31, TUBS, 'X 48'], [41, -31, CARTON, 'BULK'], [-41, -62, REDS, 'X 96'], [0, -62, CARTON, 'VALUE'], [41, -62, TUBS, 'X 48'], [-20, -93, CARTON, 'BULK'], [21, -93, REDS, 'CHEAP']];
  for (const [x, y, c, l] of S) { g.save(); g.translate(x, y); boxArt(g, 41, 31, c, l); g.restore(); }
  g.fillStyle = 'rgba(230,245,255,.16)'; g.fillRect(-62, -78, 124, 63); g.save(); g.translate(0, -52); g.rotate(-.12); tagArt(g, '90%', 1.9); g.restore();
}
function pillowArt(g) { // plump pillow gripped by one end, 52 long
  const o = [[-4, -6], [6, -19], [28, -16], [50, -20], [48, 0], [51, 19], [28, 16], [6, 18], [-4, 6]]; ob(g, o, 2.6); fb(g, '#8fa3cc', o); fb(g, '#cfd8ee', [[-2, -6], [7, -17], [28, -14.5], [48, -17], [46, 0], [47, 13], [27, 11], [6, 13]]); fb(g, '#ffffff', [[8, -14], [27, -12], [43, -14], [41, -2], [26, 3], [9, 1]]);
  for (const y of [-7, 0, 7]) ln(g, '#8fa3cc', 1.1, 10, y, 27, y + 1.5, 44, y); ln(g, '#8fa3cc', 1.6, -1, -3, 5, 0, -1, 4);
}
function watchArt(g) { // the same plain gold watch he throws, held by the strap
  for (let i = 0; i < 9; i++) { const x = 2 + i * 4.6; if (i > 2 && i < 6) continue; g.fillStyle = INK; g.fillRect(x - .8, -6, 5.6, 12); g.fillStyle = '#e8b34a'; g.fillRect(x + .4, -4.6, 3.4, 9.2); g.fillStyle = '#ffe48a'; g.fillRect(x + .4, -1.7, 3.4, 3.4); }
  el(g, INK, 22.5, 0, 11, 11); el(g, '#e8b34a', 22.5, 0, 9.6, 9.6); el(g, '#ffe48a', 21.8, -.8, 8, 8); el(g, '#1d5a48', 22.5, 0, 6.6, 6.6); ln(g, '#ffffff', 1.4, 22.5, 0, 22.5, -4.4); ln(g, '#ffffff', 1.4, 22.5, 0, 25.6, 1.6);
}
// ---------- things that come out of pockets: gripped at 0,0 and pointing along +x, about 50 long ----------
// banh mi fillings: 0 pork, 1 cold cut, 2 cucumber, 3 carrot, 4 lettuce, 5 coriander, 6 bread
function fillArt(g, n) {
  if (n === 0) { fb(g, INK, [[-8, -5], [8, -6], [9, 5], [-7, 6]]); fb(g, '#9c4a2c', [[-6.4, -3.6], [6.6, -4.6], [7.4, 3.6], [-5.6, 4.6]]); ln(g, '#e0a080', 1.6, -4, 0, 5, -1); }
  else if (n === 1) { el(g, INK, 0, 0, 7.6, 6.4); el(g, '#e88a8a', 0, 0, 6.2, 5); el(g, '#ffd0c8', -1, -1, 2, 1.4); el(g, '#ffd0c8', 2.4, 1.4, 1.2, 1); }
  else if (n === 2) { el(g, INK, 0, 0, 6.6, 6); el(g, '#3f8a45', 0, 0, 5.4, 4.8); el(g, '#cfeeb0', 0, 0, 4, 3.5); for (let i = 0; i < 5; i++) el(g, '#8fc070', Math.cos(i * 1.26) * 1.9, Math.sin(i * 1.26) * 1.7, .7, .7); }
  else if (n === 3) { ln(g, INK, 5, -8, 0, 0, -3, 8, 1); ln(g, '#f08a2c', 2.8, -8, 0, 0, -3, 8, 1); }
  else if (n === 4) { fb(g, INK, [[-9, 0], [-6, -7], [0, -5], [6, -8], [10, 0], [5, 6], [-2, 4], [-7, 6]]); fb(g, '#5fb04a', [[-7, 0], [-5, -5], [0, -3.4], [5, -6], [8, 0], [4, 4], [-2, 2.6], [-6, 4]]); ln(g, '#cfeeb0', 1.2, -5, 0, 6, -1); }
  else if (n === 5) { ln(g, '#2c6b34', 1.6, -6, 4, 2, -2); for (const [x, y] of [[3, -4], [5, 0], [0, -5]]) el(g, '#4f9a45', x, y, 2.8, 2.2); }
  else { fb(g, INK, [[-6, -4], [4, -6], [7, 2], [-3, 6]]); fb(g, '#e0a04a', [[-4.6, -3], [3.4, -4.4], [5.4, 1.4], [-2.6, 4.4]]); el(g, '#fff1dc', 0, 1, 2.6, 1.8); }
}
const RB = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x + wx(y + h / 2), y, w, h); };
const R_ = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const bottle = (g, glass, hi, liq, lab) => { ob(g, [[-4, -4], [14, -5], [20, -11], [50, -11], [54, 0], [50, 11], [20, 11], [14, 5], [-4, 4]], 3); fb(g, glass, [[-4, -4], [14, -5], [20, -11], [50, -11], [54, 0], [50, 11], [20, 11], [14, 5], [-4, 4]]); fb(g, liq, [[24, -1], [50, -2], [51, 8], [24, 9]]); RB(g, lab, 26, -7, 16, 14); RB(g, INK, 29, -3, 10, 1.6); RB(g, INK, 29, 1, 7, 1.6); ln(g, hi, 1.8, 18, -7, 48, -8.5); RB(g, INK, -8, -5, 7, 10); RB(g, '#e8b34a', -7, -4, 5, 8); };
const ITEMS = {
  steak: { l: 'STEAK!', s: 'puff', c: ['#a8433a', '#f0c8b0', '#7a2a24'], d(g) { const o = [[0, -7], [14, -19], [36, -20], [52, -8], [48, 9], [30, 19], [10, 15], [0, 5]]; ob(g, o, 3); fb(g, '#f0c8b0', o); fb(g, '#a8433a', [[4, -5], [15, -15], [35, -16], [47, -6], [43, 6], [29, 14], [12, 11], [4, 3]]); fb(g, '#c8604e', [[12, -11], [32, -13], [40, -6], [24, -2], [12, -4]]); for (const x of [14, 24, 34]) ln(g, '#5c201c', 2.4, x, 8, x + 7, -11); el(g, '#fff1e0', 12, 5, 3.4, 2.6); } },
  drumstick: { l: 'CHICKEN!', s: 'puff', c: ['#c9782e', '#f0b050', '#fff1e0'], d(g) { ln(g, INK, 9, -4, 0, 18, 0); ln(g, '#fff1e0', 5.6, -4, 0, 18, 0); el(g, INK, -7, -3, 4.6, 4.2); el(g, INK, -7, 3, 4.6, 4.2); el(g, '#fff1e0', -7, -3, 3.2, 2.8); el(g, '#fff1e0', -7, 3, 3.2, 2.8); const o = [[12, -5], [24, -17], [44, -16], [53, 0], [44, 16], [24, 16], [12, 5]]; ob(g, o, 3); fb(g, '#9c5420', o); fb(g, '#c9782e', [[14, -5], [25, -15], [43, -14], [50, -1], [40, 9], [24, 10]]); fb(g, '#f0b050', [[24, -11], [38, -11], [43, -4], [30, -3]]); for (const [x, y] of [[27, 5], [36, 3], [44, 5], [21, 2]]) el(g, '#9c5420', x, y, 1.6, 1.3); } },
  noodles: { l: 'NOODLES!', s: 'splash', c: ['#ffe08a', '#e2571e', '#4f9a45'], d(g) { g.translate(24, 0); g.rotate(.35); const o = [[-19, -15], [19, -15], [14, 20], [-14, 20]]; g.beginPath(); o.forEach(p => g.lineTo(...p)); g.closePath(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#d92a1e'; g.fill(); RB(g, '#ffffff', -17, -4, 33, 9); RB(g, '#ffd23f', -15.6, 8, 31, 3); el(g, INK, 0, -15, 21, 6.4); el(g, '#ffffff', 0, -15, 19, 4.8); el(g, '#e2571e', 0, -15, 16, 3.4); for (let i = 0; i < 5; i++) ln(g, '#ffe08a', 2.4, -12 + i * 5, -15, -14 + i * 6, -25 - i % 2 * 5, -8 + i * 5, -16); ln(g, INK, 3.6, 6, -15, 22, -38); ln(g, '#d9a066', 2, 6, -15, 22, -38); ln(g, INK, 3.6, 11, -15, 28, -35); ln(g, '#d9a066', 2, 11, -15, 28, -35); } },
  seccam: { l: 'SECURITY CAM!', s: 'glitch', c: ['#e8ecf4', '#3b3d45', '#ff3b2e'], d(g) { RB(g, INK, -8, -7, 12, 14); RB(g, '#a4aec6', -6, -5, 8, 10); ln(g, INK, 8, 0, 0, 14, 0); ln(g, '#d5dbe8', 4.6, 0, 0, 14, 0); RB(g, INK, 10, -14, 40, 28); RB(g, '#e8ecf4', 12, -12, 36, 24); RB(g, '#ffffff', 12, -12, 36, 6); RB(g, '#a4aec6', 12, 8, 36, 4); RB(g, INK, 46, -11, 9, 22); el(g, '#2f4f8c', 51, 0, 4, 7.6); el(g, '#bfe4ff', 50.4, -3, 1.4, 2); el(g, '#ff3b2e', 18, 1, 2.4, 2.4); } },
  latte: { l: '6 SHOT LATTE!', s: 'splash', c: ['#8a5a34', '#e8d0b0', '#cfeaff'], d(g) { g.translate(24, 0); g.rotate(.3); const p = (c, a) => { g.beginPath(); a.forEach(q => g.lineTo(...q)); g.closePath(); g.fillStyle = c; g.fill(); }; ln(g, INK, 5, 3, -20, 9, -42); ln(g, '#3ddc84', 2.6, 3, -20, 9, -42); p(INK, [[-19, -23], [19, -23], [14, 24], [-14, 24]]); p('#e8d0b0', [[-16.5, -20], [16.5, -20], [12, 22], [-12, 22]]); p('#a8703e', [[-15.6, -6], [15.6, -6], [12, 22], [-12, 22]]); p('#6b3f20', [[-13.8, 9], [13.8, 9], [12, 22], [-12, 22]]); for (const [x, y] of [[-8, -10], [5, -12], [-2, 0], [8, 2]]) { RB(g, '#cfeaff', x - 4, y - 4, 8, 8); RB(g, '#ffffff', x - 3, y - 3, 4, 3); } RB(g, INK, -21, -26, 42, 6); RB(g, '#ffffff', -19, -24.6, 38, 3); g.fillStyle = '#ffffff'; g.font = '900 13px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.fillText('x6', 0, 17); } },
  torch: { l: 'TORCH!', s: 'clang', c: ['#fff1a8', '#ffffff', '#5f626b'], d(g) { g.globalAlpha *= .5; g.fillStyle = '#fff1a8'; g.beginPath(); g.moveTo(48, -9); g.lineTo(92, -27); g.lineTo(92, 27); g.lineTo(48, 9); g.fill(); g.globalAlpha *= 2; RB(g, INK, -9, -8, 44, 16); RB(g, '#3b3d45', -7, -6, 42, 12); RB(g, '#5f626b', -7, -6, 42, 4); for (let i = 0; i < 6; i++) RB(g, INK, -4 + i * 5, -6, 1.8, 12); RB(g, INK, 32, -12, 17, 24); RB(g, '#5f626b', 34, -10, 12, 20); RB(g, '#ffd23f', 45, -9, 4, 18); RB(g, '#ff5a3c', 22, -9, 6, 4); } },
  battery: { l: 'BATTERY!', s: 'glitch', c: ['#ffd23f', '#bfe4ff', '#3ddc84'], d(g) { RB(g, INK, 2, -17, 46, 34); RB(g, '#2c5c43', 4, -15, 42, 30); RB(g, '#3f9a62', 4, -15, 42, 7); RB(g, INK, 47, -9, 7, 18); RB(g, '#d5dbe8', 47, -7, 5, 14); g.beginPath(); [[28, -9], [16, 3], [24, 3], [20, 13], [34, -1], [26, -1]].forEach(p => g.lineTo(...p)); g.closePath(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#ffd23f'; g.fill(); } },
  pizza: { l: 'PIZZA!', s: 'puff', c: ['#ffd96a', '#d9483a', '#c98a3c'], d(g) { const p = (c, a) => { g.beginPath(); a.forEach(q => g.lineTo(...q)); g.closePath(); g.fillStyle = c; g.fill(); }; p(INK, [[-6, 0], [44, -25], [56, -21], [56, 21], [44, 25]]); p('#ffd96a', [[0, 0], [44, -21], [44, 21]]); p('#ffe9a8', [[8, -3], [42, -19], [42, -8]]); ob(g, [[43, -23], [53, -21], [54, 0], [53, 21], [43, 23]], 2.4); fb(g, '#c98a3c', [[43, -23], [53, -21], [54, 0], [53, 21], [43, 23]]); for (const [x, y] of [[36, -9], [34, 9], [21, 1]]) { el(g, '#962820', x, y, 5.4, 5.2); el(g, '#d9483a', x - .6, y - .6, 4.2, 4); } el(g, '#4f9a45', 27, -6, 2.6, 1.6, .6); el(g, '#4f9a45', 40, 1, 2.6, 1.6, 2); ln(g, '#ffd96a', 3, 20, 9, 20, 20); } },
  whisky: { l: 'WHISKY!', s: 'glass', c: ['#e0a040', '#fff1c4', '#c9782e'], d(g) { bottle(g, '#e8c27a', '#ffffff', '#c9782e', '#fff3e0'); } },
  wine: { l: 'WINE!', s: 'glass', c: ['#7a2340', '#2c5c43', '#a84560'], d(g) { bottle(g, '#2c5c43', '#8fd0a0', '#1c3b34', '#f3dfb8'); } },
  keyboard: { l: 'KEYBOARD!', s: 'clack', c: ['#d5dbe8', '#a4aec6', '#58c8ff'], d(g) { RB(g, INK, -4, -14, 66, 28); RB(g, '#54596b', -2, -12, 62, 24); for (let y = 0; y < 3; y++) for (let x = 0; x < 9; x++) RB(g, (x * 7 + y * 5) % 11 === 0 ? '#58c8ff' : '#e8ecf4', 1 + x * 6.5, -9.6 + y * 6.6, 5, 4.6); RB(g, '#e8ecf4', 14, 9, 24, 2.4); } },
  pho: { l: 'PHO!', s: 'splash', c: ['#e8b36a', '#fff6ea', '#4f9a45'], d(g) { g.translate(26, 2); g.rotate(.22); fb(g, INK, [[-28, -10], [28, -10], [22, 12], [8, 21], [-8, 21], [-22, 12]]); fb(g, '#ffffff', [[-25, -8], [25, -8], [19, 10], [7, 18], [-7, 18], [-19, 10]]); ln(g, '#3a6fc0', 2.6, -21, 1, 0, 8, 21, 1); el(g, INK, 0, -9, 28, 8); el(g, '#ffffff', 0, -9, 26, 6.4); el(g, '#c98d4a', 0, -9, 22.5, 4.8); for (let i = 0; i < 4; i++) ln(g, '#fff6ea', 2, -15 + i * 7, -9, -10 + i * 7, -14, -6 + i * 7, -8); el(g, '#a8604e', 9, -10, 6, 2.4); el(g, '#4f9a45', -9, -12, 5, 2, .3); el(g, '#4f9a45', 1, -7.4, 3.6, 1.6, 2.8); } },
  camera: { l: 'CAMERA!', s: 'shutter', c: ['#ffffff', '#bfe4ff', '#3b3d45'], d(g) { RB(g, INK, 0, -16, 36, 32); RB(g, '#3b3d45', 2, -14, 32, 28); RB(g, '#5f626b', 2, -14, 32, 6); RB(g, INK, 8, -21, 14, 7); RB(g, '#ff5a3c', 26, -17, 5, 4); RB(g, INK, 33, -13, 16, 26); RB(g, '#23252e', 33, -11, 14, 22); RB(g, '#8d9099', 38, -11, 2.4, 22); el(g, INK, 49, 0, 5, 12); el(g, '#4f97d8', 49.6, 0, 3.4, 8.6); el(g, '#ffffff', 49, -4, 1.2, 2.4); } },
  golf: { l: 'GOLF CLUB!', s: 'clang', c: ['#d5dbe8', '#ffffff', '#4f9a45'], d(g) { ln(g, INK, 5.6, -8, 0, 62, 0); ln(g, '#d5dbe8', 2.8, 6, 0, 62, 0); ln(g, '#c4524c', 4.2, -8, 0, 10, 0); const o = [[56, -5], [66, -5], [74, 8], [72, 19], [60, 18], [56, 8]]; ob(g, o, 3); fb(g, '#a4aec6', o); fb(g, '#ffffff', [[58, -3], [65, -3], [70, 8], [62, 10]]); } },
  binder: { l: 'CARD BINDER!', s: 'puff', c: ['#3f8fd8', '#ffd23f', '#ffffff'], d(g) { RB(g, INK, 0, -20, 40, 40); RB(g, '#2a5f9c', 2, -18, 36, 36); RB(g, '#ffffff', 36, -16, 4, 32); RB(g, '#1f3f70', 2, -18, 6, 36); for (const [x, y, n] of [[17, -7, 0], [29, 7, 1]]) { g.save(); g.translate(x, y); g.rotate(n ? .14 : -.1); g.scale(.55, .55); monCard(g, n); g.restore(); } } },
  canteen: { l: 'CANTEEN!', s: 'clang', c: ['#8fd0ff', '#7a7a50', '#d5dbe8'], d(g) { RB(g, INK, -8, -6, 11, 12); RB(g, '#8d9099', -6, -4, 8, 8); el(g, INK, 23, 0, 23, 20); el(g, '#5c6238', 23, 0, 21, 18); el(g, '#7d8450', 21, -3, 16, 12.4); RB(g, '#3f4426', 20, -18, 6, 36); RB(g, '#a4a878', 11, -8, 6, 3); } },
  boot: { l: 'BOOT!', s: 'puff', c: ['#5f626b', '#8a6a4a', '#2f2e33'], d(g) { g.translate(20, 0); g.rotate(-.25); const o = [[-18, -20], [2, -20], [4, -3], [22, 1], [29, 10], [27, 18], [-19, 18]]; ob(g, o, 3.4); fb(g, '#3b3d45', o); fb(g, '#5f626b', [[-13, -17], [0, -17], [1, -2], [16, 3], [6, 8], [-13, 7]]); RB(g, INK, -19, 13, 46, 6); for (let i = 0; i < 4; i++) ln(g, '#d5dbe8', 1.8, -4, -15 + i * 5, 4 + i, -17 + i * 5); } },
  spanner: { l: 'SPANNER!', s: 'clang', c: ['#d5dbe8', '#ffffff', '#ffd23f'], d(g) { ln(g, INK, 12, -4, 0, 36, 0); ln(g, '#a4aec6', 8, -4, 0, 36, 0); ln(g, '#ffffff', 2, -3, -2, 34, -2); el(g, INK, 45, 0, 14, 14); el(g, '#a4aec6', 45, 0, 12, 12); g.fillStyle = INK; g.beginPath(); [[45, -5], [62, -6], [62, 6], [45, 5], [40, 0]].forEach(p => g.lineTo(...p)); g.fill(); el(g, INK, -5, 0, 7.6, 7.6); el(g, '#a4aec6', -5, 0, 5.8, 5.8); el(g, INK, -5, 0, 2.6, 2.6); } },
  curry: { l: 'CURRY!', s: 'splash', c: ['#7a4a1e', '#e0a04a', '#fffaf0'], d(g) { g.translate(26, 0); g.rotate(.5); curryArt(g); } },
  conduit: { l: '', s: 'clack', c: ['#ff8a2b', '#ffb070', '#ffd23f'], d(g) { // a length of orange corrugated conduit with cables poking out
    for (const [w, c] of [[14, INK], [10.5, '#f0641e']]) ln(g, c, w, -8, 0, 30, -7, 66, 2); ln(g, '#ffb070', 2.2, -8, -3, 30, -10, 66, -1.4); for (let i = 0; i < 13; i++) { const x = -6 + i * 5.7, y = -4.4 * Math.sin((i + 1) / 14 * Math.PI) + i * .12; ln(g, '#a83a10', 1.5, x, y - 4.6, x, y + 4.6); }
    for (const [c, y] of [['#d92a2a', -7], ['#3ddc84', 1], ['#ffd23f', 8]]) { ln(g, INK, 3.4, 65, 2, 74, y * .5, 80, y); ln(g, c, 1.8, 65, 2, 74, y * .5, 80, y); } } },
  aged21: { l: '21 YEAR OLD!', s: 'glass', c: ['#d98a2c', '#fff1c4', '#1a1518'], d(g) { // our own decanter: many-sided cut glass, round shoulders, big stopper, paper label. Mouth to the left
    const o = [[6, -5.4], [11, -6], [15, -10.4], [20, -14], [26, -15.4], [49, -14.6], [53, -12], [54.4, -6], [55, 0], [54.4, 6], [53, 12], [49, 14.6], [26, 15.4], [20, 14], [15, 10.4], [11, 6], [6, 5.4]], P = q => { g.beginPath(); q.forEach(p => g.lineTo(p[0], p[1])); g.closePath(); };
    P(o); g.lineJoin = 'round'; g.lineWidth = 3.6; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#8f4c12'; g.fill(); g.save(); P(o); g.clip();
    [['#8f4c12', -16, 4], ['#c9782e', -12, 4.6], ['#f0b45a', -7.4, 4.4], ['#d98a2c', -3, 5.4], ['#e8a84a', 2.4, 4.4], ['#b9671f', 6.8, 4.6], ['#8f4c12', 11.4, 5]].forEach(([c, y, h]) => { g.fillStyle = c; g.beginPath(); g.moveTo(8, y * .36); g.lineTo(21, y); g.lineTo(56, y * .96); g.lineTo(56, (y + h) * .96); g.lineTo(21, y + h); g.lineTo(8, (y + h) * .36); g.fill(); }); // the facets
    for (const y of [-12, -7.4, -3, 2.4, 6.8, 11.4]) { ln(g, '#ffe2a6', .7, 21, y, 52, y * .96); ln(g, '#7a3f10', .7, 21, y + .8, 52, y * .96 + .8); } for (let i = 0; i < 6; i++) { const y = -12 + i * 4.8; ln(g, '#ffe2a6', .7, 50, y, 54, y + 2.4, 50, y + 4.8); } fb(g, '#fff6e0', [[22, -11.6], [47, -10.8], [47, -9], [22, -9.6]]); R_(g, '#fff1dc', 6, -6, 5, 12); R_(g, '#f0b45a', 11, -5, 3, 10); g.restore();
    R_(g, INK, 27, -8.6, 17, 17.2); R_(g, '#f6ecd2', 28, -7.6, 15, 15.2); R_(g, '#e3d3ac', 28, 5.4, 15, 2.2); g.save(); g.translate(35.4, -.4); g.rotate(-Math.PI / 2); g.font = '900 9.6px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2a1a14'; g.fillText('21', 0, .6); g.restore(); R_(g, '#b3282d', 40.4, 2.4, 2.4, 2.8); ln(g, '#5a2a6a', 2, 12.6, -7, 12.6, 7); ln(g, '#8a4fa0', .8, 12, -6, 12, 6);
    fb(g, INK, [[-9, -6], [-6, -9], [3, -9], [6.6, -6], [6.6, 6], [3, 9], [-6, 9], [-9, 6]]); fb(g, '#6b4a1c', [[-7.4, -5.4], [-5.4, -7.4], [2.4, -7.4], [5, -5.4], [5, 5.4], [2.4, 7.4], [-5.4, 7.4], [-7.4, 5.4]]); fb(g, '#d9ac4a', [[-7.4, -5.4], [-5.4, -7.4], [2.4, -7.4], [5, -5.4], [5, 1.6], [-7.4, 1.6]]); fb(g, '#fff1c4', [[-5.4, -5.8], [2.4, -5.8], [3.4, -3.4], [-5.8, -3.4]]);
  } },
  inverter: { l: '', s: 'crash', c: ['#e8ecf4', '#58c8ff', '#ffd23f'], d(g) { g.translate(24, -8); RB(g, INK, -38, -44, 78, 68); RB(g, '#54596b', 32, -42, 6, 64); RB(g, '#e8ecf4', -36, -42, 68, 64); RB(g, '#ffffff', -36, -42, 68, 8); RB(g, INK, -14, -20, 24, 26); RB(g, '#3ddc84', -10, -16, 16, 9); el(g, '#58c8ff', -6, 0, 1.8, 1.8); el(g, '#3ddc84', 1, 0, 1.8, 1.8); for (const x of [-32, 14]) { RB(g, INK, x, 10, 15, 9); RB(g, '#ffd23f', x + 1, 11, 13, 7); } for (const x of [-20, -8, 4, 16]) RB(g, INK, x, 23, 7, 7); } },
  bank: { l: 'BATTERY BANK!', s: 'glitch', c: ['#ffd23f', '#58c8ff', '#2b2d38'], d(g) { g.translate(24, 0); bankArt(g, 16); } },
  phone: { l: 'PHONE!', s: 'glass', c: ['#58c8ff', '#ffffff', '#3b3d45'], d(g) { g.translate(22, 0); g.rotate(1.3); phoneArt(g); } },
  bidon: { l: 'DRINK BOTTLE!', s: 'splash', c: ['#8fd0ff', '#ffffff', '#3f8fd8'], d(g) { RB(g, INK, 0, -11, 36, 22); RB(g, '#e8ecf4', 2, -9, 32, 18); RB(g, '#ffffff', 2, -9, 32, 5); RB(g, '#63cf78', 10, -9, 14, 18); RB(g, INK, 35, -8, 9, 16); RB(g, '#3b3d45', 36, -6, 6, 12); RB(g, INK, 43, -4, 7, 8); RB(g, '#d5dbe8', 44, -2.4, 4, 5); } },
  helmet: { l: 'HELMET!', s: 'clang', c: ['#ffffff', '#d5dbe8', '#a4aec6'], d(g) { g.translate(24, 0); const o = [[-26, 8], [-24, -10], [-6, -20], [14, -17], [27, -2], [24, 9], [0, 12]]; ob(g, o, 3.4); fb(g, '#a4aec6', o); fb(g, '#ffffff', [[-20, 2], [-18, -9], [-4, -16], [12, -13], [21, -2], [0, 3]]); for (const [x, y, X, Y] of [[-14, 0, -8, -13], [-2, 0, 3, -14], [10, 0, 14, -9]]) ln(g, '#26272d', 3.4, x, y, X, Y); ln(g, INK, 2, -10, 10, 0, 22, 12, 9); } },
  clip: { l: 'TIDY INSTALL!', s: 'clang', c: ['#d5dbe8', '#ffffff', '#a4aec6'], d(g) { g.translate(30, 0); clipArt(g); } },
  bag: { l: 'TAKEAWAY!', s: 'splash', c: ['#ffffff', '#4fae5a', '#ffe08a'], d(g) { g.rotate(-Math.PI / 2 + .2); bagArt(g); } },
  paddle: { l: 'PADDLE!', s: 'clack', c: ['#3fc46a', '#ffd23f', '#ffffff'], d(g) { paddleArt(g); } },
  drone: { l: 'DRONE!', s: 'glitch', c: ['#d5dbe8', '#58c8ff', '#8d9099'], d(g) { g.translate(26, 0); g.scale(.62, .62); droneArt(g, 3); } },
  vacuum: { l: 'CHEAP VACUUM!', s: 'crash', c: ['#c4524c', '#d5dbe8', '#8d9099'], d(g) { ln(g, INK, 8, -6, 0, 44, 0); ln(g, '#d5dbe8', 4.6, -6, 0, 44, 0); RB(g, INK, 2, -12, 26, 20); RB(g, '#c4524c', 4, -10, 22, 16); RB(g, '#ff8a6a', 4, -10, 22, 5); RB(g, INK, 42, -15, 13, 30); RB(g, '#5f626b', 44, -13, 9, 26); } },
  minipanel: { l: 'SOLAR PANEL!', s: 'glass', c: ['#3a6fc0', '#a8c8f0', '#d5dbe8'], d(g) { RB(g, INK, 0, -17, 50, 34); RB(g, '#d5dbe8', 2, -15, 46, 30); RB(g, '#1f3f78', 4, -13, 42, 26); RB(g, '#3a6fc0', 4, -13, 42, 9); for (const x of [14, 25, 36]) RB(g, '#a8c8f0', x, -13, 1.2, 26); for (const y of [-4, 4]) RB(g, '#a8c8f0', 4, y, 42, 1.2); } },
  portafilter: { l: 'PORTAFILTER!', s: 'clang', c: ['#5f3a2a', '#8a5a34', '#d5dbe8'], d(g) { ln(g, INK, 11, -6, 0, 24, 0); ln(g, '#5f3a2a', 7.6, -6, 0, 24, 0); ln(g, '#a8703e', 2, -5, -2, 20, -2); RB(g, INK, 24, -13, 32, 24); RB(g, '#a4aec6', 26, -11, 28, 20); RB(g, '#ffffff', 26, -11, 28, 5); RB(g, '#5f3a2a', 28, -14, 24, 4); RB(g, INK, 32, 10, 6, 9); RB(g, INK, 43, 10, 6, 9); } }
};
Object.assign(ITEMS, {
  driver: { l: 'SCREWDRIVER!', s: 'clack', c: ['#ff5a3c', '#ffd23f', '#d5dbe8'], d(g) { RB(g, INK, 18, -4, 36, 8); RB(g, '#a4aec6', 18, -2, 33, 4); RB(g, '#ffffff', 18, -2, 33, 1.4); RB(g, INK, 50, -5, 6, 10); RB(g, '#d5dbe8', 50, -3.4, 4.6, 6.8); const o = [[-8, -6], [4, -9], [18, -7], [22, 0], [18, 7], [4, 9], [-8, 6]]; ob(g, o, 3); fb(g, '#d92a2a', o); fb(g, '#ffd23f', [[-6, -2], [6, -4], [17, -3], [17, 1], [4, 1]]); } },
  pliers: { l: 'PLIERS!', s: 'clack', c: ['#ff8a2b', '#d5dbe8', '#8d9099'], d(g) { for (const q of [-1, 1]) { ln(g, INK, 9.5, -6, q * 9, 10, q * 10, 28, 0); ln(g, '#e2571e', 6, -6, q * 9, 10, q * 10, 26, 0); ln(g, '#ffb070', 1.6, -4, q * 9 - 1.6, 8, q * 9 - 1.6); } const o = [[24, -8], [38, -9], [56, -2.4], [56, 2.4], [38, 9], [24, 8]]; ob(g, o, 3); fb(g, '#8d9099', o); fb(g, '#d5dbe8', [[27, -6], [38, -7], [53, -1.6], [28, -1]]); ln(g, INK, 1.6, 30, 0, 56, 0); el(g, INK, 29, 0, 3.2, 3.2); el(g, '#d5dbe8', 29, 0, 1.7, 1.7); } },
  breaker: { l: 'BREAKER!', s: 'snap', c: ['#e8ecf4', '#3ddc84', '#1a1518'], d(g) { RB(g, INK, 6, -21, 32, 42); RB(g, '#e8ecf4', 8, -19, 28, 38); RB(g, '#ffffff', 8, -19, 28, 6); RB(g, '#a4aec6', 8, 12, 28, 7); RB(g, INK, 15, -7, 14, 16); RB(g, '#2a7fff', 17, -5, 10, 7); RB(g, '#3ddc84', 26, -15, 7, 3); for (const x of [12, 22]) { RB(g, INK, x, 13, 6, 4); RB(g, INK, x, -25, 5, 6); RB(g, '#e8a04a', x + 1, -26, 3, 6); } } },
  meter: { l: 'MULTIMETER!', s: 'beeps', c: ['#ffd23f', '#1f2430', '#ff3b2e'], d(g) { ln(g, INK, 4, 22, 16, 34, 34, 52, 20); ln(g, '#d92a2a', 2.2, 22, 16, 34, 34, 52, 20); RB(g, INK, 0, -22, 34, 42); RB(g, '#ffd23f', 2, -20, 30, 38); RB(g, '#1f2430', 5, -17, 24, 32); RB(g, '#bfe8b0', 7, -15, 20, 10); g.fillStyle = INK; for (const x of [9, 14, 19]) { g.fillRect(x, -13, 3, 1.4); g.fillRect(x + 1.6, -13, 1.4, 6); g.fillRect(x, -8.4, 3, 1.4); } el(g, INK, 17, 4, 7.4, 7.4); el(g, '#a4aec6', 17, 4, 5.6, 5.6); ln(g, '#d92a2a', 2, 17, 4, 20, 0); } },
  tape: { l: 'ELECTRICAL TAPE!', s: 'whiffH', c: ['#1a1518', '#3ddc84', '#ffd23f'], d(g) { el(g, INK, 24, 0, 20, 20); el(g, '#2c5c43', 24, 0, 17.6, 17.6); el(g, '#3ddc84', 22, -4, 14, 12); el(g, '#ffd23f', 24, 0, 10.4, 10.4); el(g, INK, 24, 0, 8, 8); ln(g, INK, 7, 26, 18, 44, 20, 56, 12); ln(g, '#3ddc84', 4, 26, 18, 44, 20, 56, 12); } },
  wires: { l: '', s: 'zap', c: ['#ffd23f', '#3ddc84', '#e2392e'], d(g) { for (const [c, a, b, x] of [['#e2392e', -16, -8, 62], ['#2a7fff', 14, 10, 58], ['#3ddc84', -4, 4, 68], ['#1a1518', 20, -2, 54]]) { ln(g, INK, 7.4, -8, 0, 26, a, x, b); ln(g, c === '#1a1518' ? '#54596b' : c, 4.4, -8, 0, 26, a, x, b); ln(g, '#ffc080', 3, x, b, x + 6, b + (b > 0 ? 2 : -2)); } el(g, INK, -2, 0, 7, 8); el(g, '#ff8a2b', -2, 0, 5, 6); } },
  hardhat: { l: 'HARD HAT!', s: 'clang', c: ['#ffffff', '#d5dbe8', '#ffd23f'], d(g) { g.translate(24, 4); hatArt(g); } },
  plans: { l: 'SITE PLANS!', s: 'whiffH', c: ['#ffffff', '#bfd4ee', '#2f6fd0'], d(g) { RB(g, INK, -10, -9, 76, 18); RB(g, '#e8f0fb', -8, -7, 72, 14); RB(g, '#ffffff', -8, -7, 72, 4); for (let i = 0; i < 6; i++) RB(g, '#6a94d0', 0 + i * 11, 0, 7, 1.6); RB(g, '#6a94d0', 6, 3.4, 40, 1.4); el(g, INK, 65, 0, 5.4, 9); el(g, '#bfd4ee', 65, 0, 3.6, 7); el(g, INK, 65, 0, 1.6, 3.6); RB(g, '#d92a2a', 24, -7, 4, 14); } },
  ream: { l: 'PAPERWORK!', s: 'puff', c: ['#ffffff', '#e9e6df', '#3f9a54'], d(g) { RB(g, INK, 0, -17, 50, 34); RB(g, '#2f8a48', 2, -15, 46, 30); RB(g, '#5fc47a', 2, -15, 46, 6); RB(g, '#ffffff', 10, -7, 30, 15); for (const y of [-3, 1, 5]) RB(g, '#a4aec6', 13, y, 24, 1.6); } },
  daypack: { l: 'BACKPACK!', s: 'slam', c: ['#ff7a2b', '#8a3310', '#3b3d45'], d(g) { g.translate(6, 0); packArt(g); } }
});
function hatArt(g) { const o = [[-24, 3], [-22, -12], [-12, -24], [6, -26], [20, -16], [24, 0], [38, 4], [36, 9], [-24, 9]]; ob(g, o, 3); fb(g, '#d5dbe8', o); fb(g, '#ffffff', [[-20, 0], [-18, -12], [-9, -21], [5, -23], [16, -14], [20, -1]]); for (const x of [-8, 1, 10]) ln(g, '#a4aec6', 1.8, x - 1, -20 + Math.abs(x - 1) * .3, x, -4); fb(g, '#a4aec6', [[-22, 4], [24, 4], [36, 6], [24, 8], [-22, 8]]); RB(g, '#2a7fff', -4, -12, 10, 7); }
function packArt(g) { // bright orange daypack held by its top loop at 0,0
  ln(g, INK, 6, 0, 0, 6, -6, 12, 2); ln(g, '#3b3d45', 3, 0, 0, 6, -6, 12, 2); const o = [[4, 0], [30, -14], [54, -8], [62, 14], [54, 38], [28, 44], [6, 30], [0, 14]]; ob(g, o, 3); fb(g, '#b8420f', o); fb(g, '#ff7a2b', [[6, 2], [30, -11], [51, -6], [58, 13], [50, 32], [28, 37], [9, 26]]); fb(g, '#ffae6a', [[12, 2], [30, -7], [44, -4], [36, 5], [16, 9]]); ln(g, '#3b3d45', 3, 12, 14, 34, 8, 56, 10); const q = [[20, 20], [46, 16], [48, 32], [24, 36]]; ob(g, q, 2); fb(g, '#d9551a', q); ln(g, '#ffd23f', 1.6, 24, 23, 44, 20); }
function coilArt(g, t = 0) { // a coil of live cable with both ends spitting
  for (const [w, c] of [[11, INK], [7, '#ff8a2b'], [2, '#ffc890']]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; for (const k of [15, 10.4]) { g.beginPath(); g.ellipse(0, 0, k * 1.1, k, 0, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(12, -8); g.quadraticCurveTo(26, -18, 28, -4); g.moveTo(-12, 8); g.quadraticCurveTo(-26, 18, -28, 4); g.stroke(); } RB(g, INK, -3.4, -19, 7, 13); RB(g, '#3ddc84', -2, -18, 4, 11); for (const [x, y] of [[28, -3], [-28, 3]]) { ln(g, '#e8a04a', 3, x, y, x, y + (x > 0 ? 6 : -6)); el(g, t % 4 < 2 ? '#ffffff' : '#ffd23f', x, y + (x > 0 ? 8 : -8), 3.6, 3.6); } }
// a big old-school silver 4WD wagon, no badges: wheels on 0, nose at 101. drv puts James in it, arm out, 0 to 1 of a punch
function cruiserArt(g, t, spin = 0, drv = 0, pun = 0, face = 5, dm = 0) {
  const q = (c, p) => { g.beginPath(); p.forEach(a => g.lineTo(a[0], a[1])); g.closePath(); g.fillStyle = c; g.fill(); }, B = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, S = ['#f2f5f8', '#c3cbd5', '#8a94a3', '#59626f'];
  B(INK, -110, -66, 13, 34); B('#23242b', -108, -64, 9, 30); el(g, '#8d9099', -103, -49, 3, 8); // spare on the back door
  q(INK, [[-98, -20], [-98, -66], [-93, -101], [30, -101], [47, -69], [96, -66], [101, -60], [101, -20]]); q(S[2], [[-95, -22], [-95, -65], [-90, -98], [28, -98], [45, -66], [94, -63], [98, -58], [98, -22]]); q(S[1], [[-95, -60], [-95, -65], [-90, -98], [28, -98], [45, -66], [94, -63], [98, -58], [98, -42], [-95, -42]]); q(S[0], [[-92, -92], [-90, -98], [28, -98], [31, -92]]); q(S[0], [[-95, -63], [45, -64], [94, -61], [96, -57], [-95, -58]]);
  B(S[3], -95, -30, 193, 9); B('#7a5236', -95, -26, 193, 3); B('#2f6f9a', -95, -46, 150, 3); B('#8a3a2a', -95, -42, 150, 2); // period stripes, honest dirt
  for (const [a, b] of [[-87, -53], [-48, -9]]) { q(INK, [[a, -66], [a + 3, -92], [b, -92], [b, -66]]); q('#4f7f9c', [[a + 3, -68], [a + 5, -90], [b - 2, -90], [b - 2, -68]]); q('#a8d4ea', [[a + 9, -68], [a + 17, -90], [a + 24, -90], [a + 16, -68]]); }
  q(INK, [[-4, -66], [-4, -92], [25, -92], [38, -66]]); q('#1c2028', [[-1, -67], [-1, -90], [24, -90], [35, -67]]); // driver's window, wound all the way down
  if (drv) { B('#3b3d45', -1, -84, 7, 17); g.save(); g.translate(17, -82); g.rotate(-.04 + Math.sin(t * .5) * .05 + pun * .12); g.scale(.7, .7); headJames(g, face, dm); g.restore(); q(S[1], [[-6, -66], [40, -66], [40, -60], [-6, -60]]); q(S[0], [[-6, -66], [40, -66], [40, -64], [-6, -64]]); }
  for (const x of [-50.5, -6.5, 41]) B(S[3], x, -90 + (x > 40 ? 26 : 0), 1.6, 66 - (x > 40 ? 26 : 0)); for (const x of [-60, -18, 27]) { B(INK, x, -57, 11, 4); B(S[0], x + 1, -56, 9, 2); }
  B(INK, 43, -114, 5, 48); B('#3b3d45', 44, -113, 3, 46); B(INK, 41, -118, 10, 8); B('#3b3d45', 42, -117, 8, 6); // snorkel
  B(INK, -90, -108, 112, 4); B('#3b3d45', -90, -114, 112, 2); for (const x of [-88, -50, -12, 18]) B(INK, x, -114, 3, 14); B(INK, -78, -124, 34, 13); B('#8a5a34', -76, -122, 30, 10); B(INK, -34, -122, 22, 11); B('#4f5a34', -32, -120, 18, 8); // rack and swag
  el(g, INK, 95, -51, 6.4, 7.4); el(g, '#fff1a8', 95.6, -51, 4.6, 5.6); B('#ff8a2b', 89, -41, 9, 4); B('#d92a2a', -97, -56, 5, 13); B('#c3cbd5', -100, -30, 8, 8);
  for (const [w, c] of [[6.4, INK], [3.6, '#a4aec6']]) { ln(g, c, w, 100, -20, 108, -22); ln(g, c, w, 108, -22, 109, -66); ln(g, c, w, 96, -66, 109, -66); ln(g, c, w, 100, -44, 108, -44); } B(INK, 38, -78, 10, 11); B(S[1], 39, -77, 8, 9); // bull bar, mirror
  for (const x of [-58, 60]) { q('#23242b', [[x - 28, -22], [x - 22, -44], [x + 22, -44], [x + 28, -22]]); el(g, INK, x, -20, 26, 25); el(g, '#23242b', x, -20, 22.4, 22); for (let i = 0; i < 12; i++) { const a = spin + i * Math.PI / 6; ln(g, INK, 3, x + Math.cos(a) * 20, -20 + Math.sin(a) * 20, x + Math.cos(a) * 25, -20 + Math.sin(a) * 24.4); } el(g, '#59626f', x, -20, 13, 13); el(g, '#e8ecf0', x, -20, 11, 11); for (let i = 0; i < 6; i++) { const a = spin + i * Math.PI / 3; el(g, '#3b3d45', x + Math.cos(a) * 7, -20 + Math.sin(a) * 7, 1.9, 1.9); } el(g, INK, x, -20, 3, 3); }
  if (drv) { const L = LOOK.james, sh = [20, -64], e = [32 + pun * 12, -57 - pun * 8], w = [22 + pun * 50, -50 - pun * 26]; capInk(g, sh, e, [8, 7.6, 6.6]); capInk(g, e, w, [6.6, 7, 5]); capTone(g, e, w, [6.6, 7, 5], L.skin); capTone(g, sh, e, [8, 7.6, 6.6], L.skin); capTone(g, sh, mix(sh, e, .6), [9, 9, 8.4], L.top); el(g, INK, w[0] + 2, w[1], 7.6, 7); el(g, L.skin[1], w[0] + 2, w[1], 6.2, 5.6); el(g, L.skin[0], w[0] + 3, w[1] - 2, 3.4, 2.4); }
}
// ---------- Arbess's day job: what a project manager fights with ----------
Object.assign(ITEMS, {
  redpen: { l: 'RED PEN!', s: 'clack', c: ['#ff3b2e', '#ffffff', '#8a1414'], d(g) { RB(g, INK, -8, -6, 50, 12); RB(g, '#d92a2a', -6, -4, 40, 8); RB(g, '#ff7a6a', -6, -4, 40, 2.6); RB(g, '#ffffff', 6, -4, 13, 8); RB(g, INK, 40, -4, 10, 8); fb(g, INK, [[48, -5], [58, 0], [48, 5]]); fb(g, '#ff3b2e', [[49, -3], [55, 0], [49, 3]]); g.strokeStyle = '#ff3b2e'; g.lineWidth = 3; g.beginPath(); g.moveTo(52, 8); g.lineTo(58, 15); g.lineTo(70, -5); g.stroke(); } },
  clipboard: { l: 'ACTION ITEM!', s: 'clack', c: ['#c98f4e', '#ffffff', '#3ddc84'], d(g) { RB(g, INK, 0, -24, 40, 48); RB(g, '#a86c34', 2, -22, 36, 44); RB(g, '#ffffff', 5, -16, 30, 35); RB(g, INK, 11, -27, 18, 9); RB(g, '#aab6cc', 13, -25, 14, 5); for (let i = 0; i < 4; i++) { RB(g, i < 3 ? '#3ddc84' : '#ff3b2e', 8, -12 + i * 8, 5, 5); RB(g, '#8a94a8', 16, -11 + i * 8, 15 - i % 2 * 4, 2.6); } } },
  gantt: { l: 'GANTT CHART!', s: 'slam', c: ['#58c8ff', '#ffd23f', '#ff6a5c'], d(g) { RB(g, INK, -2, -30, 74, 58); RB(g, '#aab6cc', 0, -28, 70, 54); RB(g, '#ffffff', 3, -25, 64, 48); RB(g, '#24365e', 3, -25, 64, 8); for (let i = 1; i < 6; i++) RB(g, '#d5dbe8', 3 + i * 10.6, -17, 1.2, 40); [['#58c8ff', 6, 18], ['#3ddc84', 17, 22], ['#ffd23f', 30, 16], ['#ff6a5c', 40, 25]].forEach(([c, x, w], i) => { RB(g, INK, x - 1, -14 + i * 9, w + 2, 7); RB(g, c, x, -13 + i * 9, w, 5); }); RB(g, '#ff3b2e', 47, -20, 2, 43); } },
  stickies: { l: 'STICKY NOTE!', s: 'whiffL', c: ['#ffe14a', '#ff8fd0', '#8fe08a'], d(g) { for (const [x, y, a, c] of [[14, 6, -.3, '#8fe08a'], [20, -5, .25, '#ff8fd0'], [26, 1, -.06, '#ffe14a']]) { g.save(); g.translate(x, y); g.rotate(a); RB(g, INK, -14, -14, 28, 28); RB(g, c, -12, -12, 24, 24); RB(g, '#5f4a1e', -8, -5, 16, 2.4); RB(g, '#5f4a1e', -8, 1, 11, 2.4); g.restore(); } } },
  budget: { l: 'BUDGET CUT!', s: 'beeps', c: ['#3b3d45', '#bfe8b0', '#ff8a2b'], d(g) { RB(g, INK, 0, -22, 34, 44); RB(g, '#4a5164', 2, -20, 30, 40); RB(g, '#bfe8b0', 5, -17, 24, 10); RB(g, '#a81414', 8, -13, 9, 2.4); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) RB(g, x === 2 ? '#ff8a2b' : '#e8ecf4', 5 + x * 8.4, -3 + y * 7.4, 6.4, 5.4); } },
  megaphone: { l: 'TOOLBOX TALK!', s: 'horn', c: ['#ff8a2b', '#ffffff', '#ffd23f'], d(g) { RB(g, INK, 4, 2, 9, 19); RB(g, '#3b3d45', 6, 2, 5, 17); fb(g, INK, [[-4, -9], [12, -10], [46, -25], [46, 25], [12, 10], [-4, 9]]); fb(g, '#ff8a2b', [[-1, -6], [13, -7], [43, -20], [43, 20], [13, 7], [-1, 6]]); fb(g, '#ffc890', [[-1, -6], [13, -7], [43, -20], [43, -10], [13, -3], [-1, -3]]); el(g, INK, 46, 0, 7, 26); el(g, '#e8ecf4', 46, 0, 4.6, 22); el(g, '#8a94a8', 46, 0, 2.4, 11); } },
  deadline: { l: 'DEADLINE!', s: 'slam', c: ['#ff3b2e', '#ffffff', '#24365e'], d(g) { RB(g, INK, 0, -24, 46, 48); RB(g, '#ffffff', 2, -22, 42, 44); RB(g, '#d92a2a', 2, -22, 42, 12); for (const x of [10, 32]) RB(g, INK, x, -28, 4, 9); for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) RB(g, '#b9c2d4', 6 + x * 7.6, -5 + y * 8.4, 4.6, 4.6); g.strokeStyle = '#ff3b2e'; g.lineWidth = 3.4; g.beginPath(); g.ellipse(31, 6, 8.4, 7.4, 0, 0, 7); g.stroke(); } }
});
const POCKET = { allan: ['phone', 'torch', 'bank', 'latte', 'whisky', 'meter', 'driver'], arbess: ['latte', 'plans', 'hardhat', 'ream', 'phone', 'keyboard', 'daypack'], dan: ['driver', 'pliers', 'breaker', 'meter', 'tape', 'torch', 'battery'], clem: ['clip', 'bag', 'paddle', 'drone', 'vacuum', 'battery', 'noodles'], ricky: ['steak', 'drumstick', 'noodles', 'seccam', 'latte', 'torch', 'battery', 'pizza'], song: ['bank', 'phone', 'bidon', 'helmet', 'minipanel', 'torch', 'battery'], james: ['binder', 'canteen', 'boot', 'spanner', 'curry', 'torch', 'battery'], terry: ['whisky', 'keyboard', 'pho', 'camera', 'golf', 'portafilter', 'wine', 'pizza'] };
// ---------- Energex: the electrical inspector, and the crew who turn up when she calls ----------
const YEL = '#f7b718', TAPE = ['#eef0ea', '#c9ccc4', '#8f938c'], GLV = ['#f3ead6', '#d3c6a8', '#94866a'];
function hardHat(g, flap, wide = 1) { // white hard hat with a wide sun brim and a cloth flap down the back
  if (flap) { const b = [[-20, -14], [-34, -8], [-31, 12], [-25, 27], [-13, 26], [-9, 8], [-10, -12]]; ob(g, b, 2.4); fb(g, flap[1], b); fb(g, flap[0], [[-19, -12], [-30, -6], [-28, 9], [-23, 21], [-17, 20], [-15, 0]]); ln(g, INK, 1.1, -22, -6, -21, 20); }
}
function crewBadge(g, x, y, R) { // the inspectors' own badge: a padlock with a bolt on it, inside a hex nut. R is the nut's radius
  g.save(); g.translate(x, y); g.scale(R / 50, R / 50); const hex = q => Array.from({ length: 6 }, (_, i) => [Math.cos(i * Math.PI / 3) * q, Math.sin(i * Math.PI / 3) * q]);
  const poly = (c, a) => { g.beginPath(); a.forEach(q => g.lineTo(...q)); g.closePath(); g.fillStyle = c; g.fill(); }; poly(INK, hex(56)); poly('#ffd23f', hex(50)); poly('#14243f', hex(40)); g.lineCap = 'butt'; g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.beginPath(); g.moveTo(-13, -3); g.lineTo(-13, -13); g.arc(0, -13, 13, Math.PI, 0); g.lineTo(13, -3); g.stroke();
  RB(g, '#d92a2a', -22, -6, 44, 33); poly('#ffffff', [[5, -4], [-12, 13], [-2, 13], [-6, 26], [12, 8], [2, 8]]); g.restore();
}
function hatTop(g, brim) {
  const r = [[-37, -11], [-24, -20], [0, -23], [22, -20], [37, -11], [30, -8], [16, -13.6], [0, -15], [-18, -12.6], [-30, -7]]; ob(g, r, 2.4); fb(g, brim[1], r); fb(g, brim[0], [[-32, -12], [-20, -18.6], [0, -21], [20, -18.6], [32, -12], [16, -16], [0, -17.6], [-18, -15.6]]);
  const d = [[-20, -18], [-20, -30], [-12, -40], [2, -43], [15, -38], [21, -28], [21, -18], [0, -20.4]]; ob(g, d, 2.4); fb(g, '#c6ccd8', d); fb(g, '#ffffff', [[-15, -21], [-15, -30], [-8, -38], [3, -40.6], [13, -36], [18, -27], [18, -21], [2, -22.6]]); fb(g, '#e4e8f0', [[-19, -20], [-18, -30], [-11, -38], [-13, -28], [-13, -21]]); ln(g, '#c6ccd8', 2, 1, -41, 5, -30, 6, -23); ln(g, '#ffffff', 2.4, -7, -36, -2, -39); crewBadge(g, 7, -29, 7.4);
}
function headEnergex(g, f, D = 0) { // fierce: low brows, narrowed green eyes, hard cheekbones, a scar through one brow, auburn waves under the hard hat
  const [l, m, d] = LOOK.energex.face, H = '#5a2a1a', H2 = '#8f4826', H3 = '#c06c38', H4 = '#e09a5a';
  const back = [[-13, -20], [-19, -12], [-22, 0], [-20.4, 12], [-24.6, 19.2], [-22, 26.4], [-26, 33.6], [-17, 31.8], [-13.6, 35.4], [-8, 30.6], [-3.4, 31.8], [-4.4, 25.2], [-1.4, 19.2], [-7, 12], [-6, -14]]; ob(g, back, 2.4); fb(g, H, back);
  fb(g, H2, [[-14, -14], [-18.4, 0], [-16.4, 12], [-20, 19.2], [-17.6, 26.4], [-19, 30.6], [-12, 28.8], [-10, 22.8], [-6.6, 19.2], [-11, 12], [-10, -10]]); ln(g, H3, 1.8, -15.6, -4, -14, 12, -16.4, 19.2); ln(g, H3, 1.6, -15.4, 20.4, -12.6, 24, -14.6, 28.8); ln(g, H4, 1.2, -13, 2, -11.6, 13.2, -12.4, 18); ln(g, H, 1.3, -9.6, 14.4, -8, 21.6, -9, 28.8);
  const face = [[-13, -16], [-14, 1], [-11.6, 10.4], [-4.6, 19], [4.6, 25], [8.6, 24.2], [14.2, 14.4], [16.4, 5], [15.6, -14], [0, -20]]; ob(g, face, 2.2); fb(g, m, face); fb(g, l, [[-11.4, -16], [-12.2, 1], [-8.6, 9.4], [-2.4, 17.6], [5, 23], [8.2, 22.6], [13, 13.6], [15.6, 4.8], [15, -14], [3, -20]]); fb(g, m, [[-12, -17], [-10, -9.4], [2, -11.6], [15, -10.4], [16, -18]]); fb(g, d, [[-9, 14.6], [-3.4, 19.8], [4.6, 24.8], [8.6, 24], [4.4, 23], [-1.4, 17.8]]); fb(g, m, [[-11.6, 7.4], [-6, 10.4], [-2.4, 15], [-3.6, 16.6], [-8.6, 12]]); fb(g, m, [[15.6, 6], [13.2, 9.6], [12.6, 13.6], [14.2, 12.6]]); // cut cheekbones, sharp chin
  fb(g, H, [[-13.6, -17], [-14.6, 2], [-12.4, 14], [-10.6, 6], [-8.8, -3], [-3, -11], [4, -15], [0, -20]]); fb(g, H2, [[-12.4, -14], [-12.8, 2], [-11.4, 6], [-9.8, -3], [-5, -11], [0, -14.4]]); ln(g, H3, 1.2, -11.6, -2, -9, -9, -3, -13); fb(g, H, [[16.4, -16], [17.2, -4], [15.6, 6], [14.8, -4], [12.6, -13]]); // swept fringe either side
  el(g, '#e4b04a', -11.6, 9.4, 1.3, 1.6); // small gold stud
  for (const [x, y] of [[-5.6, 6.6], [-3, 7.8], [-.6, 6.6], [13.2, 6.8]]) el(g, d, x, y, .6, .6);
  // mouth: clenched, or showing teeth
  const R1 = '#8a3038', R2 = '#b9525a', R3 = '#d98484';
  if (f === 1) { const M = [[.6, 14.6], [4, 12.4], [7.4, 13.4], [10.6, 12.2], [13.8, 14], [12.4, 20], [7.6, 22], [2.4, 20.2]]; ob(g, M, 1); fb(g, R2, M); fb(g, '#4a1620', [[2, 15], [7.4, 14.4], [12.6, 14.6], [11.2, 19.2], [7.4, 20.4], [3.4, 19.2]]); fb(g, '#ffffff', [[2.2, 14.8], [7.4, 14.2], [12.4, 14.4], [11.8, 16.6], [7.4, 16.4], [2.9, 17]]); fb(g, '#ffffff', [[3.8, 19.2], [7.4, 19], [10.8, 19], [7.4, 20.4]]); ln(g, d, 1.1, -.8, 12, -1.2, 15.4); }
  else if (f === 2) { fb(g, R1, [[2, 15], [6.6, 13.4], [12.6, 14.8], [11.4, 18.8], [3, 19.2]]); fb(g, '#ffffff', [[3.2, 15.4], [7, 14.8], [11.4, 15.4], [10.6, 17.8], [4, 18]]); ln(g, '#c9b8b8', .8, 3.4, 16.7, 11, 16.6); }
  else if (f === 4) { fb(g, R2, [[1.6, 15.8], [6, 14.4], [9.4, 14], [14.2, 10.8], [12.8, 15.8], [8.4, 18.4], [3.8, 18]]); fb(g, '#ffffff', [[6, 15.4], [9.6, 14.8], [13, 12.6], [12, 15.4], [8.6, 16.6]]); ln(g, d, 1.1, 14.6, 9.4, 15, 12); }
  else { fb(g, R2, [[2, 15.4], [5.6, 14.2], [7.4, 14.7], [9.2, 13.9], [13, 13.4], [10.8, 16.8], [7.4, 18], [4, 17.4]]); ln(g, R1, 1.5, 1.4, 16, 7.2, 16, 13.6, 12.8); el(g, R3, 7.4, 17, 1.7, .6); }
  ln(g, d, 1.3, 8, 9.6, 9.8, 10.8, 11.4, 9.4); ln(g, d, 1, 7, 1.6, 8, 4.4); ln(g, '#fff0dc', 1.3, 9.6, 3, 10, 7.6); // small nose
  // eyes: almond, green, winged lashes
  if (f === 3) eyes(g, 3, -1, .4, 12, 4.4, D);
  else for (const [x, W, s] of [[.2, 5.2, 0], [12, 3.7, 1]]) {
    if (f === 2 || (D > 1 && s)) { ln(g, INK, 2.2, x - W, s ? 1.6 : -1, x, 1.2, x + W, s ? -1 : 1.6); ln(g, d, 1, x - W * .6, 3.4, x + W * .6, 3.4); continue; }
    // glaring: the lid comes down hard toward the nose
    const E = s ? [[8.2, 1.4], [10.6, -1.8], [14, -3.6], [16, -2], [14.6, 2.4], [10.6, 3]] : [[-5.6, -2.2], [-2.4, -4], [2.6, -2], [5.6, 1.5], [2.6, 3.2], [-2.6, 2.8]];
    fb(g, '#ffffff', E); el(g, '#123a2c', s ? 12.3 : .9, .2, s ? 2 : 2.5, 2.7); el(g, '#46d08e', s ? 12.3 : .9, .8, s ? 1.4 : 1.8, 1.8); el(g, INK, s ? 12.4 : 1, .4, .8, 1.5); el(g, '#ffffff', s ? 11.6 : 0, -.5, .8, .7);
    if (s) { fb(g, INK, [[7.8, 2], [10.2, -2.4], [14, -4.8], [17, -3.6], [14, -2.6], [10.8, -.7]]); } else { fb(g, INK, [[-8, -4], [-2.2, -5.4], [3, -3.3], [6, 2], [2.4, -.8], [-2.4, -2.9], [-5.4, -1.6]]); }
  }
  // brows: thick, dark and low, with the old scar through the near one
  const up = f === 4 ? -1 : f === 1 ? .8 : f === 2 ? .4 : 0, B = '#6e2f1a'; fb(g, B, [[-8, -9.6 - up], [-3, -10.6 - up], [3.2, -7 + up], [6.4, -2.6 + up], [3, -4.2 + up], [-2.6, -7.4], [-7.4, -7.4 - up]]); fb(g, B, [[8.6, -2.6 + up], [10.6, -6.4 + up], [14, -9.4 - up], [16.8, -9 - up], [14.4, -6.8], [11.4, -3.8 + up]]); ln(g, l, 1.5, -3.9, -10.8, -2.6, -5.6); ln(g, '#e79a86', 1, -2.2, 4.8, -1, 8.4); ln(g, d, 1.1, 7, -5.6 + up, 7.4, -2.4 + up);
  if (D > 1) { ln(g, '#a83a4c', 1.4, -6, 9, -2.6, 11.6); RB(g, '#fff6ea', -6.4, 5.4, 6, 2.6); }
  hatTop(g, ['#ffffff', '#cfd4de']);
}
const CREWV = [{ s: ['#e2a878', '#bd7f52', '#80512f'], h: '#1d1512', b: 1 }, { s: ['#f8cfa8', '#e0a47c', '#a56c4c'], h: '#a8622c', b: 2 }, { s: ['#a8714a', '#7d4d30', '#52301d'], h: '#17100e', b: 0 }, { s: ['#f3c49c', '#d59a70', '#96633f'], h: '#8d8f96', b: 3 }];
function headCrew(g, f, n) { // four made-up faces: beard, moustache, clean shaven, grey stubble
  const V = CREWV[n], [l, m, d] = V.s; hardHat(g, n % 2 ? ['#3b4258', '#23283a'] : ['#2f7a5c', '#1b4c3a']);
  const face = [[-16, -16], [-17, 4], [-13.6, 17], [-4, 25.6], [8, 26], [16.4, 18], [18.6, 4], [17.2, -14], [0, -20]]; ob(g, face, 2.4); fb(g, d, face); fb(g, m, [[-11, -16], [-12, 3], [-9, 15], [-1, 23.6], [8, 24.4], [15, 17], [17.6, 4], [16.4, -14], [3, -20]]); fb(g, l, [[-5, -8], [-5.4, 5], [1, 10], [7, 6], [10, -8]]); fb(g, V.h, [[-16, -16], [-16.6, 2], [-12, 0], [-10, -14]]);
  if (V.b === 1) { fb(g, V.h, [[-14.6, 4], [-12, 18], [-3, 26], [8, 26.4], [16, 18], [18, 6], [13, 11], [2, 9.6], [-8, 12]]); } if (V.b === 3) { g.globalAlpha *= .5; fb(g, V.h, [[-14, 8], [-11, 18], [-3, 25], [8, 25], [15, 17], [17, 9], [8, 13], [-6, 13]]); g.globalAlpha /= .5; } if (V.b === 2) fb(g, V.h, [[-1, 12.6], [7, 9.6], [15.6, 12], [14, 15.4], [7, 13.4], [1, 15.6]]);
  if (f === 1) { el(g, INK, 7, 17.4, 6, 4.4); fb(g, '#ffffff', [[2, 14.6], [3, 16.8], [11, 16.8], [12, 14.6]]); } else ln(g, INK, 2.2, 1.6, 17.4, 7, 18.2, 12.6, 16.4); el(g, d, 10.6, 8, 3.6, 2); el(g, m, 10.4, 6.6, 3, 2.2);
  const s = [[-10, -5.6], [-4, -7], [8, -6.4], [18, -6.8], [18.8, -2], [15.6, 3.4], [10, 2.6], [8, -1.4], [5, 3.4], [-3, 4], [-7, .4]]; ob(g, s, 1.8); fb(g, '#15161d', s); ln(g, '#58627c', 1.8, -4, -3.8, 1.6, -4.2); ln(g, '#8c98b4', 1.4, 11, -4, 14.6, -4.2); ln(g, V.h, 2.8, -4.6, -9.4, 5, -9); ln(g, V.h, 2.6, 10.6, -9, 17, -9.8);
  hatTop(g, n % 2 ? ['#d8c49a', '#a8925f'] : ['#ffffff', '#cfd4de']);
}
Object.assign(ITEMS, {
  notice: { l: 'DEFECT NOTICE!', s: 'clack', c: ['#ffffff', '#d92a2a', '#d5dbe8'], d(g) { noticeArt(g, 0); } },
  finebook: { l: 'ON THE SPOT FINE!', s: 'clack', c: ['#ffe14a', '#ffffff', '#d92a2a'], d(g) { noticeArt(g, 1); } },
  tagout: { l: 'TAGGED OUT!', s: 'clang', c: ['#d92a2a', '#ffffff', '#ffd23f'], d(g) { fb(g, INK, [[-4, -3], [8, -16], [52, -16], [52, 16], [8, 16]]); fb(g, '#d92a2a', [[0, 0], [9, -13], [49, -13], [49, 13], [9, 13]]); el(g, INK, 9, 0, 4, 4); el(g, '#ffffff', 9, 0, 2, 2); RB(g, '#ffffff', 17, -9, 28, 18); RB(g, INK, 20, -6, 22, 4); RB(g, '#d92a2a', 20, 1, 16, 3); } },
  hotstick: { l: 'VOLT STICK!', s: 'zap', c: ['#ffd23f', '#58c8ff', '#ffffff'], d(g) { ln(g, INK, 11, -22, 0, 66, 0); ln(g, '#f7b718', 6.4, -22, 0, 60, 0); ln(g, '#ffe58a', 2, -20, -1.6, 58, -1.6); for (const x of [-10, 14, 38]) RB(g, INK, x, -5, 4, 10); RB(g, INK, 58, -8, 15, 16); RB(g, '#d92a2a', 60, -6, 10, 12); el(g, '#dff6ff', 76, 0, 4.6, 4.6); } },
  smartmeter: { l: 'METER READING!', s: 'beeps', c: ['#e8ecf4', '#3ddc84', '#58c8ff'], d(g) { RB(g, INK, 0, -23, 40, 46); RB(g, '#aab4c6', 2, -21, 36, 42); RB(g, '#e8ecf4', 2, -21, 36, 7); RB(g, INK, 6, -12, 28, 14); RB(g, '#bfe8b0', 8, -10, 24, 10); for (const x of [11, 17, 23]) RB(g, INK, x, -8, 3.6, 6); el(g, '#ff3b2e', 11, 11, 3, 3); el(g, '#3ddc84', 21, 11, 3, 3); RB(g, INK, 28, 8, 6, 7); } }
});
function noticeArt(g, k) { // paperwork nobody wants: 0 a defect notice, 1 a fine
  RB(g, INK, 0, -21, 48, 42); RB(g, k ? '#ffe14a' : '#ffffff', 2, -19, 44, 38); RB(g, '#d92a2a', 2, -19, 44, 12); g.fillStyle = '#ffffff'; g.font = '900 10px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(k ? 'FINE' : 'DEFECT', 24, -12.6);
  if (k) { g.fillStyle = INK; g.font = '900 17px Impact, "Arial Black", sans-serif'; g.fillText('$$$', 24, 6); } else { for (let i = 0; i < 3; i++) RB(g, '#8a94a8', 7, -3 + i * 6, 24 - i * 5, 2.6); ln(g, '#d92a2a', 3.4, 32, 4, 42, 14); ln(g, '#d92a2a', 3.4, 42, 4, 32, 14); }
}
function fenceArt(g) { // a crowd barrier with a danger board, feet on 0
  for (const x of [-34, 34]) { RB(g, INK, x - 5, -92, 10, 92); RB(g, '#aab4c6', x - 3, -90, 6, 88); RB(g, INK, x - 16, -8, 32, 9); RB(g, '#5f6779', x - 14, -6, 28, 5); }
  RB(g, INK, -44, -92, 88, 26); g.save(); g.beginPath(); g.rect(-41, -89, 82, 20); g.clip(); RB(g, '#ffffff', -41, -89, 82, 20); for (let i = -3; i < 5; i++) fb(g, '#d92a2a', [[i * 24 - 8, -69], [i * 24 + 4, -69], [i * 24 + 16, -89], [i * 24 + 4, -89]]); g.restore();
  RB(g, INK, -40, -60, 80, 34); RB(g, '#ffd23f', -37, -57, 74, 28); fb(g, INK, [[-24, -54], [-13, -34], [-35, -34]]); fb(g, '#ffd23f', [[-23, -49], [-26, -42], [-23.6, -42], [-25.6, -36], [-20, -44], [-22.6, -44]]); g.fillStyle = INK; g.font = '900 13px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('KEEP OUT', 12, -42);
}
function lockArt(g) { // a safety padlock the size of a letterbox, held by the shackle at 0,0
  for (const [w, c] of [[17, INK], [11, '#c3cbd6'], [3, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'butt'; g.beginPath(); g.moveTo(-19, 30); g.lineTo(-19, 12); g.arc(0, 12, 19, Math.PI, 0); g.lineTo(19, 30); g.stroke(); }
  RB(g, INK, -37, 24, 74, 58); RB(g, '#a81a1a', -34, 27, 68, 52); RB(g, '#d92a2a', -34, 27, 68, 42); RB(g, '#ff6a5c', -34, 27, 68, 7); RB(g, '#ffffff', -27, 38, 54, 17); g.fillStyle = INK; g.font = '900 12px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LOCKED', 0, 47); el(g, INK, 0, 64, 5, 5); RB(g, INK, -2, 64, 4, 11);
}
POCKET.energex = ['notice', 'finebook', 'tagout', 'smartmeter', 'torch', 'meter', 'clipboard'];
function cupArt(g, full) { fb(g, INK, [[-9, -8], [9, -8], [8, 5], [0, 9], [-8, 5]]); fb(g, '#ffffff', [[-7.5, -7], [7.5, -7], [6.5, 4], [0, 7], [-6.5, 4]]); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(8, -1, 4, -1.4, 1.6); g.stroke(); el(g, INK, 0, -7, 8, 2.8); el(g, full ? '#8a5a34' : '#d5dbe8', 0, -7, 6.8, 2); if (full) el(g, '#ffffff', 0, -7, 2.6, .9); }
function laptopArt(g, busted) {
  const q = (c, p) => { g.beginPath(); p.forEach(a => g.lineTo(a[0], a[1])); g.closePath(); g.fillStyle = c; g.fill(); };
  q(INK, [[-6, -40], [44, -40], [44, -4], [-6, -4]]); q('#a4aec6', [[-4, -38], [42, -38], [42, -5], [-4, -5]]); q('#12351f', [[-1, -35], [39, -35], [39, -8], [-1, -8]]);
  if (busted) { q('#2a7fff', [[-1, -35], [39, -35], [39, -8], [-1, -8]]); for (const [a, b] of [[4, -34], [36, -30], [30, -9], [2, -12]]) ln(g, '#ffffff', 1.4, 18, -21, a, b); } else for (let i = 0; i < 6; i++) ln(g, '#3ddc84', 1.8, 3 + (i % 3) * 3, -31 + i * 4, 18 + (i * 13) % 17, -31 + i * 4);
  q(INK, [[-10, -4], [46, -4], [52, 6], [-6, 6]]); q('#d5dbe8', [[-7, -3], [45, -3], [49, 4], [-4, 4]]); q('#54484a', [[-3, -2], [42, -2], [44, 1.5], [-1, 1.5]]);
}
function drawProp(g, k, wN, wF, pr) {
  if (k === 'conduits') { for (const [w, d] of [[wN, -1], [wF, 1]]) { g.save(); g.translate(w[0] + d * 4, w[1]); g.scale(d, 1); g.rotate(-.1); ITEMS.conduit.d(g); g.restore(); } return; }
  if (k === 'pillows' || k === 'watches') { for (const [w, d] of [[wN, -1], [wF, 1]]) { g.save(); g.translate(w[0] + d * 4, w[1]); g.scale(d, 1); g.rotate(-.12); if (k === 'pillows') pillowArt(g); else { g.scale(1.25, 1.25); watchArt(g); } g.restore(); } return; }
  g.save();
  if (k === 'machine') { g.translate((wN[0] + wF[0]) / 2 + 2, (wN[1] + wF[1]) / 2 + 6); g.rotate(pr); machineArt(g); }
  else if (k === 'laptop' || k === 'busted') { g.translate(wN[0] + 4, wN[1]); g.rotate(pr); laptopArt(g, k === 'busted'); }
  else if (k === 'cup' || k === 'empty') { g.translate(wN[0] + 5, wN[1] - 7); g.rotate(pr); cupArt(g, k === 'cup'); }
  else if (k === 'banh') { g.translate(wN[0] + 8, wN[1] - 2); g.rotate(pr - .5); g.scale(.8, .8); banhArt(g); }
  else if (k === 'banhBat') { g.translate(wN[0], wN[1]); g.rotate(pr); g.scale(1.55, 1.55); g.translate(25, 0); banhArt(g); }
  else if (k === 'banhBig') { g.translate((wN[0] + wF[0]) / 2 + 2, (wN[1] + wF[1]) / 2 - 14); g.rotate(pr); g.scale(2.3, 2.3); banhArt(g); }
  else if (k === 'gun') { g.translate(wN[0] + 3, wN[1] - 3); g.rotate(pr); gunArt(g); }
  else if (k === 'phone') { g.translate(wN[0] + 1, wN[1] - 6); g.rotate(.25); g.fillStyle = INK; g.fillRect(-5, -14, 10, 22); g.fillStyle = '#5f626b'; g.fillRect(-3.6, -12, 7, 18); }
  else if (k === 'vape' || k === 'vapeOn') { g.translate(wN[0] + 6, wN[1] - 6); g.rotate(pr); g.fillStyle = INK; g.fillRect(-4.5, -9, 9, 19); g.fillRect(-2.5, -15, 5, 7); g.fillStyle = '#35c8e8'; g.fillRect(-3, -7.5, 6, 16); g.fillStyle = '#8d9099'; g.fillRect(-1.3, -14, 2.6, 6); if (k === 'vapeOn') { g.fillStyle = '#fff6ea'; g.fillRect(-2, 3, 4, 3); } }
  g.restore();
}

// ---------- limbs: one unbroken shape from root to end, so a bend is a bend and not two tubes and a ring ----------
let WARP = null; // while a torso is being painted: the curve of the back, as a sideways push for each height
const wx = y => WARP ? WARP(y) : 0, wp = p => WARP ? [p[0] + WARP(p[1]), p[1]] : p, WR = (g, x, y, w, h) => g.fillRect(x + wx(y + h / 2), y, w, h);
function lerpK(K, t) { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1]; let u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); u = u * u * (3 - 2 * u); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }
function limb(a, b, c, K, k) { // K: [how far along 0-1-2, radius, push to the front]
  const P = [], A = mix(a, b, 1 - k), C = mix(b, c, k), l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
  for (let i = 0; i <= 32; i++) {
    const t = i / 16; let q, d;
    if (t < 1 - k) { q = mix(a, b, t); d = [b[0] - a[0], b[1] - a[1]]; } else if (t > 1 + k) { q = mix(b, c, t - 1); d = [c[0] - b[0], c[1] - b[1]]; }
    else { const u = (t - 1 + k) / (2 * k), m = mix(A, b, u), n = mix(b, C, u); q = mix(m, n, u); d = [n[0] - m[0], n[1] - m[1]]; }
    const L = Math.hypot(d[0], d[1]) || 1, n = [d[1] / L, -d[0] / L], [r, o] = lerpK(K, t); P.push({ t, x: q[0] + n[0] * o, y: q[1] + n[1] * o, r, n, d: [d[0] / L, d[1] / L], l: t < 1 ? l1 : l2 });
  } return P;
}
function stamp(g, c, L, grow = 0, sc = 1, ox = 0, oy = 0, t0 = 0, t1 = 2) {
  g.beginPath(); for (const p of L) if (p.t >= t0 && p.t <= t1) { const e = sc < .6 ? Math.sin(Math.PI * Math.max(.04, Math.min(.96, (p.t - t0) / (t1 - t0)))) ** .5 : 1, r = Math.max(.2, p.r * sc * e + grow), x = p.x + ox * p.r, y = p.y + oy * p.r; g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.3); }
  g.fillStyle = c; g.fill();
}
const at1 = (L, t) => L[Math.max(0, Math.min(32, Math.round(t * 16)))];
function tone(g, L, c, gl, t0 = 0, t1 = 2) { stamp(g, c[2], L, 0, 1, 0, 0, t0, t1); stamp(g, c[1], L, 0, .8, .17, -.15, t0, t1); if (gl) for (const [a, b, s = .28] of gl) stamp(g, c[0], L, 0, s, .42, -.4, a, b); }
function onLimb(g, L, t, f) { const e = at1(L, t); g.save(); g.translate(e.x, e.y); g.rotate(Math.atan2(e.d[1], e.d[0])); f(e.r, e); g.restore(); }
function part(g, L, t1, extra, c, gl, ink = INK) { // a sleeve or trouser leg from the root to t1, finished with a straight hem
  const e = at1(L, t1), R = e.r + extra, M = L.map(p => p.t > t1 + .35 ? null : { ...p, r: p.r + extra * Math.min(1, p.t / t1) }).filter(Boolean), safe = t1 - (R + 3) / e.l, near = M.filter(p => p.t >= safe - .12), far = M.filter(p => p.t <= safe), box = (w, f) => { g.save(); g.save(); g.translate(e.x, e.y); g.rotate(Math.atan2(e.d[1], e.d[0])); g.beginPath(); g.rect(-R * 3, -R * 2, R * 3 + w, R * 4); g.restore(); g.clip(); f(); g.restore(); };
  if (ink) { stamp(g, ink, far, 1.9); box(1.8, () => stamp(g, ink, near, 1.9)); }
  stamp(g, c[2], far); box(0, () => stamp(g, c[2], near)); stamp(g, c[1], far, 0, .8, .17, -.15); box(-1, () => stamp(g, c[1], near, 0, .8, .17, -.15)); for (const [a, b, s = .28] of gl || []) stamp(g, c[0], M, 0, s, .42, -.4, a, Math.min(b, t1 - .1));
  const n = e.n, d = e.d, q = R * .88; ln(g, c[2], 1.3, e.x + n[0] * q - d[0] * 3, e.y + n[1] * q - d[1] * 3, e.x - n[0] * q - d[0] * 3, e.y - n[1] * q - d[1] * 3); return [e, R];
}
function crease(g, L, c, side, list, w = 1.3) { for (const [t, t2, dp] of list) { const a = at1(L, t), b = at1(L, t2), s = side * a.r; ln(g, c, w, a.x + a.n[0] * s * .9, a.y + a.n[1] * s * .9, (a.x + b.x) / 2 + a.n[0] * s * .35, (a.y + b.y) / 2 + a.n[1] * s * .35, b.x - b.n[0] * s * dp, b.y - b.n[1] * s * dp); } }
// where a point sits on a limb: t along it, o across it (in pixels, front positive)
const spot = (L, t, o) => { const e = at1(L, t); return [e.x + e.n[0] * o, e.y + e.n[1] * o]; };
function fist(g, F, c) { // knuckles to the front, thumb folded over
  const o = [[-F * 1.15, -F * .66], [-F * .2, -F * .98], [F * .72, -F * .9], [F * 1.12, -F * .3], [F * 1.08, F * .5], [F * .5, F * .95], [-F * .4, F * .86], [-F * 1.15, F * .62]]; ob(g, o, 2.2); fb(g, c[2], o);
  fb(g, c[1], [[-F * 1.1, -F * .55], [-F * .2, -F * .9], [F * .7, -F * .82], [F * 1.02, -F * .25], [F * .85, F * .3], [F * .1, F * .5], [-F * 1.1, F * .3]]); fb(g, c[0], [[-F * .3, -F * .78], [F * .6, -F * .78], [F * .85, -F * .35], [F * .2, -F * .3]]);
  for (const y of [-.32, .12, .5]) ln(g, c[2], 1, F * .55, F * y, F * 1.02, F * (y - .03));
  const th = [[-F * .5, F * .1], [F * .2, F * .12], [F * .72, F * .42], [F * .5, F * .72], [-F * .1, F * .62]]; fb(g, c[2], th.map(p => [p[0] + .6, p[1] + 1])); fb(g, c[1], th);
}
// ---------- the figure ----------
// pose: x,h hip; l torso lean; hd head tilt; hf/hn far+near hand (from neck); ff/fn far+near foot (from ground); r whole rotation; tw spin; dy drop
const KEYS = ['x', 'h', 'l', 'hd', 'hfx', 'hfy', 'hnx', 'hny', 'ffx', 'ffy', 'fnx', 'fny', 'r', 'tw', 'dy', 'pr'];
function P(o, b) {
  const q = Object.assign({ x: 0, h: 76, l: .12, hd: 0, hfx: 34, hfy: 18, hnx: 15, hny: 22, ffx: 27, ffy: 0, fnx: -25, fny: 0, r: 0, tw: 0, dy: 0, pr: 0, f: 0, op: 0 }, b);
  for (const k in o) { const v = o[k]; if (Array.isArray(v)) { q[k + 'x'] = v[0]; q[k + 'y'] = v[1]; } else q[k] = v; }
  return q;
}
function lerpPose(a, b, t) { const q = { f: t > .4 ? b.f : a.f, op: t > .4 ? b.op : a.op }; for (const k of KEYS) q[k] = a[k] + (b[k] - a[k]) * t; return q; }

function drawFigure(g, L, p, cloth) {
  const R = L.id === 'ricky', A = L.id === 'allan', J = L.id === 'james', SG = L.id === 'sergie', N = L.id === 'dan' || SG, BK = !!L.bulk, AR = L.id === 'arbess' || BK, TR = L.id === 'trang', VI = L.id === 'vince', SHN = L.id === 'shin', S = L.id === 'song', BU = L.id === 'budhi', K = L.id === 'songkit' || BU, C = L.id === 'clem', EX = L.id === 'energex' || !!L.crew, AM = L.id === 'arbarmy', WC = L.id === 'rickychun', GL = L.glove || L.skin, D = cloth.d || 0;
  g.save(); g.lineJoin = 'round';
  g.translate(0, p.dy);
  const hip = [p.x, -p.h];
  if (p.r) { g.translate(hip[0], hip[1]); g.rotate(p.r); g.translate(-hip[0], -hip[1]); }
  if (p.tw) { let c = Math.cos(p.tw); if (Math.abs(c) < .4) c = c < 0 ? -.4 : .4; g.translate(p.x, 0); g.scale(c, 1); g.translate(-p.x, 0); }
  const s = Math.sin(p.l), c = Math.cos(p.l), at = (x, y) => [hip[0] + x * c - y * s, hip[1] + x * s + y * c];
  const neck = at(0, -L.T), sF = at(BK ? 17 : 11, -L.T + (BK ? 14 : 11)), sN = at(BK ? -21 : R ? -14 : -12, -L.T + (BK ? 14 : 11));
  const [eF, wF] = ik(sF, [neck[0] + p.hfx, neck[1] + p.hfy], L.up, L.fo, 1), IK = ik(sN, [neck[0] + p.hnx, neck[1] + p.hny], L.up, L.fo, 1), RC = cloth && cloth.rch || 0, EL = [sN[0] + L.up * 1.62, sN[1] - 13], eN = RC ? mix(IK[0], EL, RC) : IK[0], wN = RC ? mix(IK[1], [EL[0] + 3, EL[1] - L.fo * 1.34], RC) : IK[1];
  const hF = at(7, 0), hN = at(-8, 0);
  const [kF, aF] = ik(hF, [p.ffx, p.ffy - 9], L.th, L.sh, -1), [kN, aN] = ik(hN, [p.fnx, p.fny - 9], L.th, L.sh, -1);

  if (L.id === 'devil') devilWings(g, at, L, cloth.beat || 0, cloth.grow ?? 1);
  const leg = (h, k, a, fy) => {
    let sx = a[0] - k[0], sy = a[1] - k[1], q = Math.atan2(-sx, sy); if (fy > -14) q *= Math.max(0, Math.min(1, -fy / 14));
    const foot = () => {
      g.save(); g.translate(a[0], a[1]); g.rotate(q);
      if (EX || AM) { const o = [[-10, -14], [-11, 9], [2, 10.5], [20, 10.5], [24, 6], [16, -1], [8, -5], [8, -14]]; ob(g, o, 2.2); fb(g, '#7a4a26', o); fb(g, '#a86c3c', [[-6, -12], [5, -12], [6, -3], [14, 1], [19, 5], [4, 5], [-6, 3]]); ln(g, '#50301a', 3, -9, 9, 21, 9); for (const [x, y] of [[4, -9], [6, -4], [10, -1]]) ln(g, '#ffffff', 1.3, x - 2, y + 1, x + 3, y - 1); }
      else if (J) { // laced hiking boots
        const o = [[-10, -13], [-11, 9], [2, 10.5], [20, 10.5], [24, 6], [16, -1], [8, -5], [8, -13]]; ob(g, o, 2.2); fb(g, '#2f2e33', o); fb(g, '#5f626b', [[-6, -10], [5, -10], [6, -3], [14, 1], [18, 5], [4, 5], [-6, 3]]); ln(g, '#17181c', 3, -9, 9, 21, 9); for (const [x, y] of [[4, -8], [6, -4], [10, -1]]) ln(g, '#d5dbe8', 1.3, x - 2, y + 1, x + 3, y - 1);
      } else if (SG) { // tan lace-up work boots
        const o = [[-10, -14], [-11, 9], [2, 10.5], [20, 10.5], [24, 6], [16, -1], [8, -5], [8, -14]]; ob(g, o, 2.2); fb(g, '#8a5a2c', o); fb(g, '#c08a4c', [[-6, -12], [5, -12], [6, -3], [14, 1], [19, 5], [4, 5], [-6, 3]]); ln(g, '#5a3a1c', 3, -9, 9, 21, 9); for (const [x, y] of [[4, -9], [6, -4], [10, -1]]) ln(g, '#ffffff', 1.3, x - 2, y + 1, x + 3, y - 1);
      } else if (N) { // maroon socks and his fish slides
        const k = [[-7, -15], [-8, 2], [7, 2], [7, -15]]; ob(g, k, 2.2); fb(g, '#51192a', k); fb(g, '#7a2c40', [[-3, -14], [-3, 1], [6, 1], [6, -14]]); ln(g, '#f0d24a', 1.8, -6, -12, 6, -12); ln(g, '#ffffff', 1.2, -6, -9, 6, -9);
        const o = [[-19, -4], [-11, 3], [-8, -2], [4, -5], [17, -2], [25, 4], [21, 10], [2, 11], [-9, 9], [-19, 13], [-15, 5]]; ob(g, o, 2.2); fb(g, '#5c5d3c', o); fb(g, '#8d8f5e', [[-6, 0], [4, -3], [16, 0], [21, 4], [4, 4]]); fb(g, '#c9c79a', [[-7, 6], [6, 6], [20, 7], [4, 9.6]]); el(g, '#ffffff', 16, 1, 2.4, 2.2); el(g, INK, 16.6, 1, 1.2, 1.2); ln(g, INK, 1.4, 24, 5, 17, 6); for (const x of [-2, 3, 8]) ln(g, '#5c5d3c', 1, x, 1, x + 2, 3, x, 5);
      } else if (A || S || C) { const o = [[-9, -4], [-10, 9], [2, 10], [19, 10], [23, 6], [15, 0], [6, -4]]; ob(g, o, 2.2); fb(g, '#d5dbe8', o); fb(g, '#ffffff', [[-7, -2], [-7, 5], [6, 5], [18, 6], [14, 1], [5, -3]]); ln(g, '#54484a', 1.4, 5, 0, 9, 3); ln(g, '#a4aec6', 2, -8, 8.4, 20, 8.4); }
      else if (R) { // grey marl no-show socks, bare ankles
        const o = [[-8, -1], [-9, 8], [0, 10], [16, 10], [21, 6], [14, 0], [5, -4]]; ob(g, o, 2.2); fb(g, L.skin[1], o);
        fb(g, '#3b3d45', [[-9, 0], [-9, 9], [0, 10], [17, 10], [21, 6], [14, 1], [7, 5], [-2, 5]]); fb(g, '#5f626b', [[-6, 5], [4, 8], [17, 7], [14, 2.5], [7, 6]]);
        for (let i = 0; i < 5; i++) ln(g, i % 2 ? '#8d9099' : '#3b3d45', 1, -5 + i * 4.6, 7.5 - (i % 2) * 1.5, -2.6 + i * 4.6, 7 - (i % 2) * 1.5);
      } else { const o = [[-8, -3], [-9, 9], [2, 9.5], [18, 9.5], [23, 7], [16, 1], [6, -4]]; ob(g, o, 2.2); fb(g, '#1a1518', o); fb(g, '#54484a', [[7, 0], [14, 3], [18, 6], [10, 4]]); }
      g.restore();
    };
    const wear = R || A || N || S || C || BU; // shorts
    const l = limb(h, k, a, wear ? [[0, L.thigh[0] - 1.4, 0], [.42, L.thigh[1] - 2.2, 1], [.9, L.shin[0] * 1.06, .7], [1.02, L.shin[0] * 1.03, 1.2], [1.38, L.shin[1] * .98, -1.8], [2, L.shin[2] * .96, 0]] : [[0, L.thigh[0], 0], [.42, L.thigh[1], 1], [.92, (L.thigh[2] + L.shin[0]) / 2, .8], [1.4, L.shin[1], -1.4], [2, L.shin[2] * .95, 0]], wear ? .18 : .24);
    if (wear) {
      const sk = L.skin; stamp(g, INK, l, 1.9); foot(); tone(g, l, sk, [[1.1, 1.8, .24]]); if (N) foot();
      ln(g, sk[2], 1.3, ...spot(l, 1.06, l[17].r * .78), ...spot(l, 1.14, l[17].r * .7), ...spot(l, 1.16, l[17].r * .2)); // under the kneecap
      part(g, l, .8, 2.4, L.leg, [[.1, .76, .26]]); crease(g, l, L.leg[2], 1, [[.18, .44, -.1]], 1.5); crease(g, l, L.leg[2], -1, [[.5, .74, -.35]], 1.3);
    } else {
      foot(); part(g, l, 1.93, K ? 0 : .9, L.leg, [[.1, .86, .26], [1.08, 1.8, .24]]); crease(g, l, L.leg[2], -1, K ? [[1, 1.02, -.2]] : [[.94, .74, -.35], [1, 1, .1], [1.08, 1.26, -.35]], 1.4); if (!K) crease(g, l, L.leg[2], 1, [[.16, .4, -.15]], 1.4);
      if (EX) { for (const t of [1.44, 1.66]) onLimb(g, l, t, r => { RB(g, '#8f938c', -3, -r - .6, 6, r * 2 + 1.2); RB(g, '#eef0ea', -2.6, -r - .6, 5, r * 1.5); }); onLimb(g, l, .6, r => { RB(g, L.leg[2], -9, -r * .1, 18, r * .92); RB(g, L.leg[1], -7.6, r * .02, 15, r * .7); }); }
      if (J) { onLimb(g, l, .7, r => { RB(g, L.leg[2], -9, -8, 19, 16); RB(g, L.leg[1], -7.6, -6.6, 16.2, 13.2); RB(g, L.leg[0], -7.6, -6.6, 5, 13.2); RB(g, INK, -2.4, -6.6, 1.2, 13.2); }); if (D > 1) ln(g, '#d5dbe8', 1.4, k[0] - 3, k[1], k[0] + 4, k[1] + 2); }
    }
  };
  const shortSl = R || J || N || S || AR || TR || VI, armK = [[0, L.arm[0] * 1.08, .5], [.28, L.arm[0] * 1.04, .5], [.6, L.arm[1] * .97, .7], [1, (L.arm[2] + L.fore[0]) / 2, -.9], [1.32, L.fore[1], .4], [2, L.fore[2] * .93, 0]];
  const arm = (sh, e, w, far, stage) => { // the near arm is inked before the shirt goes on and coloured after the head, so the shoulder grows out of the shirt
    const l = limb(sh, e, w, armK, .26), F = L.fist, sk = L.skin, tp = L.top, E = at1(l, 2), q = Math.atan2(E.d[1], E.d[0]);
    if (stage !== 2) stamp(g, INK, l, 1.9); if (stage === 1) return;
    if (stage === 2) { stamp(g, BK ? sk[2] : tp[2], l, 1.7, 1, 0, 0, .3, 1); stamp(g, INK, l, 1.9, 1, 0, 0, shortSl ? .7 : .95, 2); }
    g.save(); g.translate(E.x + Math.cos(q) * F * .7, E.y + Math.sin(q) * F * .7); g.rotate(q); if (Math.cos(q) < 0) g.scale(1, -1);
    if (p.op) { const fg = [[-.62, 1.5], [-.24, 1.85], [.12, 1.8], [.46, 1.55]]; for (const [a, k] of fg) capInk(g, [F * .3, a * F * .9], [Math.cos(a) * F * k, Math.sin(a) * F * k], [2.7, 2.5, 2.1]); capInk(g, [-F * .2, F * .5], [F * .5, F * 1.35], [2.8, 2.6, 2.2]); const pm = [[-F * 1.1, -F * .62], [F * .2, -F * .95], [F * .9, -F * .6], [F * .95, F * .4], [F * .2, F * .92], [-F * 1.1, F * .6]]; ob(g, pm, 2.2); fb(g, GL[2], pm); fb(g, GL[1], pm.map(z => [z[0] * .92 + .4, z[1] * .84 - .8])); for (const [a, k] of fg) capTone(g, [F * .3, a * F * .9], [Math.cos(a) * F * k, Math.sin(a) * F * k], [2.7, 2.5, 2.1], GL); capTone(g, [-F * .2, F * .5], [F * .5, F * 1.35], [2.8, 2.6, 2.2], GL); }
    else fist(g, F, GL); g.restore();
    const v = (a, b, t, o) => spot(l, b === w ? 1 + t : t, -o), tape = (t, f) => onLimb(g, l, t, f), hem = t => { if (far) return; const e = at1(l, t), r = e.r + 1.6; ln(g, INK, 1.5, e.x + e.n[0] * r, e.y + e.n[1] * r, e.x - e.n[0] * r, e.y - e.n[1] * r); };
    if (BK) { // arms like tree trunks, one ragged strip of sleeve left
      tone(g, l, sk, [[.5, .95, .26], [1.08, 1.7, .28]]);
      ln(g, sk[2], 2, ...v(sh, e, .3, -8), ...v(sh, e, .62, -1), ...v(sh, e, .95, -7)); ln(g, sk[2], 1.6, ...v(e, w, .14, 5), ...v(e, w, .4, -3), ...v(e, w, .7, 3)); ln(g, '#ffcf9a', 1.5, ...v(sh, e, .4, 5), ...v(sh, e, .6, 9), ...v(sh, e, .82, 5));
      const t = [v(sh, e, 0, -19), v(sh, e, .2, -21), v(sh, e, .34, -9), v(sh, e, .16, 0), v(sh, e, .36, 9), v(sh, e, .14, 19), v(sh, e, 0, 16)]; ob(g, t, 2); fb(g, tp[1], t); fb(g, tp[0], t.map(q => mix(q, sh, .32)));
      if (far) { const b = spot(l, 1.9, 0); el(g, INK, b[0], b[1], 11, 11); el(g, '#4c4854', b[0], b[1], 7, 7); } return;
    }
    const long = [[.1, .9, .24], [1.12, 1.7, .24]], el1 = c => { crease(g, l, c, 1, [[.96, .78, -.35], [1, 1, .05], [1.05, 1.22, -.35]], 1.4); };
    if (EX) { tone(g, l, L.leg, long); el1(L.leg[2]); part(g, l, .7, .6, tp, [[.08, .6, .28]], null); tape(.72, r => { RB(g, '#8f938c', -3.6, -r - .6, 7.2, r * 2 + 1.2); RB(g, '#eef0ea', -3, -r - .6, 6, r * 1.5); }); const c = L.crew ? L.glove : ['#d92a2a', '#a83238', '#50301a']; tape(1.8, r => { RB(g, INK, -4.4, -r - 2, 8.8, r * 2 + 4); RB(g, c[2], -3.2, -r - 1, 6.4, r * 2 + 2); RB(g, c[1], -3.2, -r - 1, 6.4, r * 1.6); RB(g, c[0], -1, -r, 3, r * .8); }); }
    else if (C) { // delivery jacket: dark sleeve, bright shoulder, grey reflective band, lettering, elastic cuff, steel watch
      const D3 = [tp[1], '#0e6b3c', tp[2]]; tone(g, l, D3, long); el1(tp[2]); tone(g, l, tp, [[0, .3, .3]], 0, .3);
      tape(.52, r => { RB(g, '#a4aec6', -2.6, -r, 5.2, r * 2); RB(g, '#d5dbe8', -2.6, -r, 5.2, r * .8); }); if (!far) tape(.12, () => { g.rotate(-1.57); RB(g, '#d92a2a', -4.4, -6, 8.8, 6); el(g, '#ffd23f', 0, -3, 1.5, 1.5); });
      tape(1.84, r => { RB(g, tp[2], -3.4, -r - .4, 6.8, r * 2 + .8); RB(g, '#0e6b3c', -2.4, -r - .4, 5.4, r * 1.7); for (const x of [-1.4, 1]) RB(g, tp[1], x, -r, 1, r * 1.5); }); if (far) { const q = spot(l, 1.97, 0); el(g, INK, q[0], q[1], 6.6, 6.6); el(g, '#d5dbe8', q[0], q[1], 5.2, 5.2); el(g, '#565260', q[0], q[1], 3.2, 3.2); }
      { const u = at1(l, 1.3), v = Math.atan2(u.d[1], u.d[0]), fl = cloth.flip ? -1 : 1; g.save(); g.translate(u.x, u.y); g.rotate(v); g.scale(fl, 1); if (Math.cos(v) < -.05) g.rotate(Math.PI); g.font = '900 10.5px "Arial Black",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.fillText('RABB', 0, .6, 23); g.restore(); }
    } else if (BU) { tone(g, l, sk, [[1.2, 1.8, .24]]); part(g, l, 1.3, .8, tp, [[.1, .9, .24]], far ? INK : tp[2]); ln(g, '#f0a060', 2, ...spot(l, 1.22, 7), ...spot(l, 1.22, -7)); el1(tp[2]); }
    else if (SHN) { tone(g, l, tp, long); el1(tp[2]); crease(g, l, tp[2], -1, [[.4, .58, -.3]], 1.3); tape(1.9, r => { RB(g, INK, -2.6, -r - .8, 5.8, r * 2 + 1.6); RB(g, tp[2], -1.6, -r - .4, 3.8, r * 2 + .8); RB(g, tp[1], -1.6, -r, 3.8, r * 1.2); RB(g, '#232a44', -1.6, -r * .2, 3.8, r * .8); }); }
    else if (WC) { tone(g, l, tp, long); el1(tp[2]); crease(g, l, tp[2], -1, [[.4, .58, -.3]], 1.4); tape(1.74, r => { RB(g, INK, -5, -r - 1.6, 11, r * 2 + 3.2); RB(g, '#a4aec6', -3.8, -r - .4, 8.6, r * 2 + .8); RB(g, '#ffffff', -3.8, -r - .4, 8.6, r * 1.5); }); }
    else if (AM) { tone(g, l, tp, long); el1(tp[2]); crease(g, l, tp[2], -1, [[.4, .58, -.3]], 1.3); if (!far) tape(.34, () => { g.rotate(-1.57); RB(g, INK, -8, -6, 16, 11); RB(g, '#1f2f6a', -6.6, -4.6, 13.2, 8.2); RB(g, '#c4302c', -6.6, -4.6, 5.6, 1.4); RB(g, '#ffffff', -6.6, -2.4, 5.6, 1); for (const [x, y] of [[2, -2], [5, 0], [2.6, 2], [-4, 2]]) RB(g, '#ffffff', x, y, 1.3, 1.3); }); tape(1.88, r => { RB(g, INK, -3, -r - .6, 5.6, r * 2 + 1.2); RB(g, tp[2], -2, -r - .4, 4, r * 2 + .8); RB(g, tp[1], -2, -r, 4, r * 1.2); }); }
    else if (A || K) { tone(g, l, tp, long); el1(tp[2]); tape(1.9, r => { RB(g, INK, -3, -r - .6, 5.6, r * 2 + 1.2); RB(g, tp[2], -2, -r - .4, 4, r * 2 + .8); RB(g, tp[1], -2, -r, 4, r * 1.2); }); }
    else if (shortSl) {
      const ts = TR ? .5 : .64; tone(g, l, sk, [[ts + .1, .96, .22], [1.1, 1.8, .26]]); crease(g, l, sk[2], 1, [[1, 1.02, -.3]], 1.3);
      if (J) { // tattoo sleeve on the upper arm trailing onto the forearm, black watch on the far wrist
        const q = (t, o, a, b) => v(a, b, t, o); fb(g, '#3f7f7c', [q(.7, -8, sh, e), q(.78, 0, sh, e), q(.98, -2, sh, e), q(.96, -8, sh, e)]); fb(g, '#4a5668', [q(.72, 2, sh, e), q(.74, 9, sh, e), q(.98, 7, sh, e), q(.94, 1, sh, e)]); fb(g, '#c4524c', [q(.8, -4, sh, e), q(.86, 3, sh, e), q(.96, -1, sh, e)]); el(g, '#d99a3c', ...q(.84, 4, sh, e), 2, 1.6);
        ln(g, '#4a5668', 1.4, ...q(.14, -5, e, w), ...q(.32, 2, e, w), ...q(.5, -4, e, w)); ln(g, '#3f7f7c', 1.3, ...q(.2, 4, e, w), ...q(.42, 0, e, w)); if (far) { const b = spot(l, 1.93, 0); el(g, '#17181c', b[0], b[1], 6.6, 6.6); el(g, '#8d9099', b[0], b[1], 3, 3); }
      }
      part(g, l, ts, TR ? 1 : 1.6, tp, [[.08, ts - .06, .28]], far ? INK : tp[2]); hem(ts); crease(g, l, tp[2], 1, [[.26, .5, -.2]], 1.4);
      if (VI) { for (const [t, T2, a, b] of [[.8, .98, -.1, .45], [1.1, 1.5, .55, -.1], [1.22, 1.62, -.3, -.5]]) { const A = at1(l, t), M = at1(l, (t + T2) / 2), Z = at1(l, T2); ln(g, sk[2], 1.3, A.x + A.n[0] * A.r * a, A.y + A.n[1] * A.r * a, M.x + M.n[0] * M.r * (a + b) * .62, M.y + M.n[1] * M.r * (a + b) * .62, Z.x + Z.n[0] * Z.r * b, Z.y + Z.n[1] * Z.r * b); } stamp(g, sk[0], l, 0, .2, .34, -.5, .84, 1); if (!far) { tape(1.86, r => { RB(g, INK, -3.4, -r - 1.4, 6.8, r * 2 + 2.8); RB(g, '#b98a2c', -2.2, -r - .6, 4.4, r * 2 + 1.2); RB(g, '#ffd23f', -2.2, -r - .4, 2.6, r * 2); }); { const q = spot(l, 1.86, 0); el(g, INK, q[0], q[1], 6.6, 6.6); el(g, '#ffd23f', q[0], q[1], 5.2, 5.2); el(g, '#1b4c3a', q[0], q[1], 3.5, 3.5); el(g, '#fff6c8', q[0] - .8, q[1] - .8, 1, 1); } } } // biceps and forearm, just enough to see he trains
      if (AR) { tape(ts - .06, r => { RB(g, tp[2], -2.6, -r - 1, 1.4, r * 2 + 2); RB(g, tp[0], -1, -r - 1, 3, r * 2 + 2); }); if (far) { const q = spot(l, 1.93, 0); el(g, INK, q[0], q[1], 7, 7); el(g, '#4c4854', q[0], q[1], 4.6, 4.6); el(g, '#a4aec6', q[0], q[1], 2.2, 2.2); } }
      if (S && far) { const b = spot(l, 1.93, 0); el(g, '#1a1518', b[0], b[1], 6.4, 6.4); el(g, '#a4aec6', b[0], b[1], 3.4, 3.4); }
    } else { // suit sleeve, a neat strip of shirt cuff, and the Rolex wrist
      tone(g, l, tp, long); el1(tp[2]); tape(1.9, r => { RB(g, INK, -1.4, -r - .4, 7.4, r * 2 + .8); RB(g, '#a4aec6', 0, -r + .4, 5, r * 2 - .8); RB(g, '#d5dbe8', 0, -r + .4, 5, r * 1.5); RB(g, '#ffffff', 0, -r + 1.4, 5, r * .8); });
      if (far) { const q = spot(l, 2, 0); el(g, '#6b6470', q[0], q[1], 5.4, 5.4); el(g, '#c9c2b0', q[0], q[1], 3.4, 3.4); }
    }
  };

  arm(sF, eF, wF, true);
  leg(hF, kF, aF, p.ffy); leg(hN, kN, aN, p.fny); arm(sN, eN, wN, false, 1);

  // torso, in its own leaning frame
  g.save(); g.translate(hip[0], hip[1]); g.rotate(p.l); const T = L.T, bend = (-4 + 9 * Math.min(1, Math.abs(p.l - .12) / .3)) * (BK ? .4 : 1), sw = ((cloth.sw || 0) - 16 * Math.max(-.2, Math.min(.45, p.l - .12))) * (R || S || N || J ? 2.4 : 1); WARP = y => bend * Math.sin(Math.PI * Math.max(0, Math.min(1, -y / T)));
  if (BK) { // the polo did not survive
    const o = [[-31, -T + 4], [-12, -T - 7], [12, -T - 7], [28, -T + 5], [35, -T + 20], [28, -30], [23, -8], [22, 7], [2, 10], [-20, 7], [-23, -8], [-30, -30], [-37, -T + 20]];
    ob(g, o, 2.6); fb(g, L.skin[2], o); fb(g, L.skin[1], [[-22, -T + 4], [4, -T - 5], [26, -T + 6], [33, -T + 21], [26, -30], [20, -8], [18, 5], [0, 7], [-14, 3], [-16, -12], [-22, -34]]);
    for (const x of [-9, 14]) { el(g, L.skin[2], x + 1, -T + 24, 13, 10); el(g, L.skin[1], x, -T + 22, 12.4, 9); el(g, L.skin[0], x + 2, -T + 19, 7.6, 4.6); } ln(g, L.skin[2], 2, 3, -T + 12, 4, -T + 32, 4, -4);
    for (let i = 0; i < 3; i++) for (const x of [-4, 11]) { el(g, L.skin[2], x + .6, -25 + i * 9.6, 6.8, 4.6); el(g, L.skin[0], x, -26 + i * 9.6, 5.4, 3.2); }
    const rag = [[-30, -T + 4], [-18, -T - 4], [-6, -T - 5], [-10, -T + 12], [-16, -T + 26], [-12, -26], [-20, -18], [-15, -4], [-22, 6], [-24, -10], [-29, -30], [-35, -T + 20]]; ob(g, rag, 2); fb(g, L.top[2], rag); fb(g, L.top[0], [[-24, -T + 4], [-14, -T - 1], [-14, -T + 12], [-22, -T + 26], [-19, -30], [-25, -34]]);
    const r2 = [[16, -T - 3], [27, -T + 5], [34, -T + 19], [29, -34], [24, -20], [27, -T + 20], [20, -T + 8]]; ob(g, r2, 2); fb(g, L.top[1], r2);
    ln(g, INK, 7, -20, 6, 0, 9, 21, 6); ln(g, L.leg[2], 4.6, -20, 6, 0, 9, 21, 6); el(g, '#a4aec6', 4, 8, 3, 2.6);
  } else if (WC) { // the gown: high collar, a slanting row of knots, skirts that follow his legs
    const inv = q => { const x = q[0] - hip[0], y = q[1] - hip[1], c_ = Math.cos(-p.l), s_ = Math.sin(-p.l); return [x * c_ - y * s_, x * s_ + y * c_]; }, kf = inv(kF), kn = inv(kN), af = inv(mix(kF, aF, .72)), an = inv(mix(kN, aN, .72));
    { const x0 = Math.min(kf[0], kn[0]) - 14, x1 = Math.max(kf[0], kn[0]) + 15, F_ = af[0] > an[0] ? af : an, N_ = af[0] > an[0] ? an : af, sway = sw * .25, hemy = Math.max(af[1], an[1]), u = [[-20, -12], [0, -16], [21, -12], [Math.max(23, x1 * .72), 18], [x1, Math.min(kf[1], kn[1]) + 8], [F_[0] + 19 + sway, F_[1] + 3], [(F_[0] + N_[0]) / 2 + 4, Math.max(hemy - 2, (F_[1] + N_[1]) / 2 + 5)], [N_[0] - 17 + sway, N_[1] + 3], [x0, Math.max(kf[1], kn[1])], [-23, 16]]; ob(g, u, 2.6); fb(g, L.top[2], u); fb(g, L.top[1], [[-10, -12], [4, -15], [19, -11], [Math.max(20, x1 * .7), 18], [x1 - 4, Math.min(kf[1], kn[1]) + 8], [F_[0] + 14 + sway, F_[1]], [(F_[0] + N_[0]) / 2 + 6, (F_[1] + N_[1]) / 2 + 1], [N_[0] + 1 + sway, N_[1] - 1], [x0 + 15, Math.max(kf[1], kn[1])], [-13, 14]]); ln(g, L.top[0], 2.6, 13, -2, (x1 + 12) * .5, kf[1] * .7, F_[0] + 8 + sway, F_[1] - 6); ln(g, L.top[2], 2, -4, 0, (x0 + x1) * .5 - 8, kn[1], N_[0] + 10, N_[1] - 4); ln(g, L.top[2], 1.8, 5, 2, (x0 + x1) * .5 + 5, kn[1] * .9, F_[0] - 4, F_[1] - 4); ln(g, INK, 2, (x0 + x1) * .5, kf[1] + 6, (F_[0] + N_[0]) / 2 + 2, (F_[1] + N_[1]) / 2 - 8, (F_[0] + N_[0]) / 2 + 4, (F_[1] + N_[1]) / 2 + 2); }
    const o = [[-20, -T + 2], [-8, -T - 5], [8, -T - 5], [18, -T + 3], [24, -T + 15], [23, -26], [24, -8], [21, 3], [0, 5], [-21, 3], [-23, -10], [-21, -28], [-25, -T + 15]]; ob(g, o, 2.4); fb(g, L.top[2], o); fb(g, L.top[1], [[-13, -T], [7, -T - 4], [17, -T + 4], [22, -T + 15], [20, -26], [21, -8], [18, 2], [0, 4], [-14, 1], [-16, -10], [-13, -28], [-17, -T + 14]]); fb(g, L.top[0], [[6, -T + 5], [16, -T + 7], [19, -T + 16], [17, -30], [8, -32]]);
    ln(g, INK, 1.8, 2, -T + 2, 9, -T + 14, 20, -T + 22); ln(g, '#525d80', 1, 2, -T + 4, 9, -T + 16, 19, -T + 24); for (const [x, y] of [[4, -T + 6], [10, -T + 14.6], [17, -T + 20]]) { ln(g, INK, 4, x - 4, y + 2, x + 4, y - 1); ln(g, '#a4aec6', 2, x - 3.4, y + 1.8, x + 3.4, y - .8); el(g, '#ffffff', x + 3.4, y - .8, 1.5, 1.5); } ln(g, L.top[2], 1.6, 18, -T + 24, 19, -20, 17, 0);
  } else if (AM) { // field shirt: slanted pockets, rank slide on the chest, two name tapes, belt
    const o = [[-19, -T + 2], [-8, -T - 4], [8, -T - 4], [17, -T + 3], [22, -T + 15], [19, -26], [20, -8], [21 + sw * .15, 9], [2, 12], [-20 - sw * .15, 10], [-19, -8], [-17, -26], [-24, -T + 15]]; ob(g, o, 2.4); fb(g, L.top[2], o); fb(g, L.top[1], [[-13, -T - 1], [7, -T - 3], [16, -T + 4], [20, -T + 15], [17, -25], [18, -7], [18, 7], [0, 9], [-13, 7], [-14, -8], [-11, -26], [-17, -T + 14]]); fb(g, L.top[0], [[5, -T + 5], [16, -T + 7], [18, -T + 15], [14, -28], [6, -30]]);
    ln(g, L.top[2], 1.8, 5, -T + 5, 6, 9); for (const x of [-9, 12]) { RB(g, INK, x - 6.8, -T + 19, 13.6, 13); RB(g, L.top[1], x - 5.6, -T + 20.2, 11.2, 10.6); RB(g, L.top[2], x - 5.6, -T + 20.2, 11.2, 3.2); RB(g, INK, x - 6.4, -T + 14.2, 12.8, 4.4); RB(g, '#22301f', x - 5.6, -T + 15, 11.2, 2.8); for (let i = 0; i < 4; i++) RB(g, '#d5d2cc', x - 4.4 + i * 2.4, -T + 15.8, 1.3, 1.3); } RB(g, INK, 1.2, -T + 20, 8, 12.6); RB(g, '#22301f', 2.2, -T + 21, 6, 10.6); for (let i = 0; i < 3; i++) el(g, '#ffd23f', 5.2, -T + 23.2 + i * 3.1, 1.35, 1.2); // three pips: a captain
    RB(g, INK, -19, -7, 39, 8); RB(g, '#6b5232', -18, -6, 37, 6); RB(g, '#99794c', -18, -6, 37, 2); RB(g, INK, 2, -8, 9, 10); RB(g, '#22301f', 3.4, -6.6, 6.2, 7.2); if (D > 1) { ln(g, INK, 1.4, -10, -30, -4, -34); }
  } else if (EX) { // hi-vis work shirt: yellow over grey, two rows of tape, chest pockets, grey collar
    if (!L.crew) {
      const o = [[-17, -T + 2], [-7, -T - 4], [7, -T - 4], [14, -T + 3], [18.6, -T + 11], [24.6, -T + 20], [22, -T + 28], [13.4, -T + 35], [11.6, -14], [15.6, -4], [17.6, 8], [1, 12], [-19, 9], [-20.4, -2], [-13, -14], [-13, -T + 34], [-18, -T + 24], [-20, -T + 12]];
      ob(g, o, 2.4); g.save(); blob(g, o); g.clip(); RB(g, L.top[2], -50, -90, 110, 130); fb(g, L.top[1], [[-11, -T - 8], [40, -T - 8], [40, -T + 24], [20, -T + 27], [11, -T + 35], [9, -14], [9, 0], [-6, 0], [-8, -14], [-8, -T + 34], [-13, -T + 22]]); fb(g, L.top[0], [[8, -T + 9], [17, -T + 10], [22, -T + 17], [18, -T + 22], [9, -T + 20]]);
      ln(g, L.top[2], 2, 2, -T + 25, 12, -T + 31, 22, -T + 25); // the fall of the shirt under the bust
      RB(g, L.leg[2], -50, -7, 110, 50); fb(g, L.leg[1], [[-13, -8], [40, -8], [40, 20], [-12, 20], [-14, 2]]); fb(g, L.leg[0], [[5, -4], [12, -4], [14, 8], [6, 8]]);
      for (const [c, w] of [['#8f938c', 7.4], ['#eef0ea', 5]]) { ln(g, c, w, -24, -T + 34, -2, -T + 40, 20, -T + 34); } RB(g, INK, -50, -11, 110, 6); RB(g, '#7a4a26', -50, -10, 110, 4); RB(g, '#e4b04a', 5, -11, 6, 6); RB(g, '#50301a', 6.6, -9.4, 2.8, 2.8); g.restore();
      fb(g, L.skin[1], [[0, -T - 5], [11, -T - 5], [11, -T + 3], [7.6, -T + 11], [3, -T + 4]]); ln(g, L.top[2], 1.3, 7.6, -T + 11, 11, -T + 22, 8.6, -14); ln(g, L.top[2], 1.2, 10, -T + 15, 15, -T + 13.4, 20, -T + 14.6); { const W0 = WARP, X = 15.6 + wx(-T + 18); WARP = null; crewBadge(g, X, -T + 18.6, 4.4); WARP = W0; }
    } else {
    const k = L.crew ? 3 : 0, o = [[-19 - k, -T + 2], [-8, -T - 4], [8, -T - 4], [17 + k, -T + 3], [21 + k, -T + 15], [18 + k, -27], [19 + k * .7, -8], [21 + k * .5 + sw * .15, 9], [2, 12], [-19 - k * .5 - sw * .15, 10], [-18 - k * .7, -8], [-16 - k, -27], [-23 - k, -T + 15]];
    ob(g, o, 2.4); g.save(); g.beginPath(); o.forEach(p => g.lineTo(...wp(p))); g.closePath(); g.clip(); RB(g, L.top[2], -40, -90, 90, 120); fb(g, L.top[1], [[-13 - k, -T - 6], [40, -T - 6], [40, 20], [-10 - k, 20], [-11 - k, -20], [-16 - k, -T + 12]]); fb(g, L.top[0], [[3, -T + 6], [18, -T + 6], [20, -30], [14, -26], [4, -30]]); RB(g, L.leg[2], -40, -9, 90, 40); RB(g, L.leg[1], -12 - k, -9, 70, 40); RB(g, L.leg[0], 4, -7, 9, 14);
    for (const y of [-T + 25, -15]) { RB(g, '#8f938c', -40, y - 1.2, 90, 9.4); RB(g, '#c9ccc4', -40, y, 90, 7); RB(g, '#eef0ea', -10, y, 60, 7); } g.restore();
    ln(g, L.top[2], 1.3, 6, -T + 6, 7, -9); for (const x of [-10, 11]) { RB(g, L.top[2], x - .8, -T + 13, 12, 11); RB(g, L.top[1], x + .4, -T + 14.4, 9.6, 8.6); RB(g, L.top[0], x + .4, -T + 13.6, 9.6, 3); } RB(g, INK, 13, -T + 8, 2.4, 8); RB(g, '#ffffff', 16.6, -T + 9, 1.6, 6); { const W0 = WARP, X = 17 + wx(-T + 19); WARP = null; crewBadge(g, X, -T + 19.4, 5.6); WARP = W0; }
    if (D > 0) { ln(g, L.leg[2], 3, -9, -30, -3, -34); } if (D > 1) { fb(g, L.leg[2], [[8, -26], [16, -29], [18, -24], [11, -21]]); ln(g, L.leg[2], 2, -12, -4, -5, -6); } if (D > 2) { fb(g, L.leg[2], [[-14, -T + 20], [-6, -T + 17], [-4, -T + 24], [-11, -T + 26]]); }
    }
  } else if (VI) { // linen shirt: button front, chest pocket, soft creases
    const o = [[-22, -T], [-8, -T - 5], [8, -T - 5], [19, -T + 1], [26, -T + 12], [25, -T + 22], [19.6, -24], [18, -10], [20.6 + sw * .4, 11], [3, 9], [-18 + sw * .4, 12], [-16.6, -10], [-17.4, -26], [-25, -T + 22], [-27.6, -T + 12]];
    ob(g, o, 2.4); fb(g, L.top[2], o); fb(g, L.top[1], [[-15, -T + 2], [6, -T - 3], [17, -T + 3], [22, -T + 15], [19, -28], [18, -10], [19, 8], [2, 6.4], [-14, 9], [-14, -12], [-14, -36]]); fb(g, L.top[0], [[10, -T + 7], [17, -T + 7], [20, -T + 17], [17, -26], [16, -4], [11, -2]]); fb(g, L.top[0], [[-11, -T + 9], [-3, -T + 9], [1, -28], [-3, -8], [-10, -12]]);
    ln(g, L.top[2], 1.3, 8, -T + 14, 8.4, -24, 6.6, 7); for (let i = 0; i < 4; i++) el(g, '#ffffff', 6.2, -T + 20 + i * 11, 1.2, 1.2); fb(g, L.top[0], [[10, -T + 12], [19, -T + 11], [22.6, -T + 18], [19, -T + 24], [10.6, -T + 24]]); for (const q of [[-16, -T + 25, -6, -T + 29, 5, -T + 25.6], [10.6, -T + 26, 17, -T + 27.4, 22.6, -T + 23], [-12, -T + 33, -11, -24, -13, -14]]) ln(g, L.top[2], 1.5, ...q); for (const q of [[12, -T + 19, 12, -T + 30, 19, -T + 29, 19.6, -T + 18, 12, -T + 19], [-13, -30, -6, -24, 2, -26], [-12, -14, -4, -9, 4, -12], [18, -20, 13, -14, 10, -15]]) ln(g, L.top[2], 1.2, ...q);
    if (D > 0) { ln(g, L.top[2], 2.6, -6, -20, 3, -25); ln(g, '#8d98ac', 1.8, -2, -14, 5, -17); } const rip = (x, y, w) => { fb(g, L.skin[2], [[x, y], [x + w * .5, y - 3], [x + w, y + 1], [x + w * .6, y + 4], [x + w * .2, y + 3]]); fb(g, L.skin[1], [[x + 2, y + .5], [x + w * .5, y - 1.5], [x + w - 2, y + 1], [x + w * .5, y + 2.6]]); }; if (D > 1) rip(-13, -T + 24, 11); if (D > 2) { rip(-11, -25, 13); }
  } else if (SHN) { // orange spray jacket worn open: navy lining, grey reflective edge, navy chest zip, black tabs, over a cream tee
    const o = [[-24, -T + 1], [-9, -T - 5], [10, -T - 5], [20, -T + 1], [26, -T + 14], [24.6, -28], [26 + sw * .2, -4], [26 + sw * .4, 17], [14 + sw * .3, 20], [0, 15], [-12 + sw * .3, 20], [-24 + sw * .4, 17], [-24, -8], [-22.6, -30], [-28, -T + 14]];
    ob(g, o, 2.4); fb(g, L.top[2], o); fb(g, L.top[1], [[-17, -T + 1], [4, -T - 4], [18, -T + 2], [24, -T + 15], [22.6, -28], [24, -4], [23.6 + sw * .4, 14], [-4, 14], [-16 + sw * .3, 16], [-17.4, -12], [-16, -36]]); fb(g, L.top[0], [[-14, -T + 9], [-8, -T + 7], [-9, -28], [-10, -6], [-14, -12]]);
    const nv = [[0, -T + 2], [16, -T + 2], [19, -T + 20], [20, -24], [20, 2], [21 + sw * .3, 15], [1 + sw * .2, 15], [0, -6], [-1, -30]], te = [[3, -T + 1], [13, -T + 1], [15.6, -T + 20], [16, -22], [16, 4], [4, 5], [3.4, -20]]; fb(g, INK, nv); fb(g, '#232a44', nv.map(q => [q[0] * .96 + .4, q[1]])); RB(g, INK, 3, -4, 14, 9); fb(g, L.leg[1], [[3, -4], [17, -4], [17.4, 9], [3, 9]]);
    fb(g, '#c9ae76', te); fb(g, '#f3e0ac', [[6, -T + 1], [13, -T + 1], [15, -T + 20], [15.4, -22], [15, 2], [7, 3], [6, -20]]); fb(g, '#fff0c8', [[9, -T + 12], [14, -T + 12], [14.6, -30], [10, -28]]); for (const q of [[6, -24, 10, -19, 15, -21], [5, -12, 9, -8, 15, -11]]) ln(g, '#c9ae76', 1.3, ...q);
    for (const [c, w] of [[INK, 5], ['#8d94a4', 3.6]]) ln(g, c, w, 18.4, -T + 12, 19.6, -24, 20 + sw * .3, 13); ln(g, '#d5dbe8', 1.4, 18.8, -T + 14, 20, -24, 20.4 + sw * .3, 11); ln(g, INK, 1.3, 0, -T + 6, -.6, -26, .6 + sw * .2, 14);
    for (const [c, w] of [[INK, 5], ['#232a44', 3.4]]) ln(g, c, w, -7, -T + 20, -5, -T + 33); for (const [x, y] of [[-3, -T + 9], [-1.6, -20], [-1, 4]]) RB(g, INK, x - 3, y, 6.4, 3.6); ln(g, INK, 1.2, -1, -T + 8, 2, -T + 18, 1, -T + 27); el(g, INK, 1, -T + 28, 1.3, 1.9); ln(g, L.top[2], 1.4, -18, -14, -8, -9, -3, -11); ln(g, L.top[2], 1.4, -14, 2, -6, 3);
    if (D > 0) { ln(g, '#6b6470', 2.6, -14, -24, -7, -28); ln(g, '#8d8474', 1.8, 7, -16, 12, -19); } const rip = (x, y, w, A, B) => { fb(g, A, [[x, y], [x + w * .5, y - 3], [x + w, y + 1], [x + w * .6, y + 4], [x + w * .2, y + 3]]); fb(g, B, [[x + 2, y + .5], [x + w * .5, y - 1.5], [x + w - 2, y + 1], [x + w * .5, y + 2.6]]); }; if (D > 1) rip(-17, -T + 26, 12, INK, '#232a44'); if (D > 2) { rip(-16, -22, 13, INK, '#232a44'); rip(-12, 4, 10, INK, '#232a44'); }
  } else if (AR) { // white textured knit polo with a short zip and ribbed hem
    const o = [[-22, -T + 1], [-8, -T - 4], [8, -T - 4], [19, -T + 2], [25, -T + 14], [23, -28], [22, -10], [23 + sw * .15, 8], [2, 11], [-20 - sw * .15, 9], [-21, -10], [-21, -30], [-27, -T + 14]];
    ob(g, o, 2.4); fb(g, L.top[2], o); fb(g, L.top[1], [[-15, -T + 2], [6, -T - 3], [18, -T + 3], [23, -T + 15], [21, -28], [20, -10], [20, 5], [0, 8], [-13, 4], [-15, -14], [-15, -38]]); fb(g, L.top[0], [[2, -T + 6], [16, -T + 6], [20, -T + 18], [18, -24], [16, -6], [4, -4], [2, -28]]); fb(g, L.top[0], [[-13, -T + 8], [-6, -T + 6], [-4, -28], [-8, -8], [-13, -14]]);
    for (const [x, X] of [[-9, -10], [0, 0], [13, 12]]) ln(g, L.top[2], 1, x, -T + 8, x + .6, -28, X, 2); for (const x of [-14, 4, 16]) for (let i = 0; i < 6; i++) ln(g, '#d5d2cc', 1, x - 2.4, -T + 15 + i * 7, x, -T + 12.6 + i * 7, x + 2.6, -T + 15 + i * 7);
    ln(g, L.top[2], 1.3, 8, -T, 9, -T + 16); ln(g, '#4c4854', 1.4, 8.6, -T + 2, 9, -T + 15); el(g, '#8d9099', 9, -T + 16, 1.3, 1.8); for (const [c, w] of [[L.top[2], 6.5], [L.top[1], 4.4]]) ln(g, c, w, -19, 5, 0, 8.4, 21, 4.6); for (let i = 0; i < 9; i++) ln(g, L.top[2], .9, -17 + i * 4.4, 4.4 + Math.sin(i * .4) * 2, -17 + i * 4.4, 8 + Math.sin(i * .4) * 2);
    const rip = (x, y, w) => { fb(g, L.skin[2], [[x, y], [x + w * .5, y - 3], [x + w, y + 1], [x + w * .6, y + 4], [x + w * .2, y + 3]]); fb(g, L.skin[1], [[x + 2, y + .5], [x + w * .5, y - 1.5], [x + w - 2, y + 1], [x + w * .5, y + 2.6]]); };
    if (D > 0) { ln(g, '#8d9099', 2.6, -4, -20, 3, -24); ln(g, '#8d9099', 1.8, -2, -15, 4, -17); } if (D > 1) rip(8, -T + 28, 12); if (D > 2) { rip(-10, -26, 14); rip(8, -9, 10); }
  } else if (C) { // open zip jacket over a navy tee
    const o = [[-24, -T + 1], [-9, -T - 6], [10, -T - 6], [20, -T + 1], [26, -T + 14], [25, -28], [27 + sw * .2, -6], [26 + sw * .3, 9], [3, 12], [-24 - sw * .2, 11], [-25, -8], [-23, -30], [-28, -T + 14]];
    ob(g, o, 2.4); fb(g, L.top[2], o); fb(g, '#0e6b3c', [[-16, -T + 1], [4, -T - 4], [18, -T + 2], [24, -T + 15], [23, -28], [24, -6], [23, 6], [0, 9], [-16, 6], [-17, -14], [-16, -38]]);
    fb(g, L.top[1], [[-20, -T + 2], [-6, -T - 4], [4, -T + 4], [6, -T + 24], [-8, -T + 27], [-24, -T + 22]]); fb(g, L.top[0], [[-15, -T + 3], [-6, -T - 1], [2, -T + 6], [2, -T + 18], [-12, -T + 20]]); ln(g, '#a4aec6', 3.6, -21, -T + 26, -8, -T + 30, 7, -T + 27); ln(g, '#d5dbe8', 1.4, -20, -T + 25.4, -8, -T + 29, 6, -T + 26);
    fb(g, '#1b1f42', [[7, -T - 3], [17, -T - 1], [20, -T + 14], [20, -30], [21, 4], [10, 6], [7, -20], [5, -T + 14]]); fb(g, '#2c3260', [[10, -T + 2], [16, -T + 2], [18, -T + 14], [18, -32], [17, -14], [11, -16], [9, -T + 16]]);
    ln(g, INK, 2.6, 6, -T - 2, 5, -T + 22, 9, 8); ln(g, '#8d9099', 1.2, 6.4, -T, 5.4, -T + 22, 9.4, 7); fb(g, L.top[1], [[19, -T + 1], [24, -T + 14], [23.4, -30], [25, 5], [21, 6], [20.6, -28], [21, -T + 14]]);
    for (const [c, w] of [[L.top[2], 7], [L.top[1], 4]]) ln(g, c, w, -21, 7, -6, 10, 7, 8); for (let i = 0; i < 6; i++) ln(g, L.top[2], 1.2, -20 + i * 4.8, 5, -19 + i * 4.8, 11); ln(g, L.top[2], 1.3, -16, -22, -8, -16, 2, -19); ln(g, L.top[1], 1.3, -13, -10, -8, -4, 2, -7);
    if (D > 0) { ln(g, '#8d9099', 3, -9, -24, -3, -28); ln(g, '#a4aec6', 1.8, -12, -14, -6, -17); } if (D > 1) { fb(g, '#1b1f42', [[-16, -20], [-9, -24], [-4, -19], [-10, -15]]); ln(g, '#ffffff', 1.6, -14, -19, -8, -21); } if (D > 2) { fb(g, '#1b1f42', [[-20, -T + 32], [-12, -T + 30], [-10, -T + 38], [-18, -T + 39]]); fb(g, L.skin[1], [[12, -26], [18, -29], [18, -20], [14, -18]]); }
  } else if (TR) { // white scoop-neck tee tucked into high-waisted jeans
    const o = [[-17, -T + 2], [-7, -T - 3], [7, -T - 3], [14, -T + 3], [18, -T + 14], [16, -30], [13, -17], [15, 2], [1, 5], [-14, 3], [-14, -16], [-16, -30], [-20, -T + 14]];
    ob(g, o, 2.4); fb(g, L.top[2], o); fb(g, L.top[1], [[-11, -T + 2], [5, -T - 2], [13, -T + 4], [16, -T + 15], [14, -30], [11, -17], [12, 0], [0, 2], [-9, 0], [-10, -16], [-11, -34]]); fb(g, L.top[0], [[2, -T + 9], [12, -T + 9], [13, -28], [8, -18], [2, -26]]); fb(g, L.skin[1], [[-3, -T - 4], [10, -T - 4], [9, -T + 7], [4, -T + 12], [-1, -T + 7]]); ln(g, L.top[2], 1.2, -8, -16, 0, -13, 9, -15); ln(g, L.leg[2], 6, -14, 2, 0, 5, 14, 1.6); ln(g, L.leg[1], 3.6, -14, 2, 0, 5, 14, 1.6); el(g, '#d5dbe8', 4, 4.4, 1.4, 1.4);
  } else if (S) { // loose green tee
    const o = [[-22, -T + 1], [-8, -T - 4], [8, -T - 4], [18, -T + 2], [24, -T + 14], [23, -28], [24, -10], [24 + sw * .2, 10], [2, 13], [-21 - sw * .2, 11], [-22, -10], [-21, -30], [-26, -T + 14]];
    ob(g, o, 2.4); fb(g, L.top[2], o); fb(g, L.top[1], [[-15, -T + 2], [6, -T - 3], [17, -T + 3], [22, -T + 15], [21, -28], [21, -10], [20, 7], [0, 10], [-13, 6], [-15, -14], [-14, -38]]); fb(g, L.top[0], [[4, -T + 8], [16, -T + 8], [19, -T + 18], [10, -T + 23], [2, -T + 17]]); fb(g, L.top[0], [[10, -24], [19, -22], [18, -4], [12, -6]]);
    ln(g, L.top[2], 1.5, -11, -T + 26, 3, -T + 30, 17, -T + 25); ln(g, L.top[2], 1.3, -15, -8, -5, -2, 6, -5); ln(g, L.top[2], 1.3, 20, -6, 12, 1, 4, 2); ln(g, L.top[0], 1.1, -7, -34, -9, -20, -5, -12);
    const rip = (x, y, w) => { fb(g, L.skin[2], [[x, y], [x + w * .5, y - 3], [x + w, y + 1], [x + w * .6, y + 4], [x + w * .2, y + 3]]); fb(g, L.skin[1], [[x + 2, y + .5], [x + w * .5, y - 1.5], [x + w - 2, y + 1], [x + w * .5, y + 2.6]]); };
    if (D > 0) { ln(g, L.top[2], 3, 0, -20, 7, -24); ln(g, L.top[2], 2, 2, -15, 8, -17); } if (D > 1) rip(8, -T + 27, 12); if (D > 2) { rip(-9, -26, 14); rip(9, -8, 11); }
  } else if (K) { // black cycling jersey with a zip and reflective piping
    const o = [[-19, -T + 2], [-8, -T - 4], [8, -T - 4], [17, -T + 3], [21, -T + 15], [19, -28], [18, -8], [19, 6], [2, 9], [-17, 7], [-18, -10], [-17, -30], [-23, -T + 14]]; ob(g, o, 2.4); fb(g, L.top[2], o); fb(g, L.top[1], [[-13, -T + 2], [6, -T - 3], [16, -T + 4], [19, -T + 16], [17, -28], [16, -8], [16, 4], [0, 6], [-11, 4], [-12, -14], [-12, -36]]); fb(g, L.top[0], [[6, -T + 9], [15, -T + 9], [17, -T + 18], [10, -T + 22]]);
    ln(g, '#8d9099', 1.2, 7, -T, 8, -30, 7, -12); ln(g, '#ff5a3c', 1.8, -11, -T + 22, 2, -T + 27, 17, -T + 21); ln(g, '#d5dbe8', 1, -11, -T + 25, 2, -T + 30, 17, -T + 24); ln(g, '#8d9099', 1.2, -15, 2, 0, 5, 17, 2);
    if (BU) for (const [x, y, k] of [[-4, -30, .9], [9, -20, .75]]) { ln(g, '#f0a060', 2, x, y + 20 * k, x + 1, y); for (const a of [-2.9, -2.3, -1.5, -.8, -.2]) ln(g, a < -1 ? '#ffd6a0' : '#f0a060', 1.7, x + 1, y, x + 1 + Math.cos(a) * 7 * k, y + Math.sin(a) * 6 * k - 1, x + 1 + Math.cos(a) * 11 * k, y + Math.sin(a) * 4 * k + 2); } // palm trees, like his shirt
  } else if (J) { // fitted black tee, sunglasses hooked on the collar
    const o = [[-22, -T + 1], [-8, -T - 4], [8, -T - 4], [19, -T + 2], [25, -T + 14], [23, -28], [21, -10], [21, 6 + sw * .2], [2, 9], [-19, 7 - sw * .2], [-20, -10], [-20, -30], [-27, -T + 14]];
    ob(g, o, 2.4); fb(g, L.top[2], o); fb(g, L.top[1], [[-15, -T + 2], [6, -T - 3], [18, -T + 3], [23, -T + 15], [20, -28], [18, -8], [17, 4], [0, 6], [-13, 2], [-14, -14], [-15, -38]]); fb(g, L.top[0], [[4, -T + 8], [17, -T + 8], [21, -T + 17], [12, -T + 24], [3, -T + 18]]); fb(g, L.top[0], [[-12, -T + 10], [-5, -T + 9], [-4, -T + 20], [-12, -T + 20]]);
    ln(g, L.top[2], 1.6, -10, -T + 26, 4, -T + 30, 19, -T + 25); ln(g, L.top[2], 1.3, 5, -T + 30, 6, -14); ln(g, L.top[2], 1.2, -14, -10, -4, -5, 14, -8);
    ln(g, INK, 5, 5, -T + 6, 6, -T + 17); ln(g, '#5f626b', 3, 5, -T + 8, 6, -T + 16); ln(g, '#d5dbe8', 1.1, 4.4, -T + 9, 4.8, -T + 13);
    const rip = (x, y, w) => { fb(g, L.skin[2], [[x, y], [x + w * .5, y - 3], [x + w, y + 1], [x + w * .6, y + 4], [x + w * .2, y + 3]]); fb(g, L.skin[1], [[x + 2, y + .5], [x + w * .5, y - 1.5], [x + w - 2, y + 1], [x + w * .5, y + 2.6]]); };
    if (D > 0) { ln(g, '#8d9099', 2.6, -2, -20, 5, -24); ln(g, '#8d9099', 1.8, 0, -15, 6, -17); } if (D > 1) rip(8, -T + 28, 12); if (D > 2) { rip(-10, -26, 14); rip(8, -9, 10); }
  } else if (N) { // blue work shirt, open collar, gold chain, pocket pens and a plain bolt patch
    const o = [[-23, -T + 1], [-8, -T - 4], [8, -T - 4], [19, -T + 2], [25, -T + 14], [25, -30], [25, -12], [24 + sw * .2, 11], [8, 14], [-6, 10], [-21 - sw * .2, 13], [-23, -10], [-22, -32], [-27, -T + 14]];
    ob(g, o, 2.4); fb(g, L.top[2], o); fb(g, L.top[1], [[-15, -T + 2], [6, -T - 3], [18, -T + 3], [23, -T + 15], [23, -30], [23, -12], [20, 8], [8, 11], [-12, 7], [-15, -14], [-14, -36]]);
    fb(g, L.skin[1], [[-3, -T - 5], [12, -T - 5], [11, -T + 8], [6, -T + 24], [1, -T + 10]]); fb(g, L.skin[2], [[-3, -T - 4], [2, -T + 8], [6, -T + 22], [0, -T + 12]]); ln(g, '#e8b34a', 1.5, -1, -T + 1, 6, -T + 17, 11, -T + 1); el(g, '#e8b34a', 6, -T + 11.5, 1.7, 1.9);
    fb(g, L.top[0], [[-10, -T - 2], [-2, -T - 1], [6, -T + 23], [2, -T + 20], [-7, -T + 10]]); fb(g, L.top[0], [[14, -T - 2], [18, -T + 5], [12, -T + 16], [7, -T + 23], [11, -T + 8]]); ln(g, L.top[2], 1.3, 6, -T + 24, 7, 11); for (const y of [-25, -13, -1]) el(g, L.top[2], 7.4, y, 1.2, 1.2);
    for (const [x, w] of [[-11, 13], [11, 11]]) { g.fillStyle = L.top[2]; WR(g, x, -31, w, 13); g.fillStyle = L.top[1]; WR(g, x + 1.2, -29.8, w - 2.4, 10.6); g.fillStyle = L.top[0]; WR(g, x + 1, -30.4, w - 2, 3.4); } g.fillStyle = INK; WR(g, 13, -36, 3.4, 8); g.fillStyle = '#3ddc84'; WR(g, 13.6, -35, 2.4, 7); g.fillStyle = '#ffffff'; WR(g, 17.6, -34, 1.8, 6);
    g.fillStyle = '#1f2430'; WR(g, -10, -T + 17, 10, 8); g.beginPath(); [[-4, -T + 17.6], [-7.6, -T + 21.6], [-5.4, -T + 21.6], [-6.6, -T + 24.6], [-2.4, -T + 20.4], [-4.6, -T + 20.4]].forEach(p => g.lineTo(...wp(p))); g.closePath(); g.fillStyle = '#f0d24a'; g.fill();
    ln(g, L.top[2], 1.3, -15, -8, -8, -2); ln(g, L.top[2], 1.3, 22, -9, 15, -4);
    g.save(); g.translate(16.6 + wx(-23), -23); const W0 = WARP; WARP = null; if (cloth.flip) g.scale(-1, 1); RB(g, '#14243f', -6.2, -3, 12.4, 6); g.scale(.68, 1); wordmark(g, 0, .3, 4.3, '#ffffff'); g.restore(); WARP = W0; // name label on the pocket with the pens
    if (D > 0) { ln(g, '#1f2430', 3, -12, -12, -5, -16); ln(g, '#1f2430', 2, -10, -7, -5, -9); } if (D > 1) { fb(g, L.skin[2], [[-20, -T + 30], [-13, -T + 27], [-8, -T + 31], [-14, -T + 34]]); fb(g, L.skin[1], [[-18, -T + 30], [-13, -T + 28.6], [-10, -T + 31], [-14, -T + 32.6]]); } if (D > 2) { fb(g, L.skin[2], [[12, -14], [19, -17], [23, -12], [17, -8]]); fb(g, L.skin[1], [[14, -13.6], [19, -15.4], [21, -12], [17, -9.6]]); }
  } else if (A) { // black pullover hoodie with an IT SUPPORT print
    const o = [[-21, -T + 1], [-8, -T - 4], [8, -T - 4], [18, -T + 3], [23, -T + 15], [21, -24], [23, -6], [21, 9], [2, 11], [-20, 9], [-22, -8], [-20, -28], [-25, -T + 15]];
    ob(g, o, 2.4); fb(g, L.top[2], o); fb(g, L.top[1], [[-14, -T + 2], [6, -T - 3], [17, -T + 4], [21, -T + 15], [19, -24], [21, -6], [18, 6], [0, 8], [-13, 6], [-15, -12], [-13, -36]]);
    fb(g, L.top[0], [[6, -T + 8], [16, -T + 8], [18, -T + 14], [10, -T + 16]]); ln(g, INK, 1.4, -14, 4, 2, 6, 19, 4); fb(g, L.top[2], [[-8, -14], [12, -14], [17, 1], [-13, 1]]); ln(g, L.top[0], 1.2, -8, -13, -12, 0); ln(g, L.top[0], 1.2, 12, -13, 16, 0);
    g.save(); g.translate(wx(-T + 36), 0); if (cloth.flip) { g.translate(4, 0); g.scale(-1, 1); } g.transform(1, 0, -.03, 1, 0, 0); g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = '900 17px Impact, "Arial Black", sans-serif'; g.fillText('IT', 2, -T + 34); g.font = '900 7.4px Impact, "Arial Black", sans-serif'; g.fillText('SUPPORT', 2, -T + 42); g.restore();
  } else if (R) {
    const o = [[-20, -T + 1], [-8, -T - 4], [8, -T - 4], [19, -T + 2], [25, -T + 14], [27, -30], [29, -16], [24, 7 + sw * .2], [2, 10], [-22, 8 - sw * .2], [-25, -14], [-24, -36], [-27, -T + 14]];
    ob(g, o, 2.4); fb(g, L.top[2], o);
    fb(g, L.top[1], [[-14, -T + 2], [6, -T - 3], [18, -T + 3], [24, -T + 15], [25, -30], [27, -16], [21, 5], [0, 6], [-13, 2], [-16, -20], [-14, -38]]);
    fb(g, L.top[0], [[4, -T + 8], [17, -T + 8], [20, -T + 18], [10, -T + 23], [2, -T + 17]]); fb(g, L.top[0], [[14, -26], [23, -24], [23, -14], [15, -15]]);
    ln(g, L.top[2], 1.5, -12, -T + 25, 3, -T + 30, 18, -T + 24); ln(g, L.top[2], 1.3, -16, -14, -6, -8, 8, -9); ln(g, L.top[2], 1.2, 23, -9, 16, -4, 8, -3); ln(g, L.top[0], 1.1, -8, -30, -10, -22, -6, -16);
    const rip = (x, y, w) => { fb(g, L.skin[2], [[x, y], [x + w * .5, y - 3], [x + w, y + 1], [x + w * .6, y + 4], [x + w * .2, y + 3]]); fb(g, L.skin[1], [[x + 2, y + .5], [x + w * .5, y - 1.5], [x + w - 2, y + 1], [x + w * .5, y + 2.6]]); };
    if (D > 0) { ln(g, '#5f626b', 3, 2, -22, 9, -26); ln(g, '#5f626b', 2, 4, -17, 9, -19); } if (D > 1) { rip(8, -T + 26, 13); ln(g, '#8d9099', 2, -9, -12, -2, -15); } if (D > 2) { rip(-6, -25, 15); rip(12, -9, 11); }
  } else {
    const o = [[-20, -T + 3], [-7, -T - 3], [7, -T - 3], [17, -T + 4], [20, -T + 18], [17, -24], [19, -4], [21 + sw * .4, 14], [8 + sw * .6, 17], [-19 + sw, 17], [-20, -2], [-17, -24], [-23, -T + 18]];
    ob(g, o, 2.4); fb(g, L.top[2], o);
    fb(g, L.top[1], [[-13, -T + 3], [6, -T - 2], [16, -T + 5], [19, -T + 18], [15.5, -24], [17, -4], [18 + sw * .4, 12], [6 + sw * .5, 14], [-10 + sw * .7, 13], [-12, -8], [-10, -28], [-15, -T + 18]]);
    // shirt, tie, lapels, button, pocket square
    fb(g, '#d5dbe8', [[-3, -T - 5], [11, -T - 5], [14, -T + 6], [9, -26], [6, -25], [0, -T + 12]]); fb(g, '#ffffff', [[6, -T - 3], [12, -T - 2], [12, -T + 10], [8, -30]]);
    const ty = cloth.tie || [6, -26], lo = D > 2 ? 9 : D > 1 ? 5 : 0; if (D > 1) fb(g, L.skin[1], [[1, -T - 4], [10, -T - 4], [8, -T + 6], [5, -T + 12]]);
    const tie = [[4, -T + 1 + lo], [9, -T + 1 + lo], [9, -T + 7 + lo], [11, -38], [ty[0] + 3.5, ty[1] - 3], [ty[0], ty[1] + 5], [ty[0] - 3.5, ty[1] - 3], [4.5, -40], [4.5, -T + 7 + lo]];
    ob(g, tie, 1.4); fb(g, '#4d1428', tie); ln(g, '#7a2340', 2.4, 7.2, -T + 8 + lo, ty[0] + 1, ty[1]); for (let i = 0; i < 3; i++) ln(g, '#a84560', 1, 6 + i * .3, -T + 13 + lo + i * 5, 9, -T + 11 + lo + i * 5);
    fb(g, L.top[0], [[-7, -T - 1], [-1, -T + 2], [6, -25], [4, -22], [-8, -T + 22], [-5, -T + 17], [-12, -T + 12]]); ln(g, INK, 1.1, -2, -T + 2, 0, -T + 18, 6, -24); ln(g, L.top[2], 1.1, -10, -T + 13, -6, -T + 24, 4, -22);
    fb(g, L.top[0], [[12, -T - 1], [16, -T + 6], [15, -T + 18], [9, -26], [11, -T + 14]]); ln(g, INK, 1.1, 12.5, -T, 13, -T + 14, 8, -25);
    ln(g, INK, 1.1, 7, -24, 9, -6, 12 + sw * .4, 14); el(g, INK, 5.5, -18, 1.3, 1.3); ln(g, L.top[2], 1.4, -10, -4, -2, -5); ln(g, '#d5dbe8', 1.6, 14, -T + 21, 17, -T + 20);
    if (D > 0) { ln(g, '#a4aec6', 2.6, -9, -20, -3, -24); ln(g, '#a4aec6', 1.8, -8, -15, -4, -17); }
    if (D > 1) { fb(g, '#d5dbe8', [[-14, 4], [-6, 1], [1, 5], [-6, 8]]); fb(g, '#ffffff', [[-11, 4], [-6, 2.6], [-2, 5], [-6, 6]]); }
    if (D > 2) { fb(g, '#d5dbe8', [[-13, -T + 27], [-6, -T + 24], [-3, -T + 31], [-9, -T + 34]]); ln(g, '#a4aec6', 2.4, 10, 3, 15, 0); }
  }
  WARP = null; g.restore();

  // neck and head
  const hc = at(R ? 5 : 5, -L.T - (R || WC ? 21 : J || N || S || K || C || EX ? 22.5 : 24));
  if (A) { // hood bunched behind the neck, drawstrings in front
    const hd = [at(-17, -T - 2), at(-15, -T - 13), at(-3, -T - 14), at(12, -T - 8), at(14, -T + 1), at(5, -T + 7), at(-9, -T + 6)]; ob(g, hd, 2.2); fb(g, L.top[1], hd); fb(g, L.top[2], [at(-9, -T - 8), at(9, -T - 7), at(10, -T + 1), at(3, -T + 4), at(-7, -T + 2)]);
    capTone(g, at(2, -T - 3), [hc[0] - 3, hc[1] + 10], [8, 8, 8], L.skin); ln(g, '#ffffff', 1.2, ...at(1, -T + 5), ...at(0, -T + 17)); ln(g, '#ffffff', 1.2, ...at(8, -T + 4), ...at(9, -T + 15));
  } else if (C) { // tall stand-up collar round a thick neck
    capInk(g, at(2, -T + 3), [hc[0] - 2, hc[1] + 12], [12, 12, 12]); capTone(g, at(2, -T + 2), [hc[0] - 2, hc[1] + 12], [12, 12, 12], L.skin); ln(g, '#2c3260', 3, ...at(3, -T + 1), ...at(10, -T + 5), ...at(16, -T + 1)); const b = [at(-15, -T + 3), at(-15, -T - 10), at(-8, -T - 13), at(-1, -T - 6), at(6, -T + 6), at(0, -T + 8)]; ob(g, b, 2.2); fb(g, L.top[1], b); fb(g, L.top[0], [at(-12, -T - 1), at(-11, -T - 8), at(-6, -T - 9), at(-1, -T - 1), at(-3, -T + 4)]); const q = [at(16, -T + 4), at(16, -T - 5), at(20, -T - 5), at(22, -T + 4)]; ob(g, q, 2); fb(g, L.top[1], q);
  } else if (BK) { capInk(g, at(0, -T + 4), [hc[0] - 3, hc[1] + 12], [19, 16, 13]); capTone(g, at(0, -T + 3), [hc[0] - 3, hc[1] + 12], [19, 16, 13], L.skin); for (const x of [-7, 5]) ln(g, L.skin[2], 1.8, ...at(x * 1.5, -T + 3), hc[0] + x - 2, hc[1] + 20);
  } else if (VI) { capInk(g, at(1, -T + 2), [hc[0] - 3, hc[1] + 10], [9.6, 9.6, 9.6]); fb(g, L.skin[1], [at(-6, -T - 2), at(13, -T - 2), at(12, -T + 6), at(8, -T + 17), at(1, -T + 7)]); capTone(g, at(1, -T + 1), [hc[0] - 3, hc[1] + 10], [9.6, 9.6, 9.6], L.skin); const a = [at(-12, -T - 7), at(-4, -T - 4), at(6, -T + 7), at(1, -T + 12), at(-10, -T + 5)], b = [at(15, -T - 6), at(12, -T - 2), at(9.4, -T + 7), at(14, -T + 11), at(18.4, -T + 2)]; for (const q of [b, a]) { ob(g, q, 1.8); fb(g, L.top[1], q); } fb(g, L.top[0], a.map(q => mix(q, a[2], .2)));
  } else if (SHN) { capInk(g, at(1, -T + 2), [hc[0] - 3, hc[1] + 10], [10.4, 10.4, 10.4]); capTone(g, at(1, -T + 1), [hc[0] - 3, hc[1] + 10], [10.4, 10.4, 10.4], L.skin); ln(g, '#c9ae76', 3.4, ...at(-3, -T + 1), ...at(7, -T + 7), ...at(14, -T)); ln(g, '#f3e0ac', 2, ...at(-2, -T + .6), ...at(7, -T + 6), ...at(14, -T - .6)); const a = [at(-15, -T - 9), at(-7, -T - 7), at(1, -T + 5), at(-3, -T + 12), at(-15, -T + 5)], b = [at(17, -T - 7), at(13, -T - 3), at(13, -T + 5), at(17, -T + 10), at(21, -T + 2)]; for (const q of [b, a]) { ob(g, q, 2); fb(g, L.top[1], q); } ln(g, '#232a44', 2.4, ...at(-8, -T - 6), ...at(-3, -T), ...at(0, -T + 5)); fb(g, L.top[0], a.map(q => mix(q, a[4], .35)));
  } else if (AR) { capInk(g, at(1, -T + 2), [hc[0] - 3, hc[1] + 10], [10.6, 10.6, 10.6]); capTone(g, at(1, -T + 1), [hc[0] - 3, hc[1] + 10], [10.6, 10.6, 10.6], L.skin); const a = [at(-13, -T - 6), at(-4, -T - 4), at(6, -T + 4), at(2, -T + 10), at(-9, -T + 6)], b = [at(16, -T - 6), at(11, -T - 2), at(8, -T + 4), at(13, -T + 9), at(19, -T + 2)]; for (const q of [b, a]) { ob(g, q, 1.8); fb(g, L.top[1], q); } fb(g, L.top[0], a.map(q => mix(q, a[2], .18)));
  } else if (WC) { capInk(g, at(1, -T + 2), [hc[0] - 3, hc[1] + 10], [9.6, 9.6, 9.6]); capTone(g, at(1, -T + 1), [hc[0] - 3, hc[1] + 10], [9.6, 9.6, 9.6], L.skin); const q = [at(-11, -T - 8), at(9, -T - 8), at(11, -T + 1), at(0, -T + 3), at(-12, -T)]; ob(g, q, 2); fb(g, L.top[1], q); ln(g, '#ffffff', 2, ...at(-9, -T - 8.4), ...at(8, -T - 8.4)); ln(g, INK, 1.4, ...at(3, -T - 7), ...at(3, -T + 2));
  } else if (AM) { capInk(g, at(1, -T + 2), [hc[0] - 3, hc[1] + 10], [9.4, 9.4, 9.4]); capTone(g, at(1, -T + 1), [hc[0] - 3, hc[1] + 10], [9.4, 9.4, 9.4], L.skin); const a = [at(-13, -T - 6), at(-3, -T - 5), at(6, -T + 5), at(1, -T + 9), at(-10, -T + 5)], b = [at(15, -T - 6), at(11, -T - 3), at(7, -T + 5), at(12, -T + 8), at(18, -T + 1)]; for (const q of [b, a]) { ob(g, q, 1.8); fb(g, L.top[1], q); }
  } else if (EX) { const w = L.crew ? 9.6 : 6.4; capInk(g, at(1, -T + 2), [hc[0] - 3, hc[1] + 10], [w, w, w]); capTone(g, at(1, -T + 1), [hc[0] - 3, hc[1] + 10], [w, w, w], L.skin); const a = L.crew ? [at(-12, -T - 7), at(-3, -T - 5), at(6, -T + 4), at(1, -T + 9), at(-9, -T + 5)] : [at(-10, -T - 6), at(-2, -T - 4), at(6, -T + 8), at(1, -T + 11), at(-8, -T + 4)], b = L.crew ? [at(15, -T - 7), at(11, -T - 3), at(8, -T + 4), at(12, -T + 8), at(18, -T + 1)] : [at(13, -T - 5), at(11, -T - 1), at(9, -T + 7), at(13, -T + 10), at(16.4, -T + 2)]; for (const q of [b, a]) { ob(g, q, 1.8); fb(g, L.leg[1], q); } fb(g, L.leg[0], a.map(q => mix(q, a[2], .3)));
  } else if (TR) { capInk(g, at(1, -T + 2), [hc[0] - 2, hc[1] + 10], [7, 6.6, 6.6]); capTone(g, at(1, -T + 1), [hc[0] - 2, hc[1] + 10], [7, 6.6, 6.6], L.skin);
  } else if (J || N || S || K) { const w = J ? 10.5 : 10; capInk(g, at(1, -T + 2), [hc[0] - 3, hc[1] + 10], [w, w, w]); capTone(g, at(1, -T + 1), [hc[0] - 3, hc[1] + 10], [w, w, w], L.skin); if (!N) ln(g, L.top[0], 2, ...at(-9, -T + 1), ...at(4, -T + 8), ...at(14, -T + 1)); else { fb(g, L.top[0], [at(-12, -T - 6), at(-3, -T - 3), at(2, -T + 6), at(-6, -T + 7)]); fb(g, L.top[0], [at(15, -T - 5), at(11, -T - 2), at(11, -T + 6), at(17, -T + 4)]); }
  } else if (R) { capInk(g, at(1, -T + 2), [hc[0] - 3, hc[1] + 10], [11, 11, 11]); capTone(g, at(1, -T + 1), [hc[0] - 3, hc[1] + 10], [11, 11, 11], L.skin); ln(g, L.top[0], 2, ...at(-9, -T + 1), ...at(3, -T + 8), ...at(14, -T + 1)); }
  else { capInk(g, at(2, -T - 2), [hc[0] - 3, hc[1] + 10], [8, 8, 8]); capTone(g, at(2, -T - 1), [hc[0] - 3, hc[1] + 10], [8, 8, 8], L.skin); fb(g, '#ffffff', [at(-7, -T - 5), at(3, -T), at(6, -T + 3), at(1, -T + 5), at(-6, -T + 1)]); fb(g, '#d5dbe8', [at(12, -T - 5), at(8, -T), at(7, -T + 3), at(11, -T + 4), at(14, -T)]); }
  g.save(); g.translate(hc[0], hc[1]); g.rotate(p.l * .35 + p.hd); g.scale(L.head, L.head); (L.cat ? headCat : HEAD[L.id])(g, p.f, D); g.restore();
  if (cloth.prop) drawProp(g, cloth.prop, wN, wF, p.pr);
  arm(sN, eN, wN, false, 2);
  if (p.f === 6 && L === LOOK.terry) {
    const rr = (g, c, x, y, w, h, q) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, q); g.fill(); }, [A, B, C] = L.top, t = [sF[0] + 5, sF[1] + 11], e = [wN[0] + 2, wN[1] + 9]; ln(g, INK, 21, ...t, ...e); ln(g, C, 17, ...t, ...e); ln(g, B, 11, t[0] + 2, t[1], e[0] + 2, e[1] - 1); ln(g, A, 3, t[0] + 5, t[1] + 4, e[0] + 5, e[1] - 8);
    const m = mix(sN, eN, .6), [l_, m_, d_] = L.skin; g.save(); g.translate(m[0] + 5, m[1] + 1); g.rotate(-.18); rr(g, INK, -2, -9, 15, 18, 5); rr(g, '#eef2fa', 9, -7.4, 5, 15, 2); for (let i = 0; i < 4; i++) { rr(g, INK, -11, -9 + i * 4.3, 20, 6, 3); rr(g, i ? m_ : l_, -9.6, -8 + i * 4.3, 18, 3.9, 2); } g.restore();
  }
  g.restore();
  { const q = p.l * .35 + p.hd, E = (x, y) => [hc[0] + (x * Math.cos(q) - y * Math.sin(q)) * L.head, hc[1] + (x * Math.sin(q) + y * Math.cos(q)) * L.head]; return { wF, wN, aN, aF, hc, e1: E(1.5, 0), e2: E(13, 0) }; }
}

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: false })]; };
const STAGE_W = 960, FLOOR = 322;
const HEAD = { ricky: headRicky, terry: headTerry, allan: headAllan, james: headJames, dan: headDan, song: headSong, songkit: headKit, clem: headClem, devil: headDevil, budhi: headBudhi, sergie: headSergie, trang: headTrang, arbess: headArbess, vince: headVince, shin: headShin, arbrage: headArbRage, arbarmy: headCaptain, rickychun: (g, f, dm) => headRicky(g, f, dm, 1), energex: headEnergex, crew0: (g, f) => headCrew(g, f, 0), crew1: (g, f) => headCrew(g, f, 1), crew2: (g, f) => headCrew(g, f, 2), crew3: (g, f) => headCrew(g, f, 3) };

// ---------- Vince: optometrist, gym, steak. Shin: two phones, haul trucks, always about to board ----------
const lab = (g, s, x, y, z, c = INK) => { g.fillStyle = c; g.font = `900 ${z}px Impact, "Arial Black", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
Object.assign(ITEMS, {
  sunnies: { l: 'SUNNIES!', s: 'clack', c: ['#16181d', '#c9ae76', '#8d98ac'], d(g) { for (const x of [14, 38]) { el(g, INK, x, 0, 13, 11.5); el(g, '#c9ae76', x, 0, 11.4, 10); el(g, '#16181d', x, .6, 9.8, 8.6); fb(g, '#5a6a80', [[x - 7, -4], [x, -6.6], [x - 3, 4]]); } ln(g, INK, 5, 24, -6, 28, -6); ln(g, '#c9ae76', 2.4, 23, -6, 29, -6); ln(g, INK, 5, 50, -3, 60, -9); ln(g, '#c9ae76', 2.2, 50, -3, 59, -8.6); } },
  trial: { l: 'WHICH IS CLEARER?', s: 'clack', c: ['#d5dbe8', '#58c8ff', '#8d9099'], d(g) { for (const x of [14, 40]) { el(g, INK, x, 0, 14, 14); el(g, '#aab4c6', x, 0, 12, 12); el(g, INK, x, 0, 9, 9); el(g, '#bfe4ff', x, 0, 7.6, 7.6); ln(g, '#ffffff', 2, x - 4, 3, x + 2, -4); for (let i = 0; i < 6; i++) { const a = i * 1.05; RB(g, INK, x + Math.cos(a) * 10.6 - .8, Math.sin(a) * 10.6 - .8, 1.6, 1.6); } } RB(g, INK, 24, -4, 6, 6); RB(g, '#aab4c6', 25, -3, 4, 3); ln(g, INK, 4, 2, -8, -6, -12); } },
  eyepaddle: { l: 'COVER ONE EYE!', s: 'hitL', c: [INK, '#ffffff', '#8d9099'], d(g) { ln(g, INK, 11, -6, 0, 32, 0); ln(g, '#5f626b', 6, -5, 0, 32, 0); el(g, INK, 44, 0, 17, 17); el(g, '#33363f', 44, 0, 14.6, 14.6); el(g, '#4c505c', 41, -4, 7, 6); } },
  carkey: { l: 'LAUNCH CONTROL!', s: 'beeps', c: ['#d5dbe8', '#16181d', '#d92a2a'], d(g) { RB(g, INK, 22, -5, 32, 10); RB(g, '#d5dbe8', 24, -3, 28, 6); for (const x of [32, 39, 45]) RB(g, INK, x, 1, 3, 3); const o = [[-6, -12], [20, -14], [27, -6], [27, 6], [20, 14], [-6, 12]]; ob(g, o, 3); fb(g, '#16181d', o); fb(g, '#3a3f4a', [[-4, -10], [19, -12], [24, -6], [-4, -4]]); el(g, '#d5dbe8', 14, 0, 4.6, 4.6); el(g, '#d92a2a', 3, 0, 2.6, 2.6); } },
  giftcard: { l: 'HALF PRICE!', s: 'clack', c: ['#d92a2a', '#ffd23f', '#ffffff'], d(g) { RB(g, INK, 0, -17, 54, 34); RB(g, '#d92a2a', 2, -15, 50, 30); RB(g, '#ffd23f', 2, -15, 50, 9); RB(g, '#ffffff', 2, 9, 50, 3); lab(g, '50% OFF', 27, 2, 11, '#ffffff'); lab(g, 'GIFT CARD', 27, -10, 7); } },
  shaker: { l: 'PROTEIN!', s: 'splash', c: ['#f0d8b8', '#2f8f9a', '#ffffff'], d(g) { g.translate(26, 0); g.rotate(.25); const o = [[-15, -18], [15, -18], [12, 26], [-12, 26]]; ob(g, o, 3); fb(g, '#cfeef2', o); fb(g, '#e8c89c', [[-13.6, -4], [13.6, -4], [11.4, 24], [-11.4, 24]]); RB(g, '#ffffff', -10, -14, 4, 34); for (let i = 0; i < 4; i++) RB(g, '#2f8f9a', 5, -10 + i * 8, 6, 2); RB(g, INK, -18, -29, 36, 13); RB(g, '#2f8f9a', -16, -27, 32, 9); RB(g, '#5fd0d2', -16, -27, 32, 3); RB(g, INK, 2, -38, 13, 11); RB(g, '#2f8f9a', 4, -36, 9, 9); } },
  dumbbell: { l: 'ONE MORE REP!', s: 'clang', c: ['#5f6779', '#d5dbe8', '#16181d'], d(g) { ln(g, INK, 12, -16, 0, 44, 0); ln(g, '#c3cbd6', 7, -14, 0, 44, 0); for (const [x, s] of [[-26, -1], [38, 1]]) { RB(g, INK, x - 2, -19, 24, 38); RB(g, '#3a3f4a', x, -17, 20, 34); RB(g, '#5f6779', x, -17, 20, 10); lab(g, '40', x + 10, 4, 12, '#ffffff'); } } },
  tongs: { l: 'TONGS!', s: 'clang', c: ['#d5dbe8', '#ffffff', '#8d98ac'], d(g) { for (const s of [-1, 1]) { ln(g, INK, 9, -8, 0, 20, s * 11, 50, s * 7); ln(g, '#c3cbd6', 5, -8, 0, 20, s * 11, 50, s * 7); ln(g, '#ffffff', 1.6, 2, s * 3, 20, s * 9.6, 44, s * 6.6); RB(g, INK, 46, s * 7 - 5, 14, 10); RB(g, '#c3cbd6', 48, s * 7 - 3, 10, 6); } } },
  hotsteak: { l: 'MEDIUM RARE!', s: 'steam', c: ['#a8433a', '#5c2a1c', '#ffae2e'], d(g) { sizzle(g, 0); } },
  workphone: { l: 'WORK PHONE!', s: 'beeps', c: ['#16181d', '#58c8ff', '#ff3b2e'], d(g) { g.translate(22, 0); g.rotate(.3); RB(g, INK, -15, -27, 30, 54); RB(g, '#3a3f4a', -13, -25, 26, 50); RB(g, '#0e2f4a', -11, -21, 22, 42); for (let i = 0; i < 4; i++) { RB(g, '#ffffff', -9, -18 + i * 9, 18, 6.4); RB(g, '#58c8ff', -8, -17 + i * 9, 4, 4); } el(g, '#ff3b2e', 11, -22, 7, 7); lab(g, '99', 11, -21.6, 8, '#ffffff'); } },
  laptop2: { l: 'ONE MORE EMAIL!', s: 'type', c: ['#c3cbd6', '#58c8ff', '#ffffff'], d(g) { g.translate(2, 4); g.scale(1.06, 1.06); RB(g, INK, -4, -36, 50, 36); RB(g, '#c3cbd6', -2, -34, 46, 32); RB(g, '#12283f', 1, -31, 40, 26); for (let i = 0; i < 4; i++) RB(g, i ? '#8fb4dc' : '#ffffff', 4, -28 + i * 5.6, 30 - i * 5, 3); fb(g, INK, [[-8, -2], [48, -2], [56, 9], [-4, 9]]); fb(g, '#d5dbe8', [[-5, 0], [47, 0], [52, 7], [-2, 7]]); } },
  manga: { l: 'VOLUME 97!', s: 'clack', c: ['#ffffff', '#16181d', '#ff6a5c'], d(g) { RB(g, INK, -2.6, -24.6, 46, 49); RB(g, '#ff6a5c', 0, -22, 40, 44); RB(g, '#fff6ea', 36, -22, 5, 44); RB(g, '#ffffff', 4, -18, 29, 22); for (let i = 0; i < 8; i++) { const a = i * .785; ln(g, INK, 1.6, 18 + Math.cos(a) * 7, -7 + Math.sin(a) * 7, 18 + Math.cos(a) * 16, -7 + Math.sin(a) * 12); } el(g, '#ffd23f', 18, -7, 6, 6); el(g, INK, 16, -8, 1, 1.6); el(g, INK, 20, -8, 1, 1.6); lab(g, 'POW', 18, 13, 13, '#ffffff'); } },
  passport: { l: 'PASSPORT!', s: 'clack', c: ['#23407a', '#ffd23f', '#ffffff'], d(g) { RB(g, '#ffffff', 10, -25, 28, 12); RB(g, '#58c8ff', 10, -25, 28, 4); RB(g, INK, -2.6, -21.6, 42, 47); RB(g, '#23407a', 0, -19, 37, 42); RB(g, '#33589f', 0, -19, 5, 42); el(g, '#ffd23f', 20, 0, 9, 9); el(g, '#23407a', 20, 0, 6.6, 6.6); ln(g, '#ffd23f', 1.4, 11, 0, 29, 0); ln(g, '#ffd23f', 1.4, 20, -9, 20, 9); lab(g, 'PASSPORT', 21, -13, 5.8, '#ffd23f'); } },
  neckpillow: { l: 'NECK PILLOW!', s: 'puff', c: ['#8a8fb0', '#b9bee0', '#ffffff'], d(g) { for (const [w, c] of [[25, INK], [19, '#6a70a0'], [10, '#9aa0cc']]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(28, 0, 17, .75, 5.5); g.stroke(); } } },
  highball: { l: 'HIGHBALL!', s: 'glass', c: ['#f0b64a', '#ffffff', '#bfe4ff'], d(g) { g.translate(24, 0); g.rotate(.3); RB(g, INK, -14, -26, 28, 52); RB(g, '#dff0f8', -12, -24, 24, 48); RB(g, '#f0b64a', -11, -14, 22, 36); RB(g, '#ffd98a', -11, -14, 5, 36); for (const [x, y] of [[-3, -10], [2, 2], [-6, 9]]) { RB(g, '#ffffff', x, y, 9, 9); RB(g, '#dff0f8', x + 1.4, y + 1.4, 6, 6); } el(g, '#ffe14a', 10, -25, 7, 7); el(g, '#fff6c8', 10, -25, 4.6, 4.6); } },
  suitcase: { l: 'CARRY-ON!', s: 'slam', c: ['#d9562a', '#ffffff', '#3a3f4a'], d(g) { caseArt(g); } }
});
function sizzle(g, burnt) { // a proper steak, or what's left of one
  const o = [[-2, -4], [8, -19], [28, -23], [50, -15], [57, 2], [47, 17], [26, 21], [6, 14]], C = burnt ? ['#0e0a0c', '#1f181a', '#35292a', '#0a0708', '#4a3a36'] : ['#5c2a1c', '#8a4026', '#b05a34', '#3a1810', '#f0c8a0']; ob(g, o, 3); fb(g, C[4], o); fb(g, C[0], [[2, -3], [10, -16], [28, -20], [47, -12], [53, 1], [44, 14], [26, 17.6], [8, 11]]); fb(g, C[1], [[5, -4], [12, -14], [28, -18], [45, -11], [49, -2], [30, 3], [12, 2]]); fb(g, C[2], [[14, -12], [28, -16], [42, -10], [28, -7]]); for (const x of [12, 23, 34, 44]) ln(g, C[3], 3, x - 4, 11, x + 6, -15);
}
function caseArt(g) { RB(g, INK, 14, -36, 22, 12); RB(g, '#8d98ac', 17, -33, 16, 9); RB(g, INK, -3, -27, 56, 56); RB(g, '#b8401c', 0, -24, 50, 50); RB(g, '#d9562a', 0, -24, 50, 42); RB(g, '#ff8a5a', 0, -24, 50, 6); for (const x of [10, 23, 36]) RB(g, '#a83418', x, -18, 4, 40); RB(g, '#ffffff', 28, -6, 18, 13); lab(g, 'BNE', 37, 1, 9, '#1b3a6b'); for (const x of [8, 42]) { el(g, INK, x, 29, 5, 5); el(g, '#8d98ac', x, 29, 2.4, 2.4); } }
function sledArt(g) { // a loaded prowler: two posts, a stack of plates, runners on the floor at 0
  RB(g, INK, -44, -12, 92, 13); RB(g, '#2f8f9a', -42, -10, 88, 9); RB(g, '#5fd0d2', -42, -10, 88, 3); for (const x of [-32, 26]) { RB(g, INK, x - 5, -104, 12, 96); RB(g, '#3a3f4a', x - 3, -102, 8, 92); RB(g, '#5f6779', x - 3, -102, 3, 92); } for (const [x, w] of [[-4, 34], [-4, 30], [-4, 24]].entries()) { const y = -24 - x * 15; RB(g, INK, w[0] - w[1], y - 7, w[1] * 2, 15); RB(g, ['#3a3f4a', '#d92a2a', '#ffd23f'][x], w[0] - w[1] + 2, y - 5, w[1] * 2 - 4, 11); RB(g, 'rgba(255,255,255,.35)', w[0] - w[1] + 2, y - 5, w[1] * 2 - 4, 3); lab(g, ['25', '20', '10'][x], w[0], y + 1, 10, '#ffffff'); }
}
function puffArt(g) { // the machine nobody likes at the eye test, held by its base at 0
  RB(g, INK, -18, -6, 44, 15); RB(g, '#8d98ac', -16, -4, 40, 11); RB(g, INK, -14, -46, 40, 42); RB(g, '#e8ecf4', -12, -44, 36, 38); RB(g, '#ffffff', -12, -44, 36, 9); RB(g, INK, -9, -32, 15, 15); RB(g, '#3ddc84', -7, -30, 11, 11); el(g, INK, 27, -25, 8, 8); el(g, '#58c8ff', 28, -25, 5.4, 5.4); el(g, '#ffffff', 27, -27, 2, 2); RB(g, INK, 32, -28, 11, 7); RB(g, '#c3cbd6', 32, -26.6, 9, 4);
}
function chartArt(g, s, z) { RB(g, INK, -z * .62, -z * .72, z * 1.24, z * 1.44); RB(g, '#ffffff', -z * .56, -z * .66, z * 1.12, z * 1.32); lab(g, s, 0, z * .05, z * 1.16); }
function mailArt(g, k = 1) { RB(g, INK, -25 * k, -17 * k, 50 * k, 34 * k); RB(g, '#ffffff', -23 * k, -15 * k, 46 * k, 30 * k); fb(g, '#d5e6f8', [[-23 * k, -15 * k], [23 * k, -15 * k], [0, 4 * k]]); ln(g, '#58a0e8', 2.6, -23 * k, -15 * k, 0, 4 * k, 23 * k, -15 * k); el(g, '#ff3b2e', 21 * k, -14 * k, 7 * k, 7 * k); }
function truckArt(g, t) { // a little driverless haul truck, wheels on 0, nose to the right
  const Y = '#ffc22e', Y2 = '#d8901a', w = (x, r) => { el(g, INK, x, -r, r, r); el(g, '#2b2f38', x, -r, r - 2, r - 2); el(g, '#c3cbd6', x, -r, r * .46, r * .46); for (let i = 0; i < 3; i++) { const a = t * .3 + i * 2.1; ln(g, '#5f6779', 2, x, -r, x + Math.cos(a) * r * .8, -r + Math.sin(a) * r * .8); } };
  const bed = [[-56, -50], [30, -58], [46, -52], [22, -28], [-44, -24]]; ob(g, bed, 3); fb(g, Y2, bed); fb(g, Y, [[-52, -48], [30, -55], [20, -38], [-46, -34]]); for (const x of [-36, -18, 0]) ln(g, Y2, 3, x, -49, x + 3, -28); for (const [x, y, r] of [[-38, -52, 9], [-20, -58, 11], [0, -60, 10], [16, -60, 8]]) { el(g, INK, x, y, r + 1.6, r * .8 + 1.6); el(g, '#7a5a44', x, y, r, r * .8); el(g, '#a8805e', x - 2, y - 2, r * .5, r * .4); }
  RB(g, INK, -48, -27, 96, 11); RB(g, '#3a3f4a', -46, -25, 92, 7); RB(g, INK, 22, -44, 27, 26); RB(g, Y, 24, -42, 23, 22); RB(g, '#bfe4ff', 30, -39, 14, 9); RB(g, INK, 31, -54, 5, 12); el(g, t % 16 < 8 ? '#ff3b2e' : '#58c8ff', 33.5, -56, 4.4, 4.4); el(g, '#fff6c8', 47, -25, 3.4, 3.4); w(-28, 15); w(30, 13);
}
function trainArt(g, t) { // the nose of a bullet train, floor at 0, nose pointing right at 0
  const o = [[-250, -112], [-92, -112], [-50, -98], [-10, -58], [14, -28], [8, -12], [-250, -12]]; ob(g, o, 4); fb(g, '#f4f8fc', o); fb(g, '#d5e2ee', [[-250, -40], [8, -32], [14, -26], [8, -12], [-250, -12]]); fb(g, '#2a7fd8', [[-250, -56], [-26, -54], [0, -38], [-250, -42]]); fb(g, '#12283f', [[-84, -106], [-56, -94], [-30, -70], [-64, -70]]); fb(g, '#58a0e8', [[-80, -102], [-60, -92], [-64, -80], [-76, -84]]); for (let x = -236; x < -100; x += 34) { RB(g, '#12283f', x, -92, 22, 20); RB(g, '#58a0e8', x + 2, -90, 9, 16); } el(g, '#fff6c8', -6, -34, 6, 4); RB(g, INK, -250, -12, 250, 7);
}
function fryerArt(g, o = {}) { // the airfryer, centred on 0. open: basket out. hot: how hard it is sparking
  const b = [[-44, -52], [-34, -62], [34, -62], [44, -52], [48, 40], [38, 54], [-38, 54], [-48, 40]]; ob(g, b, 4); fb(g, '#16181d', b); fb(g, '#2b2f38', [[-38, -50], [-30, -57], [20, -57], [8, 46], [-34, 46], [-42, 36]]); fb(g, '#4c5260', [[-36, -46], [-29, -54], [-14, -54], [-20, 30], [-34, 30]]); RB(g, INK, -22, -44, 44, 20); RB(g, '#0a2a1a', -20, -42, 40, 16); lab(g, o.hot ? '!!' : '0:00', 0, -33, 14, o.hot ? '#ff3b2e' : '#3ddc84'); RB(g, INK, -36, -14, 72, 50); RB(g, '#3a3f4a', -34, -12, 68, 46); RB(g, '#5f6779', -34, -12, 68, 6); RB(g, INK, -14, 4, 28, 13); RB(g, '#c3cbd6', -12, 6, 24, 9); RB(g, '#ffffff', -12, 6, 24, 3);
}
POCKET.vince = ['sunnies', 'trial', 'eyepaddle', 'carkey', 'giftcard', 'shaker', 'dumbbell', 'tongs']; POCKET.shin = ['phone', 'workphone', 'laptop2', 'manga', 'passport', 'neckpillow', 'highball', 'hardhat'];
