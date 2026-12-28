const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const P=[
 {k:'A',mm:49,price:39,tag:'ยอดฮิต',d:'กระชับ เข้ารูป ผิวสัมผัสเรียบเนียน พกพามั่นใจ',c:['#24458f','#14285c']},
 {k:'B',mm:52,price:49,tag:'แนะนำ',d:'ขนาดยอดนิยม นุ่มนวลให้ความรู้สึกธรรมชาติสุดๆ',c:['#1f6e55','#0f4133']},
 {k:'C',mm:54,price:59,tag:'',d:'โปร่งสบาย ไม่บีบรัด รองรับสรีระอย่างดีเยี่ยม',c:['#c96580','#97405a']}];
const by=k=>P.find(p=>p.k===k), nm=p=>'ไซส์ '+p.mm+' มม.';
const f2=n=>n.toLocaleString('th-TH',{minimumFractionDigits:2,maximumFractionDigits:2});
let stock={A:null,B:null,C:null}, cart={}, view='home', order=null, orders=[], busy=false;
