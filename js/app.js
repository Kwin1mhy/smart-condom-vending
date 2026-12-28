document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const{add,q,st,got}=b.dataset;
 const{hero,view:vw,face}=b.dataset;
 if(hero){auto=false;setHero(hero)}
 if(vw&&!dragged)openView(vw);
 if(face){const[x,y]=face.split(',').map(Number);aim(V,x,y)}
 if(add){fly(b,add);cart[add]=(cart[add]||0)+1;log('เพิ่ม '+nm(by(add))+' ลงในรถเข็นแล้ว');draw()}
 if(q){const k=q[0];cart[k]+=q[1]==='+'?1:-1;if(!cart[k])delete cart[k];draw()}
 if(st){b.disabled=true;try{await change(st[0],n=>Math.max(0,(n||0)+(st[1]==='+'?1:-1)))}catch{log('แก้สต็อกไม่สำเร็จ ลองอีกครั้ง')}b.disabled=false;drawData();draw()}
 if(got){b.disabled=true;try{await patch(got,{status:'รับแล้ว'})}catch{log('บันทึกไม่สำเร็จ ลองอีกครั้ง');b.disabled=false}drawData()}});
$('enter').onclick=()=>show('pick');$('back').onclick=()=>show('home');$('todata').onclick=()=>show(view==='data'?'pick':'data');
$('topay').onclick=()=>show('pay');$('edit').onclick=()=>show('pick');$('slip').onchange=slip;$('confirm').onclick=confirmOrder;$('save').onclick=saveQR;
$('done').onclick=()=>{order=null;show('home')};
$('sos').onclick=async()=>{$('sos').disabled=true;try{await patch(order.id,{help:true});order.help=true;log('แจ้งช่างแล้ว '+order.id)}catch{log('แจ้งช่างไม่สำเร็จ ลองอีกครั้ง')}drawTicket()};

stock={A:22,B:27,C:4};log('โหมดตัวอย่าง ข้อมูลจะไม่ถูกบันทึก');show('home');
