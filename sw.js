'use strict';
const PREFIX='punch-era-boxing-tracker-';
const CACHE=PREFIX+'ec646dd8ea68';
const base=self.registration.scope;
const urls=["cover.jpg", "engine-c3e275389fb9.js", "grid.webp", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "manifest.webmanifest", "naru-bold.woff", "naru.woff", "night.webp", "phone.png", "ring-italic.woff", "ring.woff", "screen-58cec7a95a79.css", "trainer-151c8100625e.js"].map(path=>new URL(path,base).href);
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))));
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const name of await caches.keys()) if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||req.headers.has('Range'))return;
 const u=new URL(req.url);
 if(req.mode==='navigate')u.search='';
 const url=u.href===base?new URL('index.html',base).href:u.href;
 if(!urls.includes(url))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const hit=await cache.match(url);
  return hit||fetch(req);
 })());
});
