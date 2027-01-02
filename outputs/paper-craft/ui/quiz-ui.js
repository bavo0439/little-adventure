function diagramArt(q){return q.complexEquivalence?ComplexEquivalenceArt:q.overlay?OverlayArt:q.waterLevel?WaterLevelArt:q.analogy?AnalogyArt:q.clock&&!q.numericHours?ClockArt:q.foldSymmetry?FoldSymmetryArt:q.shadow?ShadowArt:q.boxCount&&q.reverse?BoxCountArt:q.topView?TopViewArt:q.cube?CubeArt:q.perspective?PerspectiveArt:q.backView?BackViewArt:q.scene?ReflectionArt:q.fold?FoldArt:null}
function renderQuestionPicture(parent,q){
 if(q.equivalence){
   EquivalenceArt.render(parent,q)
 }else if(q.balance){
   BalanceArt.render(parent,q)
 }else if(q.overlay){
   OverlayArt.render(parent,q)
 }else if(q.analogy){
   AnalogyArt.render(parent,q)
 }else if(q.shadow){
   ShadowArt.render(parent,q)
 }else if(q.boxCount){
   if(!q.reverse)BoxCountArt.render(parent,q)
 }else if(q.complexEquivalence||q.topView||q.cube||q.scene||q.backView||q.perspective){
   diagramArt(q).render(parent,q)
 }else if(q.fold){
   const paper=block(parent,'quizBoard foldPaper','');
   paper.innerHTML=FoldArt.prompt(q);
   block(paper,'foldLegend',q.reverse?'เส้นประในตัวเลือกคือรอยพับ':'เส้นประคือรอยพับ')
 }else if(q.kind==='tubePour'){
   const board=block(parent,'quizBoard topBoard','');
   board.innerHTML=WaterLevelArt.prompt(q);
 }else if(q.steps){
   quizSteps(parent,q.steps,q.referenceIcons)
 }else if(q.visual){
   quizPicture(parent,q.visual,q.skill,q.referenceIcons)
 }
}
function hasImageChoices(q){return !!(q.images||diagramArt(q))}
function canRetryQuestion(q){return !!(q&&(hasImageChoices(q)||q.boxCount))}
function speakQuestion(q,prompt,choices,fairy=null,done=null){
 speak(prompt,hasImageChoices(q)?[]:choices,fairy,done,q.commaPause,'question')
}
function renderChoice(b,q,a,i){
   const badge=document.createElement('span');
   badge.className='choiceLetter';badge.textContent='กขคง'[i];b.append(badge);
   if(diagramArt(q)){
     b.classList.add('imageChoice',q.complexEquivalence||q.topView||q.boxCount||q.shadow||q.foldSymmetry||q.clock||q.analogy||q.waterLevel||q.overlay?'topChoice':q.cube?'cubeChoice':q.perspective&&q.reverse?'observerChoice':q.perspective?'perspectiveChoice':q.fold?'foldChoice':q.backView?'backChoice':'reflectionChoice');
     b.setAttribute('aria-label','กขคง'[i]+' '+(q.analogy?'ภาพตัวเลือก':q.foldSymmetry?'ลายพับกระดาษ':a[i]));
     const paper=block(b,'quizGlyph','');
     paper.innerHTML=diagramArt(q).choice(q,q.a.indexOf(a[i]));
     const box=paper.querySelector('svg')?.viewBox.baseVal;
     if(box?.height&&box.width>box.height)b.classList.add('wideChoice');
     if(q.perspective&&q.reverse)block(b,'observerName',a[i])
   }else if(q.images){
     b.classList.add('imageChoice');
     b.setAttribute('aria-label','กขคง'[i]+' '+a[i]);
     b.append(QuizIcons.icon(q.images[q.labels.indexOf(a[i])]))
   }else b.append(a[i]);
}
let memoryTimer;
function chestReading(chest,id,read,waitForSpeech=true){
 let replay,lock;
 function play(isReplay=false){
   // Image choices are usable immediately. Only a requested replay needs tracking.
   if(!waitForSpeech&&!isReplay)return read();
   if(waitForSpeech)lock(true);
   if(replay)replay.disabled=true;
   read(completed=>{
     if(completed===false&&replay&&chest?.replays?.[id]){
       delete chest.replays[id];
       save()
     }
     if(waitForSpeech)lock(false);
     if(replay&&!chest?.replays?.[id])replay.disabled=false
   })
 }
 if(state.difficulty==='easy'&&!chest?.replays?.[id]){
   replay=button(gate,'ฟังซ้ำ',()=>{
     chest.replays??={};
     chest.replays[id]=true;
     save();play(true)
   })
 }
 return setBusy=>{lock=setBusy;play()}
}
function present(q,label,finish,required=null,teacher=null,chest=null,onBack=null){
 const start=()=>{
   quiz(q,label,finish,required,chest);
   if(onBack)menuBack(onBack);
   if(teacher!==null)guardian(teacher,true)
 };
 if(!q.memory||q.part>1||(chest&&q.parts))return start();
 const memo=q.memo||(q.visual?'จำตำแหน่งเพชร':'จำภาพจากซ้ายไปขวา');
 box(memo,[]);
 const reveal=()=>{
   clearTimeout(memoryTimer);gate.close();start()
 };
 quizPicture(gate,q.memory,q.skill,q.referenceIcons);
 button(gate,'จำได้แล้ว',reveal);
 if(onBack)menuBack(onBack);
 speak(memo+'นะ',[],chest?chestFairy(gate,'quiz'):null,null,null,'question');
 memoryTimer=setTimeout(reveal,QuestionConfig.memory.baseMs-q.level*QuestionConfig.memory.perLevelMs)
}

