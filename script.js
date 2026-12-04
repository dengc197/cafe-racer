(function(){
const items = DATA.items, stories = DATA.stories;
const bikes = items.filter(i=>i.cat==='Machines');
const CATS = ["Machines","People","Places","Events","Objects","Print","Marks"];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const T = i => `img/t/${i.img}.jpg`, F = i => `img/f/${i.img}.jpg`;
const byId = Object.fromEntries(items.map(i=>[i.id,i]));
const story = n => stories.find(s=>s.num===n);
const view = document.getElementById('view');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function rnd(seed){ let s = seed>>>0 || 1; return () => (s = (s*1664525 + 1013904223)>>>0) / 4294967296; }


let belts = [], heroOn = false, boost = 1, boostT = 1, slow = false, lastY = scrollY, lastT = performance.now();
const clampB = x => Math.max(-14, Math.min(14, x));
addEventListener('wheel', e => { boostT = clampB(boostT + e.deltaY/60); }, {passive:true});
let ty = null;
addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, {passive:true});
addEventListener('touchmove', e => { if(ty===null) return; const y = e.touches[0].clientY; boostT = clampB(boostT - (y-ty)/16); ty = y; }, {passive:true});
addEventListener('keydown', e => { if(lastView!=='machines' || cur) return; if(['ArrowDown','PageDown',' '].includes(e.key)) boostT = clampB(boostT + 3); if(['ArrowUp','PageUp'].includes(e.key)) boostT = clampB(boostT - 3); });
let kphEl = null, embl = null;
const kcur = document.createElement('div'); kcur.className = 'kcur sc'; kcur.setAttribute('aria-hidden','true'); kcur.innerHTML = '<i></i><span>034 kph</span>'; document.body.appendChild(kcur); kphEl = kcur.querySelector('span');
let kTimer = null;
function placeK(x,y){ kcur.style.transform = `translate(${x}px,${y}px)`; }
addEventListener('pointermove', e => { const on = lastView==='machines' && !cur && e.target.closest && e.target.closest('.hero'); if(on && e.pointerType==='mouse'){ placeK(e.clientX, e.clientY); kcur.classList.add('on'); } else if(e.pointerType==='mouse') kcur.classList.remove('on'); });
addEventListener('touchmove', e => { if(lastView!=='machines' || cur) return; const t = e.touches[0]; placeK(t.clientX, t.clientY - 40); kcur.classList.add('on'); clearTimeout(kTimer); kTimer = setTimeout(()=>kcur.classList.remove('on'), 900); }, {passive:true});
document.addEventListener('mouseleave', () => kcur.classList.remove('on'));
addEventListener('resize', () => { if(embl && embl.measure) embl.measure(); });
function tick(now){
const dt = Math.min(.05, (now-(tick.t||now))/1000); tick.t = now;
boostT += (1-boostT)*(1-Math.exp(-2.2*dt));
boost += (boostT - boost)*(1-Math.exp(-7*dt));
const kph = Math.round(Math.min(240, 18 + Math.abs(boost)*16));
if(kph !== tick.m){ tick.m = kph; kphEl.textContent = String(kph).padStart(3,'0') + ' kph'; }
if(embl && embl.el.isConnected){ const p = Math.min(1.3, Math.max(0, (Math.abs(boost)-1)/9)); embl.el.style.transform = `translate3d(${(Math.pow(p,1.6)*embl.room).toFixed(1)}px,0,0)`; }
if(heroOn && !reduce) for(const b of belts){ b.off = ((b.off + b.speed*boost*dt) % b.h + b.h) % b.h; b.el.style.transform = `translate3d(0,${-b.off}px,0)`; }
requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

function buildBelt(){
const hero = document.getElementById('hero'); if(!hero) return;
const W = hero.clientWidth, H = hero.clientHeight;
const ncol = W>=1100?4:W>=700?3:2, cw = W/ncol;
const bw = Math.round(cw*.72), bh = Math.round(bw/1.6), gap = Math.round(bh*.45), step = bh + gap;
const r = rnd(3), order = bikes.slice().sort(()=>r()-.5);
const cols = [...Array(ncol)].map(()=>[]); order.forEach((it,k)=>cols[k%ncol].push(it));
belts = [];
hero.querySelector('.layer').innerHTML = cols.map((list,c)=>{
  while(list.length*step < H*1.15) list = list.concat(list);
  const once = list.map(it=>`<button class="ob" data-id="${it.id}" style="width:${bw}px;height:${bh}px;margin:0 auto ${gap}px" aria-label="${esc(it.id+' '+it.title)}"><img src="${T(it)}" alt=""><span class="tag sc">${it.id}</span></button>`).join('');
  belts.push({speed: 62, off: (c%2 ? step*.5 : 0) + c*step*.18, h: list.length*step});
  return `<div class="col" style="left:${Math.round(c*cw)}px;width:${Math.round(cw)}px;padding-top:${gap}px">${once}${once.replace(/data-id=/g,'tabindex="-1" data-id=')}</div>`;
}).join('');
hero.querySelectorAll('.col').forEach((el,k)=>{ belts[k].el = el; el.style.transform = `translate3d(0,${-belts[k].off}px,0)`; });
}


function renderHome(){
view.innerHTML = `<section class="hero" id="hero"><div class="layer"></div><div class="base"><h1 class="sc">Café Racer</h1><div class="emblem" aria-hidden="true"><img src="img/emblem.png" alt=""></div></div></section>`;
tick.m = -1;
const eimg = view.querySelector('.emblem img'); embl = {el: eimg, room: 3000};
embl.measure = () => { const h = document.getElementById('hero'); if(h && eimg.isConnected) embl.room = h.clientWidth - eimg.offsetLeft + 60; };
if(eimg.complete) embl.measure(); else eimg.onload = embl.measure;
buildBelt();
}
function tocHTML(){
return `<section class="pagehead"><h1 class="sc">Topics</h1></section><section class="toc" id="toc">
${stories.map(s=>`<a class="row" href="#topic-${s.num}" data-lead="${s.lead}"><span class="num sc">${s.num}.</span><h3 class="sc">${esc(s.title)}</h3></a>`).join('')}</section>`;
}
let prlx = [];
function parallax(){
if(reduce) return; const vh = innerHeight;
for(const p of prlx){ const b = p.el.getBoundingClientRect(); if(b.bottom<-200||b.top>vh+200) continue; p.el.style.transform = `translate3d(0,${((b.top+b.height/2)-vh/2)*-p.sp}px,0)`; }
}
addEventListener('scroll', () => requestAnimationFrame(parallax), {passive:true});

function renderStories(){
view.innerHTML = tocHTML() + `<footer class="foot"><div class="mark" aria-hidden="true"><img src="img/emblem.png" alt=""></div><div class="chk mid" aria-hidden="true"></div></footer>`;
}


function justify(box, list, target){
const W = box.clientWidth, gap = 8; let rows = [], row = [], sum = 0;
for(const it of list){ row.push(it); sum += it.ar; if(sum*target + gap*(row.length-1) >= W){ rows.push({row, h:(W-gap*(row.length-1))/sum}); row = []; sum = 0; } }
if(row.length) rows.push({row, h: Math.min(target, (W-gap*(row.length-1))/sum)});
box.innerHTML = rows.map(({row,h})=>`<div class="jrow">${row.map(it=>`<button data-id="${it.id}" style="width:${(it.ar*h).toFixed(1)}px;height:${h.toFixed(1)}px" aria-label="${esc(it.id+' '+it.title)}"><img loading="lazy" src="${T(it)}" alt=""><span class="sc">${it.id}</span></button>`).join('')}</div>`).join('');
}
let walls = [];
const jro = new ResizeObserver(()=>walls.forEach(w=>w.box.isConnected && justify(w.box, w.list(), w.h())));
function wall(box, list, h){ walls.push({box,list,h}); justify(box, list(), h()); jro.observe(box); }

let filt = 'All';
function renderArchive(){
const cnt = c => c==='All' ? items.length : items.filter(i=>i.cat===c).length;
view.innerHTML = `<section class="pagehead"><h1 class="sc">Archive</h1></section>
<section class="wall"><div class="filters" role="group" aria-label="Category">${['All',...CATS].map((c,k)=>`${k?'<span class="sep">/</span>':''}<button class="sc" data-f="${c}" aria-pressed="${c===filt}">${c}</button>`).join('')}</div><div id="wall"></div></section>
<footer class="foot"><div class="mark" aria-hidden="true"><img src="img/emblem.png" alt=""></div><div class="chk mid" aria-hidden="true"></div></footer>`;
wall(document.getElementById('wall'), () => filt==='All' ? items : items.filter(i=>i.cat===filt), () => innerWidth<700 ? 100 : 200);
}

function fitBlocks(){
document.querySelectorAll('.book p').forEach(p => {
if(p.closest('.fineprint')) return;
p.style.textAlignLast = 'left'; p.style.letterSpacing = ''; p.style.wordSpacing = '';
const W = p.clientWidth; if(!W) return;
const fill = () => { const r = document.createRange(); r.selectNodeContents(p); const rs = [...r.getClientRects()]; if(!rs.length) return 1; const top = Math.max(...rs.map(x=>x.top)); const lines = new Set(rs.map(x=>Math.round(x.top))).size; if(lines<2) return -1; const right = Math.max(...rs.filter(x=>Math.abs(x.top-top)<3).map(x=>x.right)); return (right - p.getBoundingClientRect().left)/W; };
let best = {f: fill(), ls: 0, ws: 0};
if(best.f < 0){ p.style.textAlignLast = 'left'; return; }
if(best.f < .9){
const opts = [];
for(const ls of [-.1,.1,-.2,.2,-.3,.3,-.4,.4,-.5,.5,-.6,.6,-.7,.7]) for(const ws of [0,1,-1,2,-2,3,-3]) opts.push([ls,ws]);
for(const [ls,ws] of opts){ p.style.letterSpacing = ls+'px'; p.style.wordSpacing = ws+'px'; const f = fill(); if(f > best.f){ best = {f, ls, ws}; } if(f >= .9) break; }
}
p.style.letterSpacing = best.ls ? best.ls+'px' : ''; p.style.wordSpacing = best.ws ? best.ws+'px' : '';
p.style.textAlignLast = best.f >= .75 ? 'justify' : 'left';
});
}
let fitT = null;
addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(fitBlocks, 150); });
if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitBlocks());
function renderStory(n){
const s = story(n); if(!s) return renderStories();
const recs = items.filter(i=>i.story===n && i.id!==s.lead);
const ns = s.secs.length, G = recs.length ? Math.min(ns-1, Math.ceil(recs.length/3)) : 0, groups = {};
for(let g=0; g<G; g++){ const at = Math.round((g+1)*ns/(G+1))-1; groups[at] = recs.slice(Math.round(g*recs.length/G), Math.round((g+1)*recs.length/G)); }
const tie = (t, end) => { const w = t.split(' '); const tail = w.splice(-2).join(' '); return esc(w.join(' ')) + (w.length ? ' ' : '') + '<span class="nw">' + esc(tail) + '' + '</span>'; };
const body = s.secs.map((x,k)=>(x.h?`<h2 class="sc">${esc(x.h)}</h2>`:'') + `<p class="${k===0?'first':''}">${tie(x.p, k===ns-1)}</p>` + (groups[k] ? `<aside class="plate"><div class="chk" aria-hidden="true"></div><div class="jb" data-g="${k}"></div></aside>` : '')).join('');
const idx = stories.indexOf(s), nx = stories[(idx+1)%5], pv = stories[(idx+4)%5], L = byId[s.lead];
view.innerHTML = `
<section class="open"><p class="big sc" aria-hidden="true">${s.num}.</p><h1 class="sc">${esc(s.title)}</h1></section>
<figure class="lead"><img src="${F(L)}" alt="${esc(L.title)}" data-id="${L.id}"></figure>
<article class="reader book"><span class="run sc" aria-hidden="true">${esc(s.title)}</span>${body}</article>
<div class="chk mid" aria-hidden="true" style="margin:50px 22px 0"></div>
<nav class="next" aria-label="More topics">${idx>0 ? `<a class="sc" href="#topic-${pv.num}"><small><svg class="tsig" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 8.5H12V3.5L2 12l10 8.5v-5h10z"/></svg></small>${pv.num}. ${esc(pv.title)}</a>` : '<span></span>'}<a class="sc" href="#topic-${nx.num}" style="text-align:right"><small><svg class="tsig" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 8.5h10V3.5l10 8.5-10 8.5v-5H2z"/></svg></small>${nx.num}. ${esc(nx.title)}</a></nav>`;
view.querySelectorAll('.jb').forEach(jb => { const list = groups[jb.dataset.g]; wall(jb, () => list, () => innerWidth<700 ? 110 : 230); });
fitBlocks();
}

