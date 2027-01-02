// Shared playback controller for mandatory visual answer reveals after losing a heart.
const RevealPlayer=(()=>{
 const locks=new WeakMap();
 function lockSet(el){
   let set=locks.get(el);
   if(!set){
     set=new Set();
     locks.set(el,set);
     el.addEventListener('click',e=>{
       if(set.size>0){
         e.preventDefault();
         e.stopImmediatePropagation();
       }
     },true);
   }
   return set
 }
 function setLock(el,key,locked){
   if(!el)return;
   const set=lockSet(el);
   if(locked)set.add(key);
   else set.delete(key);
   el.disabled=set.size>0;
   el.setAttribute('aria-disabled',String(el.disabled))
 }
 function isLocked(el){
   return !!el&&!!locks.get(el)?.size
 }
 function formatSpeed(rate){
   return 'ความเร็ว '+rate+'x'
 }
 // Positions in a normalized timeline, before applying playback speed.
 function intervals(count,end=1,start=0){
   return Array.from({length:count},(_,i)=>start+(end-start)*(i+1)/count)
 }
 function before(t){return t-Number.EPSILON}
 // Inverse of the smoothstep used by the clock hand and water experiments.
 function unease(value){return .5-Math.sin(Math.asin(1-2*value)/3)}
 function mount(board,options){
   const cfg=UiConfig.reveal;
   const durationMs=Math.max(1,Number(options?.durationMs)||1000)/cfg.playbackRate;
   const onFrame=options?.onFrame||(()=>{});
   const mandatory=!!options?.mandatory;
   const lockTargets=Array.isArray(options?.lockTargets)?options.lockTargets.filter(Boolean):[];
   const onFirstComplete=options?.onFirstComplete;
   const onStart=options?.onStart;
   const defaultSpeed=options?.defaultSpeed??cfg.defaultSpeed;
   const slowSpeed=options?.slowSpeed??cfg.slowSpeed;
   const maxFrameMs=options?.maxFrameMs??cfg.maxFrameMs;
   const startDelayMs=Math.max(0,Number(options?.startDelayMs)||0);
   let speed=defaultSpeed,progress=0,playing=false,firstPassDone=!mandatory,frame=0,lastNow=0,startTimer=0;
   const controls=block(board,'revealControls','');
   const replayBtn=button(controls,'เล่นอีกครั้ง',()=>{
     if(mandatory&&!firstPassDone)return;
     play();
   },'replayHint revealReplay');
   const speedBtn=button(controls,formatSpeed(speed),()=>toggleSpeed(),'replayHint revealSpeed');
   const ends=[...new Set((options?.stepEnds||[]).filter(t=>t>0&&t<1))].sort((a,b)=>a-b)
   ends.push(1)
   let previousBtn,nextBtn,until=1
   if(ends.length>1){
     previousBtn=button(controls,'ย้อนขั้น',()=>step(-1),'replayHint revealPrevious')
     if(typeof lineIcon==='function'&&strokes['⏮️'])previousBtn.prepend(lineIcon('⏮️'))
   }
   const pauseBtn=button(controls,'หยุด',()=>playing?stop():resume(1),'replayHint revealPause')
   if(previousBtn){
     nextBtn=button(controls,'ถัดไป',()=>step(1),'replayHint revealNext')
     if(typeof lineIcon==='function'&&strokes['⏭️'])nextBtn.prepend(lineIcon('⏭️'))
   }
   function updateControls(){
     const slow=speed===slowSpeed;
     speedBtn.textContent=formatSpeed(speed);
     speedBtn.dataset.speed=String(speed);
     speedBtn.setAttribute('aria-pressed',String(slow));
     speedBtn.setAttribute('aria-label','สลับความเร็วเฉลย '+slowSpeed+'x และ '+defaultSpeed+'x');
     replayBtn.disabled=mandatory&&!firstPassDone;
     if(previousBtn){
       previousBtn.disabled=progress===0
       nextBtn.disabled=progress===1
     }
     pauseBtn.disabled=progress===1
     pauseBtn.textContent=playing?'หยุด':'เล่นต่อ'
     board.dataset.revealState=firstPassDone?(playing?'replaying':'ready'):'mandatory';
   }
   function applyLock(locked){
     for(const target of lockTargets)setLock(target,'reveal',locked);
   }
   function clearStartTimer(){
     if(startTimer){
       clearTimeout(startTimer);
       startTimer=0;
     }
   }
   function stop(){
     clearStartTimer();
     if(frame)cancelAnimationFrame(frame);
     frame=0;
     playing=false;
     updateControls();
   }
   function finishPass(){
     frame=0;
     playing=false;
     progress=1;
     if(!firstPassDone){
       firstPassDone=true;
       applyLock(false);
       onFirstComplete?.();
     }
     updateControls();
   }
   function tick(now){
     if(!board.isConnected||board.closest('dialog:not([open])')){
       frame=0;playing=false;return;
     }
     const dt=Math.max(0,Math.min(maxFrameMs,now-lastNow));
     lastNow=now;
     progress=Math.min(until,progress+(dt*speed)/durationMs);
     if(previousBtn?.disabled&&progress>0)previousBtn.disabled=false
     onFrame(progress);
     if(progress<until){
       frame=requestAnimationFrame(tick);
     }else if(until<1){
       stop()
     }else{
       finishPass();
     }
   }
   function step(direction){
     const next=ends.findIndex(end=>end>progress)
     if(direction>0){
       if(next>=0)resume(ends[next])
       return
     }
     const stoppedAt=ends.indexOf(progress)
     const index=Math.max(0,(stoppedAt<0?next:stoppedAt)-1)
     progress=options.stepStarts?.[index]??(index?ends[index-1]:0)
     resume(ends[index],false)
   }
   function play(){
     progress=0
     resume(1)
   }
   function resume(limit,narrate=true){
     until=limit
     clearStartTimer();
     if(frame)cancelAnimationFrame(frame);
     playing=true;
     lastNow=performance.now();
     updateControls();
     onFrame(progress);
     if(narrate&&progress===0)onStart?.();
     frame=requestAnimationFrame(tick);
   }
   function setSpeed(next){
     speed=next===slowSpeed?slowSpeed:defaultSpeed;
     updateControls();
     return speed
   }
   function toggleSpeed(){
     return setSpeed(speed===slowSpeed?defaultSpeed:slowSpeed)
   }
   if(mandatory)applyLock(true);
   updateControls();
   if(startDelayMs>0){
     onFrame(0);
     startTimer=setTimeout(()=>{
       startTimer=0;
       if(!board.isConnected||board.closest('dialog:not([open])'))return;
       play();
     },startDelayMs);
   }else{
     play();
   }
   const controller={
     play,stop,setSpeed,toggleSpeed,
     getSpeed:()=>speed,
     getProgress:()=>progress,
     isPlaying:()=>playing,
     isFirstPassDone:()=>firstPassDone,
     controls,replayBtn,speedBtn,previousBtn,pauseBtn,nextBtn
   };
   board.revealController=controller;
   return controller
 }
 return {mount,setLock,isLocked,intervals,before,unease}
})();
