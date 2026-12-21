'use strict';
// Use a scope-specific cache name to avoid interfering with other GitHub Pages apps.
importScripts('./countries.js?v=1040','./match-cards.js?v=1040');
const VERSION='1040';
const SCOPE=self.registration.scope;
const PREFIX='pgk-pwa:'+SCOPE+':';
const CACHE=PREFIX+VERSION;
const FILES=[
  './','./index.html','./podglad-kart-en.html','./countries.js?v=1040','./match-cards.js?v=1040','./card-palette.js?v=1040','./style.css?v=1040','./app.js?v=1040','./orientation.js?v=1040','./dice.js?v=1040','./pitch-zones.js?v=1040','./local-game.js?v=1040','./pwa.js','./i18n.js?v=1040','./card-language.js?v=1040',
  './assets/sedzia.webp','./assets/logo-mundial.webp?v=1040','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png',
  './icons/icon-maskable-512.png','./icons/favicon.png',
  './assets/boisko-podklad.webp?v=1025','./assets/menu-rozgrywek.webp?v=1040','./assets/stadion-start.webp',
  './assets/tlo-karty.webp?v=1040','./assets/tlo-karty-pion.webp?v=1040'
];
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(FILES.map(file=>new Request(new URL(file,SCOPE),{cache:'reload'})));
    // Nie blokujemy aktualizacji PWA, gdy na serwerze brakuje pojedynczej karty.
    // Gra sprawdza komplet grafik i wymaga pełnej talii 40 kart.
    const matchImages=MatchCardCatalog.list.map(card=>card.image);
    for(let i=0;i<matchImages.length;i+=6){
      await Promise.allSettled(matchImages.slice(i,i+6).map(file=>cache.add(new Request(new URL(file,SCOPE),{cache:'reload'}))));
    }
    // Pobieramy kolekcję reprezentacji do pracy offline. Brak pojedynczej
    // grafiki nie może blokować aktualizacji całej aplikacji.
    const cards=CountryCatalog.list.map(country=>country.image);
    for(let i=0;i<cards.length;i+=20){
      await Promise.allSettled(cards.slice(i,i+20).map(file=>cache.add(new Request(new URL(file,SCOPE),{cache:'reload'}))));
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
    // Grafiki kart są niezmienne wewnątrz danej wersji cache.
    if(request.url.startsWith(new URL('./assets/countries/',SCOPE).href)||
       request.url.startsWith(new URL('./assets/cards/',SCOPE).href)){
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
