function randomInt(lo,hi){return lo+Math.floor(Math.random()*(hi-lo+1))}
function navalQuestion(level,previous){
  const easy=level==='easy', hard=level==='hard'
  const {max,upperStart,plusChance,swapChance,choiceCount,choiceRadius}=NavalMathConfig
  const limit=max[level]
  let formula,answer
  do {
    const plus=Math.random()<plusChance
    let x,y
    if(plus&&level==='normal'){
      const sum=randomInt(upperStart,limit)
      x=randomInt(sum-9,9)
      y=sum-x
    }else if(plus){
      x=randomInt(hard?upperStart:1,hard?limit-1:9)
      y=randomInt(1,Math.min(9,limit-x))
      if(hard&&Math.random()<swapChance)[x,y]=[y,x]
    }else if(easy){
      x=randomInt(1,9);y=randomInt(1,9)
      if(x<y)[x,y]=[y,x]
    }else{
      x=randomInt(upperStart,limit)
      y=randomInt(hard?1:x-9,x)
    }
    formula=x+(plus?' + ':' − ')+y
    answer=plus?x+y:x-y
  }while(formula===previous)
  const choices=new Set([answer])
  while(choices.size<choiceCount)choices.add(randomInt(Math.max(0,answer-choiceRadius),Math.min(limit,answer+choiceRadius)))
  const values=[...choices]
  for(let i=values.length-1;i>0;i--){
    const j=randomInt(0,i)
    ;[values[i],values[j]]=[values[j],values[i]]
  }
  return {formula,answer,values}
}