function renderAbout(){
view.innerHTML = `<section class="pagehead"><h1 class="sc">About</h1></section>
<article class="reader about book">
<p class="asub sc">A Study of Speed, Style, and Rebellion</p>
<h2 class="sc">Café Racer</h2>
<p>The café racer was never just a motorcycle. It was a way of expressing freedom, individuality, and rebellion. Emerging from Britain’s postwar motorcycle culture during the 1950s and 1960s, café racers became closely associated with young riders known as Rockers. They gathered at roadside cafés, modified their motorcycles, and challenged each other to ride faster. What began as a pursuit of speed gradually developed into a recognizable culture with its own style, identity, and community.</p>
<p>Unlike factory-built racing motorcycles, café racers were often created by their owners. Unnecessary parts were removed, handlebars were lowered, and engines were modified to improve performance. Every change had a purpose, but it also shaped the motorcycle’s appearance. Over time, this relationship between function and aesthetics became one of the defining characteristics of café racer design.</p>
<p>Today, café racers have moved beyond their original British roots. Modern manufacturers produce motorcycles inspired by the style, while individual builders continue to reinterpret older machines. Some remain focused on performance, while others place greater importance on appearance and personal expression. This raises an interesting question: when a motorcycle is built to look fast, does it still need to be fast?</p>
<p><em>Café Racer</em> explores the history, design, and changing identity of these motorcycles. From the cafés and riders that started the movement to the machines being built today, this publication examines how a practical approach to motorcycle modification became a lasting visual and cultural identity. This website is its digital companion: eighteen machines, five topics, and an archive of the photographs, posters, badges, and parts collected for the book.</p>
<p>The project is written for riders, designers, and anyone curious about how a machine becomes a culture. It treats the motorcycle as a designed object, a social space, and an image, and asks what each of those means for the people who build and ride them.</p>
<h2 class="sc">The Website</h2>
<p><em>Machines</em> opens on eighteen café racers moving past the title. Scrolling changes their speed and direction, and the gauge reads it in kilometers per hour. Select any machine to see it on its own.</p>
<p><em>Topics</em> collects the five chapters of the book, each paired with the images it draws on.</p>
<p><em>Archive</em> gathers every record in one place, numbered and sorted by type: machines, people, places, events, objects, print, and marks.</p>
<h2 class="sc">Credits</h2>
<ul class="mast">
<li>Charlie Deng, <span>Research &amp; Writing</span></li>
<li>Charlie Deng, <span>Editorial Design</span></li>
<li>Charlie Deng, <span>Website Design</span></li>
</ul>
<p>Research, writing &amp; editorial design by Charlie Deng.</p><p>Core 3: Design Studio, Project 3: Systems. Parsons School of Design, The New School, New York, 2026.</p>
<h2 class="sc">Typography</h2>
<p>Gill Sans and P22 Underground.</p><p>Text is set in Gill Sans Medium. Titles, chapter numbers, and navigation are set in P22 Underground Heavy with petite caps, a revival of Edward Johnston’s 1916 lettering for the London Underground. Gill Sans grew out of the same lettering, so the two share a single British lineage.</p>
<h2 class="sc">Print Edition</h2>
<p>The printed <em>Café Racer</em> is a square book in five chapters, bound with an exposed stitch and lined with raw denim endpapers that recall the jeans and jackets of rocker dress. Checkerboard borders run along every page, as they do on this site.</p>
<h2 class="sc">Images</h2>
<p>Historical photographs, motorcycle imagery, racing posters, and archival materials collected from various online and historical sources. All original images, logos, and trademarks remain the property of their respective creators and rights holders.</p><p>Checkerboard patterns and racing-inspired elements reference the visual language of British motorcycle culture.</p>
<h2 class="sc">Access</h2>
<p><em>Café Racer</em> is free to read and share for educational and non-commercial purposes. Please credit the project when you do, and contact the rights holders directly to reuse any archival image.</p>
<div class="aboutmark" aria-hidden="true"><img src="img/emblem.png" alt=""></div>
<div class="fineprint">
<p>Typeface: Gill Sans, P22 Underground</p>
<p>Built with HTML, CSS, and JavaScript. Hosted on GitHub Pages.</p>
<p>© 2026 Charlie Deng. Archival images © their respective owners.</p>
</div>
</article>
<footer class="foot"><div class="chk mid" aria-hidden="true"></div></footer>`;
view.querySelectorAll('.about p:not(.asub)').forEach(p => { if(p.closest('.fineprint')) return; const tn = [...p.childNodes].filter(n=>n.nodeType===3).pop(); if(!tn) return; const w = tn.textContent.split(' '); if(w.length<3) return; const tail = w.splice(-2).join(' '); tn.textContent = w.join(' ') + ' '; const sp = document.createElement('span'); sp.className = 'nw'; sp.textContent = tail; p.appendChild(sp); });
fitBlocks();
}


