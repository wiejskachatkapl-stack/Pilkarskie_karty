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
async function act(action){
  if(busy||!session)return;
  busy=true;el('draw').disabled=true;el('roll').disabled=true;
  try{const response=await api(action,session);busy=false;render(response);}
  catch(e){message(e.message);}
  finally{busy=false;if(state){el('draw').disabled=state.hand.length===5;el('roll').disabled=false;}}
}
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
