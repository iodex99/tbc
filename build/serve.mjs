// Minimal static server for dist/. Usage: node build/serve.mjs [port] [sub-path]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const PORT = Number(process.argv[2] || process.env.PORT || 4173);
// Sub-path to emulate, e.g. `node build/serve.mjs 4174 tbc` serves at /tbc/. (Pass it without the slash: Git Bash on
// Windows rewrites arguments and env vars that start with "/" into Windows paths.)
const baseArg = (process.argv[3] || process.env.BASE || '').replace(/^\/+|\/+$/g, '');
const BASE = baseArg ? '/' + baseArg : '';
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.ics': 'text/calendar; charset=utf-8', '.webmanifest': 'application/manifest+json' };

createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (BASE) { if (!path.startsWith(BASE)) { res.writeHead(302, { Location: BASE + '/' }); return res.end(); } path = path.slice(BASE.length) || '/'; }
    let file = normalize(join(DIST, path));
    if (!file.startsWith(DIST)) { res.writeHead(403); return res.end('Forbidden'); }
    let s = await stat(file).catch(() => null);
    if (s && s.isDirectory()) {
      if (!path.endsWith('/')) { res.writeHead(301, { Location: BASE + path + '/' }); return res.end(); }
      file = join(file, 'index.html'); s = await stat(file).catch(() => null);
    }
    if (!s) { const nf = await readFile(join(DIST, '404.html')); res.writeHead(404, { 'Content-Type': TYPES['.html'] }); return res.end(nf); }
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(await readFile(file));
  } catch (e) { res.writeHead(500); res.end(String(e)); }
}).listen(PORT, () => console.log(`Serving dist/ at http://localhost:${PORT}${BASE}/`));
