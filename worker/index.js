// The website's only moving part. Pages are plain files; /ws/CODE joins a room.
// A room passes messages between one TV and its phones and stores none of them.
import { DurableObject } from 'cloudflare:workers';
const MAX_PHONES = 130, MAX_BYTES = 900_000, STALE = 11_000, EMPTY = 30 * 60_000;
export default {
  async fetch(req, env) {
    const u = new URL(req.url), m = u.pathname.match(/^\/ws\/([A-Z]{4})$/);
    if (!m) return env.ASSETS.fetch(req);
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('This address is for the games.', { status:426 });
    if (req.headers.get('Origin') !== u.origin) return new Response('Wrong site', { status:403 });
    return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
  },
};
const say = (ws, o) => { try { ws.send(JSON.stringify(o)); } catch {} };
export class Room extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.rate = new Map(); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); }
  // a socket we have replaced can take a moment to close, so it is marked and skipped
  live(tag) { return this.ctx.getWebSockets(tag).filter(w => w.readyState === 1 && !w.deserializeAttachment()?.old); }
  get tv() { return this.live('tv')[0]; }
  // says goodbye in words first, because the close itself can take a few seconds to arrive
  retire(ws, code, why) { ws.serializeAttachment({ ...ws.deserializeAttachment(), old:1 }); say(ws, { t:'bye', code }); try { ws.close(code, why); } catch {} }
  async fetch(req) {
    const q = new URL(req.url).searchParams, [client, ws] = Object.values(new WebSocketPair());
    // Refusals still open the socket first: a browser can only read the reason from a close code.
    const no = (code, why) => { ws.accept(); ws.close(code, why); return new Response(null, { status:101, webSocket:client }); };
    const key = await this.ctx.storage.get('key');
    if (q.get('role') === 'tv') {
      const k = String(q.get('key') || ''); if (k.length < 16 || k.length > 64) return no(4400, 'key'); if (key && key !== k) return no(4409, 'taken');
      for (const w of this.live('tv')) this.retire(w, 4000, 'replaced');
      this.ctx.acceptWebSocket(ws, ['tv']); ws.serializeAttachment({ tv:1 }); await this.ctx.storage.put('key', k); await this.ctx.storage.deleteAlarm();
      const phones = this.live('phone'); say(ws, { t:'open', here:phones.map(w => w.deserializeAttachment().pid) }); phones.forEach(w => say(w, { t:'tv', on:1 }));
    } else {
      const pid = String(q.get('pid') || ''); if (!/^[a-z0-9]{8,40}$/i.test(pid)) return no(4400, 'pid'); if (!key) return no(4404, 'noroom');
      for (const w of this.live('p:' + pid)) this.retire(w, 4000, 'replaced'); if (this.live('phone').length >= MAX_PHONES) return no(4429, 'full');
      this.ctx.acceptWebSocket(ws, ['phone', 'p:' + pid]); ws.serializeAttachment({ pid, at:Date.now() }); say(ws, { t:'tv', on:this.tv ? 1 : 0 });
    }
    return new Response(null, { status:101, webSocket:client });
  }
  async webSocketMessage(ws, data) {
    if (typeof data !== 'string' || data.length > MAX_BYTES) return; const a = ws.deserializeAttachment(); if (!a || a.old) return; let m; try { m = JSON.parse(data); } catch { return; }
    if (a.tv) {
      if (m.t === 'who') { const now = Date.now(); return say(ws, { t:'here', here:this.live('phone').filter(w => now - Math.max(w.deserializeAttachment().at, +(this.ctx.getWebSocketAutoResponseTimestamp(w) || 0)) < STALE).map(w => w.deserializeAttachment().pid) }); }
      if (m.t === 'bye') return this.shut(); if (typeof m.to === 'string') for (const w of this.live('p:' + m.to)) say(w, { t:'m', m:m.m }); return;
    }
    // a phone that floods the room gets ignored until it calms down
    const now = Date.now(), r = this.rate.get(a.pid) || { n:0, at:now }; if (now - r.at > 1000) { r.n = 0; r.at = now; } this.rate.set(a.pid, r); if (++r.n > 30) return;
    const tv = this.tv; if (tv) say(tv, { t:'m', from:a.pid, m }); else say(ws, { t:'tv', on:0 });
  }
  async webSocketClose(ws, code) { try { ws.close(code === 1005 || code === 1006 ? 1000 : code); } catch {} await this.left(ws); }
  async webSocketError(ws) { await this.left(ws); }
  async left(ws) {
    const a = ws.deserializeAttachment(); if (!a || a.old) return; ws.serializeAttachment({ ...a, old:1 });
    if (a.tv) { this.live('phone').forEach(w => say(w, { t:'tv', on:0 })); await this.ctx.storage.setAlarm(Date.now() + EMPTY); }
    else { this.rate.delete(a.pid); if (!this.live('p:' + a.pid).length && this.tv) say(this.tv, { t:'drop', pid:a.pid }); }
  }
  async alarm() { if (!this.tv) await this.shut(); }
  async shut() { for (const w of this.live()) this.retire(w, 4404, 'noroom'); await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }
}
