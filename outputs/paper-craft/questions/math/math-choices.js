// Pure numeric options. The quiz adapter uses strings, while battles use numbers.
const MathChoices=(()=>{
 function create(answer,{min=MathConfig.choices.min,max=MathConfig.choices.max,count=MathConfig.choices.count,radius=MathConfig.choices.radius}={}){
   if(![answer,min,max,count,radius].every(Number.isSafeInteger)||
      min<0||answer<min||answer>max||count<2||radius<1){
     throw new RangeError('Invalid numeric choice settings')
   }
   const low=Math.max(min,answer-radius),high=Math.min(max,answer+radius);
   if(high-low+1<count)throw new RangeError('Too few distinct choices');
   const others=Array.from({length:high-low+1},(_,i)=>low+i).filter(x=>x!==answer);
   return shuffle([answer,...shuffle(others).slice(0,count-1)])
 }
 function quiz(answer,options){
   const choices=create(answer,options);
   return {a:choices.map(String),k:choices.indexOf(answer)}
 }
 return {create,quiz}
})();
