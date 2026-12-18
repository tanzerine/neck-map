/* Caches the whole app on first visit so it opens with no internet. Bump VERSION when any file changes. */
const VERSION='neck-map-v1';
const FILES=[
  './',
  './index.html',
  './fonts.css',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  "./fonts/BricolageGrotesque-7a985c.woff2",
  "./fonts/Inter-85f3b6.woff2",
  "./fonts/InterTight-6c70c7.woff2",
  "./fonts/JetBrainsMono-1cd702.woff2",
  "./fonts/Kalam-1ea9a8.woff2",
];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);if(url.origin!==location.origin)return;
  /* The page itself: try the network for updates, fall back to the cached copy when offline. Everything else: cache first. */
  if(req.mode==='navigate'){
    e.respondWith(fetch(req).then(r=>{const c=r.clone();caches.open(VERSION).then(x=>x.put('./',c));return r;}).catch(()=>caches.match('./',{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(r=>r||fetch(req).then(n=>{if(n.ok){const c=n.clone();caches.open(VERSION).then(x=>x.put(req,c));}return n;})));
});
