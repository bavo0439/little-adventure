// Generator adapters are the only place that knows which skills support sets.
// All generators produce plain JSON. Rendering and scoring live outside the registry.
const QuestionRegistry=(()=>{
 const entries=new Map();
 const reversible=id=>QuestionSettings.get(id).reversible;
 // Draw alternating pairs so short sets include both directions when enabled.
 function drawReverse(q,game){
   if(!reversible(q.skill))return false;
   const decks=game.reverseModes??={};
   if(!decks[q.skill]?.length)decks[q.skill]=shuffle([true,false]);
   return decks[q.skill].pop()
 }
 function reverse(q,game){
   if(!drawReverse(q,game))return q;
   if(q.boxCount)return BoxCountQuiz.reverse(q);
   if(q.cube)return CubeQuiz.reverse(q);
   if(q.fold)return FoldGenerator.reverse(q);
   return ReflectionQuiz.reverse(q)
 }
 function register(slot,draw,options={}){
   if(entries.has(slot))throw Error('Duplicate skill '+slot);
   entries.set(slot,{draw,...options})
 }
 function get(id){
   const slot=typeof id==='string'?Skill[id]:id;
   if(!entries.has(slot))throw Error('Unknown skill '+id);
   return entries.get(slot)
 }
 for(const skill of [Skill.classification,Skill.relationship,Skill.sequence,Skill.causeEffect,Skill.listening]){
   register(skill,base=>base)
 }
 for(const skill of VisualQuestions.skills){
   const series=VisualQuestions.supportsSeries(skill)?(base,session,{count})=>VisualQuestions.series(base,count??pick(QuestionConfig.storySizes)):null;
   register(skill,VisualQuestions.draw,{series})
 }
 addFoldQuestions(Skill.paperFold);
 register(Skill.paperFold,(base,game)=>reverse(FoldGenerator.draw(base,game),game));
 for(const [slot,axis,other] of [[Skill.mirror,1,Skill.water],[Skill.water,2,Skill.mirror]]){
   ReflectionQuiz.register(slot,axis);
   register(slot,(base,game)=>reverse(ReflectionQuiz.draw(base,game),game),{series(base,session,{level}){
     if(!QuestionSettings.enabled(other))return null;
     const first=ReflectionQuiz.draw(base,session);
     const partner=chooseTemplate(other,[],level);
     if(!partner)return null;
     return [first,ReflectionQuiz.question(partner,first.scene)].map(q=>reverse(q,session))
   }})
 }
 BackViewQuiz.register(Skill.backView);
 register(Skill.backView,(base,game)=>BackViewQuiz.draw(base,game,reversible(base.skill)));
 CubeQuiz.register(Skill.cube);
 register(Skill.cube,(base,game)=>reverse(CubeQuiz.draw(base,game),game),{
   series:(base,session,{count})=>CubeQuiz.series(base,session,count??pick(QuestionConfig.storySizes)).map(q=>reverse(q,session))
 });
 PerspectiveQuiz.register(Skill.perspective);
 register(Skill.perspective,(base,game)=>PerspectiveQuiz.draw(base,game,reversible(base.skill)),{
   practiceLabel:'1 ฉาก '+QuestionConfig.practiceSizes.at(-1)+' ด้าน',
   series:(base,session,{practice,count})=>PerspectiveQuiz.series(base,session,count??(practice?QuestionConfig.practiceSizes.at(-1):pick(QuestionConfig.practiceSizes)),reversible(base.skill))
 });
 Listening.register(Skill.listeningSeries);
 register(Skill.listeningSeries,base=>Listening.series(base)[0],{
   practiceLabel:'1 เรื่อง '+QuestionConfig.listeningPracticeMin+'–'+QuestionConfig.practiceSizes.at(-1)+' ข้อ',seriesOnly:true,
   series:(base,session,{practice,count})=>Listening.series(base,!practice,count)
 });
 TopViewQuiz.register(Skill.topView);
 register(Skill.topView,TopViewQuiz.draw);
 BoxCountQuiz.register(Skill.boxCount);
 register(Skill.boxCount,(base,game)=>reverse(BoxCountQuiz.draw(base,game),game));
 ShadowQuiz.register(Skill.shadow);
 register(Skill.shadow,ShadowQuiz.draw);
 FoldSymmetryQuiz.register(Skill.foldSymmetry);
 register(Skill.foldSymmetry,FoldSymmetryQuiz.draw);
 ClockQuiz.register(Skill.clock);
 register(Skill.clock,ClockQuiz.draw);
 AnalogyQuiz.register(Skill.analogy);
 register(Skill.analogy,AnalogyQuiz.draw);
 EquivalenceEngine.register(Skill.equivalence);
 register(Skill.equivalence,EquivalenceEngine.draw);
 ComplexEquivalenceQuiz.register(Skill.complexEquivalence);
 register(Skill.complexEquivalence,(base,game)=>ComplexEquivalenceQuiz.draw(base,drawReverse(base,game)));
 BalanceQuiz.register(Skill.balance);
 register(Skill.balance,BalanceQuiz.draw);
 OverlayQuiz.register(Skill.overlay);
 register(Skill.overlay,OverlayQuiz.draw);
 for(const skill of WaterLevelQuiz.categories){
   WaterLevelQuiz.register(skill);
   register(skill,WaterLevelQuiz.draw);
 }
 return {get,register}
})();
