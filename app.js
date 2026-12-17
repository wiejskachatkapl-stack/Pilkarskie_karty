'use strict';
const el = id => document.getElementById(id);
let session=null, state=null, busy=false;
let store=null;
const random=()=>{try{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296;}catch{return Math.random();}};
const diceView=Dice3D.create(el('diceBadge'),el('diceCube'),el('diceWho'));
const storageKey='pilkarska-gra-local-session-v1002:'+location.pathname.replace(/index\.html$/,'');
async function api(action,data={}){
  if(!store)store=GameStore.createStore(localStorage,random,'pgk-local-v1002:'+location.pathname.replace(/index\.html$/,'')+':');
  const operation=()=>store.run(action,data);
  if(navigator.locks?.request) return navigator.locks.request('pgk-local-v1002:'+location.pathname.replace(/index\.html$/,''),operation);
  return operation();
}
function message(text,lobby=false){el(lobby?'lobbyStatus':'gameNotice').textContent=text;}
function remember(){
  try{session?sessionStorage.setItem(storageKey,JSON.stringify(session)):sessionStorage.removeItem(storageKey);}catch{}
}
function render(next,animateDice=true){
  state=next;
  el('playerNick').textContent=next.nick;
  el('roomCode').textContent=next.code;
  for(let i=0;i<2;i++){
    el('nick'+i).textContent=next.players[i]?(next.players[i].nick+(i===next.slot?' (Ty)':'')):'Oczekiwanie…';
    el('score'+i).textContent=next.score[i];
    const country=next.teams[i];
    const image=el('teamImage'+i),button=el('teamButton'+i),change=el('teamChange'+i);
    if(image.getAttribute('src')!==country.image)image.src=country.image;
    image.alt=country.name;
    const own=i===next.slot;
    button.disabled=!own;button.title=own?'Zmień reprezentację: '+country.name:country.name;
    button.setAttribute('aria-label',button.title);
    change.classList.toggle('hidden',!own);
    el('leagueTeam'+i).textContent=country.name;
  }
  el('hand').replaceChildren();
  for(let i=0;i<5;i++){
    const slot=document.createElement('div');slot.className='slot';
    const card=next.hand[i];
    if(card){
      slot.classList.add('filled');
      if(card.image){
        slot.classList.add('graphic');
        const image=document.createElement('img');image.className='hand-card-art';image.src=card.image;image.alt=card.name;
        image.draggable=false;
        slot.append(image);
      }else{
        const icon=document.createElement('b');icon.textContent='⚽';
        const txt=document.createElement('span');txt.textContent=card.name;
        slot.append(icon,txt);
      }
    }
    el('hand').append(slot);
  }
  el('draw').disabled=busy||next.hand.length===5;
  el('roll').disabled=busy;
  el('ball').style.top=({1:86.5,2:69,3:49.8,4:30.8,5:13.2}[next.ball]||49.8)+'%';
  const rollNotice=next.dice&&next.notice===next.dice.nick+' wyrzucił '+next.dice.value+'.';
  diceView.show(next.dice,animateDice,()=>{
    if(state?.dice&&diceView.matches(state.dice)&&state.notice===next.notice&&rollNotice){
      message(state.notice);
    }
  });
  message(diceView.rolling()&&rollNotice?next.dice.nick+' rzuca kostką…':next.notice||'');
}
function openGame(newState,fromGesture=false){
  el('lobby').classList.add('hidden');el('game').classList.remove('hidden');render(newState,false);
  window.GameOrientation?.enter(fromGesture);
}
window.addEventListener('storage',async event=>{
  if(!session||!store||event.key!==store.roomKey(session.code))return;
  try{render(await api('state',session));}
  catch(e){goLobby(e.message);}
});
function goLobby(text=''){
  if(el('countryPicker').open)el('countryPicker').close();
  if(el('league').open)el('league').close();
  window.GameOrientation?.leave();
  diceView.reset();
  session=null;state=null;busy=false;remember();
  el('game').classList.add('hidden');el('lobby').classList.remove('hidden');message(text,true);
}
async function start(action){
  if(busy)return;
  busy=true;el('create').disabled=true;el('join').disabled=true;message('Łączenie…',true);
  try{
    const reply=await api(action,{nick:el('nick').value,code:el('code').value});
    session={code:reply.code,token:reply.token};remember();
    busy=false;openGame(reply.state,true);
  }catch(e){message(e.message,true);}
  finally{busy=false;el('create').disabled=false;el('join').disabled=false;}
}
async function act(action,data={}){
  if(busy||!session)return false;
  busy=true;el('draw').disabled=true;el('roll').disabled=true;
  try{const response=await api(action,{...session,...data});busy=false;render(response);return true;}
  catch(e){message(e.message);return false;}
  finally{busy=false;if(state){el('draw').disabled=state.hand.length===5;el('roll').disabled=false;}}
}
// Wybór kraju nie zmienia kart akcji, wyniku ani stanu piłki.
const countryPicker=el('countryPicker');
const countrySearch=el('countrySearch'),countryContinent=el('countryContinent'),countryGrid=el('countryGrid');
const countryList=[...CountryCatalog.list].sort((a,b)=>a.name.localeCompare(b.name,'pl'));
const normalizeCountry=text=>text.toLocaleLowerCase('pl').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l');
for(const continent of CountryCatalog.continents){
  const option=document.createElement('option');option.value=continent;option.textContent=continent;countryContinent.append(option);
}
function filterCountries(){
  const query=normalizeCountry(countrySearch.value.trim());
  const filtered=countryList.filter(country=>(!countryContinent.value||country.continent===countryContinent.value)&&
    (!query||normalizeCountry(country.name).includes(query)));
  const selected=state?.teams[state.slot]?.id;
  const frag=document.createDocumentFragment();
  for(const country of filtered){
    const button=document.createElement('button');button.type='button';button.className='country-option';
    button.dataset.teamId=country.id;button.setAttribute('aria-pressed',String(selected===country.id));
    const img=document.createElement('img');img.src=country.image;img.alt='';img.loading='lazy';img.decoding='async';img.draggable=false;
    const name=document.createElement('span');name.textContent=country.name;
    button.append(img,name);frag.append(button);
  }
  countryGrid.replaceChildren(frag);
  countryGrid.scrollTop=0;
  el('countryCount').textContent=filtered.length?filtered.length+' / '+countryList.length+' reprezentacji':'Brak pasujących reprezentacji.';
}
function openCountryPicker(){
  if(!state||busy||countryPicker.open)return;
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
  else if(countryPicker.open)el('countryCount').textContent='Nie udało się zmienić reprezentacji. Spróbuj ponownie.';
});
el('roomForm').addEventListener('submit',e=>{e.preventDefault();start('create');});
el('join').addEventListener('click',()=>start('join'));
el('draw').addEventListener('click',()=>act('draw'));
el('roll').addEventListener('click',()=>act('roll'));
el('exit').addEventListener('click',async()=>{
  if(!confirm('Opuścić pokój?'))return;
  try{if(session)await api('leave',session);goLobby();}catch(e){message(e.message);}
});
el('copyRoom').addEventListener('click',async()=>{
  if(!session)return;
  try{await navigator.clipboard.writeText(session.code);message('Skopiowano kod pokoju.');}
  catch{prompt('Kod pokoju:',session.code);}
});
el('table').addEventListener('click',()=>el('league').showModal());
el('closeLeague').addEventListener('click',()=>el('league').close());
(async()=>{
  try{
    const stored=JSON.parse(sessionStorage.getItem(storageKey)||'null');
    if(stored?.token&&stored?.code){session=stored;const old=await api('state',session);openGame(old);}
  }catch{goLobby('Poprzednia sesja wygasła.');}
})();
