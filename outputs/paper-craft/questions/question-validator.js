// Validate the data consumed by the renderer, without loading art or the DOM.
const QuestionValidator=(()=>{
 const unique4=a=>Array.isArray(a)&&a.length===4&&new Set(a).size===4;
 const signature=v=>JSON.stringify(v);
 function valid(q){
   if(!q?.q||typeof q.q!=='string'||!unique4(q.a)||!q.a.every(v=>typeof v==='string'&&v.trim())||
      !Number.isInteger(q.k)||q.k<0||q.k>3)return false;
   if(q.images){
     if(!unique4(q.images)||!unique4(q.labels)||q.labels.some((label,i)=>label!==q.a[i]))return false;
     if(q.exactPicture){
       const subjects=q.images.map(key=>key.split(':')[0]),answer=subjects[q.k];
       if(new Set(subjects).size!==3||subjects.filter(s=>s===answer).length!==2||
          q.referenceIcons?.[answer]!==q.images[q.k])return false
     }
   }
   if(q.perspective&&(!q.cells||!Array.isArray(q.reverse?q.candidates:q.views)))return false;
   if((q.cube||q.backView)&&!q.views||q.axis&&!q.variants||q.fold&&!q.paper)return false;
   for(const field of ['views','variants','paper','candidates']){
     if(q[field]&&(!Array.isArray(q[field])||!unique4(q[field].map(signature))))return false
   }
   if(q.skill===Skill.equivalence&&!EquivalenceEngine.valid(q))return false;
   if(q.skill===Skill.complexEquivalence&&!ComplexEquivalenceQuiz.valid(q))return false;
   if(q.skill===Skill.balance&&!BalanceQuiz.valid(q))return false;
   if(q.skill===Skill.overlay&&!OverlayQuiz.valid(q))return false;
   if(WaterLevelQuiz.categories.includes(q.skill)&&!WaterLevelQuiz.valid(q))return false;
   if(q.skill===Skill.analogy&&!AnalogyQuiz.valid(q))return false;
   if(q.skill===Skill.clock&&!ClockQuiz.valid(q))return false;
   if(q.skill===Skill.foldSymmetry&&!FoldSymmetryQuiz.valid(q))return false;
   if(q.skill===Skill.shadow&&!ShadowQuiz.valid(q))return false;
   if(q.boxCount&&!BoxCountQuiz.valid(q))return false;
   if(q.topView&&!TopViewQuiz.valid(q))return false;
   if(q.cube){
     const rotations=CubeQuiz.rotations(CubeQuiz.fold(q.above,q.below));
     if(!q.views.every((v,i)=>rotations.some(r=>signature(r.ids)===signature(v))===(i===q.k)))return false
     if(q.reverse){
       const target=q.views[q.k];
       if(!Array.isArray(q.nets)||!unique4(q.nets.map(signature)))return false;
       if(!q.nets.every((net,i)=>Array.isArray(net)&&net.slice().sort().join()==='0,1,2,3,4,5'&&
          rotations.some(r=>r.ids.every((id,j)=>net[id]===target[j])&&
            (i!==q.k||signature(r.turns)===signature(q.turns)))===(i===q.k)))return false
     }
   }
   if(q.perspective){
     const target=PerspectiveQuiz.project(q.cells,q.d);
     if(signature(target)!==signature(q.reverse?q.target:q.views[q.k]))return false;
     if(q.reverse&&q.candidates[q.k]!==q.d)return false
   }
   if(q.axis){
     const v=q.variants[q.k];
     const flip=q.reverse?0:q.axis;
     if(v.missing||v.pose!==(q.scene.face^flip)||v.star!==(q.scene.corner^flip))return false
   }
   if(q.listening&&!q.story)return false;
   if([Skill.counting,Skill.listeningSeries].includes(q.skill)){
     const value=Number(q.a[q.k]);
     if(Number.isFinite(value)&&(!Number.isInteger(value)||value<0||value>15))return false
   }
   return true
 }
 function series(group){
   if(!Array.isArray(group)||!QuestionConfig.practiceSizes.includes(group.length)||!group.every(valid))return false;
   const keys=['story','memory','steps','visual','referenceIcons','scene','cells','observers','above','below','stickers'];
   const shared=q=>signature(keys.map(k=>q[k]));
   return group.every(q=>shared(q)===shared(group[0]))&&
     new Set(group.map(q=>q.perspective?q.d:q.q)).size===group.length
 }
 return {valid,series}
})();
