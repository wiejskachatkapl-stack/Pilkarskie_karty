'use strict';
// Reprezentacje z dostarczonego arkusza. A/O/P to wartości początkowe z F/G/H.
(function(root){
  const list = [
  {
    "id": "LT",
    "name": "Litwa",
    "continent": "Europa",
    "image": "./assets/countries/europa/litwa.webp",
    "points": {
      "a": 10,
      "o": 7,
      "p": 3
    },
    "flagBounds": [56, 205, 448, 270]
  },
  {
    "id": "NL",
    "name": "Holandia",
    "continent": "Europa",
    "image": "./assets/countries/europa/holandia.webp",
    "points": {
      "a": 9,
      "o": 5,
      "p": 4
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "ES",
    "name": "Hiszpania",
    "continent": "Europa",
    "image": "./assets/countries/europa/hiszpania.webp",
    "points": {
      "a": 8,
      "o": 5,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "BA",
    "name": "Bośnia i Hercegowina",
    "continent": "Europa",
    "image": "./assets/countries/europa/bosnia-i-hercegowina.webp",
    "points": {
      "a": 7,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 225]
  },
  {
    "id": "FI",
    "name": "Finlandia",
    "continent": "Europa",
    "image": "./assets/countries/europa/finlandia.webp",
    "points": {
      "a": 7,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 202, 448, 276]
  },
  {
    "id": "XK",
    "name": "Kosowo",
    "continent": "Europa",
    "image": "./assets/countries/europa/kosowo.webp",
    "points": {
      "a": 6,
      "o": 5,
      "p": 2
    },
    "flagBounds": [64, 186, 431, 309]
  },
  {
    "id": "IT",
    "name": "Włochy",
    "continent": "Europa",
    "image": "./assets/countries/europa/wlochy.webp",
    "points": {
      "a": 5,
      "o": 6,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "PT",
    "name": "Portugalia",
    "continent": "Europa",
    "image": "./assets/countries/europa/portugalia.webp",
    "points": {
      "a": 6,
      "o": 4,
      "p": 3
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "HR",
    "name": "Chorwacja",
    "continent": "Europa",
    "image": "./assets/countries/europa/chorwacja.webp",
    "points": {
      "a": 7,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "HU",
    "name": "Węgry",
    "continent": "Europa",
    "image": "./assets/countries/europa/wegry.webp",
    "points": {
      "a": 6,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "DK",
    "name": "Dania",
    "continent": "Europa",
    "image": "./assets/countries/europa/dania.webp",
    "points": {
      "a": 7,
      "o": 3,
      "p": 0
    },
    "flagBounds": [76, 186, 407, 309]
  },
  {
    "id": "IS",
    "name": "Islandia",
    "continent": "Europa",
    "image": "./assets/countries/europa/islandia.webp",
    "points": {
      "a": 6,
      "o": 3,
      "p": 2
    },
    "flagBounds": [66, 186, 427, 309]
  },
  {
    "id": "SE",
    "name": "Szwecja",
    "continent": "Europa",
    "image": "./assets/countries/europa/szwecja.webp",
    "points": {
      "a": 6,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 200, 448, 282]
  },
  {
    "id": "DE",
    "name": "Niemcy",
    "continent": "Europa",
    "image": "./assets/countries/europa/niemcy.webp",
    "points": {
      "a": 5,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 205, 448, 270]
  },
  {
    "id": "RO",
    "name": "Rumunia",
    "continent": "Europa",
    "image": "./assets/countries/europa/rumunia.webp",
    "points": {
      "a": 4,
      "o": 5,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 300]
  },
  {
    "id": "GR",
    "name": "Grecja",
    "continent": "Europa",
    "image": "./assets/countries/europa/grecja.webp",
    "points": {
      "a": 3,
      "o": 6,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "LV",
    "name": "Łotwa",
    "continent": "Europa",
    "image": "./assets/countries/europa/lotwa.webp",
    "points": {
      "a": 7,
      "o": 1,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "NO",
    "name": "Norwegia",
    "continent": "Europa",
    "image": "./assets/countries/europa/norwegia.webp",
    "points": {
      "a": 6,
      "o": 2,
      "p": 2
    },
    "flagBounds": [68, 186, 423, 309]
  },
  {
    "id": "RU",
    "name": "Rosja",
    "continent": "Europa",
    "image": "./assets/countries/europa/rosja.webp",
    "points": {
      "a": 6,
      "o": 2,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "SI",
    "name": "Słowenia",
    "continent": "Europa",
    "image": "./assets/countries/europa/slowenia.webp",
    "points": {
      "a": 6,
      "o": 2,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "BG",
    "name": "Bułgaria",
    "continent": "Europa",
    "image": "./assets/countries/europa/bulgaria.webp",
    "points": {
      "a": 5,
      "o": 4,
      "p": 0
    },
    "flagBounds": [56, 205, 448, 271]
  },
  {
    "id": "FR",
    "name": "Francja",
    "continent": "Europa",
    "image": "./assets/countries/europa/francja.webp",
    "points": {
      "a": 5,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "GB-NIR",
    "name": "Irlandia Północna",
    "continent": "Europa",
    "image": "./assets/countries/europa/irlandia-polnocna.webp",
    "points": {
      "a": 5,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "PL",
    "name": "Polska",
    "continent": "Europa",
    "image": "./assets/countries/europa/polska.webp",
    "points": {
      "a": 5,
      "o": 4,
      "p": 0
    },
    "flagBounds": [56, 200, 448, 282]
  },
  {
    "id": "TR",
    "name": "Turcja",
    "continent": "Europa",
    "image": "./assets/countries/europa/turcja.webp",
    "points": {
      "a": 5,
      "o": 4,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "GB-WLS",
    "name": "Walia",
    "continent": "Europa",
    "image": "./assets/countries/europa/walia.webp",
    "points": {
      "a": 5,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 205, 448, 270]
  },
  {
    "id": "ME",
    "name": "Czarnogóra",
    "continent": "Europa",
    "image": "./assets/countries/europa/czarnogora.webp",
    "points": {
      "a": 4,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 226]
  },
  {
    "id": "RS",
    "name": "Serbia",
    "continent": "Europa",
    "image": "./assets/countries/europa/serbia.webp",
    "points": {
      "a": 4,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "UA",
    "name": "Ukraina",
    "continent": "Europa",
    "image": "./assets/countries/europa/ukraina.webp",
    "points": {
      "a": 4,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 300]
  },
  {
    "id": "AM",
    "name": "Armenia",
    "continent": "Europa",
    "image": "./assets/countries/europa/armenia.webp",
    "points": {
      "a": 3,
      "o": 5,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "BE",
    "name": "Belgia",
    "continent": "Europa",
    "image": "./assets/countries/europa/belgia.webp",
    "points": {
      "a": 3,
      "o": 5,
      "p": 2
    },
    "flagBounds": [102, 186, 356, 308]
  },
  {
    "id": "MK",
    "name": "Macedonia",
    "continent": "Europa",
    "image": "./assets/countries/europa/macedonia.webp",
    "points": {
      "a": 2,
      "o": 6,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 226]
  },
  {
    "id": "CZ",
    "name": "Czechy",
    "continent": "Europa",
    "image": "./assets/countries/europa/czechy.webp",
    "points": {
      "a": 5,
      "o": 3,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "VA",
    "name": "Watykan",
    "continent": "Europa",
    "image": "./assets/countries/europa/watykan.webp",
    "points": {
      "a": 5,
      "o": 3,
      "p": 0
    },
    "flagBounds": [126, 186, 309, 308]
  },
  {
    "id": "GB-ENG",
    "name": "Anglia",
    "continent": "Europa",
    "image": "./assets/countries/europa/anglia.webp",
    "points": {
      "a": 4,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 205, 448, 271]
  },
  {
    "id": "AZ",
    "name": "Azerbejdżan",
    "continent": "Europa",
    "image": "./assets/countries/europa/azerbejdzan.webp",
    "points": {
      "a": 4,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "IL",
    "name": "Izrael",
    "continent": "Europa",
    "image": "./assets/countries/europa/izrael.webp",
    "points": {
      "a": 4,
      "o": 3,
      "p": 2
    },
    "flagBounds": [68, 186, 423, 309]
  },
  {
    "id": "AT",
    "name": "Austria",
    "continent": "Europa",
    "image": "./assets/countries/europa/austria.webp",
    "points": {
      "a": 3,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "GB-SCT",
    "name": "Szkocja",
    "continent": "Europa",
    "image": "./assets/countries/europa/szkocja.webp",
    "points": {
      "a": 2,
      "o": 4,
      "p": 3
    },
    "flagBounds": [56, 205, 448, 271]
  },
  {
    "id": "EE",
    "name": "Estonia",
    "continent": "Europa",
    "image": "./assets/countries/europa/estonia.webp",
    "points": {
      "a": 2,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 197, 448, 287]
  },
  {
    "id": "AD",
    "name": "Andora",
    "continent": "Europa",
    "image": "./assets/countries/europa/andora.webp",
    "points": {
      "a": 1,
      "o": 5,
      "p": 1
    },
    "flagBounds": [60, 186, 439, 309]
  },
  {
    "id": "BY",
    "name": "Białoruś",
    "continent": "Europa",
    "image": "./assets/countries/europa/bialorus.webp",
    "points": {
      "a": 5,
      "o": 1,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "IE",
    "name": "Irlandia",
    "continent": "Europa",
    "image": "./assets/countries/europa/irlandia.webp",
    "points": {
      "a": 3,
      "o": 2,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "CY",
    "name": "Cypr",
    "continent": "Europa",
    "image": "./assets/countries/europa/cypr.webp",
    "points": {
      "a": 2,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "SM",
    "name": "San Marino",
    "continent": "Europa",
    "image": "./assets/countries/europa/san-marino.webp",
    "points": {
      "a": 2,
      "o": 4,
      "p": 0
    },
    "flagBounds": [75, 186, 410, 309]
  },
  {
    "id": "GE",
    "name": "Gruzja",
    "continent": "Europa",
    "image": "./assets/countries/europa/gruzja.webp",
    "points": {
      "a": 1,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "FO",
    "name": "Wyspy Owcze",
    "continent": "Europa",
    "image": "./assets/countries/europa/wyspy-owcze.webp",
    "points": {
      "a": 3,
      "o": 2,
      "p": 0
    },
    "flagBounds": [68, 186, 423, 309]
  },
  {
    "id": "LI",
    "name": "Liechtenstein",
    "continent": "Europa",
    "image": "./assets/countries/europa/liechtenstein.webp",
    "points": {
      "a": 2,
      "o": 2,
      "p": 2
    },
    "flagBounds": [56, 205, 448, 271]
  },
  {
    "id": "MT",
    "name": "Malta",
    "continent": "Europa",
    "image": "./assets/countries/europa/malta.webp",
    "points": {
      "a": 0,
      "o": 5,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "LU",
    "name": "Luksemburg",
    "continent": "Europa",
    "image": "./assets/countries/europa/luksemburg.webp",
    "points": {
      "a": 2,
      "o": 2,
      "p": 0
    },
    "flagBounds": [56, 205, 448, 271]
  },
  {
    "id": "AL",
    "name": "Albania",
    "continent": "Europa",
    "image": "./assets/countries/europa/albania.webp",
    "points": {
      "a": 0,
      "o": 4,
      "p": 0
    },
    "flagBounds": [64, 186, 431, 309]
  },
  {
    "id": "SK",
    "name": "Słowacja",
    "continent": "Europa",
    "image": "./assets/countries/europa/slowacja.webp",
    "points": {
      "a": 0,
      "o": 4,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "KZ",
    "name": "Kazachstan",
    "continent": "Europa",
    "image": "./assets/countries/europa/kazachstan.webp",
    "points": {
      "a": 0,
      "o": 3,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 226]
  },
  {
    "id": "MD",
    "name": "Mołdawia",
    "continent": "Europa",
    "image": "./assets/countries/europa/moldawia.webp",
    "points": {
      "a": 0,
      "o": 3,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "MC",
    "name": "Monako",
    "continent": "Europa",
    "image": "./assets/countries/europa/monako.webp",
    "points": {
      "a": 0,
      "o": 1,
      "p": 3
    },
    "flagBounds": [88, 186, 385, 309]
  },
  {
    "id": "CH",
    "name": "Szwajcaria",
    "continent": "Europa",
    "image": "./assets/countries/europa/szwajcaria.webp",
    "points": {
      "a": 0,
      "o": 2,
      "p": 1
    },
    "flagBounds": [126, 186, 309, 309]
  },
  {
    "id": "BR",
    "name": "Brazylia",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/brazylia.webp",
    "points": {
      "a": 8,
      "o": 7,
      "p": 3
    },
    "flagBounds": [60, 186, 439, 309]
  },
  {
    "id": "AR",
    "name": "Argentyna",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/argentyna.webp",
    "points": {
      "a": 6,
      "o": 5,
      "p": 6
    },
    "flagBounds": [56, 200, 448, 282]
  },
  {
    "id": "CL",
    "name": "Chile",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/chile.webp",
    "points": {
      "a": 6,
      "o": 4,
      "p": 4
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "PE",
    "name": "Peru",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/peru.webp",
    "points": {
      "a": 4,
      "o": 6,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "PY",
    "name": "Paragwaj",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/paragwaj.webp",
    "points": {
      "a": 5,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 216, 448, 249]
  },
  {
    "id": "UY",
    "name": "Urugwaj",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/urugwaj.webp",
    "points": {
      "a": 5,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "EC",
    "name": "Ekwador",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/ekwador.webp",
    "points": {
      "a": 4,
      "o": 4,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 300]
  },
  {
    "id": "CO",
    "name": "Kolumbia",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/kolumbia.webp",
    "points": {
      "a": 4,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 300]
  },
  {
    "id": "VE",
    "name": "Wenezuela",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/wenezuela.webp",
    "points": {
      "a": 4,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 300]
  },
  {
    "id": "BO",
    "name": "Boliwia",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/boliwia.webp",
    "points": {
      "a": 3,
      "o": 2,
      "p": 0
    },
    "flagBounds": [56, 187, 448, 307]
  },
  {
    "id": "SR",
    "name": "Surinam",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/surinam.webp",
    "points": {
      "a": 2,
      "o": 2,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "GY",
    "name": "Gujana",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/gujana.webp",
    "points": {
      "a": 3,
      "o": 0,
      "p": 0
    },
    "flagBounds": [56, 205, 448, 271]
  },
  {
    "id": "NZ",
    "name": "Nowa Zelandia",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/nowa-zelandia.webp",
    "points": {
      "a": 5,
      "o": 5,
      "p": 5
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "TV",
    "name": "Tuvalu",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/tuvalu.webp",
    "points": {
      "a": 6,
      "o": 4,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "AU-TAS",
    "name": "Tasmania",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/tasmania.webp",
    "points": {
      "a": 5,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "VU",
    "name": "Vanuatu",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/vanuatu.webp",
    "points": {
      "a": 5,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 205, 448, 270]
  },
  {
    "id": "PF",
    "name": "Polinezja Francuska",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/polinezja-francuska.webp",
    "points": {
      "a": 4,
      "o": 4,
      "p": 1
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "NU",
    "name": "Niue",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/niue.webp",
    "points": {
      "a": 4,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "PN",
    "name": "Pitcairn",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/pitcairn.webp",
    "points": {
      "a": 4,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "NC",
    "name": "Nowa Kaledonia",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/nowa-kaledonia.webp",
    "points": {
      "a": 2,
      "o": 6,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 226]
  },
  {
    "id": "CK",
    "name": "Wyspy Cooka",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/wyspy-cooka.webp",
    "points": {
      "a": 5,
      "o": 2,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "MP",
    "name": "Mariany Północne",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/mariany-polnocne.webp",
    "points": {
      "a": 4,
      "o": 2,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "FJ",
    "name": "Fidżi",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/fidzi.webp",
    "points": {
      "a": 3,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "NR",
    "name": "Nauru",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/nauru.webp",
    "points": {
      "a": 3,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 226]
  },
  {
    "id": "PW",
    "name": "Palau",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/palau.webp",
    "points": {
      "a": 3,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 200, 448, 282]
  },
  {
    "id": "PG",
    "name": "Papua Nowa Gwinea",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/papua-nowa-gwinea.webp",
    "points": {
      "a": 3,
      "o": 3,
      "p": 2
    },
    "flagBounds": [75, 186, 410, 309]
  },
  {
    "id": "WS",
    "name": "Samoa",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/samoa.webp",
    "points": {
      "a": 3,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "WF",
    "name": "Wallis i Futuna",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/wallis-i-futuna.webp",
    "points": {
      "a": 3,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "FM",
    "name": "Mikronezja",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/mikronezja.webp",
    "points": {
      "a": 4,
      "o": 2,
      "p": 0
    },
    "flagBounds": [56, 222, 448, 238]
  },
  {
    "id": "AS",
    "name": "Samoa Amerykańskie",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/samoa-amerykanskie.webp",
    "points": {
      "a": 4,
      "o": 2,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "TO",
    "name": "Tonga",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/tonga.webp",
    "points": {
      "a": 4,
      "o": 2,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "KI",
    "name": "Kiribati",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/kiribati.webp",
    "points": {
      "a": 3,
      "o": 3,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "MH",
    "name": "Wyspy Marshalla",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/wyspy-marshalla.webp",
    "points": {
      "a": 1,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 222, 448, 237]
  },
  {
    "id": "GU",
    "name": "Guam",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/guam.webp",
    "points": {
      "a": 3,
      "o": 2,
      "p": 0
    },
    "flagBounds": [56, 220, 448, 242]
  },
  {
    "id": "SB",
    "name": "Wyspy Salomona",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/wyspy-salomona.webp",
    "points": {
      "a": 2,
      "o": 2,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "TK",
    "name": "Tokelau",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/tokelau.webp",
    "points": {
      "a": 1,
      "o": 2,
      "p": 1
    },
    "flagBounds": [56, 227, 448, 226]
  },
  {
    "id": "ZA",
    "name": "RPA",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/rpa.webp",
    "points": {
      "a": 6,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "GH",
    "name": "Ghana",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/ghana.webp",
    "points": {
      "a": 6,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "CM",
    "name": "Kamerun",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/kamerun.webp",
    "points": {
      "a": 5,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "DJ",
    "name": "Dżibuti",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/dzibuti.webp",
    "points": {
      "a": 4,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "SN",
    "name": "Senegal",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/senegal.webp",
    "points": {
      "a": 4,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "NG",
    "name": "Nigeria",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/nigeria.webp",
    "points": {
      "a": 6,
      "o": 2,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "KE",
    "name": "Kenia",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/kenia.webp",
    "points": {
      "a": 4,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "DZ",
    "name": "Algieria",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/algieria.webp",
    "points": {
      "a": 3,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "TZ",
    "name": "Tanzania",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/tanzania.webp",
    "points": {
      "a": 1,
      "o": 6,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "SC",
    "name": "Seszele",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/seszele.webp",
    "points": {
      "a": 0,
      "o": 8,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 226]
  },
  {
    "id": "SZ",
    "name": "Suazi",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/suazi.webp",
    "points": {
      "a": 0,
      "o": 7,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "BW",
    "name": "Botswana",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/botswana.webp",
    "points": {
      "a": 4,
      "o": 2,
      "p": 3
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "CD",
    "name": "DR Kongo",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/dr-kongo.webp",
    "points": {
      "a": 4,
      "o": 2,
      "p": 2
    },
    "flagBounds": [75, 186, 410, 309]
  },
  {
    "id": "BF",
    "name": "Burkina Faso",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/burkina-faso.webp",
    "points": {
      "a": 3,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "ET",
    "name": "Etiopia",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/etiopia.webp",
    "points": {
      "a": 3,
      "o": 4,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "GN",
    "name": "Gwinea",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/gwinea.webp",
    "points": {
      "a": 2,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "ST",
    "name": "Wyspy Świętego Tomasza i Książęca",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/wyspy-swietego-tomasza-i-ksiazeca.webp",
    "points": {
      "a": 1,
      "o": 5,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 226]
  },
  {
    "id": "ER",
    "name": "Erytrea",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/erytrea.webp",
    "points": {
      "a": 3,
      "o": 3,
      "p": 1
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "LS",
    "name": "Lesoto",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/lesoto.webp",
    "points": {
      "a": 3,
      "o": 3,
      "p": 1
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "MW",
    "name": "Malawi",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/malawi.webp",
    "points": {
      "a": 3,
      "o": 2,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "ML",
    "name": "Mali",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/mali.webp",
    "points": {
      "a": 3,
      "o": 3,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 300]
  },
  {
    "id": "SO",
    "name": "Somalia",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/somalia.webp",
    "points": {
      "a": 3,
      "o": 2,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "AO",
    "name": "Angola",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/angola.webp",
    "points": {
      "a": 2,
      "o": 2,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "CV",
    "name": "Republika Zielonego Przylądka",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/republika-zielonego-przyladka.webp",
    "points": {
      "a": 2,
      "o": 2,
      "p": 2
    },
    "flagBounds": [56, 208, 448, 265]
  },
  {
    "id": "MG",
    "name": "Madagaskar",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/madagaskar.webp",
    "points": {
      "a": 1,
      "o": 1,
      "p": 6
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "KM",
    "name": "Komory",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/komory.webp",
    "points": {
      "a": 0,
      "o": 5,
      "p": 0
    },
    "flagBounds": [56, 205, 448, 270]
  },
  {
    "id": "EG",
    "name": "Egipt",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/egipt.webp",
    "points": {
      "a": 2,
      "o": 2,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "TG",
    "name": "Togo",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/togo.webp",
    "points": {
      "a": 1,
      "o": 2,
      "p": 2
    },
    "flagBounds": [56, 201, 448, 279]
  },
  {
    "id": "MA",
    "name": "Maroko",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/maroko.webp",
    "points": {
      "a": 0,
      "o": 4,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "GM",
    "name": "Gambia",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/gambia.webp",
    "points": {
      "a": 2,
      "o": 1,
      "p": 1
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "NA",
    "name": "Namibia",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/namibia.webp",
    "points": {
      "a": 3,
      "o": 0,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "BI",
    "name": "Burundi",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/burundi.webp",
    "points": {
      "a": 2,
      "o": 1,
      "p": 0
    },
    "flagBounds": [56, 205, 448, 271]
  },
  {
    "id": "GW",
    "name": "Gwinea-Bissau",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/gwinea-bissau.webp",
    "points": {
      "a": 2,
      "o": 1,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 226]
  },
  {
    "id": "SD",
    "name": "Sudan",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/sudan.webp",
    "points": {
      "a": 2,
      "o": 1,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 226]
  },
  {
    "id": "LR",
    "name": "Liberia",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/liberia.webp",
    "points": {
      "a": 1,
      "o": 2,
      "p": 0
    },
    "flagBounds": [56, 222, 448, 238]
  },
  {
    "id": "MR",
    "name": "Mauretania",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/mauretania.webp",
    "points": {
      "a": 1,
      "o": 2,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "UG",
    "name": "Uganda",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/uganda.webp",
    "points": {
      "a": 1,
      "o": 2,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "SL",
    "name": "Sierra Leone",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/sierra-leone.webp",
    "points": {
      "a": 0,
      "o": 3,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "SS",
    "name": "Sudan Południowy",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/sudan-poludniowy.webp",
    "points": {
      "a": 0,
      "o": 3,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 226]
  },
  {
    "id": "ZM",
    "name": "Zambia",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/zambia.webp",
    "points": {
      "a": 2,
      "o": 0,
      "p": 1
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "BJ",
    "name": "Benin",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/benin.webp",
    "points": {
      "a": 2,
      "o": 0,
      "p": 1
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "GA",
    "name": "Gabon",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/gabon.webp",
    "points": {
      "a": 2,
      "o": 0,
      "p": 1
    },
    "flagBounds": [75, 186, 410, 309]
  },
  {
    "id": "CG",
    "name": "Kongo",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/kongo.webp",
    "points": {
      "a": 2,
      "o": 0,
      "p": 1
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "LY",
    "name": "Libia",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/libia.webp",
    "points": {
      "a": 2,
      "o": 0,
      "p": 1
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "MZ",
    "name": "Mozambik",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/mozambik.webp",
    "points": {
      "a": 2,
      "o": 0,
      "p": 1
    },
    "flagBounds": [56, 190, 448, 300]
  },
  {
    "id": "MU",
    "name": "Mauritius",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/mauritius.webp",
    "points": {
      "a": 2,
      "o": 0,
      "p": 1
    },
    "flagBounds": [56, 190, 448, 300]
  },
  {
    "id": "TD",
    "name": "Czad",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/czad.webp",
    "points": {
      "a": 0,
      "o": 2,
      "p": 1
    },
    "flagBounds": [56, 190, 448, 300]
  },
  {
    "id": "GQ",
    "name": "Gwinea Równikowa",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/gwinea-rownikowa.webp",
    "points": {
      "a": 0,
      "o": 2,
      "p": 1
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "NE",
    "name": "Niger",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/niger.webp",
    "points": {
      "a": 0,
      "o": 2,
      "p": 1
    },
    "flagBounds": [100, 186, 359, 308]
  },
  {
    "id": "CF",
    "name": "Republika Środkowoafrykańska",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/republika-srodkowoafrykanska.webp",
    "points": {
      "a": 0,
      "o": 2,
      "p": 1
    },
    "flagBounds": [56, 190, 448, 300]
  },
  {
    "id": "RW",
    "name": "Rwanda",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/rwanda.webp",
    "points": {
      "a": 0,
      "o": 2,
      "p": 1
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "TN",
    "name": "Tunezja",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/tunezja.webp",
    "points": {
      "a": 0,
      "o": 2,
      "p": 1
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "CI",
    "name": "Wybrzeże Kości Słoniowej",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/wybrzeze-kosci-sloniowej.webp",
    "points": {
      "a": 0,
      "o": 2,
      "p": 1
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "ZW",
    "name": "Zimbabwe",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/zimbabwe.webp",
    "points": {
      "a": 0,
      "o": 2,
      "p": 1
    },
    "flagBounds": [56, 227, 448, 225]
  },
  {
    "id": "TT",
    "name": "Trynidad i Tobago",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/trynidad-i-tobago.webp",
    "points": {
      "a": 6,
      "o": 3,
      "p": 3
    },
    "flagBounds": [56, 205, 448, 271]
  },
  {
    "id": "MX",
    "name": "Meksyk",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/meksyk.webp",
    "points": {
      "a": 5,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 212, 448, 258]
  },
  {
    "id": "HT",
    "name": "Haiti",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/haiti.webp",
    "points": {
      "a": 8,
      "o": 1,
      "p": 1
    },
    "flagBounds": [56, 205, 448, 271]
  },
  {
    "id": "AG",
    "name": "Antigua i Barbuda",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/antigua-i-barbuda.webp",
    "points": {
      "a": 6,
      "o": 3,
      "p": 1
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "BM",
    "name": "Bermudy",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/bermudy.webp",
    "points": {
      "a": 1,
      "o": 8,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "MS",
    "name": "Montserrat",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/montserrat.webp",
    "points": {
      "a": 5,
      "o": 2,
      "p": 3
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "PA",
    "name": "Panama",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/panama.webp",
    "points": {
      "a": 7,
      "o": 1,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "DM",
    "name": "Dominika",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/dominika.webp",
    "points": {
      "a": 4,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 226]
  },
  {
    "id": "JM",
    "name": "Jamajka",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/jamajka.webp",
    "points": {
      "a": 4,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 226]
  },
  {
    "id": "TC",
    "name": "Turks i Caicos",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/turks-i-caicos.webp",
    "points": {
      "a": 4,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "GT",
    "name": "Gwatemala",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/gwatemala.webp",
    "points": {
      "a": 3,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 200, 448, 282]
  },
  {
    "id": "KN",
    "name": "Saint Kitts i Nevis",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/saint-kitts-i-nevis.webp",
    "points": {
      "a": 5,
      "o": 2,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "BL",
    "name": "Saint-Barthélemy",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/saint-barthelemy.webp",
    "points": {
      "a": 4,
      "o": 2,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "PM",
    "name": "Saint-Pierre i Miquelon",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/saint-pierre-i-miquelon.webp",
    "points": {
      "a": 4,
      "o": 2,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "SV",
    "name": "Salwador",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/salwador.webp",
    "points": {
      "a": 4,
      "o": 2,
      "p": 2
    },
    "flagBounds": [56, 213, 448, 255]
  },
  {
    "id": "GP",
    "name": "Gwadelupa",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/gwadelupa.webp",
    "points": {
      "a": 3,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "CU",
    "name": "Kuba",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/kuba.webp",
    "points": {
      "a": 3,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "MQ",
    "name": "Martynika",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/martynika.webp",
    "points": {
      "a": 3,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "MF",
    "name": "Saint Martin",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/saint-martin.webp",
    "points": {
      "a": 3,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "CA",
    "name": "Kanada",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/kanada.webp",
    "points": {
      "a": 2,
      "o": 5,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "AN",
    "name": "Antyle Holenderskie",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/antyle-holenderskie.webp",
    "points": {
      "a": 5,
      "o": 1,
      "p": 1
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "US",
    "name": "USA",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/usa.webp",
    "points": {
      "a": 4,
      "o": 2,
      "p": 1
    },
    "flagBounds": [56, 222, 448, 238]
  },
  {
    "id": "CW",
    "name": "Curaçao",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/curacao.webp",
    "points": {
      "a": 4,
      "o": 2,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "VI",
    "name": "Amerykańskie Wyspy Dziewicze",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/amerykanskie-wyspy-dziewicze.webp",
    "points": {
      "a": 3,
      "o": 3,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "GL",
    "name": "Grenlandia",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/grenlandia.webp",
    "points": {
      "a": 3,
      "o": 3,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "CR",
    "name": "Kostaryka",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/kostaryka.webp",
    "points": {
      "a": 3,
      "o": 3,
      "p": 0
    },
    "flagBounds": [56, 205, 448, 271]
  },
  {
    "id": "AI",
    "name": "Anguilla",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/anguilla.webp",
    "points": {
      "a": 0,
      "o": 6,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "BZ",
    "name": "Belize",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/belize.webp",
    "points": {
      "a": 5,
      "o": 0,
      "p": 0
    },
    "flagBounds": [56, 205, 448, 271]
  },
  {
    "id": "LC",
    "name": "Saint Lucia",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/saint-lucia.webp",
    "points": {
      "a": 4,
      "o": 1,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 226]
  },
  {
    "id": "VG",
    "name": "Brytyjskie Wyspy Dziewicze",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/brytyjskie-wyspy-dziewicze.webp",
    "points": {
      "a": 3,
      "o": 2,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "GD",
    "name": "Grenada",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/grenada.webp",
    "points": {
      "a": 3,
      "o": 2,
      "p": 0
    },
    "flagBounds": [56, 205, 448, 271]
  },
  {
    "id": "KY",
    "name": "Kajmany",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/kajmany.webp",
    "points": {
      "a": 2,
      "o": 2,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "AW",
    "name": "Aruba",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/aruba.webp",
    "points": {
      "a": 1,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 300]
  },
  {
    "id": "NI",
    "name": "Nikaragua",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/nikaragua.webp",
    "points": {
      "a": 0,
      "o": 5,
      "p": 0
    },
    "flagBounds": [56, 205, 448, 271]
  },
  {
    "id": "DO",
    "name": "Dominikana",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/dominikana.webp",
    "points": {
      "a": 2,
      "o": 2,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "VC",
    "name": "Saint Vincent i Grenadyny",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/saint-vincent-i-grenadyny.webp",
    "points": {
      "a": 2,
      "o": 2,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "HN",
    "name": "Honduras",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/honduras.webp",
    "points": {
      "a": 1,
      "o": 3,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "BS",
    "name": "Bahamy",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/bahamy.webp",
    "points": {
      "a": 0,
      "o": 4,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 226]
  },
  {
    "id": "PR",
    "name": "Portoryko",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/portoryko.webp",
    "points": {
      "a": 3,
      "o": 0,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "BB",
    "name": "Barbados",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/barbados.webp",
    "points": {
      "a": 0,
      "o": 2,
      "p": 1
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "SA",
    "name": "Arabia Saudyjska",
    "continent": "Azja",
    "image": "./assets/countries/azja/arabia-saudyjska.webp",
    "points": {
      "a": 5,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "KP",
    "name": "Korea Północna",
    "continent": "Azja",
    "image": "./assets/countries/azja/korea-polnocna.webp",
    "points": {
      "a": 6,
      "o": 1,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "IR",
    "name": "Iran",
    "continent": "Azja",
    "image": "./assets/countries/azja/iran.webp",
    "points": {
      "a": 5,
      "o": 2,
      "p": 2
    },
    "flagBounds": [56, 212, 448, 258]
  },
  {
    "id": "AU",
    "name": "Australia",
    "continent": "Azja",
    "image": "./assets/countries/azja/australia.webp",
    "points": {
      "a": 4,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "CN",
    "name": "Chiny",
    "continent": "Azja",
    "image": "./assets/countries/azja/chiny.webp",
    "points": {
      "a": 5,
      "o": 1,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 300]
  },
  {
    "id": "YE",
    "name": "Jemen",
    "continent": "Azja",
    "image": "./assets/countries/azja/jemen.webp",
    "points": {
      "a": 5,
      "o": 2,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "IQ",
    "name": "Irak",
    "continent": "Azja",
    "image": "./assets/countries/azja/irak.webp",
    "points": {
      "a": 4,
      "o": 3,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "OM",
    "name": "Oman",
    "continent": "Azja",
    "image": "./assets/countries/azja/oman.webp",
    "points": {
      "a": 4,
      "o": 2,
      "p": 2
    },
    "flagBounds": [56, 212, 448, 258]
  },
  {
    "id": "TM",
    "name": "Turkmenistan",
    "continent": "Azja",
    "image": "./assets/countries/azja/turkmenistan.webp",
    "points": {
      "a": 3,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "PS",
    "name": "Palestyna",
    "continent": "Azja",
    "image": "./assets/countries/azja/palestyna.webp",
    "points": {
      "a": 2,
      "o": 4,
      "p": 2
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "MN",
    "name": "Mongolia",
    "continent": "Azja",
    "image": "./assets/countries/azja/mongolia.webp",
    "points": {
      "a": 5,
      "o": 1,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "PK",
    "name": "Pakistan",
    "continent": "Azja",
    "image": "./assets/countries/azja/pakistan.webp",
    "points": {
      "a": 3,
      "o": 2,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "LK",
    "name": "Sri Lanka",
    "continent": "Azja",
    "image": "./assets/countries/azja/sri-lanka.webp",
    "points": {
      "a": 3,
      "o": 3,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "KR",
    "name": "Korea Południowa",
    "continent": "Azja",
    "image": "./assets/countries/azja/korea-poludniowa.webp",
    "points": {
      "a": 2,
      "o": 3,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "VN",
    "name": "Wietnam",
    "continent": "Azja",
    "image": "./assets/countries/azja/wietnam.webp",
    "points": {
      "a": 4,
      "o": 1,
      "p": 1
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "IN",
    "name": "Indie",
    "continent": "Azja",
    "image": "./assets/countries/azja/indie.webp",
    "points": {
      "a": 4,
      "o": 1,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "MV",
    "name": "Malediwy",
    "continent": "Azja",
    "image": "./assets/countries/azja/malediwy.webp",
    "points": {
      "a": 3,
      "o": 1,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "LA",
    "name": "Laos",
    "continent": "Azja",
    "image": "./assets/countries/azja/laos.webp",
    "points": {
      "a": 2,
      "o": 2,
      "p": 2
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "MM",
    "name": "Birma",
    "continent": "Azja",
    "image": "./assets/countries/azja/birma.webp",
    "points": {
      "a": 4,
      "o": 0,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 300]
  },
  {
    "id": "JP",
    "name": "Japonia",
    "continent": "Azja",
    "image": "./assets/countries/azja/japonia.webp",
    "points": {
      "a": 4,
      "o": 0,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "PH",
    "name": "Filipiny",
    "continent": "Azja",
    "image": "./assets/countries/azja/filipiny.webp",
    "points": {
      "a": 3,
      "o": 1,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "HK",
    "name": "Hongkong",
    "continent": "Azja",
    "image": "./assets/countries/azja/hongkong.webp",
    "points": {
      "a": 3,
      "o": 1,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "TJ",
    "name": "Tadżykistan",
    "continent": "Azja",
    "image": "./assets/countries/azja/tadzykistan.webp",
    "points": {
      "a": 3,
      "o": 1,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "AF",
    "name": "Afganistan",
    "continent": "Azja",
    "image": "./assets/countries/azja/afganistan.webp",
    "points": {
      "a": 1,
      "o": 3,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "BN",
    "name": "Brunei",
    "continent": "Azja",
    "image": "./assets/countries/azja/brunei.webp",
    "points": {
      "a": 1,
      "o": 3,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "QA",
    "name": "Katar",
    "continent": "Azja",
    "image": "./assets/countries/azja/katar.webp",
    "points": {
      "a": 0,
      "o": 4,
      "p": 0
    },
    "flagBounds": [56, 251, 448, 179]
  },
  {
    "id": "LB",
    "name": "Liban",
    "continent": "Azja",
    "image": "./assets/countries/azja/liban.webp",
    "points": {
      "a": 0,
      "o": 4,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "SY",
    "name": "Syria",
    "continent": "Azja",
    "image": "./assets/countries/azja/syria.webp",
    "points": {
      "a": 0,
      "o": 4,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "BD",
    "name": "Bangladesz",
    "continent": "Azja",
    "image": "./assets/countries/azja/bangladesz.webp",
    "points": {
      "a": 2,
      "o": 1,
      "p": 0
    },
    "flagBounds": [56, 205, 448, 271]
  },
  {
    "id": "BT",
    "name": "Bhutan",
    "continent": "Azja",
    "image": "./assets/countries/azja/bhutan.webp",
    "points": {
      "a": 2,
      "o": 1,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 300]
  },
  {
    "id": "MY",
    "name": "Malezja",
    "continent": "Azja",
    "image": "./assets/countries/azja/malezja.webp",
    "points": {
      "a": 2,
      "o": 1,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "SG",
    "name": "Singapur",
    "continent": "Azja",
    "image": "./assets/countries/azja/singapur.webp",
    "points": {
      "a": 2,
      "o": 1,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "AE",
    "name": "Zjednoczone Emiraty Arabskie",
    "continent": "Azja",
    "image": "./assets/countries/azja/zjednoczone-emiraty-arabskie.webp",
    "points": {
      "a": 2,
      "o": 1,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "KG",
    "name": "Kirgistan",
    "continent": "Azja",
    "image": "./assets/countries/azja/kirgistan.webp",
    "points": {
      "a": 1,
      "o": 2,
      "p": 0
    },
    "flagBounds": [56, 205, 448, 271]
  },
  {
    "id": "TW",
    "name": "Tajwan",
    "continent": "Azja",
    "image": "./assets/countries/azja/tajwan.webp",
    "points": {
      "a": 0,
      "o": 3,
      "p": 0
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "TL",
    "name": "Timor Wschodni",
    "continent": "Azja",
    "image": "./assets/countries/azja/timor-wschodni.webp",
    "points": {
      "a": 0,
      "o": 3,
      "p": 0
    },
    "flagBounds": [56, 227, 448, 226]
  },
  {
    "id": "ID",
    "name": "Indonezja",
    "continent": "Azja",
    "image": "./assets/countries/azja/indonezja.webp",
    "points": {
      "a": 2,
      "o": 0,
      "p": 1
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "JO",
    "name": "Jordania",
    "continent": "Azja",
    "image": "./assets/countries/azja/jordania.webp",
    "points": {
      "a": 1,
      "o": 0,
      "p": 3
    },
    "flagBounds": [56, 227, 448, 227]
  },
  {
    "id": "MO",
    "name": "Makau",
    "continent": "Azja",
    "image": "./assets/countries/azja/makau.webp",
    "points": {
      "a": 1,
      "o": 1,
      "p": 1
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "BH",
    "name": "Bahrajn",
    "continent": "Azja",
    "image": "./assets/countries/azja/bahrajn.webp",
    "points": {
      "a": 0,
      "o": 2,
      "p": 1
    },
    "flagBounds": [56, 205, 448, 271]
  },
  {
    "id": "KH",
    "name": "Kambodża",
    "continent": "Azja",
    "image": "./assets/countries/azja/kambodza.webp",
    "points": {
      "a": 0,
      "o": 2,
      "p": 1
    },
    "flagBounds": [56, 196, 448, 289]
  },
  {
    "id": "KW",
    "name": "Kuwejt",
    "continent": "Azja",
    "image": "./assets/countries/azja/kuwejt.webp",
    "points": {
      "a": 0,
      "o": 1,
      "p": 3
    },
    "flagBounds": [56, 227, 448, 226]
  },
  {
    "id": "NP",
    "name": "Nepal",
    "continent": "Azja",
    "image": "./assets/countries/azja/nepal.webp",
    "points": {
      "a": 0,
      "o": 1,
      "p": 3
    },
    "flagBounds": [155, 188, 249, 306]
  },
  {
    "id": "TH",
    "name": "Tajlandia",
    "continent": "Azja",
    "image": "./assets/countries/azja/tajlandia.webp",
    "points": {
      "a": 0,
      "o": 2,
      "p": 1
    },
    "flagBounds": [56, 190, 448, 301]
  },
  {
    "id": "UZ",
    "name": "Uzbekistan",
    "continent": "Azja",
    "image": "./assets/countries/azja/uzbekistan.webp",
    "points": {
      "a": 0,
      "o": 2,
      "p": 1
    },
    "flagBounds": [56, 227, 448, 227]
  }
];
  const continents = ['Europa','Ameryka Południowa','Oceania','Afryka','Ameryka Północna','Azja'];
  const defaults = ['PL','BR'];
  list.forEach(country=>{Object.freeze(country.points);Object.freeze(country.flagBounds);Object.freeze(country);});
  Object.freeze(list);Object.freeze(continents);Object.freeze(defaults);
  const byId = new Map(list.map(country=>[country.id,country]));
  const catalog=Object.freeze({list,continents,defaults,get:id=>byId.get(id)});
  if(typeof module==='object'&&module.exports)module.exports=catalog;
  else root.CountryCatalog=catalog;
})(typeof globalThis!=='undefined'?globalThis:this);
