(()=>{
 const {range,random,pictures}=VisualKit;
 function pattern(level,p,length=1){
   const cycle=pick(QuestionConfig.patternCycles[level-1]);
   const count=2*cycle.length+random(Math.min(2,cycle.length));
   const sequence=range(count).map(i=>p[cycle[i%cycle.length]].icon);
   if(length>1)return range(Math.min(length,cycle.length)).map(i=>({
     q:'ถ้าต่อแบบรูปนี้ไปอีก ภาพใหม่ลำดับที่ '+(i+1)+' ถัดจากภาพสุดท้ายคือภาพใด',
     visual:sequence.join(''),...pictures(p.slice(0,4),cycle[(count+i)%cycle.length]),
     why:'นับต่อจากภาพสุดท้ายไป '+(i+1)+' ช่อง ตามแบบรูปเดิม'
   }));
   return {q:'ภาพถัดไปควรเป็นภาพใด',visual:sequence.join('')+' ❔',
     ...pictures(p.slice(0,4),cycle[count%cycle.length]),
     why:'ชุดที่ซ้ำคือ '+cycle.map(i=>p[i].name).join(' ')}
 }
 function sequence(level,p,count){
     return pattern(level,p,count)
 }
 VisualQuestions.define(Skill.pattern,pattern,sequence)
})();
