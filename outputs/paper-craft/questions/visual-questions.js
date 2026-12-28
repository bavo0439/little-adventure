const VisualQuestions=(()=>{
 const {pool}=VisualKit;
 const {closeChoices}=Distractor;
 const generators=new Map();
 function define(skill,single,sequence){
   generators.set(skill,{single,sequence});
   // Keep the original template IDs and difficulty bands.
   for(let i=0;i<25;i++)item(skill,'',[],{generatedVisual:true})
 }
 function draw(base,state){
   const recent=state.visualRecent??={};
   const seen=recent[base.skill]??=[];
   let result,key;
   for(let attempt=0;attempt<QuestionConfig.visual.attempts;attempt++){
     result=generators.get(base.skill).single(base.level,shuffle(pool));
     key=[result.q,result.memory,result.visual,result.steps].join('|');
     if(!seen.includes(key))break
   }
   seen.unshift(key);seen.length=Math.min(seen.length,QuestionConfig.visual.recent);
   return closeChoices({...base,...result})
 }
 function series(base,count){
   const p=shuffle(pool),level=base.level;
   const items=generators.get(base.skill).sequence(level,p,count);
   const referenceIcons={};
   return items.slice(0,count).map(item=>closeChoices({...base,...item},referenceIcons))
 }

 return {define,draw,series,get skills(){return [...generators.keys()]},
   supportsSeries:s=>!!generators.get(s)?.sequence}
})();
