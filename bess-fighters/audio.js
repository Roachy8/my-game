// All sound is synthesised live: an original 8-bit pub-rock battle tune plus arcade-style effects.
const Snd = (() => {
  let ac, master, mus, sfx, noise, pulse25, pulse12, timer, step = 0, next = 0, playing = false;
  const opt = { music: true, sfx: true };
  let fast = 1;

  function mkPulse(d) {
    const n = 32, re = new Float32Array(n), im = new Float32Array(n);
    for (let i = 1; i < n; i++) re[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * d);
    return ac.createPeriodicWave(re, im);
  }
  function init() {
    if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createDynamicsCompressor(); master.connect(ac.destination);
    mus = ac.createGain(); mus.gain.value = opt.music ? .34 : 0; mus.connect(master);
    sfx = ac.createGain(); sfx.gain.value = opt.sfx ? .8 : 0; sfx.connect(master);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    buildHall();
    pulse25 = mkPulse(.25); pulse12 = mkPulse(.125);
    ac.resume().catch(() => {});
  }
  function env(t, len, vol, out, att = .004) {
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + att);
    g.gain.exponentialRampToValueAtTime(.0008, t + len);
    g.connect(out); return g;
  }
  function osc(type, f0, f1, t, len, vol, out, vib) {
    const o = ac.createOscillator();
    if (typeof type === 'string') o.type = type; else o.setPeriodicWave(type);
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
    if (vib) {
      const l = ac.createOscillator(), lg = ac.createGain();
      l.frequency.value = 6; lg.gain.value = f0 * .012; l.connect(lg); lg.connect(o.frequency);
      l.start(t + .1); l.stop(t + len + .02);
    }
    o.connect(env(t, len, vol, out)); o.start(t); o.stop(t + len + .02);
  }
  function hiss(t, len, vol, type, f0, f1, q, out) {
    const s = ac.createBufferSource(); s.buffer = noise; s.loop = true;
    const f = ac.createBiquadFilter(); f.type = type; f.Q.value = q || .7;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
    s.connect(f); f.connect(env(t, len, vol, out)); s.start(t, Math.random() * .5); s.stop(t + len + .02);
  }
  // a shout: buzzy saw through three moving vowel formants
  function shout(t, base, from, to, len, vol) {
    const o = ac.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(base * .85, t);
    o.frequency.linearRampToValueAtTime(base * 1.35, t + len * .3);
    o.frequency.linearRampToValueAtTime(base * .7, t + len);
    const g = env(t, len, vol, sfx, .02);
    from.forEach((f, i) => {
      const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 7;
      b.frequency.setValueAtTime(f, t); b.frequency.linearRampToValueAtTime(to[i], t + len * .7);
      const bg = ac.createGain(); bg.gain.value = [1.5, 1, .5][i];
      o.connect(b); b.connect(bg); bg.connect(g);
    });
    o.start(t); o.stop(t + len + .02);
    hiss(t, len * .3, vol * .25, 'bandpass', 1800, 900, 1, sfx);
  }
  // the knockout cry: a yell that tumbles down in pitch
  function cry(t, base) {
    const len = 1.25, s = t + .1, g = ac.createGain(), V = [[AH, 0], [AH, .3], [OH, .75], [UH, 1]]; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(1.15, s + .035); g.gain.setValueAtTime(1.15, s + len * .45); g.gain.exponentialRampToValueAtTime(.01, s + len); g.connect(sfx);
    const F = V[0][0].map((_, i) => { const b = ac.createBiquadFilter(), q = ac.createGain(); b.type = 'bandpass'; b.Q.value = 6; for (const [v, u] of V) b.frequency[u ? 'linearRampToValueAtTime' : 'setValueAtTime'](v[i], s + u * len); q.gain.value = [1.6, 1.1, .6][i]; b.connect(q); q.connect(g); return b; });
    for (const d of [-11, 9]) { const o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(); o.type = 'sawtooth'; o.detune.value = d; o.frequency.setValueAtTime(base * 1.15, s); o.frequency.linearRampToValueAtTime(base * 1.95, s + .13); o.frequency.setValueAtTime(base * 1.95, s + .3); o.frequency.exponentialRampToValueAtTime(base * .62, s + len); l.frequency.value = 8.5; lg.gain.setValueAtTime(0, s); lg.gain.linearRampToValueAtTime(base * .07, s + len * .7); l.connect(lg); lg.connect(o.frequency); for (const b of F) o.connect(b); o.start(s); l.start(s); o.stop(s + len + .02); l.stop(s + len + .02); }
    hiss(s, .35, .4, 'bandpass', 1900, 1000, 1, sfx);
  }
  const AH = [800, 1250, 2600], OH = [480, 850, 2500], EE = [320, 2200, 2900], UH = [600, 1100, 2400];

  const fx = {
    move: t => osc('square', 520, 620, t, .05, .16, sfx),
    begin: t => { osc('sine', 130, 26, t, 1.1, 1, sfx); hiss(t, 1.3, .7, 'lowpass', 5200, 200, .7, sfx); for (const f of [146.8, 220, 293.7, 440]) osc('sawtooth', f, f, t, .9, .13, sfx); hiss(t, 1.2, .25, 'highpass', 5000, 3500, .5, sfx); },
    chosen: t => { // fighter locked in: a blade-quick rise into one big hit, then the metal rings and echoes off. Ours, not lifted from any cabinet
      const H = t + .045; osc('sawtooth', 420, 2600, t, .06, .16, sfx); hiss(t, .07, .5, 'bandpass', 900, 5200, 1.6, sfx);
      osc('sine', 210, 34, H, .46, .78, sfx); osc('triangle', 320, 60, H, .16, .36, sfx); hiss(H, .05, .7, 'highpass', 2600, 5200, .8, sfx); hiss(H, .26, .5, 'lowpass', 4200, 240, .7, sfx);
      for (const f of [98, 146.8, 196]) osc('sawtooth', f, f * .985, H, .34, .11, sfx);
      for (const [d, v] of [[0, 1], [.12, .42], [.24, .2], [.36, .09]]) { [[1174.7, .62, .13], [1766, .5, .1], [2637, .4, .075], [3951, .24, .05]].forEach(([f, l, q]) => osc('triangle', f, f * .997, H + d, l, q * v, sfx)); osc('square', 587.3, 585, H + d, .2, .07 * v, sfx); hiss(H + d, .05, .22 * v, 'highpass', 5200, 8200, .8, sfx); }
    },
    pick: t => { osc('square', 440, 440, t, .07, .2, sfx); osc('square', 880, 880, t + .07, .16, .2, sfx); },
    whiffL: t => hiss(t, .09, .3, 'bandpass', 1500, 600, 1.4, sfx),
    whiffH: t => hiss(t, .17, .45, 'bandpass', 1100, 260, 1.2, sfx),
    hitL: t => { hiss(t, .07, .6, 'lowpass', 5200, 900, .7, sfx); osc('square', 260, 90, t, .08, .3, sfx); },
    hitM: t => { hiss(t, .11, .8, 'lowpass', 4600, 500, .8, sfx); osc('square', 210, 60, t, .12, .4, sfx); },
    hitH: t => { hiss(t, .2, 1, 'lowpass', 5200, 240, 1, sfx); osc('square', 180, 38, t, .2, .55, sfx); osc('sine', 120, 32, t, .3, .8, sfx); },
    block: t => { hiss(t, .06, .35, 'bandpass', 900, 500, 2, sfx); osc('triangle', 330, 200, t, .09, .5, sfx); },
    parry: t => { osc('square', 1320, 1320, t, .06, .2, sfx); osc('square', 1980, 1980, t + .04, .3, .2, sfx); hiss(t, .08, .3, 'highpass', 5000, 7000, 1, sfx); },
    jump: t => osc('square', 170, 340, t, .1, .12, sfx),
    land: t => { hiss(t, .06, .3, 'lowpass', 700, 200, .7, sfx); },
    fire: t => { hiss(t, .5, .7, 'bandpass', 400, 2400, 1, sfx); osc('sawtooth', 130, 420, t, .35, .18, sfx); },
    flash: t => { osc(pulse12, 300, 1700, t, .3, .2, sfx); hiss(t, .06, .4, 'highpass', 3000, 6000, 1, sfx); osc('sine', 900, 200, t + .1, .35, .3, sfx); },
    shutter: t => { hiss(t, .03, .9, 'highpass', 2500, 4000, 1, sfx); hiss(t + .06, .04, .7, 'highpass', 2000, 3000, 1, sfx); osc('sine', 1600, 3200, t + .08, .25, .1, sfx); },
    rise: t => { osc('sawtooth', 120, 700, t, .32, .22, sfx); hiss(t, .4, .5, 'bandpass', 500, 3000, 1, sfx); },
    spin: t => { for (let i = 0; i < 4; i++) hiss(t + i * .13, .12, .5, 'bandpass', 1300, 400, 1.5, sfx); },
    charge: t => { osc('sawtooth', 70, 1100, t, .6, .22, sfx); osc('square', 140, 2200, t, .6, .1, sfx); hiss(t, .6, .3, 'highpass', 800, 7000, 1, sfx); },
    fall: t => { osc('sine', 100, 36, t, .25, .9, sfx); hiss(t, .15, .5, 'lowpass', 900, 150, .7, sfx); },
    ko: t => { osc('square', 330, 36, t, .7, .26, sfx); hiss(t, .5, .75, 'lowpass', 6000, 120, .8, sfx); osc('sine', 90, 28, t, 1, 1, sfx); },
    gong: t => { [196, 293, 411, 523].forEach((f, i) => osc('triangle', f, f * .99, t, 1.3 - i * .2, .22, sfx)); },
    crack: t => { hiss(t, .05, .8, 'highpass', 4200, 6000, .8, sfx); [3100, 4200].forEach((f, i) => osc('sine', f, f * .96, t + i * .03, .12, .12, sfx)); },
    smash: t => { hiss(t, .32, 1, 'highpass', 2600, 6500, .6, sfx); hiss(t + .1, .7, .4, 'bandpass', 5200, 8200, 2, sfx); [2090, 2830, 3520, 4310, 5170, 3900, 6100].forEach((f, i) => osc('sine', f, f * .985, t + i * .045, .34, .085, sfx)); osc('sine', 120, 38, t, .28, .85, sfx); },
    clang: t => { [520, 790, 1310].forEach((f, i) => osc('square', f, f * .97, t, .5 - i * .1, .13, sfx)); hiss(t, .1, .7, 'highpass', 2500, 5000, 1, sfx); osc('sine', 110, 40, t, .25, .8, sfx); },
    steam: t => { hiss(t, .9, .45, 'highpass', 3500, 6500, .8, sfx); osc('sine', 90, 96, t, .8, .25, sfx); },
    splash: t => { hiss(t, .35, .9, 'bandpass', 2600, 500, .8, sfx); hiss(t + .08, .4, .4, 'highpass', 3000, 1500, .7, sfx); },
    type: t => { for (let i = 0; i < 6; i++) hiss(t + i * .045, .018, .5, 'bandpass', 2300 + (i % 3) * 700, 2000, 3, sfx); },
    drop: t => osc('square', 1500, 180, t, .32, .16, sfx),
    zoomup: t => { osc('square', 220, 1700, t, .5, .16, sfx); hiss(t, .5, .4, 'bandpass', 500, 3500, 1, sfx); },
    beeps: t => { for (let i = 0; i < 4; i++) osc('square', 1050, 1050, t + i * .16, .1, .14, sfx); }, kaching: t => { hiss(t, .03, .5, 'highpass', 4000, 6000, 1, sfx); osc('square', 1760, 1760, t + .03, .08, .13, sfx); osc('triangle', 2637, 2637, t + .09, .3, .28, sfx); },
    crash: t => { hiss(t, .5, 1, 'lowpass', 3800, 200, .8, sfx); osc('sine', 95, 26, t, .5, 1, sfx); for (let i = 0; i < 5; i++) hiss(t + .06 + i * .06, .06, .5, 'bandpass', 900 + (i * 531) % 900, 400, 2, sfx); },
    glass: t => { hiss(t, .25, .8, 'highpass', 4500, 7500, 1, sfx); [2300, 3100, 4100].forEach((f, i) => osc('triangle', f, f * .9, t + i * .02, .22, .16, sfx)); }, clack: t => { for (let i = 0; i < 6; i++) hiss(t + i * .022, .02, .7, 'bandpass', 1900 + (i * 811) % 1600, 1500, 3, sfx); },
    glitch: t => { for (let i = 0; i < 7; i++) osc('square', 180 + (i * 577) % 1500, 90, t + i * .05, .05, .16, sfx); },
    inhale: t => hiss(t, .32, .4, 'bandpass', 700, 2600, 2, sfx), puff: t => hiss(t, .6, .7, 'lowpass', 2400, 350, .8, sfx),
    rage: t => { osc('sawtooth', 55, 110, t, .7, .4, sfx); osc('sawtooth', 58, 117, t, .7, .4, sfx); hiss(t, .5, .5, 'lowpass', 300, 1800, 2, sfx); },
    // voices: Ricky lower and rounder, Terry higher and sharper
    snap: t => { hiss(t, .025, 1, 'bandpass', 2600, 2200, 2, sfx); hiss(t + .012, .05, .7, 'highpass', 3500, 5000, 1, sfx); osc('square', 1900, 700, t, .035, .3, sfx); },
    horn: t => { osc('sawtooth', 392, 392, t, .34, .2, sfx); osc('sawtooth', 494, 494, t, .34, .2, sfx); }, engine: t => { osc('sawtooth', 60, 190, t, .5, .35, sfx); osc('square', 45, 140, t, .5, .2, sfx); }, skid: t => { osc('sawtooth', 1300, 900, t, .25, .08, sfx); hiss(t, .28, .4, 'bandpass', 2400, 1500, 4, sfx); },
    bomb: t => { hiss(t, .6, 1, 'lowpass', 3000, 120, .8, sfx); osc('sine', 120, 24, t, .55, 1, sfx); osc('square', 90, 30, t, .3, .3, sfx); }, crunch: t => { for (let i = 0; i < 4; i++) hiss(t + i * .025, .04, .8, 'bandpass', 2600 + i * 500, 1200, 1.4, sfx); osc('sine', 150, 60, t, .12, .6, sfx); },
    bell: t => { for (const d of [0, .11]) { osc('triangle', 2100, 2080, t + d, .22, .3, sfx); osc('sine', 3150, 3120, t + d, .18, .16, sfx); } }, freewheel: t => { for (let i = 0; i < 9; i++) hiss(t + i * .035, .014, .5, 'bandpass', 3400, 3000, 4, sfx); },
    beam: t => { osc('sawtooth', 220, 880, t, .7, .16, sfx); osc('square', 330, 1320, t, .7, .08, sfx); hiss(t, .7, .35, 'highpass', 2500, 6000, .8, sfx); }, power: t => { osc('sawtooth', 70, 150, t, .42, .22, sfx); osc('sine', 140, 420, t, .42, .16, sfx); hiss(t, .4, .22, 'bandpass', 500, 1700, 1, sfx); }, full: t => { osc('square', 880, 880, t, .07, .16, sfx); osc('square', 1320, 1320, t + .07, .2, .16, sfx); },
    devil: t => { osc('sawtooth', 62, 118, t, .5, .3, sfx); osc('sawtooth', 66, 44, t, .7, .28, sfx); osc('square', 124, 80, t + .05, .5, .1, sfx); hiss(t, .6, .5, 'bandpass', 300, 900, 1.2, sfx); }, flap: t => { hiss(t, .16, .55, 'lowpass', 900, 160, .8, sfx); }, axe: t => { osc('sine', 150, 30, t, .4, .9, sfx); hiss(t, .22, .8, 'lowpass', 2200, 200, .7, sfx); }, buzz: t => { osc('sawtooth', 100, 96, t, .7, .15, sfx); osc('square', 200, 194, t, .7, .07, sfx); for (let i = 0; i < 9; i++) hiss(t + i * .075, .03, .4, 'bandpass', 3400 + (i * 733) % 1800, 2500, 3, sfx); },
    chook: t => { for (const [d, f] of [[0, 620], [.08, 700], [.16, 1050]]) { osc('sawtooth', f, f * .7, t + d, d > .1 ? .2 : .06, .2, sfx); hiss(t + d, .05, .2, 'bandpass', 1800, 1300, 3, sfx); } }, mower: t => { for (let i = 0; i < 4; i++) { osc('sawtooth', 92, 70, t + i * .034, .04, .3, sfx); hiss(t + i * .034, .03, .22, 'bandpass', 700, 480, 1, sfx); } }, pull: t => { hiss(t, .12, .5, 'bandpass', 900, 2200, 2, sfx); osc('sawtooth', 50, 95, t + .1, .3, .3, sfx); }, canopen: t => { hiss(t, .03, 1, 'highpass', 2600, 2000, 1, sfx); osc('square', 1700, 700, t, .03, .2, sfx); hiss(t + .04, .38, .4, 'highpass', 5000, 3000, .7, sfx); }, gulp: t => { osc('sine', 190, 330, t, .07, .5, sfx); osc('sine', 240, 130, t + .07, .06, .4, sfx); },
    slam: t => { osc('sine', 170, 28, t, .5, 1, sfx); hiss(t, .3, .9, 'lowpass', 3600, 180, .7, sfx); for (const f of [110, 165, 220]) osc('sawtooth', f, f * .97, t, .3, .12, sfx); }, mic: t => { osc('sine', 2300, 2360, t, .5, .1, sfx); osc('sine', 1150, 1180, t + .05, .4, .07, sfx); hiss(t, .06, .5, 'bandpass', 700, 500, 2, sfx); }, micdrop: t => { for (const [d, v] of [[0, 1], [.16, .55], [.27, .3]]) { osc('sine', 130, 48, t + d, .16, v, sfx); hiss(t + d, .06, v * .7, 'bandpass', 900, 300, 1.4, sfx); } osc('sine', 1900, 1750, t + .1, .7, .09, sfx); },
    ann: t => { osc('sine', 120, 30, t, .6, .55, sfx); hiss(t, .25, .25, 'lowpass', 1600, 160, .7, sfx); },
    zap: t => { for (let i = 0; i < 6; i++) { hiss(t + i * .022, .03, .75, 'bandpass', 2600 + (i * 911) % 2600, 1800, 2.5, sfx); osc('square', 1500 - i * 170 + (i % 2) * 420, 160, t + i * .022, .035, .13, sfx); } osc('sawtooth', 118, 58, t, .2, .24, sfx); }, volt: t => { osc('sawtooth', 90, 1500, t, .09, .24, sfx); hiss(t + .05, .32, .9, 'highpass', 1900, 5200, .7, sfx); osc('square', 1900, 70, t + .07, .3, .2, sfx); osc('sine', 160, 36, t + .06, .4, .8, sfx); }, slick: t => { hiss(t, .15, .5, 'bandpass', 700, 2600, 1.2, sfx); }, laser: t => { osc('sawtooth', 1250, 330, t, .42, .17, sfx); osc('square', 1262, 338, t, .42, .1, sfx); hiss(t, .45, .4, 'bandpass', 3800, 1200, 1.5, sfx); },
    vA: t => shout(t, 140, OH, AH, .2, .95), VA: t => { shout(t, 128, UH, OH, .22, 1); shout(t + .24, 150, AH, OH, .5, 1.1); }, oA: t => shout(t, 150, OH, UH, .19, .85), dA: t => cry(t, 142),
    vI: t => shout(t, 138, AH, OH, .2, .95), VI: t => { shout(t, 128, OH, AH, .22, 1); shout(t + .24, 158, AH, EE, .48, 1.08); }, oI: t => shout(t, 148, UH, AH, .19, .85), dI: t => cry(t, 150),
    vH: t => shout(t, 146, EE, UH, .2, .95), VH: t => { shout(t, 136, UH, AH, .22, 1); shout(t + .24, 168, OH, AH, .48, 1.06); }, oH: t => shout(t, 156, AH, UH, .18, .85), dH: t => cry(t, 158),
    vE: t => shout(t, 232, AH, EE, .19, .9), VE: t => { shout(t, 214, OH, EE, .2, 1); shout(t + .22, 262, AH, AH, .44, 1); }, oE: t => shout(t, 250, AH, UH, .18, .85), dE: t => cry(t, 236),
    vD: t => shout(t, 156, AH, EE, .2, .95), VD: t => { shout(t, 146, OH, EE, .22, 1); shout(t + .24, 176, AH, AH, .48, 1.05); }, oD: t => shout(t, 164, AH, UH, .19, .85), dD: t => cry(t, 170),
    thunder: t => { hiss(t, .09, 1, 'highpass', 2200, 5200, .7, sfx); hiss(t + .03, 1.1, 1, 'lowpass', 1500, 90, .8, sfx); osc('sine', 88, 24, t + .02, .9, 1, sfx); osc('sawtooth', 1900, 60, t, .16, .24, sfx); }, zip: t => { for (let i = 0; i < 11; i++) hiss(t + i * .016, .012, .7, 'bandpass', 2000 + i * 210, 2400 + i * 210, 4, sfx); osc('square', 240, 120, t + .18, .05, .3, sfx); },
    lever: t => { hiss(t, .05, 1, 'lowpass', 2600, 300, 1, sfx); osc('sine', 190, 50, t, .16, 1, sfx); osc('square', 95, 60, t + .02, .1, .3, sfx); }, hum: t => { osc('sawtooth', 100, 100, t, .7, .1, sfx); osc('sine', 200, 200, t, .7, .12, sfx); },
    roar: t => { osc('sawtooth', 95, 46, t, .9, .4, sfx); osc('sawtooth', 101, 50, t, .9, .35, sfx); osc('square', 62, 38, t, .8, .2, sfx); hiss(t, .85, .8, 'bandpass', 620, 260, 1.6, sfx); },
    ...Object.fromEntries([1, 1.2, 1.333, 1.5, 1.8, 2, 2.4, 2.667, 3, 3.6].map((m, i) => ['n' + i, t => { osc('triangle', 440 * m, 440 * m, t, .13, .2, sfx); osc('sine', 880 * m, 880 * m, t, .09, .08, sfx); }])),
    tier: t => { for (const [i, m] of [1, 1.5, 2, 3].entries()) osc('triangle', 440 * m, 440 * m, t + i * .045, .2, .2, sfx); hiss(t, .3, .3, 'highpass', 1500, 6000, .7, sfx); }, link: t => { osc('sawtooth', 220, 1320, t, .16, .22, sfx); hiss(t, .16, .4, 'bandpass', 800, 5000, 1.5, sfx); },
    vC: t => shout(t, 135, AH, UH, .2, .95), VC: t => { shout(t, 130, OH, AH, .24, 1); shout(t + .25, 165, AH, EE, .5, 1.1); }, oC: t => shout(t, 145, UH, OH, .2, .85), dC: t => cry(t, 148),
    pock: t => { hiss(t, .03, .9, 'bandpass', 1500, 1100, 3, sfx); osc('triangle', 980, 620, t, .07, .55, sfx); }, whirr: t => { osc('sawtooth', 190, 330, t, .5, .13, sfx); osc('square', 197, 341, t, .5, .07, sfx); hiss(t, .5, .25, 'bandpass', 900, 1800, 2, sfx); }, snip: t => { for (const d of [0, .06]) { hiss(t + d, .025, .7, 'bandpass', 3000, 2200, 4, sfx); osc('square', 700, 420, t + d, .03, .16, sfx); } },
    vS: t => shout(t, 150, EE, AH, .2, .9), VS: t => { shout(t, 145, AH, EE, .22, 1); shout(t + .24, 170, AH, OH, .5, 1.05); }, oS: t => shout(t, 160, OH, UH, .19, .8), dS: t => cry(t, 162),
    vJ: t => shout(t, 118, AH, UH, .2, 1), VJ: t => { shout(t, 110, UH, AH, .22, 1); shout(t + .24, 128, AH, AH, .5, 1.1); }, oJ: t => shout(t, 125, UH, OH, .2, .8), dJ: t => cry(t, 126),
    vR: t => shout(t, 125, UH, AH, .26, .9), vT: t => shout(t, 175, EE, AH, .22, .8),
    VR: t => { shout(t, 115, OH, AH, .3, 1); shout(t + .3, 140, AH, OH, .5, 1.1); },
    VT: t => { shout(t, 165, UH, EE, .22, .9); shout(t + .24, 205, AH, AH, .45, 1); },
    oR: t => shout(t, 135, OH, UH, .2, .8), oT: t => shout(t, 190, UH, OH, .18, .7),
    dR: t => cry(t, 136), dT: t => cry(t, 196),
  };
  function play(n) { if (ac && opt.sfx && fx[n]) try { fx[n](ac.currentTime + .001); } catch (e) {} }

  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  // ---- select screen: "Fox Rising", an original battle theme in D minor: no intro, straight in at full power, lifting a tone for the finish
  let hall, bassBus, brassBus, stringBus, choirBus, drumBus, mode = 'shed', gtrBus, keyBus, reedBus;
  function buildHall() { // everything runs through one big synthetic room
    hall = ac.createGain(); hall.gain.value = 0; hall.connect(mus);
    const wet = ac.createConvolver(), len = ac.sampleRate * 2.4 | 0, ir = ac.createBuffer(2, len, ac.sampleRate), wg = ac.createGain(); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2; } wet.buffer = ir; wg.gain.value = .5; wet.connect(wg); wg.connect(hall);
    const bus = (dry, send, ...f) => { const i = ac.createGain(), o = ac.createGain(), w = ac.createGain(); o.gain.value = dry; w.gain.value = send; if (!f.length) i.connect(o); for (const [type, hz, q, v] of f) { const b = ac.createBiquadFilter(), bg = ac.createGain(); b.type = type; b.frequency.value = hz; b.Q.value = q; bg.gain.value = v; i.connect(b); b.connect(bg); bg.connect(o); } o.connect(hall); o.connect(w); w.connect(wet); return i; };
    brassBus = bus(1, .5, ['lowpass', 2300, .8, 1]); stringBus = bus(.9, .4, ['lowpass', 3000, .6, 1]); choirBus = bus(1, .8, ['bandpass', 730, 5, 1.5], ['bandpass', 1120, 7, 1], ['bandpass', 2700, 8, .45], ['lowpass', 420, .5, .35]); drumBus = bus(1.15, .3); bassBus = bus(1, .06, ['lowpass', 950, 1.4, 1]);
    { const pre = ac.createGain(), ws = ac.createWaveShaper(), curve = new Float32Array(1025); for (let i = 0; i < 1025; i++) curve[i] = Math.tanh((i / 512 - 1) * 4.5); ws.curve = curve; ws.oversample = '2x'; const cab = bus(.34, .14, ['lowpass', 3100, .9, .75], ['bandpass', 1900, 1, .35]); pre.connect(ws); ws.connect(cab); gtrBus = pre; } // overdriven guitar amp
    keyBus = bus(.95, .28, ['lowpass', 3200, .6, 1]); reedBus = bus(1.5, .32, ['bandpass', 950, 1.6, .9], ['bandpass', 2300, 2, .8], ['lowpass', 3600, .6, .4]);
  }
  const mf = m => 440 * 2 ** ((m - 69) / 12), midi = n => N[n[0]] + (n[1] === '#' ? 1 : 0) + 12 * (+n.slice(-1) + 1);
  function held(type, m, t, len, vol, out, att, det = 0) { // a note that holds its level, then lets go
    const o = ac.createOscillator(), g = ac.createGain(), end = t + len; o.type = type; o.frequency.value = mf(m); o.detune.value = det; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.setValueAtTime(vol * .9, Math.max(t + att, end - .09)); g.gain.linearRampToValueAtTime(0, end + .1); o.connect(g); g.connect(out); o.start(t); o.stop(end + .12);
  }
  const drum = (t, v, lo) => { osc('sine', lo ? 105 : 165, lo ? 38 : 70, t, lo ? .6 : .28, v, drumBus); hiss(t, lo ? .12 : .07, v * .55, 'lowpass', lo ? 900 : 1900, 200, .7, drumBus); };
  const cymbal = (t, v, len = 1.8) => { hiss(t, len, v, 'highpass', 5200, 3600, .5, drumBus); hiss(t, len * .5, v * .6, 'bandpass', 3200, 2200, .7, drumBus); };
  // chords: bass note, then 1 for minor
  const CH = { Dm: [38, 1], Bb: [34, 0], F: [41, 0], C: [36, 0], Gm: [43, 1], A: [33, 0] };
  const TH = ['D4 - - A4 - - - - G4 - A4 - F4 - - -', 'D4 - - F4 - - - - E4 - D4 - A#3 - C4 -', 'F4 - - C5 - - - - A#4 - A4 - F4 - - -', 'G4 - - - E4 - - - C4 - D4 - E4 - G4 -', 'D4 - - A4 - - - - C5 - A4 - D5 - - -', 'D5 - - C5 - - A#4 - F4 - - - G4 - A4 -', 'A#4 - - - A4 - G4 - D5 - - - A#4 - G4 -', 'A4 - - - - - - - C#5 - - - E5 - - -'], THc = ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'Gm', 'A'];
  const HI = ['F5 - - - - - D5 - - - F5 - A#5 - - -', 'E5 - - - - - C5 - - - E5 - G5 - - -', 'D5 - - - F5 - - - A5 - - - F5 - D5 -', 'C5 - - - - - A4 - - - C5 - F5 - - -', 'D5 - - - A#4 - - - G4 - - - A#4 - D5 -', 'F5 - - - E5 - D5 - A#4 - - - D5 - - -', 'E5 - - - - - - - D5 - C#5 - A4 - - -', 'A4 - - C#5 - - E5 - - - G5 - A5 - - -'], HIc = ['Bb', 'C', 'Dm', 'F', 'Gm', 'Bb', 'A', 'A'];
  const HOOK = ['D5 . D5 . . A4 . C5 . . D5 . F5 . E5 C5', 'D5 . D5 . . A4 . C5 . . A#4 . A4 . G4 A4', 'A#4 . A#4 . . D5 . F5 . . E5 . D5 . C5 A#4', 'C5 . C5 . . E5 . G5 . . A5 - - - - -'], HKc = ['Dm', 'Dm', 'Bb', 'C'], part = (L, C, k, up) => L.map((l, i) => ({ n: l.split(' '), c: CH[C[i]], k, up, i, last: i === L.length - 1 }));
  const epic = [...part(HOOK, HKc, 4, 0), ...part(TH, THc, 2, 0), ...part(HOOK, HKc, 4, 0), ...part(HI, HIc, 2, 0), ...part(TH, THc, 3, 2)];
  function epicStep(t, dur) {
    const b = epic[(step >> 4) % epic.length], s = step & 15, k = b.k, lo = b.c[0] + b.up, min = b.c[1], n = b.n[s], tri = [0, min ? 3 : 4, 7], low = lo < 36 ? lo + 12 : lo, end = b.last && s > 7;
    if (s === 0) hall.gain.setTargetAtTime([0, 0, .82, .9, .88][k], t, .03);
    if (step === 0) for (const x of [0, 12, 12 + tri[1], 19, 24, 24 + tri[1], 31, 36]) for (const d of [-8, 7]) held('sawtooth', lo + x, t, .42, .13, brassBus, .006, d); // the opening hit
    if (n !== '.' && n !== '-') { // brass lead, in octaves
      let q = 1; while (s + q < 16 && b.n[s + q] === '-') q++; const m = midi(n) + b.up, L = dur * q * .94, at = k === 4 ? .008 : .02;
      for (const d of [-7, 6]) held('sawtooth', m, t, L, .19, brassBus, at, d); held('sawtooth', m - 12, t, L, .16, brassBus, at, 3); held('square', m, t, L, .05, stringBus, at, -3);
      if (k === 4) for (const x of tri) held('sawtooth', low + 12 + x, t, Math.min(L, dur * 1.6), .075, brassBus, .006, x); // chord stabs under the hook
      if (k === 3) { held('sawtooth', m + 12, t, L, .09, stringBus, .03, 5); held('sawtooth', m + 12, t, L, .06, choirBus, .06, -5); } if (k === 2) held('sawtooth', m, t, L, .12, choirBus, .06, 9);
    }
    if (s === 0) for (const [i, x] of tri.entries()) { let m = lo + 24 + x; while (m > 69) m -= 12; while (m < 57) m += 12; for (const d of [-9, 8]) held('sawtooth', m, t, dur * 15.6, .1, choirBus, .06, d + i); } // choir
    if (s % 4 !== 1) { const m = low + (s === 14 ? 12 : s === 15 ? 7 : 0); held('sawtooth', m, t, dur * (s % 4 ? .7 : 1.5), s % 4 ? .3 : .4, bassBus, .005); held('square', m - 12, t, dur * (s % 4 ? .7 : 1.5), .2, bassBus, .005); } // galloping bass
    if (k !== 4 || s % 2 === 0) { const o = [0, 12, 7, 12, tri[1], 12, 7, 12][s & 7]; held('sawtooth', low + 24 + o, t, dur * .5, s % 4 ? .07 : .11, stringBus, .005, 5); held('sawtooth', low + 12 + o, t, dur * .5, s % 4 ? .08 : .12, stringBus, .005, -5); }
    if (!end) { // arcade kit under war drums
      if (s % 4 === 0 || s === 6 || (s === 14 && b.i % 2)) { osc('sine', 170, 42, t, .2, s % 4 ? .7 : 1, drumBus); hiss(t, .014, .6, 'highpass', 2500, 2000, .7, drumBus); }
      if (s === 4 || s === 12) { hiss(t, .17, .85, 'bandpass', 2100, 1300, .6, drumBus); osc('triangle', 250, 130, t, .11, .55, drumBus); }
      hiss(t, s % 4 === 2 ? .09 : .03, s % 4 === 2 ? .2 : .1, 'highpass', 7500, 8500, .7, drumBus); if ([0, 3, 6, 10].includes(s)) drum(t, s ? .45 : .8, 1); if (s === 11 || s === 15) drum(t, .3, 0);
    } else { drum(t, .3 + (s - 7) * .08, s % 2); hiss(t, .09, .3 + (s - 8) * .07, 'bandpass', 2000, 1500, .6, drumBus); if (s % 4 === 0) osc('sine', 170, 42, t, .2, .9, drumBus); }
    if (s === 0 && b.i % 4 === 0) { cymbal(t, b.i ? .28 : .5, b.i ? 1.1 : 1.9); if (!b.i) osc('sine', 85, 27, t, .8, .8, drumBus); }
  }
  // shared band parts for the two stages
  function sung(m, t, len, vol, out, type, bend) { // a held note that scoops up into pitch and warms into vibrato
    const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(), f = mf(m), end = t + len; o.type = type; o.frequency.setValueAtTime(f * (1 - bend), t); o.frequency.exponentialRampToValueAtTime(f, t + .05); l.frequency.value = 5.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(len > .3 ? f * .009 : 0, t + Math.min(len, .4)); l.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .014); g.gain.setValueAtTime(vol * .85, Math.max(t + .015, end - .05)); g.gain.linearRampToValueAtTime(0, end + .05); o.connect(g); g.connect(out); o.start(t); l.start(t); o.stop(end + .07); l.stop(end + .07);
  }
  const kick = (t, v) => { osc('sine', 165, 42, t, .2, v, drumBus); hiss(t, .012, v * .6, 'highpass', 2500, 2000, .7, drumBus); }, snare = (t, v) => { hiss(t, .16, v, 'bandpass', 2200, 1400, .6, drumBus); osc('triangle', 240, 130, t, .1, v * .6, drumBus); };
  const phrase = (rows, ch, k, up = 0) => rows.map((l, i) => ({ n: l.split(' '), c: ch[i].split('/'), k, up, i, last: i === rows.length - 1 })), run = (n, s, q = 1) => { while (s + q < n.length && n[s + q] === '-') q++; return q; };

  // ---- Allan's shed: "Steel Frame", an original orchestra-and-metal battle theme in E minor. Sixteen to the bar
  const MC = { F: [41, 4], Em: [40, 3], C: [36, 4], G: [43, 4], D: [38, 4], Am: [45, 3], B: [35, 4] };
  const M0 = ['E4 . E4 G4 . E4 . B4 . A#4 . A4 . G4 F#4 D4', 'E4 . E4 G4 . E4 . D5 . C5 . B4 . A4 G4 F#4', 'C5 . C5 E5 . C5 . G5 . F#5 . E5 . D5 C5 B4', 'D5 . D5 F#5 . D5 . A5 - - - - B5 - - -'], M0c = ['Em', 'Em', 'C', 'D'];
  const M1 = ['E5 - - - - - B4 - G5 - - F#5 - - E5 -', 'E5 - - - D5 - C5 - - - - - G4 - C5 -', 'D5 - - - - - B4 - D5 - - G5 - - D5 -', 'F#5 - - - E5 - D5 - - - A4 - D5 - F#5 -', 'G5 - - - - - E5 - B5 - - A5 - - G5 -', 'G5 - - - E5 - C5 - E5 - - - G5 - - -', 'A5 - - - G5 - E5 - C5 - - - E5 - A5 -', 'F#5 - - - - - D#5 - B4 - D#5 - F#5 - B5 -'], M1c = ['Em', 'C', 'G', 'D', 'Em', 'C', 'Am', 'B'];
  const M2 = ['G5 - - - - - E5 - G5 - - - C6 - - -', 'A5 - - - - - F#5 - A5 - - - D6 - - -', 'B5 - - - - - G5 - E5 - - - G5 - B5 -', 'D6 - - - - - B5 - G5 - - - B5 - D6 -', 'E6 - - - D6 - C6 - G5 - - - C6 - E6 -', 'D6 - - - C6 - A5 - F#5 - - - A5 - D6 -', 'D#6 - - - - - B5 - F#5 - - - B5 - D#6 -', 'E6 - - - - - - - B5 - - - E6 - - -'], M2c = ['C', 'D', 'Em', 'G', 'C', 'D', 'B', 'Em'];
  const M3 = ['E4 - - - . . E4 F4 - - - - . . . .', 'E4 - - - . . E4 G4 - - - - . . F#4 F4', 'C5 - - - . . C5 D5 - - - - . . . .', 'B4 - - - D#5 - - - F#5 - - - B5 - - -'], M3c = ['Em', 'Em', 'C', 'B'];
  const steel = [...phrase(M0, M0c, 0), ...phrase(M1, M1c, 1), ...phrase(M0, M0c, 0), ...phrase(M2, M2c, 2), ...phrase(M3, M3c, 3), ...phrase(M1, M1c, 1), ...phrase(M2, M2c, 2, 2)];
  // ---- Erathema Pl: "No Standing Any Time", the same band on a different street, original, in A minor and quicker
  Object.assign(MC, { F: [41, 4], Dm: [38, 3], E: [40, 4] });
  const S0 = ['A4 . A4 C5 . A4 E5 . D5 . C5 . A4 G4 A4 .', 'A4 . A4 C5 . A4 F5 . E5 . C5 . A4 C5 D5 .', 'B4 . B4 D5 . B4 G5 . F5 . D5 . B4 D5 E5 .', 'E5 - - - G#4 - B4 - E5 - - - D5 C5 B4 G#4'], S0c = ['Am', 'F', 'G', 'E'];
  const S1 = ['A5 - - - - - G5 - E5 - - - C5 - E5 -', 'F5 - - - - - E5 - C5 - - - A4 - C5 -', 'E5 - - - G5 - - - C6 - - - G5 - E5 -', 'D5 - - - - - B4 - D5 - - - G5 - - -', 'A5 - - - - - B5 - C6 - - - B5 - A5 -', 'A5 - - - F5 - - - C5 - - - F5 - A5 -', 'F5 - - - D5 - F5 - A5 - - - F5 - D5 -', 'E5 - - - - - - - G#5 - - - B5 - - -'], S1c = ['Am', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'E'];
  const S2 = ['A5 - - - - - C6 - A5 - - - F5 - - -', 'B5 - - - - - D6 - B5 - - - G5 - - -', 'C6 - - - B5 - A5 - E5 - - - A5 - C6 -', 'G5 - - - - - E5 - C6 - - - G5 - - -', 'A5 - - - C6 - - - F5 - - - A5 - C6 -', 'D6 - - - C6 - B5 - G5 - - - B5 - D6 -', 'E6 - - - - - D6 - B5 - - - G#5 - B5 -', 'A5 - - - - - - - E5 - - - A5 - - -'], S2c = ['F', 'G', 'Am', 'C', 'F', 'G', 'E', 'Am'];
  const S3 = ['A4 - - - . . A4 C5 - - - - . . . .', 'A4 - - - . . A4 D5 - - - - . . C5 B4', 'F4 - - - . . F4 A4 - - - - . . . .', 'E4 - - - G#4 - - - B4 - - - E5 - - -'], S3c = ['Am', 'Am', 'F', 'E'];
  const kerb = [...phrase(S0, S0c, 0), ...phrase(S2, S2c, 2), ...phrase(S0, S0c, 0), ...phrase(S1, S1c, 1), ...phrase(S3, S3c, 3), ...phrase(S2, S2c, 2), ...phrase(S1, S1c, 1), ...phrase(S2, S2c, 2, 2)];
  function metalStep(t, dur, metal) {
    const B = metal[(step >> 4) % metal.length], s = step & 15, C = MC[B.c[0]], k = B.k, up = B.up, n = B.n[s], big = k === 2, slow = k === 3, lo = C[0] + up, fill = B.last && s > 11, tri = [0, C[1], 7];
    const chug = (m, len, v) => { for (const [x, q] of [[0, 1], [7, .8], [12, .6]]) for (const d of [-9, 9]) held('sawtooth', m + x, t, len, v * q, gtrBus, .003, d); };
    if (n !== '.' && n !== '-') { // the tune: full brass, a screaming lead an octave under or over, choir on the chorus
      const L = dur * run(B.n, s) * .95, m = midi(n) + up;
      for (const d of [-7, 7]) held('sawtooth', m, t, L, .2, brassBus, .01, d); held('sawtooth', m - 12, t, L, .2, brassBus, .01, 4); sung(m, t, L, .15, reedBus, 'sawtooth', .03); held('sawtooth', m, t, L, .1, stringBus, .012, -5);
      if (big) { held('sawtooth', m - 12, t, L, .15, choirBus, .04, 8); held('sawtooth', m, t, L, .13, choirBus, .04, -8); } if (slow) for (const x of [-24, -17, -12]) held('sawtooth', m + x, t, L, .13, brassBus, .008, x);
    }
    if (s === 0) for (const x of tri) { let m = lo + 24 + x; while (m > 71) m -= 12; while (m < 57) m += 12; for (const d of [-9, 8]) held('sawtooth', m, t, dur * 15.6, big ? .12 : .07, choirBus, .05, d); if (k) held('sawtooth', m, t, dur * 15.6, .045, stringBus, .06, 5); } // choir behind it all
    // guitars: galloping palm mutes with open chords on the accents
    if (slow) { if ([0, 6, 7].includes(s)) chug(lo, dur * (s === 0 ? 3.6 : s === 6 ? .8 : 4), .3); } else if (big) { if (s % 8 === 0) chug(lo, dur * 5.6, .27); else if (s % 8 > 5) chug(lo, dur * .75, .27); } else if (s % 4 !== 1) chug(lo, dur * (s % 8 === 0 ? 1.7 : .5), s % 4 ? .2 : .3);
    if (slow ? [0, 6, 7].includes(s) : s % 4 !== 1) { held('sawtooth', lo, t, dur * (s % 4 ? .7 : 1.5), .28, bassBus, .004); held('triangle', lo, t, dur * (s % 4 ? .7 : 1.5), .3, bassBus, .004); }
    if (!slow || B.last) { const o = [0, 7, 12, 7, 12 + C[1], 12, 7, 12][s & 7]; held('sawtooth', lo + 24 + o, t, dur * .55, s % 4 ? .06 : .1, stringBus, .004, 5); } // racing strings
    // drums: rock kit, double kicks under the chorus, war drums everywhere
    if (fill) { snare(t, .4 + (s - 11) * .12); drum(t, .6, s % 2); } else if (slow) { if ([0, 6, 7].includes(s)) { kick(t, 1); drum(t, 1, 1); osc('sine', 70, 28, t, .7, .5, drumBus); } if (s === 8) snare(t, .8); if (s > 9 && s % 2 === 0) drum(t, .45, 0); }
    else { if (big ? s % 2 === 0 || s % 8 === 7 : [0, 3, 6, 8, 11, 14].includes(s)) kick(t, s % 4 ? .62 : 1); if (s % 8 === 4) snare(t, .9); if ([0, 3, 6, 10, 13].includes(s)) drum(t, s ? .4 : .75, s % 2 === 0); hiss(t, s % 4 ? .03 : .11, s % 4 ? .1 : .24, 'highpass', 6800, 7800, .7, drumBus); }
    if (s === 0 && (B.i === 0 || (big && B.i % 2 === 0))) { cymbal(t, B.i ? .26 : .5, B.i ? 1.1 : 2); if (!B.i) osc('sine', 88, 26, t, .9, .8, drumBus); } if (slow && B.last && s % 2 === 0) hiss(t, dur * 2, .06 + s * .018, 'highpass', 3000 + s * 250, 5000 + s * 250, .6, drumBus); // the rise back in
  }

  // ---- Clem's yard: "Over the Back Fence", an original bush-band stomper in G. Sixteen to the bar
  const YC = { G: [43, 4], C: [36, 4], D: [38, 4], Em: [40, 3], Am: [45, 3] };
  const Y0 = ['E4 - G4 E4 . E4 A4 - B4 - A4 G4 E4 - . .', 'G4 - B4 G4 . G4 D5 - E5 - D5 B4 G4 - . .', 'C5 - E5 C5 . C5 G4 - A4 - G4 E4 C5 - D5 -', 'D5 - - - F#5 - - - A5 - - - . . . .'], Y0c = ['Em', 'G', 'C', 'D'];
  const Y1 = ['G4 - B4 D5 G5 - D5 - E5 - D5 B4 D5 - B4 A4', 'G4 - A4 B4 D5 - B4 - A4 - G4 A4 B4 - A4 -', 'C5 - E5 G5 E5 - C5 - E5 - G5 E5 D5 - C5 -', 'D5 - F#5 A5 F#5 - D5 - A4 - B4 C5 D5 - C5 A4', 'G4 - B4 D5 G5 - D5 - E5 - D5 B4 D5 - B4 A4', 'E5 - G5 B5 A5 - G5 - E5 - G5 E5 D5 - B4 -', 'C5 - D5 E5 G5 - E5 - D5 - F#5 - A5 - F#5 -', 'G5 - - - D5 - B4 - G4 - - - . . . .'], Y1c = ['G', 'Em', 'C', 'D', 'G', 'Em', 'C/D', 'G'];
  const Y2 = ['E5 - - - - - G5 - E5 - - - D5 - C5 -', 'F#5 - - - - - A5 - F#5 - - - E5 - D5 -', 'G5 - - - - - B5 - D5 - - - G5 - A5 -', 'B5 - - - - - A5 - G5 - - - E5 - - -', 'C6 - - - B5 - A5 - G5 - - - E5 - G5 -', 'A5 - - - G5 - F#5 - D5 - - - F#5 - A5 -', 'B5 - - - - - D6 - B5 - A5 - G5 - - -', 'A5 - - - - - - - D5 - E5 - F#5 - A5 -'], Y2c = ['C', 'D', 'G', 'Em', 'C', 'D', 'G', 'D'];
  const bush = [...phrase(Y0, Y0c, 0), ...phrase(Y1, Y1c, 1), ...phrase(Y2, Y2c, 2), ...phrase(Y0, Y0c, 0), ...phrase(Y1, Y1c, 3), ...phrase(Y2, Y2c, 2), ...phrase(Y2, Y2c, 4, 2)];
  function strum(t, C, up, v, down) { const R = C[0] + up, S = [R, R + 7, R + 12, R + 12 + C[1], R + 19, R + 24]; (down ? S : S.slice(2).reverse()).forEach((m, i) => { while (m < 45) m += 12; const T = t + i * .008; osc('sawtooth', mf(m), mf(m), T, .3, v * .6, keyBus); osc('triangle', mf(m) * 1.003, mf(m), T, .42, v, keyBus); }); hiss(t, .03, v * .5, 'highpass', 3600, 3000, .7, keyBus); }
  function kooka(t) { for (let i = 0; i < 15; i++) { const T = t + i * .095 + (i > 9 ? .05 * (i - 9) : 0), u = Math.sin(i / 14 * Math.PI), f = 620 + u * 520 + (i % 2) * 130, v = .09 + u * .13; osc('sawtooth', f, f * 1.35, T, .07, v, reedBus); osc('triangle', f * 1.02, f * 1.3, T, .07, v, reedBus); } } // a kookaburra having a laugh at you
  function bushStep(t, dur) {
    const B = bush[(step >> 4) % bush.length], s = step & 15, C = YC[B.c[s > 7 && B.c[1] ? 1 : 0]], k = B.k, up = B.up, n = B.n[s], big = k === 2 || k === 4, stop = B.last && s > 11 && k !== 4;
    if (n !== '.' && n !== '-') {
      const L = dur * run(B.n, s) * .95, m = midi(n) + up;
      if (k === 0) { sung(m, t, L, .3, reedBus, 'sawtooth', .07); sung(m - 12, t, L, .26, reedBus, 'square', .07); held('sawtooth', m - 12, t, L, .09, brassBus, .01, 7); } // slide guitar growl
      if (k === 1 || k === 3) { sung(m, t, L, .27, reedBus, 'sawtooth', .015); held('sawtooth', m, t, L, .1, stringBus, .01, 6); if (k === 3) { sung(m - 12, t, L, .17, reedBus, 'square', .02); held('sawtooth', m + 12, t, L, .045, stringBus, .01, -6); } } // fiddle, then the squeezebox joins in
      if (big) { sung(m, t, L, .28, reedBus, 'square', .045); for (const dt of [-7, 7]) held('sawtooth', m, t, L, .12, brassBus, .02, dt); held('sawtooth', m - 12, t, L, .13, brassBus, .02, 4); held('sawtooth', m + (k === 4 ? 12 : 0), t, L, .07, stringBus, .03, -9); if (k === 4) held('sawtooth', m, t, L, .08, choirBus, .05, 9); } // mouth organ and the whole pub on the chorus
    }
    if (big && s === 0) for (const x of [0, C[1], 7]) { let m = C[0] + up + 24 + x; while (m > 71) m -= 12; while (m < 58) m += 12; for (const dt of [-9, 8]) held('sawtooth', m, t, dur * 15.6, .085, choirBus, .06, dt); held('sawtooth', m, t, dur * 15.6, .035, stringBus, .1, 4); }
    if (!stop) {
      if (s % 2 === 0) strum(t, C, up, [.13, 0, .06, 0, .15, 0, .07, .05, .11, 0, .07, 0, .15, 0, .08, .05][s] * (big ? .9 : 1), s % 4 === 0);
      if ([0, 3, 6, 8, 11, 14].includes(s)) { let m = C[0] + up + (s === 6 || s === 14 ? 7 : 0); if (m > 46) m -= 12; held('triangle', m, t, dur * 1.7, .36, bassBus, .006); held('sawtooth', m, t, dur * 1.5, .24, bassBus, .006); }
      if (s % 8 === 0 || s === 6 || (big && s === 14)) { kick(t, s % 8 ? .6 : 1); if (s % 8 === 0) drum(t, big ? .5 : .32, 1); } if (s % 8 === 4) { snare(t, .62); for (const x of [0, .012, .026]) hiss(t + x, .06, .34, 'bandpass', 1500, 1200, .9, drumBus); } // boots and claps
      hiss(t, s % 4 === 2 ? .075 : .03, s % 4 === 2 ? .27 : s % 2 ? .07 : .12, 'highpass', 6200, 8200, .8, drumBus); if (s % 4 === 2) for (const f of [4100, 5300]) osc('square', f, f * .99, t, .05, .014, drumBus); // lagerphone
    } else { drum(t, .4 + (s - 11) * .12, s === 15); snare(t, .3 + (s - 11) * .1); }
    if (s === 0 && B.i === 0) { cymbal(t, big ? .42 : .26, 1.5); if (k === 0) kooka(t + .1); } if (big && s === 0 && B.i === 4) cymbal(t, .3, 1.2);
  }

  // ---- Maccas: "Large Chips, No Rush", original, G major, bright and quick
  const C0 = ['G4 . G4 B4 . G4 D5 . B4 . G4 . A4 B4 D5 .', 'F4 . F4 A4 . F4 C5 . A4 . F4 . G4 A4 C5 .', 'C5 . C5 E5 . C5 G5 . E5 . C5 . D5 E5 G5 .', 'D5 - - . F#5 - - . A5 - - - D5 E5 F#5 .'], C0c = ['G', 'F', 'C', 'D'];
  const C1 = ['B5 - - A5 - - G5 - D5 - - - G5 - B5 -', 'B5 - - G5 - - E5 - B4 - - - E5 - G5 -', 'G5 - - E5 - - C5 - G5 - - - C6 - G5 -', 'A5 - - F#5 - - D5 - A5 - - - D6 - - -', 'D6 - - B5 - - G5 - B5 - - - D6 - G5 -', 'E6 - - B5 - - G5 - B5 - - - E6 - B5 -', 'C6 - - A5 - - E5 - A5 - - - C6 - E6 -', 'D6 - - - - - A5 - F#5 - A5 - D6 - F#6 -'], C1c = ['G', 'Em', 'C', 'D', 'G', 'Em', 'Am', 'D'];
  const C2 = ['E5 - - - G5 - C6 - - - B5 - G5 - - -', 'F#5 - - - A5 - D6 - - - C6 - A5 - - -', 'G5 - - - B5 - D6 - - - B5 - G5 - - -', 'G5 - - - B5 - E6 - - - D6 - B5 - - -', 'C6 - - - E6 - G5 - - - C6 - E6 - - -', 'D6 - - - C6 - A5 - - - F#5 - A5 - - -', 'F5 - - - A5 - C6 - - - F6 - C6 - A5 -', 'G5 - - - - - - - D5 - - - G5 - - -'], C2c = ['C', 'D', 'G', 'Em', 'C', 'D', 'F', 'G'];
  const C3 = ['G4 - - - . . G4 A4 - - - - . . . .', 'G4 - - - . . G4 C5 - - - - . . B4 A4', 'E4 - - - . . E4 G4 - - - - . . . .', 'D4 - - - F#4 - - - A4 - - - D5 - - -'], C3c = ['G', 'G', 'C', 'D'];
  const fries = [...phrase(C0, C0c, 0), ...phrase(C1, C1c, 1), ...phrase(C0, C0c, 0), ...phrase(C2, C2c, 2), ...phrase(C3, C3c, 3), ...phrase(C1, C1c, 1), ...phrase(C2, C2c, 2)];
  // ---- Market Square: "Extra Breadsticks", original, A minor, strutting along on a half-time chorus
  const Q0 = ['A4 - . A4 C5 - . A4 E5 - D5 C5 - A4 G4 .', 'A4 - . A4 C5 - . D5 E5 - G5 E5 - D5 C5 .', 'F4 - . F4 A4 - . F4 C5 - B4 A4 - F4 G4 .', 'E4 - G#4 - B4 - E5 - D5 - B4 - G#4 - . .'], Q0c = ['Am', 'Am', 'F', 'B'];
  const Q1 = ['E5 - - C5 - - A4 - C5 - D5 - E5 - G5 -', 'F5 - - C5 - - A4 - C5 - - - F5 - E5 -', 'D5 - - B4 - - G4 - B4 - C5 - D5 - F5 -', 'E5 - - - - - G5 - C5 - - - E5 - - -', 'A5 - - E5 - - C5 - E5 - G5 - A5 - - -', 'A5 - - F5 - - C5 - F5 - G5 - A5 - C6 -', 'B5 - - G5 - - D5 - G5 - - - B5 - D6 -', 'C6 - - - B5 - - - A5 - - - . . . .'], Q1c = ['Am', 'F', 'G', 'C', 'Am', 'F', 'G', 'Am'];
  const Q2 = ['C6 - - - A5 - F5 - - - A5 - C6 - - -', 'D6 - - - B5 - G5 - - - B5 - D6 - - -', 'E6 - - - C6 - A5 - - - C6 - E6 - - -', 'E6 - - - D6 - C6 - B5 - - - G5 - - -', 'F6 - - - E6 - C6 - A5 - - - C6 - - -', 'D6 - - - C6 - B5 - G5 - - - B5 - - -', 'A5 - - - C6 - E6 - - - D6 - C6 - B5 -', 'A5 - - - - - - - E5 - - - A5 - - -'], Q2c = ['F', 'G', 'Am', 'C', 'F', 'G', 'Am', 'Am'];
  const Q3 = ['A4 - - - . . E4 A4 - - - - . . . .', 'F4 - - - . . C4 F4 - - - - . . . .', 'G4 - - - . . D4 G4 - - - - . . . .', 'E4 - - - G#4 - - - B4 - - - E5 - - -'], Q3c = ['Am', 'F', 'G', 'B'];
  const bread = [...phrase(Q0, Q0c, 0), ...phrase(Q1, Q1c, 1), ...phrase(Q2, Q2c, 2), ...phrase(Q3, Q3c, 3), ...phrase(Q0, Q0c, 0), ...phrase(Q1, Q1c, 1), ...phrase(Q2, Q2c, 2)];
  // ---- Allan's shed: "Steel Shelf Sumo", original, B minor on the five-note scale: shamisen plucks, bamboo flute, taiko and slap bass
  const AC_ = { Bm: [35, 3], G: [31, 4], Em: [40, 3], A: [33, 4], 'F#m': [42, 3] };
  const A0 = ['B4 . B4 A4 . F#4 A4 . B4 . D5 . B4 - . .', 'E5 . D5 B4 . A4 B4 . F#4 . A4 . B4 - . .', 'B4 . B4 D5 . E5 F#5 . E5 . D5 . E5 - . .', 'F#5 . E5 D5 . B4 A4 . B4 - - - . . . .'], A0c = ['Bm', 'Bm', 'A', 'Bm'];
  const A1 = ['F#5 - - - - - E5 - D5 - E5 - F#5 - - -', 'A5 - - - F#5 - E5 - D5 - - - B4 - - -', 'E5 - - - - - F#5 - E5 - D5 - B4 - - -', 'A4 - B4 - D5 - E5 - F#5 - - - . . . .', 'B5 - - - - - A5 - F#5 - - - A5 - B5 -', 'D6 - - - B5 - A5 - F#5 - - - E5 - - -', 'E5 - F#5 - A5 - F#5 - E5 - D5 - E5 - A4 -', 'B4 - - - - - - - . . F#4 A4 B4 D5 E5 F#5'], A1c = ['Bm', 'G', 'Em', 'F#m', 'Bm', 'G', 'A', 'Bm'];
  const A2 = ['B5 . A5 F#5 . . A5 . F#5 . E5 D5 . . E5 .', 'F#5 . E5 D5 . . E5 . D5 . B4 A4 . . B4 .', 'D5 . E5 F#5 . . A5 . B5 . A5 F#5 . . E5 .', 'F#5 - . A5 - . B5 - - - - - . . . .'], A2c = ['Bm', 'A', 'G', 'F#m'];
  const A3 = ['B4 . . . . . F#4 . A4 . . . . . . .', 'B4 . . . . . D5 . E5 . . . . . . .', 'F#5 . . . . . E5 . D5 . . . . . . .', 'E5 . D5 . B4 . A4 . F#4 . A4 . B4 . D5 .'], A3c = ['Bm', 'G', 'Em', 'F#m'];
  const cabinet = [...phrase(A0, A0c, 0), ...phrase(A0, A0c, 1), ...phrase(A1, A1c, 2), ...phrase(A2, A2c, 1), ...phrase(A2, A2c, 1), ...phrase(A3, A3c, 3), ...phrase(A1, A1c, 2), ...phrase(A0, A0c, 1)];
  function slap(m, t, len, v) { const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = mf(m); f.type = 'lowpass'; f.Q.value = 5; f.frequency.setValueAtTime(2400, t); f.frequency.exponentialRampToValueAtTime(260, t + .11); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.setValueAtTime(v * .8, t + len * .8); g.gain.linearRampToValueAtTime(0, t + len + .02); o.connect(f); f.connect(g); g.connect(bassBus); o.start(t); o.stop(t + len + .05); osc('sine', mf(m), mf(m), t, len + .06, v * .7, bassBus); }
  function pluck(m, t, v) { osc('sawtooth', mf(m) * 1.02, mf(m), t, .26, v, reedBus); osc(pulse12, mf(m), mf(m), t, .32, v * .7, reedBus); osc('triangle', mf(m), mf(m), t, .2, v * .15, keyBus); hiss(t, .014, v * .8, 'bandpass', 3200, 2400, 2, reedBus); } // plectrum on a tight string
  function flute(m, t, L, v) { sung(m, t, L, v * .55, keyBus, 'sine', .035); sung(m, t, L, v * 1.1, reedBus, 'triangle', .035); sung(m + 12, t, L, v * .7, reedBus, 'sine', .035); hiss(t, Math.min(.12, L), v * .35, 'bandpass', mf(m) * 2, mf(m) * 2.1, 5, reedBus); }
  function cabinetStep(t, dur) {
    const B = cabinet[(step >> 4) % cabinet.length], s = step & 15, C = AC_[B.c[0]], k = B.k, n = B.n[s], fill = B.last && s > 11; let lo = C[0]; if (lo > 40) lo -= 12; if (lo < 33) lo += 12;
    if (n !== '.' && n !== '-') { const L = dur * run(B.n, s) * .94, m = midi(n);
      if (k === 2) { flute(m, t, L, .18); held('sawtooth', m - 12, t, L, .07, brassBus, .03, 6); sung(m, t + dur * 3, L * .6, .05, keyBus, 'sine', .02); }
      else { pluck(m, t, .62); pluck(m + 12, t, .3); if (k === 1) { held('sawtooth', m, t, dur * .9, .09, brassBus, .005, 6); held('square', m, t, dur * .9, .09, reedBus, .004); } if (L > dur * 1.5) { pluck(m, t + dur, .15); pluck(m, t + dur * 1.5, .1); } } }
    if (k === 2 && s % 2 === 0) pluck(C[0] + (C[0] < 36 ? 24 : 12) + [0, 7, 12, 7, 12, 7, 0, 7][s >> 1], t, .22); // strings ticking over under the flute
    if (k !== 3) for (const [at, o, l] of [[0, 0, 1.4], [3, 12, .6], [4, 0, .8], [6, 0, .8], [8, 7, .9], [10, 0, .8], [11, 12, .6], [14, 7, .8]]) if (s === at && !fill) slap(lo + o, t, dur * l, .17);
    if (k === 1 && [0, 6, 12].includes(s) && !fill) for (const x of [0, 7, 12]) { let m = C[0] + 24 + x; while (m > 71) m -= 12; while (m < 57) m += 12; for (const dt of [-8, 8]) held('sawtooth', m, t, dur, .06, brassBus, .005, dt); }
    if (k === 3) { const T = [1, 0, .4, .5, .8, 0, .5, .4, 1, .4, .5, 0, .8, .5, .6, .7][s]; if (T) drum(t, T * .8, s % 4 === 0); if (s % 8 === 4) for (const f of [1900, 2450]) osc('square', f, f * .98, t, .06, .07, drumBus); if (B.last) snare(t, .1 + s * .03); }
    else if (fill) { drum(t, .75, s % 2); snare(t, .25 + (s - 12) * .12); }
    else { if ([0, 6, 8].includes(s) || (s === 11 && k)) kick(t, s % 8 ? .65 : .95); if (s % 8 === 4) { snare(t, .8); } if ([0, 3, 10, 14].includes(s)) drum(t, s ? .42 : .7, s === 0 || s === 10); if (s === 2 || s === 7 || s === 13) for (const f of [1900, 2450]) osc('square', f, f * .98, t, .04, .035, drumBus); hiss(t, .035, s % 4 === 2 ? .16 : .07, 'highpass', 5600, 7000, .8, drumBus); }
    if (s === 0 && B.i === 0) { cymbal(t, .3, 1.5); osc('sine', 130, 48, t, .9, .6, drumBus); }
  }
  // ---- the versus screen: "Two Names, One Winner", original, A minor. A drum run-up, a stab as VS lands, a second that hangs there, then three quick punches
  const VQ = { 4: [[48, 60, 63, 67, 72], 3.2], 8: [[44, 56, 63, 68, 75], 11], 20: [[43, 55, 62, 67, 74], 1.5], 23: [[44, 56, 63, 68, 75], 1.3], 25: [[46, 58, 65, 70, 77], 1.6], 28: [[48, 60, 67, 72, 79], 9] };
  function versusStep(t, dur) {
    if (step > 31) return; const q = VQ[step];
    if (q) { const [N_, n] = q, L = dur * n, big = n > 5; N_.forEach((m0, i) => { const m = m0 - 3; for (const dt of [-9, 0, 8]) held('sawtooth', m, t, L, i ? .085 : .12, brassBus, .005, dt); if (big) { held('sawtooth', m, t, L, .05, choirBus, .05, i * 3); if (i > 1) held('sawtooth', m + 12, t, L, .03, stringBus, .04, 5); } if (i > 1) { held('sawtooth', m, t, L, .26, reedBus, .004, -4); held('square', m + 12, t, L, .15, reedBus, .004, 4); } }); held('sawtooth', N_[0] - 3, t, L, .2, bassBus, .005); osc('sine', mf(N_[0] - 3), mf(N_[0] - 3), t, L * .6 + .1, .22, bassBus); osc(pulse25, mf(N_[4] - 3), mf(N_[4] - 3), t, Math.max(.16, L), .06, reedBus, big); kick(t, 1); drum(t, big || step === 4 ? .95 : .6, 1); snare(t, big ? .8 : .55); }
    if (step === 4 || step === 8 || step === 28) { cymbal(t, step === 28 ? .5 : .38, step === 28 ? 1.9 : 1.4); osc('sine', 92, 26, t, .8, .7, drumBus); }
    if (step < 4) { drum(t, .35 + step * .14, step > 1); snare(t, .18 + step * .14); }
    if (step > 8 && step < 20) { for (const m of [65, 72]) held('sawtooth', m + (step % 2 ? 0 : 1), t, dur * .8, .035 + (step - 8) * .003, stringBus, .006); if (step % 4 === 0) drum(t, .4, 1); if (step > 15) snare(t, .1 + (step - 15) * .08); } // strings shivering under the long one
  }
  // ---- Allan's shed now: "Redline", original
  const RC_ = { Dm: [38, 3], Bb: [34, 4], Gm: [31, 3], C: [36, 4], Eb: [39, 4], F: [41, 4], A: [33, 4], Am: [33, 3] };
  const R0 = ['. . . . . . . . . . . . . . . .', '. . . . . . . . . . . . . . . .', '. . . . . . . . . . . . . . . .', '. . . . . . . . . . . . A4 - C5 -'], R0c = ['Dm', 'Dm', 'Gm', 'A'];
  const R1 = ['D5 - - - - - - - - - A4 - - - - -', 'G4 - - - - - - - - - - - Bb4 - - -', 'F5 - - - - - Eb5 - - - - - D5 - - -', 'C5 - - - - - - - - - - - A4 - - -', 'D5 - - - - - - - - - F5 - - - - -', 'G5 - - - - - - - - - - - F5 - - -', 'Eb5 - - - - - G5 - - - - - Bb5 - - -', 'A5 - - - - - - - - - - - . . . .'], R1c = ['Dm', 'Gm', 'Eb', 'Am', 'Dm', 'Gm', 'Eb', 'A'];
  const R2 = ['D6 - - - - - C6 - - - - - A5 - - -', 'Bb5 - - - - - - - - - G5 - A5 - Bb5 -', 'C6 - - - - - Bb5 - - - - - G5 - - -', 'A5 - - - - - - - - - - - E5 - G5 -', 'F5 - - - - - A5 - - - - - D6 - - -', 'Eb6 - - - - - - - - - D6 - C6 - Bb5 -', 'D6 - - - - - Bb5 - - - - - G5 - - -', 'A5 - - - - - - - - - - - - - . .'], R2c = ['Dm', 'Gm', 'C', 'Am', 'F', 'Eb', 'Gm', 'A'];
  const R3 = ['A4 - - - - - - - - - - - - - - -', 'Bb4 - - - - - - - - - - - - - - -', 'D5 - - - - - - - - - - - - - - -', 'E5 - - - - - - - - - - - - - - -'], R3c = ['Dm', 'Bb', 'Gm', 'A'];
  const redline = [...phrase(R0, R0c, 0), ...phrase(R1, R1c, 1), ...phrase(R2, R2c, 2), ...phrase(R3, R3c, 3), ...phrase(R1, R1c, 1), ...phrase(R2, R2c, 2)];
  function engine(type, m, t, len, v, f0, f1, q, bus, dt) { const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = type; o.frequency.value = mf(m); o.detune.value = dt || 0; f.type = 'lowpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.setValueAtTime(v * .85, t + len * .7); g.gain.linearRampToValueAtTime(0, t + len + .02); o.connect(f); f.connect(g); g.connect(bus); o.start(t); o.stop(t + len + .04); }
  function raceStep(t, dur) {
    const at = (step >> 4) % redline.length, B = redline[at], s = step & 15, C = RC_[B.c[0]], k = B.k, n = B.n[s], big = k === 1 || k === 2, prog = ((step & 127) / 127), fill = B.last && s > 11, third = C[1], LV = k === 0 ? 2.5 : k === 3 ? 1.95 : 1.68; let lo = C[0]; while (lo > 40) lo -= 12; while (lo < 31) lo += 12;
    // the motor: sixteenths leaning on the beat, the tone opening up as each section goes on
    const acc = [1, .45, .6, .5, .85, .45, .7, .5, .95, .45, .6, .75, .8, .5, .7, .6][s], open = (k === 3 ? 300 : k === 0 ? 420 : 700) + prog * (k === 2 ? 1900 : 1300), fig = [0, 0, 12, 0, 7, 0, 12, 0, 0, 12, 0, 7, 0, third + 12, 12, 7][s];
    engine('sawtooth', lo + 12 + fig, t, dur * .8, .085 * (k === 0 ? 1.5 : 1.1) * acc, open * 1.6, open * .5, 7, bassBus, -6); engine('sawtooth', lo + 12 + fig, t, dur * .8, .07 * LV * acc, open * 1.9, open * .6, 5, reedBus, 7);
    if (k !== 3 || s < 2) { const on = s % 4; if (on || !big) osc('sine', mf(lo), mf(lo), t, dur * 1.05, (on === 0 ? .3 : .26) * (big ? 1.1 : .9), bassBus); engine('square', lo, t, dur * .9, .05 * acc, 520, 160, 2, bassBus); } // the low end ducks out of the way of the kick
    if (big && s % 2 === 0) { const a = [0, 7, 12, third + 12, 19, 12, 24, 19][s >> 1]; engine('square', C[0] + 24 + a - (C[0] > 38 ? 12 : 0), t, dur * .6, (.03 + prog * .02) * LV, 2200, 900, 3, reedBus, 5); } // high ticking sequence
    if (n !== '.' && n !== '-') { const L = dur * run(B.n, s) * .97, m = midi(n); if (k === 3) { sung(m, t, L, .09 * LV, keyBus, 'sine', .2); held('sawtooth', m, t, L, .035 * LV, brassBus, .3, 9); } else { for (const d of [-9, 0, 9]) held('sawtooth', m - 12, t, L, .075 * LV, brassBus, .03, d); held('sawtooth', m, t, L, (k === 2 ? .07 : .045) * LV, brassBus, .04, -7); if (k === 2) { held('sawtooth', m + 12, t, L, .025 * LV, reedBus, .08, 8); sung(m, t, L, .07 * LV, keyBus, 'triangle', .05); } } }
    if (s === 0 && k) for (const x of [0, third, 7]) { let m = C[0] + 24 + x; while (m > 69) m -= 12; while (m < 54) m += 12; for (const d of [-10, 10]) held('sawtooth', m, t, dur * 15.4, (k === 2 ? .032 : .022) * LV, brassBus, k === 3 ? .5 : .12, d); } // wide strings underneath
    if (big && s === 0 && B.i % 2 === 0) for (const d of [-12, 0, 12]) { held('sawtooth', lo, t, dur * 7, .09, brassBus, .015, d); } // the big low brass hit
    if (big) { if (s % 4 === 0 && !(fill && s > 12)) kick(t, 1); if (s % 8 === 4) snare(t, .75); if ([0, 3, 6, 10, 11, 14].includes(s)) drum(t, [.9, 0, 0, .5, 0, 0, .65, 0, 0, 0, .7, .45, 0, 0, .6][s], s === 0 || s === 10); hiss(t, .03, s % 4 === 2 ? .2 : .08, 'highpass', 6500, 8000, .8, drumBus); if (k === 2 && s % 4 === 2) hiss(t, .09, .1, 'highpass', 7000, 9000, .7, drumBus); }
    else if (k === 0) { if (s === 0 || s === 3) kick(t, s ? .5 : .8); hiss(t, .02, s % 2 ? .05 : .1, 'highpass', 7000, 8000, .8, drumBus); if (B.i >= 2 && s % 4 === 0) drum(t, .4 + s * .02, s === 0); }
    else { if (s === 0 || s === 3) drum(t, s ? .55 : .9, !s); if (B.last) snare(t, .08 + s * .05); else if (s % 4 === 0) hiss(t, .02, .12, 'highpass', 7000, 8000, .8, drumBus); }
    if (B.last && s === 0) hiss(t, dur * 16, .16, 'bandpass', 500, 5200, 1.4, drumBus); // revving up into the next part
    if (fill && big) { drum(t, .8, s % 2); snare(t, .3 + (s - 12) * .15); }
    if (s === 0 && B.i === 0) { cymbal(t, k === 2 ? .42 : .3, 2); osc('sine', 110, 36, t, 1.3, .7, drumBus); }
  }
  let stage = 'shed';
  const beats = []; // when each menu beat lands, so the fire can breathe with it
  function tick() {
    if (!playing || !ac || ac.state !== 'running') return; const menu = mode === 'menu'; if (next < ac.currentTime) next = ac.currentTime + .06;
    while (next < ac.currentTime + .2) {
      if (menu) { const d = 60 / 140 / 4; if (!(step & 3)) beats.push(next); epicStep(next, d); next += d; }
      else if (mode === 'versus') { const d = 60 / 136 / 4; versusStep(next, d); next += d; }
      else if (mode === 'shed') { const d = 60 / (110 * fast) / 4; raceStep(next, d); next += d; }
      else if (mode === 'street') { const d = 60 / (166 * fast) / 4; metalStep(next, d, kerb); next += d; }
      else if (mode === 'market') { const d = 60 / (150 * fast) / 4; metalStep(next, d, bread); next += d; }
      else if (mode === 'maccas') { const d = 60 / (160 * fast) / 4; metalStep(next, d, fries); next += d; }
      else { const d = 60 / (134 * fast) / 4; bushStep(next, d); next += d; }
      step++;
    }
  }
  // ---- the announcer: always a man, Australian if this device has one, deep and unhurried. Fighters' own lines are quicker
  const MAN = /\b(lee|james|william|russell|gordon|liam|ken|neil|tim|darren|duncan|daniel|arthur|ryan|thomas|oliver|george|david|mark|guy|alex|fred|aaron|nathan|tom|evan|reed|rocko|eddy|grandpa|ralph|albert|rishi|christopher|eric|roger|steffan|brian|andrew|connor|mitchell|male)\b|x-(aub|aud|gbb|gbd|rjs|iol|iom|tpd)\b/i;
  const WOMAN = /\b(karen|catherine|natasha|matilda|olivia|hayley|annette|carly|elsie|freya|joanne|kim|tina|samantha|victoria|susan|hazel|zira|kate|serena|martha|moira|tessa|fiona|allison|ava|zoe|nicky|libby|sonia|maisie|aria|jenny|michelle|ana|emma|clara|molly|flo|sandy|shelley|grandma|kathy|veena|female)\b|x-(aua|auc|gba|gbc|gbg|fis|sfg|tpc|tpf)\b/i;
  const NOVELTY = /\b(bad news|good news|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|whisper|wobble|zarvox|bahh|junior)\b/i;
  let voices = null;
  function voice() {
    const L = speechSynthesis.getVoices(); if (!L.length) return null; if (voices && voices.n === L.length) return voices.v;
    const score = v => { const n = v.name + ' ' + (v.voiceURI || ''), g = (v.lang || '').toLowerCase().replace('_', '-'); let k = g === 'en-au' ? 100 : g === 'en-nz' ? 60 : g === 'en-gb' ? 50 : g.startsWith('en') ? 10 : -9999;
      if (NOVELTY.test(n)) k -= 2000; if (WOMAN.test(n)) k -= 1000; else if (MAN.test(n)) k += 500; if (/natural|premium|enhanced|neural|siri/i.test(n)) k += 25; if (/compact|espeak/i.test(n)) k -= 15; return k; };
    const v = [...L].sort((p, q) => score(q) - score(p))[0], n = v.name + ' ' + (v.voiceURI || ''); voices = { n: L.length, v, man: MAN.test(n) && !WOMAN.test(n) }; return v;
  }
  try { speechSynthesis.getVoices(); speechSynthesis.addEventListener('voiceschanged', () => { voices = null; }); } catch (e) {}
  function her() { const L = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); return L.find(v => /en.AU/i.test(v.lang) && WOMAN.test(v.name)) || L.find(v => WOMAN.test(v.name)) || null; }
  function say(txt, big, she) {
    if (!opt.sfx) return; // where a device won't say who's a man, the pitch drops further to make sure he sounds like one
    if (she) { try { const u = new SpeechSynthesisUtterance(txt), v = her(); if (v) u.voice = v; u.lang = v ? v.lang : 'en-AU'; u.pitch = v ? 1.05 : 1.5; u.rate = 1.12; speechSynthesis.cancel(); speechSynthesis.resume(); speechSynthesis.speak(u); } catch (e) {} return; }
    try { const u = new SpeechSynthesisUtterance(txt), v = voice(), man = v && voices.man; if (v) u.voice = v; u.lang = v ? v.lang : 'en-AU'; u.volume = 1; u.pitch = big ? (man ? .62 : .35) : man ? .9 : .5; u.rate = big ? .75 : 1.05; speechSynthesis.cancel(); speechSynthesis.resume(); speechSynthesis.speak(u); if (big) play('ann'); } catch (e) {}
  }
  return {
    init, play, say, opt, get beat() { if (!ac || mode !== 'menu' || !playing) return 0; while (beats.length > 1 && beats[1] <= ac.currentTime) beats.shift(); const d = ac.currentTime - (beats[0] ?? 0); return d >= 0 && d < .4 ? 1 - d / .4 : 0; }, get live() { return !!ac && ac.state === 'running'; }, sleep(on) { if (ac) (on ? ac.suspend() : ac.resume()).catch(() => {}); },
    music(on, restart) { const m = on === 'menu' || on === 'versus' ? on : stage; if (on && m === mode && playing && !restart) return; if (m !== mode && on) { step = 0; next = 0; beats.length = 0; } if (on) mode = m; playing = !!on; if (hall) { const g = hall.gain, t = ac.currentTime, up = !!on; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(up ? { menu: .88, versus: .62, market: .56, maccas: .56, shed: .92, yard: .475, street: .56 }[mode] : 0, t + (up ? .05 : .35)); } if (restart) step = 0; clearInterval(timer); if (on) timer = setInterval(tick, 40); },
    tempo(x) { fast = x; }, stage(id) { stage = id; },
    set(k, v) { opt[k] = v; if (ac) { mus.gain.cancelScheduledValues(ac.currentTime); mus.gain.value = opt.music ? .34 : 0; sfx.gain.value = opt.sfx ? .8 : 0; } }
  };
})();
