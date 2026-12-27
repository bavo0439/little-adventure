function randomInt(lo,hi){return lo+Math.floor(Math.random()*(hi-lo+1))}
function navalQuestion(level,previous){
  const easy=level==='easy', hard=level==='hard'
  let formula,answer
  do {
    const plus=Math.random()<.5
    let x,y
    if(plus&&level==='normal'){
      const sum=randomInt(11,15)
      x=randomInt(sum-9,9)
      y=sum-x
    }else if(plus){
      const limit=easy?10:20
      x=randomInt(hard?11:1,hard?19:9)
      y=randomInt(1,Math.min(9,limit-x))
      if(hard&&Math.random()<.5)[x,y]=[y,x]
    }else if(easy){
      x=randomInt(1,9);y=randomInt(1,9)
      if(x<y)[x,y]=[y,x]
    }else{
      x=randomInt(11,hard?20:15)
      y=randomInt(hard?1:x-9,x)
    }
    formula=x+(plus?' + ':' − ')+y
    answer=plus?x+y:x-y
  }while(formula===previous)
  const choices=new Set([answer])
  while(choices.size<4)choices.add(randomInt(Math.max(0,answer-4),Math.min(hard?20:easy?10:15,answer+4)))
  const values=[...choices]
  for(let i=values.length-1;i>0;i--){
    const j=randomInt(0,i)
    ;[values[i],values[j]]=[values[j],values[i]]
  }
  return {formula,answer,values}
}

