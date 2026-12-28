// Public API for numeric questions. No timers, attempts, HP, symbols or rewards.
const MathEngine=(()=>{
 const {levels,quiz:limits}=MathConfig;
 function generate(options={}){
   const {operands,...settings}=options;
   return MathGenerator.expression({...settings,operands:Array.isArray(operands)?pick(operands):operands})
 }
 function quiz(answer,mode){
   if(mode==='story'){
     const min=Math.max(0,answer-MathGenerator.between(1,limits.storyOffset));
     return MathChoices.quiz(answer,{min,max:min+limits.storySpan})
   }
   if(mode==='position')return MathChoices.quiz(answer,{min:1,max:limits.positionMax});
   if(mode==='count'||mode==='groups'){
     return MathChoices.quiz(answer,{min:mode==='count'?1:0,max:limits.countMax,radius:limits.countRadius})
   }
   throw new Error('Unknown quiz choice mode: '+mode)
 }
 const {counting,groups,inventory,removal,sizes,compare}=MathGenerator;
 return {levels,generate,choices:MathChoices.create,quiz,counting,groups,inventory,removal,sizes,compare}
})();
