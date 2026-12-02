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
addEventListener('wheel', e => { boostT = clampB(boostT + e.deltaY/45); }, {passive:true});
let ty = null;
addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, {passive:true});
addEventListener('touchmove', e => { if(ty===null) return; const y = e.touches[0].clientY; boostT = clampB(boostT - (y-ty)/16); ty = y; }, {passive:true});
addEventListener('keydown', e => { if(lastView!=='machines' || cur) return; if(['ArrowDown','PageDown',' '].includes(e.key)) boostT = clampB(boostT + 3); if(['ArrowUp','PageUp'].includes(e.key)) boostT = clampB(boostT - 3); });
let mphEl = null, mbar = null;
function tick(now){
const dt = Math.min(.05, (now-(tick.t||now))/1000); tick.t = now;
boostT += (1-boostT)*Math.min(1, dt*1.6);
boost += ((slow?.15:boostT) - boost)*Math.min(1, dt*12);
const mph = Math.round(Math.min(240, 50 + Math.abs(boost)*14));
if(mphEl && mph !== tick.m){ tick.m = mph; mphEl.textContent = String(mph).padStart(3,'0'); mbar.style.transform = `scaleX(${mph/240})`; mphEl.closest('.base').style.setProperty('--lean', `${Math.round((mph-64)/176*60)}px`); }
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
view.innerHTML = `<section class="hero" id="hero"><div class="layer"></div><div class="base"><h1 class="sc">Café Racer</h1><div class="emblem" aria-hidden="true"><img src="img/emblem.png" alt=""></div><div class="hud" aria-hidden="true"><b class="sc" id="mph">064</b><span class="u"><span class="sc">kph</span><span class="bar"><i id="mbar"></i></span></span></div></div></section>`;
mphEl = document.getElementById('mph'); mbar = document.getElementById('mbar'); tick.m = -1;
buildBelt();
}
function tocHTML(){
return `<section class="toc" id="toc"><div class="head"><h2 class="sc">Stories</h2></div>
${stories.map(s=>`<a class="row" href="#story-${s.num}" data-lead="${s.lead}"><span class="num sc">${s.num}.</span><h3 class="sc">${esc(s.title)}</h3><span class="k">${s.kind==='feature'?'Feature':'Short'}</span></a>`).join('')}</section>`;
}
let prlx = [];
function parallax(){
if(reduce) return; const vh = innerHeight;
for(const p of prlx){ const b = p.el.getBoundingClientRect(); if(b.bottom<-200||b.top>vh+200) continue; p.el.style.transform = `translate3d(0,${((b.top+b.height/2)-vh/2)*-p.sp}px,0)`; }
}
addEventListener('scroll', () => requestAnimationFrame(parallax), {passive:true});

