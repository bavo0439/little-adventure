(()=>{
 const {arrows,directions,range,random,pictures}=VisualKit;
 function direction(level,p,start=random(4),rotation){
   if(level===1){
     const visual=[p[0].icon,p[3].icon+p[4].icon+p[1].icon,p[2].icon].join('\n');
     return {q:'ภาพใดอยู่ด้าน'+directions[start]+'ของ'+p[4].name,visual,dirMode:'grid',dirTarget:start,...pictures(p.slice(0,4),start),
       why:p[start].name+'อยู่ด้าน'+directions[start]+'ของ'+p[4].name}
   }
   const turn=rotation??pick([-1,1])*(level===2?1:pick(QuestionConfig.direction.hardTurns));
   const k=(start+turn+4)%4;
   const steps=range(Math.abs(turn)+1).map(i=>directions[(start+i*Math.sign(turn)+4)%4]);
   return {q:'ให้ลูกศรหมุน'+(turn>0?'ตามเข็มนาฬิกา':'ทวนเข็มนาฬิกา')+' ทีละหนึ่งในสี่รอบ '+Math.abs(turn)+' ครั้ง จะชี้ไปทางไหน',
     visual:arrows[start],dirMode:'rotate',dirStart:start,dirTurn:turn,a:directions,labels:directions,images:arrows,k,why:'ลูกศรชี้ไปทาง'+steps.join(' แล้วชี้ไปทาง')}
 }
 function sequence(level,p,count){
     const start=random(4);
     return level===1?shuffle(range(4)).map(i=>direction(level,p,i)):
       shuffle(QuestionConfig.direction.seriesTurns[level-1]).map(turn=>direction(level,p,start,turn))
 }
 VisualQuestions.define(Skill.direction,direction,sequence)
})();
