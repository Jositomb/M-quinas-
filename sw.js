/* Offline shell, local data is kept separately in browser storage. */
const prefix='mi-mantenimiento-'+new URL(self.registration.scope).pathname+'-';
const cacheName=prefix+'v4';
const base=new URL(self.registration.scope);
const assets=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'].map(x=>new URL(x,base).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(assets)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const req=event.request,u=new URL(req.url);
  if(req.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;
  if(req.mode==='navigate'){
    event.respondWith(fetch(req).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(cacheName).then(c=>c.put(assets[1],copy)))}return response}).catch(async()=>await caches.match(assets[1])||await caches.match(assets[0])||Response.error()));return;
  }
  if(assets.includes(u.href))event.respondWith(fetch(req).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(cacheName).then(c=>c.put(req,copy)))}return response}).catch(async()=>await caches.match(req)||Response.error()));
});
