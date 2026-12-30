// The Frankensong laboratory: cleans up takes, finds the pitch, tunes it, and stitches everything to a beat.
import { AudioDesk, mtof, note } from './audio.js';
export const SR = 22050;
export function prepSong(song) {
  return { ...song, segs: song.segs.map(s => { let t = 0; const notes = s.notes.split(' ').map(x => { const [p, b] = x.split(':'); const n = { m:note(p), t, b:+b }; t += +b; return n; }); return { ...s, notes, beats:Math.round(t), chords:s.chords.split(' '), syl:s.lyric.split(' ').flatMap(w => w.split('-').map((y, i, a) => ({ y, end:i === a.length - 1 }))) }; }) };
}
export const segSeconds = (song, seg) => seg.beats * 60 / song.bpm;
// Trim to where the singing starts, take out rumble, even out the volume.
export function clean(x) {
  const y = new Float32Array(x.length); let px = 0, py = 0; for (let i = 0; i < x.length; i++) { py = .985 * (py + x[i] - px); px = x[i]; y[i] = py; }
  const W = 220, n = Math.floor(y.length / W), e = []; for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < W; j++) s += y[i * W + j] ** 2; e.push(Math.sqrt(s / W)); }
  const so = [...e].sort((a, b) => a - b), floor = so[Math.floor(n * .1)] || 0, top = so[Math.floor(n * .95)] || 0;
  if (top < .004) return { x:y.slice(0, SR * 2), on:0, silent:true };
  const th = Math.max(floor * 3, top * .12); let on = 0; for (let i = 0; i < n - 3; i++) if (e[i] > th && e[i + 1] > th && e[i + 2] > th * .8) { on = i; break; }
  on = Math.min(on * W, SR * 1.6); const st = Math.max(0, on - 260); const z = y.slice(st); const g = Math.min(14, .2 / top); let pk = 0;
  for (let i = 0; i < z.length; i++) { const v = z[i] * g; z[i] = Math.tanh(v * 1.4) / 1.1; pk = Math.max(pk, Math.abs(z[i])); }
  for (let i = 0; i < 200 && i < z.length; i++) { z[i] *= i / 200; z[z.length - 1 - i] *= i / 200; }
  return { x:z, on:(on - 260) / SR, silent:false, peak:pk };
}
const HOP = 220, WIN = 1024;
export function pitchTrack(x) {
  const out = []; const lo = Math.floor(SR / 950), hi = Math.ceil(SR / 75);
  for (let s = 0; s + WIN + hi < x.length; s += HOP) { let e0 = 0; for (let i = 0; i < WIN; i += 2) e0 += x[s + i] ** 2; if (e0 < .02) { out.push(0); continue; }
    const r = new Float32Array(hi + 1); let best = 0; for (let L = lo; L <= hi; L++) { let a = 0, b = 0; for (let i = 0; i < WIN; i += 2) { a += x[s + i] * x[s + i + L]; b += x[s + i + L] ** 2; } r[L] = a / Math.sqrt(e0 * b + 1e-9); if (r[L] > best) best = r[L]; }
    if (best < .55) { out.push(0); continue; } let L = lo; while (L < hi && !(r[L] > best * .9 && r[L] >= r[L - 1] && r[L] >= r[L + 1])) L++;
    const d = (r[L - 1] - r[L + 1]) / (2 * (r[L - 1] - 2 * r[L] + r[L + 1]) || 1); out.push(SR / (L + Math.max(-.5, Math.min(.5, d)))); }
  for (let i = 1; i < out.length - 1; i++) { const m = [out[i - 1], out[i], out[i + 1]].sort((a, b) => a - b)[1]; if (m && out[i] && Math.abs(Math.log2(out[i] / m)) > .4) out[i] = m; }
  return out;
}
// Pitch-synchronous overlap-add: move the pitch without changing the speed. ratioAt(seconds, f0) -> multiplier
export function shift(x, f0, ratioAt) {
  const marks = []; let t = 100; while (t < x.length - 600) { const f = f0[Math.min(f0.length - 1, Math.floor(t / HOP))] || 0; const P = f ? SR / f : 180; if (f) { const a = Math.max(1, Math.floor(t - P * .3)), b = Math.min(x.length - 1, Math.floor(t + P * .3)); let m = a; for (let i = a; i < b; i++) if (x[i] > x[m]) m = i; t = m; } marks.push([t, P, f]); t += P; }
  const y = new Float32Array(x.length + 2000), w = new Float32Array(y.length); let o = 100, k = 0;
  while (o < x.length - 600 && marks.length) { while (k < marks.length - 1 && Math.abs(marks[k + 1][0] - o) <= Math.abs(marks[k][0] - o)) k++; const [c, P, f] = marks[k]; const R = f ? ratioAt(o / SR, f) : 1; const H = Math.floor(P); for (let i = -H; i <= H; i++) { const a = Math.floor(c) + i, b = Math.floor(o) + i; if (a < 0 || a >= x.length || b < 0) continue; const g = .5 + .5 * Math.cos(Math.PI * i / H); y[b] += x[a] * g; w[b] += g; } o += P / R; }
  for (let i = 0; i < y.length; i++) if (w[i] > .25) y[i] /= w[i]; return y.slice(0, x.length);
}
const SCALE = [0, 2, 4, 5, 7, 9, 11];
const third = (m, key = 0) => { let n = m, c = 0; while (c < 2) { n++; if (SCALE.includes((n - key + 120) % 12)) c++; } return n; };
export function tuneTo(x, f0, seg, bpm, { harmony = 0, key = 0 } = {}) {
  const spb = 60 / bpm; let last = 1;
  return shift(x, f0, (t, f) => { const b = t / spb; let n = seg.notes[0]; for (const q of seg.notes) if (q.t <= b + .06) n = q; let m = n.m; if (harmony === 1) m = third(m, key); let r = mtof(m) / f; while (r > 1.42) r /= 2; while (r < .71) r *= 2; if (harmony === -1) r *= .5; last += (r - last) * .5; return last; });
}
// The kazoo understudy: steps in when a singer has no microphone, or loses their nerve.
export function kazoo(song, seg, seed = 1) {
  const spb = 60 / song.bpm, n = Math.floor((seg.beats * spb + .4) * SR), y = new Float32Array(n); let ph = 0, rnd = seed * 9301 + 49297, l1 = 0, l2 = 0, h1 = 0; const R = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
  for (const q of seg.notes) { const a = Math.floor(q.t * spb * SR), b = Math.floor((q.t + q.b * .9) * spb * SR), det = (R() - .5) * .5;
    for (let i = a; i < b && i < n; i++) { const t = (i - a) / SR, d = (b - a) / SR, f = mtof(q.m + det - Math.max(0, .07 - t) * 26 + Math.sin(t * 36) * .22 * Math.min(1, t * 3)); ph = (ph + f / SR) % 1; const v = Math.sin(6.2832 * ph) + .55 * Math.sin(12.566 * ph) + .3 * Math.sin(18.85 * ph); let x = Math.tanh(v * 2.6) * (.72 + .28 * Math.sin(6.2832 * ph * 3)) + (R() - .5) * .12 * Math.abs(v); l1 += (x - l1) * .55; h1 += (l1 - h1) * .07; l2 = l1 - h1; y[i] = l2 * Math.min(1, t * 45) * Math.min(1, (d - t) * 22); } }
  let pk = .001; for (const v of y) pk = Math.max(pk, Math.abs(v)); for (let i = 0; i < n; i++) y[i] = y[i] / pk * .6; return y;
}
const CH = { C:[48, 52, 55], F:[53, 57, 60], G:[55, 59, 62], D:[50, 54, 57], A:[57, 61, 64] };
// parts: [{seg, take:Float32Array (cleaned), pid}] -> {buffer, events:[{t, d, i, kind}]}
export async function stitch(song, parts, mode) {
  const spb = 60 / song.bpm, bar = song.meter * spb; const remix = mode === 'remix'; const tracks = parts.map(p => ({ ...p, f0:p.f0 || (p.f0 = pitchTrack(p.take)) }));
  let intro = remix ? bar * (song.meter === 3 ? 4 : 2) : bar * (song.swing || spb > .7 ? 1 : 1), t = intro; const ev = []; const place = tracks.map((p, i) => { const d = p.seg.beats * spb; const e = { t, d, i }; t += d; ev.push({ ...e, kind:'sing' }); return e; });
  const outro = remix ? bar * 2 : bar; const total = t + outro + 1.6; const off = new OfflineAudioContext(2, Math.ceil(total * 44100), 44100);
  const D = Object.create(AudioDesk.prototype); D.ctx = off; const comp = off.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(off.destination); const bus = (v, to = comp) => { const g = off.createGain(); g.gain.value = v; g.connect(to); return g; }; D.music = bus(remix ? .42 : .3); D.sfxBus = D.music; const vox = bus(1.05); 
  D.noise = off.createBuffer(1, 44100, 44100); { const d = D.noise.getChannelData(0); for (let i = 0; i < 44100; i++) d[i] = Math.random() * 2 - 1; }
  const verb = off.createConvolver(); { const ir = off.createBuffer(2, 44100 * 1.1, 44100); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; } verb.buffer = ir; } const wet = bus(remix ? .16 : .07); verb.connect(wet); 
  const clip = (x, at, { g = 1, pan = 0, dur, from = 0, rate = 1 } = {}) => { const b = off.createBuffer(1, x.length, SR); b.getChannelData(0).set(x); const s = off.createBufferSource(); s.buffer = b; s.playbackRate.value = rate; const v = off.createGain(); v.gain.value = g; const p = off.createStereoPanner(); p.pan.value = pan; s.connect(v); v.connect(p); p.connect(vox); p.connect(verb); if (dur) { v.gain.setValueAtTime(g, at); v.gain.setValueAtTime(g, at + dur * .85); v.gain.linearRampToValueAtTime(0, at + dur); } s.start(Math.max(0, at), from, dur ? dur * rate : undefined); };
  // backing
  const beats = Math.round((t + outro) / spb), i0 = Math.round(intro / spb); const chordAt = b => { let k = b - i0; if (k < 0) return CH[song.segs[0].chords[0]]; for (const p of tracks) { if (k < p.seg.beats) return CH[p.seg.chords[Math.min(p.seg.chords.length - 1, Math.floor(k / p.seg.beats * p.seg.chords.length))]]; k -= p.seg.beats; } return CH[song.id === 'mac' ? 'G' : 'C']; };
  for (let b = 0; b < beats; b++) { const T = b * spb, m = b % song.meter, c = chordAt(b), ending = b >= beats - (remix ? song.meter : song.meter); if (ending && m > 0) continue; if (ending) { [...c, c[0] + 12].forEach(n => D.tone(mtof(n), T, 1.1, { type:'sawtooth', v:.12, lp:2600, bus:D.music, r:.5 })); D.tone(mtof(c[0] - 12), T, 1, { type:'triangle', v:.6, bus:D.music, r:.4 }); D.kick(T); D.hiss(T, 1.4, { f:7000, type:'highpass', v:.3, bus:D.music }); continue; }
    const half = song.swing ? spb * .667 : spb / 2;
    if (remix) { D.kick(T, 1); if (song.meter === 3 ? m > 0 : m % 2) D.clap(T, .42); D.hat(T + half, .2, D.music, .09); if (!song.swing) { D.hat(T + spb * .25, .06); D.hat(T + spb * .75, .06); } D.tone(mtof(c[0] - 12), T + half, half * .8, { type:'sawtooth', v:.42, lp:500, bus:D.music }); D.tone(mtof(c[0] - 24), T, half * .8, { type:'square', v:.26, lp:300, bus:D.music }); const arp = [c[0], c[1], c[2], c[0] + 12]; for (let q = 0; q < 4; q++) D.tone(mtof(arp[(b + q) % 4] + 12), T + q * spb / 4, spb / 5, { type:'square', v:.045, lp:2600, bus:D.music }); }
    else { if (m === 0) D.kick(T, .7); if (song.meter === 3 ? m > 0 : m === 2) D.snare(T, .2); D.hat(T, .1); if (spb > .35) D.hat(T + half, .06); D.tone(mtof(c[m % 2 ? 2 : 0] - 12), T, spb * .8, { type:'triangle', v:.6, bus:D.music, lp:800 }); c.forEach(n => D.tone(mtof(n + 12), T + half, spb * .3, { type:'triangle', v:.12, bus:D.music })); } }
  // voices
  tracks.forEach((p, i) => { const pan = tracks.length > 1 ? (i / (tracks.length - 1) - .5) * .5 : 0, { t:at, d } = place[i];
    if (!remix) clip(p.take, at, { pan, dur:d + .25 });
    else { const key = song.id === 'mac' ? 7 : 0; const a = tuneTo(p.take, p.f0, p.seg, song.bpm), h = tuneTo(p.take, p.f0, p.seg, song.bpm, { harmony:1, key }), l = tuneTo(p.take, p.f0, p.seg, song.bpm, { harmony:-1 }); clip(a, at, { g:.95, pan:pan * .4, dur:d + .2 }); clip(h, at + .012, { g:.4, pan:.7, dur:d + .15 }); if (i % 2) clip(l, at + .008, { g:.42, pan:-.7, dur:d + .15 });
      // echo the last note into the gap
      const ln = p.seg.notes.at(-1), from = ln.t * spb; if (ln.b >= 1.9) clip(a, at + (ln.t + 1) * spb, { g:.38, pan:-.5, from, dur:spb * .5 }); } });
  if (remix) { // stutter intro and outro, chopped from everyone's first syllables
    const chop = (p, at, d, rate = 1, g = .95) => { clip(p.take, at, { dur:d, rate, g }); ev.push({ t:at, d, i:tracks.indexOf(p), kind:'chop' }); }; const pat = [[0, .25], [.25, .25], [.5, .5], [1.5, .25], [1.75, .25]]; let k = 0;
    for (let b = 0; b * spb < intro - .01; b += 2) { const p = tracks[k++ % tracks.length]; pat.forEach(([o, d], j) => { if ((b + o) * spb < intro - .02) chop(p, (b + o) * spb, d * spb * .95, j > 3 ? 1.5 : 1); }); }
    for (let b = 0; b < song.meter; b++) { const p = tracks[(k + b) % tracks.length]; chop(p, t + b * spb, spb * .24); chop(p, t + (b + .5) * spb, spb * .24, 1 + b * .25); } tracks.slice(0, 5).forEach((p, i) => clip(p.take, t + song.meter * spb, { dur:.9, g:.5, pan:(i - 2) * .3 })); }
  const buffer = await off.startRendering(); ev.sort((a, b) => a.t - b.t); return { buffer, events:ev, intro, total };
}
export function toWav(buf) { const n = buf.length, a = new DataView(new ArrayBuffer(44 + n * 4)); const s = (o, t) => [...t].forEach((c, i) => a.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); a.setUint32(4, 36 + n * 4, true); s(8, 'WAVEfmt '); a.setUint32(16, 16, true); a.setUint16(20, 1, true); a.setUint16(22, 2, true); a.setUint32(24, buf.sampleRate, true); a.setUint32(28, buf.sampleRate * 4, true); a.setUint16(32, 4, true); a.setUint16(34, 16, true); s(36, 'data'); a.setUint32(40, n * 4, true); const L = buf.getChannelData(0), R = buf.getChannelData(1); for (let i = 0; i < n; i++) { a.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true); a.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i])) * 32767, true); } return new Blob([a.buffer], { type:'audio/wav' }); }
export const pack16 = f => { const o = new Int16Array(f.length); for (let i = 0; i < f.length; i++) o[i] = Math.max(-1, Math.min(1, f[i])) * 32767; return o.buffer; };
export const unpack16 = b => { const i = new Int16Array(b instanceof ArrayBuffer ? b : b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); const f = new Float32Array(i.length); for (let k = 0; k < i.length; k++) f[k] = i[k] / 32768; return f; };
