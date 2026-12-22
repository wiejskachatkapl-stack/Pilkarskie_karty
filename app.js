'use strict';
const el = id => document.getElementById(id);
let session=null, state=null, busy=false;
let store=null,artworkCheck=null;
const failedArtwork=new Set();
let repairTimer=null;
const random=()=>{try{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296;}catch{return Math.random();}};
const diceView=Dice3D.create(el('diceBadge'),el('diceCube'),el('diceWho'));
const storageKey='pilkarska-gra-local-session-v1002:'+location.pathname.replace(/index\.html$/,'');
async function api(action,data={}){
  if(!store){
    if(!artworkCheck)artworkCheck=MatchCardCatalog.availableTypes();
    const available=await artworkCheck;
    try{
      if(!store)store=GameStore.createStore(localStorage,random,'pgk-local-v1002:'+location.pathname.replace(/index\.html$/,'')+':',available);
    }catch(error){artworkCheck=null;throw error;}
  }
  const activeStore=store;
  const operation=()=>activeStore.run(action,data);
  if(navigator.locks?.request) return navigator.locks.request('pgk-local-v1002:'+location.pathname.replace(/index\.html$/,''),operation);
  return operation();
}
function message(text,lobby=false){el(lobby?'lobbyStatus':'gameNotice').textContent=translatedNotice(text);}
function repairArtwork(type){
  if(!session)return;
  if(failedArtwork.has(type)){message(tr('Nie udało się wczytać grafiki karty. Otwórz grę ponownie online.'));return;}
  failedArtwork.add(type);
  store=null;artworkCheck=null;
  const token=session.token;
  const restore=async()=>{
    repairTimer=null;
    if(session?.token!==token||currentView!=='game')return;
    if(busy){repairTimer=setTimeout(restore,150);return;}
    try{
      const latest=await api('state',session);
      if(session?.token===token)applyRoomState(latest,false);
    }catch(error){message(error.message);}
  };
  if(repairTimer!==null)clearTimeout(repairTimer);
  repairTimer=setTimeout(restore,50);
}
function remember(){
  try{session?sessionStorage.setItem(storageKey,JSON.stringify(session)):sessionStorage.removeItem(storageKey);}catch{}
}
let computerTimer=null,scheduledComputerSeq=null;
function computerOpponent(snapshot=state){return snapshot?.players[1-snapshot.slot]?.isComputer===true;}
function clearComputerTimer(){
  if(computerTimer!==null)clearTimeout(computerTimer);
  computerTimer=null;scheduledComputerSeq=null;
}
function teamLabel(next,slot){return countryName(next.teams[slot]);}
const kickoffDiceViews=[0,1].map(i=>Dice3D.create(el('kickoffDice'+i),el('kickoffCube'+i),el('kickoffDiceWho'+i)));
let kickoffDiceKey=null,syncingKickoffDice=false,kickoffOpen=false,kickoffHadChoice=false;
function syncKickoffDice(next,animate){
  const k=next.kickoff;
  if(k?.phase==='started'||!next.readyToPlay)return;
  const hasResults=k.rolls.every(v=>Number.isInteger(v));
  const key=next.code+'|'+(hasResults?next.dice?.seq:'empty');
  if(key===kickoffDiceKey)return;
  kickoffDiceKey=key;syncingKickoffDice=true;
  for(let i=0;i<2;i++){
    const dice=kickoffDiceViews[i];
    if(hasResults)dice.show({value:k.rolls[i],seq:next.dice?.seq,nick:teamLabel(next,i)},animate,()=>{
      if(!syncingKickoffDice)updateGameButtons();
    });
    else{dice.reset();el('kickoffDiceWho'+i).textContent=tr('Gotowa do rzutu');}
  }
  syncingKickoffDice=false;
}
function updateKickoffChoice(){
  if(!state)return;
  const k=state.kickoff;
  const show=state.readyToPlay&&k?.phase!=='started';
  const rolling=kickoffDiceViews.some(d=>d.rolling());
  const own=show&&state.canChooseStarter&&!rolling;
  el('kickoffChoice').classList.toggle('hidden',!show);
  for(const id of ['gamePanel','gameControls','gamePitch'])el(id).inert=show;
  el('kickoffActions').classList.toggle('hidden',!own);
  el('kickoffOwn').disabled=!own||busy;el('kickoffOther').disabled=!own||busy;
  el('kickoffDraw').classList.toggle('hidden',k?.phase!=='draw'||!show);
  el('kickoffDraw').disabled=!show||!state.canDrawKickoff||busy||rolling;
  el('kickoffExit').disabled=busy;
  if(!show){
    if(kickoffOpen){kickoffDiceKey=null;kickoffDiceViews.forEach(d=>d.reset());}
    kickoffOpen=false;kickoffHadChoice=false;return;
  }
  for(let i=0;i<2;i++){
    const country=state.teams[i],img=el('kickoffImage'+i);
    if(img.getAttribute('src')!==country.image)img.src=country.image;
    img.alt=teamLabel(state,i);CardLanguage.country(img,country);
    el('kickoffNick'+i).textContent=(state.players[i].isComputer?tr('Komputer'):state.players[i].nick)+(i===state.slot?tr(' (Ty)'):'');
    el('kickoffTeam'+i).dataset.winner=String(k.phase==='choose'&&!rolling&&k.winner===i);
  }
  const both=k.rolls.every(v=>v!=null);
  el('kickoffDraw').textContent=both?tr('LOSUJ PONOWNIE'):tr('LOSUJ');
  el('kickoffResults').textContent=both&&!rolling?(teamLabel(state,0)+' '+k.rolls[0]+' : '+k.rolls[1]+' '+teamLabel(state,1)):'';
  el('kickoffDecision').textContent=rolling?tr('Sędzia losuje…'):k.phase==='draw'?(both?tr('Remis! Ponów losowanie.'):tr('Wyższy wynik wybiera, kto rozpoczyna.')):own?tr('Wygrywasz losowanie. Kto zaczyna?'):teamLabel(state,k.winner)+(lang==='en'?' is choosing who starts.':' wybiera, kto zaczyna.');
  if(own&&!kickoffHadChoice)el('kickoffOwn').focus();
  else if(!kickoffOpen&&!el('kickoffDraw').disabled)el('kickoffDraw').focus();
  kickoffOpen=true;kickoffHadChoice=own;
}
function resetKickoffUI(){
  kickoffDiceKey=null;kickoffOpen=false;kickoffHadChoice=false;
  kickoffDiceViews.forEach(d=>d.reset());
  el('kickoffChoice').classList.add('hidden');
  for(const id of ['gamePanel','gameControls','gamePitch'])el(id).inert=false;
}
let handItems=[];
function strengthText(base,roll,bonus,total,waiting,penalty=null){
  const deduction=penalty==null?'':' − '+penalty;
  if(waiting)return base+' + …'+deduction;
  if(roll==null)return String(base)+' + —'+deduction;
  return base+' + '+roll+(bonus?' + '+bonus:'')+deduction+' = '+total;
}
function updatePitchFlag(id,slot,own){
  const element=el(id),team=state.teams[slot];
  const [x,y,w,h]=team.flagBounds||[56,190,448,301];
  element.style.backgroundImage='url("'+team.image+'")';
  element.style.backgroundSize=(960/w*100)+'% '+(750/h*100)+'%';
  element.style.backgroundPosition=(x/(960-w)*100)+'% '+(y/(750-h)*100)+'%';
  element.style.aspectRatio=w+' / '+h;
  element.style.width='min(18%, calc(var(--pitch-flag-height) * '+(w/h)+'))';
  element.style.clipPath=team.id==='NP'?'polygon(0 0,100% 51%,37% 51%,96% 100%,0 100%)':'none';
  element.dataset.teamId=team.id;
  element.setAttribute('aria-label',teamLabel(state,slot)+' · '+tr(own?'Twoja połowa':'Połowa rywala'));
  element.title=element.getAttribute('aria-label');
}
function updateTurnDisplay(show){
  const active=state.activeSlot, own=state.slot, ended=Boolean(state.matchEnd);
  const info=el('turnInfo'), turn=el('turnLabel'), task=el('turnTask');
  info.dataset.turn=ended?'finished':!show?'':active===own?'own':'rival';
  for(let i=0;i<2;i++){
    const team=el('gameTeam'+i);
    team.dataset.side=i===own?'own':'rival';
    team.dataset.active=String(show&&!ended&&i===active);
    team.dataset.possession=String(show&&!ended&&i===state.possession);
  }
  updatePitchFlag('pitchOwn',own,true);updatePitchFlag('pitchRival',1-own,false);
  el('pitchOwn').dataset.possession=String(show&&!ended&&state.possession===own);
  el('pitchRival').dataset.possession=String(show&&!ended&&state.possession===1-own);
  if(!show){turn.textContent='';task.textContent='';return;}
  if(ended){turn.textContent=tr('WYNIK ZAPISANY');task.textContent='';return;}
  turn.textContent=tr(active===own?'TWÓJ RUCH':'RUCH RYWALA')+' · '+teamLabel(state,active);
  const x=state.pass, label=x?.mode==='simulation'?'Faul/symulant':x?.mode==='penalty'?'Rzut karny':state.restart?.kind==='freeKick'?'Rzut wolny':x?.type==='shoot'?'Strzał':'Podanie';
  const step=x?{attackRoll:'Rzut ataku',attackBuild:'Karty ataku / zatwierdzenie',defenceRoll:'Rzut obrony',defenceBuild:'Karty obrony / zatwierdzenie'}[x.phase]:
    state.possessionZone===5?'Wybierz strzał':'Wybierz podanie lub strzał';
  task.textContent=(x?tr(label)+' · ':'')+tr(step);
}
function updatePlayActions(){
  const show=state?.readyToPlay&&state.kickoff?.phase==='started'&&(state.possession===0||state.possession===1);
  const allowed=show?(state.availableActions||[]):[];
  const row=el('playActionRow'),buttons=el('playActionButtons'),confirm=el('confirmPass');
  const locked=busy||diceView.rolling();
  el('allInActions').classList.toggle('hidden',!show||!state.canAllIn);
  for(const id of ['allAttack','allDefence'])el(id).disabled=locked||!state.canAllIn;
  row.classList.toggle('hidden',!show);
  const panel=el('gamePanel');
  panel.classList.toggle('has-play-action',Boolean(show));
  panel.classList.toggle('match-ended',Boolean(state.matchEnd));
  updateTurnDisplay(show);
  buttons.classList.toggle('hidden',!allowed.length);
  for(const [id,type] of [['passAction','pass'],['shootAction','shoot']]){
    const button=el(id),canUse=allowed.includes(type);
    button.classList.toggle('hidden',!canUse);
    button.disabled=locked||!canUse;
    button.setAttribute('aria-pressed',String(canUse&&state.playAction?.type===type&&state.playAction?.slot===state.slot));
    if(type==='shoot'&&canUse)button.title=state.restart?.kind==='penalty'?tr('Rzut karny'):tr('Kara za odległość:')+' −'+state.shotPenalty;
  }
  confirm.classList.toggle('hidden',!state.canConfirmPass||!show);
  confirm.disabled=locked||!state.canConfirmPass;
  confirm.textContent=tr(state.pass?.phase==='defenceBuild'?'ZAKOŃCZ OBRONĘ':state.pass?.type==='shoot'?'ZATWIERDŹ STRZAŁ':'ZATWIERDŹ PODANIE');
  for(const {element,card} of handItems){
    const playable=show&&state.playableCardIds?.includes(card.id),active=playable&&!locked;
    element.classList.toggle('playable-card',active);
    element.classList.toggle('unavailable-card',Boolean(show&&!state.matchEnd&&!active));
    element.dataset.playLabel=active?tr('ZAGRAJ'):'';
    element.classList.toggle('playable-special',active&&card.category==='specjalna');
    element.tabIndex=active?0:-1;
    element.setAttribute('aria-disabled',String(!active));
    element.title=active?tr('Użyj karty')+': '+tr(card.name):tr(card.name);
  }
  const x=show&&(state.pass||state.lastPass);
  panel.classList.toggle('has-pass-totals',Boolean(x));
  el('passTotals').classList.toggle('hidden',!x);
  if(x){
    const rolling=diceView.rolling()&&state.dice?.kind==='play';
    const countOnly=x.mode==='penalty'||x.mode==='simulation';
    const a=rolling&&state.dice.slot===x.attacker,d=rolling&&state.dice.slot===1-x.attacker;
    const label=x.mode==='simulation'?'Faul/symulant':x.mode==='penalty'?'Rzut karny':x.type==='shoot'?'Strzał':'Podanie';
    el('attackStrength').textContent=tr(label)+': '+(countOnly?(a?'…':x.attackRoll??'—'):strengthText(x.attackBase,x.attackRoll,x.attackBonus,x.attackTotal,a,x.type==='shoot'?x.penalty:null));
    el('defenceStrength').textContent=tr(x.mode==='simulation'?'Rywal':'Obrona')+': '+(countOnly?(d?'…':x.defenceRoll??'—'):strengthText(x.defenceBase,x.defenceRoll,x.defenceBonus,x.defenceTotal,d));
    el('passTotals').classList.toggle('pass-finished',x.phase==='done'&&!rolling);
  }
  if(!show){el('possessionStatus').textContent='';return;}
  if(state.matchEnd){
    el('possessionStatus').textContent=state.matchEnd.winner===null?tr('REMIS'):tr('Wygrywa:')+' '+teamLabel(state,state.matchEnd.winner);
    return;
  }
  const label=tr('Piłka:')+' '+teamLabel(state,state.possession)+(state.possession===state.slot?tr(' (Ty)'):'');
  const restart=state.restart?.kind==='penalty'?tr('Rzut karny'):state.restart?.kind==='freeKick'?tr('Rzut wolny'):'';
  el('possessionStatus').textContent=label+(restart?' · '+restart:'');
}
function updateGameButtons(){
  if(!state)return;
  const locked=busy||diceView.rolling(),kickoff=state.kickoff?.phase!=='started';
  // Uzupełnianie kart jest automatyczne dopiero po zakończeniu ruchu.
  el('draw').disabled=true;
  el('roll').textContent=tr('RZUĆ KOSTKĄ');
  el('roll').title=tr(!state.pass&&state.availableActions?.includes('pass')?'Bez deklaracji rzut oznacza podanie.':'Rzuć kostką');
  el('roll').disabled=locked||kickoff||!state.canRoll;
  el('reroll').disabled=locked||!state.canReroll;
  updateKickoffChoice();updatePlayActions();
}
function planComputerRoll(delay=1800){
  const choosing=state?.canComputerChooseStarter===true;
  const seq=choosing?state.dice?.seq:state?.pendingComputerRoll;
  if(currentView!=='game'||!computerOpponent()||!Number.isInteger(seq)||!session){
    clearComputerTimer();return;
  }
  if(computerTimer!==null&&scheduledComputerSeq===seq)return;
  if(delay===1800&&choosing)delay=2700;
  else if(delay===1800&&state.kickoff?.phase==='started'&&state.dice?.kind==='kickoff')delay=1200;
  clearComputerTimer();scheduledComputerSeq=seq;
  const token=session.token;
  computerTimer=setTimeout(async()=>{
    computerTimer=null;scheduledComputerSeq=null;
    const valid=choosing?state?.canComputerChooseStarter&&state.dice?.seq===seq:state?.pendingComputerRoll===seq;
    if(session?.token!==token||!valid||currentView!=='game')return;
    if(busy||diceView.rolling()||kickoffDiceViews.some(d=>d.rolling())){planComputerRoll(250);return;}
    await act(choosing?'computerChooseStarter':'computerRoll',{afterSeq:seq});
  },delay);
}
function settledNotice(next,rollNotice){
  if(next.matchEnd)return tr('MECZ ZAKOŃCZONY')+' · '+tr(({goalDifference:'3 bramki przewagi',cardsExhausted:'Brak kart do gry',timeLimit:'Koniec czasu gry (90:00)'})[next.matchEnd.reason]||'Koniec meczu');
  const k=next.kickoff;
  if(k&&k.phase!=='started'){
    const own=k.rolls[next.slot],other=k.rolls[1-next.slot];
    const results=(own!=null&&other!=null)?own+' : '+other+' · ':'';
    if(k.phase==='choose')return results+tr('Wygrywa losowanie:')+' '+teamLabel(next,k.winner);
    if(own!=null&&other!=null&&own===other)return results+tr('Remis! Ponów losowanie.');
    return tr('Losowanie rozpoczęcia meczu');
  }
  const ev=next.specialEvent?.kind;
  if(ev){
    const events={
      kontra:'Kontra! Piłka przesuwa się do przodu.',
      kontratak:'Kontratak! Piłka w PK rywala.',
      spalony:'Spalony! Obrońca przejmuje piłkę.',
      corner:'Rzut rożny! Atakujący otrzymuje rzut wolny.',
      foul:next.restart?.kind==='penalty'?'Faul! Rzut karny.':'Faul! Rzut wolny.',
      freeKick:'Karta RZUT WOLNY! Wybierz podanie lub strzał.',
      penalty:'Karta KARNY! Rzuć kostką do karnego.',
      simulation:'Faul/symulant — pojedynek kostką.',
      simulationWin:next.restart?.kind==='penalty'?'Wygrany pojedynek! Rzut karny.':'Wygrany pojedynek! Rzut wolny.',
      simulationFail:'Nieudana symulacja! Rywal przejmuje piłkę.',
      allAttack:'Wszystko do ataku!',
      allDefence:'Wszystko do obrony!'
    };
    if(events[ev])return tr(events[ev])+(next.specialEvent.duelRolls?' ('+next.specialEvent.duelRolls.join(':')+')':'');
  }
  if(next.pass){
    const x=next.pass,attacker=x.attacker===next.slot,shoot=x.type==='shoot';
    if(x.mode==='simulation')return tr(x.phase==='attackRoll'?(attacker?'Rzuć kostką w pojedynku.':'Rywal rozpoczyna pojedynek.'):(attacker?'Rywal rzuca kostką w pojedynku.':'Rzuć kostką w pojedynku.'));
    if(x.mode==='penalty')return tr(x.phase==='attackRoll'?(attacker?'Rzuć kostką do karnego.':'Rywal rzuca kostką do karnego.'):(attacker?'Obrońca broni karnego.':'Rzuć kostką w obronie karnego.'));
    return tr({
      attackRoll:shoot?(attacker?'Rzuć kostką do strzału.':'Atakujący rzuca kostką do strzału.'):(attacker?'Rzuć kostką do podania.':'Atakujący rzuca kostką do podania.'),
      attackBuild:shoot?(attacker?'Użyj kart ataku lub zatwierdź strzał.':'Atakujący ustala siłę strzału.'):(attacker?'Użyj kart ataku lub zatwierdź podanie.':'Atakujący ustala siłę podania.'),
      defenceRoll:attacker?'Obrońca rzuca kostką.':'Rzuć kostką do obrony.',
      defenceBuild:attacker?'Obrońca ustala siłę obrony.':'Użyj kart obrony lub zakończ obronę.'
    }[x.phase]);
  }
  if(next.lastPass){
    if(next.lastPass.mode==='simulation')return tr(next.lastPass.success?'Wygrany pojedynek! Rzut wolny.':'Nieudana symulacja! Rywal przejmuje piłkę.');
    if(next.lastPass.mode==='penalty')return tr(next.lastPass.success?'Gol z karnego! Rywal rozpoczyna na własnej połowie.':'Karny obroniony! Piłka we własnym PK obrońcy.');
    if(next.lastPass.type==='shoot')return tr(next.lastPass.success?'GOOOL! Rywal rozpoczyna od środka.':'Strzał obroniony! Obrońca przejmuje piłkę.');
    return tr(next.lastPass.success?'Udane podanie! Piłka przesuwa się o jedną strefę.':'Podanie przerwane! Obrońca przejmuje piłkę.');
  }
  if(k?.phase==='started'&&next.dice?.kind==='kickoff')return tr('Rozpoczyna:')+' '+teamLabel(next,k.starter);
  return next.notice||'';
}
let matchClockTimer=null,clockRequest=null;
function clearMatchClockTimer(){
  if(matchClockTimer!==null)clearTimeout(matchClockTimer);
  matchClockTimer=null;
}
function clockText(seconds){
  return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
}
function scheduleClockTick(delay=100){
  clearMatchClockTimer();
  matchClockTimer=setTimeout(()=>{matchClockTimer=null;refreshMatchClock();},delay);
  // W przeglądarce uchwyt jest liczbą, w testach Node nie blokujemy procesu.
  matchClockTimer?.unref?.();
}
function refreshMatchClock(){
  clearMatchClockTimer();
  const clock=state?.matchClock,element=el('matchClock');
  if(currentView!=='game'||!state){
    element.textContent='00:00';element.dataset.phase='waiting';return;
  }
  if(!clock){
    element.textContent=state.matchEnd?'—':'00:00';element.dataset.phase='waiting';return;
  }
  const now=Date.now(),until=clock.endsAt-clock.startedAt;
  const observed=Number.isFinite(clock.stoppedAt)?clock.stoppedAt:now;
  const elapsed=Math.max(0,Math.min(until,observed-clock.startedAt));
  const seconds=Math.min(clock.gameSeconds,Math.floor(elapsed*clock.gameSeconds/until));
  element.textContent=clockText(seconds);
  element.dataset.phase=state.matchEnd?'finished':seconds>=80*60?'late':'running';
  if(state.matchEnd)return;
  if(now<clock.endsAt){scheduleClockTick(Math.min(100,clock.endsAt-now));return;}
  if(busy||clockRequest||!session){scheduleClockTick(150);return;}
  // Po osiągnięciu 90:00 odczyt stanu pod blokadą pokoju kończy mecz
  // i zapisuje tabelę. Nawet przy dwóch otwartych kartach tylko raz.
  const key={token:session.token,matchId:state.matchId};
  clockRequest=key;
  void api('state',session).then(next=>{
    if(session?.token===key.token&&state?.matchId===key.matchId)applyRoomState(next,false);
  }).catch(error=>{
    if(session?.token===key.token&&state?.matchId===key.matchId)message(error.message);
  }).finally(()=>{
    if(clockRequest===key)clockRequest=null;
    if(session?.token===key.token&&state?.matchId===key.matchId&&!state.matchEnd)scheduleClockTick(250);
  });
}
function render(next,animateDice=true){
  state=next;
  el('playerNick').textContent=next.nick;
  el('roomCode').textContent=next.code;
  for(let i=0;i<2;i++){
    el('nick'+i).textContent=next.players[i]?((next.players[i].isComputer?tr('Komputer'):next.players[i].nick)+(i===next.slot?tr(' (Ty)'):'')):tr('Oczekiwanie…');
    el('score'+i).textContent=next.score[i];
    const country=next.teams[i];
    const image=el('teamImage'+i),button=el('teamButton'+i),change=el('teamChange'+i);
    if(image.getAttribute('src')!==country.image)image.src=country.image;
    image.alt=countryName(country);
    CardLanguage.country(image,country);
    const own=i===next.slot;
    const canChange=own&&next.canChangeTeam;
    button.disabled=!canChange;button.title=canChange?(lang==='en'?'Change team: ':'Zmień reprezentację: ')+countryName(country):countryName(country);
    button.setAttribute('aria-label',button.title+' · '+CardLanguage.pointLabel(country));
    change.classList.toggle('hidden',!canChange);
    
  }
  el('deckCount').textContent=Number.isInteger(next.deckCount)?String(next.deckCount):'—';
  el('hand').replaceChildren();handItems=[];
  for(let i=0;i<5;i++){
    const slot=document.createElement('div');slot.className='slot';
    const card=next.hand[i];
    if(card){
      handItems.push({element:slot,card});
      slot.setAttribute('role','button');slot.setAttribute('aria-disabled','true');slot.tabIndex=-1;
      const use=()=>{
        if(!busy&&!diceView.rolling()&&state?.playableCardIds?.includes(card.id))
          void act('usePassCard',{passId:state.pass?.id??null,cardId:card.id,ball:state.ball,afterActionId:state.lastPass?.id??null});
      };
      slot.addEventListener('click',use);
      slot.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();use();}});
      const artwork=MatchCardCatalog.get(card.type);
      if(artwork){
        slot.classList.add('filled','graphic');
        const image=document.createElement('img');image.className='hand-card-art';image.alt=tr(artwork.name);image.title=tr(artwork.name);
        image.draggable=false;
        slot.append(image);CardLanguage.match(image,artwork);slot.title=image.title;slot.setAttribute("aria-label",image.title);
        image.addEventListener('error',()=>{
          if(!slot.isConnected)return;
          slot.classList.remove('graphic');
          slot.replaceChildren();
          slot.textContent=tr('Wczytywanie grafiki…');
          repairArtwork(card.type);
        },{once:true});
        if(window.CardPalette)window.CardPalette.setImage(image,artwork);
        else image.src=artwork.image;
      }else{
        slot.textContent=tr('Wczytywanie grafiki…');
        repairArtwork(card.type);
      }
    }
    el('hand').append(slot);
  }
  // Całe boisko pozostaje widoczne; pozycja piłki zależy od perspektywy drużyny.
  const zone=next.ballZone??PitchZones.CENTER;
  el('ball').style.top=PitchZones.position[zone]+'%';
  el('ball').setAttribute('aria-label',tr('Pozycja piłki')+' — '+tr('Strefa')+' '+zone);
  const rollNotice=next.dice&&next.notice===next.dice.nick+(next.dice.reroll?' powtórzył rzut: ':' wyrzucił ')+next.dice.value+'.';
  syncKickoffDice(next,animateDice);
  diceView.show(next.dice?.kind==='kickoff'?null:next.dice,animateDice,()=>{
    if(state?.dice&&diceView.matches(state.dice)&&state.notice===next.notice){
      message(settledNotice(state,rollNotice));
    }
    updateGameButtons();
  });
  message(!next.matchEnd&&diceView.rolling()&&next.dice?.kind==='play'?next.dice.nick+' rzuca kostką…':settledNotice(next,rollNotice));
  updateGameButtons();refreshMatchClock();planComputerRoll();if(el('league').open)renderLeague();
}
function updateMatchPrompt(){
  const dlg=el('matchPrompt'),ending=state?.matchEnd;
  if(!ending||currentView!=='game'){
    if(dlg.open)dlg.close();return;
  }
  const waiting=state.continueWaiting;
  el('matchPromptTeams').textContent=teamLabel(state,0)+' — '+teamLabel(state,1);
  el('matchPromptScore').textContent=ending.score.join(' : ');
  el('matchPromptWinner').textContent=ending.winner===null?tr('REMIS'):tr('Wygrywa:')+' '+teamLabel(state,ending.winner);
  el('matchPromptQuestion').textContent=tr(waiting?'Czekasz na decyzję rywala…':'Grasz dalej?');
  el('matchPromptDetail').textContent=waiting?tr('Możesz poczekać albo utworzyć nowy pokój dla innego przeciwnika.'):(ending.reason==='timeLimit'?tr('Koniec czasu gry (90:00)')+' · ':'')+tr('Wybierzesz reprezentację do następnego meczu.');
  el('matchPromptYes').classList.toggle('hidden',waiting);
  el('matchPromptYes').disabled=busy||waiting;
  el('matchPromptNo').disabled=busy;
  el('matchPromptNo').textContent=tr(waiting?'WYJŚCIE':'NIE');
  el('matchPromptSplit').classList.toggle('hidden',!waiting);
  el('matchPromptSplit').disabled=busy;
  if(!dlg.open&&!el('league').open&&!countryPicker.open)dlg.showModal();
}
async function matchDecision(yes){
  if(busy||!session||!state?.matchEnd)return;
  if(yes){
    if(state.continueWaiting)return;
    const matchId=state.matchId;
    session.step='country';remember();
    await act('continueMatch',{matchId});
    updateMatchPrompt();
    return;
  }
  busy=true;updateMatchPrompt();clearComputerTimer();
  try{await api('leave',session);goLobby();}catch(e){el('matchPromptDetail').textContent=translatedNotice(e.message);}
  finally{busy=false;updateMatchPrompt();}
}
async function splitNextRoom(){
  if(busy||!session||!state?.canSplitNextRoom)return;
  busy=true;clearComputerTimer();updateMatchPrompt();
  if(currentView==='setupCountry')renderSetup();
  try{
    const reply=await api('splitNextRoom',session);
    resetSetup();session={code:reply.code,token:reply.token,step:'country'};remember();
    busy=false;applyRoomState(reply.state,false);
  }catch(e){
    if(currentView==='setupCountry')el('setupStatus').textContent=translatedNotice(e.message);
    else el('matchPromptDetail').textContent=translatedNotice(e.message);
  }finally{busy=false;updateMatchPrompt();if(currentView==='setupCountry')renderSetup();}
}
el('matchPromptYes').addEventListener('click',()=>void matchDecision(true));
el('matchPromptNo').addEventListener('click',()=>void matchDecision(false));
el('matchPromptSplit').addEventListener('click',()=>void splitNextRoom());
el('matchPrompt').addEventListener('cancel',e=>e.preventDefault());
let currentView='lobby';
function setView(view){
  for(const id of ['lobby','modeScreen','setupCountry','game'])el(id).classList.toggle('hidden',id!==view);
  currentView=view;
  if(view!=='game')clearMatchClockTimer();
}
function applyRoomState(next,animateDice=true){
  state=next;
  for(const [nick,code] of [['modeNick','modeCode'],['setupNick','setupCode']]){
    el(nick).textContent=next.nick;el(code).textContent=next.code;
  }
  if(next.readyToPlay){
    if(!next.canChangeTeam&&countryPicker.open)countryPicker.close();
    const wasGame=currentView==='game';
    setView('game');render(next,wasGame&&animateDice);updateMatchPrompt();
    return;
  }
  if(el('matchPrompt').open)el('matchPrompt').close();
  clearComputerTimer();resetKickoffUI();
  if(currentView==='game'){if(countryPicker.open)countryPicker.close();if(el('league').open)el('league').close();diceView.reset();}
  const own=next.players[next.slot];
  if(next.nextRound){
    const roundKey=next.code+'|'+next.nextRound;
    if(setupRoundKey!==roundKey){
      setupRoundKey=roundKey;selectedTeam=next.teams[next.slot].id;setupContinent=next.teams[next.slot].continent;setupSearch.value='';opponentMode='human';
      setupPage=Math.max(0,Math.floor(getSetupCountries().findIndex(c=>c.id===selectedTeam)/PAGE_SIZE));
    }
    session.step='country';remember();
  }
  if(own?.teamReady){
    session.step='country';remember();setView('setupCountry');renderSetup();
  }else if(session.step==='country'){
    setView('setupCountry');renderSetup();
  }else{
    setView('modeScreen');
  }
}
function openGame(newState,fromGesture=false){
  applyRoomState(newState,false);
  window.GameOrientation?.enter(fromGesture);
}
window.addEventListener('storage',async event=>{
  if(!session||!store||event.key!==store.roomKey(session.code))return;
  const token=session.token;
  try{const next=await api('state',session);if(session?.token===token)applyRoomState(next);}
  catch(e){if(session?.token===token)goLobby(e.message);}
});
window.addEventListener('focus',()=>{if(currentView==='game')refreshMatchClock();});
function goLobby(text=''){
  if(el('matchPrompt').open)el('matchPrompt').close();
  if(el('countryPicker').open)el('countryPicker').close();
  if(el('league').open)el('league').close();
  window.GameOrientation?.leave();
  clearComputerTimer();diceView.reset();resetKickoffUI();
  if(repairTimer!==null){clearTimeout(repairTimer);repairTimer=null;}
  session=null;state=null;busy=false;failedArtwork.clear();remember();
  resetSetup();el('modeInfo').classList.add('hidden');setView('lobby');message(text,true);
}
async function start(action){
  if(busy)return;
  busy=true;el('create').disabled=true;el('join').disabled=true;message(tr('Sprawdzam dostępność grafik kart…'),true);
  try{
    const reply=await api(action,{nick:el('nick').value,code:el('code').value});
    resetSetup();session={code:reply.code,token:reply.token,step:'menu'};remember();
    busy=false;openGame(reply.state,true);
  }catch(e){message(e.message,true);}
  finally{busy=false;el('create').disabled=false;el('join').disabled=false;}
}
async function act(action,data={}){
  if(busy||!session)return false;
  busy=true;el('draw').disabled=true;el('roll').disabled=true;el('reroll').disabled=true;el('kickoffOwn').disabled=true;el('kickoffOther').disabled=true;el('kickoffDraw').disabled=true;el('passAction').disabled=true;el('shootAction').disabled=true;el('confirmPass').disabled=true;
  try{const response=await api(action,{...session,...data});busy=false;applyRoomState(response);return true;}
  catch(e){try{applyRoomState(await api('state',session),false);}catch{}if(!state?.matchEnd)message(e.message);return false;}
  finally{busy=false;updateGameButtons();}
}
// Wybór kraju nie zmienia kart akcji, wyniku ani stanu piłki.
const countryPicker=el('countryPicker');
const countrySearch=el('countrySearch'),countryContinent=el('countryContinent'),countryGrid=el('countryGrid');
const countryList=[...CountryCatalog.list].sort((a,b)=>countryName(a).localeCompare(countryName(b),lang));
const normalizeCountry=text=>text.toLocaleLowerCase('pl').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l');
// Ekran wyboru rozgrywki i niezależny wybór własnej reprezentacji.
const setupTabs=el('setupContinentTabs'),setupSearch=el('setupSearch');
const continentTabs=[
  ['Europa',tr('EUROPA')],['Afryka',tr('AFRYKA')],['Azja',tr('AZJA')],
  ['Ameryka Północna',tr('AMERYKA PŁN.')],['Ameryka Południowa',tr('AMERYKA PŁD.')],['Oceania',tr('OCEANIA')]
];
const PAGE_SIZE=5;
let selectedTeam=null,setupContinent='Europa',setupPage=0,opponentMode='computer',setupRoundKey=null;
function resetSetup(){
  selectedTeam=null;setupContinent='Europa';setupPage=0;setupSearch.value='';opponentMode='computer';setupRoundKey=null;
}
for(const [continent,label] of continentTabs){
  const button=document.createElement('button');button.type='button';button.textContent=tr(label);button.dataset.continent=continent;
  button.addEventListener('click',()=>{if(busy)return;setupContinent=continent;setupPage=0;setupSearch.value='';renderSetup();});
  setupTabs.append(button);
}
function getSetupCountries(){
  const q=normalizeCountry(setupSearch.value.trim());
  // Wyszukiwanie po nazwie przeszukuje wszystkie kontynenty.
  return countryList.filter(c=>q?(normalizeCountry(c.name).includes(q)||normalizeCountry(countryName(c)).includes(q)):c.continent===setupContinent);
}
function renderSetup(){
  if(!state)return;
  const own=state.players[state.slot],opponent=state.players[1-state.slot];
  const waiting=own?.teamReady===true;
  if(opponent&&!opponent.isComputer)opponentMode='human';
  el('setupOpponent').classList.toggle('hidden',waiting||!!opponent);
  el('opponentComputer').setAttribute('aria-pressed',String(opponentMode==='computer'));
  el('opponentHuman').setAttribute('aria-pressed',String(opponentMode==='human'));
  el('opponentComputer').disabled=busy;el('opponentHuman').disabled=busy;
  el('setupAddComputer').classList.toggle('hidden',!waiting||!!opponent);
  el('setupAddComputer').disabled=busy;
  el('setupSplitRoom').classList.toggle('hidden',!state.canSplitNextRoom||!opponent);
  el('setupSplitRoom').disabled=busy;
  setupTabs.classList.toggle('hidden',waiting);
  el('setupChooseArea').classList.toggle('hidden',waiting);
  el('setupWaiting').classList.toggle('hidden',!waiting);
  el('setupTitle').textContent=waiting?tr('TWOJA REPREZENTACJA'):tr('WYBIERZ SWOJĄ REPREZENTACJĘ');
  el('setupBack').disabled=busy||(waiting&&!state.canChangeTeam);
  el('setupBack').textContent=waiting?tr('ZMIEŃ REPREZENTACJĘ'):tr('WRÓĆ');
  el('setupConfirm').classList.toggle('hidden',waiting);
  el('setupConfirm').disabled=busy||!selectedTeam||waiting;
  if(waiting){
    const team=state.teams[state.slot];
    if(el('waitingImage').getAttribute('src')!==team.image)el('waitingImage').src=team.image;el('waitingImage').alt=countryName(team);CardLanguage.country(el('waitingImage'),team);el('waitingCountry').textContent=countryName(team);
    el('waitingOpponent').textContent=opponent?opponent.nick+(lang==='en'?' is choosing a team…':' wybiera swoją reprezentację…'):tr('Oczekiwanie na drugiego gracza…');
    el('waitingDetail').textContent=opponent?tr('Mecz rozpocznie się automatycznie po zatwierdzeniu wyboru.'):tr('Przekaż kod pokoju drugiemu graczowi i otwórz grę w drugiej karcie tej samej przeglądarki.');
    el('setupStatus').textContent=tr('Twój wybór został zatwierdzony.');
    return;
  }
  for(const button of setupTabs.querySelectorAll('button')){
    button.setAttribute('aria-pressed',String(!setupSearch.value.trim()&&button.dataset.continent===setupContinent));
    button.disabled=busy;
  }
  const countries=getSetupCountries();
  const pages=Math.max(1,Math.ceil(countries.length/PAGE_SIZE));
  setupPage=Math.min(Math.max(0,setupPage),pages-1);
  const items=countries.slice(setupPage*PAGE_SIZE,(setupPage+1)*PAGE_SIZE);
  const frag=document.createDocumentFragment();
  for(const country of items){
    const button=document.createElement('button');button.type='button';button.className='setup-country-card';
    button.setAttribute('aria-label',countryName(country)+' · '+CardLanguage.pointLabel(country));button.setAttribute('aria-pressed',String(selectedTeam===country.id));
    button.dataset.teamId=country.id;button.disabled=busy;
    const img=document.createElement('img');img.src=country.image;img.alt=countryName(country);img.draggable=false;
    button.append(img);CardLanguage.country(img,country);frag.append(button);
  }
  if(!items.length){const empty=document.createElement('p');empty.className='setup-empty';empty.textContent=tr('Nie znaleziono reprezentacji.');frag.append(empty);}
  el('setupCards').replaceChildren(frag);
  el('setupPageInfo').textContent=countries.length?((lang==='en'?'Page ':'Strona ')+(setupPage+1)+(lang==='en'?' of ':' z ')+pages+' · '+countries.length+(lang==='en'?' teams':' reprezentacji')):tr('0 reprezentacji');
  el('setupPrev').disabled=busy||setupPage===0;
  el('setupNext').disabled=busy||setupPage>=pages-1;
  el('setupStatus').textContent=selectedTeam?(lang==='en'?'Selected: ':'Wybrano: ')+countryName(CountryCatalog.get(selectedTeam)):tr('Wybierz kartę swojej reprezentacji.');
}
function openSetup(){
  if(!session||!state||busy)return;
  resetSetup();session.step='country';remember();setView('setupCountry');renderSetup();
}
async function setupAct(action,data={}){
  if(busy||!session)return;
  busy=true;renderSetup();
  try{
    const reply=await api(action,{...session,...data});busy=false;
    applyRoomState(reply,false);
  }catch(e){
    busy=false;
    try{applyRoomState(await api('state',session),false);}catch{}
    el('setupStatus').textContent=translatedNotice(e.message);
  }finally{busy=false;}
}
el('modeSingle').addEventListener('click',openSetup);
function comingSoon(name){
  el('modeInfoTitle').textContent=name;el('modeInfo').classList.remove('hidden');el('modeInfoClose').focus();
}
el('modeNations').addEventListener('click',()=>comingSoon(tr('Liga Narodów')));
el('modeWorld').addEventListener('click',()=>comingSoon(lang==='en'?'World Cup':'Mundial'));
el('modeInfoClose').addEventListener('click',()=>el('modeInfo').classList.add('hidden'));
setupSearch.addEventListener('input',()=>{setupPage=0;renderSetup();});
el('setupPrev').addEventListener('click',()=>{if(setupPage>0){setupPage--;renderSetup();}});
el('setupNext').addEventListener('click',()=>{setupPage++;renderSetup();});
el('setupCards').addEventListener('click',event=>{
  const button=event.target.closest('button[data-team-id]');
  if(!button||busy)return;
  selectedTeam=button.dataset.teamId;renderSetup();
  el('setupCards').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
});
el('opponentComputer').addEventListener('click',()=>{if(!busy){opponentMode='computer';renderSetup();}});
el('opponentHuman').addEventListener('click',()=>{if(!busy){opponentMode='human';renderSetup();}});
el('setupConfirm').addEventListener('click',()=>{
  if(selectedTeam)void setupAct('confirmTeam',{teamId:selectedTeam,withComputer:opponentMode==='computer'&&!state?.players[1-state.slot]});
});
el('setupAddComputer').addEventListener('click',()=>void setupAct('addComputer'));
el('setupSplitRoom').addEventListener('click',()=>void splitNextRoom());
el('setupBack').addEventListener('click',()=>{
  if(busy||!state)return;
  if(state.players[state.slot]?.teamReady){
    selectedTeam=state.teams[state.slot].id;setupContinent=state.teams[state.slot].continent;setupSearch.value='';
    const items=getSetupCountries();setupPage=Math.max(0,Math.floor(items.findIndex(c=>c.id===selectedTeam)/PAGE_SIZE));
    void setupAct('cancelTeam');
  }else{session.step='menu';remember();setView('modeScreen');}
});
async function leaveSetup(){
  if(busy||!confirm(tr('Opuścić pokój?')))return;
  try{if(session)await api('leave',session);goLobby();}catch(e){if(state)el('setupStatus').textContent=translatedNotice(e.message);}
}
for(const id of ['modeExit','setupExit'])el(id).addEventListener('click',leaveSetup);
for(const id of ['modeRoom','setupRoom'])el(id).addEventListener('click',async()=>{
  if(!session)return;
  try{await navigator.clipboard.writeText(session.code);
    const button=el(id),code=button.querySelector('strong');
    code.textContent=session.code+' ✓';setTimeout(()=>{if(session)code.textContent=session.code;},1500);
  }catch{prompt(tr('Kod pokoju:'),session.code);}
});
for(const continent of CountryCatalog.continents){
  const option=document.createElement('option');option.value=continent;option.textContent=tr(continent);countryContinent.append(option);
}
function filterCountries(){
  const query=normalizeCountry(countrySearch.value.trim());
  const filtered=countryList.filter(country=>(!countryContinent.value||country.continent===countryContinent.value)&&
    (!query||(normalizeCountry(country.name).includes(query)||normalizeCountry(countryName(country)).includes(query))));
  const selected=state?.teams[state.slot]?.id;
  const frag=document.createDocumentFragment();
  for(const country of filtered){
    const button=document.createElement('button');button.type='button';button.className='country-option';
    button.dataset.teamId=country.id;button.setAttribute('aria-pressed',String(selected===country.id));
    const img=document.createElement('img');img.src=country.image;img.alt='';img.loading='lazy';img.decoding='async';img.draggable=false;
    const name=document.createElement('span');name.textContent=countryName(country);
    const shown=country.id===selected?state.teams[state.slot]:country;
    button.setAttribute('aria-label',countryName(shown)+' · '+CardLanguage.pointLabel(shown));
    button.append(img,name);CardLanguage.country(img,shown);frag.append(button);
  }
  countryGrid.replaceChildren(frag);
  countryGrid.scrollTop=0;
  el('countryCount').textContent=filtered.length?filtered.length+' / '+countryList.length+(lang==='en'?' teams':' reprezentacji'):tr('Brak pasujących reprezentacji.');
}
function openCountryPicker(){
  if(!state||busy||countryPicker.open||!state.canChangeTeam)return;
  countrySearch.value='';countryContinent.value='';
  filterCountries();countryPicker.showModal();el('closeCountryPicker').focus();
}
for(let i=0;i<2;i++){
  const openOwn=()=>{if(state?.slot===i)openCountryPicker();};
  el('teamButton'+i).addEventListener('click',openOwn);
  el('teamChange'+i).addEventListener('click',openOwn);
}
countrySearch.addEventListener('input',filterCountries);
countryContinent.addEventListener('change',filterCountries);
el('closeCountryPicker').addEventListener('click',()=>countryPicker.close());
countryGrid.addEventListener('click',async event=>{
  const button=event.target.closest('button[data-team-id]');
  if(!button||busy||!state)return;
  const teamId=button.dataset.teamId;
  if(state.teams[state.slot].id===teamId){countryPicker.close();return;}
  if(await act('setTeam',{teamId})){if(countryPicker.open)countryPicker.close();}
  else if(countryPicker.open)el('countryCount').textContent=tr('Nie udało się zmienić reprezentacji. Spróbuj ponownie.');
});
el('roomForm').addEventListener('submit',e=>{e.preventDefault();start('create');});
el('join').addEventListener('click',()=>start('join'));
el('draw').addEventListener('click',()=>{if(!el('draw').disabled)void act('draw');});
for(const [id,type] of [['passAction','pass'],['shootAction','shoot']]){
  el(id).addEventListener('click',()=>{
    if(!el(id).disabled&&state?.availableActions?.includes(type))
      void act('selectPlayAction',{type,ball:state.ball});
  });
}

