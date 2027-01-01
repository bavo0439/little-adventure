let currentSpeech=null,pendingSpeakTimer=0
function speechSound(){
 try{if(typeof window!=='undefined'&&window.frameElement?.raidSound)return window.frameElement.raidSound}catch{}
 return typeof GameSound!=='undefined'?GameSound:null
}
function syncDucking(active){
 try{speechSound()?.setDucking?.(active)}catch{}
}
function isSpeaking(){return currentSpeech!==null}
function cancelPendingSpeech(){
 if(pendingSpeakTimer){clearTimeout(pendingSpeakTimer);pendingSpeakTimer=0}
}
function speakAfter(delayMs,fn){
 hush()
 if(!(delayMs>0))return fn?.()
 pendingSpeakTimer=setTimeout(()=>{pendingSpeakTimer=0;fn?.()},delayMs)
}
function hush(){
 cancelPendingSpeech()
 const previous=currentSpeech
 // Detach first: cancel() may synchronously fire error/end for the old voice.
 currentSpeech=null
 syncDucking(false)
 previous?.clear()
 try{window.speechSynthesis?.cancel()}catch{}
 previous?.done?.(false)
}
function speak(q,opts=[],fairy=null,done=null,style=null,duckMode='general'){
 const choices=Array.isArray(opts)?opts:[];
 const lines=[q,...choices.flatMap((v,i)=>[SpeechConfig.choiceLabels[i],v])];
 speakLines(lines,SpeechConfig.firstPauseMs,fairy,done,0,0,style,duckMode,choices.length>0)
}
function hybridSpeechPlan(line){
 const text=String(line??'')
 for(const pattern of SpeechConfig.hybridPatterns){
   const match=pattern.exec(text)
   if(!match)continue
   const clips=[],joiners=[]
   for(let i=1;i<match.length;i+=2){
     if(match[i]===undefined)continue
     if(clips.length)joiners.push(match[i-1])
     clips.push(match[i])
   }
   return {clips,joiners}
 }
 return null
}
function speakLines(lines,firstPause,fairy=null,done=null,promptEnd=0,phrasePause=0,style=null,duckMode='general',hasChoices=false){
 hush()
 // Keep line and choice timing tied to the original line indices.
 const android=/Android/i.test(window.navigator?.userAgent||'')
 const nav=window.navigator
 const ipad=/iPad/i.test(nav?.userAgent||'')||
   (nav?.platform==='MacIntel'&&nav.maxTouchPoints>1)
 const ios=ipad||/iPhone|iPod/i.test(nav?.userAgent||'')
 // Chest controls, chase directions and fishing exit all wait on done.
 const ipadNarration=ipad&&typeof done==='function'
 const minChoicePause=SpeechConfig.choicePauseMinMs||0
 const questionPause=hasChoices?Math.max(minChoicePause,firstPause):firstPause
 const choicePause=Math.max(minChoicePause,SpeechConfig.choiceMs)
 // iPad may play speech without delivering start/end. Keep general narration
 // merged, but split question and choices so each boundary waits in real time.
 const queue=[]
 if(ipad){
   // Keep the iPad fallback merged to avoid waiting for missing end events.
   lines=lines.map(line=>{
     const plan=hybridSpeechPlan(line)
     return plan?.clips.length===1?plan.clips[0]:line
   })
   if(hasChoices){
     const promptText=lines.slice(0,promptEnd+1).map(line=>line==null?'':String(line).trim()).filter(Boolean).join(', ')
     if(promptText)queue.push({text:promptText,delay:questionPause,line:0})
     for(let i=promptEnd+1;i<lines.length;i+=2){
       const text=lines.slice(i,i+2).map(line=>line==null?'':String(line).trim()).filter(Boolean).join(', ')
       if(text)queue.push({text,delay:choicePause,line:queue.length,choice:true})
     }
     if(queue.length)queue.at(-1).delay=0
   }else{
     const text=lines.map(line=>line==null?'':String(line).trim()).filter(Boolean).join(', ')
     if(text)queue.push({text,delay:0,line:0})
   }
 }else lines.forEach((line,i)=>{
   const plan=hybridSpeechPlan(line)
   // Split only the separators in a plan. Spaces inside a clip stay with its voice.
   const splitPauses=text=>text.split(/(,| {1,2})/)
   const parts=plan
     ?plan.clips.flatMap((clip,j)=>j?[...splitPauses(plan.joiners[j-1]).filter(s=>s!=='...'),clip]:[clip])
     :splitPauses(String(line??''))
   for(const part of parts){
     if(Object.hasOwn(speechPauseMs,part)){
       if(queue.length)queue.at(-1).delay+=speechPauseMs[part]
     }else if(part.trim())queue.push({text:part.trim(),delay:0,line:i})
   }
   if(queue.length)queue.at(-1).delay+=i<promptEnd?phrasePause:i===promptEnd?questionPause:(i-promptEnd)%2?SpeechConfig.labelMs:choicePause
 })
 let timer=0,utterance,s,useSystemVoice=false,allConfirmed=true
 function clear(){
   clearTimeout(timer)
   timer=0
   utterance=null
   fairy?.classList.remove('speaking')
 }
 const run={clear,done}
 currentSpeech=run
 syncDucking(duckMode==='question'?'question':'general')
 function finish(completed=true){
   if(currentSpeech!==run)return
   currentSpeech=null
   syncDucking(false)
   clear()
   done?.(completed)
 }
 function next(i,mode='normal'){
   if(currentSpeech!==run)return
   if(i>=queue.length)return finish(allConfirmed)
   try{
     let endIndex=i,speakText=queue[i].text
     if(ios&&mode==='merged'){
       while(endIndex+1<queue.length&&queue[endIndex+1].line===queue[i].line)endIndex++
       speakText=queue.slice(i,endIndex+1).map(item=>item.text).join(' ')
     }
     const isIpadChoice=ipad&&!!queue[i].choice
     const u=new SpeechSynthesisUtterance(speakText)
     utterance=u
     const live=()=>currentSpeech===run&&utterance===u
     u.lang=SpeechConfig.language;u.rate=SpeechConfig.rate
     // On Android/iOS retry, a failed voice can be bypassed by requesting Thai by language.
     let voices=[]
     if(!useSystemVoice){
       try{voices=s.getVoices().filter(v=>/^th/i.test(v.lang))}
       catch(err){if(!android&&!ios)throw err;useSystemVoice=true}
     }
     const local=voices.filter(v=>v.localService)
     const thai=local.length?local:voices
     const th=(fairy&&thai.find(v=>/Premwadee|Achara|Kanya|female/i.test(v.name)))||thai[0]
     if(th){
       try{u.voice=th}catch(err){if(!android&&!ios)throw err;useSystemVoice=true}
     }
     if(fairy)u.pitch=SpeechConfig.fairyPitch
     if(style==='excited'){u.pitch=SpeechConfig.excitedPitch;u.rate=SpeechConfig.excitedRate}
     let started=false,ticks=0,idle=0
     // WebKit sets speaking when it hands off an utterance, before audible start.
     let reported=false,lastBoundary=-1
     const timeoutTicks=length=>(ipadNarration||(ipad&&hasChoices))
       ?Math.max(isIpadChoice?SpeechConfig.ipadChoiceMinTicks:SpeechConfig.startTicks,Math.ceil(length*SpeechConfig.ipadNarrationTicksPerCharacter))
       :Math.max(SpeechConfig.minTicks,SpeechConfig.startTicks+Math.ceil(length*SpeechConfig.ticksPerCharacter))
     let limit=timeoutTicks(u.text.length)
     function advanceSegment(confirmed=true){
       if(!live())return
       if(!confirmed)allConfirmed=false
       clear()
       if(endIndex+1>=queue.length)return finish(allConfirmed)
       timer=setTimeout(()=>{timer=0;next(endIndex+1,'normal')},queue[endIndex].delay)
     }
     if(ios)u.onboundary=e=>{
       if(!live()||!(e.charIndex>lastBoundary)||e.charIndex>u.text.length)return
       lastBoundary=e.charIndex
       // Budget time only for the unread suffix of the active iPad utterance.
       if(ipad)limit=timeoutTicks(u.text.length-lastBoundary)
       started=true
       ticks=idle=0
     }
     u.onstart=()=>{
       if(!live())return
       if(ios&&!started)ticks=0
       started=true
       fairy?.classList.add('speaking')
     }
     function retrySegment(){
       if(!live())return
       // Never restart an iPad reading after evidence of playback.
       if(ipad&&(started||reported))return hush()
       if(!ios){
         if(mode!=='normal'||(!android&&!i)||started)return hush()
         if(android)useSystemVoice=true
         clear()
         try{s.cancel()}catch{return hush()}
         timer=setTimeout(()=>{timer=0;next(i,'retry')},SpeechConfig.checkMs)
         return
       }
       // On iOS/iPadOS: retry with system Thai voice, then merge remaining unread parts of the same line, else hush(false).
       useSystemVoice=true
       if(mode==='normal'){
         clear()
         try{s.cancel()}catch{return hush()}
         timer=setTimeout(()=>{timer=0;next(i,'retry')},SpeechConfig.checkMs)
         return
       }
       if(mode==='retry'&&i+1<queue.length&&queue[i+1].line===queue[i].line){
         clear()
         try{s.cancel()}catch{return hush()}
         timer=setTimeout(()=>{timer=0;next(i,'merged')},SpeechConfig.checkMs)
         return
       }
       return hush()
     }
     u.onerror=e=>{
       if(!live())return
       if(ios&&e?.error==='interrupted')return retrySegment()
       if((android||ios)&&['voice-unavailable','language-unavailable','synthesis-unavailable'].includes(e?.error))return retrySegment()
       if(e?.error==='synthesis-failed'||e?.error==='audio-busy')return retrySegment()
       hush()
     }
     u.onend=()=>advanceSegment(true)
     // Watch every segment, including narration without a completion callback.
     // Count active ticks so a suspended tab
     // does not time out a long story immediately when it becomes visible.
     function check(){
       if(!live())return
       try{
         ticks++
         if(s.paused)s.resume()
         if(s.speaking){reported=true;if(!ios)started=true}
         // Only one utterance is handed to iPad at a time. Ignore stale pending
         // after observing playback, and still require consecutive idle polls.
         idle=(started||reported)&&s.speaking===false&&(!s.pending||(ipad&&(started||reported||ipadNarration)&&!s.paused))?idle+1:0
         if(idle>=3){
           if(ipad&&!started)return advanceSegment(false)
           return ios&&!started?retrySegment():u.onend()
         }
         if(!started&&!(ios&&reported)&&ticks>=SpeechConfig.startTicks&&!ipad)return retrySegment()
         // Release or advance the waiting iPad segment without cutting off audio or claiming confirmed events.
         if((ipadNarration||(ipad&&hasChoices))&&ticks>=limit)return advanceSegment(false)
         if(ticks>=limit)return ios&&!ipad?retrySegment():hush()
         timer=setTimeout(check,SpeechConfig.checkMs)
       }catch{if(live())hush()}
     }
     if(s.paused)s.resume()
     timer=setTimeout(check,SpeechConfig.checkMs)
     try{s.speak(u)}catch(err){
       if(!android&&!ios)throw err
       retrySegment()
     }
   }catch{if(currentSpeech===run)hush()}
 }
 try{
   s=window.speechSynthesis
   if(!s||!window.SpeechSynthesisUtterance)return hush()
   s.resume()
 }catch{return hush()}
 next(0)
}
