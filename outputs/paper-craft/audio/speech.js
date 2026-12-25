const speechPauseMs=Object.freeze({',':500,'  ':400,' ':300})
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
 speakLines(lines,2000,fairy,done,0,0,style)
}
function speakLines(lines,firstPause,fairy=null,done=null,promptEnd=0,phrasePause=0,style=null){
 hush()
 // Keep line and choice timing tied to the original line indices.
 const queue=[]
 lines.forEach((line,i)=>{
   for(const part of String(line).split(/(,| {1,2})/)){
     if(Object.hasOwn(speechPauseMs,part)){
       if(queue.length)queue.at(-1).delay+=speechPauseMs[part]
     }else if(part.trim())queue.push({text:part.trim(),delay:0})
   }
   if(queue.length)queue.at(-1).delay+=i<promptEnd?phrasePause:i===promptEnd?firstPause:(i-promptEnd)%2?250:550
 })
 let timer,utterance,s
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
 function next(i){
   if(currentSpeech!==run)return
   if(i>=queue.length)return finish()
   try{
     const u=new SpeechSynthesisUtterance(queue[i].text)
     utterance=u
     const live=()=>currentSpeech===run&&utterance===u
     u.lang='th-TH';u.rate=.88
     const voices=s.getVoices().filter(v=>/^th/i.test(v.lang))
     const local=voices.filter(v=>v.localService)
     const thai=local.length?local:voices
     const th=(fairy&&thai.find(v=>/Premwadee|Achara|Kanya|female/i.test(v.name)))||thai[0]
     if(th)u.voice=th
     if(fairy)u.pitch=1.12
     if(style==='excited'){u.pitch=1.22;u.rate=1.04}
     let started=false,ticks=0,idle=0
     u.onstart=()=>{
       if(!live())return
       started=true
       fairy?.classList.add('speaking')
     }
     u.onerror=()=>{if(live())hush()}
     u.onend=()=>{
       if(!live())return
       clear()
       if(i+1===queue.length)return finish()
       timer=setTimeout(()=>next(i+1),queue[i].delay)
     }
     // Watch only blocking reads. Count active ticks so a suspended tab
     // does not time out a long story immediately when it becomes visible.
     const limit=Math.max(18,12+Math.ceil(u.text.length*.6))
     function check(){
       if(!live())return
       try{
         ticks++
         if(s.paused)s.resume()
         if(s.speaking)started=true
         idle=started&&s.speaking===false&&!s.pending?idle+1:0
         if(idle>=3)return u.onend()
         if((!started&&ticks>=12)||ticks>=limit)return hush()
         timer=setTimeout(check,500)
       }catch{if(live())hush()}
     }
     if(done)timer=setTimeout(check,500)
     s.speak(u)
   }catch{if(currentSpeech===run)hush()}
 }
 try{
   s=window.speechSynthesis
   if(!s||!window.SpeechSynthesisUtterance)return hush()
   s.resume()
 }catch{return hush()}
 next(0)
}
