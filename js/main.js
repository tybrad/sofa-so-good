import { Show, FAST, ADDR, savedRoom } from './host.js'; import { Phone } from './phone.js'; import { HostNet, PhoneLink } from './net.js'; import { chester, logo } from './art.js'; import { SETS } from './sets.js';
const app = document.getElementById('app');
const pid = () => { try { let p = localStorage.getItem('ssg-pid'); if (!p) localStorage.setItem('ssg-pid', p = Math.random().toString(36).slice(2) + Date.now().toString(36)); return p; } catch { return Math.random().toString(36).slice(2); } };
const join = code => { app.innerHTML = '<div style="position:absolute;inset:0"></div>'; window.phone = new Phone(app.firstElementChild, new PhoneLink(code, pid())); };
const tv = () => { app.innerHTML = '<div style="position:absolute;inset:0"></div>'; const s = window.show = new Show(app.firstElementChild, new HostNet()); s.start(); };
// The front page is only for joining. The TV has its own page, /tv.
const CODE = /^[A-Z]{4}$/, clean = v => v.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
const land = () => {
  app.innerHTML = `<div class="land">${SETS.lobby()}<div class="box">${logo}<form id="jf"><label for="cd">Enter the four letters on the TV</label><input class="in" id="cd" maxlength="4" placeholder="CODE" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go"><button class="b" disabled>Join</button></form><small>Exhibit art: Twemoji, CC BY 4.0</small></div></div>`;
  const cd = app.querySelector('#cd'), b = app.querySelector('.b'); cd.oninput = () => { const v = clean(cd.value); if (cd.value !== v) cd.value = v; b.disabled = v.length < 4; }; app.querySelector('#jf').onsubmit = e => { e.preventDefault(); const c = clean(cd.value); if (CODE.test(c)) location.hash = c; else cd.focus(); }; if (matchMedia('(pointer:fine)').matches) cd.focus();
};
// The first press is needed because browsers block sound until somebody clicks
const tvLand = () => {
  const back = savedRoom();
  app.innerHTML = `<div class="land">${SETS.lobby()}<div class="box">${logo}<div>${chester()}</div><button class="b" id="tv">${back ? 'Back to the show' : 'Start the show'}</button><p>${back ? `Room ${back.code} is still open, and everybody is still in it.` : `This page is for the big screen. Phones join at <b>${ADDR}</b>`}</p></div></div>`;
  app.querySelector('#tv').onclick = tv; app.querySelector('#tv').focus();
};
if (/\/tv(\.html)?\/?$/.test(location.pathname)) tvLand();
else { const h = () => location.hash.slice(1).toUpperCase(); const go = () => CODE.test(h()) ? join(h()) : land(); go(); addEventListener('hashchange', go); }
