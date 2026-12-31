// Joins, seats, dropouts and reloads. Needs `npm run dev` in another window.
import {launch,BASE} from './browser.mjs';const base=BASE+'/?fast=8';let bad=0;
const b=await launch();const errs=[];
const D=process.argv[2]||'/tmp/edge';const mk=async v=>{const c=await b.newContext({viewport:v});const p=await c.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>errs.push(e.message+(e.stack||'').split('\n')[1]));return p};const ok=(n,v)=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n)};
const tv=await mk({width:1280,height:720});await tv.goto(BASE+'/tv?fast=8');await tv.screenshot({path:D+'/land-tv.png'});await tv.click('#tv');await tv.waitForFunction(()=>show.room);const code=await tv.evaluate(()=>show.room.code);
const lp=await mk({width:390,height:760});await lp.goto(base);await lp.screenshot({path:D+'/land-phone.png'});await lp.fill('#cd',code.toLowerCase());await lp.click('#jf .b');await lp.waitForSelector('#nm');ok('typed code joins',1);
const ph=[lp];await lp.fill('#nm','P0');await lp.click('#go');for(let i=1;i<10;i++){const p=await mk({width:390,height:760});await p.goto(base+'#'+code);await p.waitForSelector('#nm');await p.fill('#nm','P'+i);await p.click('#go');ph.push(p)}
await tv.waitForTimeout(600);await tv.focus('body');await tv.keyboard.press('ArrowRight');await tv.keyboard.press('ArrowRight');await tv.keyboard.press('Enter');await tv.waitForSelector('.lobbylogo');ok('TV keyboard picks Half a Beast',(await tv.innerText('.lobbylogo')).includes('Beast'));
await tv.waitForTimeout(2500);const st=()=>tv.evaluate(()=>({p:show.players.map(p=>p.name),c:show.crowd.filter(p=>p.on).map(p=>p.name)}));let s=await st();ok('8 seats, 2 audience '+JSON.stringify(s.c),s.p.length===8&&s.c.join()==='P8,P9');await tv.screenshot({path:D+'/lobby.png'});await ph[8].screenshot({path:D+'/full.png'});
await ph[3].click('#au');await tv.waitForTimeout(500);s=await st();ok('P3 steps back, P8 takes seat',!s.p.includes('P3')&&s.p.includes('P8'));await ph[2].context().close();await tv.waitForTimeout(12000);s=await st();ok('P2 vanished, P9 seated',!s.p.includes('P2')&&s.p.includes('P9'));
await ph[3].click('#au');await tv.waitForTimeout(400);s=await st();ok('couch full, P3 waits',s.c.includes('P3'));
await ph[0].click('#st');await tv.waitForFunction(()=>show.inGame);await ph[1].waitForSelector('canvas',{timeout:30000});
// a dropped connection keeps the drawing
{const c=await ph[1].locator('canvas').boundingBox();await ph[1].mouse.move(c.x+50,c.y+50);await ph[1].mouse.down();await ph[1].mouse.move(c.x+150,c.y+120);await ph[1].mouse.up();const ink=()=>ph[1].evaluate(()=>document.querySelector('canvas')?.toDataURL().length);const a=await ink();await ph[1].evaluate(()=>phone.link.line.ws.close());await ph[1].waitForTimeout(1500);ok('dropped connection keeps the drawing',a===await ink()&&await ph[1].evaluate(()=>phone.link.tv))}
await ph[1].reload();await ph[1].waitForSelector('canvas',{timeout:15000});ok('reload mid-drawing gets the canvas back',1);
await ph[3].reload();await ph[3].waitForTimeout(2500);ok('audience phone reload back',await ph[3].evaluate(()=>!!phone.me?.aud));
await tv.mouse.move(300,300);await tv.click('[data-a=quit]',{force:true});await tv.waitForFunction(()=>!show.inGame&&/Pick a game/.test(document.querySelector('.scene').innerText),null,{timeout:20000});ok('quit to menu',1);
await ph[0].locator('[data-j]').nth(1).click();await ph[0].waitForSelector('#st');await tv.waitForTimeout(600);s=await st();ok('P3 waited, now first in line '+JSON.stringify(s),s.p.includes('P3')&&s.p.length===8);
await ph[0].click('#bk');await ph[0].waitForSelector('[data-j]');await ph[0].locator('[data-j]').nth(0).click();await ph[0].waitForSelector('#st');await tv.waitForTimeout(600);s=await st();ok('16-seat game fits everyone',s.c.length===0&&s.p.length===9);
await ph[0].context().close();await tv.waitForTimeout(12000);ok('host leaves, next in charge',await ph[1].evaluate(()=>!!phone.s.vip));

// reloading the TV keeps the room and everybody in it
const n0=await tv.evaluate(()=>show.people.filter(p=>p.on).length);await tv.reload();ok('TV offers the way back',/Back to the show/.test(await tv.innerText('#tv')));await tv.click('#tv');await tv.waitForFunction(()=>show.room);await tv.waitForTimeout(3000);
ok('TV reload keeps the code',await tv.evaluate(()=>show.room.code)===code);ok('TV reload keeps the people',await tv.evaluate(()=>show.people.filter(p=>p.on).length)===n0);await ph[1].waitForSelector('[data-j]',{timeout:8000});ok('host phone gets the menu again',1);
const w=await mk({width:390,height:760});await w.goto(base);await w.fill('#cd','zz1zz');ok('code box takes letters only',await w.inputValue('#cd')==='ZZZ'||await w.inputValue('#cd')==='ZZZZ');await w.goto(base+'#QQQQ');await w.reload();await w.waitForSelector('#rt',{timeout:10000});ok('wrong code says so',/No game with that code/.test(await w.innerText('h2')));await w.click('#rt');await w.waitForSelector('#cd');ok('and leads back to the code box',1);
console.log(errs.join('\n')||'no errors');await b.close();process.exit(bad||errs.length?1:0);
