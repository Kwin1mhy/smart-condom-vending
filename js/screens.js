const lines=()=>P.filter(p=>cart[p.k]).map(p=>({p,q:cart[p.k]}));
const total=()=>lines().reduce((s,l)=>s+l.p.price*l.q,0), count=()=>lines().reduce((s,l)=>s+l.q,0);
const log=t=>$('log').textContent=t;

function show(v){view=v;const shop=v!=='home';$('home').hidden=shop;$('shop').hidden=!shop;
 for(const s of['pick','pay','ticket','data'])$(s).hidden=s!==v;
 $('stepbox').hidden=v==='data';const n=['pick','pay','ticket'].indexOf(v);
 document.querySelectorAll('.steps li').forEach((l,i)=>{l.className=i===n?'on':i<n?'past':'';i===n?l.setAttribute('aria-current','step'):l.removeAttribute('aria-current')});
 if(v==='pay')drawPay();if(v==='ticket')drawTicket();if(v==='data')drawData();draw();scrollTo(0,0)}

function draw(){
 for(const p of P){const n=stock[p.k];$('s'+p.k).textContent=n==null?'คลัง: –':n?`คลัง: ${n} ชิ้น`:'สินค้าหมด';
  $('add'+p.k).disabled=n==null||(cart[p.k]||0)>=n;$('add'+p.k).textContent=n===0?'สินค้าหมด':'เลือกรายการนี้'}
 const f=document.activeElement?.dataset?.q, t=total();
 $('items').innerHTML=lines().map(({p,q})=>`<div class="item"><div>${nm(p)}<small class="num">ช่อง ${p.k} · ${p.price*q} บาท</small></div><div class="qty num"><button data-q="${p.k}-" aria-label="ลด ${nm(p)}">−</button><b>${q}</b><button data-q="${p.k}+" aria-label="เพิ่ม ${nm(p)}" ${q>=(stock[p.k]??0)?'disabled':''}>+</button></div></div>`).join('')||'<p class="empty">ยังไม่มีไซส์ที่เลือกในรถเข็น<br>กรุณากดเลือกสินค้า</p>';
 if(f)document.querySelector(`[data-q="${f}"]`)?.focus();
 $('count').textContent=count()+' ชิ้น';$('base').textContent=f2(t/1.07)+' บาท';$('vat').textContent=f2(t-t/1.07)+' บาท';$('all').textContent=t.toLocaleString('th-TH');
 $('topay').disabled=!t||lines().some(l=>l.q>(stock[l.p.k]??0))}

function drawPay(){$('lines').innerHTML=lines().map(({p,q})=>`<div class="row" style="margin-bottom:10px"><span>${nm(p)} (ช่อง ${p.k})</span><b class="num">x${q} ชิ้น</b></div>`).join('');$('due').textContent=total().toLocaleString('th-TH');$('perr').hidden=true;slip()}
function slip(){const f=$('slip').files[0];$('fname').textContent=f?'แนบแล้ว: '+f.name:'เลือกไฟล์สลิป';$('drop').classList.toggle('has',!!f);$('confirm').disabled=!f||busy}

function paint(cv,code){const x=cv.getContext('2d'),W=cv.width;x.fillStyle='#fff';x.fillRect(0,0,W,W);x.fillStyle='#000';
 if(!window.qrcode){x.font='600 52px sans-serif';x.textAlign='center';x.fillText(code,W/2,W/2);return}
 const q=qrcode(0,'M');q.addData(code);q.make();const n=q.getModuleCount(),s=Math.floor(W/(n+4)),o=Math.floor((W-s*n)/2);
 for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))x.fillRect(o+c*s,o+r*s,s,s)}
function drawTicket(){paint($('tqr'),order.id);$('tcode').textContent=order.id;$('sos').disabled=!!order.help;$('sos').textContent=order.help?'แจ้งช่างแล้ว':'สแกนแล้วของไม่ตก? ติดต่อช่างด่วน'}
function saveQR(){const say=t=>$('saved').textContent=t;say('ระบบกำลังเซฟภาพ QR Code ลงเครื่องคุณโดยอัตโนมัติ…');
 try{
  const c=document.createElement('canvas');c.width=640;c.height=740;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,640,740);x.drawImage($('tqr'),0,0);x.fillStyle='#000';x.textAlign='center';x.font='600 44px Anuphan,sans-serif';x.fillText(order.id,320,695);
  const a=document.createElement('a');a.download=order.id+'.png';a.href=c.toDataURL('image/png');a.click();say('บันทึกภาพคิวอาร์โค้ดลงเครื่องแล้ว');log('บันทึกภาพคิวอาร์โค้ดแล้ว')}
 catch{say('ยังไม่ได้บันทึกภาพ กดปุ่มบันทึกอีกครั้ง หรือแคปหน้าจอนี้ไว้')}}
