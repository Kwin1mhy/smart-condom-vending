// Fills an empty database with products and generated sample orders.
const PRODUCTS = [['A', 49, 39, 32], ['B', 52, 49, 27], ['C', 54, 59, 41]];
const CUSTOMERS = 214;
const DAYS = 30;

// Fixed-seed generator, so every fresh database gets the same sample orders.
function generator(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Unique six-digit numbers, the same shape as real tickets.
const ticketId = i => 'TICKET-' + (100000 + (i * 391939 + 254171) % 900000);

// Size 54 sells most, then 52, then 49.
const pickSlot = r => (r < 0.5 ? 'C' : r < 0.8 ? 'B' : 'A');

function seed(db, now = Date.now()) {
  const product = db.prepare('INSERT INTO products (slot, mm, price, stock) VALUES (?, ?, ?, ?)');
  const order = db.prepare(`INSERT INTO orders (id, total, status, slip_attached, is_sample, created_at, picked_up_at)
    VALUES (?, ?, 'รับแล้ว', 1, 1, ?, ?)`);
  const item = db.prepare('INSERT INTO order_items (order_id, slot, qty, price) VALUES (?, ?, ?, ?)');
  const price = Object.fromEntries(PRODUCTS.map(p => [p[0], p[2]]));
  const random = generator(54);

  for (const p of PRODUCTS) product.run(...p);
  for (let i = 0; i < CUSTOMERS; i++) {
    const items = new Map([[pickSlot(random()), random() < 0.75 ? 1 : 2]]);
    if (random() < 0.12) {
      const extra = pickSlot(random());
      if (!items.has(extra)) items.set(extra, 1);
    }
    const id = ticketId(i);
    const created = now - random() * DAYS * 864e5 - 36e5;
    const total = [...items].reduce((sum, [slot, qty]) => sum + price[slot] * qty, 0);
    order.run(id, total, new Date(created).toISOString(), new Date(created + 6e4 + random() * 6e5).toISOString());
    for (const [slot, qty] of items) item.run(id, slot, qty, price[slot]);
  }
}

module.exports = { seed, ticketId, CUSTOMERS };
