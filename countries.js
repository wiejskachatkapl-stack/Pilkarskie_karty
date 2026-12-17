'use strict';
// Reprezentacje z dostarczonego arkusza. Kolejność i podział według arkusza.
(function(root){
  const list = [
  {
    "id": "LT",
    "name": "Litwa",
    "continent": "Europa",
    "image": "./assets/countries/europa/litwa.webp"
  },
  {
    "id": "NL",
    "name": "Holandia",
    "continent": "Europa",
    "image": "./assets/countries/europa/holandia.webp"
  },
  {
    "id": "ES",
    "name": "Hiszpania",
    "continent": "Europa",
    "image": "./assets/countries/europa/hiszpania.webp"
  },
  {
    "id": "BA",
    "name": "Bośnia i Hercegowina",
    "continent": "Europa",
    "image": "./assets/countries/europa/bosnia-i-hercegowina.webp"
  },
  {
    "id": "FI",
    "name": "Finlandia",
    "continent": "Europa",
    "image": "./assets/countries/europa/finlandia.webp"
  },
  {
    "id": "XK",
    "name": "Kosowo",
    "continent": "Europa",
    "image": "./assets/countries/europa/kosowo.webp"
  },
  {
    "id": "IT",
    "name": "Włochy",
    "continent": "Europa",
    "image": "./assets/countries/europa/wlochy.webp"
  },
  {
    "id": "PT",
    "name": "Portugalia",
    "continent": "Europa",
    "image": "./assets/countries/europa/portugalia.webp"
  },
  {
    "id": "HR",
    "name": "Chorwacja",
    "continent": "Europa",
    "image": "./assets/countries/europa/chorwacja.webp"
  },
  {
    "id": "HU",
    "name": "Węgry",
    "continent": "Europa",
    "image": "./assets/countries/europa/wegry.webp"
  },
  {
    "id": "DK",
    "name": "Dania",
    "continent": "Europa",
    "image": "./assets/countries/europa/dania.webp"
  },
  {
    "id": "IS",
    "name": "Islandia",
    "continent": "Europa",
    "image": "./assets/countries/europa/islandia.webp"
  },
  {
    "id": "SE",
    "name": "Szwecja",
    "continent": "Europa",
    "image": "./assets/countries/europa/szwecja.webp"
  },
  {
    "id": "DE",
    "name": "Niemcy",
    "continent": "Europa",
    "image": "./assets/countries/europa/niemcy.webp"
  },
  {
    "id": "RO",
    "name": "Rumunia",
    "continent": "Europa",
    "image": "./assets/countries/europa/rumunia.webp"
  },
  {
    "id": "GR",
    "name": "Grecja",
    "continent": "Europa",
    "image": "./assets/countries/europa/grecja.webp"
  },
  {
    "id": "LV",
    "name": "Łotwa",
    "continent": "Europa",
    "image": "./assets/countries/europa/lotwa.webp"
  },
  {
    "id": "NO",
    "name": "Norwegia",
    "continent": "Europa",
    "image": "./assets/countries/europa/norwegia.webp"
  },
  {
    "id": "RU",
    "name": "Rosja",
    "continent": "Europa",
    "image": "./assets/countries/europa/rosja.webp"
  },
  {
    "id": "SI",
    "name": "Słowenia",
    "continent": "Europa",
    "image": "./assets/countries/europa/slowenia.webp"
  },
  {
    "id": "BG",
    "name": "Bułgaria",
    "continent": "Europa",
    "image": "./assets/countries/europa/bulgaria.webp"
  },
  {
    "id": "FR",
    "name": "Francja",
    "continent": "Europa",
    "image": "./assets/countries/europa/francja.webp"
  },
  {
    "id": "GB-NIR",
    "name": "Irlandia Północna",
    "continent": "Europa",
    "image": "./assets/countries/europa/irlandia-polnocna.webp"
  },
  {
    "id": "PL",
    "name": "Polska",
    "continent": "Europa",
    "image": "./assets/countries/europa/polska.webp"
  },
  {
    "id": "TR",
    "name": "Turcja",
    "continent": "Europa",
    "image": "./assets/countries/europa/turcja.webp"
  },
  {
    "id": "GB-WLS",
    "name": "Walia",
    "continent": "Europa",
    "image": "./assets/countries/europa/walia.webp"
  },
  {
    "id": "ME",
    "name": "Czarnogóra",
    "continent": "Europa",
    "image": "./assets/countries/europa/czarnogora.webp"
  },
  {
    "id": "RS",
    "name": "Serbia",
    "continent": "Europa",
    "image": "./assets/countries/europa/serbia.webp"
  },
  {
    "id": "UA",
    "name": "Ukraina",
    "continent": "Europa",
    "image": "./assets/countries/europa/ukraina.webp"
  },
  {
    "id": "AM",
    "name": "Armenia",
    "continent": "Europa",
    "image": "./assets/countries/europa/armenia.webp"
  },
  {
    "id": "BE",
    "name": "Belgia",
    "continent": "Europa",
    "image": "./assets/countries/europa/belgia.webp"
  },
  {
    "id": "MK",
    "name": "Macedonia",
    "continent": "Europa",
    "image": "./assets/countries/europa/macedonia.webp"
  },
  {
    "id": "CZ",
    "name": "Czechy",
    "continent": "Europa",
    "image": "./assets/countries/europa/czechy.webp"
  },
  {
    "id": "VA",
    "name": "Watykan",
    "continent": "Europa",
    "image": "./assets/countries/europa/watykan.webp"
  },
  {
    "id": "GB-ENG",
    "name": "Anglia",
    "continent": "Europa",
    "image": "./assets/countries/europa/anglia.webp"
  },
  {
    "id": "AZ",
    "name": "Azerbejdżan",
    "continent": "Europa",
    "image": "./assets/countries/europa/azerbejdzan.webp"
  },
  {
    "id": "IL",
    "name": "Izrael",
    "continent": "Europa",
    "image": "./assets/countries/europa/izrael.webp"
  },
  {
    "id": "AT",
    "name": "Austria",
    "continent": "Europa",
    "image": "./assets/countries/europa/austria.webp"
  },
  {
    "id": "GB-SCT",
    "name": "Szkocja",
    "continent": "Europa",
    "image": "./assets/countries/europa/szkocja.webp"
  },
  {
    "id": "EE",
    "name": "Estonia",
    "continent": "Europa",
    "image": "./assets/countries/europa/estonia.webp"
  },
  {
    "id": "AD",
    "name": "Andora",
    "continent": "Europa",
    "image": "./assets/countries/europa/andora.webp"
  },
  {
    "id": "BY",
    "name": "Białoruś",
    "continent": "Europa",
    "image": "./assets/countries/europa/bialorus.webp"
  },
  {
    "id": "IE",
    "name": "Irlandia",
    "continent": "Europa",
    "image": "./assets/countries/europa/irlandia.webp"
  },
  {
    "id": "CY",
    "name": "Cypr",
    "continent": "Europa",
    "image": "./assets/countries/europa/cypr.webp"
  },
  {
    "id": "SM",
    "name": "San Marino",
    "continent": "Europa",
    "image": "./assets/countries/europa/san-marino.webp"
  },
  {
    "id": "GE",
    "name": "Gruzja",
    "continent": "Europa",
    "image": "./assets/countries/europa/gruzja.webp"
  },
  {
    "id": "FO",
    "name": "Wyspy Owcze",
    "continent": "Europa",
    "image": "./assets/countries/europa/wyspy-owcze.webp"
  },
  {
    "id": "LI",
    "name": "Liechtenstein",
    "continent": "Europa",
    "image": "./assets/countries/europa/liechtenstein.webp"
  },
  {
    "id": "MT",
    "name": "Malta",
    "continent": "Europa",
    "image": "./assets/countries/europa/malta.webp"
  },
  {
    "id": "LU",
    "name": "Luksemburg",
    "continent": "Europa",
    "image": "./assets/countries/europa/luksemburg.webp"
  },
  {
    "id": "AL",
    "name": "Albania",
    "continent": "Europa",
    "image": "./assets/countries/europa/albania.webp"
  },
  {
    "id": "SK",
    "name": "Słowacja",
    "continent": "Europa",
    "image": "./assets/countries/europa/slowacja.webp"
  },
  {
    "id": "KZ",
    "name": "Kazachstan",
    "continent": "Europa",
    "image": "./assets/countries/europa/kazachstan.webp"
  },
  {
    "id": "MD",
    "name": "Mołdawia",
    "continent": "Europa",
    "image": "./assets/countries/europa/moldawia.webp"
  },
  {
    "id": "MC",
    "name": "Monako",
    "continent": "Europa",
    "image": "./assets/countries/europa/monako.webp"
  },
  {
    "id": "CH",
    "name": "Szwajcaria",
    "continent": "Europa",
    "image": "./assets/countries/europa/szwajcaria.webp"
  },
  {
    "id": "BR",
    "name": "Brazylia",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/brazylia.webp"
  },
  {
    "id": "AR",
    "name": "Argentyna",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/argentyna.webp"
  },
  {
    "id": "CL",
    "name": "Chile",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/chile.webp"
  },
  {
    "id": "PE",
    "name": "Peru",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/peru.webp"
  },
  {
    "id": "PY",
    "name": "Paragwaj",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/paragwaj.webp"
  },
  {
    "id": "UY",
    "name": "Urugwaj",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/urugwaj.webp"
  },
  {
    "id": "EC",
    "name": "Ekwador",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/ekwador.webp"
  },
  {
    "id": "CO",
    "name": "Kolumbia",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/kolumbia.webp"
  },
  {
    "id": "VE",
    "name": "Wenezuela",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/wenezuela.webp"
  },
  {
    "id": "BO",
    "name": "Boliwia",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/boliwia.webp"
  },
  {
    "id": "SR",
    "name": "Surinam",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/surinam.webp"
  },
  {
    "id": "GY",
    "name": "Gujana",
    "continent": "Ameryka Południowa",
    "image": "./assets/countries/ameryka-poludniowa/gujana.webp"
  },
  {
    "id": "NZ",
    "name": "Nowa Zelandia",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/nowa-zelandia.webp"
  },
  {
    "id": "TV",
    "name": "Tuvalu",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/tuvalu.webp"
  },
  {
    "id": "AU-TAS",
    "name": "Tasmania",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/tasmania.webp"
  },
  {
    "id": "VU",
    "name": "Vanuatu",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/vanuatu.webp"
  },
  {
    "id": "PF",
    "name": "Polinezja Francuska",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/polinezja-francuska.webp"
  },
  {
    "id": "NU",
    "name": "Niue",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/niue.webp"
  },
  {
    "id": "PN",
    "name": "Pitcairn",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/pitcairn.webp"
  },
  {
    "id": "NC",
    "name": "Nowa Kaledonia",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/nowa-kaledonia.webp"
  },
  {
    "id": "CK",
    "name": "Wyspy Cooka",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/wyspy-cooka.webp"
  },
  {
    "id": "MP",
    "name": "Mariany Północne",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/mariany-polnocne.webp"
  },
  {
    "id": "FJ",
    "name": "Fidżi",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/fidzi.webp"
  },
  {
    "id": "NR",
    "name": "Nauru",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/nauru.webp"
  },
  {
    "id": "PW",
    "name": "Palau",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/palau.webp"
  },
  {
    "id": "PG",
    "name": "Papua Nowa Gwinea",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/papua-nowa-gwinea.webp"
  },
  {
    "id": "WS",
    "name": "Samoa",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/samoa.webp"
  },
  {
    "id": "WF",
    "name": "Wallis i Futuna",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/wallis-i-futuna.webp"
  },
  {
    "id": "FM",
    "name": "Mikronezja",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/mikronezja.webp"
  },
  {
    "id": "AS",
    "name": "Samoa Amerykańskie",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/samoa-amerykanskie.webp"
  },
  {
    "id": "TO",
    "name": "Tonga",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/tonga.webp"
  },
  {
    "id": "KI",
    "name": "Kiribati",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/kiribati.webp"
  },
  {
    "id": "MH",
    "name": "Wyspy Marshalla",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/wyspy-marshalla.webp"
  },
  {
    "id": "GU",
    "name": "Guam",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/guam.webp"
  },
  {
    "id": "SB",
    "name": "Wyspy Salomona",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/wyspy-salomona.webp"
  },
  {
    "id": "TK",
    "name": "Tokelau",
    "continent": "Oceania",
    "image": "./assets/countries/oceania/tokelau.webp"
  },
  {
    "id": "ZA",
    "name": "RPA",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/rpa.webp"
  },
  {
    "id": "GH",
    "name": "Ghana",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/ghana.webp"
  },
  {
    "id": "CM",
    "name": "Kamerun",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/kamerun.webp"
  },
  {
    "id": "DJ",
    "name": "Dżibuti",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/dzibuti.webp"
  },
  {
    "id": "SN",
    "name": "Senegal",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/senegal.webp"
  },
  {
    "id": "NG",
    "name": "Nigeria",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/nigeria.webp"
  },
  {
    "id": "KE",
    "name": "Kenia",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/kenia.webp"
  },
  {
    "id": "DZ",
    "name": "Algieria",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/algieria.webp"
  },
  {
    "id": "TZ",
    "name": "Tanzania",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/tanzania.webp"
  },
  {
    "id": "SC",
    "name": "Seszele",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/seszele.webp"
  },
  {
    "id": "SZ",
    "name": "Suazi",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/suazi.webp"
  },
  {
    "id": "BW",
    "name": "Botswana",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/botswana.webp"
  },
  {
    "id": "CD",
    "name": "DR Kongo",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/dr-kongo.webp"
  },
  {
    "id": "BF",
    "name": "Burkina Faso",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/burkina-faso.webp"
  },
  {
    "id": "ET",
    "name": "Etiopia",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/etiopia.webp"
  },
  {
    "id": "GN",
    "name": "Gwinea",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/gwinea.webp"
  },
  {
    "id": "ST",
    "name": "Wyspy Świętego Tomasza i Książęca",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/wyspy-swietego-tomasza-i-ksiazeca.webp"
  },
  {
    "id": "ER",
    "name": "Erytrea",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/erytrea.webp"
  },
  {
    "id": "LS",
    "name": "Lesoto",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/lesoto.webp"
  },
  {
    "id": "MW",
    "name": "Malawi",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/malawi.webp"
  },
  {
    "id": "ML",
    "name": "Mali",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/mali.webp"
  },
  {
    "id": "SO",
    "name": "Somalia",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/somalia.webp"
  },
  {
    "id": "AO",
    "name": "Angola",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/angola.webp"
  },
  {
    "id": "CV",
    "name": "Republika Zielonego Przylądka",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/republika-zielonego-przyladka.webp"
  },
  {
    "id": "MG",
    "name": "Madagaskar",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/madagaskar.webp"
  },
  {
    "id": "KM",
    "name": "Komory",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/komory.webp"
  },
  {
    "id": "EG",
    "name": "Egipt",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/egipt.webp"
  },
  {
    "id": "TG",
    "name": "Togo",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/togo.webp"
  },
  {
    "id": "MA",
    "name": "Maroko",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/maroko.webp"
  },
  {
    "id": "GM",
    "name": "Gambia",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/gambia.webp"
  },
  {
    "id": "NA",
    "name": "Namibia",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/namibia.webp"
  },
  {
    "id": "BI",
    "name": "Burundi",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/burundi.webp"
  },
  {
    "id": "GW",
    "name": "Gwinea-Bissau",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/gwinea-bissau.webp"
  },
  {
    "id": "SD",
    "name": "Sudan",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/sudan.webp"
  },
  {
    "id": "LR",
    "name": "Liberia",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/liberia.webp"
  },
  {
    "id": "MR",
    "name": "Mauretania",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/mauretania.webp"
  },
  {
    "id": "UG",
    "name": "Uganda",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/uganda.webp"
  },
  {
    "id": "SL",
    "name": "Sierra Leone",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/sierra-leone.webp"
  },
  {
    "id": "SS",
    "name": "Sudan Południowy",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/sudan-poludniowy.webp"
  },
  {
    "id": "ZM",
    "name": "Zambia",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/zambia.webp"
  },
  {
    "id": "BJ",
    "name": "Benin",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/benin.webp"
  },
  {
    "id": "GA",
    "name": "Gabon",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/gabon.webp"
  },
  {
    "id": "CG",
    "name": "Kongo",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/kongo.webp"
  },
  {
    "id": "LY",
    "name": "Libia",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/libia.webp"
  },
  {
    "id": "MZ",
    "name": "Mozambik",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/mozambik.webp"
  },
  {
    "id": "MU",
    "name": "Mauritius",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/mauritius.webp"
  },
  {
    "id": "TD",
    "name": "Czad",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/czad.webp"
  },
  {
    "id": "GQ",
    "name": "Gwinea Równikowa",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/gwinea-rownikowa.webp"
  },
  {
    "id": "NE",
    "name": "Niger",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/niger.webp"
  },
  {
    "id": "CF",
    "name": "Republika Środkowoafrykańska",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/republika-srodkowoafrykanska.webp"
  },
  {
    "id": "RW",
    "name": "Rwanda",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/rwanda.webp"
  },
  {
    "id": "TN",
    "name": "Tunezja",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/tunezja.webp"
  },
  {
    "id": "CI",
    "name": "Wybrzeże Kości Słoniowej",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/wybrzeze-kosci-sloniowej.webp"
  },
  {
    "id": "ZW",
    "name": "Zimbabwe",
    "continent": "Afryka",
    "image": "./assets/countries/afryka/zimbabwe.webp"
  },
  {
    "id": "TT",
    "name": "Trynidad i Tobago",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/trynidad-i-tobago.webp"
  },
  {
    "id": "MX",
    "name": "Meksyk",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/meksyk.webp"
  },
  {
    "id": "HT",
    "name": "Haiti",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/haiti.webp"
  },
  {
    "id": "AG",
    "name": "Antigua i Barbuda",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/antigua-i-barbuda.webp"
  },
  {
    "id": "BM",
    "name": "Bermudy",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/bermudy.webp"
  },
  {
    "id": "MS",
    "name": "Montserrat",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/montserrat.webp"
  },
  {
    "id": "PA",
    "name": "Panama",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/panama.webp"
  },
  {
    "id": "DM",
    "name": "Dominika",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/dominika.webp"
  },
  {
    "id": "JM",
    "name": "Jamajka",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/jamajka.webp"
  },
  {
    "id": "TC",
    "name": "Turks i Caicos",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/turks-i-caicos.webp"
  },
  {
    "id": "GT",
    "name": "Gwatemala",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/gwatemala.webp"
  },
  {
    "id": "KN",
    "name": "Saint Kitts i Nevis",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/saint-kitts-i-nevis.webp"
  },
  {
    "id": "BL",
    "name": "Saint-Barthélemy",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/saint-barthelemy.webp"
  },
  {
    "id": "PM",
    "name": "Saint-Pierre i Miquelon",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/saint-pierre-i-miquelon.webp"
  },
  {
    "id": "SV",
    "name": "Salwador",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/salwador.webp"
  },
  {
    "id": "GP",
    "name": "Gwadelupa",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/gwadelupa.webp"
  },
  {
    "id": "CU",
    "name": "Kuba",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/kuba.webp"
  },
  {
    "id": "MQ",
    "name": "Martynika",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/martynika.webp"
  },
  {
    "id": "MF",
    "name": "Saint Martin",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/saint-martin.webp"
  },
  {
    "id": "CA",
    "name": "Kanada",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/kanada.webp"
  },
  {
    "id": "AN",
    "name": "Antyle Holenderskie",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/antyle-holenderskie.webp"
  },
  {
    "id": "US",
    "name": "USA",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/usa.webp"
  },
  {
    "id": "CW",
    "name": "Curaçao",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/curacao.webp"
  },
  {
    "id": "VI",
    "name": "Amerykańskie Wyspy Dziewicze",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/amerykanskie-wyspy-dziewicze.webp"
  },
  {
    "id": "GL",
    "name": "Grenlandia",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/grenlandia.webp"
  },
  {
    "id": "CR",
    "name": "Kostaryka",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/kostaryka.webp"
  },
  {
    "id": "AI",
    "name": "Anguilla",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/anguilla.webp"
  },
  {
    "id": "BZ",
    "name": "Belize",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/belize.webp"
  },
  {
    "id": "LC",
    "name": "Saint Lucia",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/saint-lucia.webp"
  },
  {
    "id": "VG",
    "name": "Brytyjskie Wyspy Dziewicze",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/brytyjskie-wyspy-dziewicze.webp"
  },
  {
    "id": "GD",
    "name": "Grenada",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/grenada.webp"
  },
  {
    "id": "KY",
    "name": "Kajmany",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/kajmany.webp"
  },
  {
    "id": "AW",
    "name": "Aruba",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/aruba.webp"
  },
  {
    "id": "NI",
    "name": "Nikaragua",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/nikaragua.webp"
  },
  {
    "id": "DO",
    "name": "Dominikana",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/dominikana.webp"
  },
  {
    "id": "VC",
    "name": "Saint Vincent i Grenadyny",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/saint-vincent-i-grenadyny.webp"
  },
  {
    "id": "HN",
    "name": "Honduras",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/honduras.webp"
  },
  {
    "id": "BS",
    "name": "Bahamy",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/bahamy.webp"
  },
  {
    "id": "PR",
    "name": "Portoryko",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/portoryko.webp"
  },
  {
    "id": "BB",
    "name": "Barbados",
    "continent": "Ameryka Północna",
    "image": "./assets/countries/ameryka-polnocna/barbados.webp"
  },
  {
    "id": "SA",
    "name": "Arabia Saudyjska",
    "continent": "Azja",
    "image": "./assets/countries/azja/arabia-saudyjska.webp"
  },
  {
    "id": "KP",
    "name": "Korea Północna",
    "continent": "Azja",
    "image": "./assets/countries/azja/korea-polnocna.webp"
  },
  {
    "id": "IR",
    "name": "Iran",
    "continent": "Azja",
    "image": "./assets/countries/azja/iran.webp"
  },
  {
    "id": "AU",
    "name": "Australia",
    "continent": "Azja",
    "image": "./assets/countries/azja/australia.webp"
  },
  {
    "id": "CN",
    "name": "Chiny",
    "continent": "Azja",
    "image": "./assets/countries/azja/chiny.webp"
  },
  {
    "id": "YE",
    "name": "Jemen",
    "continent": "Azja",
    "image": "./assets/countries/azja/jemen.webp"
  },
  {
    "id": "IQ",
    "name": "Irak",
    "continent": "Azja",
    "image": "./assets/countries/azja/irak.webp"
  },
  {
    "id": "OM",
    "name": "Oman",
    "continent": "Azja",
    "image": "./assets/countries/azja/oman.webp"
  },
  {
    "id": "TM",
    "name": "Turkmenistan",
    "continent": "Azja",
    "image": "./assets/countries/azja/turkmenistan.webp"
  },
  {
    "id": "PS",
    "name": "Palestyna",
    "continent": "Azja",
    "image": "./assets/countries/azja/palestyna.webp"
  },
  {
    "id": "MN",
    "name": "Mongolia",
    "continent": "Azja",
    "image": "./assets/countries/azja/mongolia.webp"
  },
  {
    "id": "PK",
    "name": "Pakistan",
    "continent": "Azja",
    "image": "./assets/countries/azja/pakistan.webp"
  },
  {
    "id": "LK",
    "name": "Sri Lanka",
    "continent": "Azja",
    "image": "./assets/countries/azja/sri-lanka.webp"
  },
  {
    "id": "KR",
    "name": "Korea Południowa",
    "continent": "Azja",
    "image": "./assets/countries/azja/korea-poludniowa.webp"
  },
  {
    "id": "VN",
    "name": "Wietnam",
    "continent": "Azja",
    "image": "./assets/countries/azja/wietnam.webp"
  },
  {
    "id": "IN",
    "name": "Indie",
    "continent": "Azja",
    "image": "./assets/countries/azja/indie.webp"
  },
  {
    "id": "MV",
    "name": "Malediwy",
    "continent": "Azja",
    "image": "./assets/countries/azja/malediwy.webp"
  },
  {
    "id": "LA",
    "name": "Laos",
    "continent": "Azja",
    "image": "./assets/countries/azja/laos.webp"
  },
  {
    "id": "MM",
    "name": "Birma",
    "continent": "Azja",
    "image": "./assets/countries/azja/birma.webp"
  },
  {
    "id": "JP",
    "name": "Japonia",
    "continent": "Azja",
    "image": "./assets/countries/azja/japonia.webp"
  },
  {
    "id": "PH",
    "name": "Filipiny",
    "continent": "Azja",
    "image": "./assets/countries/azja/filipiny.webp"
  },
  {
    "id": "HK",
    "name": "Hongkong",
    "continent": "Azja",
    "image": "./assets/countries/azja/hongkong.webp"
  },
  {
    "id": "TJ",
    "name": "Tadżykistan",
    "continent": "Azja",
    "image": "./assets/countries/azja/tadzykistan.webp"
  },
  {
    "id": "AF",
    "name": "Afganistan",
    "continent": "Azja",
    "image": "./assets/countries/azja/afganistan.webp"
  },
  {
    "id": "BN",
    "name": "Brunei",
    "continent": "Azja",
    "image": "./assets/countries/azja/brunei.webp"
  },
  {
    "id": "QA",
    "name": "Katar",
    "continent": "Azja",
    "image": "./assets/countries/azja/katar.webp"
  },
  {
    "id": "LB",
    "name": "Liban",
    "continent": "Azja",
    "image": "./assets/countries/azja/liban.webp"
  },
  {
    "id": "SY",
    "name": "Syria",
    "continent": "Azja",
    "image": "./assets/countries/azja/syria.webp"
  },
  {
    "id": "BD",
    "name": "Bangladesz",
    "continent": "Azja",
    "image": "./assets/countries/azja/bangladesz.webp"
  },
  {
    "id": "BT",
    "name": "Bhutan",
    "continent": "Azja",
    "image": "./assets/countries/azja/bhutan.webp"
  },
  {
    "id": "MY",
    "name": "Malezja",
    "continent": "Azja",
    "image": "./assets/countries/azja/malezja.webp"
  },
  {
    "id": "SG",
    "name": "Singapur",
    "continent": "Azja",
    "image": "./assets/countries/azja/singapur.webp"
  },
  {
    "id": "AE",
    "name": "Zjednoczone Emiraty Arabskie",
    "continent": "Azja",
    "image": "./assets/countries/azja/zjednoczone-emiraty-arabskie.webp"
  },
  {
    "id": "KG",
    "name": "Kirgistan",
    "continent": "Azja",
    "image": "./assets/countries/azja/kirgistan.webp"
  },
  {
    "id": "TW",
    "name": "Tajwan",
    "continent": "Azja",
    "image": "./assets/countries/azja/tajwan.webp"
  },
  {
    "id": "TL",
    "name": "Timor Wschodni",
    "continent": "Azja",
    "image": "./assets/countries/azja/timor-wschodni.webp"
  },
  {
    "id": "ID",
    "name": "Indonezja",
    "continent": "Azja",
    "image": "./assets/countries/azja/indonezja.webp"
  },
  {
    "id": "JO",
    "name": "Jordania",
    "continent": "Azja",
    "image": "./assets/countries/azja/jordania.webp"
  },
  {
    "id": "MO",
    "name": "Makau",
    "continent": "Azja",
    "image": "./assets/countries/azja/makau.webp"
  },
  {
    "id": "BH",
    "name": "Bahrajn",
    "continent": "Azja",
    "image": "./assets/countries/azja/bahrajn.webp"
  },
  {
    "id": "KH",
    "name": "Kambodża",
    "continent": "Azja",
    "image": "./assets/countries/azja/kambodza.webp"
  },
  {
    "id": "KW",
    "name": "Kuwejt",
    "continent": "Azja",
    "image": "./assets/countries/azja/kuwejt.webp"
  },
  {
    "id": "NP",
    "name": "Nepal",
    "continent": "Azja",
    "image": "./assets/countries/azja/nepal.webp"
  },
  {
    "id": "TH",
    "name": "Tajlandia",
    "continent": "Azja",
    "image": "./assets/countries/azja/tajlandia.webp"
  },
  {
    "id": "UZ",
    "name": "Uzbekistan",
    "continent": "Azja",
    "image": "./assets/countries/azja/uzbekistan.webp"
  }
];
  const continents = ['Europa','Ameryka Południowa','Oceania','Afryka','Ameryka Północna','Azja'];
  const defaults = ['PL','BR'];
  list.forEach(Object.freeze);
  Object.freeze(list);Object.freeze(continents);Object.freeze(defaults);
  const byId = new Map(list.map(country=>[country.id,country]));
  const catalog=Object.freeze({list,continents,defaults,get:id=>byId.get(id)});
  if(typeof module==='object'&&module.exports)module.exports=catalog;
  else root.CountryCatalog=catalog;
})(typeof globalThis!=='undefined'?globalThis:this);
