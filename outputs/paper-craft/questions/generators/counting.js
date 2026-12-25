(()=>{
 const {random}=VisualKit;
 function counting(level,p){
   const {n,delta,total}=MathEngine.counting(level);
   const choices=MathEngine.quiz(total,'count');
   const action=delta>0?'เพิ่มอีก':'เอาออก';
   const visual=shuffle([...Array(n).fill(p[0].icon),...Array(level===1?0:1+random(2)).fill(p[1].icon)]).join('');
   return {q:level===1?'มี'+p[0].name+'กี่รูป':'นับเฉพาะรูป'+p[0].name+' ถ้า'+action+' '+Math.abs(delta)+' รูป จะมีทั้งหมดกี่รูป',
     ...choices,visual,why:'นับ'+p[0].name+'ได้ '+n+' รูป'+(delta?' '+action+' '+Math.abs(delta)+' รูป จึงมี '+total+' รูป':'')}
 }
 function sequence(level,p,count){
     const {x,y,sum,difference}=MathEngine.groups(level);
     const visual=shuffle([...Array(x).fill(p[0].icon),...Array(y).fill(p[1].icon)]).join('');
     const facts=[['มี'+p[0].name+'กี่รูป',x],['มี'+p[1].name+'กี่รูป',y],['มีภาพทั้งหมดกี่รูป',sum]];
     if(level>1)facts.push(['จำนวนรูป'+p[0].name+'กับ'+p[1].name+'ต่างกันกี่รูป',difference]);
     return shuffle(facts).map(([q,n])=>{
       return {q,visual,...MathEngine.quiz(n,'groups'),why:'นับได้ '+n+' รูป'}
     })
 }
 VisualQuestions.define(Skill.counting,counting,sequence)
})();
