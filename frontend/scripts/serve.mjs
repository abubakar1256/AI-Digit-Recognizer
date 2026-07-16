import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)), 'dist');
const port = Number(process.env.PORT || 5173);
const host = process.env.HOST || '127.0.0.1';

const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.map': 'application/json; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
};

const server = createServer((req, res) => {
  const url = req.url?.split('?')[0] || '/';
  const filePath = url === '/' ? join(root, 'index.html') : join(root, url);
  const fallbackPath = join(root, 'index.html');
  const targetPath = existsSync(filePath) && statSync(filePath).isFile() ? filePath : fallbackPath;

  const type = mimeTypes[extname(targetPath)] || 'application/octet-stream';
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  createReadStream(targetPath).pipe(res);
});

server.listen(port, host, () => {
  console.log(`Frontend running at http://${host}:${port}`);
});
