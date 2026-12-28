const wait=ms=>new Promise(r=>setTimeout(r,ms));
// demo mode keeps stock and orders in this page; with the server running they go to its database
async function change(k,fn){const n=fn(stock[k]);if(n<0)throw{short:k};stock[k]=n}
async function placeOrder(ls){
 if(live)return api('/api/orders',{items:ls.map(l=>({slot:l.p.k,qty:l.q})),slipAttached:true});
 const t=total(),taken=[];
 try{for(const l of ls){await change(l.p.k,n=>n-l.q);taken.push(l)}}
 catch(e){for(const l of taken)await change(l.p.k,n=>n+l.q);throw e}
 const o={id:'TICKET-'+(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000),items:ls.map(l=>({slot:l.p.k,mm:l.p.mm,qty:l.q,price:l.p.price})),total:t,status:'รอรับสินค้า',help:false,createdAt:new Date().toISOString()};
 orders.unshift(o);return o}
async function confirmOrder(){if(busy||!$('slip').files[0])return;busy=true;slip();$('confirm').textContent='กำลังตรวจสอบ…';$('perr').hidden=true;
 try{order=await placeOrder(lines());cart={};$('slip').value='';log('ออกตั๋ว '+order.id+' แล้ว');show('ticket');confetti();saveQR()}
 catch(e){
  $('perr').textContent=e?.short?`ช่อง ${e.short} เหลือไม่พอแล้ว กดแก้ไขไซส์เพื่อเลือกใหม่ โดยยังไม่ต้องโอนซ้ำ`:'บันทึกคำสั่งซื้อไม่สำเร็จ ลองกดยืนยันอีกครั้ง โดยไม่ต้องโอนซ้ำ';$('perr').hidden=false}
 if(live)await loadStock().catch(()=>{});
 busy=false;$('confirm').textContent='อัปโหลดและยืนยันรับสินค้า';slip();draw()}

function drawData(){
 if(!$('stock').children.length)$('stock').innerHTML=P.map(p=>`<div style="--c:var(--${p.k})"><div>${nm(p)} <span class="mute">ช่อง ${p.k}</span></div><div class="n num" id="n${p.k}"></div></div>`).join('');
 for(const p of P)$('n'+p.k).textContent=stock[p.k]??'–';
 $('none').hidden=!!orders.length;document.querySelector('#data table').hidden=!orders.length;
 $('orders').innerHTML=orders.map(o=>`<tr><td data-l="ตั๋ว" class="num">${esc(o.id)}</td><td data-l="รายการ">${(Array.isArray(o.items)?o.items:[]).map(i=>esc(i.mm)+' มม. x'+esc(i.qty)).join(', ')}</td><td data-l="ยอด" class="num">${esc(o.total)} บาท</td><td data-l="เวลา" class="num">${esc(new Date(o.createdAt).toLocaleString('th-TH',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}))}</td><td data-l="สถานะ">${o.help&&o.status!=='รับแล้ว'?'<b class="err">แจ้งของไม่ตก</b>':esc(o.status)}</td><td data-l="">${o.status==='รับแล้ว'?'':`<button data-got="${esc(o.id)}">รับแล้ว</button>`}</td></tr>`).join('')}
async function patch(id,d){if(live)return api(`/api/orders/${id}/help`,{});Object.assign(orders.find(o=>o.id===id)||{},d)}
