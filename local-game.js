'use strict';
// Lokalna warstwa danych. Później można zastąpić ją adapterem Firebase.
(function(root) {
  const catalog=typeof module==='object'&&module.exports?require('./countries.js'):root.CountryCatalog;
  const matchCards=typeof module==='object'&&module.exports?require('./match-cards.js'):root.MatchCardCatalog;
  function createStore(storage, random = Math.random, scope = 'pgk-local-v1002:', availableTypes = matchCards.list.map(card=>card.type)) {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const teamOf=(player,slot)=>catalog.get(player?.teamId)||catalog.get(catalog.defaults[slot]);
    // Talia wspólna dla jednego pokoju: w tej wersji po jednym egzemplarzu każdego typu.
    // Losowanie bez zwracania; karty nie są kopiowane między graczami.
    const CARD_VERSION=4;
    const CARD_LIMIT=5;
    const available=new Set(availableTypes);
    const cardTypes=matchCards.list.map(card=>card.type).filter(type=>available.has(type));
    const validTypes=new Set(cardTypes);
    const signature=cardTypes.join('|');
    if(cardTypes.length<CARD_LIMIT*2)throw Error('Dostępnych jest tylko '+cardTypes.length+' grafik kart. Potrzeba co najmniej 10. Sprawdź folder assets/cards i połączenie z Internetem.');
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
    function shuffle(types){
      const deck=[...types];
      for(let i=deck.length-1;i>0;i--){
        const j=Math.floor(random()*(i+1));
        [deck[i],deck[j]]=[deck[j],deck[i]];
      }
      return deck;
    }
    function refillDeck(room){
      // Ponowne tasowanie po wyczerpaniu. Karty nadal trzymane przez
      // któregokolwiek gracza nie wracają do talii aż do zwolnienia miejsca.
      const held=new Set(room.players.flatMap(p=>(p?.hand||[]).map(card=>card.type)));
      const roomTypes=new Set((room.cardTypes||signature).split('|'));
      room.deck=shuffle(cardTypes.filter(type=>roomTypes.has(type)&&!held.has(type)));
    }
    function dealOne(room,player){
      if(!Array.isArray(room.deck)||room.deck.length===0)refillDeck(room);
      const type=room.deck.pop(),definition=matchCards.get(type);
      if(!definition||!validTypes.has(type))throw Error('Brak dostępnych kart w talii.');
      const card={id:randomString(12,'0123456789abcdef'),...definition};
      player.hand.push(card);
      return card;
    }
    function fillHand(room,player){while(player.hand.length<CARD_LIMIT)dealOne(room,player);}
    function newPlayer(nick,slot){return {nick,teamId:catalog.defaults[slot],teamReady:false,token:randomString(40,'0123456789abcdef'),hand:[]};}
    const allReady=room=>room.players.every(p=>p?.teamReady===true);
    function addComputer(room,slot){
      const other=1-slot;
      if(room.players[other])throw Error('Drugi gracz jest już w pokoju.');
      const own=teamOf(room.players[slot],slot).id;
      const candidates=catalog.list.filter(team=>team.id!==own);
      const chosen=candidates[Math.floor(random()*candidates.length)];
      const computer=newPlayer('Komputer',other);
      computer.isComputer=true;computer.teamId=chosen.id;computer.teamReady=true;
      room.players[other]=computer;fillHand(room,computer);
      room.botPending=null;
      room.notice='Komputer wybrał reprezentację: '+chosen.name+'.';
    }
    function migrateCards(room){
      // Usuwamy z zapisanych rąk i talii niedostępne lub wycofane typy.
      // Poprawne karty zachowują identyfikatory, wynik i stan meczu pozostają bez zmian.
      const legacy=room.cardVersion!==CARD_VERSION;
      // Wspólny pokój nie może odzyskać wyłączonego typu tylko dlatego,
      // że drugi gracz ma jeszcze jego kopię w pamięci podręcznej.
      const previous=new Set(!legacy&&typeof room.cardTypes==='string'?room.cardTypes.split('|'):cardTypes);
      const usable=cardTypes.filter(type=>previous.has(type));
      if(usable.length<CARD_LIMIT*2)throw Error('Za mało wspólnych grafik kart w tym pokoju. Uruchom grę online i utwórz nowy pokój.');
      const roomSignature=usable.join('|'),roomTypes=new Set(usable);
      let changed=legacy||room.cardTypes!==roomSignature||!Array.isArray(room.deck);
      const held=new Set(),targets=[];
      for(const player of room.players){
        if(!player)continue;
        const old=Array.isArray(player.hand)?player.hand:[];
        const target=legacy||!Array.isArray(player.hand)?CARD_LIMIT:Math.min(CARD_LIMIT,old.length);
        const keep=[];
        for(const card of old){
          if(!card||!roomTypes.has(card.type)||held.has(card.type)||keep.length>=CARD_LIMIT){changed=true;continue;}
          held.add(card.type);
          const def=matchCards.get(card.type);
          if(card.image!==def.image||card.name!==def.name){
            keep.push({id:card.id,...def});changed=true;
          }else keep.push(card);
        }
        player.hand=keep;targets.push([player,target]);
      }
      const seen=new Set(held);
      for(const type of Array.isArray(room.deck)?room.deck:[]){
        if(!roomTypes.has(type)||seen.has(type))changed=true;
        seen.add(type);
      }
      if(!changed)return false;
      room.cardVersion=CARD_VERSION;room.cardTypes=roomSignature;
      refillDeck(room);
      for(const [player,target] of targets)while(player.hand.length<target)dealOne(room,player);
      return true;
    }
    function locate(session) {
      const room=load(codeOf(session?.code));
      if(!room)throw Error('Pokój nie istnieje w tej przeglądarce.');
      const slot=room.players.findIndex(p=>p&&!p.isComputer&&p.token===session?.token);
      if(slot<0)throw Error('Sesja wygasła.');
      let changed=migrateCards(room);
      // Starsze pokoje nie miały etapu potwierdzania reprezentacji.
      for(const participant of room.players)if(participant&&typeof participant.teamReady!=='boolean'){participant.teamReady=false;changed=true;}
      if(changed)save(room);
      return {room,slot,player:room.players[slot]};
    }
    function snapshot(room,slot) {
      return {code:room.code,slot,nick:room.players[slot].nick,
        players:room.players.map((p,i)=>p?{nick:p.nick,team:teamOf(p,i).name,teamId:teamOf(p,i).id,handCount:p.hand.length,teamReady:p.teamReady===true,isComputer:p.isComputer===true}:null),
        teams:room.players.map(teamOf),
        readyToPlay:allReady(room),
        pendingComputerRoll:Number.isInteger(room.botPending)?room.botPending:null,
        lastRolls:room.lastRolls||[null,null],
        score:room.score,ball:room.ball,hand:room.players[slot].hand,deckCount:room.deck.length,dice:room.dice,notice:room.notice};
    }
    function credentials(room,slot){return {code:room.code,token:room.players[slot].token,state:snapshot(room,slot)};}
    function run(action,data={}) {
      if(action==='create'){
        const nick=nickOf(data.nick);let code;
        do{code=randomString(5,alphabet);}while(load(code));
        const room={code,cardVersion:CARD_VERSION,cardTypes:signature,players:[newPlayer(nick,0),null],deck:[],score:[0,0],ball:3,dice:null,notice:'Oczekiwanie na drugiego gracza.'};
        refillDeck(room);fillHand(room,room.players[0]);
        save(room);return credentials(room,0);
      }
      if(action==='join'){
        const nick=nickOf(data.nick),room=load(codeOf(data.code));
        if(!room)throw Error('Nie znaleziono pokoju w tej przeglądarce. To lokalny tryb testowy.');
        const slot=room.players.findIndex(p=>!p);
        if(slot<0)throw Error('Pokój jest pełny.');
        if(room.players.some(p=>p?.nick.toLowerCase()===nick.toLowerCase()))throw Error('Ten nick jest już zajęty w tym pokoju.');
        migrateCards(room);
        room.players[slot]=newPlayer(nick,slot);fillHand(room,room.players[slot]);room.notice=nick+' dołączył do pokoju.';
        save(room);return credentials(room,slot);
      }
      const {room,slot,player}=locate(data);
      if(action==='state')return snapshot(room,slot);
      if(action==='confirmTeam'){
        const team=catalog.get(data.teamId);
        if(!team)throw Error('Nie znaleziono reprezentacji.');
        if(room.players.every(p=>p?.teamReady===true))throw Error('Mecz już się rozpoczął.');
        player.teamId=team.id;player.teamReady=true;
        if(data.withComputer===true&&!room.players[1-slot]){
          addComputer(room,slot);
        }else{
          room.notice=allReady(room)?'Obaj gracze gotowi. Rozpocznij mecz!':player.nick+' wybrał reprezentację: '+team.name+'.';
        }
      }else if(action==='addComputer'){
        if(!player.teamReady)throw Error('Najpierw zatwierdź swoją reprezentację.');
        addComputer(room,slot);
      }else if(action==='cancelTeam'){
        if(room.players.every(p=>p?.teamReady===true))throw Error('Mecz już się rozpoczął.');
        player.teamReady=false;room.notice=player.nick+' wybiera reprezentację.';
      }else if(action==='setTeam'){
        const team=catalog.get(data.teamId);
        if(!team)throw Error('Nie znaleziono reprezentacji.');
        player.teamId=team.id;
        room.notice=player.nick+' wybrał reprezentację: '+team.name+'.';
      }else if(action==='draw'){
        if(!room.players.every(p=>p?.teamReady===true))throw Error('Poczekaj na wybór reprezentacji przez obu graczy.');
        if(player.hand.length>=CARD_LIMIT)throw Error('Masz już 5 kart.');
        dealOne(room,player);
        room.notice=player.nick+' dobrał kartę.';
      }else if(action==='roll'){
        if(!room.players.every(p=>p?.teamReady===true))throw Error('Poczekaj na wybór reprezentacji przez obu graczy.');
        const bot=room.players[1-slot]?.isComputer===true;
        if(bot&&Number.isInteger(room.botPending))throw Error('Poczekaj na rzut komputera.');
        room.dice={value:1+Math.floor(random()*6),nick:player.nick,seq:(Number(room.dice?.seq)||0)+1};
        room.lastRolls=room.lastRolls||[null,null];room.lastRolls[slot]=room.dice.value;
        if(bot){room.lastRolls[1-slot]=null;room.botPending=room.dice.seq;}
        room.notice=player.nick+' wyrzucił '+room.dice.value+'.';
      }else if(action==='computerRoll'){
        const bot=room.players[1-slot];
        if(!bot?.isComputer||!allReady(room))throw Error('Brak komputera w meczu.');
        // Operacja jest idempotentna, również po odświeżeniu i w wielu kartach.
        if(!Number.isInteger(room.botPending)||data.afterSeq!==room.botPending)return snapshot(room,slot);
        room.dice={value:1+Math.floor(random()*6),nick:bot.nick,seq:(Number(room.dice?.seq)||0)+1};
        room.lastRolls=room.lastRolls||[null,null];room.lastRolls[1-slot]=room.dice.value;
        room.botPending=null;room.notice=bot.nick+' wyrzucił '+room.dice.value+'.';
      }else if(action==='leave'){
        room.players[slot]=null;room.notice=player.nick+' opuścił pokój.';
        if(room.players[1-slot]?.isComputer)room.players[1-slot]=null;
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
