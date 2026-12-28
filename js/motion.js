// motion
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function fly(from,k){const to=$('count');to.classList.remove('bump');void to.offsetWidth;to.classList.add('bump');if(calm)return;
 const src=document.querySelector(`.card[data-k=${k}] .pic`).getBoundingClientRect(),t=to.getBoundingClientRect(),d=document.createElement('div');d.className='fly';d.style.cssText=`left:${src.left+src.width/2-22}px;top:${src.top+src.height/2-28}px;background:linear-gradient(${by(k).c[0]} 62%,#f0dfbf 62%)`;document.body.append(d);
 const x=t.left-src.left-src.width/2,y=t.top-src.top-src.height/2;
 d.animate([{transform:'none'},{transform:`translate(${x*.5}px,${Math.min(y,0)*.5-110}px) rotate(200deg) scale(1.15)`,offset:.5},{transform:`translate(${x}px,${y}px) rotate(380deg) scale(.3)`,opacity:.6}],{duration:750,easing:'ease-in-out'}).onfinish=()=>d.remove()}
function confetti(){if(calm)return;const c=document.createElement('canvas');c.id='conf';c.width=innerWidth;c.height=innerHeight;document.body.append(c);const x=c.getContext('2d'),col=['#ffcd38','#ff9fbe','#a3b5ff','#24458f','#1f6e55','#d01f5b'];
 const b=Array.from({length:130},(_,i)=>({x:c.width/2,y:c.height*.45,u:(Math.random()-.5)*20,v:-6-Math.random()*14,r:Math.random()*6,c:col[i%6],s:6+Math.random()*9}));const t0=performance.now();
 (function f(t){x.clearRect(0,0,c.width,c.height);for(const p of b){p.x+=p.u;p.y+=p.v;p.v+=.42;p.u*=.985;p.r+=.13;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/2,p.s,p.s*.55*Math.abs(Math.cos(p.r*1.4))+1);x.restore()}t-t0<3200?requestAnimationFrame(f):c.remove()})(t0)}
