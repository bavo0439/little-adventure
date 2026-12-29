// Generate quantities only. Text, artwork and game state belong to callers.
const MathGenerator=(()=>{
 const between=(lo,hi)=>lo+GameRandom.integer(hi-lo+1);
 function expression({operands=MathConfig.expression.operands,max_add_result=null,maxResult=max_add_result??MathConfig.expression.maxResult,choiceCount=MathConfig.choices.count,minusChance=MathConfig.expression.minusChance}={}){
   if(![2,3].includes(operands)||!Number.isSafeInteger(maxResult)||maxResult<1)
     throw new RangeError('Invalid expression settings');
   // Reserve one positive digit per remaining slot. An optional cap counts
   // every digit before applying signs, including digits after a minus.
   if(max_add_result!==null&&(!Number.isSafeInteger(max_add_result)||max_add_result<operands))
     throw new RangeError('Invalid operand sum limit');
   const digitMax=Math.min(9,maxResult);
   const numbers=[],ops=[];
   let answer;
   // Draw the subtrahend independently. Keep the displayed expression
   // consistent with the result, including every intermediate step.
   for(let attempt=0;attempt<MathConfig.expression.attempts;attempt++){
     numbers.length=ops.length=0;
     let budget=max_add_result??Infinity;
     answer=between(1,Math.min(digitMax,budget-operands+1));
     budget-=answer;
     numbers.push(answer);
     while(numbers.length<operands){
       const minus=answer>0&&(answer===maxResult||GameRandom.next()<minusChance);
       const available=budget-(operands-numbers.length-1);
       let value=between(1,Math.min(available,minus?digitMax:Math.min(9,maxResult-answer)));
       budget-=value;
       if(minus&&value>answer){
         // Swap the first and current terms. For a−b−c, no permutation
         // works if the largest digit is smaller than the other two combined.
         const subtotal=value+answer-numbers[0];
         if(subtotal<numbers[0]||subtotal>maxResult)break;
         [numbers[0],value]=[value,numbers[0]];
         answer=subtotal
       }
       numbers.push(value);
       ops.push(minus?'−':'+');
       answer+=minus?-value:value
     }
     if(numbers.length===operands)break
   }
   if(numbers.length!==operands)throw new RangeError('Could not generate a valid expression');
   const choices=MathChoices.create(answer,{max:maxResult,count:choiceCount});
   return {numbers,ops,answer,choices}
 }
 function counting(level){
   const {easy,other,maxChange}=MathConfig.counting;
   const n=between(...(level===1?easy:other));
   const delta=level===1?0:level===2?between(1,Math.min(maxChange,MathConfig.quiz.countMax-n)):-between(1,Math.min(n-1,maxChange));
   return {n,delta,total:n+delta}
 }
 function pair(x,y){
   return {x,y,sum:x+y,difference:Math.abs(x-y)}
 }
 function groups(level){
   return pair(between(1,level+2),between(1,level+1))
 }
 function inventory(level){
   const limit=MathConfig.inventoryLimits[level];
   const start=between(1,Math.ceil(limit/2));
   // Swap before narrating so the purchase and remaining stock agree.
   const stock=between(start+1,limit),take=between(1,limit);
   const subtotal=Math.max(stock,take),used=Math.min(stock,take);
   const bought=subtotal-start,after=subtotal-used;
   const extra=level===3?between(1,Math.min(3,limit-after)):0;
   return {start,bought,subtotal,used,extra,total:after+extra}
 }
 function removal(level){
   const first=between(2,level+2),second=between(1,level+1),take=between(1,first-1);
   const left=first-take;
   const {sum,difference}=pair(left,second);
   return {first,second,take,left,sum,difference}
 }
 function sizes(level){
   return shuffle(Array.from({length:level+3},(_,i)=>i+1)).slice(0,4)
 }
 function compare(values,most,rank){
   const sorted=values.slice().sort((a,b)=>most?b-a:a-b);
   return {sorted,index:values.indexOf(sorted[rank])}
 }
 return {between,expression,counting,groups,inventory,removal,sizes,compare}
})();
