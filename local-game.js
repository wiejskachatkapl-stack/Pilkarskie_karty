'use strict';
// Lokalna warstwa danych. Później można zastąpić ją adapterem Firebase.
(function(root) {
  const catalog=typeof module==='object'&&module.exports?require('./countries.js'):root.CountryCatalog;
  const matchCards=typeof module==='object'&&module.exports?require('./match-cards.js'):root.MatchCardCatalog;
  const pitch=typeof module==='object'&&module.exports?require('./pitch-zones.js'):root.PitchZones;
  function createStore(storage, random = Math.random, scope = 'pgk-local-v1002:', availableTypes = matchCards.list.map(card=>card.type)) {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const teamOf=(player,slot)=>catalog.get(player?.teamId)||catalog.get(catalog.defaults[slot]);
    const POINT_KEYS=['a','o','p'];
    function ensurePoints(player,slot){
      // Wartości bazowe są niezmienne w katalogu. Zmienna kopia należy
      // do reprezentacji wybranej przez danego uczestnika tego meczu.
      const team=teamOf(player,slot);
      const old=player.pointsTeamId===team.id&&player.points&&typeof player.points==='object'?player.points:null;
      const points=Object.fromEntries(POINT_KEYS.map(k=>[k,Number.isFinite(old?.[k])?old[k]:team.points[k]]));
      const changed=player.pointsTeamId!==team.id||POINT_KEYS.some(k=>!old||old[k]!==points[k]);
      if(changed){player.pointsTeamId=team.id;player.points=points;}
      return changed;
    }
    function assignTeam(player,slot,teamId){
      player.teamId=teamId;
      ensurePoints(player,slot);
    }
    function teamWithPoints(player,slot){
      const team=teamOf(player,slot);
      return {...team,points:{...(player?.pointsTeamId===team.id?player.points:team.points)}};
    }
    // Talia wspólna: 40 fizycznych egzemplarzy, 26 wzorów graficznych.
    // Kopie tego samego wzoru mają osobne identyfikatory i są tasowane bez zwracania.
    const CARD_VERSION=6;
    const CARD_LIMIT=5;
    const DISCARD_COUNT=6;
    const available=new Set(availableTypes);
    const missing=matchCards.list.filter(card=>!available.has(card.type));
    if(missing.length)throw Error('Brakuje grafik: '+missing.map(card=>card.name).join(', ')+'. Wgraj komplet plików assets/cards, a następnie otwórz grę online. Talia musi mieć '+matchCards.total+' kart.');
    const inventory=matchCards.list.flatMap(card=>Array.from({length:card.copies},(_,i)=>({id:card.type+'#'+(i+1),type:card.type})));
    const byId=new Map(inventory.map(card=>[card.id,card]));
    const allIds=inventory.map(card=>card.id);
    const idsByType=new Map(matchCards.list.map(card=>[card.type,inventory.filter(copy=>copy.type===card.type).map(copy=>copy.id)]));
    const signature=matchCards.list.map(card=>card.type+':'+card.copies).join('|');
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
      // Budowa talii tylko przy nowym rozdaniu, migracji lub zwrocie kart
      // osoby opuszczającej pokój. Wyczerpana talia NIE odtwarza kart w trakcie dobierania.
      const unavailable=new Set([
        ...room.discarded,
        ...room.players.flatMap(p=>(p?.hand||[]).map(card=>card.id))
      ]);
      room.deck=shuffle(allIds.filter(id=>!unavailable.has(id)));
    }
    function dealOne(room,player){
      if(!room.deck.length)return null;
      const id=room.deck.pop(),copy=byId.get(id);
      if(!copy)throw Error('Nieprawidłowy egzemplarz karty w talii.');
      const definition=matchCards.get(copy.type);
      const card={id,...definition};
      player.hand.push(card);
      return card;
    }
    function fillHand(room,player,target=CARD_LIMIT){
      while(player.hand.length<target&&room.deck.length)dealOne(room,player);
    }
    function newPlayer(nick,slot){const player={nick,teamId:catalog.defaults[slot],teamReady:false,teamLocked:false,token:randomString(40,'0123456789abcdef'),hand:[]};ensurePoints(player,slot);return player;}
    const allReady=room=>room.players.every(p=>p?.teamReady===true);
    const validRoll=value=>Number.isInteger(value)&&value>=1&&value<=6;
    // Tylko posiadacz piłki może zadeklarować akcję, względem własnego kierunku ataku.
    function legalActions(room,slot){
      if(!allReady(room)||room.kickoff?.phase!=='started'||room.possession!==slot)return [];
      const zone=pitch.forTeam(room.ball,slot);
      if(!pitch.isZone(zone))return [];
      return zone===pitch.AWAY_BOX?['shoot']:['pass','shoot'];
    }
    function selectPlayAction(room,slot,type){
      if(!legalActions(room,slot).includes(type)){
        if(type==='pass'&&room.possession===slot&&pitch.forTeam(room.ball,slot)===pitch.AWAY_BOX)
          throw Error('W polu karnym rywala można tylko strzelać.');
        throw Error('Tylko drużyna posiadająca piłkę może wybrać podanie lub strzał.');
      }
      room.playAction={slot,type,ball:room.ball};
      // Na tym etapie jest to deklaracja, nie rozstrzygnięcie akcji.
    }

    const rolled=(room,slot)=>validRoll(room.lastRolls?.[slot]);
    const bothRolled=room=>rolled(room,0)&&rolled(room,1);
    const pendingBot=room=>Number.isInteger(room.botPending);
    const kickoffRolled=(room,slot)=>validRoll(room.kickoff.rolls[slot]);
    const kickoffBoth=room=>kickoffRolled(room,0)&&kickoffRolled(room,1);
    const kickoffTie=room=>kickoffBoth(room)&&room.kickoff.rolls[0]===room.kickoff.rolls[1];
    function resetKickoff(room){
      room.rollSeq=Math.max(Number(room.rollSeq)||0,Number(room.dice?.seq)||0);
      room.dice=null;room.lastRolls=[null,null];room.botPending=null;
      room.kickoff={phase:'draw',round:1,rolls:[null,null],winner:null,starter:null};
      room.possession=null;room.playAction=null;room.firstPlayRoll=true;
    }
    function canRoll(room,slot){
      if(!allReady(room)||pendingBot(room))return false;
      if(room.kickoff.phase==='draw')return false;
      if(room.kickoff.phase!=='started')return false;
      if(room.firstPlayRoll&&slot!==room.kickoff.starter)return false;
      return !rolled(room,slot)||bothRolled(room);
    }
    const canReroll=(room,slot)=>allReady(room)&&room.kickoff.phase==='started'&&!pendingBot(room)&&rolled(room,slot)&&room.players[slot]?.points.p>=1;
    function writeRoll(room,slot,reroll=false,kind='play'){
      const player=room.players[slot];
      const result=1+Math.floor(random()*6);
      room.rollSeq=Math.max(Number(room.rollSeq)||0,Number(room.dice?.seq)||0)+1;
      room.dice={value:result,nick:player.nick,slot,seq:room.rollSeq,reroll,kind};
      if(kind==='kickoff')room.kickoff.rolls[slot]=result;
      else{
        room.lastRolls=room.lastRolls||[null,null];
        room.lastRolls[slot]=result;room.firstPlayRoll=false;
      }
      room.notice=player.nick+(reroll?' powtórzył rzut: ':' wyrzucił ')+result+'.';
    }
    function completeKickoff(room,starter){
      room.kickoff.phase='started';room.kickoff.starter=starter;
      room.possession=starter;room.ball=pitch.CENTER;room.playAction=null;room.firstPlayRoll=true;
      room.lastRolls=[null,null];room.botPending=null;
      room.notice=room.players[starter].nick+' rozpoczyna mecz.';
      // Komputer może wykonać pierwszy zwykły rzut, jeśli został wybrany.
      if(room.players[starter].isComputer)room.botPending=room.dice.seq;
    }
    function resolveKickoff(room){
      if(!kickoffBoth(room)||kickoffTie(room))return;
      const winner=room.kickoff.rolls[0]>room.kickoff.rolls[1]?0:1;
      room.kickoff.winner=winner;room.kickoff.phase='choose';
    }
    function doKickoffDraw(room){
      if(kickoffBoth(room))room.kickoff.round++;
      room.kickoff.rolls=[null,null];room.botPending=null;
      room.players.forEach(p=>{p.teamLocked=true;});
      // Jeden atomowy zapis dwóch niezależnych rzutów, wspólny dla obu graczy.
      writeRoll(room,0,false,'kickoff');
      writeRoll(room,1,false,'kickoff');
      resolveKickoff(room);
      room.notice=kickoffTie(room)?'Remis! Ponów losowanie.':'Wygrywa losowanie: '+room.players[room.kickoff.winner].nick;
    }
    function rerollFor(room,slot){
      if(room.kickoff.phase!=='started')throw Error('Przewalanie jest dostępne dopiero po rozpoczęciu meczu.');
      if(!rolled(room,slot))throw Error('Najpierw wykonaj swój rzut.');
      if(room.players[slot].points.p<1)throw Error('Brak punktów przewalania.');
      if(!canReroll(room,slot))throw Error('Poczekaj na zakończenie rzutu przeciwnika.');
      room.players[slot].points.p-=1;
      writeRoll(room,slot,true);
    }
    function assertTeamChange(player,teamId){
      if(player.teamLocked&&player.teamId!==teamId)throw Error('Nie można zmienić reprezentacji po rozpoczęciu meczu.');
    }
    function discardUnseenCards(room){
      // Po rozdaniu obu rąk losowo usuwamy sześć fizycznych egzemplarzy.
      // Stan pozostaje w pokoju także po odświeżeniu i zmianie uczestnika.
      // Lista odrzuconych ID nigdy nie trafia do snapshotu gracza.
      const missing=DISCARD_COUNT-room.discarded.length;
      if(missing<=0)return false;
      const bothDealt=room.players.every(p=>p&&p.hand.length===CARD_LIMIT);
      if(!bothDealt&&!allReady(room)&&room.discarded.length===0)return false;
      if(room.deck.length<missing)throw Error('Nie można przygotować talii do meczu.');
      for(let i=0;i<missing;i++){
        const index=Math.floor(random()*room.deck.length);
        room.discarded.push(room.deck.splice(index,1)[0]);
      }
      return true;
    }
    function addComputer(room,slot){
      const other=1-slot;
      if(room.players[other])throw Error('Drugi gracz jest już w pokoju.');
      const own=teamOf(room.players[slot],slot).id;
      const candidates=catalog.list.filter(team=>team.id!==own);
      const chosen=candidates[Math.floor(random()*candidates.length)];
      const computer=newPlayer('Komputer',other);
      computer.isComputer=true;assignTeam(computer,other,chosen.id);computer.teamReady=true;
      room.players[other]=computer;fillHand(room,computer);discardUnseenCards(room);
      room.botPending=null;
      room.notice='Komputer wybrał reprezentację: '+chosen.name+'.';
    }
    function migrateCards(room){
      // Migracja poprzedniej talii bez zerowania wyniku, piłki ani reprezentacji.
      // Nadajemy posiadanym kartom identyfikatory fizycznych kopii i zachowujemy
      // wszystkie nadal dozwolone wzory w ramach nowych limitów.
      // Talia v5 ma te same 40 fizycznych egzemplarzy co v6. Nie rozdajemy
      // jej ponownie wyłącznie dlatego, że dodaliśmy listę wyłączonych kart.
      const legacy=room.cardVersion!==5&&room.cardVersion!==CARD_VERSION;
      let rebuild=legacy||room.cardTypes!==signature||!Array.isArray(room.deck);
      let changed=rebuild||room.cardVersion!==CARD_VERSION||!Array.isArray(room.discarded);
      if(!pitch.isZone(room.ball)){room.ball=pitch.CENTER;changed=true;}
      const held=new Set(),targets=[],discarded=[];
      for(const id of Array.isArray(room.discarded)?room.discarded:[]){
        if(!byId.has(id)||held.has(id)||discarded.length>=DISCARD_COUNT){
          changed=true;rebuild=true;continue;
        }
        discarded.push(id);held.add(id);
      }
      room.discarded=discarded;
      for(const player of room.players){
        if(!player)continue;
        const old=Array.isArray(player.hand)?player.hand:[];
        if(!Array.isArray(player.hand)){changed=true;rebuild=true;}
        const target=legacy||!Array.isArray(player.hand)?CARD_LIMIT:Math.min(CARD_LIMIT,old.length);
        const keep=[];
        for(const card of old){
          const def=card&&matchCards.get(card.type);
          if(!def||keep.length>=CARD_LIMIT){changed=true;rebuild=true;continue;}
          let id=card.id;
          if(byId.get(id)?.type!==card.type||held.has(id)){
            id=idsByType.get(card.type).find(candidate=>!held.has(candidate));
            changed=true;rebuild=true;
          }
          if(!id){changed=true;rebuild=true;continue;}
          held.add(id);
          if(id!==card.id||card.image!==def.image||card.name!==def.name||
             card.copies!==def.copies||card.category!==def.category||card.points!==def.points){
            keep.push({id,...def});changed=true;
          }else keep.push(card);
        }
        player.hand=keep;targets.push([player,target]);
      }
      const seen=new Set(held);
      for(const id of Array.isArray(room.deck)?room.deck:[]){
        if(!byId.has(id)||seen.has(id)){changed=true;rebuild=true;}
        seen.add(id);
      }
      // Każdy z 40 egzemplarzy jest dokładnie w jednym miejscu:
      // w rękach, talii dobierania albo wśród sześciu wyłączonych kart.
      if(seen.size!==allIds.length){changed=true;rebuild=true;}
      room.cardVersion=CARD_VERSION;room.cardTypes=signature;
      if(rebuild){
        refillDeck(room);
        for(const [player,target] of targets)fillHand(room,player,target);
      }
      if(discardUnseenCards(room))changed=true;
      if(!room.kickoff||!['draw','choose','started'].includes(room.kickoff.phase)){
        resetKickoff(room);changed=true;
      }
      // Starszy interfejs wykonywał jeden rzut na raz. Niedokończoną parę
      // anulujemy bez kosztu P, by nowy przycisk wykonał dwa uczciwe rzuty.
      if(room.kickoff.phase==='draw'&&(!kickoffBoth(room)&&(room.kickoff.rolls.some(validRoll)||pendingBot(room)))){
        room.kickoff.rolls=[null,null];room.dice=null;room.botPending=null;changed=true;
      }
      if(room.playAction===undefined||(room.playAction!==null&&
         (room.playAction.ball!==room.ball||!legalActions(room,room.playAction.slot).includes(room.playAction.type)))){
        room.playAction=null;changed=true;
      }
      for(let i=0;i<room.players.length;i++){
        const player=room.players[i];if(!player)continue;
        if(ensurePoints(player,i))changed=true;
        if(typeof player.teamLocked!=='boolean'){player.teamLocked=Boolean(room.dice);changed=true;}
      }
      return changed;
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
        teams:room.players.map(teamWithPoints),
        readyToPlay:allReady(room),
        canChangeTeam:!room.players[slot].teamLocked,
        kickoff:room.kickoff,
        possession:room.possession,
        playAction:room.playAction,
        availableActions:legalActions(room,slot),
        canDrawKickoff:allReady(room)&&room.kickoff.phase==='draw',
        canComputerChooseStarter:allReady(room)&&room.kickoff.phase==='choose'&&room.players[room.kickoff.winner]?.isComputer===true,
        canChooseStarter:allReady(room)&&room.kickoff.phase==='choose'&&room.kickoff.winner===slot,
        canRoll:canRoll(room,slot),
        canReroll:canReroll(room,slot),
        pendingComputerRoll:Number.isInteger(room.botPending)?room.botPending:null,
        lastRolls:room.lastRolls||[null,null],
        score:room.score,ball:room.ball,
        ballZone:pitch.forTeam(room.ball,slot),
        possessionZone:pitch.forTeam(room.ball,room.possession),
        hand:room.players[slot].hand,deckCount:room.deck.length,dice:room.dice,notice:room.notice};
    }
    function credentials(room,slot){return {code:room.code,token:room.players[slot].token,state:snapshot(room,slot)};}
    function run(action,data={}) {
      if(action==='create'){
        const nick=nickOf(data.nick);let code;
        do{code=randomString(5,alphabet);}while(load(code));
        const room={code,cardVersion:CARD_VERSION,cardTypes:signature,players:[newPlayer(nick,0),null],deck:[],discarded:[],score:[0,0],ball:pitch.CENTER,dice:null,lastRolls:[null,null],botPending:null,notice:'Oczekiwanie na drugiego gracza.'};
        resetKickoff(room);refillDeck(room);fillHand(room,room.players[0]);
        save(room);return credentials(room,0);
      }
      if(action==='join'){
        const nick=nickOf(data.nick),room=load(codeOf(data.code));
        if(!room)throw Error('Nie znaleziono pokoju w tej przeglądarce. To lokalny tryb testowy.');
        const slot=room.players.findIndex(p=>!p);
        if(slot<0)throw Error('Pokój jest pełny.');
        if(room.players.some(p=>p?.nick.toLowerCase()===nick.toLowerCase()))throw Error('Ten nick jest już zajęty w tym pokoju.');
        migrateCards(room);
        room.players[slot]=newPlayer(nick,slot);fillHand(room,room.players[slot]);discardUnseenCards(room);room.notice=nick+' dołączył do pokoju.';
        save(room);return credentials(room,slot);
      }
      const {room,slot,player}=locate(data);
      if(action==='state')return snapshot(room,slot);
      if(action==='confirmTeam'){
        const team=catalog.get(data.teamId);
        if(!team)throw Error('Nie znaleziono reprezentacji.');
        if(room.players.every(p=>p?.teamReady===true))throw Error('Mecz już się rozpoczął.');
        assertTeamChange(player,team.id);assignTeam(player,slot,team.id);player.teamReady=true;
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
        if(player.teamLocked)throw Error('Nie można zmienić reprezentacji po rozpoczęciu meczu.');
        player.teamReady=false;room.notice=player.nick+' wybiera reprezentację.';
      }else if(action==='setTeam'){
        const team=catalog.get(data.teamId);
        if(!team)throw Error('Nie znaleziono reprezentacji.');
        assertTeamChange(player,team.id);assignTeam(player,slot,team.id);
        room.notice=player.nick+' wybrał reprezentację: '+team.name+'.';
      }else if(action==='draw'){
        if(!room.players.every(p=>p?.teamReady===true))throw Error('Poczekaj na wybór reprezentacji przez obu graczy.');
        if(player.hand.length>=CARD_LIMIT)throw Error('Masz już 5 kart.');
        if(room.kickoff.phase!=='started')throw Error('Najpierw ustal, kto rozpoczyna mecz.');
        if(!dealOne(room,player))throw Error('Talia jest pusta.');
        room.notice=player.nick+' dobrał kartę.';
      }else if(action==='drawKickoff'){
        if(!allReady(room)||room.kickoff.phase!=='draw')throw Error('Losowanie zostało już zakończone.');
        if(data.afterSeq!==(room.dice?.seq??0))throw Error('Wynik rzutu się zmienił. Spróbuj ponownie.');
        doKickoffDraw(room);
      }else if(action==='selectPlayAction'){
        if(!['pass','shoot'].includes(data.type))throw Error('Wybierz podanie lub strzał.');
        if(data.ball!==room.ball)throw Error('Pozycja piłki się zmieniła. Spróbuj ponownie.');
        selectPlayAction(room,slot,data.type);
      }else if(action==='roll'){
        if(!allReady(room))throw Error('Poczekaj na wybór reprezentacji przez obu graczy.');
        if(pendingBot(room))throw Error('Poczekaj na rzut komputera.');
        if(!canRoll(room,slot)){
          if(room.kickoff.phase==='choose')throw Error('Najpierw ustal, kto rozpoczyna mecz.');
          if(room.kickoff.phase==='draw')throw Error('Najpierw ustal, kto rozpoczyna mecz.');
          if(room.firstPlayRoll)throw Error('Poczekaj na rzut drużyny rozpoczynającej.');
          throw Error('Poczekaj na pierwszy rzut przeciwnika lub użyj przewalania.');
        }
        if(bothRolled(room))room.lastRolls=[null,null];
        room.players.forEach(p=>{p.teamLocked=true;});
        writeRoll(room,slot);
        if(room.players[1-slot]?.isComputer&&!rolled(room,1-slot))room.botPending=room.dice.seq;
      }else if(action==='chooseStarter'){
        if(!allReady(room)||room.kickoff.phase!=='choose'||room.kickoff.winner!==slot)
          throw Error('Tylko zwycięzca losowania decyduje, kto zaczyna.');
        if(data.afterSeq!==room.dice?.seq)throw Error('Wynik rzutu się zmienił. Spróbuj ponownie.');
        if(data.startingSlot!==0&&data.startingSlot!==1)throw Error('Wybierz drużynę rozpoczynającą.');
        completeKickoff(room,data.startingSlot);
      }else if(action==='computerChooseStarter'){
        const winner=room.kickoff.winner;
        if(!allReady(room)||room.kickoff.phase!=='choose'||winner!==1-slot||!room.players[winner]?.isComputer||data.afterSeq!==room.dice?.seq)return snapshot(room,slot);
        completeKickoff(room,winner);
      }else if(action==='reroll'){
        if(!allReady(room))throw Error('Poczekaj na wybór reprezentacji przez obu graczy.');
        if(data.afterSeq!==room.dice?.seq)throw Error('Wynik rzutu się zmienił. Spróbuj ponownie.');
        rerollFor(room,slot);
      }else if(action==='computerRoll'){
        const botSlot=1-slot,bot=room.players[botSlot];
        if(!bot?.isComputer||!allReady(room))throw Error('Brak komputera w meczu.');
        if(!pendingBot(room)||data.afterSeq!==room.botPending)return snapshot(room,slot);
        room.botPending=null;
        if(room.kickoff.phase==='started'){
          // Tymczasowa strategia testowa komputera (bez rozstrzygania akcji).
          const legal=legalActions(room,botSlot);
          if(legal.length&&!room.playAction)selectPlayAction(room,botSlot,legal[0]);
          writeRoll(room,botSlot);
        }
      }else if(action==='leave'){
        room.players[slot]=null;room.notice=player.nick+' opuścił pokój.';
        if(room.players[1-slot]?.isComputer)room.players[1-slot]=null;
        if(room.players.some(Boolean)){resetKickoff(room);refillDeck(room);save(room);}else storage.removeItem(roomKey(room.code));
        return {ok:true};
      }else throw Error('Nieznana operacja.');
      save(room);return snapshot(room,slot);
    }
    return {run,roomKey};
  }
  if(typeof module==='object'&&module.exports)module.exports={createStore};
  else root.GameStore={createStore};
})(typeof globalThis!=='undefined'?globalThis:this);
