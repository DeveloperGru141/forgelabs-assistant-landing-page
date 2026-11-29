import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectDir = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(projectDir, 'public');
const contentTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.jpg', 'image/jpeg'],
]);

function send(res, status, contentType, body, headOnly = false) {
  res.writeHead(status, {
    'Content-Type': contentType,
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(headOnly ? undefined : body);
}

const server = createServer(async (req, res) => {
  let url;
  try {
    url = new URL(req.url || '/', 'http://localhost');
  } catch {
    send(res, 400, 'text/plain; charset=utf-8', 'Bad Request');
    return;
  }

  const headOnly = req.method === 'HEAD';
  if (url.pathname === '/health' && (req.method === 'GET' || headOnly)) {
    send(res, 200, 'application/json; charset=utf-8', JSON.stringify({ status: 'ok' }), headOnly);
    return;
  }
  if (url.pathname === '/favicon.ico') {
    res.writeHead(204, { 'X-Content-Type-Options': 'nosniff' });
    res.end();
    return;
  }
  if (req.method !== 'GET' && !headOnly) {
    send(res, 405, 'text/plain; charset=utf-8', 'Method Not Allowed');
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    send(res, 400, 'text/plain; charset=utf-8', 'Bad Request');
    return;
  }
  const relativePath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const filePath = path.resolve(publicDir, relativePath);
  const traversal = path.relative(publicDir, filePath);
  if (traversal === '..' || traversal.startsWith(`..${path.sep}`) || path.isAbsolute(traversal)) {
    send(res, 404, 'text/plain; charset=utf-8', 'Not Found');
    return;
  }

  const contentType = contentTypes.get(path.extname(filePath).toLowerCase());
  if (!contentType) {
    send(res, 404, 'text/plain; charset=utf-8', 'Not Found');
    return;
  }

  try {
    const fileInfo = await stat(filePath);
    if (!fileInfo.isFile()) {
      send(res, 404, 'text/plain; charset=utf-8', 'Not Found');
      return;
    }
    const body = await readFile(filePath);
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': filePath === path.join(publicDir, 'index.html') ? 'no-cache' : 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer',
      'Content-Length': body.length,
    });
    res.end(headOnly ? undefined : body);
  } catch {
    send(res, 404, 'text/plain; charset=utf-8', 'Not Found');
  }
});

const port = Number(process.env.PORT) || 3000;
server.listen(port, '0.0.0.0', () => {
  console.log(`[LandingPage] Listening on port ${port}`);
});
