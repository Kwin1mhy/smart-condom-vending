const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { createHash, timingSafeEqual } = require('node:crypto');
const store = require('./db');
const { ApiError } = store;

const ROOT = path.join(__dirname, '..');
const TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript' };
const MAX_BODY = 10_000;

function send(res, status, data) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(data));
}

async function readJson(req) {
  // Requiring JSON also stops other sites from posting here with a plain form.
  if (!/^application\/json\b/.test(req.headers['content-type'] || '')) throw new ApiError(415, 'expected JSON');
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw new ApiError(413, 'body too large');
    chunks.push(chunk);
  }
  let body;
  try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { /* reported below */ }
  if (!body || typeof body !== 'object') throw new ApiError(400, 'invalid JSON');
  return body;
}

function checkItems({ items, slipAttached }) {
  if (slipAttached !== true) throw new ApiError(400, 'slip required');
  if (!Array.isArray(items) || !items.length) throw new ApiError(400, 'no items');
  const seen = new Set();
  for (const i of items) {
    if (typeof i?.slot !== 'string' || seen.has(i.slot) || !Number.isSafeInteger(i.qty) || i.qty < 1)
      throw new ApiError(400, 'invalid item');
    seen.add(i.slot);
  }
  return items;
}

const digest = s => createHash('sha256').update(s).digest();

function serveFile(res, pathname) {
  const name = pathname === '/' ? '/index.html' : pathname;
  if (!/^\/((index|admin)\.html|css\/[\w-]+\.css|js\/[\w-]+\.js)$/.test(name)) throw new ApiError(404, 'not found');
  let body;
  try { body = fs.readFileSync(path.join(ROOT, name)); } catch { throw new ApiError(404, 'not found'); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(name).slice(1)] + '; charset=utf-8', 'cache-control': 'no-cache' });
  res.end(body);
}

function createApp(db, { password = '' } = {}) {
  // The header is percent-encoded because HTTP headers cannot carry Thai text.
  const secret = digest(encodeURIComponent(password));
  const allowed = req => !password || timingSafeEqual(digest(req.headers['x-admin-password'] || ''), secret);

  async function handle(req, res) {
    const url = new URL(req.url, 'http://localhost');
    const route = req.method + ' ' + url.pathname;
    if (url.pathname.startsWith('/api/admin/') && !allowed(req)) throw new ApiError(401, 'wrong password');
    let m;

    if (route === 'GET /api/products') return send(res, 200, store.products(db));
    if (route === 'POST /api/orders') return send(res, 201, store.placeOrder(db, checkItems(await readJson(req))));
    if ((m = route.match(/^POST \/api\/orders\/([\w-]+)\/help$/))) {
      await readJson(req);
      store.askHelp(db, m[1]);
      return send(res, 200, { ok: true });
    }

    if (route === 'GET /api/admin/summary') return send(res, 200, store.summary(db));
    if (route === 'GET /api/admin/orders') {
      const page = Number(url.searchParams.get('page') || 1);
      if (!Number.isSafeInteger(page) || page < 1 || page > 1e6) throw new ApiError(400, 'invalid page');
      return send(res, 200, store.listOrders(db, page));
    }
    if (route === 'POST /api/admin/stock') {
      const { slot, delta } = await readJson(req);
      if (typeof slot !== 'string' || !Number.isInteger(delta) || Math.abs(delta) > 1000) throw new ApiError(400, 'invalid stock change');
      store.adjustStock(db, slot, delta);
      return send(res, 200, { ok: true });
    }
    if ((m = route.match(/^POST \/api\/admin\/orders\/([\w-]+)\/pickup$/))) {
      await readJson(req);
      store.pickUp(db, m[1]);
      return send(res, 200, { ok: true });
    }

    if (req.method !== 'GET') throw new ApiError(404, 'not found');
    serveFile(res, url.pathname);
  }

  return http.createServer((req, res) => handle(req, res).catch(e => {
    if (!(e instanceof ApiError)) console.error(e);
    if (res.headersSent) return res.destroy();
    send(res, e.status || 500, { error: e.status ? e.message : 'server error', ...e.extra });
  }));
}

module.exports = { createApp };
