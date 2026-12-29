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
assert(!busy);assert.equal(timers.size,0)
start(intro);advance(12500);assert(!busy)
// WebKit may report speaking before the platform has actually started.
for(const nav of [
 {userAgent:'iPhone'},
 {userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X)',platform:'MacIntel',maxTouchPoints:5}
]){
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
       assert.notEqual(current(),stalled,'iOS should retry when speaking is true without start')
       assert.equal(current().text,part)
       stalled.onend();stalled.onerror()
     }
     current().onstart();current().onend()
     advance([800,800,400,300,300,0][i])
   }
   assert.deepEqual(results,[true])
 }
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