el('roll').addEventListener('click',()=>{if(!el('roll').disabled&&state)void act('roll',{passId:state.pass?.id??null,ball:state.ball,afterActionId:state.lastPass?.id??null});});
for(const [id,target] of [['allAttack','attack'],['allDefence','defence']]){
  el(id).addEventListener('click',()=>{
    if(!el(id).disabled&&state?.canAllIn&&confirm(tr('Zmiana statystyk jest nieodwracalna do końca meczu. Potwierdzasz?')))
      void act('allIn',{target,ball:state.ball,passId:state.pass?.id??null});
  });
}

el('reroll').addEventListener('click',()=>{if(!el('reroll').disabled&&state?.pass)void act('reroll',{passId:state.pass.id,afterSeq:state.dice?.seq});});
el('confirmPass').addEventListener('click',()=>{if(!el('confirmPass').disabled&&state?.pass)void act('confirmPass',{passId:state.pass.id});});
el('kickoffDraw').addEventListener('click',()=>{if(state?.canDrawKickoff&&!el('kickoffDraw').disabled)void act('drawKickoff',{afterSeq:state.dice?.seq??0});});
el('kickoffOwn').addEventListener('click',()=>{if(state?.canChooseStarter&&!el('kickoffOwn').disabled)void act('chooseStarter',{startingSlot:state.slot,afterSeq:state.dice?.seq});});
el('kickoffOther').addEventListener('click',()=>{if(state?.canChooseStarter&&!el('kickoffOther').disabled)void act('chooseStarter',{startingSlot:1-state.slot,afterSeq:state.dice?.seq});});
async function leaveGame(){
  if(busy||!confirm(tr('Opuścić pokój?')))return;
  busy=true;clearComputerTimer();
  try{if(session)await api('leave',session);goLobby();}catch(e){message(e.message);}
  finally{busy=false;updateGameButtons();if(session)planComputerRoll();}
}
for(const id of ['exit','kickoffExit'])el(id).addEventListener('click',leaveGame);
el('copyRoom').addEventListener('click',async()=>{
  if(!session)return;
  try{await navigator.clipboard.writeText(session.code);message(tr('Skopiowano kod pokoju.'));}
  catch{prompt(tr('Kod pokoju:'),session.code);}
});
function leagueCell(row,value,cls=''){
  const td=document.createElement('td');td.textContent=String(value);if(cls)td.className=cls;row.append(td);
}
function leagueCountry(id){const c=CountryCatalog.get(id);return c?countryName(c):id;}
function leagueData(){
  const local=store||GameStore.createStore(localStorage,random,'pgk-local-v1002:'+location.pathname.replace(/index\.html$/,'')+':');
  return local.run('league');
}
function renderLeague(){
  const rowsEl=el('leagueRows'),matchesEl=el('leagueMatches'),status=el('leagueStatus');
  rowsEl.replaceChildren();matchesEl.replaceChildren();
  try{
    const data=leagueData();
    status.textContent=data.matches.length?tr('Zakończone mecze:')+' '+data.matches.length+' · '+tr('Wygrana 3 pkt · Remis 1 pkt · Porażka 0 pkt'):tr('Nie rozegrano jeszcze żadnego meczu.');
    data.rows.forEach((r,i)=>{
      const row=document.createElement('tr');if(state?.teams?.some(t=>t.id===r.teamId))row.className='league-current';
      [i+1,leagueCountry(r.teamId),r.played,r.wins,r.draws,r.losses,r.gf+':'+r.ga,(r.gd>0?'+':'')+r.gd,r.points].forEach((value,j)=>leagueCell(row,value,j===1?'league-name':j===8?'league-points':''));
      rowsEl.append(row);
    });
    for(const result of data.matches){
      const row=document.createElement('tr');
      const date=new Date(result.finishedAt).toLocaleDateString(lang==='en'?'en-GB':'pl-PL');
      [date,leagueCountry(result.teams[0]),result.score.join(' : '),leagueCountry(result.teams[1]),tr(result.computer?'Komputer':'Dwóch graczy')].forEach((v,j)=>leagueCell(row,v,j===2?'league-points':''));
      matchesEl.append(row);
    }
  }catch(e){status.textContent=tr('Nie udało się odczytać tabeli wyników.');}
}
function openLeague(){if(el('matchPrompt').open)el('matchPrompt').close();renderLeague();if(!el('league').open)el('league').showModal();}
for(const id of ['table','lobbyTable','matchPromptTable'])el(id).addEventListener('click',openLeague);
el('closeLeague').addEventListener('click',()=>{el('league').close();updateMatchPrompt();});
el('league').addEventListener('close',()=>updateMatchPrompt());
window.addEventListener('storage',e=>{if(el('league').open&&e.key?.endsWith(':league-results-v1'))renderLeague();});

(async()=>{
  try{
    const stored=JSON.parse(sessionStorage.getItem(storageKey)||'null');
    if(stored?.token&&stored?.code){message(tr('Sprawdzam dostępność grafik kart…'),true);session=stored;const old=await api('state',session);openGame(old);}
  }catch(error){goLobby(error.message||tr('Poprzednia sesja wygasła.'));}
})();
