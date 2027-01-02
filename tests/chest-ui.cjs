require('node:fs').mkdirSync('temp',{recursive:true})
const fs=require('fs')
const html=require('./browser-fixture.cjs')().replace('<title>','<base href="../outputs/paper-craft/"><title>')
fs.writeFileSync('temp/check-chest.html',html.replace('if(state)init();else chooseLevel();',`
try{
 const check=(condition,msg)=>{if(!condition)throw Error(msg)}
 const calls=[]
 let failure=''
 window.onerror=(message,src,line)=>{failure=message+' '+src+':'+line}
 $('lives').innerHTML=artwork.heart.repeat(5)
 speak=(...args)=>calls.push(args)
 speakLines=(...args)=>calls.push(args)
 hint=save=()=>{}
 const find=text=>[...gate.querySelectorAll('button')].find(b=>b.textContent===text)
 const checkIcon=b=>check(b.querySelectorAll('svg.actionIcon').length===1&&
   !!b.querySelector('svg.actionIcon[aria-hidden="true"] path[d]'),'audio icon '+b.textContent)
 checkIcon($('repeatCourse'))
 for(const label of ['ฟัง','ฟังอีกครั้ง','ฟังเรื่องซ้ำ','ฟังคำถาม','ฟังเฉลย','ฟังซ้ำ']){
   const b=button(document.createElement('div'),label,()=>{})
   checkIcon(b)
 }
 const replay=easy=>{
   const button=find('ฟังซ้ำ')
   check(!!button===easy,'mode')
   const primary=find('เปิดหีบ')||find('ตรวจคำตอบ')
   const image=!!gate.querySelector('.answers .imageChoice')
   check(primary.disabled===!image&&(!easy||button.disabled===!image),'initial speech controls')
   calls.at(-1)[3]?.()
   if(easy){
     checkIcon(button)
     const original=JSON.stringify(calls.at(-1)),n=calls.length
     button.click();button.click()
     check(primary.disabled===!image,'replay controls')
     calls.at(-1)[3]()
     check(button.disabled&&calls.length===n+1&&original===JSON.stringify(calls.at(-1)),'repeat')
   }
 }
 const labels=[]
 function retryCases(){
   const originalSpeak=speak,originalLines=speakLines
   speak=speakLines=(q,a,f,done)=>done?.()
   state=fresh('hard');crewInit();state.life=3;state.ready=true
   const i=state.order[0],o=state.islands[i]
   land={i};state.ashore=i;o.visited=true;state.symbols=['◯']
   o.questions=['overlay','balance','paperFold','mirror','cube'].map(id=>QuestionEngine.generate(id))
   chestRun()
   find('เปิดหีบ').click()
   function submit(mark,correct){
     const q=o.questions[o.count],bs=[...gate.querySelectorAll('.answers button')]
     const match=bs.find(b=>!b.disabled&&b.getAttribute('aria-label').endsWith(' '+q.a[q.k])===correct)
     check(match,'choice '+q.skill)
     find(mark).click();match.click();find('ตรวจคำตอบ').click()
   }
   function hidden(){
     check(!gate.querySelector('.quizGlyph,.quizBoard,.replayHint,.foldSteps')&&!gate.textContent.includes('คำตอบคือ'),'hidden')
   }
   const feedback=[]
   const playAnswer=GameSound.answer
   GameSound.answer=ok=>{feedback.push(ok);return playAnswer(ok)}
   submit('✕',true);hidden()
   check(o.count===1&&state.life===2,'wrong mark first')
   find('ข้อต่อไป').click()
   submit('◯',false)
   check(feedback.join()==='false,false','buzzer for wrong mark and retry')
   GameSound.answer=playAnswer
   check(o.count===1&&state.life===2&&gate.querySelectorAll('.missedPicture:disabled').length===1&&find('ตรวจคำตอบ').disabled,'retry')
   submit('◯',true)
   check(o.count===2&&state.life===2,'second success')
   find('ข้อต่อไป').click()
   submit('◯',false);submit('/',false);hidden()
   check(o.count===3&&state.life===1,'wrong mark second')
   find('ข้อต่อไป').click()
   submit('◯',false);submit('◯',false)
   check(state.life===0&&o.count===4&&gate.querySelector('.quizGlyph svg'),'reveal and continue')
   find('ข้อต่อไป').click()
   submit('✕',false);hidden()
   check(o.count===5&&state.life===0&&!o.open,'finish without hearts')
   find('ตกลง').click()
   check($('end').open&&$('end').textContent.includes('เสียใจด้วยกัปตัน'),'new game')
   $('end').close();speak=originalSpeak;speakLines=originalLines
 }
 retryCases()
 state=fresh('easy');crewInit()
 const shared={count:0}
 for(const part of [1,2]){
   shared.count=part-1
   const q={memory:'🐢 🐳',part,parts:2,q:'ภาพที่ '+part+' คืออะไร',a:['1','2','3','4'],k:0}
   present(q,'test',()=>{},'/',null,shared)
   check(gate.querySelector('.quizBoard')&&find('/')&&!find('จำได้แล้ว'),'shared picture '+part)
   find('/').click()
   gate.querySelector('.answers button').click()
   replay(true)
   check(!find('ตรวจคำตอบ').disabled,'ready')
 }
 state=fresh('easy');crewInit()
 for(const category of ['paperFold','mirror','water','backView','perspective','cube','topView']){
   const q=QuestionEngine.generate(category)
   quiz(q,'test',()=>{},'◯',{})
   check(gate.querySelectorAll('.imageChoice').length===4,'pictures '+category)
   check(calls.at(-1)[0].includes(q.q)&&calls.at(-1)[1].length===0,'silent choices '+category)
   gate.querySelector('.imageChoice').click()
   check(find('ตรวจคำตอบ').disabled,'missing mark '+category)
   find('◯').click()
   replay(true)
 }
 speakQuestion({images:['a','b']},'picture',['a','b'])
 check(!calls.at(-1)[1].length,'icon choices')
 speakQuestion({visual:true},'count',['1','2','3','4'])
 check(calls.at(-1)[1].length===4,'text choices with picture prompt')
 for(const mode of ['easy','normal','hard']){
   state=fresh(mode);crewInit();state.coins=0;state.ready=true
   const easy=mode==='easy',i=state.order[0],o=state.islands[i]
   land={i};o.visited=true;state.symbols=['/']
   const set=QuestionEngine.generate({category:'listeningSeries',series:true,count:3})
   o.questions=[...set,QuestionEngine.generate('classification'),QuestionEngine.generate('listening')]
   chestRun()
   check(calls.at(-1)[2]===gate.querySelector('.chestFairy'),'fairy intro')
   checkIcon(find('เปิดหีบ'))
   replay(easy)
   check(!gate.querySelector('.symbol')&&!gate.textContent.includes(markName(state.symbols[0]))&&calls.at(-1)[0][0].includes(markName(state.symbols[0])),'symbol')
   find('เปิดหีบ').click()
   check(calls.at(-1)[2]===gate.querySelector('.chestFairy'),'fairy story')
   check(calls.at(-1)[0][1]===set[0].story&&!gate.textContent.includes(set[0].story),'story')
   replay(easy)
   find('เปิดหีบ').click()
   for(let j=0;j<5;j++){
     const q=o.questions[j]
     check(gate.querySelector('.topic').textContent.endsWith(skills[q.skill]+' • ระดับ '+q.level),'skill level')
     check(calls.at(-1)[2]===gate.querySelector('.fairy-quiz .chestFairy'),'fairy question')
     check(calls.at(-1)[1].length===4&&calls.at(-1)[0].includes(q.q),'read question')
     check(!calls.at(-1)[0].includes(set[0].story),'no repeated story')
     replay(easy)
     find(mode==='normal'&&j===1?(state.symbols[0]==='◯'?'✕':'◯'):state.symbols[0]).click()
     const bs=[...gate.querySelectorAll('.answers button')]
     bs.find(b=>b.textContent.slice(1)===q.a[q.k]).click()
     if(j===4){
       nodes[i]=document.createElement('div')
       nodes[i].innerHTML='<svg><g class="chest"></g></svg>'
       ChestSound.play=()=>{}
       window.setTimeout=fn=>fn()
       GameSound.coin=()=>{}
     }
     find('ตรวจคำตอบ').click()
     check(!failure,failure)
     if(j<4)find('ข้อต่อไป').click()
     else{
       check(!$('coinGift').open&&!find('ข้อต่อไป'),'wait for reward button')
       checkIcon(find('รับรางวัล'))
       if(easy)find('ดูเฉลย').click()
       find('รับรางวัล').click()
       check($('coinGift').open,'manual reward')
     }
   }
   const earned=mode!=='normal'
   check(o.open&&state.coins===Number(earned),'reward')
   check(calls.at(-1)[2]===$('coinGift').querySelector('.fairy-gift .chestFairy'),'fairy reward')
   check(!!$('coinGift').querySelector('.missedCoin')!==earned,'fade')
   check(calls.at(-1)[0].startsWith(earned?'เจ้าตอบ':'พยายามใหม่'),'reward audio')
   $('coinGift').close();gate.close()
   labels.push(mode)
 }
 document.body.innerHTML='<h2>PASS '+labels.join(' ')+'</h2>'
}catch(e){document.body.innerText=e.stack}
`))
