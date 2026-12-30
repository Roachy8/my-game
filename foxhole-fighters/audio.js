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
  const AH = [800, 1250, 2600], OH = [480, 850, 2500], EE = [320, 2200, 2900], UH = [600, 1100, 2400];

  const fx = {
    move: t => osc('square', 520, 620, t, .05, .16, sfx),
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
    ko: t => { osc('square', 330, 36, t, 1.1, .35, sfx); hiss(t, 1, .9, 'lowpass', 6000, 120, .8, sfx); osc('sine', 90, 28, t, 1, 1, sfx); },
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
    vS: t => shout(t, 150, EE, AH, .2, .9), VS: t => { shout(t, 145, AH, EE, .22, 1); shout(t + .24, 170, AH, OH, .5, 1.05); }, oS: t => shout(t, 160, OH, UH, .19, .8), dS: t => shout(t, 165, AH, OH, 1.2, 1),
    vJ: t => shout(t, 118, AH, UH, .2, 1), VJ: t => { shout(t, 110, UH, AH, .22, 1); shout(t + .24, 128, AH, AH, .5, 1.1); }, oJ: t => shout(t, 125, UH, OH, .2, .8), dJ: t => shout(t, 130, AH, OH, 1.2, 1.1),
    vR: t => shout(t, 125, UH, AH, .26, .9), vT: t => shout(t, 175, EE, AH, .22, .8),
    VR: t => { shout(t, 115, OH, AH, .3, 1); shout(t + .3, 140, AH, OH, .5, 1.1); },
    VT: t => { shout(t, 165, UH, EE, .22, .9); shout(t + .24, 205, AH, AH, .45, 1); },
    oR: t => shout(t, 135, OH, UH, .2, .8), oT: t => shout(t, 190, UH, OH, .18, .7),
    dR: t => shout(t, 140, AH, OH, 1.2, 1.1), dT: t => shout(t, 200, AH, OH, 1.2, 1),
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

  function tick() {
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
  function say(txt) {
    if (!opt.sfx) return;
    try { const u = new SpeechSynthesisUtterance(txt); u.pitch = .4; u.rate = 1.1; u.lang = 'en-AU'; u.volume = .9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
  }
  return {
    init, play, say, opt,
    music(on, restart) { playing = on; if (restart) step = 0; clearInterval(timer); if (on) timer = setInterval(tick, 40); },
    tempo(x) { fast = x; },
    set(k, v) { opt[k] = v; if (ac) { mus.gain.value = opt.music ? .34 : 0; sfx.gain.value = opt.sfx ? .8 : 0; } }
  };
})();
