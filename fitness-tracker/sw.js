// V5.64.16 release: fourth ritual film, pull-up introduction.
const CACHE='fitness-tracker-v5.64.16-ritual-pullup';
const CORE=["./art/exercise-gym.webp?v=5.64.7","./v558-stat-details.css?v=5.64.6","./v557-gym-food.css?v=5.64.15","./art/food-noodles-v557.webp","./art/food-highmeal-v557.webp","./index.html","./app.js?v=5.64.16","./app.css?v=5.13.3","./v519-one-screen.css?v=5.31.3","./v520-comic-sections.css?v=5.20.3","./v521-scene-heroes.css?v=5.21.0","./v522-action-banners.css?v=5.22.0","./v524-matched-titles.css?v=5.24.0","./v526-clean-follow.css?v=5.27.1","./v528-unified-titles.css?v=5.28.0","./v530-nav-composite.css?v=5.56.17","./v543-ritual-timer.css?v=5.64.16","./v547-wall-plank.css?v=5.47.0","./v538-eating-window.css?v=5.38.0","./v539-eating-phase.css?v=5.39.0","./v541-weekly-progress-fix.css?v=5.41.0","./v546-doubletap.css?v=5.46.0","./v549-food-cards.css?v=5.56.13","./art/exercise-zen-v5567.webp","./art/banner-crisp.webp?v=5.56.11","./art/follow-hero-v526.webp?v=5.26.0","./art/food-action-v5485.webp?v=5.48.5","./art/calendar-action-v522.webp?v=5.22.0","./art/training-underwater-v5644.webp?v=5.64.6","./art/title-training-v5646.webp?v=5.64.6","./art/history-action-flipped-v522.webp?v=5.22.0","./art/settings-action-v522.webp?v=5.22.0","./art/title-followalong-v5321.webp","./art/title-food-v5486.webp?v=5.48.6","./art/title-calendar-v5321.webp","./art/title-history-v5321.webp","./art/title-settings-v5321.webp"];
const HERO_ASSETS=["./art/banner-crisp.webp?v=5.56.11","./art/follow-hero-v526.webp?v=5.26.0","./art/food-action-v5485.webp?v=5.48.5","./art/calendar-action-v522.webp?v=5.22.0","./art/training-underwater-v5644.webp?v=5.64.6","./art/title-training-v5646.webp?v=5.64.6","./art/history-action-flipped-v522.webp?v=5.22.0","./art/settings-action-v522.webp?v=5.22.0","./art/title-followalong-v5321.webp","./art/title-food-v5486.webp?v=5.48.6","./art/title-calendar-v5321.webp","./art/title-history-v5321.webp","./art/title-settings-v5321.webp"];
const ASSETS=["./art/exercise-gym.webp?v=5.64.7","./v558-stat-details.css?v=5.64.6","./v557-gym-food.css?v=5.64.15","./art/food-noodles-v557.webp","./art/food-highmeal-v557.webp","./index.html","./app.js?v=5.64.16","./app.css?v=5.13.3","./v519-one-screen.css?v=5.31.3","./v520-comic-sections.css?v=5.20.3","./v521-scene-heroes.css?v=5.21.0","./v522-action-banners.css?v=5.22.0","./v524-matched-titles.css?v=5.24.0","./v526-clean-follow.css?v=5.27.1","./v528-unified-titles.css?v=5.28.0","./v530-nav-composite.css?v=5.56.17","./v543-ritual-timer.css?v=5.64.16","./v547-wall-plank.css?v=5.47.0","./v538-eating-window.css?v=5.38.0","./v539-eating-phase.css?v=5.39.0","./v541-weekly-progress-fix.css?v=5.41.0","./v546-doubletap.css?v=5.46.0","./v549-food-cards.css?v=5.56.13","./art/exercise-zen-v5567.webp","./art/banner-crisp.webp?v=5.56.11","./art/follow-hero-v526.webp?v=5.26.0","./art/food-action-v5485.webp?v=5.48.5","./art/calendar-action-v522.webp?v=5.22.0","./art/training-underwater-v5644.webp?v=5.64.6","./art/title-training-v5646.webp?v=5.64.6","./art/history-action-flipped-v522.webp?v=5.22.0","./art/settings-action-v522.webp?v=5.22.0","./art/title-followalong-v5321.webp","./art/title-food-v5486.webp?v=5.48.6","./art/title-calendar-v5321.webp","./art/title-history-v5321.webp","./art/title-settings-v5321.webp","./art/food-soda-v552.svg","./art/food-kbbq-v549.webp","./art/food-usbbq-v549.webp","./art/food-skewer-v549.webp","./art/food-curry-v549.webp","./art/food-burger-v549.webp","./art/food-pizzameal-v549.webp","./art/food-hotpot-v549.webp","./art/food-friedchicken-v549.webp","./art/title-overview-v5321.webp","./","./manifest.webmanifest?v=5.23.0","./icon-180.png?v=5.23.0","./icon-192.png?v=5.23.0","./icon-512.png?v=5.23.0","./art/banner-crisp.webp?v=5.18.0","./art/paper-exact.webp?v=5.18.0","./art/nav-crisp.webp?v=5.18.0","./art/exercise-steps.webp?v=5.18.0","./art/exercise-situps-fixed.webp?v=5.18.0","./art/exercise-wall-sit.webp?v=5.18.0","./art/exercise-elliptical.webp?v=5.18.0","./art/exercise-bike.webp?v=5.18.0","./art/exercise-running.webp?v=5.18.0","./art/exercise-lat.webp?v=5.47.30","./art/exercise-diet-v5547.webp","./art/exercise-row-fixed.webp?v=5.18.0","./art/exercise-fly.webp?v=5.18.0","./art/exercise-dumbbell.webp?v=5.18.0","./art/exercise-back.webp?v=5.18.0","./art/exercise-swim.webp?v=5.18.0","./art/calendar-hero.webp?v=5.21.0","./art/history-hero.webp?v=5.21.0","./art/settings-hero.webp?v=5.21.0","./art/calendar-title-v524.svg?v=5.24.0","./art/history-title-v524.svg?v=5.24.0","./art/settings-title-v524.svg?v=5.24.0","./art/nav-buttons-v5320.webp","./art/title-overview-v528.webp?v=5.28.0","./art/title-followalong-v528.webp?v=5.28.0","./art/title-calendar-v528.webp?v=5.28.0","./art/title-history-v528.webp?v=5.28.0","./art/title-settings-v528.webp?v=5.28.0","./art/follow-poster-crunch-v537.webp?v=5.37.0","./art/follow-title-v527.webp?v=5.27.1","./art/follow-title-v526.webp?v=5.26.0","./art/nav-five-v526.webp?v=5.26.0","./art/follow-poster-v543.webp?v=5.43.0","./art/nav-active-overview-v526.webp?v=5.26.1","./art/nav-active-followalong-v526.webp?v=5.26.1","./art/nav-active-calendar-v526.webp?v=5.26.1","./art/nav-active-history-v526.webp?v=5.26.1","./art/nav-active-settings-v526.webp?v=5.26.1"];
function validFitnessAsset(req,res){
 if(!res||!res.ok)return false;
 const path=new URL(req.url).pathname;
 const type=(res.headers.get('content-type')||'').toLowerCase();
 if(/\.(webp|png|jpe?g|svg|gif|avif)$/i.test(path))return type.startsWith('image/');
 if(/\.css$/i.test(path))return type.includes('text/css');
 if(/\.js$/i.test(path))return /javascript|ecmascript/.test(type);
 if(/\.html$/i.test(path))return type.includes('text/html');
 return true;
}
function isImageAsset(req){return /\.(webp|png|jpe?g|svg|gif|avif)$/i.test(new URL(req.url).pathname)}
function isNewerFitnessRelease(candidate,current){
 const parse=s=>String(s||'').match(/^fitness-tracker-v(\d+)\.(\d+)\.(\d+)(?:-|$)/)?.slice(1).map(Number);
 const a=parse(candidate),b=parse(current);if(!a||!b)return false;
 for(let i=0;i<3;i++){if(a[i]!==b[i])return a[i]>b[i]}
 return false;
}
async function olderImage(req){
 if(!isImageAsset(req))return undefined;
 const names=(await caches.keys()).filter(k=>k.startsWith('fitness-tracker-')&&k!==CACHE);
 for(const name of names.reverse()){
  const old=await caches.open(name),saved=await old.match(req);
  if(validFitnessAsset(req,saved))return saved;
 }
}
async function storeVerified(cache,path,allowOldImage=true){
 const req=new Request(new URL(path,self.registration.scope),{cache:'reload'});
 let res;
 try{const fresh=await fetch(req);if(validFitnessAsset(req,fresh))res=fresh}catch(err){}
 if(!res&&allowOldImage)res=await olderImage(req);
 if(!res)throw new Error('Invalid or unavailable release asset: '+path);
 await cache.put(req,res);
}
self.addEventListener('install',e=>{
 e.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  // Never activate a release without all six original banners AND their separate heading layers.
  await Promise.all(CORE.map(path=>storeVerified(cache,path)));
  await Promise.allSettled(ASSETS.filter(path=>!CORE.includes(path)).map(path=>storeVerified(cache,path)));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',e=>{
 e.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  // Verify all required resources before removing ANY previous release cache.
  for(const path of CORE){
   const req=new Request(new URL(path,self.registration.scope));
   if(!validFitnessAsset(req,await cache.match(req)))throw new Error('Incomplete release: '+path);
  }
  const old=(await caches.keys()).filter(k=>k.startsWith('fitness-tracker-')&&k!==CACHE);
  old.sort((a,b)=>isNewerFitnessRelease(a,b)?-1:isNewerFitnessRelease(b,a)?1:0);
  // Retain one preceding app cache as an exact-URL image fallback. Never touch imported video caches.
  await Promise.all(old.slice(1).map(k=>caches.delete(k)));
  await self.clients.claim();
  const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  clients.forEach(c=>c.postMessage({type:'FITNESS_RELEASE_READY',version:CACHE}));
 })());
});
self.addEventListener('message',e=>{
 if(e.data?.type==='FITNESS_GET_RELEASE')e.source?.postMessage({type:'FITNESS_RELEASE_READY',version:CACHE});
});
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 if(/\/media\/[123]\.mp4(?:\?|$)/.test(req.url))return;
 if(/\/media\/(?:freestyle|pullup)-v1\/\d{2}\.bin(?:\?|$)/.test(req.url))return;
 const url=new URL(req.url),scope=new URL(self.registration.scope);
 const shell=url.pathname===scope.pathname||url.pathname===scope.pathname+'index.html';
 if(req.mode==='navigate'&&shell){
  e.respondWith((async()=>{
   const cache=await caches.open(CACHE),saved=await cache.match('./index.html');
   const newer=isNewerFitnessRelease('fitness-tracker-v'+url.searchParams.get('v'),CACHE);
   if(validFitnessAsset(new Request(new URL('./index.html',self.registration.scope)),saved)&&!newer)return saved;
   try{const fresh=await fetch(req,{cache:'no-store'});if(fresh.ok)return fresh;if(saved?.ok)return saved;return fresh}catch(err){if(saved?.ok)return saved;throw err}
  })());
  return;
 }
 if(req.mode==='navigate')return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE),saved=await cache.match(req);
  if(validFitnessAsset(req,saved))return saved;
  if(saved)await cache.delete(req).catch(()=>{});
  let fresh,networkError;
  try{fresh=await fetch(req,{cache:'reload'})}catch(err){networkError=err}
  if(validFitnessAsset(req,fresh)){
   await cache.put(req,fresh.clone()).catch(()=>{});
   return fresh;
  }
  const fallback=await olderImage(req);
  if(fallback){
   await cache.put(req,fallback.clone()).catch(()=>{});
   return fallback;
  }
  if(fresh)return fresh;
  throw networkError||new Error('Asset unavailable');
 })());
});
