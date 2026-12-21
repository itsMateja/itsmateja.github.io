const VERSION='dayline-2026-12-21-b',files=['./','index.html','planner.js','day.js','day.css','manifest.webmanifest','sunrise.webp','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',ev=>ev.waitUntil(caches.open(VERSION).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',ev=>ev.waitUntil(caches.keys().then(all=>Promise.all(all.filter(k=>k.startsWith('dayline-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',ev=>{
  if(ev.request.method!=='GET'||!ev.request.url.startsWith(self.registration.scope))return;
  ev.respondWith(caches.match(ev.request,{ignoreSearch:true}).then(hit=>hit||fetch(ev.request)))
});
