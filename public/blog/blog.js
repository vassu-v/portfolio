(()=>{const $=s=>document.querySelector(s),d=document.documentElement;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.05});
document.querySelectorAll('.rv').forEach((el,i)=>{el.style.transitionDelay=Math.min(i,6)*70+'ms';io.observe(el);});
$('#theme').onclick=()=>{const t=d.dataset.theme==='dark'?'light':'dark';d.dataset.theme=t;localStorage.setItem('v4.theme',t);};
const hdr=$('header');addEventListener('scroll',()=>hdr.classList.toggle('lifted',scrollY>12),{passive:true});
const clk=()=>{const c=$('#clk');if(c)c.textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'}).format(new Date());};clk();setInterval(clk,15000);
addEventListener('keydown',e=>{if(e.key==='t'&&!e.metaKey&&!e.ctrlKey&&!e.altKey)$('#theme').click();});
const cats=$('.cats');if(cats)cats.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cats.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
  const c=b.dataset.c;document.querySelectorAll('#posts a').forEach(a=>a.classList.toggle('hide',c!=='all'&&a.dataset.c!==c));});
const cur=$('#cur'),tag=$('#curTag'),arrow=cur&&cur.querySelector('.arrow');
if(cur&&matchMedia('(hover:hover) and (pointer:fine)').matches){d.classList.add('cur-on');let mx=-100,my=-100,cx=-100,cy=-100,vx=0,rot=0,label='shorya';
  addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;cur.classList.add('on');const t=e.target.closest('[data-cur]');const want=t?t.dataset.cur:(e.target.closest('a,button')?'open':'shorya');
    if(want!==label){label=want;tag.textContent=want;tag.animate([{transform:'scale(.7)',opacity:.4},{transform:'scale(1)',opacity:1}],{duration:260,easing:'cubic-bezier(.22,1,.36,1)'});}},{passive:true});
  document.addEventListener('mouseleave',()=>cur.classList.remove('on'));
  const lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  (function loop(now){const nx=lerp(cx,mx,.32),ny=lerp(cy,my,.32);vx=lerp(vx,nx-cx,.25);cx=nx;cy=ny;rot=lerp(rot,cl(vx*1.6,-22,22)+Math.sin(now/600)*2.5,.18);
    cur.style.transform='translate('+(cx-3)+'px,'+(cy-2)+'px)';arrow.style.transform='rotate('+rot+'deg)';tag.style.rotate=(rot*.35)+'deg';requestAnimationFrame(loop);})(performance.now());}
})();
