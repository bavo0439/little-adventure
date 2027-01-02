(()=>{
 const {rowNames,numbered,random}=VisualKit;
 function comparison(level,p,sizes=MathEngine.sizes(level),most=random(2),rank=level===3?1:0){
   const {sorted,index}=MathEngine.compare(sizes,most,rank);
   const cond=(most?'มาก':'น้อย')+(rank?'เป็นอันดับสอง':'ที่สุด');
   return {q:'แถวใดมีจำนวนภาพ'+cond,a:rowNames,k:index,
     visual:numbered(sizes.map((n,i)=>p[level===1?0:i].icon.repeat(n))),
     reveal:{kind:'comparison',rows:sizes.map((n,i)=>Array(n).fill(p[level===1?0:i].icon)),sizes:sizes.slice(),names:rowNames.slice(),target:index,most:!!most,rank},
     why:'เรียงจาก'+(most?'มากไปน้อย':'น้อยไปมาก')+'ได้ '+sorted.join(' ')+' จึงเลือกแถวที่มี '+sorted[rank]+' รูป'}
 }
 function sequence(level,p,count){
     const sizes=MathEngine.sizes(level);
     return shuffle([[1,0],[0,0],[random(2),1]]).map(([most,rank])=>comparison(level,p,sizes,most,rank))
 }
 VisualQuestions.define(Skill.comparison,comparison,sequence)
})();
