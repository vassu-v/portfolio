// Builds the blog in the site's design from data/blog.js.
// Output: public/blog/index.html, public/blog/<slug>/index.html, public/blog/blog.css, public/blog/blog.js
// Run: npm run build:blog   (safe to rerun; overwrites its own output)
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'public', 'blog')
const { POSTS } = await import(pathToFileURL(join(ROOT, 'data', 'blog.js')).href)

const rootHtml = readFileSync(join(ROOT, 'index.html'), 'utf8')
const FAVICON = (rootHtml.match(/<link rel="icon"[^>]*>/) || [''])[0]

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const ARW = '<svg class="arw" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>'
const BACK = '<svg class="arw" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m11 18-6-6 6-6"/></svg>'
const platformName = p => p ? p[0].toUpperCase() + p.slice(1) : 'the original'

const posts = [...POSTS].sort((a, b) => (b.isoDate || '').localeCompare(a.isoDate || ''))

function para(b) {
  let t = esc(b.text)
  if (b.link?.word) {
    const w = esc(b.link.word)
    // links into the old 3D room no longer exist; keep the words, drop the link
    t = b.link.href.startsWith('/?') ? t : t.replace(w, `<a href="${esc(b.link.href)}" data-cur="open">${w}</a>`)
  }
  return `<p>${t}</p>`
}
function body(post) {
  return post.content.map(b => {
    if (b.type === 'heading') return `<h2>${esc(b.text)}</h2>`
    if (b.type === 'pullquote') return `<blockquote>${esc(b.text)}</blockquote>`
    if (b.type === 'divider') return '<hr>'
    return para(b)
  }).join('\n')
}
function related(post) {
  const others = posts.filter(p => p.slug !== post.slug)
  const kw = new Set(post.keywords || [])
  const score = p => (p.category === post.category ? 100 : 0) + (p.keywords || []).filter(k => kw.has(k)).length * 10
  return others.map((p, i) => ({ p, s: score(p), i })).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, 2).map(x => x.p)
}

const head = (title, desc) => `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${FAVICON}
<script>document.documentElement.dataset.theme=localStorage.getItem('v4.theme')||'dark'</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/blog/blog.css">
</head>
<body>
<div id="cur" aria-hidden="true"><svg class="arrow" viewBox="0 0 22 24"><path d="M3 2 L3 19.5 L7.8 15.1 L11.2 22.4 L14.6 20.9 L11.3 13.7 L17.8 13.4 Z" fill="var(--green)" stroke="var(--bg)" stroke-width="1.6" stroke-linejoin="round"/></svg><span class="tag" id="curTag">shorya</span></div>
<header><div class="wrap pills">
  <nav class="pill"><a href="/" class="logo" data-cur="home">shorya</a><a href="/blog/" data-cur="read">all posts</a></nav>
  <div class="pill"><button id="theme" aria-label="Toggle theme" data-cur="theme">◐</button></div>
</div></header>`

const foot = `<footer class="wrap"><span>Shoryavardhaan · Kolkata, <span id="clk"></span></span><span>curl shoryavardhaan.vercel.app</span></footer>
<script src="/blog/blog.js"></script>
</body>
</html>
`

const heroOf = p => p.hero && existsSync(join(ROOT, 'public', p.hero)) ? p.hero : null
const meta = p => `<span>${esc(p.date)}</span><span>${esc(p.readTime)}</span><span>${esc(p.category)}</span>`

function postPage(p, i) {
  const newer = posts[i - 1], older = posts[i + 1]
  const rel = related(p)
  const ext = p.externalUrl ? `<p class="ext"><a href="${esc(p.externalUrl)}" target="_blank" rel="noopener" data-cur="open">Read the full piece on ${esc(platformName(p.platform))}${ARW}</a></p>` : ''
  return `${head(`${p.title} · Shoryavardhaan`, p.subtitle)}
<main class="wrap read">
  <a class="back" href="/blog/" data-cur="back">${BACK}All posts</a>
  <article>
    <div class="pmeta rv">${meta(p)}</div>
    <h1 class="rv">${esc(p.title)}</h1>
    <p id="post-subtitle" class="sub rv">${esc(p.subtitle)}</p>
    ${heroOf(p) ? `<figure class="hero rv"><img src="${esc(heroOf(p))}" alt="" loading="eager"></figure>` : ''}
    <div class="prose rv">
${body(p)}
${ext}
    </div>
  </article>
  <section class="more">
    <h3>More from the log</h3>
    <div class="list">${rel.map(r => `<a href="/blog/${r.slug}/" data-cur="read"><span class="t">${esc(r.title)}<small>${esc(r.subtitle)}</small></span><span class="dt">${esc(r.date)}${ARW}</span></a>`).join('')}</div>
  </section>
  <nav class="pn">
    ${newer ? `<a href="/blog/${newer.slug}/" data-cur="read"><small>Newer</small>${esc(newer.title)}</a>` : '<span></span>'}
    ${older ? `<a class="r" href="/blog/${older.slug}/" data-cur="read"><small>Older</small>${esc(older.title)}</a>` : '<span></span>'}
  </nav>
</main>
${foot}`
}

