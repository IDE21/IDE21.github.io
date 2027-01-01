self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL.map(path=>new Request(path,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('enad-portfolio-')&&name!==CACHE)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==location.origin)return;
 const page=req.mode==='navigate'&&['/','/en/'].includes(u.pathname);
 if(!page&&!SHELL.includes(u.pathname+u.search))return;
 e.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   if(page){
     try{return await fetch(req)}catch{return await cache.match(u.pathname)||Response.error()}
   }
   return await cache.match(req)||fetch(req);
 })());
});
