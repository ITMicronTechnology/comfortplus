// Production server: serves the built site from dist/ plus the admin API.
//   npm run build && npm start      →  http://localhost:3000
// Environment:
//   PORT            port to listen on (default 3000)
//   ADMIN_PASSWORD  initial admin password (only used the first time, before auth.json exists)
//   CP_DATA_DIR     where content, analytics, leads and uploads are stored (default server/data)

import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handle, flush, currentSeo, MIME } from './api.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT) || 3000;

if (!existsSync(path.join(DIST, 'index.html'))) {
  console.error('dist/ not found — run "npm run build" first.');
  process.exit(1);
}

const escapeHtml = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function renderIndex() {
  let html = readFileSync(path.join(DIST, 'index.html'), 'utf8');
  const seo = currentSeo();
  if (seo?.title) {
    const t = escapeHtml(seo.title);
    html = html
      .replace(/<title>[^<]*<\/title>/, `<title>${t}</title>`)
      .replace(/(<meta property="og:title" content=")[^"]*/, `$1${t}`);
  }
  if (seo?.description) {
    const d = escapeHtml(seo.description);
    html = html
      .replace(/(<meta name="description" content=")[^"]*/, `$1${d}`)
      .replace(/(<meta property="og:description" content=")[^"]*/, `$1${d}`);
  }
  return html;
}

const server = createServer(async (req, res) => {
  try {
    if (await handle(req, res)) return;

    const url = new URL(req.url || '/', 'http://local');
    const rel = path.normalize(decodeURIComponent(url.pathname)).replace(/^([/\\])+/, '');
    const target = path.join(DIST, rel);

    if (target.startsWith(DIST) && rel && existsSync(target) && statSync(target).isFile() && !rel.endsWith('index.html')) {
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': rel.startsWith('assets') ? 'public, max-age=31536000, immutable' : 'public, max-age=3600',
      });
      res.end(readFileSync(target));
      return;
    }

    // SPA fallback (also covers /admin/*)
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    res.end(renderIndex());
  } catch (err) {
    console.error(err);
    if (!res.headersSent) res.writeHead(500);
    res.end('Server error');
  }
});

server.listen(PORT, () => {
  console.log(`Comfort+ running at http://localhost:${PORT}`);
  console.log(`Admin panel:        http://localhost:${PORT}/admin`);
});

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    flush();
    process.exit(0);
  });
}
