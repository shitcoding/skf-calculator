const prefix = 'skf-calculator-';
const cacheName = prefix + 'v2';
const root = self.registration.scope;
const files = ['./','./app.webmanifest','./icon-192.png','./icon-512.png'].map(file=>new URL(file,root).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for(const name of await caches.keys()){
      if(name.startsWith(prefix) && name!==cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if(request.method!=='GET') return;
  const url = new URL(request.url);
  url.search='';
  url.hash='';
  const key = url.href===root+'index.html' ? root : url.href;
  if(!files.includes(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(key) || fetch(request);
  })());
});