const lb = document.getElementById('lb'); let cur = null, ctx = items;
function openRec(id){
const i = byId[id]; if(!i) return; cur = i;
ctx = lastView==='machines' && i.cat==='Machines' ? bikes : (lastView==='archive' && filt!=='All') ? items.filter(x=>x.cat===filt) : lastView.startsWith('topic-') ? items.filter(x=>x.story===lastView.slice(6)) : items;
if(!ctx.includes(i)) ctx = items;
document.getElementById('lbc').textContent = `${ctx.indexOf(i)+1} / ${ctx.length}`;
const im = document.getElementById('lbi'); im.src = F(i); im.alt = i.title;
document.getElementById('lbt').innerHTML = `<span>${i.id}</span>${esc(i.title)}`;
const s = i.story && story(i.story);
document.getElementById('lbm').innerHTML = s ? `<a href="#topic-${s.num}">${s.num}. ${esc(s.title)}</a>` : '';
lb.classList.add('on'); document.body.style.overflow = 'hidden'; lb.focus({preventScroll:true});
fitBike();
}
function fitBike(){
const im = document.getElementById('lbi'), st = lb.querySelector('.stage');
const isBike = cur && cur.cat==='Machines';
lb.classList.toggle('bike', !!isBike);
if(!isBike){ im.style.width = ''; return; }
const cs = getComputedStyle(st);
const sw = st.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
const sh = st.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
im.style.width = Math.floor(Math.min(sw, sh*1.6)) + 'px';
}
addEventListener('resize', fitBike);
function closeRec(){ lb.classList.remove('on'); document.body.style.overflow = ''; cur = null; }
function step(d){ const k = ctx.indexOf(cur); location.replace('#'+ctx[(k+d+ctx.length)%ctx.length].id.toLowerCase()); }
document.getElementById('lbx').onclick = () => { location.hash = lastView; };
document.getElementById('lbp').onclick = () => step(-1);
document.getElementById('lbn').onclick = () => step(1);
addEventListener('keydown', e => { if(!cur) return; if(e.key==='Escape') location.hash = lastView; if(e.key==='ArrowRight') step(1); if(e.key==='ArrowLeft') step(-1); });


