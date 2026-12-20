'use strict';
const PREFIX='punch-era-boxing-tracker-';
const CACHE=PREFIX+'c00f099d04cc';
const base=self.registration.scope;
const urls=["coach-326fc6196140.js", "cover.jpg", "engine-e9a6dfd76748.js", "grid.webp", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "manifest.webmanifest", "naru-bold.woff", "naru.woff", "night.webp", "phone.png", "ring-italic.woff", "ring.woff", "screen-fbfb6d317736.css", "trainer-d4e5014b9b62.js"].map(path=>new URL(path,base).href);
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));
  const html=await (await cache.match(new URL('index.html',base).href)).text();
  if(!html.includes('./trainer-d4e5014b9b62.js'))throw Error('Stale app shell');
  await self.skipWaiting();
 })());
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
