const ShopUI=(()=>{
 const {createDirectionQuestion,sampleRate,evaluateTrade}=ShopEngine;
 const {directionCueSvg,dealIconSvg}=ShopArt;
 const WRONG_TURN_LINE='กัปตันครับ เพราะเราเลี้ยวผิดทาง เราเสียเสบียง 1 ลัง';
 const REEL_MS=720;
 const HOLD_MS=1000;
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
   const dur=reduced?120:REEL_MS;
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
     const colDur=Math.max(reduced?100:480,dur-c.delay);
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
       if(typeof speak==='function')speak(q.question);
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
   for(const [label,delta] of q.choices){
     const b=document.createElement('button');
     b.type='button';
     b.className='imageChoice';
     b.dataset.delta=String(delta);
     b.innerHTML=directionCueSvg(delta)+`<span class="gateChoiceLabel">${label}</span>`;
     b.onclick=()=>{
       if(answered||b.disabled)return;
       if(delta===q.expectedDelta){
         answered=true;
         dlg.close();
         if(typeof onCorrect==='function')onCorrect();
         return;
       }
       wrongCount++;
       dlg.dataset.wrongCount=String(wrongCount);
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
   if(typeof speak==='function')speak(q.question);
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

   // Shared top frame ordered left to right: output total -> input total -> Deal handshake button.
   const totalsBar=document.createElement('div');
   totalsBar.className='fishShopTotals';
   totalsBar.setAttribute('aria-label',`${cfg.output.totalAria}, ${cfg.input.totalAria}, and Deal`);

   const outputTotalEl=document.createElement('span');
   outputTotalEl.className='shopTotalValue';
   outputTotalEl.dataset.total=outputKey;
   outputTotalEl.textContent='0';

   const inputTotalEl=document.createElement('span');
   inputTotalEl.className='shopTotalValue';
   inputTotalEl.dataset.total=inputKey;
   inputTotalEl.textContent='0';

   const outputWrap=document.createElement('div');
   outputWrap.className='shopTotal';
   outputWrap.dataset.currency=outputKey;
   outputWrap.dataset.role='output';
   outputWrap.innerHTML=cfg.output.icon(cfg.output.totalAria);
   outputWrap.append(outputTotalEl);

   const inputWrap=document.createElement('div');
   inputWrap.className='shopTotal';
   inputWrap.dataset.currency=inputKey;
   inputWrap.dataset.role='input';
   inputWrap.innerHTML=cfg.input.icon(cfg.input.totalAria);
   inputWrap.append(inputTotalEl);

   const dealBtn=document.createElement('button');
   dealBtn.type='button';
   dealBtn.className='fishShopDeal';
   dealBtn.setAttribute('aria-label','Deal');
   dealBtn.innerHTML=dealIconSvg();

   let dealPulse=0;
   let dealt=false;
   let tradeSettled=false;
   let tradeLocked=false;
   let holdTimer=0;
   const reelTimers=[];
   function clearTradeTimers(){
     clearTimeout(holdTimer);
     holdTimer=0;
     while(reelTimers.length)clearTimeout(reelTimers.pop());
   }

   // Real inventory readout shown ONLY in pirate-map mode (kept visually distinct from the offer bar).
   const invBar=realMode?document.createElement('div'):null;
   const invOutputVal=realMode?document.createElement('span'):null;
   const invInputVal=realMode?document.createElement('span'):null;
   if(realMode){
     invBar.className='fishShopInventory';
     invBar.setAttribute('aria-label',cfg.inventoryAria);
     invBar.dataset.animState='idle';
     const invLabel=document.createElement('span');
     invLabel.className='invLabel';
     invLabel.textContent='คลัง';

     const invOutput=document.createElement('div');
     invOutput.className='invItem';
     invOutput.dataset.inv=outputKey;
     invOutput.dataset.role='output';
     invOutput.innerHTML=cfg.output.icon(cfg.output.invAria);
     invOutputVal.className='reelWindow';
     invOutputVal.dataset.invValue=outputKey;
     setReelStatic(invOutputVal,CurrencyManager.get(outputKey));
     invOutput.append(invOutputVal);

     const invInput=document.createElement('div');
     invInput.className='invItem';
     invInput.dataset.inv=inputKey;
     invInput.dataset.role='input';
     invInput.innerHTML=cfg.input.icon(cfg.input.invAria);
     invInputVal.className='reelWindow';
     invInputVal.dataset.invValue=inputKey;
     setReelStatic(invInputVal,CurrencyManager.get(inputKey));
     invInput.append(invInputVal);

     invBar.append(invLabel,invOutput,invInput);
   }

   function sync(currency){
     if(!currency||currency===inputKey){
       const next=String(totals[inputKey]);
       if(inputTotalEl.textContent!==next)inputTotalEl.textContent=next;
     }
     if(!currency||currency===outputKey){
       const next=String(totals[outputKey]);
       if(outputTotalEl.textContent!==next)outputTotalEl.textContent=next;
     }
   }
   function applyTilt(tilt,tiltRole){
     if(tilt)balance.dataset.tilt=tilt;
     else delete balance.dataset.tilt;
     if(tiltRole)balance.dataset.tiltRole=tiltRole;
     else delete balance.dataset.tiltRole;
   }
   function clearTilt(){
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
     dealPulse=setTimeout(()=>dealBtn.classList.remove('dealt'),260);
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
       if(outcome.tilt)applyTilt(outcome.tilt,outcome.tiltRole);
       recordOutcome(outcome);
       return;
     }

     if(realMode){
       const beforeOut=CurrencyManager.get(outputKey);
       const beforeIn=stock;
       if(!CurrencyManager.trade(inputKey,outputKey,outcome)){
         const message=screen.querySelector('.tradeError')||block(screen,'tradeError','');
         message.setAttribute('role','alert');
         message.textContent='บันทึกไม่ได้ ยอดยังเท่าเดิม กรุณาลองอีกครั้ง';
         return;
       }
       screen.querySelector('.tradeError')?.remove();
       const afterIn=CurrencyManager.get(inputKey);
       const afterOut=CurrencyManager.get(outputKey);
       dealt=true;
       tradeSettled=true;
       tradeLocked=true;
       screen.dataset.dealLocked='true';

       applyTilt(outcome.tilt,outcome.tiltRole);
       recordOutcome(outcome);
       screen.dataset.stockLeft=String(afterIn);
       totals[inputKey]=outcome.adjustedInput;
       sync(inputKey);

       invBar.dataset.animState='spinning';
       const outDone=animateReel(invOutputVal,beforeOut,afterOut,'up',reelTimers);
       const inDone=animateReel(invInputVal,beforeIn,afterIn,'down',reelTimers);
       Promise.all([outDone,inDone]).then(()=>{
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

     dealt=true;
     applyTilt(outcome.tilt,outcome.tiltRole);
     recordOutcome(outcome);
     totals[inputKey]=outcome.adjustedInput;
     sync(inputKey);
   };

   totalsBar.append(outputWrap,inputWrap,dealBtn);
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
     btns.append(
       stepButton('minus','Decrease '+item.label,()=>{
         if(tradeLocked)return;
         if(realMode&&tradeSettled){
           totals[inputKey]=0;totals[outputKey]=0;tradeSettled=false;dealt=false;
           clearTilt();
           sync();
           return;
         }
         const next=Math.max(0,totals[item.currency]-item.step);
         if(next!==totals[item.currency]){
           totals[item.currency]=next;
           dealt=false;
           clearTilt();
           sync(item.currency);
         }
       }),
       stepButton('plus','Increase '+item.label,()=>{
         if(tradeLocked)return;
         if(realMode&&tradeSettled){
           totals[inputKey]=0;totals[outputKey]=0;tradeSettled=false;dealt=false;
           clearTilt();
           sync();
         }
         const rawNext=totals[item.currency]+item.step;
         const next=realMode&&item.currency===inputKey
           ?Math.min(CurrencyManager.get(inputKey),rawNext)
           :rawNext;
         if(next!==totals[item.currency]){
           totals[item.currency]=next;
           dealt=false;
           clearTilt();
           sync(item.currency);
         }
       })
     );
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
     },1000);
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
       clearTimeout(dealPulse);
       clearTradeTimers();
       window.removeEventListener('resize',onResize);
       if(token===visitToken)cancelSpeech();
     }
   };
 }
 return {stepButton,openDirectionGate,buildTradeShop}
})();
