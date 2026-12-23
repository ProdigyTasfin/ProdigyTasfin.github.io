
(() => {
 const track=document.querySelector('[data-recap-track]'),actions=document.querySelector('[data-recap-actions]');
 if(!track||!actions) return;
 const cards=[...track.querySelectorAll('.recap-card')],prev=actions.querySelector('[data-recap-prev]'),next=actions.querySelector('[data-recap-next]'),counter=document.querySelector('[data-recap-counter]');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 function update(){let first=cards.reduce((best,c,i)=>Math.abs(c.getBoundingClientRect().left-track.getBoundingClientRect().left)<Math.abs(cards[best].getBoundingClientRect().left-track.getBoundingClientRect().left)?i:best,0);prev.disabled=track.scrollLeft<3;next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-3;counter.textContent='Postcard '+(first+1)+' of '+cards.length;}
 function move(direction){const step=cards.length>1?cards[1].getBoundingClientRect().left-cards[0].getBoundingClientRect().left:track.clientWidth;track.scrollBy({left:direction*step,behavior:reduce.matches?'auto':'smooth'});}
 prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));track.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);track.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}if(e.key==='Home'||e.key==='End'){e.preventDefault();track.scrollTo({left:e.key==='Home'?0:track.scrollWidth,behavior:reduce.matches?'auto':'smooth'})}});actions.hidden=false;update();
})();
