const VERSION='santani-ppn-v6',base=self.registration.scope;
const list=['index.html','jakarta.woff2','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','ocr/tesseract.min.js','ocr/worker.min.js','ocr/tesseract-core-lstm.wasm.js','ocr/eng.traineddata.gz'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
const cache=await caches.open(VERSION);
await cache.addAll(list.map(f=>new Request(new URL(f,base),{cache:'reload'})));
await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
for(const k of await caches.keys())if(k.startsWith('santani-ppn-')&&k!==VERSION)await caches.delete(k);
await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
const req=event.request;if(req.method!=='GET'||!req.url.startsWith(base))return;
const path=req.url.slice(base.length).split('?')[0]||'index.html';
if(!list.includes(path))return;
event.respondWith((async()=>{
const cache=await caches.open(VERSION),key=new URL(path,base).href;
const hit=await cache.match(key);if(hit)return hit;
const res=await fetch(req);if(res.ok)await cache.put(key,res.clone());return res
})())
});
self.addEventListener('message',event=>{
if(event.data==='STATUS')event.waitUntil((async()=>{
const cache=await caches.open(VERSION);
const ok=(await Promise.all(list.map(f=>cache.match(new URL(f,base).href)))).every(Boolean);
event.ports[0].postMessage(ok)
})())
});