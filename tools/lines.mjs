// Exports every spoken line to lines.json and checks that each lyric matches its notes. Run from tools/.
import * as C from '../js/content.js';import fs from 'fs';
const o={};for(const[k,v]of Object.entries(C.LINES))v.forEach((t,i)=>o[k+'_'+i]=t);
for(const q of C.QUESTIONS){o[q.id]=q.q;o[q.id+'f']=q.fact}
for(const q of C.LIES)o[q.id]=q.q.replace(/______\./,'... blank.');
for(const a of[C.SHOWS,C.CHARGES,C.OBJECTIONS,C.SENTENCES,C.AWARDS])for(const q of a)o[q.id]=q.q;
for(const s of C.SONGS){o['t_'+s.id]=s.title+'.';for(const g of s.segs){const n=g.notes.split(' ').length,l=g.lyric.split(/[ -]/).length;const b=g.notes.split(' ').reduce((a,x)=>a+ +x.split(':')[1],0);if(n!==l||Math.abs(b-Math.round(b))>.02)console.log('MISMATCH',s.id,g.lyric,n,l,b);else console.log(s.id,b,(b*60/s.bpm).toFixed(1)+'s')}}
fs.writeFileSync('lines.json',JSON.stringify(o));console.log(Object.keys(o).length,Object.values(o).join('').length);
for(const[n,c]of C.EVIDENCE)if(!fs.existsSync('../img/'+c+'.svg'))console.log('missing picture',n,c);
