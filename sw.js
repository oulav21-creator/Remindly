const key='remindly-20',assets=['./','./index.html','./verbs.js','./app.js','./media.js','./settings.js','./manifest.webmanifest','./small.png','./icon.png','./paper.jpg','./content.js','./more.js','./learning.js','./stories.js']
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(assets.map(a=>new Request(a,{cache:'reload'}))).then(()=>self.skipWaiting())))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('remindly-')&&k!==key).map(k=>caches.delete(k)))))
self.onfetch=e=>{let u=new URL(e.request.url);if(e.request.method==='GET'&&u.href.startsWith(self.registration.scope))e.respondWith(caches.open(key).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))}
