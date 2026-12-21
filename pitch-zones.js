'use strict';
// Boisko ma pięć stałych stref. Fizyczna oś jest zapisana względem drużyny 0.
// Strefy zasad gry są zawsze liczone względem wskazanej drużyny.
(function(root){
  const HOME_BOX=1, HOME_HALF=2, CENTER=3, AWAY_HALF=4, AWAY_BOX=5;
  const isZone=z=>Number.isInteger(z)&&z>=HOME_BOX&&z<=AWAY_BOX;
  const forTeam=(absolute,slot)=>{
    if(!isZone(absolute)||(slot!==0&&slot!==1))return null;
    return slot===0?absolute:6-absolute;
  };
  const toAbsolute=(zone,slot)=>forTeam(zone,slot);
  const position=Object.freeze({1:86.5,2:69,3:49.8,4:30.8,5:13.2});
  const api=Object.freeze({HOME_BOX,HOME_HALF,CENTER,AWAY_HALF,AWAY_BOX,isZone,forTeam,toAbsolute,position});
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.PitchZones=api;
})(typeof globalThis!=='undefined'?globalThis:this);
