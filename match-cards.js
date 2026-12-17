'use strict';
// Karty rozgrywki — katalog grafiki, bez implementacji efektów.
// Liczba fizycznych egzemplarzy według rozpiski użytkownika; bez efektów kart.
// Kolor jest niezależny od kategorii i mechaniki karty.
(function(root){
  const list = [
  {
    "type": "obrona-1",
    "name": "+1 OBRONA",
    "image": "./assets/cards/obrona-1.webp?v=1026",
    "category": "obrona",
    "points": 1,
    "copies": 1
  },
  {
    "type": "obrona-2",
    "name": "+2 OBRONA",
    "image": "./assets/cards/obrona-2.webp?v=1026",
    "category": "obrona",
    "points": 2,
    "copies": 1
  },
  {
    "type": "spalony",
    "name": "SPALONY",
    "image": "./assets/cards/spalony.webp?v=1026",
    "category": "specjalna",
    "points": null,
    "description": "Akcja przerwana na połowie zespołu broniącego się.",
    "color": "blue",
    "copies": 3
  },
  {
    "type": "karny",
    "name": "KARNY",
    "image": "./assets/cards/karny.webp?v=1026",
    "category": "specjalna",
    "points": null,
    "copies": 1
  },
  {
    "type": "akcja-sam-na-sam",
    "name": "AKCJA SAM NA SAM +2",
    "image": "./assets/cards/akcja-sam-na-sam.webp?v=1026",
    "category": "atak",
    "points": 2,
    "color": "red",
    "copies": 2
  },
  {
    "type": "podwojone-krycie",
    "name": "PODWOJONE KRYCIE +2",
    "image": "./assets/cards/podwojone-krycie.webp?v=1026",
    "category": "obrona",
    "points": 2,
    "color": "blue",
    "copies": 2
  },
  {
    "type": "kontratak",
    "name": "KONTRATAK",
    "image": "./assets/cards/kontratak.webp?v=1026",
    "category": "specjalna",
    "points": null,
    "description": "Przesuwasz się bezpośrednio pod bramkę przeciwnika.",
    "color": "red",
    "copies": 1
  },
  {
    "type": "wybicie-na-rzut-rozny",
    "name": "WYBICIE NA RZUT ROŻNY",
    "image": "./assets/cards/wybicie-na-rzut-rozny.webp?v=1026",
    "category": "specjalna",
    "points": null,
    "color": "blue",
    "copies": 2
  },
  {
    "type": "podanie",
    "name": "PODANIE +1",
    "image": "./assets/cards/podanie.webp?v=1026",
    "category": "atak",
    "points": 1,
    "color": "red",
    "copies": 2
  },
  {
    "type": "kontra",
    "name": "KONTRA",
    "image": "./assets/cards/kontra.webp?v=1026",
    "category": "specjalna",
    "points": null,
    "description": "Akcja przesuwa się dwie strefy w stronę bramki przeciwnika.",
    "color": "red",
    "copies": 2
  },
  {
    "type": "przejecie-pilki",
    "name": "PRZEJĘCIE PIŁKI +1",
    "image": "./assets/cards/przejecie-pilki.webp?v=1026",
    "category": "obrona",
    "points": 1,
    "color": "blue",
    "copies": 2
  },
  {
    "type": "rykoszet",
    "name": "RYKOSZET +2",
    "image": "./assets/cards/rykoszet.webp?v=1026",
    "category": "atak",
    "points": 2,
    "color": "red",
    "copies": 1
  },
  {
    "type": "faul-symulant",
    "name": "FAUL – SYMULANT",
    "image": "./assets/cards/faul-symulant.webp?v=1026",
    "category": "specjalna",
    "points": null,
    "color": "blue",
    "copies": 1
  },
  {
    "type": "rykoszet-od-sedziego",
    "name": "RYKOSZET OD SĘDZIEGO +2",
    "image": "./assets/cards/rykoszet-od-sedziego.webp?v=1026",
    "category": "atak",
    "points": 2,
    "color": "red",
    "copies": 1
  },
  {
    "type": "pilka-staje-w-kaluzy",
    "name": "PIŁKA STAJE W KAŁUŻY +1",
    "image": "./assets/cards/pilka-staje-w-kaluzy.webp?v=1026",
    "category": "obrona",
    "points": 1,
    "color": "blue",
    "copies": 1
  },
  {
    "type": "zwod",
    "name": "ZWÓD +1",
    "image": "./assets/cards/zwod.webp?v=1026",
    "category": "atak",
    "points": 1,
    "color": "red",
    "copies": 2
  },
  {
    "type": "faul-rzut-wolny",
    "name": "FAUL – RZUT WOLNY",
    "image": "./assets/cards/faul-rzut-wolny.webp?v=1026",
    "category": "specjalna",
    "points": null,
    "color": "blue",
    "copies": 2
  },
  {
    "type": "blad-bramkarza",
    "name": "BŁĄD BRAMKARZA +2",
    "image": "./assets/cards/blad-bramkarza.webp?v=1026",
    "category": "atak",
    "points": 2,
    "color": "red",
    "copies": 1
  },
  {
    "type": "niecelne-podanie",
    "name": "NIECELNE PODANIE +2",
    "image": "./assets/cards/niecelne-podanie.webp?v=1026",
    "category": "obrona",
    "points": 2,
    "color": "blue",
    "copies": 1
  },
  {
    "type": "przeciwnik-potyka-sie-na-pilce",
    "name": "PRZECIWNIK POTYKA SIĘ NA PIŁCE +2",
    "image": "./assets/cards/przeciwnik-potyka-sie-na-pilce.webp?v=1026",
    "category": "obrona",
    "points": 2,
    "color": "blue",
    "copies": 1
  },
  {
    "type": "drybling",
    "name": "DRYBLING +2",
    "image": "./assets/cards/drybling.webp?v=1026",
    "category": "atak",
    "points": 2,
    "color": "red",
    "copies": 1
  },
  {
    "type": "parada-bramkarza",
    "name": "PARADA BRAMKARZA +2",
    "image": "./assets/cards/parada-bramkarza.webp?v=1026",
    "category": "obrona",
    "points": 2,
    "color": "blue",
    "copies": 2
  },
  {
    "type": "wslizg-obroncy",
    "name": "WŚLIZG OBROŃCY +1",
    "image": "./assets/cards/wslizg-obroncy.webp?v=1026",
    "category": "obrona",
    "points": 1,
    "color": "blue",
    "copies": 2
  },
  {
    "type": "dwojkowa-akcja",
    "name": "DWÓJKOWA AKCJA +3",
    "image": "./assets/cards/dwojkowa-akcja.webp?v=1026",
    "category": "atak",
    "points": 3,
    "color": "red",
    "copies": 1
  },
  {
    "type": "slupek",
    "name": "SŁUPEK +2",
    "image": "./assets/cards/slupek.webp?v=1026",
    "category": "obrona",
    "points": 2,
    "color": "blue",
    "copies": 1
  },
  {
    "type": "rzut-wolny",
    "name": "RZUT WOLNY",
    "image": "./assets/cards/rzut-wolny.webp?v=1026",
    "category": "specjalna",
    "points": null,
    "copies": 3
  }
];
  list.forEach(Object.freeze);
  Object.freeze(list);
  const byType=new Map(list.map(card=>[card.type,card]));
  // Przed rozdaniem sprawdzamy rzeczywiste pliki, nie tylko wpisy w katalogu.
  function probeImage(source){
    return new Promise(resolve=>{
      const image=new root.Image();
      let done=false;
      const finish=ok=>{
        if(done)return;
        done=true;clearTimeout(timer);image.onload=image.onerror=null;resolve(ok);
      };
      const timer=setTimeout(()=>finish(false),12000);
      image.onload=()=>finish(image.naturalWidth>0&&image.naturalHeight>0);
      image.onerror=()=>finish(false);
      image.src=source;
    });
  }
  async function availableTypes(check=probeImage){
    const usable=new Array(list.length).fill(false);
    let cursor=0;
    async function worker(){
      while(cursor<list.length){
        const index=cursor++;
        try{usable[index]=Boolean(await check(list[index].image));}catch{}
      }
    }
    await Promise.all(Array.from({length:6},worker));
    return list.filter((_,index)=>usable[index]).map(card=>card.type);
  }
  const catalog=Object.freeze({list,total:list.reduce((sum,card)=>sum+card.copies,0),get:type=>byType.get(type),availableTypes});
  if(typeof module==='object'&&module.exports)module.exports=catalog;
  else root.MatchCardCatalog=catalog;
})(typeof globalThis!=='undefined'?globalThis:this);
