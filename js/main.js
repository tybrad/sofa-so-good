import { Show, FAST } from './host.js'; import { Phone } from './phone.js'; import { HostNet, PhoneLink } from './net.js'; import { chester, logo } from './art.js'; import { SETS } from './sets.js';
const app = document.getElementById('app');
const pid = () => { try { let p = localStorage.getItem('ssg-pid'); if (!p) localStorage.setItem('ssg-pid', p = Math.random().toString(36).slice(2) + Date.now().toString(36)); return p; } catch { return Math.random().toString(36).slice(2); } };
const join = code => { app.innerHTML = '<div style="position:absolute;inset:0"></div>'; window.phone = new Phone(app.firstElementChild, new PhoneLink(code, pid())); };
const tv = () => { app.innerHTML = '<div style="position:absolute;inset:0"></div>'; const s = window.show = new Show(app.firstElementChild, new HostNet()); s.start(); };
const land = () => {
  app.innerHTML = `<div class="land">${SETS.lobby()}<div class="box">${logo}<div>${chester()}</div><div class="opts"><div class="otv"><button class="b" id="tv">This screen is the TV</button></div><form class="oph" id="jf"><label for="cd">On your phone? Type the code from the TV</label><div class="row2"><input class="in" id="cd" maxlength="4" placeholder="CODE" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="b alt">Join</button></div></form></div><small>Exhibit art: Twemoji, CC BY 4.0</small></div></div>`;
  const $ = s => app.querySelector(s); $('#tv').onclick = tv; $('#jf').onsubmit = e => { e.preventDefault(); const c = $('#cd').value.trim().toUpperCase(); if (/^[A-Z]{4}$/.test(c)) { location.hash = c; } else $('#cd').focus(); };
};
const h = () => location.hash.slice(1).toUpperCase(); if (/^[A-Z]{4}$/.test(h())) join(h()); else land(); addEventListener('hashchange', () => { if (/^[A-Z]{4}$/.test(h())) join(h()); });
