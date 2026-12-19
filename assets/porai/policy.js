(function(){
  const buttons = document.querySelectorAll('[data-lang]');
  const sections = document.querySelectorAll('[data-language]');
  const links = document.querySelectorAll('a[data-policy-link]');
  const params = new URLSearchParams(location.search);
  let initial = params.get('lang');
  if (!['bn','en'].includes(initial)) { try { initial = localStorage.getItem('porai-lang'); } catch (_) {} }
  if (!['bn','en'].includes(initial)) initial='bn';
  function setLang(lang){
    if(!['bn','en'].includes(lang))lang='bn';
    document.documentElement.lang=lang;
    sections.forEach(el=>el.hidden=el.dataset.language!==lang);
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
    links.forEach(a=>{const u=new URL(a.href);u.searchParams.set('lang',lang);a.href=u.pathname+u.search+u.hash});
    document.title=document.querySelector('h1[data-language="'+lang+'"]').textContent+' | Porai · NextFlow Apps';
    try{localStorage.setItem('porai-lang',lang)}catch(_){}
    try{const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u)}catch(_){}
  }
  buttons.forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.lang)));
  setLang(initial);
})();
