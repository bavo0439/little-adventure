function progress(skill){
 return state.crew.log[skill]??={level:1,last:[],miss:[],recent:[]}
}
function record(q,right){
 if(!q.id)return;
 const p=progress(q.skill);
 p.recent=[q.id,...p.recent.filter(id=>id!==q.id)].slice(0,12);
 p.miss=p.miss.filter(m=>m.id!==q.id);
 if(!right)p.miss.push({id:q.id,round:state.crew.round});
 p.last.push(Number(right));
 if(p.last.length===10){
   const total=p.last.reduce((a,b)=>a+b,0);
   p.level=Math.min(3,Math.max(1,p.level+(total>=8?1:total<=4?-1:0)));
   p.last=[]
 }
}
function chooseTemplate(skill,excluded=[],level=null){
 if(!QuestionSettings.enabled(skill))return null;
 const p=progress(skill),templates=bank[skill];
 const retry=level==null&&p.miss.find(m=>m.round<state.crew.round&&templates.some(q=>q.id===m.id&&!excluded.includes(q.id)));
 const missed=retry&&templates.find(q=>q.id===retry.id);
 const target=level==null&&QuestionSettings.weights(state.difficulty)
   ?QuestionSettings.mixedLevel(skill,state.difficulty)
   :QuestionSettings.nearest(skill,missed?missed.level:(level??p.level));
 if(target==null)return null;
 if(missed&&missed.level===target)return missed;
 const matching=templates.filter(q=>q.level===target);
 const available=matching.filter(q=>!excluded.includes(q.id));
 const pool=available.length?available:matching;
 const unused=pool.filter(q=>!p.recent.includes(q.id));
 if(unused.length)return pick(unused);
 const ranked=pool.slice();
 return ranked.sort((a,b)=>p.recent.indexOf(b.id)-p.recent.indexOf(a.id))[0]
}
