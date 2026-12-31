// Runs every check at the same time: npm test [screenshot folder]. Needs `npm run dev` in another window.
import { spawn } from 'child_process'; import fs from 'fs';
import { BASE } from './browser.mjs';
const up = await fetch(BASE + '/tv', { signal:AbortSignal.timeout(4000) }).then(r => r.ok && r.headers.has('x-robots-tag'), () => false); if (!up) { console.error('The site is not running at ' + BASE + '. Start it with: npm run dev'); process.exit(1); }
const dir = process.argv[2] || '/tmp/sofa-shots'; fs.mkdirSync(dir + '/edge', { recursive:true });
// longest first, so nothing slow starts last
const jobs = { edge:['edge.mjs', dir + '/edge'], song:['play.mjs', 3, 3, 9, dir + '/song', 1, 3], wrong:['play.mjs', 0, 5, 7, dir + '/wrong', 1, 4], beast:['play.mjs', 1, 5, 7, dir + '/beast', 1, 3], court:['play.mjs', 2, 5, 7, dir + '/court', 1, 4], crowd:['crowd.mjs', dir + '/crowd'], relay:['relay.mjs'] };
const only = process.argv.slice(3), t0 = Date.now(); let bad = 0; const queue = Object.entries(jobs).filter(([k]) => !only.length || only.includes(k));
const work = async () => { for (let j; (j = queue.shift());) { const [k, a] = j; await new Promise(r => { let o = ''; const p = spawn('node', ['tools/' + a[0], ...a.slice(1).map(String)], { env:{ MAX:'100000', ...process.env } }); p.stdout.on('data', d => o += d); p.stderr.on('data', d => o += d); p.on('close', c => { if (c) bad++; console.log(`\n== ${k}: ${c ? 'FAILED' : 'passed'} (${(Date.now() - t0) / 1000 | 0}s)\n${o.trim()}`); r(); }); }); } };
await Promise.all([1, 2, 3, 4, 5].map(work)); process.exit(bad ? 1 : 0);
