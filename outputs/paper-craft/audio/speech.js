let currentSpeech=null
function hush(){
 const previous=currentSpeech
 // Detach first: cancel() may synchronously fire error/end for the old voice.
 currentSpeech=null
 previous?.clear()
 try{window.speechSynthesis?.cancel()}catch{}
 previous?.done?.(false)
}
function speak(q,opts=[],fairy=null,done=null,style=null){
 const lines=[q,...opts.flatMap((v,i)=>[['กอ','ขอ','คอ','งอ'][i],v])];
 speakLines(lines,SpeechConfig.firstPauseMs,fairy,done,0,0,style)
}
function speakLines(lines,firstPause,fairy=null,done=null,promptEnd=0,phrasePause=0,style=null){
 hush()
 // Keep line and choice timing tied to the original line indices.
 const android=/Android/i.test(window.navigator?.userAgent||'')
 const nav=window.navigator
 const ios=/iPhone|iPad|iPod/i.test(nav?.userAgent||'')||
   (nav?.platform==='MacIntel'&&nav.maxTouchPoints>1)
 const queue=[]
 lines.forEach((line,i)=>{
   for(const part of String(line).split(/(,| {1,2})/)){
     if(Object.hasOwn(speechPauseMs,part)){
       if(queue.length)queue.at(-1).delay+=speechPauseMs[part]
     }else if(part.trim())queue.push({text:part.trim(),delay:0,line:i})
   }
   if(queue.length)queue.at(-1).delay+=i<promptEnd?phrasePause:i===promptEnd?firstPause:(i-promptEnd)%2?SpeechConfig.labelMs:SpeechConfig.choiceMs
 })
 let timer,utterance,s,useSystemVoice=false
 function clear(){
   clearTimeout(timer)
   utterance=null
   fairy?.classList.remove('speaking')
 }
 const run={clear,done}
 currentSpeech=run
 function finish(){
   if(currentSpeech!==run)return
   currentSpeech=null
   clear()
   done?.(true)
 }
 function next(i,mode='normal'){
   if(currentSpeech!==run)return
   if(i>=queue.length)return finish()
   try{
     let endIndex=i,speakText=queue[i].text
     if(ios&&mode==='merged'){
       while(endIndex+1<queue.length&&queue[endIndex+1].line===queue[i].line)endIndex++
       speakText=queue.slice(i,endIndex+1).map(item=>item.text).join(' ')
     }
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
     if(ios)u.onboundary=e=>{
       if(!live()||!(e.charIndex>lastBoundary))return
       lastBoundary=e.charIndex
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
       if(!ios){
         if(mode!=='normal'||(!android&&!i)||started)return hush()
         if(android)useSystemVoice=true
         clear()
         try{s.cancel()}catch{return hush()}
         timer=setTimeout(()=>next(i,'retry'),SpeechConfig.checkMs)
         return
       }
       // On iOS/iPadOS: retry with system Thai voice, then merge remaining unread parts of the same line, else hush(false).
       useSystemVoice=true
       if(mode==='normal'){
         clear()
         try{s.cancel()}catch{return hush()}
         timer=setTimeout(()=>next(i,'retry'),SpeechConfig.checkMs)
         return
       }
       if(mode==='retry'&&i+1<queue.length&&queue[i+1].line===queue[i].line){
         clear()
         try{s.cancel()}catch{return hush()}
         timer=setTimeout(()=>next(i,'merged'),SpeechConfig.checkMs)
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
     u.onend=()=>{
       if(!live())return
       clear()
       if(endIndex+1>=queue.length)return finish()
       timer=setTimeout(()=>next(endIndex+1,'normal'),queue[endIndex].delay)
     }
     // Watch every segment, including narration without a completion callback.
     // Count active ticks so a suspended tab
     // does not time out a long story immediately when it becomes visible.
     const limit=Math.max(SpeechConfig.minTicks,SpeechConfig.startTicks+Math.ceil(u.text.length*SpeechConfig.ticksPerCharacter))
     function check(){
       if(!live())return
       try{
         ticks++
         if(s.paused)s.resume()
         if(s.speaking){reported=true;if(!ios)started=true}
         idle=(started||reported)&&s.speaking===false&&!s.pending?idle+1:0
         if(idle>=3)return ios&&!started?retrySegment():u.onend()
         if(!started&&!(ios&&reported)&&ticks>=SpeechConfig.startTicks)return retrySegment()
         if(ticks>=limit)return ios?retrySegment():hush()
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
