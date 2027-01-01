let currentSpeech=null,pendingSpeakTimer=0
const ttsScriptBase=(()=>{
 try{
   const src=typeof document!=='undefined'&&document.currentScript?.src
   if(src)return new URL('./tts/',src).href
 }catch{}
 return './audio/tts/'
})()
let ttsCtx=null
const ttsBuffers=new Map()
function ttsCfg(){
 return (typeof SpeechConfig!=='undefined'&&SpeechConfig.tts)||{
   cacheMax:24,trimThreshold:.008,trimPadSec:.01,tightGapMs:25,ellipsisMs:500,
   resumeTimeoutMs:1200,loadTimeoutMs:6000,startLeadSec:.02,endGuardPaddingMs:1500
 }
}
function ensureTtsCtx(){
 if(typeof window==='undefined')return null
 const AC=window.AudioContext||window.webkitAudioContext
 if(!AC)return null
 if(!ttsCtx)try{ttsCtx=new AC()}catch{return null}
 return ttsCtx
}
function unlockTtsAudio(){
 const ctx=ensureTtsCtx()
 if(ctx&&ctx.state==='suspended')try{ctx.resume()?.catch?.(()=>{})}catch{}
}
if(typeof window!=='undefined'&&window.addEventListener){
 for(const ev of ['pointerdown','touchstart','keydown']){
   window.addEventListener(ev,unlockTtsAudio,{passive:true})
 }
}
function decodeTtsAudio(ctx,arr){
 return new Promise((resolve,reject)=>{
   try{
     const p=ctx.decodeAudioData(arr,resolve,reject)
     if(p&&typeof p.then==='function')p.then(resolve,reject)
   }catch(err){reject(err)}
 })
}
async function loadTtsBuffer(ctx,fileId,signal){
 if(ttsBuffers.has(fileId)){
   const cached=ttsBuffers.get(fileId)
   ttsBuffers.delete(fileId)
   ttsBuffers.set(fileId,cached)
   return cached
 }
 const url=ttsScriptBase+fileId+'.mp3'
 const res=await fetch(url,signal?{signal}:undefined)
 if(!res.ok)throw new Error('TTS HTTP '+res.status)
 const arr=await res.arrayBuffer()
 const buf=await decodeTtsAudio(ctx,arr)
 const max=Math.max(1,ttsCfg().cacheMax||24)
 if(ttsBuffers.has(fileId))ttsBuffers.delete(fileId)
 ttsBuffers.set(fileId,buf)
 while(ttsBuffers.size>max){
   const oldest=ttsBuffers.keys().next().value
   ttsBuffers.delete(oldest)
 }
 return buf
}
function trimTtsBuffer(ctx,buf){
 const {trimThreshold,trimPadSec}=ttsCfg()
 const data=buf.getChannelData(0)
 const sr=buf.sampleRate
 let start=0,end=data.length-1
 while(start<end&&Math.abs(data[start])<trimThreshold)start++
 while(end>start&&Math.abs(data[end])<trimThreshold)end--
 const pad=Math.floor(trimPadSec*sr)
 start=Math.max(0,start-pad)
 end=Math.min(data.length,end+pad)
 const len=Math.max(1,end-start)
 const trimmed=ctx.createBuffer(buf.numberOfChannels,len,sr)
 for(let ch=0;ch<buf.numberOfChannels;ch++){
   trimmed.copyToChannel(buf.getChannelData(ch).subarray(start,end),ch)
 }
 return trimmed
}
function parsePhraseEntry(entry){
 if(!entry)return null
 if(typeof entry==='string')return {fileId:entry,padStartMs:0,padEndMs:0}
 if(Array.isArray(entry))return {fileId:entry[0],padStartMs:entry[1]||0,padEndMs:entry[2]||0}
 return null
}
function lookupTtsPhrase(text,profile){
 if(typeof TTSIndex==='undefined'||!TTSIndex?.phrases)return null
 const profs=profile==='fairy'?['fairy','default']:[profile]
 for(const p of profs){
   const hit=parsePhraseEntry(TTSIndex.phrases[p+'|'+text])
   if(hit)return hit
 }
 return null
}
function ttsJoinerGapMs(joiner){
 const cfg=ttsCfg()
 const padComp=Math.round((cfg.trimPadSec||.01)*2000)
 if(!joiner)return cfg.tightGapMs||25
 if(joiner.includes('...'))return Math.max(0,(cfg.ellipsisMs||500)-padComp)
 if(joiner.includes(','))return Math.max(0,(speechPauseMs[',']||500)-padComp)
 if(joiner.includes('  '))return Math.max(0,(speechPauseMs['  ']||400)-padComp)
 if(joiner.includes(' '))return Math.max(0,(speechPauseMs[' ']||300)-padComp)
 return cfg.tightGapMs||25
}
function resolveTtsLine(line,profile){
 if(typeof TTSIndex==='undefined'||!TTSIndex)return null
 const text=String(line??'').trim()
 if(!text)return null
 const profs=profile==='fairy'?['fairy','default']:[profile]
 if(TTSIndex.sentences){
   for(const p of profs){
     const s=TTSIndex.sentences[p+'|'+text]
     if(s&&Array.isArray(s[0])&&s[0].length){
       return {files:s[0],joiners:s[1]||[],padStartMs:0,padEndMs:0}
     }
   }
 }
 const direct=lookupTtsPhrase(text,profile)
 if(direct){
   return {files:[direct.fileId],joiners:[],padStartMs:direct.padStartMs,padEndMs:direct.padEndMs}
 }
 const plan=hybridSpeechPlan(text)
 if(plan&&plan.clips.length){
   const files=[]
   for(const clip of plan.clips){
     const hit=lookupTtsPhrase(clip,profile)
     if(!hit)return null
     files.push(hit.fileId)
   }
   return {files,joiners:plan.joiners,padStartMs:0,padEndMs:0}
 }
 return null
}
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
 const profile=style==='excited'?'excited':fairy?'fairy':'default'
 // Chrome can play local media directly but blocks fetch() from file: pages.
 const localMedia=ttsScriptBase.startsWith('file:')&&typeof window.Audio==='function'
 const canAudio=typeof TTSIndex!=='undefined'&&(localMedia||typeof fetch==='function'&&!!(window.AudioContext||window.webkitAudioContext))
 const linePlans=canAudio?lines.map(line=>resolveTtsLine(line,profile)):lines.map(()=>null)
 const hasAnyTts=linePlans.some(Boolean)

 const queue=[]
 if(ipad&&!hasAnyTts){
   // Keep the iPad Web Speech fallback merged to avoid waiting for missing end events.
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
   const ttsPlan=linePlans[i]
   const baseDelay=i<promptEnd?phrasePause:i===promptEnd?questionPause:(i-promptEnd)%2?SpeechConfig.labelMs:choicePause
   if(ttsPlan){
     // Compensate inter-line delay when the clip already carries trailing silence (e.g. choice labels 500ms, numbers 400ms).
     const delay=ttsPlan.files.length===1&&ttsPlan.padEndMs?Math.max(0,baseDelay-ttsPlan.padEndMs):baseDelay
     queue.push({text:String(line??'').trim(),ttsPlan,delay,line:i,choice:hasChoices&&i>promptEnd})
     return
   }
   if(ipad){
     const text=String(line??'').trim()
     if(text)queue.push({text,delay:baseDelay,line:i,choice:hasChoices&&i>promptEnd})
     return
   }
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
   if(queue.length)queue.at(-1).delay+=baseDelay
 })
 if(queue.length&&hasAnyTts)queue.at(-1).delay=0

 let timer=0,endGuardTimer=0,loadTimer=0,loadAbort=null,utterance,s,useSystemVoice=false,allConfirmed=true
 const activeSources=[]
 let localClip=null
 function releaseLocalClip(){
   const clip=localClip
   if(!clip)return
   localClip=null
   clip.onplaying=clip.onerror=clip.onended=null
   clip.pause()
   clip.removeAttribute('src')
   clip.load()
 }
 function clear(){
   releaseLocalClip()
   clearTimeout(timer);timer=0
   clearTimeout(endGuardTimer);endGuardTimer=0
   clearTimeout(loadTimer);loadTimer=0
   if(loadAbort){try{loadAbort.abort()}catch{}loadAbort=null}
   utterance=null
   while(activeSources.length){
     const src=activeSources.pop()
     try{src.onended=null;src.stop()}catch{}
   }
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
 function ensureSynthesis(){
   if(s)return s
   try{
     s=window.speechSynthesis
     if(!s||!window.SpeechSynthesisUtterance)return null
     s.resume()
     return s
   }catch{return null}
 }
 async function playTtsSegment(i){
   const item=queue[i]
   const plan=item.ttsPlan
   const cfg=ttsCfg()
   let settled=false
   function onSegmentDone(confirmed){
     if(settled||currentSpeech!==run)return
     settled=true
     if(!confirmed)allConfirmed=false
     clear()
     if(i+1>=queue.length)return finish(allConfirmed)
     if(item.delay>0)timer=setTimeout(()=>{timer=0;next(i+1,'normal')},item.delay)
     else next(i+1,'normal')
   }
   function fallbackToWebSpeech(){
     if(settled||currentSpeech!==run)return
     settled=true
     clear()
     nextWebSpeech(i,'normal')
   }
   function playLocalClip(idx){
     if(settled||currentSpeech!==run)return
     try{
       const clip=localClip=new window.Audio(ttsScriptBase+plan.files[idx]+'.mp3')
       const live=()=>localClip===clip&&currentSpeech===run&&!settled
       const fail=()=>{if(live())fallbackToWebSpeech()}
       clip.onerror=fail
       loadTimer=setTimeout(fail,cfg.loadTimeoutMs)
       clip.onplaying=()=>{
         if(!live())return
         clearTimeout(loadTimer)
         clearTimeout(endGuardTimer)
         fairy?.classList.add('speaking')
         const duration=Number.isFinite(clip.duration)?clip.duration*1000:cfg.loadTimeoutMs
         endGuardTimer=setTimeout(()=>{if(live())onSegmentDone(false)},duration+cfg.endGuardPaddingMs)
       }
       clip.onended=()=>{
         if(!live())return
         clearTimeout(loadTimer)
         clearTimeout(endGuardTimer)
         releaseLocalClip()
         if(idx+1===plan.files.length)return onSegmentDone(true)
         const gap=ttsJoinerGapMs(plan.joiners[idx])
         timer=setTimeout(()=>playLocalClip(idx+1),gap)
       }
       clip.play()?.catch(fail)
     }catch{fallbackToWebSpeech()}
   }
   if(localMedia)return playLocalClip(0)
   try{
     const ctx=ensureTtsCtx()
     if(!ctx)return fallbackToWebSpeech()
     if(ctx.state==='suspended'){
       try{
         await new Promise((resolve,reject)=>{
           loadTimer=setTimeout(()=>{loadTimer=0;reject(new Error('AudioContext resume timeout'))},cfg.resumeTimeoutMs||1200)
           Promise.resolve(ctx.resume()).then(()=>{clearTimeout(loadTimer);loadTimer=0;resolve()},err=>{clearTimeout(loadTimer);loadTimer=0;reject(err)})
         })
       }catch{
         return fallbackToWebSpeech()
       }
     }
     if(currentSpeech!==run)return
     const controller=typeof AbortController!=='undefined'?new AbortController():null
     loadAbort=controller
     const rawBuffers=await new Promise((resolve,reject)=>{
       loadTimer=setTimeout(()=>{
         loadTimer=0
         if(controller)try{controller.abort()}catch{}
         reject(new Error('TTS load/decode timeout'))
       },cfg.loadTimeoutMs||6000)
       Promise.all(plan.files.map(id=>loadTtsBuffer(ctx,id,controller?.signal))).then(
         res=>{clearTimeout(loadTimer);loadTimer=0;if(loadAbort===controller)loadAbort=null;resolve(res)},
         err=>{clearTimeout(loadTimer);loadTimer=0;if(loadAbort===controller)loadAbort=null;reject(err)}
       )
     })
     if(currentSpeech!==run)return
     const multi=rawBuffers.length>1
     const buffers=multi?rawBuffers.map(b=>trimTtsBuffer(ctx,b)):rawBuffers
     const startEpoch=ctx.currentTime+(cfg.startLeadSec||.02)
     let offset=startEpoch
     fairy?.classList.add('speaking')
     buffers.forEach((buf,idx)=>{
       const src=ctx.createBufferSource()
       src.buffer=buf
       src.connect(ctx.destination)
       activeSources.push(src)
       src.start(offset)
       const gapMs=idx<plan.joiners.length?ttsJoinerGapMs(plan.joiners[idx]):0
       offset+=buf.duration+(gapMs/1000)
       if(idx===buffers.length-1){
         src.onended=()=>onSegmentDone(true)
       }
     })
     const guardMs=Math.max(200,Math.ceil((offset-ctx.currentTime)*1000)+(cfg.endGuardPaddingMs||1500))
     endGuardTimer=setTimeout(()=>{endGuardTimer=0;onSegmentDone(false)},guardMs)
   }catch{
     fallbackToWebSpeech()
   }
 }
 function next(i,mode='normal'){
   if(currentSpeech!==run)return
   if(i>=queue.length)return finish(allConfirmed)
   if(queue[i].ttsPlan)return playTtsSegment(i)
   return nextWebSpeech(i,mode)
 }
 function nextWebSpeech(i,mode='normal'){
   if(currentSpeech!==run)return
   if(i>=queue.length)return finish(allConfirmed)
   if(!ensureSynthesis())return hush()
   try{
     let endIndex=i,speakText=queue[i].text
     if(ios&&mode==='merged'){
       while(endIndex+1<queue.length&&queue[endIndex+1].line===queue[i].line&&!queue[endIndex+1].ttsPlan)endIndex++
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
         timer=setTimeout(()=>{timer=0;nextWebSpeech(i,'retry')},SpeechConfig.checkMs)
         return
       }
       // On iOS/iPadOS: retry with system Thai voice, then merge remaining unread parts of the same line, else hush(false).
       useSystemVoice=true
       if(mode==='normal'){
         clear()
         try{s.cancel()}catch{return hush()}
         timer=setTimeout(()=>{timer=0;nextWebSpeech(i,'retry')},SpeechConfig.checkMs)
         return
       }
       if(mode==='retry'&&i+1<queue.length&&queue[i+1].line===queue[i].line&&!queue[i+1].ttsPlan){
         clear()
         try{s.cancel()}catch{return hush()}
         timer=setTimeout(()=>{timer=0;nextWebSpeech(i,'merged')},SpeechConfig.checkMs)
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
 if(!queue.length)return finish(true)
 next(0)
}
