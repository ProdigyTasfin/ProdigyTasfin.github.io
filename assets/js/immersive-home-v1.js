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
 const tabs=qa('[data-story-index]'),img=q('[data-art-image]'),title=q('[data-art-title]'),caption=q('[data-art-caption]');
 if(img&&tabs.length){function select(i){const tab=tabs[i];if(!tab)return;img.src=tab.dataset.src;img.alt=tab.dataset.alt;title.textContent=tab.dataset.title;caption.textContent=tab.dataset.caption;tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))}tabs.forEach((b,i)=>b.addEventListener('click',()=>select(i)));q('.art-controls').addEventListener('keydown',e=>{const i=tabs.indexOf(document.activeElement);if(i<0)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const next=(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;select(next);tabs[next].focus()}})}
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const track=q('[data-gallery]'),controls=q('[data-gallery-controls]');
 if(track&&controls){const cards=qa('figure',track),prev=q('[data-gallery-prev]',controls),next=q('[data-gallery-next]',controls),count=q('[data-gallery-counter]');function update(){const pos=track.getBoundingClientRect().left;const i=cards.reduce((best,card,j)=>Math.abs(card.getBoundingClientRect().left-pos)<Math.abs(cards[best].getBoundingClientRect().left-pos)?j:best,0);prev.disabled=track.scrollLeft<3;next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-3;const visible=cards.filter(c=>{const rect=c.getBoundingClientRect();return rect.left>=pos-3 && rect.right<=pos+track.clientWidth+3});const last=cards.indexOf(visible.at(-1));count.textContent='Poster'+(last>i?'s ':' ')+(i+1)+(last>i?'–'+(last+1):'')+' of '+cards.length}function move(n){const step=cards[1].getBoundingClientRect().left-cards[0].getBoundingClientRect().left;track.scrollBy({left:n*step,behavior:reduce.matches?'auto':'smooth'})}prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));track.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);track.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}else if(e.key==='Home'||e.key==='End'){e.preventDefault();track.scrollTo({left:e.key==='Home'?0:track.scrollWidth,behavior:reduce.matches?'auto':'smooth'})}});controls.hidden=false;update()}
 const reports=qa('[data-report]'), metrics=qa('[data-metric]');
 function selectCountry(grid, button) {
   qa('.planet',grid).forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
   q('[data-detail-flag]').src=q('img',button).src;
   q('[data-detail-country]').textContent=button.dataset.name;
   q('[data-detail-value]').textContent=q('[data-planet-value]',button).textContent;
   q('[data-detail-metric]').textContent=grid.dataset.description;
   q('[data-summary-line]').textContent=button.dataset.summary;
 }
 reports.forEach(grid=>{
   qa('.planet',grid).forEach(button=>button.addEventListener('click',()=>selectCountry(grid,button)));
 });
 metrics.forEach(tab=>tab.addEventListener('click',()=>{
   const current=q('[data-detail-country]').textContent;
   const active=reports.find(grid=>grid.dataset.report===tab.dataset.metric);
   if(!active)return;
   reports.forEach(grid=>grid.hidden=grid!==active);
   metrics.forEach(other=>other.setAttribute('aria-pressed',String(other===tab)));
   const buttons=qa('.planet',active);
   const same=buttons.find(item=>item.dataset.name===current);
   selectCountry(active,same||buttons[0]);
 }));
 qa('[data-year]').forEach(x=>x.textContent=String(new Date().getFullYear()));
})();
