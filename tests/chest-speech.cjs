const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const timers=new Map()
let now=0,serial=0,replay,busy,spoken=[]
function advance(ms){
 const end=now+ms
 while(timers.size){
   const [id,task]=[...timers].sort((a,b)=>a[1].at-b[1].at)[0]
   if(task.at>end)break
   now=task.at;timers.delete(id);task.fn()
 }
 now=end
}
class SpeechSynthesisUtterance{constructor(text){this.text=text}}
const synth={
 getVoices:()=>[],resume(){this.paused=false},
 speak(u){spoken.push(u)},
 cancel(){this.speaking=false;spoken.at(-1)?.onerror()}
}
const ctx={window:{speechSynthesis:synth,SpeechSynthesisUtterance},SpeechSynthesisUtterance,
 setTimeout(fn,ms){timers.set(++serial,{fn,at:now+ms});return serial},
 clearTimeout(id){timers.delete(id)},state:{difficulty:'easy'},gate:{},save(){},
 button(parent,label,click){return replay={click}}}
for(const file of ['audio/config','questions/config','audio/speech','ui/quiz-ui'])
 vm.runInNewContext(fs.readFileSync('outputs/paper-craft/'+file+'.js','utf8'),ctx)
const SpeechConfig=vm.runInNewContext('SpeechConfig',ctx)
function start(read){
 replay=null
 ctx.chestReading({},'test',read)(value=>busy=value)
}
const intro=done=>ctx.speakLines(['symbol'],600,null,done)
const current=()=>spoken.at(-1)
ctx.speak('ปลูกต้นไม้ ... ข้อใดมาก่อนเพื่อน')
assert.equal(current().text,'ปลูกต้นไม้')
current().onend()
advance(599)
assert.equal(spoken.length,1)
advance(1)
assert.equal(current().text,'ข้อใดมาก่อนเพื่อน')
ctx.hush()
spoken=[]
ctx.speak('เมื่อเจ้ามองไปยังคำใบ้ที่ได้มา, ทางทิศเหนืออยู่ด้านไหน')
assert.equal(current().text,'เมื่อเจ้ามองไปยังคำใบ้ที่ได้มา')
current().onend()
advance(799)
assert.equal(spoken.length,1)
advance(1)
assert.equal(current().text,'ทาง')
ctx.hush()
for(const [line,parts] of [
 ['หยิบกล้วย',['หยิบ','กล้วย']],
 ['เรือฟ้า',['เรือ','ฟ้า']],
 ['หลับตา',['หลับ','ตา']],
 ['กล่องหนัก',['กล่อง','หนัก']],
 ['ลองอีกครั้ง  ไปทาง  เฉียงขวา',['ลองอีกครั้ง','ไปทาง','เฉียงขวา']],
 ['นก คู่กับ รัง แล้ว ผึ้ง คู่กับอะไร',['นก','คู่กับ','รัง','แล้ว','ผึ้ง','คู่กับอะไร']],
 ['เจ้าจงไปตามหาเบาะแสของขุมทรัพย์ที่หลับใหล ได้ที่เกาะที่มีปลา',['เจ้าจงไปตามหาเบาะแสของขุมทรัพย์ที่หลับใหล','ได้ที่เกาะที่มี','ปลา']],
 ['จับแก้วเอียงค้างไว้ เมื่อน้ำนิ่งแล้ว ภาพไหนถูกต้อง',['จับแก้วเอียงค้างไว้','เมื่อน้ำนิ่งแล้ว ภาพไหนถูกต้อง']],
 ['แถวใดมีจำนวนภาพมากที่สุด',['แถวใดมีจำนวนภาพมาก','ที่สุด']],
 ['ฝนตก ... เหตุการณ์ใดเกิดขึ้นสุดท้าย',['ฝนตก','เหตุการณ์ใดเกิดขึ้นสุดท้าย']],
 ['สร้างบ้าน ... อะไรอยู่ระหว่าง ตั้งเสา กับ ย้ายเข้าอยู่',['สร้างบ้าน','อะไรอยู่ระหว่าง','ตั้งเสา','กับ','ย้ายเข้าอยู่']],
 ['แต่ละภาพมีแก้วขนาดเดียวกันสองใบ เทน้ำจากใบซ้ายลงใบขวาจนหมด ภาพไหนน้ำในใบขวาสูงที่สุด',['แต่ละภาพมีแก้วขนาดเดียวกันสองใบ เทน้ำจากใบซ้ายลงใบขวาจนหมด ภาพไหนน้ำในใบขวา','สูงที่สุด']],
 ['เติมน้ำถึงขอบปากด้านต่ำของแต่ละใบ แล้วเปิดรูสีแดง เมื่อหยุดไหล ใบไหนมีระดับน้ำต่ำที่สุดจากพื้น',['เติมน้ำถึงขอบปากด้านต่ำของแต่ละใบ แล้วเปิดรูสีแดง เมื่อหยุดไหล ใบไหนมีระดับน้ำ','ต่ำที่สุด','จากพื้น']],
 ['เมื่อนำลูกแก้วออกทั้งหมดตามภาพแล้ว โหลใดมีระดับน้ำสูงที่สุด',['เมื่อนำลูกแก้วออกทั้งหมดตามภาพแล้ว','โหลใดมีระดับน้ำ','สูงที่สุด']],
 ['กระดาษพับซ้อนกัน 2 ชั้น ตัดส่วนสีส้มออกทุกชั้น เมื่อคลี่ออกจนหมดจะเป็นรูปใด',['กระดาษพับซ้อนกัน','2','ชั้น ตัดส่วนสีส้มออกทุกชั้น เมื่อคลี่ออกจนหมดจะเป็นรูปใด']],
 ...['','เอียงค้างไว้ทางซ้าย','เอียงค้างไว้ทางขวา'].map(tilt=>{
   const parts=['หลอดรูปตัว U เปิดทั้งสองปลาย',tilt,'เมื่อน้ำนิ่งแล้ว ภาพไหนถูกต้อง'].filter(Boolean)
   return [parts.join(' '),parts]
 }),
 ['มีปลากี่รูป',['มี','ปลา','กี่รูป']],
 ['ภาพใดอยู่ก่อนปลาทันที เลือกภาพที่ตรงทุกรายละเอียด',['ภาพใดอยู่ก่อน','ปลา','ทันที','เลือกภาพที่ตรงทุกรายละเอียด']],
 ['ช้างมองเห็นภาพใด',['ช้าง','มองเห็นภาพใด']],
 ['ทางทิศเหนืออยู่ด้านไหน',['ทาง','ทิศเหนือ','อยู่ด้านไหน']],
 ['แถวสอง',['แถว','สอง']],
 ['ให้ลูกศรหมุนตามเข็มนาฬิกา ทีละหนึ่งในสี่รอบ 2 ครั้ง จะชี้ไปทางไหน',['ให้ลูกศรหมุนตามเข็มนาฬิกา ทีละหนึ่งในสี่รอบ','2','ครั้ง จะชี้ไปทางไหน']],
 ['ภาพที่ 2 จากซ้ายคืออะไร',['ภาพที่','2','จากซ้ายคืออะไร']],
 ['ถ้าต่อแบบรูปนี้ไปอีก ภาพใหม่ลำดับที่ 2 ถัดจากภาพสุดท้ายคือภาพใด',['ถ้าต่อแบบรูปนี้ไปอีก ภาพใหม่ลำดับที่','2','ถัดจากภาพสุดท้ายคือภาพใด']],
 ['จะเอาปลามาขายกี่ตัวดีครับ วันนี้ ปลา 2 ตัวแลกได้ 1 เหรียญทอง',['จะเอาปลามาขายกี่ตัวดีครับ วันนี้ ปลา','2','ตัวแลกได้ 1 เหรียญทอง']],
 ['จะเอาขนมปังกี่ชิ้นดีครับ วันนี้ 1 เหรียญทองแลกขนมปังได้ 3 ชิ้น',['จะเอาขนมปังกี่ชิ้นดีครับ วันนี้ 1 เหรียญทองแลกขนมปังได้','3','ชิ้น']],
 ['เมื่อพับเป็นกล่องให้รูปปลาอยู่ด้านบน กล่องใบใดถูกต้อง',['เมื่อพับเป็นกล่องให้รูป','ปลา','อยู่ด้านบน กล่องใบใดถูกต้อง']],
 ['แผ่นคลี่ข้อใดพับแล้วได้กล่องที่มีรูปปลาอยู่ด้านบนตามภาพ',['แผ่นคลี่ข้อใดพับแล้วได้กล่องที่มีรูป','ปลา','อยู่ด้านบนตามภาพ']],
 ['ภาพใดอยู่ถัดจากปลาไปทางขวาหนึ่งช่อง เลือกภาพที่ตรงทุกรายละเอียด',['ภาพใดอยู่ถัดจาก','ปลา','ไปทางขวาหนึ่งช่อง','เลือกภาพที่ตรงทุกรายละเอียด']],
 ['วงกลมที่อยู่คู่กับปลาเป็นสีอะไร',['วงกลมที่อยู่คู่กับ','ปลา','เป็นสีอะไร']],
 ['เครื่องหมายวิเศษของเจ้าคือวงกลม',['เครื่องหมายวิเศษของเจ้าคือ','วงกลม']],
 ['จงฟังที่ข้าเล่าให้ดี เพื่อตอบคำถามปริศนา 3 ข้อ ต่อจากนี้',['จงฟังที่ข้าเล่าให้ดี เพื่อตอบคำถามปริศนา','3','ข้อ ต่อจากนี้']],
 ['คำใบ้ของเจ้าคือ พระอาทิตย์ตอนเช้า',['คำใบ้ของเจ้าคือ','พระอาทิตย์ตอนเช้า']],
 ['หมดเวลา ลองใหม่อีกครั้งนะ 5 แต้ม',['หมดเวลา ลองใหม่อีกครั้งนะ']]
]){
 let completed=0
 ctx.speak(line,[],null,()=>completed++)
 for(const part of parts){
   assert.equal(current().text,part)
   current().onend()
   advance(650)
 }
 advance(2000)
 assert.equal(completed,1)
}
spoken=[]
start(intro)
assert(busy&&replay.disabled)
advance(6000)
assert(!busy&&!replay.disabled)
replay.click()
current().onerror()
assert(!busy&&!replay.disabled)
replay.click()
current().onend()
assert(!busy&&replay.disabled)
start(done=>ctx.speakLines(['intro','story'],600,null,done))
const first=current()
first.onend();first.onend()
advance(599);assert(busy&&current()===first)
advance(1);assert.equal(current().text,'story')
first.onerror();assert(busy)
current().onstart();advance(1500);assert(!busy)
start(intro)
const old=current()
ctx.hush()
assert(!busy)
start(intro)
old.onend();old.onerror();assert(busy)
synth.speaking=true
current().onstart()
advance(9000);assert(!busy)
start(done=>ctx.speakQuestion({},'prompt',[0,1,2,3],null,done))
current().onend()
advance(1999);assert(busy&&current().text==='prompt')
advance(1)
for(let i=0;i<4;i++){
 assert(busy&&replay.disabled)
 current().onend();advance(250)
 assert.equal(current().text,String(i))
 current().onend()
 if(i<3)advance(550)
}
assert(!busy&&!replay.disabled)
// Ordinary narration must recover even without a done callback.
ctx.speak('one two  three')
const one=current()
one.onstart()
advance(1500)
synth.paused=true
advance(300)
assert.equal(synth.paused,false)
const two=current()
assert.equal(two.text,'two')
advance(6500)
assert.notEqual(current(),two)
assert.equal(current().text,'two')
two.onend();two.onerror()
current().onend()
advance(399);assert.equal(current().text,'two')
advance(1);assert.equal(current().text,'three')
current().onerror({error:'audio-busy'})
ctx.hush()
const count=spoken.length
advance(1000);assert.equal(spoken.length,count)
start(done=>ctx.speak('one two',[],null,done))
current().onend();advance(300+6500+6000)
assert(!busy&&!replay.disabled)
assert.equal(timers.size,0)
ctx.state.difficulty='hard'
start(intro);assert(!replay&&busy)
ctx.speak('other');assert(!busy)
synth.getVoices=()=>{throw Error('voice unavailable')}
start(intro);assert(!busy)
const thai={lang:'th-TH',localService:true,name:'Thai'}
synth.getVoices=()=>[thai]
ctx.window.navigator={userAgent:'Mozilla/5.0 (Linux; Android 14)'}
start(done=>ctx.speak('one two',[],null,done))
const failed=current()
assert.equal(failed.voice,thai)
failed.onerror({error:'voice-unavailable'})
advance(500)
assert.equal(current().text,'one')
assert.equal(current().lang,'th-TH')
assert.equal(current().voice,undefined)
failed.onend();failed.onerror()
current().onstart();current().onend();advance(300)
assert.equal(current().text,'two')
assert.equal(current().voice,undefined)
current().onend();assert(!busy)
start(intro);advance(12500);assert(!busy)
start(intro);current().onerror({error:'audio-busy'})
ctx.hush();const stopped=spoken.length;advance(500)
assert.equal(spoken.length,stopped);assert(!busy)
synth.getVoices=()=>{throw Error('voice unavailable')}
start(intro);assert(busy);current().onend();assert(!busy)
synth.getVoices=()=>[thai]
ctx.window.navigator.userAgent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)'
start(intro);assert.equal(current().voice,thai)
current().onerror({error:'voice-unavailable'})
advance(500)
assert.equal(current().lang,'th-TH')
assert.equal(current().voice,undefined,'iOS retries with system Thai voice on voice-unavailable')
current().onerror({error:'voice-unavailable'})
assert(!busy);assert.equal(timers.size,0)
start(intro);advance(12500);assert(!busy)
// iPad can play a whole utterance with no start, boundary or end event.
for(const nav of [
 {userAgent:'Mozilla/5.0 (iPad; CPU OS 15_8 like Mac OS X)'},
 {userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X)',platform:'MacIntel',maxTouchPoints:5}
]){
 ctx.window.navigator=nav
 ctx.speak('หมดเวลา ลองใหม่อีกครั้งนะ 0 แต้ม')
 assert.equal(current().text,'หมดเวลา ลองใหม่อีกครั้งนะ')
 ctx.hush()
 for(const extra of [[],['จงจำไว้ให้ดี','เพราะเจ้าจะต้องใช้มัน']]){
   const lines=['คำใบ้ของเจ้าคือ ดาว',...extra,'เจ้าจงไปตามหาเบาะแส ได้ที่เกาะเต่า']
   const before=spoken.length,results=[]
   ctx.speakLines(lines,400,null,ok=>results.push(ok),lines.length-1,400)
   const clue=current()
   synth.speaking=true;advance(500)
   synth.speaking=false;synth.pending=false;advance(9000)
   assert.deepEqual(spoken.slice(before).map(u=>u.text),[lines.join(', ')])
   clue.onend()
   assert.deepEqual(results,[false],'missing events must release locks without claiming success')
 }
 const longText='กัปตันน้อย จงตามหาเบาะแสที่เกาะเต่า '.repeat(5).trim()
 ctx.state.difficulty='easy'
 for(const withStart of [true,false]){
   start(done=>ctx.speak(longText,[],null,done))
   const voice=current()
   if(withStart)voice.onstart()
   synth.speaking=true;synth.pending=true;advance(7000)
   assert(busy&&replay.disabled)
   synth.speaking=false;advance(1000)
   assert(busy)
   synth.speaking=true;advance(500)
   synth.speaking=false;advance(1500)
   assert(!busy&&!replay.disabled&&!ctx.isSpeaking(),'iPad pending flag stuck after playback')
   synth.pending=false
   voice.onend()
   assert.equal(timers.size,0)
 }
 ctx.state.difficulty='hard'
 start(done=>ctx.speak(longText,[],null,done))
 synth.speaking=true
 current().onboundary({charIndex:0});advance(10000)
 assert(busy)
 current().onboundary({charIndex:longText.length-4})
 advance(9000)
 assert(!busy&&!ctx.isSpeaking(),'iPad speaking stuck after final word')
 ctx.state.difficulty='easy'
 const choices=['สี แดง','เขียว',0,'น้ำเงิน']
 const expectedIpad=['สีอะไร','กอ, สี แดง','ขอ, เขียว','คอ, 0','งองู, น้ำเงิน']
 const ipadPauses=[SpeechConfig.firstPauseMs,SpeechConfig.choiceMs,SpeechConfig.choiceMs,SpeechConfig.choiceMs]
 assert(ipadPauses.every(ms=>ms>=500),'choice pauses must be at least 500ms')
 // Normal iPad text quiz: real pauses after prompt and between choices, no skip/repeat/early unlock.
 {
   const before=spoken.length,results=[]
   start(done=>ctx.speakQuestion({},'สีอะไร',choices,null,ok=>{results.push(ok);done(ok)}))
   let prev=null
   for(let i=0;i<expectedIpad.length;i++){
     const u=current()
     assert.equal(u.text,expectedIpad[i])
     assert(busy&&replay.disabled,'locked during iPad segment '+i)
     u.onstart()
     if(prev)prev.onend()
     u.onend();u.onend()
     if(i<ipadPauses.length){
       advance(ipadPauses[i]-1)
       assert(busy&&replay.disabled,'must stay locked during pause '+i)
       assert.equal(current(),u,'must not start next choice before pause '+i)
       advance(1)
     }
     prev=u
   }
   assert.deepEqual(spoken.slice(before).map(u=>u.text),expectedIpad)
   assert.deepEqual(results,[true])
   assert(!busy&&!replay.disabled&&timers.size===0)
 }
 // Fallback iPad text quiz without onend: pending (with/without onstart), silent and stuck.
 for(const mode of ['pending-start','pending-nostart','silent','stuck']){
   const before=spoken.length,results=[]
   synth.speaking=false;synth.pending=false
   start(done=>ctx.speakQuestion({},'สีอะไร',choices,null,ok=>{results.push(ok);done(ok)}))
   for(let i=0;i<expectedIpad.length;i++){
     const u=current()
     assert.equal(u.text,expectedIpad[i],mode+' segment '+i)
     assert(busy&&replay.disabled,mode+' locked at segment '+i)
     if(mode==='pending-start'){
       u.onstart();synth.speaking=false;synth.pending=true
       advance(1000);assert(busy&&current()===u)
       advance(500)
     }else if(mode==='pending-nostart'){
       synth.speaking=true;synth.pending=true;advance(500)
       synth.speaking=false;advance(1000);assert(busy&&current()===u)
       advance(500)
     }else{
       synth.speaking=mode==='stuck';synth.pending=false
       const minTicks=i===0?SpeechConfig.startTicks:SpeechConfig.ipadChoiceMinTicks
       const limitTicks=Math.max(minTicks,Math.ceil(u.text.length*SpeechConfig.ipadNarrationTicksPerCharacter))
       advance((limitTicks-1)*SpeechConfig.checkMs)
       assert(busy&&current()===u,mode+' early advance at '+i)
       advance(SpeechConfig.checkMs)
     }
     if(i<ipadPauses.length){
       advance(ipadPauses[i]-1)
       assert(busy&&current()===u,mode+' early choice before pause '+i)
       advance(1)
     }
   }
   synth.speaking=false;synth.pending=false
   assert.deepEqual(spoken.slice(before).map(u=>u.text),expectedIpad,mode+' exact queue')
   assert.deepEqual(results,[mode==='pending-start'],mode+' completion flag')
   assert(!busy&&!replay.disabled&&!ctx.isSpeaking()&&timers.size===0,mode+' cleanup')
 }
 // Cancelling mid-pause on iPad clears timer and never speaks the next choice.
 {
   start(done=>ctx.speakQuestion({},'สีอะไร',choices,null,done))
   const qUtterance=current()
   qUtterance.onstart();qUtterance.onend()
   advance(500)
   const countBeforeHush=spoken.length
   ctx.hush()
   advance(5000)
   assert.equal(spoken.length,countBeforeHush,'hush during pause must cancel remaining choices')
   assert(!busy&&timers.size===0)
 }
 // Non-chest choices (done=null, e.g. shop gate) still read all choices on iPad silent fallback.
 {
   const before=spoken.length
   synth.speaking=false;synth.pending=false
   ctx.speak('ไปทางไหน',['ซ้าย','ตรงไป','ขวา'])
   const expectedShop=['ไปทางไหน','กอ, ซ้าย','ขอ, ตรงไป','คอ, ขวา']
   const shopPauses=[SpeechConfig.firstPauseMs,SpeechConfig.choiceMs,SpeechConfig.choiceMs]
   for(let i=0;i<expectedShop.length;i++){
     const u=current()
     assert.equal(u.text,expectedShop[i])
     const minTicks=i===0?SpeechConfig.startTicks:SpeechConfig.ipadChoiceMinTicks
     const limitTicks=Math.max(minTicks,Math.ceil(u.text.length*SpeechConfig.ipadNarrationTicksPerCharacter))
     advance(limitTicks*SpeechConfig.checkMs)
     if(i<shopPauses.length){
       advance(shopPauses[i]-1);assert.equal(current(),u)
       advance(1)
     }
   }
   assert.deepEqual(spoken.slice(before).map(u=>u.text),expectedShop)
   assert(!ctx.isSpeaking()&&timers.size===0)
 }
 // Image choices on iPad still read only the prompt.
 {
   const before=spoken.length
   ctx.speakQuestion({images:true},'ดูภาพ',choices)
   assert.equal(current().text,'ดูภาพ')
   current().onstart();current().onend()
   advance(5000)
   assert.deepEqual(spoken.slice(before).map(u=>u.text),['ดูภาพ'])
 }
 ctx.speakQuestion({images:true},'ดูภาพ',choices)
 assert.equal(current().text,'ดูภาพ')
 current().onerror({error:'voice-unavailable'});advance(500)
 assert.equal(current().voice,undefined)
 const count=spoken.length
 current().onstart();current().onerror({error:'interrupted'});advance(1000)
 assert.equal(spoken.length,count)
 start(intro);advance(60000)
 assert.equal(spoken.length,count+1);assert(!busy)
 assert.equal(timers.size,0)
}
// WebKit may report speaking before the platform has actually started.
for(const nav of [{userAgent:'iPhone'},{userAgent:'iPod'}]){
 ctx.window.navigator=nav
 for(let round=0;round<5;round++){
   const parts=['เสียใจด้วยกัปตัน','เธอตอบปริศนาไม่ผ่าน','พยายามใหม่นะ','ลองนึกถึงภาพคำใบ้ที่ได้รับ','ถ้าเป็นดาว','ให้ดูว่าลูกศรชี้ไปทางไหน']
   const results=[]
   ctx.speak('เสียใจด้วยกัปตัน, เธอตอบปริศนาไม่ผ่าน, พยายามใหม่นะ  ลองนึกถึงภาพคำใบ้ที่ได้รับ ถ้าเป็นดาว ให้ดูว่าลูกศรชี้ไปทางไหน',[],null,ok=>results.push(ok))
   for(const [i,part] of parts.entries()){
     assert.equal(current().text,part)
     if(i===round+1){
       const stalled=current()
       synth.speaking=true
       advance(6500)
       // Do NOT cut off audio that is actively speaking (speaking=true) at 6s just because onstart didn't fire.
       assert.equal(current(),stalled,'iOS must not cut off speaking=true without start at 6s')
       const limitMs=Math.max(18,12+Math.ceil(part.length*0.6))*500+500
       advance(limitMs-6500)
       assert.notEqual(current(),stalled,'iOS retries at bounded limit when speaking stays stuck')
       assert.equal(current().text,part)
       assert.equal(current().voice,undefined,'retry falls back to system Thai voice')
       stalled.onend();stalled.onerror()
     }
     current().onstart();current().onend()
     advance([800,800,400,300,300,0][i])
   }
   assert.deepEqual(results,[true])
 }
 // iOS: reported=true then speaking=false for 3 ticks WITHOUT start/boundary/end must retry, never fake onend()!
 synth.speaking=false;synth.pending=false
 const silentResults=[]
 ctx.speak('คำแรก คำที่สอง',[],null,ok=>silentResults.push(ok))
 const seg0=current()
 synth.speaking=true
 advance(500)
 synth.speaking=false
 advance(2000)
 assert.notEqual(current(),seg0,'iOS must retry instead of faking completion when speaking drops without start/end')
 assert.equal(current().text,'คำแรก')
 assert.equal(current().voice,undefined)
 assert.deepEqual(silentResults,[])
 seg0.onend();seg0.onerror()
 current().onstart();current().onend();advance(300)
 assert.equal(current().text,'คำที่สอง')
 current().onstart();current().onend()
 assert.deepEqual(silentResults,[true])
 // iOS: repeated failure on same line merges remaining unread segments without skipping words or choices!
 const mergeResults=[]
 ctx.speakLines(['หนึ่ง สอง  สาม','สี่'],600,null,ok=>mergeResults.push(ok))
 const m0=current()
 m0.onerror({error:'interrupted'})
 advance(500)
 const m1=current()
 assert.equal(m1.text,'หนึ่ง')
 assert.equal(m1.voice,undefined)
 m1.onerror({error:'interrupted'})
 advance(500)
 const merged=current()
 assert.equal(merged.text,'หนึ่ง สอง สาม','iOS merges remaining unread words in same line after retry fails')
 merged.onstart();merged.onend()
 advance(599);assert.equal(current(),merged)
 advance(1);assert.equal(current().text,'สี่','preserves next line and inter-line pause')
 current().onstart();current().onend()
 assert.deepEqual(mergeResults,[true])
 // iOS: sync s.speak throw triggers retry with system voice (and eventually hush(false) if still throwing)
 const origSpeak=synth.speak
 let throws=0
 synth.speak=u=>{throws++;throw Error('ios-speak-fail')}
 const throwResults=[]
 ctx.speak('ทดลอง โยน',[],null,ok=>throwResults.push(ok))
 advance(5000)
 synth.speak=origSpeak
 assert(throws>=2,'iOS should retry on synchronous speak throw')
 assert.deepEqual(throwResults,[false],'never reports fake success when speak keeps throwing')
 assert.equal(timers.size,0)
 start(intro);const progressing=current()
 synth.speaking=true;progressing.onstart()
 advance(7000);progressing.onboundary({charIndex:2});advance(4000)
 assert(busy&&current()===progressing)
 progressing.onend();assert(!busy)
 start(intro);const interrupted=current()
 interrupted.onstart();interrupted.onerror({error:'interrupted'})
 advance(500);assert(busy&&current()!==interrupted)
 current().onstart();current().onerror({error:'interrupted'})
 assert(!busy)
 start(intro);current().onstart();synth.speaking=true
 advance(9500);assert(busy)
 current().onend();assert(!busy)
 start(intro);current().onstart();current().onerror({error:'interrupted'})
 const beforeStop=spoken.length
 ctx.hush();advance(1000);assert.equal(spoken.length,beforeStop)
 assert.equal(timers.size,0)
 // iPhone/iPod text quiz also pauses >= 500ms after prompt and between choices.
 {
   start(done=>ctx.speakQuestion({},'สีอะไร',['แดง','เขียว'],null,done))
   assert.equal(current().text,'สีอะไร')
   current().onstart();current().onend()
   advance(SpeechConfig.firstPauseMs-1);assert.equal(current().text,'สีอะไร')
   advance(1);assert.equal(current().text,'กอ')
   current().onstart();current().onend();advance(SpeechConfig.labelMs)
   assert.equal(current().text,'แดง')
   current().onstart();current().onend()
   advance(SpeechConfig.choiceMs-1);assert.equal(current().text,'แดง')
   advance(1);assert.equal(current().text,'ขอ')
   current().onstart();current().onend();advance(SpeechConfig.labelMs)
   assert.equal(current().text,'เขียว')
   current().onstart();current().onend()
   assert(!busy&&timers.size===0)
 }
}
ctx.window.speechSynthesis=null
start(intro);assert(!busy)
assert.equal(timers.size,0)
console.log('PASS chest speech, missing events, interrupted playback, duplicate callbacks, replay, pauses, zero choices and API failures')
