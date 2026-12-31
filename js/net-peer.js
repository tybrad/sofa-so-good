// The fallback for plain file hosts: phones talk straight to the TV over WebRTC, and PeerJS's public broker introduces them.
const PRE = 'sofasogood-v1-';
const LET = 'BCDFGHJKLMNPQRSTVWXZ';
export const newCode = () => Array.from({ length:4 }, () => LET[Math.random() * LET.length | 0]).join('');
const q = new URLSearchParams(location.search);
const opts = q.get('broker') ? { host:q.get('broker').split(':')[0], port:+q.get('broker').split(':')[1], path:'/', secure:false, config:{ iceServers:[] } } : {};
export class Hub { constructor() { this.h = {}; } on(k, f) { (this.h[k] ||= []).push(f); return this; } fire(k, ...a) { (this.h[k] || []).forEach(f => f(...a)); } }

// TV side. Fires 'open'(code), 'msg'(pid, msg, reply), 'drop'(pid), 'error'(text)
export class HostNet extends Hub {
  constructor() { super(); this.links = new Map(); }
  open() {
    this.code = newCode();
    if (!window.Peer) { this.fire('error', 'offline'); return; }
    const go = () => {
      this.peer = new Peer(PRE + this.code, opts);
      this.peer.on('open', () => this.fire('open', this.code));
      this.peer.on('error', e => { if (e.type === 'unavailable-id') { this.code = newCode(); go(); } else if (['network', 'server-error', 'socket-error', 'socket-closed', 'browser-incompatible'].includes(e.type)) this.fire('error', e.type); });
      this.peer.on('disconnected', () => setTimeout(() => { if (!this.peer.destroyed) try { this.peer.reconnect(); } catch {} }, 1500));
      this.peer.on('connection', c => { let pid = null; c.on('data', m => { if (!m || typeof m !== 'object') return; c.seen = Date.now(); if (m.t === 'hi') { pid = String(m.pid).slice(0, 40); this.links.set(pid, c); } else if (pid && !this.links.has(pid)) { this.links.set(pid, c); this.fire('msg', pid, { t:'hi', pid }); } if (m.t === 'ping') { try { c.send({ t:'pong' }); } catch {} return; } if (pid) this.fire('msg', pid, m); }); c.seen = Date.now(); const beat = setInterval(() => { if (Date.now() - c.seen > 8000) bye(); if (!c.open && Date.now() - c.seen > 60000) clearInterval(beat); }, 2000); const bye = () => { if (pid && this.links.get(pid) === c) { this.links.delete(pid); this.fire('drop', pid); } }; c.on('close', bye); c.on('error', bye); c.on('iceStateChanged', s => { if (s === 'failed' || s === 'closed') bye(); }); });
    }; go();
  }
  send(pid, m) { const c = this.links.get(pid); if (c) try { c.send(m); } catch (e) { console.warn('send', e); } }
}
// a real phone
export class PhoneLink extends Hub {
  constructor(code, pid) { super(); this.code = code.toUpperCase(); this.pid = pid; this.tries = 0; }
  start() {
    this.peer = new Peer(opts);
    this.peer.on('open', () => this.dial());
    this.peer.on('error', e => { if (e.type === 'peer-unavailable') this.live ? this.again() : this.fire('error', 'noroom'); else if (!this.live) this.fire('error', e.type); else this.again(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && this.live && !(this.c && this.c.open)) this.again(); });
  }
  dial() { const c = this.c = this.peer.connect(PRE + this.code, { reliable:true }); let ok = false; c.on('open', () => { ok = true; this.live = true; this.tries = 0; this.fire('open'); }); this.last = Date.now(); c.on('data', m => { this.last = Date.now(); if (m.t !== 'pong') this.fire('msg', m); }); clearInterval(this.hb); this.hb = setInterval(() => { if (this.c !== c || !this.live) return; if (c.open) c.send({ t:'ping' }); if (Date.now() - this.last > 9000 && !document.hidden) { this.last = Date.now(); try { c.close(); } catch {} this.again(); } }, 2500); c.on('close', () => { if (this.c === c) this.again(); }); setTimeout(() => { if (!ok && this.c === c) this.live ? this.again() : this.fire('error', 'slow'); }, 12000); }
  again() { if (this.wait) return; this.fire('lost'); this.wait = setTimeout(() => { this.wait = 0; if (this.peer.disconnected && !this.peer.destroyed) try { this.peer.reconnect(); } catch {} if (this.peer.destroyed) this.start(); else this.dial(); }, Math.min(6000, 900 * ++this.tries)); }
  send(m) { if (this.c && this.c.open) this.c.send(m); }
}
