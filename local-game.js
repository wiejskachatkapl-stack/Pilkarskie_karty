'use strict';
// Lokalna warstwa danych. Później można zastąpić ją adapterem Firebase.
(function(root) {
  const catalog=typeof module==='object'&&module.exports?require('./countries.js'):root.CountryCatalog;
  function createStore(storage, random = Math.random, scope = 'pgk-local-v1002:') {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const teamOf=(player,slot)=>catalog.get(player?.teamId)||catalog.get(catalog.defaults[slot]);
    // Tymczasowa pula testowa: każdy typ ma takie samo prawdopodobieństwo.
    const cardTypes = [
      {type:'obrona-1',name:'+1 OBRONA',image:'./assets/cards/obrona-1.webp'},
      {type:'obrona-2',name:'+2 OBRONA',image:'./assets/cards/obrona-2.webp'},
      {type:'obrona-3',name:'+3 OBRONA',image:'./assets/cards/obrona-3.webp'},
      {type:'obrona-minus-1',name:'−1 OBRONA',image:'./assets/cards/obrona-minus-1.webp'},
      {type:'obrona-minus-2',name:'−2 OBRONA',image:'./assets/cards/obrona-minus-2.webp'},
      {type:'atak-1',name:'+1 ATAK',image:'./assets/cards/atak-1.webp'},
      {type:'atak-2',name:'+2 ATAK',image:'./assets/cards/atak-2.webp'},
      {type:'spalony',name:'SPALONY',image:'./assets/cards/spalony.webp'},
      {type:'karny',name:'KARNY',image:'./assets/cards/karny.webp'}
    ];
    const CARD_VERSION=2;
    const CARD_LIMIT=5;
    const roomKey = code => scope + 'room:' + code;
    const randomString = (n, chars) => Array.from({length:n},()=>chars[Math.floor(random()*chars.length)]).join('');
    function codeOf(raw){return String(raw||'').trim().toUpperCase();}
    function load(code){const item=storage.getItem(roomKey(code));return item?JSON.parse(item):null;}
    function save(room){storage.setItem(roomKey(room.code),JSON.stringify(room));}
    function nickOf(raw) {
      const nick=typeof raw==='string'?raw.trim():'';
      if(!nick||nick.length>24||/[\u0000-\u001F\u007F]/.test(nick))throw Error('Wpisz nick od 1 do 24 znaków.');
      return nick;
    }
    function newCard(){
      const type=cardTypes[Math.floor(random()*cardTypes.length)];
      return {id:randomString(12,'0123456789abcdef'),...type};
    }
    function initialHand(){return Array.from({length:CARD_LIMIT},()=>newCard());}
    function newPlayer(nick,slot){return {nick,teamId:catalog.defaults[slot],token:randomString(40,'0123456789abcdef'),hand:initialHand()};}
    function migrateCards(room){
      // Jednorazowe rozdanie po aktualizacji do pełnej puli dziewięciu typów.
      // Kolejne odświeżenia zachowują rozdanie, pokój i wynik.
      if(room.cardVersion===CARD_VERSION)return false;
      for(const player of room.players)if(player)player.hand=initialHand();
      room.cardVersion=CARD_VERSION;
      return true;
    }
    function locate(session) {
      const room=load(codeOf(session?.code));
      if(!room)throw Error('Pokój nie istnieje w tej przeglądarce.');
      const slot=room.players.findIndex(p=>p&&p.token===session?.token);
      if(slot<0)throw Error('Sesja wygasła.');
      if(migrateCards(room))save(room);
      return {room,slot,player:room.players[slot]};
    }
    function snapshot(room,slot) {
      return {code:room.code,slot,nick:room.players[slot].nick,
        players:room.players.map((p,i)=>p?{nick:p.nick,team:teamOf(p,i).name,teamId:teamOf(p,i).id,handCount:p.hand.length}:null),
        teams:room.players.map(teamOf),
        score:room.score,ball:room.ball,hand:room.players[slot].hand,dice:room.dice,notice:room.notice};
    }
    function credentials(room,slot){return {code:room.code,token:room.players[slot].token,state:snapshot(room,slot)};}
    function run(action,data={}) {
      if(action==='create'){
        const nick=nickOf(data.nick);let code;
        do{code=randomString(5,alphabet);}while(load(code));
        const room={code,cardVersion:CARD_VERSION,players:[newPlayer(nick,0),null],score:[0,0],ball:3,dice:null,notice:'Oczekiwanie na drugiego gracza.'};
        save(room);return credentials(room,0);
      }
      if(action==='join'){
        const nick=nickOf(data.nick),room=load(codeOf(data.code));
        if(!room)throw Error('Nie znaleziono pokoju w tej przeglądarce. To lokalny tryb testowy.');
        const slot=room.players.findIndex(p=>!p);
        if(slot<0)throw Error('Pokój jest pełny.');
        if(room.players.some(p=>p?.nick.toLowerCase()===nick.toLowerCase()))throw Error('Ten nick jest już zajęty w tym pokoju.');
        migrateCards(room);
        room.players[slot]=newPlayer(nick,slot);room.notice=nick+' dołączył do pokoju.';
        save(room);return credentials(room,slot);
      }
      const {room,slot,player}=locate(data);
      if(action==='state')return snapshot(room,slot);
      if(action==='setTeam'){
        const team=catalog.get(data.teamId);
        if(!team)throw Error('Nie znaleziono reprezentacji.');
        player.teamId=team.id;
        room.notice=player.nick+' wybrał reprezentację: '+team.name+'.';
      }else if(action==='draw'){
        if(player.hand.length>=CARD_LIMIT)throw Error('Masz już 5 kart.');
        player.hand.push(newCard());
        room.notice=player.nick+' dobrał kartę.';
      }else if(action==='roll'){
        room.dice={value:1+Math.floor(random()*6),nick:player.nick,seq:(Number(room.dice?.seq)||0)+1};
        room.notice=player.nick+' wyrzucił '+room.dice.value+'.';
      }else if(action==='leave'){
        room.players[slot]=null;room.notice=player.nick+' opuścił pokój.';
        if(room.players.some(Boolean))save(room);else storage.removeItem(roomKey(room.code));
        return {ok:true};
      }else throw Error('Nieznana operacja.');
      save(room);return snapshot(room,slot);
    }
    return {run,roomKey};
  }
  if(typeof module==='object'&&module.exports)module.exports={createStore};
  else root.GameStore={createStore};
})(typeof globalThis!=='undefined'?globalThis:this);
