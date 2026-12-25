import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] || '.'), port = +(process.argv[3] || 0);
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', gif: 'image/gif', ico: 'image/x-icon', mp4: 'video/mp4', webm: 'video/webm', mp3: 'audio/mpeg', woff2: 'font/woff2', wasm: 'application/wasm', glb: 'model/gltf-binary', md: 'text/plain; charset=utf-8', txt: 'text/plain; charset=utf-8' };

const server = http.createServer((req, res) => {
  let file, info;
  try { file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://x').pathname)); } catch { return res.writeHead(400).end(); }
  if (file !== root && !file.startsWith(root.endsWith(path.sep) ? root : root + path.sep)) return res.writeHead(403).end();
  try {
    info = fs.statSync(file);
    if (info.isDirectory()) { file = path.join(file, 'index.html'); info = fs.statSync(file); }
  } catch { return res.writeHead(404).end('not found'); }
  const head = { 'Content-Type': types[path.extname(file).slice(1).toLowerCase()] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' };
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  let start = 0, end = info.size - 1, code = 200;
  if (range && (range[1] || range[2])) {
    if (range[1]) { start = +range[1]; if (range[2]) end = Math.min(end, +range[2]); } else start = Math.max(0, info.size - +range[2]);
    if (start > end) return res.writeHead(416, { 'Content-Range': `bytes */${info.size}` }).end();
    code = 206;
    head['Content-Range'] = `bytes ${start}-${end}/${info.size}`;
  }
  head['Content-Length'] = end - start + 1;
  res.writeHead(code, head);
  if (req.method === 'HEAD' || !info.size) return res.end();
  const stream = fs.createReadStream(file, { start, end });
  stream.on('error', () => res.destroy());
  res.on('close', () => stream.destroy());
  stream.pipe(res);
});
server.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `Port ${port} is taken, choose another or leave it out` : e.message); process.exit(1); });
server.listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${server.address().port}/`));
