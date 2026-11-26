export function sharedContent(path) {
  const track=/^\/hushflow\/track\/([A-Za-z0-9_-]{11})$/.exec(path);
  const playlist=/^\/hushflow\/playlist\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/.exec(path);
  return track?{kind:'track',id:track[1]}:playlist?{kind:'playlist',id:playlist[1]}:null;
}
export function storeLink(content) {
  return 'https://play.google.com/store/apps/details?id=com.tasfin.hushflow&referrer='+encodeURIComponent('hf_'+content.kind+'='+content.id);
}
if(typeof document!=='undefined') {
  const content=sharedContent(new URL(location.href).searchParams.get('path')||'');
  const title=document.querySelector('h1'),message=document.querySelector('#message');
  if(content) {
    const store=storeLink(content),canonical='https://nextflow-apps.com/hushflow/'+content.kind+'/'+content.id;
    title.textContent=content.kind==='track'?'A track, shared with you.':'A playlist, shared with you.';
    message.textContent='Shared-link playback requires a compatible HushFlow app version. You can also listen at the original source while this feature is rolling out.';
    const open=document.querySelector('#open');open.hidden=false;
    open.href=canonical.replace('https://','intent://')+'#Intent;scheme=https;package=com.tasfin.hushflow;S.browser_fallback_url='+encodeURIComponent(store)+';end';
    const install=document.querySelector('#install');install.hidden=false;install.href=store;
    if(content.kind==='track') {
      const image=document.querySelector('img');image.addEventListener('error',()=>{image.hidden=true;});image.hidden=false;image.src='https://i.ytimg.com/vi/'+content.id+'/hqdefault.jpg';
      const source=document.querySelector('#source');source.hidden=false;source.href='https://www.youtube.com/watch?v='+content.id;
    }
  } else {title.textContent='This shared link is unavailable.';message.textContent='Ask the sender for a new HushFlow sharing link.';}
}
