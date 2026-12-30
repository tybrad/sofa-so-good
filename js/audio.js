// Sound: synthesized music and effects, plus Chester's recorded voice with a live mouth level.
export const mtof = m => 440 * 2 ** ((m - 69) / 12);
const N = { C:0, D:2, E:4, F:5, G:7, A:9, B:11 };
export const note = s => { const m = /^([A-G])(#|b)?(\d)$/.exec(s); return 12 * (+m[3] + 1) + N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
export class AudioDesk {
  constructor() { this.ctx = null; this.level = 0; this.packs = {}; this.muteVoice = false; }
  start() {
    if (this.ctx) { this.ctx.resume(); return; }
    const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.master = c.createDynamicsCompressor(); this.master.threshold.value = -12; this.master.ratio.value = 6; this.master.connect(c.destination);
    const bus = v => { const g = c.createGain(); g.gain.value = v; g.connect(this.master); return g; };
    this.music = bus(.27); this.sfxBus = bus(.46); this.voiceBus = bus(.78); this.singBus = bus(.85);
    this.an = c.createAnalyser(); this.an.fftSize = 512; this.voiceBus.connect(this.an);
    this.buf = new Float32Array(512);
    const len = c.sampleRate; this.noise = c.createBuffer(1, len, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    c.resume();
  }
  get now() { return this.ctx.currentTime; }
  readLevel() { if (!this.an) return 0; this.an.getFloatTimeDomainData(this.buf); let s = 0; for (const x of this.buf) s += x * x; return this.level = Math.min(1, Math.sqrt(s / 512) * 3.1); }
  async pack(name) {
    if (this.packs[name]) return this.packs[name];
    return this.packs[name] = (async () => {
      try { const [m, b] = await Promise.all([fetch(`voice/${name}.json`).then(r => r.json()), fetch(`voice/${name}.mp3`).then(r => r.arrayBuffer())]); return { map: m, buf: await this.ctx.decodeAudioData(b) }; }
      catch (e) { console.warn('voice pack', name, e); return { map: {}, buf: null }; }
    })();
  }
  // resolves when the line has been spoken; returns immediately-known duration through onstart
  async say(id, packs, { onstart } = {}) {
    for (const p of packs) { const k = await this.pack(p); const r = k.map[id]; if (!r || !k.buf) continue;
      this.stopVoice(); this.duck(.32);
      const s = this.ctx.createBufferSource(); s.buffer = k.buf; s.connect(this.voiceBus); s.start(0, r[0], r[1]); this.cur = s; onstart && onstart(r[1]);
      await new Promise(res => { s.onended = res; }); if (this.cur === s) { this.cur = null; this.duck(1); } return r[1]; }
    onstart && onstart(0); return 0;
  }
  stopVoice() { if (this.cur) { try { this.cur.stop(); } catch {} this.cur = null; } }
  duck(v) { if (!this.ctx) return; this.music.gain.setTargetAtTime(.27 * v * (this.musicLevel ?? 1), this.now, .12); this.ducked = v; }
  setMusic(v) { this.musicLevel = v; this.duck(this.ducked ?? 1); }
  tone(f, t, d, { type = 'triangle', v = .3, to, bus = this.sfxBus, a = .005, r = .08, lp, vib } = {}) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d);
    if (vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = vib; lg.gain.value = f * .025; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + d + r); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, Math.max(t + a, t + d * .6)); g.gain.exponentialRampToValueAtTime(.0008, t + d + r);
    let n = o; if (lp) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; o.connect(q); n = q; } n.connect(g); g.connect(bus); o.start(t); o.stop(t + d + r + .02);
  }
  hiss(t, d, { f = 4000, q = 1, type = 'bandpass', v = .3, to, bus = this.sfxBus } = {}) {
    const c = this.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b); b.connect(g); g.connect(bus); s.start(t, Math.random() * .5); s.stop(t + d + .02);
  }
  kick(t, v = .9, bus = this.music) { this.tone(130, t, .16, { type:'sine', to:42, v, bus, a:.002, r:.06 }); }
  snare(t, v = .4, bus = this.music) { this.hiss(t, .16, { f:1900, q:.6, v, bus }); this.tone(190, t, .07, { type:'triangle', to:120, v:v * .7, bus }); }
  hat(t, v = .14, bus = this.music, d = .05) { this.hiss(t, d, { f:8500, type:'highpass', v, bus }); }
  clap(t, v = .4, bus = this.music) { for (const o of [0, .012, .026]) this.hiss(t + o, .09, { f:1500, q:1.2, v:v * .7, bus }); }
  play(name, x = 0) {
    if (!this.ctx) return; const t = this.now + .005, T = (...a) => this.tone(...a), H = (...a) => this.hiss(...a);
    ({
      pop: () => T(320 + x * 40, t, .06, { type:'sine', to:760 + x * 60, v:.4 }),
      join: () => { [0, 4, 7, 12].forEach((n, i) => T(mtof(67 + n + (x % 5)), t + i * .06, .09, { v:.3 })); this.kick(t, .5, this.sfxBus); },
      tick: () => T(1250, t, .02, { type:'square', v:.08 }), tock: () => T(880, t, .03, { type:'square', v:.13 }),
      whoosh: () => H(t, .34, { f:500, to:3800, q:1.4, v:.42 }), whooshd: () => H(t, .34, { f:3800, to:400, q:1.4, v:.42 }),
      slam: () => { T(110, t, .2, { type:'sine', to:36, v:.95 }); H(t, .14, { f:900, q:.5, v:.55 }); },
      ding: () => { [84, 88, 91].forEach((n, i) => T(mtof(n), t + i * .03, .36, { type:'sine', v:.22, r:.4 })); },
      done: () => { T(mtof(76 + x), t, .07, { v:.24 }); T(mtof(81 + x), t + .07, .12, { v:.24 }); },
      buzz: () => { T(98, t, .5, { type:'sawtooth', v:.32, lp:1400 }); T(104, t, .5, { type:'sawtooth', v:.28, lp:1400 }); },
      alarm: () => { for (let i = 0; i < 4; i++) { T(740, t + i * .28, .13, { type:'square', v:.16 }); T(554, t + i * .28 + .14, .13, { type:'square', v:.16 }); } },
      fanfare: () => { const s = [67, 67, 67, 72, 0, 70, 72, 76]; s.forEach((n, i) => n && [0, 4, 7].forEach(k => T(mtof(n + k - 5), t + i * .11, i === 7 ? .7 : .1, { type:'sawtooth', v:.1, lp:2600 }))); this.kick(t, .7, this.sfxBus); H(t + .77, 1, { f:7000, type:'highpass', v:.24 }); },
      roll: () => { for (let i = 0; i < 26; i++) H(t + i * .055, .06, { f:1700, q:.6, v:.1 + i * .012 }); },
      rim: () => { this.snare(t, .4, this.sfxBus); this.snare(t + .16, .4, this.sfxBus); H(t + .4, .7, { f:7000, type:'highpass', v:.3 }); this.kick(t + .4, .6, this.sfxBus); },
      gavel: () => [0, .24].forEach(o => { T(420, t + o, .05, { type:'square', to:170, v:.4, lp:2200 }); H(t + o, .07, { f:1200, q:.8, v:.6 }); }),
      trombone: () => [[58, .26], [57, .26], [56, .26], [55, .9]].reduce((o, [n, d]) => { T(mtof(n), t + o, d * .85, { type:'sawtooth', v:.24, lp:1100, vib:d > .5 ? 6 : 0, to:d > .5 ? mtof(n - 1) : undefined }); return o + d; }, 0),
      zap: () => { T(1800, t, .25, { type:'sawtooth', to:90, v:.2 }); H(t, .3, { f:3000, q:3, v:.35 }); },
      stitch: () => { for (let i = 0; i < 6; i++) { T(700 + i * 90, t + i * .1, .03, { type:'square', v:.13 }); H(t + i * .1 + .04, .03, { f:5000, v:.2 }); } },
      roar: () => { const b = 60 + (x * 37) % 170; T(b * 2.1, t, .75, { type:'sawtooth', to:b, v:.42, lp:1500, vib:17 + x % 12 }); T(b * 3.2, t + .06, .6, { type:'square', to:b * 1.4, v:.13, lp:1800, vib:23 }); H(t, .7, { f:500 + x * 60, to:260, q:1.8, v:.4 }); },
      heart: () => { T(58, t, .1, { type:'sine', v:.9 }); T(52, t + .2, .12, { type:'sine', v:.7 }); },
      sparkle: () => { for (let i = 0; i < 9; i++) T(mtof(84 + [0, 4, 7, 12, 16, 19][i % 6]), t + i * .045, .08, { type:'sine', v:.13 }); },
      bell: () => { T(1046, t, 1, { type:'sine', v:.3, r:.8 }); T(2093 * 1.4, t, .4, { type:'sine', v:.1 }); },
    }[name] || (() => {}))();
  }
  // Loop sequencer. A track is {bpm, bars, play(step16, time, desk)}
  startMusic(name) {
    if (this.trackName === name || !this.ctx) return; this.stopMusic(); const tr = TRACKS[name]; if (!tr) return; this.trackName = name;
    let step = 0, next = this.now + .08; const sp = 15 / tr.bpm;
    this.timer = setInterval(() => { while (next < this.now + .28) { const sw = tr.swing && step % 2 ? sp * tr.swing : 0; tr.play(step % (tr.bars * 16), next + sw, this, sp); step++; next += sp; } }, 60);
  }
  stopMusic() { clearInterval(this.timer); this.trackName = null; }
}
const ch = (D, t, ns, d, o) => ns.forEach(n => D.tone(mtof(n), t, d, { bus:D.music, ...o }));
const TRACKS = {
  // lounge shuffle for the living room
  lobby: { bpm:108, bars:4, swing:.32, play(s, t, D, sp) { const b = s >> 4, i = s % 16, ro = [48, 45, 41, 43][b], q = [[0, 4, 7, 11], [0, 3, 7, 10], [0, 4, 7, 11], [0, 4, 7, 10]][b];
      if (i % 4 === 0) D.tone(mtof(ro - 12 + [0, 7, q[3], 7][i / 4]), t, sp * 3, { type:'triangle', v:.6, bus:D.music, lp:700 }); if (i === 4 || i === 12) D.snare(t, .13); if (i % 4 === 0 || i % 4 === 3) D.hat(t, .1);
      if (i === 3 || i === 10) ch(D, t, q.map(x => ro + 12 + x), sp * 1.6, { type:'sine', v:.12 }); const mel = { 0:[76,0,0,74,0,0,72,0,0,0,67,0,0,0,0,0], 1:[72,0,0,71,0,0,69,0,0,0,64,0,0,0,0,0], 2:[69,0,0,72,0,0,76,0,0,0,77,0,76,0,0,0], 3:[74,0,0,71,0,0,67,0,0,0,0,0,65,0,62,0] }[b][i]; if (mel) D.tone(mtof(mel), t, sp * 2, { type:'triangle', v:.16, bus:D.music, vib:5 }); } },
  // quiz show, all brass and nerves
  wrong: { bpm:126, bars:4, play(s, t, D, sp) { const b = s >> 4, i = s % 16, ro = [40, 40, 45, 47][b]; if (i % 8 === 0) D.kick(t, .7); if (i % 8 === 4) D.snare(t, .26); if (i % 2 === 0) D.hat(t, .08);
      const w = [0, 0, 7, 0, 10, 0, 7, 5][i >> 1]; if (i % 2 === 0) D.tone(mtof(ro + w), t, sp * 1.3, { type:'sawtooth', v:.3, lp:520, bus:D.music }); if ([0, 3, 6, 11].includes(i)) ch(D, t, [ro + 24, ro + 28, ro + 34], sp * .9, { type:'square', v:.06, lp:1900 });
      if (b === 3 && i >= 12) D.tone(mtof(76 + (i - 12) * 2), t, sp * .8, { type:'square', v:.09, lp:3000, bus:D.music }); } },
  // creeping lab waltz-ish groove
  beast: { bpm:96, bars:4, swing:.2, play(s, t, D, sp) { const b = s >> 4, i = s % 16, ro = [38, 38, 34, 33][b]; if (i === 0 || i === 7 || i === 10) D.kick(t, .7); if (i === 4 || i === 12) D.clap(t, .18); if (i % 4 === 2) D.hat(t, .1, D.music, .1);
      if ([0, 3, 6, 10].includes(i)) D.tone(mtof(ro + (i === 6 ? 7 : i === 10 ? 6 : 0)), t, sp * 2, { type:'square', v:.2, lp:420, bus:D.music }); const m = [[62, 0, 65, 0, 69, 0, 68, 0], [62, 0, 65, 0, 70, 69, 0, 0], [58, 0, 62, 0, 65, 0, 64, 0], [57, 0, 61, 0, 64, 67, 0, 0]][b][i >> 1]; if (m && i % 2 === 0) D.tone(mtof(m + 12), t, sp * 1.2, { type:'sine', v:.19, vib:6, bus:D.music, r:.2 }); } },
  // pompous courtroom march
  court: { bpm:100, bars:4, play(s, t, D, sp) { const b = s >> 4, i = s % 16, ro = [36, 41, 43, 36][b]; if (i % 8 === 0) { D.kick(t, .6); D.tone(mtof(ro), t, sp * 3, { type:'sawtooth', v:.34, lp:480, bus:D.music }); } if (i % 8 === 4) D.tone(mtof(ro + 7), t, sp * 2, { type:'sawtooth', v:.26, lp:480, bus:D.music }); if (i % 4 === 2) ch(D, t, [ro + 24, ro + 28, ro + 31], sp, { type:'square', v:.055, lp:1500 });
      if ([4, 12, 14, 15].includes(i)) D.snare(t, .12); const m = [[72, 0, 71, 72, 74, 0, 72, 0], [77, 0, 76, 77, 79, 0, 77, 0], [79, 0, 78, 79, 81, 79, 77, 74], [76, 0, 72, 0, 72, 0, 0, 0]][b][i >> 1]; if (m && i % 2 === 0) D.tone(mtof(m), t, sp * 1.5, { type:'square', v:.065, lp:2400, bus:D.music }); } },
  // karaoke disco
  song: { bpm:120, bars:4, play(s, t, D, sp) { const b = s >> 4, i = s % 16, ro = [45, 41, 36, 43][b], mn = b === 0 ? 3 : 4; if (i % 4 === 0) D.kick(t, .8); if (i % 8 === 4) D.clap(t, .28); if (i % 4 === 2) D.hat(t, .15, D.music, .09); if (i % 2 === 0) D.tone(mtof(ro - 12 + (i % 4 ? 12 : 0) + 12), t, sp * 1.1, { type:'sawtooth', v:.24, lp:640, bus:D.music });
      if ([0, 3, 6, 9, 12].includes(i)) ch(D, t, [0, mn, 7].map(x => ro + 24 + x), sp * 1.1, { type:'sawtooth', v:.05, lp:2200 }); if (i % 2 === 0) D.tone(mtof(ro + 36 + [0, mn, 7, 12, 7, mn, 7, 12][i >> 1]), t, sp * .8, { type:'square', v:.03, lp:3600, bus:D.music }); } },
  // thinking: sparse ticking bed used while phones are busy
  think: { bpm:112, bars:2, play(s, t, D, sp) { const i = s % 32; if (i % 8 === 0) D.tone(mtof([43, 43, 46, 41][i / 8]), t, sp * 3, { type:'triangle', v:.6, lp:600, bus:D.music }); if (i % 4 === 0) D.hat(t, .1); if (i % 8 === 6) D.tone(mtof([67, 70, 65, 62][i >> 3]), t, sp, { type:'sine', v:.2, bus:D.music }); if (i % 16 === 11) D.tone(mtof(74), t, sp, { type:'sine', v:.13, bus:D.music }); } },
  tense: { bpm:128, bars:2, play(s, t, D, sp) { const i = s % 32; if (i % 4 === 0) D.kick(t, .6); if (i % 2 === 0) D.tone(mtof(33 + (i >= 16 ? 1 : 0)), t, sp, { type:'sawtooth', v:.3, lp:380, bus:D.music }); D.hat(t, i % 4 === 2 ? .12 : .05); if (i % 8 === 0) D.tone(mtof(69 + (i >> 3)), t, sp * 1.5, { type:'square', v:.06, lp:2000, bus:D.music }); } },
};
