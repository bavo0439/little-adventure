(()=>{
 const {pool,range,random,pictures}=VisualKit;
 function memory(level,p){
   const mode=level===3?random(3):0;
   if(mode===1){
     const animals=shuffle([...pool.slice(0,7),...pool.slice(20)]).slice(0,2);
     const dots=shuffle(pool.slice(16,20)),k=random(2);
     return {q:'วงกลมที่อยู่คู่กับ'+animals[k].name+'เป็นสีอะไร',memo:'จำว่าสัตว์แต่ละตัวอยู่คู่กับสีอะไร',
       memory:animals.map((v,i)=>dots[i].icon+v.icon).join('   '),...pictures(dots,k),
       reveal:{kind:'memory',mode:'pair',pairs:animals.map((v,i)=>({dot:dots[i].icon,animal:v.icon,name:v.name})),target:k},
       why:animals[k].name+'อยู่คู่กับ'+dots[k].name}
   }
   if(mode===2){
     const place=random(6),squares=Array(6).fill('🟫');squares[place]='💎';
     return {q:'เพชรซ่อนอยู่ช่องที่เท่าไร นับจากซ้ายไปขวา เริ่มแถวบน',...MathEngine.quiz(place+1,'position'),
       memory:squares.slice(0,3).join(' ')+'\n'+squares.slice(3).join(' '),visual:'1   2   3\n4   5   6',
       reveal:{kind:'memory',mode:'grid',place},
       why:'เพชรอยู่ช่องที่ '+(place+1)}
   }
   const seq=p.slice(0,level+1),k=random(seq.length);
   let q='ภาพที่ '+(k+1)+' จากซ้ายคืออะไร';
   if(level>1&&random(2))q=k===0?'ภาพใดอยู่ก่อน'+seq[1].name+'ทันที':'ภาพใดอยู่ถัดจาก'+seq[k-1].name+'ไปทางขวาหนึ่งช่อง';
   return {q,memory:seq.map(x=>x.icon).join(' '),...pictures(p.slice(0,4),k),
     reveal:{kind:'memory',mode:'seq',seq:seq.map(x=>x.icon),target:k},
     why:'ลำดับคือ '+seq.map(x=>x.name).join(' ')}
 }
 function sequence(level,p,count){
     const seq=p.slice(0,level+1);
     const memory=seq.map(v=>v.icon).join(' ');
     return shuffle(range(seq.length)).map(k=>({
       memory,memo:'จำภาพจากซ้ายไปขวา แล้วตอบคำถามจากภาพชุดนี้',
       q:'ภาพที่ '+(k+1)+' จากซ้ายคืออะไร',...pictures(p.slice(0,4),k),
       reveal:{kind:'memory',mode:'seq',seq:seq.map(x=>x.icon),target:k},
       why:'ช่องที่ '+(k+1)+' เป็นรูป'+seq[k].name
     }))
 }
 VisualQuestions.define(Skill.memory,memory,sequence)
})();
