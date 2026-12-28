const QuestionEngine=(()=>{
 // Public calls accept a Skill slot, a stable name or an options object.
 // count is an upper bound, since some scenes have only two distinct questions.
 // Templates with invalid output are retried before using a known fixed item.
 function generate(id,excluded=[]){
   let level=null;
   if(typeof id==='object'){
     const {category,difficulty,series=false,count}=id;
     if(difficulty!==undefined){
       level={easy:1,normal:2,hard:3}[difficulty];
       if(!Number.isInteger(level))throw RangeError('Unknown difficulty')
     }
     if(series){
       const sizes=QuestionConfig.practiceSizes;
       if(count!==undefined&&!sizes.includes(count))throw RangeError('Series size must be '+sizes[0]+'–'+sizes.at(-1));
       return QuestionSeries.create(typeof category==='string'?Skill[category]:category,{level,count})
     }
     id=category
   }
   const skill=typeof id==='string'?Skill[id]:id;
   const entry=QuestionRegistry.get(skill);
   if(!QuestionSettings.enabled(skill))return null;
   for(let attempt=0;attempt<QuestionConfig.generationAttempts;attempt++){
     const template=chooseTemplate(skill,excluded,level);
     if(!template)return null;
     try{
       const q=entry.draw(template,state);
       if(QuestionValidator.valid(q))return q
     }catch(error){
       console.error('Question generation failed',template.id,error)
     }
   }
   console.warn('Invalid quiz output for skill',skill);
   const fallback=[Skill.classification,Skill.relationship,Skill.sequence,Skill.causeEffect,Skill.listening].find(QuestionSettings.enabled)
   return fallback===undefined?null:chooseTemplate(fallback,[],level)
 }
 function practiceSeries(skill){
   if(QuestionRegistry.get(skill).practiceLabel)return QuestionSeries.create(skill,{practice:true})
 }
 function grade(q,answer,mark=null,required=null){
   const correct=q.a[q.k],answerOK=answer===correct,markOK=required===null||mark===required;
   return {correct,answerOK,markOK,ok:answerOK&&markOK}
 }
 return {generate,practiceSeries,generateChest:i=>QuestionSeries.chest(i),grade}
})();
