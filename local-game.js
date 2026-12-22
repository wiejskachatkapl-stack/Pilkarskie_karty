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
    const MATCH_DURATION_MS=10*60*1000;
    const MATCH_GAME_SECONDS=90*60;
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
    // Wyniki są niezależne od pokoju, który może zostać usunięty po wyjściu.
    const leagueKey=scope+'league-results-v1';
    function readResults(){
      const raw=storage.getItem(leagueKey);
      if(!raw)return [];
      const list=JSON.parse(raw);
      if(!Array.isArray(list))throw Error('Nieprawidłowy zapis wyników.');
      return list;
    }
    function ensureMatchId(room){
      if(room.matchId)return false;
      room.matchId=room.code+'-'+randomString(24,alphabet);
      return true;
    }
    function persistResult(room){
      if(!room.matchEnd||!room.players.every(Boolean))return;
      // Stary zakończony pokój (v1045) też zapisujemy, o ile wciąż istnieje.
      if(ensureMatchId(room))save(room);
      const results=readResults();
      if(results.some(r=>r.id===room.matchId))return;
      results.push({id:room.matchId,teams:room.players.map((p,i)=>teamOf(p,i).id),
        score:[...room.matchEnd.score],computer:room.players.some(p=>p.isComputer===true),
        reason:room.matchEnd.reason,finishedAt:Number.isFinite(room.matchEndedAt)?room.matchEndedAt:Date.now()});
      storage.setItem(leagueKey,JSON.stringify(results));
    }
    function league(){
      const results=readResults(), rows=new Map();
      for(const match of results){
        for(let i=0;i<2;i++){
          const teamId=match.teams[i], gf=match.score[i],ga=match.score[1-i];
          if(!rows.has(teamId))rows.set(teamId,{teamId,played:0,wins:0,draws:0,losses:0,gf:0,ga:0,gd:0,points:0});
          const row=rows.get(teamId);row.played++;row.gf+=gf;row.ga+=ga;row.gd=row.gf-row.ga;
          if(gf>ga){row.wins++;row.points+=3;}
          else if(gf===ga){row.draws++;row.points++;}
          else row.losses++;
        }
      }
      return {rows:[...rows.values()].sort((a,b)=>b.points-a.points||b.gd-a.gd||b.gf-a.gf||a.teamId.localeCompare(b.teamId)),
        matches:results.slice().reverse()};
    }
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
        ...(room.played||[]),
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
    // Podanie i strzał korzystają z tych samych faz ataku i obrony.
    const SHOT_PENALTY=Object.freeze({1:6,2:4,3:3,4:2,5:0});
    const SHOT_SAVE_AT='defenderBox';
    // Zasady ustalone dla kart funkcyjnych. P można dostosować niezależnie od kart.
    const SET_PIECE_REROLL=Object.freeze({normal:true,freeKick:false,penalty:false,simulation:false});
    const modeOf=x=>x?.mode||'normal';
    const actionType=x=>x?.type==='shoot'?'shoot':'pass';
    const beforeRoll=(room,slot)=>room.possession===slot&&(!room.pass||
        (room.pass.attacker===slot&&room.pass.phase==='attackRoll'&&room.pass.attackRoll==null));
    const ordinary=x=>modeOf(x)==='normal';
    const freeKickOrPenalty=(room,slot)=>pitch.forTeam(room.ball,slot)===pitch.AWAY_BOX?'penalty':'freeKick';
    function replenish(room,first){
      for(let i=0;i<CARD_LIMIT&&room.deck.length;i++){
        for(const slot of [first,1-first]){
          if(room.players[slot].hand.length<CARD_LIMIT&&room.deck.length)dealOne(room,room.players[slot]);
        }
      }
    }
    function legalActions(room,slot){
      if(room.matchEnd||!allReady(room)||room.kickoff?.phase!=='started'||room.possession!==slot)return [];
      if(room.pass&&(room.pass.phase!=='attackRoll'||room.pass.attacker!==slot||room.pass.attackRoll!=null||modeOf(room.pass)==='simulation'))return [];
      if(room.restart?.kind==='penalty')return ['shoot'];
      const zone=pitch.forTeam(room.ball,slot);
      if(!pitch.isZone(zone))return [];
      return zone===pitch.AWAY_BOX?['shoot']:['pass','shoot'];
    }
    const attackStrength=x=>x.attackRoll==null?null:x.attackBase+x.attackRoll+x.attackBonus-(x.penalty||0);
    const defenceStrength=x=>x.defenceRoll==null?null:x.defenceBase+x.defenceRoll+x.defenceBonus;
    const actor=x=>!x?null:x.phase.startsWith('attack')?x.attacker:1-x.attacker;
    const passSnapshot=x=>x?{...x,attackTotal:attackStrength(x),defenceTotal:defenceStrength(x)}:null;
    function selectPlayAction(room,slot,type){
      if(!legalActions(room,slot).includes(type)){
        if(type==='pass'&&room.possession===slot&&pitch.forTeam(room.ball,slot)===pitch.AWAY_BOX)
          throw Error('W polu karnym rywala można tylko strzelać.');
        throw Error('Tylko drużyna posiadająca piłkę może wybrać podanie lub strzał.');
      }
      // Deklarację wolno zmienić tylko zanim padnie pierwszy rzut.
      if(room.pass?.phase==='attackRoll'&&room.pass.type===type)return;
      room.playAction={slot,type,ball:room.ball};
      room.passSeq=(Number(room.passSeq)||0)+1;
      const zone=pitch.forTeam(room.ball,slot);
      const mode=room.restart?.kind||'normal';
      room.pass={id:room.passSeq,type,mode,attacker:slot,origin:room.ball,zone,phase:'attackRoll',
        penalty:type==='shoot'&&mode!=='penalty'?SHOT_PENALTY[zone]:0,
        attackBase:mode==='penalty'?0:room.players[slot].points.a,defenceBase:mode==='penalty'?0:room.players[1-slot].points.o,
        attackRoll:null,defenceRoll:null,attackBonus:0,defenceBonus:0,
        attackCards:[],defenceCards:[]};
      room.lastPass=null;room.specialEvent=null;room.lastRolls=[null,null];
      room.notice=type==='shoot'?'Atakujący rzuca kostką do strzału.':'Atakujący rzuca kostką do podania.';
    }
    const pendingBot=room=>Number.isInteger(room.botPending);
    function botReady(room){
      if(room.matchEnd||!allReady(room)||room.kickoff?.phase!=='started')return false;
      if(room.pass)return room.players[actor(room.pass)]?.isComputer===true;
      return room.players[room.possession]?.isComputer===true&&legalActions(room,room.possession).length>0;
    }
    function scheduleBot(room){
      if(!botReady(room)){
        if(pendingBot(room)){room.botPending=null;return true;}
        return false;
      }
      if(pendingBot(room))return false;
      room.botSeq=(Number(room.botSeq)||0)+1;
      room.botPending=room.botSeq;return true;
    }
    function canRoll(room,slot){
      if(room.matchEnd||!allReady(room)||room.kickoff?.phase!=='started')return false;
      // Rzut bez deklaracji oznacza podanie, o ile podanie jest w tej strefie dozwolone.
      if(!room.pass)return legalActions(room,slot).includes('pass');
      return actor(room.pass)===slot&&['attackRoll','defenceRoll'].includes(room.pass.phase);
    }
    function canReroll(room,slot){
      return !room.matchEnd&&allReady(room)&&actor(room.pass)===slot&&SET_PIECE_REROLL[modeOf(room.pass)]&&
        ['attackBuild','defenceBuild'].includes(room.pass?.phase)&&room.players[slot].points.p>=1;
    }
    function canConfirmPass(room,slot){
      return !room.matchEnd&&actor(room.pass)===slot&&['attackBuild','defenceBuild'].includes(room.pass?.phase);
    }
    function playableCards(room,slot){
      if(room.matchEnd||!allReady(room)||room.kickoff?.phase!=='started'||!room.players[slot]||room.restart||
        (room.pass&&!ordinary(room.pass)))return [];
      const x=room.pass,zone=pitch.forTeam(room.ball,slot),active=beforeRoll(room,slot);
      const defence=x&&x.attacker!==slot&&['defenceRoll','defenceBuild'].includes(x.phase);
      const build=canConfirmPass(room,slot)&&ordinary(x);
      return room.players[slot].hand.filter(c=>{
        if(c.category!=='specjalna'){
          if(!build)return false;
          const attack=x.phase==='attackBuild';
          return c.category===(attack?'atak':'obrona')&&c.points>0&&
            (attack||defenceStrength(x)<attackStrength(x));
        }
        switch(c.type){
          case 'kontra':case 'kontratak':return active&&zone<pitch.AWAY_BOX;
          case 'spalony':return defence&&[3,4].includes(x.zone);
          case 'wybicie-na-rzut-rozny':case 'faul-rzut-wolny':return defence;
          case 'faul-symulant':return true;
          case 'rzut-wolny':return active&&[2,3,4].includes(zone);
          case 'karny':return active;
          default:return false;
        }
      }).map(c=>c.id);
    }
    function canAllIn(room,slot){
      return !room.matchEnd&&allReady(room)&&room.kickoff?.phase==='started'&&beforeRoll(room,slot)&&
        (!room.pass||['normal','freeKick'].includes(modeOf(room.pass)))&&
        room.restart?.kind!=='penalty'&&room.deck.length===0&&
        room.players.every(p=>p.hand.length>=1)&&!room.players[slot].allIn&&
        (room.players[slot].points.a>0||room.players[slot].points.o>0);
    }
    function applyAllIn(room,slot,target){
      if(!canAllIn(room,slot)||!['attack','defence'].includes(target))throw Error('Nie można teraz zmienić statystyk.');
      const p=room.players[slot],a=p.points.a,o=p.points.o;
      if(target==='attack'){p.points.a=a+Math.floor(o/2);p.points.o=0;}
      else {p.points.o=o+Math.floor(a/2);p.points.a=0;}
      p.allIn=target;
      if(room.pass)room.pass.attackBase=p.points.a;
      room.notice=target==='attack'?'Wszystko do ataku!':'Wszystko do obrony!';
      setEvent(room,target==='attack'?'allAttack':'allDefence',slot,room.ball,room.ball);
    }
    const kickoffRolled=(room,slot)=>validRoll(room.kickoff.rolls[slot]);
    const kickoffBoth=room=>kickoffRolled(room,0)&&kickoffRolled(room,1);
    const kickoffTie=room=>kickoffBoth(room)&&room.kickoff.rolls[0]===room.kickoff.rolls[1];
    function resetKickoff(room){
      room.rollSeq=Math.max(Number(room.rollSeq)||0,Number(room.dice?.seq)||0);
      room.dice=null;room.lastRolls=[null,null];room.botPending=null;
      room.kickoff={phase:'draw',round:1,rolls:[null,null],winner:null,starter:null};
      room.possession=null;room.playAction=null;room.pass=null;room.lastPass=null;room.restart=null;room.specialEvent=null;room.matchEnd=null;room.matchId=null;room.matchStartedAt=null;room.matchEndedAt=null;room.score=[0,0];room.ball=pitch.CENTER;room.firstPlayRoll=true;
    }
    // Nowy mecz ma własną, świeżą talię, punkty i wybór reprezentacji.
    function prepareNextRound(room,keep,keepConfirmed=false){
      room.players=keep;resetKickoff(room);room.deck=[];room.discarded=[];room.played=[];
      room.nextRound=(Number(room.nextRound)||0)+1;
      for(let i=0;i<2;i++){
        const player=keep[i];if(!player)continue;
        player.hand=[];player.teamLocked=false;player.teamReady=keepConfirmed&&player.teamReady===true;
        player.allIn=null;player.pointsTeamId=null;ensurePoints(player,i);
        delete player.continueMatch;delete player.left;
      }
      refillDeck(room);
      for(const player of keep)if(player)fillHand(room,player);
      discardUnseenCards(room);
      room.notice='Wybierz reprezentację do następnego meczu.';
    }
    // Każdy podejmuje decyzję osobno; wynik pozostaje do czasu decyzji
    // obu osób. Oczekujący może w każdej chwili utworzyć inny pokój.
    function advanceAfterFinish(room){
      const humans=room.players.filter(p=>p&&!p.isComputer);
      if(humans.some(p=>!p.left&&!p.continueMatch))return false;
      const keep=room.players.map(p=>p&&!p.isComputer&&!p.left&&p.continueMatch?p:null);
      if(!keep.some(Boolean)){storage.removeItem(roomKey(room.code));return true;}
      prepareNextRound(room,keep);return true;
    }
    function splitNextRoom(room,slot){
      const player=room.players[slot];
      if(!(room.matchEnd&&player.continueMatch||room.nextRound&&!room.matchEnd&&room.kickoff?.phase!=='started'))
        throw Error('Nowy pokój jest dostępny po zakończeniu meczu.');
      let code;do{code=randomString(5,alphabet);}while(load(code));
      const nextPlayer=newPlayer(player.nick,0);assignTeam(nextPlayer,0,player.teamId);
      const next={code,cardVersion:CARD_VERSION,cardTypes:signature,players:[nextPlayer,null],deck:[],discarded:[],played:[],score:[0,0],ball:pitch.CENTER,dice:null,lastRolls:[null,null],botPending:null,notice:''};
      prepareNextRound(next,next.players);
      // Najpierw zapisujemy nowy pokój, dopiero potem zwalniamy stare miejsce.
      save(next);
      if(room.matchEnd){
        player.left=true;player.token=null;delete player.continueMatch;
        const keep=room.players.some(p=>p&&!p.isComputer&&!p.left);
        advanceAfterFinish(room);if(keep)save(room);
      }else{
        const keep=room.players.map((p,i)=>i!==slot&&p&&!p.isComputer?p:null);
        if(keep.some(Boolean)){prepareNextRound(room,keep,true);save(room);}
        else storage.removeItem(roomKey(room.code));
      }
      return credentials(next,0);
    }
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
      room.kickoff.phase='started';room.kickoff.starter=starter;ensureMatchId(room);
      room.matchStartedAt=Date.now();room.matchEndedAt=null;
      room.possession=starter;room.ball=pitch.CENTER;room.playAction=null;room.pass=null;room.lastPass=null;room.restart=null;room.specialEvent=null;room.firstPlayRoll=true;
      room.lastRolls=[null,null];room.botPending=null;
      room.notice=room.players[starter].nick+' rozpoczyna mecz.';
      scheduleBot(room);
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
    function clearAction(room){
      room.pass=null;room.playAction=null;room.botPending=null;room.restart=null;
    }
    function endMatchIfNeeded(room){
      if(room.matchEnd||room.kickoff?.phase!=='started'||!allReady(room))return false;
      const diff=room.score[0]-room.score[1];
      // Stały fragment przyznany ostatnią kartą należy jeszcze rozegrać.
      const outOfCards=room.deck.length===0&&room.players.some(p=>p.hand.length===0);
      const now=Date.now();
      const timedOut=Number.isFinite(room.matchStartedAt)&&now>=room.matchStartedAt+MATCH_DURATION_MS;
      // 90:00 jest bezwzględnym końcem meczu, także w trakcie nierozstrzygniętej akcji.
      const reason=Math.abs(diff)>=3?'goalDifference':timedOut?'timeLimit':outOfCards&&!room.pass&&!room.restart?'cardsExhausted':null;
      if(!reason)return false;
      room.matchEnd={reason,winner:diff===0?null:diff>0?0:1,score:[...room.score]};
      room.matchEndedAt=Number.isFinite(room.matchStartedAt)?Math.max(room.matchStartedAt,Math.min(now,room.matchStartedAt+MATCH_DURATION_MS)):now;
      clearAction(room);
      room.notice='MECZ ZAKOŃCZONY';
      return true;
    }
    function setEvent(room,kind,slot,origin,destination){
      room.specialEvent={kind,slot,origin,destination};
    }
    function awardRestart(room,slot,kind,ball,source){
      const origin=room.ball;
      clearAction(room);room.lastPass=null;room.possession=slot;room.ball=ball;
      room.restart={kind,slot,source};
      setEvent(room,source,slot,origin,ball);
      if(kind==='penalty'){
        selectPlayAction(room,slot,'shoot');
        // selectPlayAction resets the notice; preserve the cause of the restart.
        setEvent(room,source,slot,origin,ball);
      }
    }
    function defenceWins(x){
      // Remis przy wolnym/karnym wygrywa atak, przy zwykłej akcji/symulancie obrona.
      return ['freeKick','penalty'].includes(modeOf(x))?defenceStrength(x)>attackStrength(x):defenceStrength(x)>=attackStrength(x);
    }
    function finishPass(room,success){
      const x=room.pass,mode=modeOf(x),shoot=actionType(x)==='shoot',defender=1-x.attacker;
      room.lastPass={...passSnapshot(x),phase:'done',success};
      room.specialEvent=null;clearAction(room);
      if(mode==='simulation'){
        if(success){
          const result=room.lastPass,kind=freeKickOrPenalty(room,x.attacker);
          awardRestart(room,x.attacker,kind,x.origin,'simulationWin');
          // Już rozstrzygnięte oczka pokazujemy do rozpoczęcia kolejnego rzutu.
          if(!room.pass)room.lastPass=result;
          if(room.specialEvent)room.specialEvent.duelRolls=[x.attackRoll,x.defenceRoll];
        }else{
          room.possession=defender;room.ball=x.origin;
          setEvent(room,'simulationFail',defender,x.origin,x.origin);
          room.specialEvent.duelRolls=[x.attackRoll,x.defenceRoll];
          replenish(room,x.attacker);
        }
        return;
      }
      if(success&&!shoot){
        const zone=pitch.forTeam(x.origin,x.attacker);
        room.ball=pitch.toAbsolute(zone+1,x.attacker);
        room.notice='Udane podanie! Piłka przesuwa się o jedną strefę.';
        return;
      }
      room.possession=defender;
      if(shoot&&success){
        room.score[x.attacker]++;
        room.ball=mode==='penalty'?pitch.toAbsolute(pitch.HOME_HALF,defender):pitch.CENTER;
        room.notice=mode==='penalty'?'Gol z karnego! Rywal rozpoczyna na własnej połowie.':'GOOOL! Rywal rozpoczyna od środka.';
      }else if(shoot){
        room.ball=mode==='penalty'||SHOT_SAVE_AT==='defenderBox'?pitch.toAbsolute(pitch.HOME_BOX,defender):x.origin;
        room.notice='Strzał obroniony! Obrońca przejmuje piłkę.';
      }else{
        room.notice='Podanie przerwane! Obrońca przejmuje piłkę.';
      }
      if(Math.abs(room.score[0]-room.score[1])<3)replenish(room,x.attacker);
    }
    function rollPass(room,slot,reroll=false){
      if(reroll){
        if(!canReroll(room,slot))throw Error('Nie można teraz powtórzyć rzutu.');
        room.players[slot].points.p--;
      }else if(!canRoll(room,slot))throw Error('Teraz nie jest kolej tej drużyny na rzut.');
      const x=room.pass,attack=x.attacker===slot;
      writeRoll(room,slot,reroll);
      room.specialEvent=null;
      if(attack){
        x.attackRoll=room.dice.value;x.phase='attackBuild';
        // Bez kart i możliwości P nie trzeba dodatkowo zatwierdzać rzutu.
        if(!ordinary(x)&&(!SET_PIECE_REROLL[modeOf(x)]||room.players[slot].points.p<1))x.phase='defenceRoll';
      }else{
        x.defenceRoll=room.dice.value;x.phase='defenceBuild';
        if(defenceWins(x))finishPass(room,false);
        else if(!ordinary(x)&&(!SET_PIECE_REROLL[modeOf(x)]||room.players[slot].points.p<1))finishPass(room,true);
      }
    }
    function usePassCard(room,slot,id){
      if(!playableCards(room,slot).includes(id))throw Error('Tej karty nie można teraz użyć.');
      const player=room.players[slot],index=player.hand.findIndex(c=>c.id===id);
      const [card]=player.hand.splice(index,1);
      room.played.push(card.id);
      const x=room.pass,origin=room.ball;
      if(card.category==='specjalna'){
        switch(card.type){
          case 'kontra':case 'kontratak':{
            const zone=pitch.forTeam(origin,slot);
            const target=card.type==='kontra'?Math.min(pitch.AWAY_BOX,zone+2):pitch.AWAY_BOX;
            clearAction(room);room.lastPass=null;room.ball=pitch.toAbsolute(target,slot);
            setEvent(room,card.type,slot,origin,room.ball);
            return;
          }
          case 'spalony':
            clearAction(room);room.lastPass=null;room.possession=slot;
            setEvent(room,'spalony',slot,origin,origin);replenish(room,1-slot);return;
          case 'wybicie-na-rzut-rozny':
            awardRestart(room,x.attacker,'freeKick',pitch.toAbsolute(4,x.attacker),'corner');return;
          case 'faul-rzut-wolny':
            awardRestart(room,x.attacker,freeKickOrPenalty(room,x.attacker),origin,'foul');return;
          case 'rzut-wolny':
            awardRestart(room,slot,'freeKick',origin,'freeKick');return;
          case 'karny':
            awardRestart(room,slot,'penalty',pitch.toAbsolute(pitch.AWAY_BOX,slot),'penalty');return;
          case 'faul-symulant':
            clearAction(room);room.lastPass=null;room.passSeq=(Number(room.passSeq)||0)+1;
            room.pass={id:room.passSeq,type:'duel',mode:'simulation',attacker:slot,origin,
              zone:pitch.forTeam(origin,slot),phase:'attackRoll',penalty:0,
              attackBase:0,defenceBase:0,attackRoll:null,defenceRoll:null,attackBonus:0,defenceBonus:0,
              attackCards:[],defenceCards:[]};
            room.lastRolls=[null,null];setEvent(room,'simulation',slot,origin,origin);return;
          default:throw Error('Tej karty nie można teraz użyć.');
        }
      }
      const shown={id:card.id,type:card.type,points:card.points};
      if(x.phase==='attackBuild'){
        x.attackBonus+=card.points;x.attackCards.push(shown);
      }else{
        x.defenceBonus+=card.points;x.defenceCards.push(shown);
        if(defenceWins(x))finishPass(room,false);
      }
    }
    function confirmPass(room,slot){
      if(!canConfirmPass(room,slot))throw Error('Nie można teraz zakończyć tej fazy.');
      const x=room.pass;
      if(x.phase==='attackBuild'){
        x.phase='defenceRoll';
        room.notice='Obrońca rzuca kostką.';
      }else finishPass(room,!defenceWins(x));
    }
    function checkPassId(room,data){
      if(!room.pass||data.passId!==room.pass.id)throw Error('Akcja już się zmieniła. Spróbuj ponownie.');
    }
    function botStep(room,slot){
      const x=room.pass;
      const usable=()=>room.players[slot].hand.filter(c=>playableCards(room,slot).includes(c.id));
      const special=(types)=>usable().find(c=>types.includes(c.type));
      if(!x){
        const legal=legalActions(room,slot);
        if(!legal.length)return;
        const card=special(['kontratak','kontra','karny','rzut-wolny']);
        if(card){usePassCard(room,slot,card.id);return;}
        selectPlayAction(room,slot,legal[0]);
        if(room.pass)rollPass(room,slot);
        return;
      }
      if(actor(x)!==slot)return;
      if(canRoll(room,slot)){
        if(x.phase==='defenceRoll'){
          const card=special(['spalony','wybicie-na-rzut-rozny','faul-rzut-wolny']);
          if(card&&attackStrength(x)>x.defenceBase+3){
            usePassCard(room,slot,card.id);return;
          }
        }
        rollPass(room,slot);return;
      }
      if(!ordinary(x)){if(canConfirmPass(room,slot))confirmPass(room,slot);return;}
      if(x.phase==='attackBuild'){
        if(attackStrength(x)<=x.defenceBase+6&&!x.attackCards.length){
          const cards=usable().filter(c=>c.category==='atak').sort((a,b)=>a.points-b.points);
          if(cards.length)usePassCard(room,slot,cards[0].id);
        }
        confirmPass(room,slot);return;
      }
      if(x.phase==='defenceBuild'){
        const cards=usable().filter(c=>c.category==='obrona'),needed=attackStrength(x)-defenceStrength(x);
        let best=null,bestSum=Infinity;
        for(let mask=1;mask<(1<<cards.length);mask++){
          const set=cards.filter((_,i)=>mask&(1<<i)),sum=set.reduce((v,c)=>v+c.points,0);
          if(sum>=needed&&(sum<bestSum||(sum===bestSum&&set.length<best.length))){best=set;bestSum=sum;}
        }
        if(best){for(const c of best){if(!room.pass)break;usePassCard(room,slot,c.id);}}
        if(room.pass){
          const card=special(['spalony','wybicie-na-rzut-rozny','faul-rzut-wolny','faul-symulant']);
          if(card){usePassCard(room,slot,card.id);return;}
          confirmPass(room,slot);
        }
      }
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
      const played=[];
      if(!Array.isArray(room.played))changed=true;
      for(const id of Array.isArray(room.played)?room.played:[]){
        if(!byId.has(id)||held.has(id)){changed=true;rebuild=true;continue;}
        played.push(id);held.add(id);
      }
      room.played=played;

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
      // w rękach, talii, kartach zagranych albo wśród sześciu wyłączonych kart.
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
      if(room.pass===undefined){
        // W v1041 akcje były deklaracjami, bez faz i rozstrzygania.
        room.pass=null;room.lastPass=null;room.playAction=null;room.botPending=null;
        changed=true;
      }
      if(room.pass&&(room.pass.origin!==room.ball||(modeOf(room.pass)!=='simulation'&&room.pass.attacker!==room.possession)||
          !['attackRoll','attackBuild','defenceRoll','defenceBuild'].includes(room.pass.phase))){
        room.pass=null;room.playAction=null;room.botPending=null;changed=true;
      }
      if(room.restart===undefined){room.restart=null;changed=true;}
      if(room.matchEnd===undefined){room.matchEnd=null;changed=true;}
      // W trwającym meczu ze starszej wersji nie znamy czasu rozpoczęcia.
      // Jeden zapis przy pierwszym odczycie uruchamia zegar wspólny dla obu kart.
      if(!Number.isFinite(room.matchStartedAt)&&room.kickoff?.phase==='started'&&!room.matchEnd){room.matchStartedAt=Date.now();changed=true;}
      if(room.matchStartedAt===undefined){room.matchStartedAt=null;changed=true;}
      if(room.matchEndedAt===undefined){room.matchEndedAt=null;changed=true;}
      if(room.specialEvent===undefined){room.specialEvent=null;changed=true;}
      if(room.pass&&room.pass.mode===undefined){room.pass.mode='normal';changed=true;}
      if(room.lastPass&&room.lastPass.mode===undefined){room.lastPass.mode='normal';changed=true;}
      if(room.pass&&room.pass.type===undefined){
        room.pass.type='pass';room.pass.penalty=0;
        room.pass.zone=pitch.forTeam(room.pass.origin,room.pass.attacker);changed=true;
      }
      if(room.lastPass&&room.lastPass.type===undefined){
        room.lastPass.type='pass';room.lastPass.penalty=0;
        room.lastPass.zone=pitch.forTeam(room.lastPass.origin,room.lastPass.attacker);changed=true;
      }
      if(!room.pass&&room.playAction!==null){
        const pendingShot=room.playAction?.type==='shoot'&&room.playAction.ball===room.ball&&room.playAction.slot===room.possession&&
          legalActions(room,room.possession).includes('shoot');
        if(pendingShot)selectPlayAction(room,room.possession,'shoot');
        else room.playAction=null;
        changed=true;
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
      const slot=room.players.findIndex(p=>p&&!p.isComputer&&!p.left&&p.token===session?.token);
      if(slot<0)throw Error('Sesja wygasła.');
      let changed=migrateCards(room);
      // Starsze pokoje nie miały etapu potwierdzania reprezentacji.
      for(const participant of room.players)if(participant&&typeof participant.teamReady!=='boolean'){participant.teamReady=false;changed=true;}
      if(endMatchIfNeeded(room))changed=true;
      if(scheduleBot(room))changed=true;
      if(changed)save(room);
      persistResult(room);
      return {room,slot,player:room.players[slot]};
    }
    function snapshot(room,slot) {
      return {code:room.code,slot,nick:room.players[slot].nick,
        players:room.players.map((p,i)=>p?{nick:p.nick,team:teamOf(p,i).name,teamId:teamOf(p,i).id,handCount:p.hand.length,teamReady:p.teamReady===true,isComputer:p.isComputer===true}:null),
        teams:room.players.map(teamWithPoints),
        readyToPlay:allReady(room),
        canChangeTeam:!room.players[slot].teamLocked,
        kickoff:room.kickoff,matchEnd:room.matchEnd??null,matchId:room.matchId??null,
        matchClock:Number.isFinite(room.matchStartedAt)?{startedAt:room.matchStartedAt,endsAt:room.matchStartedAt+MATCH_DURATION_MS,stoppedAt:room.matchEndedAt??null,gameSeconds:MATCH_GAME_SECONDS}:null,
        continueWaiting:Boolean(room.matchEnd&&room.players[slot].continueMatch),
        nextRound:room.nextRound??0,canSplitNextRoom:Boolean(room.matchEnd&&room.players[slot].continueMatch||room.nextRound&&!room.matchEnd&&room.kickoff?.phase!=='started'),
        possession:room.possession,
        activeSlot:room.matchEnd||room.kickoff?.phase!=='started'?null:room.pass?actor(room.pass):room.possession,
        playAction:room.playAction,restart:room.restart??null,specialEvent:room.specialEvent??null,
        canAllIn:canAllIn(room,slot),allIn:room.players.map(p=>p?.allIn??null),
        pass:passSnapshot(room.pass),lastPass:room.lastPass??null,
        shotPenalty:SHOT_PENALTY[pitch.forTeam(room.ball,slot)]??null,
        canConfirmPass:canConfirmPass(room,slot),playableCardIds:playableCards(room,slot),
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
      if(action==='league')return league();
      if(action==='create'){
        const nick=nickOf(data.nick);let code;
        do{code=randomString(5,alphabet);}while(load(code));
        const room={code,cardVersion:CARD_VERSION,cardTypes:signature,players:[newPlayer(nick,0),null],deck:[],discarded:[],played:[],score:[0,0],ball:pitch.CENTER,dice:null,lastRolls:[null,null],botPending:null,notice:'Oczekiwanie na drugiego gracza.'};
        resetKickoff(room);refillDeck(room);fillHand(room,room.players[0]);
        save(room);return credentials(room,0);
      }
      if(action==='join'){
        const nick=nickOf(data.nick),room=load(codeOf(data.code));
        if(!room)throw Error('Nie znaleziono pokoju w tej przeglądarce. To lokalny tryb testowy.');
        if(room.matchEnd)throw Error('Mecz w tym pokoju został zakończony.');
        const slot=room.players.findIndex(p=>!p);
        if(slot<0)throw Error('Pokój jest pełny.');
        if(room.players.some(p=>p?.nick.toLowerCase()===nick.toLowerCase()))throw Error('Ten nick jest już zajęty w tym pokoju.');
        migrateCards(room);
        room.players[slot]=newPlayer(nick,slot);fillHand(room,room.players[slot]);discardUnseenCards(room);room.notice=nick+' dołączył do pokoju.';
        save(room);return credentials(room,slot);
      }
      const {room,slot,player}=locate(data);
      if(action==='state')return snapshot(room,slot);
      if(room.matchEnd&&action!=='leave'&&action!=='continueMatch'&&action!=='splitNextRoom')throw Error('Mecz został zakończony.');
      if(action==='splitNextRoom')return splitNextRoom(room,slot);
      if(action==='continueMatch'){
        if(!room.matchEnd||data.matchId!==room.matchId)throw Error('Ten mecz nie oczekuje na decyzję.');
        player.continueMatch=true;
        advanceAfterFinish(room);
        save(room);return snapshot(room,slot);
      }else if(action==='confirmTeam'){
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
        throw Error('Karty dobierane są po zakończeniu ruchu.');
      }else if(action==='drawKickoff'){
        if(!allReady(room)||room.kickoff.phase!=='draw')throw Error('Losowanie zostało już zakończone.');
        if(data.afterSeq!==(room.dice?.seq??0))throw Error('Wynik rzutu się zmienił. Spróbuj ponownie.');
        doKickoffDraw(room);
      }else if(action==='selectPlayAction'){
        if(!['pass','shoot'].includes(data.type))throw Error('Wybierz podanie lub strzał.');
        if(data.ball!==room.ball)throw Error('Pozycja piłki się zmieniła. Spróbuj ponownie.');
        selectPlayAction(room,slot,data.type);
      }else if(action==='roll'){
        if(!room.pass){
          if(data.passId!=null||data.ball!==room.ball||data.afterActionId!==(room.lastPass?.id??null))
            throw Error('Akcja już się zmieniła. Spróbuj ponownie.');
          if(!legalActions(room,slot).includes('pass')){
            if(legalActions(room,slot).includes('shoot'))throw Error('W polu karnym rywala wybierz STRZAŁ.');
            throw Error('Tylko drużyna posiadająca piłkę może wybrać podanie lub strzał.');
          } 
          selectPlayAction(room,slot,'pass');
        }else checkPassId(room,data);
        rollPass(room,slot);
      }else if(action==='usePassCard'){
        if(room.pass)checkPassId(room,data);
        else if(data.passId!=null||data.ball!==room.ball||data.afterActionId!==(room.lastPass?.id??null))
          throw Error('Akcja już się zmieniła. Spróbuj ponownie.');
        usePassCard(room,slot,data.cardId);
      }else if(action==='allIn'){
        if(data.ball!==room.ball||data.passId!==(room.pass?.id??null))throw Error('Akcja już się zmieniła. Spróbuj ponownie.');
        applyAllIn(room,slot,data.target);
      }else if(action==='confirmPass'){
        checkPassId(room,data);
        confirmPass(room,slot);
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
        checkPassId(room,data);
        if(data.afterSeq!==room.dice?.seq)throw Error('Wynik rzutu się zmienił. Spróbuj ponownie.');
        rollPass(room,slot,true);
      }else if(action==='computerRoll'){
        const botSlot=1-slot,bot=room.players[botSlot];
        if(!bot?.isComputer||!allReady(room))throw Error('Brak komputera w meczu.');
        if(!pendingBot(room)||data.afterSeq!==room.botPending)return snapshot(room,slot);
        room.botPending=null;
        botStep(room,botSlot);
      }else if(action==='leave'){
        if(room.matchEnd){
          // Zachowaj obie reprezentacje i wynik końcowy dla gracza,
          // który nadal ogląda zakończony mecz. Zamknij pokój po wyjściu wszystkich.
          player.left=true;player.token=null;delete player.continueMatch;
          const keep=room.players.some(p=>p&&!p.isComputer&&!p.left);
          advanceAfterFinish(room);
          if(keep)save(room);
          return {ok:true};
        }
        room.players[slot]=null;room.notice=player.nick+' opuścił pokój.';
        if(room.players[1-slot]?.isComputer)room.players[1-slot]=null;
        if(room.players.some(Boolean)){
          if(room.nextRound&&room.kickoff?.phase!=='started')prepareNextRound(room,room.players,true);
          else{resetKickoff(room);refillDeck(room);}
          save(room);
        }else storage.removeItem(roomKey(room.code));
        return {ok:true};
      }else throw Error('Nieznana operacja.');
      endMatchIfNeeded(room);scheduleBot(room);save(room);persistResult(room);return snapshot(room,slot);
    }
    return {run,roomKey,leagueKey};
  }
  if(typeof module==='object'&&module.exports)module.exports={createStore};
  else root.GameStore={createStore};
})(typeof globalThis!=='undefined'?globalThis:this);
