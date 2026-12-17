'use strict';
// Motyw prezentacji działający w grze, bez zmieniania plików ilustracji.
// Kolorowanie selektywne zachowuje kanał alfa, metal, białe napisy i piłki.
(function(root){
  const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
  const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
  const greenBadgeTop={
    'faul-rzut-wolny':.644,
    'przeciwnik-potyka-sie-na-pilce':.603
  };
  // Oddzielny czerwono-żółty sygnalizator sędziego na karcie spalonego.
  const flagPolygon=[[.307,.059],[.567,.114],[.520,.240],[.247,.184]];
  function insidePolygon(x,y,polygon){
    let inside=false;
    for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
      const a=polygon[i],b=polygon[j];
      if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;
    }return inside;
  }
  function paletteFor(card){
    const type=card?.type;
    const def=root.MatchCardCatalog?.get(type)||card;
    return def?.color?{type,color:def.color}:null;
  }
  function colorAtHue(h,delta,min){
    h=((h%360)+360)%360/60;
    const x=delta*(1-Math.abs(h%2-1));
    let r=0,g=0,b=0;
    if(h<1){r=delta;g=x;}
    else if(h<2){r=x;g=delta;}
    else if(h<3){g=delta;b=x;}
    else if(h<4){g=x;b=delta;}
    else if(h<5){r=x;b=delta;}
    else{r=delta;b=x;}
    return [r+min,g+min,b+min];
  }
  function applyPixels(pixels,width,height,profile){
    if(!profile||!['red','blue'].includes(profile.color))return pixels;
    const isOffside=profile.type==='spalony';
    const badgeStart=greenBadgeTop[profile.type]??.624;
    for(let y=0;y<height;y++){
      const yy=(y+.5)/height;
      for(let x=0;x<width;x++){
        const i=(y*width+x)*4;
        if(pixels[i+3]===0)continue;
        const r=pixels[i],g=pixels[i+1],b=pixels[i+2];
        const max=Math.max(r,g,b),min=Math.min(r,g,b),delta=max-min;
        if(delta<10||max===0)continue;
        let h;
        if(max===r)h=60*((g-b)/delta);
        else if(max===g)h=60*((b-r)/delta+2);
        else h=60*((r-g)/delta+4);
        if(h<0)h+=360;
        let weight=0,target=0;
        if(isOffside){
          const xx=(x+.5)/width;
          if(insidePolygon(xx,yy,flagPolygon))continue;
          // Ciepłe akcenty spalonego zmieniają się na niebieskie,
          // bez zmiany naturalnych czerwieni ust, srebra i bieli.
          weight=smooth(2,12,h)*(1-smooth(63,79,h));
          target=211+(h-32)*.36;
        }else{
          weight=smooth(62,80,h)*(1-smooth(158,174,h));
          const useBlue=profile.color==='blue'&&yy>=badgeStart;
          target=useBlue?213+(h-115)*.22:2+(h-115)*.30;
        }
        // Neutralne powierzchnie zostają neutralne; miękkie krawędzie
        // nie uzyskują nienaturalnych kolorowych obwódek.
        weight*=smooth(10,30,delta)*smooth(.08,.26,delta/max);
        if(weight<=.001)continue;
        const mapped=colorAtHue(target,delta,min);
        pixels[i]=Math.round(r+(mapped[0]-r)*weight);
        pixels[i+1]=Math.round(g+(mapped[1]-g)*weight);
        pixels[i+2]=Math.round(b+(mapped[2]-b)*weight);
      }
    }
    return pixels;
  }
  // Po pierwszym narysowaniu tworzymy cache wyglądu danej karty w pamięci.
  // Wkładamy go z powrotem do elementu <img>, zachowując obecną kompozycję gry.
  const cache=new Map();
  function themedSource(source,profile){
    const key=source+'|'+profile.color+'|'+profile.type;
    if(cache.has(key))return cache.get(key);
    const task=new Promise((resolve,reject)=>{
      const original=new root.Image();
      original.onload=()=>{
        try{
          const width=Math.min(original.naturalWidth,720);
          const height=Math.round(original.naturalHeight*width/original.naturalWidth);
          const canvas=root.document.createElement('canvas');
          canvas.width=width;canvas.height=height;
          const ctx=canvas.getContext('2d',{willReadFrequently:true});
          if(!ctx)throw Error('Canvas 2D niedostępny.');
          ctx.drawImage(original,0,0,width,height);
          const bitmap=ctx.getImageData(0,0,width,height);
          applyPixels(bitmap.data,width,height,profile);
          ctx.putImageData(bitmap,0,0);
          resolve(canvas.toDataURL('image/png'));
        }catch(e){reject(e);}
      };
      original.onerror=()=>reject(Error('Nie udało się odczytać grafiki.'));
      original.src=source;
    });
    cache.set(key,task);
    task.catch(()=>{if(cache.get(key)===task)cache.delete(key);});
    return task;
  }
  function setImage(image,card){
    const profile=paletteFor(card);
    if(!profile){image.src=card.image;return;}
    image.dataset.cardColor=profile.color;
    image.classList.add('palette-loading');
    themedSource(card.image,profile).then(source=>{
      image.src=source;image.classList.remove('palette-loading');
    }).catch(()=>{
      // Tryb awaryjny dla otwierania pliku bezpośrednio z dysku lub
      // wyjątkowych ograniczeń przeglądarki. GitHub Pages używa tej samej domeny.
      image.src=card.image;image.classList.remove('palette-loading');
      if(profile.color==='red')image.classList.add('palette-fallback-red');
      else if(profile.type==='spalony')image.classList.add('palette-fallback-offside');
    });
  }
  const api={applyPixels,paletteFor,setImage};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.CardPalette=api;
})(typeof globalThis!=='undefined'?globalThis:this);
