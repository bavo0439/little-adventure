// Battle adapter. Only timing and attempt rules belong to this module.
const FireMath=(()=>{
 const seconds={easy:dragonTickSecondEasy,normal:dragonTickSecondNormal,hard:dragonTickSecondHard};
 const rules=Object.fromEntries(Object.entries(MathEngine.levels).map(([id,profile])=>
   [id,{seconds:seconds[id],choices:profile.choiceCount,max:profile.maxResult,extra:Array.isArray(profile.operands)?battleThreeNumberExtraSeconds:0}]));
 function question(level,random=GameRandom.next){
   const profile=MathEngine.levels[level],rule=rules[level];
   // Disjoint ranges keep both probabilities relative to all questions.
   const roll=random()*100;
   const threeChance=Array.isArray(profile.operands)?battleThreeNumberChance:0;
   const operands=roll<threeChance?3:2;
   const missingB=operands===2&&roll<threeChance+battleMissingAddendChance[level];
   const q=MathEngine.generate({...profile,operands,minusChance:missingB?0:undefined,max_add_result:operands===3?rule.max:null});
   // Generate a valid equation first, then choose which term to hide.
   const tokens=[q.numbers[0]]
   q.ops.forEach((op,i)=>tokens.push(op,q.numbers[i+1]))
   tokens.push('=',q.answer)
   // Other additions must never introduce another A + ? = X.
   let blank=tokens.length-1;
   if(missingB)blank=2;
   else if(operands===2)blank=q.ops[0]==='+'?Math.floor(random()*2)*4:Math.floor(random()*3)*2;
   if(blank!==tokens.length-1){
    q.answer=tokens[blank]
    q.choices=MathEngine.choices(q.answer,{count:rule.choices,max:rule.max})
   }
   tokens[blank]='?'
   const bonusMs=q.ops.length>1?rule.extra*1000:0;
   return {...q,tokens,bonusMs,ms:rule.seconds*1000+bonusMs}
 }
 function round(q,start){
  const wrong=new Set();
  const end=start+q.ms;
  let done=false;
  function resolve(value,now){
   if(done)return;
   const late=now>=end;
   if(!late){
    if(!q.choices.includes(value)||wrong.has(value))return;
    if(value!==q.answer){
     wrong.add(value);
     if(wrong.size===1)return 'retry'
    }
   }
   done=true;
   return late?'timeout':value===q.answer?'hit':'miss'
  }
  return {resolve,end}
 }
 return {rules,question,round}
})();
