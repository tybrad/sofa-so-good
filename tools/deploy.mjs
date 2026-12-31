// Puts the site online. The web address lives in .deploy.json, which git ignores because this repo is public:
//   { "domain": "play.example.com", "account": "<Cloudflare account id>", "profile": "<wrangler sign-in profile, if not the default>" }
import fs from 'fs'; import { spawnSync } from 'child_process';
if (!fs.existsSync('.deploy.json')) { console.error('No .deploy.json. See the top of tools/deploy.mjs.'); process.exit(1); }
const d = JSON.parse(fs.readFileSync('.deploy.json', 'utf8'));
process.exit(spawnSync('npx', ['wrangler', 'deploy', '--domain', d.domain, ...(d.profile ? ['--profile', d.profile] : []), ...process.argv.slice(2)], { stdio:'inherit', env:{ ...process.env, CLOUDFLARE_ACCOUNT_ID:d.account } }).status ?? 1);
