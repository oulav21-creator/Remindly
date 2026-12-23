const name='r2-preview-1'
const root=new URL('./',self.location.href)
const path=new URL('beta.html',root)
self.oninstall=e=>e.waitUntil(caches.open(name).then(c=>c.addAll(['beta.html','paper.jpg','icon.png','small.png'].map(x=>new Request(new URL(x,root),{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 let u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==path.origin)return
 if(u.pathname===path.pathname){
  e.respondWith(fetch(e.request).then(async r=>{if(r.ok)try{await (await caches.open(name)).put(path.href,r.clone())}catch{};return r}).catch(async()=>await (await caches.open(name)).match(path.href)))
 }else if(u.href.startsWith(root.href))e.respondWith(caches.open(name).then(async c=>await c.match(e.request)||fetch(e.request)))
}
