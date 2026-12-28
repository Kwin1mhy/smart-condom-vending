const path = require('node:path');
const { openDb } = require('./db');
const { createApp } = require('./app');

const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || '127.0.0.1';
const password = process.env.ADMIN_PASSWORD || '';

if (!['127.0.0.1', 'localhost', '::1'].includes(host) && !password) {
  console.error('ต้องตั้ง ADMIN_PASSWORD ก่อนเปิดให้เครื่องอื่นเข้าถึง เพราะหน้าฐานข้อมูลแก้สต็อกได้');
  process.exit(1);
}

const db = openDb(process.env.DB_FILE || path.join(__dirname, '..', 'database', 'vending.db'));
createApp(db, { password }).listen(port, host, () => {
  console.log(`หน้าร้าน      http://localhost:${port}`);
  console.log(`หน้าฐานข้อมูล  http://localhost:${port}/admin.html`);
}).on('error', e => {
  console.error(e.code === 'EADDRINUSE' ? `พอร์ต ${port} ถูกใช้อยู่ ลองตั้ง PORT เป็นเลขอื่น` : e);
  process.exit(1);
});
