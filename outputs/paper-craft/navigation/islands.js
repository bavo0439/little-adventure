// Terrain uses s. Characters, piers and scenery use unit on all islands.
const Archipelago = (() => {
 function generate(width,height,count=4){
  const unit=.65+GameRandom.next()*.09;
  const between=(min,max)=>min+GameRandom.next()*(max-min);
  for(let attempt=0;attempt<40;attempt++){
   const islands=[];
   for(let i=0;i<=count;i++){
    const s=i===0?unit*Math.sqrt(5):unit;
    const mx=290*s+100,my=220*s+98;
    for(let trial=0;trial<160;trial++){
     const x=between(mx,width-mx),y=between(my,height-my);
     if(islands.some(o=>Math.abs(x-o.x)<290*(s+o.s)+108 && Math.abs(y-o.y)<210*(s+o.s)+126))continue;
     islands.push({x,y,s,unit});break
    }
    if(islands.length!==i+1)break
   }
   if(islands.length===count+1){islands.push(islands.shift());return islands}
  }
  // A mirrored arrangement guarantees channels even with repeated random draws.
  const flip=GameRandom.next()<.5;
  return [[330,340],[940,340],[330,1080],[940,1080],[1810,730]].filter((_,i)=>i<count||i===4).map(([x,y],i)=>({
   x:(flip?width-x:x)+between(-28,28),y:y+between(-60,60),unit,s:i===count?unit*Math.sqrt(5):unit
  }))
 }
 function pier(o){
  const dx=o.s>o.unit?-210:0,dy=dx?105:0;
  const shift=p=>({x:p.x+dx,y:p.y+dy});
  return {foot:shift(Pier.foot),end:shift(Pier.end),dx,dy}
 }
 return {generate,pier};
})();
