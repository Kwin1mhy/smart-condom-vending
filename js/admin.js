const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const num = n => n.toLocaleString('th-TH');
let page = 1, drawn = '', password = sessionStorage.getItem('admin-password') || '';

async function api(url, body) {
  const headers = { 'x-admin-password': encodeURIComponent(password) };
  if (body) headers['content-type'] = 'application/json';
  const res = await fetch('/api/admin/' + url, { method: body ? 'POST' : 'GET', headers, body: body && JSON.stringify(body) });
  if (!res.ok) throw { status: res.status };
  return res.json();
}

function fail(text) { $('err').textContent = text; $('err').hidden = !text; }

async function load() {
  const asked = page;
  try {
    const [s, o] = await Promise.all([api('summary'), api('orders?page=' + asked)]);
    if (asked !== page) return;
    fail(''); $('login').hidden = true; $('board').hidden = false;
    // Redraw only on a real change, so the refresh never swallows a click.
    const next = JSON.stringify([s, o]);
    if (next === drawn) return;
    drawn = next;
    drawSummary(s); drawOrders(o);
  } catch (e) {
    if (e.status === 401) {
      fail(password ? 'รหัสผ่านไม่ถูกต้อง' : '');
      $('login').hidden = false; $('board').hidden = true;
    } else fail('โหลดข้อมูลไม่ได้ ตรวจว่าเปิดเซิร์ฟเวอร์ด้วย npm start แล้ว');
  }
}

function drawSummary(s) {
  $('customers').textContent = num(s.customers);
  $('revenue').textContent = num(s.revenue);
  $('waiting').textContent = num(s.waiting);
  const max = Math.max(1, ...s.sizes.map(p => p.sold));
  $('sizes').innerHTML = s.sizes.map(p => `<div class="bar-row" style="--c:var(--${esc(p.slot)})"><span>${p.mm} มม.</span><i style="width:${p.sold / max * 100}%"></i><b class="num">${num(p.sold)} ชิ้น</b></div>`).join('');
  $('stock').innerHTML = s.sizes.map(p => `<div style="--c:var(--${esc(p.slot)})"><div>ไซส์ ${p.mm} มม. <span class="mute">ช่อง ${esc(p.slot)}</span></div><div class="n num">${num(p.stock)}</div></div>`).join('');
}

function drawOrders({ orders, pages }) {
  const time = t => new Date(t).toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  $('orders').innerHTML = orders.map(o => {
    const done = o.status === 'รับแล้ว';
    return `<tr><td data-l="ตั๋ว" class="num">${esc(o.id)}</td>
      <td data-l="รายการ">${o.items.map(i => `${i.mm} มม. x${i.qty}`).join(', ')}</td>
      <td data-l="ยอด" class="num">${num(o.total)} บาท</td><td data-l="เวลา" class="num">${esc(time(o.createdAt))}</td>
      <td data-l="สถานะ">${o.help && !done ? '<b class="err">แจ้งของไม่ตก</b>' : esc(o.status)}</td>
      <td data-l="">${done ? '' : `<button data-got="${esc(o.id)}">รับแล้ว</button>`}</td></tr>`;
  }).join('');
  $('page').textContent = `หน้า ${page} จาก ${pages}`;
  $('prev').disabled = page <= 1; $('next').disabled = page >= pages;
}

document.addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b) return;
  const { got } = b.dataset;
  if (!got) return;
  b.disabled = true;
  let failed = false;
  try { await api(`orders/${got}/pickup`, {}); } catch { failed = true; }
  drawn = '';
  await load();
  if (failed && $('err').hidden) fail('บันทึกไม่สำเร็จ ข้อมูลอาจเพิ่งเปลี่ยน ลองอีกครั้ง');
});
$('prev').onclick = () => { page--; load(); };
$('next').onclick = () => { page++; load(); };
$('login').onsubmit = e => { e.preventDefault(); password = $('pw').value; sessionStorage.setItem('admin-password', password); load(); };

load();
setInterval(() => { if (!document.hidden && !$('board').hidden) load(); }, 3000);
