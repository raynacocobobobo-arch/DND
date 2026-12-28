/* Check the deployed build without clearing the app's localStorage or reinstalling. */
(() => {
  const current = document.querySelector('meta[name="pilgrim-build"]')?.content || '';
  const base = new URL('/DND/ink-preview/', location.origin);
  let lastCheck = 0, inFlight = null, found = '', dismissed = '';
  let notice;
  function reload(build) {
    const target = new URL(base);
    // Keep the installed-app entry and the current route. A unique query bypasses
    // old HTML caches; the same origin retains all tasks and scene settings.
    target.search = location.search;
    target.searchParams.set('v', build + '-' + Date.now());
    target.searchParams.delete('pilgrim-check');
    target.hash = location.hash;
    location.replace(target.href);
  }
  function showNotice(build) {
    if (build === dismissed) return;
    if (!notice) {
      notice = document.createElement('aside');
      notice.className = 'pilgrim-update-notice';
      notice.setAttribute('role','status');
      const title = document.createElement('span'); title.textContent = '有新版本';
      const open = document.createElement('button'); open.type='button'; open.textContent='更新'; open.setAttribute('data-update-now','');
      open.addEventListener('click', () => { if (found && confirm('更新 PILGRIM？已保存的待办不会改变。')) reload(found); });
      const close = document.createElement('button'); close.type='button'; close.textContent='×'; close.setAttribute('aria-label','稍后更新');
      close.addEventListener('click', () => { dismissed=found; notice.hidden=true; });
      notice.append(title,open,close);
      document.body.appendChild(notice);
    }
    notice.hidden=false;
  }
  async function fetchBuild(force=false) {
    if (inFlight) return inFlight;
    if (!force && Date.now()-lastCheck<30000) return null;
    lastCheck=Date.now();
    inFlight=(async()=>{
      const url=new URL('index.html',base);
      url.searchParams.set('pilgrim-check',String(Date.now()));
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),10000);
      try {
        const r=await fetch(url.href,{cache:'no-store',signal:controller.signal,credentials:'same-origin'});
        if(!r.ok)throw Error('update check failed');
        const html=await r.text();
        const remote=new DOMParser().parseFromString(html,'text/html').querySelector('meta[name="pilgrim-build"]')?.content;
        if(!remote)throw Error('missing build');
        return remote;
      } finally {clearTimeout(timer);}
    })();
    try{return await inFlight;}finally{inFlight=null;}
  }
  async function check(manual=false) {
    try {
      const build=await fetchBuild(manual);
      if(!build)return;
      if(build!==current){
        found=build;
        if(manual){if(confirm('发现新版本，立即更新？已保存的待办不会改变。'))reload(build);else showNotice(build);}
        else showNotice(build);
      } else if(manual){
        if(confirm('当前已是最新版。是否重新载入？'))reload(current);
      }
    } catch {if(manual)alert('暂时无法检查更新，请检查网络后重试。');}
  }
  window.PilgrimUpdate={manual:()=>check(true)};
  const foreground=()=>{if(!document.hidden)void check();};
  document.addEventListener('visibilitychange',foreground);
  window.addEventListener('pageshow',foreground);
  window.addEventListener('focus',foreground);
  setTimeout(foreground,2000);
  // If kept open all day, still discover newly published versions.
  setInterval(foreground,120000);
})();
