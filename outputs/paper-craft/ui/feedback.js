function canAnimateReveal(q){
 return !!(q&&(
   (q.waterLevel&&typeof WaterLevelArt!=='undefined'&&WaterLevelArt.canAnimate(q))||
   (q.boxCount&&typeof BoxCountArt!=='undefined'&&typeof BoxCountArt.canAnimate==='function'&&BoxCountArt.canAnimate(q))||
   (q.overlay&&typeof OverlayArt!=='undefined'&&typeof OverlayArt.canAnimate==='function'&&OverlayArt.canAnimate(q))||
   (q.fold&&typeof FoldArt!=='undefined'&&typeof FoldArt.canAnimate==='function'&&FoldArt.canAnimate(q))||
   (q.clock&&typeof ClockArt!=='undefined'&&typeof ClockArt.canAnimate==='function'&&ClockArt.canAnimate(q))||
   (q.scene&&typeof ReflectionArt!=='undefined'&&typeof ReflectionArt.canAnimate==='function'&&ReflectionArt.canAnimate(q))||
   (q.foldSymmetry&&typeof FoldSymmetryArt!=='undefined'&&typeof FoldSymmetryArt.canAnimate==='function'&&FoldSymmetryArt.canAnimate(q))||
   (q.balance&&typeof BalanceArt!=='undefined'&&typeof BalanceArt.canAnimate==='function'&&BalanceArt.canAnimate(q))||
   (q.analogy&&typeof AnalogyArt!=='undefined'&&typeof AnalogyArt.canAnimate==='function'&&AnalogyArt.canAnimate(q))||
   (q.topView&&typeof TopViewArt!=='undefined'&&typeof TopViewArt.canAnimate==='function'&&TopViewArt.canAnimate(q))||
   (q.complexEquivalence&&typeof ComplexEquivalenceArt!=='undefined'&&ComplexEquivalenceArt.canAnimate(q))||
   (q.equivalence&&typeof EquivalenceArt!=='undefined'&&typeof EquivalenceArt.canAnimate==='function'&&EquivalenceArt.canAnimate(q))||
   (q.shadow&&typeof ShadowArt!=='undefined'&&typeof ShadowArt.canAnimate==='function'&&ShadowArt.canAnimate(q))||
   (q.cube&&typeof CubeArt!=='undefined'&&typeof CubeArt.canAnimate==='function'&&CubeArt.canAnimate(q))||
   (q.perspective&&typeof PerspectiveArt!=='undefined'&&typeof PerspectiveArt.canAnimate==='function'&&PerspectiveArt.canAnimate(q))||
   (q.backView&&typeof BackViewArt!=='undefined'&&typeof BackViewArt.canAnimate==='function'&&BackViewArt.canAnimate(q))||
   (typeof VisualRevealArt!=='undefined'&&typeof VisualRevealArt.canAnimate==='function'&&VisualRevealArt.canAnimate(q))||
   (typeof DirectionArt!=='undefined'&&typeof DirectionArt.canAnimate==='function'&&DirectionArt.canAnimate(q))
 ))
}
function isPictureQuestion(q){
 return !!(q&&(hasImageChoices(q)||q.boxCount||q.equivalence||q.balance||q.visual||q.steps||q.memory))
}
function stripPictureFeedback(text){
 return String(text??'').split('\n').filter(line=>{
   const trimmed=line.trim();
   return !/^คำตอบคือ/.test(trimmed)&&!/^เสียหัวใจ 1 ดวง เหลือ \d+ ดวง$/.test(trimmed)
 }).join('\n')
}
function feedbackCard(text,actions,q,answerOK,earned,markOK,options={}){
 const heartLost=!!options.heartLost;
 const wrongMarkReveal=markOK===false&&heartLost&&canAnimateReveal(q);
 if(markOK===false&&!wrongMarkReveal)return box(text,actions);
 if(isPictureQuestion(q))text=stripPictureFeedback(text);
 if(earned&&answerOK){
   box(text,actions);
   const next=[...gate.querySelectorAll('button')];
   for(const b of next)b.classList.add('feedbackAction');
   const star=block(gate,'bonusStar','🌟');gate.prepend(star);
   const reveal=button(gate,'🔎 ดูเฉลย',()=>{
     reveal.remove();
     const explanation=[hasImageChoices(q)?'':'คำตอบคือ '+q.a[q.k],q.why].filter(Boolean).join('\n');
     renderFeedback(explanation,actions,q,answerOK,earned,markOK,options,canAnimateReveal(q),false);
     gate.scrollTop=0
   });
   next[0]?.before(reveal);
   return
 }
 renderFeedback(text,actions,q,answerOK,earned,markOK,options,(wrongMarkReveal||answerOK===false)&&canAnimateReveal(q),heartLost)
}
function renderFeedback(text,actions,q,answerOK,earned,markOK,options,animateReveal,heartLost){
 function show(message){
   if(earned){
     if(message)gate.querySelector('p').append('\n'+message)
   }else box(message,actions)
 }
 const showWater=animateReveal&&q.waterLevel;
 const showBox=animateReveal&&q.boxCount;
 const showOverlay=animateReveal&&q.overlay;
 const showFold=animateReveal&&q.fold;
 const showClock=animateReveal&&q.clock;
 const showReflection=animateReveal&&q.scene&&typeof ReflectionArt!=='undefined'&&typeof ReflectionArt.canAnimate==='function'&&ReflectionArt.canAnimate(q);
 const showFoldSymmetry=animateReveal&&q.foldSymmetry&&typeof FoldSymmetryArt!=='undefined'&&typeof FoldSymmetryArt.canAnimate==='function'&&FoldSymmetryArt.canAnimate(q);
 const showBalance=animateReveal&&q.balance&&typeof BalanceArt!=='undefined'&&typeof BalanceArt.canAnimate==='function'&&BalanceArt.canAnimate(q);
 const showAnalogy=animateReveal&&q.analogy&&typeof AnalogyArt!=='undefined'&&typeof AnalogyArt.canAnimate==='function'&&AnalogyArt.canAnimate(q);
 const showTopView=animateReveal&&q.topView&&typeof TopViewArt!=='undefined'&&typeof TopViewArt.canAnimate==='function'&&TopViewArt.canAnimate(q);
 const showEquivalence=animateReveal&&q.equivalence&&typeof EquivalenceArt!=='undefined'&&typeof EquivalenceArt.canAnimate==='function'&&EquivalenceArt.canAnimate(q);
 const showShadow=animateReveal&&q.shadow&&typeof ShadowArt!=='undefined'&&typeof ShadowArt.canAnimate==='function'&&ShadowArt.canAnimate(q);
 const showCube=animateReveal&&q.cube&&typeof CubeArt!=='undefined'&&typeof CubeArt.canAnimate==='function'&&CubeArt.canAnimate(q);
 const showPerspective=animateReveal&&q.perspective&&typeof PerspectiveArt!=='undefined'&&typeof PerspectiveArt.canAnimate==='function'&&PerspectiveArt.canAnimate(q);
 const showBackView=animateReveal&&q.backView&&typeof BackViewArt!=='undefined'&&typeof BackViewArt.canAnimate==='function'&&BackViewArt.canAnimate(q);
 const showVisualReveal=animateReveal&&typeof VisualRevealArt!=='undefined'&&typeof VisualRevealArt.canAnimate==='function'&&VisualRevealArt.canAnimate(q);
 const showDirection=animateReveal&&typeof DirectionArt!=='undefined'&&DirectionArt.canAnimate(q);
 const mandatory=animateReveal&&heartLost;
 if(!animateReveal&&(earned||markOK===true&&!answerOK)&&hasImageChoices(q)){
   show(text);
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
 const order=(q.equivalence||q.complexEquivalence||showWater||showOverlay||showFoldSymmetry||showTopView||(showBox&&q.reverse))&&(waterChoiceOrder.get(q)??q.choiceOrder??q.a);
 const hideExplanation=animateReveal&&(q.complexEquivalence||q.equivalence)&&q.why;
 show(hideExplanation?text.replace(q.why,'').trim():text);
 const actionButtons=[...gate.querySelectorAll(earned?'button.feedbackAction':'button')];
 for(const b of actionButtons)b.classList.add('feedbackAction');
 const spoken=hasImageChoices(q)?text.replace(/^คำตอบคือ [^\n]*\n?/,''):text;
 const read=()=>{
   const msg=spoken.replace(/[⭐🌟]/gu,'').replaceAll('→',' แล้ว ').trim();
   if(msg)speak(msg)
 };
 const revealOptions={
   mandatory,
   lockTargets:mandatory?actionButtons:[],
   wrongIndex:!answerOK&&markOK===true&&Number.isInteger(options.wrongIndex)&&options.wrongIndex>=0?options.wrongIndex:null,
   startDelayMs:typeof UiConfig!=='undefined'&&UiConfig.reveal?UiConfig.reveal.startDelayMs:1000,
   onStart:earned?undefined:read
 };
 if(q.waterLevel){
   gate.querySelector('p').after(showWater?WaterLevelArt.animate(gate,q,order,null,revealOptions):WaterLevelArt.render(gate,q))
 }else if(showOverlay){
   gate.querySelector('p').after(OverlayArt.animate(gate,q,{...revealOptions,order}))
 }else if(q.analogy){
   gate.querySelector('p').after(showAnalogy?AnalogyArt.animate(gate,q,revealOptions):AnalogyArt.render(gate,q,true))
 }else if(q.balance){
   gate.querySelector('p').after(showBalance?BalanceArt.animate(gate,q,revealOptions):BalanceArt.render(gate,q))
 }else if(q.complexEquivalence){
   gate.querySelector('p').after(animateReveal?ComplexEquivalenceArt.animate(gate,q,order,revealOptions):ComplexEquivalenceArt.render(gate,q))
 }else if(q.equivalence){
   gate.querySelector('p').after(showEquivalence?EquivalenceArt.animate(gate,q,order,revealOptions):EquivalenceArt.render(gate,q))
 }else if(q.clock){
   if(showClock)gate.querySelector('p').after(ClockArt.animate(gate,q,revealOptions))
   else if(!q.numericHours)gate.querySelector('p').after(ClockArt.render(gate,q))
 }else if(q.foldSymmetry){
   gate.querySelector('p').after(showFoldSymmetry?FoldSymmetryArt.animate(gate,q,{...revealOptions,order}):FoldSymmetryArt.render(gate,q))
 }else if(q.shadow){
   gate.querySelector('p').after(showShadow?ShadowArt.animate(gate,q,revealOptions):ShadowArt.render(gate,q,true))
 }else if(q.boxCount){
   gate.querySelector('p').after(showBox?BoxCountArt.animate(gate,q,{...revealOptions,order}):BoxCountArt.render(gate,q,true))
 }else if(q.scene){
   gate.querySelector('p').after(showReflection?ReflectionArt.animate(gate,q,revealOptions):ReflectionArt.render(gate,q,true))
 }else if(q.topView){
   gate.querySelector('p').after(showTopView?TopViewArt.animate(gate,q,{...revealOptions,order}):TopViewArt.render(gate,q,true))
 }else if(q.cube){
   gate.querySelector('p').after(showCube?CubeArt.animate(gate,q,revealOptions):CubeArt.render(gate,q,true))
 }else if(q.perspective){
   gate.querySelector('p').after(showPerspective?PerspectiveArt.animate(gate,q,revealOptions):PerspectiveArt.render(gate,q,true))
 }else if(q.backView){
   gate.querySelector('p').after(showBackView?BackViewArt.animate(gate,q,revealOptions):BackViewArt.render(gate,q,true))
 }else if(q.fold){
   if(showFold){
     gate.querySelector('p').after(FoldArt.animate(gate,q,revealOptions))
   }else{
     const steps=block(gate,'foldSteps','');
     steps.innerHTML=FoldArt.unfold(q);
     gate.querySelector('p').after(steps)
   }
 }else if(showVisualReveal){
   gate.querySelector('p').after(VisualRevealArt.animate(gate,q,revealOptions))
 }else if(showDirection){
   gate.querySelector('p').after(DirectionArt.animate(gate,q,revealOptions))
 }
 if(!showVisualReveal&&q.memory&&(!q.parts||q.part===q.parts)){
   const reveal=quizPicture(gate,q.memory,q.skill,q.referenceIcons);gate.prepend(reveal)
 }
 if(!earned&&!animateReveal)button(gate,'ฟังเฉลย',read,'replayHint')
}
