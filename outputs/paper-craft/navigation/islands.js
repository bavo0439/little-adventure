// Terrain uses s. Characters, piers and scenery use unit on all islands.
const Archipelago = (() => {
 const layout=NavigationConfig.islands;
 function generate(width,height,count=layout.defaultCount){
  const unit=layout.baseScale+GameRandom.next()*layout.scaleRange;
  const between=(min,max)=>min+GameRandom.next()*(max-min);
  for(let attempt=0;attempt<layout.layoutAttempts;attempt++){
   const islands=[];
   for(let i=0;i<=count;i++){
    const s=i===0?unit*Math.sqrt(layout.skullAreaFactor):unit;
    const mx=layout.halfWidth*s+layout.marginX,my=layout.halfHeight*s+layout.marginY;
    for(let trial=0;trial<layout.placementAttempts;trial++){
     const x=between(mx,width-mx),y=between(my,height-my);
     if(islands.some(o=>Math.abs(x-o.x)<layout.halfWidth*(s+o.s)+layout.gapX && Math.abs(y-o.y)<layout.spacingHeight*(s+o.s)+layout.gapY))continue;
     islands.push({x,y,s,unit});break
    }
    if(islands.length!==i+1)break
   }
   if(islands.length===count+1){islands.push(islands.shift());return islands}
  }
  // A mirrored arrangement guarantees channels even with repeated random draws.
  const flip=GameRandom.next()<layout.mirrorChance;
  return layout.fallback.filter((_,i)=>i<count||i===layout.fallback.length-1).map(([x,y],i)=>({
   x:(flip?width-x:x)+between(-layout.jitterX,layout.jitterX),y:y+between(-layout.jitterY,layout.jitterY),unit,s:i===count?unit*Math.sqrt(layout.skullAreaFactor):unit
  }))
 }
 function pier(o){
  const dx=o.s>o.unit?-210:0,dy=dx?105:0;
  const shift=p=>({x:p.x+dx,y:p.y+dy});
  return {foot:shift(Pier.foot),end:shift(Pier.end),dx,dy}
 }
 return {generate,pier};
})();
