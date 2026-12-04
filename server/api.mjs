// Comfort+ admin API — zero-dependency Node module.
// Used two ways:
//   • in development, mounted inside the Vite dev server (see vite.config.ts)
//   • in production, by server/index.mjs which also serves the built site
//
// Storage is plain JSON files in server/data (override with CP_DATA_DIR).

import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync, readdirSync, statSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = process.env.CP_DATA_DIR || path.join(HERE, 'data');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');

const DEFAULT_PASSWORD = process.env.ADMIN_PASSWORD || 'comfortplus-admin';
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12h sessions
const MAX_EVENTS = 150_000;
const MAX_LEADS = 5_000;
const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif']);

export const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

/* ------------------------------------------------------------------ storage */

const state = { ready: false, site: null, auth: null, events: [], leads: [] };
const timers = new Map();

function file(name) {
  return path.join(DATA_DIR, name);
}

function loadJson(name, fallback) {
  try {
    return JSON.parse(readFileSync(file(name), 'utf8'));
  } catch {
    return fallback;
  }
}

function writeNow(name, data) {
  const target = file(name);
  const tmp = `${target}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(data));
  renameSync(tmp, target);
}

/** Debounced atomic write, so bursts of analytics hits don't thrash the disk. */
function persist(name, getData, delay = 0) {
  if (timers.has(name)) clearTimeout(timers.get(name));
  if (!delay) {
    timers.delete(name);
    writeNow(name, getData());
    return;
  }
  timers.set(
    name,
    setTimeout(() => {
      timers.delete(name);
      try {
        writeNow(name, getData());
      } catch (err) {
        console.error('[cp-api] write failed', name, err);
      }
    }, delay),
  );
}

export function flush() {
  for (const [name, t] of timers) {
    clearTimeout(t);
    timers.delete(name);
  }
  if (!state.ready) return;
  writeNow('analytics.json', state.events);
  writeNow('leads.json', state.leads);
}

function hashPassword(password, salt) {
  return scryptSync(String(password), salt, 64).toString('hex');
}

function init() {
  if (state.ready) return;
  mkdirSync(UPLOAD_DIR, { recursive: true });

  const site = loadJson('site.json', null);
  state.site = site && typeof site === 'object' ? site : null;
  state.events = loadJson('analytics.json', []);
  state.leads = loadJson('leads.json', []);

  let auth = loadJson('auth.json', null);
  if (!auth || !auth.hash || !auth.salt || !auth.secret) {
    const salt = randomBytes(16).toString('hex');
    auth = {
      salt,
      hash: hashPassword(DEFAULT_PASSWORD, salt),
      secret: randomBytes(32).toString('hex'),
      isDefault: !process.env.ADMIN_PASSWORD,
    };
    writeNow('auth.json', auth);
  }
  state.auth = auth;
  state.ready = true;
}

/* ------------------------------------------------------------------ helpers */

function send(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(data === undefined ? '' : JSON.stringify(data));
}

function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}

function readBody(req, limit = 1024 * 256) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(httpError(413, 'Payload too large'));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(httpError(400, 'Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function clientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd) return fwd.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

const buckets = new Map();
/** Tiny fixed-window rate limiter. */
function rateLimited(key, max, windowMs) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now > b.reset) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return false;
  }
  b.count += 1;
  return b.count > max;
}

const str = (v, max = 500) => (typeof v === 'string' ? v.slice(0, max) : '');

function parseUA(ua = '') {
  const isTablet = /iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobi/i.test(ua));
  const device = isTablet ? 'Tablet' : /Mobi|iPhone|Android/i.test(ua) ? 'Mobile' : 'Desktop';
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /OPR\/|Opera/.test(ua)
      ? 'Opera'
      : /SamsungBrowser/.test(ua)
        ? 'Samsung Internet'
        : /Firefox\/|FxiOS/.test(ua)
          ? 'Firefox'
          : /Chrome\/|CriOS/.test(ua)
            ? 'Chrome'
            : /Safari\//.test(ua)
              ? 'Safari'
              : 'Other';
  const os = /Windows/.test(ua)
    ? 'Windows'
    : /Android/.test(ua)
      ? 'Android'
      : /iPhone|iPad|iPod/.test(ua)
        ? 'iOS'
        : /Mac OS X/.test(ua)
          ? 'macOS'
          : /Linux/.test(ua)
            ? 'Linux'
            : 'Other';
  return { device, browser, os };
}

const BOT_RE = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp/i;

/* --------------------------------------------------------------------- auth */

function sign(payload) {
  return createHmac('sha256', state.auth.secret).update(payload).digest('base64url');
}

function issueToken() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + TOKEN_TTL_MS })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

function verifyToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  const expected = sign(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return typeof exp === 'number' && exp > Date.now();
  } catch {
    return false;
  }
}

function checkPassword(password) {
  const a = Buffer.from(hashPassword(password, state.auth.salt), 'hex');
  const b = Buffer.from(state.auth.hash, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}

function isAuthed(req) {
  const h = req.headers.authorization || '';
  return h.startsWith('Bearer ') && verifyToken(h.slice(7));
}

/* ---------------------------------------------------------------- analytics */

const DAY = 86_400_000;

function tally(list, keyFn) {
  const m = new Map();
  for (const e of list) {
    const k = keyFn(e);
    if (!k) continue;
    m.set(k, (m.get(k) || 0) + 1);
  }
  return [...m.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
}

function periodStats(pvs) {
  const visitors = new Set(pvs.map((e) => e.v)).size;
  const sessionCounts = new Map();
  for (const e of pvs) sessionCounts.set(e.s, (sessionCounts.get(e.s) || 0) + 1);
  const sessions = sessionCounts.size;
  let bounces = 0;
  for (const c of sessionCounts.values()) if (c === 1) bounces += 1;
  return {
    pageviews: pvs.length,
    visitors,
    sessions,
    pagesPerSession: sessions ? pvs.length / sessions : 0,
    bounceRate: sessions ? bounces / sessions : 0,
  };
}

function summarize(days, tz) {
  const now = Date.now();
  const localNow = now - tz * 60_000;
  const startToday = Math.floor(localNow / DAY) * DAY;
  const start = startToday - (days - 1) * DAY + tz * 60_000;
  const prevStart = start - days * DAY;

  const inRange = state.events.filter((e) => e.t >= start);
  const prevRange = state.events.filter((e) => e.t >= prevStart && e.t < start);
  const pvs = inRange.filter((e) => e.ty === 'pv');
  const prevPvs = prevRange.filter((e) => e.ty === 'pv');
  const evs = inRange.filter((e) => e.ty === 'ev');

  const dayKey = (t) => new Date(t - tz * 60_000).toISOString().slice(0, 10);
  const series = [];
  const byDay = new Map();
  for (let i = 0; i < days; i++) {
    const key = new Date(startToday - (days - 1 - i) * DAY).toISOString().slice(0, 10);
    const row = { date: key, pageviews: 0, visitors: 0, _v: new Set() };
    byDay.set(key, row);
    series.push(row);
  }
  for (const e of pvs) {
    const row = byDay.get(dayKey(e.t));
    if (!row) continue;
    row.pageviews += 1;
    row._v.add(e.v);
  }
  for (const row of series) {
    row.visitors = row._v.size;
    delete row._v;
  }

  // Hour-of-day profile (local time)
  const hours = Array.from({ length: 24 }, () => 0);
  for (const e of pvs) hours[new Date(e.t - tz * 60_000).getUTCHours()] += 1;

  const pageMap = new Map();
  for (const e of pvs) {
    const p = pageMap.get(e.p) || { path: e.p, views: 0, _v: new Set() };
    p.views += 1;
    p._v.add(e.v);
    pageMap.set(e.p, p);
  }
  const topPages = [...pageMap.values()]
    .map((p) => ({ path: p.path, views: p.views, visitors: p._v.size }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 20);

  // Entry referrer = first pageview of each session
  const firstOfSession = new Map();
  for (const e of pvs) if (!firstOfSession.has(e.s)) firstOfSession.set(e.s, e);
  const referrers = tally([...firstOfSession.values()], (e) => e.r || 'Direct / none').slice(0, 15);

  // Unique-visitor breakdowns
  const firstOfVisitor = new Map();
  for (const e of pvs) if (!firstOfVisitor.has(e.v)) firstOfVisitor.set(e.v, e);
  const uv = [...firstOfVisitor.values()];

  const liveCut = now - 5 * 60_000;
  const liveMap = new Map();
  for (const e of state.events) if (e.ty === 'pv' && e.t >= liveCut) liveMap.set(e.v, e);
  const live = [...liveMap.values()].map((e) => ({ path: e.p, device: e.d, t: e.t }));

  const allVisitorsBefore = new Set(state.events.filter((e) => e.t < start && e.ty === 'pv').map((e) => e.v));
  const newVisitors = uv.filter((e) => !allVisitorsBefore.has(e.v)).length;

  return {
    range: { days, start, end: now },
    totals: { ...periodStats(pvs), newVisitors, returningVisitors: uv.length - newVisitors },
    previous: periodStats(prevPvs),
    series,
    hours,
    topPages,
    referrers,
    devices: tally(uv, (e) => e.d),
    browsers: tally(uv, (e) => e.b),
    os: tally(uv, (e) => e.o),
    events: tally(evs, (e) => e.n),
    live,
    recent: pvs
      .slice(-60)
      .reverse()
      .map((e) => ({ t: e.t, path: e.p, ref: e.r, device: e.d, browser: e.b, os: e.o, visitor: e.v.slice(0, 6) })),
    leads: {
      total: state.leads.filter((l) => l.createdAt >= start).length,
      open: state.leads.filter((l) => l.status === 'new').length,
    },
  };
}

/* ------------------------------------------------------------------- routes */

async function handlePublic(req, res, url) {
  const p = url.pathname;

  if (p === '/api/site' && req.method === 'GET') {
    return send(res, 200, { content: state.site?.content ?? null, updatedAt: state.site?.updatedAt ?? null });
  }

  if (p === '/api/track' && req.method === 'POST') {
    const ua = req.headers['user-agent'] || '';
    const body = await readBody(req, 4096).catch(() => ({}));
    if (BOT_RE.test(ua) || rateLimited(`track:${clientIp(req)}`, 240, 60_000)) return send(res, 204);
    const type = body.type === 'event' ? 'ev' : 'pv';
    const pagePath = str(body.path, 300) || '/';
    if (pagePath.startsWith('/admin')) return send(res, 204);

    let refHost = '';
    try {
      if (body.referrer) {
        const r = new URL(String(body.referrer));
        if (r.host !== req.headers.host) refHost = r.hostname.replace(/^www\./, '');
      }
    } catch {
      /* ignore malformed referrer */
    }
    const ua2 = parseUA(ua);
    state.events.push({
      t: Date.now(),
      ty: type,
      n: type === 'ev' ? str(body.name, 60) : undefined,
      v: str(body.visitorId, 40) || 'anon',
      s: str(body.sessionId, 40) || 'anon',
      p: pagePath,
      r: refHost,
      d: ua2.device,
      b: ua2.browser,
      o: ua2.os,
    });
    if (state.events.length > MAX_EVENTS) state.events.splice(0, state.events.length - MAX_EVENTS);
    persist('analytics.json', () => state.events, 2000);
    return send(res, 204);
  }

  if (p === '/api/leads' && req.method === 'POST') {
    if (rateLimited(`lead:${clientIp(req)}`, 12, 60 * 60_000)) throw httpError(429, 'Too many requests');
    const b = await readBody(req, 32 * 1024);
    if (!str(b.name) || !str(b.email)) throw httpError(400, 'Name and email are required');
    const items = Array.isArray(b.items)
      ? b.items.slice(0, 200).map((i) => ({ name: str(i?.name, 200), qty: Math.max(1, Math.min(99999, Number(i?.qty) || 1)) }))
      : [];
    const lead = {
      id: randomBytes(8).toString('hex'),
      createdAt: Date.now(),
      status: 'new',
      name: str(b.name, 120),
      property: str(b.property, 160),
      email: str(b.email, 160),
      phone: str(b.phone, 60),
      rooms: str(b.rooms, 20),
      category: str(b.category, 120),
      notes: str(b.notes, 4000),
      items,
      adminNote: '',
    };
    state.leads.push(lead);
    if (state.leads.length > MAX_LEADS) state.leads.splice(0, state.leads.length - MAX_LEADS);
    persist('leads.json', () => state.leads);
    return send(res, 201, { ok: true });
  }

  return false;
}

async function handleAdmin(req, res, url) {
  const p = url.pathname;
  const m = req.method;

  if (p === '/api/admin/login' && m === 'POST') {
    const ip = clientIp(req);
    if (rateLimited(`login:${ip}`, 10, 15 * 60_000)) throw httpError(429, 'Too many attempts — try again in 15 minutes.');
    const { password } = await readBody(req, 4096);
    if (!password || !checkPassword(password)) throw httpError(401, 'Incorrect password');
    return send(res, 200, { token: issueToken(), isDefaultPassword: !!state.auth.isDefault });
  }

  if (!isAuthed(req)) throw httpError(401, 'Not signed in');

  if (p === '/api/admin/me' && m === 'GET') {
    return send(res, 200, { ok: true, isDefaultPassword: !!state.auth.isDefault });
  }

  if (p === '/api/admin/site') {
    if (m === 'GET') return send(res, 200, { content: state.site?.content ?? null, updatedAt: state.site?.updatedAt ?? null });
    if (m === 'PUT') {
      const { content } = await readBody(req, 4 * 1024 * 1024);
      if (!content || typeof content !== 'object') throw httpError(400, 'Missing content');
      state.site = { content, updatedAt: Date.now() };
      persist('site.json', () => state.site);
      return send(res, 200, { ok: true, updatedAt: state.site.updatedAt });
    }
    if (m === 'DELETE') {
      state.site = null;
      try {
        unlinkSync(file('site.json'));
      } catch {
        /* already gone */
      }
      return send(res, 200, { ok: true });
    }
  }

  if (p === '/api/admin/analytics') {
    if (m === 'GET') {
      const days = Math.max(1, Math.min(365, Number(url.searchParams.get('days')) || 30));
      const tz = Math.max(-840, Math.min(840, Number(url.searchParams.get('tz')) || 0));
      return send(res, 200, summarize(days, tz));
    }
    if (m === 'DELETE') {
      state.events = [];
      persist('analytics.json', () => state.events);
      return send(res, 200, { ok: true });
    }
  }

  if (p === '/api/admin/leads' && m === 'GET') {
    return send(res, 200, { leads: [...state.leads].reverse() });
  }

  const leadMatch = p.match(/^\/api\/admin\/leads\/([a-f0-9]+)$/);
  if (leadMatch) {
    const idx = state.leads.findIndex((l) => l.id === leadMatch[1]);
    if (idx < 0) throw httpError(404, 'Lead not found');
    if (m === 'PATCH') {
      const b = await readBody(req, 16 * 1024);
      if (['new', 'contacted', 'quoted', 'won', 'lost'].includes(b.status)) state.leads[idx].status = b.status;
      if (typeof b.adminNote === 'string') state.leads[idx].adminNote = b.adminNote.slice(0, 4000);
      persist('leads.json', () => state.leads);
      return send(res, 200, { lead: state.leads[idx] });
    }
    if (m === 'DELETE') {
      state.leads.splice(idx, 1);
      persist('leads.json', () => state.leads);
      return send(res, 200, { ok: true });
    }
  }

  if (p === '/api/admin/uploads' && m === 'GET') {
    const files = readdirSync(UPLOAD_DIR)
      .filter((f) => IMAGE_EXT.has(path.extname(f).toLowerCase()))
      .map((f) => {
        const s = statSync(path.join(UPLOAD_DIR, f));
        return { name: f, url: `/uploads/${f}`, size: s.size, modified: s.mtimeMs };
      })
      .sort((a, b) => b.modified - a.modified);
    return send(res, 200, { files });
  }

  if (p === '/api/admin/upload' && m === 'POST') {
    const { name, data } = await readBody(req, 14 * 1024 * 1024);
    const ext = path.extname(String(name || '')).toLowerCase();
    if (!IMAGE_EXT.has(ext)) throw httpError(400, 'Only PNG, JPG, WEBP, GIF or AVIF images are allowed');
    const match = /^data:[^;]+;base64,(.+)$/.exec(String(data || ''));
    if (!match) throw httpError(400, 'Invalid file data');
    const buf = Buffer.from(match[1], 'base64');
    if (buf.length > 10 * 1024 * 1024) throw httpError(413, 'Images must be under 10 MB');
    const base = path
      .basename(String(name), ext)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 50) || 'image';
    const fname = `${base}-${Date.now().toString(36)}${ext}`;
    writeFileSync(path.join(UPLOAD_DIR, fname), buf);
    return send(res, 201, { url: `/uploads/${fname}`, name: fname });
  }

  const upMatch = p.match(/^\/api\/admin\/uploads\/([^/]+)$/);
  if (upMatch && m === 'DELETE') {
    const fname = path.basename(decodeURIComponent(upMatch[1]));
    const target = path.join(UPLOAD_DIR, fname);
    if (existsSync(target)) unlinkSync(target);
    return send(res, 200, { ok: true });
  }

  if (p === '/api/admin/password' && m === 'POST') {
    const { current, next } = await readBody(req, 4096);
    if (!checkPassword(current || '')) throw httpError(400, 'Current password is incorrect');
    if (typeof next !== 'string' || next.length < 8) throw httpError(400, 'New password must be at least 8 characters');
    const salt = randomBytes(16).toString('hex');
    state.auth = { salt, hash: hashPassword(next, salt), secret: randomBytes(32).toString('hex'), isDefault: false };
    writeNow('auth.json', state.auth);
    return send(res, 200, { token: issueToken() });
  }

  throw httpError(404, 'Not found');
}

function serveUpload(req, res, url) {
  const fname = path.basename(decodeURIComponent(url.pathname.slice('/uploads/'.length)));
  const target = path.join(UPLOAD_DIR, fname);
  const ext = path.extname(fname).toLowerCase();
  if (!IMAGE_EXT.has(ext) || !existsSync(target)) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(readFileSync(target));
}

/**
 * Handles /api/* and /uploads/*. Resolves true when the request was handled,
 * false when it should fall through to the next handler (static files / Vite).
 */
export async function handle(req, res) {
  const url = new URL(req.url || '/', 'http://local');
  const isApi = url.pathname.startsWith('/api/');
  const isUpload = url.pathname.startsWith('/uploads/');
  if (!isApi && !isUpload) return false;

  init();

  if (isUpload) {
    serveUpload(req, res, url);
    return true;
  }

  try {
    if (url.pathname.startsWith('/api/admin/')) await handleAdmin(req, res, url);
    else if ((await handlePublic(req, res, url)) === false) throw httpError(404, 'Not found');
  } catch (err) {
    const status = err.status || 500;
    if (status === 500) console.error('[cp-api]', err);
    if (!res.headersSent) send(res, status, { error: status === 500 ? 'Server error' : err.message });
  }
  return true;
}

/** Current SEO values, for server-side <title>/<meta> injection. */
export function currentSeo() {
  init();
  return state.site?.content?.seo ?? null;
}
