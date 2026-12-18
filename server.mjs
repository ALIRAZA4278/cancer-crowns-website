// Local preview: serves dist/ and the checkout function. No dependencies.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createCheckout } from './api/checkout.mjs';

const dist = path.join(import.meta.dirname, 'dist'), port = process.env.PORT || 4321;
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.txt': 'text/plain', '.xml': 'application/xml' };

http.createServer(async (req, res) => {
  const json = (s, b) => { res.writeHead(s, { 'content-type': 'application/json' }); res.end(JSON.stringify(b)); };
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/api/checkout') {
      if (req.method !== 'POST') return json(405, { error: 'Use POST.' });
      let raw = '', items;
      for await (const c of req) { raw += c; if (raw.length > 1e5) return json(413, { error: 'Too large.' }); }
      try { items = JSON.parse(raw).items; } catch { return json(400, { error: 'Bad request.' }); }
      return json(...await createCheckout(items, `http://localhost:${port}`));
    }
    let f = path.join(dist, decodeURIComponent(url.pathname));
    if (path.relative(dist, f).startsWith('..')) return res.writeHead(403).end();
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) {
      if (!url.pathname.endsWith('/')) return res.writeHead(301, { location: url.pathname + '/' + url.search }).end();
      f = path.join(f, 'index.html');
    }
    const ok = fs.existsSync(f);
    res.writeHead(ok ? 200 : 404, { 'content-type': ok ? types[path.extname(f)] || 'application/octet-stream' : types['.html'] });
    fs.createReadStream(ok ? f : path.join(dist, '404.html')).pipe(res);
  } catch { res.writeHead(400).end(); }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
