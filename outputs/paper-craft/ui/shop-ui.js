const ShopUI=(()=>{
 const {createDirectionQuestion,sampleRate,evaluateTrade}=ShopEngine;
 const {directionCueSvg,dealIconSvg}=ShopArt;
 const WRONG_TURN_LINE='กัปตันครับ เพราะเราเลี้ยวผิดทาง เราเสียเสบียง 1 ลัง';
 const {reelMs:REEL_MS,holdMs:HOLD_MS}=UiConfig.shop;
 let speechTimer=0;
 let visitToken=0;

 const toNonNegInt=CurrencyManager.amount;
 function isAdvancedMode(){
   return typeof Advanced!=='undefined'&&Advanced.active;
 }
 function cancelSpeech(){
   visitToken++;
   clearTimeout(speechTimer);
   speechTimer=0;
   if(typeof hush==='function')hush();
 }
 function playSound(fn){
   if(typeof GameSound==='undefined')return;
   try{fn(GameSound)}catch{}
 }
 function stepButton(kind,label,onClick){
   const b=document.createElement('button');
   b.type='button';
   b.className='shopStepBtn '+kind;
   b.dataset.action=kind;
   b.setAttribute('aria-label',label);
   b.innerHTML=kind==='plus'
     ?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V19M5 12H19"/></svg>'
     :'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12H19"/></svg>';
   b.onclick=onClick;
   return b;
 }
 function setReelStatic(el,value){
   const s=String(toNonNegInt(value));
   el.textContent=s;
   el.dataset.reelValue=s;
   el.dataset.reelDir='';
   el.setAttribute('aria-label',s);
 }
 function animateReel(el,fromVal,toVal,dir,reelTimers){
   const from=toNonNegInt(fromVal);
   const to=toNonNegInt(toVal);
   el.dataset.reelFrom=String(from);
   el.dataset.reelTo=String(to);
   el.dataset.reelDir=dir;
   el.setAttribute('aria-label',String(to));
   if(from===to){
     el.dataset.reelValue=String(to);
     return new Promise(resolve=>{
       const t=setTimeout(resolve,REEL_MS);
       reelTimers.push(t);
     });
   }
   const fStr=String(from);
   const tStr=String(to);
   const width=Math.max(fStr.length,tStr.length);
   const fPad=fStr.padStart(width,'0');
   const tPad=tStr.padStart(width,'0');
   const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
   const dur=reduced?UiConfig.shop.reducedReelMs:REEL_MS;
   el.textContent='';
   const cols=[];
   for(let i=0;i<width;i++){
     const fd=Number(fPad[i]);
     const td=Number(tPad[i]);
     const col=document.createElement('span');
     col.className='reelCol';
     const strip=document.createElement('span');
     strip.className='reelStrip';
     const seq=[fd];
     if(dir==='up'){
       if(fd!==td){
         let cur=fd;
         while(cur!==td){cur=(cur+1)%10;seq.push(cur);}
       }
       if(i===width-1&&seq.length<4){
         for(let k=1;k<=10;k++)seq.push((td+k)%10);
         seq[seq.length-1]=td;
       }
     }else{
       if(fd!==td){
         let cur=fd;
         while(cur!==td){cur=(cur+9)%10;seq.push(cur);}
       }
       if(i===width-1&&seq.length<4){
         for(let k=1;k<=10;k++)seq.push((td+10-k)%10);
         seq[seq.length-1]=td;
       }
     }
     const ordered=dir==='up'?seq:[...seq].reverse();
     for(const d of ordered){
       const s=document.createElement('span');
       s.textContent=String(d);
       strip.append(s);
     }
     const steps=ordered.length-1;
     const startY=dir==='up'?0:-steps*1.15;
     const endY=dir==='up'?-steps*1.15:0;
     strip.style.transform=`translateY(${startY}em)`;
     col.append(strip);
     el.append(col);
     cols.push({strip,endY,delay:(width-1-i)*45});
   }
   void el.offsetWidth;
   let maxTotal=dur;
   for(const c of cols){
     const colDur=Math.max(reduced?UiConfig.shop.reducedColumnMs:UiConfig.shop.minColumnMs,dur-c.delay);
     maxTotal=Math.max(maxTotal,colDur+c.delay);
     c.strip.style.transition=`transform ${colDur}ms cubic-bezier(.16,.88,.32,1) ${c.delay}ms`;
     c.strip.style.transform=`translateY(${c.endY}em)`;
   }
   return new Promise(resolve=>{
     const t=setTimeout(()=>{
       setReelStatic(el,to);
       resolve();
     },maxTotal+30);
     reelTimers.push(t);
   });
 }
 function openDirectionGate(cfg,onCorrect){
   if(isAdvancedMode()||typeof state!=='object'||!state)return;
   for(const old of document.querySelectorAll('dialog.fishShopGate:not([open])'))old.remove();
   if(document.querySelector('dialog.fishShopGate[open], dialog.shopScreen[open]'))return;
   if(typeof hush==='function')hush();
   const headingIdx=typeof cfg.getHeadingIndex==='function'?cfg.getHeadingIndex():undefined;
   const q=createDirectionQuestion(cfg.destination,headingIdx);
   const labels=q.choices.map(([label])=>label);
   const readQuestion=()=>{
     if(typeof speak==='function')speak(q.question,labels,null,null,null,'question');
   };
   const isEasy=state.difficulty==='easy';

   const dlg=document.createElement('dialog');
   dlg.className='paper fishShopGate';
   dlg.setAttribute('aria-label',cfg.gateLabel||`คำถามทิศทาง${cfg.destination}`);
   dlg.dataset.shopId=cfg.id;
   dlg.dataset.dirX=q.dirX;
   dlg.dataset.dirY=q.dirY;
   dlg.dataset.expectedDelta=String(q.expectedDelta);
   dlg.dataset.wrongCount='0';
   dlg.dataset.retry='false';

   let keepSpeech=false;
   let answered=false;
   let wrongCount=0;
   const closeBtn=document.createElement('button');
   closeBtn.type='button';
   closeBtn.className='gateCloseBtn';
   closeBtn.setAttribute('aria-label','ปิด');
   closeBtn.textContent='×';
   closeBtn.onclick=()=>dlg.close();

   const qEl=document.createElement('p');
   qEl.className='gateQuestion';
   qEl.textContent=q.question;

   const controlsRow=isEasy?document.createElement('div'):null;
   if(controlsRow){
     controlsRow.className='gateControls';
     const replayAction=()=>{
       if(answered)return;
       if(typeof hush==='function')hush();
       readQuestion();
     };
     const replayBtn=typeof button==='function'
       ?button(controlsRow,'ฟังอีกครั้ง',replayAction,'gateReplayBtn')
       :document.createElement('button');
     if(typeof button!=='function'){
       replayBtn.type='button';
       replayBtn.className='gateReplayBtn';
       replayBtn.textContent='ฟังอีกครั้ง';
       if(typeof labelAction==='function')labelAction(replayBtn,'ฟังอีกครั้ง');
       replayBtn.onclick=replayAction;
       controlsRow.append(replayBtn);
     }
     replayBtn.type='button';
     replayBtn.setAttribute('aria-label','ฟังอีกครั้ง');
   }

   const choicesEl=document.createElement('div');
   choicesEl.className='answers gateChoices';
   for(const [i,[,delta]] of q.choices.entries()){
     const b=document.createElement('button');
     b.type='button';
     b.className='imageChoice';
     b.dataset.delta=String(delta);
     b.innerHTML=directionCueSvg(delta);
     const label=document.createElement('span');
     label.className='gateChoiceLabel';
     renderChoice(label,q,labels,i);
     b.append(label);
     b.onclick=()=>{
       if(answered||b.disabled)return;
       if(typeof hush==='function')hush();
       if(delta===q.expectedDelta){
         answered=true;
         playSound(s=>s.answer?.(true));
         dlg.close();
         if(typeof onCorrect==='function')onCorrect();
         return;
       }
       wrongCount++;
       dlg.dataset.wrongCount=String(wrongCount);
       playSound(s=>s.answer?.(false));
       if(wrongCount===1){
         dlg.dataset.retry='true';
         b.disabled=true;
         b.classList.add('missedPicture');
         return;
       }
       answered=true;
       if(!CurrencyManager.spend('food',Math.min(1,CurrencyManager.get('food')))){
         dlg.close();
         return;
       }
       keepSpeech=true;
       dlg.close();
       if(typeof speak==='function')speak(WRONG_TURN_LINE);
     };
     choicesEl.append(b);
   }
   dlg.append(closeBtn,qEl);
   if(controlsRow)dlg.append(controlsRow);
   dlg.append(choicesEl);
   dlg.onclose=()=>{
     if(!keepSpeech&&typeof hush==='function')hush();
     dlg.remove();
   };
   document.body.append(dlg);
   dlg.showModal();
   readQuestion();
 }
 function buildTradeShop(screen,cfg,mode){
   const realMode=mode==='map'&&!isAdvancedMode()&&typeof state==='object'&&!!state;
   cancelSpeech();
   const token=visitToken;
   const rate=sampleRate(cfg.rateMin(),cfg.rateMax());
   const greetingLine=cfg.greetingLine(rate);
   const inputKey=cfg.input.key;
   const outputKey=cfg.output.key;

   screen.classList.add('fishShop');
   if(cfg.className)screen.classList.add(cfg.className);
   screen.dataset.shopId=cfg.id;
   screen.dataset.shopMode=realMode?'map':'dummy';
   screen.dataset.conversionRate=String(rate);
   if(realMode)screen.dataset.stockLeft=String(CurrencyManager.get(inputKey));
   screen.addEventListener('selectstart',e=>e.preventDefault());

   const totals={[inputKey]:0,[outputKey]:0};
   const scene=document.createElement('div');
   scene.className='fishShopScene';
   const backdrop=document.createElement('img');
   backdrop.src=cfg.backdrop;
   backdrop.alt=cfg.backdropAlt;
   scene.append(backdrop);

   const topBar=document.createElement('div');
   topBar.className='fishShopTop';

   const coinFirst=(out,into)=>inputKey==='coin'?[into,out]:[out,into];
   const totalsBar=document.createElement('div');
   totalsBar.className='fishShopTotals';
   totalsBar.setAttribute('aria-label',coinFirst(cfg.output.totalAria,cfg.input.totalAria).join(', ')+', and Deal');

   function amountView(role,inventory){
     const currency=cfg[role]
     const wrap=document.createElement('div')
     wrap.className=inventory?'invItem':'shopTotal'
     wrap.dataset.role=role
     wrap.dataset[inventory?'inv':'currency']=currency.key
     wrap.innerHTML=currency.icon(inventory?currency.invAria:currency.totalAria)
     const value=document.createElement('span')
     value.className=inventory?'reelWindow':'shopTotalValue'
     value.dataset[inventory?'invValue':'total']=currency.key
     if(inventory)setReelStatic(value,CurrencyManager.get(currency.key))
     else value.textContent='0'
     wrap.append(value)
     return {wrap,value}
   }
   const output=amountView('output',false)
   const input=amountView('input',false)
   const dealBtn=document.createElement('button');
   dealBtn.type='button';
   dealBtn.className='fishShopDeal';
   dealBtn.setAttribute('aria-label','Deal');
   dealBtn.innerHTML=dealIconSvg();

   let dealPulse=0;
   let dealt=false;
   let tradeLocked=false;
   let tradeError=null;
   function clearTradeError(){
     if(!tradeError)return;
     tradeError.remove();
     tradeError=null;
   }
   let holdTimer=0;
   let penaltyTimer=0;
   function clearPenalty(){
     if(!penaltyTimer)return;
     clearTimeout(penaltyTimer);
     penaltyTimer=0;
     screen.querySelector('.shopPenalty')?.remove();
   }
   function showPenalty(outcome){
     const amount=outcome.penalty;
     if(!amount)return;
     const currency=outcome.penaltyKey===inputKey?cfg.input:cfg.output;
     const overlay=block(screen,'shopPenalty','');
     overlay.dataset.currency=currency.key;
     overlay.setAttribute('role','status');
     const label=block(overlay,'penaltyAmount','−'+amount);
     label.style.setProperty('--digits',String(amount).length);
     overlay.insertAdjacentHTML('beforeend',currency.icon(currency.invAria));
     return new Promise(resolve=>{
       penaltyTimer=setTimeout(()=>{
         clearPenalty();
         resolve();
       },UiConfig.shop.penaltyMs);
     });
   }
   const reelTimers=[];
   function clearTradeTimers(){
     clearTimeout(holdTimer);
     holdTimer=0;
     while(reelTimers.length)clearTimeout(reelTimers.pop());
   }

   // Real inventory readout shown ONLY in pirate-map mode (kept visually distinct from the offer bar).
   const invBar=realMode?document.createElement('div'):null;
   let invOutput,invInput
   if(realMode){
     invBar.className='fishShopInventory'
     invBar.setAttribute('aria-label',cfg.inventoryAria)
     invBar.dataset.animState='idle'
     const label=document.createElement('span')
     label.className='invLabel'
     label.textContent='คลัง'
     invOutput=amountView('output',true)
     invInput=amountView('input',true)
     invBar.append(label,...coinFirst(invOutput.wrap,invInput.wrap))
   }

   function sync(currency){
     const el=currency===inputKey?input.value:output.value
     const next=String(totals[currency])
     if(el.textContent!==next)el.textContent=next
   }
   function applyTilt(tilt,tiltRole){
     if(tilt)balance.dataset.tilt=tilt;
     else delete balance.dataset.tilt;
     if(tiltRole)balance.dataset.tiltRole=tiltRole;
     else delete balance.dataset.tiltRole;
   }
   function clearTilt(){
     if(!balance.hasAttribute('data-tilt'))return;
     delete balance.dataset.tilt;
     delete balance.dataset.tiltRole;
   }
   function recordOutcome(outcome){
     screen.dataset.dealResult=outcome.ok?outcome.tilt:outcome.reason;
     screen.dataset.netReward=String(outcome.netReward);
     screen.dataset.debitedInput=String(outcome.debited);
     screen.dataset.adjustedInput=String(outcome.adjustedInput);
     if(cfg.datasetKeys){
       screen.dataset[cfg.datasetKeys.net]=String(outcome.netReward);
       screen.dataset[cfg.datasetKeys.debited]=String(outcome.debited);
       screen.dataset[cfg.datasetKeys.adjusted]=String(outcome.adjustedInput);
     }
   }

   dealBtn.onclick=()=>{
     if(tradeLocked)return;
     clearTimeout(dealPulse);
     dealBtn.classList.remove('dealt');
     void dealBtn.offsetWidth;
     dealBtn.classList.add('dealt');
     dealPulse=setTimeout(()=>dealBtn.classList.remove('dealt'),UiConfig.shop.pulseMs);
     if(dealt)return;

     const stock=realMode?CurrencyManager.get(inputKey):Infinity;
     const outcome=evaluateTrade({
       offered:totals[inputKey],
       requested:totals[outputKey],
       rate,
       stock,
       realMode,
       inputKey,
       outputKey
     });

     if(realMode&&!outcome.ok){
       playSound(s=>s.answer?.(false,true));
       if(outcome.reason==='rejected-stock'&&inputKey==='coin'){
         const message=tradeError??=block(screen,'tradeError','');
         message.setAttribute('role','alert');
         message.textContent='เหรียญไม่พอจ่ายค่าปรับ 1 เหรียญ กรุณาปรับจำนวนขนมปัง';
       }
       if(outcome.tilt)applyTilt(outcome.tilt,outcome.tiltRole);
       recordOutcome(outcome);
       return;
     }

     if(realMode){
       const beforeOut=CurrencyManager.get(outputKey);
       const beforeIn=stock;
       if(!CurrencyManager.trade(inputKey,outputKey,outcome)){
         playSound(s=>s.answer?.(false,true));
         const message=tradeError??=block(screen,'tradeError','');
         message.setAttribute('role','alert');
         message.textContent='บันทึกไม่ได้ ยอดยังเท่าเดิม กรุณาลองอีกครั้ง';
         return;
       }
       clearTradeError();
       playSound(s=>outcome.penalty?s.shopPenalty?.():s.coin?.());
       const afterIn=CurrencyManager.get(inputKey);
       const afterOut=CurrencyManager.get(outputKey);
       tradeLocked=true;
       screen.dataset.dealLocked='true';
       screen.dataset.stockLeft=String(afterIn);
       const penaltyDone=showResult(outcome);

       invBar.dataset.animState='spinning';
       const outDone=animateReel(invOutput.value,beforeOut,afterOut,'up',reelTimers);
       const inDone=animateReel(invInput.value,beforeIn,afterIn,'down',reelTimers);
       Promise.all([outDone,inDone,penaltyDone]).then(()=>{
         if(token!==visitToken||!screen.open)return;
         invBar.dataset.animState='holding';
         screen.dataset.holdStartedAt=String(Date.now());
         holdTimer=setTimeout(()=>{
           holdTimer=0;
           if(token!==visitToken||!screen.open)return;
           invBar.dataset.animState='done';
           screen.close();
         },HOLD_MS);
       });
       return;
     }

     playSound(s=>outcome.penalty?s.shopPenalty?.():s.coin?.());
     showResult(outcome);
   };

   function showResult(outcome){
     dealt=true;
     applyTilt(outcome.tilt,outcome.tiltRole);
     recordOutcome(outcome);
     const goodsKey=inputKey==='coin'?outputKey:inputKey;
     totals[goodsKey]=inputKey==='coin'?outcome.netReward:outcome.required;
     sync(goodsKey);
     return showPenalty(outcome);
   };

   totalsBar.append(...coinFirst(output.wrap,input.wrap),dealBtn);
   topBar.append(totalsBar);
   if(invBar)topBar.append(invBar);
   menuBack(()=>screen.close(),topBar);

   const board=document.createElement('div');
   board.className='fishShopBoard';
   board.innerHTML=cfg.chalkboardSvg(rate);

   const stage=document.createElement('div');
   stage.className='fishShopStage';
   const balance=document.createElement('div');
   balance.className='fishShopBalance';
   balance.innerHTML=cfg.balanceSvg();
   stage.append(balance);

   const controls=document.createElement('div');
   controls.className='fishShopControls';
   for(const item of cfg.controls){
     const card=document.createElement('div');
     card.className='shopControl';
     card.dataset.shopControl=item.id;
     card.dataset.controlSlot=item.slot;
     const art=document.createElement('div');
     art.className='shopControlArt';
     art.innerHTML=item.art;
     const btns=document.createElement('div');
     btns.className='shopControlBtns';
     function adjust(delta){
       if(tradeLocked)return
       const key=item.currency
       const limit=realMode&&key===inputKey?CurrencyManager.get(key):Number.MAX_SAFE_INTEGER
       const next=Math.max(0,Math.min(limit,totals[key]+delta))
       if(next===totals[key])return
       totals[key]=next
       clearPenalty()
       dealt=false
       clearTilt()
       clearTradeError()
       sync(key)
     }
     btns.append(
       stepButton('minus','Decrease '+item.label,()=>adjust(-item.step)),
       stepButton('plus','Increase '+item.label,()=>adjust(item.step))
     )
     card.append(art,btns);
     controls.append(card);
   }
   screen.append(scene,board,topBar,stage,controls);

   // Anchor chalkboard to the upper-right stall interior below the awning/roof in the rendered backdrop.
   function positionBoard(){
     if(!screen.open)return;
     const vw=screen.clientWidth||window.innerWidth;
     const vh=screen.clientHeight||window.innerHeight;
     const natW=backdrop.naturalWidth||1344;
     const natH=backdrop.naturalHeight||756;
     const scale=Math.max(vw/natW,vh/natH);
     const imgW=natW*scale;
     const imgH=natH*scale;
     const posX=vw<=680?.6:.5;
     const posY=.36;
     const imgX=(vw-imgW)*posX;
     const imgY=(vh-imgH)*posY;
     const awningBottom=imgY+imgH*(cfg.boardAnchor?.awningBottom??.212);
     const counterTop=imgY+imgH*(cfg.boardAnchor?.counterTop??.525);
     const topBottom=totalsBar.getBoundingClientRect().bottom;
     const balTop=balance.getBoundingClientRect().top;
     const margin=8;
     const maxTop=Math.min(counterTop,balTop)-8;
     const top=Math.max(awningBottom+6,topBottom+8);
     const availH=Math.max(72,maxTop-top);
     const idealLeft=imgX+imgW*(cfg.boardAnchor?.left??.575);
     const idealRight=Math.min(vw-margin,imgX+imgW*(cfg.boardAnchor?.right??.785));
     const maxW=vw<=680?Math.min(idealRight-idealLeft,vw*.48,225):Math.min(idealRight-idealLeft,310);
     const boardW=Math.max(148,Math.min(maxW,availH*(340/156)));
     const left=Math.max(margin,Math.min(idealLeft,vw-margin-boardW));
     board.style.width=Math.round(boardW)+'px';
     board.style.left=Math.round(left)+'px';
     board.style.top=Math.round(top)+'px';
   }
   const onResize=()=>positionBoard();
   window.addEventListener('resize',onResize);

   let scheduled=false;
   function scheduleGreeting(){
     if(scheduled||token!==visitToken||!screen.open)return;
     scheduled=true;
     speechTimer=setTimeout(()=>{
       speechTimer=0;
       if(token!==visitToken||!screen.open)return;
       if(typeof speak==='function')speak(greetingLine);
     },UiConfig.shop.speechMs);
   }
   function start(){
     positionBoard();
     if(backdrop.complete){
       scheduleGreeting();
     }else{
       backdrop.addEventListener('load',()=>{positionBoard();scheduleGreeting();},{once:true});
       backdrop.addEventListener('error',()=>{positionBoard();scheduleGreeting();},{once:true});
     }
   }
   return {
     start,
     cleanup(){
       clearPenalty();
       clearTimeout(dealPulse);
       clearTradeTimers();
       window.removeEventListener('resize',onResize);
       if(token===visitToken)cancelSpeech();
     }
   };
 }
 return {stepButton,openDirectionGate,buildTradeShop}
})();
