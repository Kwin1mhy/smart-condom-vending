// Talks to the server when the page is served by it; otherwise the shop runs as an in-page demo.
let live=false;
async function api(url,body){const r=await fetch(url,body?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}:{});
 const d=await r.json();if(!r.ok)throw d;return d}
async function loadStock(){for(const p of await api('/api/products')){stock[p.slot]=p.stock;const q=by(p.slot);q.price=p.price;$('p'+p.slot).textContent=p.price}}
// other customers' orders show up in the stock numbers without a reload
async function refresh(){if(document.hidden||busy)return;const old=JSON.stringify(stock);await loadStock().catch(()=>{});if(JSON.stringify(stock)!==old)draw()}
async function connect(){
 try{if(!location.protocol.startsWith('http'))throw 0;await loadStock();live=true;log('เชื่อมต่อฐานข้อมูลแล้ว');setInterval(refresh,5000)}
 catch{stock={A:32,B:27,C:41};log('โหมดตัวอย่าง ข้อมูลจะไม่ถูกบันทึก')}
 draw()}
