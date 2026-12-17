'use strict';
// Use a scope-specific cache name to avoid interfering with other GitHub Pages apps.
importScripts('./countries.js?v=1016');
const VERSION='1016';
const SCOPE=self.registration.scope;
const PREFIX='pgk-pwa:'+SCOPE+':';
const CACHE=PREFIX+VERSION;
const FILES=[
  './','./index.html','./countries.js?v=1016','./style.css?v=1016','./app.js?v=1016','./orientation.js?v=1016','./dice.js?v=1016','./local-game.js?v=1016','./pwa.js',
  './manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png',
  './icons/icon-maskable-512.png','./icons/favicon.png',
  './assets/boisko.webp',
  './assets/tlo-karty.webp','./assets/tlo-karty-pion.webp',
  './assets/cards/obrona-1.webp','./assets/cards/atak-1.webp','./assets/cards/obrona-2.webp',
  './assets/cards/spalony.webp','./assets/cards/karny.webp',
  './assets/cards/obrona-3.webp','./assets/cards/obrona-minus-1.webp',
  './assets/cards/obrona-minus-2.webp','./assets/cards/atak-2.webp'
];
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(FILES.map(file=>new Request(new URL(file,SCOPE),{cache:'reload'})));
    // Pełna kolekcja dostępna bez Internetu po zakończeniu aktualizacji.
    const cards=CountryCatalog.list.map(country=>country.image);
    for(let i=0;i<cards.length;i+=20){
      await cache.addAll(cards.slice(i,i+20).map(file=>new Request(new URL(file,SCOPE),{cache:'reload'})));
    }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(SCOPE)||new URL(request.url).origin!==self.location.origin)return;
  // Prefer online versions so GitHub updates are not pinned to old cache entries.
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    // Karty reprezentacji są niezmienne wewnątrz danej wersji cache.
    if(request.url.startsWith(new URL('./assets/countries/',SCOPE).href)){
      const stored=await cache.match(request);
      if(stored)return stored;
    }
    try{
      const response=await fetch(request,{cache:'no-cache'});
      if(response.ok){try{await cache.put(request,response.clone());}catch{}}
      return response;
    }catch{
      const stored=await cache.match(request);
      if(stored)return stored;
      if(request.mode==='navigate'){
        const index=await cache.match(new URL('./index.html',SCOPE));
        if(index)return index;
      }
      return new Response('Brak połączenia. Otwórz grę online przynajmniej raz.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
    }
  })());
});