const waterChoiceOrder=new WeakMap()
function quiz(q,label,finish,required=null,chest=null){
 const isChest=required!==null;
 const imageChoices=isChest&&hasImageChoices(q);
 const retryable=isChest&&!!chest&&canRetryQuestion(q);
 let retry=retryable&&chest.imageRetry?.index===chest.count?chest.imageRetry:null;
 const a=retry?.order??q.choiceOrder??shuffle(q.a);
 if(q.equivalence||q.complexEquivalence||q.waterLevel||q.boxCount||q.overlay||q.fold||q.clock||q.scene||q.foldSymmetry||q.analogy||q.topView||q.shadow||q.cube||q.perspective||q.backView||q.skill===Skill.direction)waterChoiceOrder.set(q,a);
 let mark=null,chosen=-1;
 const prompt=q.exactPicture?q.q+' เลือกภาพที่ตรงทุกรายละเอียด':q.q;
 box(prompt,[]);
 if(label){
   const topic=block(gate,'topic',label+(isChest?' • '+skills[q.skill]+' • ระดับ '+q.level:''));
   gate.prepend(topic)
 }
 if(isChest||q.id)gate.classList.add('lesson');
 if(isChest&&q.parts&&q.memory)quizPicture(gate,q.memory,q.skill,q.referenceIcons);
 else renderQuestionPicture(gate,q);
 if(q.parts&&isChest)block(gate,'topic',(q.listening?'เรื่องเดียวกัน':'ภาพชุดเดียวกัน')+' • '+q.part+' / '+q.parts);
 const fairy=chest?chestFairy(gate,'quiz'):null;
 const read=(done=null)=>speakQuestion(q,q.story&&!q.listening?q.story+' ... '+prompt:prompt,a,fairy,done);
 if(isChest){
   const tip=document.createElement('div');
   tip.textContent='เลือกเครื่องหมายตามคำใบ้ แล้วแตะหรือลากไปวางบนคำตอบ';
   gate.append(tip)
 }
 const add=(txt,fn)=>button(gate,txt,fn);
 let reading=false,helper;
 const startReading=isChest?chestReading(chest,'question'+chest?.count,read,!imageChoices):null;
 if(!isChest){
   if(q.listening)add('ฟังเรื่องซ้ำ',()=>speak(q.story,[],null,null,null,'question'));
   add(q.listening?'ฟังคำถาม':'ฟัง',()=>read())
 }
 if(q.id&&!(isChest&&q.story)){
   helper=add('ช่วยหน่อย',()=>{
     const msg=q.story||advice[q.skill];
     const help=block(gate,q.story?'help story':'help',msg);helper.after(help);speak(msg,[],fairy);helper.disabled=true
   })
 }
 const playStamp=()=>{
   if(reading||(typeof isSpeaking==='function'&&isSpeaking())||(typeof Advanced!=='undefined'&&Advanced.active))return;
   if(typeof GameSound!=='undefined')GameSound.quizStamp?.()
 };
 const marks=(isChest?Object.keys(chestMarks):[]).map(m=>{
 const b=add(m,()=>{const changed=mark!==m;mark=m;paint();if(changed)playStamp()});b.className='symbol';b.setAttribute('aria-label',markName(m));
 b.onpointerdown=e=>{
 if(!e.isPrimary)return;
 const previousMark=mark;
 b.onpointercancel=()=>{mark=previousMark;paint()};
 b.setPointerCapture(e.pointerId);const changed=mark!==m;mark=m;paint();if(changed)playStamp();
 const g=document.createElement('span');g.textContent=m;g.style.cssText='position:fixed;pointer-events:none;font-size:38px;color:#c33;transform:translate(-50%,-50%)';gate.append(g);
 b.onpointermove=v=>{g.style.left=v.clientX+'px';g.style.top=v.clientY+'px'};b.onpointermove(e);
 b.onlostpointercapture=()=>{g.remove();b.onpointermove=null};
 b.onpointerup=v=>{const j=choices.indexOf(document.elementFromPoint(v.clientX,v.clientY));const changedChoice=j>=0&&!choices[j].disabled&&chosen!==j;if(j>=0&&!choices[j].disabled)chosen=j;paint();if(changedChoice)playStamp()}
 };return b});
 const grid=document.createElement('div');grid.className='answers';gate.append(grid);
 const choices=a.map((v,i)=>{const b=add('',()=>{const changed=!b.disabled&&chosen!==i;chosen=i;paint();if(changed)playStamp()});grid.append(b);return b});
 let submitted=false;
 const submit=add('ตรวจคำตอบ',()=>{
   if(submitted||chosen<0||(isChest&&!mark))return;
   const {ok,correct,answerOK,markOK}=QuestionEngine.grade(q,a[chosen],mark,required);
   hush();
   if(typeof GameSound!=='undefined')GameSound.answer(ok);
   if(retryable&&markOK&&!answerOK&&!retry){
     retry=chest.imageRetry={index:chest.count,order:a,wrong:chosen};
     mark=null;chosen=-1;save();paint();
     const msg='ลองเลือกคำตอบใหม่อีกครั้ง';
     const note=block(gate,'topic',msg);
     grid.before(note);
     const delay=typeof GameSound!=='undefined'&&GameSound.queueMs?GameSound.queueMs('afterWrongMs'):0;
     if(delay>0&&typeof speakAfter==='function')speakAfter(delay,()=>speak(msg,[],fairy));
     else speak(msg,[],fairy);
     return
   }
   if(retry)delete chest.imageRetry;
   const willLoseHeart=isChest&&!ok&&typeof state!=='undefined'&&state?.life>0;
   const waitWrong=!ok&&typeof canAnimateReveal==='function'&&canAnimateReveal(q)&&(markOK!==false||willLoseHeart);
   const delay=waitWrong&&typeof GameSound!=='undefined'&&GameSound.queueMs?GameSound.queueMs('afterWrongMs'):0;
   const wrongIndex=!answerOK&&markOK?q.a.indexOf(a[chosen]):null;
   if(delay>0){
     submitted=true;
     submit.disabled=true;
     for(const b of [...marks,...choices])b.disabled=true;
     if(helper)helper.disabled=true;
     let cancel=()=>{};
     const onClose=()=>{
       if(gate.open)return;
       gate.removeEventListener?.('close',onClose);
       cancel()
     };
     const proceed=()=>{
       gate.removeEventListener?.('close',onClose);
       if(!gate.open)return;
       gate.close();finish(ok,correct,answerOK,markOK,wrongIndex)
     };
     if(typeof GameSound.scheduleCue==='function')cancel=GameSound.scheduleCue(delay,proceed);
     else{
       const id=setTimeout(proceed,delay);
       cancel=()=>clearTimeout(id);
     }
     gate.addEventListener?.('close',onClose);
     return
   }
   gate.close();finish(ok,correct,answerOK,markOK,wrongIndex)
 });
 function paint(){
 marks.forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===mark)));
 choices.forEach((b,i)=>{
   b.disabled=retry?.wrong===i;
   b.classList.toggle('missedPicture',b.disabled);
   b.setAttribute('aria-pressed',String(chosen===i));
   const marked=chosen===i&&mark;
   b.classList.toggle('withMark',!!marked);
   b.replaceChildren();
   renderChoice(b,q,a,i);
   if(marked){
     const token=document.createElement('span');token.className='chosenMark';token.textContent=mark;b.append(token)
   }
 });
 submit.disabled=reading||chosen<0||(isChest&&!mark)
 }
 paint();
 if(isChest)startReading(busy=>{
   reading=busy;
   if(helper)helper.disabled=busy||!!gate.querySelector('.help');
   submit.disabled=busy||chosen<0||!mark
 });
 else if(q.listening&&q.part===1)speakQuestion(q,q.story+' ... '+q.q,a);
 else if(q.delayReadMs>0&&typeof speakAfter==='function'){
   const delay=q.delayReadMs;
   delete q.delayReadMs;
   speakAfter(delay,()=>read())
 }else read()
}
