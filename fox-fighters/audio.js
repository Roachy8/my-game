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
  // the knockout cry: a yell that tumbles down in pitch, thrown into a long echo
  let echo;
  function cry(t, base) {
    if (!echo) { echo = ac.createGain(); const dl = ac.createDelay(1), fb = ac.createGain(), lp = ac.createBiquadFilter(), hp = ac.createBiquadFilter(), wet = ac.createGain(); dl.delayTime.value = .29; fb.gain.value = .62; lp.type = 'lowpass'; lp.frequency.value = 2300; hp.type = 'highpass'; hp.frequency.value = 260; wet.gain.value = .85; echo.connect(sfx); echo.connect(dl); dl.connect(lp); lp.connect(hp); hp.connect(fb); fb.connect(dl); hp.connect(wet); wet.connect(sfx); }
    const len = 1.25, s = t + .1, g = ac.createGain(), V = [[AH, 0], [AH, .3], [OH, .75], [UH, 1]]; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(1.15, s + .035); g.gain.setValueAtTime(1.15, s + len * .45); g.gain.exponentialRampToValueAtTime(.01, s + len); g.connect(echo);
    const F = V[0][0].map((_, i) => { const b = ac.createBiquadFilter(), q = ac.createGain(); b.type = 'bandpass'; b.Q.value = 6; for (const [v, u] of V) b.frequency[u ? 'linearRampToValueAtTime' : 'setValueAtTime'](v[i], s + u * len); q.gain.value = [1.6, 1.1, .6][i]; b.connect(q); q.connect(g); return b; });
    for (const d of [-11, 9]) { const o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(); o.type = 'sawtooth'; o.detune.value = d; o.frequency.setValueAtTime(base * 1.15, s); o.frequency.linearRampToValueAtTime(base * 1.95, s + .13); o.frequency.setValueAtTime(base * 1.95, s + .3); o.frequency.exponentialRampToValueAtTime(base * .62, s + len); l.frequency.value = 8.5; lg.gain.setValueAtTime(0, s); lg.gain.linearRampToValueAtTime(base * .07, s + len * .7); l.connect(lg); lg.connect(o.frequency); for (const b of F) o.connect(b); o.start(s); l.start(s); o.stop(s + len + .02); l.stop(s + len + .02); }
    hiss(s, .35, .4, 'bandpass', 1900, 1000, 1, echo);
  }
  const AH = [800, 1250, 2600], OH = [480, 850, 2500], EE = [320, 2200, 2900], UH = [600, 1100, 2400];

  const fx = {
    move: t => osc('square', 520, 620, t, .05, .16, sfx),
    begin: t => { osc('sine', 130, 26, t, 1.1, 1, sfx); hiss(t, 1.3, .7, 'lowpass', 5200, 200, .7, sfx); for (const f of [146.8, 220, 293.7, 440]) osc('sawtooth', f, f, t, .9, .13, sfx); hiss(t, 1.2, .25, 'highpass', 5000, 3500, .5, sfx); },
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

  // ---- original tune: "Backyard Rumble", A minor pub rock, 16 steps a bar. note, "-" hold, "." rest
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = s => 440 * 2 ** ((N[s[0]] + (s[1] === '#' ? 1 : 0) + 12 * (+s.slice(-1) + 1) - 69) / 12);
  const A1 = [
    'A4 . A4 . . E5 - D5 . C5 . A4 G4 - A4 .', '- - . . A4 . C5 . D5 . D#5 . E5 - - .',
    'G5 - . F5 . . D5 - . B4 . D5 . . F5 -', 'E5 . D5 . C5 - A4 - - . E4 . G4 . G#4 .',
    'A4 . A4 . . E5 - D5 . C5 . A4 G4 - A4 .', '- - . . A5 . G5 . E5 . D#5 . D5 - C5 .',
    'F5 - - E5 . . C5 - . A4 . C5 . F5 . .', 'E5 - . B4 . . G#4 . B4 . E5 - - - - .'];
  const B1 = [
    'C5 - - - - . B4 . A4 - . F4 . . A4 .', 'D5 - - - . . B4 . G4 - . B4 . D5 . .',
    'E5 - - . G5 - - . E5 . C5 . . G4 . .', 'A5 - - - - - . G5 . E5 . C5 A4 - - .',
    'F5 - - - - . E5 . D5 - . A4 . . D5 .', 'G5 - - - . . F5 . D5 - . B4 . G4 . .',
    'E5 . E5 . F5 . . E5 . . D5 . C5 . B4 .', 'G#4 . B4 . D5 . E5 . G#5 - - - - - . .'];
  const C1 = ['. . . . . . . . . . . . . . . .', '. . . . A5 . E5 . . . C5 . A4 . . .', '. . . . . . . . . . . . . . . .', '. . . . G5 . D5 . . . B4 . G4 . . .'];
  const song = [
    ...A1.map((l, i) => [l, ['A', 'A', 'G', 'A', 'A', 'A', 'F', 'E'][i], 0]),
    ...B1.map((l, i) => [l, ['F', 'G', 'C', 'A', 'D', 'G', 'E', 'E'][i], 1]),
    ...A1.map((l, i) => [l, ['A', 'A', 'G', 'A', 'A', 'A', 'F', 'E'][i], 0]),
    ...C1.map((l, i) => [l, ['A', 'A', 'G', 'G'][i], 2])
  ].map(([l, c, k]) => ({ n: l.split(' '), c, k }));
  const root = { A: 55, G: 49, F: 43.65, E: 41.2, C: 65.4, D: 73.4 };
  const third = { A: 1.2, G: 1.26, F: 1.26, E: 1.26, C: 1.26, D: 1.2 };

  // ---- select screen: "Fox Rising", an original battle theme in D minor: no intro, straight in at full power, lifting a tone for the finish
  let hall, bassBus, brassBus, stringBus, choirBus, drumBus, mode = 'fight';
  function buildHall() { // everything runs through one big synthetic room
    hall = ac.createGain(); hall.gain.value = 0; hall.connect(mus);
    const wet = ac.createConvolver(), len = ac.sampleRate * 2.4 | 0, ir = ac.createBuffer(2, len, ac.sampleRate), wg = ac.createGain(); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2; } wet.buffer = ir; wg.gain.value = .5; wet.connect(wg); wg.connect(hall);
    const bus = (dry, send, ...f) => { const i = ac.createGain(), o = ac.createGain(), w = ac.createGain(); o.gain.value = dry; w.gain.value = send; if (!f.length) i.connect(o); for (const [type, hz, q, v] of f) { const b = ac.createBiquadFilter(), bg = ac.createGain(); b.type = type; b.frequency.value = hz; b.Q.value = q; bg.gain.value = v; i.connect(b); b.connect(bg); bg.connect(o); } o.connect(hall); o.connect(w); w.connect(wet); return i; };
    brassBus = bus(1, .5, ['lowpass', 2300, .8, 1]); stringBus = bus(.9, .4, ['lowpass', 3000, .6, 1]); choirBus = bus(1, .8, ['bandpass', 730, 5, 1.5], ['bandpass', 1120, 7, 1], ['bandpass', 2700, 8, .45], ['lowpass', 420, .5, .35]); drumBus = bus(1.15, .3); bassBus = bus(1, .06, ['lowpass', 950, 1.4, 1]);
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
  const beats = []; // when each menu beat lands, so the fire can breathe with it
  function tick() {
    if (mode === 'menu') { if (!playing || !ac || ac.state !== 'running') return; if (next < ac.currentTime) next = ac.currentTime + .06; while (next < ac.currentTime + .2) { const dur = 60 / 140 / 4; if (!(step & 3)) beats.push(next); epicStep(next, dur); step++; next += dur; } return; }
    if (!playing || !ac || ac.state !== 'running') return;
    if (next < ac.currentTime) next = ac.currentTime + .05;
    while (next < ac.currentTime + .14) {
      const dur = 60 / (152 * fast) / 4, bar = song[(step >> 4) % song.length], s = step & 15, t = next, r = root[bar.c];
      const n = bar.n[s];
      if (n !== '.' && n !== '-') {
        let k = 1; while (s + k < 16 && bar.n[s + k] === '-') k++;
        const f = hz(n);
        osc(pulse25, f, f, t, dur * (k + .4), .3, mus, k > 2);
        osc(pulse12, f * 1.004, f * 1.004, t + dur * .75, dur * (k + .2), .09, mus);
      }
      const bs = bar.k === 1 ? [1, 0, 1, 1, 0, 1, 2, 0, 1, 0, 1, 1, 0, 1, 2, 1] : [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 2, 0, 1, 0, 1.5, 2];
      if (bs[s]) osc('triangle', r * 2 * bs[s], r * 2 * bs[s], t, dur * 1.3, .62, mus);
      if (bar.k < 2 && [0, 3, 6, 10, 12].includes(s)) { // chugging power chords
        osc('square', r * 4, r * 4, t, dur * 1.2, .075, mus); osc('square', r * 6, r * 6, t, dur * 1.2, .075, mus);
      }
      const ar = [1, third[bar.c], 1.5, 2]; osc(pulse12, r * 8 * ar[(s >> (bar.k === 1 ? 0 : 1)) & 3], r * 8 * ar[(s >> (bar.k === 1 ? 0 : 1)) & 3], t, dur * .8, .05, mus);
      if (bar.k === 2 && s % 4 === 0) { osc('sawtooth', r * 1.01, r, t, dur * 4, .22, mus); osc('square', 1400, 1300, t + dur * 2, .03, .12, mus); }
      if ([0, 7, 8, 10].includes(s)) osc('sine', 150, 42, t, .13, .95, mus);
      if (s === 4 || s === 12 || (((step >> 4) & 7) === 7 && s > 12)) { hiss(t, .13, .5, 'highpass', 1400, 1000, .6, mus); osc('triangle', 220, 120, t, .08, .35, mus); }
      if (s % 2 === 0) hiss(t, s % 4 === 2 ? .07 : .03, .17, 'highpass', 7000, 8000, .7, mus);
      step++; next += dur;
    }
  }
  // ---- the announcer: the best Australian voice this device has, deep and unhurried. Fighters' own lines are quicker
  let voices = null;
  function voice() {
    const L = speechSynthesis.getVoices(); if (!L.length) return null; if (voices && voices.n === L.length) return voices.v;
    const score = v => { const n = v.name.toLowerCase(), g = (v.lang || '').toLowerCase().replace('_', '-'); let k = g === 'en-au' ? 100 : g === 'en-nz' ? 45 : g === 'en-gb' ? 40 : g.startsWith('en') ? 10 : -999;
      if (/natural|premium|enhanced|neural|siri/.test(n)) k += 25; if (/\b(lee|james|william|russell|gordon|liam|ken|neil|tim|darren|duncan|daniel|arthur|ryan|thomas|male)\b/.test(n)) k += 20; if (/compact|espeak/.test(n)) k -= 15; return k; };
    voices = { n: L.length, v: [...L].sort((p, q) => score(q) - score(p))[0] }; return voices.v;
  }
  try { speechSynthesis.getVoices(); speechSynthesis.addEventListener('voiceschanged', () => { voices = null; }); } catch (e) {}
  function say(txt, big) {
    if (!opt.sfx) return;
    try { const u = new SpeechSynthesisUtterance(txt), v = voice(); if (v) u.voice = v; u.lang = v ? v.lang : 'en-AU'; u.volume = 1; u.pitch = big ? .72 : .95; u.rate = big ? .8 : 1.05; speechSynthesis.cancel(); speechSynthesis.resume(); speechSynthesis.speak(u); if (big) play('ann'); } catch (e) {}
  }
  return {
    init, play, say, opt, get beat() { if (!ac || mode !== 'menu' || !playing) return 0; while (beats.length > 1 && beats[1] <= ac.currentTime) beats.shift(); const d = ac.currentTime - (beats[0] ?? 0); return d >= 0 && d < .4 ? 1 - d / .4 : 0; }, get live() { return !!ac && ac.state === 'running'; }, sleep(on) { if (ac) (on ? ac.suspend() : ac.resume()).catch(() => {}); },
    music(on, restart) { const m = on === 'menu' ? 'menu' : 'fight'; if (on && m === mode && playing && !restart) return; if (m !== mode && on) { step = 0; next = 0; beats.length = 0; } if (on) mode = m; playing = !!on; if (hall) { const g = hall.gain, t = ac.currentTime, up = on === 'menu'; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(up ? .88 : 0, t + (up ? .05 : .35)); } if (restart) step = 0; clearInterval(timer); if (on) timer = setInterval(tick, 40); },
    tempo(x) { fast = x; },
    set(k, v) { opt[k] = v; if (ac) { mus.gain.cancelScheduledValues(ac.currentTime); mus.gain.value = opt.music ? .34 : 0; sfx.gain.value = opt.sfx ? .8 : 0; } }
  };
})();
