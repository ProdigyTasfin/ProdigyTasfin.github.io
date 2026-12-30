(() => {
 'use strict';
 const q=(selector,el=document)=>el.querySelector(selector), qa=(selector,el=document)=>Array.from(el.querySelectorAll(selector));
 const nav=q('#navigation'), menu=q('.menu-button');
 if(nav&&menu){menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('is-open',open)});nav.addEventListener('click',e=>{if(e.target.closest('a')){menu.setAttribute('aria-expanded','false');nav.classList.remove('is-open')}});document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu.setAttribute('aria-expanded','false');nav.classList.remove('is-open')}})}
 const scheme=matchMedia('(prefers-color-scheme: dark)');
 const radios=qa('input[name="theme"]');
 let theme='system';try{theme=localStorage.getItem('nextflow-theme')||'system'}catch(_){}
 function apply(){document.documentElement.dataset.theme=theme==='dark'||(theme==='system'&&scheme.matches)?'dark':'light';radios.forEach(r=>r.checked=r.value===theme)}
 radios.forEach(r=>r.addEventListener('change',()=>{theme=r.value;try{localStorage.setItem('nextflow-theme',theme)}catch(_){}apply()}));scheme.addEventListener('change',apply);apply();
 const tabs=qa('[data-story-index]'),img=q('[data-art-image]'),title=q('[data-art-title]'),caption=q('[data-art-caption]'),counter=q('[data-art-counter]');
 if(img&&tabs.length){function select(i){const tab=tabs[i];if(!tab)return;img.src=tab.dataset.src;img.alt=tab.dataset.alt;title.textContent=tab.dataset.title;caption.textContent=tab.dataset.caption;counter.textContent=String(i+1).padStart(2,'0')+' / '+String(tabs.length).padStart(2,'0');tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))}tabs.forEach((b,i)=>b.addEventListener('click',()=>select(i)));q('.art-controls').addEventListener('keydown',e=>{const i=tabs.indexOf(document.activeElement);if(i<0)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const next=(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;select(next);tabs[next].focus()}})}
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const track=q('[data-gallery]'),controls=q('[data-gallery-controls]');
 if(track&&controls){const cards=qa('figure',track),prev=q('[data-gallery-prev]',controls),next=q('[data-gallery-next]',controls),count=q('[data-gallery-counter]');function update(){const pos=track.getBoundingClientRect().left;const i=cards.reduce((best,card,j)=>Math.abs(card.getBoundingClientRect().left-pos)<Math.abs(cards[best].getBoundingClientRect().left-pos)?j:best,0);prev.disabled=track.scrollLeft<3;next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-3;count.textContent='Postcard '+(i+1)+' of '+cards.length}function move(n){const step=cards[1].getBoundingClientRect().left-cards[0].getBoundingClientRect().left;track.scrollBy({left:n*step,behavior:reduce.matches?'auto':'smooth'})}prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));track.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);track.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}else if(e.key==='Home'||e.key==='End'){e.preventDefault();track.scrollTo({left:e.key==='Home'?0:track.scrollWidth,behavior:reduce.matches?'auto':'smooth'})}});controls.hidden=false;update()}
 const planets=qa('[data-region]'),metrics=qa('[data-metric]');let selected=planets[0],metric='visits';
 const pct=n=>Number(n).toFixed(2)+'%';
 if(planets.length){function render(){planets.forEach(b=>{const n=Number(b.dataset[metric]);b.style.setProperty('--planet-size',Math.max(70,Math.round(60+14*Math.sqrt(n)))+'px');q('[data-planet-value]',b).textContent=pct(n);b.setAttribute('aria-pressed',String(b===selected));b.setAttribute('aria-label',b.dataset.name+' '+pct(n)+' '+(metric==='visits'?'visit share':'download share'))});metrics.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.metric===metric)));q('[data-detail-country]').textContent=selected.dataset.name;const detailFlag=q('[data-detail-flag]'),selectedFlag=q('img.home-planet-flag',selected);
 if(detailFlag){
   const src=selectedFlag?.getAttribute('src');
   // Reuse exactly the artwork from the selected country, never a stale flag.
   if(src){
     if(detailFlag.getAttribute('src')!==src)detailFlag.setAttribute('src',src);
     detailFlag.hidden=false;
   }else{
     detailFlag.hidden=true;
     detailFlag.removeAttribute('src');
   }
 }q('[data-detail-value]').textContent=pct(selected.dataset[metric]);q('[data-detail-metric]').textContent=metric==='visits'?'of reported website visits in this snapshot.':'of reported website download activity in this snapshot.';q('[data-detail-visits]').textContent=pct(selected.dataset.visits);q('[data-detail-downloads]').textContent=pct(selected.dataset.downloads)}planets.forEach(b=>b.addEventListener('click',()=>{selected=b;render()}));metrics.forEach(b=>b.addEventListener('click',()=>{metric=b.dataset.metric;render()}));render()}
 qa('[data-year]').forEach(x=>x.textContent=String(new Date().getFullYear()));
})();
