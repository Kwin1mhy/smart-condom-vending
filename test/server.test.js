const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { openDb } = require('../server/db');
const { createApp } = require('../server/app');

async function start(t, { password = '', file = ':memory:' } = {}) {
  const db = openDb(file);
  const server = createApp(db, { password });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  t.after(() => { server.close(); server.closeAllConnections(); db.close(); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const get = (url, headers) => fetch(base + url, { headers });
  const post = (url, body = {}, headers) => fetch(base + url, {
    method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });
  const stock = async () => Object.fromEntries((await (await get('/api/products')).json()).map(p => [p.slot, p.stock]));
  return { db, get, post, stock };
}
const buy = (...items) => ({ slipAttached: true, items: items.map(([slot, qty]) => ({ slot, qty })) });

test('sample data has over 200 customers and size 54 sells most', async t => {
  const { get } = await start(t);
  const s = await (await get('/api/admin/summary')).json();
  assert.ok(s.customers > 200 && s.customers < 230);
  assert.equal(s.samples, s.customers);
  const { ticketId } = require('../database/seed');
  assert.equal(new Set(Array.from({ length: s.customers }, (_, i) => ticketId(i))).size, s.customers);
  assert.equal([...s.sizes].sort((a, b) => b.sold - a.sold)[0].mm, 54);
});

test('an order is saved, priced by the server, and takes stock', async t => {
  const { get, post, stock } = await start(t);
  const before = await stock();
  const body = buy(['C', 2], ['A', 1]);
  body.items[0].price = 1;
  const res = await post('/api/orders', body);
  assert.equal(res.status, 201);
  const order = await res.json();
  assert.match(order.id, /^TICKET-\d{6}$/);
  assert.equal(order.total, 59 * 2 + 39);
  const after = await stock();
  assert.equal(after.C, before.C - 2);
  assert.equal(after.A, before.A - 1);
  const list = await (await get('/api/admin/orders')).json();
  assert.equal(list.orders[0].id, order.id);
  assert.equal(list.orders[0].sample, false);
  assert.equal(list.orders[0].items.length, 2);
});

test('an order short on one size changes nothing', async t => {
  const { get, post, stock } = await start(t);
  const before = await stock();
  const res = await post('/api/orders', buy(['A', 1], ['C', before.C + 1]));
  assert.equal(res.status, 409);
  assert.equal((await res.json()).short, 'C');
  assert.deepEqual(await stock(), before);
  assert.equal((await (await get('/api/admin/summary')).json()).samples, (await (await get('/api/admin/orders')).json()).count);
});

test('bad orders are refused', async t => {
  const { post } = await start(t);
  const bad = [{}, null, buy(), buy(['Z', 1]), buy(['A', 0]), buy(['A', -1]), buy(['A', 1.5]), buy(['A', '1']),
    buy(['A', 1], ['A', 1]), { ...buy(['A', 1]), slipAttached: false }];
  for (const body of bad) assert.equal((await post('/api/orders', body)).status, 400, JSON.stringify(body));
});

test('help and pickup update the order', async t => {
  const { get, post } = await start(t);
  const { id } = await (await post('/api/orders', buy(['B', 1]))).json();
  assert.equal((await post(`/api/orders/${id}/help`)).status, 200);
  const first = async () => (await (await get('/api/admin/orders')).json()).orders[0];
  assert.equal((await first()).help, true);
  assert.equal((await post(`/api/admin/orders/${id}/pickup`)).status, 200);
  assert.equal((await first()).status, 'รับแล้ว');
  assert.equal((await post(`/api/admin/orders/${id}/pickup`)).status, 409);
  assert.equal((await post('/api/orders/TICKET-0/help')).status, 404);
});

test('stock can be adjusted but never below zero', async t => {
  const { post, stock } = await start(t);
  const { A } = await stock();
  assert.equal((await post('/api/admin/stock', { slot: 'A', delta: 5 })).status, 200);
  assert.equal((await stock()).A, A + 5);
  assert.equal((await post('/api/admin/stock', { slot: 'A', delta: -999 })).status, 409);
  assert.equal((await post('/api/admin/stock', { slot: 'A', delta: 'x' })).status, 400);
  assert.equal((await stock()).A, A + 5);
});

test('orders are paged', async t => {
  const { get } = await start(t);
  const one = await (await get('/api/admin/orders?page=1')).json();
  const two = await (await get('/api/admin/orders?page=2')).json();
  assert.equal(one.orders.length, 20);
  assert.equal(one.pages, Math.ceil(one.count / 20));
  assert.notEqual(one.orders[0].id, two.orders[0].id);
});

test('the password guards admin only', async t => {
  const { get, post } = await start(t, { password: 'ลับ' });
  assert.equal((await get('/api/admin/summary')).status, 401);
  assert.equal((await post('/api/admin/stock', { slot: 'A', delta: 1 })).status, 401);
  assert.equal((await get('/api/admin/summary', { 'x-admin-password': encodeURIComponent('ลับ') })).status, 200);
  assert.equal((await get('/api/products')).status, 200);
});

test('only the web files are served', async t => {
  const { get } = await start(t);
  for (const url of ['/', '/admin.html', '/css/style.css', '/js/app.js']) assert.equal((await get(url)).status, 200, url);
  for (const url of ['/database/vending.db', '/server/app.js', '/package.json', '/js/..%2fpackage.json', '/js/%zz', '/.git/config'])
    assert.equal((await get(url)).status, 404, url);
});

test('orders survive a restart and samples are not added twice', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vending-'));
  const file = path.join(dir, 'v.db');
  const count = db => db.prepare('SELECT COUNT(*) n FROM orders').get().n;
  try {
    let db = openDb(file);
    const { placeOrder } = require('../server/db');
    const { id } = placeOrder(db, [{ slot: 'C', qty: 1 }]);
    const n = count(db);
    db.close();
    db = openDb(file);
    assert.equal(count(db), n);
    assert.ok(db.prepare('SELECT 1 FROM orders WHERE id = ?').get(id));
    db.close();
  } finally { fs.rmSync(dir, { recursive: true }); }
});
