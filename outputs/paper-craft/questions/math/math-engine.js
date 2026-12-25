// Public API for numeric questions. No timers, attempts, HP, symbols or rewards.
const MathEngine=(()=>{
 const levels={
   easy:{operands:2,maxResult:10,choiceCount:4},
   normal:{operands:[2,3],maxResult:12,choiceCount:4},
   hard:{operands:[2,3],maxResult:12,choiceCount:4}
 };
 function generate(options={}){
   const {operands,...settings}=options;
   return MathGenerator.expression({...settings,operands:Array.isArray(operands)?pick(operands):operands})
 }
 function quiz(answer,mode){
   if(mode==='story'){
     const min=Math.max(0,answer-MathGenerator.between(1,3));
     return MathChoices.quiz(answer,{min,max:min+4})
   }
   if(mode==='position')return MathChoices.quiz(answer,{min:1,max:6});
   if(mode==='count'||mode==='groups'){
     return MathChoices.quiz(answer,{min:mode==='count'?1:0,max:10,radius:4})
   }
   throw new Error('Unknown quiz choice mode: '+mode)
 }
 const {counting,groups,inventory,removal,sizes,compare}=MathGenerator;
 return {levels,generate,choices:MathChoices.create,quiz,counting,groups,inventory,removal,sizes,compare}
})();