document.addEventListener('click', e => {
const r = e.target.closest('[data-id]'); if(r){ location.hash = r.dataset.id.toLowerCase(); return; }
const f = e.target.closest('[data-f]');
if(f){ filt = f.dataset.f; document.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-pressed', b===f)); justify(document.getElementById('wall'), filt==='All'?items:items.filter(i=>i.cat===filt), innerWidth<700?100:200); }
});
const peek = document.getElementById('peek');
addEventListener('pointermove', e => {
const t = e.target.closest ? e.target : null;
slow = !!(t && t.closest('.hero .ob'));
const row = t && t.closest('.row');
if(row){ const src = T(byId[row.dataset.lead]); if(!peek.src.endsWith(src)) peek.src = src; peek.style.left = e.clientX+'px'; peek.style.top = e.clientY+'px'; peek.classList.add('on'); }
else peek.classList.remove('on');
});


let lastView = '';
function route(){
let h = (location.hash||'#machines').slice(1).toLowerCase();
if(h==='stories'||h.startsWith('story-')){ h = h==='stories' ? 'topics' : 'topic-'+h.slice(6); history.replaceState(null,'','#'+h); }
if(/^cr-\d{3}$/.test(h)){ if(!lastView){ renderHome(); lastView='machines'; heroOn=true; document.body.classList.add('home'); } openRec(h.toUpperCase()); return; }
const wasOpen = !!cur; closeRec(); if(h!=='machines' && h!=='') kcur.classList.remove('on');
const v = h.startsWith('topic-') || ['topics','archive','about'].includes(h) ? h : h==='colophon' ? 'about' : 'machines';
if(v !== lastView){
  walls = []; heroOn = v==='machines'; document.body.classList.toggle('home', v==='machines');
  const fn = {machines:renderHome, topics:renderStories, archive:renderArchive, about:renderAbout}[v];
  if(fn) fn(); else renderStory(v.slice(6));
  if(!wasOpen) scrollTo({top:0, behavior:'auto'});
}
document.querySelectorAll('header nav a').forEach(a=>{ const on = a.dataset.v===(v.startsWith('topic-')?'topics':v); on ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'); });
lastView = v;
}
let rw = innerWidth;
let rh = innerHeight;
addEventListener('resize', () => { if((Math.abs(innerWidth-rw)>60 || Math.abs(innerHeight-rh)>120) && lastView==='machines'){ rw = innerWidth; rh = innerHeight; buildBelt(); } });
addEventListener('hashchange', route);
route();
})();
