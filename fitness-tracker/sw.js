const CACHE='fitness-tracker-v5.56.11-food-one-screen';
const ASSETS=["./art/banner-crisp.webp?v=5.56.11","./art/exercise-zen-v5567.webp","./v549-food-cards.css?v=5.56.11","./art/food-soda-v552.svg","./art/food-kbbq-v549.webp","./art/food-usbbq-v549.webp","./art/food-skewer-v549.webp","./art/food-curry-v549.webp","./art/food-burger-v549.webp","./art/food-pizzameal-v549.webp","./art/food-hotpot-v549.webp","./art/food-friedchicken-v549.webp","./art/food-action-v5485.webp?v=5.48.5","./art/title-food-v5486.webp?v=5.48.6","./art/title-overview-v5321.webp","./art/title-followalong-v5321.webp","./art/title-calendar-v5321.webp","./art/title-history-v5321.webp","./art/title-settings-v5321.webp","./v520-comic-sections.css?v=5.20.3","./","./index.html","./app.css?v=5.13.3","./v519-one-screen.css?v=5.31.3","./manifest.webmanifest?v=5.23.0","./icon-180.png?v=5.23.0","./icon-192.png?v=5.23.0","./icon-512.png?v=5.23.0","./art/banner-crisp.webp?v=5.18.0","./art/paper-exact.webp?v=5.18.0","./art/nav-crisp.webp?v=5.18.0","./art/exercise-steps.webp?v=5.18.0","./art/exercise-situps-fixed.webp?v=5.18.0","./art/exercise-wall-sit.webp?v=5.18.0","./art/exercise-elliptical.webp?v=5.18.0","./art/exercise-bike.webp?v=5.18.0","./art/exercise-running.webp?v=5.18.0","./art/exercise-lat.webp?v=5.47.30","./art/exercise-diet-v5547.webp","./art/exercise-row-fixed.webp?v=5.18.0","./art/exercise-fly.webp?v=5.18.0","./art/exercise-dumbbell.webp?v=5.18.0","./art/exercise-back.webp?v=5.18.0","./art/exercise-swim.webp?v=5.18.0","./v521-scene-heroes.css?v=5.21.0","./art/calendar-hero.webp?v=5.21.0","./art/history-hero.webp?v=5.21.0","./art/settings-hero.webp?v=5.21.0","./v522-action-banners.css?v=5.22.0","./art/calendar-action-v522.webp?v=5.22.0","./art/history-action-flipped-v522.webp?v=5.22.0","./art/settings-action-v522.webp?v=5.22.0","./v524-matched-titles.css?v=5.24.0","./art/calendar-title-v524.svg?v=5.24.0","./art/history-title-v524.svg?v=5.24.0","./art/settings-title-v524.svg?v=5.24.0","./v526-clean-follow.css?v=5.27.1","./v528-unified-titles.css?v=5.28.0","./v530-nav-composite.css?v=5.35.26","./art/nav-buttons-v5320.webp","./art/title-overview-v528.webp?v=5.28.0","./art/title-followalong-v528.webp?v=5.28.0","./art/title-calendar-v528.webp?v=5.28.0","./art/title-history-v528.webp?v=5.28.0","./art/title-settings-v528.webp?v=5.28.0","./v543-ritual-timer.css?v=5.43.0","./art/follow-poster-crunch-v537.webp?v=5.37.0","./v538-eating-window.css?v=5.38.0","./v539-eating-phase.css?v=5.39.0","./v541-weekly-progress-fix.css?v=5.41.0","./v547-wall-plank.css?v=5.47.0","./v546-doubletap.css?v=5.46.0","./app.js?v=5.56.11","./art/follow-hero-v526.webp?v=5.26.0","./art/follow-title-v527.webp?v=5.27.1","./art/follow-title-v526.webp?v=5.26.0","./art/nav-five-v526.webp?v=5.26.0","./art/follow-poster-v543.webp?v=5.43.0","./art/nav-active-overview-v526.webp?v=5.26.1","./art/nav-active-followalong-v526.webp?v=5.26.1","./art/nav-active-calendar-v526.webp?v=5.26.1","./art/nav-active-history-v526.webp?v=5.26.1","./art/nav-active-settings-v526.webp?v=5.26.1"];
function validFitnessAsset(req,res){
 const path=new URL(req.url).pathname;
 const type=(res.headers.get('content-type')||'').toLowerCase();
 if(/\.(webp|png|jpe?g|svg|gif|avif)$/i.test(path))return type.startsWith('image/');
 if(/\.css$/i.test(path))return type.includes('text/css');
 if(/\.js$/i.test(path))return /javascript|ecmascript/.test(type);
 if(/\.html$/i.test(path))return type.includes('text/html');
 return true;
}
self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(CACHE);
    // A missing decorative or legacy asset must not prevent an entire release.
    const core=["./index.html","./app.js?v=5.56.11","./app.css?v=5.13.3","./v519-one-screen.css?v=5.31.3","./v520-comic-sections.css?v=5.20.3","./v521-scene-heroes.css?v=5.21.0","./v522-action-banners.css?v=5.22.0","./v524-matched-titles.css?v=5.24.0","./v526-clean-follow.css?v=5.27.1","./v528-unified-titles.css?v=5.28.0","./v530-nav-composite.css?v=5.35.26","./v543-ritual-timer.css?v=5.43.0","./v547-wall-plank.css?v=5.47.0","./v538-eating-window.css?v=5.38.0","./v539-eating-phase.css?v=5.39.0","./v541-weekly-progress-fix.css?v=5.41.0","./v546-doubletap.css?v=5.46.0","./v549-food-cards.css?v=5.56.11","./art/exercise-zen-v5567.webp","./art/banner-crisp.webp?v=5.56.11"];
    await Promise.all(core.map(async path=>{
      const request=new Request(new URL(path,self.registration.scope),{cache:'reload'});
      const response=await fetch(request);
      if(!response.ok||!validFitnessAsset(request,response))throw new Error('Invalid core asset: '+path);
      await c.put(request,response);
    }));
    await Promise.allSettled(ASSETS.filter(url=>!core.includes(url)).map(url=>c.add(new Request(new URL(url,self.registration.scope),{cache:'reload'}))));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    const names=await caches.keys();
    await Promise.all(names.filter(k=>k.startsWith('fitness-tracker-')&&k!==CACHE).map(k=>caches.delete(k)));
    await caches.delete('fitness-video-v526-offline');
    if(names.includes('fitness-follow-user-v536')){
      const imports=await caches.open('fitness-follow-user-v536');
      await imports.delete('./media/1.mp4');
    }
    await self.clients.claim();
    const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    clients.forEach(c=>c.postMessage({type:'FITNESS_RELEASE_READY',version:CACHE}));
  })());
});
self.addEventListener('message',e=>{
  if(e.data?.type==='FITNESS_GET_RELEASE')e.source?.postMessage({type:'FITNESS_RELEASE_READY',version:CACHE});
});
// Keep a complete release shell together. Network update checks run independently.
function isNewerFitnessRelease(candidate,current){
 const parse=s=>String(s||'').match(/^fitness-tracker-v(\d+)\.(\d+)\.(\d+)(?:-|$)/)?.slice(1).map(Number);
 const a=parse(candidate),b=parse(current);if(!a||!b)return false;
 for(let i=0;i<3;i++){if(a[i]!==b[i])return a[i]>b[i]}
 return false;
}
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 if(/\/media\/[123]\.mp4(?:\?|$)/.test(req.url))return;
 const url=new URL(req.url),scope=new URL(self.registration.scope);
 const shell=url.pathname===scope.pathname||url.pathname===scope.pathname+'index.html';
 if(req.mode==='navigate'&&shell){
  e.respondWith((async()=>{
   const cache=await caches.open(CACHE),saved=await cache.match('./index.html');
   const newer=isNewerFitnessRelease('fitness-tracker-v'+url.searchParams.get('v'),CACHE);
   if(saved&&!newer)return saved;
   try{const fresh=await fetch(req,{cache:'no-store'});if(fresh.ok)return fresh;if(saved)return saved;return fresh}catch(err){if(saved)return saved;throw err}
  })());
  return;
 }
 if(req.mode==='navigate')return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE),saved=await cache.match(req);
  if(saved&&validFitnessAsset(req,saved))return saved;
  if(saved)await cache.delete(req).catch(()=>{});
  const fresh=await fetch(req,{cache:'reload'});
  if(fresh.ok&&validFitnessAsset(req,fresh))await cache.put(req,fresh.clone()).catch(()=>{});
  return fresh;
 })());
});
