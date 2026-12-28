const fs = require('node:fs');
const path = require('node:path');
const { randomInt } = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const { seed } = require('../database/seed');

const PAGE = 20;
const SCHEMA = path.join(__dirname, '..', 'database', 'schema.sql');

// An error the API reports to the caller with this status.
class ApiError extends Error {
  constructor(status, message, extra) { super(message); this.status = status; this.extra = extra; }
}

function transaction(db, fn) {
  db.exec('BEGIN IMMEDIATE');
  try { const result = fn(); db.exec('COMMIT'); return result; }
  catch (e) { db.exec('ROLLBACK'); throw e; }
}

function openDb(file) {
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 3000;');
  db.exec(fs.readFileSync(SCHEMA, 'utf8'));
  transaction(db, () => { if (!db.prepare('SELECT 1 FROM products').get()) seed(db); });
  return db;
}

const products = db => db.prepare('SELECT slot, mm, price, stock FROM products ORDER BY mm').all();

function newId(db) {
  const used = db.prepare('SELECT 1 FROM orders WHERE id = ?');
  for (;;) { const id = 'TICKET-' + randomInt(100000, 1000000); if (!used.get(id)) return id; }
}

function placeOrder(db, items) {
  return transaction(db, () => {
    const find = db.prepare('SELECT mm, price FROM products WHERE slot = ?');
    const take = db.prepare('UPDATE products SET stock = stock - ? WHERE slot = ? AND stock >= ?');
    const lines = items.map(({ slot, qty }) => {
      const p = find.get(slot);
      if (!p) throw new ApiError(400, 'unknown slot');
      if (!take.run(qty, slot, qty).changes) throw new ApiError(409, 'out of stock', { short: slot });
      return { slot, qty, mm: p.mm, price: p.price };
    });
    const id = newId(db), createdAt = new Date().toISOString();
    const total = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
    db.prepare('INSERT INTO orders (id, total, slip_attached, created_at) VALUES (?, ?, 1, ?)').run(id, total, createdAt);
    const add = db.prepare('INSERT INTO order_items (order_id, slot, qty, price) VALUES (?, ?, ?, ?)');
    for (const l of lines) add.run(id, l.slot, l.qty, l.price);
    return { id, items: lines, total, status: 'รอรับสินค้า', help: false, createdAt };
  });
}

function requireOrder(db, id) {
  if (!db.prepare('SELECT 1 FROM orders WHERE id = ?').get(id)) throw new ApiError(404, 'order not found');
}

function askHelp(db, id) {
  requireOrder(db, id);
  db.prepare('UPDATE orders SET help = 1 WHERE id = ?').run(id);
}

function pickUp(db, id) {
  requireOrder(db, id);
  const done = db.prepare(`UPDATE orders SET status = 'รับแล้ว', picked_up_at = ? WHERE id = ? AND status = 'รอรับสินค้า'`)
    .run(new Date().toISOString(), id);
  if (!done.changes) throw new ApiError(409, 'already picked up');
}

function adjustStock(db, slot, delta) {
  if (!db.prepare('SELECT 1 FROM products WHERE slot = ?').get(slot)) throw new ApiError(400, 'unknown slot');
  if (!db.prepare('UPDATE products SET stock = stock + ? WHERE slot = ? AND stock + ? >= 0').run(delta, slot, delta).changes)
    throw new ApiError(409, 'stock cannot go below zero');
}

function summary(db) {
  const totals = db.prepare(`SELECT COUNT(*) customers, COALESCE(SUM(total), 0) revenue, COALESCE(SUM(is_sample), 0) samples,
    COALESCE(SUM(status = 'รอรับสินค้า'), 0) waiting FROM orders`).get();
  const sizes = db.prepare(`SELECT p.slot, p.mm, p.price, p.stock, COALESCE(SUM(i.qty), 0) sold
    FROM products p LEFT JOIN order_items i ON i.slot = p.slot GROUP BY p.slot ORDER BY p.mm`).all();
  return { ...totals, sizes };
}

function listOrders(db, page) {
  const { n: count } = db.prepare('SELECT COUNT(*) n FROM orders').get();
  const rows = db.prepare('SELECT * FROM orders ORDER BY created_at DESC, id LIMIT ? OFFSET ?').all(PAGE, (page - 1) * PAGE);
  const items = db.prepare(`SELECT i.slot, p.mm, i.qty, i.price FROM order_items i JOIN products p ON p.slot = i.slot
    WHERE i.order_id = ? ORDER BY p.mm`);
  return { count, page, pages: Math.max(1, Math.ceil(count / PAGE)), orders: rows.map(o => ({
    id: o.id, total: o.total, status: o.status, help: !!o.help, sample: !!o.is_sample, createdAt: o.created_at, items: items.all(o.id) })) };
}

module.exports = { ApiError, openDb, products, placeOrder, askHelp, pickUp, adjustStock, summary, listOrders };
