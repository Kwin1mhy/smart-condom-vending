// 3D: one renderer draws every box and copies the picture to each canvas
const spin=(id,k)=>({cv:$(id),k,x:.2,y:-.5,vx:0,vy:0,hold:false,rest:0,to:null,on:true});
const H=spin('h3','A'),V=spin('v3','A'),spins=[H,...P.map((p,i)=>Object.assign(spin('c'+p.k,p.k),{y:-.5-i*.35})),V];
let dragged=false,auto=!calm;
const near=(a,b)=>b+Math.PI*2*Math.round((a-b)/(Math.PI*2));
function aim(s,x,y){s.x=near(s.x,x);s.y=near(s.y,y);s.to={x,y};s.vx=s.vy=0;s.rest=performance.now()+6000;if(calm){s.x=x;s.y=y}}
function setHero(k){if(H.k===k)return;H.k=k;H.vy=calm?0:.42;H.to=null;$('home').dataset.k=k;$('big').textContent=by(k).mm;$('big').classList.remove('pop');void $('big').offsetWidth;$('big').classList.add('pop');$('hflat').innerHTML=pack(by(k));document.querySelectorAll('[data-hero]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.hero===k))}
setInterval(()=>{if(auto&&view==='home'&&!document.hidden&&!H.hold)setHero('ABC'[('ABC'.indexOf(H.k)+1)%3])},5000);
function openView(k){V.k=k;$('vt').textContent=nm(by(k));$('view').dataset.k=k;$('vadd').disabled=$('add'+k).disabled;$('view').showModal();V.x=.2;V.y=-2.4;aim(V,.2,-.5)}
$('vx').onclick=()=>$('view').close();$('view').onclick=e=>{if(e.target===$('view'))$('view').close()};
$('vadd').onclick=()=>{$('view').close();$('add'+V.k).click()};
for(const s of spins){let px,py,sx,sy;const c=s.cv;
 c.onpointerdown=e=>{s.hold=true;s.to=null;s.vx=s.vy=0;dragged=false;px=sx=e.clientX;py=sy=e.clientY;c.setPointerCapture(e.pointerId);if(s===H)auto=false};
 c.onpointermove=e=>{if(!s.hold)return;const f=5/c.clientWidth,dx=(e.clientX-px)*f,dy=(e.clientY-py)*f;s.y+=dx;s.x+=dy;s.vy=dx;s.vx=dy;px=e.clientX;py=e.clientY;if(Math.hypot(px-sx,py-sy)>6)dragged=true};
 c.onpointerup=c.onpointercancel=()=>{s.hold=false;s.rest=performance.now()+3500};
 c.onkeydown=e=>{const d={ArrowLeft:[0,-.35],ArrowRight:[0,.35],ArrowUp:[-.35,0],ArrowDown:[.35,0]}[e.key];if(!d)return;e.preventDefault();if(s===H)auto=false;const b=s.to||s;aim(s,b.x+d[0],b.y+d[1])}}
document.addEventListener('keydown',()=>dragged=false,true);
const seen=new IntersectionObserver(es=>es.forEach(e=>{spins.find(s=>s.cv===e.target).on=e.isIntersecting}));spins.forEach(s=>seen.observe(s.cv));

function build3D(){
 const T=THREE,R=new T.WebGLRenderer({alpha:true,antialias:true});R.setSize(900,900,false);R.outputEncoding=T.sRGBEncoding;R.setClearColor(0,0);R.setScissorTest(true);
 const cam=new T.PerspectiveCamera(30,1,.1,50);cam.position.z=7.4;
 // studio: soft panels that glide over the foil as the box turns
 const st=new T.Scene();st.background=new T.Color(.62,.6,.66);
 for(const[x,y,z,w,h,i]of[[-5,4,3,4,5,5],[5,2,4,1.5,7,4],[0,7,0,7,7,3],[0,1,-6,5,4,2],[0,-6,0,9,9,.5]]){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(i,i,i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);st.add(m)}
 const env=new T.PMREMGenerator(R).fromScene(st,.03).texture;
 // each face is painted twice: its colours, then which parts are gold foil
 const tex=(w,h,p,draw,foil)=>[0,1].map(m=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');const gold=m?'rgb(0,60,255)':'#f0bd62',dull=m?`rgb(0,${foil?95:135},${foil?120:0})`:null;draw({x,w,h,gold,ink:v=>dull||v,p});const t=new T.CanvasTexture(c);if(!m)t.encoding=T.sRGBEncoding;t.anisotropy=8;return t});
 const mat=([map,mr],e=1)=>new T.MeshStandardMaterial({map,roughnessMap:mr,metalnessMap:mr,roughness:1,metalness:1,envMap:env,envMapIntensity:e*.8});
 const F='Mitr,Anuphan,sans-serif';
 const base=({x,w,h,gold,ink,p},lv=.64)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,ink(p.c[0]));g.addColorStop(1,ink(p.c[1]));x.fillStyle=g;x.fillRect(0,0,w,h);x.beginPath();x.moveTo(0,h*lv);x.quadraticCurveTo(w/2,h*(lv+.2),w,h*lv);x.lineTo(w,h);x.lineTo(0,h);x.fillStyle=ink('#f3e4c8');x.fill();x.beginPath();x.moveTo(0,h*lv);x.quadraticCurveTo(w/2,h*(lv+.2),w,h*lv);x.lineWidth=h*.014;x.strokeStyle=gold;x.stroke();x.textAlign='center'};
 const say=(x,t,cx,y,s,c,f=600)=>{x.fillStyle=c;x.font=`${f} ${s}px ${F}`;x.fillText(t,cx,y)};
 const front=o=>{base(o);const{x,w,h,gold,ink,p}=o;say(x,'FYBB',w/2,h*.25,w*.27,gold);x.strokeStyle=gold;x.lineWidth=5;x.beginPath();x.arc(w*.27,h*.42,h*.062,Math.PI/2,Math.PI*1.5);x.lineTo(w*.73,h*.358);x.arc(w*.73,h*.42,h*.062,-Math.PI/2,Math.PI/2);x.closePath();x.stroke();say(x,p.mm+' mm',w/2,h*.45,w*.125,ink('#fff'))};
 const back=o=>{base(o,.72);const{x,w,h,gold,ink,p}=o;say(x,'FYBB',w/2,h*.17,w*.17,gold);say(x,nm(p),w/2,h*.31,w*.11,ink('#fff'));const ws=p.d.split(' ');ws.forEach((t,i)=>say(x,t,w/2,h*(.41+i*.075),w*(t.length>18?.058:.068),ink('#fff'),500));say(x,'สล็อตช่อง '+p.k,w/2,h*.94,w*.08,ink('#3b2c1c'),500)};
 const side=o=>{base(o);const{x,w,h,gold}=o;x.save();x.translate(w/2,h*.33);x.rotate(-Math.PI/2);say(x,'FYBB',0,w*.17,w*.48,gold);x.restore()};
 const cap=o=>{const{x,w,h,gold,ink,p}=o;x.fillStyle=ink(p.c[0]);x.fillRect(0,0,w,h);x.textAlign='center';say(x,'FYBB  '+p.mm,w/2,h*.62,h*.36,gold)};
 const foot=o=>{const{x,w,h,ink,p}=o;x.fillStyle=ink('#eddcbc');x.fillRect(0,0,w,h);x.textAlign='center';say(x,nm(p),w/2,h*.6,h*.28,ink('#3b2c1c'))};
 const sach=o=>{base(o);const{x,w,h,gold,ink,p}=o;say(x,'FYBB',w/2,h*.36,w*.24,gold);say(x,p.mm+' mm',w/2,h*.53,w*.12,ink('#fff'));x.strokeStyle=ink('rgba(255,255,255,.35)');x.lineWidth=3;for(const y of[14,26,38,h-14,h-26,h-38]){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke()}};
 const g=new T.PlaneGeometry(1.25,1.25,48,48),q=g.attributes.position;for(let i=0;i<q.count;i++){const a=q.getX(i)/.625,b=q.getY(i)/.625,d=Math.hypot(a,b);q.setZ(i,.1*(1-a**4)*(1-b**4)+.045*Math.exp(-(((d-.6)/.09)**2)))}g.computeVertexNormals();
 const scenes={};
 for(const p of P){const sc=new T.Scene(),box=new T.Group(),S=mat(tex(300,800,p,side));
  const mesh=new T.Mesh(new T.BoxGeometry(1.65,2.1,.78),[S,S,mat(tex(640,300,p,cap)),mat(tex(640,300,p,foot)),mat(tex(640,814,p,front)),mat(tex(640,814,p,back))]);box.add(mesh);
  const sm=mat(tex(560,560,p,sach,true),1.15),f=new T.Mesh(g,sm),k=new T.Mesh(g,sm),pk=new T.Group();k.rotation.y=Math.PI;pk.add(f,k);pk.position.set(-.82,-.5,.86);pk.rotation.set(-.08,.12,.16);box.add(pk);
  sc.add(box);scenes[p.k]={sc,box,pk}}
 let last=0;
 function frame(t){requestAnimationFrame(frame);const dt=Math.min(3,(t-last)/16.7||1);last=t;const open=$('view').open;
  for(const s of spins){const act=s===V?open:!open&&s.on&&s.cv.offsetParent;if(!act)continue;
   if(!s.hold){if(s.to){const e=1-Math.pow(.87,dt);s.x+=(s.to.x-s.x)*e;s.y+=(s.to.y-s.y)*e;if(t>s.rest&&!calm&&s!==V)s.to=null}
    else{s.y+=s.vy*dt;s.x+=s.vx*dt;const e=Math.pow(.95,dt);s.vy*=e;s.vx*=e;if(!calm&&t>s.rest&&s!==V){s.y+=.011*dt;s.x=near(s.x,.2);s.x+=(.2-s.x)*.03*dt}}}
   const n=s.cv.width,o=scenes[s.k];o.box.rotation.set(s.x,s.y,0);o.box.position.y=calm?0:Math.sin(t/900+s.k.charCodeAt())*.05;o.pk.position.y=-.5+(calm?0:Math.sin(t/700)*.05);
   R.setViewport(0,0,n,n);R.setScissor(0,0,n,n);R.render(o.sc,cam);
   const x=s.ctx||(s.ctx=s.cv.getContext('2d'));x.clearRect(0,0,n,n);
   x.save();x.translate(n/2,n*.9);x.scale(1,.13);const sh=x.createRadialGradient(0,0,0,0,0,n*.36);sh.addColorStop(0,'rgba(31,21,70,.34)');sh.addColorStop(1,'rgba(31,21,70,0)');x.fillStyle=sh;x.fillRect(-n/2,-n/2,n,n);x.restore();
   x.drawImage(R.domElement,0,900-n,n,n,0,0,n,n)}}
 requestAnimationFrame(frame);document.documentElement.classList.add('gl')}
{const j=document.createElement('script');j.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
 j.onload=async()=>{const w='FYBB ไซส์มม.Smart';await Promise.race([Promise.all([600,500].map(f=>document.fonts.load(f+' 40px Mitr',w))),wait(3000)]).catch(()=>{});try{build3D()}catch(e){console.warn('3D unavailable',e)}};document.head.append(j)}
