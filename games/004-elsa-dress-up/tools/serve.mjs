import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, dirname, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const gameRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const built = process.argv.includes('--built');
const root = built ? resolve(gameRoot, 'tmp/site') : gameRoot;
const port = built ? 5182 : 5181;
const types = { '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (pathname === '/prince') { res.writeHead(301, { Location: '/prince/' }); return res.end(); }
    if (!pathname.startsWith('/prince/')) { res.writeHead(404); return res.end('Not found'); }
    const relative = pathname.slice('/prince/'.length);
    const file = relative ? resolve(root, relative) : resolve(root, built ? 'index.html' : 'src/index.html');
    if (!file.startsWith(root + sep) || !(await stat(file)).isFile()) { res.writeHead(404); return res.end('Not found'); }
    const content = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(content);
  } catch { res.writeHead(404); res.end('Not found'); }
}).listen(port, '127.0.0.1', () => process.stdout.write(`Elsa wardrobe preview: http://127.0.0.1:${port}/prince/\n`));
