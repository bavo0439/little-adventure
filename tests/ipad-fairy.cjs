const fs=require('node:fs')
fs.mkdirSync('temp',{recursive:true})
const html=require('./browser-fixture.cjs')().replace('<title>','<base href="../outputs/paper-craft/"><title>')
fs.writeFileSync('temp/ipad-fairy.html',html.replace('if(state)init();else chooseLevel();',`
try{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const find=label=>[...gate.querySelectorAll('button')].find(b=>b.textContent===label)
 const clock=new Map()
 let now=0,serial=0,voice,spoken=[]
 window.setTimeout=(fn,ms)=>{clock.set(++serial,{fn,at:now+ms});return serial}
 window.clearTimeout=id=>clock.delete(id)
 function advance(ms){
   const end=now+ms
   while(clock.size){
     const [id,t]=[...clock].sort((a,b)=>a[1].at-b[1].at)[0]
     if(t.at>end)break
     now=t.at;clock.delete(id);t.fn()
   }
   now=end
 }
 const tick=n=>advance(n*SpeechConfig.checkMs)
 const synth={resume(){},cancel(){},getVoices(){return []},speak(u){voice=u;spoken.push(u)}}
 Object.defineProperty(window,'speechSynthesis',{value:synth})
 Object.defineProperty(navigator,'userAgent',{value:'Mozilla/5.0 (iPad; CPU OS 15_8 like Mac OS X)'})
 hint=save=()=>{}
 const choicePauses=[SpeechConfig.firstPauseMs,SpeechConfig.choiceMs,SpeechConfig.choiceMs,SpeechConfig.choiceMs]
 check(choicePauses.every(ms=>ms>=500),'choice pauses < 500ms')
 function finishTextQuiz(scenario,submit,again){
   const startCount=spoken.length-1
   const labels=SpeechConfig.choiceLabels
   for(let step=0;step<5;step++){
     const seg=voice
     if(step>0)check(seg.text.startsWith(labels[step-1]+', '),'choice label '+step+': '+seg.text)
     synth.speaking=scenario==='stuck'
     synth.pending=scenario==='pending'
     if(scenario!=='silent')seg.onstart()
     check(submit.disabled&&again.disabled,'locked at step '+step)
     if(scenario==='normal')seg.onend()
     else if(scenario==='pending'){
       tick(2);check(submit.disabled&&again.disabled&&voice===seg,'early pending step '+step)
       tick(1)
     }else{
       const minTicks=step===0?SpeechConfig.startTicks:SpeechConfig.ipadChoiceMinTicks
       const limit=Math.max(minTicks,Math.ceil(seg.text.length*SpeechConfig.ipadNarrationTicksPerCharacter))
       tick(limit-1);check(submit.disabled&&again.disabled&&voice===seg,'early fallback step '+step)
       tick(1)
     }
     if(step<4){
       advance(choicePauses[step]-1)
       check(submit.disabled&&again.disabled&&voice===seg,'early choice before pause '+step)
       advance(1)
       check(voice!==seg,'missing next choice '+step)
     }
   }
   check(spoken.length-startCount===5,'expected 5 segments for text quiz, got '+(spoken.length-startCount))
 }
 for(const scenario of ['silent','pending','stuck','normal']){
   state=fresh('easy');crewInit();state.ready=true
   const i=state.order[0],o=state.islands[i]
   land={i};o.visited=true;state.symbols=['/']
   o.questions=QuestionEngine.generate({category:'listeningSeries',series:true,count:3})
   synth.speaking=scenario==='stuck'
   synth.pending=scenario==='pending'
   chestRun()
   const open=find('เปิดหีบ'),repeat=find('ฟังซ้ำ'),intro=voice
   check(open.disabled&&repeat.disabled&&intro.text.includes(markName('/')),'intro')
   if(scenario!=='silent')intro.onstart()
   if(scenario==='normal')intro.onend()
   else {
     tick(2)
     check(open.disabled&&repeat.disabled,'early unlock')
     tick(scenario==='pending'?1:10)
   }
   check(!open.disabled&&!repeat.disabled,scenario+' locked')
   repeat.click()
   intro.onend()
   check(voice!==intro&&open.disabled&&repeat.disabled,'late event')
   voice.onend()
   check(!open.disabled&&repeat.disabled,'used replay')
   open.click()
   check(voice.text.includes(o.questions[0].story),'story')
   synth.speaking=true;voice.onstart();tick(12)
   check(find('เปิดหีบ').disabled,'story cut short')
   voice.onend()
   check(!find('เปิดหีบ').disabled&&!find('ฟังซ้ำ').disabled,'story locked')
   find('เปิดหีบ').click()
   for(const image of [false,true]){
     if(image){
       const q={...QuestionEngine.generate('cube'),id:'image-test'}
       o.count++
       quiz(q,'test',()=>{},'/',o)
       check(voice.text===q.q&&gate.querySelectorAll('.imageChoice').length===4,'read only image prompt')
     }else check(voice.text===o.questions[0].q&&!voice.text.includes('กอ, '),'prompt separated from choices')
     const submit=find('ตรวจคำตอบ'),again=find('ฟังซ้ำ'),question=voice
     find('/').click()
     if(image){
       check(submit.disabled&&!again.disabled&&!find('ช่วยหน่อย').disabled,'image prompt only needs a choice')
       gate.querySelector('.imageChoice').click()
       synth.speaking=scenario==='stuck'
       synth.pending=scenario==='pending'
       if(scenario!=='silent')question.onstart()
       check(!submit.disabled&&!again.disabled,'image controls must not wait for prompt')
       if(scenario==='normal')question.onend()
     }else finishTextQuiz(scenario,submit,again)
     check(!again.disabled,scenario+' quiz replay locked, image='+image)
     if(!image){
       check(submit.disabled,'missing choice')
       gate.querySelector('.answers button').click()
     }
     check(!submit.disabled,'quiz submit locked')
     again.click()
     question.onend()
     check(submit.disabled===!image&&again.disabled,'stale quiz end')
     if(image){
       check(!find('ช่วยหน่อย').disabled&&o.replays['question'+o.count],'replay tracked without locking help')
       if(scenario==='stuck'){
         submit.click()
         check(!gate.open||!!gate.querySelector('.missedPicture'),'submit during stuck replay')
         continue
       }
       voice.onend()
     }
     else finishTextQuiz('normal',submit,again)
     check(!submit.disabled&&again.disabled,'quiz replay complete')
   }
   gate.close()
 }
 document.body.innerText='PASS iPad fairy silent pending stuck normal replay story text choice-pauses and image quiz'
}catch(e){document.body.innerText=e.stack}
`))
