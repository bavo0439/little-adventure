(()=>{
 const {random}=VisualKit;
 function counting(level,p){
   const {n,delta,total}=MathEngine.counting(level);
   const choices=MathEngine.quiz(total,'count');
   const action=delta>0?'เพิ่มอีก':'เอาออก';
   const icons=shuffle([...Array(n).fill(p[0].icon),...Array(level===1?0:1+random(2)).fill(p[1].icon)]);
   const visual=icons.join('');
   return {q:level===1?'มี'+p[0].name+'กี่รูป':'นับเฉพาะรูป'+p[0].name+' ถ้า'+action+' '+Math.abs(delta)+' รูป จะมีทั้งหมดกี่รูป',
     ...choices,visual,
     reveal:{kind:'counting',icons,targets:[p[0].icon],delta,total,mode:'single'},
     why:'นับ'+p[0].name+'ได้ '+n+' รูป'+(delta?' '+action+' '+Math.abs(delta)+' รูป จึงมี '+total+' รูป':'')}
 }
 function sequence(level,p,count){
     const {x,y,sum,difference}=MathEngine.groups(level);
     const icons=shuffle([...Array(x).fill(p[0].icon),...Array(y).fill(p[1].icon)]);
     const visual=icons.join('');
     const facts=[['มี'+p[0].name+'กี่รูป',x,[p[0].icon],'single'],['มี'+p[1].name+'กี่รูป',y,[p[1].icon],'single'],['มีภาพทั้งหมดกี่รูป',sum,[p[0].icon,p[1].icon],'all']];
     if(level>1)facts.push(['จำนวนรูป'+p[0].name+'กับ'+p[1].name+'ต่างกันกี่รูป',difference,[p[0].icon,p[1].icon],'diff']);
     return shuffle(facts).map(([q,n,targets,mode])=>{
       return {q,visual,...MathEngine.quiz(n,'groups'),
         reveal:{kind:'counting',icons,targets,delta:0,total:n,mode,counts:[x,y]},
         why:'นับได้ '+n+' รูป'}
     })
 }
 VisualQuestions.define(Skill.counting,counting,sequence)
})();
