// Provide a seed for reproducible quiz tests. Unseeded games use browser randomness.
const GameRandom=(()=>{
 let seed=null;
 function reset(value=null){seed=value===null?null:Number(value)>>>0}
 function next(){
   if(seed===null)return Math.random();
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   return seed/4294967296
 }
 function integer(limit){return Math.floor(next()*limit)}
 function pick(items){return items[integer(items.length)]}
 function shuffle(items){
   const result=items.slice();
   for(let i=result.length-1;i>0;i--){
     const j=integer(i+1);
     [result[i],result[j]]=[result[j],result[i]]
   }
   return result
 }
 return {next,integer,pick,shuffle,reset}
})();
const {pick,shuffle}=GameRandom;
