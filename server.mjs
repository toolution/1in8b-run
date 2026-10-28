import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import worker from './worker.mjs';
const root = resolve('dist');
const types = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', mjs: 'text/javascript; charset=utf-8', svg: 'image/svg+xml', xml: 'application/xml', txt: 'text/plain; charset=utf-8' };
const env = { ASSETS: { async fetch(request) {
 const url = new URL(request.url);
 const path = resolve(root, '.' + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : ''));
 if (!path.startsWith(root + sep)) return new Response('Not found', { status: 404 });
 try { return new Response(await readFile(path), { headers: { 'Content-Type': types[path.split('.').at(-1)] || 'application/octet-stream' } }); }
 catch { return new Response('Not found', { status: 404 }); }
} } };
http.createServer(async (req, res) => {
 try {
  const request = new Request('http://' + (req.headers.host || 'localhost') + req.url, { method: req.method, headers: req.headers });
  const result = await worker.fetch(request, env);
  res.writeHead(result.status, Object.fromEntries(result.headers));
  res.end(Buffer.from(await result.arrayBuffer()));
 } catch { res.writeHead(500); res.end('Server error'); }
}).listen(Number(process.env.PORT || 4178), '127.0.0.1', () => console.log('Preview: http://127.0.0.1:' + (process.env.PORT || 4178)));
