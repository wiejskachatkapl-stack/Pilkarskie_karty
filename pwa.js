'use strict';
(()=>{
  const install=document.getElementById('installApp');
  if(!install)return;
  let deferredPrompt=null;
  const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  const android=/Android/i.test(navigator.userAgent);
  function showButton(){install.hidden=standalone()||(!android&&!deferredPrompt);}
  function status(text){const node=document.getElementById('lobbyStatus');if(node)node.textContent=text;}
  if('serviceWorker' in navigator&&window.isSecureContext){
    window.addEventListener('load',()=>{
      navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(error=>console.warn('PWA: ',error));
    });
  }
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();deferredPrompt=event;showButton();
  });
  install.addEventListener('click',async()=>{
    if(standalone())return showButton();
    if(deferredPrompt){
      const prompt=deferredPrompt;
      deferredPrompt=null;
      try{
        await prompt.prompt();
        const choice=await prompt.userChoice;
        if(choice.outcome==='dismissed')status(tr('Instalację możesz ponowić w menu przeglądarki.'));
      }catch{status(tr('Otwórz menu Chrome i wybierz opcję instalacji aplikacji.'));}
    }else{
      status(tr('W Chrome otwórz menu ⋮ i wybierz „Zainstaluj aplikację” lub „Dodaj do ekranu głównego”.'));
    }
    showButton();
  });
  window.addEventListener('appinstalled',()=>{deferredPrompt=null;install.hidden=true;status(tr('Aplikacja została zainstalowana.'));});
  window.matchMedia('(display-mode: standalone)').addEventListener?.('change',showButton);
  showButton();
})();
