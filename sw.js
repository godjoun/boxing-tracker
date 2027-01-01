'use strict';
const prefix='punch-era-boxing-tracker-';
const name=prefix+'friends-a717ced7d712';
const scope=self.registration.scope, home=new URL('index.html',scope).href;
const urls=["icon-180.png","icon-192.png","icon-512.png","index.html","manifest.webmanifest","ring0.woff","ring1.woff","icon.svg","corner.svg","styles-f71f98185518.css","friends-1a8aadfb0128.js","heavy-bag-9cbf319f731a.webp","gym-4e920b7b84e0.webp","touch-gloves-a10216ca0d87.webp","duo-7d6853b8dae8.webp","team-79e4e7b58a39.webp","record-header-e38ac0cf3fe8.webp"].map(path=>new URL(path,scope).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(name);
  await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));
  const html=await (await cache.match(home)).text();
  if(!html.includes('./friends-1a8aadfb0128.js')||!html.includes('./styles-f71f98185518.css'))throw Error('Outdated release');
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const old of await caches.keys())if(old.startsWith(prefix)&&old!==name)await caches.delete(old);
  await self.clients.claim();
})()));
self.addEventListener('message',e=>{
 if(e.data==='punch-era:version'&&e.source?.url?.startsWith(scope)){
   e.source.postMessage({type:'punch-era:version',script:'./friends-1a8aadfb0128.js'});
 }
});
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||req.headers.has('Range')||!req.url.startsWith(scope))return;
 const url=new URL(req.url);
 if(req.mode==='navigate'){url.search='';url.hash=''}
 const target=url.href===scope?home:url.href;
 if(!urls.includes(target))return;
 e.respondWith((async()=>{
   const cached=await (await caches.open(name)).match(target);
   return cached||fetch(req);
 })());
});