function indexPage() {
  const cats = [...new Set(posts.map(p => p.category).filter(Boolean))]
  return `${head('Writing · Shoryavardhaan', 'Essays on building, money, AI and starting early, from a student developer in Kolkata.')}
<main class="wrap idx">
  <h1 class="rv">Writing</h1>
  <p class="sub rv">Notes from building things, and the questions behind them.</p>
  <div class="cats rv" role="group" aria-label="Filter by category">
    <button class="on" data-c="all" data-cur="filter">All</button>${cats.map(c => `<button data-c="${esc(c)}" data-cur="filter">${esc(c)}</button>`).join('')}
  </div>
  <div class="list rv" id="posts">${posts.map(p => `<a href="/blog/${p.slug}/" data-c="${esc(p.category)}" data-cur="read"><span class="t">${esc(p.title)}<small>${esc(p.subtitle)}</small></span><span class="dt">${esc(p.date)}${ARW}</span></a>`).join('')}</div>
</main>
${foot}`
}

const CSS = `:root{--ease:cubic-bezier(.22,1,.36,1);--sans:'Geist',system-ui,sans-serif;--mono:'Geist Mono',ui-monospace,monospace}
[data-theme="dark"]{--bg:#0b0b0c;--bg2:#141416;--bg3:#1d1d20;--text:#ededed;--text2:#a0a0a4;--text3:#5d5d62;--line:rgba(255,255,255,.08);--line2:rgba(255,255,255,.16);--sh:rgba(0,0,0,.6);--green:#39d353;--green-ink:#06140a}
[data-theme="light"]{--bg:#f6f6f4;--bg2:#ececea;--bg3:#e1e1de;--text:#111;--text2:#5d5d5d;--text3:#a0a0a0;--line:rgba(0,0,0,.08);--line2:rgba(0,0,0,.16);--sh:rgba(17,17,17,.16);--green:#1a7f37;--green-ink:#ffffff}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{background:var(--bg);color:var(--text);font:15px/1.6 var(--sans);-webkit-font-smoothing:antialiased;transition:background .5s var(--ease),color .5s var(--ease)}
a{color:inherit;text-decoration:none}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
::selection{background:var(--green);color:var(--green-ink)}
.wrap{max-width:1060px;margin:0 auto;padding:0 24px}
.arw{width:15px;height:15px;flex-shrink:0;transition:transform .35s var(--ease)}
@media (hover:hover) and (pointer:fine){html.cur-on,html.cur-on *{cursor:none!important}}
#cur{position:fixed;left:0;top:0;z-index:200;pointer-events:none;opacity:0;transition:opacity .25s}
#cur.on{opacity:1}
#cur .arrow{display:block;width:22px;height:24px;transform-origin:3px 2px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}
#cur .tag{position:absolute;left:18px;top:20px;padding:3px 9px;border-radius:7px 999px 999px 999px;background:var(--green);color:var(--green-ink);font:600 12px/1.4 var(--sans);white-space:nowrap}
@media (hover:none),(pointer:coarse){#cur{display:none}}
header{position:sticky;top:0;z-index:50;padding:16px 0}
.pills{display:flex;justify-content:space-between;align-items:center;gap:10px}
.pill{display:flex;align-items:center;gap:2px;padding:4px;border-radius:999px;background:var(--bg);border:1px solid var(--line2);transition:box-shadow .4s var(--ease)}
header.lifted .pill{box-shadow:0 10px 28px -10px var(--sh)}
.pill a,.pill button{padding:5px 12px;border-radius:999px;font-size:13.5px;font-weight:500;transition:background .2s}
.pill a:hover,.pill button:hover{background:var(--bg2)}
.pill .logo{font-weight:600}
@media (max-width:600px){header.lifted{background:color-mix(in srgb,var(--bg) 72%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}}
@media (hover:none){.pill a,.pill button{min-height:40px;min-width:40px;display:inline-flex;align-items:center;justify-content:center}}
.rv{opacity:0;transform:translateY(10px);filter:blur(5px);transition:opacity .9s var(--ease),transform .9s var(--ease),filter .9s var(--ease)}
.rv.in{opacity:1;transform:none;filter:none}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition-duration:.01ms!important}.rv{opacity:1;transform:none;filter:none}}
/* reading page */
.read{max-width:728px;padding-top:28px;padding-bottom:20px}
.back{display:inline-flex;align-items:center;gap:6px;font-size:14px;font-weight:500;color:var(--text3);transition:color .2s}
.back:hover{color:var(--text)}
.back:hover .arw{transform:translateX(-3px)}
.pmeta{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:40px;font-family:var(--mono);font-size:12.5px;color:var(--text3)}
.pmeta span+span:before{content:"·";margin-right:14px;color:var(--line2)}
h1{font-size:clamp(32px,5vw,46px);font-weight:600;letter-spacing:-.035em;line-height:1.08;margin-top:14px}
.sub{font-size:19px;line-height:1.5;color:var(--text2);margin-top:16px;max-width:640px}
.hero{margin-top:34px;border-radius:14px;overflow:hidden;border:1px solid var(--line);background:var(--bg2)}
.hero img{display:block;width:100%;height:auto;max-height:420px;object-fit:cover}
.prose{margin-top:44px;font-size:17.5px;line-height:1.75;color:color-mix(in srgb,var(--text) 88%,var(--bg))}
.prose p{margin-bottom:22px}
.prose a{color:var(--text);border-bottom:1px solid var(--green);transition:color .2s}
.prose a:hover{color:var(--green)}
.prose h2{font-size:23px;font-weight:600;letter-spacing:-.025em;line-height:1.25;color:var(--text);margin:46px 0 16px}
.prose blockquote{margin:36px 0;padding:4px 0 4px 22px;border-left:3px solid var(--green);font-size:24px;line-height:1.4;font-weight:500;letter-spacing:-.02em;color:var(--text)}
.prose hr{border:0;width:56px;height:1px;background:var(--line2);margin:44px auto}
.prose .ext a{display:inline-flex;align-items:center;gap:5px;border:0;font-weight:500}
.prose .ext a:hover .arw{transform:translate(2px,-2px)}
.more{margin-top:70px}
.more h3,.pn small{font-size:13.5px;font-weight:500;color:var(--text3)}
.more h3{margin-bottom:8px}
.list a{display:grid;grid-template-columns:1fr auto;gap:14px;padding:14px 10px;margin:0 -10px;border-top:1px solid var(--line);border-radius:10px;align-items:baseline;transition:background .25s,opacity .3s}
.list a:hover{background:var(--bg2)}
.list .t{font-size:16px;font-weight:500;letter-spacing:-.01em;transition:transform .4s var(--ease)}
.list a:hover .t{transform:translateX(4px)}
.list .t small{display:block;font-size:14px;font-weight:400;color:var(--text3);margin-top:3px;letter-spacing:0;line-height:1.45}
.list .dt{display:inline-flex;align-items:center;gap:8px;font-size:14px;color:var(--text3);white-space:nowrap}
.list a:hover .dt{color:var(--text2)}
.list a:hover .arw{transform:translate(2px,-2px)}
.list a.hide{display:none}
.pn{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:40px}
.pn a{display:block;padding:14px 16px;border:1px solid var(--line);border-radius:12px;font-size:15px;font-weight:500;line-height:1.35;transition:border-color .3s,background .3s}
.pn a:hover{border-color:var(--green);background:var(--bg2)}
.pn small{display:block;margin-bottom:4px}
.pn .r{text-align:right}
/* index */
.idx{padding-top:48px}
.idx h1{margin-top:0}
.cats{display:flex;flex-wrap:wrap;gap:6px;margin:34px 0 14px}
.cats button{font-size:13px;font-weight:500;padding:6px 12px;border-radius:999px;border:1px solid var(--line2);color:var(--text2);transition:all .3s var(--ease)}
.cats button:hover{color:var(--text);border-color:var(--text3)}
.cats button.on{background:var(--text);color:var(--bg);border-color:var(--text)}
@media (hover:none){.cats button{min-height:40px}}
footer{margin-top:90px;margin-bottom:40px;padding-top:16px;border-top:1px solid var(--line);display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:13.5px;color:var(--text3)}
@media (max-width:600px){.prose{font-size:17px}.prose blockquote{font-size:21px}.sub{font-size:17.5px}.pn{grid-template-columns:1fr}.pn .r{text-align:left}.list a{grid-template-columns:1fr}.list .dt{order:-1;font-size:13px}}
`

const JS = `(()=>{const $=s=>document.querySelector(s),d=document.documentElement;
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
`

// remove only what this script writes; hero images and anything else in public/blog stay
for (const f of ['index.html', 'blog.css', 'blog.js']) rmSync(join(OUT, f), { force: true })
if (existsSync(OUT)) for (const d of readdirSync(OUT, { withFileTypes: true })) if (d.isDirectory()) rmSync(join(OUT, d.name, 'index.html'), { force: true })
mkdirSync(OUT, { recursive: true })
writeFileSync(join(OUT, 'blog.css'), CSS)
writeFileSync(join(OUT, 'blog.js'), JS)
writeFileSync(join(OUT, 'index.html'), indexPage())
posts.forEach((p, i) => { mkdirSync(join(OUT, p.slug), { recursive: true }); writeFileSync(join(OUT, p.slug, 'index.html'), postPage(p, i)) })
console.log(`blog: ${posts.length} posts → public/blog/`)
