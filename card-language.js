'use strict';
// Card overlays: English titles and live national team points. Original
// art, flags, coats of arms and the physical deck remain unchanged.
(function(root){
  const faces=Object.freeze({
    'obrona-1':['DEFENCE',79.8,94.0,16.0],
    'obrona-2':['DEFENCE',79.8,94.0,16.0],
    'obrona-3':['DEFENCE',80.0,94.0,16.0],
    'spalony':['OFFSIDE',82.4,94.0,16.3],
    'karny':['PENALTY KICK',80.3,94.1,11.8],
    'akcja-sam-na-sam':['ONE-ON-ONE',79.9,94.5,12.5],
    'podwojone-krycie':['DOUBLE\nMARKING',79.8,94.9,10.6],
    'kontratak':['COUNTERATTACK',78.8,94.1,9.6,'MOVE DIRECTLY TO THE\nOPPONENT’S GOAL AREA'],
    'wybicie-na-rzut-rozny':['CLEARANCE FOR\nA CORNER',79.8,94.0,9.9],
    'podanie':['PASS',81.1,94.1,19.5],
    'kontra':['COUNTER',74.4,92.9,15.2,'MOVE TWO ZONES TOWARDS\nTHE OPPONENT’S GOAL'],
    'przejecie-pilki':['INTERCEPTION',79.8,94.9,10.7],
    'rykoszet':['DEFLECTION',80.3,94.5,12.0],
    'faul-symulant':['FOUL –\nDIVING',79.7,94.5,10.8],
    'rykoszet-od-sedziego':['REFEREE\nDEFLECTION',79.9,94.6,10.5],
    'pilka-staje-w-kaluzy':['BALL STOPS\nIN A PUDDLE',79.9,94.3,10.8],
    'zwod':['FEINT',80.5,94.0,18.3],
    'faul-rzut-wolny':['FOUL –\nFREE KICK',79.9,94.3,10.5],
    'blad-bramkarza':['GOALKEEPER\nERROR',80.0,94.1,10.5],
    'niecelne-podanie':['MISPLACED\nPASS',79.9,94.6,10.6],
    'przeciwnik-potyka-sie-na-pilce':['OPPONENT TRIPS\nOVER THE BALL',76.2,94.5,9.4],
    'drybling':['DRIBBLING',80.2,94.0,13.4],
    'parada-bramkarza':['GOALKEEPER\nSAVE',79.9,94.3,10.5],
    'wslizg-obroncy':['SLIDING\nTACKLE',80.2,94.7,10.7],
    'dwojkowa-akcja':['ONE-TWO',80.1,94.1,15.3],
    'slupek':['POST',81.1,94.4,19.0],
    'rzut-wolny':['FREE KICK',80.0,94.5,13.8]
  });
  const descriptions=Object.freeze({
    spalony:'The attack is stopped in the defending team’s half.',
    kontratak:'Move directly to the opponent’s goal area.',
    kontra:'Move two zones towards the opponent’s goal.'
  });
  function lines(name){
    const upper=name.toUpperCase();
    if(upper.length<=16||!upper.includes(' '))return upper;
    const words=upper.split(' ');
    let best=[upper],score=Infinity;
    for(let i=1;i<words.length;i++){
      const a=words.slice(0,i).join(' '),b=words.slice(i).join(' ');
      const s=Math.max(a.length,b.length)+Math.abs(a.length-b.length)*.2;
      if(s<score){score=s;best=[a,b];}
    }
    return best.join('\n');
  }
  function metrics(w,h,nw,nh){
    if(!(w>0&&h>0&&nw>0&&nh>0))return null;
    const ratio=Math.min(w/nw,h/nh),width=nw*ratio,height=nh*ratio;
    return {width,height,left:(w-width)/2,top:(h-height)/2};
  }
  const elements=new Map();
  let observer=null,mutation=null,frame=0,started=false;
  function refresh(img,record){
    const layer=record.layer;
    if(!img.isConnected||!img.naturalWidth||img.classList.contains('palette-loading')){
      layer.hidden=true;return;
    }
    const box=metrics(img.clientWidth,img.clientHeight,img.naturalWidth,img.naturalHeight);
    if(!box){layer.hidden=true;return;}
    // Work in local layout coordinates so that rotated phone screens work too.
    layer.style.left=(img.offsetLeft+img.clientLeft+box.left)+'px';
    layer.style.top=(img.offsetTop+img.clientTop+box.top)+'px';
    layer.style.width=box.width+'px';layer.style.height=box.height+'px';
    layer.hidden=false;
  }
  function run(){
    frame=0;
    for(const [img,record] of elements){
      if(!img.isConnected){observer?.unobserve(img);elements.delete(img);continue;}
      refresh(img,record);
    }
  }
  function schedule(){if(!frame)frame=root.requestAnimationFrame(run);}
  function observe(){
    if(started)return;
    started=true;
    if(root.ResizeObserver)observer=new root.ResizeObserver(schedule);
    mutation=new root.MutationObserver(schedule);
    mutation.observe(root.document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','src','open']});
    root.addEventListener('resize',schedule,{passive:true});
  }
  function node(tag,klass,content){
    const n=root.document.createElement(tag);n.className=klass;
    if(content!==undefined)n.textContent=content;return n;
  }
  function attach(img,kind,key,content,update){
    const parent=img.parentElement;if(!parent)return;
    observe();
    const old=elements.get(img);
    if(old&&old.key===key){update?.(old.layer);schedule();return;}
    if(old){old.layer.remove();observer?.unobserve(img);}
    parent.classList.add('localized-card-host');
    const layer=node('span','localized-face '+kind);
    layer.setAttribute('aria-hidden','true');layer.hidden=true;
    content(layer);update?.(layer);parent.append(layer);
    elements.set(img,{layer,key});observer?.observe(img);
    if(!old){img.addEventListener('load',schedule);img.addEventListener('error',schedule);}
    schedule();
  }
  function match(img,card){
    if(lang!=='en')return;
    const config=faces[card.type];if(!config)return;
    const [title,top,bottom,font,detail]=config;
    img.title=tr(card.name)+(descriptions[card.type]?' — '+descriptions[card.type]:'');
    attach(img,'localized-match',card.type,layer=>{
      const plate=node('span','localized-match-plate');
      plate.style.top=top+'%';plate.style.height=(bottom-top)+'%';
      plate.style.setProperty('--title-size',font+'cqw');
      plate.append(node('span','localized-match-title',title));
      if(detail)plate.append(node('span','localized-match-detail',detail));
      layer.append(plate);
    });
  }
  const POINT_KEYS=['a','o','p'];
  function pointLabel(card){
    const labels=['A',lang==='en'?'D':'O','P'];
    return POINT_KEYS.map((key,i)=>labels[i]+': '+(card.points?.[key]??'—')).join(' · ');
  }
  function country(img,card){
    const name=countryName(card),display=lines(name);
    attach(img,'localized-country',lang+'|'+card.id,layer=>{
      if(lang==='en'){
        const header=node('span','localized-country-header');
        const nameNode=node('span','localized-country-name',display);
        let longest=Math.max(...display.split('\n').map(s=>s.length));
        const size=Math.min(display.includes('\n')?5.4:7.7,120/Math.max(1,longest));
        nameNode.style.setProperty('--country-size',size+'cqw');
        header.append(nameNode,node('span','localized-country-continent',tr(card.continent).toUpperCase()));
        layer.append(header,node('span','localized-country-defence','D'));
      }
      // Trzy zwykłe elementy HTML, wyrównane do pustych pól na grafice.
      for(const field of POINT_KEYS)layer.append(node('span','country-point country-point-'+field));
    },layer=>{
      for(const field of POINT_KEYS){
        const point=layer.querySelector('.country-point-'+field);
        const value=String(card.points?.[field]??'—');
        if(point&&point.textContent!==value)point.textContent=value;
      }
    });
  }
  const api=Object.freeze({faces,descriptions,metrics,lines,match,country,pointLabel});
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.CardLanguage=api;
})(typeof globalThis!=='undefined'?globalThis:this);
