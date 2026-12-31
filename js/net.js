// How the TV and the phones reach each other. The website passes messages through its own room (worker/index.js).
// A plain file host such as GitHub Pages has no rooms, so there we fall back to PeerJS.
import * as P from './net-peer.js';
import { Hub, newCode } from './net-peer.js';
export const q = new URLSearchParams(location.search);
export const PEER = q.has('broker') || location.hostname.endsWith('github.io') || location.protocol === 'file:';
const at = (code, o) => `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws/${code}?${new URLSearchParams(o)}`;
// recordings are the only binary we send, always as the value of an answer
const enc = m => { if (!(m.v instanceof ArrayBuffer)) return JSON.stringify(m); const b = new Uint8Array(m.v); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return JSON.stringify({ ...m, v:{ b64:btoa(s) } }); };
const dec = m => { if (m && typeof m.v?.b64 === 'string') try { m.v = Uint8Array.from(atob(m.v.b64), c => c.charCodeAt(0)).buffer; } catch { m.v = null; } return m; };
const rnd = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');

// One socket that keeps itself alive. onClose returns true when it should not come back.
class Line {
  constructor(url, onMsg, onClose) { this.url = url; this.onMsg = onMsg; this.onClose = onClose; this.tries = 0; addEventListener('online', () => this.kick()); document.addEventListener('visibilitychange', () => { if (!document.hidden) this.kick(); }); this.dial(); }
  get up() { return this.ws?.readyState === 1; }
  dial() {
    clearTimeout(this.wait); this.wait = 0; const ws = this.ws = new WebSocket(this.url()); this.last = Date.now();
    ws.onopen = () => { this.last = Date.now(); }; ws.onmessage = e => { this.last = Date.now(); if (e.data === 'pong') return; this.tries = 0; let m; try { m = JSON.parse(e.data); } catch { return; } if (m.t === 'bye') { this.ws = null; try { ws.close(); } catch {} return this.gone(m.code); } this.onMsg(m); };
    ws.onclose = e => { if (this.ws === ws) this.gone(e.code); };
    clearInterval(this.hb); this.hb = setInterval(() => { if (this.ws !== ws) return; if (this.up) ws.send('ping'); if (Date.now() - this.last > 9000 && !document.hidden) { this.ws = null; try { ws.close(); } catch {} this.gone(1006); } }, 3000);
  }
  gone(code) { clearInterval(this.hb); if (this.dead || this.onClose(code)) { this.dead = true; return; } if (!this.wait) this.wait = setTimeout(() => this.dial(), Math.min(5000, 300 * 2 ** this.tries++)); }
  kick() { if (this.dead) return; if (this.wait) { this.tries = 0; this.dial(); } else if (this.up) this.ws.send('ping'); }
  send(s) { if (!this.up) return false; this.ws.send(s); return true; }
}
// TV side. Fires 'open'(code), 'msg'(pid, msg), 'drop'(pid), 'error'(text), 'line'(up)
class RoomHost extends Hub {
  constructor() { super(); this.links = new Map(); }
  open(saved) {
    this.code = saved?.code || newCode(); this.key = saved?.key || rnd(); let opened = false;
    this.line = new Line(() => at(this.code, { role:'tv', key:this.key }), m => {
      if (m.t === 'open') { if (!opened) { opened = true; this.fire('open', this.code); } this.fire('line', true); this.here(m.here, true); }
      if (m.t === 'here') this.here(m.here); if (m.t === 'drop') this.lose(m.pid); if (m.t === 'm') { if (m.m?.t === 'hi') this.links.set(m.from, 1); else this.meet(m.from); this.fire('msg', m.from, dec(m.m)); }
    }, code => { if (code === 4409 && !opened) { this.code = newCode(); return false; } if (code === 4000) { this.fire('error', 'elsewhere'); return true; } this.fire('line', false); if (!opened) this.fire('error', 'offline'); return false; });
    setInterval(() => this.line.send('{"t":"who"}'), 5000);
  }
  meet(pid) { if (!this.links.has(pid)) { this.links.set(pid, 1); this.fire('msg', pid, { t:'hi' }); } }
  lose(pid) { if (this.links.delete(pid)) this.fire('drop', pid); }
  // after our own connection comes back, everyone gets their screen again in case we missed each other
  here(pids, again) { for (const p of [...this.links.keys()]) if (!pids.includes(p)) this.lose(p); for (const p of pids) this.links.has(p) && again ? this.fire('msg', p, { t:'hi' }) : this.meet(p); }
  close() { this.line?.send('{"t":"bye"}'); }
  send(pid, m) { this.line?.send(JSON.stringify({ to:pid, m })); }
}
// phone side. Fires 'open', 'msg'(msg), 'lost', 'error'(noroom | full | elsewhere)
class RoomPhone extends Hub {
  constructor(code, pid) { super(); this.code = code.toUpperCase(); this.pid = pid; this.out = []; }
  start() {
    this.line = new Line(() => at(this.code, { role:'phone', pid:this.pid }), m => {
      if (m.t === 'tv') { this.tv = !!m.on; if (!this.tv) return this.fire('lost'); for (const s of this.out.splice(0)) this.line.send(s); this.fire('open'); }
      if (m.t === 'm') this.fire('msg', m.m);
    }, code => { this.tv = false; const e = { 4404:'noroom', 4429:'full', 4000:'elsewhere', 4400:'noroom' }[code]; if (e) { this.fire('error', e); return true; } this.fire('lost'); return false; });
  }
  // an answer given while the connection is down waits here and goes first when it returns
  send(m) { const s = enc(m); if (this.tv && this.line.send(s)) return; if (m.t === 'in' && !m.part) this.out = [s]; }
}
export const HostNet = PEER ? P.HostNet : RoomHost, PhoneLink = PEER ? P.PhoneLink : RoomPhone;
