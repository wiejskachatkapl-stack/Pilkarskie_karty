'use strict';
// Blokada dotyczy tylko rozgrywki na telefonach. Manifest pozostaje "any",
// aby logowanie mogło korzystać z normalnej orientacji urządzenia.
(function(root){
  const orientation=()=>root.screen?.orientation;
  const standalone=()=>root.matchMedia('(display-mode: standalone)').matches||
    root.matchMedia('(display-mode: fullscreen)').matches||root.navigator.standalone===true;
  const phone=()=>{
    const n=root.navigator;
    return n.userAgentData?.mobile===true||
      /Android.*Mobile|iPhone|iPod|Windows Phone/i.test(n.userAgent||'')||
      (n.maxTouchPoints>0&&root.matchMedia('(pointer: coarse)').matches&&
        Math.min(root.screen.width,root.screen.height)<=820);
  };
  let manualOff=false;
  let active=false,epoch=0,locked=false,pending=false,ownsFullscreen=false,requestedFullscreen=false;
  const doc=root.document;
  function unlock(){
    try{orientation()?.unlock?.();}catch{}
  }
  async function leaveFullscreen(){
    if(!ownsFullscreen)return;
    ownsFullscreen=false;
    try{if(doc.fullscreenElement)await doc.exitFullscreen();}catch{}
  }
  async function ensure(fromGesture=false){
    if(!active||locked||pending||typeof orientation()?.lock!=='function')return;
    if(doc.visibilityState==='hidden')return;
    const token=epoch;
    pending=true;
    try{
      // Przeglądarki wymagające pełnego ekranu: żądanie z aktywnego gestu.
      // W zainstalowanej PWA najpierw próbujemy bez zmiany trybu wyświetlania.
      if(!standalone()&&!doc.fullscreenElement){
        if(manualOff||!fromGesture||requestedFullscreen||typeof doc.documentElement.requestFullscreen!=='function'||root.navigator.userActivation?.isActive===false)return;
        requestedFullscreen=true;
        try{
          await doc.documentElement.requestFullscreen({navigationUI:'hide'});
          ownsFullscreen=doc.fullscreenElement===doc.documentElement;
        }catch{return;}
        if(!active||epoch!==token){
          await leaveFullscreen();
          return;
        }
      }
      try{
        await orientation().lock('landscape');
        if(!active||epoch!==token){unlock();return;}
        locked=true;
      }catch{
        // CSS utrzymuje poziomy ekran gry także tam, gdzie API jest zabronione.
        locked=false;
      }
    }finally{pending=false;}
  }
  function enter(fromGesture=false){
    if(!phone())return;
    if(!active){active=true;epoch++;requestedFullscreen=false;manualOff=false;}
    doc.body.classList.add('game-phone');
    void ensure(fromGesture);
  }
  function leave(){
    if(!active)return;
    active=false;epoch++;locked=false;requestedFullscreen=false;
    doc.body.classList.remove('game-phone');
    unlock();
    void leaveFullscreen();
  }
  // Click na przycisku gry zapewnia aktywację także przy dotyku (pointerdown
  // ekranu dotykowego sam nie zawsze jest aktywacją). Nie wymuszamy obrotu przy wyjściu.
  doc.addEventListener('click',event=>{
    if(active&&!locked&&event.target.closest?.('#game')&&!event.target.closest?.('#exit,.fullscreen-toggle'))void ensure(true);
  },true);
  doc.addEventListener('fullscreenchange',()=>{
    if(!doc.fullscreenElement){
      ownsFullscreen=false;
      if(!standalone())locked=false;
    }
  });
  doc.addEventListener('visibilitychange',()=>{
    if(active&&doc.visibilityState==='visible'){
      if(orientation()?.type?.startsWith('portrait'))locked=false;
      void ensure(false);
    }
  });
  orientation()?.addEventListener?.('change',()=>{
    if(active&&orientation()?.type?.startsWith('portrait')){
      locked=false;
      void ensure(false);
    }
  });
  const full=()=>Boolean(doc.fullscreenElement||doc.webkitFullscreenElement);
  function updateButtons(){
    for(const button of doc.querySelectorAll('.fullscreen-toggle')){
      const on=full();
      button.textContent=on?'↙':'⛶';
      button.setAttribute('aria-pressed',String(on));
      button.setAttribute('aria-label',on?tr('Wyłącz pełny ekran'):tr('Włącz pełny ekran'));
      button.title=button.getAttribute('aria-label');
    }
  }
  async function toggle(){
    try{
      if(full()){
        manualOff=true;requestedFullscreen=true;
        const exit=doc.exitFullscreen||doc.webkitExitFullscreen;
        await exit.call(doc);
      }else{
        const request=doc.documentElement.requestFullscreen||doc.documentElement.webkitRequestFullscreen;
        if(!request)throw new Error('unsupported');
        manualOff=false;
        await request.call(doc.documentElement);
        if(active){locked=false;void ensure(false);}
      }
    }catch{root.alert(tr('Pełny ekran jest niedostępny w tej przeglądarce. Na telefonie możesz zainstalować Mundial jako aplikację. Na komputerze spróbuj F11.'));}
    updateButtons();
  }
  for(const button of doc.querySelectorAll('.fullscreen-toggle'))button.addEventListener('click',()=>void toggle());
  doc.addEventListener('fullscreenchange',updateButtons);
  doc.addEventListener('webkitfullscreenchange',updateButtons);
  updateButtons();
  root.GameOrientation={enter,leave};
})(window);
