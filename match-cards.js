'use strict';
// Karty rozgrywki — katalog grafiki, bez implementacji efektów.
// Wartości i opisy nowych kart pochodzą ze zdjęcia użytkownika.
(function(root){
  const list = [
  {
    "type": "obrona-1",
    "name": "+1 OBRONA",
    "image": "./assets/cards/obrona-1.webp",
    "category": "obrona",
    "points": 1
  },
  {
    "type": "obrona-2",
    "name": "+2 OBRONA",
    "image": "./assets/cards/obrona-2.webp",
    "category": "obrona",
    "points": 2
  },
  {
    "type": "obrona-3",
    "name": "+3 OBRONA",
    "image": "./assets/cards/obrona-3.webp",
    "category": "obrona",
    "points": 3
  },
  {
    "type": "obrona-minus-1",
    "name": "−1 OBRONA",
    "image": "./assets/cards/obrona-minus-1.webp",
    "category": "obrona",
    "points": -1
  },
  {
    "type": "obrona-minus-2",
    "name": "−2 OBRONA",
    "image": "./assets/cards/obrona-minus-2.webp",
    "category": "obrona",
    "points": -2
  },
  {
    "type": "atak-1",
    "name": "+1 ATAK",
    "image": "./assets/cards/atak-1.webp",
    "category": "atak",
    "points": 1
  },
  {
    "type": "atak-2",
    "name": "+2 ATAK",
    "image": "./assets/cards/atak-2.webp",
    "category": "atak",
    "points": 2
  },
  {
    "type": "spalony",
    "name": "SPALONY",
    "image": "./assets/cards/spalony.webp",
    "category": "specjalna",
    "points": null,
    "description": "Akcja przerwana na połowie zespołu broniącego się."
  },
  {
    "type": "karny",
    "name": "KARNY",
    "image": "./assets/cards/karny.webp",
    "category": "specjalna",
    "points": null
  },
  {
    "type": "akcja-sam-na-sam",
    "name": "AKCJA SAM NA SAM +2",
    "image": "./assets/cards/akcja-sam-na-sam.webp",
    "category": "atak",
    "points": 2
  },
  {
    "type": "podwojone-krycie",
    "name": "PODWOJONE KRYCIE +2",
    "image": "./assets/cards/podwojone-krycie.webp",
    "category": "obrona",
    "points": 2
  },
  {
    "type": "kontratak",
    "name": "KONTRATAK",
    "image": "./assets/cards/kontratak.webp",
    "category": "atak",
    "points": null,
    "description": "Przesuwasz się bezpośrednio pod bramkę przeciwnika."
  },
  {
    "type": "wybicie-na-rzut-rozny",
    "name": "WYBICIE NA RZUT ROŻNY",
    "image": "./assets/cards/wybicie-na-rzut-rozny.webp",
    "category": "obrona",
    "points": null
  },
  {
    "type": "podanie",
    "name": "PODANIE +1",
    "image": "./assets/cards/podanie.webp",
    "category": "atak",
    "points": 1
  },
  {
    "type": "kontra",
    "name": "KONTRA",
    "image": "./assets/cards/kontra.webp",
    "category": "atak",
    "points": null,
    "description": "Akcja przesuwa się dwie strefy w stronę bramki przeciwnika."
  },
  {
    "type": "przejecie-pilki",
    "name": "PRZEJĘCIE PIŁKI +1",
    "image": "./assets/cards/przejecie-pilki.webp",
    "category": "obrona",
    "points": 1
  },
  {
    "type": "rykoszet",
    "name": "RYKOSZET +2",
    "image": "./assets/cards/rykoszet.webp",
    "category": "atak",
    "points": 2
  },
  {
    "type": "faul-symulant",
    "name": "FAUL – SYMULANT",
    "image": "./assets/cards/faul-symulant.webp",
    "category": "obrona",
    "points": null
  },
  {
    "type": "rykoszet-od-sedziego",
    "name": "RYKOSZET OD SĘDZIEGO +2",
    "image": "./assets/cards/rykoszet-od-sedziego.webp",
    "category": "atak",
    "points": 2
  },
  {
    "type": "pilka-staje-w-kaluzy",
    "name": "PIŁKA STAJE W KAŁUŻY +1",
    "image": "./assets/cards/pilka-staje-w-kaluzy.webp",
    "category": "obrona",
    "points": 1
  },
  {
    "type": "zwod",
    "name": "ZWÓD +1",
    "image": "./assets/cards/zwod.webp",
    "category": "atak",
    "points": 1
  },
  {
    "type": "faul-rzut-wolny",
    "name": "FAUL – RZUT WOLNY",
    "image": "./assets/cards/faul-rzut-wolny.webp",
    "category": "obrona",
    "points": null
  },
  {
    "type": "blad-bramkarza",
    "name": "BŁĄD BRAMKARZA +2",
    "image": "./assets/cards/blad-bramkarza.webp",
    "category": "atak",
    "points": 2
  },
  {
    "type": "niecelne-podanie",
    "name": "NIECELNE PODANIE +2",
    "image": "./assets/cards/niecelne-podanie.webp",
    "category": "obrona",
    "points": 2
  },
  {
    "type": "przeciwnik-potyka-sie-na-pilce",
    "name": "PRZECIWNIK POTYKA SIĘ NA PIŁCE +2",
    "image": "./assets/cards/przeciwnik-potyka-sie-na-pilce.webp",
    "category": "obrona",
    "points": 2
  },
  {
    "type": "drybling",
    "name": "DRYBLING +2",
    "image": "./assets/cards/drybling.webp",
    "category": "atak",
    "points": 2
  },
  {
    "type": "parada-bramkarza",
    "name": "PARADA BRAMKARZA +2",
    "image": "./assets/cards/parada-bramkarza.webp",
    "category": "obrona",
    "points": 2
  },
  {
    "type": "wslizg-obroncy",
    "name": "WŚLIZG OBROŃCY +1",
    "image": "./assets/cards/wslizg-obroncy.webp",
    "category": "obrona",
    "points": 1
  },
  {
    "type": "dwojkowa-akcja",
    "name": "DWÓJKOWA AKCJA +3",
    "image": "./assets/cards/dwojkowa-akcja.webp",
    "category": "atak",
    "points": 3
  },
  {
    "type": "slupek",
    "name": "SŁUPEK +2",
    "image": "./assets/cards/slupek.webp",
    "category": "obrona",
    "points": 2
  }
];
  list.forEach(Object.freeze);
  Object.freeze(list);
  const byType=new Map(list.map(card=>[card.type,card]));
  const catalog=Object.freeze({list,get:type=>byType.get(type)});
  if(typeof module==='object'&&module.exports)module.exports=catalog;
  else root.MatchCardCatalog=catalog;
})(typeof globalThis!=='undefined'?globalThis:this);
