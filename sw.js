'use strict';
const prefix='punch-era-boxing-tracker-';
const name=prefix+'friends-8354b8cc31a6';
const scope=self.registration.scope, home=new URL('index.html',scope).href;
const urls=["icon-180.png","icon-192.png","icon-512.png","index.html","manifest.webmanifest","ring0.woff","ring1.woff","icon.svg","corner.svg","styles-c005d782bbd1.css","friends-b61da2734893.js"].map(path=>new URL(path,scope).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(name);
  await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));
  const html=await (await cache.match(home)).text();
  if(!html.includes('./friends-b61da2734893.js')||!html.includes('./styles-c005d782bbd1.css'))throw Error('Outdated release');
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const old of await caches.keys())if(old.startsWith(prefix)&&old!==name)await caches.delete(old);
  await self.clients.claim();
})()));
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
