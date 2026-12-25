function feedbackCard(text,actions,q,answerOK,earned,markOK){
 if(markOK===false)return box(text,actions);
 if(markOK===true&&!answerOK&&hasImageChoices(q)){
   box(text,actions);
   const picture=block(gate,'quizGlyph','');
   picture.style.cssText='width:min(52vw,32dvh,210px);max-width:none;margin:10px auto';
   if(q.images){
     const icon=QuizIcons.icon(q.images[q.k]);
     if(icon.style)icon.style.maxWidth='none';
     picture.append(icon)
   }
   else picture.innerHTML=diagramArt(q).choice(q,q.k);
   gate.querySelector('p').after(picture);
   return
 }
 if(q.foldSymmetry||q.analogy||q.waterLevel)text=text.replace(/^คำตอบคือ [^\n]*/,'คำตอบคือภาพนี้');
 box(text,actions);
 if(q.waterLevel){
   gate.querySelector('p').after(WaterLevelArt.render(gate,q))
 }else if(q.analogy){
   gate.querySelector('p').after(AnalogyArt.render(gate,q,true))
 }else if(q.clock&&!q.numericHours){
   gate.querySelector('p').after(ClockArt.render(gate,q))
 }else if(q.foldSymmetry){
   gate.querySelector('p').after(FoldSymmetryArt.render(gate,q))
 }else if(q.shadow){
   gate.querySelector('p').after(ShadowArt.render(gate,q,true))
 }else if(q.boxCount){
   gate.querySelector('p').after(BoxCountArt.render(gate,q,true))
 }else if(q.topView||q.cube||q.scene||q.backView||q.perspective){
   gate.querySelector('p').after(diagramArt(q).render(gate,q,true))
 }else if(q.fold){
   const steps=block(gate,'foldSteps','');
   steps.innerHTML=FoldArt.unfold(q);
   gate.querySelector('p').after(steps)
 }
 if(earned){
   const star=block(gate,'bonusStar','🌟');gate.prepend(star)
 }else if(!answerOK&&q.memory&&(!q.parts||q.part===q.parts)){
   const reveal=quizPicture(gate,q.memory,q.skill,q.referenceIcons);gate.prepend(reveal)
 }
 const spoken=hasImageChoices(q)?text.replace(/^คำตอบคือ [^\n]*\n?/,''):text;
 const read=()=>speak(spoken.replace(/[⭐🌟]/gu,'').replaceAll('→',' แล้ว '));
 if(!earned)button(gate,'ฟังเฉลย',read,'replayHint')
}
