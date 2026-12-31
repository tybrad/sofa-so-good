// The TV: stage, Chester, timers, score keeping, and the loop that runs the show.
import { AudioDesk } from './audio.js';
import { chester, pillow, crumb, LOOKS, logo, COLORS, INK } from './art.js';
import { SETS } from './sets.js';
import { PEER } from './net.js';
import * as C from './content.js';
import { wrong } from './games/wrong.js'; import { beast } from './games/beast.js'; import { court } from './games/court.js'; import { song } from './games/song.js';
export const GAMES = [wrong, beast, court, song];
const g = window.gsap; const Q = new URLSearchParams(location.search);
export const FAST = +(Q.get('fast') || 0); // test speed-up
if (FAST) g.globalTimeline.timeScale(FAST);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pickN = (a, n) => shuffle(a).slice(0, n);
const TEXT = { ...Object.fromEntries(Object.entries(C.LINES).flatMap(([k, v]) => v.map((t, i) => [k + '_' + i, t]))) };
for (const q of C.QUESTIONS) { TEXT[q.id] = q.q; TEXT[q.id + 'f'] = q.fact; } for (const a of [C.LIES, C.SHOWS, C.CHARGES, C.OBJECTIONS, C.SENTENCES, C.AWARDS]) for (const q of a) TEXT[q.id] = q.q; for (const s of C.SONGS) TEXT['t_' + s.id] = s.title + '.';
export const MAXALL = 100;
// where phones go: this site without the TV page's name
export const HOME = location.href.split(/[?#]/)[0].replace(/(tv|index)(\.html)?\/?$/, ''), ADDR = HOME.replace(/^\w+:\/\//, '').replace(/\/$/, '');
const SAVE = 'ssg-room'; export const savedRoom = () => { try { return PEER ? null : JSON.parse(sessionStorage.getItem(SAVE)); } catch { return null; } };
const REACTS = ['😂', '❤️', '🤯', '👏', '🍅', '🌹'];
export class Show {
  constructor(root, net) {
    this.root = root; this.net = net; this.people = []; this.players = []; this.crowd = []; this.audio = new AudioDesk(); this.waits = new Set(); this.packs = ['gen']; this.used = {}; this.seen = this.loadSeen();
    root.innerHTML = `<div class="tv"><div class="stage t-lobby"><div class="layer bgl"></div><div class="layer scene"></div><div class="chesterbox"></div><div class="layer over"></div><div class="layer ui"></div><div class="layer hk"></div><div class="badge" hidden></div></div><div class="tvbar"><button data-a="skip">Skip talking</button><button data-a="full">Full screen</button><button data-a="mute">Mute music</button><button data-a="talk">Comments: on</button><button data-a="new">New room</button><button data-a="quit">Back to menu</button></div></div>`;
    const $ = s => root.querySelector(s); let mt; root.addEventListener('pointermove', () => { this.tv.classList.add('ctl'); clearTimeout(mt); mt = setTimeout(() => this.tv.classList.remove('ctl'), 2200); }); this.tv = $('.tv'); this.stage = $('.stage'); this.bgl = $('.bgl'); this.scene = $('.scene'); this.over = $('.over'); this.ui = $('.ui'); this.hk = $('.hk'); this.badge = $('.badge'); this.cbox = $('.chesterbox');
    const fit = () => { const r = this.tv.getBoundingClientRect(); this.scale = Math.min(r.width / 1920, r.height / 1080); this.stage.style.transform = `scale(${this.scale})`; }; new ResizeObserver(fit).observe(this.tv); fit();
    $('.tvbar').addEventListener('click', e => this.ctl(e.target.dataset.a)); this.key = e => { if (e.target.matches('input,textarea')) return; if (this.menuKey) { this.menuKey(e); return; } if (e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); this.ctl('skip'); } if (e.key === 'f') this.ctl('full'); }; addEventListener('keydown', this.key);
    net.on('msg', (pid, m) => this.onMsg(pid, m)); net.on('drop', pid => { const p = this.player(pid); if (p) { p.on = false; this.fireTray(); this.paintBadge(); this.onDrop?.(); this.onSeat?.(); } });
    this.live(); this.setTheme('lobby'); this.up = true; net.on('line', v => { this.up = v; this.paintBadge(); });
    const awake = () => { if (!document.hidden) navigator.wakeLock?.request('screen').catch(() => {}); }; awake(); document.addEventListener('visibilitychange', awake); addEventListener('pagehide', () => this.save()); setInterval(() => this.save(), 4000);
  }
  ctl(a) {
    // a new code, for when somebody has the old one who should not. Asks twice.
    if (a === 'new') { const b = this.tv.querySelector('[data-a=new]'); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Sure? Everybody leaves'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'New room'; }, 4000); return; } this.moved = true; try { sessionStorage.removeItem(SAVE); } catch {} this.net.close?.(); setTimeout(() => location.reload(), 400); return; }
    if (a === 'skip') { this.audio.stopVoice(); for (const w of [...this.waits]) w(); } if (a === 'full') document.fullscreenElement ? document.exitFullscreen() : this.tv.requestFullscreen?.().catch(() => {}); if (a === 'talk') { this.quiet = !this.quiet; this.hq = []; this.tv.querySelector('[data-a=talk]').textContent = `Comments: ${this.quiet ? 'off' : 'on'}`; } if (a === 'mute') { this.mm = !this.mm; this.audio.setMusic(this.mm ? 0 : 1); } if (a === 'quit' && this.inGame) { this.quit = true; this.ctl('skip'); this.endCollect?.(); } }
  // A reload of the TV page keeps the room and the people in it. Only the game in progress is lost.
  save() { if (PEER || !this.room || this.moved) return; try { sessionStorage.setItem(SAVE, JSON.stringify({ code:this.net.code, key:this.net.key, people:this.people.map(({ id, name, look, crumb, wantAud }) => ({ id, name, look, crumb, wantAud })) })); } catch {} }
  // The room code stays on screen for the whole game, with what the audience is up to
  paintBadge() {
    const b = this.badge; b.hidden = !(this.inGame && this.room); if (b.hidden) return; const n = this.crowd.filter(p => p.on).length, a = this.act;
    if (!b.firstChild) { b.innerHTML = `<small></small><strong></strong><span></span>`; b.querySelector('small').textContent = ADDR; b.classList.toggle('long', ADDR.length > 21); }
    b.querySelector('strong').textContent = this.room.code; b.querySelector('span').textContent = !this.up ? 'Reconnecting...' : a && n ? `${a.label}: ${a.got()}/${n}` : n ? `${n} in the audience` : 'Audience welcome!';
  }
  chk() { if (this.quit) throw new Error('quit'); }
  loadSeen() { try { return JSON.parse(localStorage.getItem('ssg-seen') || '{}'); } catch { return {}; } }
  // draw n items from a bank without repeating until it runs dry, remembered between nights
  deal(name, bank, n, key = x => x.id) { let s = this.seen[name] || []; let left = bank.filter(x => !s.includes(key(x))); if (left.length < n) { s = []; left = bank; } const out = pickN(left, n); this.seen[name] = [...s, ...out.map(key)]; try { localStorage.setItem('ssg-seen', JSON.stringify(this.seen)); } catch {} return out; }
  // ---- Chester ----
  setHat(h) { this.cbox.innerHTML = chester(h); this.jaw = this.cbox.querySelector('.jaw'); this.uppers = this.cbox.querySelector('.uppers'); this.tongue = this.cbox.querySelector('.tongue'); this.brows = this.cbox.querySelectorAll('.brows path'); this.pupils = this.cbox.querySelectorAll('.pupil'); this.cbody = this.cbox.querySelector('.chester'); this.hatEl = this.cbox.querySelector('.hat'); }
  live() {
    let lv = 0; const tick = () => { this.raf = requestAnimationFrame(tick); if (!this.jaw) return; const v = this.audio.readLevel(); lv += (v - lv) * (v > lv ? .55 : .28); if (lv < .01) lv = 0; const o = lv * 88; this.jaw.setAttribute('transform', `translate(0 ${o.toFixed(1)})`); this.tongue.setAttribute('transform', `translate(0 ${(o * .5 - 30).toFixed(1)})`); this.brows[0].setAttribute('transform', `translate(0 ${(-lv * 22).toFixed(1)})`); this.brows[1].setAttribute('transform', `translate(0 ${(-lv * 34).toFixed(1)})`); this.hatEl.setAttribute('transform', `translate(0 ${(-lv * 16).toFixed(1)})`); };
    tick(); setInterval(() => { this.cbody?.classList.add('blink'); setTimeout(() => this.cbody?.classList.remove('blink'), 140); }, 3700); setInterval(() => this.look((Math.random() - .5) * 34, (Math.random() - .3) * 16), 2300);
  }
  look(x, y) { this.pupils?.forEach(p => g.to(p, { x, y, duration:.3 })); }
  place(where, t = .7) { const P = { big:[150, 372, .98], corner:[24, 734, .37], left:[40, 420, .72], off:[24, 1180, .37], mid:[520, 360, .74], judge:[600, 250, .6] }[where]; this.where = where; const [x, y, s] = P; return g.to(this.cbox, { x, y, scale:s, duration:t, ease:'back.out(1.3)' }); }
  jolt() { g.fromTo(this.cbox, { rotation:-2.5 }, { rotation:0, duration:.7, ease:'elastic.out(1.4,.3)' }); }
  setTheme(t, hat = 'none') { if (this.theme === t) return; this.theme = t; this.stage.className = 'stage t-' + t; this.bgl.innerHTML = SETS[t](); this.setHat(hat); this.themeCls = 't-' + t; }
  bubble(text) { this.bub?.remove(); if (!text) return this.bub = null; const b = this.bub = document.createElement('div'); b.className = 'bubble' + (this.where === 'big' ? ' dn' : ''); b.textContent = text; const pos = { corner:'left:506px;bottom:58px;max-width:760px', big:'left:46px;bottom:636px;max-width:540px', left:'left:880px;top:440px;max-width:820px', mid:'left:1330px;top:330px;max-width:520px', judge:'left:1290px;top:270px;max-width:520px', off:'display:none' }[this.where] || ''; b.style.cssText = pos; this.ui.append(b); g.from(b, { scale:.4, opacity:0, duration:.28, ease:'back.out(2)', transformOrigin:'0% 100%' }); return b; }
  // speak a line: a key from LINES picks a fresh take, anything else is a line id
  async say(k, { bubble = true, hold = 160 } = {}) {
    this.chk(); let id = k; const v = C.LINES[k]; if (v) { const u = this.used[k] ||= []; if (u.length >= v.length) u.length = 0; const f = v.map((_, i) => i).filter(i => !u.includes(i)); const i = f[Math.random() * f.length | 0]; u.push(i); id = k + '_' + i; } const text = TEXT[id]; if (bubble && text) this.bubble(text);
    if (FAST) await this.sleep(300); else { const d = await this.audio.say(id, [...this.packs]); if (!d) await this.sleep(700 + (text || '').length * 48); await this.sleep(hold); } if (bubble) { const b = this.bub; b && g.to(b, { opacity:0, scale:.7, duration:.16, onComplete:() => b.remove() }); this.bub = null; this.nextHeckle(); } this.chk();
  }
  sleep(ms) { if (FAST) ms /= FAST; return new Promise(r => { const d = () => { clearTimeout(t); this.waits.delete(d); r(); }; const t = setTimeout(d, ms); this.waits.add(d); }); }
  sfx(n, x) { this.audio.play(n, x); }
  // ---- scene helpers ----
  el(html, parent = this.scene) { const t = document.createElement('template'); t.innerHTML = html.trim(); const e = t.content.firstElementChild; parent.append(e); return e; }
  async clear(snd = true) { const k = [...this.scene.children]; if (!k.length) return; if (snd) this.sfx('whooshd'); await g.to(k, { y:-60, opacity:0, duration:.26, stagger:.02, ease:'power2.in' }); this.scene.innerHTML = ''; this.over.innerHTML = ''; }
  plate(text, small) { const p = this.el(`<div class="plate"><div>${small ? `<small>${esc(small)}</small>` : ''}<span></span></div></div>`); p.querySelector('span').textContent = text; this.fit(p, 60, 34, 250); g.from(p, { y:-320, duration:.6, ease:'back.out(1.4)' }); this.sfx('whoosh'); return p; }
  fit(el, max, min, h) { let s = max; el.style.fontSize = s + 'px'; const lim = h || el.clientHeight; while (s > min && (el.scrollHeight > lim + 2 || el.scrollWidth > el.clientWidth + 2)) { s -= 2; el.style.fontSize = s + 'px'; } }
  pw(p) { return p.aud ? crumb(p.crumb) : pillow(p.look); }
  who(p) { return `<div class="who">${this.pw(p)}<b class="nm">${p.aud ? '<i class="at">Audience</i>' : ''}${esc(p.name)}</b></div>`; }
  async wipe(fn) { const w = this.el('<div class="wipe"></div>', this.ui); this.sfx('whoosh'); await g.fromTo(w, { xPercent:-125, skewX:-14 }, { xPercent:0, duration:.42, ease:'power3.in' }); fn(); this.sfx('whooshd'); await g.to(w, { xPercent:125, duration:.45, ease:'power3.out', delay:.08 }); w.remove(); }
  confetti(n = 90) { for (let i = 0; i < n; i++) { const c = ['#ffc629', '#ff5a45', '#3db4f2', '#8fd14f', '#ff8ac2', '#fff'][i % 6]; const e = this.el(`<div class="emo" style="left:${Math.random() * 1920}px;top:-40px;width:${14 + Math.random() * 18}px;height:${20 + Math.random() * 18}px;background:${c};border:4px solid ${INK}"></div>`, this.over); g.to(e, { y:1200, x:(Math.random() - .5) * 340, rotation:Math.random() * 900, duration:1.8 + Math.random() * 1.8, delay:Math.random() * .8, ease:'power1.in', onComplete:() => e.remove() }); } }
  shake(p = 16) { g.fromTo(this.stage.querySelector('.scene'), { x:-p }, { x:0, duration:.5, ease:'elastic.out(2,.2)' }); }
  float(p, sym) { const n = this.people.length, i = this.people.indexOf(p); if (this.onThrow?.(p, sym)) return; const e = this.el(`<div class="emo" style="left:${560 + (i + .5) * 1240 / n}px;bottom:120px;font-size:74px">${sym}</div>`, this.over); g.to(e, { y:-520, x:(Math.random() - .5) * 160, rotation:(Math.random() - .5) * 50, duration:2.2, ease:'power1.out' }); g.to(e, { opacity:0, delay:1.6, duration:.6, onComplete:() => e.remove() }); }
  // ---- players and phones ----
  player(id) { return this.people.find(p => p.id === id); }
  get vip() { return this.people.find(p => p.on) || this.people[0]; }
  onMsg(pid, m) {
    let p = this.player(pid);
    if (m.t === 'hi') { if (p) { p.on = true; this.net.send(pid, this.pack(p)); this.fireTray(); this.onSeat?.(); this.paintBadge(); } else this.net.send(pid, { t:'scr', theme:this.themeCls, s:this.joinScreen() }); return; }
    if (m.t === 'join') { if (!p) { if (this.people.length >= MAXALL) return this.net.send(pid, { t:'scr', theme:this.themeCls, s:{ k:'msg', h:'The room is full!', sub:'A hundred people. On one couch. Chester needs a moment.' } }); this.addPerson(pid, m); } return; }
    if (!p) return; if (m.t === 'react' && REACTS.includes(m.e)) { if (Date.now() - (p.rt || 0) > 350) { p.rt = Date.now(); this.float(p, m.e); this.sfx('pop', p.look % 8); } return; }
    if (m.t === 'say') return this.heckle(p, m.x); if (m.t === 'bet') return this.bet(p, m.i);
    if (m.t === 'in' && p.aud && this.ap && m.rid === this.ap.rid) return this.ap.put(p, m.v);
    if (m.t === 'in') this.inbox?.(p, m); if (m.t === 'cmd') this.cmd?.(p, m);
  }
  joinScreen() { return { k:'join', pick:!this.inGame, taken:this.people.map(p => p.look), aud:!!this.inGame || (this.onSeat && this.players.length >= this.cap) }; }
  addPerson(id, m) {
    const taken = this.people.map(x => x.look), free = [...Array(LOOKS).keys()].filter(i => !taken.includes(i)); const look = Number.isInteger(m.look) && m.look >= 0 && m.look < LOOKS && (free.includes(m.look) || !free.length) ? m.look : free[0] ?? Math.random() * LOOKS | 0;
    const p = { id, name:String(m.name || 'Cushion').trim().slice(0, 12) || 'Cushion', look, crumb:this.people.length, score:0, delta:0, on:true, waits:0, wantAud:!!m.aud, aud:!!this.inGame }; this.people.push(p); if (this.inGame) { this.crowd.push(p); this.paintBadge(); }
    if (this.onSeat) this.onSeat(p); else { this.sfx('pop', p.crumb % 8); if (this.inGame) { this.arrive(p); const s = this.crowdScr; this.show(p, typeof s === 'function' ? s(p) : s || { k:'crowd', h:'You made it!' }); } } return p;
  }
  // somebody turned up mid-game: they pop up as a crumb and can join in straight away
  arrive(p) { const e = this.el(`<div class="arr">${this.pw(p)}<b>${esc(p.name)} joined the audience</b></div>`, this.hk); g.from(e, { y:160, duration:.4, ease:'back.out(1.6)' }); g.to(e, { opacity:0, delay:2.6, duration:.3, onComplete:() => e.remove() }); }
  // a comment from the audience, shown as a speech bubble along the bottom of the TV
  heckle(p, x) {
    x = String(x || '').replace(/\s+/g, ' ').trim().slice(0, 48); if (!x || !p.aud || this.quiet || Date.now() - (p.ht || 0) < 2500) return; p.ht = Date.now(); const h = this.hq ||= []; h.push([p, x]); if (h.length > 12) h.shift(); this.nextHeckle();
  }
  // four can show at once and the rest wait their turn
  nextHeckle() {
    const busy = [...this.hk.querySelectorAll('.heck')].map(e => +e.dataset.s), s = (this.slots || (this.bub ? [2, 3] : [2, 3, 1, 0])).find(i => !busy.includes(i)); if (s == null || !this.hq?.length) return; const [p, x] = this.hq.shift(); this.hs = s; const e = this.el(`<div class="heck" data-s="${s}" style="left:${[530, 850, 1180, 1500][this.hs]}px;bottom:${(this.hs % 2 ? 128 : 34) + (this.trayEl && !this.trayEl.classList.contains('bigt') ? 150 : 0)}px"><div>${this.pw(p)}</div><p><small>Audience · ${esc(p.name)}</small>${esc(x)}</p></div>`, this.hk); this.sfx('pop', this.hs + 2); g.from(e, { y:200, scale:.5, duration:.4, ease:'back.out(1.7)' }); g.to(e, { y:-30, opacity:0, delay:3.6 + x.length * .03, duration:.4, onComplete:() => { e.remove(); this.nextHeckle(); } }); this.nextHeckle();
  }
  // who sits and who watches: the longest-waiting crumbs get first dibs on a seat, then it is first come, first served
  seat(G) {
    this.cap = G.max; const L = this.people.filter(p => p.on), q = L.filter(p => !p.wantAud).sort((a, b) => (b.sat || 0) - (a.sat || 0) || b.waits - a.waits).slice(0, G.max); this.players = this.people.filter(p => q.includes(p)); this.crowd = this.people.filter(p => !q.includes(p)); this.crowd.forEach(p => { p.aud = true; p.sat = 0; }); this.players.forEach(p => p.sat = 1);
    const used = new Set(); for (const p of this.players) { p.aud = false; if (used.has(p.look)) p.look = [...Array(LOOKS).keys()].find(i => !used.has(i) && !this.players.some(x => x.look === i)) ?? p.look; used.add(p.look); }
  }
  pack(p) {
    let s = p.screen; const d = this.due; if (s?.rid && d?.rid === s.rid) s = { ...s, time:Math.max(1, Math.ceil((d.end() - performance.now()) * (FAST || 1) / 1000)) }; const B = p.aud && this.bets;
    return { t:'scr', theme:this.themeCls, me:{ name:p.name, look:p.look, vip:p === this.vip, aud:p.aud ? { c:p.crumb, n:p.score } : 0 }, code:this.room?.code, b:B ? { o:B.open ? this.players.map((q, i) => ({ i, name:q.name, look:q.look })) : 0, m:B.by.get(p.id)?.name } : 0, s:s || { k:'msg', h:'Eyes on the TV', wait:1 } };
  }
  show(p, s) { p.screen = s; this.net.send(p.id, this.pack(p)); }
  showAll(s) { for (const p of this.players) this.show(p, typeof s === 'function' ? s(p) : s); }
  showCrowd(s) { this.crowdScr = s; for (const p of this.crowd) this.show(p, typeof s === 'function' ? s(p) : s); }
  watch(h = 'Eyes on the TV', sub = '') { this.showAll({ k:'msg', h, sub, wait:1, react:1 }); if (!this.ap) this.showCrowd({ k:'crowd', h, sub }); }
  // A question for the audience alone, while the players are busy. done(ms) waits for the votes, close() counts them.
  poll({ h, sub, opts, label = 'Audience votes' }) {
    const rid = 'p' + Math.random().toString(36).slice(2), v = new Map(), P = this.ap = { rid, put:(p, x) => { if (v.has(p.id) || !Number.isInteger(x) || !opts[x]) return; v.set(p.id, x); p.screen = { k:'crowd', h:'Vote counted' }; this.paintBadge(); } };
    this.act = { label, got:() => v.size }; this.showCrowd({ k:'choice', h, sub, rid, opts:opts.map((l, i) => ({ i, label:l })) }); this.paintBadge(); const left = () => this.crowd.some(p => p.on && !v.has(p.id));
    return { done:async ms => { for (let t = 0; t < ms && left(); t += 250) await this.sleep(250); }, close:() => { if (this.ap === P) { this.ap = this.act = null; this.showCrowd({ k:'crowd', h:'Eyes on the TV' }); this.paintBadge(); } const n = opts.map(() => 0); v.forEach(x => n[x]++); return n; } };
  }
  // The audience can back a player to win, until the first scores go up
  bet(p, i) { const B = this.bets, q = this.players[i]; if (!p.aud || !B?.open || !q) return; B.by.set(p.id, q); this.sfx('pop', q.look % 8); }
  backers(q) { return this.bets ? [...this.bets.by].filter(([, x]) => x === q).map(([id]) => this.player(id)).filter(Boolean) : []; }
  closeBets() { if (this.bets?.open) this.bets.open = false; }
  // ---- timers ----
  timer(sec) { this.stopTimer(); const t = { sec, end:performance.now() + sec * 1000 / (FAST || 1) }; t.f = this.el(`<div class="fuse"><i></i><div class="spark"><svg viewBox="0 0 100 100"><path d="M50 2 L60 36 L94 24 L68 50 L96 72 L61 64 L52 98 L42 65 L6 76 L32 51 L4 28 L40 36Z" fill="#ffc629" stroke="${INK}" stroke-width="5"/><circle cx="50" cy="50" r="13" fill="#fff"/></svg></div></div>`, this.ui); t.n = this.el(`<div class="secs">${sec}</div>`, this.ui); const bar = t.f.querySelector('i'), sp = t.f.querySelector('.spark'); let last = sec;
    t.tick = () => { const l = Math.max(0, (t.end - performance.now()) * (FAST || 1) / 1000), k = l / sec; bar.style.width = k * 100 + '%'; sp.style.left = k * 100 + '%'; const n = Math.ceil(l); if (n !== last) { last = n; t.n.textContent = n; if (n <= 5) { t.n.classList.add('hurry'); this.sfx('tock'); g.fromTo(t.n, { scale:1.3 }, { scale:1, duration:.4 }); } if (n === 10 && sec >= 30 && !FAST) this.audio.say('tenleft_' + (Math.random() * 2 | 0), ['gen']); } t.raf = requestAnimationFrame(t.tick); }; t.tick(); g.from(t.n, { scale:0, duration:.4, ease:'back.out(2)' }); this.tm = t; return t; }
  stopTimer() { const t = this.tm; if (!t) return; cancelAnimationFrame(t.raf); t.f.remove(); g.to(t.n, { scale:0, duration:.2, onComplete:() => t.n.remove() }); this.tm = null; }
  tray(list, big) { this.trayEl?.remove(); if (!list) return this.trayEl = null; this.trayIn = new Set(); this.trayList = list; this.trayEl = this.el(`<div class="tray${big ? ' bigt' : ''}" style="--n:${big && list.length > 8 ? Math.ceil(list.length / 2) : list.length}">${list.map(p => `<div data-p="${esc(p.id)}">${this.pw(p)}<b>${esc(p.name)}</b></div>`).join('')}</div>`, this.ui); if (big) g.from(this.trayEl.children, { y:700, stagger:.06, duration:.55, ease:'back.out(1.4)' }); this.fireTray(); }
  fireTray() { this.trayEl?.querySelectorAll('div').forEach((d, i) => { const p = this.trayList[i]; d.classList.toggle('off', !p.on); }); }
  // Ask phones for something and wait. screen(p) describes the phone UI;
  // The audience can be given something of its own to do at the same time with crowd:{screen, need}; got.crowd holds what they sent.
  async collect({ who = this.players, time = 30, screen, onIn, tray = true, clock = true, waitMsg = 'Locked in!', music, grace = 900, others, big = false, crowd }) {
    this.chk(); const rid = Math.random().toString(36).slice(2), got = new Map(), cg = got.crowd = new Map(); let done, closing; const all = new Promise(r => done = r); this.endCollect = done; this.act = crowd ? { label:crowd.label || 'Audience ideas', got:() => cg.size } : this.ap ? this.act : null; this.paintBadge(); if (tray) this.tray(who, big); if (clock) this.timer(time); if (music) this.audio.startMusic(music); const timers = [];
    const flushCrowd = () => { for (const p of this.crowd) if (p.on && !cg.has(p.id)) this.net.send(p.id, { t:'flush', rid }); }; const waiting = () => crowd && this.crowd.some(p => p.on && !cg.has(p.id));
    const full = () => { if (closing === 2 || !who.every(p => got.has(p.id) || !p.on)) return; if (!waiting()) { closing = 2; return void setTimeout(done, 350); } if (closing) return; closing = 1; timers.push(setTimeout(() => { flushCrowd(); timers.push(setTimeout(done, 500)); }, (crowd.need ? 5000 : 1200) / (FAST || 1))); };
    const put = (p, v) => { if (got.has(p.id) || !who.includes(p)) return; got.set(p.id, v); this.sfx('done', p.look % 5); const d = this.trayEl?.querySelectorAll('div')[who.indexOf(p)]; if (d) { d.classList.add('ok'); g.fromTo(d, { y:-46 }, { y:0, duration:.5, ease:'bounce.out' }); } p.screen = { k:'msg', h:waitMsg, wait:1, react:1 }; onIn?.(p, v); full(); }; this.onDrop = full;
    this.inbox = (p, m) => { if (m.rid !== rid) return; if (p.aud) { if (crowd && !cg.has(p.id)) { cg.set(p.id, m.v); p.screen = { k:'crowd', h:crowd.sent || 'Got it!' }; this.paintBadge(); full(); } } else if (m.part) onIn?.(p, m.v, true); else put(p, m.v); };
    let end = performance.now() + time * 1000 / (FAST || 1), dl; this.due = { rid, end:() => end };
    for (const p of who) this.show(p, { ...screen(p), rid, time });
    for (const p of this.players) if (!who.includes(p)) this.show(p, others ? { ...others(p), rid } : { k:'msg', h:'Eyes on the TV', wait:1, react:1 });
    if (crowd) this.showCrowd(p => ({ ...crowd.screen(p), rid, time }));
    const arm = () => { clearTimeout(dl); dl = setTimeout(() => { for (const p of who) if (!got.has(p.id)) this.net.send(p.id, { t:'flush', rid }); if (crowd) flushCrowd(); dl = setTimeout(done, grace); }, end - performance.now()); }; arm(); this.extend = s => { end += s * 1000 / (FAST || 1); if (this.tm) this.tm.end = end; arm(); }; timers.push({ off:() => clearTimeout(dl) }); full();
    await all; timers.forEach(t => t?.off ? t.off() : clearTimeout(t)); this.inbox = this.onDrop = this.due = null; if (!this.ap) this.act = null; this.paintBadge(); if (clock) this.stopTimer(); if (tray) this.tray(null); this.chk(); this.watch(); return got;
  }
  // everyone votes for one of the options, audience included; returns {counts, by} for players and {cr} for the audience
  async vote({ who = this.players, options, time = 20, prompt, can = () => true, opt = o => ({ label:o.label }), music }) {
    const scr = p => ({ k:'choice', h:prompt, opts:options.map((o, i) => ({ i, ...opt(o, i) })).filter(o => can(p, options[o.i], o.i)) }); const r = await this.collect({ who, time, music, waitMsg:'Vote counted', screen:scr, crowd:{ need:1, label:'Audience votes', sent:'Vote counted', screen:scr } });
    const tally = m => { const b = options.map(() => []); for (const [id, v] of m) { const p = this.player(id); if (p && Number.isInteger(v) && b[v] && can(p, options[v], v)) b[v].push(p); } return b; }; const by = tally(r), cr = tally(r.crowd); return { by, counts:by.map(b => b.length), cr };
  }
  // The audience's favourite earns its makers a bonus, and any crumb who backed the winner scores too
  async crumbBonus({ cr, counts }, els, owners, m = 1, quiet = false) {
    const n = cr.map(c => c.length), top = Math.max(0, ...n); if (!top) return; const fav = n.map((_, i) => i).filter(i => n[i] === top).sort((a, b) => counts[b] - counts[a])[0], win = Math.max(...counts);
    cr.forEach((c, i) => { if (win && counts[i] === win) c.forEach(p => this.give(p, 100 * m)); if (!c.length || !els[i]) return; const t = this.el(this.audVotes(c, i === fav ? 'Audience pick' : 'Audience', i === fav ? 150 * m : 0, els[i].offsetWidth < 330), els[i]); g.from(t, { y:120, scale:.3, duration:.45, delay:i * .05, ease:'back.out(1.8)' }); });
    this.sfx('sparkle'); for (const p of owners[fav] || []) this.give(p, 150 * m); await this.sleep(500); if (!quiet) await this.say('crumbs', { bubble:false }); else await this.sleep(900);
  }
  // a tag that says how many of the audience voted for something
  audVotes(c, label = 'Audience', bonus = 0, slim = false) { return `<div class="crv${bonus ? ' fav' : ''}${slim ? ' slim' : ''}"><em>${label}</em>${slim ? '' : c.slice(0, 3).map(p => this.pw(p)).join('')}<b>${c.length} ${c.length === 1 ? 'vote' : 'votes'}</b>${bonus ? `<b class="plus">+${bonus}</b>` : ''}</div>`; }
  // a row (or two) of cushions, as big as the crowd allows
  lineup(list, { top = 400, max = 270 } = {}) { const n = list.length, rows = n > 8 ? 2 : 1, per = Math.ceil(n / rows), w = Math.min(rows > 1 ? 172 : max, 1560 / per - 16), row = this.el('<div class="layer"></div>'); return new Map(list.map((p, i) => { const r = i / per | 0, c = i % per, k = r ? n - per : per; const e = this.el(`<div style="position:absolute;left:${960 - k * (w + 16) / 2 + c * (w + 16) + 8}px;top:${rows > 1 ? top - 90 + r * 260 : top + (270 - w) / 2}px;width:${w}px;text-align:center">${this.pw(p)}<b class="nm" style="font-size:${Math.max(24, Math.min(42, w / 6))}px">${esc(p.name)}</b></div>`, row); g.from(e, { y:700, delay:i * .04, duration:.5, ease:'back.out(1.3)' }); return [p, e]; })); }
  give(p, n) { p.score = Math.max(0, p.score + n); p.delta += n; }
  async scores({ final = false } = {}) {
    this.closeBets(); await this.clear(); this.place(this.players.length > 5 ? 'off' : 'corner'); this.audio.startMusic(this.theme); this.watch('Checking the scores...'); const old = [...this.players].sort((a, b) => (b.score - b.delta) - (a.score - a.delta)), nw = [...this.players].sort((a, b) => b.score - a.score); const max = Math.max(1, ...nw.map(p => p.score)), two = nw.length > 8, per = two ? Math.ceil(nw.length / 2) : nw.length, H = Math.min(132, 640 / per), Z = Math.min(1.35, H / 88), at = i => ({ top:(i % per) * H, left:two && i >= per ? 890 : 0 });
    this.el(`<div class="big" style="top:60px;font-size:130px">${final ? 'Final scores' : 'The scores'}</div>`); const box = this.el(`<div class="rows${two ? ' two' : ''}" style="--z:${Z}"></div>`); const R = new Map(old.map((p, i) => { const e = this.el(`<div class="row" style="top:${at(i).top}px;left:${at(i).left}px"><div class="pw">${this.pw(p)}</div><div class="bar"><i style="background:${COLORS[p.look].c};width:${(p.score - p.delta) / max * 100}%"></i><b>${esc(p.name)}</b>${this.backers(p).length ? `<em>Audience backing: ${this.backers(p).length}</em>` : ''}</div><div class="n">${p.score - p.delta}</div></div>`, box); return [p, e]; }));
    g.from([...R.values()], { x:-1500, stagger:.05, duration:.5, ease:'back.out(1.1)' }); const talk = this.say('scores'); await this.sleep(900); for (const p of old) { const e = R.get(p), o = { v:p.score - p.delta }; g.to(e.querySelector('i'), { width:p.score / max * 100 + '%', duration:1.1, ease:'power2.out' }); g.to(o, { v:p.score, duration:1.1, onUpdate:() => e.querySelector('.n').textContent = Math.round(o.v) }); } this.sfx('sparkle'); await this.sleep(1200); nw.forEach((p, i) => g.to(R.get(p), { ...at(i), duration:.7, ease:'power3.inOut' })); if (nw.some((p, i) => p !== old[i])) this.sfx('whoosh'); await talk; await this.sleep(final ? 900 : 1700); this.people.forEach(p => p.delta = 0); if (!final) { await this.clear(); this.place('corner', .4); }
  }
  async winner() {
    this.audio.stopMusic(); await this.clear(); const top = Math.max(...this.players.map(p => p.score)), W = this.players.filter(p => p.score === top); this.place('mid'); this.sfx('roll'); this.watch('Who won?'); await this.sleep(1600); this.sfx('fanfare'); this.confetti(130); this.shake();
    const w = W.length > 2 ? 230 : 330; const box = this.el(`<div style="position:absolute;left:0;right:0;top:${W.length > 2 ? 210 : 180}px;display:flex;justify-content:center;gap:24px">${W.map(p => `<div style="width:${w}px;text-align:center"><svg viewBox="0 0 200 90" style="display:block;width:70%;margin:0 auto -24px;position:relative;z-index:2;overflow:visible"><path d="M10 84 L2 18 L54 50 L100 4 L146 50 L198 18 L190 84Z" fill="#ffc629" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><circle cx="100" cy="62" r="9" fill="#ff5a45" stroke="${INK}" stroke-width="5"/></svg><div>${this.pw(p)}</div></div>`).join('')}</div>`); this.el(`<div class="big" style="top:38px;font-size:${W.length > 2 ? 90 : 128}px">${W.length > 1 ? 'It\'s a tie!' : esc(W[0].name) + ' wins!'}</div>`);
    g.from(box.children, { y:-700, stagger:.15, duration:1, ease:'bounce.out' }); g.to(box.children, { rotation:4, yoyo:true, repeat:9, duration:.4, delay:1, ease:'sine.inOut' }); this.showAll(p => ({ k:'msg', h:W.includes(p) ? 'You won!' : 'So close. Probably.', sub:`${p.score} points`, react:1, wait:1 })); await this.say(W.length > 1 ? 'tie' : 'winner'); await this.sleep(1800);
    const all = this.bets?.by.size || 0, right = W.flatMap(q => this.backers(q)); right.forEach(p => this.give(p, 300));
    const best = [...this.crowd].sort((a, b) => b.score - a.score)[0]; if (best?.score > 0) { this.slots = [0, 1]; this.hk.innerHTML = ''; const e = this.el(`<div class="crumbwin">${this.pw(best)}<div><small>Audience star: Crumb of the Night</small>${esc(best.name)}<b>${best.score} points${all ? `. ${right.length} of ${all} backed the winner` : ''}</b></div></div>`, this.over); this.sfx('sparkle'); g.from(e, { x:900, duration:.6, ease:'back.out(1.3)' }); this.show(best, { k:'crowd', h:'You are the Crumb of the Night!', sub:`${best.score} points` }); await this.say('crumbwin'); await this.sleep(1600); }
  }
  // ---- the evening ----
  async start() { this.audio.start(); this.audio.pack('gen'); const old = savedRoom(); if (old?.people) this.people = old.people.map(p => ({ ...p, score:0, delta:0, on:false, waits:0, aud:false })); this.openRoom(old); for (let first = true;; first = false) { const G = await this.menu(first); if (await this.lobby(G)) await this.run(G); } }
  openRoom(old) { this.net.on('open', c => { this.room = { code:c, url:HOME + (Q.get('broker') ? '?broker=' + Q.get('broker') : '') + '#' + c }; this.onRoom?.(); }); this.net.on('error', e => { if (e === 'elsewhere') { this.moved = true; this.audio.setMusic(0); this.el('<div class="moved"><b>The show moved to another window.</b></div>', this.tv); return; } if (!this.room) { this.roomErr = 1; this.onRoom?.(); } }); this.net.open(old); }
  // the QR code and the four letters
  roomInto(box) {
    const paint = () => { const h = box.querySelector('.hint'); if (!this.room) { if (this.roomErr) h.textContent = 'Can\'t reach the internet to open a room. Check the connection and reload.'; return; } const q = qrcode(0, 'M'); q.addData(this.room.url); q.make(); box.querySelector('.qr').innerHTML = q.createSvgTag({ scalable:true, margin:1 }); h.innerHTML = `Scan me, or go to <span class="adr">${esc(ADDR)}</span> and enter`; box.querySelector('.code').textContent = this.room.code; }; this.onRoom = paint; paint();
  }
  // Step one: choose the game, on the TV or on the first phone in
  async menu(first) {
    this.setTheme('lobby'); this.stage.className = 'stage t-lobby'; this.quit = false; this.inGame = false; this.bets = this.ap = this.act = this.slots = null; this.hq = []; this.hk.innerHTML = ''; this.paintBadge(); this.audio.startMusic('lobby'); this.place('corner', first ? 0 : .7); this.people.forEach(p => { p.score = 0; p.delta = 0; p.aud = false; });
    this.el('<div class="big" style="top:52px;font-size:110px">Pick a game</div>'); const cards = this.el(`<div class="cards">${GAMES.map((G, i) => `<button class="gc" data-i="${i}" style="background:${G.color}"><div class="art">${G.art}</div><span class="cap">${G.min === 1 ? 'Up to ' + G.max : G.min + ' to ' + G.max} players</span><h3 style="font-family:'${G.font}'">${G.title}</h3><p>${G.tag}</p></button>`).join('')}</div>`); g.from(cards.children, { y:900, rotation:() => (Math.random() - .5) * 30, stagger:.09, duration:.7, ease:'back.out(1.2)' }); this.sfx('whoosh');
    const mj = this.el('<div class="mjoin"><div class="qr"></div><div><p class="hint">Opening a room...</p><div class="code"></div><p class="here"></p></div></div>'); g.from(mj, { y:400, duration:.6, delay:.4, ease:'back.out(1.2)' }); this.roomInto(mj);
    let ok; const ch = new Promise(r => ok = r); cards.addEventListener('click', e => { const b = e.target.closest('.gc'); if (b) ok(+b.dataset.i); }); let f = 0; const foc = i => { f = (i + GAMES.length) % GAMES.length; cards.children[f].focus({ preventScroll:true }); }; this.menuKey = e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); foc(document.activeElement?.closest?.('.gc') ? f + (e.key === 'ArrowRight' ? 1 : -1) : f); } };
    const scr = () => { const n = this.people.filter(p => p.on).length; mj.querySelector('.here').textContent = n ? `${n} ${n === 1 ? 'person' : 'people'} here` : ''; for (const p of this.people) this.show(p, p === this.vip ? { k:'choice', h:'Pick a game', cmd:'game', opts:GAMES.map((G, i) => ({ i, label:G.title, sub:`${G.min === 1 ? 'Up to ' + G.max : G.min + ' to ' + G.max} players. ${G.tag}` })) } : { k:'msg', h:`${this.vip.name} is picking a game`, react:1, wait:1 }); this.refreshJoin(); }; scr(); this.onSeat = scr; this.cap = 99; this.cmd = (p, m) => { if (p === this.vip && m.c === 'game' && GAMES[m.v]) ok(m.v); };
    const t = (async () => { if (first) await this.say('welcome'); await this.say(first ? 'pick' : 'again'); })().catch(() => {}); const i = await ch; this.cmd = this.onSeat = this.menuKey = this.onRoom = null; this.ctl('skip'); await t; const c = cards.children[i]; this.sfx('ding'); await g.to(c, { scale:1.12, rotation:-3, duration:.25, ease:'back.out(3)' }); await this.clear(); return GAMES[i];
  }
  refreshJoin() { for (const [pid] of this.net.links) if (!this.player(pid)) this.net.send(pid, { t:'scr', theme:this.themeCls, s:this.joinScreen() }); }
  // Step two: everyone hops on for that game. Full couch? The rest become the audience.
  async lobby(G) {
    this.people.forEach(p => p.sat = 0);
    this.audio.startMusic('lobby'); this.place('big', 0); g.from(this.cbox, { y:1200, duration:.9, ease:'back.out(1.1)' }); this.sfx('whoosh');
    const lg = this.el(`<div class="lobbylogo"><div class="big" style="position:static;font-family:'${G.font}';font-size:${G.lsize || 128}px">${G.title}</div><b class="sub">${G.min === 1 ? 'Up to ' + G.max : G.min + ' to ' + G.max} players. Everyone else can join the audience.</b></div>`); g.from(lg, { y:-500, duration:.9, ease:'back.out(1.4)', delay:.3 });
    const jb = this.el('<div class="join"><div class="qr"></div><p class="hint">Opening a room...</p><div class="code"></div><p class="go"></p></div>'); g.from(jb, { x:700, duration:.7, ease:'back.out(1.2)', delay:.5 }); this.roomInto(jb);
    const seats = this.el('<div class="layer"></div>', this.over), on = new Map(); const many = G.max > 8;
    const pos = i => { if (i > 7) { const x = i - 8; return [276 + x * 118 + 6, 374 + Math.abs(x - 3.5) ** 2 * 3.2, 110]; } const x = [3, 4, 2, 5, 1, 6, 0, 7][i]; return [276 + x * 118 - 6, 478 + Math.abs(x - 3.5) ** 2 * 3.2, 134]; }; const cpos = (i, n) => [230 + (i + .5) * Math.min(120, 900 / n), 968, Math.min(84, 800 / n)];
    const draw = (p, x, y, w, cls, i) => { const key = cls + p.look; let o = on.get(p); if (o && o.key !== key) { o.e.remove(); on.delete(p); o = null; } if (!o) { const e = this.el(`<div class="seat ${cls}" style="left:${x}px;top:${y}px;width:${w}px">${this.pw(p)}<b class="nm">${esc(p.name)}</b></div>`, seats); o = { e, key }; on.set(p, o); g.from(e, { y:-900, rotation:(Math.random() - .5) * 200, duration:.85, ease:'bounce.out' }); this.sfx(p.aud ? 'pop' : 'join', i % 8); return true; } g.to(o.e, { left:x, top:y, width:w, duration:.35 }); return false; };
    const sync = np => { this.seat(G); const n = this.players.length, C2 = this.crowd.filter(p => p.on), seen = C2.slice(0, 14); for (const [p, o] of on) if (!p.on || (p.aud && !seen.includes(p))) { o.e.remove(); on.delete(p); } this.players.forEach((p, i) => draw(p, ...pos(i), i > 7 ? 'up' : '', i)); seen.forEach((p, i) => draw(p, ...cpos(i, seen.length), 'cr', i));
      if (np) setTimeout(() => { this.jolt(); if (!FAST && !this.audio.cur) this.say(np.aud ? 'crumbjoin' : 'join', { bubble:false }).catch(() => {}); }, 380); const need = G.min - n, v = this.vip; jb.querySelector('.go').textContent = !v ? '' : need > 0 ? `Need ${need} more to start` : `${n} on the couch${C2.length ? `, ${C2.length} in the audience` : ''}. ${v.name} starts the show.`;
      for (const p of this.people) this.show(p, { k:'wait', vip:p === v, vname:v?.name, need, n, cap:G.max, title:G.title, aud:p.aud, want:!!p.wantAud, full:n >= G.max }); this.refreshJoin(); };
    this.onSeat = sync; let ok; const go = new Promise(r => ok = r); this.cmd = (p, m) => { if (m.c === 'aud') { p.wantAud = !p.wantAud; sync(); } if (p !== this.vip) return; if (m.c === 'back') ok(false); if (m.c === 'start' && this.players.length >= G.min) ok(true); }; sync();
    (async () => { await this.sleep(900); if (this.onSeat) await this.say('lobby'); })().catch(() => {});
    const yes = await go; this.cmd = this.onSeat = this.onRoom = null; this.audio.stopVoice(); this.bubble(''); for (const p of this.people) p.waits = p.aud && !p.wantAud ? p.waits + 1 : 0; if (yes) this.sfx('fanfare'); await this.clear(); return yes;
  }
  async run(G) {
    this.inGame = true; this.bets = this.players.length > 1 ? { open:true, by:new Map() } : null; this.paintBadge(); this.packs = [G.pack, 'gen']; const load = this.audio.pack(G.pack); this.audio.stopMusic(); this.watch(G.title, 'Get comfortable.'); try {
      await this.wipe(() => { this.scene.innerHTML = this.over.innerHTML = ''; this.setTheme(G.theme, G.hat); this.place('off', 0); }); this.watch(G.title, 'Get comfortable.'); const t = this.el(`<div class="title"><div class="big" style="position:static;font-size:${G.tsize || 210}px;max-width:1700px">${G.title}</div></div>`); g.from(t.firstElementChild, { scale:3.4, rotation:-14, opacity:0, duration:.5, ease:'power4.in', onComplete:() => { this.sfx('slam'); this.shake(30); g.fromTo(t.firstElementChild, { scale:1.1 }, { scale:1, duration:.7, ease:'elastic.out(1.2,.35)' }); } }); await load; await this.sleep(620); this.audio.startMusic(G.theme); this.place('corner'); await this.say(G.key + '_title', { bubble:false }); await this.sleep(500); await this.clear();
      await G.run(this); await this.scores({ final:true }); await this.winner(); } catch (e) { if (e.message !== 'quit') { console.error(e); window.__err = e.stack; } this.stopTimer(); this.tray(null); this.bubble(''); this.inbox = this.onThrow = this.ap = this.act = this.due = null; this.quit = false; } this.packs = ['gen']; this.audio.stopMusic(); await this.wipe(() => { this.scene.innerHTML = this.over.innerHTML = ''; this.bubble(''); });
  }
  // a beat of quiet for the room to read what somebody wrote
  read(text = '', k = 1) { return this.sleep((750 + Math.min(60, text.length) * 38) * k); }
  // play a rendered buffer; tick(seconds) runs every frame
  playBuffer(buf, tick) { const c = this.audio.ctx, s = c.createBufferSource(); s.buffer = buf; s.connect(this.audio.singBus); const t0 = c.currentTime + .06; s.start(t0); return new Promise(r => { let raf; const d = () => { cancelAnimationFrame(raf); this.waits.delete(sk); clearTimeout(t); r(); }; const sk = () => { try { s.stop(); } catch {} d(); }; const t = setTimeout(sk, (buf.duration * 1000 + 300) / (FAST || 1)); this.waits.add(sk); s.onended = d; const f = () => { raf = requestAnimationFrame(f); tick?.(Math.max(0, c.currentTime - t0)); }; f(); }); }
  // step-through explainer: Chester talks over a few illustrated cards
  async explain(keys, cards) { this.place('left'); const box = this.el('<div class="layer"></div>'); for (let i = 0; i < keys.length; i++) { box.innerHTML = ''; if (cards[i]) { const e = this.el(`<div style="position:absolute;left:900px;top:70px;width:920px;height:340px;display:grid;place-items:center">${cards[i]}</div>`, box); g.from(e, { scale:.3, opacity:0, duration:.4, ease:'back.out(1.7)' }); this.sfx('pop'); } await this.say(keys[i]); } await this.clear(); this.place('corner'); }
}
