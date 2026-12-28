const QuestionSeries=(()=>{
 function create(skill,options={}){
   const {series}=QuestionRegistry.get(skill);
   if(!series||!QuestionSettings.enabled(skill))return null;
   for(let attempt=0;attempt<QuestionConfig.generationAttempts;attempt++){
     const base=chooseTemplate(skill,[],options.level);
     if(!base)return null;
     try{
       const group=series(base,state,options);
       if(!group)return null;
       if(QuestionValidator.series(group)){
         return group.map((q,i)=>({...q,part:i+1,parts:group.length}))
       }
     }catch(error){
       console.error('Series generation failed',base.id,error)
     }
   }
   console.warn('Invalid series for skill',skill);
   return null
 }
 function chest(){
   QuestionSettings.refresh();
   const enabled=QuestionSettings.enabledSkills();
   if(!enabled.length)return [];
   const series=enabled.filter(s=>QuestionSettings.supports(s,'series')&&QuestionRegistry.get(s).series);
   const singles=enabled.filter(s=>!QuestionRegistry.get(s).seriesOnly);

   const {storySizes}=QuestionConfig;
   const averageStorySize=storySizes.reduce((sum,n)=>sum+n,0)/storySizes.length;
   const storyChance=CHEST_SIZE*series.length/(enabled.length*averageStorySize);
   const questions=[];
   if(series.length&&(!singles.length||GameRandom.next()<storyChance)){
     const skill=pick(series);
     const count=singles.length?pick(storySizes):CHEST_SIZE;
     const group=create(skill,{count});
     if(group)questions.push(...group)
   }
   // Shuffle each pass to avoid repeats until all single-question skills are used.
   // chooseTemplate draws the level from the mix after the skill is selected.
   let remaining=[];
   while(questions.length<CHEST_SIZE){
     if(!singles.length)return [];
     if(!remaining.length)remaining=shuffle(singles.slice());
     const q=QuestionEngine.generate(remaining.pop(),questions.map(item=>item.id));
     if(!q)return [];
     questions.push(q)
   }
   state.crew.history=state.crew.history.concat([...new Set(questions.map(q=>q.skill))]).slice(-QuestionConfig.recentSkills);
   return questions
 }

 return {create,chest}
})();
