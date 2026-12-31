// Copies the files the public may see into dist/. Anything not listed here never goes online.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.join(root, 'dist'); fs.rmSync(out, { recursive:true, force:true });
for (const f of ['index.html', 'tv.html', 'style.css', '_headers', 'js', 'img', 'fonts', 'vendor', 'voice']) fs.cpSync(path.join(root, f), path.join(out, f), { recursive:true });
