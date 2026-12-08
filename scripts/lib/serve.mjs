/* A tiny static file server for the checks (smoke, layout, react, vue): serves a folder on 127.0.0.1
   at a free port, never cached. A folder in the URL serves its index.html; anything missing is a 404. */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';

export const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };

/** Starts serving `dir`; resolves with the http.Server once it listens (close it with server.close()). */
export const serve = (dir) => new Promise((done) => {
  const s = createServer(async (req, res) => {
    try {
      let file = join(dir, normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, ''));
      if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
      res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(await readFile(file));
    } catch { res.writeHead(404); res.end('not found'); }
  });
  s.listen(0, '127.0.0.1', () => done(s));
});

/** http://127.0.0.1:<port> of a server from serve(). */
export const origin = (server) => `http://127.0.0.1:${server.address().port}`;
