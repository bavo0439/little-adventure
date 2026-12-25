// Rewards and skill histories survive new voyages, including a loss at sea.
const islandSkills=[
 [Skill.memory,Skill.instruction],[Skill.comparison,Skill.direction],
 [Skill.sequence,Skill.pattern],[Skill.listening,Skill.classification]
];
const teachers=['เมดูซา','คราเคน','ฉลามยักษ์','มังกร'];
const lessons=[Skill.memory,Skill.counting,Skill.listening,Skill.pattern];
function crewInit(){
 state.crew??={round:1,log:{},enabled:{},history:[]};
 state.crew.food??=0;
 state.theme??=shuffle(islandSkills);
 // Migrate only pending observation items. Keep scores, answered items and logs.
 const retired=3;
 state.theme=state.theme.map(pair=>pair.map(id=>id===retired?Skill.comparison:id));
 for(const island of state.islands){
   if(island.open||!island.questions)continue;
   for(let j=island.count??0;j<island.questions.length;j++){
     const q=island.questions[j];
     if(q.skill!==retired)continue;
     const category=QuestionSettings.enabled(Skill.comparison)?Skill.comparison:QuestionSettings.enabledSkills()[0];
     if(category===undefined)continue;
     island.questions[j]=QuestionEngine.generate({category,difficulty:['easy','normal','hard'][q.level-1]});
     if(island.replays)delete island.replays['question'+j]
   }
 }
 state.teacher??=shuffle([0,1,2,3]);
 equip()
}
