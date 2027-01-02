(()=>{
 const {range,random,pictures}=VisualKit;
 function instructions(level,p,start=random(4)){
   const move=pick([-1,1]);
   const lengths=QuestionConfig.instructionLengths[level-1];
   const end=pick(lengths.flatMap(n=>[start+move*n,start-move*n]).filter(i=>i>=0&&i<4));
   const back=level===3?1+random(Math.abs(end-start)-1):0;
   const k=end-Math.sign(end-start)*back;
   return {q:'เริ่มที่'+p[start].name+' เลื่อนไปทาง'+(end>start?'ขวา':'ซ้าย')+' '+Math.abs(end-start)+' ช่อง'+(back?' แล้วย้อนกลับ '+back+' ช่อง':'')+' จะเจออะไร',
     steps:p.slice(0,4).map(x=>x.icon),...pictures(p.slice(0,4),k),
     reveal:{kind:'instruction',steps:p.slice(0,4).map(x=>x.icon),start,end,back,target:k},
     why:'เริ่มช่องที่ '+(start+1)+' ไปช่องที่ '+(end+1)+(back?' แล้วย้อนมาช่องที่ '+(k+1):'')}
 }
 function sequence(level,p,count){
     return shuffle(range(4)).map(start=>instructions(level,p,start))
 }
 VisualQuestions.define(Skill.instruction,instructions,sequence)
})();
