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
function start(read){
 replay=null
 ctx.chestReading({},'test',read)(value=>busy=value)
}
const intro=done=>ctx.speakLines(['symbol'],600,null,done)
const current=()=>spoken.at(-1)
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
 const choices=['สี แดง','เขียว',0,'น้ำเงิน']
 start(done=>ctx.speakQuestion({},'สีอะไร',choices,null,done))
 assert.equal(current().text,'สีอะไร, กอ, สี แดง, ขอ, เขียว, คอ, 0, งองู, น้ำเงิน')
 current().onstart();current().onend();assert(!busy)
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
}
ctx.window.speechSynthesis=null
start(intro);assert(!busy)
assert.equal(timers.size,0)
console.log('PASS chest speech, missing events, interrupted playback, duplicate callbacks, replay, pauses, zero choices and API failures')
