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
ctx.state.difficulty='hard'
start(intro);assert(!replay&&busy)
ctx.speak('other');assert(!busy)
synth.getVoices=()=>{throw Error('voice unavailable')}
start(intro);assert(!busy)
ctx.window.speechSynthesis=null
start(intro);assert(!busy)
assert.equal(timers.size,0)
console.log('PASS chest speech, missing events, interrupted playback, duplicate callbacks, replay, pauses, zero choices and API failures')
