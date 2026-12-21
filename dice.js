'use strict';
// Renderowanie fizycznej kostki niezależnie od logiki losowania gry.
(function(root){
  const rotations={1:[0,0],2:[-90,0],3:[0,-90],4:[0,90],5:[90,0],6:[0,180]};
  const rotation=(x,y,z=0)=>'rotateX('+x+'deg) rotateY('+y+'deg) rotateZ('+z+'deg)';
  const identity=dice=>dice?JSON.stringify([dice.seq??null,dice.nick,dice.value]):null;
  function create(badge,cube,caption){
    let last=null,currentValue=1,animation=null,generation=0,isRolling=false;
    const reduceMotion=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
    function cancel(){
      generation++;
      if(animation){try{animation.cancel();}catch{}animation=null;}
      isRolling=false;badge.classList.remove('rolling');
    }
    function reset(){
      cancel();last=null;currentValue=1;
      badge.classList.remove('hidden');
      cube.style.transform=rotation(0,0);
      caption.textContent=tr('Gotowa do rzutu');
      caption.setAttribute('aria-label',tr('Kostka gotowa do rzutu, brak wyniku'));
    }
    function show(dice,animate=true,onSettled=()=>{}){
      if(!dice||!rotations[dice.value]){reset();return;}
      badge.classList.remove('hidden');
      const key=identity(dice);
      if(last===key)return;
      const previous=rotations[currentValue];
      const target=rotations[dice.value];
      cancel();
      const token=generation;
      last=key;currentValue=dice.value;
      const finalTransform=rotation(...target);
      cube.style.transform=finalTransform;
      const finish=()=>{
        if(generation!==token)return;
        animation=null;isRolling=false;badge.classList.remove('rolling');
        caption.textContent=dice.nick+' · '+dice.value;
        caption.setAttribute('aria-label',tr(dice.nick)+(lang==='en'?' rolled ':' wyrzucił ')+dice.value+(lang==='en'?'':' oczek'));
        onSettled();
      };
      if(!animate||reduceMotion()||typeof cube.animate!=='function'){finish();return;}
      isRolling=true;badge.classList.add('rolling');
      caption.textContent=dice.nick+' · …';
      caption.setAttribute('aria-label',tr(dice.nick)+(lang==='en'?' is rolling the dice':' rzuca kostką'));
      try{
        // Pełne obroty wokół trzech osi, a końcowa orientacja odpowiada
        // dokładnie wynikowi z pokoju, a nie osobnemu losowaniu animacji.
        animation=cube.animate([
          {transform:rotation(...previous),offset:0},
          {transform:rotation(305,-240,125),offset:.37},
          {transform:rotation(585,-515,290),offset:.73},
          {transform:rotation(720+target[0],-720+target[1],360),offset:1}
        ],{duration:950,easing:'cubic-bezier(.15,.55,.25,1)',fill:'none'});
        animation.onfinish=finish;
        animation.oncancel=()=>{if(generation===token)finish();};
      }catch{finish();}
    }
    return {show,reset,matches:dice=>last===identity(dice),rolling:()=>isRolling};
  }
  root.Dice3D={create};
})(window);
