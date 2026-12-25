// Shared configurable engine for pirate-map and Advanced trade shops (Fish Shop, Food Shop).
const ShopEngine=(()=>{
 const CARDINALS=['เหนือ','ออก','ใต้','ตก'];
 const DIRECTION_CHOICES=[
   ['ตรงไปข้างหน้า',0],
   ['หันเรือไปด้านหลัง',2],
   ['หันเรือไปด้านซ้าย',3],
   ['หันเรือไปด้านขวา',1]
 ];
 const WRONG_TURN_LINE='กัปตันครับ เพราะเราเลี้ยวผิดทาง เราเสียเสบียง 1 ลัง';
 const REEL_MS=720;
 const HOLD_MS=1000;
 let speechTimer=0;
 let visitToken=0;

 function toNonNegInt(val){
   return Number.isFinite(val)?Math.max(0,Math.floor(val)):0;
 }
 function isAdvancedMode(){
   return typeof Advanced!=='undefined'&&Advanced.active;
 }
 function syncMapHud(){
   if(typeof state!=='object'||!state)return;
   const coinEl=document.getElementById('coinCount');
   const fishEl=document.getElementById('fishCount');
   const foodEl=document.getElementById('foodCount');
   if(coinEl)coinEl.textContent=String(state.coins??0);
   if(fishEl)fishEl.textContent=String(state.crew?.fish??0);
   if(foodEl)foodEl.textContent=String(state.crew?.food??0);
 }
 function sampleRate(minVal,maxVal){
   const min=Math.ceil(minVal);
   const max=Math.floor(maxVal);
   return min+GameRandom.integer(max-min+1);
 }
 function computeRelativeTurn(idxX,idxY){
   return (idxY-idxX+4)%4;
 }
 function createDirectionQuestion(destination,idxX,idxY){
   const x=Number.isInteger(idxX)&&idxX>=0&&idxX<4?idxX:GameRandom.integer(4);
   const y=Number.isInteger(idxY)&&idxY>=0&&idxY<4?idxY:GameRandom.integer(4);
   const dirX=CARDINALS[x];
   const dirY=CARDINALS[y];
   const expectedDelta=computeRelativeTurn(x,y);
   const question=`กัปตันครับ ตอนนี้หัวเรือแล่นไปทางทิศ ${dirX} ถ้า${destination}อยู่ทางทิศ ${dirY} เราต้องเลี้ยวไปทางไหนครับ`;
   return {idxX:x,idxY:y,dirX,dirY,expectedDelta,question,choices:DIRECTION_CHOICES};
 }
 function cancelSpeech(){
   visitToken++;
   clearTimeout(speechTimer);
   speechTimer=0;
   if(typeof hush==='function')hush();
 }
 function evaluateTrade({offered,requested,rate,stock,realMode,inputKey,outputKey}){
   const cOut=toNonNegInt(requested);
   const cIn=toNonNegInt(offered);
   const r=Math.max(1,toNonNegInt(rate));
   const required=cOut*r;
   const inputHeavy=`${inputKey}-heavy`;
   const outputHeavy=`${outputKey}-heavy`;
   const tiltRole=cIn===required?'balanced':cIn>required?'input-heavy':'output-heavy';
   const tilt=tiltRole==='balanced'?'balanced':tiltRole==='input-heavy'?inputHeavy:outputHeavy;
   const netReward=cIn<required?Math.max(0,cOut-1):cOut;

   if(realMode){
     const safeStock=toNonNegInt(stock);
     if(cOut<=0||cIn<=0||cIn>safeStock){
       const reason=cOut===0&&cIn>0
         ?`rejected-zero-${outputKey}`
         :cIn===0
         ?`rejected-zero-${inputKey}`
         :'rejected-stock';
       const rejRole=cIn>0&&cOut===0?'input-heavy':cOut>0&&cIn===0?'output-heavy':'';
       const rejTilt=rejRole==='input-heavy'?inputHeavy:rejRole==='output-heavy'?outputHeavy:'';
       return {
         ok:false,reason,tilt:rejTilt,tiltRole:rejRole,
         offered:cIn,requested:cOut,required,netReward:0,debited:0,adjustedInput:required
       };
     }
     // Prevent free output rewards when offered currency is far below the penalty-adjusted threshold.
     if(cIn<(cOut-1)*r){
       return {
         ok:false,reason:'rejected-insufficient',tilt:outputHeavy,tiltRole:'output-heavy',
         offered:cIn,requested:cOut,required,netReward:0,debited:0,adjustedInput:required
       };
     }
   }

   return {
     ok:true,tilt,tiltRole,offered:cIn,requested:cOut,required,
     netReward,debited:cIn,adjustedInput:required
   };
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
 function directionCueSvg(delta){
   const arrow={
     0:`<path class="cueArrowBg" d="M34 46V12"/><path class="cueArrowFg" d="M34 46V12"/><path class="cueArrowHead" d="M26 19L34 8L42 19Z"/>`,
     1:`<path class="cueArrowBg" d="M24 46V31Q24 19 36 19H50"/><path class="cueArrowFg" d="M24 46V31Q24 19 36 19H50"/><path class="cueArrowHead" d="M46 11L58 19L46 27Z"/>`,
     2:`<path class="cueArrowBg" d="M23 44V20A11 11 0 0 1 45 20V38"/><path class="cueArrowFg" d="M23 44V20A11 11 0 0 1 45 20V38"/><path class="cueArrowHead" d="M37 35L45 47L53 35Z"/>`,
     3:`<path class="cueArrowBg" d="M44 46V31Q44 19 32 19H18"/><path class="cueArrowFg" d="M44 46V31Q44 19 32 19H18"/><path class="cueArrowHead" d="M22 11L10 19L22 27Z"/>`
   }[delta]||'';
   const shipX={0:34,1:24,2:23,3:44}[delta]??34;
   const shipY={0:37,1:36,2:35,3:36}[delta]??36;
   return `<svg class="gateChoiceCue" data-cue-delta="${delta}" viewBox="0 0 68 56" aria-hidden="true">`+
     `<ellipse cx="34" cy="30" rx="29" ry="22" fill="#d9f0ee" opacity=".68"/>`+
     arrow+
     `<g transform="translate(${shipX} ${shipY})">`+
       `<path d="M0 -13L8 -1V10L4 12H-4L-8 -1Z" fill="#8b5526" stroke="#4f2d11" stroke-width="1.8" stroke-linejoin="round"/>`+
       `<path d="M0 -9L5 -1V7H-5V-1Z" fill="#c78a4e"/>`+
       `<path d="M-7 1Q0 -5 7 1" fill="#fffaf0" stroke="#c8b08a" stroke-width="1.3"/>`+
       `<circle cx="0" cy="1" r="1.6" fill="#4f2d11"/>`+
     `</g></svg>`;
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
       keepSpeech=true;
       state.crew=state.crew||{fish:0,food:0};
       const curFood=Number.isFinite(state.crew.food)?state.crew.food:0;
       if(curFood>0)state.crew.food=Math.max(0,curFood-1);
       syncMapHud();
       if(typeof save==='function')save();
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
 function buildTradeShop(screen,cfg,mode,ui){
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
   if(realMode)screen.dataset.stockLeft=String(toNonNegInt(cfg.input.read()));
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
   dealBtn.innerHTML=ui.dealIconSvg();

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
     setReelStatic(invOutputVal,toNonNegInt(cfg.output.read()));
     invOutput.append(invOutputVal);

     const invInput=document.createElement('div');
     invInput.className='invItem';
     invInput.dataset.inv=inputKey;
     invInput.dataset.role='input';
     invInput.innerHTML=cfg.input.icon(cfg.input.invAria);
     invInputVal.className='reelWindow';
     invInputVal.dataset.invValue=inputKey;
     setReelStatic(invInputVal,toNonNegInt(cfg.input.read()));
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

     const stock=realMode?toNonNegInt(cfg.input.read()):Infinity;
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
       const beforeOut=toNonNegInt(cfg.output.read());
       const beforeIn=stock;
       const afterIn=Math.max(0,beforeIn-outcome.debited);
       const afterOut=beforeOut+outcome.netReward;

       dealt=true;
       tradeSettled=true;
       tradeLocked=true;
       screen.dataset.dealLocked='true';
       cfg.input.write(afterIn);
       cfg.output.write(afterOut);
       syncMapHud();
       if(typeof save==='function')save();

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
       ui.stepButton('minus','Decrease '+item.label,()=>{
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
       ui.stepButton('plus','Increase '+item.label,()=>{
         if(tradeLocked)return;
         if(realMode&&tradeSettled){
           totals[inputKey]=0;totals[outputKey]=0;tradeSettled=false;dealt=false;
           clearTilt();
           sync();
         }
         const rawNext=totals[item.currency]+item.step;
         const next=realMode&&item.currency===inputKey
           ?Math.min(toNonNegInt(cfg.input.read()),rawNext)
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

 return {
   CARDINALS,
   DIRECTION_CHOICES,
   WRONG_TURN_LINE,
   REEL_MS,
   HOLD_MS,
   toNonNegInt,
   isAdvancedMode,
   syncMapHud,
   sampleRate,
   computeRelativeTurn,
   createDirectionQuestion,
   evaluateTrade,
   openDirectionGate,
   buildTradeShop,
   cancelSpeech
 };
})();