function renderStories(){
view.innerHTML = tocHTML() + `<footer class="foot"><div class="chk mid" aria-hidden="true"></div></footer>`;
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
<footer class="foot"><div class="chk mid" aria-hidden="true"></div></footer>`;
wall(document.getElementById('wall'), () => filt==='All' ? items : items.filter(i=>i.cat===filt), () => innerWidth<700 ? 100 : 200);
}

function renderStory(n){
const s = story(n); if(!s) return renderStories();
const recs = items.filter(i=>i.story===n && i.id!==s.lead);
const half = Math.ceil(s.secs.length/2);
const body = s.secs.map((x,k)=>(x.h?`<h2 class="sc">${esc(x.h)}</h2>`:'') + `<p class="${k===0?'first':''}">${esc(x.p)}</p>` + (k===half-1 && recs.length ? `<aside class="plate"><div class="chk" aria-hidden="true"></div><div class="jb"></div></aside>` : '')).join('');
const idx = stories.indexOf(s), nx = stories[(idx+1)%5], pv = stories[(idx+4)%5], L = byId[s.lead];
view.innerHTML = `
<section class="open"><div class="a"><p class="big sc" aria-hidden="true">${s.num}.</p></div><div class="seam" aria-hidden="true"></div><div class="b"><h1 class="sc">${esc(s.title)}</h1><span class="k">${s.kind==='feature'?'Feature':'Short read'} · ${s.min} min</span></div></section>
<div class="chk big" aria-hidden="true"></div>
<figure class="lead"><img src="${F(L)}" alt="${esc(L.title)}" data-id="${L.id}"></figure>
<article class="reader"><span class="run sc" aria-hidden="true">${esc(s.title)}</span>${body}</article>
<div class="chk mid" aria-hidden="true" style="margin:40px 22px 0"></div>
<nav class="next" aria-label="More stories"><a class="sc" href="#story-${pv.num}"><small>←</small>${pv.num}. ${esc(pv.title)}</a><a class="sc" href="#story-${nx.num}" style="text-align:right"><small>→</small>${nx.num}. ${esc(nx.title)}</a></nav>`;
const jb = view.querySelector('.jb'); if(jb) wall(jb, () => recs, () => innerWidth<700 ? 90 : 170);
}

function renderColophon(){
view.innerHTML = `<section class="colo"><h1 class="sc">Colophon</h1>
<dl><dt class="sc">Design &amp; writing</dt><dd>Charlie Deng</dd>
<dt class="sc">Type</dt><dd>P22 Underground and Gill Sans.</dd>
<dt class="sc">Images</dt><dd>Historical photographs, motorcycle imagery, posters and archival materials from various sources. All images, logos and trademarks belong to their respective owners.</dd>
<dt class="sc">Context</dt><dd>Core 3: Design Studio, Project 3: Systems. Parsons School of Design, 2026. A student publication for educational purposes.</dd></dl></section>
<footer class="foot"><div class="chk mid" aria-hidden="true"></div></footer>`;
}


const lb = document.getElementById('lb'); let cur = null, ctx = items;
function openRec(id){
const i = byId[id]; if(!i) return; cur = i;
ctx = lastView==='machines' && i.cat==='Machines' ? bikes : (lastView==='archive' && filt!=='All') ? items.filter(x=>x.cat===filt) : lastView.startsWith('story-') ? items.filter(x=>x.story===lastView.slice(6)) : items;
if(!ctx.includes(i)) ctx = items;
document.getElementById('lbc').textContent = `${ctx.indexOf(i)+1} / ${ctx.length}`;
const im = document.getElementById('lbi'); im.src = F(i); im.alt = i.title;
document.getElementById('lbt').innerHTML = `<span>${i.id}</span>${esc(i.title)}`;
const s = i.story && story(i.story);
document.getElementById('lbm').innerHTML = `${esc(i.era)}${s ? ` · <a href="#story-${s.num}">${s.num}. ${esc(s.title)}</a>` : ''}`;
lb.classList.add('on'); document.body.style.overflow = 'hidden'; lb.focus({preventScroll:true});
}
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
const h = (location.hash||'#machines').slice(1).toLowerCase();
if(/^cr-\d{3}$/.test(h)){ if(!lastView){ renderHome(); lastView='machines'; heroOn=true; document.body.classList.add('home'); } openRec(h.toUpperCase()); return; }
const wasOpen = !!cur; closeRec();
const v = h.startsWith('story-') || ['stories','archive','colophon'].includes(h) ? h : 'machines';
if(v !== lastView){
  walls = []; heroOn = v==='machines'; document.body.classList.toggle('home', v==='machines');
  const fn = {machines:renderHome, stories:renderStories, archive:renderArchive, colophon:renderColophon}[v];
  if(fn) fn(); else renderStory(v.slice(6));
  if(!wasOpen) scrollTo({top:0, behavior:'auto'});
}
document.querySelectorAll('header nav a').forEach(a=>{ const on = a.dataset.v===(v.startsWith('story-')?'stories':v); on ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'); });
lastView = v;
}
let rw = innerWidth;
let rh = innerHeight;
addEventListener('resize', () => { if((Math.abs(innerWidth-rw)>60 || Math.abs(innerHeight-rh)>120) && lastView==='machines'){ rw = innerWidth; rh = innerHeight; buildBelt(); } });
addEventListener('hashchange', route);
route();
})();
